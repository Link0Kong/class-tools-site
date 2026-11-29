import io
import json
import sys
import threading
import urllib.error
import urllib.request
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import home_context_app as app


NOW = datetime(2026, 11, 29, 14, tzinfo=timezone.utc)
DEFAULTS = Path(app.__file__).with_name("home_context") / "card_channel.json"


def required_source_fixture(now, limits):
    stamp = now.strftime("%H%M")
    captions = {"ENGLISH_SENTENCE": "A quiet line to read at night",
                "ENGLISH_QUOTE": "An exact published quotation",
                "POETRY": "云深松影静，夜色入窗明。"}
    return [app.source_row(kind, f"{caption} {stamp}-{i}.", "测试原作", "https://fixture.invalid/text")
            for kind, caption in captions.items() for i in range(limits[kind])]


SOURCE_SELECTOR = app.sourced_phrases


@pytest.fixture(autouse=True)
def use_test_text_sources(monkeypatch):
    monkeypatch.setattr(app, "sourced_phrases", lambda slot, previous, limits: required_source_fixture(slot, limits))


def minhou(now):
    return {"regionId": "minhou", "validTime": (now - timedelta(minutes=5)).isoformat(),
            "conditionCode": 305, "conditionText": "小雨", "temperatureC": 14}


def fake_model(records, prefix="", reviewed=True):
    def send(url, payload, **kwargs):
        assert url == app.DEEPSEEK_URL
        message = json.loads(payload["messages"][1]["content"])
        records.append(message)
        if payload.get("safety_check"):
            assert "response_format" not in payload
            result = {"accepted": [row["number"] for row in message["entries"]] if reviewed else [1, 2]}
        elif "context" in message:
            assert not {"regionId", "location"} & message["context"].keys()
            result = {"entries": [
                {"kind": kind, "text": f"{prefix}小雨的夜晚适合观察窗边第{i}个雨点。"}
                for kind, offset, count in (("FUN", 0, 22), ("INTERACTION", 22, 10))
                for i in range(offset, offset + count)
            ]}
        else:
            raise AssertionError("AI must not handle feeds or collected quotes")
        return {"choices": [{"finish_reason": "stop", "message": {"content": json.dumps(result)}}]}
    return send


def test_only_a_complete_min_hou_batch_is_deployed(tmp_path, monkeypatch):
    path = tmp_path / app.BATCH_FILE
    app.atomic_write(tmp_path / "content.json", {"entries": [{"text": "旧文案"}]})
    app.atomic_write(tmp_path / "news.json", [{"text": "过去的新闻"}])
    app.atomic_write(tmp_path / "rotation_changes.json", {"manual-x": {"text": "人工词库"}})
    app.atomic_write(path, {"source": app.BATCH_SOURCE, "entries": [{"text": "旧规则的文案"}]})
    monkeypatch.setattr(app, "fresh_news", lambda *_: [])
    calls = []
    send = fake_model(calls)
    assert app.batch_content(path, NOW, DEFAULTS, "channel")["card"]["items"] == []
    assert app.generate_batch(path, DEFAULTS, lambda: NOW, lambda: minhou(NOW), send) == "published"
    assert app.generate_batch(path, DEFAULTS, lambda: NOW, lambda: minhou(NOW), send) == "already_published"
    assert len(calls) == 2 and all(message["context"]["timeOfDay"] == "夜间" for message in calls)
    value = app.batch_content(path, NOW, DEFAULTS, "channel")
    library = app.batch_content(path, NOW, DEFAULTS, "library")
    assert value["card"]["source"] == app.CHANNEL_SOURCE
    assert value["card"]["revision"] == library["cardDeployment"]["revision"] and library["cardDeployment"]["ready"]
    assert value["batchContext"]["conditionText"] == "小雨"
    assert len(value["card"]["items"]) == len(library["rotation"]["entries"]) == 36
    assert all(row["inCurrentBatch"] and row["contentBatch"] == "11-29 22:00 批次"
               for row in library["rotation"]["entries"])
    assert all(not row["avoids"] and row["requires"] == (["pref:english"] if row["group"] in app.ENGLISH_GROUPS else [])
               for row in value["card"]["items"])
    assert Counter(row["group"] for row in value["card"]["items"]) == Counter(app.batch_quota(0))
    assert app.batch_content(path, NOW + timedelta(minutes=30), DEFAULTS, "channel")["card"]["items"] == []
    assert app.batch_content(path, NOW + timedelta(minutes=30), DEFAULTS, "library")["rotation"]["entries"] == []


