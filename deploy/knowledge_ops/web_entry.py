"""Install or roll back the two-file Knowledge Studio host entry on the web origin."""

import argparse
import hashlib
import json
import os
import re
import shutil
import tempfile
import urllib.error
import urllib.request
from contextlib import contextmanager
from pathlib import Path


def digest(content):
    return hashlib.sha256(content).hexdigest()


def atomic_write(path, content):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as output:
        temporary = Path(output.name)
        try:
            output.write(content)
            output.flush()
            os.fsync(output.fileno())
        except BaseException:
            temporary.unlink(missing_ok=True)
            raise
    try:
        os.chmod(temporary, 0o644)
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)


def validate_file(path, expected):
    if path.is_symlink() or not path.is_file():
        raise ValueError(f"Missing or indirect file: {path.name}")
    data = path.read_bytes()
    if digest(data) != expected:
        raise ValueError(f"Changed contents: {path.name}")
    return data


def knowledge_ready():
    with urllib.request.urlopen("https://tool.furina.fun/knowledge/core/registry.json", timeout=15) as response:
        registry = json.load(response)
    if not isinstance(registry, dict) or not {"markdown", "svg", "quiz"}.issubset(registry):
        raise ValueError("Knowledge registry is not available on the public origin")
    try:
        urllib.request.urlopen("https://tool.furina.fun/knowledge-api/me", timeout=15).close()
    except urllib.error.HTTPError as error:
        with error:
            if error.code == 401 and json.load(error).get("error", {}).get("code") == "unauthorized":
                return
    raise ValueError("Knowledge session gate did not return the expected response")


@contextmanager
def release_lock(site):
    import fcntl

    with (site.parent / ".class-tools-web-entry.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        yield


def switch(action, bundle, site, backups, ready=knowledge_ready):
    data = json.loads((bundle / "manifest.json").read_text("utf-8"))
    for key, extension in (("newScript", "js"), ("oldScript", "js"), ("style", "css")):
        if not re.fullmatch(r"assets/app-[0-9a-f]{8}\." + extension, data[key]):
            raise ValueError(f"Invalid asset: {key}")
    for key in ("oldIndex", "newIndex", "oldScriptSha256", "newScriptSha256", "styleSha256"):
        if not re.fullmatch(r"[a-f0-9]{64}", data[key]):
            raise ValueError(f"Invalid digest: {key}")
    if data["newIndex"] == data["oldIndex"] or data["newScript"] == data["oldScript"]:
        raise ValueError("Candidate does not change the host entry")
    current = site / "index.html"
    backup = backups / ("knowledge-" + data["oldIndex"])
    sidecars = [site / ("index.html" + suffix) for suffix in (".gz", ".br", ".zst")]
    validate_file(site / data["style"], data["styleSha256"])
    validate_file(site / data["oldScript"], data["oldScriptSha256"])
    if action == "rollback":
        if digest(current.read_bytes()) not in {data["newIndex"], data["oldIndex"]}:
            raise ValueError("Origin changed since this release")
        baseline = validate_file(backup / "index.html", data["oldIndex"])
        for sidecar in sidecars:
            if sidecar.is_symlink() or sidecar.exists() and not (backup / sidecar.name).is_file():
                raise ValueError("Unexpected precompressed host asset")
        for sidecar in sidecars:
            saved = backup / sidecar.name
            if saved.is_file():
                atomic_write(sidecar, saved.read_bytes())
        atomic_write(current, baseline)
        return
    candidate = validate_file(bundle / "index.html", data["newIndex"])
    script = validate_file(bundle / data["newScript"], data["newScriptSha256"])
    if data["newScript"].encode() not in candidate:
        raise ValueError("Candidate script is absent from the entry")
    ready()
    if digest(current.read_bytes()) == data["newIndex"]:
        validate_file(site / data["newScript"], data["newScriptSha256"])
        return
    baseline = validate_file(current, data["oldIndex"])
    if baseline.count(data["oldScript"].encode()) != 1 or baseline.replace(
        data["oldScript"].encode(), data["newScript"].encode()
    ) != candidate:
        raise ValueError("Entry contains changes outside the script reference")
    backup.mkdir(parents=True, exist_ok=True)
    if not (backup / "index.html").exists():
        atomic_write(backup / "index.html", baseline)
    validate_file(backup / "index.html", data["oldIndex"])
    for sidecar in sidecars:
        if sidecar.is_symlink():
            raise ValueError("Unexpected indirect precompressed file")
        if sidecar.is_file():
            saved = backup / sidecar.name
            if saved.exists():
                validate_file(saved, digest(sidecar.read_bytes()))
            else:
                shutil.copy2(sidecar, saved)
    destination = site / data["newScript"]
    if destination.exists():
        validate_file(destination, data["newScriptSha256"])
    else:
        atomic_write(destination, script)
    for sidecar in sidecars:
        sidecar.unlink(missing_ok=True)
    atomic_write(current, candidate)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("apply", "rollback"))
    parser.add_argument("bundle", type=Path)
    parser.add_argument("--site", type=Path, default=Path("/var/www/tool"))
    parser.add_argument("--backups", type=Path, default=Path("/var/www/tool_backup"))
    args = parser.parse_args()
    with release_lock(args.site):
        switch(args.action, args.bundle, args.site, args.backups)
    print("Verified host entry", args.action)
