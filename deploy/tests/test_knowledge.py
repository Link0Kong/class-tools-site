"""Authorization, transactions, imports, assets and editorial migration on a disposable database."""

import base64
import io
import json
import os
import sys
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from knowledge.__main__ import authenticator
from knowledge.assistant import Assistant, configured_adapter
from knowledge.protocol import Problem, validate_document
from knowledge.templates import seed_templates
from knowledge_fixture import ACCOUNTS, FIXTURE_CONSOLE, DEPLOY, Database, fixture
from PIL import Image

LESSONS = DEPLOY.parent / "docs/knowledge-studio/lessons"


def lesson(name="quadratic", *, with_cover=False):
    document = json.loads((LESSONS / (name + ".json")).read_text(encoding="utf-8"))
    if not with_cover:
        document.update(assets=[], cover="")
        document.pop("exchangeAssets", None)
    return document


@contextmanager
def temporary_database():
    conninfo = os.environ.get("KNOWLEDGE_QA_PG")
    if not conninfo:
        with tempfile.TemporaryDirectory(prefix="knowledge-test-") as temp:
            yield Database(str(Path(temp) / "test.db"))
        return
    import psycopg
    from psycopg import sql
    from psycopg.conninfo import conninfo_to_dict, make_conninfo

    info = conninfo_to_dict(conninfo)
    if info.get("host") != "127.0.0.1":
        raise RuntimeError("QA requires a loopback PostgreSQL cluster")
    with psycopg.connect(conninfo, autocommit=True) as manager:
        if manager.execute("SHOW cluster_name").fetchone()[0] != "ct-knowledge-qa":
            raise RuntimeError("Missing disposable PostgreSQL cluster marker")
        name = "ksqa_" + uuid4().hex
        manager.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(name)))
        try:
            with Database(
                make_conninfo(conninfo, dbname=name), postgres=True
            ).pooled() as database:
                yield database
        finally:
            manager.execute(sql.SQL("DROP DATABASE {}").format(sql.Identifier(name)))


