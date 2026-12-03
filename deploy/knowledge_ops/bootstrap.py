"""First installation from a verified offline transfer bundle, run in an authenticated ECS admin shell."""

import argparse
import hashlib
import json
import os
import re
import shutil
import stat
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from urllib.parse import urlsplit

from caddy_route import candidate
from observe import observe

SOURCE = Path(__file__).resolve().parents[2]
VOLUME = Path("/opt/class-tools/knowledge")
UNIT = Path("/etc/systemd/system/class-tools-knowledge.service")
ENV = Path("/etc/class-tools/knowledge.env")
CADDY = Path("/etc/caddy/Caddyfile")
BACKUPS = Path("/opt/class-tools/backup/knowledge-bootstrap")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def run(*args, **kwargs):
    return subprocess.run(
        [str(x) for x in args],
        check=kwargs.pop("check", True),
        timeout=kwargs.pop("timeout", 90),
        **kwargs,
    )


def scalar(*args):
    return run(*args, stdout=subprocess.PIPE, text=True).stdout.strip()


def pg(db, *args, **kwargs):
    return run(
        "runuser",
        "-u",
        "postgres",
        "--",
        "psql",
        "-X",
        "--set=ON_ERROR_STOP=1",
        "--dbname",
        db,
        *args,
        **kwargs,
    )


def atomic(path, data, mode):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
        name = Path(tmp.name)
        try:
            tmp.write(data)
            tmp.flush()
            os.fsync(tmp.fileno())
        except BaseException:
            name.unlink(missing_ok=True)
            raise
    try:
        if path.exists():
            info = path.stat()
            shutil.copystat(path, name)
            os.chown(name, info.st_uid, info.st_gid)
            name.chmod(stat.S_IMODE(info.st_mode))
            after = name.stat()
            if (after.st_uid, after.st_gid, after.st_mode) != (
                info.st_uid,
                info.st_gid,
                info.st_mode,
            ):
                raise PermissionError("Failed to preserve original file metadata")
        else:
            name.chmod(mode)
        name.replace(path)
    finally:
        name.unlink(missing_ok=True)


def verify_bundle(commit):
    manifest = json.loads((SOURCE / "bundle.json").read_text())
    if not re.fullmatch("[0-9a-f]{40}", commit) or manifest["commit"] != commit:
        raise ValueError("Bundle does not match the reviewed commit")
    for name, wanted in manifest["files"].items():
        file = SOURCE / name
        if (
            not file.is_file()
            or file.is_symlink()
            or not file.resolve().is_relative_to(SOURCE)
            or digest(file.read_bytes()) != wanted
        ):
            raise ValueError("Bundle digest mismatch: " + name)
    wheels = {str(p.relative_to(SOURCE)) for p in (SOURCE / "wheels").iterdir()}
    if not wheels or wheels != {
        k for k in manifest["files"] if k.startswith("wheels/")
    }:
        raise ValueError("Wheelhouse differs from audited bundle")
    return manifest


def preflight(args):
    manifest = verify_bundle(args.commit)
    if os.geteuid() != 0 or args.class_id != "class-tools-main":
        raise ValueError(
            "This installer binds class-tools-main to the existing single roster"
        )
    if (
        any(os.path.lexists(p) for p in (VOLUME / "current", UNIT, ENV))
        or scalar("systemctl", "show", UNIT.name, "--property=LoadState", "--value")
        != "not-found"
    ):
        raise ValueError(
            "This is a first-install recipe; an existing installation needs the managed update path"
        )
    if scalar("ss", "-Hlnt", "sport = :18762"):
        raise ValueError("Port 18762 is occupied")
    matches = re.findall(
        r'^db-uri\s*=\s*"([^"]+)"\s*$',
        Path("/etc/class-tools/pgrest.conf").read_text(),
        re.MULTILINE,
    )
    if len(matches) != 1:
        raise ValueError("Expected one active PostgREST database configuration")
    db = urlsplit(matches[0]).path.removeprefix("/")
    if not re.fullmatch(r"[A-Za-z0-9_]+", db) or db != args.database:
        raise ValueError("Selected database differs from active gateway database")
    ok = pg(
        db,
        "-Atc",
        "SELECT to_regprocedure('public.class_whoami()') IS NOT NULL AND to_regprocedure('public.auth_is_admin()') IS NOT NULL "
        "AND to_regclass('private.class_ids') IS NOT NULL AND NOT EXISTS "
        "(SELECT 1 FROM pg_attribute WHERE attrelid=to_regclass('private.class_ids') AND attname IN ('class_id','classid') AND NOT attisdropped)",
        stdout=subprocess.PIPE,
        text=True,
    ).stdout.strip()
    if ok != "t":
        raise ValueError(
            "First install requires the existing single roster and identity RPCs"
        )
    owner = pg(
        db,
        "-Atc",
        "SELECT pg_get_userbyid(nspowner) FROM pg_namespace WHERE nspname='knowledge_studio'",
        stdout=subprocess.PIPE,
        text=True,
    ).stdout.strip()
    if owner:
        if owner != "ctknowledge_owner":
            raise ValueError(
                "Existing knowledge schema needs independent ownership review"
            )
        empty = pg(
            db,
            "-Atc",
            "SELECT NOT EXISTS(SELECT 1 FROM knowledge_studio.knowledge_articles) AND NOT EXISTS "
            "(SELECT 1 FROM knowledge_studio.knowledge_catalog WHERE class_id<>'class-tools-main')",
            stdout=subprocess.PIPE,
            text=True,
        ).stdout.strip()
        if empty != "t":
            raise ValueError(
                "Existing content or class assignment requires the managed update path"
            )
    if CADDY.is_symlink() or not CADDY.is_file():
        raise ValueError("Expected the existing regular Caddyfile")
    old = CADDY.read_bytes()
    new = candidate(old.decode()).encode()
    # Validate from the same directory as the original so relative imports resolve correctly.
    with tempfile.NamedTemporaryFile(
        dir=CADDY.parent, prefix=".knowledge-validate-", suffix=".caddy"
    ) as tmp:
        tmp.write(new)
        tmp.flush()
        run(
            "caddy",
            "validate",
            "--adapter",
            "caddyfile",
            "--config",
            tmp.name,
            stdout=subprocess.DEVNULL,
        )
    return manifest, db, old, new


