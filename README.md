# 路标 WayMark

路标是一个可以放在 Cloudflare 上的个人网址导航。把常用网站存成卡片，下次按分组、标签或关键词找。公开书签谁都能看，私密书签只有你登录后能看。

## 打开之后怎么用

- **加书签**：点右上角「登录」，再点「添加书签」。填名称和网址，分组可以选已有的，也可以直接输一个新名字。标签用逗号分开。新书签默认私密，想给别人看再改成公开。
- **找书签**：点分组或标签，也可以直接搜站名、网址或标签。电脑上按 `/` 能跳到搜索框。
- **整理和备份**：点「管理」可以排序、导入和导出。电脑可以拖卡片，手机点「移动」。分享时选「导出公开书签」；「下载完整备份」也会带上私密内容，只留给自己。
- **换外观**：点右上角的调色盘，在「松林」和「曙光」之间切换。也可以选浅色、深色或跟随系统，或者打开「减少动画」。设置只保存在这台设备的浏览器里。

## 第一次部署到 Cloudflare

用自己的 Cloudflare 账号，选免费方案就够了。不用租服务器，也不用先买域名。

1. 安装 [Node.js 22 或更新的 LTS 版本](https://nodejs.org/en/download)。在本仓库点 **Code → Download ZIP**，解压。想用已打包的版本，可以去 [Releases](https://github.com/donma033x/WayMark/releases)。
2. 打开解压后能看到 `README.md` 的文件夹，并在这里打开终端。在 Windows，可以在文件夹地址栏输入 `cmd` 回车。依次运行：

   ```sh
   npm ci
   npx wrangler login
   ```

   第二条命令会打开浏览器。登录你的 Cloudflare 账号，按页面提示授权，再回到终端。如果你有多个 Cloudflare 账号，先运行 `npx wrangler whoami` 确认用的是哪个。
3. 运行 `npx wrangler d1 create waymark --no-update-config`。这是存书签用的数据库。命令会给你一个 `database_id`。用文本编辑器打开项目里的 `wrangler.jsonc`，把 `database_id` 后面那串全零换成返回的 ID（保留引号），然后保存。如果你已经为这个站点建过数据库，运行 `npx wrangler d1 list` 找回它的 ID，不用再建一次。
4. 回到终端，依次运行：

   ```sh
   npm run db:remote
   npx wrangler deploy
   ```

   打开终端给出的 `workers.dev` 网址。第一次会看到几条示例书签。要新增或编辑，先按下面的方法设一个管理密码。

### 设置管理密码

用密码管理器生成并保存一个 **至少 24 位的随机密码**，用字母和数字即可。不要用 Cloudflare 的登录密码。选下面对应系统的命令，按提示输入刚保存的密码；输入时屏幕上不会显示字符。

<details>
<summary>Windows</summary>

在刚才的终端输入 `powershell` 回车，再逐行运行：

```powershell
$p = Read-Host '路标管理密码' -AsSecureString
$h = [System.Net.NetworkCredential]::new('', $p).Password | node scripts/set-admin.mjs
if ($LASTEXITCODE -eq 0 -and $h) { $h | npx.cmd wrangler secret put ADMIN_VERIFIER }
Remove-Variable p,h
```

</details>

<details>
<summary>macOS / Linux</summary>

```bash
bash -c 'read -r -s -p "路标管理密码: " p; printf "\n" >&2; h=$(printf "%s" "$p" | node scripts/set-admin.mjs) || exit 1; unset p; printf "%s\n" "$h" | npx wrangler secret put ADMIN_VERIFIER'
```

</details>

运行成功后刷新网站，点「登录」即可。建议先加一条不含真实隐私的私密书签，再开无痕窗口确认它看不到。以后想换密码，重新运行本节命令就行。

有自己的域名，可以在 Cloudflare 的 Worker 页面进 **Settings → Domains & Routes → Add → Custom Domain**。如地址上已有其他服务，先保留能用的 `workers.dev` 地址，不要直接覆盖。已经跑过的站点升级时，保留原数据库 ID，重新运行上面的第 4 步。

### 可选：单点登录

已经有 Casdoor 或其他 OIDC 登录服务，可以让路标用现有账号登录。没有就继续用上面的密码，不必额外搭一套。需要时看[单点登录设置](docs/oidc.md)，里面有回调地址的写法。默认显示「SSO 登录」，可以改文案。想只用 SSO，可以关闭密码入口；先确认当前配置已成功登录过，备用密码才会停用。

## 给想改代码的人

本地预览：`npm ci`、`npm run db:local`、`npm run dev`。跑测试前先执行 `npx playwright install chromium`，再执行 `npm test`。本地数据库和线上数据分开。

页面和样式在 `public/`，Worker 接口在 `src/`，数据库迁移在 `migrations/`，测试在 `tests/`。

### 添加主题

主题用 CSS 变量换整站外观，不用另写一套页面。比如 `--bg` 是页面底色，`--text` 是正文，`--accent` 是强调色，`--card-surface` 是卡片底色，`--focus` 是键盘焦点颜色。

1. 在 `public/themes/` 加一个 CSS 文件。参考 `forest.css`，把新颜色写在 `[data-theme-pack="slate"]` 下；深色再用 `[data-theme-pack="slate"][data-theme="dark"]` 覆盖。要让「跟随系统」也使用深色配色，在 `@media (prefers-color-scheme: dark)` 中给同一主题的 `[data-theme="auto"]` 写相同的覆盖。
2. 在 `public/index.html` 加载样式，再在 `public/themes/registry.js` 的 `themes` 中加入 `{id:'slate', name:'石板', description:'灰蓝配色', hero:'/orbit.svg'}`。`id` 要和 CSS 里的名字一致；`hero` 指向 `public/` 下的图片。列表第一项是新访客的默认主题。
3. 从右上角切到新主题。检查浅色、深色、手机和桌面，以及卡片文字和焦点是否看得清。

想找交互组件，可以先看 [DawnUI](https://dawnuix.vercel.app/components/)。「曙光」只参考了样式和交互，没有使用其源码或素材。直接使用 DawnUI 组件前请核对[非商业许可](https://github.com/csuyincs-creator/dawnui/blob/main/LICENSE.md)。

[GitHub · donma033x](https://github.com/donma033x)
