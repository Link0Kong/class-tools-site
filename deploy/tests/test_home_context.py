import copy
import io
import json
import sys
import threading
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import home_context_app as app

NOW = datetime(2026, 11, 27, 3, tzinfo=timezone.utc)
PAGES = {
    "EVERYDAY": ("日常观察", "https://itp.cas.cn/cbkx/kpwz/"),
    "STUDY": ("学习方法", "https://lsc.cornell.edu/how-to-study/"),
}
LINES = (
    "翻书页时也给窗外留一眼。",
    "等车的片刻可以听听风声。",
    "回去的路可以换个步调。",
    "书桌有角落，散步也有。",
    "把零碎的念头夹进书签。",
    "水杯和便签今天同桌。",
    "用自己的话复述一个概念。",
    "给刚学的内容画一张小图。",
    "给手边的笔记留一个提问。",
    "先画出第一个观察到的变化。",
    "让昨天的摘记回来串个门。",
    "几个关键词也能约好碰面。",
)


def generated_entries():
    return [{"text": text, "topic": topic, "sourceId": topic.lower()}
            for topic, offset in (("EVERYDAY", 0), ("STUDY", 6))
            for text in LINES[offset:offset + 6]]


def sender(calls, entries=None):
    def send(url, payload, **kwargs):
        calls.append((url, payload))
        if url == app.SEARCH_URL:
            topic = "STUDY" if "cornell" in payload["query"] else "EVERYDAY"
            title, site = PAGES[topic]
            return {"results": [{"title": title, "url": site}]}
        if url == app.FETCH_URL:
            return {"title": "测试素材 - Skip to main content", "content": "Page excerpt about reading and everyday science. " * 10}
        assert url == app.DEEPSEEK_URL
        if payload.get("safety_check"):
            return {"choices": [{"finish_reason": "stop", "message": {"content": json.dumps({"accepted": list(range(1, 13))})}}]}
        return {"choices": [{"finish_reason": "stop",
                             "message": {"content": json.dumps({"entries": entries or generated_entries()})}}]}
    return send


def test_daily_public_material_only_atomic_validated_output_and_attempt_limit(tmp_path):
    calls = []
    assert app.generate_daily(tmp_path, NOW, sender(calls)) == "published"
    assert app.generate_daily(tmp_path, NOW, sender(calls)) == "already_attempted"
    assert [url for url, _ in calls] == [app.SEARCH_URL, app.FETCH_URL, app.SEARCH_URL, app.FETCH_URL, app.DEEPSEEK_URL, app.DEEPSEEK_URL]
    assert all(set(payload) == {"query", "count", "need_content"}
               for url, payload in calls if url == app.SEARCH_URL)
    request = calls[-2][1]
    assert request["model"] == "deepseek-flash"
    assert request["response_format"] == {"type": "json_object"}
    assert calls[-1][1]["safety_check"] == {"level": "high"}
    assert "response_format" not in calls[-1][1]
    assert "sourceId" in request["messages"][1]["content"]

    batch = app.read_batch(tmp_path / "content.json", NOW)
    assert len(batch["entries"]) == len({row["id"] for row in batch["entries"]}) == 12
    assert {row["sourceTitle"] for row in batch["entries"]} == {"测试素材"}
    assert app.read_batch(tmp_path / "content.json", NOW + timedelta(hours=72)) is None
    assert app.read_batch(tmp_path / "content.json", NOW - timedelta(seconds=1)) is None
    assert app.generate_daily(tmp_path, NOW + timedelta(days=1), sender(calls)) == "published"
    assert app.read_batch(tmp_path / "content.json", NOW + timedelta(days=1))["entries"] == batch["entries"]