def test_weather_location_name_is_never_passed_to_the_model_or_rendered(tmp_path, monkeypatch):
    path = tmp_path / app.BATCH_FILE
    monkeypatch.setattr(app, "fresh_news", lambda *_: [])
    calls = []
    assert app.generate_batch(path, DEFAULTS, lambda: NOW, lambda: minhou(NOW), fake_model(calls)) == "published"
    assert all("闽侯" not in json.dumps(call, ensure_ascii=False) for call in calls)
    assert all(app.names_weather_location(text) for text in ("闽 侯", "閩侯", "Mǐn hòu", "MIN-HOU"))
    value = app.stored_batch(path)
    value["entries"][0]["text"] = "闽侯雨天里的旧句子。"
    app.atomic_write(path, value)
    assert app.batch_content(path, NOW, DEFAULTS, "channel")["card"]["items"] == []


def test_weather_and_failed_review_never_backfill(tmp_path, monkeypatch):
    path = tmp_path / app.BATCH_FILE
    monkeypatch.setattr(app, "fresh_news", lambda *_: [])
    calls = []
    with pytest.raises(ValueError, match="weather_unavailable"):
        app.generate_batch(path, DEFAULTS, lambda: NOW, lambda: minhou(NOW) | {"regionId": "other"}, fake_model(calls))
    assert calls == [] and not path.exists()
    with pytest.raises(ValueError, match="weather_unavailable"):
        app.generate_batch(path, DEFAULTS, lambda: NOW, lambda: minhou(NOW - timedelta(hours=1)), fake_model(calls))
    with pytest.raises(ValueError, match="incomplete_reviewed_batch"):
        app.generate_batch(path, DEFAULTS, lambda: NOW, lambda: minhou(NOW), fake_model(calls, reviewed=False))
    assert not path.exists()
    assert app.batch_content(path, NOW, DEFAULTS, "library")["cardDeployment"]["ready"] is False


def test_news_is_only_from_today_and_never_reused_in_the_next_batch(tmp_path, monkeypatch):
    same = app.headline("国家统计局", "公布最新统计结果", "https://www.stats.gov.cn/news/today", NOW)
    monkeypatch.setattr(app, "feed_headlines", lambda label, *_: [same])
    path = tmp_path / app.BATCH_FILE
    assert app.generate_batch(path, DEFAULTS, lambda: NOW, lambda: minhou(NOW), fake_model([])) == "published"
    first = app.batch_content(path, NOW, DEFAULTS, "channel")
    assert Counter(item["group"] for item in first["card"]["items"]) == Counter(app.batch_quota(1))
    news = next(item for item in first["card"]["items"] if item["group"] == "NEWS")
    assert news["text"] == same["text"] and news["url"] == same["sourceUrl"]
    next_slot = NOW + timedelta(minutes=30)
    assert app.generate_batch(path, DEFAULTS, lambda: next_slot, lambda: minhou(next_slot), fake_model([], prefix="第二批")) == "published"
    renewed = app.batch_content(path, next_slot, DEFAULTS, "channel")
    assert len(renewed["card"]["items"]) == 36 and all(row["group"] != "NEWS" for row in renewed["card"]["items"])
    assert set(item["id"] for item in first["card"]["items"]).isdisjoint(item["id"] for item in renewed["card"]["items"])


def test_prepared_slot_is_available_at_rollover_and_adds_only_fresh_news(tmp_path, monkeypatch):
    path = tmp_path / app.BATCH_FILE
    next_slot = NOW + timedelta(minutes=30)
    available = []
    monkeypatch.setattr(app, "feed_headlines", lambda *_: available)
    assert app.generate_batch(path, DEFAULTS, lambda: NOW, lambda: minhou(NOW), fake_model([])) == "published"
    preparation = next_slot - timedelta(minutes=8)
    calls = []
    assert app.generate_batch(path, DEFAULTS, lambda: preparation, lambda: minhou(preparation),
                              fake_model(calls, prefix="下一批")) == "prepared next batch"
    assert all(app.parse_time(call["context"]["localTime"]) == next_slot for call in calls)
    current = app.batch_content(path, next_slot - timedelta(seconds=1), DEFAULTS, "channel")
    rollover = app.batch_content(path, next_slot, DEFAULTS, "channel")
    assert len(current["card"]["items"]) == len(rollover["card"]["items"]) == 36
    assert set(row["id"] for row in current["card"]["items"]).isdisjoint(row["id"] for row in rollover["card"]["items"])
    assert app.batch_content(path, next_slot, DEFAULTS, "library")["cardDeployment"]["ready"]
    assert app.parse_time(rollover["generatedAt"]) == next_slot

    def unexpected(*_):
        pytest.fail("Preparing the next batch must avoid generation and weather requests at rollover")

    available.extend(app.headline("国家统计局", f"第{i}份新的统计报告", f"https://www.stats.gov.cn/news/{i}",
                                  next_slot + timedelta(minutes=i)) for i in range(1, 4))
    available.append(app.headline("国家统计局", "换批前的统计报告", "https://www.stats.gov.cn/news/past", NOW))
    assert app.generate_batch(path, DEFAULTS, lambda: next_slot, unexpected, unexpected) == "published"
    later = next_slot + timedelta(minutes=4)
    assert app.generate_batch(path, DEFAULTS, lambda: later, unexpected, unexpected) == "updated current news"
    refreshed = app.batch_content(path, later, DEFAULTS, "channel")
    assert Counter(row["group"] for row in refreshed["card"]["items"]) == Counter(app.batch_quota(3))
    assert {row["text"] for row in refreshed["card"]["items"] if row["group"] == "NEWS"} == {
        item["text"] for item in available[:3]}
    assert app.batch_content(path, later + timedelta(minutes=26), DEFAULTS, "channel")["card"]["items"] == []


