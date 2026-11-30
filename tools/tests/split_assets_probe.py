# -*- coding: utf-8 -*-
"""拆分后静态资源探针（web-01/02/03/19、cloud-08）。

验证 `tools/build_static_assets.py` 拆分后的交付形态：
  1) HTTP：index.html 正常加载带哈希的 assets/app-*.css|js；0 JS 报错；
     tab 切换 / 抽签 / 通知 / 设置 四类关键交互可用；记录首屏传输体积。
  2) file://：双击 index.html 直接打开时，`<base href="/">` 被本机修正脚本移除，
     assets 按同目录解析加载成功，且应用脚本已执行（与旧单文件页对比一致性）。

用法（在 web/tools 下）：
    python tests\\split_assets_probe.py
    python tests\\split_assets_probe.py --file-baseline <旧单文件 index.html>   # 对比 file:// 行为
"""
import argparse
import functools
import gzip
import html as html_mod
import json
import os
import re
import subprocess
import sys
import threading
import http.server
import socketserver
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, "index.html")
PORT = 8912
REPORT = os.path.join(ROOT, "_report_%d.txt" % PORT)
HTTP_PREVIEW = os.path.join(ROOT, "_split_probe_http.html")
FILE_PREVIEW = os.path.join(ROOT, "_split_probe_file.html")

