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

先在 Worker 的 **Settings → Variables and Secrets** 保留 `ADMIN_VERIFIER`，并设定 `OIDC_REDIRECT_ORIGINS`（允许使用 SSO 的路标站点地址）。`OIDC_CASDOOR_APP`、`OIDC_SIGNING_ALG` 和 `OIDC_TOKEN_AUTH_METHOD` 如果需要调整，也仍通过 Worker 环境设置。

其余配置可以在路标登录后打开 **管理 → 登录与 SSO 设置** 修改，包括下面的签发方、客户端 ID 和管理员 `sub`。页面填写的值即时生效并覆盖环境默认；每项都能改回使用 Worker 环境。也可以用 Worker 的环境变量提供默认值，如下所示，示例要换成自己的值。不要把客户端密钥放进文本变量或源文件。

```jsonc
"vars": {
  "OIDC_ISSUER": "https://auth.example.com",
  "OIDC_REDIRECT_ORIGINS": "https://nav.example.com",
  "OIDC_CLIENT_ID": "路标客户端 ID",
  "OIDC_OWNER_SUB": "管理员的用户 ID",
  "OIDC_CASDOOR_APP": "waymark"
},
```

- 使用其它 OIDC 服务时，删掉 `OIDC_CASDOOR_APP`。`OIDC_ISSUER` 使用服务给出的准确公开签发方（末尾不加 `/`）。签名算法默认 `RS256`，可用 `OIDC_SIGNING_ALG` 修改；客户端认证默认 `client_secret_post`，也可把 `OIDC_TOKEN_AUTH_METHOD` 设为 `client_secret_basic`。默认情况下，授权、令牌和公钥地址必须与签发方同源。
- `OIDC_REDIRECT_ORIGINS` 只填网站地址，不含回调路径。有多个入口时用逗号分开。`OIDC_LABEL` 可改按钮上的「SSO 登录」。

在路标管理页可直接替换客户端密钥；页面和接口不会返回密钥。如果希望密钥不存进 D1，请保持该项使用环境默认，把密钥放在 Worker 的 **Secret** `OIDC_CLIENT_SECRET` 中。设置后用管理员账号验证能看到私密书签，再用另一个账号确认不能进入管理区。

### Worker 无法访问公开登录服务时（可选）

如果浏览器能登录，但 Worker 请求公开地址时遇到 CDN 重定向循环，可在路标管理页填写对应地址，也可用以下环境变量提供默认值。不设置时，继续按原方式登录。

| 变量 | 用途 |
| --- | --- |
| `OIDC_INTERNAL_BASE` | Worker 请求 discovery、token 和 JWKS 的 HTTPS 基址，例如 `https://oidc-origin.example.com`。可带代理路径前缀。discovery 中的公开 token/JWKS 地址会映射到内部基址，保留相对路径；如果 discovery 已返回内部基址下的地址，则直接使用。默认是 `OIDC_ISSUER`。 |
| `OIDC_TOKEN_ENDPOINT` | discovery 请求失败时使用的完整 HTTPS token 地址。和 `OIDC_JWKS_URI` 一起配置，不受内部基址改写。 |
| `OIDC_JWKS_URI` | discovery 请求失败时使用的完整 HTTPS JWKS 地址。和 `OIDC_TOKEN_ENDPOINT` 一起配置，不受内部基址改写。 |
| `OIDC_AUTHORIZATION_ENDPOINT` | discovery 请求失败时使用的完整授权地址，必须与 `OIDC_ISSUER` 同源。通用 OIDC 需要填写；设置了 `OIDC_CASDOOR_APP` 的 Casdoor 可省略，默认使用公开签发方的 `/login/oauth/authorize`。 |

例如，使用直连基址时只需要加 `"OIDC_INTERNAL_BASE": "https://oidc-origin.example.com"`。只有 discovery 拿不到时，才尝试配置的备用端点；如果拿到的元数据签发方不一致、能力不符或端点地址不受信任，路标会拒绝登录，不会降级。不要把备用地址指向同样会重定向的 CDN 路径。Worker 会把授权码和客户端密钥发给 token 端点，并用 JWKS 验签；只使用你信任、由自己或身份服务商控制的 HTTPS 地址。不要在地址里放用户名、密码、查询参数或片段。

浏览器始终跳到公开签发方的授权地址。discovery 的 `issuer`、回调中的 `iss`（如果提供）以及 ID token 的 `iss` 仍必须与 `OIDC_ISSUER` 完全相同，不能改成内部地址。PKCE 和管理员 `sub` 校验不变。

