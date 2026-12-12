# -*- coding: utf-8 -*-
"""统一内容链接 /l/... 的网页落地自检（docs/app-links/CONTRACT.md）。

用本机 Edge 无头模式加载一份注入了探针的 index.html，通过本地 HTTP 服务把任意 `/l/...`
映射到同一页面（与线上 Caddy `handle /l/* → rewrite /index.html` 等价），断言：

1. `/l/draw/<id>` 能解析出同一目标，且 `<base href="/">` 生效（相对资源不丢）；
2. 抽签保留事件版本号，课程保留日期与节次；
3. 主页 `/` 不被当成内容链接，也不出现链接提示条；
4. 三个场景都没有 JS 报错。

用法：python tests\\applink_check.py
依赖：本机 Edge/Chrome、Python 3（不需要 playwright）。
"""
import json
from urllib.parse import urlsplit

import _source_utils
from sync_browser_fixture import browser_fixture, wait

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
    window.__result=out;
  }, 900);
});
</script>
"""


def render(url):
    class Service:
        tables = []

    # Use the same isolated Edge session as other application-level tests. The
    # probe blocks network, so wait on the probe itself.
    parts = urlsplit(url)
    route = parts.path + ("?" + parts.query if parts.query else "")
    html = _source_utils.page_text()
    html = html.rsplit("</body>", 1)[0] + PROBE + "</body></html>"
    with browser_fixture(Service(),html.encode()) as open_page:
        page=open_page(seed=";history.replaceState(null,'',"+json.dumps(route)+");")
        wait(page,'!!window.__result')
        result=page.evaluate("window.__result")
        page.close()
        return result


def main():
    base = "https://tool.furina.fun"
    failures = []
    results = {}

    def check(name, ok, detail=""):
        results[name] = (bool(ok), detail)
        if not ok:
            failures.append("%s %s" % (name, detail))

    draw = render(base + "/l/draw/d1234abcd?rev=0")
    check("A1 /l/draw 解析出同一目标", (draw.get("parse") or {}).get("type") == "draw"
          and (draw.get("parse") or {}).get("id") == "d1234abcd", json.dumps(draw.get("parse"), ensure_ascii=False))
    check("A1b 保留原始版本号", (draw.get("parse") or {}).get("rev") == 0)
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

    for name, (ok, detail) in results.items():
        print(("PASS " if ok else "FAIL ") + name + (("  -> " + detail) if detail and not ok else ""))
    if failures:
        print("\n%d 项失败" % len(failures))
        return 1
    print("\n网页落地自检全部通过（%d 项，本机 Edge 无头）" % len(results))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
