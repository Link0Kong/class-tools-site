"""Deterministic chronological holdout and real HTTP route latency on disposable data."""

import json
import math
import random
import statistics
import time
from datetime import UTC, datetime, timedelta
from knowledge_fixture import ACCOUNTS
from knowledge.app import Identity, encode
from test_knowledge import fixture, temporary_database


def run():
    rng = random.Random(271828)
    cutoff = datetime.now(UTC)
    topics = ["代数", "几何", "统计", "物理", "地理", "生物", "文学", "历史", "信息", "音乐"]
    users = [Identity("9999%04d" % (100 + i), "虚构读者", "class") for i in range(200)]
    train, test = [], []
    with temporary_database() as store:
        app = fixture(store)
        with store.transaction(write=True) as db:
            for i in range(1000):
                aid, topic = "story" + str(i), topics[i % 10]
                date = (cutoff - timedelta(days=200 - i * 0.17)).isoformat()
                card = encode(
                    {
                        "id": aid,
                        "title": topic + "课堂观察 " + str(i),
                        "summary": "虚构样例",
                        "category": topic,
                        "collection": "",
                        "tags": [topic],
                        "author": "编者" + str(i % 17),
                        "cover": "",
                        "interactive": False,
                    }
                )
                db.execute(
                    "INSERT INTO knowledge_articles VALUES(?,?,?,?,?,1,1,1,'published','class','',?,?,?,?,?,?,?,?)",
                    (
                        aid,
                        "99990001",
                        "class",
                        "编者",
                        "{}",
                        int(i % 29 == 0),
                        date,
                        date,
                        topic,
                        card,
                        topic,
                        "",
                        topic,
                    ),
                )
                db.execute(
                    "INSERT INTO knowledge_versions VALUES(?,1,'{}',?,?,?,?,?,?,?,?)",
                    (aid, topic, "虚构样例", topic, "", topic, date, card, "\n" + topic + "\n"),
                )
            for u, user in enumerate(users):
                primary = u % len(topics)
                same = list(range(primary, 1000, 10))
                seen = set(rng.sample(same, 35))
                seen.update(rng.sample([i for i in range(1000) if i not in seen], 65))
                for i in seen:
                    pref = i % 10 == primary
                    when = (cutoff - timedelta(days=1 + rng.random() * 25)).isoformat()
                    train.append(
                        (
                            "story" + str(i),
                            user.account_key,
                            int(pref and rng.random() < 0.55),
                            int(pref and rng.random() < 0.7),
                            0.9 if pref else 0.08,
                            when,
                        )
                    )
                # Subsequent reading favors the reader's topic and recent lessons. No held-out event enters SQL.
                unseen = [i for i in same if i not in seen]
                later = sorted(unseen, key=lambda i: i / 1000 + rng.random() * 0.24, reverse=True)[:10]
                test.append({"story" + str(i) for i in later})
            sql = "INSERT INTO knowledge_activity(article,sid,bookmarked,liked,progress,last_read) VALUES(?,?,?,?,?,?)"
            cur = db.connection.cursor()
            try:
                cur.executemany(sql.replace("?", "%s") if db.postgres else sql, train)
            finally:
                cur.close()
        return evaluate(app, store, users, test)


def evaluate(app, store, users, test):
    evaluated = min(40, len(users))
    metrics = {k: [] for k in ("feed", "latest", "popular")}
    cover = {k: set() for k in metrics}
    latencies = []
    with app.test_client() as client:
        for index in range(evaluated):
            key = "fixture-metric-" + str(index)
            ACCOUNTS[key] = users[index]
            try:
                for mode in metrics:
                    path = "/feed?limit=30" if mode == "feed" else "/articles?view=" + mode + "&limit=30"
                    start = time.perf_counter()
                    reply = client.get("/knowledge-api" + path, headers={"X-Class-Token": key})
                    assert reply.status_code == 200, reply.json
                    if mode == "feed":
                        latencies.append((time.perf_counter() - start) * 1000)
                    head = [i["id"] for i in reply.json["items"][:10]]
                    cover[mode].update(head)
                    hits = [int(i in test[index]) for i in head]
                    dcg = sum(h / math.log2(r + 2) for r, h in enumerate(hits))
                    ideal = sum(1 / math.log2(r + 2) for r in range(10))
                    metrics[mode].append((dcg / ideal, sum(hits) / len(test[index])))
            finally:
                del ACCOUNTS[key]
    result = {
        mode: {
            "NDCG@10": round(statistics.mean(v[0] for v in values), 4),
            "Recall@10": round(statistics.mean(v[1] for v in values), 4),
            "coverage@10": len(cover[mode]) / 1000,
        }
        for mode, values in metrics.items()
    }
    result["feedP95ms"] = round(sorted(latencies)[math.ceil(0.95 * len(latencies)) - 1], 2)
    print(json.dumps(result, ensure_ascii=False))
    if result["feedP95ms"] > 200:
        raise RuntimeError("推荐首页延迟超过 200 ms")
    return result


if __name__ == "__main__":
    run()
