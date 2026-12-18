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
