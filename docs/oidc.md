# 给路标接上单点登录

只有已经在用 Casdoor 或其他 OIDC 登录服务时才需要这一步。不接也能用路标的管理密码。本站只有一个管理员，其它能登录身份服务的人不会自动获得权限。

## 1. 在登录服务里登记路标

新建一个只给路标用的 Web 应用，可以叫 `waymark`。如果用 Casdoor，选择你的管理员账号所在的组织，不要沿用另一个网站的客户端。登记实际访问地址加上 `/auth/oidc/callback`。例如网站地址是 `https://nav.example.com`，回调就是：

```text
https://nav.example.com/auth/oidc/callback
```

使用 `workers.dev` 时，换成你部署后看到的完整地址。如果两种地址都在用，就分别登记，别用通配符。

客户端需要支持授权码（Authorization Code）、`S256` PKCE 和 `openid`。Casdoor 可选默认 JWT，并使用 RS256 签发。管理员的用户 ID 用签名后 ID token 的 `sub` 字段确认；Casdoor 中对应用户 ID，不是邮箱或用户名。

## 2. 按实际地址填配置

在 Cloudflare 打开 Worker 的 **Settings → Variables and Secrets**，逐条加入下面的文本变量，示例要换成自己的值。也可以在 `wrangler.jsonc` 顶层加 `vars` 由代码管理。不要把客户端密钥放进文本变量或源文件。

```jsonc
"vars": {
  "OIDC_ISSUER": "https://auth.example.com",
  "OIDC_REDIRECT_ORIGINS": "https://nav.example.com",
  "OIDC_CLIENT_ID": "路标客户端 ID",
  "OIDC_OWNER_SUB": "管理员的用户 ID",
  "OIDC_CASDOOR_APP": "waymark"
},
```

- 使用其它 OIDC 服务时，删掉 `OIDC_CASDOOR_APP`。`OIDC_ISSUER` 使用服务给出的准确签发方（末尾不加 `/`）。签名算法默认 `RS256`，可用 `OIDC_SIGNING_ALG` 修改；客户端认证默认 `client_secret_post`，也可把 `OIDC_TOKEN_AUTH_METHOD` 设为 `client_secret_basic`。授权、令牌和公钥地址必须与签发方同源。
- `OIDC_REDIRECT_ORIGINS` 只填网站地址，不含回调路径。有多个入口时用逗号分开。`OIDC_LABEL` 可改按钮上的「SSO 登录」。

在同一个页面加一项 **Secret**，命名为 `OIDC_CLIENT_SECRET`，填路标自己的客户端密钥，然后保存并部署。刷新站点，先用管理员账号验证能看到私密书签，再用另一个账号确认不能进入管理区。

## 3. 决定是否保留密码

默认保留已经设置的管理密码。想只用 SSO，添加文本变量 `PASSWORD_LOGIN_DISABLED`，值为 `true`，保存并重新部署。只有管理员用当前域名和配置成功完成过一次 SSO 登录，路标才会把已配置的密码入口藏起来并拒绝密码登录。

请保留 `ADMIN_VERIFIER`，如果登录服务之后出了问题，把变量改回 `false` 再部署就能恢复密码入口。更换域名或客户端信息后，要重新验证一次。退出路标只结束路标会话，不会退出其它站点。
