# -*- coding: utf-8 -*-
"""失效登录票自动回身份页回归（2026-12-08）。

背景：线上安卓 Chrome 的 class token 失效后，页面凭本机 `zq_class_identity` 直接进班
（29 天内不再校验），随后所有读接口返回空/401，只反复提示「班级名单获取失败，稍后重试」/
「通知加载失败」，用户回不到身份页。修复后：

  A. 启动复核 auth_ok=false → 清本机身份、刷新回身份页，提示「登录已失效，请重新验证」；
  B. 启动复核网络失败（离线）→ 不踢人，仍用本机缓存进入班级；
  C. 启动复核 auth_ok=true → 正常留在班级；
  D. 启动时正常、之后读接口 401 且 auth_ok=false（非启动路径）→ 同样回身份页。

做法：本地 HTTP + headless Edge/CDP（`_qa_v2/_cdp.py`），页面内 fetch 全部 mock，
只注入官方测试身份（3260799999 / 测试账号）；不联网、不写云端、不改产品数据。
运行：cd web/tools && python tests\\v2_session_expired_check.py
退出码 0 = 全绿。
"""
import functools
import http.server
import json
import os
import sys
import tempfile
import threading
import time

import _source_utils
from _qa_v2._cdp import Browser

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

SID = "3260799999"
NAME = "测试账号"
RESULTS = []


def T(name, ok, note=""):
    RESULTS.append((bool(ok), name, str(note)))
    print(("[PASS] " if ok else "[FAIL] ") + name + ((" | " + note) if note else ""))


MOCK = r"""(function(){
  var MODE="__MODE__";
  try{
    if(!sessionStorage.getItem("__ct_sess_seed")){
      localStorage.setItem("zq_class_identity",JSON.stringify({token:"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
        sid:"__SID__",name:"__NAME__",role:"",badge:"",is_admin:false,ts:Date.now()}));
      localStorage.removeItem("zq_auto_nt_done");
      sessionStorage.setItem("__ct_sess_seed","1");
    }
    if(window===window.top){
      window.__loads=Number(sessionStorage.getItem("__ct_loads")||0)+1;
      sessionStorage.setItem("__ct_loads",String(window.__loads));
    }
  }catch(e){}
  window.__phase="boot";
  var real=window.fetch.bind(window);
  function res(body,status){
    return Promise.resolve(new Response(body,{status:status||200,headers:{"Content-Type":"application/json"}}));
  }
  window.fetch=function(u,o){
    var s=String((u&&u.url!==undefined)?u.url:u);
    if(s.indexOf("/v1/rdb/rest/")<0)return real(u,o);
    if(s.indexOf("/v1/rdb/rest/rpc/auth_ok")>=0){
      if(MODE==="offline")return Promise.reject(new TypeError("Failed to fetch"));
      if(MODE==="auth_false")return res("false");
      if(MODE==="read_401")return res(window.__phase==="later"?"false":"true");
      return res("true");
    }
    if(MODE==="read_401"&&window.__phase==="later")return res("[]",401);
    return res("[]",200);
  };
})();"""


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start_server(folder):
    handler = functools.partial(QuietHandler, directory=folder)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def gate_state(page):
    return page.evaluate(
        "({locked:document.body.classList.contains('id-locked'),"
        "gate:(function(){var g=document.querySelector('#idgate');if(!g)return '';"
        "return getComputedStyle(g).display;})(),"
        "err:((document.querySelector('#igErr')||{}).textContent||''),"
        "auth:(function(){try{var a=__qrLogin.auth();return {ready:a.ready,sid:a.sid};}catch(e){return null;}})(),"
        "stored:(function(){try{return !!localStorage.getItem('zq_class_identity');}catch(e){return null;}})(),"
        "loads:(window.__loads||1)})")


