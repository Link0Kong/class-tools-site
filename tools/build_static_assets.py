# -*- coding: utf-8 -*-
"""把 tools/index.html 的内联 CSS/JS 外置为内容哈希静态资源（web-01/02/03/19、cloud-08）。

交付形态（不引入第三方依赖、不压缩、不编译）：
    index.html          仍是「双击即可打开」的唯一入口，首屏壳 + 两段小内联脚本（外观首帧、file:// 基址修正）
    src/app.css         CSS 源文件（人工维护）
    src/app.js          应用脚本源文件（人工维护）
    assets/app-<sha8>.css / assets/app-<sha8>.js
                        由 src 内容生成、入库的构建产物；名字只由 SHA-256 前 8 位决定

    index.html 里引用写成 `assets/app-<sha8>.css|js` 相对路径：
      - 线上（http/https）由 <base href="/"> 解析到站点根目录，/l/... 等无斜杠路由也正确；
      - 本机 file:// 打开时，head 内联脚本会移除 <base>，相对路径按本页目录解析，保持离线可打开。

用法（在 web/tools 下，仓内 Python 3）：
    python build_static_assets.py             # 构建：src -> assets/app-<hash>.* 并回写 index.html 引用
    python build_static_assets.py --check     # 幂等校验：产物/引用过期则退出码 1（CI/发布前用）
    python build_static_assets.py --extract   # 一次性引导：把 index.html 内联 <style>/大 <script> 抽到 src/
    python build_static_assets.py --clean     # 删除 assets/ 下已不被引用的 app-* 旧哈希产物

发布链路：deploy/sync_tools.py 上传 tools/assets/**（src/ 不上传）；deploy/ecs_site.py
从 OSS 拉取 index.html 里引用的 assets 文件并保留 /assets/app-* 长缓存。
"""
import argparse
import gzip
import hashlib
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
INDEX = HERE / "index.html"
SRC = HERE / "src"
ASSETS = HERE / "assets"
APP_CSS = SRC / "app.css"
APP_JS = SRC / "app.js"
REMOTE_SCRIPTS = ("desktop", "demo", "peer", "files", "host", "window", "browser", "workbench")
REMOTE_BUILD = re.compile(r"remote-[a-f0-9]{8}\.(css|js)$")

# 内联块上限：外观首帧 / file:// 基址修正这类极小启动脚本允许保留；超过该值说明又有大块回填到 HTML。
INLINE_SCRIPT_LIMIT = 8192

STYLE_RE = re.compile(r"<style>(.*?)</style>", re.S)
SCRIPT_RE = re.compile(r"<script>(.*?)</script>", re.S)
CSS_REF_RE = re.compile(r'href="assets/app-[0-9a-f]{8}\.css"')
JS_REF_RE = re.compile(r'src="assets/app-[0-9a-f]{8}\.js"')

BASE_TAG = '<base href="/">'
BASE_FIX = """<script>
/* __LOCAL_FILE_BASE_V1__ 本机双击（file://）打开时移除 <base href="/">，让 assets/ 相对路径按本页目录解析；
   线上（http/https）保留 base，/l/... 等无斜杠路由也能取到根目录资源。 */
if(location.protocol==="file:"){var b=document.querySelector("base");if(b)b.remove();}
</script>
"""


def _read(path):
    return path.read_text(encoding="utf-8")


def _write(path, text):
    """按 UTF-8 + LF 原样写回，避免行尾/编码漂移。"""
    with open(path, "w", encoding="utf-8", newline="") as fh:
        fh.write(text)


def _sha8(data):
    return hashlib.sha256(data).hexdigest()[:8]


def names_for(css_bytes, js_bytes):
    return ("app-%s.css" % _sha8(css_bytes), "app-%s.js" % _sha8(js_bytes))


def remote_assets():
    scripts = [ASSETS / ("remote-%s-v1.js" % name) for name in REMOTE_SCRIPTS]
    sources = {"js": b"\n;\n".join(path.read_bytes() for path in scripts),
               "css": (ASSETS / "remote-workbench-v1.css").read_bytes()}
    return {"remote-%s.%s" % (_sha8(data), ext): data for ext, data in sources.items()}


def _gzip_len(data):
    return len(gzip.compress(data, 9))


# ---------------------------------------------------------------- 一次性引导：内联 -> src