如果之前手改过 `src/oidc.mjs` 来走代理，先把代理 URL 配成 `OIDC_INTERNAL_BASE`，再用上游源码或最新单文件版替换本地补丁。要移除旧代理，先改用 Worker 能访问的可信 HTTPS 直连地址（或可达的备用端点），然后从线上站点完整验证管理员 SSO、私密书签和密码兜底，再移除旧代理。如果 `OIDC_INTERNAL_BASE` 或任何备用端点还指向旧代理，就别删。改动 OIDC 路由设置后，管理员需要重新完成一次 SSO 验证，`emergency` 和 `off` 才会再生效。

## 3. 决定是否保留密码

在路标管理页选择密码表单模式，或用 `PASSWORD_LOGIN_MODE` 提供环境默认：`visible`（默认）保留密码表单；`emergency` 只在首页网址加上 `?login=password` 后提供密码表单和密码登录；`off` 则彻底关闭密码登录，已登录的密码会话也不再可用。紧急入口的参数名可以用 `PASSWORD_LOGIN_QUERY_PARAM` 修改，支持 1 到 64 个英文字母、数字、下划线或连字符，留空或无效时用 `login`，参数值始终是 `password`。这不是安全措施，请继续使用强管理密码。

只有 SSO 配置完整，且管理员在当前站点地址（协议、域名、端口）用当前配置成功完成过一次 SSO 登录，`emergency` 和 `off` 才会生效。更换站点地址或在管理页保存 SSO 改动后，请重新验证。未设置有效的新模式时，旧变量 `PASSWORD_LOGIN_DISABLED=true` 仍等同于 `off`，否则默认 `visible`。

如果还需要用带密码的网址直接登录（默认关闭），设置 `PASSWORD_URL_LOGIN_ENABLED=true`。打开首页并附上 `?key=经过URL编码的管理密码`，路标会移除这个参数，再通过常规密码接口登录。两类密码登录共用校验和限速；`off` 生效后会一并禁用。`PASSWORD_URL_LOGIN_QUERY_PARAM` 可改参数名，格式和表单开关的参数名相同。两者参数名要不同，不要用 `sso` 作为直登参数名；无效或冲突时，直登默认用 `key`（如果表单已经用 `key`，则用 `password`）。只在 HTTPS 上使用，不要把完整网址放入书签、聊天或同步资料。地址栏清理和禁止发送 Referer 不能清除第一次请求留下的浏览器、服务器或代理记录。

退出路标只结束路标会话，不会退出其它站点。

### 恢复密码入口

请保留 Worker Secret `ADMIN_VERIFIER`，不能在路标管理页修改它。如果还能登录管理页，将密码表单模式设回「始终显示」。如果从未在页面覆盖这项设置，也可把 Worker 环境变量 `PASSWORD_LOGIN_MODE` 设为 `visible` 再部署。

如果页面覆盖了密码模式，已验证的 SSO 又不可用，修改环境变量不会盖过页面设置。在绑定给此 Worker 的 D1 数据库里执行以下语句，清除 SSO 验证和未完成的 SSO 登录，不改书签或页面覆盖值。刷新站点后，用管理密码登录修正设置，再重新验证 SSO。

```sql
UPDATE runtime_settings
SET revision = revision + 1, oidc_generation = oidc_generation + 1
WHERE id = 1;
```

### 让其他 Casdoor 用户只读访问指定分组

管理员在「管理 → 分组访问权限」选择路标分组。每行填一个 Casdoor 用户的签名 `sub`（用户 ID，不是邮箱或登录名），或一个签名 ID token 的 `groups` 值（默认格式如 `组织/群组`）。两种匹配满足其一即可。Casdoor 的默认 JWT 格式包含群组；JWT-Custom 需要选中 Groups，若 ID token 未提供数组，则只有 `sub` 匹配有效。不请求 UserInfo，也不接受用户名或角色名代替 `sub`。参考 [Casdoor token 格式](https://casdoor.ai/docs/token/overview/)。

授权者 SSO 登录后可查看被授权分组里的私密书签；不能编辑、导出或查看私密备注、备用网址与管理员的稍后读。公开书签和访客不受影响。清空名单会立刻撤销对应分组授权；在 Casdoor 中修改群组后，路标在该访客重新登录时读取新成员身份，访客会话最多保留 30 分钟。权限按当前 OIDC issuer/client ID 和分组名称记录。移动书签时使用目标分组的权限；删除最后一条书签后，新建的同名分组仍使用原有权限，除非先清空。修改授权不会自动发消息给任何人。
