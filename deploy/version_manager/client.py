"""UTF-8 JSON over stdin/stdout. No shell interpolation, network listener or production key by default."""
import argparse
import contextlib
import getpass
import json
import os
import sqlite3
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path
from ledger import CREDENTIAL, canonical, db_open, digest, uid
from manager import Manager

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
LOCAL=ROOT/"briefdesk/data/service-console/version-management"
CONFIG=Path.home()/"AppData/Local/ClassTools/ServiceConsole/release-client.json"
ENDPOINT="http://127.0.0.1:18763/v1/request"
ENROLLED=Path(r"C:\Program Files\ClassTools Release\enrollment\release-client.json")
AUTO_HOST=Path(r"C:\Program Files\ClassTools Release\deploy\version_manager\auto-enabled.json")

def deliver_registration(request,result):
    from autodelivery import PROJECTS
    if request.get("action")=="organize":
        for i,(data,item) in enumerate(zip(request["data"]["entries"],result,strict=True)):
            deliver_registration({**request,"action":"register","request_id":digest([request["request_id"],i]),"data":data},item)
        return
    if request.get("action")!="register": return
    data=request["data"]
    if not CONFIG.exists():
        with contextlib.closing(db_open(LOCAL)) as db:
            entry=db.execute("SELECT body,revision FROM entries WHERE id=? AND project=?",(result["id"],request["project"])).fetchone()
            if entry and entry["revision"]==data.get("revision",0)+1:
                links=[dict(row) for row in db.execute("SELECT repo,sha FROM links WHERE entry=? ORDER BY repo,sha",(result["id"],))]
                data={**data,"fields":json.loads(entry["body"]),"links":links}
    if request.get("project")=="web" and not CONFIG.exists():
        from web_home_delivery import deliver
        homepage=deliver(data.get("links",[]),data.get("fields",{}))
        if homepage:
            result["web_home"]=homepage
            from ledger import audit,now,writing
            with contextlib.closing(db_open(LOCAL)) as db,writing(db):
                entry=db.execute("SELECT id,revision,archived FROM entries WHERE id=? AND project='web'",(result["id"],)).fetchone()
                if entry and not entry["archived"] and entry["revision"]==data.get("revision",0)+1:
                    if not db.execute("SELECT 1 FROM members JOIN snapshots ON snapshot=id WHERE entry=? AND state!='cancelled'",(entry["id"],)).fetchone():
                        for channel,url in zip(("oss","ecs"),homepage["verified"]):
                            detail={"snapshot":homepage["commit"],"project":"web","version":homepage["commit"][:12],"channel":channel,
                                    "url":url,"sha256":homepage["entry_sha256"],"entry":entry["id"],"component":"tools/index.html"}
                            db.execute("INSERT OR IGNORE INTO history VALUES(?,?,?,?,?)",("web",channel,homepage["commit"],canonical(detail),now()))
                        audit(db,"web-home","published","web",{"entry":entry["id"],"commit":homepage["commit"]})
                        db.execute("UPDATE entries SET archived=? WHERE id=?",(homepage["commit"],entry["id"]))
            return
    if request.get("project")=="android" and data.get("fields",{}).get("disposition","pending")=="pending":
        from sources import changed_files,git
        commits=[l["sha"] for l in data.get("links",[]) if l["repo"]=="android-class-tools"]
        if commits:
            repo=ROOT/"android-class-tools"
            relevant={sha for sha in commits if changed_files(repo,sha,["app","gradle","*.gradle.kts","gradle.properties"])}
            head=next((s for s in git(repo,"rev-list","HEAD").splitlines() if s in relevant),None)
            if head:
                log=LOCAL/"android-test-logs"/(head+".log")
                log.parent.mkdir(parents=True,exist_ok=True)
                with log.open("ab") as stream:
                    rc=subprocess.run([sys.executable,"-X","utf8","-B",str(HERE/"android_test.py"),"--commit",head],
                                      stdout=stream,stderr=subprocess.STDOUT,timeout=3600).returncode
                if rc: raise ValueError(f"登记已保存；Android 测试打包待重试，日志 {log}")
                result["test_apk_log"]=str(log)
    if (request.get("action")=="register" and request.get("project") in PROJECTS and not CONFIG.exists()
            and AUTO_HOST.is_file() and ENROLLED.is_file()):
        request={**request,"data":{**data,"id":result["id"]}}
        # The local outbox is removed only after the service has durably accepted this request.
        return remote({"schema_version":1,"project":request["project"],"action":"enqueue_delivery","data":{"request":request}},ENROLLED)

