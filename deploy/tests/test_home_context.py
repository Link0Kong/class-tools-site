import io
import json
import re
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


def news(text, stamp, slug="story"):
    return app.headline("中国新闻网", text, "https://www.chinanews.com.cn/tech/" + slug, stamp)


def test_channel_contract_and_soft_composition(tmp_path):
    path = tmp_path / app.BATCH_FILE
    response = app.batch_content(path, NOW, DEFAULTS, "channel")
    card = response["card"]
    assert card["source"] == "server-batch-v2"
    assert all(re.fullmatch("[0-9a-f]{64}", card[key]) for key in ("revision", "policyRevision"))
    assert app.parse_time(response["generatedAt"]) == NOW
    assert app.parse_time(response["expiresAt"]) - NOW == timedelta(minutes=30)
    items = card["items"]
    counts = Counter(item["group"] for item in items)
    assert 20 <= len(items) <= 30 and len({item["id"] for item in items}) == len(items)
    assert counts["FUN"] > counts["POETRY"] > 0
    assert len(app.json_bytes(response)) < app.MAX_BATCH_BYTES
    for item in items:
        assert re.fullmatch("card-[0-9a-f]{24}", item["id"])
        assert item["weight"] == 1 and all(app.single_line(item[key], 180)
                                           for key in ("text", "caption", "credit") if key in item)
        if item["group"] in app.ENGLISH_GROUPS:
            assert item["caption"] and item["credit"] and (item["credit"] == "AI 辅助创作" or app.title_source(item["url"]))
    assert app.batch_content(path, NOW + timedelta(minutes=4), DEFAULTS, "channel") == response
    next_batch = app.batch_content(path, NOW + timedelta(minutes=30), DEFAULTS, "channel")
    old_ids = {item["text"]: item["id"] for item in items}
    assert next_batch["card"]["revision"] != card["revision"]
    assert not set(old_ids).intersection(item["text"] for item in next_batch["card"]["items"])


def test_24_hour_cross_midnight_filter_and_legacy_views(tmp_path):
    local = datetime(2026, 11, 30, 0, 10, tzinfo=app.SHANGHAI)
    eligible = news("高校联合开放科普实验室", local - timedelta(minutes=20))
    duplicate = news("快讯：高校联合开放科普实验室", local - timedelta(minutes=21), "duplicate")
    too_old = news("公共图书馆开放阅览室", local - timedelta(days=2), "old")
    expires_early = news("科技馆开放新展览", local - timedelta(hours=23, minutes=50), "early")
    future = news("铁路开放新购票功能", local + timedelta(seconds=1), "future")
    app.atomic_write(tmp_path / app.NEWS_FILE, {"fetchedAt": local.isoformat(),
                     "entries": [eligible, duplicate, too_old, expires_early, future]})
    path = tmp_path / app.BATCH_FILE
    result = app.batch_content(path, local, DEFAULTS, "channel")
    selected = [item for item in result["card"]["items"] if item["group"] == "NEWS"]
    assert len(selected) == 1
    assert selected[0]["credit"] == "中国新闻网 · 11月29日 23:50"
    for view in ("", "period", "library"):
        result = app.batch_content(path, local, DEFAULTS, view)
        published = [item["publishedAt"] for item in result["rotation"]["entries"] if item["kind"] == "NEWS"]
        assert published == [eligible["publishedAt"]]
        if view != "library":
            assert all(re.fullmatch(r"(?:ai|manual|news)-[0-9a-f]{24}", item["id"])
                       for item in result["rotation"]["entries"])
    for offset in (20, 50):
        result = app.batch_content(path, local + timedelta(minutes=offset), DEFAULTS, "channel")
        assert all(item["group"] != "NEWS" for item in result["card"]["items"])


