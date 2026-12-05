"""Read the anonymous ChatGPT share snapshot. Only visible conversation turns leave this adapter."""

import json
import re
from http.client import HTTPException
from threading import BoundedSemaphore
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

from .protocol import Problem, invalid

SHARE_PATH = re.compile(
    r"/share/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})/?", re.IGNORECASE
)
MAX_SNAPSHOT = 8 * 1024 * 1024
_slots = BoundedSemaphore(2)


class _NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def share_id(value):
    if (
        isinstance(value, str)
        and len(value) <= 2048
        and not re.search(r"[\s\\\x00-\x1f\x7f]", value)
    ):
        try:
            parsed = urlsplit(value)
            match = SHARE_PATH.fullmatch(parsed.path)
            if (
                parsed.scheme == "https"
                and match
                and parsed.netloc.lower() in {"chatgpt.com", "chat.openai.com"}
            ):
                return match[1].lower()
        except ValueError:
            pass
    invalid(
        "url", "请粘贴 ChatGPT 的公开对话分享链接，格式为 https://chatgpt.com/share/…"
    )


def _shape_error():
    return Problem(
        422,
        "share_format",
        "分享数据格式已变化，暂时无法读取。可将分享正文粘贴到导入框。",
    )


def _visible_path(data):
    # The shared projection can be narrower than the backing conversation. Never expand it.
    if "linear_conversation" in data:
        nodes = data["linear_conversation"]
        if not isinstance(nodes, list):
            raise _shape_error()
        return nodes
    mapping, key = data.get("mapping"), data.get("current_node")
    if not isinstance(mapping, dict) or not isinstance(key, str) or not key:
        raise _shape_error()
    path, seen = [], set()
    while key is not None:
        if (
            not isinstance(key, str)
            or key in seen
            or not isinstance(mapping.get(key), dict)
        ):
            raise _shape_error()
        seen.add(key)
        node = mapping[key]
        path.append(node)
        key = node.get("parent")
    return reversed(path)


def _markdown_label(text):
    return re.sub(r"([\\\[\]`*_<>])", r"\\\1", " ".join(text.split())[:240])


def _citations(text, metadata):
    replacements = {}
    for ref in metadata.get("content_references") or []:
        if not isinstance(ref, dict):
            continue
        marker = ref.get("matched_text")
        if not isinstance(marker, str) or not re.fullmatch(
            "\ue200[^\ue200\ue201]{1,300}\ue201", marker
        ):
            continue
        links = []
        for item in (ref.get("items") or [])[:32]:
            if not isinstance(item, dict):
                continue
            url = item.get("url")
            if not isinstance(url, str) or not re.fullmatch(
                r"https?://[^\s<>\\]{1,2040}", url
            ):
                continue
            label = item.get("title")
            links.append(
                "["
                + _markdown_label(label if isinstance(label, str) else "来源")
                + "](<"
                + url
                + ">)"
            )
        alt = ref.get("alt")
        replacements[marker] = " ".join(links) or (
            _markdown_label(alt) if isinstance(alt, str) else ""
        )
    remaining = MAX_SNAPSHOT - len(text)

    def citation(match):
        nonlocal remaining
        label = replacements.get(match[0]) or "〔详见原分享〕"
        remaining -= max(0, len(label) - len(match[0]))
        if remaining < 0:
            raise Problem(413, "share_size", "引用内容过多，请改为分享单条回答。")
        return label

    return re.sub("\ue200[^\ue200\ue201]{1,300}\ue201", citation, text)


