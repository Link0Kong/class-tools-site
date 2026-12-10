# -*- coding: utf-8 -*-
"""
把 web\\tools 里的静态文件同步到独立 Bucket -> https://tool.furina.fun/

发布形态（2026-11-30 perf-audit web-01/02/03/19、cloud-08 拆分）：
  - index.html：首屏壳，短缓存（在线由 ECS/Caddy 覆盖为 must-revalidate + SWR）；
  - assets/app-<sha8>.css|js：由 tools/build_static_assets.py 从 src/ 生成的内容哈希资源，
    先传 assets、最后传 index.html，避免线上页面先引用到尚未上传的资源；
  - assets/ 下的既有图标（gongan.png / qr_tools.png）照旧上传；src/ 只是源文件，不上传。

用法：
    python G:\\ClassTools\\web\\deploy\\sync_tools.py              # 校验构建产物后全量同步
    python sync_tools.py --check                                  # 只做本地预检（不联网）
    python sync_tools.py index.html                               # 只同步指定文件
    python sync_tools.py --no-verify                              # 跳过构建产物预检（应急）

凭据：环境变量 ALIYUN_AK_ID / ALIYUN_AK_SECRET，或同目录 creds.env
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.abspath(os.path.join(HERE, "..", "tools"))
REGION = "oss-cn-hongkong"
BUCKET = "tool-furina-fun"
BASE = "https://tool.furina.fun/"

CTYPE = {".html": "text/html; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg",
         ".css": "text/css; charset=utf-8", ".js": "application/javascript; charset=utf-8",
         ".svg": "image/svg+xml", ".ico": "image/x-icon", ".json": "application/json; charset=utf-8",
         ".txt": "text/plain; charset=utf-8"}

# 与 tools/build_static_assets.py 的命名约定一致：内容哈希 → 可安全长缓存
HASHED_RE = re.compile(r"^assets/(?:app|remote)-[0-9a-f]{8}\.(?:css|js)$")
INDEX_REF_RE = re.compile(r"assets/(?:app|remote)-[0-9a-f]{8}\.(?:css|js)")


def load_creds():
    if os.environ.get("ALIYUN_AK_ID") and os.environ.get("ALIYUN_AK_SECRET"):
        return os.environ["ALIYUN_AK_ID"], os.environ["ALIYUN_AK_SECRET"]
    p = os.path.join(HERE, "creds.env")
    if os.path.exists(p):
        d = {}
        for line in open(p, encoding="utf-8"):
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                d[k.strip()] = v.strip()
        return d.get("ALIYUN_AK_ID"), d.get("ALIYUN_AK_SECRET")
    raise SystemExit("缺少凭据：请设置环境变量 ALIYUN_AK_ID / ALIYUN_AK_SECRET，或建 web/deploy/creds.env")


def cache_control(name):
    """内容哈希资源 1 年 immutable；其余（HTML/图标/JSON）交给 ECS/Caddy 的短缓存策略。"""
    return "public, max-age=31536000, immutable" if HASHED_RE.match(name) else "no-cache"


def local_asset_files():
    assets = os.path.join(SRC, "assets")
    if not os.path.isdir(assets):
        return []
    return ["assets/" + f for f in sorted(os.listdir(assets))
            if os.path.isfile(os.path.join(assets, f))]


def check_build():
    """本地预检：构建产物/引用是否与 src 一致，index.html 引用的哈希资源是否都已生成。"""
    index_path = os.path.join(SRC, "index.html")
    if not os.path.exists(index_path):
        raise SystemExit("缺少 %s" % index_path)
    build_script = os.path.join(SRC, "build_static_assets.py")
    if not os.path.exists(build_script):
        print("WARN 未找到 tools/build_static_assets.py，跳过构建产物检查")
        return
    sys.path.insert(0, SRC)
    try:
        import build_static_assets
        rc = build_static_assets.build(check_only=True)
    finally:
        sys.path.remove(SRC)
        sys.modules.pop("build_static_assets", None)
    if rc != 0:
        raise SystemExit("构建产物未通过 --check：先运行 python tools\\build_static_assets.py")
    files = local_asset_files()
    refs = sorted(set(INDEX_REF_RE.findall(open(index_path, encoding="utf-8").read())))
    missing = [r for r in refs if r not in files]
    if missing:
        raise SystemExit("index.html 引用的资源缺失：%s（先运行 build_static_assets.py）" % ", ".join(missing))
    print("预检通过：index.html 引用 %d 个哈希资源，全部已生成" % len(refs))


def main():
    argv = sys.argv[1:]
    flags = set(a for a in argv if a.startswith("--"))
    if "--check" not in flags and [a for a in argv if not a.startswith("--")] != ["tt.json"]:
        from release_gate import deny
        deny("sync_tools")
    only = [a for a in argv if not a.startswith("--")]
    unknown = flags - {"--check", "--no-verify"}
    if unknown:
        raise SystemExit("未知参数：%s（支持 --check / --no-verify / 文件名）" % ", ".join(sorted(unknown)))

    if not flags & {"--check", "--no-verify"}:
        check_build()
    elif "--check" in flags:
        check_build()
        print("本地预检完成（--check 不联网）。")
        return

    import oss2
    ak, sk = load_creds()
    if not ak or not sk:
        raise SystemExit("凭据为空：检查 ALIYUN_AK_ID / ALIYUN_AK_SECRET")
    bucket = oss2.Bucket(oss2.Auth(ak, sk), "https://%s.aliyuncs.com" % REGION, BUCKET)

    # 顺序很重要：assets 先上传，index.html 最后上传，缩短「页面已引用新资源但资源未就绪」的窗口。
    files = local_asset_files()
    # 平台关联文件（docs/app-links/CONTRACT.md）：必须由 https://tool.furina.fun 直接返回
    files += [".well-known/assetlinks.json", ".well-known/applinking.json"]
    files.append("robots.txt")
    # 教务课表同步产物（jwxt/sync.py 生成，同源 fetch 读取）
    if os.path.exists(os.path.join(SRC, "tt.json")):
        files.append("tt.json")
    files.append("index.html")

    for name in files:
        name = name.replace("\\", "/")
        if only and name not in only:
            continue
        path = os.path.join(SRC, name.replace("/", os.sep))
        if not os.path.exists(path):
            print("跳过(不存在):", name)
            continue
        ext = os.path.splitext(name)[1].lower()
        bucket.put_object_from_file(name, path, headers={
            "Content-Type": CTYPE.get(ext, "application/octet-stream"),
            "Cache-Control": cache_control(name)})
        print("已同步 %-22s %8d bytes (%s) -> %s%s"
              % (name, os.path.getsize(path), cache_control(name), BASE, name))
    print("完成。线上地址：%s" % BASE)


if __name__ == "__main__":
    main()
