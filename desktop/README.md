# MAX COOKING v0.21.0 桌面版

面向 64 位 Windows。用户双击项目根目录的 **MAX COOKING.exe**。运行环境是 Windows 自带或已安装的 .NET Framework 和 Microsoft Edge WebView2 Runtime。本机已验证。桌面程序没有安装向导、命令窗口或外部浏览器标签页。

## 运行

- 程序包内包括网页、界面样式与图片、Node、llama.cpp 运行文件、WebView2 加载器和第三方声明。首次运行按构建 ID 展开到 `%LOCALAPPDATA%\MAX-COOKING\app`。浏览器组件的用户数据另存于 WebView 目录。
- 桌面入口显示 J7 U4 I7 C6 E8 R5 S4。每次 COOK 默认重抽种子，点「随机」可以固定，手动输入或导入配方也会固定。默认优先选择程序旁 `models` 里已有的 9B，只有一份其他权重时选择该文件。有多份其他权重时可以在模型设置中选择。缺少模型时直接离线。GGUF 独立分发。
- 原生窗口启动独占随机端口的本机中转。它只监听回环地址。COOK 在本机模型运行前先核对模型 ID，必要时载入 GGUF。加载失败会明确提示。正在运行的外部同名模型可复用，窗口关闭不会停止它。程序自启的模型在中转退出时释放。
- 选「配方 → 纯 xQcify」会调至 J7 U1 I1 C6 E7 R1 S7。I1 R1 S1–7 只用内置词库，保留已选的模型。I2–4 R1 S1–7 的多句重音选择可在已选模型上进行。打开「简报」可试用五条完整需求。
- 中文和英文发言均可使用离线词库。[Codex 与 Claude Code 插件](../plugins/README.md)独立分发，由当前会话补充片段，桌面程序无需运行。
- 本机生成不会请求云模型。OpenCode 需要在界面单独选择。网页开发模式的命令脚本与桌面启动无关。简报为空时只显示离线演示。

## 开发与验证

GitHub Actions 使用 `./desktop/build.ps1 -Restore -RestoreRuntime`。这个组合从上游下载指定版本的 WebView2 SDK 和 llama.cpp Windows x64 Vulkan 运行库，验证 SHA-256 后解压到 `.local`，不依赖预装的 llama.cpp。Node 目录缺少 C++ 运行库时，脚本通过 Visual Studio Installer 的 vswhere 查找 x64 Visual C++ Redistributable 组件。构建无需 GGUF 权重。

在仓库根目录构建，使用 Windows 的 64 位 .NET Framework 编译器和 PowerShell。构建机使用 Node 24.24.0、llama.cpp b11671 Windows x64 Vulkan、Microsoft.Web.WebView2 1.0.2903.40。需要能找到 node.exe 和 llama-server.exe。可指定环境变量 LLAMA_SERVER。首次准备 SDK 和许可文件可运行 `desktop\build.ps1 -Restore`，之后运行 `desktop\build.ps1`。加 `-StageOnly` 可仅构建到新的临时目录并返回文件路径，方便在旧程序运行时先验证资源。构建缓存保存在 `.local`，无需随 EXE 分发。

`-Verify` 编译独立的隐藏测试窗口。只有执行测试程序才会提交两道本机样题。正式包不包含该窗口的测试逻辑。测试代码记录最终正文和模型可见字段，不读取推理字段。用 `node tests/record-desktop.cjs` 校对并导出这两份记录。生成器界面与记录必须逐字相同，模型 ID 必须匹配，且每题正好一次 POST。

`node tests/speech-gallery.cjs` 用存档生成[对照页](../preview/v016-speech.html)。`node tests/speech-study.cjs <Transcripts目录>` 可对 [ctlst 的同一版本字幕](https://github.com/ctlst/xqc-vibe-coding/tree/e8b46743a039cdc2ef66779f57bfb5688d953642/Transcripts) 做计数。只随项目保留汇总数据，不分发整段字幕。
