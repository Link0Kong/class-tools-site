"""Verify the nested signed modules and the pack metadata of a Harmony APP delivery."""
import json
import tempfile
import zipfile
from pathlib import Path
from cryptography import x509
from cryptography.hazmat.primitives import hashes
from adapters import file_hash
from build_worker import pack, unpack
from managed_build import command, pinned


def verify_app(path, draft, profile):
    with tempfile.TemporaryDirectory(dir=path.parent) as tmp:
        work = Path(tmp)
        content = work/"app"
        unpack(path,content)
        manifest = json.loads((content/"pack.info").read_text("utf8"))
        app = manifest["summary"]["app"]
        if (app["bundleName"] != "com.furina.classtools" or app["version"] !=
                {"name":draft["version"],"code":draft["number"]}):
            raise ValueError("APP 包名或版本与快照不符")
        modules = sorted(p for p in content.rglob("*") if p.suffix.lower() in (".hap",".hsp"))
        expected = {p["name"].removesuffix(".hap").removesuffix(".hsp") for p in manifest["packages"]}
        if not modules or len(expected)!=len(modules) or expected != {m.stem for m in modules}:
            raise ValueError("APP 模块清单与实际内容不符")
        verifier = [pinned(profile["java"]), "-jar", pinned(profile["hap_sign_tool"]), "verify-app"]
        for i, module in enumerate(modules):
            with zipfile.ZipFile(module) as bundle:
                inner=json.loads(bundle.read("pack.info"))["summary"]["app"]
            if inner["bundleName"]!=app["bundleName"] or inner["version"]!=app["version"]:
                raise ValueError("APP 外层与受签模块的应用信息不一致")
            chain = work/("chain-"+str(i)+".cer")
            provision = work/("profile-"+str(i)+".p7b")
            command(verifier+["-inFile",str(module),"-outCertChain",str(chain),"-outProfile",str(provision)])
            data = chain.read_bytes()
            cert = (x509.load_pem_x509_certificates(data)[0] if b"-----BEGIN CERTIFICATE-----" in data
                    else x509.load_der_x509_certificate(data))
            if cert.fingerprint(hashes.SHA256()).hex() != profile["certificate"]:
                raise ValueError("Harmony 模块签名证书不符")
            if file_hash(provision) != profile["provision_sha256"]:
                raise ValueError("Harmony 签名授权描述文件不符")
        return {"certificate":profile["certificate"], "modules":sorted(expected)}


def sign_modules(source, destination, profile):
    # The SDK reads the store and key passwords interactively. Supply them on private stdin.
    passwords = b"".join(Path(profile[key]).read_bytes().rstrip(b"\r\n")+b"\n"
                         for key in ("store_password_file","key_password_file"))
    with tempfile.TemporaryDirectory(dir=destination.parent) as tmp:
        tree=Path(tmp)/"tree"
        unpack(source,tree)
        if file_hash(Path(profile["provision"]))!=profile["provision_sha256"]:
            raise ValueError("Harmony profile 摘要已改变")
        for module in sorted(tree.rglob("*")):
            if module.suffix.lower() not in (".hap",".hsp"):
                continue
            signed = Path(tmp)/("signed"+module.suffix)
            command([pinned(profile["java"]),"-jar",pinned(profile["hap_sign_tool"]),"sign-app","-mode","localSign",
                     "-signAlg","SHA256withECDSA","-keyAlias",profile["alias"],"-keystoreFile",profile["keystore"],
                     "-appCertFile",profile["app_cert"],"-profileFile",profile["provision"],"-compatibleVersion",
                     str(profile["compatible_api"]),"-pwdInputMode","1","-inFile",str(module),"-outFile",str(signed)],data=passwords)
            signed.replace(module)
        pack(tree,destination)
