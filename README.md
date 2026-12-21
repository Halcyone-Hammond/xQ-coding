# MAX COOKING · Showtime

[**下载 Showtime v0.21.0**](https://github.com/Halcyone-Hammond/xQ-coding/releases/download/v0.21.0/MAX-COOKING-v0.21.0-Showtime.zip) · [独立 xQc-Mark](https://github.com/Halcyone-Hammond/xQ-coding/releases/download/v0.21.0/xQc-Mark-v5.zip) · [Codex / Claude Code 插件](https://github.com/Halcyone-Hammond/xQ-coding/releases/download/v0.21.0/MAX-COOKING-plugins-v0.21.0.zip) · [版本说明](https://github.com/Halcyone-Hammond/xQ-coding/releases/tag/v0.21.0)

把一句想法变成一条有直播语气、会改口、能跟弹幕吵架的中英文 Prompt。自己控制要不要发散、怎么表达、派多少人干活。已有成稿可以直接交给 xQc-Mark 评分。

> **【整活】xQ-Coding 并非循环 Transformer（Looped Transformer）。** 发布会里说的「Loop」指的是这样一段模拟互动——弹幕质疑，主播反驳，反驳到一半又改口了。项目没有在模型内部反复调用同一组 Transformer 层来迭代更新隐藏状态。

## v0.21.0 的两组对比

用同一条需求，先固定种子和构思，再一次动一个滑杆。

- **想保留原句，只改说话方式？** 把 J 从 1 调到 5。现在有 100 组中英词句可用于开场、停顿、改口和收尾。比如 `Actually… {line}` 和「其实……{line}」会把那句话放回原处。完整包里的 `J1-J5-EN-ZH.csv` 可直接查阅。
- **想让观众跟主播多聊几轮？** 用支持发散的创作需求，设 I ≥ 5、E ≥ 8，再把 R 调到 9 或 10。三位观众可以在三个不同段落各插一句，主播分别回应。短稿、锁定段落、固定原句和明确要求不插话的稿子不会强制补足三轮。

## 第一次用

解压完整的 **Showtime.zip**，按需要打开其中一个入口。

| 入口 | 用法 |
|---|---|
| `MAX COOKING.exe` | Windows x64 桌面程序。输入想法，调好滑杆，点 **COOK**。需要 .NET Framework 和 Edge WebView2。 |
| `index.html` | 用浏览器打开，直接体验离线词库。 |
| `xQc-Mark.html` | 导入 TXT 或项目 JSON，也可以粘贴成稿，点 **开始评分**。 |

离线使用无需模型或账户。想让本机模型提供创意片段，把兼容的聊天 GGUF 放入 `models/` 后重新打开桌面程序，核对界面上的模型名。权重单独下载。选择远程模型后，请留意服务商和账户用量。

## JUICERS

| 控制 | 影响 |
|---|---|
| J · Juice | 语气、停顿、复读和改口。J1 至 J5 用低强度词库，J7 是日常档，J10 是持续亢奋。 |
| U · Understanding | 对题材的了解程度，以及解释和专业用词的深浅。 |
| I · Imagination | 允许围绕原意增加多少想法。想保留已有要求可选「纯 xQcify」。 |
| C · Cinematics | 动作、声音、形容词和电影感。 |
| E · Elaboration | 细节展开与篇幅。 |
| R · Radio Chatter | 弹幕出现的频率，以及主讲怎样回应。 |
| S · Swarm | 分工和动员程度。S0 停止生成。 |

以下对照资料仅供源码研究，不随发行包提供。试试 `I wanna make a movie of my China trip, Macau only.`。查看同一题目的 [Codex J7](preview/v020-showtime-933539/codex-j7.txt)、[9B J7](preview/v020-showtime-933539/9b-j7.txt)、[Codex J10](preview/v020-showtime-933539/codex-j10.txt) 和 [9B J10](preview/v020-showtime-933539/9b-j10.txt)。[完整评分表](preview/mark5-933539.csv)保留新旧两版数据。每档每个模型只有一份样本。

## xQc-Mark 5

![独立评分台的十项得分](docs/xqc-mark.png)

**xQc-Mark** 衡量语流、口吻和提需求的结构。**Entertainment 2** 观察碎嘴、节奏、临场反应和回扣。**日常开麦** 比较主讲语流与英文字幕样本的相似度。后两项单列。评分基于本地规则，隐含因果、反讽和复杂指代可能漏判。[评分方法与边界](scorer/README.md)

## Codex 与 Claude Code

生成插件面向 Codex 和 Claude Code，**不保证 Claude Code 可用**。评分插件面向 Codex。

- [生成插件安装说明](plugins/README.md) · Codex 用 `$max-cooking:xqcify`，Claude Code 用 `/max-cooking:xqcify`。
- [评分插件安装说明](mark-plugin/README.md) · Codex 用 `$xqc-mark:score 给刚才的 Prompt 打分，列出扣分依据。`

插件脚本使用 Node.js 20.1 或更新版本。脚本在本地运行，宿主会话按当前账户的规则计费。

## 从源码构建

在仓库根目录运行以下命令。网页和插件只用 Node.js 内置模块。

```sh
node build.cjs
node build-plugin.cjs
node build-mark.cjs
node --test tests/mark5.test.cjs tests/quiet-radio.test.cjs
node tests/mark5-rescore.cjs
```

三个构建命令分别生成主页面、生成插件库、评分页面及评分插件库。重评脚本校验四份 TXT 的 SHA-256、旧版归档和新版结果，不调用模型。[Windows 桌面构建](desktop/README.md)还需要 llama.cpp、WebView2 SDK 和 .NET Framework。

## 发布纯净包

### GitHub Actions 自动发布

为要发布的提交推送新的稳定版 tag。以下命令以 `v0.22.0` 为例。

```sh
git tag -a v0.22.0 -m "Showtime v0.22.0"
git push origin refs/tags/v0.22.0
```

[Clean release](.github/workflows/release.yml) 仅在推送新的 `v主版本.次版本.修订号` tag 时发布。分支推送、预发布 tag、移动或删除已有 tag 均不会发布。在 **Actions → Clean release → Run workflow** 可手动试跑，下载保留 7 天的构建产物。手动运行始终跳过发布，版本号取自 [Codex 生成插件清单](plugins/max-cooking/.codex-plugin/plugin.json)。

1. Windows 任务在临时检出目录中将 tag 写入网页、生成插件和启动说明，渲染 [Release 说明模板](release/NOTES.md)，不回写源码。
2. 构建网页和插件，运行全部 Node 测试、词库和评分回归检查。恢复并校验桌面依赖，编译 Windows x64 程序，打包后解压检查词库、版本、校验值和两个插件。
3. 只有发布任务可写入 Release。它核对 tag 所指的提交，创建草稿，上传三个 ZIP 并比对 GitHub 返回的 SHA-256，全部一致后才公开。发布说明会附上 GitHub 自动生成的变更记录。无需配置个人令牌。

同名 Release 或草稿不会被覆盖。若上传中断，先检查对应草稿，确认是失败任务留下的草稿后再删除该草稿并重跑工作流。已公开的版本需要修复时，请使用新版本号。

### 本地打包

本地使用同一份插件清单中的版本号。完成网页、插件和[桌面构建](desktop/README.md)后，在仓库根目录用 Python 3.9+ 运行以下命令。

```sh
python release/showtime.py
```

- 只上传 `dist/v<版本号>/` 下的完整包、插件包和评分包三个 ZIP。控制台会列出 SHA-256，供上传后核对。目录里有额外文件时，脚本会停止并列出文件名。
- 仅打包清单中的程序、插件、文档和功能资源。保留离线词典、双语词句和评分基准。词典由源码直接生成，排除模型回放。历史项目、生成样本、评分记录、本机配置和模型权重均不随包分发。
- 发布说明和插件说明须注明生成插件面向 Codex 和 Claude Code，**不保证 Claude Code 可用**。评分插件面向 Codex。
- 单独构建评分包可运行 `python scorer/package.py`。它与完整发布使用同一份评分文件清单。

## English

Version 0.21.0 adds 100 English–Chinese phrase pairs for quieter J1–J5 delivery. R9 and R10 support three separate chat replies in eligible long-form creative prompts.

Download the [Showtime ZIP](https://github.com/Halcyone-Hammond/xQ-coding/releases/latest) and extract it. Launch `MAX COOKING.exe` on Windows x64, or open `index.html` on any desktop browser for offline use. Open `xQc-Mark.html` to score existing prompts. The app supports English and Chinese output. Optional GGUF model weights are distributed separately.

An independent xQc-inspired fan project. Generated speech and chat are fictional. The scores are heuristic estimates. The desktop build embeds third-party notices. [Caption reference](https://github.com/ctlst/xqc-vibe-coding/tree/e8b46743a039cdc2ef66779f57bfb5688d953642/Transcripts)

## 许可 / License

本项目的原创内容采用 [MIT + NO CLAUDE 许可证（MITNC-1.0）](LICENSE)。除第 2 条列明的 Anthropic 及其他排除对象外，使用者可按许可条款使用、修改、分发和销售这些内容。再分发和衍生作品须遵守第 2 条，并按第 1 条保留相关声明。第三方素材、依赖及模型仍适用各自的许可条款。

Original work in this repository is licensed under the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE). Anyone except Anthropic and the other parties excluded by Section 2 may use, modify, distribute and sell the work under these terms. Redistributions and derivatives remain subject to Section 2 and the notice requirements in Section 1. Third-party assets, dependencies and models remain subject to their own terms.
