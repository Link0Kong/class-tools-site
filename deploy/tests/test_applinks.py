"""内容链接与平台关联文件检查（docs/app-links/CONTRACT.md）。

覆盖三类风险：
1. 关联文件内容错误（包名 / 证书指纹 / 鸿蒙 appIdentifier）——发布前拦下，不靠人工比对；
2. Caddy 路由覆盖错误（/l/ 接管、.well-known 直出、API/法律页不被劫持、无可疑占位符）；
3. 静态源里混入未完成的 iOS 关联文件（AASA 只能以模板形式存在）。
"""

import base64
import json
import re
import sys
from pathlib import Path

import pytest

DEPLOY = Path(__file__).resolve().parents[1]
WORKSPACE = DEPLOY.parents[1]
TOOLS = DEPLOY.parent / "tools"

sys.path.insert(0, str(DEPLOY))

import ecs_site  # noqa: E402

FINGERPRINT = re.compile(r"^([0-9A-F]{2}:){31}[0-9A-F]{2}$")


def load_json(path):
    with open(path, encoding="utf-8") as handle:
        return json.load(handle)


def android_application_id():
    text = (WORKSPACE / "android-class-tools" / "app" / "build.gradle.kts").read_text(encoding="utf-8")
    match = re.search(r'applicationId\s*=\s*"([^"]+)"', text)
    return match.group(1) if match else ""


def harmony_bundle_name():
    text = (WORKSPACE / "harmony-class-tools" / "AppScope" / "app.json5").read_text(encoding="utf-8")
    match = re.search(r'"bundleName"\s*:\s*"([^"]+)"', text)
    return match.group(1) if match else ""


def provision_profile():
    """从发布用 HarmonyAppProvision 里取 bundle-info（appIdentifier 的唯一真源）。"""
    path = WORKSPACE / "harmony-signing" / "classtools.p7b"
    if not path.exists():
        pytest.skip("本机没有 harmony-signing/classtools.p7b，跳过 appIdentifier 交叉核对")
    raw = path.read_bytes()
    start = raw.find(b'{"version-name"')
    if start < 0:
        pytest.skip("provision 文件里没有内嵌 profile JSON，跳过")
    depth = 0
    in_string = False
    escaped = False
    end = None
    for index in range(start, len(raw)):
        char = raw[index:index + 1]
        if in_string:
            if escaped:
                escaped = False
            elif char == b"\\":
                escaped = True
            elif char == b'"':
                in_string = False
            continue
        if char == b'"':
            in_string = True
        elif char == b"{":
            depth += 1
        elif char == b"}":
            depth -= 1
            if depth == 0:
                end = index + 1
                break
    assert end, "provision 文件里的 profile JSON 不完整"
    return json.loads(raw[start:end].decode("utf-8"))


# ---------------------------------------------------------------- Android


def test_assetlinks_matches_release_package_and_certificate():
    payload = load_json(TOOLS / ".well-known" / "assetlinks.json")
    assert isinstance(payload, list) and len(payload) == 1
    statement = payload[0]
    assert statement["relation"] == ["delegate_permission/common.handle_all_urls"]
    target = statement["target"]
    assert target["namespace"] == "android_app"
    assert target["package_name"] == "com.furina.classtools"
    assert target["package_name"] == android_application_id(), "关联包名与 app/build.gradle.kts 不一致"
    prints = target["sha256_cert_fingerprints"]
    assert len(prints) >= 1
    for fingerprint in prints:
        assert FINGERPRINT.match(fingerprint), "指纹必须是 32 组大写十六进制、冒号分隔的 SHA-256"
    # 来源：android-class-tools/key/release.jks（alias classtools）证书指纹，
    # 已用 apksigner 核对线上发布的 beta 包为同一证书。
    assert prints[0] == ("97:48:54:DF:1C:BE:D0:D2:F4:19:1A:3E:ED:0C:F9:46:5C:87:52:"
                         "D9:E1:89:5D:7F:D6:C0:BC:74:8B:EC:4A:1A")


# ---------------------------------------------------------------- HarmonyOS


def test_applinking_uses_provision_app_identifier():
    payload = load_json(TOOLS / ".well-known" / "applinking.json")
    apps = payload["applinking"]["apps"]
    assert isinstance(apps, list) and len(apps) == 1
    identifier = apps[0]["appIdentifier"]
    assert isinstance(identifier, str) and identifier
    assert identifier != harmony_bundle_name(), "appIdentifier 不是 bundleName（两者含义不同）"
    profile = provision_profile()
    bundle = profile.get("bundle-info") or {}
    assert bundle.get("bundle-name") == harmony_bundle_name()
    assert identifier == bundle.get("app-identifier"), "applinking.json 与签名 provision 的 app-identifier 不一致"


