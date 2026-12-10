"""Development registrations and the desktop share a single active ledger."""
import argparse
import contextlib
import getpass
import json
import os
import re
import sqlite3
import sys
import urllib.error
import urllib.request
from pathlib import Path
from ledger import CREDENTIAL, canonical, copy_database, db_open, digest, pool, uid, writing
import workspace

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
if ROOT.name == "tools" and (ROOT.parent/"ui-fixture").is_file():
    ROOT = ROOT.parent
DATA_ROOT = Path(os.environ.get("CLASS_TOOLS_DATA") or r"C:\ProgramData\ClassTools Control")
LOCAL = ((ROOT if (ROOT/"ui-fixture").is_file() or not DATA_ROOT.is_dir() else DATA_ROOT)
         /"briefdesk/data/service-console/version-management")
CONFIG = Path.home()/"AppData/Local/ClassTools/ServiceConsole/release-client.json"
ENROLLED = Path(r"C:\Program Files\ClassTools Control\Release\enrollment\release-client.json")
ENDPOINT = "http://127.0.0.1:18763/v1/request"
ROUTE = "manual-release-host-v1"
SOURCE = Path(os.environ.get("CLASS_TOOLS_SOURCE") or r"G:\ClassTools")


def source_checkout():
    """Prefer a Git checkout for incremental source packs.

    The installed runtime keeps a plain copy under tools/web without .git. In that
    layout the protected node can still use its pinned source, but a release that
    references newer registered commits needs the development checkout (or an
    administrator-configured path). Never guess between two different repositories.
    """
    candidates = []
    try:
        configured = (DATA_ROOT/"service-console/source-root.txt").read_text("utf-8-sig").strip()
        if configured:
            candidates.append(Path(configured))
    except OSError:
        pass
    env = os.environ.get("CLASS_TOOLS_SOURCE")
    if env:
        candidates.append(Path(env))
    candidates += [SOURCE, ROOT]
    for candidate in candidates:
        try:
            if ((candidate/"web/.git").exists() and
                    (candidate/"web/deploy/version_manager/client.py").is_file()):
                return candidate.resolve()
        except OSError:
            pass
    return None


def remote(request, config):
    if (ROOT/"ui-fixture").is_file():
        raise ValueError("隔离验收工作区只能使用自己的版本账本")
    token = json.loads(config.read_text("utf8"))["token"]
    raw = canonical(request).encode()
    endpoint, limit = ENDPOINT, 1048576
    if request["action"] in ("prepare_windows","channel_preview") and request.get("data",{}).get("source_packs"):
        from delivery_inputs import PREPARE_LIMIT
        endpoint, limit = ENDPOINT.removesuffix("/request")+"/prepare", PREPARE_LIMIT
    if len(raw) > limit:
        raise ValueError("请求超过执行节点的大小限制")
    query = urllib.request.Request(endpoint,raw,headers={"Authorization":"Bearer "+token,
                                   "Content-Type":"application/json"},method="POST")
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        with opener.open(query,timeout=180) as response:
            return json.load(response)["result"]
    except urllib.error.HTTPError as exc:
        raise ValueError(json.load(exc).get("error","服务拒绝请求")) from None


def request(action, project="", data=None, ident=None):
    return {"schema_version":1,"action":action,"project":project,"data":data or {},"request_id":ident or uid()}


def project_config():
    return json.loads((HERE/"projects.json").read_text("utf8"))


def visible_projects(rows):
    # The installed desktop and protected node may be upgraded independently.
    config = project_config()
    return [{**row, "name":config.get(row["project"],{}).get("name",row["name"])}
            for row in rows if not config.get(row["project"],{}).get("retired")]


def connect():
    # Run once when commissioning the manual-release host. Preserve the source ledger and its history.
    config = CONFIG if CONFIG.is_file() else ENROLLED
    remote(request("catalog"),config)  # Older automatic executors must never receive registrations.
    with contextlib.closing(db_open(LOCAL)) as db, writing(db):
        if db.execute("SELECT 1 FROM requests WHERE id=? AND digest='paired'", (ROUTE,)).fetchone():
            return {"connected":True}
        if db.execute("SELECT 1 FROM snapshots WHERE state NOT IN ('cancelled','published','withdrawn')").fetchone():
            raise ValueError("本地存在未完成的发布，请先核对")
        if any((LOCAL/"outbox").glob("*.json")):
            raise ValueError("本机有尚未确认的登记，请先重放再接入")
        units = {}
        for key, unit in project_config().items():
            if unit.get("retired"):
                continue
            entries = pool(db,key)
            doc = workspace.document(db,key)
            if entries or doc["revision"]:
                units[key] = {"entries":[{k:e[k] for k in ("id","fields","links")} for e in entries],"document":doc}
        data = {"units":units}
        result = remote(request("adopt_pending",data=data,ident="import-"+digest(data)),config)
        if not result.get("accepted"):
            raise ValueError("未收到待发布记录迁移回执")
        db.execute("INSERT INTO requests VALUES(?,?,?)",(ROUTE,"paired",canonical({"connected":True})))
        return {"connected":True,"projects":len(units)}


