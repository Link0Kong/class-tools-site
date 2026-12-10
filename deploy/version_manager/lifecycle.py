"""A review, a build and each publication require separate signed, short-lived decisions."""
import base64
import json
import hashlib
import sys
import re
from pathlib import Path
from adapters import file_hash
from ledger import CREDENTIAL, audit, canonical, digest, failed_before_delivery, now, pool, public_text_ok, read_draft, rows, uid, writing
from sources import commits, follows_release, git, observe, uncommitted_internal

def version_key(value):
    match=re.fullmatch(r"(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(alpha|beta|rc)(\d+))?",value)
    if not match: raise ValueError("版本需为三段数字，可附 -alphaN、-betaN 或 -rcN")
    a,b,c,suffix,n=match.groups()
    return (int(a),int(b),int(c),("alpha","beta","rc",None).index(suffix),int(n or 0))

def pending_fingerprint(entry):
    return digest([entry["revision"], entry["fields"], entry["links"]])

def previously_deferred(db, key, snapshot_id, previous, entry):
    ident = entry["id"]
    if ident not in previous.get("pending_next_commit", ()):
        return False
    if "pending_entry_fingerprints" in previous:
        return previous["pending_entry_fingerprints"].get(ident) == pending_fingerprint(entry)
    # Older confirmed snapshots recorded only IDs. The entry and approval share one ordered audit log;
    # the wall clock has second resolution and two edits or a confirmation can have the same timestamp.
    return db.execute("""SELECT 1 FROM audit WHERE project=? AND action='entry'
        AND json_extract(detail,'$.id')=? AND json_extract(detail,'$.revision')=?
        AND id < (SELECT MIN(id) FROM audit WHERE project=? AND action IN ('review','release')
                  AND json_extract(detail,'$.snapshot')=?) LIMIT 1""",
        (key, ident, entry["revision"], key, snapshot_id)).fetchone() is not None