def test_managed_rotation_survives_expiry_and_changes_by_stable_id(tmp_path):
    defaults = Path(app.__file__).with_name("home_context") / "rotation_defaults.json"
    state = tmp_path / "rotation_changes.json"
    batch = tmp_path / "content.json"
    daily = app.normalize_entries({"entries": generated_entries()},
                                  {topic.lower(): {"sourceId": topic.lower(), "url": url,
                                                   "title": title, "material": "Reference material"}
                                   for topic, (title, url) in PAGES.items()})
    app.atomic_write(batch, {"generatedAt": NOW.isoformat(), "expiresAt": (NOW + timedelta(hours=72)).isoformat(),
                             "entries": daily})
    value = app.public_content(batch, NOW, defaults, library=True)
    assert len(value["entries"]) == 12
    deleted = value["rotation"]["entries"][0]["id"]
    retained = daily[0]["id"]
    added = "manual-" + "a" * 24

    def change(action, key, revision=None, **fields):
        changes, rotation = app.catalogue(batch, defaults, NOW)
        result = app.rotation_change(rotation, changes, {"action": action, "id": key,
                                                          "revision": revision or rotation["revision"], **fields})
        if result["result"] == "applied":
            app.atomic_write(state, changes)
        return result["result"]

    assert change("delete", deleted) == "applied"
    assert change("delete", daily[1]["id"], revision=value["rotation"]["revision"]) == "conflict"
    assert change("edit", retained, text="换个角度看看。", topic="EVERYDAY", tone="SIMPLE") == "applied"
    assert change("add", added, text="Stay curious.", topic="ENGLISH", tone="GENTLE") == "invalid"
    assert change("add", added, text="Stay curious.", translation="保持好奇。", topic="ENGLISH", tone="GENTLE") == "applied"
    today = app.public_content(batch, NOW, defaults, library=True)
    edited = next(row for row in today["rotation"]["entries"] if row["id"] == retained)
    assert edited["text"] == "换个角度看看。" and edited["generated"]
    expired = app.public_content(batch, NOW + timedelta(hours=73), defaults, library=True)
    assert expired["entries"] == []
    rows = {row["id"]: row for row in expired["rotation"]["entries"]}
    assert deleted not in rows and daily[1]["id"] not in rows
    assert retained not in rows
    assert rows[added]["translation"] == "保持好奇。"
    assert change("delete", added) == "applied"
    assert added not in json.loads(state.read_text(encoding="utf-8"))


def test_half_hour_payload_and_midnight_expiry(tmp_path):
    batch = tmp_path / "content.json"
    defaults = Path(app.__file__).with_name("home_context") / "rotation_defaults.json"
    app.generate_daily(tmp_path, NOW, sender([]))
    headline = {"id": "news-" + "b" * 24, "kind": "NEWS", "text": "测试标题", "topic": "GENERAL", "tone": "SIMPLE",
                "sourceTitle": "国家统计局", "sourceUrl": "https://www.stats.gov.cn/sj/1.html", "publishedAt": NOW.isoformat()}
    app.atomic_write(tmp_path / "news.json", [headline])

    first = app.public_content(batch, NOW, defaults)
    same = app.public_content(batch, NOW + timedelta(minutes=29), defaults)
    next_slot = app.public_content(batch, NOW + timedelta(minutes=30), defaults)
    library = app.public_content(batch, NOW, defaults, library=True)
    assert first == same and first["expiresAt"] == next_slot["generatedAt"]
    assert first["rotation"]["revision"] != next_slot["rotation"]["revision"]
    assert {row["kind"] for row in first["rotation"]["entries"]} == set(app.PHRASE_KINDS)
    assert 0 < len(first["entries"]) < len(library["entries"]) == 12
    assert not any(row.get("sourceTitle") == "班级工具站" for row in first["rotation"]["entries"])
    assert next(row for row in first["rotation"]["entries"] if row["kind"] == "NEWS")["sourceTitle"] == "国家统计局"
    midnight = NOW.astimezone(app.SHANGHAI).replace(hour=0, minute=0) + timedelta(days=1)
    day_edits = app.daily_changes_path(tmp_path, NOW)
    app.atomic_write(day_edits, {library["entries"][0]["id"]: None})
    assert app.public_content(batch, midnight, defaults)["entries"] == []
    app.purge_daily(tmp_path, midnight)
    assert not batch.exists() and not day_edits.exists() and not list(tmp_path.glob("attempt-*"))
    assert app.public_content(batch, midnight, defaults)["rotation"]["entries"]


def test_public_card_accepts_server_policy_and_dedupes_text_across_types(tmp_path):
    defaults = Path(app.__file__).with_name("home_context") / "rotation_defaults.json"
    batch = tmp_path / "content.json"
    initial = app.public_card(batch, NOW, defaults)
    assert len(initial["card"]["items"]) > 60 and initial["entries"] == []
    assert len({row["group"] for row in initial["card"]["items"]}) >= 5
    assert not any(row.get("credit") == "班级工具站" for row in initial["card"]["items"])
    assert any(row.get("credit") == "孟浩然《春晓》" and row.get("url") for row in initial["card"]["items"])
    policy = app.card_policy(defaults, batch)
    policy["periodMinutes"] = 15
    policy["hiddenCredits"] = []
    policy["show"]["weather"] = False
    policy["groups"]["CUSTOM"] = {"label": "自定义", "weight": 3, "size": "extraLarge"}
    app.atomic_write(tmp_path / "card_channel.json", app.validate_card_policy(policy))
    row = next(row for row in initial["card"]["items"] if row["group"] == "FUN")
    app.atomic_write(tmp_path / "rotation_changes.json", {"manual-" + "a" * 24: {
        "id": "manual-" + "a" * 24, "kind": "CUSTOM", "text": row["text"], "topic": "GENERAL",
        "tone": "GENTLE", "sourceTitle": "测试作者",
    }})
    updated = app.public_card(batch, NOW, defaults)
    custom = next(row for row in updated["card"]["items"] if row["group"] == "CUSTOM")
    assert updated["card"]["show"]["weather"] is False
    assert app.parse_time(updated["expiresAt"]) - app.parse_time(updated["generatedAt"]) == timedelta(minutes=15)
    assert custom["id"] == row["id"] and custom["size"] == "extraLarge" and custom["weight"] == 3
    assert updated["card"]["policyRevision"] != initial["card"]["policyRevision"]
    assert any(row.get("credit") == "班级工具站" for row in updated["card"]["items"])