def paired_ledger():
    path = LOCAL/"versions.sqlite3"
    if not path.is_file():
        return False
    query = "SELECT 1 FROM requests WHERE id=? AND digest='paired'"
    try:
        with contextlib.closing(sqlite3.connect(path.as_uri()+"?mode=ro",uri=True)) as db:
            return bool(db.execute(query,(ROUTE,)).fetchone())
    except sqlite3.OperationalError as exc:
        if str(exc)=="no such table: requests":
            return False
        if (getattr(exc,"sqlite_errorcode",0) & 255) not in (sqlite3.SQLITE_CANTOPEN,sqlite3.SQLITE_READONLY):
            raise
        # Some desktop sessions can read the old ledger but cannot create its WAL sidecars.
        # A positive checkpointed pairing receipt is permanent. Never read/edit a draft this way.
        with contextlib.closing(sqlite3.connect(path.as_uri()+"?mode=ro&immutable=1",uri=True)) as saved:
            if saved.execute(query,(ROUTE,)).fetchone():
                return True
        raise


def call(req, *, compact=False):
    config = CONFIG if CONFIG.is_file() else ENROLLED
    fixture = (ROOT/"ui-fixture").is_file()
    paired = not fixture and paired_ledger()
    if fixture or (not paired and not CONFIG.is_file()):
        if req["action"] in ("prepare_windows","confirm_windows"):
            raise ValueError("请先接入新版受保护执行节点，当前更新说明已保存在本机")
        from manager import Manager
        with contextlib.closing(db_open(LOCAL)) as db:
            return Manager(db,ROOT,LOCAL,project_config()).dispatch(
                req,actor=getpass.getuser(),role="editor")
    # A configured pre-upgrade client may still point at an automatic service. Probe its protocol first.
    if not paired and req["action"]!="catalog":
        remote(request("catalog"),config)
    if req["action"]=="readiness":
        page = remote(request("page",req["project"]),config)
        if "channel_status" not in page:
            reason = ("当前节点在点击发布时检查源码、工具和渠道；新版节点支持单独预检。"
                      if page["enabled"] else "此节点尚未开通该项目的正式发布权限。")
            return {"errors":[reason],"heads":{}}
    if req["action"]=="prepare_windows" and req["data"].get("operation")=="resume_release":
        if remote(request("page",req["project"]),config)["active"]=="build_failed":
            req = {**req,"data":{**req["data"],"operation":"release"}}
    if req["action"]=="channel_preview" or req["action"]=="prepare_windows" and req["data"].get("operation")=="release":
        if req["project"]=="mp":
            try:
                tool = remote(request("wechat_upload_tool","mp"),config)
            except ValueError as exc:
                if str(exc)!="未知操作": raise
                tool = {}
            if tool:
                from platform_channels import check_wechat_login
                check_wechat_login(tool)
        try:
            plan = remote(request("source_plan",req["project"]),config)
        except ValueError as exc:
            if str(exc)!="未知操作": raise
            plan = {}
        if plan:
            from delivery_inputs import source_packs
            checkout = source_checkout()
            if checkout is not None:
                packs = source_packs(checkout,plan)
                if packs:
                    req = {**req, "data":{**req["data"],"source_packs":packs}}
    result = remote(req,config)
    if req["action"] in ("catalog","overview"):
        result = visible_projects(result)
    if req["action"]=="page" and not compact and "channel_status" not in result:
        # A desktop can be upgraded independently of a commissioned service.
        manifests = remote(request("manifest",req["project"]),config)
        result["channel_status"] = workspace.channel_states(result["channels"],manifests,result["log"],bool(result["active"]))
    if not compact and paired and (req["action"]=="release_history" or req["action"]=="page" and not result["current"]):
        with contextlib.closing(db_open(LOCAL)) as db:
            records = workspace.history(db,req["project"])
        if req["action"]=="release_history":
            merged = {r["snapshot"]:r for r in [*records,*result]}
            result = sorted(merged.values(),key=lambda r:r["at"],reverse=True)
        elif not result["current"]:
            result["current"] = next((r for r in records if not r["component"]),{})
    return result


