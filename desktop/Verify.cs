// Only linked into the verification build. It has no visible or interactive windows.
using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;
namespace MaxCooking {
    sealed partial class Studio {
        async void Verify(CoreWebView2 web) {
            try {
                var root=Path.Combine(Start.Home, ".local");
                for (int take=0;take<2;take++) {
                string key = take==0?"mug":"recorder";
                string topic = take==0?"Design a mug that makes my cheap tea feel expensive.":"Make a voice recorder for people who forget why they walked into a room.";
                if(take>0) await web.ExecuteScriptAsync("document.querySelector('#result').close()");
                var initial=await web.ExecuteScriptAsync(@"(()=>{
                    const q=s=>document.querySelector(s);
                    window.takes.length=0;
                    const view={title:document.title,model:q('#routeModel').textContent,
                      levels:Array.from(document.querySelectorAll('.fader'),f=>f.getAttribute('aria-valuenow'))};
                    q('#seed').value='933539'; q('#seed').dispatchEvent(new Event('change'));
                    q('#prompt').value='"+topic+@"';
                    q('#prompt').dispatchEvent(new Event('input',{bubbles:true}));
                    q('#cook').click();
                    return view
                })()");
                File.WriteAllText(Path.Combine(root,key+"-start.json"),initial);
                await Task.Delay(800);
                using(var file=File.Create(Path.Combine(root, key+"-cooking.png")))
                    await web.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,file);
                for(var i=0;i<700;i++) {
                    if (await web.ExecuteScriptAsync("document.querySelector('#result').open")=="true") break;
                    await Task.Delay(500);
                }
                await Task.Delay(2400);
                var result=await web.ExecuteScriptAsync(@"(()=>{
                    const q=s=>document.querySelector(s);
                    return {brief:q('#prompt').value,calls:window.takes.length,content:window.takes[0],source:q('#resultBadge').textContent,text:q('#output').value,seed:q('#seed').value,stats:q('#replyStats').textContent,
                    status:q('#debugStatus').textContent}
                })()");
                File.WriteAllText(Path.Combine(root,key+"-result.json"),result);
                if(!result.Contains("HTTP 200")) throw new IOException("COOK failed");
                using(var file=File.Create(Path.Combine(root,key+"-oracle.png")))
                    await web.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,file);
                }
            } catch(Exception ex) {Start.Failure(ex);}
            Close();
        }
    }
}
