# -*- coding: utf-8 -*-
"""拆分后源码读取工具（2026-11-30 web-01/02/03/19、cloud-08 收尾）。

index.html 现在是「首屏壳 + assets/app-<sha8>.css|js」，CSS/JS 源在 src/app.css /
src/app.js。旧测试/脚本按「单文件」形态对 index.html 做静态断言或注入（找
`})();</script>` 锚点、读 NOTICE_TPL_B64 / __DARK_THEME_BEGIN__ / var CB= 等），
本模块把构建产物重组成与拆分前等价的单文件文本——**只改读取位置，不改任何断言**。

- page_text(path=None)：index.html + 外链 CSS/JS 重新内联；若给定副本本身还是旧的
  单文件内联形态（无外链引用）则原样返回，方便 SPEC_CHECK=旧副本 的复盘用法。
- page_bytes(path=None)：同上，bytes。
- app_js() / app_css()：直接读 src 源文件。
- notice_tpl_b64(text=None)：按旧正则从 JS 源码取 NOTICE_TPL_B64。
- asset_refs(html=None)：index.html 里引用的哈希资源（assets/app-*.css|js）。
"""
import re
from pathlib import Path

TESTS = Path(__file__).resolve().parent
TOOLS = TESTS.parent
INDEX = TOOLS / "index.html"
APP_CSS = TOOLS / "src" / "app.css"
APP_JS = TOOLS / "src" / "app.js"

_CSS_REF = re.compile(r'<link[^>]+href="(assets/app-[0-9a-f]{8}\.css)"[^>]*>')
_JS_REF = re.compile(r'<script src="(assets/app-[0-9a-f]{8}\.js)"></script>')
_B64_RE = re.compile(r'var NOTICE_TPL_B64="([^"]*)"', re.S)


def _read(path):
    if path is None:
        return INDEX.read_text(encoding="utf-8")
    return Path(path).read_text(encoding="utf-8")


def page_text(path=None):
    """返回拆分前等价的单文件文本（HTML 内联 CSS/JS），供旧静态断言/注入继续使用。"""
    html = _read(path)
    has_css = bool(_CSS_REF.search(html))
    has_js = bool(_JS_REF.search(html))
    if not has_css and not has_js:
        return html  # 旧单文件副本，原样返回
    if has_css:
        html = _CSS_REF.sub(lambda m: "<style>" + app_css() + "</style>", html, count=1)
    if has_js:
        html = _JS_REF.sub(lambda m: "<script>" + app_js() + "</script>", html, count=1)
    return html


def page_bytes(path=None):
    return page_text(path).encode("utf-8")


def app_css():
    return APP_CSS.read_text(encoding="utf-8")


def app_js():
    import runpy
    return runpy.run_path(str(TOOLS / 'build_static_assets.py'))['app_script']().decode('utf-8')


def notice_tpl_b64(text=None):
    text = app_js() if text is None else text
    m = _B64_RE.search(text)
    return m.group(1) if m else None


def asset_refs(html=None):
    html = _read(None) if html is None else html
    return sorted(set(_CSS_REF.findall(html) + _JS_REF.findall(html)))


def import_error_text():
    return ("index.html 缺少 assets/app-<sha8> 外链引用，src/app.* 或构建产物缺失；"
            "先运行 python build_static_assets.py")
