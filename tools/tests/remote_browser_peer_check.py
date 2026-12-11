"""Two isolated Edge profiles, actual site, drop signaling, WebRTC and browser filesystem."""
import argparse
from contextlib import ExitStack
import hashlib
import json
import os
from pathlib import Path
import sys
import tempfile
from unittest.mock import patch

from remote_workbench_check import (Handler, INIT, TEST_SID, browser, click, downloaded_bytes,
                                    mouse, screen, shot, wait, TOOLS, remote_tool_offline)
sys.path.insert(0, str(TOOLS.parent / "deploy"))
import drop_app

SOURCE = """<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>ClassTools QA Share Source</title>
<style>*{box-sizing:border-box}body{margin:0;color:#263e3b;font:16px 'Microsoft YaHei',sans-serif;background:#e5eae7}
header{height:52px;background:#274d43;color:white;display:flex;align-items:center;gap:18px;padding:0 5%;font-size:15px}
header b{border:1px solid #a0b7ad;border-radius:4px;padding:2px 7px}header span{margin-left:auto;color:#d6e6dd}
article{margin:24px auto;padding:32px 7%;background:#fff;max-width:80%;min-height:80vh;box-shadow:0 3px 16px #1c423516}
small{letter-spacing:.08em;color:#507b68}h1{font:600 clamp(26px,4vw,48px) 'Microsoft YaHei';margin:13px 0}p{line-height:1.8;color:#4e635d}
h2{margin-top:26px;font-size:19px;padding-left:12px;border-left:4px solid #729b86}
table{border-collapse:collapse;width:100%;font-size:15px}td,th{text-align:left;border-bottom:1px solid #dde7e0;padding:10px 7px}th{background:#edf3ef}
</style><header><b>文</b>班级工作资料<span>浏览器联调文档</span></header>
<article><small>班级教研组　／　日常办公</small><h1>下周教研安排</h1><p>整理备课材料与课堂反馈，供本周教研会议讨论。</p>
<h2>会议议程</h2><table><tr><th>时间</th><th>内容</th><th>材料</th></tr>
<tr><td>14:00</td><td>同步本周班级情况</td><td>值班记录</td></tr><tr><td>14:20</td><td>集体备课与分工</td><td>课程计划</td></tr>
<tr><td>15:00</td><td>核对下周任务</td><td>会议记录</td></tr></table></article></html>"""
SEED = """(async()=>{
 window.qaFolder=await (await navigator.storage.getDirectory()).getDirectoryHandle('班级工作资料',{create:true});
 const sub=await qaFolder.getDirectoryHandle('会议资料',{create:true});
 async function save(parent,name,data){const f=await parent.getFileHandle(name,{create:true}),w=await f.createWritable();await w.write(data);await w.close();}
 await save(sub,'会议记录.txt','周三教研：整理备课材料。\\n');
 await save(qaFolder,'值班安排.csv','日期,事项\\n周三,教研活动\\n');
 await save(qaFolder,'教研计划.txt','下周教研安排\\n');
 window.showDirectoryPicker=async()=>qaFolder;
})()"""


class Site(Handler, drop_app.Handler):
    def do_GET(self):
        if self.path != "/qa-source":
            return Handler.do_GET(self)
        data = SOURCE.encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def fixture(role):
    init = INIT.replace("const qa=IDENTITY;", "const qa={...IDENTITY,token:'qa-peer-" + role + "'};")
    return init.replace("window.fetch=async function", "const nativeFetch=window.fetch.bind(window);window.offers=[];window.fetch=async function").replace(
        " if(path.endsWith('/rpc/class_verify'))", """
 if(path.startsWith('/drop/remote/')){
   if(path.endsWith('/offer'))offers.push(JSON.parse(opt.body).kind);
   return nativeFetch(url,opt);
 }
 if(path.endsWith('/rpc/class_verify'))""") + """
window.captures=0;window.rtcStates=[];window.writeOffsets={};
const nativeSend=RTCDataChannel.prototype.send;
RTCDataChannel.prototype.send=function(message){
 if(this.label==='class-tools-files-v1'&&typeof message==='string'){
   const m=JSON.parse(message);
   if(m.op==='write')(writeOffsets[m.args.id]||=[]).push(m.args.offset);
 }
 return nativeSend.call(this,message);
};
const NativeRTC=window.RTCPeerConnection;
window.RTCPeerConnection=class extends NativeRTC {
 constructor(config){super(config);const mark={ice:[],local:[],remote:[]};rtcStates.push(mark);
 this.addEventListener('iceconnectionstatechange',()=>mark.ice.push(this.iceConnectionState));
 this.addEventListener('icecandidate',e=>{if(e.candidate)mark.local.push([e.candidate.type,e.candidate.protocol,e.candidate.address?.endsWith('.local'),e.candidate.address==='127.0.0.1'])})}
};
if(navigator.mediaDevices?.getDisplayMedia){
 const realCapture=navigator.mediaDevices.getDisplayMedia.bind(navigator.mediaDevices);
 navigator.mediaDevices.getDisplayMedia=opt=>{captures++;return realCapture({...opt,video:{displaySurface:'browser'},monitorTypeSurfaces:'exclude',selfBrowserSurface:'exclude'})};
}"""


