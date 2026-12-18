# awesome-tokenworks

词元工坊（TokenWorks）插件，以及中科大同学制作的 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）插件的索引源。非官方社区项目。

| 文件 | 作用 |
|---|---|
| [`index.json`](index.json) | DSH「插件索引格式 1」索引文件，即索引源本体 |
| [`plugins.json`](plugins.json) | 人工维护的源清单：每个插件的来源、仓库与中英文展示信息 |
| [`scripts/build-index.mjs`](scripts/build-index.mjs) | 由 `plugins.json` 生成并校验 `index.json` |

## 添加索引源

DSH 不内置任何索引源，要先打开实验性的「自定义插件索引」组合包：

1. 打开 **插件**，在 **实验性插件** 下打开 **自定义插件索引**。
2. 进入 **发现** 标签页，点 **添加索引源**，填入下面任一地址：

| 方式 | 地址 |
|---|---|
| HTTP 索引源 | `https://awesome-tw.enthusjast.cc/index.json` |
| Git 索引源 | `git+https://github.com/Enthusjast/awesome-tokenworks.git` |

HTTP 索引源由 GitHub Pages 发布在自定义域名 `awesome-tw.enthusjast.cc` 上，读取仓库根目录的 `index.json`。Git 索引源读取默认分支根目录的 `index.json`，也可以用 `?path=…&ref=…` 指定其他路径或引用。

> [!IMPORTANT]
> 两个地址都要等仓库推送、GitHub Pages 部署完成之后才会生效。
> 索引是第三方内容：插件的标题、描述、图标、作者和来源都由索引决定，DSH 只校验文件格式。安装前请核对确认框里的来源。

## 已收录的插件

「词元工坊」与科大服务相关的插件排在前面，其余是中科大同学制作的通用 DSH 插件。版本、发布时间与 `engines.dsh` 见 `index.json`。