def test_incomplete_queued_weather_does_not_replace_the_active_slot(tmp_path, monkeypatch):
    path = tmp_path / app.BATCH_FILE
    monkeypatch.setattr(app, "fresh_news", lambda *_: [])
    assert app.generate_batch(path, DEFAULTS, lambda: NOW, lambda: minhou(NOW), fake_model([])) == "published"
    preparation = NOW + timedelta(minutes=22)
    with pytest.raises(ValueError, match="weather_too_old_for_next_slot"):
        app.generate_batch(path, DEFAULTS, lambda: preparation,
                           lambda: minhou(preparation - timedelta(minutes=33)), fake_model([]))
    assert len(app.batch_content(path, preparation, DEFAULTS, "channel")["card"]["items"]) == 36
    assert app.batch_content(path, NOW + timedelta(minutes=30), DEFAULTS, "channel")["card"]["items"] == []


def test_original_poetry_sources_deduplicate_before_applying_batch_quota(monkeypatch):
    poems = [
        {"author": "甲", "title": "甲", "paragraphs": ["明月松间照，", "清泉石上流。"]},
        {"author": "乙", "title": "乙", "paragraphs": ["空山新雨后，", "天气晚来秋。"]},
    ]
    poems.sort(key=lambda poem: app.digest([NOW.isoformat(), "".join(poem["paragraphs"])]))
    repeated = dict(poems[0], title="不同作品名")
    monkeypatch.setattr(app, "read_public_text", lambda *_args, **_kwargs: json.dumps(poems + [repeated]))
    rows = app.source_poems(NOW, set(), 2)
    assert len(rows) == len({row["text"] for row in rows}) == 2


def test_sourced_english_is_exact_and_only_chinese_fun_or_interactions_go_to_the_model(tmp_path, monkeypatch):
    pages = {
        "https://english.invalid/book": "".join(f"<p>A gentle wind whispers softly through the {word} garden.</p>"
                                               for word in ("empty", "little", "quiet", "old")),
        "https://english.invalid/quote": "".join(f"<p>Some great ideas are found in the {word} details.</p>"
                                                for word in ("smallest", "ordinary", "tiniest", "unexpected",
                                                             "simplest", "unnoticed", "everyday", "subtle")),
        "https://chinese.invalid/book": "<p>一本书能把新的问题带进寻常日子。</p>",
    }
    monkeypatch.setattr(app, "sourced_phrases", SOURCE_SELECTOR)
    monkeypatch.setattr(app, "source_poems", lambda slot, previous, limit: [
        row for row in required_source_fixture(slot, app.batch_quota(0)) if row["kind"] == "POETRY"][:limit])
    monkeypatch.setattr(app, "COPY_SOURCES", (
        ("ENGLISH_SENTENCE", "Published book", "https://english.invalid/book"),
        ("ENGLISH_QUOTE", "Published essay", "https://english.invalid/quote"),
        ("FUN", "公开版本", "https://chinese.invalid/book"),
    ))
    monkeypatch.setattr(app.OPENER, "open", lambda req, **_: io.BytesIO(pages[req.full_url].encode("utf-8")))
    monkeypatch.setattr(app, "fresh_news", lambda *_: [])
    records = []
    path = tmp_path / app.BATCH_FILE
    assert app.generate_batch(path, DEFAULTS, lambda: NOW, lambda: minhou(NOW), fake_model(records)) == "published"
    rows = app.batch_content(path, NOW, DEFAULTS, "library")["rotation"]["entries"]
    english = next(row for row in rows if row["kind"] == "ENGLISH_SENTENCE")
    assert f'<p>{english["text"]}</p>' in pages["https://english.invalid/book"]
    assert english["sourceUrl"] == "https://english.invalid/book" and not english.get("generated")
    assert all(english["text"] not in str(message) for message in records)
    assert len([row for row in rows if row.get("generated")]) == 15
    assert all(row["kind"] in {"FUN", "INTERACTION"} for row in rows if row.get("generated"))
    assert any(row["kind"] == "FUN" and not row.get("generated") and row["sourceUrl"] for row in rows)


