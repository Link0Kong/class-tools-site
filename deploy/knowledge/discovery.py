"""Permission-filtered discovery with rank fusion and short-lived, account-bound pages."""

import json
import math
import re
import secrets
import time
from collections import Counter, defaultdict
from datetime import UTC, datetime

from flask import request

from .protocol import Problem, invalid


def features(item):
    result = Counter()
    if item.get("category"):
        result["c:" + item["category"].casefold()] = 3
    for tag in item.get("tags", []):
        result["t:" + tag.casefold()] = 2
    for word in re.findall(r"[a-z0-9]+|[\u3400-\u9fff]+", item["title"].casefold()):
        tokens = (
            [word[i : i + 2] for i in range(len(word) - 1)]
            if len(word) > 1 and ord(word[0]) > 127
            else [word]
        )
        result.update({"w:" + token: 0.35 for token in tokens})
    return result


def rank(items, prefs, cohort, mode, source, clock):
    profile = Counter()
    personalized = prefs["personalized"]
    if mode == "related":
        profile.update(features(source))
    elif personalized:
        for item in items:
            strength = 4 * item["bookmarked"] + 2 * item["liked"] + item["progress"]
            if strength:
                for term, amount in features(item).items():
                    profile[term] += strength * amount
        for term in prefs["interests"]:
            profile["c:" + term.casefold()] += 24
            profile["t:" + term.casefold()] += 18
    channels = defaultdict(list)
    lookup = {}
    for item in items:
        aid = item["id"]
        if aid == (source or {}).get("id") or item["hidden"] or not item["matches"]:
            continue
        lookup[aid] = item
        age = max(0, (clock - datetime.fromisoformat(item["updatedAt"]).timestamp()) / 86400)
        channels["近期更新"].append((1 / (1 + age / 21), aid))
        if item["recommended"]:
            channels["编辑精选"].append((1 / (1 + age / 60), aid))
        if item["readers"]:
            quality = (item["endorsements"] + 2) / (item["readers"] + 8)
            score = quality * math.log2(2 + item["readers"]) / (1 + age / 32)
            channels["近期读者关注"].append((score, aid))
        if mode != "trending" and profile:
            terms = features(item)
            match = sum(amount * profile.get(term, 0) for term, amount in terms.items())
            if match:
                label = "与本文主题相关" if source else "符合你的阅读兴趣"
                channels[label].append((match / math.sqrt(max(1, sum(v * v for v in terms.values()))), aid))
        if personalized and mode == "for_you" and cohort.get(aid, 0) >= 5:
            channels["班内相似收藏"].append((cohort[aid], aid))
    weights = {
        "近期更新": 0.65,
        "编辑精选": 1,
        "近期读者关注": 1.1 if mode != "trending" else 3,
        "符合你的阅读兴趣": 2.8,
        "与本文主题相关": 4,
        "班内相似收藏": 1.8,
    }
    scores = Counter()
    reasons = {}
    for label, entries in channels.items():
        for pos, (_, aid) in enumerate(sorted(entries, key=lambda pair: (-pair[0], pair[1])), 1):
            gain = weights[label] / (40 + pos)
            scores[aid] += gain
            if gain > reasons.get(aid, (0, ""))[0]:
                reasons[aid] = (gain, label)
    if personalized and mode == "for_you":
        for aid, item in lookup.items():
            if item["progress"] >= 0.9 or item["bookmarked"]:
                scores[aid] *= 0.55
    pool = sorted(scores, key=lambda aid: (-scores[aid], aid))
    ordered, recent = [], []
    while pool:
        # Bounded re-ranking window. Penalize repeats of known authors/categories in the last four slots.
        def priority(aid):
            card = lookup[aid]
            repeats = sum(
                (bool(card["category"]) and card["category"] == prev["category"]) * 0.09
                + (bool(card["author"]) and card["author"] == prev["author"]) * 0.06
                for prev in recent
            )
            return scores[aid] / (1 + repeats)

        idx = max(range(min(8, len(pool))), key=lambda i: priority(pool[i]))
        aid = pool.pop(idx)
        ordered.append([aid, reasons[aid][1]])
        recent = (recent + [lookup[aid]])[-4:]
    return ordered


def preferences_for(db, owner):
    row = db.one("SELECT * FROM knowledge_preferences WHERE sid=?", (owner,))
    return (
        {"personalized": bool(row["personalized"]), "interests": json.loads(row["interests"])}
        if row
        else {"personalized": True, "interests": []}
    )


