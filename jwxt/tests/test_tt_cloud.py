# -*- coding: utf-8 -*-
"""tests/test_tt_cloud.py — tt_cloud 发布/刷新逻辑单测（全部 mock，不联网、不读真实凭据）。

覆盖：
  * 缓存 token 未过期 → 不联网；
  * 缓存过期 → class_verify 刷新（_verify_admin 两个参数，回归 2026-11-30 TypeError）；
  * 身份缺失 → 明确的 PublishError，不拿占位身份去 class_verify；
  * 远端 401/403 → 重读/刷新 token 后重试，并把实际 token 返回给回读校验；
  * site_assets 行缺失（GET 返回 []）→ POST，401 后同样能刷新重试。

用法：
    python tests/test_tt_cloud.py
"""

import json
import os
import shutil
import sys
import tempfile
import time
import traceback

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)

import tt_cloud  # noqa: E402


class Patcher(object):
    """临时替换 tt_cloud 的模块属性，退出时恢复（不用 pytest fixture）。"""

    def __init__(self, **attrs):
        self.attrs = attrs
        self.old = {}

    def __enter__(self):
        for key, value in self.attrs.items():
            self.old[key] = getattr(tt_cloud, key)
            setattr(tt_cloud, key, value)
        return self

    def __exit__(self, *exc):
        for key, value in self.old.items():
            setattr(tt_cloud, key, value)
        return False


class TempToken(object):
    """临时 TOKEN_FILE（绝不碰 briefdesk\\secrets 下的真实缓存）。"""

    def __init__(self, token=None, exp=None):
        self.token = token
        self.exp = exp

    def __enter__(self):
        self.dir = tempfile.mkdtemp(prefix="tt_cloud_test_")
        self.path = os.path.join(self.dir, "class-token.json")
        if self.token is not None:
            self.write(self.token, self.exp if self.exp is not None else time.time() + 86400)
        return self

    def write(self, token, exp):
        with open(self.path, "w", encoding="utf-8") as fh:
            json.dump({"token": token, "exp": exp}, fh)

    def read(self):
        with open(self.path, "r", encoding="utf-8") as fh:
            return json.load(fh)

    def __exit__(self, *exc):
        shutil.rmtree(self.dir, ignore_errors=True)
        return False


def _forbid_network(*_a, **_k):
    raise AssertionError("不应发起网络请求")


# ---------------------------------------------------------------------------
# token 缓存 / 刷新
# ---------------------------------------------------------------------------

def test_get_token_uses_fresh_cache_without_network():
    with TempToken("cached-token", time.time() + 7200) as tmp:
        with Patcher(TOKEN_FILE=tmp.path, _cb_request=_forbid_network,
                     _verify_admin=_forbid_network):
            assert tt_cloud.get_token("base", "key") == "cached-token"
            assert tt_cloud._read_cached_token(3600) == "cached-token"


def test_get_token_refreshes_when_cache_expired():
    calls = []

    def fake_verify(base, key):
        calls.append((base, key))
        return "fresh-token"

    with TempToken("old-token", time.time() + 60) as tmp:
        with Patcher(TOKEN_FILE=tmp.path, _verify_admin=fake_verify):
            assert tt_cloud.get_token("base", "key") == "fresh-token"
    assert calls == [("base", "key")]


def test_get_token_force_prefers_token_rewritten_by_other_pipeline():
    """force=True 时若文件里的 token 已不是刚失败的那个，直接复用，不再 class_verify。"""
    with TempToken("new-token", time.time() + 86400) as tmp:
        with Patcher(TOKEN_FILE=tmp.path, _verify_admin=_forbid_network):
            got = tt_cloud.get_token("base", "key", force=True, stale_token="old-token")
    assert got == "new-token"


def test_get_token_force_refreshes_when_cache_still_stale():
    calls = []

    def fake_verify(base, key):
        calls.append((base, key))
        return "fresh-token"

    with TempToken("old-token", time.time() + 86400) as tmp:
        with Patcher(TOKEN_FILE=tmp.path, _verify_admin=fake_verify):
            got = tt_cloud.get_token("base", "key", force=True, stale_token="old-token")
    assert got == "fresh-token"
    assert calls == [("base", "key")]


