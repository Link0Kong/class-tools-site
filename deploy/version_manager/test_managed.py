"""Offline channel and SDK acceptance. Uses disposable Git roots, receipts and certificates."""
import base64
import datetime
import json
import io
import os
import shutil
import subprocess
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import Mock, patch

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ed25519, rsa
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography.x509.oid import NameOID

from adapters import file_hash
from channel_store import DirectoryStore, OssStore, checksum
from ledger import canonical, db_open, uid
from manager import Manager
from managed_build import AndroidSigner, command, export_inputs
from release_units import Android, ECS, OSS


def commit(repo, message):
    subprocess.run(["git","-C",str(repo),"add","."],check=True)
    subprocess.run(["git","-C",str(repo),"-c","user.name=Fixture","-c","user.email=test@invalid.test",
                    "commit","-qm",message],check=True)
    return subprocess.check_output(["git","-C",str(repo),"rev-parse","HEAD"],text=True).strip()


class FixtureBuild:
    """Test SDK input copied from the authorized objects, with no application sources."""
    def check(self):
        pass

    def build(self, root, snap, destination):
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            export_inputs(root,snap["tests"]["inputs"],directory)
            with zipfile.ZipFile(directory/"android-class-tools.zip") as bundle:
                destination.write_bytes(bundle.read("feature.txt"))


class FixtureSign:
    def check(self):
        pass

    def sign(self, unsigned, signed, draft):
        signed.write_bytes(unsigned.read_bytes()+b"-fixture-signed")
        return {"certificate":"fixture"}


