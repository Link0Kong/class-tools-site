"""Short-lived, owner-bound files. Only the immutable publication reaches the renderer."""

import base64
import csv
import hashlib
import io
import json
import mimetypes
import os
import re
import secrets
import shutil
import threading
import zipfile
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlsplit

from flask import g, jsonify, request, send_file

from .exchange import append_exchange
from .protocol import Problem, asset_ids, identifier, invalid

FORMATS = {
    "json",
    "kmd",
    "md",
    "html",
    "pdf",
    "png",
    "pages",
    "svg",
    "csv",
    "qr",
    "card",
}
MIME = {
    "qr": "image/png",
    "card": "image/png",
    "pdf": "application/pdf",
    "png": "image/png",
    "svg": "image/svg+xml",
    "csv": "text/csv",
    "kmd": "text/markdown",
    "md": "text/markdown",
    "html": "text/html",
    "json": "application/json",
    "pages": "application/zip",
}
# One process per knowledge HTTP service. Completed jobs expire even without further requests.
POOL = ThreadPoolExecutor(max_workers=1, thread_name_prefix="knowledge-export")
SLOTS = threading.BoundedSemaphore(3)
LOCK = threading.Lock()
JOBS = {}
TTL = 300
MAX_JOBS = 24


def find_block(blocks, key):
    for block in blocks:
        if block["id"] == key:
            return block
        for item in block.get("props", {}).get("items", []):
            if isinstance(item, dict) and isinstance(item.get("blocks"), list):
                result = find_block(item["blocks"], key)
                if result:
                    return result


def snapshot(db, row, fmt, key):
    doc = json.loads(row["document"])
    block = find_block(doc["blocks"], key) if key else None
    if key and (not block or fmt not in {"svg", "png", "csv"}):
        invalid("block", "组件不存在或格式不支持")
    if fmt in {"qr", "card"}:
        return {
            "title": doc["title"],
            "summary": doc.get("summary", ""),
            "id": row["id"],
            "share": row["share"] if row["scope"] == "public" else "",
        }
    if fmt == "csv":
        if not block or block["type"] not in {"data-table", "chart"}:
            invalid("block", "请选择图表或数据表格")
        out = io.StringIO()
        writer = csv.writer(out)
        p = block["props"]
        if block["type"] == "data-table":
            columns, rows = p["columns"], p["rows"]
        elif p["kind"] in {"graph", "sankey"}:
            columns = ["起点", "终点", "权重"]
            rows = [
                [e["source"], e["target"], e.get("value")] for e in p.get("links", [])
            ]
        else:
            labels = p.get("labels", [])
            columns = ["系列", "类别", "数值"]
            rows = [
                [
                    s.get("name", ""),
                    labels[i] if i < len(labels) else i + 1,
                    json.dumps(value, ensure_ascii=False)
                    if isinstance(value, list)
                    else value,
                ]
                for s in p.get("series", [])
                for i, value in enumerate(s["values"])
            ]
        for values in [columns, *rows]:
            writer.writerow(
                [
                    (
                        "'" + v
                        if isinstance(v, str) and re.match(r"^\s*[=+@\-]|^[\t\r]", v)
                        else v
                    )
                    for v in values
                ]
            )
        return out.getvalue().encode("utf-8-sig")
    if fmt == "svg" and (
        not block or block["type"] not in {"svg", "mermaid", "chart", "drawing"}
    ):
        invalid("block", "请选择图形或图表")
    if fmt in {"json", "kmd", "md"}:
        append_exchange(db, row["id"], doc)
    else:
        if block:
            doc = {**doc, "cover": "", "summary": "", "blocks": [block]}
        doc["exchangeAssets"] = []
        for k in sorted(asset_ids(doc.get("assets", []), "assets")):
            a = db.one(
                "SELECT mime,content FROM knowledge_assets WHERE article=? AND id=?",
                (row["id"], k),
            )
            if not a:
                raise Problem(409, "asset_missing", "文章缺少图片")
            doc["exchangeAssets"].append(
                {
                    "id": k,
                    "mime": a["mime"],
                    "data": base64.b64encode(a["content"]).decode(),
                }
            )
    return doc


