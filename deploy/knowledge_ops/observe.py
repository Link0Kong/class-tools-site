"""Read-only, node-side service-channel observer. Receives one protected health request on stdin."""

import hashlib
import json
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

VOLUME = Path("/opt/class-tools/knowledge")
UNIT = "class-tools-knowledge.service"
URL = "http://127.0.0.1:18762"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def read_local(path, code):
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())
    try:
        response = opener.open(URL + path, timeout=5)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        if response.status != code:
            raise ValueError("Unexpected status for " + path)
        data = response.read(1024 * 1024 + 1)
        if len(data) > 1024 * 1024:
            raise ValueError("Unbounded response")
        return data


def observe(request):
    if (request.get("action"), request.get("project"), request.get("channel")) != (
        "health",
        "server",
        "ecs",
    ):
        raise ValueError("Unexpected receipt target")
    output = subprocess.check_output(
        ["systemctl", "show", "--property=MainPID", "--value", UNIT],
        text=True,
        timeout=5,
    )
    pid = int(output.strip())
    if pid <= 1:
        raise ValueError("Service has no main process")
    loaded = Path(f"/proc/{pid}/cwd").resolve(strict=True).parent
    if loaded.parent != VOLUME / "versions" or loaded != (VOLUME / "current").resolve(
        strict=True
    ):
        raise ValueError("Loaded process differs from selected release")
    fd = Path(f"/proc/{pid}/fd")
    sockets = set()
    for link in fd.iterdir():
        try:
            sockets.add(str(link.readlink()))
        except FileNotFoundError:
            continue
    listening = False
    for line in Path(f"/proc/{pid}/net/tcp").read_text().splitlines()[1:]:
        fields = line.split()
        if (
            fields[1] == f"0100007F:{18762:04X}"
            and fields[3] == "0A"
            and "socket:[" + fields[9] + "]" in sockets
        ):
            listening = True
    if not listening:
        raise ValueError("Loopback listener is not owned by the loaded service")
    manifest = (loaded / "release.json").read_bytes()
    record = json.loads(manifest)
    for relative in (
        "tools/knowledge/index.html",
        "tools/knowledge/core/registry.json",
    ):
        path = relative.removeprefix("tools")
        if (
            hashlib.sha256(read_local(path, 200)).hexdigest()
            != record["files"][relative]
        ):
            raise ValueError("Local static hash mismatch")
    if (
        json.loads(read_local("/knowledge-api/me", 401))["error"]["code"]
        != "unauthorized"
    ):
        raise ValueError("Anonymous member information unexpectedly available")
    if (
        json.loads(read_local("/knowledge-api/articles?limit=1", 401))["error"]["code"]
        != "unauthorized"
    ):
        raise ValueError("Anonymous listing unexpectedly available")
    if (
        json.loads(
            read_local("/knowledge-api/articles/knowledge-health-probe/access", 404)
        )["error"]["code"]
        != "not_found"
    ):
        raise ValueError("Database access predicate could not be verified")
    return {
        "project": "server",
        "channel": "ecs",
        "healthy": True,
        "marker": hashlib.sha256(manifest).hexdigest(),
        "evidence": "systemd MainPID, loopback listener, immutable loaded directory, index/registry hash, database and anonymous ACL.",
    }


if __name__ == "__main__":
    try:
        print(
            json.dumps(
                observe(json.loads(sys.stdin.buffer.read(32769))), separators=(",", ":")
            )
        )
    except Exception as error:
        print("Knowledge health check failed: " + type(error).__name__, file=sys.stderr)
        raise SystemExit(1)
