"""Transfer image bytes through authorized KMD imports/exports; canonical documents contain IDs."""

import base64
import copy
import hashlib
import io

from PIL import Image, UnidentifiedImageError

from .asset_references import markdown_refs
from .protocol import Problem, asset_ids, identifier, invalid, sanitize_svg, string

MAX_EXCHANGE = 2250 * 1024


def image_payload(body, field="data"):
    name = string(body.get("name"), "name", 140, True)
    source = string(body.get("data"), field, 3 * 1024 * 1024, True)
    try:
        content = base64.b64decode(source, validate=True)
    except ValueError:
        invalid(field, "资源须为有效 Base64")
    mime = string(body.get("mime"), "mime", 80, True)
    if mime == "image/svg+xml":
        try:
            content = sanitize_svg(content.decode("utf-8"), field).encode("utf-8")
        except UnicodeError:
            invalid(field, "SVG 需要 UTF-8 编码")
    elif mime in {"image/png", "image/jpeg", "image/webp"}:
        try:
            with Image.open(
                io.BytesIO(content), formats=("PNG", "JPEG", "WEBP")
            ) as image:
                if (
                    Image.MIME[image.format] != mime
                    or image.width * image.height > 4_000_000
                ):
                    invalid(field, "图片类型不匹配或超出 400 万像素")
                output = io.BytesIO()
                clean = image.convert(
                    "RGBA"
                    if "A" in image.getbands() or "transparency" in image.info
                    else "RGB"
                )
                clean.info.clear()
                clean.save(output, format="PNG")
                content = output.getvalue()
                mime = "image/png"
        except (
            UnidentifiedImageError,
            OSError,
            Image.DecompressionBombError,
            ValueError,
        ):
            invalid(field, "无法解析图片")
    else:
        invalid("mime", "仅支持 SVG、JPEG、PNG、WebP 图片")
    if len(content) > 4 * 1024 * 1024:
        invalid(field, "处理后的图片超过 4 MiB")
    return name, mime, content


def put_asset(db, aid, key, payload, timestamp):
    name, mime, content = payload
    used = db.one(
        "SELECT count(*) AS n,coalesce(sum(size),0) AS bytes FROM knowledge_assets WHERE article=?",
        (aid,),
    )
    if used["n"] >= 100 or used["bytes"] + len(content) > 32 * 1024 * 1024:
        raise Problem(413, "quota", "文章资源超过配额")
    db.execute(
        "INSERT INTO knowledge_assets VALUES(?,?,?,?,?,?,?)",
        (key, aid, name, mime, content, len(content), timestamp),
    )
    return {"id": key, "name": name, "mime": mime, "size": len(content)}


def map_refs(items, ids):
    result = []
    for item in items:
        if isinstance(item, dict):
            result.append({**item, "id": ids.get(item["id"], item["id"])})
        else:
            result.append(ids.get(item, item))
    return result


def prepare_exchange(raw, aid):
    if not isinstance(raw, dict):
        invalid("document", "需要 KMD 对象")
    doc = raw.copy()
    bundle = doc.pop("exchangeAssets", None)
    if bundle is None:
        return doc, None
    if not isinstance(bundle, list) or len(bundle) > 64:
        invalid("exchangeAssets", "资源包最多 64 个图片")
    declared = asset_ids(doc.get("assets", []), "assets")
    images, ids, decoded = {}, {}, 0
    for index, item in enumerate(bundle):
        field = f"exchangeAssets[{index}]"
        if not isinstance(item, dict):
            invalid(field, "需要图片资源对象")
        key = identifier(item.get("id"), field + ".id")
        if key not in declared or key in ids:
            invalid(field + ".id", "资源包 ID 重复或不在文章清单中")
        payload = image_payload(item, field + ".data")
        decoded += len(payload[2])
        if decoded > MAX_EXCHANGE:
            raise Problem(
                413, "exchange_limit", "交换包超过 2250 KiB，请将图片压缩或单独上传"
            )
        new = hashlib.sha256(aid.encode() + b"\0" + payload[2]).hexdigest()[:40]
        ids[key] = new
        images[new] = payload
    doc["assets"] = map_refs(doc.get("assets", []), ids)
    cover = doc.get("cover")
    if isinstance(cover, str) and (
        cover.startswith(("asset:", "/knowledge-api/articles/"))
    ):
        key = (
            cover.split(":")[-1] if cover.startswith("asset:") else cover.split("/")[-1]
        )
        if key in ids:
            doc["cover"] = "/knowledge-api/articles/" + aid + "/assets/" + ids[key]
    # A private copy keeps diagnostics and the original input intact on failure.
    doc["blocks"] = copy.deepcopy(doc.get("blocks"))

    def rewrite(blocks, depth):
        if not isinstance(blocks, list) or depth > 8:
            invalid("blocks", "无效的内容块列表或过深的嵌套")
        for block in blocks:
            if not isinstance(block, dict) or not isinstance(block.get("props"), dict):
                invalid("blocks", "无效的组件对象")
            asset_ids(block.get("assets", []), "block.assets")
            block["assets"] = map_refs(block.get("assets", []), ids)
            props = block["props"]
            if block.get("type") == "markdown" and isinstance(props.get("source"), str):
                props["source"] = markdown_refs(
                    props["source"], lambda key: ids.get(key, key)
                )
            if block.get("type") in {
                "tabs",
                "collapse",
                "comparison",
                "columns",
                "callout",
                "cards",
            } and isinstance(props.get("items"), list):
                for item in props["items"]:
                    if isinstance(item, dict):
                        rewrite(item.get("blocks"), depth + 1)

    rewrite(doc["blocks"], 0)
    return doc, images


def append_exchange(db, aid, doc):
    keys = asset_ids(doc.get("assets", []), "assets")
    if not keys:
        return
    if len(keys) > 64:
        raise Problem(413, "exchange_limit", "资源过多，请拆分内容后再导出资源包")
    total = 0
    doc["exchangeAssets"] = []
    for key in sorted(keys):
        row = db.one(
            "SELECT name,mime,content,size FROM knowledge_assets WHERE article=? AND id=?",
            (aid, key),
        )
        if not row:
            raise Problem(409, "asset_missing", "已发布内容有缺失图片")
        total += row["size"]
        if total > MAX_EXCHANGE:
            raise Problem(413, "exchange_limit", "资源较大，请导出静态格式或压缩后重试")
        doc["exchangeAssets"].append(
            {
                "id": key,
                "name": row["name"],
                "mime": row["mime"],
                "data": base64.b64encode(row["content"]).decode("ascii"),
            }
        )
