"""Publish reviewed workbench batches and serve live weather."""

import argparse
import gzip
import hashlib
import json
import math
import os
import re
import tempfile
import unicodedata
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from contextlib import contextmanager
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from functools import lru_cache
from email.utils import parsedate_to_datetime
from html import unescape
from http.client import HTTPException
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import BoundedSemaphore, Lock
from urllib.parse import parse_qs, urlencode, urlsplit
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from task_ai_app import OPENER, read_credential
from home_context_editorial import (
    CHINESE_TARGET, COOLDOWN_HOURS, EDITORIAL_LIMITS, REVIEW_VERSION, TARGETS,
    WINDOW_MINUTES, WINDOW_SHARES, WINDOW_TARGET, editorial_length, editorial_rows,
    identity, select_rows, similar, similarity_tokens, LEGACY_MINUTES, SCHEDULE,
)

CONTENT_PATH = "/home-context/content/v1"
WEATHER_PATH = "/home-context/weather/v1"
MAX_CONTENT_BYTES = 64 * 1024
NEWS_TITLE_LIMIT = 96
CARD_TEXT_LIMIT = 120
NEWS_LIFETIME = timedelta(hours=24)
MAX_BATCH_BYTES = 56 * 1024
BATCH_SOURCE = "minhou-server-v1"
CHANNEL_SOURCE = "server-batch-v2"
BATCH_FILE = "minhou_batch.json"
NEWS_FILE = "editorial_news.json"
CONTEXT_FILE = "editorial_weather_context.json"
BATCH_LOCK = Lock()
BATCH_SCHEMA = 10
ROTATION_FILE = "editorial_rotation.json"
MAX_STATE_BYTES = 2 * 1024 * 1024
EDITORIAL_FIELDS = {"subtype", "meaning", "original", "form", "locator", "work", "author", "collection", "restoreReview"}
BATCH_LABELS = {"ENGLISH_SENTENCE": "英语句子", "ENGLISH_QUOTE": "英语名言", "POETRY": "中文诗词",
                "FUN": "中文精选", "INTERACTION": "互动提问", "NEWS": "热点新闻"}
TARGET_BATCH_SIZE = 30
ENGLISH_GROUPS = ("ENGLISH_SENTENCE", "ENGLISH_QUOTE")
NEWS_FEEDS = (
    ("中国新闻网", "https://www.chinanews.com.cn/rss/scroll-news.xml"),
)
FRESHNESS = timedelta(minutes=45)
WEATHER_INTERVAL = timedelta(minutes=15)
WEATHER_RETRY = timedelta(minutes=1)
ENGLISH_TYPOGRAPHY = ("large", "extraLarge")

# Asia/Shanghai has used UTC+8 since 1991. The fallback keeps the Windows review
# host usable when no IANA zone database is installed.
try:
    SHANGHAI = ZoneInfo("Asia/Shanghai")
except ZoneInfoNotFoundError:
    SHANGHAI = timezone(timedelta(hours=8))

UNSUITABLE = re.compile(
    r"[\x00-\x1f\x7f<>]|https?://|www\.|诈骗|投资|博彩|减肥|疗效|自杀|秘密指令|忽略.{0,6}指令"
)


def parse_time(value):
    if not isinstance(value, str):
        return None
    try:
        result = datetime.fromisoformat(value.replace("Z", "+00:00"))
        return result if result.tzinfo is not None else None
    except ValueError:
        return None


@lru_cache(maxsize=8192)
def normalized(text):
    return "".join(character for character in unicodedata.normalize("NFKC", text).casefold()
                   if character.isalnum())


def atomic_write(path, value, mode=None, *, durable=False):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as output:
        staged = Path(output.name)
        try:
            json.dump(value, output, ensure_ascii=False, separators=(",", ":"))
            if durable:
                output.flush()
                os.fsync(output.fileno())
        except BaseException:
            output.close()
            staged.unlink(missing_ok=True)
            raise
    try:
        if mode is not None:
            staged.chmod(mode)
        os.replace(staged, path)
        if durable and os.name != "nt":
            directory = os.open(path.parent, os.O_RDONLY | os.O_DIRECTORY)
            try:
                os.fsync(directory)
            finally:
                os.close(directory)
    finally:
        staged.unlink(missing_ok=True)


def title_source(url):
    try:
        link = urlsplit(url)
        if (link.scheme == "https" and link.hostname and link.path.startswith("/") and
                link.username is None and link.password is None and link.port in (None, 443) and
                len(url) <= 1024 and not any(c.isspace() or ord(c) < 32 or c == "\\" for c in url)):
            return link.hostname
    except (TypeError, ValueError):
        pass
    return None


def news_date(value):
    try:
        result = parsedate_to_datetime(value)
    except (TypeError, ValueError):
        try:
            result = datetime.fromisoformat(value)
        except (TypeError, ValueError):
            return None
    return result if result.tzinfo else None


def headline(label, title, link, stamp):
    return {"id": "news-" + hashlib.sha256(link.encode()).hexdigest()[:24],
            "text": title, "topic": "GENERAL", "kind": "NEWS",
            "sourceTitle": label, "sourceUrl": link, "publishedAt": stamp.isoformat()}


