"""Validate canonical KMD and produce safe SVG bytes before storage or distribution."""

import ast
import copy
import json
import math
import os
import re
import xml.etree.ElementTree as ET
from functools import lru_cache
from pathlib import Path
from urllib.parse import urlsplit

from defusedxml import ElementTree as SecureXML
from defusedxml.common import DefusedXmlException
from jsonschema import Draft202012Validator

from .asset_references import markdown_refs
from .signals import MATH_FUNCTIONS, validate_signals

REGISTRY = (
    Path(
        os.environ.get(
            "KNOWLEDGE_STATIC_DIR",
            Path(__file__).resolve().parents[2] / "tools/knowledge",
        )
    )
    / "core/registry.json"
)
ID = re.compile(r"[A-Za-z0-9_-]{1,100}\Z")
SVG_NS = "http://www.w3.org/2000/svg"
SVG_TAGS = {
    "svg",
    "g",
    "defs",
    "title",
    "desc",
    "path",
    "rect",
    "circle",
    "ellipse",
    "line",
    "polyline",
    "polygon",
    "text",
    "tspan",
    "linearGradient",
    "radialGradient",
    "stop",
    "marker",
    "clipPath",
}
SVG_ATTRS = {
    "id",
    "viewBox",
    "preserveAspectRatio",
    "width",
    "height",
    "x",
    "y",
    "x1",
    "y1",
    "x2",
    "y2",
    "cx",
    "cy",
    "r",
    "rx",
    "ry",
    "d",
    "points",
    "transform",
    "fill",
    "fill-opacity",
    "fill-rule",
    "stroke",
    "stroke-width",
    "stroke-opacity",
    "stroke-linecap",
    "stroke-linejoin",
    "stroke-dasharray",
    "stroke-dashoffset",
    "opacity",
    "text-anchor",
    "dominant-baseline",
    "font-family",
    "font-size",
    "font-weight",
    "dx",
    "dy",
    "gradientUnits",
    "gradientTransform",
    "offset",
    "stop-color",
    "stop-opacity",
    "markerWidth",
    "markerHeight",
    "markerUnits",
    "refX",
    "refY",
    "orient",
    "marker-start",
    "marker-mid",
    "marker-end",
    "clip-path",
    "clip-rule",
    "color",
    "vector-effect",
    "role",
    "aria-label",
}
ET.register_namespace("", SVG_NS)


class Problem(Exception):
    def __init__(self, status, code, message, field=None, line=None):
        self.status = status
        self.detail = {"code": code, "message": message}
        if field is not None:
            self.detail["field"] = field
        if line is not None:
            self.detail["line"] = line
        super().__init__(message)


def invalid(field, message, line=None):
    raise Problem(422, "invalid_content", message, field, line)


def identifier(value, field):
    if not isinstance(value, str) or not ID.fullmatch(value):
        invalid(field, "标识须为 1–100 个字母、数字、下划线或短横线")
    return value


def string(value, field, limit=500, required=False):
    if (
        not isinstance(value, str)
        or len(value) > limit
        or (required and not value.strip())
        or re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f\ud800-\udfff]", value)
    ):
        invalid(field, "文本为空、包含控制字符或超过长度限制")
    return value