def test_second_generation_fills_only_the_missing_category():
    calls = []
    def send(url, payload, **kwargs):
        message = json.loads(payload["messages"][1]["content"])
        if payload.get("safety_check"):
            result = {"accepted": [row["number"] for row in message["entries"]
                                   if row["kind"] == "FUN" or len(calls) > 1]}
        else:
            calls.append(list(message["requested"]))
            result = {"entries": [{"kind": kind, "text": f"测试句子写给小雨的日常观察第{i}条。"}
                                   for offset, kind in enumerate(message["requested"])
                                   for i in range(20 * offset, 20 * offset + 7)]}
        return {"choices": [{"finish_reason": "stop", "message": {"content": json.dumps(result)}}]}
    rows = app.original_phrases({"timeOfDay": "夜间", "conditionText": "小雨"}, [], send, {"FUN": 3, "INTERACTION": 1})
    assert calls == [["FUN", "INTERACTION"], ["INTERACTION"]]
    assert Counter(row["kind"] for row in rows) == {"FUN": 3, "INTERACTION": 1}


def test_model_retries_empty_json_and_accepts_a_fenced_review():
    replies = iter(["   ", "```json\n{\"accepted\":[1]}\n```"])
    def send(*args, **kwargs):
        return {"choices": [{"finish_reason": "stop", "message": {"content": next(replies)}}]}
    assert app.model_json(send, "审核条目", {}, review=True) == {"accepted": [1]}


@pytest.mark.parametrize(("fresh", "counts"), [
    (0, (4, 8, 8, 12, 4, 0)),
    (1, (4, 8, 8, 12, 4, 1)),
    (2, (4, 8, 8, 12, 4, 2)),
    (3, (3, 6, 6, 9, 3, 3)),
])
def test_batch_has_at_least_thirty_fresh_items(fresh, counts):
    plan = app.batch_quota(fresh)
    assert tuple(plan.values()) == counts
    assert sum(plan.values()) >= 30


def test_missing_non_news_source_waits_without_filling_another_category(tmp_path, monkeypatch):
    monkeypatch.setattr(app, "sourced_phrases", lambda *_: [])
    calls = []
    path = tmp_path / app.BATCH_FILE
    with pytest.raises(ValueError, match="unavailable_original_sources"):
        app.generate_batch(path, DEFAULTS, lambda: NOW, lambda: minhou(NOW), fake_model(calls))
    assert not path.exists() and calls == []
    assert app.batch_content(path, NOW, DEFAULTS, "channel")["card"]["items"] == []


def test_same_day_feeds_reject_previous_day_future_and_external_links(monkeypatch):
    rss = b"""<rss><channel>
      <item><title>Fresh</title><link>https://www.nasa.gov/news/today</link><pubDate>Sun, 29 Nov 2026 01:00:00 GMT</pubDate></item>
      <item><title>Previous local day</title><link>https://www.nasa.gov/news/old</link><pubDate>Sat, 28 Nov 2026 15:59:00 GMT</pubDate></item>
      <item><title>Future</title><link>https://www.nasa.gov/news/future</link><pubDate>Sun, 29 Nov 2026 14:01:00 GMT</pubDate></item>
      <item><title>Other site</title><link>https://www.nasa.gov.example/news/today</link><pubDate>Sun, 29 Nov 2026 01:00:00 GMT</pubDate></item>
    </channel></rss>"""
    monkeypatch.setattr(app.OPENER, "open", lambda *_args, **_kwargs: io.BytesIO(rss))
    rows = app.feed_headlines("NASA", "https://www.nasa.gov/news-release/feed/", NOW, NOW - timedelta(hours=14))
    assert [row["text"] for row in rows] == ["Fresh"]


