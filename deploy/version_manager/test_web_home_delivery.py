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