class Lifecycle:
    def __init__(self,db,root,state,projects,adapters,policy):
        self.db,self.root,self.state=db,root,state
        self.projects,self.adapters,self.policy=projects,adapters,policy

    def workspace(self,key):
        if key in self.policy.get("registered_source_projects",()):
            return self.state/"registered-inputs"/key
        if key=="console" and self.policy.get("refresh_console_sources") and key in self.policy.get("admin_mirrors",[]):
            from delivery_inputs import console_stores
            for storage in console_stores(self):
                if (storage/".ready").is_file():
                    return storage
        if key in self.policy.get("admin_mirrors", []):
            return self.state/"sources"/key
        if key in self.policy.get("tracked_projects",[]) and (self.state/"sources"/key/".ready").is_file():
            return self.state/"sources"/key
        return self.root

    def scan(self,key,record=True):
        reports=[]
        baseline=self.release_baseline(key)
        for source in self.projects[key]["sources"]:
            src=source
            if "paths" in source and baseline.get("evidence") and source["repo"] in baseline.get("heads",{}):
                src=dict(source,start=baseline["heads"][source["repo"]])
            from delivery_inputs import pinned_input, tracks_registered
            root = self.workspace(key)
            head = (pinned_input(root/source["repo"]) if tracks_registered(self,key,source["repo"]) else "") or "HEAD"
            reports.append(observe(self.db,root,key,src,record,ref=head))
        return reports

    def release_baseline(self, key):
        official = self.policy.get("baselines", {}).get(key, {})
        if official:
            return official
        channel = {"mp":"wechat", "harmony":"appgallery"}.get(key)
        config = self.policy.get("adapters", {}).get(key, {}).get("channels", {})
        if channel and self.policy.get("release_channels", {}).get(key) == [channel] and config.get(channel, {}).get("mode") == "manual":
            return self.policy.get("handoff_baselines", {}).get(key, {})
        return {}

    def environment(self,key):
        directory=Path(__file__).resolve().parent
        checksums={name:hashlib.sha256((directory/name).read_bytes()).hexdigest() for name in
                   ("adapters.py","sources.py","lifecycle.py","manager.py","ledger.py","executor.py",
                    "release_units.py","managed_build.py","channel_store.py","build_worker.py","platform_channels.py",
                    "harmony_sign.py","service_channel.py","apk_entries.py","windows_approval.py","card_evidence.py","card_cloud.py","android_cloud.py","collector_cloud.py","manual_release.py","workspace.py","delivery_inputs.py","web_home_delivery.py","native_build.py","desktop_cloud.py")}
        return {"implementation":checksums,"registration":digest(self.projects[key]),"python":sys.version.split()[0],
                "profile":digest(self.policy.get("adapters",{}).get(key,{}))}

    def environment_matches(self, key, body, action, channel):
        current = self.environment(key)
        ident = digest(body)
        handoff = self.policy.get("retained_platform_handoffs", {}).get(ident)
        if handoff is None:
            return current == body["environment"]
        config = self.policy.get("adapters", {}).get(key, {}).get("channels", {}).get(channel, {})
        return (action == "verify_channel" and handoff["environment"] == digest(current) and
                key == body["project"] == handoff["project"] and body["draft"]["channels"] == [channel] and
                channel == handoff["channel"] == {"mp":"wechat","harmony":"appgallery"}.get(key) and
                config.get("mode") == "manual" and config.get("confirmations") and not config.get("observe") and
                self.artifact(ident)["sha256"] == handoff["sha256"])

    def report(self,key,manual=False,preview_version=None):
        db=self.db
        config=self.projects[key]
        from workspace import release_draft
        draft=release_draft(self,key) if manual else read_draft(db,key)
        fields=draft["fields"]
        if preview_version is not None:
            fields["version"]=preview_version
        errors=[]
        reports=self.scan(key,record=not manual)
        heads={r["repo"]:r["head"] for r in reports}
        for r in reports:
            if r["error"]: errors.append(r["repo"]+" · "+r["error"])
            if r["dirty"]: errors.append(r["repo"]+" 有未提交变更")
        entries=pool(db,key)
        base=self.release_baseline(key)
        last=db.execute("SELECT id,body FROM snapshots WHERE project=? AND state='published' ORDER BY at DESC,rowid DESC LIMIT 1",(key,)).fetchone()
        previous = json.loads(last["body"]) if last else {}
        bases=previous["heads"] if last else base.get("heads",{})
        deferred = {}
        if manual and key in self.policy.get("admin_mirrors", []):
            root = self.workspace(key)
            for entry in entries:
                previous_head = None
                if last and len(entry["links"]) == 1 and previously_deferred(db, key, last["id"], previous, entry):
                    previous_head = bases.get(entry["links"][0]["repo"])
                if follows_release(root, config["sources"], heads, entry, previous_head=previous_head) or (
                        key in self.policy.get("registered_source_projects",()) and
                        uncommitted_internal(root,config["sources"],heads,bases,entry,
                            self.policy.get("uncommitted_inputs",{}).get(key,{}).get(entry["id"]))):
                    deferred[entry["id"]] = pending_fingerprint(entry)
            entries = [e for e in entries if e["id"] not in deferred]
        if not manual and (not entries or any(e["fields"]["disposition"]=="incomplete" for e in entries)):
            errors.append("更新池为空或仍有未补充的变更")
        try:
            target=version_key(fields.get("version",""))
            number=fields.get("number")
            if type(number) is not int or not 0<number<=2100000000:
                raise ValueError("内部编号须为有效正整数")
            channels=fields.get("channels",[])
            if not isinstance(channels,list) or not channels or len(set(channels))!=len(channels) or set(channels)-set(config["channels"]):
                raise ValueError("请选择已注册的目标渠道")
            if not all(isinstance(fields.get(k),str) and fields[k].strip() for k in (("rollback",) if manual else ("notes","rollback"))):
                raise ValueError("请补全公开说明与恢复方案")
            channel_notes=fields.get("channel_notes",{})
            if not isinstance(channel_notes,dict) or set(channel_notes)-set(channels):
                raise ValueError("渠道说明与目标渠道不匹配")
            for note in [fields["notes"],fields.get("short_notes",""),*channel_notes.values()]:
                if not public_text_ok(note): raise ValueError("公开说明含内部路径、凭据或无效字段")
            if len(fields["notes"])>16000:
                raise ValueError("公开说明超出长度限制")
            # Legacy verified records can predate the channels projection. Even after a rollback,
            # a previously issued official identifier must not be reused.
            if db.execute("""SELECT 1 FROM history WHERE project=? AND json_extract(body,'$.version')=?
                            AND json_extract(body,'$.component') IS NULL LIMIT 1""",(key,fields["version"])).fetchone():
                raise ValueError("该正式版本号已经发布过")
            old=rows(db,"SELECT version,number FROM channels WHERE project=?",key)
            official=self.policy.get("baselines",{}).get(key,{})
            if official.get("version"): old.append(official)
            if config.get("observed"): old.append(config["observed"])
            for previous in old:
                if target<=version_key(previous["version"]) or number<=previous["number"]:
                    raise ValueError("版本或内部编号未递增")
        except (ValueError,TypeError) as exc:
            errors.append(str(exc))
        if not last and not base.get("evidence"):
            errors.append("缺少已核验的正式源码基线及凭据")
        links={(link["repo"],link["sha"]) for e in entries for link in e["links"]}
        for source in config["sources"]:
            name=source["repo"]
            if not bases.get(name) or not heads.get(name) or "paths" not in source:
                errors.append(name+" 缺少可复现的提交范围")
                continue
            try:
                actual=set(commits(self.workspace(key)/name,bases[name],heads[name],source["paths"]))
                registered={sha for repo,sha in links if repo==name}
                if not last and (base.get("imported_inputs") or
                        (key in self.policy.get("handoff_baselines",{}) and not self.policy.get("baselines",{}).get(key))):
                    # A tested store candidate is an input floor, not a store release. Retain and
                    # display earlier registered changes in the first manually confirmed submission.
                    for sha in registered-actual:
                        git(self.workspace(key)/name,"merge-base","--is-ancestor",sha,bases[name])
                    registered &= actual
                if actual!=registered:
                    reasons=[]
                    for label, commits_set in (("范围内缺登记",actual-registered),("登记不在范围内",registered-actual)):
                        if commits_set:
                            reasons.append(f"{label} {len(commits_set)} 项（"+", ".join(s[:12] for s in sorted(commits_set)[:4])+"）")
                    errors.append(name+" 的实际提交与更新池不一致，"+"，".join(reasons))
            except ValueError as exc:
                errors.append(str(exc))
        if any(not e["links"] and e["fields"]["disposition"]=="pending" for e in entries):
            errors.append("存在未关联源码的业务变更")
        risks=[e for e in entries if any(e["fields"].get(k) for k in ("migration","compatibility","dependencies"))]
        risk_evidence={}
        if risks and manual:
            validated = {}
            known = self.policy.get("verified_changes",{}).get(key,{})
            components = self.policy.get("component_baselines",{}).get("server",{})
            for entry in risks:
                proof = known.get(entry["id"],{})
                if (proof.get("evidence") and proof.get("service_marker")==components.get("knowledge",{}).get("marker") and
                        proof.get("entry_digest")==digest([entry["fields"],entry["links"]])):
                    validated[entry["id"]]=proof
            if validated:
                risk_evidence["dependencies"]=validated
                risks=[e for e in risks if e["id"] not in validated]
        if risks:
            from card_evidence import verify_scope
            try:
                risk_evidence.update(verify_scope(key,risks,heads,bases,self.policy.get("adapters",{}).get(key,{}),self.workspace(key)))
            except (ValueError,TypeError,KeyError,OSError) as exc:
                errors.append(str(exc))
        tests={}
        adapter=self.adapters.get(config.get("adapter"))
        if adapter is None:
            errors.append("此单元尚无受控构建与验证适配器")
        channel_bases={}
        if adapter is not None and all(heads.values()):
            try:
                tests=adapter.check(self.workspace(key),heads)
                if hasattr(adapter,"check_scope"):
                    adapter.check_scope(self.workspace(key),heads,bases)
                if hasattr(adapter,"check_draft"):
                    adapter.check_draft(fields)
                    for channel in fields["channels"]:
                        row=db.execute("SELECT body FROM channels WHERE project=? AND channel=?",(key,channel)).fetchone()
                        marker=json.loads(row[0]).get("marker") if row else base.get("channel_markers",{}).get(channel)
                        if not isinstance(marker,str) or not re.fullmatch("[0-9a-f]{64}",marker):
                            raise ValueError(channel+" 缺少已核验的渠道基线摘要")
                        channel_bases[channel]=marker
            except (ValueError,OSError,KeyError,TypeError) as exc: errors.append(str(exc))
        snapshot={"schema_version":1,"project":key,"draft_revision":draft["revision"],"draft":fields,"heads":heads,
                  "bases":bases,"channel_bases":channel_bases,"environment":self.environment(key),"changes":entries,"tests":tests,"adapter":adapter.id if adapter else ""}
        if manual:
            active = self.active(key)
            if failed_before_delivery(db,active):
                snapshot["retry_of"] = active["id"]
        if risk_evidence: snapshot["risk_evidence"]=risk_evidence
        if deferred:
            snapshot["pending_next_commit"] = list(deferred)
            snapshot["pending_entry_fingerprints"] = deferred
        return {"errors":list(dict.fromkeys(errors)),"snapshot":snapshot,"hash":digest(snapshot)}

    def active(self,key):
        return self.db.execute("""SELECT * FROM snapshots WHERE project=? AND state NOT IN
              ('cancelled','published','withdrawn')""",(key,)).fetchone()

    def target(self,key,action,channel=""):
        if action in ("release","review"):
            if self.projects[key].get("retired"):
                from workspace import RETIRED_MESSAGE
                raise ValueError(RETIRED_MESSAGE)
            active = self.active(key)
            if active and not (action=="release" and failed_before_delivery(self.db,active)):
                raise ValueError("已有锁定快照")
            report=self.report(key,manual=action=="release")
            if report["errors"]: raise ValueError("；".join(report["errors"]))
            return report["hash"],report["snapshot"],""
        snap=self.active(key)
        if not snap: raise ValueError("没有可操作的活动快照")
        body=json.loads(snap["body"])
        if digest(body)!=snap["id"]: raise ValueError("快照校验失败")
        if action!="cancel" and not self.environment_matches(key,body,action,channel):
            raise ValueError("执行环境或发布配置已改变，请重新审核")
        artifact=""
        if action=="resume_release":
            if snap["state"] not in ("build_failed","built","partial","publish_uncertain","external_review","external_approved","external_upload","reviewed"):
                raise ValueError("发布正在进行")
        elif action=="build":
            if snap["state"] not in ("reviewed","build_failed"): raise ValueError("当前状态不能授权构建")
        elif action in ("publish","verify_channel"):
            if snap["state"] not in ("built","partial","publish_failed","awaiting_operator","awaiting_desktop","external_review","external_approved","external_upload","publish_uncertain"):
                raise ValueError("当前状态不能执行渠道操作")
            previous=self.db.execute("""SELECT state,details FROM jobs WHERE snapshot=? AND channel=? AND action='publish'
                ORDER BY rowid DESC LIMIT 1""",(snap["id"],channel)).fetchone()
            if action=="publish" and previous and previous["state"]!="retryable":
                raise ValueError("该渠道已提交，请核验回执")
            if action=="verify_channel" and (not previous or not hasattr(self.adapters.get(self.projects[key].get("adapter")),"verify_channel")):
                raise ValueError("该渠道没有待核验提交或回读适配器")
            if channel not in body["draft"]["channels"]: raise ValueError("渠道不在审核范围")
            if self.db.execute("SELECT 1 FROM history WHERE snapshot=? AND channel=?",(snap["id"],channel)).fetchone():
                raise ValueError("该渠道已验证发布")
            artifact=self.artifact(snap["id"])["sha256"]
        elif action=="cancel":
            if snap["state"] not in ("reviewed","built","build_failed","build_queued"):
                raise ValueError("任务已执行或渠道待核查，不能直接取消")
            if self.db.execute("""SELECT 1 FROM jobs WHERE snapshot=? AND action='publish'
                    AND state!='retryable' LIMIT 1""",(snap["id"],)).fetchone():
                raise ValueError("仍有已发布或未经核验的渠道，不能取消快照")
        else:
            raise ValueError("未知授权操作")
        return snap["id"],body,artifact

    def challenge(self,key,action,channel=""):
        return self.message(key,action,channel,self.target(key,action,channel))

    def message(self,key,action,channel,target):
        ident,body,artifact=target
        extra={}
        if action=="publish":
            last=self.db.execute("SELECT id FROM jobs WHERE snapshot=? AND channel=? AND action='publish' ORDER BY rowid DESC LIMIT 1",
                                 (ident,channel)).fetchone()
            if last: extra["retry_of"]=last["id"]
        return {**extra,"schema_version":1,"action":action,"project":key,"snapshot":ident,"version":body["draft"]["version"],
                "channels":body["draft"]["channels"],"channel":channel,"artifact":artifact,"expires":now()+600,
                "nonce":uid(),"authority":self.policy.get("authority","unconfigured")}

    def verify_signature(self,key,envelope,at=None):
        clock=now() if at is None else at
        if envelope["signer"].startswith("windows:"):
            from windows_approval import envelope as windows_envelope
            msg=envelope["message"]
            if key!=msg["project"] or windows_envelope(self,msg,at=at)!=envelope:
                raise PermissionError("Windows 确认与账本记录不符")
            return msg,envelope["signer"],msg["action"]
        from cryptography.exceptions import InvalidSignature
        from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
        msg=envelope["message"]
        actor=envelope["signer"]
        principal=self.policy.get("keys",{}).get(actor,{})
        action=msg["action"]
        if action not in principal.get("actions",[]) or key not in principal.get("projects",[]):
            raise PermissionError("没有对应项目及操作的授权公钥")
        if action in ("release","resume_release") and "channels" in principal and set(msg["channels"])-set(principal["channels"]):
            raise PermissionError("授权公钥没有全部目标渠道的发布权限")
        if action in ("publish","verify_channel") and "channels" in principal and msg["channel"] not in principal["channels"]:
            raise PermissionError("授权公钥没有该渠道的操作权限")
        try:
            Ed25519PublicKey.from_public_bytes(base64.b64decode(principal["public_key"],validate=True)).verify(
                base64.b64decode(envelope["signature"],validate=True),canonical(msg).encode())
        except (InvalidSignature,ValueError,TypeError):
            raise PermissionError("签名校验失败") from None
        if type(msg.get("expires")) is not int or not clock<msg["expires"]<=clock+600:
            raise PermissionError("授权过期或有效期超限")
        return msg,actor,action

    def authorize(self,key,envelope):
        if envelope.get("signer") in ("confirmed-release","release-policy"): raise PermissionError("执行步骤只能由节点从人工确认生成")
        msg,actor,action=self.verify_signature(key,envelope)
        return self.accept(key,msg,actor,envelope["signature"])

    def accept(self,key,msg,actor,proof):
        action=msg["action"]
        nonce=msg.get("nonce","")
        if not re.fullmatch(r"[a-f0-9-]{36}",nonce) or self.db.execute("SELECT 1 FROM receipts WHERE nonce=?",(nonce,)).fetchone():
            raise PermissionError("授权编号无效或已消费")
        expected=self.challenge(key,action,msg.get("channel",""))
        expected.update(nonce=nonce,expires=msg["expires"])
        if expected!=msg: raise PermissionError("授权范围与当前快照、产物或渠道不匹配")
        ident=msg["snapshot"]
        db=self.db
        db.execute("INSERT INTO receipts VALUES(?,?,?,?,?)",(nonce,actor,canonical(msg),proof,now()))
        if action in ("review","release"):
            final_report=self.report(key,manual=action=="release")
            if final_report["errors"]: raise ValueError("审核复检失败")
            body=final_report["snapshot"]
            if digest(body)!=ident: raise ValueError("审核期间源码或记录发生变化")
            if action=="release" and body.get("retry_of"):
                db.execute("UPDATE snapshots SET state='cancelled' WHERE id=? AND state='build_failed'",(body["retry_of"],))
            db.execute("INSERT INTO snapshots VALUES(?,?,?,?,?,?)",(ident,key,msg["version"],canonical(body),"reviewed",now()))
            db.executemany("INSERT INTO members VALUES(?,?)",[(ident,e["id"]) for e in body["changes"]])
        elif action=="resume_release":
            pass  # A fresh grant permits a verified retry of this exact snapshot.
        elif action=="cancel":
            db.execute("UPDATE jobs SET state='cancelled',ended=? WHERE snapshot=? AND state='queued'",(now(),ident))
            db.execute("UPDATE snapshots SET state='cancelled' WHERE id=?",(ident,))
            db.execute("UPDATE drafts SET revision=revision+1 WHERE project=?",(key,))
        else:
            job=uid()
            db.execute("INSERT INTO jobs VALUES(?,?,?,?,?,?,?,?)",(job,ident,action,msg["channel"],"queued",None,None,canonical({"receipt":nonce})))
            db.execute("UPDATE snapshots SET state=? WHERE id=?",(action+"_queued",ident))
        audit(db,actor,action,key,msg)
        return {"snapshot":ident,"action":action,"job":job if action in ("build","publish","verify_channel") else None}

    def artifact(self,ident):
        row=self.db.execute("SELECT details FROM jobs WHERE snapshot=? AND action='build' AND state='done'",(ident,)).fetchone()
        if not row: raise ValueError("尚无已验证产物")
        return json.loads(row[0])["artifact"]

    def run_one(self):
        db=self.db
        with writing(db):
            job=db.execute("SELECT * FROM jobs WHERE state='queued' ORDER BY rowid LIMIT 1").fetchone()
            if not job: return False
            ident,action=job["snapshot"],job["action"]
            snap=db.execute("SELECT * FROM snapshots WHERE id=?",(ident,)).fetchone()
            body=json.loads(snap["body"])
            details=json.loads(job["details"])
            db.execute("UPDATE jobs SET state='running',started=? WHERE id=?",(now(),job["id"]))
            db.execute("UPDATE snapshots SET state=? WHERE id=?",(action+"_running",ident))
        try:
            receipt=db.execute("SELECT * FROM receipts WHERE nonce=?",(details["receipt"],)).fetchone()
            import manual_release
            msg=json.loads(receipt["body"])
            if receipt["actor"]==manual_release.ACTOR:
                manual_release.check(self,snap["project"],msg,body,receipt["signature"])
            else:
                self.verify_signature(snap["project"],{"message":msg,"signer":receipt["actor"],"signature":receipt["signature"]})
            if (now()>=msg["expires"] or digest(body)!=ident or msg["snapshot"]!=ident or
                msg["action"]!=action or msg["channel"]!=job["channel"]):
                raise ValueError("执行授权已失效")
            adapter=self.adapters[self.projects[snap["project"]]["adapter"]]
            if not self.environment_matches(snap["project"],body,action,job["channel"]): raise ValueError("排队期间执行环境改变")
            if adapter.id!=body["adapter"]: raise ValueError("适配器版本已改变")
            directory=self.state/"candidates"
            directory.mkdir(exist_ok=True)
            if action=="build":
                path=directory/job["id"]
                result=adapter.build(self.workspace(snap["project"]),body,path)
                if result["sha256"]!=file_hash(path) or result["size"]!=path.stat().st_size:
                    raise ValueError("候选产物校验失败")
                details["artifact"]={**result,"file":job["id"]}
                state="built"
            else:
                info=self.artifact(ident)
                path=directory/info["file"]
                if file_hash(path)!=msg["artifact"] or info["sha256"]!=msg["artifact"]:
                    raise ValueError("候选产物已变化")
                if action=="verify_channel":
                    previous=db.execute("SELECT details FROM jobs WHERE snapshot=? AND channel=? AND action='publish' ORDER BY rowid DESC LIMIT 1",
                                        (ident,job["channel"])).fetchone()
                    details["result"]=adapter.verify_channel(self.workspace(snap["project"]),body,path,job["channel"],json.loads(previous[0]))
                else:
                    details["result"]=adapter.publish(self.workspace(snap["project"]),body,path,job["channel"])
                if CREDENTIAL.search(canonical(details["result"])):
                    details.pop("result")
                    raise ValueError("渠道回执含敏感字段，已隐藏，等待重新核验")
                if details["result"].get("status")=="baseline_verified":
                    if action!="verify_channel" or not body.get("channel_bases",{}).get(job["channel"]) or details["result"].get("marker")!=body["channel_bases"][job["channel"]]:
                        raise ValueError("尚未完成发布，需单独授权回读")
                    with writing(db):
                        db.execute("UPDATE jobs SET state='retryable' WHERE id=(SELECT id FROM jobs WHERE snapshot=? AND channel=? AND action='publish' ORDER BY rowid DESC LIMIT 1)",(ident,job["channel"]))
                        db.execute("UPDATE jobs SET state='done',ended=?,details=? WHERE id=?",(now(),canonical(details),job["id"]))
                        partial=db.execute("SELECT 1 FROM history WHERE snapshot=?",(ident,)).fetchone()
                        db.execute("UPDATE snapshots SET state=? WHERE id=?",("partial" if partial else "built",ident))
                        audit(db,"executor","baseline_verified",snap["project"],{"job":job["id"],"channel":job["channel"]})
                    return True
                if details["result"].get("status") in ("awaiting_desktop","awaiting_operator","uploaded","waiting_review","approved"):
                    status=details["result"]["status"]
                    proof = details["result"].get("submission_id")
                    if status=="awaiting_operator":
                        proof = (job["channel"] in ("wechat","appgallery") and details["result"].get("file") and
                                 details["result"].get("snapshot")==ident)
                    if status=="awaiting_desktop":
                        proof = (snap["project"] in self.policy.get("desktop_cloud",{}) and
                                 details["result"].get("snapshot")==ident and details["result"].get("file")==ident+".candidate")
                    if not proof or details["result"].get("sha256")!=info["sha256"]:
                        raise ValueError("外部平台送审回执不完整")
                    with writing(db):
                        db.execute("UPDATE jobs SET state=?,ended=?,details=? WHERE id=?",(status,now(),canonical(details),job["id"]))
                        partial=db.execute("SELECT 1 FROM history WHERE snapshot=?",(ident,)).fetchone()
                        external={"awaiting_desktop":"awaiting_desktop","awaiting_operator":"awaiting_operator","uploaded":"external_upload",
                                  "waiting_review":"external_review","approved":"external_approved"}
                        state = "partial" if partial and status not in ("awaiting_desktop","awaiting_operator") else external[status]
                        db.execute("UPDATE snapshots SET state=? WHERE id=?",(state,ident))
                        audit(db,"executor","external_review",snap["project"],details["result"])
                    return True
                if details["result"].get("status") not in (None,"published") or details["result"].get("sha256")!=info["sha256"]:
                    raise ValueError("渠道回执与产物不匹配")
                state="partial"
            with writing(db):
                if action in ("publish","verify_channel"):
                    data={"version":msg["version"],"number":body["draft"]["number"],"notes":body["draft"]["notes"],
                          "channel":job["channel"],"snapshot":ident,"kind":body["draft"].get("kind","stable"),
                          "actor":receipt["actor"],**details["result"]}
                    db.execute("INSERT INTO history VALUES(?,?,?,?,?)",(snap["project"],job["channel"],ident,canonical(data),now()))
                    db.execute("INSERT OR REPLACE INTO channels VALUES(?,?,?,?,?,?)",
                               (snap["project"],job["channel"],msg["version"],data["number"],ident,canonical(data)))
                    if action=="verify_channel":
                        db.execute("UPDATE jobs SET state='verified' WHERE snapshot=? AND channel=? AND action='publish'",
                                   (ident,job["channel"]))
                    count=db.execute("SELECT COUNT(*) FROM history WHERE snapshot=?",(ident,)).fetchone()[0]
                    if count==len(body["draft"]["channels"]):
                        state="published"
                        db.execute("UPDATE entries SET archived=? WHERE id IN (SELECT entry FROM members WHERE snapshot=?)",(ident,ident))
                        # Keep an increasing revision so a stale autosave cannot resurrect an old release.
                        db.execute("UPDATE drafts SET body='{}',revision=revision+1 WHERE project=?",(snap["project"],))
                db.execute("UPDATE jobs SET state='done',details=?,ended=? WHERE id=?",(canonical(details),now(),job["id"]))
                db.execute("UPDATE snapshots SET state=? WHERE id=?",(state,ident))
                audit(db,"executor",state,snap["project"],{"job":job["id"],"snapshot":ident})
        except Exception as exc:
            # Transport failures can happen after a live swap. Never replay that job automatically.
            state="build_failed" if action=="build" else "publish_uncertain"
            details["error"]=str(exc)[:500] if isinstance(exc,ValueError) and public_text_ok(str(exc)) else type(exc).__name__
            with writing(db):
                db.execute("UPDATE jobs SET state='failed',ended=?,details=? WHERE id=?",(now(),canonical(details),job["id"]))
                db.execute("UPDATE snapshots SET state=? WHERE id=?",(state,ident))
                audit(db,"executor",state,snap["project"],details)
        return True

    def recover_interrupted(self):
        # Called once by the exclusive executor on startup, never by the desktop reader.
        for job in rows(self.db,"SELECT * FROM jobs WHERE state='running'"):
            state="build_failed" if job["action"]=="build" else "publish_uncertain"
            details=json.loads(job["details"])
            details["error"]="执行节点中断；请核对现场回执后处理"
            self.db.execute("UPDATE jobs SET state='interrupted',ended=?,details=? WHERE id=?",(now(),canonical(details),job["id"]))
            self.db.execute("UPDATE snapshots SET state=? WHERE id=?",(state,job["snapshot"]))
            audit(self.db,"executor",state,"",{"job":job["id"]})
