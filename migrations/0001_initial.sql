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