def test_old_state_invalid_rows_and_missing_sources(tmp_path, monkeypatch):
    path = tmp_path / app.BATCH_FILE
    app.atomic_write(path, {"source": app.BATCH_SOURCE, "schema": 6, "entries": [{"text": "旧批次"}]})
    app.atomic_write(path.with_name("minhou_prepared.json"), {"source": app.BATCH_SOURCE, "schema": 6})
    rows = app.catalog()
    good = next(row for row in rows.values() if row["kind"] == "FUN")
    english = next(row for row in rows.values() if row["kind"] == "ENGLISH_SENTENCE")
    monkeypatch.setattr(app, "catalog", lambda: {app.normalized(good["text"]): good,
                                                app.normalized(english["text"]): dict(english, translation="")})
    monkeypatch.setattr(app, "fresh_news", lambda _: [])
    def unavailable():
        raise OSError("weather offline")
    assert app.generate_batch(path, lambda: NOW, unavailable) == "sources_unchanged"
    rotation = path.with_name(app.ROTATION_FILE)
    assert not rotation.exists()
    card = app.batch_content(path, NOW, DEFAULTS, "channel")["card"]
    assert [item["text"] for item in card["items"]] == [good["text"]]
    bad = dict(good, sourceUrl="https://user:pass@example.com:444/x")
    before = app.stored_batch(rotation)
    app.atomic_write(rotation, dict(before, entries=[None, bad, dict(good, text="🎵" * 91), good]))
    assert app.batch_content(path, NOW, DEFAULTS, "channel")["card"] == card
    assert app.single_line("🎵" * 90, 180) and not app.single_line("🎵" * 91, 180)
    assert not app.single_line("句子\x85", 180)
    assert not app.title_source("https://example.com/\\bad")
    monkeypatch.setattr(app, "catalog", dict)
    result = app.batch_content(path, NOW + timedelta(minutes=30), DEFAULTS, "channel")
    assert result["card"]["items"] == []


def test_near_duplicates_and_author_density():
    rows = [{"kind": "FUN", "text": text} for text in ("慢一点也没关系", "不用急，按自己的节奏来", "给自己一点时间")]
    assert len(app.select_rows(rows, {}, 30, app.normalized)) == 1
    assert app.select_rows(rows[1:], {app.normalized(rows[0]["text"]): rows[0]}, 30, app.normalized) == []
    poems = [{"kind": "POETRY", "text": text, "sourceTitle": "某作者《" + str(index) + "》"}
             for index, text in enumerate(("长江千里碧波平", "回头看落叶纷纷", "一支孤笛下天街"))]
    assert len(app.select_rows(poems, {}, 30, app.normalized)) == 2


def test_rss_timestamp_must_be_explicit_and_feed_link_original(monkeypatch):
    xml = """
    <rss><channel>
      <item><title>高校开放科普场馆</title><link>https://www.chinanews.com.cn/one</link><pubDate>Sat, 28 Nov 2026 15:59:00 GMT</pubDate></item>
      <item><title>公共服务增加窗口</title><link>https://www.chinanews.com.cn/two</link><pubDate>2026-11-29T07:00:00</pubDate></item>
      <item><title>科技展览开放</title><link>https://www.chinanews.com.cn.example/three</link><pubDate>Sun, 29 Nov 2026 12:00:00 GMT</pubDate></item>
    </channel></rss>
    """
    monkeypatch.setattr(app.OPENER, "open", lambda *_args, **_kwargs: io.BytesIO(xml.encode()))
    monkeypatch.setattr(app, "verify_headline", lambda row: True)
    assert [row["text"] for row in app.fresh_news(NOW)] == ["高校开放科普场馆"]


def test_article_requires_original_title_timestamp_and_byline(monkeypatch):
    row = news("高校开放科普场馆", NOW)
    article = """
    <title>高校开放科普场馆-中新网</title>
    <span id="pubtime_baidu">2026-11-29 22:00:00</span>
    <a href="/" class='source'>中国新闻网</a>
    """

    class Response(io.BytesIO):
        def geturl(self):
            return row["sourceUrl"]

    monkeypatch.setattr(app.OPENER, "open", lambda *_args, **_kwargs: Response(article.encode()))
    assert app.verify_headline(row)
    assert not app.verify_headline(dict(row, publishedAt=(NOW + timedelta(seconds=1)).isoformat()))
    assert not app.verify_headline(dict(row, text="转载改写后的科普场馆标题"))


