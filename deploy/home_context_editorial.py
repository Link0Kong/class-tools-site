"""Editorial selection rules for the existing workbench channel."""

import re
from collections import Counter
from difflib import SequenceMatcher
import json
from functools import lru_cache
from pathlib import Path

TARGETS = {"FUN": 35, "POETRY": 25, "ENGLISH_SENTENCE": 20,
           "ENGLISH_QUOTE": 10, "INTERACTION": 5, "NEWS": 5}
REVIEW_VERSION = "editorial-20261202-v3"
SCHEDULE = "2h-v1"
LEGACY_MINUTES = 240
WINDOW_MINUTES = 120
WINDOW_SHARES = {"work": 10, "poetry": 5, "fun": 2, "interaction": 1,
                 "english_sentence": 2, "english_quote": 2}
WINDOW_TARGET = sum(WINDOW_SHARES.values())
ENGLISH_TARGET = sum(v for k, v in WINDOW_SHARES.items() if k.startswith("english_"))
CHINESE_TARGET = WINDOW_TARGET - ENGLISH_TARGET
COOLDOWN_HOURS = 24
EDITORIAL_LIMITS = {"english_words": 14, "english_text": 80, "english_caption": 24, "chinese_work": 30}
ENGLISH_WORD = re.compile(r"[A-Za-z]+(?:['’][A-Za-z]+)*|[0-9]+")
STATES = {"unverified", "pending", "approved", "live", "paused", "withdrawn"}
CATALOG_PATH = Path(__file__).with_name("home_context_catalog.jsonl")


@lru_cache(maxsize=1)
def records():
    rows = [json.loads(line) for line in CATALOG_PATH.read_text(encoding="utf-8").splitlines() if line]
    for row in rows:
        if row["status"] not in STATES:
            raise ValueError("unknown editorial status")
        if row["status"] == "live":
            if not all(row.get(k) for k in ("rights", "review", "reviewDate", "meaning", "topic", "form")):
                raise ValueError("missing review evidence: " + row["text"])
            if not row.get("generated") and not all(row.get(k) for k in
                    ("sourceUrl", "sourceTitle", "author", "work", "locator", "original", "edition")):
                raise ValueError("incomplete source: " + row["text"])
    return rows


def editorial_rows():
    for record in records():
        if record["status"] == "live":
            row = {k: record[k] for k in ("kind", "subtype", "text", "meaning", "topic", "sourceTitle",
                   "sourceUrl", "translation", "generated", "original", "author", "work", "locator",
                   "form", "collection", "restoreReview") if k in record}
            yield dict(row, reviewVersion=REVIEW_VERSION), record["review"]


def editorial_length(row):
    text = row["text"]
    if row["kind"].startswith("ENGLISH_"):
        # Apostrophes inside words stay together. Hyphenated components count
        # separately. Character limits include spaces and punctuation.
        return (len(ENGLISH_WORD.findall(text)) <= EDITORIAL_LIMITS["english_words"]
                and len(text) <= EDITORIAL_LIMITS["english_text"]
                and 0 < len(row.get("translation", "")) <= EDITORIAL_LIMITS["english_caption"])
    if row.get("subtype") in ("work", "translated_work"):
        return len(text) <= EDITORIAL_LIMITS["chinese_work"]
    return True


def identity(row, normalize):
    keys = {normalize(value) for key in ("text", "translation", "meaning", "original")
            if (value := row.get(key)) and normalize(value)}
    if row.get("locator") and row.get("sourceUrl"):
        keys.add(row["sourceUrl"] + "#" + row["locator"])
    return keys


NEAR_THEMES = (
    re.compile(r"慢[一]?点|不用急|别着急|自己的节奏|给自己.{0,3}时间"),
    re.compile(r"今天也要|愿你|给自己一点"),
    re.compile(r"风带来.{1,12}时间(?:使|让).{0,8}(?:发芽|成长|生长|开花)"),
)
NEWS_EVENTS = (
    re.compile(r"航天员.*(?:抵京|抵达北京)"),
    re.compile(r"PMI|采购经理指数"),
)
NEWS_PREFIX = re.compile(r"^(?:权威发布|最新消息|最新|快讯|关注|速看)+")


