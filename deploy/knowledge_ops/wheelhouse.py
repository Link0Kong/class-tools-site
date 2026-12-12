"""Collect and verify reviewed binary distributions for the ECS CPython 3.14 x86_64 runtime."""

import argparse
import base64
import csv
import hashlib
import io
import json
import time
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor
from email.parser import BytesParser
from pathlib import Path
from packaging.markers import default_environment
from packaging.requirements import Requirement
from packaging.tags import compatible_tags, cpython_tags
from packaging.utils import canonicalize_name, parse_wheel_filename
from packaging.version import Version

# Versions used in the reviewed local runtime. Windows-only dependencies are omitted.
PINS = dict(
    pair.split("==")
    for pair in """Flask==3.1.3 Werkzeug==3.1.9 defusedxml==0.7.1 jsonschema==4.26.0
playwright==1.59.0 pyee==13.0.1 greenlet==3.5.6
Pillow==13.0.0 psycopg==3.3.9 psycopg-binary==3.3.9 psycopg-pool==3.3.3 waitress==3.0.2
blinker==1.9.0 click==8.4.2 itsdangerous==2.2.0 jinja2==3.1.6 markupsafe==3.0.3 attrs==26.1.0
jsonschema-specifications==2025.9.1 referencing==0.37.0 rpds-py==2026.6.3 typing-extensions==4.16.0""".split()
)
PLATFORMS = [f"manylinux_2_{n}_x86_64" for n in range(40, 16, -1)] + [
    "manylinux2014_x86_64"
]
TAGS = list(cpython_tags((3, 14), ["cp314"], PLATFORMS)) + list(
    compatible_tags((3, 14), "cp314", PLATFORMS)
)
ENV = {
    **default_environment(),
    "python_version": "3.14",
    "python_full_version": "3.14.4",
    "implementation_version": "3.14.4",
    "platform_machine": "x86_64",
    "platform_python_implementation": "CPython",
    "platform_system": "Linux",
    "os_name": "posix",
    "sys_platform": "linux",
}


def fetch(url):
    for i in range(3):
        try:
            with urllib.request.urlopen(url, timeout=40) as response:
                return response.read()
        except OSError:
            if i == 2:
                raise
            time.sleep(i + 1)


def collect(folder, name, version):
    release = json.loads(fetch(f"https://pypi.org/pypi/{name}/{version}/json"))
    if release["info"].get("yanked") or release.get("vulnerabilities"):
        raise ValueError(
            "Resolve reported advisories or a yanked release before shipment: " + name
        )
    candidates = []
    for rec in release["urls"]:
        if rec["packagetype"] == "bdist_wheel" and not rec.get("yanked"):
            _, v, _, tags = parse_wheel_filename(rec["filename"])
            match = [TAGS.index(t) for t in tags if t in TAGS]
            if v == Version(version) and match:
                candidates.append((min(match), rec))
    if not candidates:
        raise ValueError("No x86_64 Linux CPython 3.14 wheel: " + name)
    rec = min(candidates, key=lambda x: x[0])[1]
    path = folder / rec["filename"]
    data = path.read_bytes() if path.is_file() else fetch(rec["url"])
    digest = hashlib.sha256(data).hexdigest()
    if digest != rec["digests"]["sha256"] or len(data) != rec["size"]:
        raise ValueError("PyPI digest mismatch: " + name)
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        names = archive.namelist()
        record = next(p for p in names if p.endswith(".dist-info/RECORD"))
        for entry, hash_spec, size in csv.reader(
            io.StringIO(archive.read(record).decode())
        ):
            if entry == record:
                continue
            algorithm, value = hash_spec.split("=", 1)
            content = archive.read(entry)
            got = (
                base64.urlsafe_b64encode(hashlib.new(algorithm, content).digest())
                .rstrip(b"=")
                .decode()
            )
            if got != value or int(size) != len(content):
                raise ValueError("Wheel RECORD mismatch: " + entry)
        meta = BytesParser().parsebytes(
            archive.read(next(p for p in names if p.endswith(".dist-info/METADATA")))
        )
        deps = {}
        for raw in meta.get_all("Requires-Dist", []):
            req = Requirement(raw)
            extras = ("", "binary") if name == "psycopg" else ("",)
            if not req.marker or any(
                req.marker.evaluate({**ENV, "extra": x}) for x in extras
            ):
                deps[canonicalize_name(req.name)] = str(req.specifier)
        license_text = (
            meta.get("License-Expression")
            or "; ".join(
                x for x in meta.get_all("Classifier", []) if x.startswith("License ::")
            )
            or (meta.get("License") or "")[:140].split("\n")[0]
        )
    path.write_bytes(data)
    return {
        "name": canonicalize_name(name),
        "version": version,
        "wheel": path.name,
        "sha256": digest,
        "license": license_text,
        "source": rec["url"],
        "dependencies": deps,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    args = parser.parse_args()
    args.directory.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(7) as pool:
        rows = list(pool.map(lambda x: collect(args.directory, *x), PINS.items()))
    pins = {canonicalize_name(k): v for k, v in PINS.items()}
    for row in rows:
        for dep, spec in row["dependencies"].items():
            if (
                dep not in pins
                or Version(pins[dep]) not in Requirement(dep + spec).specifier
            ):
                raise ValueError("Dependency not satisfied: " + dep + spec)
    actual = {p.name for p in args.directory.glob("*.whl")}
    if actual != {r["wheel"] for r in rows}:
        raise ValueError("Unexpected file in wheelhouse")
    (args.directory / "wheel-audit.json").write_text(
        json.dumps(rows, indent=2, sort_keys=True) + "\n", encoding="utf-8"
    )
    print(
        f"Verified {len(rows)} Linux CPython 3.14 wheels against PyPI digests, RECORD and dependency constraints."
    )


if __name__ == "__main__":
    main()
