"""Build a private, side-by-side Android test APK from an immutable Git export."""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import tempfile
import uuid
from pathlib import Path

from adapters import file_hash
from build_worker import android_gate, one, unpack
from sources import git

ROOT=Path(__file__).resolve().parents[3]

def build(sha=None):
    repo=ROOT/"android-class-tools"
    sha=sha or git(repo,"rev-parse","HEAD^{commit}")
    if not re.fullmatch("[0-9a-f]{40}",sha) or git(repo,"rev-parse","--verify",sha+"^{commit}")!=sha:
        raise ValueError("测试包需要有效的完整 Android 提交")
    toolchain=Path(os.environ.get("CT_TOOLCHAIN_ROOT") or "C:/AndroidToolchain")
    sdk=toolchain/"sdk"
    jdk=toolchain/"jdk"
    tools=max((p for p in (sdk/"build-tools").iterdir() if re.fullmatch(r"\d+\.\d+\.\d+",p.name)),
              key=lambda p:tuple(map(int,p.name.split("."))))
    gradle=toolchain/"gradle/gradle-9.9.0/bin/gradle.bat"
    env={**os.environ,"JAVA_HOME":str(jdk),"ANDROID_HOME":str(sdk),"ANDROID_SDK_ROOT":str(sdk)}
    output=ROOT/"releases/android/test"
    output.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="ct-android-") as tmp:
        work=Path(tmp)
        archive=work/"source.zip"
        subprocess.run(["git","-C",str(repo),"-c","core.autocrlf=false","archive","--format=zip",
                        "--output",str(archive),sha],check=True)
        src=work/"src"
        unpack(archive,src)
        gradle_file=src/"app/build.gradle.kts"
        original=gradle_file.read_text("utf8")
        gate=android_gate(original)
        # The reviewed development gate still applies to every production packaging task.
        rule="packageTasks.matches(it.name)"
        if rule not in gate: raise ValueError("测试构建配方与当前提交不匹配")
        if "assemble(Debug|Release)" in gate:
            debug_gate=gate.replace(rule,'('+rule+' && !it.name.contains("Debug", ignoreCase = true))')
            gradle_file.write_text(original.replace(gate,debug_gate,1),encoding="utf8")
        subprocess.run([str(gradle),"--offline","--console=plain","--no-configuration-cache",
                        "-Dorg.gradle.java.installations.paths="+str(toolchain/"jdk17"),
                        ":app:assembleDebug"],cwd=src,env=env,check=True,timeout=3000)
        apk=one((src/"app/build/outputs/apk/debug").glob("*.apk"))
        metadata=subprocess.check_output([str(tools/"aapt.exe"),"dump","badging",str(apk)],encoding="utf8")
        package=re.search(r"^package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'",metadata,re.M)
        if not package or package[1]!="com.furina.classtools.debug" or "application-debuggable" not in metadata:
            raise ValueError("输出不是可并排安装的 Debug 测试包")
        signature=subprocess.check_output([str(jdk/"bin/java.exe"),"-jar",str(tools/"lib/apksigner.jar"),"verify",
                                          "--verbose","--print-certs",str(apk)],encoding="utf8")
        cert={c.lower() for c in re.findall(r"^(?:Signer #\d+|V[\d.]+ Signer:) certificate SHA-256 digest: ([0-9a-fA-F]{64})\s*$",signature,re.M)}
        debug_home=Path(os.environ["ANDROID_USER_HOME"]) if os.environ.get("ANDROID_USER_HOME") else Path.home()/".android"
        public_cert=subprocess.check_output([str(jdk/"bin/keytool.exe"),"-exportcert","-keystore",str(debug_home/"debug.keystore"),
                                             "-storepass","android","-alias","androiddebugkey"])
        fingerprint=hashlib.sha256(public_cert).hexdigest()
        if cert!={fingerprint} or not re.search(r"^Number of signers: 1\s*$",signature,re.M):
            raise ValueError("签名与本机调试证书不匹配")
        with tempfile.TemporaryDirectory(dir=output) as staging:
            stage=Path(staging)/"verified"; stage.mkdir()
            name="classtools-debug-"+sha[:12]+".apk"
            shutil.copyfile(apk,stage/name)
            receipt={"project":"android","commit":sha,"variant":"debug","package":package[1],"versionCode":int(package[2]),
                     "versionName":package[3],"certificate":fingerprint,"sha256":file_hash(apk),"file":name,"published":False}
            if file_hash(stage/name)!=receipt["sha256"]: raise OSError("复制测试包时摘要发生变化")
            (stage/"build.json").write_text(json.dumps(receipt,ensure_ascii=False,indent=2),encoding="utf8")
            directory=output/(sha[:12]+"-"+uuid.uuid4().hex[:8])
            stage.rename(directory)
    return directory/name

def ensure(sha):
    import msvcrt
    if not re.fullmatch("[0-9a-f]{40}",sha): raise ValueError("Android 提交无效")
    folder=ROOT/"releases/android/test"
    folder.mkdir(parents=True,exist_ok=True)
    # A second registration for the same commit reuses the verified output.
    with (folder/(sha+".lock")).open("a+b") as lock:
        lock.seek(0)
        msvcrt.locking(lock.fileno(),msvcrt.LK_LOCK,1)
        for record in folder.glob(sha[:12]+"-*/build.json"):
            receipt=json.loads(record.read_text("utf8"))
            apk=record.parent/("classtools-debug-"+sha[:12]+".apk")
            if (receipt.get("commit")==sha and receipt.get("file")==apk.name and apk.is_file()
                    and file_hash(apk)==receipt.get("sha256")):
                return apk
        return build(sha)

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--commit")
    args=parser.parse_args()
    print(ensure(args.commit or git(ROOT/"android-class-tools","rev-parse","HEAD^{commit}")),flush=True)