def test_soft_targets_with_all_categories_available():
    choices = {
        "FUN": "一盏灯 小书架 旧尺子 折纸船 白杯子 键帽 咖啡壶 课桌 橙子 海报 校牌 彩铅",
        "POETRY": "西风 越江 明月 白鹤 暮雨 南山 春草 山石 青瓦 茅屋",
        "ENGLISH_SENTENCE": "winter pine finch pebble meadow pond boats orchard",
        "ENGLISH_QUOTE": "mist cake truth railway",
        "INTERACTION": "唱片 绘画 阅读",
        "NEWS": "图书馆 科技馆",
    }
    rows = [{"kind": kind, "text": text} for kind, words in choices.items() for text in words.split()]
    selected = app.select_rows(rows, {}, 30, app.normalized)
    counts = Counter(row["kind"] for row in selected)
    assert sum(counts.values()) == 30 and set(counts) == set(app.TARGETS)
    assert all(abs(counts[kind] - target * 30 / 100) <= 1 for kind, target in app.TARGETS.items())


def test_slot_always_expires_at_local_midnight_even_with_an_uneven_period():
    local = datetime(2026, 11, 29, 23, 59, tzinfo=app.SHANGHAI)
    midnight = local.replace(hour=0, minute=0) + timedelta(days=1)
    assert app.batch_window(local, 25)[1] == midnight
    assert app.batch_window(midnight, 25)[0] == midnight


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
                    if suffix == "?view=channel":
                        assert data["card"]["items"]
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


def test_rotation_cooldown_recovery_and_late_request(tmp_path):
    from concurrent.futures import ThreadPoolExecutor
    from home_context_editorial import similar

    path = tmp_path / app.BATCH_FILE
    rotation = path.with_name(app.ROTATION_FILE)
    midnight = NOW.astimezone(app.SHANGHAI).replace(hour=0)
    duration = timedelta(minutes=app.WINDOW_MINUTES)
    history = []
    for index in range(84):
        instant = midnight + duration * index
        expected = app.batch_content(path, instant, DEFAULTS, "channel")
        first = app.stored_batch(rotation)["entries"]
        for prior_end, prior_rows in history:
            if instant < prior_end + timedelta(hours=app.COOLDOWN_HOURS):
                assert not any(similar(row, old, app.normalized) for row in first for old in prior_rows)
        history.append((instant + duration, first))
        assert len(expected["card"]["items"]) == app.WINDOW_TARGET
        assert sum(item["group"] not in app.ENGLISH_GROUPS
                   for item in expected["card"]["items"]) >= app.CHINESE_TARGET
        if index == 0:
            with ThreadPoolExecutor(max_workers=8) as pool:
                responses = list(pool.map(
                    lambda _: app.batch_content(path, instant + timedelta(minutes=1), DEFAULTS, "channel"),
                    range(8),
                ))
            assert all(value == responses[0] for value in responses)
            assert {item["id"] for item in responses[0]["card"]["items"]} == {
                item["id"] for item in expected["card"]["items"]}
    before = rotation.read_bytes()
    with pytest.raises(ValueError, match="superseded"):
        app.batch_content(path, midnight, DEFAULTS, "channel")
    assert rotation.read_bytes() == before


def test_migrates_published_state_and_preserves_withdrawal_history(tmp_path, monkeypatch):
    path = tmp_path / app.BATCH_FILE
    rotation = path.with_name(app.ROTATION_FILE)
    before = NOW.astimezone(app.SHANGHAI).replace(hour=23, minute=30)
    start, end = app.batch_window(before, 30)
    current = next(row for row in app.catalog().values() if row["kind"] == "FUN")
    draft = next(row for row in app.catalog().values() if row["kind"] == "POETRY")
    app.atomic_write(path, dict(app.batch_state(start, end, before, None, [current]), schema=7))
    app.atomic_write(path.with_name("minhou_prepared.json"),
                     dict(app.batch_state(start, end, before, None, [draft]), schema=7))
    after = end
    catalog = {app.normalized(row["text"]): row for row in (current, draft)}
    monkeypatch.setattr(app, "catalog", lambda: catalog)
    batch = app.batch_content(path, after, DEFAULTS, "channel")
    assert [row["text"] for row in batch["card"]["items"]] == [draft["text"]]
    assert app.stored_batch(rotation)["supply"]["shortfalls"] == ["evergreen", "chinese", "english"]
    catalog.pop(app.normalized(draft["text"]))
    monkeypatch.setattr(app, "editorial_revision", lambda: "withdrawal")
    assert app.batch_content(path, after + timedelta(minutes=1), DEFAULTS, "channel")["card"]["items"] == []
    assert any(row["text"] == draft["text"] for window in app.stored_batch(rotation)["windows"]
               for row in window["rows"])
    catalog[app.normalized(draft["text"])] = draft
    monkeypatch.setattr(app, "editorial_revision", lambda: "restored-catalog")
    assert app.batch_content(path, after + timedelta(minutes=2), DEFAULTS, "channel")["card"]["items"] == []
    rotation.write_text("corrupt", encoding="utf-8")
    with pytest.raises(ValueError):
        app.batch_content(path, after + timedelta(hours=1), DEFAULTS, "channel")
    assert rotation.read_text(encoding="utf-8") == "corrupt"


