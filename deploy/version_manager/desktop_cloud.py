"""A finite desktop job uses the logged-in operator's existing cloud transports."""
import hashlib
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

from adapters import file_hash
from channel_store import DirectoryStore, public_bytes, public_digest
from ledger import canonical, digest

SUPPORTED = {"showcase":("ecs",), "web":("oss","ecs"), "server":("ecs",),"android":("ecs","oss"),
             "collector":("local","ecs"),"mp":("wechat",)}


class DesktopCloud:
    def __init__(self, unit, key, directory):
        self.unit, self.key, self.directory = unit, key, Path(directory)
        self.id = unit.id+"-desktop"

    def __getattr__(self, name):
        return getattr(self.unit,name)

    def check_draft(self, draft):
        if tuple(draft["channels"]) != SUPPORTED[self.key] or not self.directory.is_dir():
            raise ValueError("桌面发布目录或目标渠道未接通")
        if self.key=="server":
            from card_evidence import FILES
            if self.unit.selection()!={"web":list(FILES)}:
                raise ValueError("共享服务的组件清单与部署工具不一致")
        elif self.key=="collector":
            from collector_cloud import FILES
            if self.unit.selection()!={"briefdesk":list(FILES)}:
                raise ValueError("通知服务的实际交付范围尚未核对")
        elif self.key!="android" and hasattr(self.unit,"check_draft"):
            self.unit.check_draft(draft)
        if self.key=="mp":
            from managed_build import pinned
            upload=self.unit.config["development_upload"]
            pinned(upload["cli"])
            if not re.fullmatch(r"wx[a-f0-9]{16}",upload["appid"]):
                raise ValueError("微信开发版缺少对应应用的登记")

    def publish(self, root, snap, artifact, channel):
        if self.key=="mp":
            return self.unit.publish(root,snap,artifact,channel)
        if channel not in SUPPORTED[self.key]:
            raise ValueError("渠道与桌面发布配置不符")
        store = DirectoryStore(self.directory)
        sha = file_hash(artifact)
        sid = digest(snap)
        name = sid+".candidate"
        store.put_artifact(name,artifact)
        if file_hash(store.path(name)) != sha:
            raise ValueError("桌面交付文件回读失败")
        return {"status":"awaiting_desktop","snapshot":sid,"sha256":sha,"file":name}

    def verify_channel(self, root, snap, artifact, channel, previous):
        if self.key=="mp":
            return self.unit.verify_channel(root,snap,artifact,channel,previous)
        receipt = previous.get("desktop_receipt")
        if not receipt:
            raise ValueError("等待桌面账号完成已确认的云端操作")
        marker = receipt["marker"]
        if self.key=="web":
            from web_home_delivery import SITES
            base = SITES[("oss","ecs").index(channel)]
            observed = public_digest(base+"index.html")
            if receipt["status"]=="published":
                if observed != snap["tests"]["index.html"]:
                    raise ValueError("网页入口与已确认候选不一致")
                for name, expected in snap["tests"].items():
                    if name!="index.html" and public_digest(base+name)!=expected:
                        raise ValueError("网页资源与已确认候选不一致")
            url = base
        elif self.key=="collector":
            from collector_cloud import revision
            key="heads" if receipt["status"]=="published" else "bases"
            expected=digest(revision(root,snap[key]["briefdesk"],channel))
            proof={"local":"scheduled-task-and-files","ecs":"loaded-process-and-files"}[channel]
            if receipt.get("verified")!=proof or expected!=marker:
                raise ValueError("通知服务的运行文件与核验结果不一致")
            observed,url=expected,""
        elif self.key=="android":
            from release_units import ECS,OSS
            base={"ecs":ECS,"oss":OSS}[channel]
            raw=public_bytes(base+"latest.json", 65536)
            manifest=json.loads(raw)
            observed=hashlib.sha256(raw).hexdigest()
            url=manifest["apkUrl"]
            name=url.removeprefix(ECS)
            if (not url.startswith(ECS) or not re.fullmatch(r"classtools-[a-zA-Z0-9.-]+-vc[0-9]+\.apk",name)
                    or public_digest(url)!=manifest["sha256"] or
                    channel=="oss" and public_digest(OSS+name+".bin")!=manifest["sha256"]):
                raise ValueError("Android 下载清单与可取得的 APK 不符")
            if receipt["status"]=="published" and (manifest["sha256"]!=receipt["sha256"] or
                    manifest["versionName"]!=snap["draft"]["version"] or manifest["versionCode"]!=snap["draft"]["number"]):
                raise ValueError("Android 下载源没有指向已确认版本")
        elif self.key=="server":
            from card_cloud import inputs
            import urllib.request
            before, after = inputs(root,snap)
            expected = digest(after) if receipt["status"]=="published" else digest(before)
            if marker!=expected or receipt.get("verified")!="loaded-process-and-files":
                raise ValueError("ECS 运行文件及进程回执与候选不符")
            url="https://tool.furina.fun/home-context/content/v1"
            with urllib.request.urlopen(url+"?view=channel",timeout=15) as reply:
                if reply.status!=200 or not json.loads(reply.read(1000000)).get("card",{}).get("items"):
                    raise ValueError("公开卡片接口回读未通过")
            observed = expected
        else:
            url = "https://tool.furina.fun/showcase/"
            observed = public_digest(url)
            if receipt["status"]=="published" and (observed!=snap["tests"]["index_sha256"] or
                    receipt.get("verified")!="full-tree-and-public-index"):
                raise ValueError("展示官网的目录或公网入口回读未通过")
        if observed!=marker:
            raise ValueError("桌面回执与发布服务独立读取的现网摘要不符")
        if receipt["status"]=="baseline_verified" and marker==snap["channel_bases"][channel]:
            return {"status":"baseline_verified","marker":marker}
        if receipt["status"]!="published" or receipt["sha256"]!=file_hash(artifact):
            raise ValueError("云端渠道尚未取得本次产物的正式回执")
        return {"status":"published","marker":marker,"sha256":receipt["sha256"],"url":url}


