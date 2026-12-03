"""Print the knowledge component file selection for a protected server adapter."""

import argparse
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RUNTIME = "deploy/knowledge/"
STATIC = "tools/knowledge/"
SHARED = "deploy/task_ai_app.py"
NOTICE = "docs/knowledge-studio/THIRD_PARTY.md"


def include(path):
    if path in (SHARED, NOTICE):
        return True
    if path.startswith(RUNTIME):
        name = path.removeprefix(RUNTIME)
        return "/" not in name and (
            name.endswith(".py")
            or name in {"requirements.txt", "templates.json", "storage.sql"}
        )
    if not path.startswith(STATIC) or any(p.startswith(".") for p in Path(path).parts):
        return False
    return True


def selection(revision):
    if revision is None:
        paths = [SHARED, NOTICE]
        for folder in (RUNTIME, STATIC):
            paths.extend(
                p.relative_to(ROOT).as_posix()
                for p in (ROOT / folder).rglob("*")
                if p.is_file() and not p.is_symlink()
            )
    else:
        if not re.fullmatch(r"[a-f0-9]{40}", revision):
            raise ValueError("A complete Git commit SHA is required")
        listing = subprocess.check_output(
            [
                "git",
                "-C",
                str(ROOT),
                "ls-tree",
                "-r",
                "-z",
                revision,
                "--",
                RUNTIME,
                STATIC,
                SHARED,
                NOTICE,
            ]
        )
        paths = []
        for entry in listing.split(b"\0"):
            if entry:
                meta, path = entry.split(b"\t", 1)
                name = path.decode("utf-8")
                if include(name) and meta.split()[0] not in (b"100644", b"100755"):
                    raise ValueError("Unexpected mode in component: " + name)
                paths.append(name)
    selected = sorted(p for p in paths if include(p))
    for path in (
        SHARED,
        NOTICE,
        RUNTIME + "__main__.py",
        RUNTIME + "templates.json",
        STATIC + "index.html",
        STATIC + "core/registry.json",
    ):
        if path not in selected:
            raise ValueError("Incomplete source snapshot: " + path)
    return {"files": {"web": selected}, "routes": {"web/" + p: p for p in selected}}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--revision", help="exact reviewed Git commit")
    source.add_argument(
        "--preview",
        action="store_true",
        help="local working-tree estimate, no publication",
    )
    args = parser.parse_args()
    print(
        json.dumps(
            {
                "workspacePreview": args.preview,
                "revision": args.revision,
                **selection(args.revision),
            },
            ensure_ascii=False,
            indent=2,
        )
    )
