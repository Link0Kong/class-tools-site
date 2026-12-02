"""Run on ECS from ecs_home_context.py with a verified, private staging bundle."""

import base64
import gzip
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path


APP = Path("/opt/class-tools/home-context")
STATE = Path("/var/lib/class-tools-home-context")
UNIT_DIR = Path("/etc/systemd/system")
UNIT = "class-tools-home-context-api.service"
DAILY = "class-tools-home-context-daily.service"
TIMER = "class-tools-home-context-daily.timer"
CONFIGS = (Path("/etc/caddy/Caddyfile"), Path("/etc/caddy/Caddyfile.https.ready"))
DOMAIN = "tool.furina.fun"
PATHS = ("/home-context/content/v1", "/home-context/weather/v1")
ROUTES = "\n".join("\thandle " + path + " {\n\t\treverse_proxy 127.0.0.1:8097\n\t}" for path in PATHS)
ROOT = Path("/var/www/tool_backup")


def command(*args, check=True):
    return subprocess.run(args, check=check)


def state(option, unit):
    return subprocess.run(("systemctl", option, "--quiet", unit), check=False).returncode == 0


def http(path, secure=False):
    if secure:
        args = ("--resolve", DOMAIN + ":443:127.0.0.1", "https://" + DOMAIN + path)
    else:
        args = ("http://127.0.0.1:8097" + path,)
    data = subprocess.check_output(("curl", "--noproxy", "*", "-sS", "--max-time", "12",
                                    "-w", "\n%{http_code}", *args))
    raw, status = data.rsplit(b"\n", 1)
    return int(status), json.loads(raw)


def dates(raw):
    try:
        data = json.loads(raw)
        start = datetime.fromisoformat(data["generatedAt"].replace("Z", "+00:00"))
        expiry = datetime.fromisoformat(data["expiresAt"].replace("Z", "+00:00"))
        now = datetime.now(timezone.utc)
        if start <= now < expiry and expiry - start <= timedelta(hours=72) and (
                data["entries"] or "rotation" in data or "card" in data):
            return start, expiry
    except (AttributeError, KeyError, TypeError, ValueError):
        pass
    return None


def write(path, data, mode=0o644):
    path.parent.mkdir(parents=True, exist_ok=True)
    info = path.stat() if path.exists() else None
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as out:
        tmp = Path(out.name)
        out.write(data)
    try:
        if info:
            os.chown(tmp, info.st_uid, info.st_gid)
            mode = info.st_mode & 0o777
        elif path.parent == STATE:
            owner = STATE.stat()
            os.chown(tmp, owner.st_uid, owner.st_gid)
        tmp.chmod(mode)
        tmp.replace(path)
    finally:
        tmp.unlink(missing_ok=True)


def route_config(path):
    raw = path.read_text(encoding="utf-8")
    marker = DOMAIN + " {\n"
    if raw.count(marker) != 1:
        raise ValueError("Expected one HTTPS site in " + str(path))
    before, after = raw.split(marker)
    if ROUTES in after.split("\n}", 1)[0]:
        return None
    if any(route in raw for route in PATHS):
        raise ValueError("Different home context route in " + str(path))
    revised = (before + marker + ROUTES + "\n" + after).encode("utf-8")
    with tempfile.NamedTemporaryFile(dir=path.parent) as next_file:
        next_file.write(revised)
        next_file.flush()
        command("caddy", "validate", "--adapter", "caddyfile", "--config", next_file.name)
    return revised


