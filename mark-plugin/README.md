# xQc-Mark 5

给一条已写好的 Prompt 打分。xQc-Mark 衡量提需求时的口吻和结构，Entertainment 2 衡量表演，日常开麦只对照英文语流。三者分开看。无需启动 MAX COOKING 或下载模型。

## Codex 插件

保留整个 `mark-plugin` 目录。需要已安装 Codex CLI 和 Node.js 20 或更新版。在该目录执行以下命令。

```powershell
codex plugin marketplace add .
codex plugin add xqc-mark@xqc-mark-local
```

在新会话中输入 `$xqc-mark:score 给我刚才那段 Prompt 打分，逐项列出扣分依据。` 也可指定一个 TXT 文件或带成稿的 MAX COOKING 项目 JSON。插件只评分。Codex 会话按账户常规方式使用额度，实际计算由本地脚本完成，脚本不请求任何模型服务。

## 命令行

在当前目录运行以下示例，无需安装插件。也可以把自己的 TXT 或项目 JSON 文件路径放在脚本名后。

```powershell
"Build a timer. Keep the pause button." | node ./xqc-mark/scripts/score.cjs
"Build a timer. Keep the pause button." | node ./xqc-mark/scripts/score.cjs --brief "Build a timer." --recipe 7.4.7.6.8.5.4 --json
```

脚本读取 UTF-8。不给文件时从标准输入读取。加 `--input-json` 可传一行 JSON，例如 `{"text":"I want a clock. When I hit the bell, stop the clock.","brief":"Design a clock.","recipe":"7.4.7.6.8.5.4"}`。配方也接受 MC3 短码。`--json` 输出每条评分依据，可能有正文摘句。脚本忽略旧评分字段，只从原文和评分条件重新计算。