def login(page):
    wait(page, "shown($r('igSid'))")
    page.evaluate("for(const [id,val] of [['igSid',qa.sid],['igName',qa.name]]){const el=$r(id);el.value=val;el.dispatchEvent(new Event('input',{bubbles:true}))};$r('igAgree').click()")
    click(page, "#igGo")
    wait(page, "!shown($r('idgate'))")
    click(page, '#tabsBar [data-tab="all"]')
    click(page, '#allCards button[data-open="remote"]')
    wait(page, "shown($r('rdHost'))")


def expect(page, expr, seconds=28):
    assert page.wait_for(expr, seconds), (expr, page.evaluate(
        "[window.faults,window.rtcStates,document.querySelector('[data-host-msg]')?.textContent,$r('rdWork')?.innerText.slice(-1500),$r('rdList')?.innerText]"))


def file_input(page, selector, path):
    node = page.send("DOM.getDocument")["root"]["nodeId"]
    node = page.send("DOM.querySelector", {"nodeId":node, "selector":selector})["nodeId"]
    page.send("DOM.setFileInputFiles", {"nodeId":node, "files":[str(path)]})


def upload(page, path):
    click(page, "#rdUpload")
    file_input(page, "#rdPicker", path)
    wait(page, "!!$q('[data-send]')")
    assert "班级工作资料" in page.evaluate("$r('rdStaging').innerText")
    click(page, "[data-send]")


def on_progress(page, filename, action, minimum=1):
    script = """([name,action,minimum])=>{
      const list=$r('rdTasks');
      const observer=new MutationObserver(()=>{
        const task=[...list.querySelectorAll('[data-task]')].find(x=>x.querySelector('b').textContent===name);
        const button=task?.querySelector('[data-job="'+action+'"]');
        if(button && task.querySelector('progress').value>=minimum){
          observer.disconnect(); button.click();
        }
      });
      observer.observe(list,{subtree:true,childList:true,attributes:true});
    }"""
    page.evaluate("("+script+")("+json.dumps([filename,action,minimum])+")")


