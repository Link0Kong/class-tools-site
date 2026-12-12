"""Exercise static delivery and resume with a temporary Git repo and two simulated destinations."""
import json
import os
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import web_home_delivery as w
from sources import git

class StaticDelivery(unittest.TestCase):
    def setUp(self):
        config=patch.dict(os.environ,{"GIT_CONFIG_COUNT":"0"})
        config.start()
        self.addCleanup(config.stop)
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.repo=Path(tmp.name)/"web"
        self.repo.mkdir()
        subprocess.run(["git","-C",str(self.repo),"init","-q"],check=True)
        git(self.repo,"config","user.name","fixture")
        git(self.repo,"config","user.email","fixture@example.test")
        self.state=Path(tmp.name)/"state"
        self.start=self.commit("first")
        for name in ("REPO","STATE"):
            target=self.repo if name=="REPO" else self.state
            ctx=patch.object(w,name,target);ctx.start();self.addCleanup(ctx.stop)
        self.online=[w.candidate(self.repo,self.start).copy() for _ in w.SITES]
        ctx=patch.object(w,"public_digest",side_effect=self.read)
        ctx.start();self.addCleanup(ctx.stop)
        w.enroll()
        for name in ("origin","gitee"): git(self.repo,"remote","add",name,str(self.repo))

    def test_composed_homepage_requires_exact_draw_and_app_sources(self):
        draw=self.repo/"draw"
        draw.mkdir()
        for part in ("core.js","archive.js","view.js","view.css","bundle.py"):
            (draw/part).write_bytes(part.encode())
        (self.repo/"tools/build_static_assets.py").write_bytes(b"draw['browser']() + APP_JS.read_bytes()")
        git(self.repo,"add","draw","tools")
        git(self.repo,"commit","-qm","bundle")
        head=git(self.repo,"rev-parse","HEAD")
        expected=b'\n;\ncore.jsarchive.jsview.js\nwindow.DrawPanelCSS="view.css";\nfirstjs'
        self.assertEqual(w.homepage_source(self.repo,head,"js"),expected)
        with self.assertRaisesRegex(ValueError,"不匹配"):
            w.candidate(self.repo,head)

    def read(self,url):
        for index,base in enumerate(w.SITES):
            if url.startswith(base): return w.sha(self.online[index][url[len(base):]])
        raise AssertionError(url)

    def commit(self,title):
        root=self.repo/"tools"
        for d in ("src","assets"): (root/d).mkdir(parents=True,exist_ok=True)
        refs=[]
        for ext in ("css","js"):
            b=(title+ext).encode()
            path="assets/app-"+w.sha(b)[:8]+"."+ext
            (root/path).write_bytes(b)
            (root/("src/app."+ext)).write_bytes(b)
            refs.append(path)
        (root/"index.html").write_text(" ".join(refs),encoding="utf8")
        git(self.repo,"add","tools")
        git(self.repo,"commit","-qm",title)
        return git(self.repo,"rev-parse","HEAD")

    def test_remote_assets_are_frozen_and_immutable_on_both_channels(self):
        tools=self.repo/"tools"
        (tools/"README.md").write_text("developer notes")
        entry=(tools/"index.html").read_text()
        lazy={}
        for ext in ("js","css"):
            data=("remote "+ext).encode()
            path="assets/remote-"+w.sha(data)[:8]+"."+ext
            (tools/path).write_bytes(data)
            entry+=' data-remote-'+ext+'="'+path+'"'
            lazy[path]=data
        (tools/"index.html").write_text(entry)
        git(self.repo,"add","tools");git(self.repo,"commit","-qm","remote workbench")
        head=git(self.repo,"rev-parse","HEAD")
        adapter=w.Homepage({"sources":[{"repo":"web","paths":["."]}]})
        adapter.check_scope(self.repo.parent,{"web":head},{"web":self.start})
        files=w.candidate(self.repo,head)
        self.assertNotIn("README.md",files)
        self.assertEqual({p:files[p] for p in lazy},lazy)
        objects=self.online[0]
        writes=[]
        class Bucket:
            def object_exists(self,path): return path in objects
            def put_object(self,path,blob,headers):
                objects[path]=blob;writes.append((path,headers))
        old=w.sha(objects["index.html"])
        w.publish_oss(files,old,Bucket())
        self.assertEqual(writes[-1][0],"index.html")
        for path,headers in writes[:-1]:
            self.assertIn(path,lazy)
            self.assertIn("immutable",headers["Cache-Control"])
        staging=w.assets_script(lazy,old,include_index=False)
        self.assertTrue(all(path in staging for path in lazy))
        self.assertNotIn("fetch index.html",staging)
        (tools/next(iter(lazy))).write_bytes(b"corrupt")
        git(self.repo,"commit","-qam","bad build")
        with self.assertRaisesRegex(ValueError,"哈希"):
            w.candidate(self.repo,git(self.repo,"rev-parse","HEAD"))

    def test_ecs_entry_waits_for_all_asset_chunks(self):
        knowledge=self.repo/"tools/knowledge"
        knowledge.mkdir()
        for i in range(22): (knowledge/f"page{i}.js").write_text(str(i))
        git(self.repo,"add","tools");git(self.repo,"commit","-qm","multiple batches")
        head=self.commit("new entry")
        adapter=w.Homepage({"sources":[{"repo":"web","paths":["."]}]})
        snap={"heads":{"web":head},"bases":{"web":self.start}}
        snap["tests"]=adapter.check(self.repo.parent,snap["heads"])
        old=w.sha(self.online[1]["index.html"])
        snap["channel_bases"]={"oss":old,"ecs":old}
        artifact=self.state/"two-batches.zip"
        adapter.build(self.repo.parent,snap,artifact)
        files=w.candidate(self.repo,head)
        self.online[0]=files.copy()
        destination=self.online[1]
        writes=[]
        class Ecs:
            def run_script(self,script,**kw):
                if 'fetch index.html ' in script:
                    if set(files)-{"index.html"}-set(writes):
                        raise AssertionError("entry switched before all dependencies")
                    destination["index.html"]=files["index.html"]
                    writes.append("index.html")
                else:
                    for path,blob in files.items():
                        if ("fetch "+path+" ") in script:
                            destination[path]=blob
                            writes.append(path)
                return "Success",0,""
        from contextlib import nullcontext
        with patch.object(w,"transports",return_value=nullcontext((None,Ecs()))):
            adapter.publish(self.repo.parent,snap,artifact,"ecs")
        self.assertEqual(writes[-1],"index.html")
        self.assertEqual(set(writes),set(files))

    def test_frozen_homepage_recovery_and_scope(self):
        adapter=w.Homepage({"sources":[{"repo":"web","paths":["."]}]})
        head=self.commit("homepage")
        snap={"heads":{"web":head},"bases":{"web":self.start}}
        snap["tests"]=adapter.check(self.repo.parent,snap["heads"])
        snap["channel_bases"]={k:w.sha(self.online[0]["index.html"]) for k in ("oss","ecs")}
        adapter.check_scope(self.repo.parent,snap["heads"],snap["bases"])
        self.commit("later")
        artifact=self.state/"candidate.zip"
        info=adapter.build(self.repo.parent,snap,artifact)
        files=w.candidate(self.repo,head)
        objects=self.online[0]
        writes=[]
        class Bucket:
            def object_exists(self,path): return path in objects
            def put_object(self,path,blob,headers):
                writes.append(path)
                objects[path]=blob
        self.assertEqual(adapter.verify_channel(self.repo.parent,snap,artifact,"ecs",{})["status"],"baseline_verified")
        w.publish_oss(files,snap["channel_bases"]["oss"],Bucket())
        self.assertEqual(writes[-1],"index.html")
        self.assertEqual(adapter.verify_channel(self.repo.parent,snap,artifact,"oss",{})["sha256"],info["sha256"])
        self.online[1]=files.copy()  # Service switched, transport acknowledgement was lost.
        with patch.object(w,"transports",side_effect=AssertionError("duplicate write")):
            self.assertEqual(adapter.publish(self.repo.parent,snap,artifact,"ecs")["sha256"],info["sha256"])
        self.assertTrue(artifact.with_name(artifact.name+".ecs.previous").exists())
        (self.repo/"other").write_text("outside")
        git(self.repo,"add","other"); git(self.repo,"commit","-qm","outside")
        # Repository paths outside the homepage candidate are source-only for this channel.
        adapter.check_scope(self.repo.parent,{"web":git(self.repo,"rev-parse","HEAD")},snap["bases"])
        (self.repo/"tools/extra.txt").write_text("outside")
        git(self.repo,"add","tools/extra.txt"); git(self.repo,"commit","-qm","unmapped tools file")
        with self.assertRaisesRegex(ValueError,"范围"):
            adapter.check_scope(self.repo.parent,{"web":git(self.repo,"rev-parse","HEAD")},snap["bases"])
        (self.repo/"tools/src/app.js").write_text("stale",encoding="ascii")
        git(self.repo,"commit","-qam","mismatch")
        with self.assertRaises(ValueError): w.candidate(self.repo,git(self.repo,"rev-parse","HEAD"))
