"""Remote workbench journeys on the real site shell, with an isolated account and local engine."""
import argparse
import base64
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import threading
import time
import urllib.request
from unittest.mock import patch

from _test_account import TEST_NAME, TEST_SID, assert_test_identity
from timetable_refresh_check import Page, stop_browser
from v2_tt_frame_check import EDGE, mouse_click, touch

TOOLS = Path(__file__).resolve().parents[1]
INIT = """
window.faults=[];window.trace={opens:0,events:[],runs:[],closes:0};
window.addEventListener('error',e=>{if(e.message)faults.push(e.message)});
window.addEventListener('unhandledrejection',e=>faults.push(String(e.reason)));
const qa=IDENTITY;
window.fetch=async function(url,opt={}){
 const path=new URL(url,location.href).pathname;
 if(path.endsWith('/rpc/class_verify'))return new Response(JSON.stringify({ok:true,...qa}));
 if(path.endsWith('/rpc/auth_ok'))return new Response('true');
 return new Response('[]');
};
window.$r=id=>document.getElementById(id);
window.$q=s=>document.querySelector(s);
window.shown=el=>!!el&&!!el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';
window.rclick=s=>{const e=$q(s);if(!e||e.disabled)throw Error('unavailable '+s);e.click()};
"""
TRACE = """
const original=CTRemoteDemo.create;
CTRemoteDemo.create=function(owner){
 const adapter=original(owner),open=adapter.openDesktop,run=adapter.runTransfer;
 adapter.openDesktop=async(...args)=>{
  trace.opens++;const opts=args[1],caret=opts.onCaret;opts.onCaret=p=>{trace.caret=p;caret(p)};
  const s=await open(...args),input=s.input.bind(s),close=s.close.bind(s);
  s.input=e=>{trace.events.push({...e});return input(e)};
  s.close=()=>{trace.closes++;return close()};return s;
 };
 adapter.runTransfer=(id,opt)=>{trace.runs.push(id);return run(id,opt)};
 return adapter;
};
"""


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?")[0]
        if path in ("/", "/index.html"):
            file = TOOLS / "index.html"
        elif re.fullmatch(r"/assets/((app|remote)-[a-f0-9]{8}\.(js|css)|gongan\.png|qr_tools\.png)", path):
            file = TOOLS / path.lstrip("/")
        else:
            self.send_error(404)
            return
        data = file.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", {".js":"text/javascript", ".css":"text/css", ".html":"text/html", ".png":"image/png"}[file.suffix])
        self.send_header("Content-Security-Policy", "connect-src 'self'; img-src 'self' data: blob:; frame-src 'self' data: blob:")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *_):
        pass


@contextmanager
def browser(downloads, *, handler=Handler, init=INIT, site=None, flags=()):
    assert_test_identity(TEST_SID, TEST_NAME)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile, open(Path(profile)/"edge.log", "wb") as log:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        process = subprocess.Popen([EDGE, "--headless=new", "--disable-gpu", "--disable-background-networking", "--disable-sync",
            "--no-first-run", "--remote-debugging-port=0", "--user-data-dir="+profile,
            "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost", *flags, "about:blank"],
            stdin=subprocess.PIPE, stdout=log, stderr=log)
        try:
            portfile = Path(profile) / "DevToolsActivePort"
            end = time.monotonic()+20
            while not portfile.exists():
                assert time.monotonic()<end and process.poll() is None, "Edge launch"
                time.sleep(.08)
            port = portfile.read_text().splitlines()[0]
            url = f"http://127.0.0.1:{port}/json/list"
            with urllib.request.urlopen(url, timeout=5) as result:
                target = next(t for t in json.load(result) if t["type"]=="page")
            page = Page(target["webSocketDebuggerUrl"])
            page.send("Browser.getVersion")
            page.evaluate("document.readyState")
            page.send("Page.enable")
            page.send("Browser.setDownloadBehavior", {"behavior":"allow","downloadPath":str(downloads)})
            page.send("Page.addScriptToEvaluateOnNewDocument", {"source":init.replace("IDENTITY",json.dumps(
                {"sid":TEST_SID,"name":TEST_NAME,"token":"remote-loopback-only","is_admin":False}))})
            page.send("Page.navigate", {"url":site or f"http://127.0.0.1:{server.server_port}/"})
            yield page
        finally:
            try:
                stop_browser(process,profile)
            finally:
                server.shutdown()


