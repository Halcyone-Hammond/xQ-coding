**MAX COOKING · Showtime v0.21.0**

下载 **MAX-COOKING-v0.21.0-Showtime.zip** 并完整解压。Windows x64 双击 `MAX COOKING.exe`，其他系统可在浏览器中打开 `index.html` 使用离线功能。无须下载模型即可开始。

### 这次改了什么

- **J1 到 J5 有了自己的语气。** 新增 100 组中英对照词句，分别用在开场、停顿、改口和收尾。完整包里的 `J1-J5-EN-ZH.csv` 可以直接打开查看。
- **R9 和 R10 可以接三轮弹幕。** 在允许发散的长篇创作中，三位观众分段发言，主播逐条回应。用 I ≥ 5、E ≥ 8 试试。明确禁止插话、锁定段落、固定原句等限制仍优先。
- **短英文需求也能接着展开。** 例如输入 `I want to make GTA 7`，生成器会把开头的意愿表达和实际题材分开处理。
- **评分与回放。** 本次保留 xQc-Mark 5，旧版试听样本可按原规则回放。桌面、网页和会话插件共用更新后的编排逻辑。

| 下载内容 | 用途 |
|---|---|
| MAX-COOKING-v0.21.0-Showtime.zip | 完整桌面版、网页、双语词库、插件、评分台和示例 |
| MAX-COOKING-plugins-v0.21.0.zip | 两个插件及使用说明 |
| xQc-Mark-v5.zip | 独立离线评分台、Codex 评分插件、四份原稿和对照表 |
| SHA256SUMS.txt | 以上三个压缩包的 SHA-256 校验值 |

桌面版需要 Windows x64、.NET Framework 和 Microsoft Edge WebView2。GGUF 权重单独下载。扩展脚本需要 Node.js 20.1+，宿主会话遵循当前账户的计费设置。下方 Source code 为开发者源码。本项目为非官方创作工具。

**English**
J1–J5 gain 100 bilingual phrase pairs. R9–R10 can stage three separate viewer exchanges in longer creative drafts.

Extract the Showtime ZIP and launch `MAX COOKING.exe` on Windows x64, or open `index.html` for browser-only use. Open `xQc-Mark.html` for offline scoring. No model weights or credentials are bundled. The generated speech is fictional. This release is an independent fan project.