EDGE = None
for p in [r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
          r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"]:
    if os.path.exists(p):
        EDGE = p
        break
if not EDGE:
    sys.exit("找不到 Edge")

SEED = {
    "names": "张伟\n王芳\n李娜\n刘洋",
    "termStart": "2026-08-31",
    "course": [{"name": "高等数学", "teacher": "王老师", "room": "A301", "day": 0,
                "start": 1, "end": 2, "weeks": "1-16", "parity": "all"}],
    "homework": [{"subject": "英语", "content": "Unit 3 练习", "due": "长期",
                  "date": "2099-01-01", "done": False}],
    "notices": [{"title": "班会通知", "body": "周五 19:00 A301", "pin": True,
                 "imp": True, "ts": 1759900000000}],
    "draw": {"start": 1, "end": 50, "count": 10, "dup": False, "excl": "", "sort": "desc"},
    "group": {"source": "prev", "names": "", "mode": "groups", "n": 4, "shuffle": False},
}

# 假身份 + 旧数据结构 + 屏蔽云/课表外网请求（测试身份守卫：只用测试身份）
SEED_JS = (
    'try{localStorage.setItem("zq_tools_v2",JSON.stringify(%s));'
    'localStorage.setItem("zq_class_identity",JSON.stringify({token:"test-token",sid:"3260799999",'
    'name:"测试账号",role:"",badge:"",is_admin:false,ts:Date.now()}));}catch(e){}'
    'window.__err="";window.addEventListener("error",function(e){window.__err+="["+e.message+"]";});'
    'window.addEventListener("unhandledrejection",function(e){'
    'window.__err+="[rej:"+(e.reason&&e.reason.message||e.reason)+"]";});'
    'var _f=window.fetch;window.fetch=function(u,o){var s=String(u);'
    'if(s.indexOf("tcloudbasegateway")>=0||s.indexOf("tt.json")>=0)'
    'return Promise.reject(new Error("test-block"));return _f.apply(this,arguments);};'
    % json.dumps(SEED, ensure_ascii=False))

HTTP_PROBE_JS = r"""
window.addEventListener("load",function(){setTimeout(function(){
  var log=[];
  function q(s){return document.querySelector(s);}
  function click(s){var e=q(s);if(!e){log.push("MISS:"+s);return false;}try{e.click();}catch(x){log.push("CLICKERR:"+s+":"+x.message);}return true;}
  click("[data-tab='draw']"); click("#aRun");
  var cells=document.querySelectorAll("#aOut .rcell").length;
  var tabCount=document.querySelectorAll("#tabsBar button[data-tab]").length;
  click("[data-tab='hw']");
  var hw=document.querySelectorAll("#hList .item").length;
  click("[data-tab='nt']");
  setTimeout(function(){
    var ntOn=!!(q("#s-nt")&&q("#s-nt").classList.contains("on"));
    var prog=null;try{prog=typeof window.__NT_PROGRESS==="function"?window.__NT_PROGRESS():null;}catch(e){}
    var ntHost=q("#noticeHost")?q("#noticeHost").innerHTML.length:0;
    click("[data-tab='all']");
    click("[data-open='settings']");
    var setEl=q("#s-settings");
    var setOn=!!(setEl&&setEl.classList.contains("on"));
    var setBtn=!!q("#setAppearanceBtn");
    var res=[].slice.call(performance.getEntriesByType("resource")).filter(function(r){
      return /assets\/app-[0-9a-f]{8}\.(css|js)$/.test(r.name);});
    var nav=performance.getEntriesByType("navigation")[0]||{};
    var base=q("base");
    var jsOk=(typeof window.APPEARANCE==="object")&&(typeof window.__NT_PROGRESS==="function");
    var out={log:log,err:window.__err||"",cells:cells,tabCount:tabCount,hw:hw,ntOn:ntOn,
      ntProg:prog,ntHost:ntHost,setOn:setOn,setBtn:setBtn,
      base:base?base.getAttribute("href"):"(removed)",
      cssVar:(getComputedStyle(document.documentElement).getPropertyValue("--bg")||"").trim(),
      cssSheet:!!((q("link[rel=stylesheet]")||{}).sheet),
      jsOk:jsOk,
      assets:res.map(function(r){return {n:r.name.split("/").pop(),decoded:r.decodedBodySize};}),
      docDecoded:nav.decodedBodySize||0, body:document.body.className,
      pending:document.body.classList.contains("auth-pending")};
    var d=document.createElement("div");d.id="PROBE";d.textContent=JSON.stringify(out);
    document.body.appendChild(d);
    try{fetch("/_report",{method:"POST",body:d.textContent});}catch(e){}
  },500);
},700);});
"""

FILE_PROBE_JS = r"""
window.__err="";window.addEventListener("error",function(e){window.__err+="["+e.message+"]";});
window.addEventListener("unhandledrejection",function(e){window.__err+="[rej:"+(e.reason&&e.reason.message||e.reason)+"]";});
window.addEventListener("load",function(){setTimeout(function(){
  var link=document.querySelector('link[rel="stylesheet"]');
  var base=document.querySelector("base");
  var out={err:window.__err||"",
    base:base?base.getAttribute("href"):"(removed)",
    cssSheet:!!(link&&link.sheet),
    cssVar:(getComputedStyle(document.documentElement).getPropertyValue("--bg")||"").trim(),
    jsOk:(typeof window.APPEARANCE==="object")&&(typeof window.__NT_PROGRESS==="function"),
    body:document.body.className,
    pending:document.body.classList.contains("auth-pending")};
  var d=document.createElement("div");d.id="PROBE";d.textContent=JSON.stringify(out);
  document.body.appendChild(d);
},800);});
"""


class _Q(socketserver.TCPServer):
    allow_reuse_address = True


def _serve_http():
    class H(http.server.SimpleHTTPRequestHandler):
        def do_POST(self):
            n = int(self.headers.get("Content-Length", 0))
            open(REPORT, "wb").write(self.rfile.read(n))
            self.send_response(200)
            self.end_headers()

        def log_message(self, *a):
            pass

    handler = functools.partial(H, directory=ROOT)
    httpd = _Q(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def _edge(args, timeout=120):
    return subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--no-first-run",
                           "--no-default-browser-check", "--virtual-time-budget=6000"] + args,
                          capture_output=True, timeout=timeout)


def _write_preview(path, extra_head, extra_body):
    text = open(SRC, encoding="utf-8").read()
    text = text.replace("<head>", "<head><script>" + extra_head + "</script>", 1)
    text = text.replace("</body>", "<script>" + extra_body + "</script>\n</body>", 1)
    open(path, "w", encoding="utf-8", newline="").write(text)