def renderer(studio, doc, fmt, key, cancel):
    if isinstance(doc, bytes):
        return doc
    if fmt == "json":
        return json.dumps(doc, ensure_ascii=False, indent=2).encode()
    from playwright.sync_api import sync_playwright

    exe = (
        os.getenv("KNOWLEDGE_CHROMIUM")
        or shutil.which("chromium")
        or shutil.which("google-chrome")
    )
    if not exe and os.name == "nt":
        exe = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    origin = "https://render.invalid"

    def local(route):
        url = urlsplit(route.request.url)
        if (
            url.netloc != "render.invalid"
            or url.scheme != "https"
            or route.request.method != "GET"
        ):
            return route.abort()
        if url.path == "/knowledge/":
            return route.fulfill(
                content_type="text/html",
                body='<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="studio.css"><main></main>',
            )
        path = (studio / url.path.removeprefix("/knowledge/")).resolve()
        if (
            not path.is_relative_to(studio)
            or not path.is_file()
            or path.suffix
            not in {".js", ".css", ".mjs", ".html", ".woff2", ".woff", ".ttf"}
        ):
            return route.abort()
        mime = (
            "application/javascript"
            if path.suffix in {".js", ".mjs"}
            else mimetypes.guess_type(path)[0]
        )
        return route.fulfill(path=path, content_type=mime)

    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=exe,
            chromium_sandbox=True,
            timeout=15000,
            args=[
                "--disable-background-networking",
                "--disable-extensions",
                "--disable-gpu",
            ],
        )
        try:
            page = browser.new_page(
                viewport={"width": 840, "height": 1120},
                service_workers="block",
                color_scheme="light",
                reduced_motion="reduce",
            )
            page.route("**/*", local)
            page.goto(origin + "/knowledge/")
            if cancel.is_set():
                return b""
            # No application session, cookies, user-supplied URL or executable script.
            result = page.evaluate(
                """async ([doc,format,block])=>{
              const m=await import('./export.js');
              return Promise.race([m.renderFile(doc,format,block),
                new Promise((_,reject)=>setTimeout(()=>reject(Error("render timeout")),45000))]);
            }""",
                [doc, fmt, key],
            )
            if isinstance(result, str):
                return (
                    base64.b64decode(result)
                    if fmt in {"qr", "card"}
                    else result.encode()
                )
            page.emulate_media(media="screen")
            if fmt == "pdf":
                return page.pdf(
                    format="A4",
                    print_background=True,
                    margin={k: "8mm" for k in ["left", "right", "top", "bottom"]},
                )
            width, height = result["width"], result["height"]
            if height * width > 30000000 and fmt == "png":
                raise ValueError("image_limit")
            if height > 300000 or width > 4096:
                raise ValueError("image_limit")
            from PIL import Image

            out = io.BytesIO()
            with (
                zipfile.ZipFile(out, "w")
                if fmt == "pages"
                else Image.new("RGB", (width, height), "white") as dest
            ):
                y = 0
                index = 1
                while y < height:
                    if cancel.is_set():
                        return b""
                    end = min(height, y + 1120)
                    if out.tell() > 64 * 1024 * 1024:
                        raise ValueError("image_limit")
                    if fmt == "pages" and end < height:
                        end = max(
                            (b for b in result["ends"] if y + 560 <= b <= end),
                            default=end,
                        )
                    png = page.screenshot(
                        full_page=True,
                        clip={"x": 0, "y": y, "width": width, "height": end - y},
                        animations="disabled",
                    )
                    if fmt == "pages":
                        dest.writestr(f"page-{index:03d}.png", png)
                    else:
                        with Image.open(io.BytesIO(png)) as tile:
                            dest.paste(tile, (0, y))
                    index += 1
                    y = end
                if fmt == "png":
                    dest.save(out, format="PNG")
            return out.getvalue()
        finally:
            browser.close()


def expire(key):
    with LOCK:
        job = JOBS.pop(key, None)
        if job:
            job["cancel"].set()


def run(job, studio, doc, fmt, block):
    try:
        if job["cancel"].is_set():
            return
        content = renderer(studio, doc, fmt, block, job["cancel"])
        with LOCK:
            if job["cancel"].is_set():
                return
            if (
                not content
                or len(content) > 64 * 1024 * 1024
                or sum(len(j.get("file", b"")) for j in JOBS.values()) + len(content)
                > 96 * 1024 * 1024
            ):
                raise ValueError("image_limit")
            job.update(state="ready", file=content)
    except Exception as exc:  # noqa: BLE001 - report only safe job status for renderer failures
        with LOCK:
            job.update(
                state="failed",
                message="超出生成上限，请使用分页图片或 PDF"
                if str(exc) == "image_limit"
                else "文件生成失败，请稍后重试",
            )
    finally:
        SLOTS.release()