def sanitize_svg(source, field):
    string(source, field, 160000, True)
    try:
        root = SecureXML.fromstring(
            source, forbid_dtd=True, forbid_entities=True, forbid_external=True
        )
    except (ET.ParseError, DefusedXmlException, ValueError) as error:
        invalid(
            field,
            "SVG XML 无效或包含禁止的实体声明",
            getattr(error, "position", (None,))[0],
        )
    if root.tag not in ("svg", f"{{{SVG_NS}}}svg"):
        invalid(field, "根元素必须是 SVG")
    count = 0
    stack = [(root, 0, False)]
    ids, links = set(), set()
    while stack:
        node, depth, in_resource = stack.pop()
        count += 1
        tag = node.tag.removeprefix(f"{{{SVG_NS}}}")
        if count > 1800 or depth > 32 or len(node.attrib) > 45:
            invalid(field, "SVG 节点、属性或嵌套层数超限")
        if tag not in SVG_TAGS:
            invalid(field, f"SVG 不支持元素 {tag[:70]}")
        node.tag = f"{{{SVG_NS}}}{tag}"
        in_resource = in_resource or tag in {
            "defs",
            "marker",
            "clipPath",
            "linearGradient",
            "radialGradient",
        }
        for name, value in node.attrib.items():
            if name not in SVG_ATTRS or len(value) > (
                24000 if name in {"d", "points"} else 1024
            ):
                invalid(field, f"SVG 不支持属性 {name[:70]} 或属性过长")
            if name == "id":
                if not re.fullmatch(r"[A-Za-z_][\w.-]{0,90}", value) or value in ids:
                    invalid(field, "SVG 的 id 重复或无效")
                ids.add(value)
            if name in {"fill", "stroke", "color", "stop-color"} and not re.fullmatch(
                r"(?:#[A-Fa-f0-9]{3,8}|[A-Za-z]{1,32}|(?:rgb|hsl)a?\([0-9., %+\-]{1,70}\)|url\(#[A-Za-z_][\w.-]{0,90}\))",
                value,
            ):
                invalid(field, "SVG 颜色须为纯色或本地渐变")
            if name in {"role", "aria-label"}:
                continue
            # No CSS declarations, token escapes, comments or external fragment references.
            if any(c in value for c in "\\;{}<>@") or "/*" in value or ":" in value:
                invalid(field, "SVG 属性不得包含样式代码或外部地址")
            if re.search(r"url", value, re.IGNORECASE):
                target = re.fullmatch(r"url\(#([A-Za-z_][\w.-]{0,90})\)", value)
                if (
                    not target
                    or in_resource
                    or name
                    not in {
                        "fill",
                        "stroke",
                        "clip-path",
                        "marker-start",
                        "marker-mid",
                        "marker-end",
                    }
                ):
                    invalid(field, "SVG 只支持有限的本地片段引用")
                links.add(target[1])
        if depth == 0:
            for name in ("width", "height"):
                if name in node.attrib and not re.fullmatch(
                    r"(?:100%|[0-9]{1,4}(?:\.[0-9]{1,4})?(?:px)?)", node.attrib[name]
                ):
                    invalid(field, "SVG 尺寸须为有限像素或 100%")
        stack.extend((child, depth + 1, in_resource) for child in node)
    if not links <= ids:
        invalid(field, "SVG 引用了不存在的图形元素")
    return ET.tostring(root, encoding="unicode")


def inspect_tree(value):
    pending = [(value, 0)]
    count = 0
    while pending:
        item, depth = pending.pop()
        count += 1
        if count > 75000 or depth > 32:
            invalid("document", "文档数据量或嵌套深度超过限制")
        if isinstance(item, dict):
            for key, child in item.items():
                string(key, "key", 140)
                if key in {"__proto__", "prototype", "constructor"}:
                    invalid(key, "保留字段")
                pending.append((child, depth + 1))
        elif isinstance(item, list):
            if len(item) > 10000:
                invalid("document", "单一数据集合超过限制")
            pending.extend((child, depth + 1) for child in item)
        elif isinstance(item, str):
            string(item, "document", 256000)
        elif isinstance(item, float) and not math.isfinite(item):
            invalid("document", "数值必须有限")


@lru_cache(maxsize=1)
def registry():
    return json.loads(REGISTRY.read_text(encoding="utf-8"))


def asset_ids(value, field):
    if not isinstance(value, list) or len(value) > 100:
        invalid(field, "资源须为不超过 100 项的列表")
    return {
        identifier(item.get("id") if isinstance(item, dict) else item, field)
        for item in value
    }


def validate_sweep_expression(source, field):
    allowed = (
        ast.Expression,
        ast.BinOp,
        ast.UnaryOp,
        ast.Add,
        ast.Sub,
        ast.Mult,
        ast.Div,
        ast.Mod,
        ast.Pow,
        ast.UAdd,
        ast.USub,
        ast.Name,
        ast.Load,
        ast.Constant,
        ast.Call,
    )
    try:
        tree = ast.parse(source.strip().replace("^", "**"), mode="eval")
    except (SyntaxError, ValueError, RecursionError):
        invalid(field, "参数扫描表达式格式错误")
    nodes = list(ast.walk(tree))
    calls = {n.func for n in nodes if isinstance(n, ast.Call)}
    for n in nodes:
        if len(nodes) > 128 or not isinstance(n, allowed):
            invalid(field, "参数扫描仅支持有界的数学运算")
        if isinstance(n, ast.Call) and (
            not isinstance(n.func, ast.Name) or n.func.id not in MATH_FUNCTIONS or n.keywords or not n.args
        ):
            invalid(field, "参数扫描函数无效")
        if isinstance(n, ast.Name) and n not in calls and n.id not in {"x", "e", "pi"}:
            invalid(field, "参数扫描仅使用 x、e、pi 或已注册的数学函数")
        if isinstance(n, ast.Constant) and (type(n.value) not in {int, float} or not math.isfinite(n.value)):
            invalid(field, "参数扫描常量必须是有限数字")