class KnowledgeTest(unittest.TestCase):
    def setUp(self):
        self.store = self.enterContext(temporary_database())
        self.app = fixture(self.store)
        self.doc = lesson()

    def call(
        self, method, path, token="test-admin", body=None, status=200, headers=None
    ):
        with self.app.test_client() as client:
            actual = {"X-Class-Token": token} if token else {}
            if token in {"test-admin", "test-creator", "other-admin"}:
                actual["X-Knowledge-Console"] = FIXTURE_CONSOLE
            actual.update(headers or {})
            reply = client.open(
                "/knowledge-api" + path, method=method, json=body, headers=actual
            )
            if status is not None:
                self.assertEqual(reply.status_code, status, reply.get_json(silent=True))
            return reply

    def save(self, doc=None, rev=0, token="test-admin", status=200, **kw):
        d = doc or self.doc
        return self.call(
            "PUT",
            "/articles/" + d["id"] + "/draft",
            token,
            {"baseRevision": rev, "document": d},
            status,
            **kw,
        )

    def publish(self, scope="class", rev=1, token="test-admin", status=200, **fields):
        return self.call(
            "POST",
            "/articles/quadratic/publish",
            token,
            {"scope": scope, "baseRevision": rev, **fields},
            status,
        )

    def test_lessons_import_publish_read_export(self):
        paths = sorted(LESSONS.glob("*.json"))
        self.assertEqual(len(paths), 6)
        for p in paths:
            d = lesson(p.stem, with_cover=True)
            normalized = self.call("POST", "/import", body={"document": d}).json[
                "document"
            ]
            self.save(normalized)
            loc = "/articles/" + d["id"]
            self.call(
                "POST", loc + "/publish", body={"baseRevision": 1, "scope": "class"}
            )
            fetched = self.call("GET", loc, "test-reader").json["document"]
            self.assertEqual(
                [b["id"] for b in fetched["blocks"]], [b["id"] for b in d["blocks"]]
            )
            self.assertEqual(fetched["title"], d["title"])
            exported = self.call("GET", loc + "/export?format=kmd", "test-reader").json[
                "document"
            ]
            images = exported.pop("exchangeAssets")
            self.assertEqual(fetched, exported)
            self.assertEqual(len(images), 1)
            key = images[0]["id"]
            self.assertEqual(images[0]["mime"], "image/svg+xml")
            self.assertIn(key, fetched["assets"])
            self.assertEqual(
                fetched["cover"], "/knowledge-api" + loc + "/assets/" + key
            )
            self.assertEqual(
                self.call("GET", loc + "/assets/" + key, "test-reader").data,
                base64.b64decode(images[0]["data"]),
            )
            self.call("GET", loc + "/assets/" + key, "test-outsider", status=404)
        self.assertEqual(
            self.call("GET", "/articles?limit=2&offset=2", "test-reader").json["total"],
            6,
        )

    def test_draft_separation_search_and_withdrawal(self):
        self.save()
        self.publish()
        self.doc["title"] = "private search marker"
        self.save(rev=2)
        self.assertEqual(
            self.call("GET", "/articles?q=private", "test-reader").json["total"], 0
        )
        self.assertEqual(
            self.call("GET", "/articles?view=drafts&q=private").json["total"], 1
        )
        self.assertNotEqual(
            self.call("GET", "/articles/quadratic", "test-reader").json["document"][
                "title"
            ],
            self.doc["title"],
        )
        self.publish(rev=3)
        self.assertEqual(
            self.call("GET", "/articles?q=private", "test-reader").json["total"], 1
        )
        self.call(
            "POST",
            "/articles/quadratic/rollback",
            body={"version": 1, "baseRevision": 4},
        )
        self.assertEqual(
            self.call("GET", "/articles/quadratic", "test-reader").json["document"][
                "title"
            ],
            lesson()["title"],
        )
        self.call("POST", "/articles/quadratic/withdraw", body={"baseRevision": 5})
        self.call("GET", "/articles/quadratic/export", "test-reader", status=404)
        self.assertEqual(self.call("GET", "/articles", "test-reader").json["total"], 0)

    def test_scope_and_share_revocation(self):
        self.save()
        secret = self.publish("public").json["share"]
        self.call("GET", "/articles/quadratic", None, status=404)
        self.call("GET", "/articles/quadratic?share=" + secret, None)
        receipt = self.call(
            "GET", "/articles/quadratic/access?share=" + secret, None
        ).json
        self.assertEqual(receipt["version"], 1)
        self.assertNotIn("document", receipt)
        self.assertEqual(self.call("GET", "/articles", "test-reader").json["total"], 0)
        self.publish("members", 2, members=[ACCOUNTS["test-reader"].sid])
        self.call("GET", "/articles/quadratic?share=" + secret, None, status=404)
        self.call("GET", "/articles/quadratic/access?share=" + secret, None, status=404)
        self.call("GET", "/articles/quadratic", "test-outsider", status=404)
        self.call("GET", "/articles/quadratic", "test-reader")
        self.publish("self", 3)
        self.call("GET", "/articles/quadratic", "test-reader", status=404)
        self.publish("class", 4, classId="other", status=403)
        self.publish("site", 4)
        self.call("GET", "/articles/quadratic", "test-outsider")
        fresh = self.publish("public", 5).json["share"]
        self.assertNotEqual(secret, fresh)
        self.call("GET", "/articles/quadratic?share=" + secret, None, status=404)

    def test_no_client_authority_and_creator_revocation(self):
        self.save(token="test-reader", status=403)
        self.call("GET", "/me", token="bad-token", status=401)
        self.call("GET", "/admin/audit", token="test-creator", status=403)
        self.save(token="test-creator")
        self.call(
            "POST", "/articles/quadratic/review", "test-creator", {"baseRevision": 1}
        )
        self.publish(rev=2, token="test-creator", status=403)
        self.publish("self", rev=2)
        self.call("GET", "/articles/quadratic", status=404)
        self.call("GET", "/articles/quadratic/draft")
        self.call(
            "PUT",
            "/admin/creators/" + ACCOUNTS["test-creator"].sid,
            body={"enabled": False},
        )
        self.save(rev=3, token="test-creator", status=403)
        self.call("GET", "/articles/quadratic/draft", "test-creator", status=404)
        self.assertFalse(self.call("GET", "/me", "test-creator").json["canCreate"])

    def test_concurrent_saves_and_retried_publish(self):
        self.save()

        def compete(title):
            changed = {**self.doc, "title": title}
            return self.save(changed, rev=1, status=None).status_code

        with ThreadPoolExecutor(2) as pool:
            self.assertEqual(
                sorted(pool.map(compete, ["设备甲", "设备乙"])), [200, 409]
            )
        args = (
            "POST",
            "/articles/quadratic/publish",
            "test-admin",
            {"baseRevision": 2},
        )

        def deliver(_):
            return self.call(*args, headers={"Idempotency-Key": "release-key"}).json

        with ThreadPoolExecutor(2) as pool:
            first, second = pool.map(deliver, range(2))
        self.assertEqual(first, second)
        self.assertEqual(
            len(self.call("GET", "/articles/quadratic/versions").json["items"]), 1
        )
        self.call(
            "POST",
            args[1],
            body={"baseRevision": 3, "scope": "public"},
            headers={"Idempotency-Key": "release-key"},
            status=409,
        )

    def test_bookmarks_feedback_and_stats(self):
        self.save()
        self.publish()
        path = "/articles/quadratic"
        self.call("POST", path + "/read", "test-reader", {"progress": 0.6})
        for action in ["bookmark", "like"]:
            self.call("PUT", path + "/" + action, "test-reader", {"enabled": True})
        self.assertEqual(
            self.call("GET", path + "/stats").json,
            {"likes": 1, "bookmarks": 1, "readers": 1},
        )
        self.assertEqual(
            self.call("GET", "/articles?view=history", "test-reader").json["total"], 1
        )
        self.assertEqual(
            self.call("GET", "/articles?view=history", "test-creator").json["total"], 0
        )
        self.call("POST", path + "/comments", "test-reader", {"text":"测试"}, 404)
        correction = self.call("POST", path + "/corrections", "test-reader", {"text":"建议标明单位。"}).json
        self.call("GET", path + "/comments", "test-reader", status=404)
        self.call("GET", "/admin/feedback", "test-reader", status=403)
        self.call("PATCH", "/admin/feedback/" + correction["id"], body={"resolved":True})
        self.assertTrue(self.call("GET", "/admin/feedback").json["items"][0]["resolved"])
        self.call("POST", path + "/recommend", body={"enabled": True})
        self.assertEqual(
            self.call("GET", "/articles?view=recommended", "test-reader").json["total"],
            1,
        )
        self.call("POST", path + "/archive", body={"baseRevision": 2})
        self.assertEqual(
            self.call("GET", "/articles?view=bookmarks", "test-reader").json["total"], 0
        )
        self.call("POST", path + "/restore", body={"baseRevision": 3})
        self.call("GET", path, "test-reader", status=404)

    def test_asset_acl_history_integrity_and_format(self):
        self.save()
        path = "/articles/quadratic/assets"
        image = io.BytesIO()
        Image.new("RGB", (3, 3), "blue").save(image, "JPEG")
        data = base64.b64encode(image.getvalue()).decode()
        key = self.call(
            "POST", path, body={"name": "图", "mime": "image/jpeg", "data": data}
        ).json["id"]
        self.call("GET", path + "/" + key, "test-reader", status=404)
        self.doc["assets"] = [key]
        self.save(rev=1)
        self.publish(rev=2)
        response = self.call("GET", path + "/" + key, "test-reader")
        self.assertTrue(response.data.startswith(b"\x89PNG"))
        self.assertEqual(response.headers["Cache-Control"], "private, no-store")
        self.call("GET", path + "/" + key, "test-outsider", status=404)
        self.doc["assets"] = ["absent"]
        self.save(rev=3, status=422)
        self.doc["assets"] = []
        self.save(rev=3)
        self.publish(rev=4)
        self.call("GET", path + "/" + key, "test-reader", status=404)
        self.call(
            "POST",
            "/articles/quadratic/rollback",
            body={"baseRevision": 5, "version": 1},
        )
        self.call("GET", path + "/" + key, "test-reader")
        self.call(
            "POST",
            path,
            body={"name": "图", "mime": "image/png", "data": data},
            status=422,
        )

    def test_component_diagnostics_nested_bounds(self):
        doc = lesson("sorting")
        children = doc["blocks"][2]["props"]["items"][0]["blocks"]
        first = children[0]
        first.update(type="svg", props={"source": "<svg><foreignObject/></svg>"})
        response = self.call("POST", "/validate", body={"document": doc}, status=422)
        self.assertIn(
            "props.items[0].blocks[0].props.source", response.json["error"]["field"]
        )
        first.update(type="mermaid", props={"source": "flowchart LR\n%%{init: {}}%%"})
        self.assertEqual(
            self.call("POST", "/validate", body={"document": doc}, status=422).json[
                "error"
            ]["line"],
            2,
        )
        first.update(
            type="quiz",
            props={
                "questions": [
                    {
                        "kind": "text",
                        "prompt": "p",
                        "answer": "a",
                        "svg": "<svg><script/></svg>",
                    }
                ]
            },
        )
        self.call("POST", "/validate", body={"document": doc}, status=422)
        first.update(
            type="future", version=2, props={"new": True}, fallback="可阅读的文字"
        )
        self.assertEqual(
            validate_document(doc)["blocks"][2]["props"]["items"][0]["blocks"][0], first
        )
        first["fallback"] = ""
        self.call("POST", "/validate", body={"document": doc}, status=422)
        doc = self.doc
        doc["blocks"] = [{**doc["blocks"][0], "id": f"b{i}"} for i in range(513)]
        self.call("POST", "/validate", body={"document": doc}, status=422)

    def test_template_seed_preserves_edits_and_toggle(self):
        item = self.call("GET", "/catalog/templates").json["items"]
        self.assertEqual(len(item), 33)
        self.assertEqual(
            sum(i["document"]["metadata"]["templateKind"] == "component" for i in item),
            23,
        )
        chosen = item[0]
        chosen.update(name="本班自定义", enabled=False)
        path = "/catalog/templates/" + chosen["id"]
        self.call("PUT", path, body=chosen)
        seed_templates(self.store, "class")
        self.call("GET", "/catalog/templates", "test-reader", status=403)
        visible = self.call("GET", "/catalog/templates", "test-creator").json["items"]
        self.assertEqual(len(visible), 32)
        admin_items = self.call("GET", "/catalog/templates?all=1").json["items"]
        self.assertTrue(
            any(i["name"] == "本班自定义" and not i["enabled"] for i in admin_items)
        )
        self.call(
            "PUT",
            "/catalog/templates/personal",
            "test-creator",
            chosen | {"enabled": True},
        )
        own = self.call("GET", "/catalog/templates", "test-creator").json["items"]
        self.assertTrue(any(i["id"] == "personal" and not i["shared"] for i in own))
        self.call("GET", "/catalog/templates", "test-reader", status=403)

    def test_exchange_images_roundtrip_and_rollback(self):
        source = base64.b64encode(
            b'<svg viewBox="0 0 5 5"><circle r="1"/></svg>'
        ).decode()
        self.doc["assets"] = [{"id": "diagram", "name": "图"}]
        self.doc["cover"] = "asset:diagram"
        self.doc["blocks"][0]["assets"] = ["diagram"]
        self.doc["blocks"][0]["props"]["source"] = (
            "![描述](asset:diagram)\n\n`![语法](asset:diagram)`"
        )
        self.doc["exchangeAssets"] = [
            {"id": "diagram", "name": "图.svg", "mime": "image/svg+xml", "data": source}
        ]
        first = self.save().json["document"]
        key = first["assets"][0]["id"]
        self.assertNotEqual(key, "diagram")
        self.assertNotIn("exchangeAssets", first)
        self.assertEqual(
            first["cover"], "/knowledge-api/articles/quadratic/assets/" + key
        )
        self.assertIn(
            "![描述](asset:" + key + ")", first["blocks"][0]["props"]["source"]
        )
        self.assertIn("![语法](asset:diagram)", first["blocks"][0]["props"]["source"])
        self.assertEqual(first["blocks"][0]["assets"], [key])
        self.publish()
        exported = self.call(
            "GET", "/articles/quadratic/export?format=kmd", "test-reader"
        ).json["document"]
        self.assertEqual(len(exported["exchangeAssets"]), 1)
        exported["id"] = "second"
        second = self.save(exported).json["document"]
        self.assertNotEqual(second["assets"][0]["id"], key)
        self.call("GET", "/articles/second/assets/" + key, status=404)
        exported["assets"].append("absent")
        exported["id"] = "invalid-copy"
        self.save(exported, status=422)
        self.call("GET", "/articles/invalid-copy/draft", status=404)
        self.call("DELETE", "/articles/quadratic/assets/" + key, body={}, status=409)

    def test_account_gateway_fails_closed(self):
        resolve = authenticator(
            "https://class.example.test/v1/rdb/rest", "public-fixture", "one-class"
        )
        with patch(
            "knowledge.__main__.post_json",
            side_effect=[{"ok": True, "sid": "999901", "name": "QA"}, True],
        ) as calls:
            who = resolve("token")
            self.assertTrue(who.admin)
            self.assertEqual(who.class_id, "one-class")
            self.assertEqual(calls.call_args_list[0].args[2]["X-Device-Id"], "token")
        local_gateway = authenticator(
            "https://class.example.test/v1/rdb/rest", "", "one-class"
        )
        with patch(
            "knowledge.__main__.post_json",
            side_effect=[{"ok": True, "sid": "999901"}, False],
        ) as calls:
            self.assertFalse(local_gateway("fictional").admin)
            self.assertEqual(
                calls.call_args_list[0].args[2], {"X-Device-Id": "fictional"}
            )
        with patch("knowledge.__main__.post_json", return_value={"ok": False}):
            self.assertIsNone(resolve("expired"))
        for malformed in ("true", None, {}, ["admin"]):
            with patch(
                "knowledge.__main__.post_json",
                side_effect=[{"ok": True, "sid": "999901"}, malformed],
            ):
                with self.assertRaises(Problem) as failed:
                    resolve("token")
                self.assertEqual(failed.exception.status, 503)

    def test_class_component_toggle_keeps_publication_readable(self):
        blocked = lesson("sorting")
        self.save(blocked)
        self.call("POST", "/articles/sorting/publish", body={"baseRevision": 1})
        self.call(
            "PUT", "/admin/components/animation", "test-reader", {"enabled": False}, 403
        )
        self.call("PUT", "/admin/components/animation", body={"enabled": False})
        self.assertFalse(
            self.call("GET", "/compatibility").json["components"]["animation"][
                "enabled"
            ]
        )
        self.assertTrue(
            self.call("GET", "/compatibility", "test-outsider").json["components"][
                "animation"
            ]["enabled"]
        )
        self.call("GET", "/articles/sorting", "test-reader")
        self.call(
            "POST", "/articles/sorting/publish", body={"baseRevision": 2}, status=422
        )
        self.call(
            "PUT",
            "/catalog/templates/checked",
            body={"document": blocked, "name": "排序", "enabled": True},
            status=422,
        )
        self.call("PUT", "/admin/components/animation", body={"enabled": True})
        self.call("POST", "/articles/sorting/publish", body={"baseRevision": 2})

    def test_latest_and_recent(self):
        self.save()
        self.publish()
        self.save(lesson("sorting"))
        self.call("POST", "/articles/sorting/publish", body={"baseRevision": 1})
        self.publish(rev=2)
        latest = self.call("GET", "/articles?view=latest", "test-reader").json["items"]
        recent = self.call("GET", "/articles?view=recent", "test-reader").json["items"]
        self.assertEqual([a["id"] for a in latest], ["sorting", "quadratic"])
        self.assertEqual([a["id"] for a in recent], ["quadratic", "sorting"])
        self.assertNotEqual(recent[0]["publishedAt"], recent[0]["updatedAt"])

    def test_ai_opt_in_consent_quota_and_no_persistence(self):
        self.assertFalse(self.call("GET", "/me").json["aiEnabled"])
        self.call("POST", "/ai/assist", body={"instruction": "教学实验"}, status=503)
        with patch.dict(os.environ, {"KNOWLEDGE_AI_ENABLED": "0"}):
            self.assertIsNone(configured_adapter())
        calls = []

        def adapter(payload, allowed):
            calls.append(payload)
            return {
                "block": {
                    "type": "markdown",
                    "props": {"source": "测量两次，比较结果。"},
                    "alt": "测量实验",
                    "fallback": "比较读数。",
                }
            }

        self.app = fixture(self.store, Assistant(adapter))
        ask = {
            "instruction": "解释测量误差",
            "componentType": "markdown",
            "mode": "block",
            "confirmExternal": True,
            "block": self.doc["blocks"][0],
        }
        self.call("POST", "/ai/assist", "test-reader", ask, 403)
        self.call(
            "POST", "/ai/assist", body=ask | {"confirmExternal": False}, status=422
        )
        self.assertEqual(calls, [])
        self.assertTrue(self.call("GET", "/me", "test-creator").json["aiEnabled"])
        for _ in range(6):
            got = self.call("POST", "/ai/assist", "test-creator", ask).json
            self.assertEqual(got["block"]["type"], "markdown")
        self.call("POST", "/ai/assist", "test-creator", ask, 429)
        self.assertEqual(len(calls), 6)
        self.assertNotIn("author", calls[0]["selection"])
        self.assertEqual(self.call("GET", "/articles?view=drafts").json["total"], 0)
        self.app = fixture(
            self.store,
            Assistant(
                lambda payload, allowed: {
                    "block": {
                        "type": "svg",
                        "props": {"source": "<svg><foreignObject/></svg>"},
                    }
                }
            ),
        )
        self.call("POST", "/ai/assist", body=ask | {"componentType": "svg"}, status=422)

    def test_svg_and_upload_boundaries(self):
        examples = [
            "<svg><script>untrusted</script></svg>",
            '<svg><circle onload="untrusted"/></svg>',
            '<svg><rect fill="url(https://example.invalid/asset)"/></svg>',
            "<!DOCTYPE svg><svg/>",
            '<svg><use href="#a"/></svg>',
            "<svg>" + ("<circle/>" * 1801) + "</svg>",
        ]
        for markup in examples:
            self.doc["blocks"][0].update(type="svg", props={"source": markup})
            self.call("POST", "/validate", body={"document": self.doc}, status=422)
        self.doc["blocks"][0].update(
            version=2, fallback="文字替代", props={"source": "<svg><script/></svg>"}
        )
        self.call("POST", "/validate", body={"document": self.doc}, status=422)
        self.doc["blocks"][0].update(
            version=1,
            type="code",
            props={"language": "html", "source": "<p>显示代码</p>"},
        )
        self.save()
        self.call(
            "POST",
            "/articles/quadratic/assets",
            body={"name": "过大", "mime": "image/png", "data": "A" * (4 * 1024 * 1024)},
            status=413,
        )
        self.assertEqual(
            self.call("GET", "/articles/quadratic/assets").json["items"], []
        )

    def test_explicit_migration_and_draft_recovery(self):
        self.store.migrate()
        self.save()
        self.publish()
        self.doc["title"] = "恢复演练"
        self.save(rev=2)
        snapshots = self.call("GET", "/articles/quadratic/drafts").json["items"]
        self.assertEqual([s["revision"] for s in snapshots], [3, 1])
        initial = self.call("GET", "/articles/quadratic/drafts/1").json["document"]
        self.save(initial, rev=3)
        self.assertEqual(
            self.call("GET", "/articles/quadratic/draft").json["document"]["title"],
            initial["title"],
        )
        self.assertEqual(
            self.call("GET", "/articles/quadratic", "test-reader").json["version"], 1
        )


if __name__ == "__main__":
    unittest.main()
