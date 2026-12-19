# 路标的异地加密备份

自动备份默认不启用。配置后，Worker 每五分钟检查一次。书签、分组授权、稍后读或 D1 设置有实际变化时，下次检查会把合并后的最新状态加密，写入指定 GitHub **secret Gist** 的 `waymark-latest.json`；没有变化的普通检查不会联系 GitHub。每周六 02:20 UTC（北京时间 10:20）额外写一次心跳快照，即使内容未改动；如果该次触发错过或写入失败，下次检查补上。刚升级时不立即创建一份重复的快照。上传失败会保留待备份标记，下次再试。定时触发可能有延迟，五分钟不是交付保证。每次写入仍是独立可恢复的完整快照，变化触发并不是只保存差异。可在 Gist 的版本历史查看早期密文。

Secret Gist 不是私有仓库，知道网址的人都能读取。Worker 会先核对 Gist 所有者和非公开状态，只写入密文、日期和防止重复写入的随机标记。备份包括书签（含私密、备注、备用网址和顺序）、分组授权、稍后读和 D1 设置；不包括登录会话、尝试限流、临时 OIDC 数据或可重建的图标和巡检缓存。未存放在 D1 的 Worker 环境变量和密钥需另行保存。

## 首次配置

1. 在自己的 GitHub 帐号下创建一个 Secret Gist，先放一份不含私密内容的占位文件。GitHub 令牌需要用户级 **Gists: Read and write** 权限；建议备份专用。
2. 使用自己离线保管、专用于恢复备份的 OpenSSH Ed25519 密钥。若还没有，在可信电脑用 `ssh-keygen -t ed25519 -f waymark-restore` 生成。不要发私钥，也不要把它用作站点登录密钥。安装本项目依赖后，将 `.pub` 公钥按标准曲线转换输出为 X25519 公钥：

   ```sh
   npm ci
   node scripts/backup-ssh-key.mjs waymark-restore.pub
   ```

3. 在 WayMark Worker 的变量和密钥中设置 `WAYMARK_BACKUP_GIST_ID`（Gist ID）、`WAYMARK_BACKUP_GIST_OWNER`（GitHub 用户名）、`WAYMARK_BACKUP_PUBLIC_KEY`（上面输出的公钥）和 **Secret** `WAYMARK_BACKUP_TOKEN`（Gist 写入令牌）。这些项目缺一不会产生备份。备份使用 `*/5 * * * *`。单文件部署时，先应用 [0013_change_triggered_backups.sql](../migrations/0013_change_triggered_backups.sql)，再把 `*/15 * * * *` 替换为 `*/5 * * * *`，保留原来的图标刷新和巡检触发器。五分钟触发器仍按原来的十五分钟间隔运行在线检查。
4. 在产生一次实际变更后，等到下一次检查，确认 Gist 已出现或更新密文。要提前验证，先做一次独立测试恢复，不将任何测试内容写进待保护的数据库。

## 恢复到新数据库

1. 下载一份加密文件。在可信电脑用 Node 22 或更新版本运行：

   ```sh
   node scripts/restore-backup.mjs waymark-latest.json waymark-restore restored.sqlite
   ```

   恢复脚本会离线转换 OpenSSH Ed25519 私钥为对应的 X25519 私钥。如果原密钥有口令，请先在本机私密目录用 `cp` 复制一份，用 `ssh-keygen -p -N '' -f 临时副本` 交互输入旧口令解开副本，恢复完成后删掉副本。不要修改或上传原私钥。

   只会创建一个不存在的新 SQLite 文件，不覆盖现有文件。恢复脚本会检查完整性并打印行数。私钥、解密后的 SQLite、以及下一步产生的 SQL 都属于私密数据，不要提交到 Git。
2. 如果重新部署到 Cloudflare D1，先按[官方 D1 导入说明](https://developers.cloudflare.com/d1/best-practices/import-export-data/)把 SQLite `.dump` 转成 SQL（移除事务控制语句），然后只导入**新建且未初始化**的 D1 数据库。验证行数和必要设置后再切换 Worker 绑定；不要覆盖仍在使用的数据库。
3. 恢复环境里的 `ADMIN_VERIFIER`、Worker Secrets 和域名配置。旧登录不会续期，OIDC 需要在新部署上重新登录验证。若换备份公钥，保留旧私钥以解密旧备份。
