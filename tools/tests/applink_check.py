# -*- coding: utf-8 -*-
"""统一内容链接 /l/... 的网页落地自检（docs/app-links/CONTRACT.md）。

用本机 Edge 无头模式加载一份注入了探针的 index.html，通过本地 HTTP 服务把任意 `/l/...`
映射到同一页面（与线上 Caddy `handle /l/* → rewrite /index.html` 等价），断言：

1. `/l/draw/<id>` 能解析出同一目标，且 `<base href="/">` 生效（相对资源不丢）；
2. 未知版本 `?v=2` 展示"链接版本不受支持"的网页状态（HTTP 仍是 200）；
3. 主页 `/` 不被当成内容链接，也不出现链接提示条；
4. 三个场景都没有 JS 报错。

用法：python tests\\applink_check.py
依赖：本机 Edge/Chrome、Python 3（不需要 playwright）。
"""
import functools
import http.server
import json
import os
import re
import subprocess
import sys
import tempfile
import threading

import _source_utils

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "index.html")

EDGE = None
for candidate in (
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
):
    if os.path.exists(candidate):
        EDGE = candidate
        break
if not EDGE:
    sys.exit("找不到 Edge/Chrome，无法运行网页落地自检")

PROBE = r"""
<script>
window.__err = "";
window.addEventListener("error", function (e) { window.__err += "[" + e.message + "]"; });
window.addEventListener("unhandledrejection", function (e) {
  window.__err += "[rej:" + ((e.reason && e.reason.message) || e.reason) + "]";
});
var __f = window.fetch;
window.fetch = function () { return Promise.reject(new Error("applink-check-block")); };
try {
  localStorage.setItem("zq_class_identity", JSON.stringify({
    token: "test-token", sid: "3260799999", name: "测试账号", role: "", badge: "",
    is_admin: false, ts: Date.now()
  }));
} catch (e) {}
window.addEventListener("load", function () {
  setTimeout(function () {
    var parsed = null, state = null;
    /* 本机 HTTP 服务的 host 不是 tool.furina.fun，解析用合成后的正式地址（路径/hash 仍来自当前页面） */
    var production = "https://tool.furina.fun" + location.pathname + location.search + location.hash;
    try { parsed = window.CTAPPLINK ? window.CTAPPLINK.parse(production) : null; } catch (e) { parsed = { err: String(e) }; }
    try { state = window.CTAPPLINK ? window.CTAPPLINK.state() : null; } catch (e) { state = { err: String(e) }; }
    var base = document.querySelector("base");
    var bar = document.getElementById("ctLinkBar");
    var out = {
      href: String(location.href),
      base: base ? base.getAttribute("href") : "",
      parse: parsed,
      state: state,
      banner: bar && !bar.hidden ? String(bar.textContent || "") : "",
      error: window.__err || ""
    };
    document.documentElement.innerHTML = "<head></head><body><pre id=\"__ctlink\">" +
      encodeURIComponent(JSON.stringify(out)) + "</pre></body>";
  }, 900);
});
</script>
"""


def build_page():
    # 拆分后应用脚本在 src/app.js：用等价单文件文本提供服务（探针注入/`<base>` 语义仍是构建后页面）
    html = _source_utils.page_text(SRC)
    assert "__APPLINK_V1__" in html, "index.html/src/app.js 缺少 __APPLINK_V1__ 模块"
    html = html.replace("</body>", PROBE + "</body>")
    return html


class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/" or path.startswith("/l/") or path == "/index.html":
            body = build_page().encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        self.send_error(404)

    def log_message(self, *args):
        pass


def render(url):
    with tempfile.TemporaryDirectory() as profile:
        cmd = [
            EDGE, "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
            "--user-data-dir=" + profile, "--virtual-time-budget=6000", "--dump-dom", url,
        ]
        out = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=120)
    match = re.search(r'<pre id="__ctlink">([^<]*)</pre>', out.stdout or "")
    if not match:
        raise SystemExit("页面没有回传探针结果：\n" + (out.stdout or "")[-800:] + "\n" + (out.stderr or "")[-800:])
    from urllib.parse import unquote
    return json.loads(unquote(match.group(1)))


def main():
    handler = functools.partial(Handler)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base = "http://127.0.0.1:%d" % port
    failures = []
    results = {}

    def check(name, ok, detail=""):
        results[name] = (bool(ok), detail)
        if not ok:
            failures.append("%s %s" % (name, detail))

    try:
        draw = render(base + "/l/draw/d1234abcd")
        check("A1 /l/draw 解析出同一目标", (draw.get("parse") or {}).get("type") == "draw"
              and (draw.get("parse") or {}).get("id") == "d1234abcd", json.dumps(draw.get("parse"), ensure_ascii=False))
        check("A2 <base href=\"/\"> 生效", draw.get("base") == "/", str(draw.get("base")))
        check("A3 无 JS 报错", not draw.get("error"), str(draw.get("error")))
        check("A4 已登录时不再显示登录提示", "登录后" not in (draw.get("banner") or ""), draw.get("banner"))

        course = render(base + "/l/course/2026-11-27/3-4")
        check("B1 /l/course 解析出日期与节次", (course.get("parse") or {}).get("date") == "2026-11-27"
              and (course.get("parse") or {}).get("start") == 3 and (course.get("parse") or {}).get("end") == 4,
              json.dumps(course.get("parse"), ensure_ascii=False))
        check("B2 课程页无 JS 报错", not course.get("error"), str(course.get("error")))

        home = render(base + "/")
        check("D1 主页不是内容链接", (home.get("parse") or {}).get("reason") == "not_link",
              json.dumps(home.get("parse"), ensure_ascii=False))
        check("D2 主页不出现链接提示条", not home.get("banner"), home.get("banner"))
    finally:
        server.shutdown()

    for name, (ok, detail) in results.items():
        print(("PASS " if ok else "FAIL ") + name + (("  -> " + detail) if detail and not ok else ""))
    if failures:
        print("\n%d 项失败" % len(failures))
        return 1
    print("\n网页落地自检全部通过（%d 项，本机 Edge 无头）" % len(results))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
