# 路标 WayMark

路标是一个可以放在 Cloudflare 上的个人网址导航。把常用网站存成卡片，下次按分组、标签或关键词找。公开书签谁都能看，私密书签只有你登录后能看。

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https%3A%2F%2Fgithub.com%2Fdonma033x%2FWayMark)

## 打开之后怎么用

- **加书签**：点右上角「登录」，再点「添加书签」。填名称和网址，分组可以选已有的，也可以直接输一个新名字。标签用逗号分开。新书签默认私密，想给别人看再改成公开。
- **找书签**：点分组或标签，也可以直接搜站名、网址或标签。电脑上按 `/` 能跳到搜索框。
- **整理和备份**：点「管理」可以排序、导入和导出。电脑和手机都可以拖卡片手柄到同组任一卡片前后，也可点「移动」。勾选置顶会先移到组首，之后仍可自由拖动；访客看到保存的公开书签顺序。分享时选「导出公开书签」；「下载完整备份」也会带上私密内容，只留给自己。
- **换外观**：点右上角的调色盘，在「松林」和「曙光」之间切换。也可以选浅色、深色或跟随系统，或者打开「减少动画」。设置只保存在这台设备的浏览器里。

## 部署到 Cloudflare

**第一次用，点上面的 Deploy to Cloudflare。** 登录 Cloudflare，授权 GitHub，选好部署账号和仓库名，然后点 Deploy。Cloudflare 会在你的 GitHub 帐号里建一个副本，给站点绑定存书签的 D1 数据库，并部署到 `workers.dev`。不需要装 Node.js、开终端或买域名；在 Cloudflare 里选免费方案即可。

