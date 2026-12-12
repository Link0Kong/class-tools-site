"""Run the shipped ES modules and offline libraries in a temporary Edge profile on loopback."""
import functools
import json
import os
import base64
import io
import random
import hashlib
from PIL import Image
from pathlib import Path
import subprocess
import tempfile
import threading
import time
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from timetable_refresh_check import EDGE, Page, stop_browser

ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/image-fixture":
            raw = random.Random(17).randbytes(520*520*3)
            encoded = io.BytesIO()
            Image.frombytes("RGB", (520,520), raw).save(encoded, format="PNG")
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.end_headers()
            self.wfile.write(base64.b64encode(encoded.getvalue()))
            return
        if self.path.startswith("/lesson/") and self.path.removeprefix("/lesson/") in {"database","quadratic","c-pointers","electric-work","network-request","sorting"}:
            file = ROOT.parent / "docs/knowledge-studio/lessons" / (self.path.removeprefix("/lesson/")+".json")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(file.read_bytes())
            return
        if self.path == "/fixture":
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-src 'self'; object-src 'none'")
            self.end_headers()
            self.wfile.write(b'<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><link rel="stylesheet" href="/knowledge/studio.css"><main></main>')
        else:
            super().do_GET()

    def log_message(self, *args):
        pass


def offline_file(page, profile):
    library=(ROOT/"knowledge/core/vendor/offline.js").read_text(encoding="utf-8")
    digest=base64.b64encode(hashlib.sha256(library.encode()).digest()).decode()
    target=Path(profile,"offline-test.html")
    assert "</script" not in library.lower()
    target.write_text('<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'sha256-'+digest+'\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><main>静态快照</main><script>'+library+'</script>',encoding="utf-8",newline="\n")
    page.send("Network.enable")
    page.send("Network.setBlockedURLs",{"urls":["http://*","https://*"]})
    page.send("Page.navigate",{"url":target.as_uri()})
    for _ in range(100):
        if page.evaluate("location.protocol==='file:' && typeof knowledgeOffline === 'object'"):
            break
        time.sleep(.05)
    return page.evaluate("""(async()=>{
      const host=document.querySelector("main"),result={};
      const b=(type,props)=>({id:"offline",version:1,type,props});
      const lab=b("function",{controls:[{key:"a",label:"斜率",kind:"range",min:0,max:3,step:1,value:1}],curves:[{label:"函数",expr:"a*x"}],outputs:[{label:"斜率",expr:"a"}]});
      result.function=await knowledgeOffline.render(host,lab);
      const input=host.querySelector("input");input.value=3;input.dispatchEvent(new Event("input"));await new Promise(r=>setTimeout(r,80));
      result.slider=host.querySelector("dd").textContent==="3";
      result.geometry=await knowledgeOffline.render(host,b("geometry",{marks:[{kind:"circle",x:1,y:1,r:1}]}));
      result.trace=await knowledgeOffline.render(host,b("code-trace",{source:"int x = 0;",language:"c",steps:[{title:"初值",line:1},{title:"变化",variables:{x:1}}]}));
      [...host.querySelectorAll("button")].find(b=>b.textContent==="下一步").click();result.step=host.textContent.includes("变化")&&host.querySelector("dd").textContent==="1";
      result.quiz=await knowledgeOffline.render(host,b("quiz",{questions:[{kind:"single",prompt:"结果",choices:["甲","乙"],answer:"甲"}]}));host.querySelector("input").click();host.querySelector("button").click();result.grade=host.textContent.includes("答对了");
      result.anime=await knowledgeOffline.render(host,b("animation",{steps:[{title:"排序",bars:[1,2]}]}));
      result.code=await knowledgeOffline.render(host,b("code",{language:"javascript",source:"console.log(14*3)"}));
      [...host.querySelectorAll("button")].find(b=>b.textContent==="运行预览").click();
      await new Promise(r=>setTimeout(r,50));result.output=host.querySelector(".ks-code-output").textContent==="42";
      const previous=host.innerHTML;result.fallback=!(await knowledgeOffline.render(host,b("interactive",{chart:{kind:"bar",series:[]}})))&&host.innerHTML===previous;
      result.networkRequests=performance.getEntriesByType("resource").filter(x=>/^https?:/.test(x.name)).length;
      knowledgeOffline.dispose(host);return result;
    })()""",await_promise=True)


def main():
    web = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=ROOT))
    threading.Thread(target=web.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory(prefix="ks-edge-") as profile:
        url = f"http://127.0.0.1:{web.server_port}/fixture"
        process = subprocess.Popen([EDGE, "--headless=new", "--disable-extensions", "--disable-background-networking", "--remote-allow-origins=*", "--remote-debugging-port=0", "--user-data-dir="+profile, url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            for _ in range(100):
                active = Path(profile, "DevToolsActivePort")
                if active.exists():
                    break
                time.sleep(.1)
            port = active.read_text().splitlines()[0]
            for _ in range(100):
                tabs = json.load(urllib.request.urlopen("http://127.0.0.1:"+port+"/json/list"))
                tab = next((t for t in tabs if t["url"] == url), None)
                if tab:
                    break
                time.sleep(.1)
            page = Page(tab["webSocketDebuggerUrl"])
            for _ in range(100):
                if page.evaluate("location.pathname === '/fixture' && !!document.querySelector('main')"):
                    break
                time.sleep(.05)
            width=int(os.environ.get("KS_RENDERER_WIDTH", "390"))
            page.set_device(width, 844, 1, width<600)
            theme=os.environ.get("KS_RENDERER_THEME","light")
            page.evaluate("document.documentElement.dataset.theme="+json.dumps(theme))
            suite = Path(__file__).with_name("knowledge_renderer_suite.js").read_text(encoding="utf-8")
            result = page.evaluate(suite, await_promise=True)
            result["theme"]=theme
            result["heapAfterSuite"]=page.send("Runtime.getHeapUsage")
            print(json.dumps(result, ensure_ascii=False, indent=2))
            if os.environ.get("KS_RENDERER_SCREENSHOT"):
                data = page.send("Page.captureScreenshot", {"format":"png"})
                Path(os.environ["KS_RENDERER_SCREENSHOT"]).write_bytes(base64.b64decode(data["data"]))
            result["offline"]=offline_file(page,profile)
            if not all(v is True for k,v in result["offline"].items() if k!="networkRequests") or result["offline"]["networkRequests"]:
                result["failures"].append("离线文件互动")
            print("offline:",result["offline"])
            if os.environ.get("KS_RENDERER_REPORT"):
                Path(os.environ["KS_RENDERER_REPORT"]).write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
            if result["failures"]:
                raise SystemExit(1)
        finally:
            # Edge can hand this profile to a child and let the launcher exit early.
            if "page" in locals():
                try:
                    page.send("Browser.close")
                except (OSError, ValueError, RuntimeError):
                    pass
            stop_browser(process, profile)
            time.sleep(.6)  # Let Chromium child processes release their cache handles.
            web.shutdown()
            web.server_close()


if __name__ == "__main__":
    main()

