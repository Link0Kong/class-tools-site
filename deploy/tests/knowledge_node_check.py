"""Rehearse the protected node's database bootstrap and HTTP health probes on loopback."""

import hashlib
import json
import os
import sys
import threading
from pathlib import Path
from unittest.mock import patch
from werkzeug.serving import make_server

DEPLOY = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(DEPLOY))
from knowledge.app import create_app
from knowledge.store import Database
from knowledge.templates import seed_templates
from knowledge_ops import component, observe
from test_knowledge import temporary_database


def run():
    import psycopg
    from psycopg.conninfo import make_conninfo

    if not os.getenv("KNOWLEDGE_QA_PG"):
        raise SystemExit("Set KNOWLEDGE_QA_PG to the marked loopback test cluster")
    with temporary_database() as owner_db:
        sql = (
            (DEPLOY / "knowledge_ops/provision.sql")
            .read_text("utf-8")
            .replace(
                r"\ir ../knowledge/storage.sql",
                (DEPLOY / "knowledge/storage.sql").read_text("utf-8"),
            )
            .replace(r"\set ON_ERROR_STOP on", "")
        )
        with psycopg.connect(owner_db.location, autocommit=True) as owner:
            owner.execute(sql)
            owner.execute(sql)
        scoped = Database(
            make_conninfo(owner_db.location, options="-c role=ctknowledge"),
            postgres=True,
        )
        seed_templates(scoped, "isolated")
        seed_templates(scoped, "isolated")
        with scoped.transaction() as db:
            assert db.one("SELECT count(*) AS n FROM knowledge_catalog")["n"] == 24
            assert db.one("SELECT count(*) AS n FROM knowledge_articles")["n"] == 0
            assert db.one("SELECT current_user AS r")["r"] == "ctknowledge"
            assert not db.one(
                "SELECT has_schema_privilege(current_user,'knowledge_studio','CREATE') AS p"
            )["p"]
        selected = component.selection(None)
        assert len(selected["files"]["web"]) == len(selected["routes"])
        assert all(
            "fixture" not in k and "schedule_authority.sql" not in k
            for k in selected["routes"]
        )
        app = create_app(scoped, lambda _: None)
        server = make_server("127.0.0.1", 0, app)
        serving = threading.Thread(target=server.serve_forever, daemon=True)
        serving.start()
        try:
            with patch.object(observe, "URL", f"http://127.0.0.1:{server.server_port}"):
                for rel in (
                    "tools/knowledge/index.html",
                    "tools/knowledge/core/registry.json",
                ):
                    assert (
                        hashlib.sha256(
                            observe.read_local(rel.removeprefix("tools"), 200)
                        ).digest()
                        == hashlib.sha256((DEPLOY.parent / rel).read_bytes()).digest()
                    )
                for path, code, reason in (
                    ("/knowledge-api/me", 401, "unauthorized"),
                    ("/knowledge-api/articles?limit=1", 401, "unauthorized"),
                    (
                        "/knowledge-api/articles/knowledge-health-probe/access",
                        404,
                        "not_found",
                    ),
                ):
                    assert (
                        json.loads(observe.read_local(path, code))["error"]["code"]
                        == reason
                    )
        finally:
            server.shutdown()
            serving.join()
            server.server_close()
        print(
            f"OK: twice-applied additive schema, restricted runtime, 24 templates/0 articles, {len(selected['routes'])} files, registry/index bytes, 3 ACL probes"
        )


if __name__ == "__main__":
    run()
