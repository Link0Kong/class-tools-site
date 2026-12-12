import io
import json
import tempfile
import time
import unittest
import zipfile
from pathlib import Path

from knowledge_fixture import FIXTURE_CONSOLE, fixture
from PIL import Image
from test_knowledge import lesson, temporary_database


class ExportTests(unittest.TestCase):
    def setUp(self):
        self.client = fixture(self.enterContext(temporary_database())).test_client()
        self.doc = lesson("sorting")
        self.path = "/knowledge-api/articles/sorting"
        self.admin = {
            "X-Class-Token": "test-admin",
            "X-Knowledge-Console": FIXTURE_CONSOLE,
        }
        self.reader = {"X-Class-Token": "test-reader"}
        self.outside = {"X-Class-Token": "test-outsider"}
        r = self.client.put(
            self.path + "/draft",
            headers=self.admin,
            json={"baseRevision": 0, "document": self.doc},
        )
        self.assertEqual(r.status_code, 200, r.json)
        r = self.client.post(
            self.path + "/publish",
            headers=self.admin,
            json={"baseRevision": 1, "scope": "class"},
        )
        self.assertEqual(r.status_code, 200, r.json)

    def test_access_and_lifetime(self):
        path = self.path + "/exports"
        body = {"format": "json", "version": 1}
        self.assertEqual(
            self.client.post(path, headers=self.outside, json=body).status_code, 404
        )
        self.assertEqual(
            self.client.post(
                path, headers=self.reader, json={**body, "version": 2}
            ).status_code,
            409,
        )
        self.assertEqual(
            self.client.post(
                path, headers=self.reader, json={**body, "format": "bad"}
            ).status_code,
            422,
        )
        job = (
            path
            + "/"
            + self.client.post(path, headers=self.reader, json=body).json["id"]
        )
        self.assertEqual(self.client.get(job, headers=self.admin).status_code, 404)
        self.assertEqual(self.client.delete(job, headers=self.reader).status_code, 200)
        self.assertEqual(self.client.get(job, headers=self.reader).status_code, 404)
        job = (
            path
            + "/"
            + self.client.post(path, headers=self.reader, json=body).json["id"]
        )
        self.client.post(
            self.path + "/withdraw", headers=self.admin, json={"baseRevision": 2}
        )
        self.assertEqual(
            self.client.get(job + "/file", headers=self.reader).status_code, 404
        )

    def test_lab_parameters_are_bound_to_permitted_exports(self):
        path = self.path + "/exports"
        body = {"format": "html", "version": 1, "lab": "sample"}
        self.assertEqual(self.client.post(path, headers=self.outside, json=body).status_code, 404)
        for fields in ({"lab": []}, {"lab": "!"}, {"lab": "x"*16385},
                       {"format": "json"}, {"block": "example", "format": "png"}):
            with self.subTest(fields=list(fields)):
                response = self.client.post(path, headers=self.reader, json={**body, **fields})
                self.assertEqual(response.status_code, 422)

    def test_public_file_needs_the_same_share_and_version(self):
        self.client.post(
            self.path + "/withdraw", headers=self.admin, json={"baseRevision": 2}
        )
        pub = self.client.post(
            self.path + "/publish",
            headers=self.admin,
            json={"baseRevision": 3, "scope": "public"},
        )
        share = "?share=" + pub.json["share"]
        version = self.client.get(self.path + share).json["version"]
        path = self.path + "/exports"
        job = self.client.post(
            path + share, json={"format": "json", "version": version}
        )
        self.assertEqual(job.status_code, 202, job.json)
        url = path + "/" + job.json["id"]
        self.assertEqual(self.client.get(url + share).status_code, 200)
        self.assertNotEqual(self.client.get(url).status_code, 200)
        self.assertNotEqual(
            self.client.get(url + "/file" + share, headers=self.reader).status_code, 200
        )
        from knowledge import exports

        exports.expire(job.json["id"])
        self.assertEqual(self.client.get(url + share).status_code, 404)

    def test_csv(self):
        chart = next(b for b in self.doc["blocks"] if b["type"] == "chart")
        self.assertIn(
            "系列,类别,数值", self.download("csv", chart["id"]).decode("utf-8-sig")
        )
        self.doc = lesson("database")
        self.path = "/knowledge-api/articles/database"
        self.client.put(
            self.path + "/draft",
            headers=self.admin,
            json={"baseRevision": 0, "document": self.doc},
        )
        self.client.post(
            self.path + "/publish",
            headers=self.admin,
            json={"baseRevision": 1, "scope": "class"},
        )
        table = next(b for b in self.doc["blocks"] if b["type"] == "data-table")
        data = self.download("csv", table["id"]).decode("utf-8-sig")
        self.assertIn(table["props"]["columns"][0], data)
        self.assertEqual(len(data.splitlines()), len(table["props"]["rows"]) + 1)

    def download(self, fmt, key=""):
        r = self.client.post(
            self.path + "/exports",
            headers=self.reader,
            json={"format": fmt, "version": 1, "block": key},
        )
        self.assertEqual(r.status_code, 202, r.json)
        url = self.path + "/exports/" + r.json["id"]
        for i in range(350):
            status = self.client.get(url, headers=self.reader).json
            if status["state"] != "working":
                break
            time.sleep(0.1)
        self.assertEqual(status["state"], "ready", (fmt, status))
        response = self.client.get(url + "/file", headers=self.reader)
        self.assertIn("no-store", response.headers["Cache-Control"])
        self.assertEqual(response.status_code, 200)
        self.client.delete(url, headers=self.reader)
        return response.data

    def test_files(self):
        self.assertEqual(json.loads(self.download("json"))["id"], "sorting")
        for f in ["kmd", "md", "pdf", "pages", "png", "html", "svg", "card", "qr"]:
            with self.subTest(format=f):
                key = (
                    next(b["id"] for b in self.doc["blocks"] if b["type"] == "chart")
                    if f == "svg"
                    else ""
                )
                data = self.download(f, key)
                if f == "pdf":
                    self.assertTrue(data.startswith(b"%PDF"))
                elif f == "pages":
                    self.assertTrue(zipfile.ZipFile(io.BytesIO(data)).namelist())
                elif f in {"png", "card", "qr"}:
                    Image.open(io.BytesIO(data)).verify()
                elif f == "html":
                    self.assertIn(b"knowledgeOffline", data)
                    self.assertNotIn(b"test-reader", data)
                    from knowledge_browser import EDGE, sync_playwright

                    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
                        file = Path(tmp) / "offline.html"
                        file.write_bytes(data)
                        browser = pw.chromium.launch(executable_path=EDGE)
                        page = browser.new_page(offline=True)
                        requests = []
                        page.on(
                            "request",
                            lambda r, requests=requests: (
                                requests.append(r.url)
                                if r.url.startswith("http")
                                else None
                            ),
                        )
                        page.goto(file.as_uri())
                        page.locator(".ks-chart svg").first.wait_for(timeout=5000)
                        self.assertTrue(
                            page.evaluate("typeof knowledgeOffline === 'object'")
                        )
                        self.assertEqual(requests, [])
                        browser.close()
                elif f == "svg":
                    self.assertIn(b"<svg", data)
                else:
                    self.assertIn(self.doc["title"], data.decode())