# ---------------------------------------------------------------- 静态源


def test_no_fake_apple_association_file_in_static_source():
    assert not (TOOLS / ".well-known" / "apple-app-site-association").exists(), (
        "没有 iOS 原生客户端时不得部署 AASA；模板见 docs/app-links/SETUP.md")
    assert not list(TOOLS.glob(".well-known/apple-app-site-association*"))


def test_index_html_exposes_the_shared_link_module():
    html = (TOOLS / "index.html").read_text(encoding="utf-8")
    assets = re.findall(r'<script\b[^>]*\bsrc="(assets/app-[0-9a-f]{8}\.js)"', html)
    scripts = "\n".join([html] + [(TOOLS / asset).read_text(encoding="utf-8") for asset in assets])
    assert scripts.count("/* __APPLINK_V1__ BEGIN") == 1
    assert scripts.count("/* __APPLINK_V1__ END */") == 1
    assert '<base href="/">' in html, "/l/ 路径下需要 <base href=\"/\"> 保持相对资源指向站点根"
    block = scripts.split("/* __APPLINK_V1__ BEGIN", 1)[1].split("/* __APPLINK_V1__ END */", 1)[0]
    assert "tool.furina.fun" in block
    assert "http://" not in block.replace("http://www.w3.org", ""), "内容链接只接受 https"


# ---------------------------------------------------------------- Caddy 路由


def test_caddy_has_link_and_association_routes():
    # _caddy_https() 同时含 tool.furina.fun 与 :80 两个站点块，因此切换块出现 2 次
    for label, config, blocks in (("http", ecs_site._caddy_http(), 1),
                                  ("https", ecs_site._caddy_https(), 2)):
        assert "__APP_LINK_ROUTES__" not in config, label + " 还剩占位符"
        assert config.count("handle /l/*") == blocks, label
        assert config.count("rewrite * /index.html") == blocks, label
        assert config.count("handle /.well-known/*") == blocks, label
        assert config.count('header /l/* Cache-Control "no-cache"') == blocks, label
        assert config.count('header /l/* X-Robots-Tag "noindex, nofollow"') == blocks, label


def test_link_routes_do_not_shadow_other_paths():
    config = ecs_site._caddy_https()
    block = config.split("tool.furina.fun {", 1)[1].split("\n}\n", 1)[0]
    link_at = block.index("handle /l/*")
    well_known_at = block.index("handle /.well-known/*")
    site_root_at = block.index("\thandle {\n\t\troot * /var/www/tool")
    assert link_at < site_root_at, "/l/ 必须在兜底 file_server 之前"
    assert well_known_at < site_root_at, ".well-known 不能被兜底 file_server 吞掉"
    # 非重叠前缀：既有业务路由必须原样保留（顺序与 /l/ 无关，只要求存在且不被替换）
    for guarded in ("handle /api/*", "handle /att/*", "handle /drop/*", "handle /pptfiles/*",
                    "handle /account/*", "handle /map/api/*",
                    "handle_path /v1/rdb/rest-next/*", "handle /board*"):
        assert block.count(guarded) == 1, guarded + " 必须保持独立匹配"
    # /l 精确路径跳首页，避免 /l 本身 404
    assert "handle /l {\n\t\tredir * / 302" in block


def test_apply_script_ships_association_files():
    script = ecs_site.build_apply_script(https=True)
    assert ".well-known/assetlinks.json" in script
    assert ".well-known/applinking.json" in script
    assert "install -d -m 0755 /var/www/tool/.well-known" in script
    assert "sha256sum /var/www/tool/index.html" in script


def test_sync_uploads_association_files():
    text = (DEPLOY / "sync_tools.py").read_text(encoding="utf-8")
    assert '".well-known/assetlinks.json"' in text
    assert '".well-known/applinking.json"' in text


# ---------------------------------------------------------------- 共享用例


def test_shared_cases_file_is_consistent():
    cases_path = WORKSPACE / "docs" / "app-links" / "cases.json"
    payload = load_json(cases_path)
    assert payload["origin"] == "https://tool.furina.fun"
    names = [item["name"] for item in payload["valid"] + payload["invalid"] + payload["legacy_web_only"]]
    assert len(names) == len(set(names)), "用例名称必须唯一"
    for item in payload["valid"]:
        assert item["url"].startswith("https://tool.furina.fun")
        assert "/l/" in item["url"]
    for item in payload["invalid"]:
        assert item.get("url") or item.get("build")
    for item in payload["legacy_web_only"]:
        assert item["url"].startswith("https://tool.furina.fun/#")
