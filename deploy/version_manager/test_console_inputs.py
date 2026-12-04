"""Real Git object transfer through the console source preparation path."""
import base64
import shutil
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from delivery_inputs import prepared_sources, source_packs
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
        self.mirror = self.root/"pinned"/"web"
        shutil.copytree(self.dev,self.mirror)
        self.target = self.commit("registered")
        tip = self.commit("unrelated later work")
        for remote in ("origin","gitee"):
            git(self.dev,"update-ref","refs/remotes/"+remote+"/master",tip)
        self.plan = {"web":{"base":self.base,"registered":[self.target]}}
        self.life = SimpleNamespace(workspace=lambda key:self.mirror.parent)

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
                    self.assertEqual(git(self.mirror,"rev-parse","HEAD"),self.target)
                    raise ValueError("incomplete")
            self.assertEqual(git(self.mirror,"rev-parse","HEAD"),self.base)
            with prepared_sources(self.life,"console",packs):
                self.assertEqual((self.mirror/"code").read_text(),"registered")
        self.assertEqual(git(self.mirror,"rev-parse","HEAD"), self.target)
        self.assertFalse(source_packs(self.dev.parent,{"web":{"base":self.target,"registered":[self.target]}}))

    def test_stale_unknown_tampered_or_diverged_sources_are_rejected(self):
        packs = source_packs(self.dev.parent,self.plan)
        with patch("delivery_inputs.source_plan",return_value=self.plan):
            for candidate in ({"service-console":packs["web"]},{"web":{**packs["web"],"base":"0"*40}},
                             {"web":{**packs["web"],"target":"0"*40}},
                             {"web":{**packs["web"],"pack":base64.b64encode(b"damaged").decode()}}):
                with self.subTest(keys=list(candidate)), self.assertRaises(ValueError):
                    with prepared_sources(self.life,"console",candidate):
                        self.fail("invalid input reached the release")
                self.assertEqual(git(self.mirror,"rev-parse","HEAD"),self.base)
        git(self.dev,"update-ref","refs/remotes/gitee/master",self.base)
        with self.assertRaisesRegex(ValueError,"双远端"):
            source_packs(self.dev.parent,self.plan)