def stage(manifest, commit):
    version = VOLUME / "versions" / commit
    record = {
        "project": "server",
        "channel": "ecs",
        "sourceCommit": commit,
        "bootstrap": "authenticated-first-install",
        "files": {p: manifest["files"][p] for p in manifest["runtime"]},
    }
    raw = json.dumps(record, sort_keys=True, separators=(",", ":")).encode()
    version.parent.mkdir(mode=0o755, parents=True, exist_ok=True)
    if not version.exists():
        with tempfile.TemporaryDirectory(dir=version.parent) as temporary:
            staged = Path(temporary) / "tree"
            for name, expected in record["files"].items():
                target = staged / name
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(SOURCE / name, target)
                if digest(target.read_bytes()) != expected:
                    raise ValueError("Candidate changed during staging")
            (staged / "release.json").write_bytes(raw)
            staged.rename(version)
    elif (version / "release.json").read_bytes() != raw or any(
        digest((version / p).read_bytes()) != v for p, v in record["files"].items()
    ):
        raise ValueError("A different candidate already occupies the version directory")
    return version


def initialize_db(db, backup):
    # Keep a pre-change full dump exclusively on this host, even when knowledge_studio is new.
    archive = backup / "before.dump"
    with archive.open("xb") as output:
        run(
            "runuser",
            "-u",
            "postgres",
            "--",
            "pg_dump",
            "-Fc",
            "--dbname",
            db,
            stdout=output,
            timeout=900,
        )
    run("pg_restore", "--list", archive, stdout=subprocess.DEVNULL)
    migration = (
        (SOURCE / "deploy/knowledge_ops/provision.sql")
        .read_text()
        .replace(
            r"\ir ../knowledge/storage.sql",
            (SOURCE / "deploy/knowledge/storage.sql").read_text(),
        )
    )
    pg(db, input=migration, text=True, stdout=subprocess.DEVNULL)


