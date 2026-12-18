ALTER TABLE bookmarks ADD COLUMN private_note TEXT NOT NULL DEFAULT '';
ALTER TABLE bookmarks ADD COLUMN alternate_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(alternate_json));
ALTER TABLE bookmarks ADD COLUMN card_size TEXT NOT NULL DEFAULT 'normal' CHECK(card_size IN ('compact','normal','featured'));
ALTER TABLE bookmarks ADD COLUMN display_order INTEGER NOT NULL DEFAULT 0;
CREATE INDEX bookmark_order ON bookmarks(group_name, pinned, display_order, title COLLATE NOCASE, id);
CREATE INDEX bookmark_import_url ON bookmarks(url);