def test_verify_admin_accepts_two_args_and_writes_cache():
    """回归：get_token 调用 _verify_admin(base, key)，签名不能再要求第三个参数。"""
    seen = {}

    def fake_request(base, key, path, body=None, method="GET", token=None, timeout=None):
        seen["path"] = path
        seen["body"] = body
        return 200, {"ok": True, "token": "issued-token"}, 5

    with TempToken() as tmp:
        with Patcher(TOKEN_FILE=tmp.path, _cb_request=fake_request,
                     _admin_identity=lambda: ("test-sid", "test-name")):
            token = tt_cloud._verify_admin("base", "key")
        saved = tmp.read()
    assert token == "issued-token"
    assert seen["path"] == "rpc/class_verify"
    assert seen["body"] == {"p_sid": "test-sid", "p_name": "test-name"}
    assert saved["token"] == "issued-token"
    assert saved["exp"] > time.time() + 86400 * 20


def test_verify_admin_requires_identity():
    """没有管理员身份时给出可操作的错误，而不是拿占位身份去换 token。"""
    with TempToken() as tmp:
        with Patcher(TOKEN_FILE=tmp.path, _cb_request=_forbid_network,
                     _admin_identity=lambda: ("", "")):
            try:
                tt_cloud._verify_admin("base", "key")
            except tt_cloud.PublishError as exc:
                assert "未配置管理员身份" in str(exc)
            else:
                raise AssertionError("expected PublishError")


# ---------------------------------------------------------------------------
# _upsert：401/403 后刷新并重试
# ---------------------------------------------------------------------------

ROW = {"id": "tt", "body": {"c": []}, "meta": {}}


def test_upsert_refreshes_after_401_on_read_and_patches():
    calls = []
    seen = {}

    def fake_request(base, key, path, body=None, method="GET", token=None, timeout=None):
        calls.append((method, path, token))
        if method == "GET":
            # 第一次读取被 RLS/网关拒绝；刷新后第二次拿到行
            return (403, None, 3) if token == "stale-token" else (200, [{"id": "tt"}], 4)
        if method == "PATCH":
            return 204, None, 5
        raise AssertionError("unexpected %s %s" % (method, path))

    def fake_get_token(base, key, force=False, stale_token=None):
        seen["force"] = force
        seen["stale"] = stale_token
        return "fresh-token"

    with Patcher(_cb_request=fake_request, get_token=fake_get_token):
        method, status, _ms, token = tt_cloud._upsert("base", "key", "stale-token", ROW)

    assert (method, status, token) == ("PATCH", 204, "fresh-token")
    assert seen == {"force": True, "stale": "stale-token"}
    assert calls[0] == ("GET", "site_assets?select=id,meta,updated_at&id=eq.tt", "stale-token")
    assert calls[1] == ("GET", "site_assets?select=id,meta,updated_at&id=eq.tt", "fresh-token")
    assert calls[2] == ("PATCH", "site_assets?id=eq.tt", "fresh-token")


def test_upsert_posts_when_row_missing_and_refreshes_after_401():
    posted = []

    def fake_request(base, key, path, body=None, method="GET", token=None, timeout=None):
        if method == "GET":
            return 200, [], 2
        if method == "POST":
            posted.append(token)
            return (401, None, 2) if token == "stale-token" else (201, None, 3)
        raise AssertionError("unexpected %s %s" % (method, path))

    with Patcher(_cb_request=fake_request,
                 get_token=lambda *a, **k: "fresh-token"):
        method, status, _ms, token = tt_cloud._upsert("base", "key", "stale-token", ROW)

    assert (method, status, token) == ("POST", 201, "fresh-token")
    assert posted == ["stale-token", "fresh-token"]


def test_upsert_raises_when_auth_keeps_failing():
    def fake_request(base, key, path, body=None, method="GET", token=None, timeout=None):
        if method == "GET":
            return 200, [], 2
        return 401, None, 2

    with Patcher(_cb_request=fake_request, get_token=lambda *a, **k: "fresh-token"):
        try:
            tt_cloud._upsert("base", "key", "stale-token", ROW)
        except tt_cloud.PublishError as exc:
            assert "401" in str(exc)
        else:
            raise AssertionError("expected PublishError")


# ---------------------------------------------------------------------------

def main():
    tests = [(name, fn) for name, fn in sorted(globals().items())
             if name.startswith("test_") and callable(fn)]
    failed = 0
    for name, fn in tests:
        try:
            fn()
            print("PASS  %s" % name)
        except Exception:
            failed += 1
            print("FAIL  %s" % name)
            traceback.print_exc()
    print("\n%d/%d passed" % (len(tests) - failed, len(tests)))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