def platform_candidate(key):
    # Early nodes only return the filename and checksum in the job receipt.
    channel = {"mp":"wechat","harmony":"appgallery"}.get(key)
    if not channel:
        return {}
    active = call(request("project",key)).get("active")
    if not active or active["state"] != "awaiting_operator":
        return {}
    for job in call(request("jobs",key)):
        if job["snapshot"] == active["id"] and job["channel"] == channel and job["state"] == "awaiting_operator":
            result = json.loads(job["details"]).get("result",{})
            filename, checksum = result.get("file",""), result.get("sha256","")
            if filename and Path(filename).name == filename and filename not in (".","..") and re.fullmatch(r"[0-9a-f]{64}",checksum):
                return {channel:{"file":filename,"sha256":checksum}}
    return {}


def submit(req):
    if req.get("action") == "form":
        key = req.get("project","")
        catalog = call(request("catalog")) if req.get("data",{}).get("catalog") else None
        if catalog is not None and key not in {unit["project"] for unit in catalog}:
            key = next((unit["project"] for unit in catalog if unit["project"] == "console"),
                       catalog[0]["project"] if catalog else "")
        # The desktop page shows the release progress. Full page data is read-only and the
        # node already projects it for the developer CLI; nothing here changes a release.
        page = call(request("page",key))
        result = {k:page[k] for k in ("version","notes","seen","revision","enabled","active","retry")}
        # Older nodes could project a version stage code here. The page only shows a stage text.
        stage = page.get("stage","")
        if not isinstance(stage,str): stage = ""
        issue = page.get("issue") or page.get("blocked") or ""
        if not isinstance(issue,str): issue = ""
        if page["active"] and not issue:
            jobs = page.get("log") or []
            issue = jobs[-1].get("error","") if jobs else ""
        suggestion = page.get("suggestion","")
        if not isinstance(suggestion,str): suggestion = ""
        current = page.get("current") or {}
        # The manual platform flow needs the exact candidate file, not just its folder.
        # Only file names and public digests are projected; job errors keep their existing filter.
        files = {}
        for row in page.get("log") or []:
            channel = row.get("channel","")
            name = row.get("file","")
            if channel and name and Path(name).name == name and name not in (".",".."):
                files[channel] = {"file":name, "sha256":row.get("sha256","")}
        if page["active"] == "awaiting_operator" and not files:
            try:
                files = platform_candidate(key)
            except (ValueError,OSError,KeyError):
                pass  # The delivery folder remains available if an older node cannot supply a receipt.
        result.update(project=key, stage=stage, issue=issue, resume_development=page.get("resume_development") is True,
                      suggestion=suggestion,
                      internal=len(page.get("internal") or []),
                      current={k:current.get(k) for k in ("version","at")} if current else {},
                      channels=[{"channel":row.get("channel",""), "version":row.get("version",""),
                                 "state":row.get("state",""),
                                 "file":files.get(row.get("channel",""),{}).get("file",""),
                                 "sha256":files.get(row.get("channel",""),{}).get("sha256","")}
                                for row in page.get("channel_status") or []])
        try:
            records = call(request("release_history",key))
        except (ValueError,OSError):
            records = []
        result["history"] = [{"version":row.get("version",""), "at":row.get("at") or 0,
                              "component":row.get("component","")}
                             for row in records[:6] if row.get("version")]
        if catalog is not None:
            result["projects"] = catalog
        return result
    path = None
    if req["action"] in ("append","register","organize"):
        if project_config().get(req["project"],{}).get("retired"):
            raise ValueError(workspace.RETIRED_MESSAGE)
        if CREDENTIAL.search(canonical(req.get("data",{}))) or not req.get("request_id"):
            raise ValueError("登记需要稳定编号和脱敏的说明")
        folder = LOCAL/"outbox"
        folder.mkdir(parents=True,exist_ok=True)
        path = folder/(digest(req)+".json")
        temp = folder/(uid()+".tmp")
        temp.write_text(canonical(req),encoding="utf8")
        os.replace(temp,path)
    result = call(req)
    if req["action"] in ("confirm_windows","desktop_resume") and result.get("desktop_cloud"):
        from desktop_cloud import launch
        launch(req["project"],result["snapshot"])
    if path:
        path.unlink(missing_ok=True)
    return result