def register_discovery(endpoint):
    from .app import boolean, bounds, encode, published, require, visibility

    @endpoint("/preferences")
    def preferences(db, who, body):
        return preferences_for(db, require(who).account_key)

    @endpoint("/preferences", "PUT")
    def save_preferences(db, who, body):
        owner = require(who).account_key
        if db.postgres:
            db.execute("SELECT pg_advisory_xact_lock(hashtextextended(?,2))", (owner,))
        prefs = preferences_for(db, owner)
        if "personalized" in body:
            prefs["personalized"] = bool(boolean(body, "personalized"))
        if "interests" in body:
            terms = body["interests"]
            if (
                not isinstance(terms, list)
                or len(terms) > 32
                or any(not isinstance(term, str) or not 0 < len(term.strip()) <= 80 for term in terms)
            ):
                invalid("interests", "最多选择 32 个分类或标签")
            prefs["interests"] = list(dict.fromkeys(t.strip() for t in terms))
        db.execute(
            "INSERT INTO knowledge_preferences VALUES(?,?,?) ON CONFLICT(sid) DO UPDATE SET "
            "personalized=excluded.personalized,interests=excluded.interests",
            (owner, int(prefs["personalized"]), encode(prefs["interests"])),
        )
        db.execute("DELETE FROM knowledge_feed_pages WHERE sid=?", (owner,))
        return prefs

    @endpoint("/articles/<aid>/dismiss", "POST")
    @endpoint("/articles/<aid>/dismiss", "PUT")
    def dismiss(db, who, body, aid):
        published(db, who, aid)
        enabled = boolean(body, "enabled")
        if enabled:
            db.execute(
                "INSERT INTO knowledge_hidden VALUES(?,?) ON CONFLICT DO NOTHING", (who.account_key, aid)
            )
        else:
            db.execute("DELETE FROM knowledge_hidden WHERE sid=? AND article=?", (who.account_key, aid))
        return {"hidden": bool(enabled)}

    @endpoint("/feed")
    def feed(db, who, body):
        owner = require(who).account_key
        mode = request.args.get("mode", "for_you")
        if mode not in {"for_you", "trending", "related"}:
            invalid("mode", "未知推荐模式")
        aid = request.args.get("article", "") if mode == "related" else ""
        filters = [request.args.get(k, "").strip()[:300] for k in ("q", "category", "collection", "tag")]
        signature = encode([mode, aid, *filters])
        limit, _ = bounds()
        predicate, params = visibility(who)
        source = None
        if mode == "related":
            source = published(db, who, aid, True)
            source = json.loads(source["document"])
        join = (
            " FROM knowledge_articles a JOIN knowledge_versions v ON v.article=a.id AND v.version=a.public_version "
            "LEFT JOIN knowledge_activity u ON u.article=a.id AND u.sid=? "
            "LEFT JOIN knowledge_hidden h ON h.article=a.id AND h.sid=? "
        )
        columns = (
            "SELECT a.id,a.public_version,a.recommended,v.card,v.created_at,u.liked,u.bookmarked,u.progress,"
            "(SELECT first_version.created_at FROM knowledge_versions first_version "
            "WHERE first_version.article=a.id AND first_version.version=1) AS published_at,"
            "h.article AS hidden"
        )

        def unpack(row):
            return {
                **json.loads(row["card"]),
                "version": row["public_version"],
                "recommended": bool(row["recommended"]),
                "updatedAt": row["created_at"],
                "publishedAt": row["published_at"],
                "liked": bool(row["liked"]),
                "bookmarked": bool(row["bookmarked"]),
                "progress": row["progress"] or 0,
            }

        constraints, values = [], []
        for column, val in zip(("v.search_text", "v.category", "v.collection", "v.tags"), filters):
            if val:
                if column in {"v.search_text", "v.tags"}:
                    val = val.casefold().replace("!", "!!").replace("%", "!%").replace("_", "!_")
                    if column == "v.tags":
                        val = "\n" + val + "\n"
                    constraints.append(column + " LIKE ? ESCAPE '!'")
                    values.append("%" + val + "%")
                else:
                    constraints.append(column + "=?")
                    values.append(val)
        matches = " AND ".join(constraints) or "1=1"
        current = int(time.time())
        cursor = request.args.get("cursor", "")
        if cursor:
            match = re.fullmatch(r"([a-f0-9]{32})\.(\d{1,9})", cursor)
            saved = match and db.one(
                "SELECT items FROM knowledge_feed_pages WHERE id=? AND sid=? AND filters=? AND expires>?",
                (match[1], owner, signature, current),
            )
            if not saved:
                raise Problem(409, "feed_expired", "推荐已刷新，请返回第一页")
            key, index, ordered = match[1], int(match[2]), json.loads(saved["items"])
            available = {}
        else:
            prefs = preferences_for(db, owner)
            rows = db.all(
                columns
                + ",CASE WHEN "
                + matches
                + " THEN 1 ELSE 0 END AS matches"
                + join
                + "WHERE "
                + predicate,
                [*values, owner, owner, *params],
            )
            # Aggregate only eligible publications, without reading document bodies or user identities.
            since = datetime.fromtimestamp(current - 60 * 86400, UTC).isoformat()
            heat = {
                r["id"]: r
                for r in db.all(
                    "SELECT a.id,count(*) AS readers,"
                    "sum(CASE WHEN z.liked=1 OR z.bookmarked=1 OR z.progress>=0.8 THEN 1 ELSE 0 END) AS endorsements "
                    "FROM knowledge_articles a JOIN knowledge_activity z ON z.article=a.id WHERE "
                    + predicate
                    + " AND z.last_read>=? GROUP BY a.id",
                    [*params, since],
                )
            }
            items = []
            for row in rows:
                stats = heat.get(row["id"])
                items.append(
                    {
                        **unpack(row),
                        "hidden": bool(row["hidden"]),
                        "matches": row["matches"],
                        "readers": stats["readers"] if stats else 0,
                        "endorsements": stats["endorsements"] if stats else 0,
                    }
                )
            cohort = {}
            if mode == "for_you" and prefs["personalized"] and any(i["bookmarked"] for i in items):
                # Account keys are canonical JSON. Escaped LIKE prefix matches exactly this class.
                prefix = (
                    (encode([who.class_id])[:-1] + ",")
                    .replace("!", "!!")
                    .replace("%", "!%")
                    .replace("_", "!_")
                )
                cohort = {
                    r["article"]: r["n"]
                    for r in db.all(
                        "WITH peers AS (SELECT DISTINCT b.sid FROM knowledge_activity mine "
                        "JOIN knowledge_articles a ON a.id=mine.article JOIN knowledge_activity b ON b.article=mine.article "
                        "WHERE mine.sid=? AND mine.bookmarked=1 AND b.bookmarked=1 AND b.sid<>? AND b.sid LIKE ? ESCAPE '!' AND "
                        + predicate
                        + ") SELECT c.article,count(*) AS n FROM peers JOIN knowledge_activity c ON c.sid=peers.sid "
                        "WHERE c.bookmarked=1 GROUP BY c.article HAVING count(*)>=5",
                        [owner, owner, prefix + "%", *params],
                    )
                }
            ordered = rank(items, prefs, cohort, mode, source, current)
            available = {r["id"]: unpack(r) for r in rows if not r["hidden"]}
            index, key = 0, secrets.token_hex(16)
            if len(ordered) > limit:
                db.execute("DELETE FROM knowledge_feed_pages WHERE expires<=?", (current,))
                db.execute(
                    "DELETE FROM knowledge_feed_pages WHERE id IN (SELECT id FROM knowledge_feed_pages "
                    "WHERE sid=? ORDER BY expires DESC,id LIMIT 1024 OFFSET 15)",
                    (owner,),
                )
                db.execute(
                    "INSERT INTO knowledge_feed_pages VALUES(?,?,?,?,?)",
                    (key, owner, signature, current + 900, encode(ordered)),
                )
        result = []
        while index < len(ordered) and len(result) < limit:
            group = ordered[index : index + limit - len(result)]
            index += len(group)
            if cursor:
                placeholders = ",".join("?" for _ in group)
                rows = db.all(
                    columns
                    + join
                    + "WHERE "
                    + predicate
                    + " AND "
                    + matches
                    + " AND h.article IS NULL AND a.id IN ("
                    + placeholders
                    + ")",
                    [owner, owner, *params, *values, *(entry[0] for entry in group)],
                )
                available = {r["id"]: unpack(r) for r in rows}
            result.extend({**available[ident], "reason": why} for ident, why in group if ident in available)
        return {
            "items": result,
            "total": len(ordered),
            "nextCursor": key + "." + str(index) if index < len(ordered) else None,
        }
