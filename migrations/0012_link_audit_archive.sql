-- Derived catalog metadata; existing audit history and bookmark rows stay intact.
ALTER TABLE weekly_link_audit ADD COLUMN archive_url TEXT;
CREATE TRIGGER clear_link_archive_on_bookmark_change
AFTER UPDATE OF url,visibility ON bookmarks
WHEN OLD.url<>NEW.url OR OLD.visibility<>NEW.visibility
BEGIN
  UPDATE weekly_link_audit SET archive_url=NULL WHERE bookmark_id=NEW.id;
END;
