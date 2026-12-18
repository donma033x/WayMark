-- WayMark: initialize a NEW, empty D1 database. Run in order; if Console accepts only one statement, run them individually.
-- Stop if any command fails. Do not re-run this initial setup on an existing installation.

CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL);

-- 0001_initial.sql
CREATE TABLE bookmarks (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL, url TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
  group_name TEXT NOT NULL, tags_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(tags_json)),
  visibility TEXT NOT NULL CHECK(visibility IN ('public', 'private')),
  pinned INTEGER NOT NULL DEFAULT 0 CHECK(pinned IN (0, 1)),
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
CREATE INDEX visible_bookmarks ON bookmarks(visibility, pinned DESC, title COLLATE NOCASE);
CREATE TABLE sessions (digest TEXT PRIMARY KEY NOT NULL, expires_at INTEGER NOT NULL);
CREATE INDEX sessions_expiry ON sessions(expires_at);

INSERT INTO bookmarks VALUES
('seed-github','GitHub','https://github.com/','查找开源项目，和团队一起写代码。','开发','["开源","代码"]','public',1,0,0),
('seed-mdn','MDN Web Docs','https://developer.mozilla.org/zh-CN/','HTML、CSS 和 JavaScript 的参考手册。','开发','["文档","前端"]','public',0,0,0),
('seed-cf','Cloudflare Docs','https://developers.cloudflare.com/','查阅 DNS、Workers 与部署指南。','开发','["文档","云服务"]','public',0,0,0),
('seed-wiki','维基百科','https://zh.wikipedia.org/','从一个词条出发，了解更多背景。','阅读','["百科","知识"]','public',1,0,0),
('seed-archive','Internet Archive','https://archive.org/','寻找历史网页、公共档案和数字馆藏。','阅读','["档案","知识"]','public',0,0,0),
('seed-osm','OpenStreetMap','https://www.openstreetmap.org/','用开放地图查地点、街道和路线。','工具','["地图","开源"]','public',0,0,0),
('seed-excalidraw','Excalidraw','https://excalidraw.com/','随手画流程图、草图和白板笔记。','工具','["绘图","协作"]','public',1,0,0);
INSERT INTO d1_migrations (name) VALUES ('0001_initial.sql');

-- 0002_catalog_tools.sql
ALTER TABLE bookmarks ADD COLUMN private_note TEXT NOT NULL DEFAULT '';
ALTER TABLE bookmarks ADD COLUMN alternate_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(alternate_json));
ALTER TABLE bookmarks ADD COLUMN card_size TEXT NOT NULL DEFAULT 'normal' CHECK(card_size IN ('compact','normal','featured'));
ALTER TABLE bookmarks ADD COLUMN display_order INTEGER NOT NULL DEFAULT 0;
CREATE INDEX bookmark_order ON bookmarks(group_name, pinned, display_order, title COLLATE NOCASE, id);
CREATE INDEX bookmark_import_url ON bookmarks(url);
INSERT INTO d1_migrations (name) VALUES ('0002_catalog_tools.sql');

-- 0003_oidc.sql
CREATE TABLE oidc_transactions (
  state_digest TEXT PRIMARY KEY NOT NULL,
  verifier TEXT NOT NULL,
  nonce TEXT NOT NULL,
  origin TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX oidc_transactions_expiry ON oidc_transactions(expires_at);
INSERT INTO d1_migrations (name) VALUES ('0003_oidc.sql');

-- 0004_oidc_guard.sql
CREATE TABLE oidc_verified_origins (
  configuration_digest TEXT PRIMARY KEY NOT NULL,
  verified_at INTEGER NOT NULL
);
INSERT INTO d1_migrations (name) VALUES ('0004_oidc_guard.sql');

-- 0005_dashboard_rate.sql
CREATE TABLE login_rate_limits (
  bucket TEXT NOT NULL,
  window INTEGER NOT NULL,
  hits INTEGER NOT NULL,
  PRIMARY KEY (bucket, window)
);
CREATE INDEX login_rate_expiry ON login_rate_limits(window);
INSERT INTO d1_migrations (name) VALUES ('0005_dashboard_rate.sql');

-- 0006_runtime_settings.sql
CREATE TABLE runtime_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL DEFAULT 0,
  oidc_generation INTEGER NOT NULL DEFAULT 0,
  overrides TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(overrides) AND json_type(overrides) = 'object')
);
INSERT INTO runtime_settings (id) VALUES (1);

CREATE TRIGGER clear_oidc_verification_after_settings_change
AFTER UPDATE OF oidc_generation ON runtime_settings
WHEN OLD.oidc_generation <> NEW.oidc_generation
BEGIN
  DELETE FROM oidc_verified_origins;
  DELETE FROM oidc_transactions;
END;
INSERT INTO d1_migrations (name) VALUES ('0006_runtime_settings.sql');

-- 0007_shared_groups_and_inbox.sql
ALTER TABLE sessions ADD COLUMN viewer_sub TEXT;
ALTER TABLE sessions ADD COLUMN viewer_groups TEXT;
CREATE TABLE group_grants (
  provider TEXT NOT NULL,
  group_name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('sub','group')),
  value TEXT NOT NULL,
  PRIMARY KEY(provider, group_name, kind, value)
);
CREATE INDEX group_grants_identity ON group_grants(provider, kind, value, group_name);
CREATE TABLE read_later (
  id TEXT PRIMARY KEY NOT NULL,
  url TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX read_later_newest ON read_later(created_at DESC);
INSERT INTO d1_migrations (name) VALUES ('0007_shared_groups_and_inbox.sql');

-- 0008_link_indicators.sql
ALTER TABLE bookmarks ADD COLUMN check_enabled INTEGER NOT NULL DEFAULT 0 CHECK(check_enabled IN (0,1));
CREATE INDEX bookmarks_check_enabled ON bookmarks(id) WHERE check_enabled=1;
CREATE TABLE bookmark_health (
  bookmark_id TEXT PRIMARY KEY,
  target TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('up','down','unknown')),
  checked_at INTEGER NOT NULL,
  FOREIGN KEY(bookmark_id) REFERENCES bookmarks(id) ON DELETE CASCADE
);
CREATE TABLE favicon_cache (
  origin TEXT PRIMARY KEY,
  mime TEXT,
  bytes BLOB,
  checked_at INTEGER NOT NULL
);
INSERT INTO d1_migrations (name) VALUES ('0008_link_indicators.sql');

-- 0009_manual_order.sql
-- Keep the order shown before this release, including pins, when switching to a
-- single manually ordered sequence for each group.
WITH previous AS MATERIALIZED (
  SELECT id, row_number() OVER (
    PARTITION BY group_name ORDER BY pinned DESC,display_order,title COLLATE NOCASE,id
  )*10 AS position FROM bookmarks
)
UPDATE bookmarks SET display_order=(SELECT position FROM previous WHERE previous.id=bookmarks.id);
CREATE INDEX bookmark_manual_order ON bookmarks(group_name COLLATE NOCASE,display_order,title COLLATE NOCASE,id);
INSERT INTO d1_migrations (name) VALUES ('0009_manual_order.sql');

-- 0010_weekly_link_audit.sql
CREATE TABLE weekly_link_audit(
  bookmark_id TEXT PRIMARY KEY,
  target TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('up','down','unknown','unsupported')),
  checked_at INTEGER NOT NULL,
  FOREIGN KEY(bookmark_id) REFERENCES bookmarks(id) ON DELETE CASCADE
);
INSERT INTO d1_migrations (name) VALUES ('0010_weekly_link_audit.sql');
