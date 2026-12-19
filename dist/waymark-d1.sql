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

-- 0011_bookmark_change_audit.sql
-- A transactional bookmark history, including SQL writes and group reordering.
-- Keep deleted IDs in history and never copy private notes or alternate URLs.
CREATE TABLE bookmark_change_audit (
  id INTEGER PRIMARY KEY,
  bookmark_id TEXT NOT NULL,
  changed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  operation TEXT NOT NULL CHECK (operation IN ('insert','update','delete')),
  changes_json TEXT NOT NULL CHECK (json_valid(changes_json) AND json_type(changes_json)='object')
);
CREATE INDEX bookmark_change_audit_by_bookmark ON bookmark_change_audit(bookmark_id,id DESC);


CREATE TRIGGER log_bookmark_insert
AFTER INSERT ON bookmarks
BEGIN
  INSERT INTO bookmark_change_audit(bookmark_id,operation,changes_json)
  SELECT NEW.id,'insert',json_group_object(key,json(value))
  FROM json_each(json_object(
    'title',json_object('before',NULL,'after',NEW.title),
    'url',json_object('before',NULL,'after',NEW.url),
    'description',json_object('before',NULL,'after',NEW.description),
    'group_name',json_object('before',NULL,'after',NEW.group_name),
    'tags_json',json_object('before',NULL,'after',json(NEW.tags_json)),
    'visibility',json_object('before',NULL,'after',NEW.visibility),
    'pinned',json_object('before',NULL,'after',NEW.pinned),
    'card_size',json_object('before',NULL,'after',NEW.card_size),
    'display_order',json_object('before',NULL,'after',NEW.display_order),
    'check_enabled',json_object('before',NULL,'after',NEW.check_enabled),
    'private_note',CASE WHEN NEW.private_note<>'' THEN json_object('redacted',json('true')) END,
    'alternate_json',CASE WHEN json_array_length(NEW.alternate_json)>0 THEN json_object('redacted',json('true')) END
  )) WHERE value IS NOT NULL;
END;

CREATE TRIGGER log_bookmark_update
AFTER UPDATE ON bookmarks
WHEN OLD.title IS NOT NEW.title
  OR OLD.url IS NOT NEW.url
  OR OLD.description IS NOT NEW.description
  OR OLD.group_name IS NOT NEW.group_name
  OR OLD.tags_json IS NOT NEW.tags_json
  OR OLD.visibility IS NOT NEW.visibility
  OR OLD.pinned IS NOT NEW.pinned
  OR OLD.card_size IS NOT NEW.card_size
  OR OLD.display_order IS NOT NEW.display_order
  OR OLD.check_enabled IS NOT NEW.check_enabled
  OR OLD.private_note IS NOT NEW.private_note
  OR OLD.alternate_json IS NOT NEW.alternate_json
BEGIN
  INSERT INTO bookmark_change_audit(bookmark_id,operation,changes_json)
  SELECT NEW.id,'update',json_group_object(key,json(value))
  FROM json_each(json_object(
    'title',CASE WHEN OLD.title IS NOT NEW.title THEN json_object('before',OLD.title,'after',NEW.title) END,
    'url',CASE WHEN OLD.url IS NOT NEW.url THEN json_object('before',OLD.url,'after',NEW.url) END,
    'description',CASE WHEN OLD.description IS NOT NEW.description THEN json_object('before',OLD.description,'after',NEW.description) END,
    'group_name',CASE WHEN OLD.group_name IS NOT NEW.group_name THEN json_object('before',OLD.group_name,'after',NEW.group_name) END,
    'tags_json',CASE WHEN OLD.tags_json IS NOT NEW.tags_json THEN json_object('before',json(OLD.tags_json),'after',json(NEW.tags_json)) END,
    'visibility',CASE WHEN OLD.visibility IS NOT NEW.visibility THEN json_object('before',OLD.visibility,'after',NEW.visibility) END,
    'pinned',CASE WHEN OLD.pinned IS NOT NEW.pinned THEN json_object('before',OLD.pinned,'after',NEW.pinned) END,
    'card_size',CASE WHEN OLD.card_size IS NOT NEW.card_size THEN json_object('before',OLD.card_size,'after',NEW.card_size) END,
    'display_order',CASE WHEN OLD.display_order IS NOT NEW.display_order THEN json_object('before',OLD.display_order,'after',NEW.display_order) END,
    'check_enabled',CASE WHEN OLD.check_enabled IS NOT NEW.check_enabled THEN json_object('before',OLD.check_enabled,'after',NEW.check_enabled) END,
    'private_note',CASE WHEN OLD.private_note IS NOT NEW.private_note THEN json_object('redacted',json('true')) END,
    'alternate_json',CASE WHEN OLD.alternate_json IS NOT NEW.alternate_json THEN json_object('redacted',json('true')) END
  )) WHERE value IS NOT NULL;