def install(bundle):
    files = {
        APP / "home_context_app.py": bundle["home_context_app.py"],
        APP / "home_context_editorial.py": bundle["home_context_editorial.py"],
        APP / "home_context_catalog.jsonl": bundle["home_context_catalog.jsonl"],
        APP / "task_ai_app.py": bundle["task_ai_app.py"],
        APP / "home_regions.tsv": bundle["home_regions.tsv"],
        APP / "card_channel.json": bundle["card_channel.json"],
        UNIT_DIR / UNIT: bundle[UNIT],
        UNIT_DIR / DAILY: bundle[DAILY],
        UNIT_DIR / TIMER: bundle[TIMER],
    }
    for path, raw in files.items():
        if path.suffix == ".py":
            compile(raw, str(path), "exec")
    routes = {}
    for path in CONFIGS:
        if path.exists():
            revised = route_config(path)
            if revised:
                routes[path] = revised
    ROOT.mkdir(exist_ok=True)
    backup = Path(tempfile.mkdtemp(prefix="home-context.", dir=ROOT))
    saved = {}
    for path in [*files, *routes]:
        if path.exists():
            copy = backup / path.name
            shutil.copy2(path, copy)
            saved[path] = copy
    live = {unit: state("is-active", unit) for unit in (UNIT, TIMER)}
    enabled = {unit: state("is-enabled", unit) for unit in (UNIT, TIMER)}
    touched = []
    try:
        for target, raw in files.items():
            write(target, raw)
            touched.append(target)
        command("systemctl", "daemon-reload")
        command("systemd-analyze", "verify", str(UNIT_DIR / UNIT), str(UNIT_DIR / DAILY), str(UNIT_DIR / TIMER))
        command("systemctl", "restart", UNIT)
        for _ in range(8):
            try:
                status, batch = http(PATHS[0])
                if status == 200 and dates(json.dumps(batch)): break
            except (ValueError, OSError, subprocess.CalledProcessError):
                pass
            time.sleep(1)
        else:
            raise RuntimeError("Local content endpoint did not return a current batch")
        for target, raw in routes.items():
            write(target, raw)
            touched.append(target)
        if routes:
            command("systemctl", "reload", "caddy")
        content_status, content = http(PATHS[0], secure=True)
        weather_status, weather = http(PATHS[1] + "?region=minhou", secure=True)
        if content_status != 200 or not dates(json.dumps(content)) or not content.get("rotation", {}).get("revision"):
            raise RuntimeError("Unexpected public content response")
        status, channel = http(PATHS[0] + "?view=channel", secure=True)
        if status != 200 or not dates(json.dumps(channel)) or channel.get("card", {}).get("source") != "server-batch-v2":
            raise RuntimeError("Unexpected card channel response")
        if not ((weather_status == 200 and weather.get("regionId") == "minhou") or
                (weather_status == 503 and weather.get("error") == "unavailable")):
            raise RuntimeError("Unexpected public weather response")
        command("systemctl", "enable", UNIT)
        command("systemctl", "enable", "--now", TIMER)
        command("systemctl", "restart", TIMER)
    except (Exception, KeyboardInterrupt):
        for unit in (TIMER, UNIT):
            command("systemctl", "stop", unit, check=False)
            if not enabled[unit]:
                command("systemctl", "disable", unit, check=False)
        for target in reversed(touched):
            if target in saved:
                write(target, saved[target].read_bytes())
            else:
                target.unlink(missing_ok=True)
        command("systemctl", "daemon-reload")
        for unit in (UNIT, TIMER):
            if live[unit]:
                command("systemctl", "start", unit, check=False)
        if any(path in touched for path in CONFIGS):
            command("systemctl", "reload", "caddy", check=False)
        raise
    generation = command("systemctl", "start", DAILY, check=False)
    status, current = http(PATHS[0] + "?view=channel", secure=True)
    count = len(current.get("card", {}).get("items", []))
    print(f"MINHOU_BATCH generation={generation.returncode} status={status} items={count}")
    print(f"HOME_CONTEXT_OK content={content_status} entries={len(content['entries'])} weather={weather_status}")
    print("Backup:", backup)
    command("systemctl", "list-timers", TIMER, "--no-pager")


EDITORIAL_STATE_FILES = ("minhou_batch.json", "minhou_prepared.json", "editorial_news.json",
                         "editorial_rotation.json", "editorial_weather_context.json")


def preflight_editorial(files):
    with tempfile.TemporaryDirectory(prefix="home-context-preflight.") as folder:
        directory = Path(folder)
        scratch = directory / "state"
        scratch.mkdir()
        for path, raw in files.items():
            if path.suffix in (".py", ".jsonl"):
                (directory / path.name).write_bytes(raw)
        for name in ("task_ai_app.py", "card_channel.json"):
            shutil.copy2(APP / name, directory / name)
        for name in (*EDITORIAL_STATE_FILES, "card_channel.json", "presentation.json"):
            if (STATE / name).is_file():
                shutil.copy2(STATE / name, scratch / name)
        script = """
from datetime import datetime, timezone
from pathlib import Path
from home_context_app import BATCH_FILE, batch_content

batch = Path("state") / BATCH_FILE
defaults = Path("card_channel.json")
now = datetime.now(timezone.utc)
for view in ("channel", "library", "period", ""):
    value = batch_content(batch, now, defaults, view)
    if view == "channel":
        assert value["card"]["source"] == "server-batch-v2"
        assert not value["card"]["show"]["phrase"] or value["card"]["items"]
    if view == "library" and value["cardDeployment"]["supply"]["degraded"]:
        raise ValueError("insufficient reviewed content in migrated state")
"""
        subprocess.run((sys.executable, "-B", "-c", script), cwd=directory, check=True)


