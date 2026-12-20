# MAX COOKING · Codex 与 Claude Code 插件

**生成插件面向 Codex 和 Claude Code，不保证 Claude Code 可用。**

把一句想法变成一条可粘贴的 Prompt。默认只给原话加口气和动员。想让当前会话也参与构思，在开头写「日常」。插件不执行 Prompt 里描述的任务。它没有桌面窗口，也不会启动 llama.cpp、读取 GGUF、请求 OpenCode 或索要密钥。

**额度由当前会话决定。** 写创意片段和最后回复都通过你当前登录的 Codex 或 Claude Code 完成。使用订阅时按宿主的适用额度计算，使用 API 或组织配置时取决于相应计费方式。纯 xQcify 的词库计算在本机完成，调用宿主对话本身仍可能计入用量。如果希望完全离线，可以使用桌面版的纯 xQcify。

## 用 Codex

把 ZIP 解压到固定目录。进入其中的 `plugins` 文件夹，确认它下面有 `.agents`、`.claude-plugin` 和 `max-cooking`。使用支持插件的 Codex CLI 运行以下两行。

```powershell
codex plugin marketplace add .
codex plugin add max-cooking@max-cooking-local
```

新开一个 Codex 会话，输入 `$`，从候选中选择 `max-cooking:xqcify`，或使用下面的写法。输入 `codex plugin list --marketplace max-cooking-local` 可核对安装版本。也可以在 [Codex 技能说明](https://developers.openai.com/codex/skills/) 和 [插件制作说明](https://developers.openai.com/codex/plugins/build/) 中查阅加载方式。

```text
$max-cooking:xqcify 给我做个番茄钟。只要开始和暂停，用完别弹通知。
$max-cooking:xqcify 日常 J7 C9 把校园音乐节剪成一支短片。
```

## 用 Claude Code

在同一 `plugins` 文件夹中，以下命令只为本次会话加载插件。也可从项目目录把路径写成解压后的完整路径。

```powershell
claude --plugin-dir ./max-cooking
```

要长期使用，在这个目录启动 Claude Code 后，依次输入下面两条斜杠命令，然后重新进入会话。详见 [Claude Code 本地插件](https://code.claude.com/docs/en/plugins) 和 [插件市场安装说明](https://code.claude.com/docs/en/discover-plugins)。

```text
/plugin marketplace add ./
/plugin install max-cooking@max-cooking-local
```

试一句

```text
/max-cooking:xqcify 日常 J7 C9 把校园音乐节剪成 45 秒预告片，只用已经拍到的画面。
/max-cooking:xqcify S1 Keep the first photo. Change only the lighting in the second one.
```

## 怎么调

| 选择 | 会话能改动的内容 |
| --- | --- |
| 默认纯 xQcify | J7 U1 I1 C6 E7 R1 S7。同语种保留原句，词库在句间加口气，合适时补一句动员。 |
| 日常 | J7 U4 I7 C6 E8 R5 S4。当前会话按题目提供短片段，词库负责选词、弹幕和拼接。 |
| I2–4、R1、S1–7 | 合适的多句稿可让会话挑重音，只收互不重复的原句序号。 |
| S0 或 S1 | S0 关闭生成。S1 单人说。其他档位的分工只写进正文，不会真的派出多个助手。 |
| EN 或 ZH | 指定英文或中文，默认跟随原文。保留原话、数字、标识和指定引语。 |

可以把桌面神谕下「复制设置」的 MC3 行和简报一起发给插件，第二行模型名只作备注。种子固定本地抽签。模型新写的内容仍可不同。要求看配方时会附上 MC3，默认只回正文。

脚本版需要 Node.js 20.1 以上和宿主允许运行本地工具。无需 npm 安装。没有脚本工具时，当前会话按同样的规则模仿口气，无法保证同一种子复现。插件不保管账号或令牌，简报、建议和工具输出仍是所在对话的内容。请按所在工作区的方式处理敏感材料。

这是本地分发包，保留解压目录以便下次更新。项目灵感来自直播表达，非官方作品。
