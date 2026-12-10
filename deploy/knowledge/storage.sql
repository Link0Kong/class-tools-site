-- Inside the private knowledge_studio PostgreSQL schema, or a local test database.
CREATE TABLE IF NOT EXISTS knowledge_articles (
    id TEXT PRIMARY KEY, owner TEXT NOT NULL, class_id TEXT NOT NULL,
    author_name TEXT NOT NULL, draft TEXT NOT NULL, revision INTEGER NOT NULL,
    current_version INTEGER NOT NULL DEFAULT 0, public_version INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL, scope TEXT NOT NULL DEFAULT 'class', share TEXT NOT NULL DEFAULT '',
    recommended INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
    draft_search TEXT NOT NULL, draft_card TEXT NOT NULL, draft_category TEXT NOT NULL,
    draft_collection TEXT NOT NULL, draft_tags TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS knowledge_versions (
    article TEXT NOT NULL REFERENCES knowledge_articles(id), version INTEGER NOT NULL,
    document TEXT NOT NULL, title TEXT NOT NULL, summary TEXT NOT NULL, category TEXT NOT NULL,
    collection TEXT NOT NULL, search_text TEXT NOT NULL, created_at TEXT NOT NULL, card TEXT NOT NULL,
    tags TEXT NOT NULL,
    PRIMARY KEY(article, version)
);
CREATE TABLE IF NOT EXISTS knowledge_draft_history (
    article TEXT NOT NULL REFERENCES knowledge_articles(id), revision INTEGER NOT NULL,
    document TEXT NOT NULL, title TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY(article,revision)
);
CREATE TABLE IF NOT EXISTS knowledge_audience (
    article TEXT NOT NULL REFERENCES knowledge_articles(id), sid TEXT NOT NULL, PRIMARY KEY(article,sid)
);
CREATE TABLE IF NOT EXISTS knowledge_creators (
    sid TEXT NOT NULL, class_id TEXT NOT NULL, PRIMARY KEY(sid,class_id)
);
CREATE TABLE IF NOT EXISTS knowledge_disabled_components (
    class_id TEXT NOT NULL, component TEXT NOT NULL, PRIMARY KEY(class_id,component)
);
CREATE TABLE IF NOT EXISTS knowledge_assets (
    id TEXT PRIMARY KEY, article TEXT NOT NULL REFERENCES knowledge_articles(id), name TEXT NOT NULL,
    mime TEXT NOT NULL, content BYTEA NOT NULL, size INTEGER NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS knowledge_activity (
    article TEXT NOT NULL REFERENCES knowledge_articles(id), sid TEXT NOT NULL,
    bookmarked INTEGER NOT NULL DEFAULT 0, liked INTEGER NOT NULL DEFAULT 0,
    progress REAL NOT NULL DEFAULT 0, last_read TEXT NOT NULL DEFAULT '', PRIMARY KEY(article,sid)
);
CREATE TABLE IF NOT EXISTS knowledge_feedback (
    id TEXT PRIMARY KEY, article TEXT NOT NULL REFERENCES knowledge_articles(id), sid TEXT NOT NULL,
    author_name TEXT NOT NULL, kind TEXT NOT NULL, body TEXT NOT NULL, created_at TEXT NOT NULL,
    resolved INTEGER NOT NULL DEFAULT 0, hidden INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS knowledge_catalog (
    kind TEXT NOT NULL, id TEXT NOT NULL, class_id TEXT NOT NULL, name TEXT NOT NULL,
    enabled INTEGER NOT NULL, document TEXT NOT NULL, owner TEXT NOT NULL DEFAULT '',
    PRIMARY KEY(class_id,kind,id)
);
CREATE TABLE IF NOT EXISTS knowledge_audit (
    id TEXT PRIMARY KEY, article TEXT, actor TEXT NOT NULL, class_id TEXT NOT NULL,
    action TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS knowledge_requests (
    actor TEXT NOT NULL, request_id TEXT NOT NULL, digest TEXT NOT NULL, code INTEGER NOT NULL,
    response TEXT NOT NULL, PRIMARY KEY(actor,request_id)
);
CREATE INDEX IF NOT EXISTS knowledge_publication_idx ON knowledge_articles(class_id,status,public_version);
CREATE INDEX IF NOT EXISTS knowledge_activity_idx ON knowledge_activity(sid,last_read);
CREATE INDEX IF NOT EXISTS knowledge_feedback_idx ON knowledge_feedback(article,kind,created_at);
CREATE INDEX IF NOT EXISTS knowledge_audit_idx ON knowledge_audit(class_id,created_at);
CREATE TABLE IF NOT EXISTS knowledge_schedules (
    article TEXT PRIMARY KEY REFERENCES knowledge_articles(id), id TEXT NOT NULL UNIQUE,
    actor TEXT NOT NULL, class_id TEXT NOT NULL, base_revision INTEGER NOT NULL,
    publish_at TEXT NOT NULL, retry_at TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0,
    state TEXT NOT NULL, scope TEXT NOT NULL, members TEXT NOT NULL, snapshot TEXT NOT NULL,
    proof TEXT NOT NULL, reason TEXT NOT NULL DEFAULT '', version INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS knowledge_schedule_devices (
    article TEXT PRIMARY KEY REFERENCES knowledge_articles(id), job TEXT NOT NULL, fingerprint TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS knowledge_positions (
    article TEXT NOT NULL REFERENCES knowledge_articles(id), sid TEXT NOT NULL, position REAL NOT NULL,
    block_id TEXT NOT NULL, version INTEGER NOT NULL, revision INTEGER NOT NULL, PRIMARY KEY(article,sid)
);
CREATE TABLE IF NOT EXISTS knowledge_preferences (
    sid TEXT PRIMARY KEY, personalized INTEGER NOT NULL, interests TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS knowledge_hidden (
    sid TEXT NOT NULL, article TEXT NOT NULL REFERENCES knowledge_articles(id), PRIMARY KEY(sid,article)
);
CREATE TABLE IF NOT EXISTS knowledge_feed_pages (
    id TEXT PRIMARY KEY, sid TEXT NOT NULL, filters TEXT NOT NULL, expires INTEGER NOT NULL, items TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS knowledge_feed_expiry_idx ON knowledge_feed_pages(expires);
CREATE INDEX IF NOT EXISTS knowledge_feed_actor_idx ON knowledge_feed_pages(sid,expires);
CREATE INDEX IF NOT EXISTS knowledge_bookmark_idx ON knowledge_activity(sid,article) WHERE bookmarked=1;
CREATE TABLE IF NOT EXISTS knowledge_notes (
    sid TEXT NOT NULL, article TEXT NOT NULL, block TEXT NOT NULL, body TEXT NOT NULL, revision INTEGER NOT NULL,
    updated_at TEXT NOT NULL, PRIMARY KEY(sid,article,block)
);
CREATE INDEX IF NOT EXISTS knowledge_notes_owner_idx ON knowledge_notes(sid,updated_at);
CREATE INDEX IF NOT EXISTS knowledge_due_idx ON knowledge_schedules(state,retry_at);