- **以后怎么更新？** 你自己仓库的 `main` 一有新代码，Cloudflare 就会重新部署。如果连接的是副本，原仓库的更新不会自动同步到副本；如果直接连接的是原仓库，推送到原仓库的 `main` 就会触发部署。
- **仓库已经在你账号里？** 不必用按钮再建一份。用 [连接现有仓库](docs/deploy.md#连接现有-github-仓库)，以后推送 `main` 一样会自动部署。
- **不想授权 GitHub？** 用 [手动粘贴单文件](docs/deploy.md#手动粘贴单文件)。全程在网页里操作，但要手动建数据库、粘贴两份文件，之后也不会自动更新。
- **习惯用命令行？** 看 [Wrangler 部署](docs/deploy.md#wrangler-部署)。

### 第一次登录

1. 打开部署好的网站，在网址后面加 `/prepare-admin`。用密码管理器生成并保存一个至少 24 位的随机管理密码，把它填进去，再点「生成校验值」。密码只在你当前的浏览器里计算，不会上传。
2. 在 Cloudflare 打开这个 Worker 的 **Settings → Variables and Secrets**，添加一项 **Secret**，名字是 `ADMIN_VERIFIER`。填入上一步生成的**校验值**，不要填密码。保存并部署。
3. 回到网站首页，点「登录」，使用你保存的**原密码**。可以先加一条没有真实隐私的私密书签，再开无痕窗口确认它看不到。

### 可选：单点登录

已经有 Casdoor 或其他 OIDC 登录服务，可以让路标用现有账号登录。没有就继续用上面的密码，不必额外搭一套。需要时看[单点登录设置](docs/oidc.md)，里面有回调地址和登录按钮文案的设置方法。如果浏览器可登录但 Worker 被 CDN 重定向，可用 `OIDC_INTERNAL_BASE` 单独配置服务端地址，或设置 [discovery 的备用端点](docs/oidc.md#worker-无法访问公开登录服务时可选)。浏览器跳转及 ID token 的 `iss` 校验仍使用公开 `OIDC_ISSUER`。

登录路标后，打开 **管理 → 登录与 SSO 设置**，可以修改 SSO 的签发方、内部基址、客户端、管理员 `sub`、按钮文字、备用端点，以及下面的密码登录选项。保存后即时生效，无需重新部署。每项都显示来自页面设置还是环境默认；页面设置优先，选「改用环境默认」即可撤销该项覆盖。升级后如果没在页面保存设置，原有环境变量照常生效。

客户端密钥只写不读：可以替换、清空（即使环境里有密钥，也会停用 SSO）或改用环境默认，页面和 API 都不会返回密钥。通过页面保存的密钥存进 D1，与 Cloudflare 账号处在同一信任边界：能读 D1、备份或导出的人也能读取密钥。想继续使用 Worker Secret，就不要在页面覆盖这个字段。`ADMIN_VERIFIER` 只从 Worker Secret 读取，作为登录配置出错时的独立恢复入口。

密码表单有三种模式（环境变量 `PASSWORD_LOGIN_MODE` 可提供默认值）：

| 值 | 密码登录 |
| --- | --- |
| `visible`（默认） | 点「登录」即可看到密码表单。 |
| `emergency` | 平时只显示 SSO。在站点首页加 `?login=password`，再点「登录」才会出现密码表单。 |
| `off` | 完全关闭密码登录，即使加上紧急参数也不能用。 |

`emergency` 和 `off` 只有在 SSO 配置完整、且管理员用当前配置在这个站点地址（协议、域名、端口）成功通过 SSO 登录至少一次后才生效。改动页面的 SSO 设置会清除验证记录；重新完成 SSO 前，保留密码表单作为恢复入口。

可用 `PASSWORD_LOGIN_QUERY_PARAM` 自定义紧急入口的参数名。例如设为 `backup`，就用 `?backup=password`。这里的 `password` 是固定文字，不是你的密码；它只负责显示表单，不是安全措施。旧配置 `PASSWORD_LOGIN_DISABLED=true` 仍等同于 `off`，但显式设置的有效 `PASSWORD_LOGIN_MODE` 优先。若已验证的 SSO 后来失效并且密码入口不可用，见[恢复密码入口](docs/oidc.md#恢复密码入口)。

**可选：用网址里的密码直接登录。** 默认关闭。只有在确实需要时，才在管理页开启（环境默认由 `PASSWORD_URL_LOGIN_ENABLED` 提供）。以 HTTPS 打开 `https://你的站点/?key=你的管理密码`，其中密码要做 URL 编码；可用 `PASSWORD_URL_LOGIN_QUERY_PARAM` 把 `key` 改成其他名字。此选项可搭配 `visible` 或 `emergency`，`off` 生效后仍会拒绝密码登录。

至少 24 位、独立随机生成的密码足以抵抗猜测，但保护不了已泄露的密码。路标会在提交登录前从地址栏和当前历史条目移除密码，对这个页面禁用缓存，不发送 Referer，并用与表单相同的密码校验和限速。不过第一次访问的 URL 仍可能进入浏览器历史或同步、服务器或代理日志。不要把带密码的网址存成书签或发给别人；平时用密码管理器填表更安全。

## 书签改动记录

新建、编辑、移动和删除书签后，D1 的 `bookmark_change_audit` 会记录时间和实际变化的字段。记录与对应写入一起保存，删除书签后仍可查；启用前的操作不会补录。私密备注和备用网址只记字段有变，不复制其内容。日志仅供有数据库权限的维护者查看，不出现在网页、公开接口或书签导出中，也不随当前每日 Gist 书签备份发送。

## 给想改代码的人

本地预览：`npm ci`、`npm run db:local`、`npm run dev`。`npm run build:single` 生成手动粘贴用的 JS 和 SQL。跑测试前先执行 `npx playwright install chromium`，再执行 `npm test`。本地数据库和线上数据分开。

页面和样式在 `public/`，Worker 接口在 `src/`，数据库迁移在 `migrations/`，测试在 `tests/`。

### 添加主题

主题用 CSS 变量换整站外观，不用另写一套页面。比如 `--bg` 是页面底色，`--text` 是正文，`--accent` 是强调色，`--card-surface` 是卡片底色，`--focus` 是键盘焦点颜色。

1. 在 `public/themes/` 加一个 CSS 文件。参考 `forest.css`，把新颜色写在 `[data-theme-pack="slate"]` 下；深色再用 `[data-theme-pack="slate"][data-theme="dark"]` 覆盖。要让「跟随系统」也使用深色配色，在 `@media (prefers-color-scheme: dark)` 中给同一主题的 `[data-theme="auto"]` 写相同的覆盖。
2. 在 `public/index.html` 加载样式，再在 `public/themes/registry.js` 的 `themes` 中加入 `{id:'slate', name:'石板', description:'灰蓝配色', hero:'/orbit.svg'}`。`id` 要和 CSS 里的名字一致；`hero` 指向 `public/` 下的图片。列表第一项是新访客的默认主题。
3. 从右上角切到新主题。检查浅色、深色、手机和桌面，以及卡片文字和焦点是否看得清。

想找交互组件，可以先看 [DawnUI](https://dawnuix.vercel.app/components/)。「曙光」只参考了样式和交互，没有使用其源码或素材。直接使用 DawnUI 组件前请核对[非商业许可](https://github.com/csuyincs-creator/dawnui/blob/main/LICENSE.md)。

[GitHub · donma033x](https://github.com/donma033x)