def wait(p, expr):
    assert p.wait_for(expr, 10), (expr, p.evaluate("[location.hash,document.activeElement?.id,window.faults,$r('remoteRoot')?.innerText.slice(0,600)]"))


def click(p, sel):
    p.evaluate("rclick("+json.dumps(sel)+")")


def at(p, sel, fx=.5, fy=.5):
    return p.evaluate("(()=>{const r=$q("+json.dumps(sel)+").getBoundingClientRect();return [r.x+r.width*"+str(fx)+",r.y+r.height*"+str(fy)+"]})()")


def mouse(p, sel, fx=.5, fy=.5):
    p.evaluate("$q("+json.dumps(sel)+").scrollIntoView({block:'nearest'})")
    mouse_click(p, *at(p,sel,fx,fy))


def screen(p,w,h,touchable=False):
    p.set_device(w,h,1,touchable)
    p.send("Emulation.setTouchEmulationEnabled",{"enabled":touchable,"maxTouchPoints":5})
    wait(p,f"innerWidth==={w}&&innerHeight==={h}")
    p.evaluate("new Promise(r=>setTimeout(()=>requestAnimationFrame(r),500))",True)


def shot(p, output, name):
    if output:
        output.mkdir(exist_ok=True,parents=True)
        (output/(name+".png")).write_bytes(base64.b64decode(p.send("Page.captureScreenshot",{"format":"png","captureBeyondViewport":False})["data"]))


def viewport_report(p,w,h):
    metrics=p.evaluate("""(()=>{const root=$r('remoteRoot'),r=root.getBoundingClientRect(),side=$q('.rd-side');
        return {layout:root.dataset.layout,body:document.documentElement.scrollWidth,container:Math.round(r.width),
            desk:shown($q('.rd-desk')),side:shown(side),surface:!!$r('rdFrame').firstChild};})()""")
    assert metrics["body"]<=w+1,(w,h,metrics)
    return {"width":w,"height":h,**metrics}


def downloaded_bytes(path, expected_size):
    end = time.monotonic()+8
    while time.monotonic()<end:
        if path.is_file() and path.stat().st_size==expected_size:
            return path.read_bytes()
        time.sleep(.05)
    raise AssertionError("Browser did not finish saving "+path.name)


def choose_file(p, path):
    click(p,"#rdUpload")
    doc=p.send("DOM.getDocument")["root"]["nodeId"]
    el=p.send("DOM.querySelector",{"nodeId":doc,"selector":"#rdPicker"})["nodeId"]
    p.send("DOM.setFileInputFiles",{"nodeId":el,"files":[str(path)]})
    wait(p,"!!$q('[data-send]')")
    assert str(path.name) in p.evaluate("$r('rdStaging').innerText")
    assert "D:\\办公文件" in p.evaluate("$r('rdStaging').innerText")
    click(p,"[data-send]")


def remote_tool_offline():
    """远程控制 2026-12-11 全端下线：入口从 TOOLS 移除后，保留实现的回归脚本暂停。"""
    source = (TOOLS / "src" / "app.js").read_text(encoding="utf-8")
    if '{k:"remote",n:"远程控制"' in source:
        return False
    print("SKIP 远程控制已于 2026-12-11 全端下线（入口隐藏），保留实现的回归脚本暂停", flush=True)
    return True