def test_bilingual_and_cross_group_semantic_matches():
    from home_context_editorial import similar

    row = {"kind": "ENGLISH_QUOTE", "text": "Time grows the seeds of story.",
           "translation": "时间让故事的种子发芽。", "meaning": "风传故事时间孕育"}
    paraphrase = {"kind": "FUN", "text": "风传来新的篇章，岁月让它长成。", "meaning": "风传故事时间孕育"}
    original = {"kind": "FUN", "text": row["translation"]}
    unrelated = {"kind": "FUN", "text": "一张旧车票比日历更能记住出发的那一天。", "topic": "时间"}
    assert similar(row, paraphrase, app.normalized)
    assert similar(row, original, app.normalized)
    assert not similar(row, unrelated, app.normalized)

def test_news_event_history_outlives_story_freshness(tmp_path):
    path = tmp_path / app.BATCH_FILE
    original = news("高校联合开放科普实验室", NOW, "original")
    app.atomic_write(path.with_name(app.NEWS_FILE), {"fetchedAt": NOW.isoformat(), "entries": [original]})
    first = app.batch_content(path, NOW, DEFAULTS, "channel")
    assert any(item["group"] == "NEWS" for item in first["card"]["items"])

    next_day = NOW + timedelta(days=1, minutes=30)
    duplicate = news("最新消息：高校联合开放科普实验室", next_day, "reprint")
    unrelated = news("公共图书馆开放自习室", next_day, "different")
    app.atomic_write(path.with_name(app.NEWS_FILE), {"fetchedAt": next_day.isoformat(),
                                                   "entries": [duplicate, unrelated]})
    later = app.batch_content(path, next_day, DEFAULTS, "channel")
    assert [item["text"] for item in later["card"]["items"] if item["group"] == "NEWS"] == [unrelated["text"]]


def test_reviewed_restoration_is_consumed_once(tmp_path, monkeypatch):
    path = tmp_path / app.BATCH_FILE
    ledger = path.with_name(app.ROTATION_FILE)
    key, row = next(iter(app.catalog().items()))
    reviewed = {key: row}
    monkeypatch.setattr(app, "catalog", lambda: reviewed)
    for index, action in enumerate(("live", "withdraw", "restore", "withdraw", "old event", "new event")):
        if action == "withdraw":
            reviewed.clear()
        elif action != "live":
            reviewed[key] = dict(row, restoreReview="review-2" if action == "new event" else "review-1")
        monkeypatch.setattr(app, "editorial_revision", lambda: str(index))
        batch = app.batch_content(path, NOW + timedelta(days=2 * index), DEFAULTS, "channel")
        assert bool(batch["card"]["items"]) == (action in ("live", "restore", "new event"))
    assert app.stored_batch(ledger)["restorations"][app.digest(key)] == ["review-1", "review-2"]