def test_headline_feed_uses_current_original_source_only(monkeypatch):
    data = b"""<rss><channel>
      <item><title>Headline &amp; release</title><link>https://www.nasa.gov/news/item/</link>
      <pubDate>Thu, 26 Nov 2026 14:00:00 GMT</pubDate></item>
      <item><title>Different site</title><link>https://nasa.gov.example/news/</link>
      <pubDate>Thu, 26 Nov 2026 14:00:00 GMT</pubDate></item>
      <item><title>Old headline</title><link>https://www.nasa.gov/news/old/</link>
      <pubDate>Thu, 19 Nov 2026 14:00:00 GMT</pubDate></item>
    </channel></rss>"""
    monkeypatch.setattr(app.OPENER, "open", lambda *_args, **_kwargs: io.BytesIO(data))
    rows = app.feed_headlines("NASA", "https://www.nasa.gov/news-release/feed/", NOW)
    assert len(rows) == 1
    assert (rows[0]["text"], rows[0]["kind"], rows[0]["sourceTitle"], rows[0]["sourceUrl"]) == (
        "Headline & release", "NEWS", "NASA", "https://www.nasa.gov/news/item/")


def test_news_uses_short_chinese_headlines_and_keeps_original_source(tmp_path):
    defaults = Path(app.__file__).with_name("home_context") / "rotation_defaults.json"
    row = app.headline("NASA", "A new view of the Moon", "https://nasa.gov/science/moon", NOW)
    state = tmp_path / "news.json"
    batch = tmp_path / "content.json"
    app.atomic_write(state, [row])
    assert not any(item["group"] == "NEWS" for item in app.public_card(batch, NOW, defaults)["card"]["items"])

    def send(_, payload, **_options):
        assert json.loads(payload["messages"][1]["content"]) == {row["id"]: row["text"]}
        return {"choices": [{"finish_reason": "stop", "message": {"content": json.dumps(
            {row["id"]: "从新的角度看月球"})}}]}

    app.summarize_news([row], [], send)
    unchanged = {key: item for key, item in row.items() if key != "summary"}
    app.summarize_news([unchanged], [row], None)
    assert unchanged == row
    app.atomic_write(state, [row])
    item = next(item for item in app.public_card(batch, NOW, defaults)["card"]["items"] if item["group"] == "NEWS")
    assert (item["text"], item.get("caption"), item["credit"], item["url"]) == (
        "从新的角度看月球", None, "NASA", row["sourceUrl"])
    library = app.public_content(batch, NOW, defaults, library=True)
    news = next(entry for entry in library["rotation"]["entries"] if entry["id"] == row["id"])
    assert news["inCurrentBatch"] and news["contentBatch"].startswith("新闻批次")
    assert news["text"] == row["text"] and news["summary"] == item["text"]
    assert library["cardDeployment"]["revision"] == app.public_card(batch, NOW, defaults)["card"]["revision"]

    policy = app.card_policy(defaults, batch)
    policy["groups"]["NEWS"]["weight"] = 0
    app.atomic_write(tmp_path / "card_channel.json", policy)
    paused = app.public_content(batch, NOW, defaults, library=True)
    news = next(entry for entry in paused["rotation"]["entries"] if entry["id"] == row["id"])
    assert not news["inCurrentBatch"]


def test_original_generation_needs_review_and_is_replaced_at_midnight(tmp_path):
    calls = []

    def respond(url, body, **_kwargs):
        assert url == app.DEEPSEEK_URL
        calls.append(body)
        data = ({"accepted": [1, 2, 3, 4]} if body.get("safety_check") else {"entries": [
            {"text": line, "kind": kind, "topic": "GENERAL"}
            for line, kind in zip(LINES[:4], ["FUN", "FUN", "INTERACTION", "INTERACTION"])
        ]})
        return {"choices": [{"finish_reason": "stop", "message": {"content": json.dumps(data)}}]}

    assert app.generate_original_daily(tmp_path, NOW, respond) == "original_published"
    assert app.generate_original_daily(tmp_path, NOW, respond) == "already_attempted"
    assert len(calls) == 2
    batch = tmp_path / "content.json"
    defaults = Path(app.__file__).with_name("home_context") / "rotation_defaults.json"
    current = app.public_content(batch, NOW, defaults, library=True)
    generated = [row for row in current["rotation"]["entries"] if row.get("generated")]
    assert len(generated) == 4 and not current["entries"]
    assert {row["kind"] for row in generated} == {"FUN", "INTERACTION"}
    app.purge_daily(tmp_path, NOW + timedelta(days=1))
    assert not batch.exists() and not list(tmp_path.glob("original-*"))


