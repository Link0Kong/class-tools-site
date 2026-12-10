"""Reproducible synthetic-store measurements without contacting the site."""

import json
import platform
import statistics
import time
import tracemalloc
from importlib.metadata import version

from test_knowledge import fixture, lesson, temporary_database


def timing(operation, samples=15):
    values = []
    tracemalloc.start()
    size = 0
    for _ in range(samples):
        start = time.perf_counter()
        value = operation()
        values.append(1000 * (time.perf_counter() - start))
        size = len(value)
    peak = tracemalloc.get_traced_memory()[1]
    tracemalloc.stop()
    return {
        "samples": samples,
        "medianMs": round(statistics.median(values), 2),
        "p95Ms": round(sorted(values)[int(0.95 * samples)], 2),
        "pythonPeakKiB": round(peak / 1024),
        "responseBytes": size,
    }


def measure():
    with temporary_database() as store:
        app = fixture(store)
        with app.test_client() as client:
            admin = {"X-Class-Token": "test-admin", "X-Knowledge-Console": "qa-loopback-console"}
            reader = {"X-Class-Token": "test-reader"}
            doc = lesson("quadratic")
            example = doc["blocks"][0]
            doc["blocks"] = [
                {
                    **example,
                    "id": "section-" + str(i),
                    "props": {"source": "实验观察。\n" * 24},
                }
                for i in range(150)
            ] + doc["blocks"][1:]
            for i in range(30):
                doc["id"] = "perf-" + str(i)
                path = "/knowledge-api/articles/" + doc["id"]
                assert (
                    client.put(
                        path + "/draft",
                        json={"baseRevision": 0, "document": doc},
                        headers=admin,
                    ).status_code
                    == 200
                )
                assert (
                    client.post(
                        path + "/publish", json={"baseRevision": 1}, headers=admin
                    ).status_code
                    == 200
                )

            def full_list_baseline():
                # Equivalent isolated dataset; measure the cost of materializing complete bodies to obtain titles.
                with store.transaction() as db:
                    rows = db.all(
                        "SELECT document FROM knowledge_versions ORDER BY article LIMIT 30"
                    )
                return json.dumps(
                    [json.loads(r["document"])["title"] for r in rows]
                ).encode()

            def get(path):
                res = client.get("/knowledge-api/" + path, headers=reader)
                assert res.status_code == 200
                return res.data

            print(
                json.dumps(
                    {
                        "database": "PostgreSQL" if store.postgres else "SQLite",
                        "platform": platform.platform(),
                        "python": platform.python_version(),
                        "werkzeug": version("werkzeug"),
                        "articles": 30,
                        "blocksPerArticle": len(doc["blocks"]),
                        "fullDocumentListing": timing(full_list_baseline),
                        "publishedCardAPI": timing(lambda: get("articles?limit=30")),
                        "articleAPI": timing(lambda: get("articles/perf-1")),
                    },
                    indent=2,
                )
            )


if __name__ == "__main__":
    measure()