def exchange(life, project, action, data):
    from manual_release import grant
    uid = data["snapshot"]
    active = life.active(project)
    if project not in SUPPORTED or not isinstance(life.adapters.get(project),DesktopCloud):
        raise ValueError("此节点没有接入项目的桌面发布通道")
    if not active or active["id"] != uid:
        return {"state":"finished"}
    if not grant(life,uid):
        raise PermissionError("没有本次快照的正式发布确认")
    pending="awaiting_operator" if project=="mp" else "awaiting_desktop"
    job = life.db.execute("""SELECT * FROM jobs WHERE snapshot=? AND action='publish'
        AND state=? ORDER BY rowid DESC LIMIT 1""",(uid,pending)).fetchone()
    if not job:
        return {"state":active["state"]}
    details = json.loads(job["details"])
    if details.get("development_uploaded"):
        return {"state":"finished"}
    if details.get("desktop_receipt"):
        return {"state":"verifying"}
    result = details["result"]
    if result["snapshot"]!=uid or job["channel"] not in SUPPORTED[project]:
        raise ValueError("桌面操作与快照不符")
    if action=="desktop_claim":
        if not re.fullmatch(r"[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}",str(data.get("run",""))):
            raise ValueError("桌面操作编号无效")
        first = not details.get("desktop_claim")
        if first:
            details["desktop_claim"]=data["run"]
            life.db.execute("UPDATE jobs SET details=? WHERE id=?",(canonical(details),job["id"]))
        tools={"wechat":life.policy["adapters"]["mp"]["development_upload"]} if project=="mp" else {}
        return {"state":"ready","write":first,"job":job["id"],"channel":job["channel"],**tools,
                "snapshot":json.loads(active["body"]), "sha256":result["sha256"],
                "file":str(life.adapters[project].directory/result["file"])}
    if data.get("job")!=job["id"] or not details.get("desktop_claim"):
        raise ValueError("桌面回执未关联到正在执行的任务")
    if action=="desktop_error":
        details["error"]=("微信开发版上传结果待核对。请在开发者工具核对已交付的版本和文件。"
                          if project=="mp" else "桌面云端操作未取得可核验回执。再次点击发布将只读核对这次操作。")
        life.db.execute("UPDATE jobs SET details=? WHERE id=?",(canonical(details),job["id"]))
        return {"state":pending}
    receipt = data["receipt"]
    if project=="mp":
        total=receipt.get("upload_bytes")
        if (receipt.get("status")!="development_uploaded" or receipt.get("sha256")!=result["sha256"] or
                type(total) is not int or not 0<total<=1024*1024*1024 or
                details["desktop_claim"]!=data.get("run")):
            raise ValueError("微信开发版上传回执与候选不符")
        details["development_uploaded"]={"bytes":total,"sha256":result["sha256"]}
        details.pop("error",None)
        life.db.execute("UPDATE jobs SET details=? WHERE id=?",(canonical(details),job["id"]))
        return {"state":"awaiting_operator"}
    if (receipt.get("status") not in ("published","baseline_verified") or
            not re.fullmatch("[a-f0-9]{64}",str(receipt.get("marker",""))) or receipt.get("sha256")!=result["sha256"]):
        raise ValueError("桌面回执中的候选或渠道摘要无效")
    details["desktop_receipt"]={k:receipt[k] for k in ("status","marker","sha256")}
    details.pop("error",None)
    if receipt.get("verified") in ("full-tree-and-public-index","loaded-process-and-files","scheduled-task-and-files"):
        details["desktop_receipt"]["verified"]=receipt["verified"]
    life.db.execute("UPDATE jobs SET details=? WHERE id=?",(canonical(details),job["id"]))
    return {"state":"verifying"}


