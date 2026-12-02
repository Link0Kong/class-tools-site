"""Offline signing tool for an administrator's separate workstation. No network or key generation."""
import argparse
import base64
import getpass
import hashlib
import json
import time
from pathlib import Path
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from ledger import canonical, digest

def inspect_request(package,authority):
    msg=package["message"]
    snapshot=package["snapshot"]
    if msg["authority"]!=authority or msg["snapshot"]!=digest(snapshot):
        raise ValueError("授权实例或快照摘要不匹配")
    if (msg["project"]!=snapshot["project"] or msg["version"]!=snapshot["draft"]["version"] or
        msg["channels"]!=snapshot["draft"]["channels"] or msg["action"] not in
        ("review","build","publish","verify_channel","cancel")):
        raise ValueError("请求与版本、渠道或操作不匹配")
    if not time.time()<msg["expires"]<=time.time()+600:
        raise ValueError("请求已过期或有效期超限")
    return msg

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("request",type=Path)
    parser.add_argument("output",type=Path)
    parser.add_argument("--authority",required=True)
    parser.add_argument("--signer",required=True)
    parser.add_argument("--encrypted-key",type=Path,required=True)
    parser.add_argument("--artifact",type=Path)
    args=parser.parse_args()
    package=json.loads(args.request.read_text("utf-8-sig"))
    msg=inspect_request(package,args.authority)
    print(json.dumps(package,ensure_ascii=False,indent=2))
    if args.artifact:
        with args.artifact.open("rb") as stream:
            if hashlib.file_digest(stream,"sha256").hexdigest()!=msg["artifact"]:
                raise ValueError("待签请求与管理员核对的产物不符")
    expected=msg["action"]+" "+msg["version"]
    if input("确认上述源码、说明与渠道后，输入 "+expected+"：").strip()!=expected:
        raise SystemExit("已取消")
    raw=args.encrypted_key.read_bytes()
    if not raw.startswith(b"-----BEGIN ENCRYPTED PRIVATE KEY-----"):
        raise ValueError("需使用管理员另行保管的加密 PKCS#8 Ed25519 私钥")
    password=getpass.getpass("管理员私钥口令：").encode("utf8")
    key=serialization.load_pem_private_key(raw,password=password)
    if not isinstance(key,Ed25519PrivateKey): raise ValueError("密钥算法不匹配")
    inspect_request(package,args.authority)
    signature=base64.b64encode(key.sign(canonical(msg).encode())).decode()
    with args.output.open("x",encoding="utf8") as out:
        out.write(canonical({"message":msg,"signer":args.signer,"signature":signature}))

if __name__=="__main__": main()
