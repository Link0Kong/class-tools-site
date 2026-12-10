"""Real Git object transfer through the console source preparation path."""
import base64
import shutil
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from delivery_inputs import pinned_input, prepared_sources, source_packs, tracks_registered
from sources import git


class ConsoleInputs(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.dev = self.root/"work"/"web"
        self.dev.mkdir(parents=True)
        git(self.dev,"init","--quiet","--initial-branch=master")
        git(self.dev,"config","user.name","Fixture")
        git(self.dev,"config","user.email","local@example.invalid")
        self.base = self.commit("base")
        self.mirror = self.root/"sources"/"console"/"web"
        shutil.copytree(self.dev,self.mirror)
        for name in ("windows-class-tools","service-console"):
            shutil.copytree(self.mirror,self.mirror.parent/name)
        self.frozen = self.mirror
        self.target = self.commit("registered")
        tip = self.commit("unrelated later work")
        for remote in ("origin","gitee"):
            git(self.dev,"update-ref","refs/remotes/"+remote+"/master",tip)
        self.plan = {"web":{"base":self.base,"registered":[self.target]}}
        from lifecycle import Lifecycle
        self.life = Lifecycle(None,self.dev.parent,self.root,{}, {}, {
            "admin_mirrors":["console"], "refresh_console_sources":True})
        self.mirror = self.root/"console-inputs/web"

    def commit(self, text):
        (self.dev/"code").write_text(text,encoding="utf8")
        git(self.dev,"add","code")
        git(self.dev,"commit","--quiet","-m",text)
        return git(self.dev,"rev-parse","HEAD")

    def test_only_registered_commit_advances_and_failed_preflight_restores(self):
        packs = source_packs(self.dev.parent,self.plan)
        with patch("delivery_inputs.source_plan",return_value=self.plan):
            with self.assertRaisesRegex(ValueError,"incomplete"):
                with prepared_sources(self.life,"console",packs):
                    self.assertEqual(pinned_input(self.mirror),self.target)
                    raise ValueError("incomplete")
            self.assertFalse(pinned_input(self.mirror))
            self.assertEqual(git(self.mirror,"rev-parse","HEAD"),self.base)
            with prepared_sources(self.life,"console",packs):
                self.assertEqual(git(self.mirror,"show",pinned_input(self.mirror)+":code"),"registered")
                self.assertEqual((self.frozen/"code").read_text(),"base")
                self.assertFalse((self.mirror/"code").exists())
        self.assertEqual(pinned_input(self.mirror), self.target)
        self.assertFalse(source_packs(self.dev.parent,{"web":{"base":self.target,"registered":[self.target]}}))

    def test_pinned_server_sources_do_not_require_synchronized_working_branches(self):
        git(self.dev,"update-ref","refs/remotes/gitee/master",self.base)
        for registered in ([], [self.base]):
            plan = {"web":{"base":self.base,"registered":registered},
                    "mp-class-tools":{"base":self.base,"registered":[]}}
            with self.subTest(registered=registered):
                self.assertEqual(source_packs(self.dev.parent,plan),{})

    def test_empty_second_repository_does_not_block_a_registered_increment(self):
        plan = {**self.plan, "mp-class-tools":{"base":self.base,"registered":[]}}
        packs = source_packs(self.dev.parent,plan)
        self.assertEqual(set(packs),{"web"})
        self.assertEqual(packs["web"]["target"],self.target)

    def test_standalone_console_advances_only_on_commissioned_hosts(self):
        self.assertFalse(tracks_registered(self.life,"console","service-console"))
        with patch("delivery_inputs.source_plan",return_value=self.plan):
            rename=Path.rename
            calls=[]
            def transient_lock(source,dest):
                calls.append(dest)
                if len(calls)==1:
                    error=PermissionError("fixture file lock")
                    error.winerror=32
                    raise error
                return rename(source,dest)
            with patch.object(Path,"rename",transient_lock), prepared_sources(self.life,"console",source_packs(self.dev.parent,self.plan)):
                self.assertEqual(len(calls),2)
        legacy = self.life.workspace("console")
        self.life.policy["refresh_standalone_console"] = True
        self.assertTrue(tracks_registered(self.life,"console","service-console"))
        shutil.copytree(self.dev,self.dev.parent/"service-console")
        plan = {"service-console":self.plan["web"]}
        packs = source_packs(self.dev.parent,plan)
        with patch("delivery_inputs.source_plan",return_value=plan):
            with prepared_sources(self.life,"console",packs,restore=True):
                self.assertNotEqual(legacy,self.life.workspace("console"))
                self.assertEqual(git(self.life.workspace("console")/"web","rev-parse","HEAD"),self.target)
                self.assertEqual(pinned_input(self.life.workspace("console")/"service-console"),self.target)
            self.assertFalse(pinned_input(self.life.workspace("console")/"service-console"))
            self.assertFalse(pinned_input(legacy/"service-console"))
            self.assertEqual(pinned_input(legacy/"web"),self.target)

    def test_stale_unknown_tampered_or_diverged_sources_are_rejected(self):
        packs = source_packs(self.dev.parent,self.plan)
        with patch("delivery_inputs.source_plan",return_value=self.plan):
            for candidate in ({"service-console":packs["web"]},{"web":{**packs["web"],"base":"0"*40}},
                             {"web":{**packs["web"],"target":"0"*40}},
                             {"web":{**packs["web"],"pack":base64.b64encode(b"damaged").decode()}}):
                with self.subTest(keys=list(candidate)), self.assertRaises(ValueError):
                    with prepared_sources(self.life,"console",candidate):
                        self.fail("invalid input reached the release")
                self.assertEqual(git(self.frozen,"rev-parse","HEAD"),self.base)
        git(self.dev,"update-ref","refs/remotes/gitee/master",self.base)
        with self.assertRaisesRegex(ValueError,"双远端"):
            source_packs(self.dev.parent,self.plan)
