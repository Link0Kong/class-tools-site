"""Offline acceptance. No production config, artifact, credential, service or channel is used."""
import base64
import hashlib
import json
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from adapters import Showcase, file_hash
from ledger import canonical, db_open, uid, writing
from manager import Manager

class LocalChannel:
    id="test-only"
    fail_build=False
    wait_review=False
    def check(self,root,heads):
        return {"test":"Git fixture exists","heads":heads}
    def build(self,root,snap,out):
        if self.fail_build: raise ValueError("fixture failure")
        out.write_text(canonical(snap["heads"]))
        return {"size":out.stat().st_size,"sha256":file_hash(out)}
    def publish(self,root,snap,artifact,channel):
        if self.wait_review:
            return {"status":"waiting_review","submission_id":"platform-fixture","sha256":file_hash(artifact)}
        return {"sha256":file_hash(artifact),"url":"fixture/"+channel}
    def verify_channel(self,root,snap,artifact,channel,previous):
        return {"sha256":file_hash(artifact),"url":"fixture/"+channel,"verified":"platform-fixture"}

class Acceptance(unittest.TestCase):
    def setUp(self):
        temp=tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root=Path(temp.name)
        self.state=self.root/"state"
        self.repo=self.root/"src"
        self.repo.mkdir()
        self.git("init","-q")
        self.git("config","user.name","Release Fixture")
        self.git("config","user.email","fixture@invalid.test")
        self.base=self.commit("initial","tracked")
        self.cfg={k:{"name":k,"channels":["one","two"],"adapter":"local",
                     "sources":[{"repo":"src","paths":[k],"start":self.base}]} for k in ["android","harmony","server"]}
        self.signer=Ed25519PrivateKey.generate()
        self.policy={"authority":"isolated-fixture","baselines":{k:{"version":"1.0.0","number":1,
                  "evidence":"fixture reference","heads":{"src":self.base}} for k in self.cfg},
                  "keys":{"tester":{"actions":["review","build","publish","cancel","verify_channel"],"projects":list(self.cfg),
                  "public_key":base64.b64encode(self.signer.public_key().public_bytes_raw()).decode()}}}
        self.adapter=LocalChannel()
        self.open()
        self.addCleanup(lambda:self.db.close())

    def git(self,*args):
        return subprocess.check_output(["git","-C",str(self.repo),*args],encoding="utf8").strip()
    def open(self):
        self.db=db_open(self.state)
        self.manager=Manager(self.db,self.root,self.state,self.cfg,self.policy,{"local":self.adapter})
    def commit(self,message,path="android"):
        with (self.repo/path).open("a") as stream: print(message,file=stream)
        self.git("add","--",path); self.git("commit","-qm",message)
        return self.git("rev-parse","HEAD")
    def req(self,action,data=None,key="android",role="operator",req_id=None):
        return self.manager.dispatch({"schema_version":1,"project":key,"action":action,"data":data or {},
             "request_id":req_id or uid()},"fixture",role)
    def entries(self,key="android"):
        return self.req("project",key=key)["entries"]
    def fill(self):
        entries=self.entries()
        for entry in entries:
            self.req("register",{"id":entry["id"],"revision":entry["revision"],"fields":{
                     "disposition":"pending","public":True,"user_visible":True,"public_text":"公开说明"}})
        self.req("save_draft",{"revision":0,"fields":{"version":"1.1.0","number":2,"channels":["one","two"],
            "notes":"新功能","rollback":"恢复已验证旧文件"}})
    def envelope(self,msg):
        return {"message":msg,"signer":"tester","signature":base64.b64encode(self.signer.sign(canonical(msg).encode())).decode()}
    def approve(self,action,channel=""):
        msg=self.req("challenge",{"operation":action,"channel":channel})
        self.req("authorize",self.envelope(msg))
        return msg
    def ready(self):
        self.commit("feature")
        self.fill()
        self.approve("review")
    def built(self):
        self.ready(); self.approve("build"); self.assertTrue(self.manager.life.run_one())

    def test_01_five_changes_merge_retains_originals(self):
        for n in range(5): self.commit(str(n))
        records=self.entries()
        self.assertEqual(len(records),5)
        self.assertTrue(all(e["fields"]["disposition"]=="incomplete" for e in records))
        self.req("organize",{"entries":[{"id":e["id"],"revision":1,"fields":{"disposition":"merged"}} for e in records]+[
            {"id":"combined","fields":{"title":"combined","related":[e["id"] for e in records]},
             "links":[e["links"][0] for e in records]}]})
        self.assertEqual(len(self.entries()),6)
        self.assertEqual(next(u for u in self.req("overview") if u["project"]=="android")["pending"],1)
        self.assertEqual(len(self.req("revisions",{"id":records[0]["id"]})),2)
        self.assertFalse(self.req("jobs")); self.assertFalse(self.req("manifest"))

    def test_02_independent_units(self):
        for key in self.cfg: self.commit(key,key)
        for key in self.cfg:
            self.assertEqual([r["fields"]["title"] for r in self.entries(key)],[key])
        self.assertFalse(self.req("jobs"))
    def test_03_missing_record_detected_and_blocks_review(self):
        self.commit("missed"); self.assertEqual(self.entries()[0]["fields"]["disposition"],"incomplete")
        self.assertTrue(self.req("check")["errors"])
        with self.assertRaises(ValueError): self.approve("review")
    def test_04_draft_edit_race(self):
        self.commit("draft"); self.fill()
        with self.assertRaises(ValueError): self.req("save_draft",{"revision":0,"fields":{}})
        self.assertEqual(self.req("project")["draft"]["fields"]["version"],"1.1.0")
        self.assertEqual(self.req("notes")["markdown"],"- 公开说明")
        self.assertFalse(self.req("manifest"))
    def test_05_unauthorized_and_expired(self):
        self.ready()
        msg=self.req("challenge",{"operation":"build"})
        envelope=self.envelope(msg)
        with self.assertRaises(PermissionError): self.req("authorize",envelope,role="editor")
        envelope["signature"]="AA=="
        with self.assertRaises(PermissionError): self.req("authorize",envelope)
        msg["expires"]=1
        with self.assertRaises(PermissionError): self.req("authorize",self.envelope(msg))
        self.assertFalse(self.req("jobs")); self.assertFalse((self.state/"candidates").exists())
    def test_06_build_immutable_and_no_publication(self):
        self.ready(); original=self.git("rev-parse","HEAD"); self.approve("build"); self.commit("later")
        self.manager.life.run_one()
        job=self.req("jobs")[0]; self.assertEqual(job["state"],"done")
        info=json.loads(job["details"])["artifact"]
        self.assertEqual(json.loads((self.state/"candidates"/info["file"]).read_bytes()),{"src":original})
        self.assertFalse(self.req("manifest"))
    def test_07_failure_and_new_authorization(self):
        self.ready(); self.approve("build"); self.adapter.fail_build=True; self.manager.life.run_one()
        self.assertEqual(self.req("jobs")[0]["state"],"failed")
        self.assertEqual(len(self.entries()),1); self.assertFalse(self.req("manifest"))
        self.adapter.fail_build=False; self.approve("build"); self.manager.life.run_one()
        self.assertEqual(self.req("jobs")[0]["state"],"done")
    def test_08_new_development_survives_full_archive(self):
        self.built()
        for n in range(3): self.commit("later"+str(n))
        self.assertEqual(len(self.entries()),4)
        for c in ("one","two"): self.approve("publish",c); self.manager.life.run_one()
        self.assertEqual(len(self.entries()),3)
    def test_09_invalidated_authorization(self):
        self.commit("draft"); self.fill(); msg=self.req("challenge",{"operation":"review"})
        draft=self.req("project")["draft"]; draft["fields"]["notes"]="edited"
        self.req("save_draft",draft)
        with self.assertRaises(PermissionError): self.req("authorize",self.envelope(msg))
        self.approve("review")
        msg=self.req("challenge",{"operation":"build"}); self.approve("cancel")
        with self.assertRaises(ValueError): self.req("authorize",self.envelope(msg))
    def test_10_repeated_publish_request(self):
        self.built(); msg=self.approve("publish","one")
        with self.assertRaises(PermissionError): self.req("authorize",self.envelope(msg))
        self.manager.life.run_one()
        self.assertEqual(len(self.req("history")),1); self.assertEqual(len(self.req("jobs")),2)
    def test_11_server_only(self):
        self.commit("dynamic editorial","server"); self.assertEqual(len(self.entries("server")),1)
        self.assertFalse(self.entries("android")); self.assertFalse(self.entries("harmony"))
    def test_12_partial_channels(self):
        self.built(); self.approve("publish","one"); self.manager.life.run_one()
        self.assertEqual([r["channel"] for r in self.req("manifest")],["one"])
        self.assertEqual(self.req("project")["active"]["state"],"partial"); self.assertEqual(len(self.entries()),1)
    def test_13_restart_and_interruption(self):
        self.ready(); self.approve("build"); self.db.close(); self.open()
        self.assertEqual(self.req("jobs")[0]["state"],"queued")
        self.db.execute("UPDATE jobs SET state='running'")
        with writing(self.db): self.manager.life.recover_interrupted()
        self.assertEqual(self.req("jobs")[0]["state"],"interrupted")
        self.assertFalse(self.manager.life.run_one()); self.assertEqual(self.req("project")["draft"]["revision"],1)
    def test_14_full_archive_history_and_manifest(self):
        self.built()
        for c in ("one","two"): self.approve("publish",c); self.manager.life.run_one()
        self.assertEqual(len(self.req("history")),2); self.assertEqual(len(self.req("manifest")),2)
        self.assertFalse(self.entries()); self.assertFalse(self.req("history",key="harmony"))
        self.assertIsNone(self.req("project")["active"])

    def test_idempotency_dirty_and_history_rewrite(self):
        self.commit("new"); self.entries()
        data={"id":"manual","fields":{"title":"record"}}
        self.assertEqual(self.req("register",data,req_id="retry"),self.req("register",data,req_id="retry"))
        (self.repo/"android").write_text("dirty")
        self.assertTrue(self.req("project")["sources"][0]["dirty"])
        self.git("checkout","--","android"); self.git("checkout","-q","-b","other",self.base)
        self.commit("divergent")
        self.assertTrue(self.req("project")["sources"][0]["error"])
    def test_modified_artifact_never_published(self):
        self.built(); self.approve("publish","one")
        next((self.state/"candidates").iterdir()).write_bytes(b"broken")
        self.manager.life.run_one()
        self.assertFalse(self.req("manifest")); self.assertEqual(self.req("project")["active"]["state"],"publish_uncertain")
    def test_showcase_real_adapter_fixture_only(self):
        pilot=self.root/"class-tools-showcase"; pilot.mkdir()
        subprocess.run(["git","-C",str(pilot),"init","-q"],check=True)
        dist=pilot/"dist"; (dist/"media").mkdir(parents=True)
        (dist/"index.html").write_text("闽ICP备2026042939号-2 35010202002375 https://beian.miit.gov.cn/ media/gongan.png",encoding="utf8")
        (dist/"style.css").write_text("foot-legal"); (dist/"app.js").write_text("void 0"); (dist/"media/gongan.png").write_bytes(b"fixture")
        subprocess.run(["git","-C",str(pilot),"add","dist"],check=True)
        subprocess.run(["git","-C",str(pilot),"-c","user.name=Fixture","-c","user.email=fixture@invalid.test","commit","-qm","fixture"],check=True)
        heads={"class-tools-showcase":subprocess.check_output(["git","-C",str(pilot),"rev-parse","HEAD"],text=True).strip()}
        adapter=Showcase(); checks=adapter.check(self.root,heads); out=self.state/"test-only.tgz"
        (dist/"index.html").write_text("later")
        result=adapter.build(self.root,{"heads":heads,"tests":checks},out)
        import tarfile
        with tarfile.open(out) as archive: self.assertNotEqual(archive.extractfile("index.html").read(),b"later")
        self.assertEqual(result["sha256"],file_hash(out))
        self.assertEqual(result["sha256"],adapter.build(self.root,{"heads":heads,"tests":checks},self.state/"repeat.tgz")["sha256"])
        import sys
        import os
        sdk,bucket,ecs,transport=MagicMock(),MagicMock(),MagicMock(),MagicMock()
        sdk.Bucket.return_value=bucket; ecs.OSS_BASE="https://fixture.invalid"
        ecs.run_script.return_value=("Success",0,"SHOWCASE_VERIFIED "+result["sha256"]+" /var/www/tool_backup/showcase.fixture")
        reply=MagicMock(); reply.__enter__.return_value=reply; reply.status=200
        with tarfile.open(out) as archive: reply.read.return_value=archive.extractfile("index.html").read()
        with patch.dict(sys.modules,{"ecs_site":ecs,"oss2":sdk,"sync_tools":transport}), \
             patch.dict(os.environ,{"ALIYUN_AK_ID":"fixture","ALIYUN_AK_SECRET":"fixture"}), \
             patch("urllib.request.urlopen",return_value=reply):
            receipt=adapter.publish(self.root,{"bases":heads,"tests":checks},out,"ecs")
            self.assertEqual(receipt["sha256"],file_hash(out))
            script=ecs.run_script.call_args.args[0]
            self.assertIn(checks["index_sha256"],script); self.assertNotIn("__PREVIOUS__",script)
            reply.read.return_value=b"wrong site"
            with self.assertRaisesRegex(ValueError,"公网"): adapter.publish(self.root,{"bases":heads,"tests":checks},out,"ecs")

    def test_platform_review_waits_for_evidence_and_never_resubmits(self):
        self.built()
        self.approve("publish","one"); self.manager.life.run_one()
        self.adapter.wait_review=True
        self.approve("publish","two"); self.manager.life.run_one()
        self.assertEqual(len(self.req("manifest")),1)
        self.assertEqual(self.req("jobs")[0]["state"],"waiting_review")
        with self.assertRaises(ValueError): self.approve("publish","two")
        self.approve("verify_channel","two"); self.manager.life.run_one()
        self.assertEqual(len(self.req("manifest")),2)
        self.assertEqual(len(self.req("history")),2)
        self.assertFalse(self.entries())

    def test_queued_job_rechecks_signer_rights(self):
        self.ready()
        from sign_request import inspect_request
        request=self.req("challenge",{"operation":"build"})
        snapshot=json.loads(self.req("project")["active"]["body"])
        self.assertEqual(inspect_request({"message":request,"snapshot":snapshot},"isolated-fixture"),request)
        with self.assertRaises(ValueError):
            inspect_request({"message":request,"snapshot":dict(snapshot,project="wrong")},"isolated-fixture")
        self.approve("build")
        self.policy["keys"]["tester"]["actions"].remove("build")
        self.manager.life.run_one()
        self.assertEqual(self.req("jobs")[0]["state"],"failed")
        self.assertFalse(self.req("manifest"))

    def test_plans_reminders_and_public_projection(self):
        self.commit("fix"); entry=self.entries()[0]
        result=self.req("save_plan",{"title":"联合课程","units":[{"project":"android","stage":"implemented","entry":entry["id"]}]})
        self.assertEqual(self.req("plans")[0]["id"],result["id"])
        with self.assertRaises(ValueError): self.req("save_plan",{"title":"unsupported","units":[{"project":"server","stage":"published"}]})
        self.req("save_settings",{"count":1,"age_days":0})
        self.assertTrue(next(u for u in self.req("overview") if u["project"]=="android")["reminders"])
        self.assertEqual(self.manager.public_manifest(),{"schema_version":1,"projects":{}})
        for kind,expected in [("beta",False),("stable",True)]:
            rec={"version":"1.1.0","number":2,"channel":"one","notes":"公开","kind":kind,
                 "url":"https://tool.furina.fun/android/test.apk","sha256":"b"*64,"actor":"internal","backup":"private"}
            self.db.execute("INSERT OR REPLACE INTO channels VALUES(?,?,?,?,?,?)",("android","one","1.1.0",2,"test",canonical(rec)))
            public=self.manager.public_manifest()["projects"]
            self.assertEqual(bool(public),expected)
            if expected: self.assertNotIn("actor",public["android"][0]); self.assertNotIn("backup",public["android"][0])

if __name__=="__main__": unittest.main(verbosity=2)
