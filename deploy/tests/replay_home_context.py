"""Replay the public channel with a disposable ledger; output JSON lines for the client parsers."""
import argparse
import json
import shutil
import sys
import time
from collections import Counter
from datetime import datetime, timedelta
from pathlib import Path
from tempfile import TemporaryDirectory

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import home_context_app as app
from home_context_editorial import similar

DEFAULTS = Path(app.__file__).with_name("home_context") / "card_channel.json"


def replay(output, seed=None):
    output.mkdir(parents=True, exist_ok=True)
    first = datetime(2026, 12, 3, tzinfo=app.SHANGHAI)
    with TemporaryDirectory() as temp, (output / "batches.jsonl").open("w", encoding="utf8") as batches, (output / "harmony-batches.jsonl").open("w", encoding="utf8") as harmony:
        path = Path(temp) / app.BATCH_FILE
        ledger = path.with_name(app.ROTATION_FILE)
        migration = {}
        if seed:
            shutil.copyfile(seed, ledger)
            old = app.stored_batch(ledger, required=True)
            instant = app.parse_time(old["generatedAt"])
            first = max((app.parse_time(w["end"]) for w in old["windows"]), default=instant)
            migrated = app.batch_content(path, instant, DEFAULTS, "library")["cardDeployment"]["supply"]
            migration = {"oldVersion": old["reviewVersion"], "oldWindows": len(old["windows"]),
                         "oldWithdrawn": len(old["withdrawn"]), "transition": migrated}
        metrics = Counter()
        sizes, supply, daily, previous = [], [], [], set()
        durations = []
        for index in range(384):
            now = first + timedelta(minutes=30 * index)
            started = time.perf_counter()
            channel = app.batch_content(path, now, DEFAULTS, "channel")
            durations.append(time.perf_counter() - started)
            projected = app.batch_content(path, now, DEFAULTS, "channel", legacy_english_filter=True)
            assert [r["id"] for r in projected["card"]["items"]] == [r["id"] for r in channel["card"]["items"]]
            harmony.write(json.dumps(projected, ensure_ascii=False, separators=(",", ":")) + "\n")
            assert any(not r.get("cues") and not r["group"].startswith("ENGLISH") for r in channel["card"]["items"])
            if index == 0:
                for view in ("period", "library", "channel", ""):
                    sample = app.batch_content(path, now, DEFAULTS, view, legacy_english_filter=True)
                    assert len(app.json_bytes(sample)) <= app.MAX_CONTENT_BYTES
                    (output / ((view or "default") + ".json")).write_text(json.dumps(sample, ensure_ascii=False), encoding="utf8")
            size = len(app.json_bytes(channel))
            sizes.append(size)
            batches.write(json.dumps(channel, ensure_ascii=False, separators=(",", ":")) + "\n")
            state = app.stored_batch(ledger, required=True)
            rows = state["entries"]
            assert len(state["windows"]) <= 49
            if index >= 49:
                assert state["olderKeys"]
            ids = {app.normalized(r["text"]) for r in rows}
            if index:
                metrics["adjacentBatchShared"] += len(ids & previous)
                metrics["adjacentBatchDenominator"] += len(previous)
            assert app.batch_content(path, now + timedelta(minutes=9), DEFAULTS, "channel") == channel
            metrics["maxLedgerBytes"] = max(metrics["maxLedgerBytes"], ledger.stat().st_size)
            for cue in {cue for r in rows for cue in r.get("cues", "").split(",")}:
                metrics["available:" + (cue or "general")] += 1
            info = state["supply"]
            supply.append(info)
            if info["degraded"]: metrics["degradedWindows"] += 1
            for window in state["windows"]:
                end = app.parse_time(window["end"])
                if now - timedelta(hours=app.COOLDOWN_HOURS) < end <= now:
                    for r in rows:
                        for old in window["rows"]:
                            if app.normalized(r["text"]) == app.normalized(old["text"]):
                                metrics["exactReturns"] += 1
                            elif similar(r, old, app.normalized):
                                metrics["semanticReturns"] += 1
            assert max(Counter(r["work"] for r in rows if r.get("work")).values(), default=0) <= 1
            assert max(Counter(r["author"] for r in rows if r.get("author")).values(), default=0) <= 2
            assert max(Counter(r["topic"] for r in rows).values(), default=0) <= 3
            if index < 48:
                daily.append({"start": now.isoformat(), "items": channel["card"]["items"]})
            previous = ids
        metrics["firstMs"] = round(1000 * durations[0])
        metrics["p95Ms"] = round(1000 * sorted(durations)[int(len(durations) * .95)])
        result = {"migration": migration, "windows": len(supply), "batches": len(sizes), "bytes": [min(sizes), max(sizes)],
                  "metrics": dict(metrics), "supply": supply, "firstDay": daily}
        (output / "supply.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf8")
        print(len(supply), dict(metrics), result["bytes"], flush=True)
        assert len(supply) == 384 and len(sizes) == 384
        assert not any(metrics[key] for key in ("degradedWindows", "exactReturns", "semanticReturns", "adjacentBatchShared"))
        assert all(window["evergreen"] == app.WINDOW_TARGET and window["chinese"] == app.CHINESE_TARGET
                   and not window["nextCapacityRisk"] for window in supply)
        return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--seed", type=Path)
    args = parser.parse_args()
    replay(args.output, args.seed)