def launch(project, snapshot):
    if project not in SUPPORTED or not re.fullmatch("[a-f0-9]{64}",snapshot):
        raise ValueError("桌面发布目标无效")
    subprocess.Popen([sys.executable,"-B","-X","utf8",str(Path(__file__).resolve()),project,snapshot],
                     stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,
                     creationflags=subprocess.CREATE_NO_WINDOW)


def deliver_wechat(client, folder, order, artifact, query):
    from platform_channels import wechat_upload
    job = order["job"]
    binding = {"snapshot":query["snapshot"], "job":job, "sha256":order["sha256"]}
    path = folder/(digest(binding)+".receipt")
    if order["write"]:
        try:
            uploaded = wechat_upload(order["wechat"], {**binding, "version":order["snapshot"]["draft"]["version"]},
                                     artifact, size_receipt=True)
        except Exception:
            client.call(client.request("desktop_error","mp",{**query,"job":job}))
            return
        pending = {**query,"job":job,"receipt":{"status":"development_uploaded","sha256":order["sha256"],**uploaded}}
        temp = path.with_suffix(".tmp")
        temp.write_text(canonical(pending), "utf8")
        temp.replace(path)
    elif not path.is_file():
        return
    pending = json.loads(path.read_bytes())
    if (pending["snapshot"] != binding["snapshot"] or pending["job"] != job or
            pending["receipt"]["sha256"] != binding["sha256"]):
        raise ValueError("本机微信上传回执与当前候选不符")
    client.call(client.request("desktop_receipt","mp",pending,ident="wechat-receipt-"+digest(binding)))
    path.unlink(missing_ok=True)


def execute(project, sid):
    import msvcrt
    import uuid
    import client
    from adapters import Showcase
    from web_home_delivery import Homepage
    projects = json.loads(Path(__file__).with_name("projects.json").read_bytes())
    if project=="server":
        import card_cloud as unit
    elif project=="android":
        import android_cloud as unit
    elif project=="collector":
        import collector_cloud as unit
    else:
        unit = Homepage(projects[project]) if project=="web" else Showcase(desktop=True)
    folder = Path(os.environ["LOCALAPPDATA"])/"ClassTools/ServiceConsole/cloud-delivery"/project
    folder.mkdir(parents=True,exist_ok=True)
    with (folder/"run.lock").open("a+b") as lock:
        lock.seek(0)
        try:
            msvcrt.locking(lock.fileno(),msvcrt.LK_NBLCK,1)
        except OSError:
            return
        run = str(uuid.uuid4())
        deadline = time.monotonic()+2700
        while time.monotonic()<deadline:
            query = {"snapshot":sid,"run":run}
            order = client.call(client.request("desktop_claim",project,query))
            if order["state"] in ("finished","build_failed","publish_uncertain"):
                return
            if order["state"]!="ready":
                time.sleep(2)
                continue
            snap, channel = order["snapshot"],order["channel"]
            if digest(snap)!=sid or snap["project"]!=project or channel not in SUPPORTED[project]:
                raise ValueError("桌面取得的快照与管理员确认不一致")
            artifact = Path(order["file"])
            if file_hash(artifact)!=order["sha256"]:
                raise ValueError("桌面取得的候选摘要不符")
            if project=="mp":
                deliver_wechat(client,folder,order,artifact,query)
                return
            store=DirectoryStore(folder)
            store.put_artifact(sid+".candidate",artifact)
            local=store.path(sid+".candidate")
            root = client.source_checkout() or client.ROOT
            try:
                receipt = unit.publish(root,snap,local,channel) if order["write"] else None
                if not receipt or not receipt.get("marker"):
                    receipt = unit.verify_channel(root,snap,local,channel,{})
            except Exception:
                client.call(client.request("desktop_error",project,{**query,"job":order["job"]}))
                raise
            receipt.setdefault("status","published")
            receipt.setdefault("sha256",order["sha256"])
            client.call(client.request("desktop_receipt",project,{**query,"job":order["job"],"receipt":receipt}))


if __name__=="__main__":
    if len(sys.argv)!=3 or sys.argv[1] not in SUPPORTED or not re.fullmatch("[a-f0-9]{64}",sys.argv[2]):
        raise SystemExit(2)
    execute(sys.argv[1],sys.argv[2])
