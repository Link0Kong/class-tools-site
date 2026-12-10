"""Build an offline update of an existing host for manually confirmed releases."""
import argparse
import hashlib
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from assemble import CSC, HERE, VM, MODULES, compile_cs
from sources import git
from upgrade import NUGET_PACKAGES
from gradle_cache import assemble_cache

def assemble(folder, retire_old_sdk=False, refresh_console_sources=False, channel_plan=None, preserve_platform_handoffs=False, gradle_modules=None):
    workspace=VM.parents[2]
    catalog=json.loads((VM/"projects.json").read_text("utf8"))
    remotes={}
    for name in sorted({src["repo"] for unit in catalog.values() for src in unit["sources"] if "paths" in src}):
        repo=workspace/name
        if not (repo/".git").exists(): continue
        if not {"origin","gitee"}.issubset(git(repo,"remote").splitlines()): continue
        urls=[git(repo,"remote","get-url",remote) for remote in ("origin","gitee")]
        if not all(re.fullmatch(r"https://"+re.escape(site)+r"/[\w.-]+/[\w.-]+",url)
                   for site,url in zip(("github.com","gitee.com"),urls)):
            raise ValueError("只支持已核实的 HTTPS 源码地址")
        remotes[name]={"branch":git(repo,"symbolic-ref","--short","HEAD"),"urls":urls}
    if refresh_console_sources and "service-console" not in remotes:
        raise ValueError("独立控制台源码需要已配置双远端的 Git 仓库")
    folder.mkdir(parents=True,exist_ok=True)
    if channel_plan and not gradle_modules:
        android = json.loads(channel_plan.read_bytes()).get("projects",{}).get("android",{})
        cache = android.get("tools",{}).get("build",{}).get("environment",{}).get("GRADLE_RO_DEP_CACHE")
        if cache:
            gradle_modules = Path(cache)/"modules-2"
    gradle_digest = assemble_cache(gradle_modules.resolve(),folder/"gradle-dependencies.zip") if gradle_modules else None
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
            if gradle_digest:
                z.write(HERE/"gradle_cache.py","gradle_cache.py")
                z.writestr("gradle.sha256",gradle_digest)
            if preserve_platform_handoffs:
                z.write(HERE/"check_handoffs.py","check_handoffs.py")
            if refresh_console_sources:
                z.write(VM/"client.py","desktop/client.py")
                cache = Path(os.environ.get("NUGET_PACKAGES") or Path.home()/".nuget/packages")
                for (package, version), expected in NUGET_PACKAGES.items():
                    name = f"{package}.{version}.nupkg"
                    data = (cache/package/version/name).read_bytes()
                    if hashlib.sha256(data).hexdigest() != expected:
                        raise ValueError("离线依赖摘要不符：" + name)
                    z.writestr("nuget/" + name, data)
            if channel_plan:
                z.write(HERE/"channel_setup.py", "channel_setup.py")
                z.write(HERE/"record_platform.py", "record_platform.py")
                z.write(channel_plan, "channel-plan.json")
            if retire_old_sdk:
                z.write(HERE/"retire_sdk.py","retire_sdk.py")
            z.writestr("inputs.json",json.dumps({"remotes":remotes,"refresh_console_sources":refresh_console_sources,
                                                 "preserve_platform_handoffs":preserve_platform_handoffs}))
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
    parser.add_argument("--preserve-platform-handoffs",action="store_true",help="逐份核验并保留已交付、仅待人工回执的平台候选")
    parser.add_argument("--gradle-modules",type=Path,help="将现用 Gradle modules-2 依赖缓存制成本机只读副本")
    parser.add_argument("--channel-plan",type=Path,help="经核验的本机渠道接入清单")
    args=parser.parse_args()
    print(assemble(args.folder.resolve(),args.retire_old_sdk,args.refresh_console_sources,args.channel_plan,args.preserve_platform_handoffs,args.gradle_modules))
