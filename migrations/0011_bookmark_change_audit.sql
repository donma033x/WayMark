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