def validate_document(document, article=None):
    inspect_tree(document)
    if not isinstance(document, dict):
        invalid("document", "需要一个 KMD 文档对象")
    doc = copy.deepcopy(document)
    if "exchangeAssets" in doc:
        invalid("exchangeAssets", "交换图片须通过草稿导入接口处理")
    if type(doc.get("protocolVersion")) is not int or doc["protocolVersion"] != 1:
        invalid("protocolVersion", "服务端支持 KMD 版本 1，请保留原稿后转换")
    identifier(doc.get("id"), "id")
    if article and doc["id"] != article:
        invalid("id", "文档与请求的文章 ID 不同")
    if len(encode_bytes(doc)) > 1024 * 1024:
        invalid("document", "文章最多 1 MiB，请拆分文章或上传独立资源")
    string(doc.get("title"), "title", 240, True)
    for key, limit in (("summary", 4000), ("category", 160), ("collection", 160)):
        string(doc.get(key, ""), key, limit)
    for field, default in (
        ("summary", ""),
        ("cover", ""),
        ("author", ""),
        ("category", ""),
        ("collection", ""),
        ("tags", []),
        ("assets", []),
        ("references", []),
        ("metadata", {}),
        ("releaseVersion", 0),
        ("createdAt", ""),
        ("updatedAt", ""),
        ("minRendererVersion", 1),
    ):
        doc.setdefault(field, default)
    if not isinstance(doc["metadata"], dict):
        invalid("metadata", "需要元数据对象")
    if type(doc["minRendererVersion"]) is not int or doc["minRendererVersion"] < 1:
        invalid("minRendererVersion", "最低阅读器版本须为正整数")
    if not isinstance(doc["references"], list) or len(doc["references"]) > 128:
        invalid("references", "参考资料须为最多 128 项的列表")
    for i, ref in enumerate(doc["references"]):
        url = ref.get("url") if isinstance(ref, dict) else ref
        string(url, f"references[{i}].url", 2048, True)
        try:
            parsed = urlsplit(url)
            if (
                parsed.scheme not in {"https", "http"}
                or not parsed.hostname
                or parsed.username
                or parsed.password
            ):
                invalid(f"references[{i}].url", "请提供 HTTP(S) 来源链接")
        except ValueError:
            invalid(f"references[{i}].url", "来源链接无效")
    tags = doc.get("tags", [])
    if not isinstance(tags, list) or len(tags) > 32:
        invalid("tags", "标签最多 32 项")
    for tag in tags:
        string(tag, "tags", 80, True)
    assets = asset_ids(doc.get("assets", []), "assets")
    cover = string(doc.get("cover", ""), "cover", 2048)
    if cover:
        match = re.fullmatch(
            r"(?:asset:|/knowledge-api/articles/"
            + re.escape(doc["id"])
            + r"/assets/)([A-Za-z0-9_-]+)",
            cover,
        )
        if not match or match[1] not in assets:
            invalid("cover", "封面须引用本文章资源清单中的图片")
    registered = registry()
    seen = set()

    def visit(blocks, field, depth=0):
        if not isinstance(blocks, list) or len(blocks) > 256 or depth > 8:
            invalid(field, "内容块须为列表，最多嵌套八层")
        for index, block in enumerate(blocks):
            path = f"{field}[{index}]"
            if not isinstance(block, dict):
                invalid(path, "需要内容块对象")
            bid = identifier(block.get("id"), path + ".id")
            if bid in seen or len(seen) >= 512:
                invalid(path + ".id", "内容块 ID 重复或文章超过 512 个块")
            seen.add(bid)
            kind = identifier(block.get("type"), path + ".type")
            ver = block.get("version")
            if type(ver) is not int or not 1 <= ver <= 10000:
                invalid(path + ".version", "组件版本须为正整数")
            props = block.get("props")
            if not isinstance(props, dict):
                invalid(path + ".props", "组件参数须为对象")
            for key in ("alt", "fallback"):
                string(block.setdefault(key, ""), path + "." + key, 10000)
            for key in ("theme", "layout"):
                if not isinstance(block.setdefault(key, {}), dict):
                    invalid(path + "." + key, "需要配置对象")
            block.setdefault("assets", [])
            if not asset_ids(block.get("assets", []), path + ".assets") <= assets:
                invalid(path + ".assets", "组件引用的资源不在文档清单中")
            spec = registered.get(kind)
            if not spec or ver != spec.get("version", 1):
                string(block.get("fallback"), path + ".fallback", 10000, True)
                if kind == "svg" and "source" in props:
                    props["source"] = sanitize_svg(
                        props["source"], path + ".props.source"
                    )
                continue
            schema = spec.get("schema", {})
            error = next(Draft202012Validator(schema).iter_errors(props), None)
            if error:
                bad = ".".join(str(p) for p in error.path)
                invalid(
                    path + ".props" + ("." + bad if bad else ""),
                    str(error.message)[:300],
                )
            if kind in {"controls", "function", "geometry", "interactive"}:
                def reject_signal(code, field, message):
                    error = Problem(422, "invalid_content", message, field)
                    error.detail["diagnostic"] = code
                    raise error

                validate_signals(props, path + ".props", reject_signal)
            if kind == "branching":
                nodes = {node["id"]: node["choices"] for node in props["nodes"]}
                visited = set()

                def traverse(key, active):
                    if key not in nodes or key in active:
                        invalid(path + ".props.nodes", "分支存在循环或目标不存在")
                    if key not in visited:
                        for choice in nodes[key]:
                            traverse(choice["to"], active | {key})
                        visited.add(key)

                traverse(props["start"], set())
                if len(nodes) != len(props["nodes"]) or len(visited) != len(nodes):
                    invalid(path + ".props.nodes", "节点 ID 重复或节点不可达")
            if kind == "unit-converter":
                allowed = {
                    "length": {"mm", "cm", "m", "km"},
                    "mass": {"mg", "g", "kg"},
                    "time": {"s", "min", "h"},
                    "temperature": {"°C", "K", "°F"},
                }[props["dimension"]]
                if not {props["from"], props["to"]} <= allowed:
                    invalid(path + ".props", "单位必须属于选定量纲")
            if kind == "order-practice" and len(set(props["steps"])) != len(props["steps"]):
                invalid(path + ".props.steps", "排序步骤需可区分")
            if kind == "parameter-sweep":
                if props["from"] == props["to"]:
                    invalid(path + ".props", "参数扫描需要非零区间")
                validate_sweep_expression(props["expression"], path + ".props.expression")
            if kind == "linear-fit" and len({p["x"] for p in props["points"]}) < 2:
                invalid(path + ".props.points", "需要至少两个不同的横坐标")
            if kind == "source-card":
                for entry in props["sources"]:
                    try:
                        link = urlsplit(entry["url"])
                        valid = (
                            link.scheme in {"https", "http"}
                            and link.hostname
                            and not (link.username or link.password)
                        )
                    except ValueError:
                        valid = False
                    if not valid:
                        invalid(path + ".props.sources", "来源需要有效的 HTTP(S) 地址")
            if spec.get("editor") == "learning" and not block["fallback"].strip():
                # Older clients display this text even when they do not know the block type.
                def leaf_text(value):
                    if isinstance(value, dict):
                        return " · ".join(leaf_text(v) for v in value.values())
                    if isinstance(value, list):
                        return "\n".join(leaf_text(v) for v in value)
                    return str(value)

                block["fallback"] = (spec["label"] + "\n" + leaf_text(props))[:10000]
            if kind == "markdown" and "asset:" in props["source"]:

                def check_ref(key, path=path):
                    if key not in assets:
                        invalid(
                            path + ".props.source", "Markdown 图片引用不在资源清单中"
                        )
                    return key

                markdown_refs(props["source"], check_ref)
            if kind == "svg":
                props["source"] = sanitize_svg(
                    props.get("source"), path + ".props.source"
                )
            if props.get("svg"):
                props["svg"] = sanitize_svg(props["svg"], path + ".props.svg")
            if props.get("backdrop") and kind == "drawing":
                props["backdrop"] = sanitize_svg(
                    props["backdrop"], path + ".props.backdrop"
                )
            for i, question in enumerate(
                props.get("questions", []) if kind == "quiz" else []
            ):
                if question.get("svg"):
                    question["svg"] = sanitize_svg(
                        question["svg"], f"{path}.props.questions[{i}].svg"
                    )
            if kind == "mermaid":
                src = string(props.get("source"), path + ".props.source", 30000, True)
                for line, row in enumerate(src.splitlines(), 1):
                    if re.search(
                        r"%%\s*\{|^\s*---|\b(?:click|href|linkStyle|classDef|style)\s|(?:https?|data|javascript):|[<>]\s*/?[A-Za-z][\w-]*(?:\s+[^>]*|/?)>|@\{",
                        row,
                        re.IGNORECASE,
                    ):
                        invalid(
                            path + ".props.source",
                            "结构图包含禁用的配置、样式或链接",
                            line,
                        )
            for i, step in enumerate(
                props.get("steps", []) if isinstance(props.get("steps"), list) else []
            ):
                if isinstance(step, dict) and "svg" in step:
                    step["svg"] = sanitize_svg(
                        step["svg"], f"{path}.props.steps[{i}].svg"
                    )
            for i, item in enumerate(
                props.get("items", []) if isinstance(props.get("items"), list) else []
            ):
                if isinstance(item, dict) and "blocks" in item:
                    visit(item["blocks"], f"{path}.props.items[{i}].blocks", depth + 1)

    visit(doc.get("blocks"), "blocks")
    return doc


def encode_bytes(doc):
    return json.dumps(
        doc, ensure_ascii=False, separators=(",", ":"), allow_nan=False
    ).encode("utf-8")