def similar(row, other, normalize):
    if identity(row, normalize) & identity(other, normalize):
        return True
    left, right = (normalize(item["text"]) for item in (row, other))
    if row["kind"] == other["kind"] == "NEWS":
        if row.get("sourceUrl") and row["sourceUrl"] == other.get("sourceUrl"):
            return True
        if any(pattern.search(row["text"]) and pattern.search(other["text"]) for pattern in NEWS_EVENTS):
            return True
        left, right = NEWS_PREFIX.sub("", left), NEWS_PREFIX.sub("", right)
        if min(len(left), len(right)) >= 10 and (left in right or right in left):
            return True
        a, b = ({word[i:i + 2] for i in range(len(word) - 1)} for word in (left, right))
        if a and b and len(a & b) / min(len(a), len(b)) >= 0.75:
            return True
    return near_text(left, right)


@lru_cache(maxsize=131072)
def near_text(left, right):
    if any(pattern.search(left) and pattern.search(right) for pattern in NEAR_THEMES):
        return True
    # Even a perfect match of the shorter string cannot exceed this bound.
    return (2 * min(len(left), len(right)) >= 0.8 * (len(left) + len(right))
            and not set(left).isdisjoint(right)
            and _ratio(left, right))


def _ratio(left, right):
    matcher = SequenceMatcher(None, left, right, autojunk=False)
    return matcher.quick_ratio() >= 0.8 and matcher.ratio() >= 0.8


def select_rows(candidates, previous, maximum, normalize, *, window=False, initial=()):
    selected = list(initial)
    counts = Counter()
    authors = Counter()
    works = Counter()
    topics = Counter()
    openings = Counter()
    collections = Counter()
    shares = WINDOW_SHARES if window else TARGETS

    def group(row):
        subtype = row.get("subtype", row["kind"].lower())
        return "work" if window and subtype == "translated_work" else subtype if window else row["kind"]

    def keys(row):
        work = row.get("sourceTitle", "").split("》", 1)[0] if not row.get("generated") else ""
        author = work.split("《", 1)[0]
        return row.get("work", work), row.get("author", author), normalize(row["text"])[:5]

    def count(row):
        work, author, opening = keys(row)
        counts[group(row)] += 1
        openings[opening] += 1
        collections[row.get("collection")] += 1
        if work and row["kind"] != "NEWS":
            works[work] += 1
            authors[author] += 1
        topics[row.get("topic")] += 1

    for row in selected:
        count(row)
    recent = list(previous.values())
    history_keys = set().union(*(identity(row, normalize) for row in recent))
    buckets = {}
    for row in candidates:
        if identity(row, normalize) & history_keys:
            continue
        buckets.setdefault(group(row), []).append(row)

    while buckets and len(selected) < maximum:
        kind = max(buckets, key=lambda key: (1 - counts[key] / shares[key], shares[key]) if window
                   else (shares.get(key, 0) * (len(selected) + 1) - counts[key] * 100, 0))
        row = buckets[kind].pop(0)
        if not buckets[kind]:
            del buckets[kind]
        work, author, opening = keys(row)
        topic = row.get("topic")
        if (openings[opening] >= 2 or (work and row["kind"] != "NEWS" and (works[work] or authors[author] >= 2))
                or (window and row.get("collection") and collections[row["collection"]] >= 3)
                or (window and topic not in (None, "GENERAL") and topics[topic] >= 3)
                or (row["kind"] == "NEWS" and counts[kind] >= 2)
                or any(similar(row, other, normalize) for other in selected)
                or any(similar(row, old, normalize) for old in recent)):
            continue
        count(row)
        selected.append(row)
    return selected