def call(request):
    if not CONFIG.is_file():
        try:
            db=db_open(LOCAL)
        except sqlite3.Error as exc:
            raise OSError(f"本地账本 {LOCAL} 无法打开：{exc}") from exc
        try:
            result=Manager(db,ROOT,LOCAL,json.loads((HERE/"projects.json").read_text("utf8"))).dispatch(
                request,actor=getpass.getuser(),role="editor")
            if request.get("action")=="project" and request.get("project")=="web":
                config=LOCAL/"web-home/route.json"
                if config.is_file(): result["web_home"]=json.loads(config.read_text("utf8"))
            return result
        finally:
            db.close()
    return remote(request, CONFIG)

def remote(request, config):
    token=json.loads(config.read_text("utf8"))["token"]
    query=urllib.request.Request(ENDPOINT,canonical(request).encode(),
            headers={"Authorization":"Bearer "+token,"Content-Type":"application/json"},method="POST")
    opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        with opener.open(query,timeout=120) as response:
            return json.load(response)["result"]
    except urllib.error.HTTPError as exc:
        raise ValueError(json.load(exc).get("error","服务拒绝请求")) from None

def submit(request):
    path=None
    folder=LOCAL/"outbox"
    pending_errors=[]
    if request.get("action") in ("overview","check","challenge","authorize"):
        for pending in sorted(folder.glob("*.json")):
            try:
                queued=json.loads(pending.read_text("utf8"))
                deliver_registration(queued,call(queued))
                pending.unlink(missing_ok=True)
            except FileNotFoundError:
                continue
            except (ValueError,OSError) as exc:
                pending_errors.append(str(exc))
        if pending_errors and request["action"]!="overview":
            raise ValueError("本机仍有登记未核对：" + pending_errors[0])
    if request.get("action") in ("register","organize"):
        if CREDENTIAL.search(canonical(request.get("data",{}))): raise ValueError("登记含疑似凭据，请先脱敏")
        if not request.get("request_id"): raise ValueError("登记需要稳定的 request_id")
        folder=LOCAL/"outbox"
        folder.mkdir(parents=True,exist_ok=True)
        path=folder/(digest(request)+".json")
        temp=folder/(uid()+".tmp")
        temp.write_text(canonical(request),encoding="utf8")
        os.replace(temp,path)
    result=call(request)
    if pending_errors and request["action"]=="overview":
        for item in result: item["risks"].append("本机有待重放的登记")
    if path:
        deliver_registration(request,result)
        path.unlink(missing_ok=True)
    return result

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command",choices=("request","replay","overview"))
    parser.add_argument("--file",type=Path)
    parser.add_argument("--protected",action="store_true",help="只连接本机正式服务，不回退或重放开发登记")
    args=parser.parse_args()
    if args.protected and args.command!="request": raise ValueError("正式服务仅支持独立请求")
    if args.command=="replay":
        results=[]
        for path in sorted((LOCAL/"outbox").glob("*.json")):
            request=json.loads(path.read_text("utf8"))
            results.append(call(request))
            deliver_registration(request,results[-1])
            path.unlink(missing_ok=True)
        return results
    if args.command=="overview": return submit({"schema_version":1,"action":"overview"})
    request=json.loads(args.file.read_text("utf-8-sig") if args.file else sys.stdin.buffer.read(1048577).decode("utf-8-sig"))
    if len(canonical(request).encode())>1048576: raise ValueError("请求过大")
    if args.protected:
        config=Path(r"C:\Program Files\ClassTools Release\enrollment\release-client.json")
        if not config.is_file(): raise ValueError("请先安装本机正式执行环境，并为当前 Windows 用户开通访问")
        return remote(request,config)
    return submit(request)

if __name__=="__main__":
    try:
        print(canonical({"result":main()}))
    except Exception as exc:
        print(canonical({"error":str(exc) if isinstance(exc,(ValueError,PermissionError,OSError,sqlite3.Error)) else type(exc).__name__}))
        sys.exit(1)
