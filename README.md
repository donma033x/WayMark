# 路标 Waymark

一个运行在 Cloudflare Workers + D1 上的中文书签导航。访客只能收到公开记录；管理员登录后可查看私密记录、直接添加或编辑、分组、贴标签、置顶和删除。自带 7 条通用公开书签，没有任何预置私密书签。

## 本地检查

需要 Node.js 22。项目没有前端构建框架，Wrangler 提供实际 Worker 与 D1 的本地运行环境。

```sh
npm ci
npx playwright install chromium
npm test
npm run build
npm run db:local
npm run dev
```

`npm test` 使用单独的临时 D1 数据库和测试凭据，不需要 Cloudflare 登录，不连接线上数据库。可设置 `WAYMARK_SHOTS=/绝对路径` 输出桌面、手机、私密区和编辑器截图。运行本地开发服务时，默认访客模式可用；如需本地管理，请按下方方法在本机生成独立的 `ADMIN_VERIFIER` 并仅存进未被跟踪的 `.dev.vars`（变量名 `ADMIN_VERIFIER`，不用生产密码）。

## 在你自己的 Cloudflare 账户长期部署

在目标 Cloudflare 账户中保持 Workers Free 方案；无需购买产品。可在自己的已登录终端运行下面的命令。不要把 Cloudflare API token 或管理密码发到聊天里。团队操作用已授权的目标账户和足够、但不多余的权限；不要复用 DNS 证书签发 token。

1. 授权 Wrangler，核对账户。若有多个账户，用 `CLOUDFLARE_ACCOUNT_ID` 指定已确认的目标账户。避免在错误账户内创建资源。

   ```sh
   npx wrangler login
   npx wrangler whoami
   npx wrangler d1 list
   ```

2. 创建专用数据库（若已存在同名的本项目数据库，先核对再复用）。把返回的 `database_id` 填入 `wrangler.jsonc`，替换全零占位符；不要填其他应用的数据库 ID。

   ```sh
   npx wrangler d1 create waymark
   npm run db:remote
   ```

3. 部署 Worker 到 `workers.dev`（确保目标账户已启用其 `workers.dev` 子域）。该地址以命令输出为准。首次部署时尚未设置管理密钥，登录接口会关闭；公开页仍可用。

   ```sh
   npx wrangler deploy
   ```

4. 用密码管理器生成并保存至少 24 位的随机**站点管理密码**。只能用随机密码，不要用短密码或复用 Cloudflare 账户密码。以下命令以不回显的方式读取并转换密码，只把加盐校验值写入 Cloudflare Worker Secret。不要放进配置、日志、shell 参数或仓库。请在 Bash 里运行，确保未启用 `set -x`。

   ```bash
   set +x
   set -o pipefail
   IFS= read -r -s -p '路标随机管理密码: ' WAYMARK_PASSWORD
   printf '\n'
   WAYMARK_VERIFIER_FILE=$(mktemp)
   if [ -n "$WAYMARK_VERIFIER_FILE" ] && (printf '%s' "$WAYMARK_PASSWORD" | node scripts/set-admin.mjs > "$WAYMARK_VERIFIER_FILE"); then
     npx wrangler secret put ADMIN_VERIFIER < "$WAYMARK_VERIFIER_FILE"
   fi
   unset WAYMARK_PASSWORD
   if [ -n "$WAYMARK_VERIFIER_FILE" ]; then rm -f -- "$WAYMARK_VERIFIER_FILE"; fi
   unset WAYMARK_VERIFIER_FILE
   ```

   需要轮换时重新执行第 4 步。覆盖校验值后，旧登录会话立即失效，密码请保管在自己的密码管理器内。建议先开一个无痕窗口验证旧会话和旧密码均不可用，再保留新密码。公开默认数据仍然可访问。更换访问域名后，需要重新登录。

5. 用返回的线上地址验证：无痕打开首页应有 7 个公开站点；以管理密码登录，添加一条无敏感信息的私密验收书签。另开无痕窗口，检查页面和 `/api/bookmarks` 都看不到它的标题、域名、分组和标签。再验证登录后的编辑、删除和退出。在公开条目改为私密前，请注意以往已公开的数据不能从访客保存的副本撤回。

6. 如需绑定 `nav.example.com`，先在 Cloudflare 控制台核对是精确记录还是已有通配记录，不要改动通配 DNS 或别人的记录。从 Worker 的 Settings → Domains & Routes 添加 Custom Domain；Cloudflare 签发证书后，再测无痕首页和登录。若已有精确 CNAME、原有业务、证书或绑定冲突，保留已验证的 `workers.dev` 地址，不覆盖现有记录。自定义域确认后可在 `wrangler.jsonc` 加入 `routes: [{"pattern":"nav.example.com","custom_domain":true}]`，把 `workers_dev` 设为 `false` 并重部署，避免两个公开入口。移走自定义域前先确认 `workers.dev` 入口已恢复。