@pytest.mark.parametrize("invalid", ["duplicate", "source_swap", "refused", "review_rejects", "unavailable", "no_search_match", "untrusted_url"])
def test_invalid_day_retains_previous_batch(tmp_path, invalid):
    app.generate_daily(tmp_path, NOW, sender([]))
    path = tmp_path / "content.json"
    previous = path.read_bytes()
    entries = copy.deepcopy(generated_entries())
    if invalid == "duplicate":
        entries[0]["text"] = entries[1]["text"]
    if invalid == "source_swap":
        entries[0]["sourceId"] = "study"

    def send(url, payload, **kwargs):
        if invalid == "refused" and url == app.DEEPSEEK_URL:
            return {"choices": [{"finish_reason": "content_filter"}]}
        if invalid == "review_rejects" and payload.get("safety_check"):
            return {"choices": [{"finish_reason": "stop", "message": {"content": '{"accepted":[]}'}}]}
        if invalid == "unavailable":
            raise OSError("network unavailable")
        if invalid == "no_search_match":
            return {"results": []}
        if invalid == "untrusted_url":
            return {"results": [{"title": "spoof", "url": "https://cas.cn.invalid/"}]}
        return sender([], entries)(url, payload, **kwargs)

    with pytest.raises((ValueError, OSError)):
        app.generate_daily(tmp_path, NOW + timedelta(days=1), send)
    assert path.read_bytes() == previous
    assert app.generate_daily(tmp_path, NOW + timedelta(days=1), send) == "already_attempted"


def test_weather_timestamp_regions_dedup_and_astronomy(tmp_path):
    calls = []
    hits = 0

    def fetch(path):
        nonlocal hits
        calls.append(path)
        if path.startswith("/v7/astronomy/sun"):
            return {"code": "200", "sunrise": "2026-11-27T06:30+08:00",
                    "sunset": "2026-11-27T17:10+08:00", "refer": {"sources": ["Test attribution"]}}
        hits += 1
        stamp = NOW if hits < 3 else NOW - timedelta(hours=1)
        return {"validTime": stamp.isoformat(timespec="minutes").replace("+00:00", "Z"),
                "condition": {"code": "100", "text": "晴"},
                "temperature": {"value": 20, "unit": "°C"}}

    regions = app.read_regions(None)
    regions["123"] = (31.2, 121.3)
    weather = app.WeatherAdapter(regions, fetch)
    value = weather.get("minhou", NOW)
    assert value["regionId"] == "minhou" and value["temperatureC"] == 20
    assert value["validTime"] == "2026-11-27T03:00:00+00:00"
    assert value["sunrise"] == "2026-11-27T06:30:00+08:00"
    assert value["sunset"] == "2026-11-27T17:10:00+08:00"
    assert calls[0].startswith("/weather/v1/current/26.15/119.15")
    assert weather.get("minhou", NOW + timedelta(minutes=14)) == value
    assert len(calls) == 2
    assert weather.get("123", NOW)["regionId"] == "123"
    assert weather.get("minhou", NOW + timedelta(minutes=45)) is None

    app.generate_daily(tmp_path, NOW, sender([]))
    with app.HomeContextServer(("127.0.0.1", 0), tmp_path / "content.json", weather, lambda: NOW) as server:
        worker = threading.Thread(target=server.serve_forever)
        worker.start()
        try:
            base = "http://127.0.0.1:" + str(server.server_port)
            with urllib.request.urlopen(base + app.CONTENT_PATH, timeout=3) as response:
                initial = json.load(response)
                assert len(initial["entries"]) == 12
                assert initial["englishTypography"] == "large"
            config = tmp_path / "presentation.json"
            app.atomic_write(config, {"englishTypography": "extraLarge"})
            with urllib.request.urlopen(base + app.CONTENT_PATH, timeout=3) as response:
                assert json.load(response) == {**initial, "englishTypography": "extraLarge"}
            app.atomic_write(config, {"englishTypography": "unsupported"})
            with urllib.request.urlopen(base + app.CONTENT_PATH, timeout=3) as response:
                assert json.load(response) == initial
            with pytest.raises(urllib.error.HTTPError) as exc:
                urllib.request.urlopen(base + app.WEATHER_PATH + "?region=unknown", timeout=3)
            assert exc.value.code == 400
            exc.value.close()
        finally:
            server.shutdown()
            worker.join()