def preflight(project=None, version=None):
    keys = [p["project"] for p in call(request("catalog"))]
    if project and project not in keys:
        raise ValueError("项目未列入当前发布目录")
    reports = []
    for key in [project] if project else keys:
        row = {"project":key}
        try:
            page = call(request("page",key), compact=True)
            row["version"] = version or page["version"] or page.get("suggestion","")
            if page["active"] and page["active"]!="build_failed":
                row.update(state=page["active"], channels=page.get("channel_status",[]))
            elif not page["enabled"]:
                raise ValueError("项目尚未接入发布节点")
            elif not row["version"]:
                raise ValueError("请指定要预检的版本号")
            else:
                result = call(request("channel_preview",key,{"version":row["version"]}))
                row.update(result, state="blocked" if result["errors"] else "ready")
        except (OSError, ValueError) as exc:
            row.update(state="blocked", errors=[CREDENTIAL.sub("[已隐藏]",str(exc))])
        reports.append(row)
    return {"projects":reports,"blocked":sum(r["state"]=="blocked" for r in reports)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command",choices=("append","request","replay","overview","connect","backup","restore","preflight"))
    parser.add_argument("project",nargs="?")
    parser.add_argument("--id")
    parser.add_argument("--version",help="单个发布项目的预检版本，默认使用草稿或建议版本")
    parser.add_argument("--note")
    parser.add_argument("--evidence",default="")
    parser.add_argument("--commit",action="append",default=[],metavar="REPO=SHA")
    parser.add_argument("--file",type=Path)
    parser.add_argument("--to",type=Path,help="将备份恢复到一个全新的账本目录")
    parser.add_argument("--protected",action="store_true")
    args = parser.parse_args()
    if args.version and (args.command!="preflight" or not args.project):
        parser.error("--version 需要指定 preflight 和单个项目")
    if args.command=="preflight":
        return preflight(args.project,args.version)
    if args.command=="restore":
        if not args.file or not args.to or args.to.exists():
            parser.error("restore 需要 --file 备份文件 和 --to 尚不存在的目录")
        return copy_database(args.file,args.to/"versions.sqlite3")
    if args.command=="backup":
        if args.protected:
            return remote(request("backup"), CONFIG if CONFIG.is_file() else ENROLLED)
        return copy_database(LOCAL/"versions.sqlite3", LOCAL/"backups"/(uid()+".sqlite3"))
    if args.command=="connect":
        return connect()
    if args.command=="append":
        if not args.project or not args.id or not args.note:
            parser.error("append 需要项目、--id 和 --note")
        links = []
        for ref in args.commit:
            repo,_,sha = ref.partition("=")
            links.append({"repo":repo,"sha":sha})
        return submit(request("append",args.project,{"id":args.id,"note":args.note,"links":links,"evidence":args.evidence},
                              "append-"+digest([args.project,args.id])))
    if args.command=="replay":
        results = []
        failures = []
        for path in sorted((LOCAL/"outbox").glob("*.json")):
            try:
                results.append(call(json.loads(path.read_text("utf8"))))
                path.unlink(missing_ok=True)
            except FileNotFoundError:
                if path.exists(): failures.append(path.name)
            except (OSError, ValueError, PermissionError):
                failures.append(path.name)
        if failures:
            raise ValueError(f"已重放 {len(results)} 条，另有 {len(failures)} 条保留在 outbox。首个文件为 "+failures[0])
        return results
    if args.command=="overview":
        return call(request("overview"))
    raw = args.file.read_bytes() if args.file else sys.stdin.buffer.read(1048577)
    if len(raw)>1048576:
        raise ValueError("请求过大")
    req = json.loads(raw.decode("utf-8-sig"))
    if args.protected:
        remote(request("catalog"),ENROLLED)
        return remote(req,ENROLLED)
    return submit(req)


if __name__=="__main__":
    try:
        result = main()
        print(canonical({"result":result}))
        if sys.argv[1:2]==["preflight"] and result["blocked"]:
            sys.exit(1)
    except Exception as exc:
        message = str(exc) if isinstance(exc,(ValueError,PermissionError,OSError,sqlite3.Error)) else type(exc).__name__
        print(canonical({"error":CREDENTIAL.sub("[已隐藏]",message)}))
        sys.exit(1)
