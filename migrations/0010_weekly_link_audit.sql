CREATE TABLE weekly_link_audit(
  bookmark_id TEXT PRIMARY KEY,
  target TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('up','down','unknown','unsupported')),
  checked_at INTEGER NOT NULL,
  FOREIGN KEY(bookmark_id) REFERENCES bookmarks(id) ON DELETE CASCADE
);
