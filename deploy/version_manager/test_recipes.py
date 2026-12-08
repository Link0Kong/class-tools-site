"""Run native recipes on copies and intercept SDK build commands before execution."""
import json
import shutil
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch
from build_worker import native
from harmony_sign import sign_app, verify_app
from sources import git


class Recipes(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root=Path(tmp.name)
        self.workspace=Path(__file__).resolve().parents[3]
        self.draft={"version":"3.2.1-beta5","number":42}

    def from_commit(self,repo,name):
        src=self.workspace/repo
        if not (src/".git").exists():
            self.skipTest("使用跨仓工作区核验实际原生配方")
        dest=self.root/repo/name
        dest.parent.mkdir(parents=True,exist_ok=True)
        dest.write_bytes(git(src,"show","HEAD:"+name,binary=True))
        return dest

    def test_android_gradle_gate_only_in_disposable_source(self):
        gradle=self.from_commit("android-class-tools","app/build.gradle.kts")
        def sdk(args,cwd):
            self.assertIn("--offline",args)
            self.assertIn(":app:verifyReleaseEndpoints",args)
            # The disposable release source keeps the endpoint and managed-build gates. Unit tests
            # were deliberately removed from this local recipe so they cannot block a release build.
            self.assertNotIn(":app:testReleaseUnitTest",args)
            self.assertIn(":app:assembleRelease",args)
            text=gradle.read_text("utf8")
            self.assertIn('versionCode = 42',text)
            self.assertIn('versionName = "3.2.1-beta5"',text)
            self.assertNotIn("val packageTasks =",text)
            self.assertIn('tasks.register("publishUpdateChannel")',text)
            path=cwd/"app/build/outputs/apk/release/app-release-unsigned.apk"
            path.parent.mkdir(parents=True)
            path.write_bytes(b"fixture sdk")
        with patch("build_worker.run",side_effect=sdk):
            native("android",self.root,self.root/"candidate",self.draft)
        self.assertEqual((self.root/"candidate").read_bytes(),b"fixture sdk")

    def test_harmony_assemble_and_verify_rejects_bad_identity(self):
        profile=self.from_commit("harmony-class-tools","AppScope/app.json5")
        hvigor=self.from_commit("harmony-class-tools","hvigorfile.ts")
        def sdk(args,cwd):
            self.assertIn("assembleApp",args)
            self.assertIn('"versionCode": 42',profile.read_text("utf8"))
            self.assertIn('system: appTasks',hvigor.read_text("utf8"))
            path=cwd/"build/outputs/default/default-unsigned.app"
            path.parent.mkdir(parents=True)
            with zipfile.ZipFile(path,"w") as archive:
                archive.writestr("pack.info",json.dumps({"summary":{"app":{"bundleName":"wrong","version":{}}}}))
        candidate=self.root/"candidate"
        with patch("build_worker.run",side_effect=sdk):
            native("harmony",self.root,candidate,self.draft)
        with self.assertRaisesRegex(ValueError,"包名或版本"):
            verify_app(candidate,self.draft,{})

    def test_harmony_store_and_local_candidates_sign_the_outer_app(self):
        from adapters import file_hash
        source = self.root/"original.app"
        with zipfile.ZipFile(source,"w") as archive:
            archive.writestr("entry.hap",b"module")
        sample = self.root/"input"
        sample.write_bytes(b"fixture-value")
        ref = {"path":str(sample),"sha256":file_hash(sample)}
        config = {"java":ref,"hap_sign_tool":ref,"alias":"qa","keystore":"qa.p12","app_cert":"qa.cer",
                  "compatible_api":12,"provision":str(sample),"provision_sha256":file_hash(sample),
                  "store_password_file":str(sample),"key_password_file":str(sample)}
        for local in (False,True):
            calls = []
            def sdk(args, *, data):
                self.assertNotIn("fixture-value",args)
                self.assertEqual(data,b"fixture-value\nfixture-value\n")
                original = Path(args[args.index("-inFile")+1])
                calls.append(original.suffix)
                if not local:
                    self.assertEqual(original.read_bytes(),source.read_bytes())
                shutil.copyfile(original,Path(args[args.index("-outFile")+1]))
            with self.subTest(local=local), patch("harmony_sign.command",side_effect=sdk):
                sign_app(source,self.root/("local" if local else "market"),config,local_modules=local)
                self.assertEqual(calls,[".hap",".app"] if local else [".app"])

    def test_dotnet_client_and_wpf_console(self):
        for project,repo,project_path,exe in (
            ("windows","windows-class-tools","src/ClassTools.App/ClassTools.App.csproj","ClassTools.exe"),
            ("console","service-console","ServiceConsole.csproj","ClassTools.ServiceConsole.exe")):
            with self.subTest(project=project):
                csproj=self.root/repo/project_path
                csproj.parent.mkdir(parents=True,exist_ok=True)
                csproj.write_text('<Project><Target Name="RequireManagedRelease"><Error/></Target>'
                                  '<Target Name="DenyDirectDistribution"><Error/></Target></Project>')
                if project=="console":
                    manager=self.root/"web/deploy/version_manager"
                    manager.mkdir(parents=True)
                    (manager/"manager.py").write_text("# fixture")
                def sdk(args,cwd):
                    self.assertIn("-p:InformationalVersion=3.2.1-beta5+42",args)
                    self.assertIn("win-x64",args)
                    self.assertNotIn("RequireManagedRelease",csproj.read_text())
                    publish=Path(args[-1])
                    publish.mkdir()
                    (publish/exe).write_bytes(b"fixture-published-exe")
                with patch("build_worker.run",side_effect=sdk),patch("build_worker.product_version",return_value="3.2.1-beta5+42"):
                    native(project,self.root,self.root/project,self.draft)
                with zipfile.ZipFile(self.root/project) as archive:
                    self.assertEqual(archive.read(exe),b"fixture-published-exe")
                    if project=="console": self.assertIn("web/deploy/version_manager/manager.py",archive.namelist())
                shutil.rmtree(self.root/"publish")