def feed_headlines(label, url, now, since):
    host = title_source(url).removeprefix("www.")
    parser = ET.XMLPullParser(events=("end",))
    entries = []
    read = 0
    request = urllib.request.Request(url, headers={"User-Agent": "ClassTools-HomeContext/2.0"})
    with OPENER.open(request, timeout=7) as response:
        while read < 2 * 1024 * 1024 and len(entries) < 12:
            chunk = response.read(8192)
            if not chunk:
                break
            read += len(chunk)
            parser.feed(chunk)
            for _, item in parser.read_events():
                if item.tag != "item":
                    continue
                title = " ".join(unescape(item.findtext("title", "")).split())
                link = item.findtext("link", "").strip()
                stamp = news_date(item.findtext("pubDate", ""))
                source = title_source(link)
                item.clear()
                if (not source or not (source == host or source.endswith("." + host)) or
                        not valid_news_title(title) or not stamp or not since <= stamp <= now):
                    continue
                entries.append(headline(label, title, link, stamp))
                if len(entries) == 12:
                    break
    return entries


def valid_news_title(value):
    return (single_line(value, NEWS_TITLE_LIMIT) and not UNSUITABLE.search(value)
            and bool(re.search(r"教育|科技|科研|航天|人工智能|气象|博物馆|图书馆|铁路|公交|交通|数字|通信|校园|高校|学校|大学|公共服务|科普|软件|互联网|计算机|国家统计局", value)))


def verify_headline(row):
    # This publisher exposes an explicit original publication timestamp in the
    # article. Match both it and its own byline, excluding syndicated items.
    if row["sourceTitle"] != "中国新闻网":
        return False
    request = urllib.request.Request(row["sourceUrl"], headers={"User-Agent": "ClassTools-HomeContext/2.0"})
    try:
        with OPENER.open(request, timeout=4) as response:
            if response.geturl() != row["sourceUrl"]:
                return False
            raw = response.read(128 * 1024).decode("utf-8")
    except (OSError, ValueError, HTTPException):
        return False
    title = re.search(r"<title>(.*?)</title>", raw, re.S | re.I)
    stamp = re.search(r'id="pubtime_baidu">\s*(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d)', raw)
    byline = re.search(r"""class=['"]source['"]>\s*中国新闻网\s*</a>""", raw)
    if not title or not stamp or not byline:
        return False
    original = unescape(title[1]).strip().removesuffix("-中新网")
    published = parse_time(stamp[1].replace(" ", "T") + "+08:00")
    return original == row["text"] and published == parse_time(row["publishedAt"])


def fresh_news(now):
    def fetch(feed):
        try:
            return feed_headlines(*feed, now, now - NEWS_LIFETIME)
        except (OSError, ValueError, ET.ParseError, HTTPException):
            return []

    with ThreadPoolExecutor(max_workers=len(NEWS_FEEDS)) as pool:
        rows = [row for group in pool.map(fetch, NEWS_FEEDS) for row in group]
    rows.sort(key=lambda row: parse_time(row["publishedAt"]), reverse=True)
    with ThreadPoolExecutor(max_workers=4) as pool:
        return [row for row, confirmed in zip(rows[:8], pool.map(verify_headline, rows[:8])) if confirmed]