END;

CREATE TRIGGER log_bookmark_delete
AFTER DELETE ON bookmarks
BEGIN
  INSERT INTO bookmark_change_audit(bookmark_id,operation,changes_json)
  SELECT OLD.id,'delete',json_group_object(key,json(value))
  FROM json_each(json_object(
    'title',json_object('before',OLD.title,'after',NULL),
    'url',json_object('before',OLD.url,'after',NULL),
    'description',json_object('before',OLD.description,'after',NULL),
    'group_name',json_object('before',OLD.group_name,'after',NULL),
    'tags_json',json_object('before',json(OLD.tags_json),'after',NULL),
    'visibility',json_object('before',OLD.visibility,'after',NULL),
    'pinned',json_object('before',OLD.pinned,'after',NULL),
    'card_size',json_object('before',OLD.card_size,'after',NULL),
    'display_order',json_object('before',OLD.display_order,'after',NULL),
    'check_enabled',json_object('before',OLD.check_enabled,'after',NULL),
    'private_note',CASE WHEN OLD.private_note<>'' THEN json_object('redacted',json('true')) END,
    'alternate_json',CASE WHEN json_array_length(OLD.alternate_json)>0 THEN json_object('redacted',json('true')) END
  )) WHERE value IS NOT NULL;
END;
INSERT INTO d1_migrations (name) VALUES ('0011_bookmark_change_audit.sql');

-- 0012_link_audit_archive.sql
-- Derived catalog metadata; existing audit history and bookmark rows stay intact.
ALTER TABLE weekly_link_audit ADD COLUMN archive_url TEXT;
CREATE TRIGGER clear_link_archive_on_bookmark_change
AFTER UPDATE OF url,visibility ON bookmarks
WHEN OLD.url<>NEW.url OR OLD.visibility<>NEW.visibility
BEGIN
  UPDATE weekly_link_audit SET archive_url=NULL WHERE bookmark_id=NEW.id;
END;
INSERT INTO d1_migrations (name) VALUES ('0012_link_audit_archive.sql');

-- 0013_change_triggered_backups.sql
-- Track only durable backup data, in the same transaction as each change.
-- A clean initialization preserves the last existing Gist backup without rewriting it.
CREATE TABLE backup_pending (
  id INTEGER PRIMARY KEY CHECK(id=1),
  instance_id TEXT NOT NULL,
  heartbeat_week INTEGER NOT NULL,
  pending_token TEXT,
  changed_at INTEGER,
  lease_token TEXT,
  lease_until INTEGER
);
-- Saturday 02:20 UTC is the weekly boundary; start with the current week covered.
INSERT INTO backup_pending(id,instance_id,heartbeat_week)
VALUES(1,lower(hex(randomblob(16))),CAST((unixepoch()-181200)/604800 AS INTEGER));

CREATE TRIGGER backup_dirty_bookmarks_insert
AFTER INSERT ON bookmarks
BEGIN
  UPDATE backup_pending SET pending_token=lower(hex(randomblob(16))),changed_at=unixepoch() WHERE id=1;
END;