def run(output):
    if remote_tool_offline():
        return
    sizes=[];results=[]
    with tempfile.TemporaryDirectory(prefix="remote-files-",dir=TOOLS/"tests") as td:
        downloads=Path(td)/"downloads";downloads.mkdir()
        upload=Path(td)/"下周工作安排.txt"
        payload=("周一核对设备，周五整理材料。\n"*37000).encode()
        upload.write_bytes(payload)
        with patch.dict(os.environ, {"NO_PROXY":"127.0.0.1,localhost"}), browser(downloads) as p:
            screen(p,390,844,True)
            wait(p,"shown($r('igSid'))")
            assert not p.evaluate("!!window.CTRemote")
            p.evaluate("for(const [id,val] of [['igSid',qa.sid],['igName',qa.name]]){const el=$r(id);el.value=val;el.dispatchEvent(new Event('input',{bubbles:true}));}$r('igAgree').click()")
            click(p,"#igGo");wait(p,"!shown($r('idgate'))")
            click(p,'#tabsBar [data-tab="all"]');click(p,'#allCards button[data-open="remote"]')
            wait(p,"shown($r('rdDemoSwitch'))")
            assert not p.evaluate("$q('[data-device]')!==null")
            p.evaluate(TRACE)
            click(p,"#rdDemoSwitch");wait(p,"!!$q('[data-device=\"demo-office\"]')")
            click(p,'[data-device="demo-office"]')
            wait(p,"shown($q('[data-entry=\"report\"]'))")
            click(p,'.rd-mobile-tabs [data-pane="status"]');wait(p,"$r('rdStats').textContent.includes('采样时间')")
            assert p.evaluate("trace.opens===0")
            click(p,'.rd-mobile-tabs [data-pane="files"]')
            click(p,'[data-entry="meetings"]');wait(p,"!!$q('[data-entry=\"minutes\"]')")
            click(p,'[data-entry="minutes"]');wait(p,"!!$q('.rd-task a[download]')")
            downloaded=downloads/"会议记录.txt"
            expected="会议记录\n1. 核对设备\n2. 整理资料".encode()
            assert downloaded_bytes(downloaded,len(expected))==expected
            assert p.evaluate("trace.opens===0&&!document.fullscreenElement")
            click(p,'[data-dir="office"]');wait(p,"!!$q('[data-entry=\"report\"]')")
            p.evaluate("window.scrollTo(0,0)")
            shot(p,output,"phone-portrait");results.append("手机状态查看与文件夹下载：实际字节相等，桌面会话 0，全屏 0")
            for w,h in [(360,800),(390,844),(768,1024),(1366,768),(1920,1080),(2560,1080)]:
                screen(p,w,h,w<=768);sizes.append(viewport_report(p,w,h))
            screen(p,1920,1080)
            mouse(p,"#rdPreview");wait(p,"$r('rdMode').textContent==='仅查看'")
            old=p.evaluate("trace.events.filter(e=>e.type!=='release').length")
            mouse(p,"#rdFrame",.6,.5)
            assert old==p.evaluate("trace.events.filter(e=>e.type!=='release').length")
            mouse(p,"#rdControl");wait(p,"$r('rdMode').textContent==='正在操控'")
            mouse(p,"#rdFrame",.50,.48)
            p.send("Input.dispatchKeyEvent",{"type":"rawKeyDown","key":"End","code":"End"})
            p.send("Input.dispatchKeyEvent",{"type":"keyUp","key":"End","code":"End"})
            p.send("Input.insertText",{"text":"已核对。"})
            wait(p,"trace.events.some(e=>e.type==='text'&&e.text==='已核对。')")
            p.send("Input.dispatchKeyEvent",{"type":"rawKeyDown","key":"Control","code":"ControlLeft","modifiers":2})
            mouse(p,"#rdSearch");p.send("Input.insertText",{"text":"本地搜索"})
            assert p.evaluate("$r('rdSearch').value==='本地搜索'&&!trace.events.some(e=>e.text==='本地搜索')&&trace.events.at(-1).type==='release'")
            p.evaluate("$r('rdSearch').value='';$r('rdSearch').dispatchEvent(new Event('input'))")
            choose_file(p,upload);wait(p,"$q('.rd-task progress')?.value>0&&$q('.rd-task progress').value<99")
            mouse(p,"#rdFrame",.59,.68);p.send("Input.dispatchKeyEvent",{"type":"rawKeyDown","key":"End","code":"End"})
            p.send("Input.dispatchKeyEvent",{"type":"keyUp","key":"End","code":"End"})
            p.send("Input.insertText",{"text":"（已确认）"})
            wait(p,"trace.events.some(e=>e.text==='（已确认）')");p.evaluate("window.scrollTo(0,0)")
            shot(p,output,"desktop-wide")
            results.append("页内操控与上传并行，网页搜索输入隔离，离焦发送 release")
            # Pause before rotation, then resume from the engine's acknowledged offset.
            click(p,'[data-job="pause"]')
            offset=p.evaluate("$q('.rd-task progress').value")
            assert 0<offset<100
            click(p,'[data-job="resume"]')
            click(p,"#rdImm");wait(p,"$r('s-remote').classList.contains('rd-immersive')")
            click(p,"#rdExit");wait(p,"!$r('s-remote').classList.contains('rd-immersive')")
            screen(p,844,390,True)
            click(p,"#rdCloseSide");click(p,"#rdImm")
            wait(p,"shown($r('rdFrame'))&&$r('remoteRoot').dataset.immersive==='true'")
            sizes.append(viewport_report(p,844,390))
            shot(p,output,"phone-landscape")
            assert p.evaluate("trace.opens===1&&trace.closes===0")
            wait(p,"$r('rdTasks').textContent.includes('已完成')")
            assert p.evaluate("trace.runs.at(-1)===trace.runs.at(-2)")
            results.append("页内、沉浸、旋转与分屏共用一个会话，上传暂停后复用同一任务完成")
            click(p,"#rdExit");screen(p,1366,768)
            if not p.evaluate("shown($q('.rd-side'))"):
                click(p,"#rdPanel")
            wait(p,"Array.from($q('#rdEntries').children).some(b=>b.innerText.includes('下周工作安排'))")
            sel=p.evaluate("Array.from($q('#rdEntries').children).find(b=>b.innerText.includes('下周工作安排')).dataset.entry")
            click(p,'[data-entry="'+sel+'"]')
            wait(p,"!!$q('.rd-task a[download=\"下周工作安排.txt\"]')")
            assert downloaded_bytes(downloads/upload.name,len(payload))==payload
            results.append("上传到指定设备目录，回下载逐字节一致")
            p.evaluate("$r('remoteRoot').style.width='640px'")
            wait(p,"innerWidth===1366&&$r('remoteRoot').dataset.layout==='compact'")
            p.evaluate("$r('remoteRoot').style.removeProperty('width')")
            wait(p,"$r('remoteRoot').dataset.layout==='wide'&&shown($q('.rd-side'))")
            p.evaluate("document.documentElement.setAttribute('data-appearance','dark')")
            assert p.evaluate("getComputedStyle($q('.rd-side')).backgroundColor===getComputedStyle($q('.rd-desk')).backgroundColor")
            p.evaluate("document.documentElement.setAttribute('data-appearance','light')")
            if p.evaluate("document.fullscreenEnabled"):
                p.evaluate("""const section=$r('s-remote'),fs=section.requestFullscreen.bind(section);
                    section.requestFullscreen=(...args)=>fs(...args).then(v=>{trace.full='entered';return v},e=>{trace.full=e.name+': '+e.message;throw e})""")
                p.send("Page.bringToFront")
                mouse(p,"#rdOptions summary");mouse(p,"#rdSystemFull")
                wait(p,"!!trace.full")
                if p.evaluate("trace.full==='entered'"):
                    wait(p,"document.fullscreenElement===$r('s-remote')")
                    results.append("桌面系统全屏进出复用会话")
                else:
                    assert p.evaluate("$r('s-remote').classList.contains('rd-immersive')&&shown($r('rdExit'))")
                    results.append("系统全屏请求受浏览器限制，页内铺满与退出通过（"+p.evaluate("trace.full")+"）")
                click(p,"#rdExit");wait(p,"!document.fullscreenElement")
                if p.evaluate("trace.full!=='entered'"):
                    # An explicitly permitted loopback origin can exercise native fullscreen as well as fallback.
                    p.send("Browser.setPermission",{"permission":{"name":"fullscreen","allowWithoutGesture":True},
                        "setting":"granted","origin":p.evaluate("location.origin")})
                    p.evaluate("trace.full=null")
                    p.send("Runtime.evaluate",{"expression":"$r('rdSystemFull').click()","userGesture":True})
                    wait(p,"!!trace.full")
                    if p.evaluate("trace.full==='entered'"):
                        wait(p,"document.fullscreenElement===$r('s-remote')")
                        results.append("已授权测试来源进入浏览器原生全屏")
                    click(p,"#rdExit");wait(p,"!document.fullscreenElement")
                assert p.evaluate("trace.opens===1&&trace.closes===0")
            results.append("桌面视口宽度不变时按实际容器切换双栏和标签，深色主题联动")
            click(p,'[data-entry="report"]');wait(p,"!!$q('[data-job=\"cancel\"]')")
            click(p,'[data-job="cancel"]');wait(p,"$r('rdTasks').textContent.includes('已取消')")
            screen(p,390,844,True);click(p,'.rd-mobile-tabs [data-pane="desktop"]')
            wait(p,"shown($r('rdView'))")
            p.evaluate("$r('rdView').scrollIntoView({block:'center'})")
            # Touch input on a letterbox must not be remapped to the edge.
            v=at(p,"#rdView",.5,0);f=at(p,"#rdFrame",.5,0);assert f[1]-v[1]>2,(v,f)
            old=p.evaluate("trace.events.filter(e=>e.type==='pointer'&&e.action==='down').length")
            touch(p,[(v[0],v[1]+1)],"touchStart");touch(p,[],"touchEnd")
            assert old==p.evaluate("trace.events.filter(e=>e.type==='pointer'&&e.action==='down').length")
            for monitor,scale in [("main",1.25),("side",1.5)]:
                p.evaluate("$r('rdMonitor').value="+json.dumps(monitor)+";$r('rdMonitor').dispatchEvent(new Event('change'))")
                wait(p,"!$r('rdMonitor').disabled")
                p.evaluate("$r('rdPlus').click();$r('rdPlus').click();$r('rdView').scrollIntoView({block:'center'})")
                x,y=at(p,"#rdView",.51,.48)
                expected=p.evaluate(f"(()=>{{let f=$r('rdFrame').getBoundingClientRect();return [({x}-f.left)/f.width,({y}-f.top)/f.height]}})()")
                touch(p,[(x,y)],"touchStart");touch(p,[],"touchEnd")
                e=p.evaluate("trace.events.filter(e=>e.type==='pointer'&&e.action==='down').at(-1)")
                assert e["monitorId"]==monitor and max(abs(e["x"]-expected[0]),abs(e["y"]-expected[1]))<.012,(monitor,scale,e,expected)
            # Long press, drag and two-finger scroll on the visible frame.
            x,y=at(p,"#rdView",.5,.5)
            touch(p,[(x,y)],"touchStart");time.sleep(.66);touch(p,[],"touchEnd")
            assert p.evaluate("trace.events.some(e=>e.type==='pointer'&&e.button===2&&e.action==='down')")
            p.evaluate("trace.events.length=0")
            touch(p,[(x,y)],"touchStart");touch(p,[(x+22,y+6)],"touchMove");touch(p,[],"touchEnd")
            assert p.evaluate("['down','move','up'].every(a=>trace.events.some(e=>e.type==='pointer'&&e.action===a))")
            touch(p,[(x-12,y),(x+12,y)],"touchStart");touch(p,[(x-12,y-15),(x+12,y-15)],"touchMove");touch(p,[],"touchEnd")
            assert p.evaluate("trace.events.some(e=>e.type==='wheel'&&e.dy!==0)")
            p.evaluate("$r('rdGesture').value='trackpad';$r('rdGesture').dispatchEvent(new Event('change'))")
            p.evaluate("trace.events.length=0");touch(p,[(x,y)],"touchStart");touch(p,[(x+18,y)],"touchMove");touch(p,[],"touchEnd")
            assert p.evaluate("trace.events.some(e=>e.type==='pointer'&&e.action==='move')&&!trace.events.some(e=>e.action==='down')")
            results.append("触摸长按右键、拖动、双指滚动、触控板、黑边、缩放和双屏 125% / 150% 坐标")
            click(p,"#rdShowKeys");wait(p,"document.activeElement===$r('rdIME')")
            p.send("Input.imeSetComposition",{"text":"zhongwen","selectionStart":8,"selectionEnd":8})
            p.send("Input.insertText",{"text":"中文选词"})
            assert p.evaluate("trace.events.filter(e=>e.type==='text'&&e.text==='中文选词').length===1&&!trace.events.some(e=>e.text==='zhongwen')")
            screen(p,390,510,True)
            wait(p,"(()=>{let r=$r('rdIME').getBoundingClientRect();return r.bottom<=visualViewport.height+1&&r.top>=0;})()")
            wait(p,"(()=>{let f=$r('rdFrame').getBoundingClientRect(),y=f.y+trace.caret.y*f.height;return y>=0&&y<=visualViewport.height;})()")
            click(p,"#rdHideKeys");screen(p,390,844,True)
            results.append("浏览器 IME 合成提交恰好一次，模拟键盘缩短视口时输入框可见")
            click(p,'.rd-mobile-tabs [data-pane="status"]');wait(p,"$r('rdStats').textContent.includes('CPU')")
            click(p,"#rdDisconnect");wait(p,"$r('rdOnline').textContent==='离线'&&$r('rdMode').textContent==='重连中'")
            assert "上次读数" in p.evaluate("$r('rdSampleState').textContent")
            wait(p,"$r('rdOnline').textContent==='在线'&&$r('rdMode').textContent==='仅查看'")
            assert p.evaluate("trace.opens===1")
            click(p,"#rdBack");click(p,'[data-device="demo-view"]');assert p.evaluate("$r('rdControl').disabled")
            click(p,'.rd-mobile-tabs [data-pane="desktop"]');click(p,"#rdPreview");wait(p,"$r('rdMode').textContent==='仅查看'")
            click(p,"#rdBack");click(p,'[data-device="demo-pending"]');assert p.evaluate("$r('rdPreview').hidden&&$r('rdControl').disabled")
            results.append("离线读数标记、断线释放、重连回到仅查看、只读设备、待授权设备")
            # Exercise the production adapter boundary with account-scoped mock grants.
            p.evaluate("""window.ClassToolsRemoteEngineV1={create({headers}){
              if(!headers()['X-Device-Id'])throw Error('missing fixture auth');
              const a=CTRemoteDemo.create(qa.sid),list=a.listDevices.bind(a);
              a.listDevices=async()=>{const rows=await list();window.qaDevice=rows[0];
                return [qaDevice,{...qaDevice,id:'foreign',accountSid:'other-fixture'}];};
              a.subscribeDevices=fn=>{window.qaGrant=fn;return ()=>{window.qaGrant=null}};
              return a;
            }};""")
            click(p,"#rdBack");click(p,"#rdDemoSwitch");wait(p,"!!$q('[data-device=\"demo-office\"]')")
            assert p.evaluate("!$q('[data-device=foreign]')")
            click(p,'[data-device="demo-office"]');click(p,'.rd-mobile-tabs [data-pane="desktop"]')
            click(p,"#rdControl");wait(p,"$r('rdMode').textContent.includes('操控')")
            p.evaluate("qaGrant([{...qaDevice,permissions:['files.write'],uploadTarget:{id:'office',path:'D:/收件箱'}}])")
            assert p.evaluate("$r('rdFrame').childElementCount===0&&$r('rdControl').disabled")
            click(p,'.rd-mobile-tabs [data-pane="files"]');wait(p,"!$r('rdUpload').disabled&&$r('rdPath').textContent==='D:/收件箱'")
            p.evaluate("qaGrant([])");wait(p,"shown($r('rdList'))")
            assert not p.evaluate("!!$q('[data-device]')")
            results.append("生产适配器模拟：过滤其他账号、撤回授权终止桌面、只写收件目录与设备移除")
            assert not p.evaluate("faults"),p.evaluate("faults")
            if output:
                (output/"browser-results.json").write_text(json.dumps({"browser":p.send("Browser.getVersion")["product"],
                    "environment":"loopback / official test identity / local demo adapter","viewports":sizes,"passed":results},ensure_ascii=False,indent=2)+"\n",encoding="utf8",newline="\n")
            for item in results:print("PASS",item)
            print("PASS",len(sizes),"viewport measurements")


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--evidence",type=Path)
    run(parser.parse_args().evidence)
