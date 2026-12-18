# 其它部署方法

第一次部署时，推荐先试 [Deploy to Cloudflare](../README.md#部署到-cloudflare)：不用装开发工具。以下方法分别适合跟随现有仓库、在网页里粘贴代码、自己用终端部署。

## 连接现有 GitHub 仓库

1. 在 Cloudflare 的 **D1** 页面创建一个名为 `waymark` 的数据库。如果已经有这个项目专用的库，不用再建。库用了别的名字，就先把仓库 `wrangler.jsonc` 中 `DB` 的 `database_name` 改成那个名字。
2. 在 **Workers & Pages → Create application** 选 **Import a repository**，选你的仓库。Worker 名称填 `waymark`，与配置保持一致。生产分支选 `main`，根目录用仓库根目录，不需要框架预设。构建命令可以留空，部署命令填 `npm run deploy`。不要把其他分支的预览部署接到这个正式数据库。
3. 点 Deploy。打开构建日志确认部署成功，再到 [第一次登录](../README.md#第一次登录) 设置密码。以后推送到 `main` 就会自动部署。

点击 README 的按钮是另一条路：Cloudflare 会建立一份新仓库、创建并绑定 D1。若设置页没有自动填部署命令，同样请填 `npm run deploy`。部署命令会先为 `DB` 应用尚未执行的迁移，再发布 Worker。普通 Workers Builds 的默认令牌权限列表没有 D1；如果构建日志显示没有数据库权限，在 **Settings → Build** 为构建选择一个只限目标账号、带 **Workers Scripts: Edit** 与 **D1: Edit** 的 Cloudflare 用户 API token。不要把它放进仓库。绑定后的数据库不会随每次更新重建。

## 手动粘贴单文件

不需要 GitHub 授权、Node.js 或命令行。代码已经打成一个文件，主题、脚本和图片都在里面，但书签数据仍需要 D1。

1. 在 Cloudflare 的 **D1** 中新建空库 **`waymark`**。打开这个库的 **Console**，把 [初始化 SQL](../dist/waymark-d1.sql) 的原始文本粘进去运行。如果页面一次只收一条，就按文件顺序逐条运行，有报错就先停。最后运行 `SELECT COUNT(*) FROM bookmarks;`，新库应返回 `7`。这份 SQL 只给新库用，不要在已有书签的库里重跑。
2. 进入 **Workers & Pages → Create application**，选 **Hello World** 创建 Worker。打开它的 **Bindings → Add binding → D1 database**，变量名填大写 **`DB`**，数据库选刚才的 `waymark`。
3. 点 Worker 的 **Edit code**。打开 [单文件 Worker](../dist/waymark-single-file.js)，点 **Raw** 或下载原始文件。复制整个文件，用它替换编辑器里现有的代码，点 **Deploy**。不用上传其它文件，也不要把 SQL 粘到代码编辑器里。
4. 打开 Cloudflare 给的 `workers.dev` 地址。能看到公开书签后，再按 [第一次登录](../README.md#第一次登录) 设置管理密码。

这种方式不会随 Git 更新。以后换新脚本前先备份；如果新版本包含数据库迁移，只执行尚未执行的迁移，不要重新初始化。

从已有书签和 SSO 设置的版本升级时，先在同一个 D1 库执行尚未执行的迁移（包括 [0006_runtime_settings.sql](../migrations/0006_runtime_settings.sql)，启用站点内的登录设置），再替换 Worker 脚本。`CREATE TRIGGER … END;` 是一条完整语句，不要拆开。如果这个现有库已由 Wrangler 或初始化 SQL 记录迁移，手工成功应用 `0006` 后也要把 `0006_runtime_settings.sql` 记入 `d1_migrations`，避免日后重跑。用 `npm run deploy` 升级时会自动迁移并记账，不用手工执行。

## Wrangler 部署

下载并解压仓库，安装 [Node.js 22 或更新的 LTS 版本](https://nodejs.org/en/download)。在包含 `README.md` 的目录打开终端，依次运行：

```sh
npm ci
npx wrangler login
npx wrangler d1 create waymark --no-update-config
npm run deploy
```

第二条命令会打开浏览器。登录你的 Cloudflare 账户后回到终端；有多个账号时用 `npx wrangler whoami` 核对。若已有这个站点专用的 `waymark` 数据库，就跳过创建。库名不同先更新 `wrangler.jsonc` 中 `DB` 的 `database_name`。最后打开 `workers.dev` 地址，按 [第一次登录](../README.md#第一次登录) 设置密码。升级时保留原数据库，执行 `npm run deploy`。

有自定义域名，可以到 Worker 的 **Settings → Domains & Routes → Add → Custom Domain** 添加，已经被其它服务使用的地址不要覆盖。

### 安装到主屏幕

在页脚点击「添加到主屏幕」，或使用系统浏览器菜单。Chrome/Edge 由浏览器提供安装入口；iPhone/iPad 在 Safari 分享菜单选择「添加到主屏幕」。安装后打开同一 HTTPS 站点，仍需联网。路标不使用 Service Worker 缓存书签、登录响应或私密数据。

### 浏览器书签与自动选址

在 Chrome、Edge、Firefox、Safari 或旧版 IE 中导出书签 HTML，再到路标「管理」选择该文件、目标分组和私密/公开。浏览器的文件夹会展开到一个分组，预览会统计重复项，以及跳过的非 HTTP(S) 链接、订阅和分隔线。Safari 的 plist/webarchive、Firefox 的 JSON 备份与 IE 的单个 .url 文件不是书签 HTML，请先换成浏览器的 HTML 导出。已有书签不会被覆盖，公开导入需再次确认。

管理者默认使用自动选址：优先选与打开路标时同一主机名的备用网址；其次用当前入口识别家中 (RFC 1918、`.local`、`.lan`、`.home.arpa` 等) 或 VPN (Tailscale 的 `*.ts.net`、100.64.0.0/10 或 `.vpn`)；其他入口或没有对应备用网址时仍用主地址。不使用 IP 定位、Referer 或网络探测。通过同一个公网域名访问路标时，无法判断你是否在家或开启了 VPN。可在「管理」中覆盖本页的选择，也可在卡片上手动打开任一地址；访客没有备用网址权限。

### 稍后读

管理者登录后可在「稍后读」直接粘贴临时链接，点「加入稍后读」保存，读完点「已读删除」。稍后读存在同一 D1 的独立收件箱，不出现在目录、群组或常规导出中，最多 200 条，重复链接不会重复添加。

### 网站图标和在线状态

每 15 分钟从公开书签的 HTTPS 主站分批获取图标，每批最多 3 个。读取页面声明的普通、快捷方式、Apple Touch、遮罩图标及 Web App Manifest；优先尝试普通 SVG 和不小于 64 像素的 PNG，找不到可用声明再试 `/favicon.ico`。使用浏览器 User-Agent，允许有限的 HTTPS 跳转及明确声明的公网 CDN 图标，不发 Cookie 或 Referer。响应最长约 6.5 秒，图标最大 32 KiB；支持静态 SVG、PNG、ICO、WebP（也保留 JPEG、GIF），不加载内嵌 `data:` 图标或执行网页脚本。图标存入同一 D1，浏览器只读路标自己的缓存，不直接请求收藏站或第三方。私密书签、尚未缓存或图标抓不到的站点继续使用首字母。常规任务只查没有图标的站点，抓取失败约 2 天再试。已有图标至少隔一周才会再检查（独立的每小时任务只挑到期项，分批处理）；没变化不换图标，抓不到也保留原图标。管理员可以在编辑已保存的公开书签时点「刷新图标」，无需等定时任务。

在线检查默认关闭，最多 18 条。开启并保存时立即尝试检查，之后每 15 分钟分批重查（每批最多 8 条）。检查公网 HTTPS 主地址，不含查询参数及片段，不跟随重定向，也不发 Cookie 或令牌。先发 HEAD；站点不支持时，发最多请求一个字节的 GET，收到响应头就停止读取。正常、重定向及 401/403 表示服务端有响应。连接失败或其他错误状态显示「无法访问」；尚未获得结果显示「待确认」，公网 DNS 未通过或服务限流等无法判定的情况显示「无法确认」。这是从 Cloudflare 的视角检测，不代表用户设备必然能访问。私密书签同样可主动开启，但检查结果只对管理员可见。不要开启带私密路径、一次性链接或凭据的 HTTPS 地址；内网、IP、非标准端口、DNS 不公开等场景不支持。公网 DNS 检查使用 Cloudflare 自身的解析服务。

Git 部署会用 `wrangler.jsonc` 设置定时触发；只粘贴 JS 的部署还需在 Worker 的触发器设置中手动添加 `*/15 * * * *` 和 `7 * * * *`（UTC），并事先应用对应的增量 D1 迁移。没配置触发器时，字母回退和书签功能不受影响，启用的在线检查会显示「待确认」。

### 首页加载

首页由 Worker 返回，第一批书签在 HTML 中即可显示。HTML 只包含公开书签且不进入共享缓存；登录后，浏览器通过不缓存的同源接口按权限读取私密书签。较大的目录先显示 72 张卡片，可点「显示更多」；搜索和筛选始终查整个已加载目录。超大的初始数据会回退到同源 JSON 接口，页面仍先显示一部分书签。CSS/JS 沿用 Cloudflare 的压缩和缓存验证。

### 从手机分享或从浏览器收藏

在支持 Web Share Target 的 Android Chrome 中安装路标，在其他应用选「分享 → 路标」，然后确认加入稍后读。未登录时点「登录后保存」，登录后会完成这次保存。该功能要联网；iPhone/iPad 的 Safari 不能把这个 PWA 注册为系统分享目标，可复制网址到「稍后读」。手机分享不把网址传进 SSO 跳转，取消不会写入。已安装但没有出现分享目标的旧版本，可重新安装 PWA。

Chrome/Edge：下载本项目，在 `chrome://extensions` 或 `edge://extensions` 开启开发者模式，选择「加载已解压的扩展程序」并打开 `extension/`。点击扩展图标或按 `Alt+Shift+Y`，首次填写**你自己的**路标 HTTPS 首页地址，再选「稍后读」或「书签」。后者会打开表单，默认私密，需选分组确认。装好 1.1.0 之后，也可以在网页上右键点「存到路标」，直接打开书签表单。首次使用会先让你填写自己的路标网址。已加载旧版的用户需要替换扩展文件并在扩展页重新加载。扩展只在主动操作时读取当前页面，不读取 Cookie，不授予跨站权限；不提供商店版。Firefox 的 MV3 兼容性未实测。

### 死链巡检

在「管理 → 死链巡检」查看无法访问或无法确认的书签。巡检不要求单独打开在线检查开关，公开和私密书签都覆盖，但只检查符合规则的公网 HTTPS 主地址，不带查询参数或片段，不跟随跳转。报告只给管理者，访客不会发起任何探测。每小时分批最多 8 条，每条约一周检查一次；持有 1,000 条书签时首轮最多约 5 天多。自助部署时另加 `17 * * * *`（UTC）定时触发器。内网、非 HTTPS 或非标准端口等无法从公网安全检测的书签记作「不支持」。

### 每日异地备份

默认关闭。配置仓库、公钥和专用令牌后，可启动 [每日加密备份](backup.md) 并在新数据库中演练恢复。