def test_fetch_failure_does_not_reuse_a_cached_headline(tmp_path, monkeypatch):
    def unavailable(*_):
        raise OSError("fixture")
    monkeypatch.setattr(app, "feed_headlines", unavailable)
    assert app.fresh_news(NOW, NOW, set()) == []


def test_slot_always_expires_at_local_midnight_even_with_an_uneven_period():
    local = datetime(2026, 11, 29, 23, 59, tzinfo=app.SHANGHAI)
    midnight = local.replace(hour=0, minute=0) + timedelta(days=1)
    assert app.batch_window(local, 25)[1] == midnight
    assert app.batch_window(midnight, 25)[0] == midnight


def test_expired_slot_cannot_be_written_when_the_model_returns_late(tmp_path, monkeypatch):
    monkeypatch.setattr(app, "fresh_news", lambda *_: [])
    path = tmp_path / app.BATCH_FILE
    clock = iter([NOW, NOW, NOW + timedelta(minutes=30)])
    with pytest.raises(ValueError, match="slot_or_weather_elapsed"):
        app.generate_batch(path, DEFAULTS, lambda: next(clock), lambda: minhou(NOW), fake_model([]))
    assert not path.exists()


def test_weather_timestamp_regions_dedup_and_astronomy(tmp_path):
    now = datetime(2026, 11, 27, 3, tzinfo=timezone.utc)
    calls = []
    hits = 0

    def fetch(path):
        nonlocal hits
        calls.append(path)
        if path.startswith("/v7/astronomy/sun"):
            return {"code": "200", "sunrise": "2026-11-27T06:30+08:00",
                    "sunset": "2026-11-27T17:10+08:00", "refer": {"sources": ["Test attribution"]}}
        hits += 1
        stamp = now if hits < 3 else now - timedelta(hours=1)
        return {"validTime": stamp.isoformat(timespec="minutes").replace("+00:00", "Z"),
                "condition": {"code": "100", "text": "晴"},
                "temperature": {"value": 20, "unit": "°C"}}

    regions = app.read_regions(None)
    regions["123"] = (31.2, 121.3)
    weather = app.WeatherAdapter(regions, fetch)
    value = weather.get("minhou", now)
    assert value["regionId"] == "minhou" and value["temperatureC"] == 20
    assert value["validTime"] == "2026-11-27T03:00:00+00:00"
    assert value["sunrise"] == "2026-11-27T06:30:00+08:00"
    assert value["sunset"] == "2026-11-27T17:10:00+08:00"
    assert calls[0].startswith("/weather/v1/current/26.15/119.15")
    assert weather.get("minhou", now + timedelta(minutes=14)) == value
    assert len(calls) == 2
    assert weather.get("123", now)["regionId"] == "123"
    assert weather.get("minhou", now + timedelta(minutes=45)) is None

    with app.HomeContextServer(("127.0.0.1", 0), tmp_path / app.BATCH_FILE, weather, lambda: now) as server:
        worker = threading.Thread(target=server.serve_forever)
        worker.start()
        try:
            base = "http://127.0.0.1:" + str(server.server_port)
            for suffix in ("", "?view=period", "?view=library", "?view=channel"):
                with urllib.request.urlopen(base + app.CONTENT_PATH + suffix, timeout=3) as response:
                    data = json.load(response)
                    assert data["entries"] == [] and response.status == 200
                    assert data.get("card", {}).get("items", []) == []
            with pytest.raises(urllib.error.HTTPError) as exc:
                urllib.request.urlopen(base + app.WEATHER_PATH + "?region=unknown", timeout=3)
            assert exc.value.code == 400
            exc.value.close()
        finally:
            server.shutdown()
            worker.join()


def test_weather_failure_retries_quickly_and_keeps_the_latest_valid_observation():
    def response(stamp):
        return {"validTime": stamp.isoformat(), "condition": {"code": "102", "text": "少云"}}

    def fetch(_):
        value = next(responses)
        if value is None:
            raise OSError("temporary upstream error")
        return value

    responses = iter([response(NOW + timedelta(minutes=1)), response(NOW), None,
                      response(NOW + timedelta(minutes=15))])
    weather = app.WeatherAdapter(app.read_regions(None), fetch)
    assert weather.get("minhou", NOW) is None
    assert weather.get("minhou", NOW + timedelta(seconds=30)) is None
    assert weather.get("minhou", NOW + timedelta(minutes=1))["validTime"] == NOW.isoformat()
    assert weather.get("minhou", NOW + timedelta(minutes=16))["validTime"] == NOW.isoformat()
    assert weather.get("minhou", NOW + timedelta(minutes=17))["validTime"] == (NOW + timedelta(minutes=15)).isoformat()
