"""Sign and verify Harmony APP archives and locally distributed modules."""
import json
import shutil
import tempfile
import zipfile
from pathlib import Path
from cryptography import x509
from cryptography.hazmat.primitives import hashes
from adapters import file_hash
from build_worker import pack, unpack
from managed_build import command, pinned


SIGNER_MAIN = """import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import com.ohos.hapsigntool.HapSignTool;

class ClassToolsHapSigner {
    public static void main(String[] args) throws Exception {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
        String store = input.readLine();
        String key = input.readLine();
        if (store == null || key == null) throw new IOException("Missing signing input");
        String[] options = Arrays.copyOf(args, args.length + 4);
        options[args.length] = "-keystorePwd";
        options[args.length + 1] = store;
        options[args.length + 2] = "-keyPwd";
        options[args.length + 3] = key;
        HapSignTool.main(options);
    }
}
"""


def verify_app(path, draft, profile, *, local_modules=True):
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
        for module in modules:
            with zipfile.ZipFile(module) as bundle:
                inner=json.loads(bundle.read("pack.info"))["summary"]["app"]
            if inner["bundleName"]!=app["bundleName"] or inner["version"]!=app["version"]:
                raise ValueError("APP 外层与受签模块的应用信息不一致")
        archive = path
        if path.suffix.lower() != ".app":
            archive = work/"candidate.app"
            shutil.copyfile(path, archive)
        verifier = [pinned(profile["java"]), "-jar", pinned(profile["hap_sign_tool"]), "verify-app"]
        signed_files = [archive, *modules] if local_modules else [archive]
        for i, signed in enumerate(signed_files):
            chain = work/("chain-"+str(i)+".cer")
            provision = work/("profile-"+str(i)+".p7b")
            command(verifier+["-inFile",str(signed),"-outCertChain",str(chain),"-outProfile",str(provision)])
            data = chain.read_bytes()
            cert = (x509.load_pem_x509_certificates(data)[0] if b"-----BEGIN CERTIFICATE-----" in data
                    else x509.load_der_x509_certificate(data))
            if cert.fingerprint(hashes.SHA256()).hex() != profile["certificate"]:
                raise ValueError("Harmony 签名证书不符")
            if file_hash(provision) != profile["provision_sha256"]:
                raise ValueError("Harmony 签名授权描述文件不符")
        return {"certificate":profile["certificate"], "modules":sorted(expected),
                "app_signature":True, "module_signatures":local_modules}


def sign_app(source, destination, profile, *, local_modules=True):
    # A Windows service has no Java console. Pass passwords to the SDK inside its JVM.
    passwords = b"".join(Path(profile[key]).read_bytes().rstrip(b"\r\n")+b"\n"
                         for key in ("store_password_file","key_password_file"))
    if file_hash(Path(profile["provision"])) != profile["provision_sha256"]:
        raise ValueError("Harmony profile 摘要已改变")
    with tempfile.TemporaryDirectory(dir=destination.parent) as tmp:
        work = Path(tmp)
        launcher = work/"ClassToolsHapSigner.java"
        launcher.write_text(SIGNER_MAIN, encoding="utf8")
        signer = [pinned(profile["java"]),"-cp",pinned(profile["hap_sign_tool"]),str(launcher),"sign-app",
                  "-mode","localSign","-signAlg","SHA256withECDSA","-keyAlias",profile["alias"],
                  "-keystoreFile",profile["keystore"],"-appCertFile",profile["app_cert"],"-profileFile",
                  profile["provision"],"-compatibleVersion",str(profile["compatible_api"])]
        package = source
        if local_modules:
            tree = work/"tree"
            unpack(source,tree)
            for module in sorted(p for p in tree.rglob("*") if p.suffix.lower() in (".hap",".hsp")):
                signed = work/("signed"+module.suffix)
                command([*signer,"-inFile",str(module),"-outFile",str(signed)],data=passwords)
                signed.replace(module)
            package = work/"with-modules.app"
            pack(tree,package)
        # For a store-only upload the original Hvigor package is signed as a whole.
        signed_app = work/"signed.app"
        command([*signer,"-inFile",str(package),"-outFile",str(signed_app)],data=passwords)
        signed_app.replace(destination)
