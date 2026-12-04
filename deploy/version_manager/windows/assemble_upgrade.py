"""Build an offline update of an existing host for manually confirmed releases."""
import argparse
import json
import re
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from assemble import CSC, HERE, VM, MODULES, compile_cs
from sources import git

def assemble(folder, retire_old_sdk=False, refresh_console_sources=False, channel_plan=None):
    workspace=VM.parents[2]
    catalog=json.loads((VM/"projects.json").read_text("utf8"))
    remotes={}
    for name in sorted({src["repo"] for unit in catalog.values() for src in unit["sources"] if "paths" in src}):
        repo=workspace/name
        if not (repo/".git").exists(): continue
        if not {"origin","gitee"}.issubset(git(repo,"remote").splitlines()): continue
        urls=[git(repo,"remote","get-url",remote) for remote in ("origin","gitee")]
        if not all(re.fullmatch(r"https://(?:github|gitee)\.com/[\w.-]+/[\w.-]+",u) for u in urls):
            raise ValueError("只支持已核实的 HTTPS 源码地址")
        remotes[name]={"branch":git(repo,"symbolic-ref","--short","HEAD"),"urls":urls}
    folder.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        stage=Path(tmp)
        manifest=stage/"elevated.manifest"
        manifest.write_text('<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0"><trustInfo xmlns="urn:schemas-microsoft-com:asm.v3"><security><requestedPrivileges><requestedExecutionLevel level="requireAdministrator" uiAccess="false"/></requestedPrivileges></security></trustInfo></assembly>',encoding="utf8")
        helper=stage/"ClassTools.Approval.exe"
        compile_cs(helper,[HERE/"Approval.cs"],["System.Windows.Forms","System.Web.Extensions"],manifest)
        archive=stage/"payload.zip"
        with ZipFile(archive,"w",ZIP_DEFLATED) as z:
            for module in MODULES: z.write(VM/(module+".py"),"modules/"+module+".py")
            z.write(helper,helper.name)
            z.write(VM/"projects.json","catalog.json")
            z.write(HERE/"upgrade.py","upgrade.py")
            z.write(HERE/"native-task.ps1","native-task.ps1")
            z.write(HERE/"check_native.py","check_native.py")
            if channel_plan:
                z.write(HERE/"channel_setup.py", "channel_setup.py")
                z.write(HERE/"record_platform.py", "record_platform.py")
                z.write(channel_plan, "channel-plan.json")
            if retire_old_sdk:
                z.write(HERE/"retire_sdk.py","retire_sdk.py")
            z.writestr("inputs.json",json.dumps({"remotes":remotes,"refresh_console_sources":refresh_console_sources}))
        exe=folder/"ClassTools.ManualReleaseSetup.exe"
        subprocess.run([str(CSC),"/nologo","/target:winexe","/platform:x64","/codepage:65001","/optimize+",
                        "/reference:System.Windows.Forms.dll","/reference:System.IO.Compression.FileSystem.dll",
                        "/win32manifest:"+str(manifest),"/resource:"+str(archive)+",host","/out:"+str(exe),
                        str(HERE/"Upgrade.cs"),str(HERE/"HostRecovery.cs"),str(HERE/"RetainedLedger.cs")],check=True)
    return exe
if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder",type=Path)
    parser.add_argument("--retire-old-sdk",action="store_true")
    parser.add_argument("--refresh-console-sources",action="store_true")
    parser.add_argument("--channel-plan",type=Path,help="经核验的本机渠道接入清单")
    args=parser.parse_args()
    print(assemble(args.folder.resolve(),args.retire_old_sdk,args.refresh_console_sources,args.channel_plan))