def _read_report(timeout=45):
    for _ in range(int(timeout / 0.5)):
        if os.path.exists(REPORT):
            time.sleep(0.2)
            return open(REPORT, encoding="utf-8", errors="replace").read()
        time.sleep(0.5)
    return None


def http_probe():
    _write_preview(HTTP_PREVIEW, SEED_JS, HTTP_PROBE_JS)
    if os.path.exists(REPORT):
        os.remove(REPORT)
    httpd = _serve_http()
    checks = []
    try:
        _edge(["--window-size=492,940",
               "http://127.0.0.1:%d/%s#edit" % (PORT, os.path.basename(HTTP_PREVIEW))])
        raw = _read_report()
        if not raw:
            checks.append(("HTTP 探针上报", False, "NO_REPORT"))
            return checks, None
        data = json.loads(raw)
    finally:
        httpd.shutdown()
        for p in (HTTP_PREVIEW, REPORT):
            try:
                os.remove(p)
            except OSError:
                pass

    def ok(cond, name, detail=""):
        checks.append((name, bool(cond), str(detail)))

    ok(not data["err"], "0 JS 报错（error/unhandledrejection）", data["err"] or "(none)")
    ok(not [x for x in data["log"] if x.startswith(("MISS", "THROW", "CLICKERR"))],
       "交互步骤无缺失/异常", data["log"] or "(none)")
    ok(data["cells"] == 10, "抽签：点击 #aRun 产出 10 个结果格", "rcell=%s" % data["cells"])
    ok(data["tabCount"] >= 2, "顶栏 tab 正常渲染（JS 启动完成）", "tabs=%s" % data["tabCount"])
    ok(data["hw"] >= 1, "作业 tab：列表有数据", "items=%s" % data["hw"])
    ok(data["ntOn"] and data["ntProg"] is not None and data["ntHost"] > 0,
       "通知 tab：切换成功且 iframe/状态占位已渲染",
       "on=%s progress=%s hostHTML=%s" % (data["ntOn"], data["ntProg"] is not None, data["ntHost"]))
    ok(data["setOn"] and data["setBtn"], "设置页：切换可见且控件在场",
       "on=%s setAppearanceBtn=%s" % (data["setOn"], data["setBtn"]))
    ok(bool(data["cssVar"]), "外置 CSS 已生效（--bg 变量可读）", data["cssVar"][:24])
    ok(data["cssSheet"], "外置样式表加载成功（sheet 非空）", "")
    ok(data["base"] == "/", "HTTP 下保留 <base href=\"/\">（/l/... 路由可用）", data["base"])
    ok(data["jsOk"], "外置 JS 已执行（APPEARANCE/__NT_PROGRESS 探针可用）", "")
    ok(len(data["assets"]) == 2, "加载 2 个带哈希资源（css/js）",
       [a["n"] for a in data["assets"]])

    sizes = {"index": os.path.getsize(SRC),
             "css": os.path.getsize([os.path.join(ROOT, "assets", a["n"])
                                     for a in data["assets"] if a["n"].endswith(".css")][0])
             if any(a["n"].endswith(".css") for a in data["assets"]) else 0,
             "js": os.path.getsize([os.path.join(ROOT, "assets", a["n"])
                                    for a in data["assets"] if a["n"].endswith(".js")][0])
             if any(a["n"].endswith(".js") for a in data["assets"]) else 0}
    sizes["gzip"] = {}
    for k, fn in (("index", SRC), ("css", [os.path.join(ROOT, "assets", a["n"]) for a in data["assets"]
                                            if a["n"].endswith(".css")][0]),
                  ("js", [os.path.join(ROOT, "assets", a["n"]) for a in data["assets"]
                          if a["n"].endswith(".js")][0])):
        sizes["gzip"][k] = len(gzip.compress(open(fn, "rb").read(), 9))
    sizes["docDecoded"] = data["docDecoded"]
    sizes["assetDecoded"] = {a["n"]: a["decoded"] for a in data["assets"]}
    return checks, sizes


def _dump_dom(url):
    r = _edge(["--dump-dom", url])
    return r.stdout.decode("utf-8", "replace")