def extract(index_text):
    """把内联 <style> 与最大的内联 <script> 搬到 src/，返回新 index 文本。

    幂等：已经外置（没有对应内联块）时原样返回。若 src/ 已有内容且与内联块不同，拒绝覆盖，
    避免误把别人维护的源文件冲掉。
    """
    new_text = index_text
    wrote = []

    styles = STYLE_RE.findall(new_text)
    if len(styles) > 1:
        raise SystemExit("发现 %d 个 <style> 块，超出预期（只应有一个主样式块）" % len(styles))
    if styles:
        css = styles[0]
        if APP_CSS.exists() and APP_CSS.read_text(encoding="utf-8") != css:
            raise SystemExit("src/app.css 已存在且内容不同：拒绝从 index.html 覆盖源文件")
        SRC.mkdir(parents=True, exist_ok=True)
        if not APP_CSS.exists():
            _write(APP_CSS, css)
            wrote.append(str(APP_CSS.relative_to(HERE)))
        new_text = STYLE_RE.sub(
            '<link rel="stylesheet" href="assets/app-00000000.css">', new_text, count=1)

    inline = SCRIPT_RE.findall(new_text)
    if inline:
        biggest = max(inline, key=len)
        if len(biggest) >= 50000:
            if APP_JS.exists() and APP_JS.read_text(encoding="utf-8") != biggest:
                raise SystemExit("src/app.js 已存在且内容不同：拒绝从 index.html 覆盖源文件")
            SRC.mkdir(parents=True, exist_ok=True)
            if not APP_JS.exists():
                _write(APP_JS, biggest)
                wrote.append(str(APP_JS.relative_to(HERE)))
            new_text = new_text.replace(
                "<script>" + biggest + "</script>",
                '<script src="assets/app-00000000.js"></script>', 1)

    if BASE_TAG in new_text and "__LOCAL_FILE_BASE_V1__" not in new_text:
        new_text = new_text.replace(BASE_TAG, BASE_TAG + "\n" + BASE_FIX.rstrip("\n"), 1)
        wrote.append("index.html: __LOCAL_FILE_BASE_V1__")

    return new_text, wrote


# ---------------------------------------------------------------- 构建 / 校验


def app_script():
    import runpy
    draw = runpy.run_path(str(HERE.parent / 'draw/bundle.py'))
    return draw['browser']() + APP_JS.read_bytes()


