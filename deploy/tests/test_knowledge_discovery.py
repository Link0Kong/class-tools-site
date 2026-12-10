"""Member routes and new role boundaries, run identically on SQLite and PostgreSQL."""

import unittest

from knowledge_fixture import ACCOUNTS
import test_knowledge as existing
from test_knowledge import fixture, lesson, temporary_database


class MemberTest(unittest.TestCase):
    call = existing.KnowledgeTest.call
    save = existing.KnowledgeTest.save
    publish = existing.KnowledgeTest.publish

    def setUp(self):
        self.store = self.enterContext(temporary_database())
        self.app = fixture(self.store)
        self.doc = lesson()
        self.doc["blocks"].append(
            {
                "type": "lab-notebook",
                "version": 1,
                "id": "log",
                "props": {"prompt": "观察", "prompts": ["单位"]},
            }
        )
        self.save()
        self.publish()

    def test_member_and_console_scopes(self):
        member = {"X-Knowledge-Console": ""}
        self.assertFalse(self.call("GET", "/me", headers=member).json["canCreate"])
        self.assertFalse(self.call("GET", "/articles/quadratic", headers=member).json["canEdit"])
        for path in [
            "/articles/quadratic/draft",
            "/catalog/templates",
            "/admin/feedback",
            "/articles?view=drafts",
        ]:
            self.call("GET", path, headers=member, status=403)
        args = {"baseRevision": 2, "document": self.doc}
        path = "/articles/quadratic/draft"
        self.call("PUT", path, body=args, headers={"Idempotency-Key": "retry01"})
        self.call("PUT", path, body=args, headers={**member, "Idempotency-Key": "retry01"}, status=403)
        self.call("POST", "/articles/quadratic/publish", "test-creator", {"baseRevision": 3}, 403)
        self.call("POST", "/articles/quadratic/corrections", "test-reader", {"text": "检查单位"})
        self.call("GET", "/articles/quadratic/export", "test-reader")

    def test_position_and_personal_notebook(self):
        root = "/articles/quadratic"

        def read(body, status=200):
            return self.call("POST", root + "/read", "test-reader", body, status).json

        self.assertEqual(
            read({"progress": 0.65, "positionRevision": 0, "version": 1, "blockId": "log"})[
                "positionRevision"
            ],
            1,
        )
        self.assertEqual(read({"progress": 0})["progress"], 0.65)
        row = read({"progress": 0.2, "positionRevision": 1, "version": 1, "blockId": "log"})
        self.assertEqual((row["position"], row["progress"]), (0.2, 0.65))
        read({"progress": 0.1, "positionRevision": 1, "version": 1}, 409)
        path = "/notes/quadratic/log"
        self.call("PUT", path, "test-reader", {"text": "个人观察", "baseRevision": 0})
        self.call("PUT", path, "test-reader", {"text": "过期", "baseRevision": 0}, 409)
        self.assertEqual(self.call("GET", path, "test-outsider").json["text"], "")
        self.call("POST", root + "/withdraw", body={"baseRevision": 2})
        self.call("GET", root, "test-reader", status=404)
        row = self.call("GET", "/notes", "test-reader").json["items"][0]
        self.assertEqual(set(row), {"article", "block", "text", "revision", "updatedAt"})
        self.assertEqual(row["text"], "个人观察")
        self.call("PUT", path, "test-reader", {"text": "修改", "baseRevision": 1}, 404)
        self.call("PUT", path, "test-reader", {"text": "", "baseRevision": 1})
        self.assertEqual(self.call("GET", "/notes", "test-reader").json["total"], 0)

    def test_paging_filters_visibility_and_optout(self):
        for i, scope in enumerate(["site", "class", "class", "self", "public"]):
            doc = {**self.doc, "id": "art" + str(i), "category": "数学", "title": "概率练习 " + str(i)}
            self.save(doc)
            self.call("POST", "/articles/" + doc["id"] + "/publish", body={"scope": scope, "baseRevision": 1})

        def feed(q="", token="test-reader", status=200):
            return self.call("GET", "/feed?" + q, token, status=status).json

        page = feed("q=概率&category=数学&limit=1")
        self.assertEqual(page["total"], 3)
        self.assertEqual(feed("q=概率", "test-outsider")["total"], 1)
        self.assertTrue(page["items"][0]["reason"])
        cursor = page["nextCursor"]
        feed("q=概率&category=数学&limit=1&cursor=" + cursor, "test-outsider", 409)
        feed("category=数学&cursor=" + cursor, status=409)
        ids = {i["id"] for i in feed("q=概率")["items"]}
        first = page["items"][0]["id"]
        gone = next(iter(ids - {first}))
        self.call("POST", "/articles/" + gone + "/withdraw", body={"baseRevision": 2})
        rest = feed("q=概率&category=数学&cursor=" + cursor)["items"]
        self.assertEqual({x["id"] for x in rest}, ids - {first, gone})
        self.call("PUT", "/articles/" + first + "/dismiss", "test-reader", {"enabled": True})
        self.assertNotIn(first, [r["id"] for r in feed()["items"]])
        self.call("PUT", "/articles/" + first + "/dismiss", "test-reader", {"enabled": False})
        self.call("PUT", "/preferences", "test-reader", {"interests": ["数学"], "personalized": False})
        self.assertFalse(self.call("GET", "/preferences", "test-reader").json["personalized"])
        self.assertTrue(all("兴趣" not in r["reason"] for r in feed()["items"]))
        feed("q=概率&category=数学&cursor=" + cursor, status=409)

    def test_device_registry_changes_apply_immediately(self):
        import hashlib
        import tempfile
        from pathlib import Path
        from knowledge.console_access import registered_console

        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp, "registry.json")
            device = "07" * 32
            digest = hashlib.sha256(bytes.fromhex(device)).hexdigest()
            verify = registered_console(path)
            self.assertIsNone(verify(device))
            path.write_text('["' + digest + '"]', encoding="utf8")
            self.assertEqual(verify(device), digest)
            self.assertIsNone(verify(digest))
            path.write_text("[]", encoding="utf8")
            self.assertFalse(verify.accepts(digest))
            self.assertIsNone(verify(device))

    def test_invalid_learning_blocks(self):
        from knowledge.protocol import registry

        samples = {
            "parameter-sweep": {
                "expression": "undefinedVariable+1",
                "from": 0,
                "to": 1,
                "samples": 2,
                "xLabel": "x",
                "yLabel": "y",
            },
            "branching": {
                "start": "a",
                "nodes": [{"id": "a", "text": "问题", "choices": [{"label": "继续", "to": "a"}]}],
            },
            "unit-converter": {"dimension": "length", "from": "cm", "to": "kg", "value": 1},
            "linear-fit": {"xLabel": "t", "yLabel": "s", "points": [{"x": 0, "y": 1}, {"x": 0, "y": 2}]},
            "source-card": {
                "sources": [{"title": "资料", "publisher": "机构", "url": "bad", "note": "说明"}]
            },
        }
        for kind, props in samples.items():
            with self.subTest(kind=kind):
                doc = {
                    **self.doc,
                    "id": "invalid",
                    "blocks": [{"type": kind, "id": "test", "version": 1, "props": props}],
                }
                self.save(doc, status=422)
        self.assertEqual(sum(row["editor"] == "learning" for row in registry().values()), 9)

    def test_collaborative_threshold(self):
        from knowledge.app import encode, now

        self.save({**self.doc, "id": "pair", "category": "艺术", "title": "绘画", "tags": []})
        self.call("POST", "/articles/pair/publish", body={"scope": "class", "baseRevision": 1})
        self.call("PUT", "/articles/quadratic/bookmark", "test-reader", {"enabled": True})

        def peer(index, group):
            with self.store.transaction(write=True) as db:
                for aid in ("quadratic", "pair"):
                    db.execute(
                        "INSERT INTO knowledge_activity(article,sid,bookmarked,last_read) VALUES(?,?,1,?)",
                        (aid, encode([group, "9999%04d" % index]), now()),
                    )

        for i in range(4):
            peer(40 + i, "class")
        peer(90, "other")

        def reason():
            return next(
                r["reason"]
                for r in self.call("GET", "/feed", "test-reader").json["items"]
                if r["id"] == "pair"
            )

        self.assertNotEqual(reason(), "班内相似收藏")
        peer(44, "class")
        self.assertEqual(reason(), "班内相似收藏")