D1 与 Worker 分开保留。回滚时在 Cloudflare 的 Deployments 里回滚 Worker 版本，不删除数据库。迁移脚本不要重复手动执行；使用已跟踪的 Wrangler D1 migrations。目录上限为 1,000 条和 450 KB 的书签字段数据，以保证完整备份也能导入。自定义域指向的是这个 Worker，不依赖你的服务器。可独立配置 OIDC 单点登录，不启用也不影响密码登录。管理是单账户，不自动创建其他用户。临时 Cloudflare 账户会在未认领时自动删除，不能当成长期站点，也不要往里面放真正的私密书签。

## 可选：OIDC 单点登录

不需要改变应用代码。只有配置完整、请求来自明确允许的 HTTPS 站点时，登录窗口才显示「SSO 登录」。可以换成自定义文案，不限定使用 Casdoor。用路标密码登录默认保留，不依赖单点登录。请只给路标使用自己的 OIDC 客户端，不复用其它站点的客户端。

### 在 Casdoor 注册应用时

| 设置 | 值 |
| --- | --- |
| Name / 显示名 | `waymark` / `路标 Waymark` |
| Organization | 选择路标管理员自己的 Casdoor 账号确实所在的组织，不默认用某个组织 |
| 客户端类型、认证 | Web 服务端机密客户端，Authorization Code，PKCE `S256`，token endpoint `client_secret_post` |
| Token | 采用 RS256 的证书签发 ID token；Casdoor 可用默认 JWT，不要通过自定义映射删除标准声明 |
| Scope | `openid`，不需要 `profile`、`email`、`offline_access` |
| Redirect URLs | `https://nav.example.com/auth/oidc/callback`；若先以长期 `workers.dev` 地址验收，再加上 `https://waymark.YOUR-SUBDOMAIN.workers.dev/auth/oidc/callback`。只登记实际要用的完整 URL，不用通配和临时预览地址。 |
| Owner Subject | 管理员自己的 Casdoor 用户 ID，即该用户 ID token 的不透明 `sub`。用现有管理途径从用户详情确认 ID 或在可信的已验证登录流程中核对；不是用户名或邮箱。不要把 ID token 发到聊天里。 |

### 配置 Worker

在现有 `wrangler.jsonc` 增加 `vars` 对象，放以下非密钥配置（用真实值替换说明文字；不要把 secret 放进去）：

```json
{
  "OIDC_ISSUER": "https://auth.example.com",
  "OIDC_CASDOOR_APP": "waymark",
  "OIDC_SIGNING_ALG": "RS256",
  "OIDC_TOKEN_AUTH_METHOD": "client_secret_post",
  "OIDC_LABEL": "SSO 登录",
  "PASSWORD_LOGIN_DISABLED": "false",
  "OIDC_CLIENT_ID": "填路标自己的客户端ID",
  "OIDC_OWNER_SUB": "填管理员的Casdoor用户ID",
  "OIDC_REDIRECT_ORIGINS": "https://nav.example.com"
}
```

`OIDC_REDIRECT_ORIGINS` 可以写逗号分隔的两个已登记源，但不能含路径、通配符或未验证的域名。初期只填实际生效的 `workers.dev` 源并登记它的完整回调。域名切换时先在 Casdoor 登记新的完整回调，再修改 Worker 允许源；针对新域名重新登录。`OIDC_CASDOOR_APP` 对应 Casdoor 的应用专属 discovery；仅当应用明确使用实例默认签发证书时，可留空使用全局 discovery。新建或升级时应用迁移 `npm run db:remote`，在 Wrangler 首次部署后单独用 `npx wrangler secret put OIDC_CLIENT_SECRET` 安全填入客户端密钥。已有 `ADMIN_VERIFIER` 可以独立保留；不要发任何站点密码或 Client Secret 到聊天、提交到仓库或放到公开配置。对于其它 OIDC 服务，配置其准确 issuer（可包含路径、不含末尾斜杠），删除 `OIDC_CASDOOR_APP`，指定 `client_secret_post` 或 `client_secret_basic`，并按服务端的 discovery 选择签名算法。目前要求授权、交换令牌和取公钥端点与 issuer 同源，支持标准 Authorization Code + S256 PKCE。`OIDC_LABEL` 留空默认「SSO 登录」。

用户从当前允许的域名点击登录，Casdoor 只回到同一个入口的 `/auth/oidc/callback`。服务端验证一次性 state、PKCE、nonce、签名、签发方和客户端，只有 `sub` 精确匹配的管理员可以读私密书签及修改目录。其它已经登录 Casdoor 的账号也不能取得路标管理权限。浏览器只有本站 session cookie，OIDC access token/refresh token 不留存。选择退出只结束路标自己的会话，不退出 Casdoor 也不影响其它应用；更新客户端密钥、管理员 subject 或撤掉该站点的允许源会废止该配置相应的路标 SSO 会话。生产使用 HTTPS；测试中的本机 HTTP 仅在两个服务都用回环地址且显式启用测试开关时才能运行，不要在生产添加这一开关。

