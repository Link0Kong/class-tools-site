"""Offline acceptance through the editor, confirmation, durable worker and simulated channels."""
import json
import os
import shutil
import sqlite3
import sys
import unittest
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import patch

import client
import delivery_inputs
import manual_release
import test_release
from ledger import db_open, digest, now, uid
from manager import Manager
from sources import follows_release


class ManualRelease(unittest.TestCase):
    def setUp(self):
        self.f = test_release.Acceptance()
        self.f.setUp()
        self.addCleanup(self.f.doCleanups)
        self.f.policy["keys"]["tester"]["actions"] += ["release","resume_release"]
        self.req = self.f.req
        self.life = self.f.manager.life

    def note(self, text="修复课表", key="android"):
        sha = self.f.commit(text,key)
        return self.req("append",{"id":uid(),"note":text,"links":[{"repo":"src","sha":sha}]},key)

    def edit(self, notes=None, version="1.1.0", doc=None):
        doc = doc or self.req("page")
        return self.req("edit",{**doc,"notes":doc["notes"] if notes is None else notes,"version":version})

    def step(self):
        self.assertTrue(manual_release.tick(self.life))
        self.assertTrue(self.life.run_one())

    def test_retired_units_keep_history_but_accept_no_new_releases(self):
        self.note()
        self.f.manager.projects["android"]["retired"] = True
        self.assertNotIn("android", [row["project"] for row in self.req("catalog")])
        self.assertNotIn("android", [row["project"] for row in self.req("overview")])
        self.assertTrue(self.req("project")["entries"])
        self.assertEqual(self.req("release_history"), [])
        for action in ("register","append","edit","prepare_windows"):
            with self.subTest(action=action), self.assertRaisesRegex(ValueError,"已移出版本管理"):
                self.f.manager.dispatch(client.request(action,"android",{"operation":"release"}), role="operator")
        for action in ("review","release"):
            with self.subTest(action=action), self.assertRaisesRegex(ValueError,"已移出版本管理"):
                self.life.target("android",action)

    def test_desktop_can_hide_retired_units_on_an_older_node(self):
        old = [{"project":key,"name":unit["name"]} for key, unit in client.project_config().items() if unit["channels"]]
        old[0]["name"] = "旧名称"
        with patch.object(client,"remote",return_value=old), patch.object(client,"paired_ledger",return_value=True):
            self.assertEqual(client.call(client.request("catalog")),[
                {"project":"web","name":"网页版"}, {"project":"android","name":"Android 版"},
                {"project":"harmony","name":"鸿蒙版"}, {"project":"mp","name":"微信小程序"},
                {"project":"windows","name":"Windows 客户端"}, {"project":"console","name":"服务控制台"}])

    def test_page_and_form_expose_the_manual_candidate_file(self):
        # The platform button selects one exact file; both projections must retain it.
        ident="a"*64
        self.f.db.execute("INSERT INTO snapshots VALUES(?,?,?,?,?,?)",(ident,"android","1.1.0","{}","awaiting_operator",0))
        self.f.db.execute("INSERT INTO jobs VALUES(?,?,?,?,?,?,?,?)",("job",ident,"publish","ecs","awaiting_operator",0,0,
            json.dumps({"result":{"status":"awaiting_operator","file":"candidate.zip","sha256":"b"*64}})))
        row=next(r for r in self.req("page")["log"] if r["channel"]=="ecs")
        self.assertEqual((row["file"],row["sha256"]),("candidate.zip","b"*64))
        page={"version":"","notes":"","seen":{},"revision":0,"enabled":True,"active":"awaiting_operator","retry":False,
              "stage":"","issue":"","suggestion":"","internal":[],"current":{},
              "channel_status":[{"channel":"ecs","state":"awaiting_operator","version":""}],
              "log":[{"channel":"ecs","state":"awaiting_operator","file":"candidate.zip","sha256":"b"*64}]}
        with patch.object(client,"call",side_effect=lambda req: page if req["action"]=="page" else []):
            result=client.submit(client.request("form","android"))
        self.assertEqual((result["channels"][0]["file"],result["channels"][0]["sha256"]),("candidate.zip","b"*64))
        page["log"]=[{"channel":"ecs","state":"awaiting_operator","file":"../outside","sha256":"b"*64}]
        with patch.object(client,"call",side_effect=lambda req: page if req["action"]=="page" else []):
            result=client.submit(client.request("form","android"))
        self.assertEqual(result["channels"][0]["file"],"")

    def test_candidate_fallback_only_uses_the_active_platform_snapshot(self):
        def job(snapshot, file):
            return {"snapshot":snapshot,"channel":"wechat","state":"awaiting_operator",
                    "details":json.dumps({"result":{"file":file,"sha256":"b"*64}})}
        responses = {"project":{"active":{"id":"new","state":"awaiting_operator"}},
                     "jobs":[job("old","old.zip"),job("new","new.zip")]}
        with patch.object(client,"call",side_effect=lambda req: responses[req["action"]]):
            self.assertEqual(client.platform_candidate("mp"),{"wechat":{"file":"new.zip","sha256":"b"*64}})

    def test_source_checkout_prefers_configured_git_tree(self):
        source=self.f.root/"source"
        (source/"web/.git").mkdir(parents=True)
        (source/"web/deploy/version_manager").mkdir(parents=True)
        (source/"web/deploy/version_manager/client.py").write_text("# fixture","utf8")
        with patch.object(client,"DATA_ROOT",self.f.root/"data"), patch.dict(os.environ,{"CLASS_TOOLS_SOURCE":str(source)}):
            self.assertEqual(client.source_checkout(),source.resolve())

    def test_channel_preview_without_source_checkout_omits_packs(self):
        requests=[]
        def fake_remote(req,_config):
            requests.append(req)
            if req["action"]=="source_plan":
                return {"web":{"base":"a"*40,"registered":["b"*40]}}
            return {"errors":[],"heads":{},"channels":[]}
        with patch.object(client,"remote",side_effect=fake_remote), \
                patch.object(client,"source_checkout",return_value=None), \
                patch.object(client,"paired_ledger",return_value=True), \
                patch.object(client,"ROOT",self.f.root):
            client.call(client.request("channel_preview","web",{"version":"1.0.0"}))
        preview=next(row for row in requests if row["action"]=="channel_preview")
        self.assertNotIn("source_packs",preview.get("data",{}))

    def test_only_verified_next_internal_commit_remains_pending(self):
        import shutil
        import subprocess
        self.note()
        release_head = self.f.git("rev-parse", "HEAD")
        next_sha = self.f.commit("尚待其他端上线")
        data = {"id":"later", "fields":{"title":"下次更新","files":["android"],"compatibility":True},
                "links":[{"repo":"src","sha":next_sha}]}
        self.req("register", data)
        self.f.git("checkout", "--quiet", "--detach", release_head)
        mirror = self.life.state/"sources"/"android"/"src"
        mirror.parent.mkdir(parents=True)
        shutil.copytree(self.f.repo, mirror)
        self.f.policy["admin_mirrors"] = ["android"]
        self.edit()
        report = self.life.report("android", manual=True)
        self.assertEqual(report["errors"], [])
        self.assertEqual(report["snapshot"]["pending_next_commit"], ["later"])
        self.f.approve("release")
        for _ in range(3): self.step()
        self.assertEqual([e["id"] for e in self.req("project")["entries"]], ["later"])
        # When that commit is actually selected, its compatibility check must run.
        subprocess.run(["git","-C",str(mirror),"checkout","--quiet","--detach",next_sha],check=True)
        self.edit(version="1.2.0")
        self.assertTrue(any("兼容" in error for error in self.life.report("android",manual=True)["errors"]))

    def publish_with_pending_branch(self, *, legacy):
        self.f.cfg["android"]["sources"][0]["paths"] = ["android", "extra"]
        self.note()
        release = self.f.git("rev-parse", "HEAD")
        self.f.git("checkout", "-qb", "pending-feature")
        later = self.f.commit("尚待其他端上线")
        self.req("register", {"id":"later", "fields":{"title":"后续入口","files":["android"],"compatibility":True},
                              "links":[{"repo":"src","sha":later}]})
        self.f.git("checkout", "-q", "--detach", release)
        mirror = self.life.state/"sources"/"android"/"src"
        mirror.parent.mkdir(parents=True)
        shutil.copytree(self.f.repo, mirror)
        self.f.repo = mirror
        self.f.policy["admin_mirrors"] = ["android"]
        self.edit()
        report = self.life.report

        def prior_report(*args, **kwargs):
            result = report(*args, **kwargs)
            if legacy:
                result["snapshot"].pop("pending_entry_fingerprints", None)
                result["hash"] = digest(result["snapshot"])
            return result

        with patch.object(self.life, "report", side_effect=prior_report):
            self.f.approve("release")
            for _ in range(3): self.step()
        return release, later

    def advance_main(self, version):
        sha = self.f.commit("主线 " + version, "extra")
        self.req("append", {"id":"main-"+version, "note":"主线更新 " + version, "links":[{"repo":"src","sha":sha}]})
        self.edit(version=version)
        return sha

    def test_deferred_branch_fast_forward_and_merge_during_confirmation(self):
        base, later = self.publish_with_pending_branch(legacy=True)
        self.advance_main("1.2.0")
        report = self.life.report("android", manual=True)
        self.assertEqual(report["errors"], [])
        self.assertEqual(report["snapshot"]["pending_next_commit"], ["later"])
        self.assertEqual(set(report["snapshot"]["pending_entry_fingerprints"]), {"later"})
        self.f.approve("release")
        for _ in range(3): self.step()
        self.assertEqual([e["id"] for e in self.req("project")["entries"]], ["later"])
        registered = self.life.state/"registered-inputs"/"android"/"src"
        registered.parent.mkdir(parents=True)
        shutil.copytree(self.f.repo, registered)
        self.f.repo = registered
        self.f.policy["registered_source_projects"] = ["android"]
        first = self.advance_main("1.3.0")
        self.f.git("update-ref", delivery_inputs.SOURCE_REF, first)
        self.f.git("merge", "-q", "--no-ff", "-m", "正式合入独立入口", "pending-feature")
        merged = self.f.git("rev-parse", "HEAD")
        # A replaced merge parent can disguise the real inclusion from normal porcelain.
        self.f.git("replace", "--graft", merged, first)
        self.assertEqual(self.f.git("merge-base", later, merged), base)
        self.f.git("checkout", "-q", "--detach", first)
        with patch.dict(delivery_inputs.PROJECT_REPOS, {"android":("src",)}):
            challenge = self.req("challenge", {"operation":"release"})
            # Source synchronization advances only its pinned ref; the worktree still points at first.
            self.f.git("update-ref", delivery_inputs.SOURCE_REF, merged, first)
            self.assertEqual(self.f.git("rev-parse", "HEAD"), first)
            report = self.life.report("android", manual=True)
            self.assertEqual(report["snapshot"]["heads"]["src"], merged)
            self.assertNotIn("later", report["snapshot"].get("pending_next_commit", []))
            self.assertTrue(any("兼容" in error for error in report["errors"]))
            with self.assertRaises((ValueError, PermissionError)):
                self.req("authorize", self.f.envelope(challenge))
        self.assertIsNone(self.req("project")["active"])
        self.assertEqual(len(self.req("release_history")), 2)

    def test_legacy_deferred_branch_uses_audit_order_for_same_second_edit(self):
        with patch("ledger.time.time", return_value=1800000000):
            self.publish_with_pending_branch(legacy=True)
            self.advance_main("1.2.0")
            self.assertEqual(self.life.report("android", manual=True)["errors"], [])
            self.req("register", {"id":"later","revision":1,"fields":{"title":"同秒收到修订"}})
            report = self.life.report("android", manual=True)
        self.assertNotIn("later", report["snapshot"].get("pending_next_commit", []))
        self.assertTrue(any("实际提交" in error for error in report["errors"]))

    def test_deferred_branch_requires_audited_id_and_unchanged_confirmation(self):
        _, later = self.publish_with_pending_branch(legacy=False)
        self.advance_main("1.2.0")
        challenge = self.req("challenge", {"operation":"release"})
        self.req("register", {"id":"later","revision":1,"fields":{"evidence":"修订已核对"}})
        with self.assertRaises((ValueError, PermissionError)):
            self.req("authorize", self.f.envelope(challenge))
        self.req("register", {"id":"different","fields":{"title":"不同记录","files":["android"]},
                              "links":[{"repo":"src","sha":later}]})
        report = self.life.report("android", manual=True)
        self.assertFalse(report["snapshot"].get("pending_next_commit"))
        self.assertTrue(any("兼容" in error for error in report["errors"]))

    def test_deferred_branch_checks_both_ancestors_and_the_original_files(self):
        before = self.f.base
        parent = self.f.commit("分支点", "tracked")
        side = self.f.commit("延期功能", "android")
        self.f.git("checkout", "-q", "--detach", parent)
        previous = self.f.commit("已发布主线", "tracked")
        main = self.f.commit("当前主线", "tracked")
        entry = {"fields":{"disposition":"pending", "files":["android"]}, "links":[{"repo":"src","sha":side}]}
        def matches(last, head):
            return follows_release(self.f.root, self.f.cfg["android"]["sources"], {"src":head}, entry, previous_head=last)
        self.assertTrue(matches(previous, main))
        self.assertFalse(matches(before, main))    # The feature forked after the named prior release.
        self.assertFalse(matches(main, previous)) # Rolling the candidate back must not defer the registered change.
        self.assertFalse(matches(previous, side))
        entry["fields"]["files"] = ["android", "extra"]
        self.assertFalse(matches(previous, main))
        entry["fields"]["files"] = ["android"]
        self.f.git("checkout", "-q", "--detach", parent)
        other = self.f.commit("改写的主线", "tracked")
        self.assertFalse(matches(previous, other))

    def test_no_release_from_edit_register_old_policy_or_replay(self):
        self.f.policy["auto_delivery"]={"id":"old","projects":{"android":["one"]}}
        with patch.object(client,"LOCAL",self.f.state), patch.object(client,"call",side_effect=lambda r:self.f.manager.dispatch(r)):
            r=client.request("append","android",{"id":"safe","note":"改进显示"},"idem")
            for _ in range(2): self.assertEqual(client.submit(r),{"id":"safe"})
        self.edit()
        self.assertFalse(manual_release.tick(self.life))
        self.assertFalse(self.life.run_one())
        self.assertEqual(self.req("release_history"),[])
        self.assertEqual(self.req("page")["current"]["version"],"1.0.0")
        with self.assertRaises(PermissionError): self.req("prepare_windows",{"operation":"release"},role="developer")

    def test_page_keeps_the_text_stage_after_a_current_release(self):
        # The published suggestion parses a version stage code; it must not replace the page text.
        self.note(); self.edit(); self.f.approve("release")
        for _ in range(3): self.step()
        page = self.req("page")
        self.assertEqual(page["current"]["version"],"1.1.0")
        self.assertEqual(page["stage"],"")
        self.assertEqual(page["suggestion"],"1.1.1")
        self.assertIsInstance(page["log"],list)

    def test_editor_races_and_archive_only_snapshot(self):
        self.note("第一项")
        old=self.req("page")
        self.note("第二项")
        result=self.edit("改写第一项",doc=old)
        self.assertEqual(result["notes"],"改写第一项\n第二项")
        with self.assertRaisesRegex(ValueError,"合并"): self.edit("过期内容",doc=old)
        self.note("服务端改进","server")
        self.assertEqual(self.req("page",key="server")["notes"],"服务端改进")
        self.f.approve("release")
        with self.assertRaises(ValueError): self.f.approve("release")
        self.note("构建期间追加")
        self.step(); self.step()
        self.assertEqual(self.req("release_history"),[])
        self.step()
        history=self.req("release_history")
        self.assertEqual(len(history),1)
        self.assertEqual(history[0]["notes"],"改写第一项\n第二项")
        self.assertEqual(self.req("page")["notes"],"构建期间追加")
        self.assertEqual(self.req("page")["version"],"")
        with self.assertRaises(ValueError): self.edit(doc=old)

    def test_upload_wait_for_review_and_confirmed_readback(self):
        self.note(); self.edit(); self.f.approve("release"); self.step()
        self.step()
        self.f.adapter.wait_review=True
        self.step()
        self.assertEqual(self.req("release_history"),[])
        self.assertFalse(manual_release.tick(self.life))
        with patch("manual_release.now",return_value=now()+301):
            self.step()
        self.assertEqual(len(self.req("release_history")),1)
        self.assertEqual(sum(j["action"]=="publish" for j in self.req("jobs")),2)

    def test_failure_can_edit_and_retry_without_loss(self):
        self.note(); self.edit(); self.f.approve("release")
        self.f.adapter.fail_build=True
        self.step()
        self.assertEqual(self.req("page")["active"],"build_failed")
        self.assertFalse(manual_release.tick(self.life))
        self.note("第二项"); self.edit("修订说明")
        self.assertEqual(self.req("page")["current"]["version"],"1.0.0")
        self.f.adapter.fail_build=False; self.f.approve("release")
        for _ in range(3): self.step()
        self.assertEqual(self.req("release_history")[0]["notes"],"修订说明")

    def test_failed_build_can_be_replaced_without_edit_only_after_new_confirmation(self):
        from windows.check_handoffs import inspect_handoffs
        self.note(); self.edit(); self.f.approve("release")
        self.f.adapter.fail_build=True
        self.step()
        old = self.life.active("android")["id"]
        self.assertNotIn("channel",inspect_handoffs(self.life)[old])
        msg = self.req("challenge",{"operation":"release"})
        self.assertNotEqual(old,msg["snapshot"])
        self.assertEqual(self.life.active("android")["id"],old)
        # Even a failed job may not replace a snapshot that has reached a channel.
        self.f.db.execute("INSERT INTO jobs VALUES(?,?, 'publish','one','failed',0,0,'{}')",("guard",old))
        with self.assertRaisesRegex(ValueError,"锁定"):
            self.req("challenge",{"operation":"release"})
        self.f.db.execute("DELETE FROM jobs WHERE id='guard'")
        self.req("authorize",self.f.envelope(msg))
        self.assertEqual(self.life.active("android")["id"],msg["snapshot"])
        self.assertEqual(self.f.db.execute("SELECT state FROM snapshots WHERE id=?",(old,)).fetchone()[0],"cancelled")
        self.assertEqual(self.req("release_history"),[])

    def test_desktop_handoff_allows_one_write_then_only_readback(self):
        from desktop_cloud import DesktopCloud, exchange
        from ledger import canonical
        from types import SimpleNamespace
        from uuid import uuid4
        self.note(); self.edit(); self.f.approve("release")
        snap=self.life.active("android")
        self.life.adapters["android"]=DesktopCloud(SimpleNamespace(id="fixture"),"android",self.f.state)
        result={"snapshot":snap["id"],"file":"candidate","sha256":"a"*64}
        self.life.db.execute("INSERT INTO jobs VALUES(?,?,?,?,?,?,?,?)",
            ("test-desktop",snap["id"],"publish","ecs","awaiting_desktop",0,0,canonical({"result":result})))
        req={"snapshot":snap["id"],"run":str(uuid4())}
        self.assertTrue(exchange(self.life,"android","desktop_claim",req)["write"])
        retry={**req,"run":str(uuid4())}
        self.assertFalse(exchange(self.life,"android","desktop_claim",retry)["write"])
        receipt={"status":"published","sha256":"b"*64,"marker":"c"*64}
        with self.assertRaisesRegex(ValueError,"摘要"):
            exchange(self.life,"android","desktop_receipt",{**retry,"job":"test-desktop","receipt":receipt})
        receipt["sha256"]=result["sha256"]
        exchange(self.life,"android","desktop_receipt",{**retry,"job":"test-desktop","receipt":receipt})
        self.assertEqual(exchange(self.life,"android","desktop_claim",req)["state"],"verifying")
        self.assertEqual(self.req("release_history"),[])

    def test_manual_store_keeps_candidate_pending_until_matching_record(self):
        from release_units import Platform
        from ledger import digest
        for project,channel in (("mp","wechat"),("harmony","appgallery")):
            folder=self.f.state/project
            folder.mkdir()
            conf={"directory":str(folder),"confirmations":str(folder),"mode":"manual"}
            unit=Platform(project,{"channels":{channel:conf}},{})
            snap={"project":project,"draft":{"version":"1.2.3","number":4},"channel_bases":{channel:"a"*64}}
            artifact=folder/"source"
            artifact.write_bytes(b"fixture-candidate")
            handoff=unit.publish(self.f.root,snap,artifact,channel)
            self.assertEqual(handoff["status"],"awaiting_operator")
            self.assertEqual(unit.verify_channel(self.f.root,snap,artifact,channel,{}),handoff)
            record=unit.request(snap,artifact,channel)|{"status":"published","platform_record":"QA-52"}
            file=folder/(digest(snap)+".json")
            file.write_text(json.dumps(record|{"version":"1.2.2"}),"utf8")
            with self.assertRaisesRegex(ValueError,"候选"):
                unit.verify_channel(self.f.root,snap,artifact,channel,{})
            file.write_text(json.dumps(record),"utf8")
            self.assertEqual(unit.verify_channel(self.f.root,snap,artifact,channel,{})["status"],"published")

    def test_node_upgrade_retains_only_readback_of_the_signed_handoff(self):
        from adapters import file_hash
        from ledger import canonical
        from release_units import Platform
        from windows.check_handoffs import inspect_handoffs
        key,channel = "mp","wechat"
        folder = self.f.state/"wechat"
        folder.mkdir()
        config = {"channels":{channel:{"directory":str(folder),"confirmations":str(folder),"mode":"manual"}}}
        self.life.policy.setdefault("adapters",{})[key] = config
        self.life.policy["keys"]["tester"]["projects"].append(key)
        self.life.projects[key] = {"adapter":key}
        unit = self.life.adapters[key] = Platform(key,config,{})
        draft = {"version":"2.2.0","number":22,"channels":[channel],"notes":"测试"}
        body = {"project":key,"draft":draft,"environment":{"implementation":"prior node"},"adapter":unit.id,
                "channel_bases":{channel:"a"*64}}
        ident = digest(body)
        candidate = self.f.state/"candidates"/uid()
        candidate.parent.mkdir(exist_ok=True)
        candidate.write_bytes(b"isolated test package")
        sha = file_hash(candidate)
        info = {"file":candidate.name,"sha256":sha,"size":candidate.stat().st_size}
        db = self.life.db
        db.execute("INSERT INTO snapshots VALUES(?,?,?,?,?,?)",(ident,key,draft["version"],canonical(body),"awaiting_operator",now()))
        db.execute("INSERT INTO jobs VALUES(?,?, 'build','','done',0,0,?)",(candidate.name,ident,canonical({"artifact":info})))
        original = self.life.message(key,"release","",(ident,body,""))
        grant = self.f.envelope(original)
        db.execute("INSERT INTO receipts VALUES(?,?,?,?,?)",(original["nonce"],"tester",canonical(original),grant["signature"],now()))
        msg = self.life.message(key,"publish",channel,(ident,body,sha))
        db.execute("INSERT INTO receipts VALUES(?,?,?,?,?)",(msg["nonce"],manual_release.ACTOR,canonical(msg),original["nonce"],now()))
        handoff = unit.publish(folder,body,candidate,channel)
        db.execute("INSERT INTO jobs VALUES(?,?, 'publish',?,'awaiting_operator',0,0,?)",
                   (uid(),ident,channel,canonical({"result":handoff,"receipt":msg["nonce"]})))
        with self.assertRaisesRegex(ValueError,"环境"):
            self.life.target(key,"verify_channel",channel)
        retained = inspect_handoffs(self.life)
        self.life.policy["retained_platform_handoffs"] = retained
        self.life.target(key,"verify_channel",channel)
        for action in ("publish","resume_release","build"):
            with self.assertRaisesRegex(ValueError,"环境"):
                self.life.target(key,action,channel)
        with patch.object(self.life,"environment",return_value={"implementation":"changed again"}), self.assertRaisesRegex(ValueError,"环境"):
            self.life.target(key,"verify_channel",channel)
        self.assertFalse(manual_release.advance(self.life,key))
        delivery = folder/handoff["file"]
        delivery.write_bytes(b"wrong candidate")
        with self.assertRaisesRegex(ValueError,"候选"):
            inspect_handoffs(self.life)
        delivery.write_bytes(candidate.read_bytes())
        record = unit.request(body,candidate,channel) | {"status":"published","platform_record":"fixture-42"}
        (folder/(ident+".json")).write_text(json.dumps(record),"utf8")
        self.assertTrue(manual_release.advance(self.life,key))
        with patch.object(unit,"publish",side_effect=AssertionError("unexpected channel write")):
            self.assertTrue(self.life.run_one())
        self.assertEqual(db.execute("SELECT state FROM snapshots WHERE id=?",(ident,)).fetchone()[0],"published")

    def test_wechat_upload_uses_the_official_size_receipt(self):
        from platform_channels import wechat_upload
        from zipfile import ZipFile
        from pathlib import Path
        from adapters import file_hash
        src=self.f.state/"mini.zip"
        with ZipFile(src,"w") as z:
            z.writestr("project.config.json",json.dumps({"appid":"wx-test","compileType":"miniprogram"}))
        tool=self.f.state/"tool"
        tool.write_bytes(b"fixture")
        conf={"cli":{"path":str(tool),"sha256":file_hash(tool)},"appid":"wx-test"}
        request={"version":"1.2.3","snapshot":"a"*64,"sha256":file_hash(src)}
        def cli(args, *, wechat):
            self.assertTrue(wechat)
            self.assertEqual(args[1],"upload")
            self.assertIn(request["version"],args)
            info=Path(args[args.index("--info-output")+1])
            info.write_text('{"size":{"total":32}}',"utf8")
        with patch("platform_channels.command",side_effect=cli):
            self.assertEqual(wechat_upload(conf,request,src,size_receipt=True),{"upload_bytes":32})

    def test_wechat_replays_acknowledgement_without_uploading_again(self):
        from desktop_cloud import deliver_wechat
        from unittest.mock import Mock
        api = Mock(request=client.request)
        api.call.side_effect = [OSError("lost response"), {"state":"awaiting_operator"}]
        query = {"run":uid(), "snapshot":"1"*64}
        order = {"write":True, "job":uid(), "wechat":{}, "sha256":"a"*64,
                 "snapshot":{"draft":{"version":"1.2.3"}}}
        with patch("platform_channels.wechat_upload", return_value={"upload_bytes":42}) as upload:
            with self.assertRaises(OSError):
                deliver_wechat(api,self.f.state,order,self.f.state/"fixture",query)
            deliver_wechat(api,self.f.state,{**order,"write":False},self.f.state/"fixture",{**query,"run":uid()})
            upload.assert_called_once()
        self.assertEqual(api.call.call_args_list[0],api.call.call_args_list[1])
        self.assertFalse(list(self.f.state.glob("*.receipt")))

    def test_preflight_checks_other_units_after_one_block_and_preserves_active_snapshot(self):
        def read(req, **_):
            key=req["project"]
            if req["action"]=="catalog": return [{"project":p} for p in ("web","mp","windows")]
            if req["action"]=="page": return {"enabled":True,"version":"","suggestion":"1.2.4",
                "active":"awaiting_operator" if key=="mp" else ""}
            self.assertEqual(req["action"],"channel_preview")
            self.assertEqual(req["data"]["version"],"1.2.4")
            if key=="web": raise ValueError("隔离源未同步")
            self.assertEqual(key,"windows")
            return {"errors":[]}
        with patch.object(client,"call",side_effect=read):
            result=client.preflight()
            self.assertEqual([r["state"] for r in result["projects"]],["blocked","awaiting_operator","ready"])
            self.assertEqual(result["blocked"],1)

    def test_empty_notes_duplicate_version_and_stale_confirmation(self):
        self.edit("",version="1.0.0")
        with self.assertRaisesRegex(ValueError,"递增"): self.f.approve("release")
        self.edit("",version="1.0.1")
        msg=self.req("challenge",{"operation":"release"})
        self.note()
        with self.assertRaises(PermissionError): self.req("authorize",self.f.envelope(msg))
        self.edit("")
        self.f.approve("release")
        for _ in range(3): self.step()
        self.assertEqual(self.req("release_history")[0]["notes"],"")

    def test_concurrent_developers_and_restart(self):
        def append(i):
            db=db_open(self.f.state)
            try:
                m=Manager(db,self.f.root,self.f.state,self.f.cfg,{},{"local":self.f.adapter})
                return m.dispatch(client.request("append","server",{"id":f"item-{i}","note":f"更新 {i}"}),role="developer")
            finally: db.close()
        with ThreadPoolExecutor(max_workers=4) as executor: list(executor.map(append,range(10)))
        self.f.db.close(); self.f.open()
        self.assertEqual(set(self.req("page",key="server")["notes"].splitlines()),{f"更新 {i}" for i in range(10)})

    def test_unregistered_commit_cannot_be_published_or_created_by_browsing(self):
        self.f.commit("unregistered")
        self.req("catalog"); self.req("project"); self.req("overview"); self.edit()
        with self.assertRaisesRegex(ValueError,"实际提交"): self.f.approve("release")
        self.assertFalse(self.req("project")["entries"])

    def test_legacy_draft_and_history_read_without_overwriting_private_entries(self):
        self.req("register",{"id":"legacy","fields":{"title":"内部处理","public":False}})
        self.req("save_draft",{"revision":0,"fields":{"version":"2.0.0","notes":"已整理"}})
        self.note("追加")
        self.assertEqual(self.req("page")["notes"],"已整理\n追加")
        for channel in ("one","two"):
            self.f.db.execute("INSERT INTO history VALUES(?,?,?,?,?)",("android",channel,"legacy-snapshot",
                json.dumps({"version":"0.9.0","notes":"历史说明"}),100))
        self.assertEqual(len(self.req("release_history")),1)
        self.assertEqual(self.req("release_history")[0]["notes"],"历史说明")

    def test_pair_development_ledger_and_keep_verified_history(self):
        self.note(); self.edit("整理后的说明")
        host=self.f.root/"host"
        config=self.f.root/"unused-client"
        with patch.object(client,"LOCAL",self.f.state),patch.object(client,"CONFIG",config):
            def serve(req,connection):
                self.assertEqual(connection,client.ENROLLED)
                db=db_open(host)
                try: return Manager(db,self.f.root,host,self.f.cfg,self.f.policy,{"local":self.f.adapter}).dispatch(req,"fixture","operator")
                finally: db.close()
            with patch.object(client,"remote",side_effect=serve):
                self.assertTrue(client.connect()["connected"])
                self.assertTrue(client.connect()["connected"])
                self.assertEqual(client.call(client.request("page","android"))["notes"],"整理后的说明")
                client.submit(client.request("append","android",{"id":"later","note":"接入后追加"}))
                self.assertEqual(client.call(client.request("page","android"))["notes"],"整理后的说明\n接入后追加")
                self.assertEqual(self.req("page")["notes"],"整理后的说明")
                self.assertFalse(client.call(client.request("jobs","android")))

    def test_retry_after_lost_receipt_only_verifies_until_baseline_confirmed(self):
        self.note(); self.edit(); self.f.approve("release"); self.step()
        with patch.object(self.f.adapter,"publish",side_effect=OSError("lost response")) as publish:
            self.step()
            self.assertFalse(manual_release.tick(self.life))
            self.assertEqual(publish.call_count,1)
        with patch("manual_release.now",return_value=now()+301):
            self.step()
        self.step()
        self.assertEqual(len(self.req("release_history")),1)
        self.assertEqual(sum(j["action"]=="publish" for j in self.req("jobs")),2)

    def test_error_receipt_hides_private_values(self):
        self.note(); self.edit(); self.f.approve("release")
        with patch.object(self.f.adapter,"build",side_effect=ValueError("token="+"sample-value")): self.step()
        self.assertNotIn("sample-value",str(self.req("jobs")))
        self.assertNotIn("sample-value",str(self.req("page")))

    def test_desktop_confirmation_cancellation_and_durable_worker_restart(self):
        import windows_approval as windows
        from workspace import document
        from ledger import digest
        f=self.f
        self.note(); self.edit()
        f.policy["windows_admin"]={"actions":["review","build","publish","verify_channel"],"channels":["one","two"]}
        requests=f.root/"confirm"; requests.mkdir()
        grants=f.root/"grants"; grants.mkdir()
        with patch.object(windows,"enabled",return_value=True), patch.object(windows,"REQUESTS",requests), patch.object(windows,"GRANTS",grants):
            args={"operation":"release","document":document(f.db,"android")}
            msg=self.req("prepare_windows",args)
            with self.assertRaises(PermissionError): self.req("confirm_windows",msg)
            self.assertFalse(manual_release.tick(self.life)); self.assertFalse(self.req("jobs"))
            pack=json.loads((requests/(msg["nonce"]+".json")).read_text("utf8"))
            self.assertEqual(pack["current"],"1.0.0")
            self.assertEqual(pack["snapshot"]["draft"]["notes"],"修复课表")
            (grants/(msg["nonce"]+".json")).write_text(json.dumps({"sid":"S-1-5-21-1000","digest":digest(pack)}))
            self.req("confirm_windows",msg)
            with self.assertRaises(PermissionError): self.req("confirm_windows",msg)
            f.db.close(); f.open(); self.life=f.manager.life
            for _ in range(3): self.step()
            self.assertEqual(self.req("release_history")[0]["version"],"1.1.0")

    def test_existing_version_in_legacy_history_cannot_be_reissued(self):
        self.f.db.execute("INSERT INTO history VALUES(?,?,?,?,?)",("android","one","old-release",
                          json.dumps({"version":"1.2.0","notes":"先前的正式版本"}),123))
        self.edit("",version="1.2.0")
        with self.assertRaisesRegex(ValueError,"已经发布过"): self.f.approve("release")
        self.assertFalse(self.req("jobs"))

    def test_network_outbox_replays_after_ack_loss_and_survives_other_bad_request(self):
        f=self.f
        req=client.request("append","android",{"id":"outage","note":"网络恢复后的更新"},"stable-outage")
        def deliver(request):
            return f.manager.dispatch(request, "fixture", "operator")
        with patch.object(client,"LOCAL",f.state),patch.object(client,"call",side_effect=OSError("offline")):
            with self.assertRaises(OSError): client.submit(req)
        folder=f.state/"outbox"
        self.assertEqual(len(list(folder.glob("*.json"))),1)
        deliver(req)  # The first response was lost after commit.
        (folder/"0-bad.json").write_text("{","utf8")
        with patch.object(client,"LOCAL",f.state),patch.object(client,"call",side_effect=deliver), \
                patch.object(sys,"argv",["client","replay"]):
            with self.assertRaisesRegex(ValueError,"已重放 1 条"): client.main()
        self.assertEqual([p.name for p in folder.iterdir()],["0-bad.json"])
        self.assertEqual(self.req("page",key="android")["notes"],"网络恢复后的更新")

    def test_paired_desktop_can_read_its_receipt_without_wal_write_access(self):
        with patch.object(client,"LOCAL",self.f.state):
            self.assertFalse(client.paired_ledger())
            self.f.db.execute("INSERT INTO requests VALUES(?,?,?)",(client.ROUTE,"paired","{}"))
            self.f.db.execute("PRAGMA wal_checkpoint(TRUNCATE)")
            connect = sqlite3.connect
            def readonly(filename, **options):
                if "immutable=1" in filename:
                    return connect(filename,**options)
                error = sqlite3.OperationalError("unable to open database file")
                error.sqlite_errorcode = sqlite3.SQLITE_CANTOPEN
                raise error
            with patch.object(client.sqlite3,"connect",side_effect=readonly):
                self.assertTrue(client.paired_ledger())

    def test_backup_restore_includes_wal_and_refuses_overwrite(self):
        from ledger import copy_database
        from contextlib import closing
        self.note()
        self.edit("已保存的隔离草稿")
        backup=self.f.root/"backup.sqlite3"
        restored=self.f.root/"recovered/versions.sqlite3"
        copy_database(self.f.state/"versions.sqlite3",backup)
        copy_database(backup,restored)
        with self.assertRaises(FileExistsError): copy_database(backup,restored)
        with closing(sqlite3.connect(restored)) as db:
            self.assertEqual(db.execute("PRAGMA integrity_check").fetchone()[0],"ok")
            self.assertEqual(json.loads(db.execute("SELECT body FROM drafts").fetchone()[0])["notes"],"已保存的隔离草稿")
