"""Restore an actual database backup into a new disposable database, then exercise the normal API."""

import base64
import os
import sqlite3
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from knowledge.app import create_app
from test_knowledge import ACCOUNTS, fixture, lesson, temporary_database


def pg_parameters(store):
    from psycopg.conninfo import conninfo_to_dict, make_conninfo

    info = conninfo_to_dict(store.location)
    env = os.environ.copy()
    if "password" in info:
        env["PGPASSWORD"] = info.pop("password")
    return make_conninfo(**info), env


def restore(source, target, directory):
    if not source.postgres:
        with (
            sqlite3.connect(source.location) as old,
            sqlite3.connect(target.location) as new,
        ):
            old.backup(new)
        return
    pg = Path(os.environ["KNOWLEDGE_QA_PGBIN"])
    archive = directory / "knowledge.dump"
    old, env = pg_parameters(source)
    subprocess.run(
        [
            str(pg / "pg_dump"),
            "--dbname",
            old,
            "--format=custom",
            "--schema=knowledge_studio",
            "--file",
            str(archive),
        ],
        env=env,
        check=True,
        timeout=45,
    )
    new, env = pg_parameters(target)
    subprocess.run(
        [
            str(pg / "pg_restore"),
            "--dbname",
            new,
            "--no-owner",
            "--no-privileges",
            "--exit-on-error",
            str(archive),
        ],
        env=env,
        check=True,
        timeout=45,
    )


def main():
    with (
        temporary_database() as source,
        temporary_database() as target,
        tempfile.TemporaryDirectory() as td,
    ):
        client = fixture(source).test_client()
        admin = {"X-Class-Token": "test-admin", "X-Knowledge-Console": "qa-loopback-console"}
        member = {"X-Class-Token": "test-reader"}
        doc = lesson()
        doc["assets"] = ["picture"]
        data = base64.b64encode(
            b'<svg viewBox="0 0 2 2"><circle r="1"/></svg>'
        ).decode()
        doc["exchangeAssets"] = [
            {"id": "picture", "name": "图.svg", "mime": "image/svg+xml", "data": data}
        ]
        path = "/knowledge-api/articles/" + doc["id"]
        saved = client.put(
            path + "/draft", headers=admin, json={"baseRevision": 0, "document": doc}
        )
        assert saved.status_code == 200, saved.json
        key = saved.json["document"]["assets"][0]
        published = client.post(
            path + "/publish",
            headers=admin,
            json={"baseRevision": 1, "scope": "public"},
        )
        old_share = published.json["share"]
        assert client.get(path + "?share=" + old_share).status_code == 200
        assert (
            client.post(
                path + "/publish",
                headers=admin,
                json={"baseRevision": 2, "scope": "class"},
            ).status_code
            == 200
        )
        assert (
            client.put(
                path + "/bookmark", headers=member, json={"enabled": True}
            ).status_code
            == 200
        )
        restore(source, target, Path(td))
        restored = create_app(target, ACCOUNTS.get).test_client()
        assert restored.get(path + "?share=" + old_share).status_code == 404
        assert (
            restored.get(path + "/assets/" + key + "?share=" + old_share).status_code
            == 404
        )
        snapshot = restored.get(path, headers=member)
        assert snapshot.json["version"] == 2 and snapshot.json["bookmarked"]
        assert (
            restored.get(path + "/assets/" + key, headers=member).mimetype
            == "image/svg+xml"
        )
        assert len(restored.get(path + "/versions", headers=admin).json["items"]) == 2
        assert (
            len(
                restored.get("/knowledge-api/catalog/templates", headers=admin).json[
                    "items"
                ]
            )
            == 24
        )
        assert restored.get("/knowledge-api/admin/audit", headers=admin).json["items"]
        print(
            (
                "PostgreSQL pg_dump/pg_restore"
                if source.postgres
                else "SQLite online backup"
            )
            + " OK: documents, 2 versions, revocation, image ACL, bookmark, templates and audit"
        )


if __name__ == "__main__":
    main()