**只用 SSO**：将 `PASSWORD_LOGIN_DISABLED` 设为字符串 `"true"`。在当前域名和当前 OIDC 配置完成至少一次管理员 SSO 登录之前，系统保留已配置的密码备用入口，避免配置错误就将自己锁在外面。通过验证后，界面不显示密码入口，服务端也不接受密码登录，旧的密码会话在关闭期间不可用。请保留 `ADMIN_VERIFIER` 密钥：如果身份服务后来不可用，可以将开关改回 `"false"` 再发布以恢复备用登录。新域名或新客户端密钥需要重新验证。

真实上线验收：先在无痕窗口确认访客看不到私密数据，然后用管理员账号经过 Casdoor 登录，确认看到既有管理功能，另用未授权的 Casdoor 账号确认拿不到管理会话。最后验证退出与备用密码。当前自动化验收使用独立的模拟 OIDC 服务签发 RS256 ID token，并未修改或连接 正式 Casdoor 应用来登录。

## 目录管理

- 点击「管理」可排序、导出与导入。电脑拖卡片到同类（同置顶状态）的目标卡片之前，或拖到目标分组标题放到该分组末尾；手机和键盘可以点「移动」后上下调顺序或换分组。移动不改变公开/私密或置顶状态。
- 搜索会优先匹配标题与标签。`/` 聚焦，方向键选择，回车打开，`Esc` 清空。搜索只筛选当前可见的数据，不调用外部搜索引擎。
- 卡片支持紧凑、标准和宽卡。可为公开卡片保存仅登录可读的私密备注，以及家中、VPN、其他三种可选的备用地址。访客只收到主地址。当前访问可手动选择备用类型，也可以逐卡选择；不扫描内网，不代理，也不向其他站点发送备注或网址。
- 「导出公开书签」是默认分享方式。完整备份含私密记录、备注和备用地址，无服务器凭据；请仅私下保管。路标支持自己的版本 1 JSON，不直接解析 Sun-Panel ZIP。导入默认私密、先预览，网址重复时跳过、不覆盖；若想恢复公开状态，需明确勾选并确认。备份中有公开记录不代表导入以后一定要公开。

## 外观主题

点右上角的外观按钮，选「松林」（原有默认主题）或「曙光」，再独立选择系统、浅色或深色。卡片按压、筛选胶囊、搜索聚焦、主题过渡和加载骨架提供轻微反馈。可在外观面板打开「减少动画」，也会自动遵循系统的 `prefers-reduced-motion`。选择只保存在当前浏览器，不写入账号或数据库。

自建站点可以扩展主题，无需改 Worker、D1、页面组件或安全策略：

1. 在 `public/themes/` 新建 CSS，以 `[data-theme-pack="你的主题ID"]` 设定语义变量。可从 `forest.css` 看基础 token：页面/表面、文字/边框、交互强调色、书签卡片、焦点、圆角、阴影，以及五组缩略图色。用 `[data-theme="dark"]` 和系统深色媒体查询再覆盖一套 token。
2. 在 `public/index.html` 加载该 CSS；在 `public/themes/registry.js` 加一条 `{id, name, description, hero}`。`hero` 建议填 `public` 下的本地图片路径，例如 `/orbit.svg`。更改第一个主题可改新访客默认值；已保存的有效选择仍保留。
3. 检查 320 px、390 px 和桌面宽度，验证键盘选择、浅/深色对比度、标记可读性与减少动画设置。主题只改外观，不改变链接可见范围。

[DawnUI 组件合集](https://dawnuix.vercel.app/components/) 可作为后续挑选交互的参考，例如分类胶囊、菜单与导航、按钮、搜索聚焦和骨架加载。Waymark 的「曙光」借鉴其黑白视觉、克制的暖色点缀和清晰的选择态，CSS、交互与图案均重新编写，没有引入 DawnUI 源码或素材。[DawnUI 许可证](https://github.com/csuyincs-creator/dawnui/blob/main/LICENSE.md) 为 PolyForm Noncommercial 1.0.0；如需直接复用原组件，须先核对非商业用途和保留许可声明等条件，商业用途应先取得作者授权。

## 参考

- [WebStack](https://github.com/WebStackPage/WebstackPage.github.io)：以分组和卡片作为目录主线。
- [OneNav](https://github.com/helloxz/onenav) / [作者使用指南](https://en.xiaoz.org/post/16772)：搜索、私密书签、登录后的在线管理。
- [Van Nav](https://github.com/Mereithhh/van-nav)：搜索优先的简洁主题、分类入口和明暗切换。
- [Cloudflare Workers 价格与限额](https://developers.cloudflare.com/workers/platform/pricing/) / [D1 价格与限额](https://developers.cloudflare.com/d1/platform/pricing/) / [自定义域](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)。

[GitHub · donma033x](https://github.com/donma033x)
