# MAX COOKING · Showtime

[**下载 Showtime v0.20.1**](https://github.com/Halcyone-Hammond/xQ-coding/releases/download/v0.20.1/MAX-COOKING-v0.20.1-Showtime.zip) · [独立 xQc-Mark](https://github.com/Halcyone-Hammond/xQ-coding/releases/download/v0.20.1/xQc-Mark-v5.zip) · [会话插件](https://github.com/Halcyone-Hammond/xQ-coding/releases/download/v0.20.1/MAX-COOKING-plugins-v0.20.1.zip) · [版本说明与校验值](https://github.com/Halcyone-Hammond/xQ-coding/releases/tag/v0.20.1)

把一句想法变成一条有直播语气、会改口、能跟弹幕吵架的中英文 Prompt。自己控制要不要发散、怎么表达、派多少人干活。已有成稿可以直接交给 xQc-Mark 评分。

![MAX COOKING 控制台，32 种人格、七个滑杆和 COOK 按钮](docs/console.png)

## 第一次用

解压完整的 **Showtime.zip**，按需要打开其中一个入口。

| 入口 | 用法 |
|---|---|
| `MAX COOKING.exe` | Windows x64 桌面程序。输入想法，调好滑杆，点 **COOK**。需要 .NET Framework 和 Edge WebView2。 |
| `index.html` | 用浏览器打开，直接体验离线词库。 |
| `xQc-Mark.html` | 导入 TXT 或项目 JSON，也可以粘贴成稿，点 **开始评分**。 |
| `Macau/mark5-933539.html` | 展开四份原稿，核对旧分、新分和每一条依据。 |

离线使用无需模型或账户。想让本机模型提供创意片段，把兼容的聊天 GGUF 放入 `models/` 后重新打开桌面程序，核对界面上的模型名。权重单独下载。选择远程模型后，请留意服务商和账户用量。

## JUICERS

| 控制 | 影响 |
|---|---|
| J · Juice | 语气、停顿、复读和改口。J7 是日常档，J10 是持续亢奋。 |
| U · Understanding | 对题材的了解程度，以及解释和专业用词的深浅。 |
| I · Imagination | 允许围绕原意增加多少想法。想保留已有要求可选「纯 xQcify」。 |
| C · Cinematics | 动作、声音、形容词和电影感。 |
| E · Elaboration | 细节展开与篇幅。 |
| R · Radio Chatter | 弹幕出现的频率，以及主讲怎样回应。 |
| S · Swarm | 分工和动员程度。S0 停止生成。 |

试试 `I wanna make a movie of my China trip, Macau only.`。查看同一题目的 [Codex J7](preview/v020-showtime-933539/codex-j7.txt)、[9B J7](preview/v020-showtime-933539/9b-j7.txt)、[Codex J10](preview/v020-showtime-933539/codex-j10.txt) 和 [9B J10](preview/v020-showtime-933539/9b-j10.txt)。[完整评分表](preview/mark5-933539.csv)保留新旧两版数据。每档每个模型只有一份样本。

## xQc-Mark 5

![独立评分台的十项得分](docs/xqc-mark.png)

**xQc-Mark** 衡量语流、口吻和提需求的结构。**Entertainment 2** 观察碎嘴、节奏、临场反应和回扣。**日常开麦** 比较主讲语流与英文字幕样本的相似度。后两项单列。评分基于本地规则，隐含因果、反讽和复杂指代可能漏判。[评分方法与边界](scorer/README.md)

## Codex 与 Claude Code

- [生成插件安装说明](plugins/README.md) · Codex 用 `$max-cooking:xqcify`，Claude Code 用 `/max-cooking:xqcify`。
- [评分插件安装说明](mark-plugin/README.md) · Codex 用 `$xqc-mark:score 给刚才的 Prompt 打分，列出扣分依据。`

插件脚本使用 Node.js 20.1 或更新版本。脚本在本地运行，宿主会话按当前账户的规则计费。

## 从源码构建

在仓库根目录运行以下命令。网页和插件只用 Node.js 内置模块。

```sh
node build.cjs
node build-plugin.cjs
node build-mark.cjs
node --test tests/mark5.test.cjs
node tests/mark5-rescore.cjs
```

三个构建命令分别生成主页面、生成插件库、评分页面及评分插件库。重评脚本校验四份 TXT 的 SHA-256、旧版归档和新版结果，不调用模型。[Windows 桌面构建](desktop/README.md)还需要 llama.cpp、WebView2 SDK 和 .NET Framework。桌面构建完成后，运行 `python release/showtime.py` 可制作完整包、插件包、评分包和校验清单。

## English

Download the [Showtime ZIP](https://github.com/Halcyone-Hammond/xQ-coding/releases/latest) and extract it. Launch `MAX COOKING.exe` on Windows x64, or open `index.html` on any desktop browser for offline use. Open `xQc-Mark.html` to score existing prompts. The app supports English and Chinese output. Optional GGUF model weights are distributed separately.

An independent xQc-inspired fan project. Generated speech and chat are fictional. The scores are heuristic estimates. The desktop build embeds third-party notices. [Caption reference](https://github.com/ctlst/xqc-vibe-coding/tree/e8b46743a039cdc2ef66779f57bfb5688d953642/Transcripts)