def test_schema8_uses_actual_legacy_end_and_fails_closed_on_damage(tmp_path):
    path = tmp_path / app.BATCH_FILE
    ledger = path.with_name(app.ROTATION_FILE)
    instant = datetime(2026, 12, 2, 18, 20, tzinfo=app.SHANGHAI)
    start, end = app.batch_window(instant, app.LEGACY_MINUTES)
    app.batch_content(path, instant, DEFAULTS, "channel")
    v = app.stored_batch(ledger)
    v.update(schema=8, reviewVersion="previous", policyRevision="previous",
             windows=[{"end": end.isoformat(), "rows": v["windows"][0]["rows"]}])
    app.atomic_write(ledger, v)
    first = app.batch_content(path, instant, DEFAULTS, "library")["cardDeployment"]["supply"]
    assert first["schedule"] == "4h-v2"
    assert (app.parse_time(first["windowStart"]), app.parse_time(first["windowEnd"])) == (start, end)
    second = app.batch_content(path, end, DEFAULTS, "library")["cardDeployment"]["supply"]
    assert second["schedule"] == "30m-v1" and not second["nextCapacityRisk"]
    ledger_value = app.stored_batch(ledger)
    assert len(ledger_value["windows"]) == 2
    del ledger_value["withdrawn"]
    app.atomic_write(ledger, ledger_value)
    before = ledger.read_bytes()
    with pytest.raises(ValueError, match="incomplete"):
        app.batch_content(path, end, DEFAULTS, "channel")
    assert ledger.read_bytes() == before


def test_compatibility_projection_and_catalog_aliases(tmp_path):
    from home_context_editorial import records, similar
    path = tmp_path / app.BATCH_FILE
    old = app.batch_content(path, NOW, DEFAULTS, "channel", legacy_english_filter=True)["card"]
    library = app.batch_content(path, NOW, DEFAULTS, "library", legacy_english_filter=True)
    modern = app.batch_content(path, NOW, DEFAULTS, "channel")["card"]
    assert old["revision"] == library["cardDeployment"]["revision"]
    assert {r["id"] for r in old["items"]} == {r["id"] for r in modern["items"]}
    assert {r["group"] for r in old["items"] if r["requires"]} == {"ENGLISH_SENTENCE"}
    assert sum(r["group"] in app.ENGLISH_GROUPS for r in modern["items"]) == 4
    alias = next(r for r in records() if r["text"] == "休息属于劳作，正如眼睑属于眼睛。" and r["status"] == "withdrawn")
    assert any(similar(alias, r, app.normalized) for r in app.catalog().values())


def test_schema9_active_end_and_ledger_write_failure(tmp_path, monkeypatch):
    path = tmp_path / app.BATCH_FILE
    ledger = path.with_name(app.ROTATION_FILE)
    start, end = app.batch_window(NOW, 120)
    app.batch_content(path, NOW, DEFAULTS, "channel")
    data = app.stored_batch(ledger)
    data.update(schema=9, reviewVersion="previous", policyRevision="previous")
    data.pop("olderKeys")
    data["windows"][0].update(start=start.isoformat(), end=end.isoformat(), schedule="2h-v1")
    app.atomic_write(ledger, data)
    info = app.batch_content(path, NOW, DEFAULTS, "library")["cardDeployment"]["supply"]
    assert info["schedule"] == "2h-v1" and app.parse_time(info["windowEnd"]) == end
    before = ledger.read_bytes()
    with monkeypatch.context() as patch:
        def fail(*args, **kwargs):
            raise OSError("write failed")
        patch.setattr(app, "atomic_write", fail)
        with pytest.raises(OSError):
            app.batch_content(path, end, DEFAULTS, "channel")
    assert ledger.read_bytes() == before
    next_info = app.batch_content(path, end, DEFAULTS, "library")["cardDeployment"]["supply"]
    assert next_info["schedule"] == "30m-v1"
    data = app.stored_batch(ledger)
    data["olderKeys"] = {"broken": "yesterday"}
    app.atomic_write(ledger, data)
    with pytest.raises(ValueError, match="older"):
        app.batch_content(path, end, DEFAULTS, "channel")


def test_review_context_and_no_original_quota():
    from home_context_editorial import records, select_rows
    rows = [r for r in records() if r["status"] == "live"]
    assert all(r.get("review") and r.get("rights") for r in rows)
    assert not any(r.get("cues") == "sun" and "洛阳" in r["text"] for r in rows)
    assert not any(r.get("cues") == "cloud" and "云胡" in r["text"] for r in rows)
    assert any(r["text"].endswith("才发现人家在热身。") for r in rows)
    works = [r for r in app.catalog().values() if not r.get("generated")]
    assert len(select_rows(works, {}, 22, app.normalized, window=True)) == 22
