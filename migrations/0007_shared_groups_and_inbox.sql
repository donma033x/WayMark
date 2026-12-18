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
