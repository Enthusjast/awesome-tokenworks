#!/usr/bin/env node
// 由 plugins.json 生成 DSH「插件索引格式 1」的 index.json，并用官方校验器校验。
// 用法：
//   node scripts/build-index.mjs           重新生成并校验 index.json（需要 gh 已登录）
//   node scripts/build-index.mjs --check   只校验现有 index.json（离线）
import { execFileSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import { parseMarketIndex } from '@deepseek-ai/dsh-plugin-market-index'

const INDEX_URL = 'https://awesome-tw.enthusjast.cc/index.json'
const INDEX_FILE = new URL('../index.json', import.meta.url)
const SOURCE_FILE = new URL('../plugins.json', import.meta.url)

const SEMVER_TAG = /^(?:v|(?<pkg>.+)@)?(?<version>\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/u

const TRANSIENT = /EOF|timeout|TLS handshake|connection reset|50[234]\b/iu

async function retry(run) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await run()
    } catch (error) {
      const message = String(error.stderr ?? error.message)
      if (attempt >= 4 || !TRANSIENT.test(message)) throw error
      await new Promise(resolve => setTimeout(resolve, attempt * 2000))
    }
  }
}

function gh(path) {
  // stdio 必须显式给出：execFileSync 默认把子进程的 stderr 透传到父进程，重试时的网络错误会直接刷屏。
  return retry(() => JSON.parse(execFileSync('gh', ['api', path], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] })))
}

function fetchJson(url) {
  return retry(async () => {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`${url} -> HTTP ${response.status}`)
    return response.json()
  })
}

const trees = new Map()

/** 某次提交上的全部文件路径；每个提交只取一次。 */
function treePaths(repo, ref) {
  const key = `${repo}@${ref}`
  if (!trees.has(key)) {
    trees.set(key, gh(`repos/${repo}/git/trees/${ref}?recursive=1`).then(tree => {
      if (tree.truncated) throw new Error(`${key}: 文件树被截断，无法核对安装文件`)
      return new Set(tree.tree.map(entry => entry.path))
    }))
  }
  return trees.get(key)
}

async function fileExists(repo, path, ref) {
  return (await treePaths(repo, ref)).has(path)
}

async function manifestAt(plugin, ref) {
  const path = [plugin.path, 'package.json'].filter(Boolean).join('/')
  const { content } = await gh(`repos/${plugin.repo}/contents/${path}?ref=${ref}`)
  return JSON.parse(Buffer.from(content, 'base64').toString('utf8'))
}

function entryFile(manifest) {
  const root = manifest.exports?.['.']
  const entry = manifest.main ?? (typeof root === 'string' ? root : root?.default)
  return typeof entry === 'string' ? entry : undefined
}

