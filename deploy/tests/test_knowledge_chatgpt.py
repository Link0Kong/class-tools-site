import io
import json
import unittest
from email.message import Message
from unittest.mock import patch
from urllib.error import HTTPError

from knowledge.chatgpt_share import Problem, read_share, share_id, visible_snapshot
from knowledge_fixture import fixture
from test_knowledge import temporary_database

KEY = "00000000-1234-4000-8000-000000000001"
URL = "https://chatgpt.com/share/" + KEY


def turn(role, text="", **fields):
    return {
        "message": {
            "author": {"role": role},
            "content": {"content_type": "text", "parts": [text]},
            **fields,
        }
    }


class ShareTest(unittest.TestCase):
    def test_only_official_share_address(self):
        self.assertEqual(
            share_id(
                "https://chat.openai.com/share/" + KEY + "/?utm_source=copy#section"
            ),
            KEY,
        )
        for url in [
            URL.replace("https:", "http:"),
            URL.replace("/share/", "/c/"),
            URL.replace(".com/", ".com.test/"),
            URL.replace(".com/", ".com:444/"),
            URL.replace(".com/", ".com@localhost/"),
            URL + "/extra",
            "file:///test",
            None,
        ]:
            with self.subTest(url=url), self.assertRaises(Problem):
                share_id(url)

    def test_public_projection_and_citations(self):
        marker = "\ue200cite\ue202turn1\ue201"
        reference = {
            "matched_text": marker,
            "items": [{"url": "https://example.org/r", "title": "文献"}],
        }
        result = visible_snapshot(
            {
                "title": "课堂",
                "is_public": True,
                "linear_conversation": [
                    turn("system", "omit"),
                    turn(
                        "user",
                        "omit",
                        metadata={"is_visually_hidden_from_conversation": True},
                    ),
                    turn("assistant", "omit", channel="analysis"),
                    turn("tool", "omit"),
                    turn("assistant", "omit", recipient="python"),
                    turn(
                        "assistant",
                        "结果" + marker,
                        metadata={
                            "content_references": [reference],
                            "attachments": [{"name": "课堂.pdf", "id": "omit"}],
                        },
                    ),
                ],
                "mapping": {"omit": turn("user", "omit")},
                "private_info": "omit",
            }
        )
        self.assertEqual(
            result["messages"],
            [
                {
                    "role": "assistant",
                    "text": "结果[文献](<https://example.org/r>)",
                    "attachments": ["课堂.pdf"],
                }
            ],
        )

    def test_single_shared_answer_with_visible_code(self):
        answer = turn(
            "assistant",
            id="reply",
            content={"content_type": "code", "language": "python", "text": "print(3)"},
        )
        result = visible_snapshot(
            {
                "is_public": True,
                "shared_message_id": "reply",
                "linear_conversation": [turn("user", "上下文"), answer],
            }
        )
        self.assertEqual(
            [m["text"] for m in result["messages"]], ["~~~python\nprint(3)\n~~~"]
        )

    def test_legacy_branch_and_empty_projection(self):
        data = {
            "is_public": True,
            "mapping": {
                "a": turn("user", "问题"),
                "b": dict(turn("assistant", "答"), parent="a"),
                "sibling": dict(turn("assistant", "其他分支"), parent="a"),
            },
            "current_node": "b",
        }
        self.assertEqual(
            [m["text"] for m in visible_snapshot(data)["messages"]], ["问题", "答"]
        )
        for overrides in [
            {"linear_conversation": []},
            {"current_node": "missing"},
            {"is_public": False},
            {"moderation_state": {"has_been_auto_blocked": True}},
        ]:
            with self.subTest(overrides=overrides), self.assertRaises(Problem):
                visible_snapshot({**data, **overrides})
        data["mapping"]["a"]["parent"] = "b"
        with self.assertRaises(Problem):
            visible_snapshot(data)

    @patch("knowledge.chatgpt_share.build_opener")
    def test_transport_and_size(self, opener):
        def response(data, mime):
            stream = io.BytesIO(data)
            stream.headers = Message()
            stream.headers["Content-Type"] = mime
            opener.return_value.open.return_value = stream

        response(
            json.dumps(
                {"is_public": True, "linear_conversation": [turn("user", "a")]}
            ).encode(),
            "application/json",
        )
        self.assertEqual(
            read_share(URL + "?utm_source=copy")["messages"][0]["text"], "a"
        )
        req = opener.return_value.open.call_args.args[0]
        self.assertEqual(req.full_url, "https://chatgpt.com/backend-anon/share/" + KEY)
        self.assertEqual(
            {k.lower() for k, _ in req.header_items()}, {"user-agent", "accept"}
        )
        self.assertIsNone(
            opener.call_args.args[0].redirect_request(
                None, None, 302, None, None, "https://example.org"
            )
        )
        response(b"<html></html>", "text/html")
        with self.assertRaisesRegex(Problem, "格式"):
            read_share(URL)
        response(b"0123456789", "application/json")
        with (
            patch("knowledge.chatgpt_share.MAX_SNAPSHOT", 4),
            self.assertRaises(Problem) as err,
        ):
            read_share(URL)
        self.assertEqual(err.exception.status, 413)
        for code, expected in [
            (302, 502),
            (403, 422),
            (404, 422),
            (429, 429),
            (500, 502),
        ]:
            opener.return_value.open.side_effect = HTTPError(URL, code, "", {}, None)
            with self.subTest(code=code), self.assertRaises(Problem) as err:
                read_share(URL)
            self.assertEqual(err.exception.status, expected)

    @patch("knowledge.app.read_share")
    def test_preview_permissions_and_no_draft(self, read):
        read.return_value = {
            "title": "课堂",
            "messages": [{"role": "user", "text": "问题", "attachments": []}],
        }
        with temporary_database() as db:
            client = fixture(db).test_client()

            def fetch(token):
                return client.post(
                    "/knowledge-api/import/chatgpt",
                    json={"url": URL},
                    headers={"X-Class-Token": token, "X-Knowledge-Console":"qa-loopback-console"} if token else {},
                )

            self.assertEqual(fetch(None).status_code, 401)
            self.assertEqual(fetch("test-reader").status_code, 403)
            read.assert_not_called()
            self.assertEqual(fetch("test-creator").json, read.return_value)
            with db.transaction() as tx:
                self.assertEqual(
                    tx.one("SELECT count(*) AS n FROM knowledge_articles")["n"], 0
                )

            def revoke(url):
                with db.transaction(write=True) as tx:
                    tx.execute(
                        "DELETE FROM knowledge_creators WHERE class_id=?", ("class",)
                    )
                return read.return_value

            read.side_effect = revoke
            self.assertEqual(fetch("test-creator").status_code, 403)


if __name__ == "__main__":
    unittest.main()