def run_case(folder, url, mode, check):
    page = None
    browser = Browser(window=(390, 844))
    try:
        page = browser.new_page("about:blank")
        page.set_device(390, 844, dpr=3.0, mobile=True, touch=True)
        page.set_mobile_ua(390)
        page.add_init_script(MOCK.replace("__MODE__", mode).replace("__SID__", SID).replace("__NAME__", NAME),
                             run_immediately=False)
        page.navigate(url)
        page.wait_load(30)
        time.sleep(1.2)
        check(page)
    finally:
        try:
            if page:
                page.close()
        finally:
            browser.close()


def main():
    with tempfile.TemporaryDirectory() as folder:
        with open(os.path.join(folder, "index.html"), "w", encoding="utf-8", newline="") as fh:
            fh.write(_source_utils.page_text())
        server = start_server(folder)
        url = "http://127.0.0.1:%d/" % server.server_port
        try:
            # A. 启动复核 false → 回身份页
            def case_a(page):
                page.wait_for("(function(){return (document.querySelector('#igErr')||{}).textContent"
                              ".indexOf('登录已失效')>=0;})()", 25)
                st = gate_state(page)
                T("A 启动复核 auth_ok=false 回身份页", st["locked"] and st["gate"] != "none", st["gate"])
                T("A 提示登录已失效", "登录已失效" in st["err"], st["err"])
                T("A 本机身份已清除", st["stored"] is False, str(st["stored"]))
                T("A 已完成一次刷新", st["loads"] >= 2, str(st["loads"]))
                T("A 身份页未登录", not (st["auth"] and st["auth"]["ready"]), json.dumps(st["auth"], ensure_ascii=False))

            # B. 启动复核网络失败 → 保留离线缓存
            def case_b(page):
                time.sleep(2.5)
                st = gate_state(page)
                T("B 网络失败不踢人（留在班级）", not st["locked"] and st["auth"] and st["auth"]["ready"],
                  json.dumps(st["auth"], ensure_ascii=False))
                T("B 不误报登录失效", "登录已失效" not in st["err"], st["err"])
                T("B 未触发刷新", st["loads"] == 1, str(st["loads"]))

            # C. 启动复核 true → 正常
            def case_c(page):
                time.sleep(1.5)
                st = gate_state(page)
                T("C 有效会话正常进班", not st["locked"] and st["auth"] and st["auth"]["ready"],
                  json.dumps(st["auth"], ensure_ascii=False))
                T("C 无失效提示", "登录已失效" not in st["err"], st["err"])

            # D. 启动正常，之后读接口 401 + auth_ok=false → 回身份页
            def case_d(page):
                time.sleep(1.5)
                st = gate_state(page)
                T("D 启动阶段正常进班", bool(st["auth"] and st["auth"]["ready"] and not st["locked"]),
                  json.dumps(st["auth"]))
                page.evaluate("window.__phase='later'")
                page.evaluate("(function(){var b=document.querySelector('#tabsBar [data-tab=\"nt\"]');"
                              "if(b)b.click();return !!b;})()")
                page.wait_for("(function(){return (document.querySelector('#igErr')||{}).textContent"
                              ".indexOf('登录已失效')>=0;})()", 25)
                st = gate_state(page)
                T("D 读接口 401 后回身份页", st["locked"] and st["gate"] != "none", st["gate"])
                T("D 提示登录已失效", "登录已失效" in st["err"], st["err"])
                T("D 身份已清除", st["stored"] is False, str(st["stored"]))

            run_case(folder, url, "auth_false", case_a)
            run_case(folder, url, "offline", case_b)
            run_case(folder, url, "auth_true", case_c)
            run_case(folder, url, "read_401", case_d)
        finally:
            server.shutdown()

    passed = sum(1 for ok, _, _ in RESULTS if ok)
    print("=" * 72)
    print("v2_session_expired_check: %d 项，PASS %d，FAIL %d" % (len(RESULTS), passed, len(RESULTS) - passed))
    print("=" * 72)
    return 0 if passed == len(RESULTS) else 1


if __name__ == "__main__":
    raise SystemExit(main())
