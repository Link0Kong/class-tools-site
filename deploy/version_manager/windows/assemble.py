"""Assemble the Windows execution environment offline; this never installs or deploys a project."""
import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
HERE=Path(__file__).resolve().parent
VM=HERE.parent
sys.path.insert(0,str(VM))
from adapters import file_hash
from card_evidence import BASE,FILES,HEAD,SOURCE_ONLY
from ledger import canonical
from rehearse_cards import read_entry

INSTALL=Path(r"C:\Program Files\ClassTools Control\Release")
CSC=Path(r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe")
ARCHIVES={
    "python-3.13.12-embed-amd64.zip":"76f238f606250c87c6beac75dccd35ee99070a13490555936abb6cb64ecce3d0",
    "cffi-2.0.0-cp313-cp313-win_amd64.whl":"19f705ada2530c1167abacb171925dd886168931e0a7b78f5bffcae5c6b5be75",
    "cryptography-48.0.1-cp311-abi3-win_amd64.whl":"39489bfca54c7a1f6b297efcd8bc608ab92d16c4ca631b0cad4da46724588b24",
    "pycparser-3.0-py3-none-any.whl":"b727414169a36b7d524c1c3e31839a521725078d7b2ff038656844266160a992",
    "tzdata-2026.2-py2.py3-none-any.whl":"bbe9af844f658da81a5f95019480da3a89415801f6cc966806612cc7169bffe7"}
MODULES=("adapters apk_entries build_worker channel_store executor harmony_sign ledger lifecycle managed_build "
         "manager workspace platform_channels release_units service_channel sources windows_approval card_evidence card_cloud android_cloud collector_cloud manual_release delivery_inputs web_home_delivery native_build desktop_cloud").split()

def compile_cs(out, files, references, manifest=None):
    opts=["/nologo","/target:winexe","/platform:x64","/codepage:65001","/optimize+","/out:"+str(out)]
    if manifest: opts.append("/win32manifest:"+str(manifest))
    subprocess.run([str(CSC),*opts,*["/reference:"+r+".dll" for r in references],*map(str,files)],check=True)

def main(folder):
    registration=json.loads((VM/"projects.json").read_text("utf8"))["server"]
    with tempfile.TemporaryDirectory() as temp:
        root=Path(temp)/"host"; runtime=root/"runtime"; vm=root/"deploy/version_manager"
        vm.mkdir(parents=True)
        for name,sha in ARCHIVES.items():
            src=folder/"downloads"/name
            if file_hash(src)!=sha: raise ValueError("依赖摘要不一致 "+name)
            with ZipFile(src) as archive:
                archive.extractall(runtime if name.endswith(".zip") else runtime/"packages")
        (runtime/"python313._pth").write_text("python313.zip\n.\npackages\n../deploy/version_manager\n",encoding="ascii")
        for module in MODULES: shutil.copyfile(VM/(module+".py"),vm/(module+".py"))
        (vm/"projects.json").write_text(canonical({"server":registration}),encoding="utf8")
        (vm/"card-entry.json").write_text(canonical(read_entry()),encoding="utf8")
        sid=subprocess.check_output([r"C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe","-NoProfile","-Command",
            "[Security.Principal.WindowsIdentity]::GetCurrent().User.Value"],encoding="ascii").strip()
        if not re.fullmatch(r"S-1-5-21-(?:\d+-){3}\d+",sid): raise ValueError("需要明确的桌面操作员 SID")
        (vm/"operator.sid").write_text(sid,encoding="ascii")
        qa=vm/"qa"; qa.mkdir()
        evidence={"tested_commit":HEAD}
        for key,src in (("junit",folder/"card-tests.xml"),("replay",folder/"replay/supply.json")):
            shutil.copyfile(src,qa/src.name)
            evidence[key]={"path":str(INSTALL/"deploy/version_manager/qa"/src.name),"sha256":file_hash(src)}
        config={"files":{"web":list(FILES)},"source_only":{"web":SOURCE_ONLY},"card_evidence":evidence,"channels":{}}
        profile={"authority":"","clients":[],"workspace":str(INSTALL/"mirrors"),"windows_admin":{"projects":["server"],
                 "actions":["review","build","publish","verify_channel","cancel"],"channels":["ecs"]},
                 "baselines":{},"adapters":{"server":config}}
        (vm/"host-profile.json").write_text(canonical(profile),encoding="utf8")
        for source in registration["sources"]:
            repo=source["repo"]; sha=HEAD if repo=="web" else source["start"]
            mirror=folder/"mirror-input"/repo; objects=root/"objects"/repo
            objects.mkdir(parents=True)
            subprocess.run(["git","-C",str(mirror),"cat-file","-e",sha+"^{commit}"],check=True)
            shutil.copytree(mirror/"objects/pack",objects/"pack")
            shutil.copyfile(mirror/"shallow",objects/"shallow")
            (objects/"revision").write_text(sha,encoding="ascii")
        (root/"provision.ps1").write_text((HERE/"provision.ps1").read_text("utf8"),encoding="utf-8-sig")
        manifest=Path(temp)/"requireAdmin.manifest"
        manifest.write_text('<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0"><trustInfo xmlns="urn:schemas-microsoft-com:asm.v3"><security><requestedPrivileges><requestedExecutionLevel level="requireAdministrator" uiAccess="false"/></requestedPrivileges></security></trustInfo></assembly>',encoding="utf8")
        compile_cs(root/"ClassTools.Approval.exe",[HERE/"Approval.cs"],["System.Windows.Forms","System.Web.Extensions"],manifest)
        compile_cs(root/"ClassTools.Worker.exe",[HERE/"Worker.cs"],["System.ServiceProcess"])
        subprocess.run([str(runtime/"python.exe"),"-I","-B","-c",
            "import sqlite3,manager,windows_approval; from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey; from zoneinfo import ZoneInfo; assert ZoneInfo('Asia/Shanghai')"],check=True)
        payload=folder/"release-host.zip"
        with ZipFile(payload.with_suffix(".tmp"),"w",ZIP_DEFLATED) as z:
            for f in sorted(root.rglob("*")):
                if f.is_file(): z.write(f,f.relative_to(root).as_posix())
        payload.with_suffix(".tmp").replace(payload)
        pin=Path(temp)/"Payload.cs"
        pin.write_text('internal static class Payload { internal const string Hash="'+file_hash(payload)+'"; }',encoding="ascii")
        compile_cs(folder/"ClassTools.ReleaseSetup.exe",[HERE/"Setup.cs",HERE/"HostRecovery.cs",HERE/"RetainedLedger.cs",pin],
                   ["System.IO.Compression.FileSystem","System.Windows.Forms"],manifest)
        print(file_hash(folder/"ClassTools.ReleaseSetup.exe"))
if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder",type=Path)
    main(parser.parse_args().folder.resolve())
