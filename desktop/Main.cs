using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Drawing;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace MaxCooking {
    static class Start {
        public static string Root;
        public static readonly string Home = Path.GetDirectoryName(Application.ExecutablePath);
        public static readonly string Data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "MAX-COOKING");
        [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr mode);
        [STAThread]
        static void Main() {
            try { SetProcessDpiAwarenessContext(new IntPtr(-4)); } catch (EntryPointNotFoundException) { }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            try {
                // Content is built from an explicit allow-list, not the project directory.
                var assembly = Assembly.GetExecutingAssembly();
                var cache = Path.Combine(Data, "app");
                var target = Path.Combine(cache, assembly.ManifestModule.ModuleVersionId.ToString("N"));
                if (!Directory.Exists(target)) {
                    var stage = Path.Combine(cache, "staging-" + Guid.NewGuid().ToString("N"));
                    Directory.CreateDirectory(stage);
                    using (var payload = assembly.GetManifestResourceStream("Cooking.App"))
                    using (var zip = new ZipArchive(payload, ZipArchiveMode.Read))
                        zip.ExtractToDirectory(stage);
                    try { Directory.Move(stage, target); }
                    catch (IOException) { if (!Directory.Exists(target)) throw; }
                }
                Root = target;
                AppDomain.CurrentDomain.AssemblyResolve += delegate(object sender, ResolveEventArgs args) {
                    var name = new AssemblyName(args.Name).Name;
                    if (name != "Microsoft.Web.WebView2.Core" && name != "Microsoft.Web.WebView2.WinForms") return null;
                    return Assembly.LoadFrom(Path.Combine(Root,name+".dll"));
                };
                RunWindow();
            } catch (Exception e) { Failure(e); }
        }
        [MethodImpl(MethodImplOptions.NoInlining)]
        static void RunWindow() {
            CoreWebView2Environment.SetLoaderDllFolderPath(Root);
            using(var window = new Studio()) Application.Run(window);
        }
        internal static void Failure(Exception e) {
#if VERIFY
            File.WriteAllText(Path.Combine(Home,".local","native-error.txt"), e.ToString());
            Environment.ExitCode = 1;
#else
            MessageBox.Show("启动未完成。请检查磁盘空间和 Windows 的 WebView2 运行时。\n\n"+e.Message,"MAX COOKING",MessageBoxButtons.OK, MessageBoxIcon.Warning);
#endif
        }
    }

    sealed partial class Studio : Form {
        readonly WebView2 screen = new WebView2();
        readonly Label warm = new Label();
        Process host;
        bool closing;
        public Studio() {
            Text = "MAX COOKING";
            Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            BackColor = Color.FromArgb(23,21,15);
            var area = Screen.PrimaryScreen.WorkingArea;
            StartPosition = FormStartPosition.CenterScreen;
            float scale;
            using (var graphics = Graphics.FromHwnd(IntPtr.Zero)) scale = Math.Max(1,graphics.DpiX / 96f);
            Size = new Size((int)Math.Min(1580*scale,area.Width*.94), (int)Math.Min(1030*scale,area.Height*.94));
            MinimumSize = new Size(420,420);
            if (area.Width<=1540*scale || area.Height<=950*scale) WindowState = FormWindowState.Maximized;
            warm.Dock = DockStyle.Fill;
            warm.Text = "✦   M A X   C O O K I N G   ✦";
            warm.Font = new Font("Consolas", 20, FontStyle.Bold);
            warm.TextAlign = ContentAlignment.MiddleCenter;
            warm.ForeColor = Color.FromArgb(255,203,108);
            screen.Dock = DockStyle.Fill;
            screen.DefaultBackgroundColor = BackColor;
            Controls.Add(screen);
            Controls.Add(warm);
            warm.BringToFront();
#if VERIFY
            ShowInTaskbar = false;
            Opacity = 0;
            WindowState = FormWindowState.Normal;
#endif
        }
        async Task<string> Launch() {
            var info = new ProcessStartInfo(Path.Combine(Start.Root,"node.exe"),"host.cjs");
            info.WorkingDirectory = Start.Root;
            info.CreateNoWindow = true;
            info.WindowStyle = ProcessWindowStyle.Hidden;
            info.UseShellExecute = false;
            info.RedirectStandardInput = info.RedirectStandardOutput = info.RedirectStandardError = true;
            var env = info.EnvironmentVariables;
            env.Remove("NODE_OPTIONS");
            env.Remove("NODE_PATH");
            env.Remove("OPENCODE_API_KEY");
            env["MC_HOME"] = Start.Home;
            env["Path"] = Start.Root + ";" + env["Path"];
            env["LLAMA_SERVER"] = Path.Combine(Start.Root, "runtime", "llama-server.exe");
            host = Process.Start(info);
            host.BeginErrorReadLine();
            var ready = host.StandardOutput.ReadLineAsync();
            if (await Task.WhenAny(ready, Task.Delay(15000)) != ready) throw new TimeoutException("本机服务超时。");
            Uri url;
            if (!Uri.TryCreate(await ready,UriKind.Absolute,out url) || url.Host!="127.0.0.1" || url.Scheme!="http" || url.AbsolutePath!="/")
                throw new IOException("本机服务未能启动。");
            Drain(host.StandardOutput);
            return url.AbsoluteUri;
        }
        static async void Drain(StreamReader output) {
            try { while (await output.ReadLineAsync()!=null) { } }
            catch (IOException) { } catch (ObjectDisposedException) { }
        }
        protected override async void OnShown(EventArgs e) {
            base.OnShown(e);
            try {
                string url = await Launch();
                if (closing) return;
                var env = await CoreWebView2Environment.CreateAsync(null,Path.Combine(Start.Data,"WebView"));
                if (closing) return;
                await screen.EnsureCoreWebView2Async(env);
                if (closing) return;
                var web = screen.CoreWebView2;
                web.Settings.AreHostObjectsAllowed = false;
                web.Settings.IsWebMessageEnabled = false;
                web.Settings.IsStatusBarEnabled = false;
                web.Settings.IsSwipeNavigationEnabled = false;
                web.NewWindowRequested += (s,args)=>args.Handled = true;
                web.NavigationStarting += (s,args)=> {
                    if (args.Uri != url && !args.Uri.StartsWith(url+"#",StringComparison.Ordinal)) args.Cancel = true;
                };
                web.NavigationCompleted += (s,args)=> {
                    if (closing) return;
                    if (!args.IsSuccess) {
                        Start.Failure(new IOException("无法打开生成器。"+args.WebErrorStatus.ToString()));
                        Close();
                        return;
                    }
                    warm.Visible = false;
                    screen.Focus();
#if VERIFY
                    Verify(web);
#endif
                };
#if VERIFY
                // Observe only the visible answer on the synthetic local test request.
                await web.AddScriptToExecuteOnDocumentCreatedAsync(@"{
                  const send=window.fetch.bind(window);
                  window.takes=[];
                  window.fetch=async (...args)=>{
                    const reply=await send(...args);
                    if(String(args[0]).endsWith('/chat/completions') && args[1]?.method==='POST'){
                      const raw=await reply.clone().json();
                      window.takes.push(raw.choices?.[0]?.message?.content);
                    }
                    return reply
                  };
                }");
#endif
                web.Navigate(url);
            } catch (Exception ex) {
                if (!closing) { Start.Failure(ex); Close(); }
            }
        }
        protected override void OnFormClosed(FormClosedEventArgs e) {
            closing = true;
            if (host != null) {
                try {
                    if (!host.HasExited) {
                        host.StandardInput.Close();
                        if (!host.WaitForExit(3500)) host.Kill();
                    }
                } catch (IOException) { } catch (InvalidOperationException) { }
                host.Dispose();
            }
            base.OnFormClosed(e);
        }
    }
}