| 插件 | 标题 | 作用 | 作者 | 来源 | 仓库 |
|---|---|---|---|---|---|
| `dsh-ustc-campus` | 科大校园工作台 | 课表、成绩、Blackboard 作业、二课、图书馆、班车、评课与校园资讯 | TwinJades | npm | [TwinJades/dsh-ustc-campus](https://github.com/TwinJades/dsh-ustc-campus) |
| `dsh-ustc-notifai` | NotifAI 全校通知 | 全校 137 个公开来源的通知与截止，本机缓存加独立 MCP 工具 | Enthusjast | Git | [Enthusjast/dsh-ustc-notifai](https://github.com/Enthusjast/dsh-ustc-notifai) |
| `dsh-ustc-catalog` | USTC Catalog 课程查询 | 课程、培养方案、教学班、教室与考试查询，38 个 `ustc_*` 工具 | Enthusjast | npm | [Enthusjast/dsh-ustc-catalog](https://github.com/Enthusjast/dsh-ustc-catalog) |
| `dsh-llm-ustc` | 科大大模型 Provider | `ustc` 模型 provider，支持 API Key 或词元工坊登录，按需走 iWAN | USTC-XeF2 | npm | [USTC-XeF2/dsh-llm-ustc](https://github.com/USTC-XeF2/dsh-llm-ustc) |
| `@cloudbywu/dsh-ustc-iwan` | USTC iWAN 分流 | 访问 USTC 模型与校内站点时走 ustc-iwan，其余流量不变 | cloudbywu | npm | [cloudbywu/dsh-ustc-iwan](https://github.com/cloudbywu/dsh-ustc-iwan) |
| `dsh-go-tokenworks` | 词元工坊 for DSH Go | 在 DSH Go 里登录词元工坊、用学校模型并远程操控桌面端 | cloudbywu | npm | [cloudbywu/dsh-go-tokenworks](https://github.com/cloudbywu/dsh-go-tokenworks) |
| `dsh-ustc-image` | USTC 网关生图 | 基于 USTC 网关 qwen-image-2.1 的单个 `generate_image` 工具 | AsterionZephyr | Git | [AsterionZephyr/dsh-ustc-image](https://github.com/AsterionZephyr/dsh-ustc-image) |
| `dsh-ustc-quota` | USTC 额度与号池 | 侧栏显示 3h / 12h / 24h 额度，同时是多 Key 号池 | Awenforever | npm | [Awenforever/dsh-ustc-quota](https://github.com/Awenforever/dsh-ustc-quota) |
| `dsh-ustc-usage` | USTC 剩余用量 | 账户菜单内显示网关滚动预算与 RPM、并发、TPM 限额 | AsterionZephyr | Git | [AsterionZephyr/dsh-ustc-usage](https://github.com/AsterionZephyr/dsh-ustc-usage) |
| `dsh-ustc-latex-agent` | USTC Overleaf 协作 | 实时协作编辑 latex.ustc.edu.cn 项目，编译、批注与评论提醒 | Mysti-Lyris | npm | [Mysti-Lyris/dsh-ustc-latex-agent](https://github.com/Mysti-Lyris/dsh-ustc-latex-agent) |
| `@local/tokenworks-git-panel` | Git 面板 | 会话右侧栏的可视化 Git，含按块解决冲突 | charienustc | Git | [charienustc/Tokenworks-git](https://github.com/charienustc/Tokenworks-git) |
| `@nailong/tokenworks-brand` | 奶龙工坊品牌 | 把词元工坊品牌替换为奶龙工坊，另附三款内置桌宠 | TwinJades | Git | [TwinJades/tokenworks-nailong](https://github.com/TwinJades/tokenworks-nailong) |
| `@ustcxiaosheng/dsh-system-monitor` | 系统监控 | 输入框上方悬浮条与侧栏面板，显示 CPU、内存、GPU、显存 | USTC-xiaosheng | npm | [USTC-xiaosheng/dsh-system-monitor](https://github.com/USTC-xiaosheng/dsh-system-monitor) |
| `dsh-human-task` | 人在回路 | 把需要真人观察或操作的任务交给用户并取回结构化结果 | ywgATustcbbs | npm | [ywgATustcbbs/dsh-human-task](https://github.com/ywgATustcbbs/dsh-human-task) |
| `@xsj/dsh-rewind` | 会话回退 | 回退到任意用户消息，打断回合并隐藏尾部 | XSJUSTC | Git | [XSJUSTC/dsh-rewind](https://github.com/XSJUSTC/dsh-rewind) |
| `@xsj/dsh-favourite` | 收藏 | 工作区与会话星标、只看收藏、置顶与 fork 继承 | XSJUSTC | Git | [XSJUSTC/dsh-favourite](https://github.com/XSJUSTC/dsh-favourite) |
| `@xsj/dsh-plugin-manager` | 插件管理器 | 在设置面板里启用、安装、卸载插件并重启实例 | XSJUSTC | Git | [XSJUSTC/dsh-plugin-manager](https://github.com/XSJUSTC/dsh-plugin-manager) |
| `dsh-panel-dock` | 面板停靠 | 插件面板的统一宿主：右侧停靠栏加左侧堆叠 | Awenforever | npm | [Awenforever/dsh-panel-dock](https://github.com/Awenforever/dsh-panel-dock) |
| `dsh-multiview` | 多视图 | 并排 2–4 个真实会话，键盘重排并保存布局 | Awenforever | npm | [Awenforever/dsh-multiview](https://github.com/Awenforever/dsh-multiview) |
| `dsh-darwin-sentinel` | Darwin 信号源 | 挖掘会话日志生成问题工单，可单独当会话体检 | que3sui | npm | [que3sui/dsh-darwin](https://github.com/que3sui/dsh-darwin) |
| `dsh-darwin-forge` | Darwin 插件工厂 | 消费工单合成 config / skill，评测门晋级并可回滚 | que3sui | npm | [que3sui/dsh-darwin](https://github.com/que3sui/dsh-darwin) |

`dsh-go-tokenworks` 面向 DSH Go 手机宿主，不是桌面端 DSH；其余条目按各自的 `engines.dsh` 匹配桌面端与 Web 端。

## 收录标准

- `package.json` 声明 `dsh.bundle`；
- 与词元工坊或科大服务相关，或由中科大同学制作；
- 能按索引格式 1 安装：已发布到 npm，或仓库里已提交入口文件与 `dsh.bundle.patch` 指向的补丁文件。

## 维护

```sh
npm install        # 只装官方索引校验器
npm run build      # 读取 plugins.json，重新生成并校验 index.json（需要 gh 已登录）
npm run check      # 离线校验现有 index.json
```

新增或下架插件只改 `plugins.json`，然后重新生成。生成器对 npm 包列出全部未弃用、声明了 `dsh.bundle` 的版本；对 Git 仓库列出 `vX.Y.Z`、`X.Y.Z`、`<包名>@X.Y.Z` 标签以及默认分支上的版本，并把来源钉到提交。