def run(output):
    if remote_tool_offline():
        return
    results = []
    def passed(title):
        results.append(title)
        print("PASS", title, flush=True)
    def auth(token):
        if token in ("qa-peer-host", "qa-peer-viewer"):
            return {"sid":TEST_SID}
        raise drop_app.AuthError(401, "测试身份无效")
    flags = ("--disable-features=WebRtcHideLocalIpsWithMdns", "--allow-loopback-in-peer-connection", "--disable-background-timer-throttling",
             "--disable-renderer-backgrounding", "--autoplay-policy=no-user-gesture-required")
    with ExitStack() as stack:
        tmp = Path(stack.enter_context(tempfile.TemporaryDirectory()))
        inputs = tmp/"source"; inputs.mkdir()
        stack.enter_context(patch.dict(os.environ, {"NO_PROXY":"127.0.0.1,localhost", "DROP_REMOTE_STUN_URL":"",
                                                   "DROP_REMOTE_TURN_URL":"", "DROP_REMOTE_TURN_SECRET":""}))
        stack.enter_context(patch.object(drop_app, "validate_token", auth))
        stack.enter_context(patch.object(drop_app, "log", lambda *_:None))
        stack.enter_context(patch.object(drop_app, "_REMOTE", drop_app.RemoteDirectory()))
        stack.enter_context(patch.object(drop_app, "REMOTE_ENABLED", True))
        host = stack.enter_context(browser(tmp, handler=Site, init=fixture("host"), flags=flags+(
            "--auto-select-tab-capture-source-by-title=ClassTools QA Share Source",)))
        login(host)
        origin = host.evaluate("location.origin")
        source = host.send("Target.createTarget", {"url":origin+"/qa-source", "newWindow":True,
                           "width":1280, "height":800, "background":True})["targetId"]
        host.send("Page.bringToFront")
        viewer = stack.enter_context(browser(tmp, handler=Site, site=origin+"/", init=fixture("viewer"), flags=flags))
        login(viewer)
        screen(viewer,390,844,True)
        host.evaluate(SEED, True)
        click(host, ".rd-host-card>summary")
        host.evaluate("$q('[data-host-name]').value='教研室电脑'")
        click(host, "[data-host-write]")
        click(host, "[data-host-dir]")
        wait(host, "$q('[data-host-path]').textContent.includes('班级工作资料')")
        click(host, "[data-host-screen]")
        click(host, "[data-host-start]")
        expect(host, "$q('.rd-host-state').textContent.includes('共享中')")
        click(viewer, "#rdRefresh")
        expect(viewer, "!!$q('[data-device]')")
        click(viewer, "[data-device-status]")
        wait(viewer, "$r('rdStats').textContent.includes('采样时间')")
        assert viewer.evaluate("offers.length===0") and host.evaluate("captures") == 0
        passed("从设备清单单独查看状态，文件通道和屏幕会话均未创建")
        click(viewer, '.rd-mobile-tabs [data-pane="files"]')
        expect(viewer, "!!$q('[aria-label=\"打开 会议资料\"]')")
        click(viewer, '[aria-label="打开 会议资料"]')
        expect(viewer, "!!$q('[aria-label=\"下载 会议记录.txt\"]')")
        click(viewer, '[aria-label="下载 会议记录.txt"]')
        received = "周三教研：整理备课材料。\n".encode()
        assert downloaded_bytes(tmp/"会议记录.txt", len(received)) == received
        assert viewer.evaluate("offers") == ["files"] and host.evaluate("captures") == 0
        passed("390×844 查看状态、进入授权子目录并下载，磁盘字节一致，屏幕申请及捕获均为零")
        shot(viewer, output, "peer-phone-portrait")
        click(viewer, "#rdCrumbs button:first-child")
        expect(viewer, "!!$q('[aria-label=\"打开 会议资料\"]')")
        payload = bytes(range(256))*1027 + b"\x00\xff"
        src = inputs / "备课附件.bin"
        src.write_bytes(payload)
        upload(viewer, src)
        expect(viewer, "$r('rdTasks').innerText.includes('已完成')")
        digest = hashlib.sha256(payload).hexdigest()
        observed = host.evaluate("""(async()=>{const f=await(await qaFolder.getFileHandle('备课附件.bin')).getFile();
           return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('')})()""", True)
        assert observed == digest
        passed("跨浏览器分片上传至真实目录句柄，SHA-256 一致")
        screen(viewer,1920,1080)
        click(viewer, "#rdPreview")
        expect(host, "!!$q('[data-host-action=deny]')")
        click(host, "[data-host-action=deny]")
        expect(viewer, "$r('rdBlankHint').textContent.includes('电脑端已拒绝')&&shown($r('rdPreview'))")
        assert host.evaluate("captures") == 0
        click(viewer, "#rdPreview")
        expect(host, "!!$q('[data-host-action=allow]')")
        host.send("Page.bringToFront")
        mouse(host, "[data-host-action=allow]")
        expect(viewer, "$r('rdMode').textContent==='仅查看'&&$q('#rdFrame video')?.videoWidth>0", 42)
        assert host.evaluate("captures") == 1 and viewer.evaluate("$r('rdControl').disabled")
        screen_size = viewer.evaluate("[$q('#rdFrame video').videoWidth,$q('#rdFrame video').videoHeight]")
        passed("独立预览请求可拒绝；同意后通过 WebRTC 观看隔离浏览器测试标签页，系统输入禁用")
        # A new upload finishes while the existing media receiver remains attached.
        parallel = inputs/"本周汇总.bin"
        parallel.write_bytes(bytes(range(256))*28000)
        on_progress(viewer, parallel.name, "pause", minimum=25)
        upload(viewer, parallel)
        expect(viewer, "!!$q('[data-job=resume]')")
        assert not host.evaluate("(async()=>{try{await qaFolder.getFileHandle('本周汇总.bin');return true}catch{return false}})()", True)
        viewer.evaluate("scrollTo(0,0)")
        click(viewer, "[data-job=resume]")
        expect(viewer, "$r('rdTasks').querySelector('.rd-task em').textContent.includes('传输中')")
        shot(viewer, output, "peer-desktop-wide")
        click(viewer, "#rdImm")
        screen(viewer,844,390,True)
        wait(viewer, "$r('remoteRoot').dataset.immersive==='true'")
        if viewer.evaluate("$r('remoteRoot').dataset.sideopen==='true'"): click(viewer, "#rdCloseSide")
        viewer.evaluate("scrollTo(0,0)")
        shot(viewer, output, "peer-phone-landscape")
        click(viewer, "#rdExit")
        expect(viewer, "!!$q('[aria-label=\"下载 本周汇总.bin\"]')")
        assert viewer.evaluate("$q('#rdFrame video').videoWidth>0&&offers.filter(v=>v==='screen').length===2")
        assert viewer.evaluate("Object.values(writeOffsets).every(a=>new Set(a).size===a.length)")
        large_hash = host.evaluate("""(async()=>{const f=await(await qaFolder.getFileHandle('本周汇总.bin')).getFile();
          return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('')})()""", True)
        assert large_hash == hashlib.sha256(parallel.read_bytes()).hexdigest()
        passed("同连接暂停续传，分片偏移无重复，沉浸与横竖屏切换继续传输，最终 SHA-256 一致")
        screen(viewer,1920,1080)
        if not viewer.evaluate("shown($r('rdEntries'))"): click(viewer, "#rdPanel")
        cancelled = inputs/"撤销上传.bin"; cancelled.write_bytes(parallel.read_bytes())
        on_progress(viewer, cancelled.name, "cancel")
        upload(viewer, cancelled)
        expect(viewer, "$r('rdTasks').innerText.includes('已取消')")
        assert not host.evaluate("(async()=>{try{await qaFolder.getFileHandle('撤销上传.bin');return true}catch{return false}})()", True)
        passed("已确认部分字节后取消上传，目标目录没有残留文件")
        upload(viewer, src)
        expect(viewer, "$r('rdTasks').innerText.includes('已有同名')")
        passed("同名上传被拒绝，保留原文件")
        empty = inputs / "空白记录.txt"
        empty.touch()
        upload(viewer, empty)
        expect(viewer, "!!$q('[aria-label=\"下载 空白记录.txt\"]')")
        assert host.evaluate("(async()=>(await(await qaFolder.getFileHandle('空白记录.txt')).getFile()).size)()", True) == 0
        passed("零字节文件完成落盘")
        click(host, "[data-host-stop]")
        expect(viewer, "$r('rdFrame').childElementCount===0", 22)
        click(viewer, "#rdBack"); click(viewer, "#rdRefresh")
        expect(viewer, "!$q('[data-device]')")
        passed("电脑端停止共享会终止画面并移除设备")
        # Re-share one specifically picked on-disk file using read-only fallback.
        file_input(host, "[data-host-files]", src)
        click(host, "[data-host-start]")
        expect(host, "$q('.rd-host-state').textContent.includes('共享中')")
        click(viewer, "#rdRefresh"); expect(viewer, "!!$q('[data-device]')")
        click(viewer, "[data-device]")
        expect(viewer, "!!$q('[aria-label=\"下载 备课附件.bin\"]')")
        assert viewer.evaluate("$r('rdUpload').disabled&&$r('rdPreview').hidden")
        click(viewer, '[aria-label="下载 备课附件.bin"]')
        assert downloaded_bytes(tmp/"备课附件.bin", len(payload)) == payload
        passed("只读回退通过原生文件输入共享磁盘文件，两端字节一致，读端无法上传或预览")
        assert not host.evaluate("faults") and not viewer.evaluate("faults")
        host.send("Target.closeTarget", {"targetId":source})
        if output:
            output.mkdir(exist_ok=True, parents=True)
            (output/"peer-results.json").write_text(json.dumps({"browser":viewer.send("Browser.getVersion")["product"],
                "environment":"Windows / two isolated Edge profiles / loopback / test identity / native tab capture",
                "uploadBytes":len(payload), "uploadSHA256":digest, "resumedBytes":parallel.stat().st_size, "resumedSHA256":large_hash, "captureSize":screen_size,
                "screenshots":{"peer-desktop-wide":[1920,1080],"peer-phone-portrait":[390,844],"peer-phone-landscape":[844,390]},
                "passed":results}, ensure_ascii=False, indent=2)+"\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--evidence", type=Path)
    run(parser.parse_args().evidence)
