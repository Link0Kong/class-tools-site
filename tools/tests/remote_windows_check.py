"""Real Win32 fixture, production native host/viewer classes, real web shell and same-origin drop handler."""
import argparse
import base64
from contextlib import ExitStack
import hashlib
import json
import os
from pathlib import Path
import queue
import subprocess
import tempfile
import threading
import time
from unittest.mock import patch

from remote_browser_peer_check import SEED, Site, drop_app, expect, fixture, login, on_progress, upload
from remote_workbench_check import TEST_SID, TOOLS, browser, click, downloaded_bytes, mouse, screen, shot, viewport_report, wait


class NativeFixture:
    def __init__(self, exe, origin):
        self.messages=queue.Queue()
        self.trace=[]
        self.proc=subprocess.Popen([str(exe),origin+"/drop/remote/"],stdin=subprocess.PIPE,stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,encoding="utf-8",text=True,creationflags=subprocess.CREATE_NO_WINDOW)
        threading.Thread(target=self._read,daemon=True).start()
    def _read(self):
        for line in self.proc.stdout:
            self.messages.put(line.strip())
    def command(self, text):
        self.proc.stdin.write(text+"\n"); self.proc.stdin.flush()
    def until(self, prefix, seconds=12):
        end=time.monotonic()+seconds
        while time.monotonic()<end:
            try: line=self.messages.get(timeout=.2)
            except queue.Empty:
                if self.proc.poll() is not None: break
                continue
            self.trace.append(line if not line.startswith(("TEXT ","FOLDER ")) else line.split()[0])
            if line.startswith("ERROR "): raise AssertionError(line)
            if line.startswith(prefix): return line
        raise AssertionError((prefix,self.trace[-12:],self.proc.poll()))
    def document(self):
        self.command("read")
        return base64.b64decode(self.until("TEXT ")[5:]).decode("utf-8")
    def has_text(self, exact):
        end=time.monotonic()+7
        while time.monotonic()<end:
            if self.document()==exact: return
            time.sleep(.12)
        raise AssertionError(("Unexpected fixture text",self.document()))
    def close(self):
        try:
            if self.proc.poll() is None:
                self.command("quit")
                self.proc.wait(timeout=7)
        finally:
            if self.proc.poll() is None: self.proc.kill(); self.proc.wait(timeout=4)
            self.proc.stdin.close(); self.proc.stdout.close()