/** 插件入口与 dsh.bundle.patch 指向的文件必须已在该提交里，否则 Git 安装后无法加载。 */
async function assertInstallable(plugin, manifest, ref) {
  const files = [entryFile(manifest), manifest.dsh.bundle.patch].flat().filter(Boolean)
  for (const file of files) {
    const path = [plugin.path, file.replace(/^\.\//u, '')].filter(Boolean).join('/')
    if (!fileExists(plugin.repo, path, ref)) throw new Error(`${plugin.name}@${ref.slice(0, 7)}: 缺少 ${path}`)
  }
  if (manifest.scripts?.prepare) console.warn(`  提示 ${plugin.name}@${manifest.version} 声明了 prepare，Git 安装时会执行`)
}

function tagVersion(tag, name) {
  const match = SEMVER_TAG.exec(tag)
  if (match === null) return undefined
  const { pkg, version } = match.groups
  return pkg === undefined || pkg === name ? version : undefined
}

async function npmVersions(plugin) {
  const doc = await fetchJson(`https://registry.npmjs.org/${plugin.name.replace('/', '%2f')}`)
  const versions = Object.keys(doc.versions ?? {})
    .filter(version => {
      const manifest = doc.versions[version]
      return manifest.dsh?.bundle !== undefined && manifest.deprecated === undefined && manifest.private !== true && doc.time?.[version]
    })
    .map(version => ({
      version,
      publishTimestamp: Math.floor(Date.parse(doc.time[version]) / 1000),
      source: { type: 'npm' },
      ...(doc.versions[version].engines?.dsh ? { engines: { dsh: doc.versions[version].engines.dsh } } : {})
    }))
  const latest = doc.versions?.[doc['dist-tags']?.latest]
  return { versions, manifest: latest, downloads: await weeklyDownloads(plugin.name) }
}

async function weeklyDownloads(name) {
  try {
    const { downloads } = await fetchJson(`https://api.npmjs.org/downloads/point/last-week/${name}`)
    return typeof downloads === 'number' ? downloads : undefined
  } catch {
    return undefined
  }
}

async function gitVersions(plugin, defaultBranch) {
  const tags = await gh(`repos/${plugin.repo}/tags?per_page=100`)
  const refs = tags.map(tag => ({ ref: tag.commit.sha, expect: tagVersion(tag.name, plugin.name) })).filter(ref => ref.expect !== undefined)
  refs.push({ ref: defaultBranch, expect: undefined })
  const found = new Map()
  let manifest
  for (const { ref, expect } of refs) {
    let at
    try {
      at = await manifestAt(plugin, ref)
    } catch (error) {
      if (!/\b404\b/u.test(String(error.stderr ?? error.message))) throw error
      continue
    }
    if (at.dsh?.bundle === undefined) continue
    if (expect !== undefined && at.version !== expect) {
      console.warn(`  提示 ${plugin.name}: 标签版本 ${expect} 与 package.json 的 ${at.version} 不一致，跳过`)
      continue
    }
    if (found.has(at.version)) continue
    await assertInstallable(plugin, at, ref)
    const { sha, commit } = await gh(`repos/${plugin.repo}/commits/${ref}`)
    found.set(at.version, {
      version: at.version,
      publishTimestamp: Math.floor(Date.parse(commit.committer.date) / 1000),
      source: { type: 'git', url: `https://github.com/${plugin.repo}`, commit: sha, ...(plugin.path ? { path: plugin.path } : {}) },
      ...(at.engines?.dsh ? { engines: { dsh: at.engines.dsh } } : {})
    })
    manifest = at
  }
  return { versions: [...found.values()], manifest }
}

/** 图标用仓库里的绝对 HTTPS 地址，这样 http(s) 索引源与 git+https 索引源都能显示。 */
async function iconUrl(plugin, manifest, ref) {
  const declared = typeof manifest?.icon === 'string' ? manifest.icon : manifest?.exports?.['./icon']
  if (typeof declared !== 'string') return undefined
  const path = [plugin.path, declared.replace(/^\.\//u, '')].filter(Boolean).join('/')
  return await fileExists(plugin.repo, path, ref) ? `https://raw.githubusercontent.com/${plugin.repo}/${ref}/${path}` : undefined
}

async function build() {
  const source = JSON.parse(await readFile(SOURCE_FILE, 'utf8'))
  const plugins = []
  for (const plugin of source.plugins) {
    const repo = await gh(`repos/${plugin.repo}`)
    const { versions, manifest, downloads } = plugin.source === 'npm'
      ? await npmVersions(plugin)
      : await gitVersions(plugin, repo.default_branch)
    if (versions.length === 0) throw new Error(`${plugin.name}: 没有可用版本`)
    const icon = await iconUrl(plugin, manifest, repo.default_branch)
    const keywords = [...new Set(manifest?.keywords ?? [])].slice(0, 12)
    const sortKeys = { github_stars: repo.stargazers_count, ...(downloads === undefined ? {} : { npm_weekly_downloads: downloads }) }
    plugins.push({
      name: plugin.name,
      title: plugin.title,
      description: plugin.description,
      ...(icon ? { icon } : {}),
      author: plugin.author,
      homepage: `https://github.com/${plugin.repo}#readme`,
      repository: { url: `https://github.com/${plugin.repo}`, ...(plugin.directory ? { directory: plugin.directory } : {}) },
      metadata: { category: plugin.category, keywords, labels: [...plugin.labels, plugin.source], sortKeys },
      versions
    })
  }
  const index = parseMarketIndex({
    format: 1,
    title: source.title,
    description: source.description,
    metadata: { categories: source.categories, labels: source.labels, sortKeys: source.sortKeys },
    plugins
  }, INDEX_URL)
  for (const plugin of index.plugins) console.log(`${plugin.name.padEnd(40)} ${plugin.metadata.labels.at(-1).padEnd(4)} ${String(plugin.versions.length).padStart(3)} 个版本  最新 ${plugin.versions[0].version}`)
  return index
}

const checkOnly = process.argv.includes('--check')
const index = checkOnly
  ? parseMarketIndex(JSON.parse(await readFile(INDEX_FILE, 'utf8')), INDEX_URL)
  : await build()
if (!checkOnly) await writeFile(INDEX_FILE, `${JSON.stringify(index, null, 2)}\n`)
console.log(`索引校验通过：${index.plugins.length} 个插件，${index.plugins.reduce((sum, plugin) => sum + plugin.versions.length, 0)} 个版本`)
