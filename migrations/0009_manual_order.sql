-- Keep the order shown before this release, including pins, when switching to a
-- single manually ordered sequence for each group.
WITH previous AS MATERIALIZED (
  SELECT id, row_number() OVER (
    PARTITION BY group_name ORDER BY pinned DESC,display_order,title COLLATE NOCASE,id
  )*10 AS position FROM bookmarks
)
UPDATE bookmarks SET display_order=(SELECT position FROM previous WHERE previous.id=bookmarks.id);
CREATE INDEX bookmark_manual_order ON bookmarks(group_name COLLATE NOCASE,display_order,title COLLATE NOCASE,id);