CREATE TRIGGER backup_dirty_bookmarks_update
AFTER UPDATE ON bookmarks
WHEN OLD.id IS NOT NEW.id OR OLD.title IS NOT NEW.title OR OLD.url IS NOT NEW.url OR OLD.description IS NOT NEW.description OR OLD.group_name IS NOT NEW.group_name OR OLD.tags_json IS NOT NEW.tags_json OR OLD.visibility IS NOT NEW.visibility OR OLD.pinned IS NOT NEW.pinned OR OLD.created_at IS NOT NEW.created_at OR OLD.private_note IS NOT NEW.private_note OR OLD.alternate_json IS NOT NEW.alternate_json OR OLD.card_size IS NOT NEW.card_size OR OLD.display_order IS NOT NEW.display_order OR OLD.check_enabled IS NOT NEW.check_enabled
BEGIN
  UPDATE backup_pending SET pending_token=lower(hex(randomblob(16))),changed_at=unixepoch() WHERE id=1;
END;

CREATE TRIGGER backup_dirty_bookmarks_delete
AFTER DELETE ON bookmarks
BEGIN
  UPDATE backup_pending SET pending_token=lower(hex(randomblob(16))),changed_at=unixepoch() WHERE id=1;
END;

CREATE TRIGGER backup_dirty_group_grants_insert
AFTER INSERT ON group_grants
BEGIN
  UPDATE backup_pending SET pending_token=lower(hex(randomblob(16))),changed_at=unixepoch() WHERE id=1;
END;

CREATE TRIGGER backup_dirty_group_grants_update
AFTER UPDATE ON group_grants
WHEN OLD.provider IS NOT NEW.provider OR OLD.group_name IS NOT NEW.group_name OR OLD.kind IS NOT NEW.kind OR OLD.value IS NOT NEW.value
BEGIN
  UPDATE backup_pending SET pending_token=lower(hex(randomblob(16))),changed_at=unixepoch() WHERE id=1;
END;

CREATE TRIGGER backup_dirty_group_grants_delete
AFTER DELETE ON group_grants
BEGIN
  UPDATE backup_pending SET pending_token=lower(hex(randomblob(16))),changed_at=unixepoch() WHERE id=1;
END;

CREATE TRIGGER backup_dirty_read_later_insert
AFTER INSERT ON read_later
BEGIN
  UPDATE backup_pending SET pending_token=lower(hex(randomblob(16))),changed_at=unixepoch() WHERE id=1;
END;

CREATE TRIGGER backup_dirty_read_later_update
AFTER UPDATE ON read_later
WHEN OLD.id IS NOT NEW.id OR OLD.url IS NOT NEW.url OR OLD.title IS NOT NEW.title OR OLD.created_at IS NOT NEW.created_at
BEGIN
  UPDATE backup_pending SET pending_token=lower(hex(randomblob(16))),changed_at=unixepoch() WHERE id=1;
END;

CREATE TRIGGER backup_dirty_read_later_delete
AFTER DELETE ON read_later
BEGIN
  UPDATE backup_pending SET pending_token=lower(hex(randomblob(16))),changed_at=unixepoch() WHERE id=1;
END;

CREATE TRIGGER backup_dirty_runtime_settings_insert
AFTER INSERT ON runtime_settings
BEGIN
  UPDATE backup_pending SET pending_token=lower(hex(randomblob(16))),changed_at=unixepoch() WHERE id=1;
END;

CREATE TRIGGER backup_dirty_runtime_settings_update
AFTER UPDATE ON runtime_settings
WHEN OLD.id IS NOT NEW.id OR OLD.oidc_generation IS NOT NEW.oidc_generation OR OLD.overrides IS NOT NEW.overrides
BEGIN
  UPDATE backup_pending SET pending_token=lower(hex(randomblob(16))),changed_at=unixepoch() WHERE id=1;
END;

CREATE TRIGGER backup_dirty_runtime_settings_delete
AFTER DELETE ON runtime_settings
BEGIN
  UPDATE backup_pending SET pending_token=lower(hex(randomblob(16))),changed_at=unixepoch() WHERE id=1;
END;
INSERT INTO d1_migrations (name) VALUES ('0013_change_triggered_backups.sql');
