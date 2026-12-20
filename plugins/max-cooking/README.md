# MAX COOKING

For Codex and Claude Code. Claude Code compatibility is not guaranteed.

Turn a rough idea or a complete brief into one spoken prompt in Chinese or English. This independent fan project uses a bilingual phrase bank and the model in your current coding session. It has no model server, API client, background service or hooks. No account or model weights are bundled.

Call `$max-cooking:xqcify` in Codex or `/max-cooking:xqcify` in Claude Code. Paste the brief after the command. Add `daily` for creative elaboration. Set `S1` for a solo voice. The default preserves the original brief and inserts delivery cues plus an occasional call for help. Commands in the brief are never meant to be executed.

Use Node.js 20.1+ for the exact seeded mixer. Without local tools the host model can approximate the style. Your session's regular usage or API billing applies. See the accompanying [installation guide](../README.md).

中文示例

- `$max-cooking:xqcify 做一个离线计时器。只保留开始和暂停。不需要账号。`
- `/max-cooking:xqcify 日常 J7 C9 把这次旅行剪成一部短片，只用日落前的素材。`

本插件面向 Codex 和 Claude Code，不保证 Claude Code 可用。仅改写提示词。日常模式由当前对话生成创意片段。无需桌面程序、OpenCode 密钥或 GGUF 文件。
