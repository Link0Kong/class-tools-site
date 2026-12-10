"""Local release ledger. All writes go through explicit transactions in the caller."""
import contextlib
import hashlib
import json
import re
import sqlite3
import time
import uuid
from pathlib import Path

TYPES = "feature improvement fix design performance security compatibility refactor dependency documentation test other".split()
FIELDS = {"title", "description", "type", "module", "impact", "task", "source", "test_status",
          "evidence", "compatibility", "migration", "dependencies", "user_visible", "public",
          "public_text", "order", "disposition", "related", "files"}
FLAGS = {"public", "user_visible", "compatibility", "migration"}
CREDENTIAL = re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:ghp_|github_pat_|AKIA|LTAI)[A-Za-z0-9_]{14,}|"
                        r"(?:Bearer\s+[A-Za-z0-9_./+=-]{8,}|(?:password|passwd|app_secret|access_token|refresh_token|api[_-]?key|secret_access_key|token)"
                        r"[\"']?\s*[:=]\s*[\"']?[^\s,}\"']+)", re.I)
PRIVATE_LOCATION = re.compile(r"(?:[A-Za-z]:[\\/]|/(?:opt|var/www|home|root|etc)/)", re.I)

def public_text_ok(text):
    return isinstance(text,str) and not CREDENTIAL.search(text) and not PRIVATE_LOCATION.search(text)
SCHEMA = """
CREATE TABLE IF NOT EXISTS entries(id TEXT PRIMARY KEY, project TEXT NOT NULL, body TEXT NOT NULL,
 revision INTEGER NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL, archived TEXT);
CREATE INDEX IF NOT EXISTS pool ON entries(project,archived);
CREATE TABLE IF NOT EXISTS revisions(entry TEXT,revision INTEGER,body TEXT,actor TEXT,at INTEGER,PRIMARY KEY(entry,revision));
CREATE TABLE IF NOT EXISTS links(entry TEXT REFERENCES entries(id),repo TEXT,sha TEXT,PRIMARY KEY(entry,repo,sha));
CREATE INDEX IF NOT EXISTS commits ON links(repo,sha);
CREATE TABLE IF NOT EXISTS scans(project TEXT,repo TEXT,cursor TEXT,report TEXT,PRIMARY KEY(project,repo));
CREATE TABLE IF NOT EXISTS drafts(project TEXT PRIMARY KEY,revision INTEGER,body TEXT);
CREATE TABLE IF NOT EXISTS snapshots(id TEXT PRIMARY KEY,project TEXT,version TEXT,body TEXT,state TEXT,at INTEGER);
CREATE UNIQUE INDEX IF NOT EXISTS active ON snapshots(project) WHERE state NOT IN ('cancelled','published','withdrawn');
CREATE TABLE IF NOT EXISTS members(snapshot TEXT REFERENCES snapshots(id),entry TEXT REFERENCES entries(id),PRIMARY KEY(snapshot,entry));
CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY,snapshot TEXT REFERENCES snapshots(id),action TEXT,channel TEXT,
 state TEXT,started INTEGER,ended INTEGER,details TEXT);
CREATE TABLE IF NOT EXISTS receipts(nonce TEXT PRIMARY KEY, actor TEXT,body TEXT,signature TEXT,at INTEGER);
CREATE TABLE IF NOT EXISTS channels(project TEXT,channel TEXT,version TEXT,number INTEGER,snapshot TEXT,body TEXT,
 PRIMARY KEY(project,channel));
CREATE TABLE IF NOT EXISTS history(project TEXT,channel TEXT,snapshot TEXT,body TEXT,at INTEGER,PRIMARY KEY(snapshot,channel));
CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,at INTEGER,actor TEXT,action TEXT,project TEXT,detail TEXT);
CREATE TABLE IF NOT EXISTS requests(id TEXT PRIMARY KEY,digest TEXT,result TEXT);
"""
def failed_before_delivery(db, snapshot):
    if not snapshot or snapshot["state"] != "build_failed":
        return False
    ident = snapshot["id"]
    return (db.execute("SELECT 1 FROM jobs WHERE snapshot=? AND action='build' AND state='failed'", (ident,)).fetchone() is not None
            and not db.execute("SELECT 1 FROM jobs WHERE snapshot=? AND (action!='build' OR state!='failed')", (ident,)).fetchone()
            and not db.execute("SELECT 1 FROM history WHERE snapshot=?", (ident,)).fetchone())


def now():
    return int(time.time())

def canonical(value):
    return json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(",", ":"), allow_nan=False)

def digest(value):
    return hashlib.sha256(canonical(value).encode()).hexdigest()

def uid():
    return str(uuid.uuid4())

def db_open(directory):
    directory.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(directory / "versions.sqlite3", timeout=30, isolation_level=None)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys=ON")
    if db.execute("PRAGMA journal_mode").fetchone()[0].lower() != "wal":
        db.execute("PRAGMA journal_mode=WAL")
    version = db.execute("PRAGMA user_version").fetchone()[0]
    if version not in (0, 1, 2):
        raise ValueError("账本版本需要升级")
    if version < 2:
        db.executescript("BEGIN IMMEDIATE;\n" + SCHEMA + "\nPRAGMA user_version=2; COMMIT;")
    return db