def run(output,exe):
    assert exe.is_file(), "Build windows-class-tools/tests/RemoteWindow.Check first"
    results=[]
    def passed(s):
        results.append(s);print("PASS",s,flush=True)
    def auth(token):
        if token in ("qa-peer-host","qa-peer-viewer","fixture-native-host","fixture-native-viewer"):
            return {"sid":TEST_SID}
        raise drop_app.AuthError(401,"测试身份无效")
    with ExitStack() as stack:
        tmp=Path(stack.enter_context(tempfile.TemporaryDirectory()))
        stack.enter_context(patch.dict(os.environ,{"NO_PROXY":"127.0.0.1,localhost","DROP_REMOTE_STUN_URL":"",
                                                  "DROP_REMOTE_TURN_URL":"","DROP_REMOTE_TURN_SECRET":""}))
        stack.enter_context(patch.object(drop_app,"validate_token",auth))
        stack.enter_context(patch.object(drop_app,"log",lambda *_:None))
        directory=drop_app.RemoteDirectory()
        stack.enter_context(patch.object(drop_app,"_REMOTE",directory))
        flags=("--disable-features=WebRtcHideLocalIpsWithMdns","--allow-loopback-in-peer-connection",
               "--disable-background-timer-throttling","--disable-renderer-backgrounding")
        viewer=stack.enter_context(browser(tmp,handler=Site,init=fixture("viewer"),flags=flags))
        login(viewer);screen(viewer,390,844,True)
        native=NativeFixture(exe,viewer.evaluate("location.origin"));stack.callback(native.close)
        native.until("STATUS ")
        native.command("folder-code")
        code=native.until("FOLDER ")[7:]
        file_host=stack.enter_context(browser(tmp,handler=Site,site=viewer.evaluate("location.origin")+"/",
                                              init=fixture("host"),flags=flags))
        login(file_host);file_host.evaluate(SEED,True)
        click(file_host,".rd-host-card>summary")
        click(file_host,"[data-host-windows]>summary")
        file_host.evaluate("$q('[data-folder-code]').value="+json.dumps(code)+";$q('[data-folder-code]').dispatchEvent(new Event('input'))")
        click(file_host,"[data-host-write]");click(file_host,"[data-host-dir]")
        wait(file_host,"$q('[data-host-path]').textContent.includes('班级工作资料')")
        click(file_host,"[data-host-start]")
        expect(file_host,"$q('[data-host-msg]').textContent.includes('已关联')")
        click(viewer,"#rdRefresh");expect(viewer,"!!$q('[data-device]')")
        assert viewer.evaluate("document.querySelectorAll('[data-device]').length") == 1
        click(viewer,"[data-device-status]");wait(viewer,"$r('rdStats').textContent.includes('采样时间')")
        assert viewer.evaluate("$r('rdDemoBadge').textContent==='Windows 窗口'")
        assert next(iter(directory.hosts.values()))["window"] is None
        assert not viewer.evaluate("offers.length")
        assert "内存使用" in viewer.evaluate("$r('rdStats').innerText")
        passed("Windows 窗口和授权目录显示为一台设备，读取真实 Windows 内存采样没有创建文件或画面通道")
        click(viewer,'.rd-mobile-tabs [data-pane="files"]')
        expect(viewer,"!!$q('[aria-label=\"打开 会议资料\"]')")
        click(viewer,'[aria-label="打开 会议资料"]')
        expect(viewer,"!!$q('[aria-label=\"下载 会议记录.txt\"]')")
        click(viewer,'[aria-label="下载 会议记录.txt"]')
        original_file="周三教研：整理备课材料。\n".encode()
        assert downloaded_bytes(tmp/"会议记录.txt",len(original_file)) == original_file
        assert next(iter(directory.hosts.values()))["window"] is None
        assert viewer.evaluate("offers")==["files"]
        shot(viewer,output,"windows-phone-portrait")
        click(viewer,"#rdCrumbs button:first-child")
        expect(viewer,"!!$q('[aria-label=\"打开 会议资料\"]')")
        passed("390×844 从同一台 Windows 设备下载文件，字节一致，零个窗口会话")
        screen(viewer,1366,768)
        click(viewer,"#rdControl");native.until("REQUEST 网页 control");native.command("deny")
        expect(viewer,"shown($r('rdPreview'))&&$r('rdBlankHint').textContent.includes('拒绝')")
        click(viewer,"#rdPreview");native.until("REQUEST 网页 view")
        assert not viewer.evaluate("!!$q('#rdFrame img')") and next(iter(directory.hosts.values()))["window"].frame is None
        native.command("allow");expect(viewer,"$r('rdMode').textContent==='仅查看'&&$q('#rdFrame img')?.naturalWidth>0")
        dimensions=viewer.evaluate("[$q('#rdFrame img').naturalWidth,$q('#rdFrame img').naturalHeight]")
        assert min(dimensions)>100
        contrast=viewer.evaluate("""(()=>{const im=$q('#rdFrame img'),c=document.createElement('canvas');
          c.width=100;c.height=64;const ctx=c.getContext('2d');ctx.drawImage(im,0,0,100,64);
          const d=ctx.getImageData(0,0,100,64).data;let lo=255,hi=0;for(let i=0;i<d.length;i+=4){
          lo=Math.min(lo,d[i]);hi=Math.max(hi,d[i]);}return hi-lo;})()""")
        assert contrast>50
        original=native.document();mouse(viewer,"#rdFrame",.5,.55);viewer.send("Input.insertText",{"text":"仅查看测试"})
        assert native.document()==original
        passed("批准前零画面；拒绝操控、批准仅查看均生效，收到真实 Win32 窗口图像")
        click(viewer,"#rdControl");native.until("REQUEST 网页 control");native.command("deny")
        expect(viewer,"$r('rdMode').textContent==='仅查看'&&!$r('rdControl').disabled")
        peer=next(iter(directory.hosts.values()))["window"].peer
        click(viewer,"#rdControl");native.until("REQUEST 网页 control")
        mouse(viewer,"#rdSearch");native.command("allow")
        expect(viewer,"$r('rdMode').textContent.includes('操控')&&!$r('rdControl').disabled")
        assert viewer.evaluate("document.activeElement===$r('rdSearch')")
        viewer.send("Input.insertText",{"text":"教研"})
        assert viewer.evaluate("$r('rdSearch').value")=="教研" and native.document()==original
        viewer.evaluate("$r('rdSearch').value='';$r('rdSearch').dispatchEvent(new Event('input'))")
        passed("等待授权时转入网页搜索框，获准后保留本地焦点，搜索文字未进入远端窗口")
        mouse(viewer,"#rdFrame",.5,.55)
        for name,key,code,mod in [("rawKeyDown","Control","ControlLeft",2),("rawKeyDown","a","KeyA",2),
                                  ("keyUp","a","KeyA",2),("keyUp","Control","ControlLeft",0)]:
            viewer.send("Input.dispatchKeyEvent",{"type":name,"key":key,"code":code,"modifiers":mod})
        edited="已核对下周教研安排，备课附件正在同步。"
        viewer.send("Input.insertText",{"text":edited});native.has_text(edited)
        for line in ["", "一、周三集体备课", "请各组准备本周课堂反馈，汇总至共享文件夹。", "", "二、周五材料归档", "核对值班安排与会议记录，保留最后一次修订。"]:
            viewer.send("Input.dispatchKeyEvent",{"type":"rawKeyDown","key":"Enter","code":"Enter"})
            viewer.send("Input.dispatchKeyEvent",{"type":"keyUp","key":"Enter","code":"Enter"})
            if line: viewer.send("Input.insertText",{"text":line})
            edited+="\r\n"+line
        native.has_text(edited)
        assert next(iter(directory.hosts.values()))["window"].peer==peer
        passed("同一预览会话升级操控，真实点击命中编辑区，Ctrl+A 和中文写入由 Win32 编辑框回读")
        screen(viewer,1920,1080)
        source=tmp/"教研备课附件.bin";source.write_bytes(bytes(range(256))*34000)
        on_progress(viewer,source.name,"pause",minimum=20);upload(viewer,source)
        expect(viewer,"!!$q('[data-job=resume]')")
        click(viewer,"[data-job=resume]")
        expect(viewer,"$r('rdTasks').querySelector('.rd-task em').textContent.includes('传输中')")
        viewer.evaluate("scrollTo(0,0)");shot(viewer,output,"windows-desktop-wide")
        click(viewer,"#rdImm");screen(viewer,844,390,True)
        expect(viewer,"$r('remoteRoot').dataset.immersive==='true'&&!!$q('#rdFrame img')")
        if viewer.evaluate("$r('remoteRoot').dataset.sideopen==='true'"):click(viewer,"#rdCloseSide")
        shot(viewer,output,"windows-phone-landscape")
        click(viewer,"#rdExit");screen(viewer,390,844,True)
        click(viewer,'.rd-mobile-tabs [data-pane="desktop"]')
        expect(viewer,"shown($q('#rdFrame img'))")
        screen(viewer,1920,1080)
        if not viewer.evaluate("shown($r('rdFiles'))"):click(viewer,"#rdPanel")
        expect(viewer,"!!$q('[aria-label=\"下载 教研备课附件.bin\"]')",48)
        observed=file_host.evaluate("""(async()=>{const f=await(await qaFolder.getFileHandle('教研备课附件.bin')).getFile();
          return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('')})()""",True)
        assert observed == hashlib.sha256(source.read_bytes()).hexdigest()
        viewports=[]
        for w,h in [(360,800),(390,844),(844,390),(768,1024),(1366,768),(1920,1080),(2560,1080)]:
            screen(viewer,w,h,w<=844);viewports.append(viewport_report(viewer,w,h))
        passed("操作真实窗口时上传 8.3 MiB 文件，暂停与恢复、沉浸与旋转后 SHA-256 一致")
        assert next(iter(directory.hosts.values()))["window"].peer==peer
        passed("Windows 会话在沉浸、旋转与恢复桌面布局后保持，三种截图来自实际工具页面")
        native.command("revoke")
        expect(viewer,"!$q('#rdFrame img')&&shown($r('rdPreview'))")
        assert native.document()==edited
        passed("被控端撤回后画面和输入停止，共享登记仍可用于下一次授权")
        native.command("native-view");native.until("REQUEST Windows view");native.command("allow");native.until("NATIVE-FRAME ")
        native.command("native-control");native.until("REQUEST Windows control");native.command("allow");native.until("NATIVE-CONTROL")
        native.command("native-edit");native.has_text("Windows 控制端已编辑")
        native.command("native-end")
        passed("Windows 控制端通过同一协议取得窗口画面、升级权限并真实改写编辑框")
        click(file_host,"[data-host-stop]")
        assert not viewer.evaluate("faults")
        if output:
            output.mkdir(exist_ok=True,parents=True)
            (output/"windows-results.json").write_text(json.dumps({"browser":viewer.send("Browser.getVersion")["product"],
                "environment":"Windows / Win32 EDIT / native host and viewer / loopback HTTP / two isolated Edge profiles / OPFS",
                "capturedPixels":dimensions,"lumaRange":contrast,"viewports":viewports,"uploadSha256":observed,"passed":results},ensure_ascii=False,indent=2)+"\n",encoding="utf8",newline="\n")


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--evidence",type=Path)
    parser.add_argument("--native",type=Path,default=TOOLS.parents[1]/"windows-class-tools/tests/RemoteWindow.Check/bin/Debug/net10.0-windows/RemoteWindow.Check.exe")
    args=parser.parse_args();run(args.evidence,args.native)