class AndroidLifecycle(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.repo = self.root/"android-class-tools"
        self.repo.mkdir()
        subprocess.run(["git","init","-q",str(self.repo)],check=True)
        (self.repo/"feature.txt").write_text("base")
        base = commit(self.repo,"base")
        web = self.root/"web"
        shutil.copytree(self.repo,web)
        self.state = self.root/"state"
        self.db = db_open(self.state)
        self.addCleanup(lambda: self.db.close())
        self.stores = {}
        old_name = "classtools-1.0.0-vc1.apk"
        old = canonical({"versionCode":1,"apkUrl":ECS+old_name,"sha256":checksum(b"prior fixture")}).encode()
        self.old = old
        for channel in ("ecs","oss"):
            path = self.root/channel
            path.mkdir()
            (path/"latest.json").write_bytes(old)
            (path/(old_name+(".bin" if channel=="oss" else ""))).write_bytes(b"prior fixture")
            self.stores[channel] = DirectoryStore(path)
        self.keys = {role:ed25519.Ed25519PrivateKey.generate() for role in ("review","build","publish","verify_channel")}
        self.cfg = {"android":{"adapter":"android","name":"fixture","channels":["ecs","oss"],"sources":[
            {"repo":r,"paths":["."],"start":base} for r in ("android-class-tools","web")]}}
        self.policy = {"authority":"fixture","keys":{r:{"public_key":base64.b64encode(k.public_key().public_bytes_raw()).decode(),
                       "actions":[r],"projects":["android"]} for r,k in self.keys.items()},
                       "baselines":{"android":{"version":"1.0.0","number":1,"heads":{"android-class-tools":base,"web":base},
                       "evidence":"fixture","channel_markers":dict.fromkeys(self.stores,checksum(old))}}}
        self.adapter = Android("android",{"ecs_directory":str(self.root/"ecs")},self.cfg["android"])
        self.adapter.builder, self.adapter.signer = FixtureBuild(), FixtureSign()
        self.adapter.store = self.stores.__getitem__
        self.adapter.readback = self.public
        self.open()
        (self.repo/"feature.txt").write_text("locked")
        commit(self.repo,"feature")
        self.manager.scan("android")
        entry = self.req("project")["entries"][0]
        self.req("register",{"id":entry["id"],"revision":entry["revision"],"fields":{"disposition":"pending"}})
        self.req("save_draft",{"revision":0,"fields":{"version":"1.1.0-beta1","number":2,"channels":["ecs","oss"],
                 "notes":"测试说明","channel_notes":{"oss":"备用渠道说明"},"rollback":"restore fixture"}})
        self.approve("review")

    def open(self):
        self.manager = Manager(self.db,self.root,self.state,self.cfg,self.policy,{"android":self.adapter})

    def public(self, url):
        for prefix, channel in ((ECS,"ecs"),(OSS,"oss")):
            if url.startswith(prefix):
                return file_hash(self.stores[channel].path(url.removeprefix(prefix)))
        raise AssertionError("unexpected network destination")

    def req(self, action, data=None):
        return self.manager.dispatch({"schema_version":1,"request_id":uid(),"project":"android","action":action,
                                      "data":data or {}},"tester","operator")

    def approve(self, action, channel="", signer=None):
        msg = self.req("challenge",{"operation":action,"channel":channel})
        who = signer or action
        self.req("authorize",{"message":msg,"signer":who,
                 "signature":base64.b64encode(self.keys[who].sign(canonical(msg).encode())).decode()})
        return msg

    def execute(self, action, channel=""):
        msg = self.approve(action,channel)
        self.assertTrue(self.manager.life.run_one())
        return msg

    def test_locked_sha_separate_roles_partial_and_lost_ack(self):
        self.assertFalse(self.manager.life.run_one())
        with self.assertRaises(PermissionError):
            self.approve("build",signer="publish")
        with self.assertRaises(ValueError):
            self.approve("publish","ecs")
        (self.repo/"feature.txt").write_text("next")
        commit(self.repo,"next")
        self.manager.scan("android")
        self.execute("build")
        self.assertFalse(self.req("history"))
        self.assertEqual(next((self.state/"candidates").iterdir()).read_bytes(),b"locked-fixture-signed")
        with self.assertRaises(PermissionError):
            self.approve("publish","ecs","build")
        self.execute("publish","ecs")
        self.assertEqual([r["channel"] for r in self.req("manifest")],["ecs"])
        self.assertEqual(self.stores["oss"].read("latest.json"),self.old)
        with self.assertRaises(ValueError):
            self.approve("publish","ecs")
        original = self.stores["oss"].replace
        def lost(name, old, new):
            original(name,old,new)
            raise OSError("lost ack")
        with patch.object(self.stores["oss"],"replace",side_effect=lost):
            self.execute("publish","oss")
        self.assertEqual(len(self.req("history")),1)
        self.db.close()
        self.db = db_open(self.state)
        self.open()
        self.assertFalse(self.manager.life.run_one())
        with self.assertRaises(ValueError):
            self.approve("publish","oss")
        with patch.object(self.stores["oss"],"put_artifact",side_effect=AssertionError("unexpected upload")):
            self.execute("verify_channel","oss")
        self.assertEqual(len(self.req("history")),2)
        self.assertEqual([e["fields"]["title"] for e in self.req("project")["entries"]],["next"])
        data=json.loads(self.stores["oss"].read("latest.json"))
        self.assertEqual(data["notes"],"备用渠道说明")
        self.assertEqual((data["channel"],data["versionCode"],data["force"]),("beta",2,False))
        self.assertEqual(self.public(data["apkUrl"]),data["sha256"])
        self.assertEqual(self.public(data["apkUrl"].replace(ECS,OSS)+".bin"),data["sha256"])

    def test_build_failure_and_each_channel_recovery_require_fresh_signature(self):
        with patch.object(self.adapter.signer,"sign",side_effect=ValueError("fixture signing failed")):
            self.execute("build")
        self.assertEqual(self.req("project")["active"]["state"],"build_failed")
        self.assertEqual(len(self.req("project")["entries"]),1)
        self.execute("build")
        self.execute("publish","oss")  # ECS direct download is still missing.
        self.assertFalse(self.req("manifest"))
        self.execute("verify_channel","oss")
        with patch.object(self.stores["ecs"],"replace",side_effect=OSError("pre-swap fault")):
            self.execute("publish","ecs")
        with self.assertRaises(ValueError):
            self.approve("publish","ecs")
        self.execute("verify_channel","ecs")
        self.assertFalse(self.manager.life.run_one())
        self.assertIn("retry_of",self.execute("publish","ecs"))
        self.assertIn("retry_of",self.execute("publish","oss"))
        self.assertEqual(len(self.req("history")),2)

    def test_divergent_pointer_or_corrupt_readback_blocks_archive_and_retry(self):
        self.execute("build")
        self.stores["ecs"].path("latest.json").write_bytes(b'{"versionCode":99}')
        self.execute("publish","ecs")
        self.execute("verify_channel","ecs")
        self.assertFalse(self.req("history"))
        with self.assertRaises(ValueError):
            self.approve("publish","ecs")

    def test_channel_scoped_publisher_and_changed_profile(self):
        self.execute("build")
        self.policy["keys"]["publish"]["channels"]=["ecs"]
        with self.assertRaises(PermissionError):
            self.approve("publish","oss")
        self.policy["adapters"]={"android":{"build":{"image":"changed-fixture"}}}
        with self.assertRaisesRegex(ValueError,"环境"):
            self.approve("publish","ecs")


class AndroidSdk(unittest.TestCase):
    def test_oss_retry_reuses_identical_blob_and_refuses_stale_pointer(self):
        with tempfile.TemporaryDirectory() as tmp:
            artifact=Path(tmp)/"fixture.apk"
            artifact.write_bytes(b"signed fixture")
            store=OssStore.__new__(OssStore)
            store.prefix,store.limit,store.missing="android",65536,KeyError
            bucket=store.bucket=Mock()
            data={"android/latest.json":b"base"}
            bucket.get_object.side_effect=lambda key:io.BytesIO(data[key])
            name="fixture.apk.bin"
            store.put_artifact(name,artifact)
            self.assertEqual(bucket.put_object_from_file.call_args.kwargs["headers"]["x-oss-forbid-overwrite"],"true")
            data["android/"+name]=artifact.read_bytes()
            store.put_artifact(name,artifact)
            self.assertEqual(bucket.put_object_from_file.call_count,1)
            data["android/"+name]=b"other bytes"
            with self.assertRaisesRegex(ValueError,"冲突"):
                store.put_artifact(name,artifact)
            with self.assertRaisesRegex(ValueError,"变化"):
                store.replace("latest.json",b"changed",b"new")
            bucket.put_object.assert_not_called()

    def test_disposable_manifest_zipalign_signer_certificate_and_version(self):
        sdk = Path(os.environ.get("ANDROID_SDK_ROOT",r"C:\AndroidToolchain\sdk"))
        java_home = Path(os.environ.get("JAVA_HOME",r"C:\AndroidToolchain\jdk17"))
        ext = ".exe" if os.name == "nt" else ""
        tool = next(iter(sorted(sdk.glob("build-tools/*/lib/apksigner.jar"),reverse=True)),None)
        platform = next(iter(sorted(sdk.glob("platforms/*/android.jar"),reverse=True)),None)
        if not (tool and platform and (java_home/"bin"/("java"+ext)).is_file()):
            self.skipTest("Android SDK/JDK fixture tools unavailable")
        binaries = {"apksigner":tool,"java":java_home/"bin"/("java"+ext),
                    **{n:tool.parents[1]/(n+ext) for n in ("aapt","zipalign")}}
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            secret=os.urandom(16).hex().encode()
            (root/"pw").write_bytes(secret+b"\n")
            key=rsa.generate_private_key(public_exponent=65537,key_size=2048)
            name=x509.Name([x509.NameAttribute(NameOID.COMMON_NAME,"Release fixture only")])
            today=datetime.datetime.now(datetime.timezone.utc)
            cert=(x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key())
                  .serial_number(1).not_valid_before(today-datetime.timedelta(days=1)).not_valid_after(
                      today+datetime.timedelta(days=1)).sign(key,hashes.SHA256()))
            (root/"test.p12").write_bytes(pkcs12.serialize_key_and_certificates(
                b"test",key,cert,None,serialization.BestAvailableEncryption(secret)))
            config={n:{"path":str(p),"sha256":file_hash(p)} for n,p in binaries.items()}
            config.update(certificate=cert.fingerprint(hashes.SHA256()).hex(),keystore=str(root/"test.p12"),
                          alias="test",store_password_file=str(root/"pw"),key_password_file=str(root/"pw"))
            (root/"AndroidManifest.xml").write_text('<manifest xmlns:android="http://schemas.android.com/apk/res/android" '
                'package="com.furina.classtools" android:versionName="99.0.0" android:versionCode="7">'
                '<uses-sdk android:minSdkVersion="26"/><application android:label="Fixture"/></manifest>')
            unsigned=root/"only-fixture.apk"
            command([str(binaries["aapt"]),"package","-M",str(root/"AndroidManifest.xml"),"-I",str(platform),"-F",str(unsigned)])
            signer=AndroidSigner(config)
            good={"version":"99.0.0","number":7}
            with self.assertRaisesRegex(ValueError,"入口"):
                signer.sign(unsigned,root/"missing-entry.apk",good)
            classes = root/"classes"
            classes.mkdir()
            sources = []
            for name in ("MainActivity","ClassToolsApp"):
                source = root/(name+".java")
                source.write_text("package com.furina.classtools; public class "+name+" {}")
                sources.append(str(source))
            command([str(java_home/"bin"/("javac"+ext)),"--release","8","-d",str(classes),*sources])
            command([str(binaries["java"]),"-cp",str(tool.with_name("d8.jar")),"com.android.tools.r8.D8",
                     "--min-api","26","--output",str(classes),*[str(p) for p in classes.rglob("*.class")]])
            with zipfile.ZipFile(unsigned,"a") as z:
                z.write(classes/"classes.dex","classes.dex")
            result=signer.sign(unsigned,root/"signed-fixture.apk",good)
            self.assertEqual(result["certificate"],config["certificate"])
            with self.assertRaisesRegex(ValueError,"编号"):
                signer.sign(unsigned,root/"wrong-version.apk",dict(good,number=8))
            with self.assertRaisesRegex(ValueError,"证书"):
                AndroidSigner(dict(config,certificate="0"*64)).sign(unsigned,root/"wrong-cert.apk",good)


class PublicReadback(unittest.TestCase):
    def test_manifest_retry_uses_a_fresh_direct_read_and_rejects_oversize_data(self):
        import urllib.error
        from channel_store import public_bytes
        url="https://fixture.invalid/android/latest.json"
        targets=[]
        def fetch(req, timeout):
            targets.append(req.full_url)
            if len(targets)==1:
                raise urllib.error.URLError("interrupted")
            stream=io.BytesIO(b"new")
            stream.status=200
            stream.geturl=lambda:req.full_url
            return stream
        opener=Mock(open=fetch)
        with patch("channel_store.urllib.request.build_opener",return_value=opener) as build, patch("channel_store.time.sleep"):
            self.assertEqual(public_bytes(url,3),b"new")
            self.assertEqual(build.call_args.args[0].proxies,{})
            with self.assertRaisesRegex(ValueError,"上限"): public_bytes(url,2)
        self.assertEqual(len(set(targets)),3)
        self.assertTrue(all(t.startswith(url+"?ct_read=") for t in targets))