def activate(args, manifest, db, old, new):
    import pwd

    old_umask = os.umask(0o022)
    try:
        version = stage(manifest, args.commit)
        backup = BACKUPS / (
            time.strftime("%Y%m%dT%H%M%SZ", time.gmtime()) + "-" + args.commit[:12]
        )
        backup.mkdir(mode=0o700, parents=True)
        (backup / "Caddyfile.before").write_bytes(old)
        (backup / "Caddyfile.candidate").write_bytes(new)
        (backup / "before.json").write_text(
            json.dumps(
                {
                    "knowledgeService": "absent",
                    "commit": args.commit,
                    "database": db,
                    "caddySha256": digest(old),
                }
            )
        )
        runtime = VOLUME / "runtime"
        py = runtime / "bin/python"
        if not py.exists():
            run(sys.executable, "-m", "venv", runtime, timeout=150)
        run(
            py,
            "-m",
            "pip",
            "--isolated",
            "install",
            "--only-binary=:all:",
            "--no-index",
            "--find-links",
            SOURCE / "wheels",
            "-r",
            version / "deploy/knowledge/requirements.txt",
            timeout=300,
        )
        run(py, "-m", "pip", "check")
        try:
            user = pwd.getpwnam("ctknowledge")
            if user.pw_uid == 0 or user.pw_shell not in {
                "/usr/sbin/nologin",
                "/sbin/nologin",
                "/bin/false",
            }:
                raise ValueError("Existing service user requires administrator review")
        except KeyError:
            run(
                "useradd",
                "--system",
                "--user-group",
                "--no-create-home",
                "--shell",
                "/usr/sbin/nologin",
                "ctknowledge",
            )
        initialize_db(db, backup)
        dsn = f"dbname={db} user=ctknowledge host=/var/run/postgresql"
        variables = {
            "KNOWLEDGE_DATABASE_DSN": dsn,
            "KNOWLEDGE_GATEWAY": "https://tool.furina.fun/v1/rdb/rest/",
            "KNOWLEDGE_CLASS_ID": args.class_id,
            "KNOWLEDGE_SCHEDULE_ENABLED": "0",
            "KNOWLEDGE_AI_ENABLED": "0",
        }
        run(
            "runuser",
            "-u",
            "ctknowledge",
            "--",
            "env",
            "PYTHONDONTWRITEBYTECODE=1",
            *(k + "=" + v for k, v in variables.items()),
            py,
            "-m",
            "knowledge",
            "seed-templates",
            cwd=version / "deploy",
        )
        (VOLUME / "current").symlink_to(version, target_is_directory=True)
        unit = (SOURCE / "deploy/knowledge_ops" / UNIT.name).read_bytes()
        env = "".join(f'{k}="{v}"\n' for k, v in variables.items()).encode()
        served = False
        try:
            atomic(ENV, env, 0o600)
            atomic(UNIT, unit, 0o644)
            run("systemctl", "daemon-reload")
            run("systemctl", "enable", "--now", UNIT.name)
            for attempt in range(15):
                try:
                    result = observe(
                        {"action": "health", "project": "server", "channel": "ecs"}
                    )
                    break
                except (ValueError, OSError, subprocess.CalledProcessError):
                    if attempt == 14:
                        raise
                    time.sleep(1)
            if CADDY.read_bytes() != old:
                raise ValueError(
                    "Caddy changed during installation; original preserved"
                )
            atomic(CADDY, new, 0o640)
            served = True
            run("systemctl", "reload", "caddy")
            for public in (False, True):
                curl = [
                    "curl",
                    "--fail",
                    "--silent",
                    "--show-error",
                    "--max-time",
                    "12",
                    "--proto",
                    "=https",
                ]
                if not public:
                    curl += ["--resolve", "tool.furina.fun:443:127.0.0.1"]
                body = run(
                    *curl, "https://tool.furina.fun/knowledge/", stdout=subprocess.PIPE
                ).stdout
                if digest(body) != manifest["files"]["tools/knowledge/index.html"]:
                    raise ValueError("Served entry differs from the reviewed candidate")
            (backup / "observed.json").write_text(json.dumps(result))
            print(
                "Verified first installation. Backup:",
                backup,
                "loaded marker:",
                result["marker"],
            )
        except BaseException:
            if served:
                if CADDY.read_bytes() != new:
                    raise RuntimeError(
                        "Caddy changed after activation. Preserve running service and review "
                        + str(backup)
                    )
                atomic(CADDY, old, 0o640)
                run("systemctl", "reload", "caddy")
            if UNIT.exists():
                run("systemctl", "disable", "--now", UNIT.name, check=False)
            for file, created in ((UNIT, unit), (ENV, env)):
                if file.is_file() and file.read_bytes() == created:
                    file.unlink()
            run("systemctl", "daemon-reload")
            if (VOLUME / "current").is_symlink() and (
                VOLUME / "current"
            ).resolve() == version:
                (VOLUME / "current").unlink()
            raise
    finally:
        os.umask(old_umask)


def main():
    import fcntl

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--commit", required=True)
    parser.add_argument("--database", required=True)
    parser.add_argument(
        "--class-id", default="class-tools-main", choices=("class-tools-main",)
    )
    parser.add_argument(
        "--apply", action="store_true", help="Perform authenticated first installation"
    )
    args = parser.parse_args()
    lock = Path("/run/lock/class-tools-knowledge-bootstrap.lock")
    with lock.open("a") as file:
        fcntl.flock(file, fcntl.LOCK_EX | fcntl.LOCK_NB)
        manifest, db, old, new = preflight(args)
        print(
            "Verified source",
            args.commit,
            "runtime files",
            len(manifest["runtime"]),
            "database",
            db,
            "Caddy baseline",
            digest(old),
            "Caddy candidate",
            digest(new),
            flush=True,
        )
        if args.apply:
            activate(args, manifest, db, old, new)


if __name__ == "__main__":
    main()