def _extract_probe_json(dom):
    m = re.search(r'<div id="PROBE">(.*?)</div>', dom, re.S)
    if not m:
        return None
    return json.loads(html_mod.unescape(m.group(1)))


def file_probe(baseline=None):
    checks = []
    _write_preview(FILE_PREVIEW, "", FILE_PROBE_JS)
    try:
        url = "file:///" + FILE_PREVIEW.replace("\\", "/").lstrip("/")
        data = _extract_probe_json(_dump_dom(url))
        if data is None:
            return [("file:// 探针上报", False, "NO_PROBE")], None
        checks.append(("file:// 移除 <base>，按同目录解析", data["base"] == "(removed)", data["base"]))
        checks.append(("file:// 外置 CSS 加载成功", data["cssSheet"] and bool(data["cssVar"]),
                       "cssVar=%r" % data["cssVar"][:24]))
        checks.append(("file:// 外置 JS 执行成功", data["jsOk"],
                       "APPEARANCE/__NT_PROGRESS 探针可用=%s" % data["jsOk"]))
        checks.append(("file:// 0 JS 报错", not data["err"], data["err"] or "(none)"))

        if baseline and os.path.exists(baseline):
            text = open(baseline, encoding="utf-8").read()
            bpath = os.path.join(tempfile.mkdtemp(prefix="w3_file_"), "_baseline.html")
            text = text.replace("</body>", "<script>" + FILE_PROBE_JS + "</script>\n</body>", 1)
            open(bpath, "w", encoding="utf-8", newline="").write(text)
            burl = "file:///" + bpath.replace("\\", "/").lstrip("/")
            bdata = _extract_probe_json(_dump_dom(burl))
            if bdata:
                same = (bdata["err"] == data["err"] and bdata["cssVar"] == data["cssVar"]
                        and bdata["jsOk"] == data["jsOk"]
                        and bdata["body"] == data["body"] and bdata["pending"] == data["pending"])
                checks.append(("file:// 与旧单文件版行为一致（JS/CSS/首帧标记）", same,
                               "baseline: %s" % json.dumps(
                                   {"err": bdata["err"], "body": bdata["body"],
                                    "pending": bdata["pending"], "jsOk": bdata["jsOk"]},
                                   ensure_ascii=False)))
    finally:
        try:
            os.remove(FILE_PREVIEW)
        except OSError:
            pass
    return checks, data


def main(argv=None):
    ap = argparse.ArgumentParser(description="拆分后静态资源探针")
    ap.add_argument("--file-baseline", help="旧单文件 index.html 路径，用于 file:// 行为对比")
    ns = ap.parse_args(argv)
    if not os.path.exists(SRC):
        print("缺少 index.html")
        return 1
    failed = 0
    checks, sizes = http_probe()
    print("== HTTP 探针（本地静态服务器 + 无头 Edge）==")
    for name, ok, detail in checks:
        print("%s %s%s" % ("PASS" if ok else "FAIL", name, ("  [%s]" % detail) if detail else ""))
        failed += 0 if ok else 1
    if sizes:
        print("首屏体积（raw / gzip-9）：index.html %d / %d B；CSS %d / %d B；JS %d / %d B"
              % (sizes["index"], sizes["gzip"]["index"], sizes["css"], sizes["gzip"]["css"],
                 sizes["js"], sizes["gzip"]["js"]))
        print("浏览器 decodedBodySize：document=%d，assets=%s"
              % (sizes["docDecoded"], json.dumps(sizes["assetDecoded"], ensure_ascii=False)))
    print()
    checks2, _ = file_probe(ns.file_baseline)
    print("== file:// 探针（直接双击打开）==")
    for name, ok, detail in checks2:
        print("%s %s%s" % ("PASS" if ok else "FAIL", name, ("  [%s]" % detail) if detail else ""))
        failed += 0 if ok else 1
    print()
    print("RESULT: %s（%d 项失败）" % ("PASS" if failed == 0 else "FAIL", failed))
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
