"""Fixed ECS card probes. There is no operation that activates a production release."""
import hashlib
import http.client
import json
import os
import pwd
import subprocess
import sys
import tempfile
import threading
from pathlib import Path

ROOT=Path("/srv/classtools-card-release")
BASE=ROOT/"baseline"
LIVE=Path("/opt/class-tools/home-context")
STATE=Path("/var/lib/class-tools-home-context")
UNIT=Path("/etc/systemd/system/class-tools-home-context-daily.service")
SERVICE="class-tools-home-context-api.service"
FILES=("home_context_app.py","home_context_editorial.py","task_ai_app.py","card_channel.json",UNIT.name)

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def require(value, message):
    if not value: raise RuntimeError(message)

def systemd(*args):
    return subprocess.check_output(["/usr/bin/systemctl",*args],text=True,timeout=8).strip()

def views(port):
    result={}
    for view in ("default","channel","library","period"):
        conn=http.client.HTTPConnection("127.0.0.1",port,timeout=8)
        try:
            conn.request("GET","/home-context/content/v1"+("" if view=="default" else "?view="+view))
            response=conn.getresponse()
            data=json.loads(response.read(200000))
            require(response.status==200 and isinstance(data,dict) and data,"卡片视图不可用")
            if view=="channel": require(bool(data.get("card",{}).get("items")),"当前时段没有卡片")
            result[view]=response.status
        finally: conn.close()
    return result

def probe(operation):
    username={"observe":"ctcardobserve","stage-check":"ctcardstage"}[operation]
    require(pwd.getpwuid(os.getuid()).pw_name==username,"执行身份不匹配")
    for p in (LIVE,STATE,UNIT,UNIT.parent,BASE,ROOT,Path(__file__),*(LIVE/n for n in FILES[:-1])):
        require(not os.access(p,os.W_OK),"执行身份获得了超出准备范围的写权限")
    expected=json.loads((BASE/"release.json").read_bytes())
    require(set(expected["files"])==set(FILES),"基线文件不完整")
    require(all(sha(BASE/n)==h for n,h in expected["files"].items()),"隔离基线损坏")
    marker=sha(BASE/"release.json")
    if operation=="stage-check":
        # A throwaway state and ephemeral loopback port exercise the installed baseline.
        # Never open the live ledger or load the systemd environment.
        sys.path.insert(0,str(BASE))
        import home_context_app as app
        with tempfile.TemporaryDirectory(dir=ROOT/"incoming") as scratch:
            with app.HomeContextServer(("127.0.0.1",0),Path(scratch)/app.BATCH_FILE,None,
                                       defaults=BASE/"card_channel.json") as server:
                thread=threading.Thread(target=server.serve_forever,daemon=True)
                thread.start()
                try: checks=views(server.server_port)
                finally: server.shutdown(); thread.join()
        return {"operation":operation,"identity":username,"baseline_sha256":marker,"views":checks,"version":app.REVIEW_VERSION}
    require(not os.access(ROOT/"incoming",os.W_OK),"回读身份具有写入权")
    pid=systemd("show",SERVICE,"--property=MainPID","--value")
    require(pid.isdecimal() and int(pid)>0 and systemd("is-active",SERVICE)=="active","线上服务未运行")
    process=Path("/proc")/pid
    require(os.fsencode(LIVE/"home_context_app.py") in (process/"cmdline").read_bytes().split(b"\0"),"进程入口不是登记的卡片服务")
    ticks=int((process/"stat").read_text().rsplit(")",1)[1].split()[19])
    boot=int(next(line.split()[1] for line in Path("/proc/stat").read_text().splitlines() if line.startswith("btime ")))
    started=boot+ticks/os.sysconf("SC_CLK_TCK")
    require(all((LIVE/n).stat().st_ctime < started-1 for n in FILES if n.endswith(".py")),"磁盘源码在服务启动后发生变化")
    timer=systemd("is-active","class-tools-home-context-daily.timer")
    require(timer=="active","线上定时器未运行")
    live_files={n:sha(UNIT if n==UNIT.name else LIVE/n) for n in FILES}
    require(live_files==expected["files"] and not (LIVE/"home_context_catalog.jsonl").exists(),"现网已离开旧版基线")
    checks=views(8097)
    require(systemd("show",SERVICE,"--property=MainPID","--value")==pid,"回读期间进程变化")
    return {"operation":operation,"identity":username,"baseline_sha256":marker,"views":checks,"pid":int(pid),
            "timer":timer,"process_started":int(started),"baseline_commit":expected["commit"],"layout":"legacy","activation_enabled":False}

if __name__=="__main__":
    if len(sys.argv)!=2 or sys.argv[1] not in ("observe","stage-check"): raise SystemExit(2)
    print(json.dumps(probe(sys.argv[1]),sort_keys=True,separators=(",",":")))