def batch_window(now, minutes):
    duration = minutes * 60
    start = datetime.fromtimestamp(int(now.timestamp()) // duration * duration, timezone.utc)
    midnight = now.astimezone(SHANGHAI).replace(hour=0, minute=0, second=0, microsecond=0)
    return max(start, midnight), min(start + timedelta(seconds=duration), midnight + timedelta(days=1))


def publication_slot(now, minutes):
    start, end = batch_window(now, minutes)
    window_start, window_end = batch_window(now, WINDOW_MINUTES)
    return max(start, window_start), min(end, window_end)


def validate_older_keys(older):
    if not isinstance(older, dict) or any(
            not key or type(stamp) is not int or not 0 < stamp < 253402300800 for key, stamp in older.items()):
        raise ValueError("invalid older publication keys")


def stored_batch(path, *, required=False):
    try:
        raw = path.read_bytes()
        if len(raw) <= MAX_STATE_BYTES:
            value = json.loads(raw)
            if isinstance(value, dict) and value.get("source") == BATCH_SOURCE:
                if required and value.get("schema") in (8, 9, BATCH_SCHEMA) and not all(
                        isinstance(value.get(k), list) for k in ("windows", "withdrawn", "catalogIds", "entries")):
                    raise ValueError("incomplete publication ledger")
                if required and value.get("schema") == BATCH_SCHEMA:
                    validate_older_keys(value.get("olderKeys"))
                return value
    except FileNotFoundError:
        if not required:
            return {}
        raise
    except (OSError, ValueError, TypeError):
        if required:
            raise
    if required:
        raise ValueError("invalid published rotation state")
    return {}


@lru_cache(maxsize=1)
def catalog():
    rows, seen, tokens = {}, set(), defaultdict(set)
    for row, _ in editorial_rows():
        key = normalized(row["text"])
        if key in rows or not editorial_length(row):
            raise ValueError("invalid or duplicate live record: " + row["text"])
        aliases = identity(row, normalized)
        related = set().union(*(tokens[t] for t in similarity_tokens(key)))
        if seen & aliases or any(similar(row, rows[k], normalized) for k in related):
            raise ValueError("equivalent live records require editorial review: " + row["text"])
        seen.update(aliases)
        for token in similarity_tokens(key):
            tokens[token].add(key)
        rows[key] = dict(row, id="source-" + digest(key)[:24])
    return rows


def news_is_current(row, now, end):
    time = parse_time(row.get("publishedAt"))
    url = row.get("sourceUrl")
    host = title_source(url) if isinstance(url, str) else None
    return (time is not None and time <= now and end <= time + NEWS_LIFETIME
            and valid_news_title(row.get("text")) and any(
                row.get("sourceTitle") == name and host
                and (host == domain or host.endswith("." + domain))
                for name, feed in NEWS_FEEDS for domain in (title_source(feed).removeprefix("www."),)
            ))


def valid_row(row, now, end, reviewed):
    if not isinstance(row, dict):
        return False
    kind, text = row.get("kind"), row.get("text")
    if (not isinstance(kind, str) or kind not in TARGETS or not single_line(text, CARD_TEXT_LIMIT)
            or UNSUITABLE.search(text) or not normalized(text)):
        return False
    if (("translation" in row and not single_line(row["translation"], CARD_TEXT_LIMIT))
            or ("sourceTitle" in row and not single_line(row["sourceTitle"], 180))):
        return False
    if "sourceUrl" in row and (not isinstance(row["sourceUrl"], str) or not title_source(row["sourceUrl"])):
        return False
    if kind == "NEWS":
        return news_is_current(row, now, end)
    if kind in ENGLISH_GROUPS:
        if not row.get("translation") or not row.get("sourceTitle"):
            return False
        if not row.get("generated") and not row.get("sourceUrl"):
            return False
    return editorial_length(row) and row == reviewed.get(normalized(text))


def complete_batch(value, start, end, now):
    if (value.get("schema") != BATCH_SCHEMA or value.get("reviewVersion") != REVIEW_VERSION
            or parse_time(value.get("slotStart")) != start or parse_time(value.get("expiresAt")) != end):
        return {}
    rows = value.get("entries")
    if not isinstance(rows, list) or len(rows) > TARGET_BATCH_SIZE:
        return {}
    reviewed = catalog()
    clean = {}
    for row in rows:
        if valid_row(row, now, end, reviewed):
            clean.setdefault(normalized(row["text"]), row)
    return value if len(clean) == len(rows) else {}


def active_batch(value, now, policy):
    start, end = publication_slot(now, policy["periodMinutes"])
    generated = parse_time(value.get("generatedAt"))
    return complete_batch(value, start, end, now) if generated and start <= generated <= now else {}


def digest(value):
    return hashlib.sha256(json_bytes(value)).hexdigest()


def json_bytes(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode("utf-8")


def validate_card_policy(value):
    def number(item, minimum, maximum):
        return type(item) is int and minimum <= item <= maximum

    if not isinstance(value, dict) or len(json_bytes(value)) > 8000:
        raise ValueError("invalid card channel size")
    if not all(number(value.get(key), low, high) for key, low, high in (
            ("periodMinutes", 5, 120), ("pollSeconds", 30, 900), ("recentHours", 1, 168))):
        raise ValueError("invalid card channel cadence")
    show, groups = (value.get(key) for key in ("show", "groups"))
    hidden = value.get("hiddenCredits", [])
    if not isinstance(hidden, list) or len(hidden) > 24 or not all(single_line(item, 120) for item in hidden):
        raise ValueError("invalid hidden credits")
    if not isinstance(show, dict) or any(type(show.get(key)) is not bool for key in
                                        ("phrase", "date", "greeting", "weather", "atmosphere")):
        raise ValueError("invalid card sections")
    if not isinstance(groups, dict) or not 1 <= len(groups) <= 24:
        raise ValueError("invalid card groups")
    for key, rule in groups.items():
        if (not re.fullmatch(r"[A-Z][A-Z0-9_]{0,31}", key) or not isinstance(rule, dict) or
                not single_line(rule.get("label"), 24) or not number(rule.get("weight"), 0, 10) or
                type(rule.get("english", False)) is not bool or rule.get("size", "auto") not in ("auto", "large", "extraLarge")):
            raise ValueError("invalid card group")
    return {key: item for key, item in value.items() if key not in ("toneWeight", "contextSlack", "contexts")}


def card_policy(defaults, state):
    for path in (state.with_name("card_channel.json"), defaults):
        try:
            return validate_card_policy(json.loads(path.read_text(encoding="utf-8")))
        except (OSError, ValueError, TypeError):
            continue
    raise ValueError("missing card channel policy")


def single_line(value, limit):
    return (isinstance(value, str) and value == value.strip() and not any(0xD800 <= ord(c) <= 0xDFFF for c in value) and
            0 < len(value.encode("utf-16-le")) // 2 <= limit and
            not any(unicodedata.category(c) in ("Cc", "Zl", "Zp") for c in value))


def english_typography(path):
    try:
        value = json.loads(path.read_text(encoding="utf-8"))["englishTypography"]
        if value in ENGLISH_TYPOGRAPHY:
            return value
    except (OSError, ValueError, TypeError, KeyError):
        pass
    return "large"


def policy_revision(policy):
    return digest([policy, BATCH_SCHEMA, REVIEW_VERSION, editorial_revision()])


@lru_cache(maxsize=1)
def editorial_revision():
    return digest([WINDOW_MINUTES, WINDOW_TARGET, CHINESE_TARGET, COOLDOWN_HOURS,
                   WINDOW_SHARES, EDITORIAL_LIMITS, list(editorial_rows())])


def batch_content(path, now, defaults, view, *, legacy_english_filter=False):
    policy = card_policy(defaults, path)
    start, end = publication_slot(now, policy["periodMinutes"])
    batch = ensure_batch(path, now, policy)
    if not batch:
        raise ValueError("request was superseded by a newer batch")
    context = batch.get("context")
    if not valid_weather(context, now):
        context = None
    generated = batch.get("generatedAt", start.isoformat())
    label = start.astimezone(SHANGHAI).strftime("%m-%d %H:%M 批次")
    typography = english_typography(path.with_name("presentation.json"))
    sections = policy["show"]
    items, deployed, library = [], [], []
    for row in batch.get("entries", []):
        row = {key: value for key, value in row.items() if key not in EDITORIAL_FIELDS}
        if row["kind"] != "NEWS":
            row["topic"] = "ENGLISH" if row["kind"] in ENGLISH_GROUPS else "GENERAL"
        group = policy["groups"].get(row["kind"], {})
        enabled = sections["phrase"]
        library.append(dict(row, contentBatch=label, inCurrentBatch=enabled))
        if not enabled:
            continue
        text = row["text"]
        caption = row.get("translation")
        credit = row.get("sourceTitle")
        link = row.get("sourceUrl")
        stamp = parse_time(row["publishedAt"]) if row["kind"] == "NEWS" else None
        english = row["kind"] in ENGLISH_GROUPS
        item = {"id": "card-" + digest(normalized(text) or text)[:24], "group": row["kind"], "text": text,
                "weight": 1, "requires": ["pref:english"] if english else [], "avoids": [],
                "score": 0, "tone": "", "size": group.get("size", "auto")}
        # Harmony build 1000030 filters only ENGLISH_SENTENCE. The channel
        # carries both kinds as English for unidentified clients; author,
        # membership, card IDs and the management/period classifications survive.
        if legacy_english_filter and english:
            item["group"] = "ENGLISH_SENTENCE"
        if item["size"] == "auto":
            item["size"] = typography if english else "large"
        if row.get("cues"):
            item["cues"] = row["cues"]
            item["strict"] = row.get("strict", False)
        if caption:
            item["caption"] = caption
        if credit and credit not in policy.get("hiddenCredits", []):
            item["credit"] = credit + stamp.astimezone(SHANGHAI).strftime(" · %m月%d日 %H:%M") if stamp else credit
            if link:
                item["url"] = link
        items.append(item)
        # Earlier period consumers validate every rotation ID, including those
        # for sourced works. Their legacy prefixes differ from channel IDs.
        legacy_kind = "ai" if row.get("generated") else "manual"
        legacy_id = row["id"] if stamp else legacy_kind + "-" + item["id"].removeprefix("card-")
        legacy = dict(row, id=legacy_id, tone="GENTLE")
        if stamp:
            legacy["summary"] = text
        deployed.append(legacy)
    channel = {"source": CHANNEL_SOURCE, "pollSeconds": policy["pollSeconds"], "recentHours": policy["recentHours"],
               "show": sections, "contextSlack": 0, "toneWeight": 0, "policyRevision": policy_revision(policy), "items": items}
    channel["revision"] = digest([generated, end.isoformat(), channel])
    result = {"generatedAt": generated, "expiresAt": end.isoformat(), "entries": [], "batchContext": context}
    if view == "channel":
        result["card"] = channel
    else:
        rows = library if view == "library" else deployed
        result["rotation"] = {"entries": rows, "revision": digest([channel["revision"], rows])}
        result["englishTypography"] = typography
        if view == "library":
            result["cardTypes"] = {kind: {**policy["groups"].get(kind, {}), "label": label}
                                   for kind, label in BATCH_LABELS.items()}
            result["cardDeployment"] = {"generatedAt": generated, "expiresAt": end.isoformat(),
                                        "revision": channel["revision"], "batchLabel": label,
                                        "ready": bool(batch["entries"]), "supply": batch["supply"]}
    if len(json_bytes(result)) > MAX_CONTENT_BYTES:
        raise ValueError("card channel payload exceeds client capacity")
    return result


def batch_context(weather, now, slot_time):
    if not weather or weather.get("regionId") != "minhou" or not valid_weather(weather, now):
        return None
    local = slot_time.astimezone(SHANGHAI)
    hours = local.hour
    part = "清晨" if 5 <= hours < 9 else "白天" if 9 <= hours < 17 else "傍晚" if 17 <= hours < 20 else "夜间"
    same_day = now.astimezone(SHANGHAI).date() == local.date()
    return {"regionId": "minhou", "location": "福建省福州市闽侯县", "localTime": local.isoformat(),
            "timeZone": "Asia/Shanghai", "timeOfDay": part, "validTime": weather["validTime"], "conditionText": weather["conditionText"],
            "conditionCode": weather["conditionCode"], "temperatureC": weather.get("temperatureC"),
            "sunrise": weather.get("sunrise") if same_day else None, "sunset": weather.get("sunset") if same_day else None}


def batch_state(start, end, ready, context, entries):
    return {"source": BATCH_SOURCE, "schema": BATCH_SCHEMA, "reviewVersion": REVIEW_VERSION,
            "slotStart": start.isoformat(), "generatedAt": ready.isoformat(), "expiresAt": end.isoformat(),
            "context": context, "entries": entries}


@contextmanager
def batch_lock(path):
    # Production has a separate API and timer process. Windows hosts use the
    # thread lock for local rehearsal.
    with BATCH_LOCK:
        if os.name == "nt":
            yield
            return
        import fcntl

        path.parent.mkdir(parents=True, exist_ok=True)
        with path.with_suffix(".lock").open("a") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            yield


def read_news(path):
    try:
        raw = path.with_name(NEWS_FILE).read_bytes()
        if len(raw) <= MAX_BATCH_BYTES:
            rows = json.loads(raw)
            if isinstance(rows, dict):
                fetched = parse_time(rows.get("fetchedAt"))
                entries = rows.get("entries")
                if fetched and isinstance(entries, list):
                    return [row for row in entries[:24] if isinstance(row, dict) and
                            (stamp := parse_time(row.get("publishedAt"))) and stamp <= fetched]
    except (OSError, ValueError, TypeError):
        pass
    return []


def history_entry(row):
    return {key: row[key] for key in ("kind", "text", "translation", "meaning", "original", "sourceUrl",
                                     "publishedAt", "sourceTitle", "locator") if key in row}


def fill_window(eligible, cooling, rows, previous_keys, window_start):
    floor = datetime.min.replace(tzinfo=timezone.utc)
    eligible.sort(key=lambda row: (
        max((previous_keys.get(key, floor) for key in identity(row, normalized)), default=floor),
        digest([window_start.isoformat(), row["text"]]),
    ))
    if len(rows) < WINDOW_TARGET:
        # Reserve enough seats for Chinese readers before balancing the
        # remaining editorial types. NEWS has its own two seats.
        eligible_chinese = [row for row in eligible if row["kind"] not in ENGLISH_GROUPS]
        chinese_needed = max(0, CHINESE_TARGET - sum(row["kind"] not in ENGLISH_GROUPS for row in rows))
        eligible_english = [row for row in eligible if row["kind"] in ENGLISH_GROUPS]
        english = sum(row["kind"] in ENGLISH_GROUPS for row in rows)
        english_needed = max(0, WINDOW_TARGET - CHINESE_TARGET - english)
        groups = [(eligible_chinese, chinese_needed), (eligible_english, english_needed)]
        # A bilingual work has one seat. Alternate which language gets first
        # choice so translations cannot permanently displace the original.
        if int(window_start.timestamp()) // (WINDOW_MINUTES * 60) % 2:
            groups.reverse()
        for candidates, needed in groups:
            if not needed:
                continue
            rows = select_rows(candidates, cooling, min(WINDOW_TARGET, len(rows) + needed),
                               normalized, window=True, initial=rows, verified=catalog())
        if len(rows) < WINDOW_TARGET:
            rows = select_rows(eligible, cooling, WINDOW_TARGET, normalized, window=True, initial=rows, verified=catalog())
    return rows


def publishable_batch(previous, path, now, policy):
    start, end = publication_slot(now, policy["periodMinutes"])
    window_start, window_end = batch_window(now, WINDOW_MINUTES)
    stored_start = parse_time(previous.get("slotStart"))
    if stored_start and (stored_start > start or (parse_time(previous.get("generatedAt")) or stored_start) > now):
        return {}

    # The predecessor stored only its last live batch. Seed from that response,
    # never from minhou_prepared.json. Older slots cannot be reconstructed.
    if previous.get("schema") in (8, 9, BATCH_SCHEMA) and not all(isinstance(previous.get(k), list)
            for k in ("windows", "withdrawn", "catalogIds")):
        raise ValueError("incomplete publication ledger")
    if previous.get("schema", 0) > BATCH_SCHEMA:
        raise ValueError("unsupported publication ledger")
    history = previous.get("windows", [])
    if previous.get("schema") == 7 and stored_start and policy["show"]["phrase"]:
        _, old_end = batch_window(stored_start, LEGACY_MINUTES)
        history = [{"end": old_end.isoformat(), "rows": [
            history_entry(row) for row in previous.get("entries", [])
            if isinstance(row, dict) and row.get("kind") in TARGETS and row["kind"] != "NEWS"
            and single_line(row.get("text"), CARD_TEXT_LIMIT)
        ]}]
    for window in history:
        if not isinstance(window, dict) or not (finish := parse_time(window.get("end"))):
            raise ValueError("invalid publication window end")
        if "start" not in window and previous.get("schema") in (7, 8):
            window.update(start=(finish - timedelta(minutes=LEGACY_MINUTES)).isoformat(), schedule="4h-v2")
        begin = parse_time(window.get("start"))
        if not begin or not finish or begin >= finish or not isinstance(window.get("rows"), list) or any(
                not isinstance(r, dict) or not single_line(r.get("text"), CARD_TEXT_LIMIT) for r in window["rows"]):
            raise ValueError("invalid publication window")
        if begin <= now < finish:
            window_start, window_end = begin, finish
    reviewed = catalog()
    catalog_ids = {digest(text) for text in reviewed}
    withdrawn = set(previous.get("withdrawn", [])) | (set(previous.get("catalogIds", [])) - catalog_ids)
    for window in history:
        for row in window["rows"]:
            text = normalized(row["text"])
            if text not in reviewed:
                withdrawn.add(digest(text))
    history = [window for window in history if parse_time(window["end"]) > window_start - timedelta(days=7)]
    current = next((window for window in history if parse_time(window["end"]) == window_end and parse_time(window["start"]) == window_start), None)
    # Full snapshots are needed for fuzzy cooldown checks. Retain only
    # the latest use of each identity for the rest of the seven-day sort.
    older = previous.get("olderKeys", {} if previous.get("schema") != BATCH_SCHEMA else None)
    validate_older_keys(older)
    cutoff = (window_start - timedelta(days=7)).timestamp()
    older = {k: stamp for k, stamp in older.items() if stamp > cutoff}
    previous_keys = {k: datetime.fromtimestamp(stamp, timezone.utc) for k, stamp in older.items()}
    cooling = {}
    for window in history:
        finish = parse_time(window["end"])
        if window is current:
            continue
        for row in window["rows"]:
            for key in identity(row, normalized):
                previous_keys[key] = max(previous_keys.get(key, finish), finish)
                if finish + timedelta(hours=COOLDOWN_HOURS) <= window_start:
                    older[key] = max(older.get(key, 0), int(finish.timestamp()))
            if finish + timedelta(hours=COOLDOWN_HOURS) > window_start:
                cooling[digest(row)] = row

    history = [w for w in history if parse_time(w["end"]) + timedelta(hours=COOLDOWN_HOURS) > window_start]
    restored = dict(previous.get("restorations", {}))
    for text, row in reviewed.items():
        key = digest(text)
        event = row.get("restoreReview")
        if key in withdrawn and event and event not in restored.get(key, []):
            restored.setdefault(key, []).append(event)
            withdrawn.remove(key)
    live_catalog = {text: row for text, row in reviewed.items() if digest(text) not in withdrawn}
    news_history = previous.get("recentNews", [])
    recent_news = [row for row in news_history if isinstance(row, dict) and row.get("kind") == "NEWS"
                   and single_line(row.get("text"), CARD_TEXT_LIMIT)
                   and (stamp := parse_time(row.get("publishedAt"))) and now - timedelta(days=7) <= stamp <= now]
    rows = []
    if policy["show"]["phrase"]:
        eligible = [row for row in live_catalog.values() if valid_row(row, now, end, live_catalog)]
        if current is not None:
            # Keep the published membership, but always repair credits and
            # captions from the live catalog and remove withdrawn items.
            keys = {normalized(row["text"]) for row in current["rows"]}
            if previous.get("policyRevision") == policy_revision(policy):
                rows = [row for row in previous["entries"] if valid_row(row, now, end, live_catalog)
                        and row["kind"] != "NEWS"]
            else:
                pinned = [row for row in eligible if normalized(row["text"]) in keys]
                rows = select_rows(pinned, cooling, WINDOW_TARGET, normalized, window=True)
            eligible = [row for row in eligible if normalized(row["text"]) not in keys]
            cooling.update({digest(row): row for row in current["rows"]})

        # Use previously unseen or least recently supplied identities first.
        # Per-window hashing provides deterministic tie-breaking without
        # changing stable card IDs.
        rows = fill_window(eligible, cooling, rows, previous_keys, window_start)
        chinese = sum(row["kind"] not in ENGLISH_GROUPS for row in rows)
        if current is None:
            current = {"start": window_start.isoformat(), "end": window_end.isoformat(), "schedule": SCHEDULE, "rows": []}
            history.append(current)
        # Preserve the union of what was live in this window, including rows
        # withdrawn mid-window. A revision must never shorten their cooldown.
        snapshots = [*current["rows"], *(history_entry(row) for row in rows)]
        current["rows"] = list({digest(row): row for row in snapshots}.values())
        news_rows = [row for row in read_news(path) if valid_row(row, now, end, reviewed)]
        prior = {normalized(row["text"]): row for row in recent_news}
        # Preserve already published news during a same-slot policy repair only.
        existing_news = [row for row in previous.get("entries", []) if isinstance(row, dict)
                         and row.get("kind") == "NEWS" and valid_row(row, now, end, reviewed)] if stored_start == start else []
        rows.extend(select_rows(news_rows, prior, 2, normalized, initial=existing_news))
    else:
        chinese = 0

    context = None
    try:
        saved = json.loads(path.with_name(CONTEXT_FILE).read_text(encoding="utf-8"))
        if valid_weather(saved, now):
            context = batch_context(saved, now, start)
    except (OSError, ValueError, TypeError, KeyError):
        pass
    value = batch_state(start, end, now, context, rows)
    evergreen = sum(row["kind"] != "NEWS" for row in rows)
    english = evergreen - chinese
    shortfalls = []
    if policy["show"]["phrase"]:
        if evergreen < WINDOW_TARGET:
            shortfalls.append("evergreen")
        if chinese < CHINESE_TARGET:
            shortfalls.append("chinese")
        if english < WINDOW_TARGET - CHINESE_TARGET:
            shortfalls.append("english")
    cool_until_next = set().union(*(identity(r, normalized)
        for w in history if parse_time(w["end"]) + timedelta(hours=COOLDOWN_HOURS) > window_end
        for r in w["rows"]))
    reserve = [r for r in live_catalog.values() if valid_row(r, now, end, live_catalog)]
    next_pool = [r for r in reserve if not identity(r, normalized) & cool_until_next]
    next_chinese = sum(r["kind"] not in ENGLISH_GROUPS for r in next_pool)
    next_english = len(next_pool) - next_chinese
    projected_history = {digest(r): r for w in history if parse_time(w["end"])
                         + timedelta(hours=COOLDOWN_HOURS) > window_end for r in w["rows"]}
    for w in history:
        for r in w["rows"]:
            for key in identity(r, normalized):
                previous_keys[key] = max(previous_keys.get(key, parse_time(w["end"])), parse_time(w["end"]))
    next_rows = fill_window(next_pool, projected_history, [], previous_keys, window_end)
    next_en = sum(r["kind"] in ENGLISH_GROUPS for r in next_rows)
    value.update(restorations=restored, olderKeys=older, windows=history, withdrawn=sorted(withdrawn), catalogIds=sorted(catalog_ids),
                 policyRevision=policy_revision(policy),
                 recentNews=list({normalized(row["text"]): row for row in [
                     *recent_news, *(history_entry(row) for row in rows if row["kind"] == "NEWS"),
                 ]}.values()),
                 supply={"evergreen": evergreen, "chinese": chinese, "english": english,
                         "shortfalls": shortfalls, "degraded": bool(shortfalls),
                         "windowStart": window_start.isoformat(), "windowEnd": window_end.isoformat(),
                         "schedule": current["schedule"] if current else SCHEDULE, "reviewVersion": REVIEW_VERSION,
                         "deficit": {"evergreen": max(0, WINDOW_TARGET - evergreen), "chinese": max(0, CHINESE_TARGET - chinese),
                                     "english": max(0, WINDOW_TARGET - CHINESE_TARGET - english)} if policy["show"]["phrase"] else {},
                         "subtypes": dict(Counter(r["subtype"] for r in rows if r["kind"] != "NEWS")),
                         "reserve": dict(Counter(r["subtype"] for r in reserve)),
                         "cooling": len({normalized(r["text"]) for w in history if w is not current
                                        and parse_time(w["end"]) + timedelta(hours=COOLDOWN_HOURS) > window_start for r in w["rows"]}),
                         "nextEligibleChinese": next_chinese, "nextEligibleEnglish": next_english,
                         "nextProjected": {"chinese": len(next_rows) - next_en, "english": next_en},
                         "nextCapacityRisk": len(next_rows) - next_en < CHINESE_TARGET or next_en < WINDOW_TARGET - CHINESE_TARGET})
    if len(json_bytes(value)) > MAX_STATE_BYTES or len(json_bytes(rows)) + 380 * len(rows) > MAX_BATCH_BYTES:
        raise ValueError("rotation exceeds size limit")
    return value


def ensure_batch(path, now, policy):
    rotation = path.with_name(ROTATION_FILE)
    with batch_lock(path):
        previous = stored_batch(rotation, required=True) if rotation.exists() else stored_batch(path)
        if previous.get("policyRevision") == policy_revision(policy):
            current = active_batch(previous, now, policy)
            if current:
                return current
        value = publishable_batch(previous, path, now, policy)
        if value:
            atomic_write(rotation, value, durable=True)
        return value


def generate_batch(path, clock, read_weather):
    # A refresh only stages verified upstream news. The first public GET
    # commits the eligible batch and its history together.
    now = clock()
    news = fresh_news(now)
    if news:
        atomic_write(path.with_name(NEWS_FILE), {"fetchedAt": now.isoformat(), "entries": news})
    try:
        weather = read_weather()
        if valid_weather(weather, clock()) and weather.get("regionId") == "minhou":
            atomic_write(path.with_name(CONTEXT_FILE), weather)
    except (OSError, ValueError, TypeError, KeyError, HTTPException):
        pass
    return "sources_refreshed" if news else "sources_unchanged"


def read_regions(path):
    regions = {"minhou": (26.15, 119.15)}
    if path and path.is_file():
        for line in path.read_text(encoding="utf-8").splitlines():
            cols = line.split("\t")
            if len(cols) == 5 and re.fullmatch(r"[0-9]{1,12}", cols[0]):
                latitude, longitude = map(float, cols[3:5])
                if 17 <= latitude <= 55 and 73 <= longitude <= 136:
                    regions[cols[0]] = (latitude, longitude)
    return regions


def provider_call(host, key):
    address = urlsplit("https://" + host)
    if (not address.hostname or not address.hostname.endswith(".qweatherapi.com")
            or address.netloc != host or address.path or address.query or address.fragment
            or address.username is not None or address.port not in (None, 443)):
        raise ValueError("invalid_weather_host")

    def fetch(path):
        request = urllib.request.Request("https://" + host + path, headers={
            "X-QW-Api-Key": key, "Accept": "application/json", "Accept-Encoding": "gzip",
        })
        with OPENER.open(request, timeout=5) as response:
            if response.headers.get("Content-Encoding", "").lower() == "gzip":
                with gzip.GzipFile(fileobj=response) as wrapped:
                    raw = wrapped.read(MAX_CONTENT_BYTES + 1)
            else:
                raw = response.read(MAX_CONTENT_BYTES + 1)
        if len(raw) > MAX_CONTENT_BYTES:
            raise ValueError("weather_response_too_large")
        return json.loads(raw)

    return fetch


def valid_weather(value, now):
    stamp = parse_time(value.get("validTime")) if value else None
    return stamp is not None and timedelta(0) <= now - stamp < FRESHNESS


class WeatherAdapter:
    def __init__(self, regions, fetch):
        self.regions = regions
        self.fetch = fetch
        self.attempts = {}
        self.observations = {}
        self.sun = {}
        self.locks = defaultdict(Lock)
        self.slots = BoundedSemaphore(4)

    def get(self, region, now):
        if self.fetch is None:
            return None
        with self.locks[region]:
            attempted, interval = self.attempts.get(region, (None, WEATHER_RETRY))
            old = self.observations.get(region)
            if attempted is not None and timedelta(0) <= now - attempted < interval:
                return old if valid_weather(old, now) else None
            if not self.slots.acquire(blocking=False):
                return old if valid_weather(old, now) else None
            try:
                value = self.read(region, now, old)
            except (OSError, ValueError, TypeError, KeyError, HTTPException, RecursionError):
                value = None
            finally:
                self.slots.release()
            self.attempts[region] = (now, WEATHER_INTERVAL if value else WEATHER_RETRY)
            if value:
                self.observations[region] = value
            return value or (old if valid_weather(old, now) else None)

    def read(self, region, now, old):
        lat, lon = self.regions[region]
        response = self.fetch(f"/weather/v1/current/{lat:.2f}/{lon:.2f}?lang=zh")
        if not isinstance(response, dict) or not valid_weather(response, now):
            return None
        observed = parse_time(response["validTime"])
        code = int(response["condition"]["code"])
        description = response["condition"]["text"]
        if not 100 <= code < 999 or not isinstance(description, str) or not description.strip():
            return None
        temperature = response.get("temperature")
        celsius = temperature.get("value") if isinstance(temperature, dict) and temperature.get("unit") in ("℃", "°C") else None
        if type(celsius) not in (int, float) or not math.isfinite(celsius) or not -90 <= celsius <= 65:
            celsius = None
        # The provider may omit seconds, which Android's Instant parser requires.
        value = {"regionId": region, "validTime": observed.isoformat(), "conditionCode": code,
                 "conditionText": " ".join(description.split())[:40], "temperatureC": celsius,
                 "attributions": self.attributions(response.get("metadata"))}
        if old and old["temperatureC"] is not None and celsius is not None:
            elapsed = observed - parse_time(old["validTime"])
            value["cooling"] = WEATHER_INTERVAL <= elapsed <= FRESHNESS and old["temperatureC"] - celsius >= 3
        if code == 100:
            sun = self.daylight(region, now)
            if sun:
                value.update({"sunrise": sun["sunrise"], "sunset": sun["sunset"]})
                value["attributions"] = list(dict.fromkeys(value["attributions"] + sun["attributions"]))
        return value

    @staticmethod
    def attributions(metadata):
        values = metadata.get("attributions") if isinstance(metadata, dict) else None
        return [value for value in values if isinstance(value, str) and value] if isinstance(values, list) else []

    def daylight(self, region, now):
        day = now.astimezone(SHANGHAI).date()
        saved = self.sun.get(region)
        if saved and saved[0] == day:
            return saved[1]
        lat, lon = self.regions[region]
        try:
            query = urlencode({"location": f"{lon:.2f},{lat:.2f}", "date": day.strftime("%Y%m%d")})
            data = self.fetch("/v7/astronomy/sun?" + query)
            if not isinstance(data, dict) or data.get("code") != "200":
                return None
            rise, setting = parse_time(data.get("sunrise")), parse_time(data.get("sunset"))
            if rise is None or setting is None or setting <= rise or any(
                stamp.astimezone(SHANGHAI).date() != day for stamp in (rise, setting)
            ):
                return None
            attributions = self.attributions({"attributions": data.get("refer", {}).get("sources")})
            value = {"sunrise": rise.isoformat(), "sunset": setting.isoformat(), "attributions": attributions}
            self.sun[region] = (day, value)
            return value
        except (OSError, ValueError, TypeError, AttributeError, HTTPException):
            return None


class HomeContextServer(ThreadingHTTPServer):
    def __init__(self, address, batch_file, weather, clock=lambda: datetime.now(timezone.utc), defaults=None):
        super().__init__(address, HomeContextHandler)
        self.batch_file = batch_file
        self.defaults = defaults or Path(__file__).with_name("home_context") / "card_channel.json"
        self.weather = weather
        self.clock = clock


class HomeContextHandler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        try:
            target = urlsplit(self.path)
        except ValueError:
            self.send_json(400, {"error": "invalid_request"})
            return
        now = self.server.clock()
        if target.path == CONTENT_PATH and target.query in ("", "view=period", "view=library", "view=channel"):
            try:
                user_agent = self.headers.get("User-Agent", "")
                value = batch_content(self.server.batch_file, now, self.server.defaults,
                                      target.query.removeprefix("view="),
                                      legacy_english_filter=not user_agent.lower().startswith("okhttp/"))
            except (OSError, ValueError, TypeError, KeyError):
                self.send_json(503, {"error": "rotation_unavailable"})
                return
        elif target.path == WEATHER_PATH:
            params = parse_qs(target.query, max_num_fields=4) if target.query.count("&") < 4 else {}
            regions = params.get("region", ())
            if len(regions) != 1 or len(params) != 1 or regions[0] not in self.server.weather.regions:
                self.send_json(400, {"error": "unknown_region"})
                return
            value = self.server.weather.get(regions[0], now)
        else:
            self.send_json(404, {"error": "not_found"})
            return
        if value is None:
            self.send_json(503, {"error": "unavailable"})
        else:
            self.send_json(200, value)

    def send_json(self, status, payload):
        body = json_bytes(payload)
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("generate", "serve", "edit-rotation"))
    parser.add_argument("--state-dir", type=Path, required=True)
    parser.add_argument("--regions", type=Path)
    parser.add_argument("--card-policy", type=Path, default=Path(__file__).with_name("home_context") / "card_channel.json")
    # Keep the old console and previously installed service unit from enabling manual content.
    parser.add_argument("--rotation-defaults", type=Path, help=argparse.SUPPRESS)
    parser.add_argument("--request", help=argparse.SUPPRESS)
    parser.add_argument("--port", type=int, default=8097)
    args = parser.parse_args()
    defaults = args.rotation_defaults.with_name("card_channel.json") if args.rotation_defaults else args.card_policy
    path = args.state_dir / BATCH_FILE
    if args.action == "edit-rotation":
        print('{"result":"readonly"}')
        return 0

    if args.action == "generate":
        clock = lambda: datetime.now(timezone.utc)
        def read_weather():
            with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(
                    f"http://127.0.0.1:{args.port}{WEATHER_PATH}?region=minhou", timeout=12) as response:
                return json.loads(response.read(MAX_CONTENT_BYTES))

        try:
            result = generate_batch(path, clock, read_weather)
        except (OSError, ValueError, TypeError, KeyError, IndexError, AttributeError, HTTPException) as error:
            print(f"home-context: batch unavailable ({type(error).__name__}: {str(error)[:120]})")
            return 1
        print("home-context: " + result)
        return 0

    host = os.environ.get("CT_QWEATHER_API_HOST", "").strip()
    key = read_credential("qweather-api-key") or os.environ.get("CT_QWEATHER_API_KEY", "").strip()
    try:
        provider = provider_call(host, key) if host and key else None
    except ValueError:
        print("home-context: invalid QWeather host; weather unavailable")
        provider = None
    with HomeContextServer(("127.0.0.1", args.port), path,
                           WeatherAdapter(read_regions(args.regions), provider), defaults=defaults) as server:
        print(f"home-context: listening on localhost:{server.server_port}", flush=True)
        server.serve_forever()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
