"""Build a transfer archive for a reviewed Git revision, without reading local repository secrets."""

import argparse
import hashlib
import io
import json
import subprocess
import tarfile
from pathlib import Path
from component import ROOT, selection


def write_bytes(archive, path, data):
    info = tarfile.TarInfo(path)
    info.size = len(data)
    info.mode = 0o644
    archive.addfile(info, io.BytesIO(data))


def make_bundle(revision, wheels, output):
    selected = selection(revision)["files"]["web"]
    ops = [
        "deploy/knowledge_ops/" + f
        for f in (
            "bootstrap.py",
            "observe.py",
            "caddy_route.py",
            "class-tools-knowledge.service",
            "provision.sql",
            "README.md",
        )
    ]
    data = subprocess.check_output(
        [
            "git",
            "-C",
            str(ROOT),
            "archive",
            "--format=tar",
            revision,
            "--",
            *selected,
            *ops,
        ]
    )
    files = {}
    sources = {}
    with tarfile.open(fileobj=io.BytesIO(data)) as git_archive:
        for member in git_archive.getmembers():
            if member.name in (*selected, *ops):
                if not member.isfile():
                    raise ValueError("Expected regular Git file: " + member.name)
                sources[member.name] = git_archive.extractfile(member).read()
    if set(sources) != set([*selected, *ops]):
        raise ValueError("Commit is missing installer sources")
    wheel_files = sorted(wheels.glob("*.whl"))
    audit = (wheels / "wheel-audit.json").read_bytes()
    audited = {r["wheel"]: r["sha256"] for r in json.loads(audit)}
    if not wheel_files or set(audited) != {p.name for p in wheel_files}:
        raise ValueError("Incomplete or unaudited wheelhouse")
    if output.exists():
        raise FileExistsError("Choose a new bundle output path")
    try:
        with tarfile.open(output, "x:gz") as archive:
            for path, content in sorted(sources.items()):
                write_bytes(archive, path, content)
                files[path] = hashlib.sha256(content).hexdigest()
            for wheel in wheel_files:
                content = wheel.read_bytes()
                name = "wheels/" + wheel.name
                if hashlib.sha256(content).hexdigest() != audited[wheel.name]:
                    raise ValueError("Wheel changed since audit: " + wheel.name)
                write_bytes(archive, name, content)
                files[name] = hashlib.sha256(content).hexdigest()
            write_bytes(archive, "wheel-audit.json", audit)
            files["wheel-audit.json"] = hashlib.sha256(audit).hexdigest()
            write_bytes(
                archive,
                "bundle.json",
                json.dumps(
                    {"commit": revision, "files": files, "runtime": selected},
                    sort_keys=True,
                ).encode(),
            )
    except Exception:
        output.unlink(missing_ok=True)
        raise
    with output.open("rb") as package:
        print(f"{hashlib.file_digest(package, 'sha256').hexdigest()}  {output.name}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--revision", required=True)
    parser.add_argument("--wheels", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    make_bundle(args.revision, args.wheels, args.output)
