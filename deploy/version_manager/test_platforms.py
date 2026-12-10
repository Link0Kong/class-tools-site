"""Disposable source bundles, desktop deliveries, service directories and vendor SDK doubles."""
import json
import subprocess
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch

from adapters import file_hash
from build_worker import native, pack, unpack
from channel_store import checksum
from ledger import digest
from managed_build import ContainerBuild, export_inputs, git_inputs
from platform_channels import StaticSite
from release_units import Platform, registry
from service_channel import ServiceChannel
from test_managed import commit


class Platforms(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root=Path(tmp.name)
        self.draft={"version":"3.2.1","number":72,"notes":"fixture"}
        self.channel=self.root/"delivery"
        self.channel.mkdir()
        self.old=b'{"version":"3.2.0"}'
        (self.channel/"latest.json").write_bytes(self.old)
        tool=Path(__file__).resolve()
        self.tool={"path":str(tool),"sha256":file_hash(tool)}

    def repo(self,name,files):
        src=self.root/name
        src.mkdir()
        subprocess.run(["git","init","-q",str(src)],check=True)
        for path,data in files.items():
            p=src/path
            p.parent.mkdir(parents=True,exist_ok=True)
            p.write_text(data,encoding="utf8")
        return commit(src,"fixture")

    def test_real_registry_and_unversioned_sources(self):
        projects=json.loads(Path(__file__).with_name("projects.json").read_text("utf8"))
        adapters=registry(projects,{})
        self.assertEqual(set(adapters),set(projects)-{"briefdesk"})
        for key in set(adapters)-{"showcase"}:
            with self.subTest(key=key),self.assertRaises(ValueError):
                adapters[key].check(self.root,{})

    def test_offline_restore_checks_referenced_projects_at_the_frozen_commit(self):
        from managed_build import check_offline_packages
        sha=self.repo("windows-class-tools",{
            "App/App.csproj":'<Project><ItemGroup><ProjectReference Include="../Core/Core.csproj"/></ItemGroup></Project>',
            "Core/Core.csproj":'<Project><ItemGroup><PackageReference Include="Jint" Version="4.17.0"/></ItemGroup></Project>'})
        repo=self.root/"windows-class-tools"
        (repo/"Core/Core.csproj").write_text("<Project/>")
        with self.assertRaisesRegex(ValueError,"Jint 4.17.0"):
            check_offline_packages(repo,sha,"App/App.csproj",self.root)
        (self.root/"jint.4.17.0.nupkg").touch()
        check_offline_packages(repo,sha,"App/App.csproj",self.root)

    def test_container_mounts_only_frozen_inputs_and_empty_output(self):
        sha=self.repo("android-class-tools",{"approved":"locked"})
        (self.root/"android-class-tools/approved").write_text("later")
        cfg={"docker":self.tool,"image":"sdk@sha256:"+"a"*64}
        inputs=git_inputs(self.root,{"android-class-tools":sha},{"android-class-tools":["."]})
        snap={"project":"android","draft":self.draft,"tests":{"inputs":inputs}}
        def engine(args):
            self.assertIn("--network=none",args)
            self.assertIn("--pull=never",args)
            self.assertIn(cfg["image"],args)
            mounts=[args[i+1] for i,item in enumerate(args) if item=="--mount"]
            self.assertEqual(len(mounts),2)
            self.assertTrue(mounts[0].endswith("target=/input,readonly"))
            source,out=[Path(m.split("source=",1)[1].split(",target=")[0]) for m in mounts]
            self.assertEqual(set(p.name for p in source.iterdir()),{"build.json","android-class-tools.zip","recipe.py"})
            self.assertEqual(json.loads((source/"build.json").read_bytes())["draft"],
                             {"number":self.draft["number"],"version":self.draft["version"]})
            self.assertEqual(list(out.iterdir()),[])
            with zipfile.ZipFile(source/"android-class-tools.zip") as z:
                (out/"candidate").write_bytes(z.read("approved"))
        with patch("managed_build.command",side_effect=engine):
            ContainerBuild(cfg).build(self.root,snap,self.root/"built")
        self.assertEqual((self.root/"built").read_bytes(),b"locked")

    def test_static_two_channels_stage_then_verify_all_files(self):
        files={"tools/index.html":"<script src='assets/app-aabbccdd.js'></script>","tools/assets/app-aabbccdd.js":"x"}
        sha=self.repo("web",files)
        conf={"files":{"web":list(files)}}
        unit=Platform("web",conf,{"sources":[{"repo":"web","paths":["tools"]}]})
        snap={"heads":{"web":sha},"project":"web","draft":self.draft}
        snap["tests"]=unit.check(self.root,snap["heads"])
        (self.root/"web/tools/index.html").write_text("unreviewed")
        artifact=self.root/"site.zip"
        unit.build(self.root,snap,artifact)
        for channel in ("ecs","oss"):
            with self.subTest(channel=channel):
                volume=self.root/channel
                (volume/"assets").mkdir(parents=True)
                (volume/"index.html").write_bytes(self.old)
                routes={"web/"+k:k.removeprefix("tools/") for k in files}
                conf={"entry":"web/tools/index.html","routes":routes,"public_base":"https://fixture.invalid","directory":str(volume)}
                site=StaticSite(channel,conf,artifact)
                site.readback=lambda url:file_hash(volume/url.removeprefix("https://fixture.invalid/"))
                from channel_store import DirectoryStore
                site.store=lambda name:DirectoryStore((volume/name).parent,limit=1<<20)
                marker=checksum(self.old)
                self.assertEqual(site.execute(marker,False)["status"],"baseline_verified")
                self.assertEqual(site.execute(marker,True)["sha256"],file_hash(artifact))
                self.assertEqual((volume/"index.html").read_text(),files["tools/index.html"])
                (volume/"assets/app-aabbccdd.js").write_text("corrupt")
                with self.assertRaisesRegex(ValueError,"回读"):
                    site.execute(marker,False)

    def test_desktop_delivery_reads_all_bytes_and_preserves_previous(self):
        for project in ("windows","console","harmony"):
            with self.subTest(project=project):
                cfg={"channels":{"delivery":{"directory":str(self.channel)}}}
                unit=Platform(project,cfg,{})
                (self.channel/"latest.json").write_bytes(self.old)
                snap={"draft":self.draft,"channel_bases":{"delivery":checksum(self.old)}}
                artifact=self.root/(project+".fixture")
                artifact.write_bytes(b"sdk fixture")
                fact=unit.publish(self.root,snap,artifact,"delivery")
                self.assertEqual(fact["sha256"],file_hash(artifact))
                self.assertEqual(artifact.with_name(artifact.name+".delivery.previous").read_bytes(),self.old)
                (self.channel/fact["file"]).write_bytes(b"damaged")
                with self.assertRaises(ValueError):
                    unit.verify_channel(self.root,snap,artifact,"delivery",{})

    def test_miniprogram_upload_pending_observed_then_published(self):
        src=self.root/"mp-class-tools"
        sha=self.repo("mp-class-tools",{"project.config.json":'{"appid":"fixture","compileType":"miniprogram"}',
             "app.json":"{}","utils/version.js":"const VERSION = '1.0.0';\n","cloudfunctions/demo/index.js":"not an app input"})
        spec=git_inputs(self.root,{"mp-class-tools":sha},{"mp-class-tools":[".",":(exclude)cloudfunctions"]})
        folder=self.root/"locked"; folder.mkdir()
        export_inputs(self.root,spec,folder)
        unpack(folder/"mp-class-tools.zip",folder/"mp-class-tools")
        out=self.root/"mp.zip"
        native("mp",folder,out,self.draft)
        with zipfile.ZipFile(out) as z:
            self.assertFalse(any("cloudfunctions" in name for name in z.namelist()))
            self.assertIn(b"3.2.1",z.read("utils/version.js"))
        chan={"appid":"fixture","cli":self.tool,"observe":self.tool}
        unit=Platform("mp",{"channels":{"wechat":chan}}, {})
        snap={"draft":self.draft,"channel_bases":{"wechat":checksum(self.old)}}
        request=unit.request(snap,out,"wechat")
        statuses=["baseline_verified","baseline_verified","waiting_review","approved","published"]
        def observe(config, payload):
            self.assertEqual(payload["action"],"observe")
            status=statuses.pop(0)
            return {**request,"status":status,"marker":"a"*64 if status=="published" else request["baseline"],"pending":False,
                    "evidence":"fixture-platform-readback","submission_id":"fixture-ticket"}
        with patch("release_units.endpoint",side_effect=observe), patch("platform_channels.command") as upload:
            result=unit.publish(self.root,snap,out,"wechat")
            self.assertEqual(result["status"],"uploaded")
            result=unit.verify_channel(self.root,snap,out,"wechat",{"result":result})
            self.assertEqual(result["status"],"waiting_review")
            self.assertIn("upload",upload.call_args.args[0])
            result=unit.verify_channel(self.root,snap,out,"wechat",{"result":result})
            self.assertEqual(result["status"],"approved")
            self.assertEqual(unit.verify_channel(self.root,snap,out,"wechat",{"result":result})["status"],"published")
            self.assertEqual(upload.call_count,1)

    def test_service_activation_and_stale_process_health(self):
        for key,channel in (("server","ecs"),("collector","local"),("collector","ecs")):
            with self.subTest(key=key,channel=channel):
                work=self.root/(key+"-"+channel)
                base=work/"versions/base"
                base.mkdir(parents=True)
                (base/"release.json").write_bytes(b'{"files":{}}')
                (work/"current.id").write_bytes(b"base")
                source=work/"source"
                source.mkdir()
                (source/"service.py").write_text("fixture")
                artifact=work/"candidate"
                pack(source,artifact)
                conf={"directory":str(work),"routes":{"service.py":"main.py"},"reload":self.tool,
                      "observe":self.tool,"pointer_mode":"file"}
                driver=ServiceChannel(conf)
                request={"project":key,"channel":channel,"snapshot":digest([key,channel]),"sha256":file_hash(artifact),
                         "version":"3.2.1","number":72,"baseline":file_hash(base/"release.json")}
                running=[request["baseline"]]
                def process(config, payload):
                    if payload["action"]=="reload":
                        running[0]=checksum(driver.current()[1])
                    return {"marker":running[0],"healthy":True,"evidence":"fixture process",
                            "project":key,"channel":channel}
                with patch("service_channel.endpoint",side_effect=process):
                    self.assertEqual(driver.publish(request,artifact)["sha256"],file_hash(artifact))
                    running[0]=request["baseline"]
                    with self.assertRaisesRegex(ValueError,"运行中"):
                        driver.readback(request)
                self.assertTrue((base/"release.json").exists())

    def test_cloud_function_exact_target_and_readonly_recovery(self):
        src=self.root/"function"
        path=src/"mp-class-tools/cloudfunctions/notify"
        path.mkdir(parents=True)
        (path/"package.json").write_text('{"name":"notify"}')
        artifact=self.root/"function.zip"
        pack(src,artifact)
        conf={"cli":self.tool,"observe":self.tool,"function":"notify","environment":"isolated-test"}
        unit=Platform("server",{"channels":{"cloud-functions":conf}}, {})
        snap={"draft":self.draft,"channel_bases":{"cloud-functions":checksum(self.old)}}
        req=unit.request(snap,artifact,"cloud-functions")
        states=iter(["baseline_verified","published","published"])
        def observe(c,payload):
            status=next(states)
            return {**req,"marker":"a"*64 if status=="published" else req["baseline"],"pending":False,
                    "evidence":"fixture","status":status}
        with patch("release_units.endpoint",side_effect=observe),patch("platform_channels.command") as deploy:
            unit.publish(self.root,snap,artifact,"cloud-functions")
            args=deploy.call_args.args[0]
            self.assertEqual(args[1:4],["fn","deploy","notify"])
            self.assertIn("isolated-test",args)
            unit.verify_channel(self.root,snap,artifact,"cloud-functions",{})
            self.assertEqual(deploy.call_count,1)
