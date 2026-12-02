"""UTF-8 JSON over stdin/stdout. No shell interpolation, network listener or production key by default."""
import argparse
import getpass
import json
import os
import sqlite3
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

def call(request):
    if not CONFIG.is_file():
        try:
            db=db_open(LOCAL)
        except sqlite3.Error as exc:
            raise OSError(f"本地账本 {LOCAL} 无法打开：{exc}") from exc
        try:
            return Manager(db,ROOT,LOCAL,json.loads((HERE/"projects.json").read_text("utf8"))).dispatch(
                request,actor=getpass.getuser(),role="editor")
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
                call(queued)
                pending.unlink(missing_ok=True)
            except FileNotFoundError:
                continue
            except (ValueError,OSError) as exc:
                pending_errors.append(str(exc))
        if pending_errors and request["action"]!="overview":
            raise ValueError("本机仍有登记未核对：" + pending_errors[0])
    if request.get("action")=="register":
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
    if path: path.unlink(missing_ok=True)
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