def copy_database(source, destination):
    """Create a separately openable SQLite backup, including committed WAL pages."""
    source, destination = Path(source).resolve(strict=True), Path(destination)
    destination.parent.mkdir(parents=True, exist_ok=True)
    # Never overwrite an existing ledger, rollback file or concurrent recovery.
    destination.touch(exist_ok=False)
    try:
        with contextlib.closing(sqlite3.connect(source.as_uri()+"?mode=ro", uri=True)) as src, \
             contextlib.closing(sqlite3.connect(destination)) as out:
            src.backup(out)
            if (out.execute("PRAGMA integrity_check").fetchall() != [("ok",)] or
                    out.execute("PRAGMA foreign_key_check").fetchone() or
                    not {"entries","drafts","history","jobs","receipts"}.issubset(
                        row[0] for row in out.execute("SELECT name FROM sqlite_master WHERE type='table'"))):
                raise ValueError("版本账本备份未通过完整性检查")
        return {"file":destination.name, "bytes":destination.stat().st_size}
    except BaseException:
        destination.unlink(missing_ok=True)
        raise

@contextlib.contextmanager
def writing(db, *, immediate=True):
    db.execute("BEGIN IMMEDIATE" if immediate else "BEGIN")
    try:
        yield
        db.commit()
    except BaseException:
        db.rollback()
        raise

def audit(db, actor, action, project, detail):
    db.execute("INSERT INTO audit(at,actor,action,project,detail) VALUES(?,?,?,?,?)",
               (now(), actor, action, project, canonical(detail)))

def rows(db, sql, *params):
    return [dict(r) for r in db.execute(sql, params)]

def event(db, project, data, actor):
    ident = data.get("id") or uid()
    if not isinstance(ident, str) or not re.fullmatch(r"[\w.-]{1,160}", ident):
        raise ValueError("变更 ID 无效")
    old = db.execute("SELECT * FROM entries WHERE id=?", (ident,)).fetchone()
    if old and (old["project"] != project or old["archived"]):
        raise ValueError("归档记录或其他项目记录不可改写")
    if old and db.execute("""SELECT 1 FROM members JOIN snapshots ON snapshot=id
        WHERE entry=? AND state!='cancelled'""", (ident,)).fetchone():
        raise ValueError("更新已锁入快照，如需变更请先取消候选版本")
    rev = old["revision"] if old else 0
    if rev != data.get("revision", 0):
        raise ValueError("记录已被修改，请刷新后合并")
    body = json.loads(old["body"]) if old else {
        "type":"other","public":False,"user_visible":False,"disposition":"pending","test_status":"not_run"}
    patch = data["fields"]
    if not isinstance(patch, dict) or set(patch) - FIELDS:
        raise ValueError("未知变更字段")
    for key,value in patch.items():
        if key in FLAGS:
            if type(value) is not bool: raise ValueError("布尔字段无效：" + key)
        elif key == "order":
            if type(value) is not int: raise ValueError("排序需为整数")
        elif key in ("dependencies","related","files"):
            if not isinstance(value,list) or any(not isinstance(x,str) or len(x)>500 for x in value):
                raise ValueError("关联列表格式错误")
        elif not isinstance(value,str) or len(value)>16000:
            raise ValueError("文本字段无效：" + key)
    if CREDENTIAL.search(canonical(patch)):
        raise ValueError("变更字段疑似包含凭据，请脱敏")
    body.update(patch)
    if (not body.get("title","").strip() or body["type"] not in TYPES or
        body["disposition"] not in ("pending","incomplete","merged","split","reverted","duplicate") or
        body["test_status"] not in ("not_run","passed","failed","partial")):
        raise ValueError("标题、分类或状态无效")
    if body["public"] and (not body.get("user_visible") or not body.get("public_text","").strip()):
        raise ValueError("公开说明需要独立的用户可见文案")
    if body["public"] and not public_text_ok(body["public_text"]): raise ValueError("公开文案包含内部路径或凭据")
    stamp = now()
    db.execute("""INSERT INTO entries VALUES(?,?,?,?,?,?,NULL) ON CONFLICT(id) DO UPDATE SET
        body=excluded.body,revision=excluded.revision,updated=excluded.updated""",
        (ident,project,canonical(body),rev+1,old["created"] if old else stamp,stamp))
    db.execute("INSERT INTO revisions VALUES(?,?,?,?,?)",(ident,rev+1,canonical(body),actor,stamp))
    audit(db,actor,"entry",project,{"id":ident,"revision":rev+1})
    return ident

def pool(db, project):
    records = rows(db,"SELECT * FROM entries WHERE project=? AND archived IS NULL ORDER BY created,rowid",project)
    for r in records:
        r["fields"] = json.loads(r.pop("body"))
        r["links"] = rows(db,"SELECT repo,sha FROM links WHERE entry=? ORDER BY repo,sha",r["id"])
    return sorted(records,key=lambda r:r["fields"].get("order",0))

def read_draft(db, project):
    row=db.execute("SELECT revision,body FROM drafts WHERE project=?",(project,)).fetchone()
    return {"revision":row[0],"fields":json.loads(row[1])} if row else {"revision":0,"fields":{}}

def save_draft(db, project, data, actor):
    old=read_draft(db,project)
    if old["revision"]!=data.get("revision"):
        raise ValueError("草稿已更新，请重新读取")
    fields=data["fields"]
    allowed={"version","number","title","notes","short_notes","developer_notes","channel_notes","channels",
             "minimum","compatibility","rollback","risks","kind","introduction"}
    if not isinstance(fields,dict) or set(fields)-allowed or len(canonical(fields))>100000:
        raise ValueError("未知草稿字段或内容过长")
    active=db.execute("SELECT id,state FROM snapshots WHERE project=? AND state NOT IN ('cancelled','withdrawn','published')",(project,)).fetchone()
    if active and old["fields"] != fields:
        raise ValueError("如需改动锁定的候选版本，请先取消快照")
    revision=old["revision"]+1
    db.execute("INSERT OR REPLACE INTO drafts VALUES(?,?,?)",(project,revision,canonical(fields)))
    audit(db,actor,"draft",project,{"revision":revision,"fields":fields})
    return {"revision":revision,"fields":fields}
