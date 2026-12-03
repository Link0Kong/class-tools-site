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

    def test_resume_same_source_after_partial_delivery(self):
        head=self.commit("new")
        links=[dict(repo="web",sha=head)]
        fields=dict(test_status="passed",evidence="browser test")
        def partial(files,before):
            self.online[0]=files.copy()
            raise ValueError("lost receipt")
        with patch.object(w,"publish",side_effect=partial),self.assertRaises(ValueError):
            w.deliver(links,fields)
        self.assertEqual(json.loads((self.state/"route.json").read_text())["commit"],self.start)
        self.commit("later")
        def finish(files,before):
            self.assertEqual(files,self.online[0])
            self.online[1]=files.copy()
            for site in w.SITES: w.verify(site,files)
        with patch.object(w,"publish",side_effect=finish): record=w.deliver(links,fields)
        self.assertEqual(record["commit"],head)
        with patch.object(w,"publish",side_effect=AssertionError): self.assertEqual(w.deliver(links,fields),record)

    def test_uncovered_commit_and_bad_build_do_not_publish(self):
        self.commit("first change")
        head=self.commit("second change")
        with patch.object(w,"publish",side_effect=AssertionError),self.assertRaises(ValueError):
            w.deliver([dict(repo="web",sha=head)],dict(test_status="passed",evidence="test"))
        (self.repo/"tools/src/app.js").write_text("stale",encoding="ascii")
        git(self.repo,"commit","-qam","mismatch")
        with self.assertRaises(ValueError): w.candidate(self.repo,git(self.repo,"rev-parse","HEAD"))

    def test_transport_readback_after_ecs_response_loss(self):
        previous=w.candidate(self.repo,self.start)
        files=w.candidate(self.repo,self.commit("homepage"))
        objects=self.online[0]
        writes=[]
        class Bucket:
            def object_exists(self,path): return path in objects
            def put_object(self,path,blob,headers):
                writes.append(path)
                objects[path]=blob
        def ecs(script,**kwargs):
            self.assertIn(w.sha(previous["index.html"]),script)
            self.assertIn(w.sha(files["index.html"]),script)
            self.online[1]=files.copy()
            raise OSError("connection lost")
        bucket=Bucket()
        with self.assertRaises(OSError): w.publish_channels(files,previous,bucket,ecs)
        self.assertEqual(writes[-1],"index.html")
        count=len(writes)
        w.publish_channels(files,previous,bucket,lambda *args,**kwargs:self.fail("unexpected second ECS write"))
        self.assertEqual(len(writes),count)