def visible_snapshot(data):
    if not isinstance(data, dict):
        raise _shape_error()
    moderation = data.get("moderation_state") or {}
    if (
        data.get("is_public") is not True
        or moderation.get("has_been_blocked")
        or moderation.get("has_been_auto_blocked")
    ):
        raise Problem(
            422,
            "share_unavailable",
            "该分享无法公开读取，请检查分享范围或直接粘贴正文。",
        )
    messages = []
    size = 0
    single = data.get("shared_message_id")
    for node in _visible_path(data):
        if not isinstance(node, dict):
            raise _shape_error()
        msg = node.get("message") or {}
        if single and single not in (node.get("id"), msg.get("id")):
            continue
        role = (msg.get("author") or {}).get("role")
        meta = msg.get("metadata") or {}
        if (
            role not in ("user", "assistant")
            or meta.get("is_visually_hidden_from_conversation")
            or meta.get("is_user_system_message")
            or msg.get("recipient") not in (None, "all")
            or msg.get("channel") not in (None, "final", "commentary")
        ):
            continue
        content = msg.get("content") or {}
        kind = content.get("content_type")
        if kind in (
            "user_editable_context",
            "thoughts",
            "reasoning_recap",
            "model_editable_context",
        ):
            continue
        parts = content.get("parts", []) if kind in ("text", "multimodal_text") else []
        paragraphs, attachments = [], []
        if kind == "code" and isinstance(content.get("text"), str):
            body = content["text"]
            fence = "~" * max(
                [3, *(len(run) + 1 for run in re.findall(r"(?m)^ {0,3}(~+)", body))]
            )
            language = content.get("language")
            tag = (
                language
                if isinstance(language, str)
                and re.fullmatch(r"[\w.+#-]{1,40}", language)
                else "text"
            )
            paragraphs.append(f"{fence}{tag}\n{body}\n{fence}")
        for part in parts:
            if isinstance(part, str):
                paragraphs.append(part)
            elif isinstance(part, dict):
                transcript = part.get("text")
                if isinstance(transcript, str):
                    paragraphs.append(transcript)
                else:
                    attachments.append(
                        {
                            "image_asset_pointer": "图片",
                            "audio_asset_pointer": "音频",
                            "video_container_asset_pointer": "视频",
                        }.get(part.get("content_type"), "媒体")
                    )
        for item in meta.get("attachments") or []:
            if isinstance(item, dict) and isinstance(item.get("name"), str):
                attachments.append(item["name"][:240])
        if (
            not paragraphs
            and not attachments
            and kind not in ("text", "multimodal_text")
        ):
            attachments.append("非文本内容")
        text = _citations("\n\n".join(paragraphs).strip(), meta)
        if text or attachments:
            size += len(text.encode("utf-8")) + sum(
                len(a.encode("utf-8")) for a in attachments
            )
            if size > MAX_SNAPSHOT:
                raise Problem(413, "share_size", "分享内容过大，请改为分享单条回答。")
            messages.append({"role": role, "text": text, "attachments": attachments})
    if not messages:
        raise Problem(422, "share_empty", "分享里没有可导入的公开消息。")
    title = data.get("title")
    return {
        "title": title.strip()[:240] if isinstance(title, str) else "",
        "messages": messages,
    }


def read_share(url):
    key = share_id(url)
    request = Request(
        "https://chatgpt.com/backend-anon/share/" + key,
        headers={
            "Accept": "application/json",
            "User-Agent": "ClassTools-Knowledge/1.0",
        },
    )
    if not _slots.acquire(blocking=False):
        raise Problem(429, "share_busy", "其他分享正在读取，请稍后再试。")
    try:
        with build_opener(_NoRedirect()).open(request, timeout=12) as response:
            if response.headers.get_content_type() != "application/json":
                raise _shape_error()
            raw = response.read(MAX_SNAPSHOT + 1)
        if len(raw) > MAX_SNAPSHOT:
            raise Problem(413, "share_size", "分享内容过大，请改为分享单条回答。")
        return visible_snapshot(json.loads(raw))
    except HTTPError as exc:
        exc.close()
        if exc.code in (401, 403, 404, 410):
            raise Problem(
                422,
                "share_unavailable",
                "分享已失效、需要登录或暂时限制访问。可直接粘贴正文。",
            ) from None
        if exc.code == 429:
            raise Problem(
                429, "share_busy", "ChatGPT 暂时限制读取，请稍后再试。"
            ) from None
        raise Problem(
            502, "share_upstream", "ChatGPT 暂时无法提供这段分享，请稍后重试。"
        ) from None
    except (OSError, URLError, HTTPException):
        raise Problem(
            502, "share_network", "知识服务未能连接 ChatGPT，请重试或直接粘贴正文。"
        ) from None
    except (ValueError, RecursionError, TypeError, AttributeError):
        raise _shape_error() from None
    finally:
        _slots.release()
