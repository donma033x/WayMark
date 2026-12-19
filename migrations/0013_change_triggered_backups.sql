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