def build(check_only=False):
    problems = []
    if not APP_CSS.exists():
        problems.append("缺少源文件 %s（先运行 --extract 或手工创建）" % APP_CSS.relative_to(HERE))
    if not APP_JS.exists():
        problems.append("缺少源文件 %s（先运行 --extract 或手工创建）" % APP_JS.relative_to(HERE))
    if not INDEX.exists():
        problems.append("缺少 index.html")
    if problems:
        for p in problems:
            print("[错误] " + p)
        return 1

    css_bytes = APP_CSS.read_bytes()
    js_bytes = app_script()
    css_name, js_name = names_for(css_bytes, js_bytes)
    index_text = _read(INDEX)

    css_refs = CSS_REF_RE.findall(index_text)
    js_refs = JS_REF_RE.findall(index_text)
    if len(css_refs) != 1:
        print("[错误] index.html 需要且只能有 1 个别名样式引用（当前 %d 个），先运行 --extract"
              % len(css_refs))
        return 1
    if len(js_refs) != 1:
        print("[错误] index.html 需要且只能有 1 个带哈希脚本引用（当前 %d 个），先运行 --extract"
              % len(js_refs))
        return 1

    new_index = JS_REF_RE.sub('src="assets/%s"' % js_name, index_text)
    new_index = re.sub(r'href="assets/app-[0-9a-f]{8}\.css"',
                       'href="assets/%s"' % css_name, new_index)
    outputs = {css_name: css_bytes, js_name: js_bytes}
    for name, data in remote_assets().items():
        ext = name.rsplit(".", 1)[1]
        ref = 'data-remote-%s="assets/%s"' % (ext, name)
        new_index, count = re.subn(r'data-remote-%s="assets/remote-[0-9a-f]{8}\.%s"' % (ext, ext), ref, new_index)
        if count != 1:
            print("[错误] 远程控制缺少唯一的按需资源声明：" + ext)
            return 1
        outputs[name] = data
    refs_stale = new_index != index_text

    # 硬错误：内联大块残留、产物与源文件不一致；缺产物只在 --check 下算错（构建会生成）。
    problems = []
    if STYLE_RE.search(new_index):
        problems.append("index.html 仍含内联 <style> 块")
    for block in SCRIPT_RE.findall(new_index):
        if len(block.encode("utf-8")) > INLINE_SCRIPT_LIMIT:
            problems.append("存在 %d B 的大块内联 <script>（上限 %d B）"
                            % (len(block.encode("utf-8")), INLINE_SCRIPT_LIMIT))
            break

    for name, data in outputs.items():
        path = ASSETS / name
        if not path.exists():
            if check_only:
                problems.append("缺少构建产物 assets/%s" % name)
        elif path.read_bytes() != data:
            problems.append("构建产物 assets/%s 内容与源文件不一致（哈希碰撞或人为改动）" % name)

    if check_only:
        if refs_stale:
            problems.append("index.html 的 assets 引用过期")
        print("[check] src/app.css %d B -> assets/%s（gzip %d B）"
              % (len(css_bytes), css_name, _gzip_len(css_bytes)))
        print("[check] src/app.js  %d B -> assets/%s（gzip %d B）"
              % (len(js_bytes), js_name, _gzip_len(js_bytes)))
        print("[check] index.html %d B，内联样式块 0 个（需为 0），内联脚本 %d 段（启动用，限 %d B/段）"
              % (len(new_index.encode("utf-8")), len(SCRIPT_RE.findall(new_index)), INLINE_SCRIPT_LIMIT))
        if problems:
            for p in problems:
                print("[check][失败] " + p)
            return 1
        print("[check] OK：src/、assets/ 与 index.html 引用一致，可重复构建（幂等）")
        return 0

    if problems:
        for p in problems:
            print("[构建][失败] " + p)
        return 1

    ASSETS.mkdir(parents=True, exist_ok=True)
    for name, data in outputs.items():
        path = ASSETS / name
        if not path.exists() or path.read_bytes() != data:
            path.write_bytes(data)
            print("[构建] 写入 assets/%s（%d B）" % (name, len(data)))
    if new_index != index_text:
        _write(INDEX, new_index)
        print("[构建] 回写 index.html 引用：assets/%s、assets/%s" % (css_name, js_name))

    print("[构建] 完成：CSS %d B / JS %d B / HTML %d B"
          % (len(css_bytes), len(js_bytes), len(new_index.encode("utf-8"))))
    print("[构建] 首访 gzip 估算：HTML %d B + CSS %d B + JS %d B = %d B"
          % (_gzip_len(new_index.encode("utf-8")), _gzip_len(css_bytes),
             _gzip_len(js_bytes), _gzip_len(new_index.encode("utf-8"))
             + _gzip_len(css_bytes) + _gzip_len(js_bytes)))
    print("[构建] 下一步：python build_static_assets.py --check（发布前门禁）")
    return 0


def clean():
    if not ASSETS.is_dir():
        print("[clean] assets/ 不存在，跳过")
        return 0
    keep = set()
    if APP_CSS.exists() and APP_JS.exists():
        keep = set(names_for(APP_CSS.read_bytes(), app_script()))
    removed = 0
    keep.update(remote_assets())
    for path in sorted(ASSETS.iterdir()):
        if (path.name.startswith("app-") or REMOTE_BUILD.fullmatch(path.name)) and path.name not in keep and path.is_file():
            path.unlink()
            removed += 1
            print("[clean] 删除过期产物 assets/%s" % path.name)
    print("[clean] 完成，删除 %d 个文件；当前保留：%s" % (removed, ", ".join(sorted(keep)) or "（无）"))
    return 0


def main(argv=None):
    ap = argparse.ArgumentParser(description="tools 静态资源外置构建（内容哈希）")
    ap.add_argument("--check", action="store_true", help="只校验，不写文件；过期退出码 1")
    ap.add_argument("--extract", action="store_true", help="一次性把 index.html 内联 CSS/JS 抽到 src/")
    ap.add_argument("--clean", action="store_true", help="删除 assets/ 下过期的 app-* 哈希产物")
    ns = ap.parse_args(argv)

    if ns.extract and (ns.check or ns.clean):
        ap.error("--extract 不能与 --check/--clean 同时使用")
    if ns.extract:
        if not INDEX.exists():
            print("[extract] 缺少 index.html")
            return 1
        text = _read(INDEX)
        new_text, wrote = extract(text)
        if new_text != text:
            _write(INDEX, new_text)
        if wrote:
            print("[extract] 已生成：" + "、".join(wrote))
        else:
            print("[extract] 无需迁移（已是外置形态）")
        return build()
    if ns.clean:
        return clean()
    return build(check_only=ns.check)


if __name__ == "__main__":
    sys.exit(main())