def install_editorial(bundle):
    files = {APP / name: bundle[name] for name in ("home_context_app.py", "home_context_editorial.py", "home_context_catalog.jsonl")}
    for path, raw in files.items():
        if path.suffix == ".py":
            compile(raw, str(path), "exec")
    daily_path = UNIT_DIR / DAILY
    files[daily_path] = bundle[DAILY]
    if not state("is-active", UNIT) or not state("is-active", TIMER):
        raise RuntimeError("Expected the installed API and daily timer to be running")
    preflight_editorial(files)
    ROOT.mkdir(exist_ok=True)
    backup = Path(tempfile.mkdtemp(prefix="home-context-editorial.", dir=ROOT))
    for path in [*files, *(STATE / name for name in EDITORIAL_STATE_FILES)]:
        if path.is_file():
            shutil.copy2(path, backup / path.name)
    print("Backup:", backup, flush=True)
    for prefix, path in (("default-", APP / "card_channel.json"), ("state-", STATE / "card_channel.json"),
                         ("state-", STATE / "presentation.json")):
        if path.is_file():
            shutil.copy2(path, backup / (prefix + path.name))
    command("systemctl", "stop", TIMER, DAILY)
    published_state = STATE / "editorial_rotation.json"
    try:
        command("systemctl", "stop", UNIT)
        before = published_state.read_bytes() if published_state.is_file() else None
        # Capture any publication that occurred between preflight and stopping.
        if before is not None:
            shutil.copy2(published_state, backup / published_state.name)
    except (Exception, KeyboardInterrupt):
        command("systemctl", "start", UNIT, check=False)
        command("systemctl", "start", TIMER, check=False)
        raise
    try:
        for path, raw in files.items():
            write(path, raw)
        command("systemctl", "daemon-reload")
        command("systemd-analyze", "verify", str(daily_path))
        command("systemctl", "restart", UNIT)
        # Refresh existing sources once for the release, then leave the daily
        # timer on its installed cadence.
        command("systemctl", "start", DAILY)
        for suffix in ("?view=channel", "?view=library", "?view=period", ""):
            status, value = http(PATHS[0] + suffix, secure=True)
            if status != 200 or not dates(json.dumps(value)):
                raise RuntimeError("Editorial endpoint did not return a current response: " + suffix)
            if suffix == "?view=channel" and not value.get("card", {}).get("items"):
                raise RuntimeError("Editorial channel is empty")
            if suffix == "?view=library" and (not value.get("cardDeployment", {}).get("ready") or value["cardDeployment"]["supply"]["degraded"]):
                raise RuntimeError("Editorial library is not ready")
    except (Exception, KeyboardInterrupt):
        command("systemctl", "stop", UNIT, DAILY, check=False)
        after = published_state.read_bytes() if published_state.is_file() else None
        if after != before:
            # Live traffic may already have fetched these rows. An older
            # catalog could reintroduce withdrawals or ignore the cooldown.
            command("systemctl", "start", UNIT, check=False)
            raise RuntimeError("Editorial readback failed after publication; live catalog and ledger retained")
        for path in files:
            saved = backup / path.name
            if saved.is_file():
                write(path, saved.read_bytes())
            else:
                path.unlink(missing_ok=True)
        command("systemctl", "daemon-reload")
        command("systemctl", "start", UNIT)
        raise
    finally:
        command("systemctl", "start", TIMER)
    print("HOME_CONTEXT_EDITORIAL_OK")


def publish_presentation(value):
    path = STATE / "presentation.json"
    original = path.read_bytes() if path.is_file() else None
    write(path, (json.dumps({"englishTypography": value}) + "\n").encode("ascii"))
    try:
        status, batch = http(PATHS[0], secure=True)
        if status != 200 or batch.get("englishTypography") != value:
            raise RuntimeError("Public content endpoint did not return the new presentation")
    except (Exception, KeyboardInterrupt):
        if original is not None:
            write(path, original)
        else:
            path.unlink(missing_ok=True)
        raise
    print(f"HOME_CONTEXT_PRESENTATION_OK englishTypography={value}")


def publish_card_channel(encoded):
    import fcntl

    sys.path.insert(0, str(APP))
    from home_context_app import json_bytes, policy_revision, validate_card_policy

    raw = json_bytes(validate_card_policy(json.loads(base64.b64decode(encoded, validate=True))))
    expected = policy_revision(json.loads(raw))
    path = STATE / "card_channel.json"
    with path.with_suffix(".lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        original = path.read_bytes() if path.is_file() else None
        write(path, raw)
        try:
            status, batch = http(PATHS[0] + "?view=channel", secure=True)
            if status != 200 or batch.get("card", {}).get("policyRevision") != expected:
                raise RuntimeError("Public card channel did not return the updated policy")
        except (Exception, KeyboardInterrupt):
            if original is not None:
                write(path, original)
            else:
                path.unlink(missing_ok=True)
            raise
    print("HOME_CONTEXT_CARD_POLICY_OK " + expected)


if __name__ == "__main__":
    if sys.argv[1] == "--english-typography":
        publish_presentation(sys.argv[2])
        raise SystemExit(0)
    if sys.argv[1] == "--card-channel":
        publish_card_channel(sys.argv[2])
        raise SystemExit(0)
    stage = Path(sys.argv[1])
    expected = sys.argv[2]
    archive = base64.b64decode(b"".join(item.read_bytes() for item in sorted(stage.glob("*.part"))), validate=True)
    if hashlib.sha256(archive).hexdigest() != expected:
        raise SystemExit("Staging checksum mismatch")
    decoded = json.loads(gzip.decompress(archive))
    bundle = {key: base64.b64decode(value, validate=True) for key, value in decoded.items()}
    (install_editorial if "--content-only" in sys.argv[3:] else install)(bundle)