def register_exports(app, database, published, studio):
    base = "/knowledge-api/articles/<aid>/exports"

    @app.post(base)
    @app.route(base + "/<jid>", methods=["GET", "DELETE"])
    @app.get(base + "/<jid>/file")
    def export_job(aid, jid=None):
        identifier(aid, "article")
        share = request.args.get("share", "")
        who = g.who
        owner = hashlib.sha256(
            json.dumps([who.account_key if who else None, share]).encode()
        ).digest()
        with database.transaction() as db:
            row = published(db, who, aid, content=not jid)
            if jid:
                with LOCK:
                    j = JOBS.get(jid)
                    if not j or j["owner"] != owner or j["aid"] != aid:
                        raise Problem(404, "missing", "文件任务不存在或已过期")
                    if (
                        request.method == "DELETE"
                        or j["version"] != row["public_version"]
                    ):
                        j["cancel"].set()
                        j["timer"].cancel()
                        JOBS.pop(jid, None)
                        if request.method == "DELETE":
                            return jsonify(state="cancelled")
                        raise Problem(409, "version_changed", "文章已更新，请重新打开")
                    if request.path.endswith("/file"):
                        if j["state"] != "ready":
                            raise Problem(409, "not_ready", "文件尚未生成")
                        response = send_file(
                            io.BytesIO(j["file"]),
                            mimetype=MIME[j["format"]],
                            as_attachment=True,
                            download_name=j["name"],
                            max_age=0,
                            conditional=False,
                        )
                        response.headers["Content-Security-Policy"] = (
                            "sandbox; default-src 'none'"
                        )
                        return response
                    return jsonify(
                        id=jid,
                        state=j["state"],
                        name=j["name"],
                        message=j.get("message", ""),
                        size=len(j.get("file", b"")),
                    )
            body = request.get_json()
            if (
                not isinstance(body, dict)
                or not isinstance(body.get("format"), str)
                or body["format"] not in FORMATS
            ):
                invalid("format", "不支持的文件格式")
            if (
                type(body.get("version")) is not int
                or row["public_version"] != body["version"]
            ):
                raise Problem(409, "version_changed", "请重新打开最新文章")
            fmt = body["format"]
            block = body.get("block", "")
            if block != "":
                identifier(block, "block")
            if not SLOTS.acquire(blocking=False):
                raise Problem(429, "busy", "当前导出较多，请稍后重试")
            try:
                lab = body.get("lab", "")
                if lab != "" and (
                    block
                    or fmt not in {"pages", "pdf", "png", "html", "card", "qr"}
                    or not isinstance(lab, str)
                    or not re.fullmatch(r"[A-Za-z0-9_-]{1,16384}", lab)
                ):
                    invalid("lab", "请检查附带的实验参数")
                doc = snapshot(db, row, fmt, block)
                if isinstance(doc, dict):
                    doc.pop("_lab", None)
                if lab:
                    # Job-local input only. The renderer checks the current definition and
                    # reconstructs values from allowed controls before producing any output.
                    if fmt in {"qr", "card"}:
                        doc["blocks"] = json.loads(row["document"])["blocks"]
                    doc["_lab"] = {"article": aid, "token": lab}
                name = re.sub(
                    r'[\\/:*?"<>|\x00-\x1f]', "_", json.loads(row["document"])["title"]
                )[:60]
                name = (
                    (name.strip(". ") or "知识文章")
                    + ("-" + block if block else "")
                    + "."
                    + {"pages": "zip", "card": "png", "qr": "png"}.get(fmt, fmt)
                )
                jid = secrets.token_hex(16)
                job = {
                    "owner": owner,
                    "aid": aid,
                    "version": row["public_version"],
                    "format": fmt,
                    "name": name,
                    "state": "working",
                    "cancel": threading.Event(),
                }
                timer = threading.Timer(TTL, expire, (jid,))
                timer.daemon = True
                job["timer"] = timer
                with LOCK:
                    if len(JOBS) >= MAX_JOBS:
                        raise Problem(429, "busy", "导出文件较多，请稍后重试")
                    JOBS[jid] = job
                try:
                    timer.start()
                    POOL.submit(run, job, studio, doc, fmt, block)
                except BaseException:
                    timer.cancel()
                    expire(jid)
                    raise
            except BaseException:
                SLOTS.release()
                raise
            return jsonify(id=jid, state="working", name=name, labAccepted=bool(lab)), 202
