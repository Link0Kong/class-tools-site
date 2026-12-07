# ECS 备案落点部署（阿里云 class_tool / tool.furina.fun）

> 2026-11-10 建立；**2026-11-23 网站 ICP 备案通过（备案号 闽ICP备2026042939号-2）后已正式切换**：
> `tool.furina.fun` 解析从香港 OSS CNAME 改为 A → `121.196.47.2`，Caddy 自动 HTTPS 已签发并线上可用。
> 本文件记录 ECS 端部署通道、当前状态、HTTPS 启用步骤与回滚方式。
> 相关：`deploy/ecs_site.py`（部署脚本）、`deploy/domain_switch.py`（解析切换/回滚）、`AGENTS.md` §0（部署授权 / 双远端同步）、`SYNC.md`。

## 1. 为什么用「云助手」而不是 SSH

- ECS 安全组 22 端口**只放行家庭固定 IP**（`110.88.108.89/32`），本机当前出口 IP 不在白名单，SSH 连不上；
- 实例云助手 Agent 在线（`CloudAssistantStatus=true`，版本 2.2.4），可通过阿里云 OpenAPI `RunCommand` 执行 shell，无需密钥登录；
- 脚本复用 `deploy/sync_tools.py::load_creds()` 的 AK/SK（**只在本机读取，不打印、不进远端命令**）。

## 2. 当前状态（2026-11-10 18:29 实测）

| 项 | 值 |
|---|---|
| 实例 | `class_tool` / `i-bp1ibr9hs7ewepmm1ugw`，杭州 2C2G，Ubuntu，到期 2027-11-03 |
| 站点目录 | `/var/www/tool`：`index.html` = **1,681,591 B / sha256 `43d8b796…`**（2026-11-23 ICP 备案版，含页脚备案号），另有 `tt.json`、`assets/qr_tools.png`、`favicon.ico`、`apple-touch-icon.png`、`robots.txt`、`legal/`、`map/`、`android/` |
| Web 服务器 | Caddy **2.6.2**，`:80` + `:443`（`tool.furina.fun` 站点块 + IP `:80` 调试块），配置 `/etc/caddy/Caddyfile` |
| HTTPS | **已启用（2026-11-23）**：Let's Encrypt 自动签发（`tls-alpn-01`），`http://` 80 **308 → https**，`Alt-Svc: h3`；证书在 `/var/lib/caddy/.local/share/caddy/certificates/acme-v02.api.letsencrypt.org-directory/tool.furina.fun/` |
| DNS | `tool` **A → 121.196.47.2**（TTL 600；原香港 OSS CNAME 已删除，备份 `deploy/_dns_backup/`） |
| 压缩 | `encode zstd gzip`；`index.html` 传输 **507,417 B**（未压缩 1,681,591）。预压缩侧车（`.gz`/`.zst` + file_server precompressed）已做成可选开关 `apply --precompress`，**默认关闭**，待 `caddy validate` + 回归后再开（§11） |
| 缓存头 | 2026-11-30 起生成配置分层（§11）：`index.html`/`/`/`tt.json` → `public, max-age=0, must-revalidate, stale-while-revalidate=86400`；`/assets/*` 与图标 → 7 天 + SWR；`/showcase/*`、`/legal/*`、`/map/*` → 1 天 + 7 天 SWR；`/android/*.apk` → 1 小时 + 1 天 SWR；`/android/latest.json`、`/board*` → `no-cache`。**线上仍为旧配置，需一次经审核的 `ecs_site.py apply` 才生效** |
| 原有服务（未改） | `/api/*` → uvicorn `127.0.0.1:8090`（briefdesk-board）；`/board*` → `/opt/briefdesk/data/board.html` |
| 通知附件服务（迁移第 2 步） | `/att/*` → `127.0.0.1:8091`（`class-tools-att.service`，systemd，代码 `/opt/class-tools/att-code/`，数据 `/opt/class-tools/attachments/`；签名 URL 契约见 `attachments/CONTRACT.md`） |
| 生产数据 API（2026-11-28 已切自建） | `/v1/rdb/rest/*` → `127.0.0.1:3000`（ECS PostgreSQL 18 + PostgREST 13，`header_up -Authorization`；实测 `/v1/rdb/rest/` 200 OpenAPI）。网页 `var CB` 在 `tool.furina.fun` / `121.196.47.2` 下运行时改走同源（字面量保留给本机脚本解析） |
| HTTPS 配置 | `/etc/caddy/Caddyfile` 即 HTTPS 版；`/etc/caddy/Caddyfile.https.ready` 作为同内容副本保留（`apply` 会同时校验两份）。`caddy validate` 均通过 |
| 备份 | 每次 apply 前备份到 `/var/www/tool_backup/<时间戳>/`（旧 `index.html` + 旧 `Caddyfile`） |
| 实测（2026-11-23） | `https://tool.furina.fun/` **200 / 1,681,591 B**（与 OSS、ECS 字节一致）；`http://` **308**；`/board` 200、`/api/status` 200、`/tt.json` 7,463 B、`/legal/web/privacy.html` 200、`/legal/manifest.json` 200、`/pptfiles/__health` 200、`/drop/__health` 200 |

### 2.1 服务迁移盘点（2026-11-28 P4 切流后；`python deploy\ecs_audit.py` 可随时复跑）

| 已迁至 ECS（实测 active） | 位置 |
|---|---|
| 静态站 | `/var/www/tool`（index/legal/map/android/assets/tt.json，318 MB） |
| Caddy（HTTPS + 同源反代） | `:80/:443`（Let's Encrypt 证书 89 天有效） |
| 公告板 API / board 页 | `127.0.0.1:8090`（`/api/*`、`/board`） |
| 通知附件签名服务 | `8091`（`/att/*`；管线 `NOTICE_ATTACH_EXTERNALIZE` 仍默认关闭） |
| PPT 文件缓存 | `8092`（`/pptfiles/*`，269 MB，未命中回源 OSS 香港） |
| 文件传输 | `8093`（`/drop/*`） |
| 扫码登录 / 账号 | `8094`（`/account/*`） |
| 校园地图共享状态 | `8095`（`/map/api/*`） |
| **安卓更新包** | `/var/www/tool/android/*.apk`；`android/latest.json` 的 `apkUrl` **2026-11-24 起指向 ECS**（6.1 MB 实测 0.5–0.8 s / 7–12 MB/s；此前香港 OSS `.bin` ≈49 KB/s、约 2 分钟） |
| PostgreSQL 18.6 | `127.0.0.1:5432`；`class_tools_cut` = **2026-11-28 11:37 全量切流库**（36 表 / 34,648 行 / 101 MB，HASH_OK 36、verify OK 36）；`class_tools` 为旧 staging 库（73 MB） |
| PostgREST 13.0.8 | `127.0.0.1:3000`；**生产 `/v1/rdb/rest/*` 与 staging `/v1/rdb/rest-next/*` 均指向 `class_tools_cut`**（Caddy 剥 `Authorization`） |
| 定时任务 | `class-tools-pg-monitor.timer`（10 分钟）、`class-tools-pg-backup.timer`（每日 03:30，保留 6 份 dump）、`class-tools-job-{power-sync,xgj-sync,health-probe}.timer`（2026-11-28 启用，写生产库） |

| 仍未迁移（外部依赖） | 现状 |
|---|---|
| 静态站发布源 / PPT 媒体 | 阿里云 **OSS 香港**（`sync_tools.py` 上传 → `ecs_site.py apply` 拉取；PPT 主存仍在港，ECS 只做 `/pptfiles` 缓存，APK 已移出） |
| 通知采集/构建、AI 质检、PPT 转换、教务抓取、诊断 agent | 本机 Windows（依赖本机 QQ/微信/Office/校园网环境，不能搬到 ECS） |
| 小程序订阅消息云函数 `notify` | 微信云开发（CloudBase，独立 env `fengdan-…`，不受 2026-12-10 到期影响；发送依赖 `wx.cloud`） |
| 旧版客户端 REST | 2026-11-28 起新版（小程序 2.1.3 / 安卓 beta145+ / 鸿蒙 / Windows）走 `https://tool.furina.fun/v1/rdb/rest/`；未升级旧版仍直连 CloudBase，2026-12-10 到期后失效 |

### 2.1.1 2026-11-28 P4 切流记录

- **快照**：`C:\briefdesk\data\cloudbase_migration\cutover-20261128`（36 表 / 34,648 行 / 57.4 MB gzip；`verify_export` PASS）。
- **导入**：`ecs_pg.py import --reset` → `class_tools_cut`（修复 `private.roster_search_keys.name_hash` bytea 导入，`ecs_pg.py` 现在接受 `\x<hex>` 文本形态）。
- **切换**：`ecs_cutover.py switch --to selfhosted --confirm`（2026-11-28 11:38:59，备份 `/var/www/tool_backup/20261128-113858/Caddyfile.old`）；`post_cutover.py apply --confirm` 全部 PASS（18 行健康数据、`cloudbase` 行含 PG 指标、`prod_mode=selfhosted`）。
- **CloudBase 侧**：三个定时触发器（`power_sync/hourly`、`xgj_sync/every2h`、`health_probe/every5m`）已删除；函数本体与旧库仅保留到 2026-12-10 供人工查验，不再作为生产回滚通道。
- **本机管线**：`C:\briefdesk\secrets\cloud.env` 增加 `CLASS_CB_BASE=https://tool.furina.fun/v1/rdb/rest/`（`cloud_backend.py --status` → `backend=selfhosted`）。
- **备份**：`class-tools-pg-backup.timer` 已改为备份 PostgREST 当前库（切流后 = `class_tools_cut`，实测 dump 60.6 MB）；`monitor`/`probe` 的 `db_size` 与离线 `offsite` 也都跟随当前库。旧 `class_tools-*.dump` 保留 14 天作回滚。
- **回滚**：CloudBase 回滚档已于 2026-11-30 移除；生产恢复依赖 ECS PostgreSQL 备份（`class-tools-pg-backup.timer`）与 Caddy 备份目录。
- **路由模式防误回退（2026-11-30 事故后）**：`ecs_site.py` 现在只接受 `selfhosted`，缺省即 `selfhosted`，不再生成 CloudBase 分支；11:00 漏传 `CLASS_API_MODE` 把生产路由写回 CloudBase 的事故不会再发生。改动 Caddy 模板后仍先 `python deploy\ecs_site.py render` 复核 `handle_path /v1/rdb/rest/*` 指 `127.0.0.1:3000` 再 apply。

- **判据（可复现，2026-11-28）**：`/v1/rdb/rest/` 无凭据返回 PostgREST `200` OpenAPI（`Server: Caddy` + `Server: postgrest/13.0.8`，不再有 `Server: tcbgw`）；`/v1/rdb/rest-next/` 同为 PostgREST 且指向 `class_tools_cut`；测试身份 `rpc/class_members` 返回 70 行、`rpc/class_notices_meta` 160 行；`ecs_pg.py smoke` 全 PASS（staging P50 60.6 ms，CloudBase 基线 115.4 ms）。
- **安全（2026-11-23）**：审计时误把 `/etc/class-tools/pgrest.conf` 的本地 DSN 带进终端输出，已轮换 `authenticator` 角色密码（新密码只在远端 `openssl rand` 生成，写入 PostgreSQL 角色 + 0600 `pgrest.conf`，不落仓库、不回显）；PostgREST 重启后 `/v1/rdb/rest-next/` 200、`/v1/rdb/rest/` 401 正常。**以后不要 `grep db-uri` / `cat pgrest.conf`**；需要判断库名用 `ecs_pg.py probe`。

### 2.2 任务 AI 草稿服务

网页和客户端使用 HTTPS `POST https://tool.furina.fun/task-ai/suggest`。身份头沿用 `X-Device-Id` 或 `X-Class-Token`。请求体是 `{text, localDate}`，正文最多 6000 字，日期格式为 `YYYY-MM-DD`。成功时返回 `{drafts:[{title,notes,due,dueTime,steps:[{text,note}],suggestions:[]}]}`。最多返回 8 份草稿，每份最多 12 个步骤、3 条建议。无结果返回空数组。无明确截止日期或时间时，相应字段留空。服务只处理草稿，不读写个人任务库。

错误统一返回 `{error: "..."}`。400 表示输入无效，401 表示缺少或无效身份，429 表示调用频率过高，502 表示模型输出异常，503 表示服务暂不可用，504 表示模型请求超时。客户端保留文字以便重试或手动填写。

- `python deploy/ecs_task_ai.py deploy` 在 ECS 安装 `class-tools-task-ai.service`，监听 `127.0.0.1:8096`。`probe` 查看服务和配置状态。使用 `--dry-run` 检查脚本内容。
- 服务使用现有 ECS 的公开 publish key（历史匿名 token，仅兼容旧客户端）校验账号；自建 Caddy 会剥掉 Authorization。任务整理目前复用通知识别的 DeepSeek 凭据，在 ECS 的 `/etc/class-tools/task-ai.deepseek-key` 由服务独立加载。该文件归 root 所有，权限为 `0600`。轮换时同步更新通知识别与 ECS 配置，再重启任务 AI 服务。部署只会在密钥文件缺失时创建空文件。密钥明文不出现在云助手命令或日志中。
- `python deploy/ecs_task_ai.py route` 在正式 HTTPS 站点配置精确路由。脚本检验 Caddy 配置并确认匿名 POST 返回 401。验证失败时恢复原 Caddyfile。日志不记录用户文字、模型原始响应或身份令牌。
- 启用前运行 `python deploy/task_ai_live_check.py --expect-disabled`，确认服务返回预期的 503。启用后运行同一脚本并省略选项，用官方测试账号和虚构文字验证真实生成，再沿用网页与各端发布流程。脚本只显示检查结果。

### 2.3 Android 与鸿蒙工作台情境卡

两端共用 `GET /home-context/content/v1` 和 `GET /home-context/weather/v1?region=minhou`。2026-11-27 在 ECS 启用，内容路由回读 200，发布首批 5 条复核文案。和风 API Host 和凭据待配置，天气路径返回 503，客户端保留课表和可用文案。Caddy 备份位于 `/var/www/tool_backup/home-context.ojz3o8bn`。 [部署与联调](home_context/README.md)

> **频率口径（2026-11-30 perf-audit cloud-15）**：线上 timer 实际是 **每 2 小时**（`*-*-* *:00/2:00 Asia/Shanghai`，12 次/日），不是旧文档写的「每日 06:00」；而 `home_context/README.md` 又写「每两分钟检查批次」、`card_channel.json` 的 `periodMinutes=30`。三者需产品确认后再统一（候选：日更 06:00 / 30 分钟批），确认前不改线上 timer；排查用 `systemctl list-timers class-tools-home-context-daily.timer`。详见 §14 deferred 清单。

## 3. 用法（在 `web` 目录下执行，用带 `aliyunsdkcore` 的 Python，例如系统 `python`）

```powershell
python deploy\ecs_site.py probe            # 只读：磁盘 / Caddy 版本 / Caddyfile / 站点文件 / 本机 HTTP / gzip / 缓存头 / 目录 du
python deploy\ecs_site.py apply            # 从 OSS 拉最新静态站 → /var/www/tool；写入 Caddy 配置（默认 HTTPS）并 reload
python deploy\ecs_site.py verify           # 本机校验 ECS 字节（sha、gzip、/board、/api/status、/tt.json、缓存头）
python deploy\ecs_site.py apply --dry-run  # 只打印将要执行的远端脚本（不连 ECS）
python deploy\ecs_site.py render --out Caddyfile.test   # 只在本机渲染 Caddyfile（不连 ECS，可用于 caddy validate / diff 评审）
python deploy\ecs_site.py apply --precompress           # 可选：生成 .gz/.zst 侧车并启用 file_server precompressed（默认关闭）
```

- `python -m pip install -r deploy/requirements-site.txt` 安装静态站发布依赖。只更新网页首页时，按发布自检和备份流程上传 `index.html`，再执行 `python deploy/ecs_site.py sync-index --expected-sha <已自检的SHA256>`。命令从 OSS 取文件，校验哈希，原子替换 ECS 首页并回读正式域名。
- 本机诊断代理仅在新鲜探针确认首页 HTTP 404 或 5xx 且站点未处于计划暂停时执行 `sync-index`。它使用 OSS 中已经发布的文件，并保留 ECS 上一份首页作为回滚点。

- **`apply` 默认启用 HTTPS 站点块**（2026-11-12 起；`--https` 仍兼容，等价）。已有 `tool.furina.fun` HTTPS 时**绝不要**再用 HTTP-only 配置覆盖：21:23 与 21:40 两次并行会话误跑旧默认，把 443 写没、线上 HTTPS 中断。若确实需要临时降级（域名/证书尚未启用），显式加 **`--http-only`**。

- `apply` 流程：备份 → 从 OSS 公开地址下载（`https://tool-furina-fun.oss-cn-hongkong.aliyuncs.com`）→ 原子替换 → 写 `Caddyfile.new` + `Caddyfile.https.ready` → `caddy validate` 两个文件 → 替换并 `systemctl reload caddy` → 本机 `verify`。
- 站点内容以 **OSS 为唯一真源**：先 `python deploy/sync_tools.py` 上传 OSS，再 `ecs_site.py apply` 同步 ECS（两步都成功才算上线）。

### 3.5 临时公网域名 ko-link.cn（2026-11-12 启用；2026-11-14 已全部撤销）

- **2026-11-14 用户决定**：等 `tool.furina.fun` 备案完成，不再使用临时域名。撤销范围：网页/小程序/安卓三端源码中的同源判断与 `webBase`/`dropBase`、ECS Caddy 站点块、阿里云 DNS 记录。
- **当前状态（2026-11-23）**：Caddy 站点块只有 `tool.furina.fun`；ko-link.cn 的 `@`/`www` A 记录已删除（0 记录）；公网入口即 `https://tool.furina.fun/`（IP `http://121.196.47.2/` 仅运维调试）。撤销记录见 `HANDOFF.md` 增量 59 / `CHANGELOG.md` 2026-11-14 条目。
- **历史（备查）**：启用时 DNS `@`/`www` A→`tool.furina.fun`、Caddy 三域名 + LE 自动签发；因 ko-link.cn 未完成 ICP 备案，大陆访问被阿里云阻断（HTTP 403 / HTTPS RST），实际只对境外可用。
- **复核**：`grep -c ko-link /etc/caddy/Caddyfile` 应为 0；`curl https://tool.furina.fun/` 与 OSS `index.html` 同字节。
- **正式域名已于 2026-11-23 启用**：解析 `tool` A → `121.196.47.2`、`ecs_site.py apply`、Caddy 自动签发 LE 证书（详见 §4）。切换/回滚工具 `deploy/domain_switch.py`。

### 3.6 同源反代 Origin 修复（2026-11-12）

- 现象：`https://tool.furina.fun/` 输入身份登录时提示「网络错误」。
- 根因：CloudBase 网关只放行白名单 Origin（`https://tool.furina.fun`、`http://127.0.0.1:*`）；浏览器对**同源** POST/PATCH/DELETE 也会带 `Origin: <当前访问域名>`，经 Caddy 同源反代 `/v1/rdb/rest/*` 原样透传后网关直接 403（`https://ko-link.cn`、`https://tool.furina.fun`、OSS 默认域名、`null` 实测均 403），前端 catch 后显示「网络错误，请稍后重试」。
- 修复：三处 `/v1/rdb/rest/*` 反代块（HTTP 配置、HTTPS 域名块、HTTPS 里的 `:80` 块）加 `header_up -Origin`。同源请求不需要 CORS，网关响应头对同源页面无影响；鉴权不变（Bearer anon key + `X-Device-Id` 班级 token）。
- 部署/校验：`python deploy\ecs_site.py apply --https`；ECS 上 `grep -c 'header_up -Origin' /etc/caddy/Caddyfile` 应为 **2**；带 `Origin` 请求 `/v1/rdb/rest/` 应返回 **401**（需鉴权）而不是 403。
- 备注：ECS IP 调试入口等非白名单来源走同一反代，**无需**改 CloudBase 控制台；其他直连 CloudBase 网关的第三方页面仍受网关 Origin 白名单约束。

## 4. HTTPS 启用（2026-11-23 已完成）

前提：`tool` 的 A 记录已指向 ECS（备案落点），公网可解析。

```powershell
python deploy\domain_switch.py status     # 看当前解析（应已是 A → 121.196.47.2）
python deploy\ecs_site.py apply           # 同步站点 + 写 Caddy（默认就含 HTTPS 站点块）并 reload
```

- `apply` 会把 `tool.furina.fun` 站点块（443 + 自动 Let's Encrypt）写成正式 `Caddyfile`，80 自动跳 443；另保留 IP 直连 `:80` 入口。
- **证书签发时机**：Caddy 在配置加载（apply/reload/restart）时发起 ACME。若 apply 时 DNS 还没生效，会失败——**DNS 生效后再 `systemctl reload caddy` 或再跑一次 apply**；本次实测用 `systemctl restart caddy` 立即重试并成功（`tls-alpn-01`，约 20 秒）。
- 验证：
  ```powershell
  curl.exe -sS --ssl-no-revoke -o NUL -D - https://tool.furina.fun/   # 200 + 证书
  curl.exe -sS --ssl-no-revoke -o NUL -w "%{http_code} -> %{redirect_url}" http://tool.furina.fun/  # 308
  curl.exe -sS --ssl-no-revoke -o NUL -w "%{http_code}" https://tool.furina.fun/v1/rdb/rest/        # 401
  ```
- 若签发失败（DNS 未生效 / 80/443 被拦），Caddy 会继续重试；可 `systemctl status caddy`、`journalctl -u caddy -n 80` 查看；ZeroSSL 与 Let's Encrypt 都在 Caddy 默认 CA 列表里，LE 失败会再试 ZeroSSL。

## 5. 回滚

```bash
# ECS 上
BK=/var/www/tool_backup/<最近时间戳>
cp -a $BK/index.html.old /var/www/tool/index.html
cp -a $BK/Caddyfile.old /etc/caddy/Caddyfile
systemctl reload caddy
```

或重新 `apply` 一次（会用 OSS 当前版本覆盖）。改动前后都可用 `ecs_site.py verify` 比对 sha。

## 6. 尚未开启的项（如实）

1. **通知附件外置（第 2 步）**：ECS 服务 + 网页端 + **小程序/安卓/鸿蒙/Windows 源码**均已完成，但本机管线**仍默认关闭**（`NOTICE_ATTACH_EXTERNALIZE` 未开）。
   备案已通过、域名 HTTPS 已可用，但**已发布的旧版小程序/安卓**不认识新的 `https://tool.furina.fun/att/...` 附件 URL（旧版只按 data URI 读），现在开会让它们附件不可用；
   等四端新版发布后按 `attachments/README.md` §2 一次性开启（存量 41 个附件自动回填）。
2. **前端同源切换（第 3 步）**：已完成；运行时按 `location.hostname` 决定 `CB = location.origin + "/v1/rdb/rest/"`（`tool.furina.fun` / `121.196.47.2`），其它来源使用正式域名；CloudBase 回退已移除。
3. **PPT 媒体仍在 OSS 香港**（`ppt/a/…`），跨境访问慢；已用 ECS `/pptfiles` 磁盘缓存加速（下载/预览均走缓存），**存储未迁移**。
4. **自建 Postgres 切流（P4）**：**2026-11-28 已完成**（`/v1/rdb/rest/*` → 自建 PostgREST，见 §2.1.1）；CloudBase 回滚档已于 2026-11-30 移除。

## 8. PPT 文件本地缓存（下载加速，2026-11-11）

> 背景：兼容包 `compat.pptx` 约 37MB 在 OSS **香港**，本机→OSS 单连接实测 ~74KB/s（要 8 分钟）；
> ECS 杭州→OSS 单连接约 0.6–2.5MB/s；用户→ECS 约 4.7MB/s。方案：ECS 本地磁盘缓存 PPT 文件，
> Caddy 以 `/pptfiles/*` 暴露；转换机上传完成后调用预热，用户下载走 ECS。

### 8.1 组件

| 项 | 值 |
|---|---|
| 服务 | `class-tools-pptfiles.service`（systemd，User=www-data，Restart=always） |
| 代码 | `/opt/class-tools/pptfiles/app.py`（来源 `deploy/pptfiles_app.py`，Python 标准库） |
| 监听 | `127.0.0.1:8092`（仅本机；公网只能经 Caddy） |
| 缓存目录 | `/opt/class-tools/pptfiles/ppt/...`（www-data 可写） |
| 缓存上限 | `PPTFILES_MAX_BYTES` 默认 **5GiB**，超出按 mtime 删最旧（`.part` 不计数）；2026-11-30 起部署可配 `python deploy\ecs_pptfiles.py deploy --max-gb 3`（cloud-27，40GB 系统盘推荐 2–3GiB） |
| Caddy 路由 | `/pptfiles/*` → `uri strip_prefix /pptfiles` → `reverse_proxy 127.0.0.1:8092`（HTTP、HTTPS-ready 域名块、IP:80 块三处配置一致） |
| 部署脚本 | `python deploy\ecs_pptfiles.py deploy|probe|verify`（云助手；代码 >16KB 自动分片上传，单条命令 <16KB 限制） |

### 8.2 接口

```text
GET/HEAD  /pptfiles/ppt/<path>        仅允许 ppt/ 前缀；命中缓存直接下发
                                      头：Content-Type / Content-Length / Accept-Ranges: bytes
                                          Cache-Control: public,max-age=31536000,immutable / ETag
                                      Range: bytes=… → 206 + Content-Range（未缓存时先完整落盘再 206）
                                      未缓存 GET：边下边发（同时写 .part），完成后原子 rename；同 path 串行加锁
GET       /pptfiles/__warm/ppt/<path>              后台预热（已缓存 200 JSON；正在预热/已启动 202 JSON）
GET       /pptfiles/__warm/ppt/<path>?force=1      强制刷新：先 HEAD OSS 比对本地 .meta
                                                   （Content-Length/ETag/Last-Modified），一致→200 unchanged，
                                                   不一致→202 后台 .part 回源原子替换并更新 meta
GET/HEAD  /pptfiles/__health                       200 JSON：{ok, files, bytes, warming, root, cache_dir,
                                                   max_bytes, uptime_s, version}
```

- **缓存一致性（v1.1，2026-11-11）**：`--compat-only` 复用原 build 目录上传 → 同 URL 内容会变。
  转换机上传后统一调用 `?force=1`；普通 GET 命中缓存直接下发（不 HEAD 更省时），force 负责纠偏。
  每个缓存文件旁有 `<file>.meta`（JSON：content_length/etag/last_modified/content_type/fetched_at）。
  实测自测（`force-selftest`）：同 key 覆盖 A(184,800B)→B(285,600B)，普通 GET 仍返回 A 旧缓存，
  `?force=1` 后 4s 内 GET 返回 B，再次 force → 200 unchanged。

- 防穿越：仅 `ppt/` 前缀、拒绝 `..`/反斜杠/NUL，实测 `/pptfiles/ppt/../etc/passwd` → **400**；
- 上游：`https://tool-furina-fun.oss-cn-hongkong.aliyuncs.com/<path>`（公共读，无凭据）；
- 日志：`journalctl -u class-tools-pptfiles -f`（每个请求一行 + 预热/淘汰/cache 写入）。

### 8.3 部署与验证（web 目录，系统 python）

```powershell
python deploy\ecs_pptfiles.py deploy            # 分片上传 app.py + unit + 缓存目录 + 重启 + 本机健康检查
python deploy\ecs_pptfiles.py probe             # 服务状态/缓存文件/磁盘/journal/Caddy 路由
python deploy\ecs_pptfiles.py verify --path ppt/a/<deckId>/<buildId>/compat.pptx --timeout 25
                                                # 公网：health / HEAD / 预热 / Range(206) / 下载测速
python deploy\ecs_pptfiles.py force-selftest   # 强制刷新自测：同 key 换内容 → force 后 GET 必须换新
python deploy\ecs_site.py apply                 # 同时更新 Caddy 配置（含 /pptfiles 路由，默认 HTTPS）并再次安装本服务
python deploy\ecs_site.py verify                # 末尾含 pptfiles health 检查
```

**手动预热 / 清理缓存**：

```bash
# 预热（转换机在上传后会自动调用 `?force=1`；也可手动）：
curl -sS 'https://tool.furina.fun/pptfiles/__warm/ppt/a/<deckId>/<buildId>/compat.pptx?force=1'
curl -sS https://tool.furina.fun/pptfiles/__warm/ppt/a/<deckId>/<buildId>/preview.pdf
curl -sS https://tool.furina.fun/pptfiles/__warm/ppt/a/<deckId>/<buildId>/original.pptx

# 查看缓存占用：
curl -sS https://tool.furina.fun/pptfiles/__health
du -sh /opt/class-tools/pptfiles/ppt

# 清理全部缓存（不影响 OSS 原件；下次请求自动回源）：
systemctl stop class-tools-pptfiles && rm -rf /opt/class-tools/pptfiles/ppt/* && systemctl start class-tools-pptfiles
# 清理某个 deck：
rm -rf /opt/class-tools/pptfiles/ppt/a/<deckId>/
```

### 8.4 实测（2026-11-11 12:44–12:50）

- `/__health`：`{"ok": true, "files": 5, "bytes": 78245019, "warming": 0, "max_bytes": 5368709120}`（缓存 ~74.6MB）；
- **HEAD** `compat.pptx` → **200**，`Content-Length: 39063744`，`Content-Type: application/vnd.openxmlformats-officedocument.presentationml.presentation`，`Accept-Ranges: bytes`，`Cache-Control: public, max-age=31536000, immutable`；
- **GET** 200；**Range** `bytes=100-199` → **206**，`Content-Range: bytes 100-199/39063744`；
- **强制刷新自测（v1.1）**：上传 A(184,800B) → force 预热 → GET sha `66b1a3d2…`；同 key 覆盖 B(285,600B)
  → 普通 GET 仍 `66b1a3d2…`（旧缓存，问题复现）→ `?force=1` 预热 → 4s 后 GET sha `d05e004c…`（新内容）
  → 再次 force → 200 `unchanged`；测试对象/缓存已自动清理；
- **预热 39MB compat**：首次 `/__warm/` 后台回源耗时 **约 74s**（当时 ECS→OSS ≈0.53MB/s）；
- **本机下载（预热后，37.25MB）**：`curl --max-time 25` → **4.41s / 8.44MB/s**；完整 GET 4.07s / 9.14MB/s；
- **首次未缓存直下（38MB original.pptx，边下边发）**：14.88s / **2.56MB/s**（本次 ECS→OSS 达标）；缓存后二次下载 2.50s / **15.2MB/s**；
- 磁盘：ECS `/` 40G，已用 7.3G，可用 31G；缓存目录 `75M`（上限 5GiB 自动淘汰）。

### 8.5 回滚

```bash
systemctl disable --now class-tools-pptfiles     # 停服务（Caddy /pptfiles/* 会 502；客户端应回退 OSS 直链）
rm -rf /opt/class-tools/pptfiles /etc/systemd/system/class-tools-pptfiles.service
# Caddy 路由回滚：把 deploy/ecs_site.py 里的 pptfiles handle 去掉后重新 apply
```
## 7. 安全与边界

- `ecs_site.py` 不含任何密钥；远端命令只做文件下载/替换/Caddy reload，不含凭据；云助手执行记录留在阿里云账号内。
- 不要在前端/仓库中出现 OSS 写凭据；ECS 只读 OSS 公开对象。
- 正式域名已启用（2026-11-23 ICP 备案通过）；ECS 的 IP 入口 `http://121.196.47.2/` 仅用于本机/运维验证，不对外宣传。

## 9. 文件传输服务（drop，2026-11-11 v2.1）

> 用途：**独立「文件传输」工具**的后端——同账号（同 sid）跨设备（手机/电脑/大屏）传文件、发文字、
> 遥控指令中转，不再是大屏专属。**每个文件自上传完成起 72h（3 天）后自动删除（逐文件独立过期）**；
> 会话空闲 72h 滑动回收（有未过期文件期间不回收）；**单文件/单会话大小默认不限（磁盘是唯一限制，保留 1GiB 余量）**。
> **服务契约唯一来源：`drop/CONTRACT.md`**（接口/字段/限制/签名规则）。

### 9.1 组件

| 项 | 值 |
|---|---|
| 服务代码 | `deploy/drop_app.py` → `/opt/class-tools/drop/app.py`（v2.1，62,134 B，Python 标准库） |
| 数据根 | `/opt/class-tools/drop/`：`sessions/`（会话 JSON）、`files/`（文件实体）、`uploads/`（分片暂存）、`.secret`（HMAC secret，0600，服务自建） |
| 鉴权密钥 | `/opt/class-tools/drop/publish_key`（root:www-data 0640，来自 `deploy/cloudbase/publish_key.txt`，只在服务端用于 `Authorization: Bearer`，不打印） |
| systemd | `class-tools-drop.service`（User=www-data、`ProtectSystem=strict`、`ReadWritePaths=/opt/class-tools/drop`、Restart=always） |
| 默认策略（unit 内） | `DROP_TTL_SEC=259200`（文件 TTL=逐文件 72h；会话空闲 TTL=滑动 72h）、`DROP_MAX_FILE_BYTES=0`（不限）、`DROP_MAX_SESSION_BYTES=0`（不限）、`DROP_MAX_FILES=300`、`DROP_UPLOAD_TTL_SEC=86400`（未完成分片 24h 回收）、`DROP_URL_TTL_SEC=1800` |
| 监听 | `127.0.0.1:8093`（公网只能经 Caddy `/drop/*`） |
| Caddy | `handle /drop/* { uri strip_prefix /drop; reverse_proxy 127.0.0.1:8093 }`（HTTP 与 HTTPS-ready 三处，见 `deploy/ecs_site.py`） |
| 鉴权 RPC | `POST https://tool.furina.fun/v1/rdb/rest/rpc/class_whoami`（X-Device-Id → sid/seat/name；120s 缓存；网关不可用 503 fail closed）。迁移 `deploy/cloudbase/2026-11-11_stage_rpc.sql` |
| 健康接口 | `GET /drop/__health` → `{ok,version:"2.1",sessions,files,bytes,ttl:259200,ttl_hours:72,file_ttl:259200,session_idle_ttl:259200,max_file_bytes:0,max_session_bytes:0,max_files:300,upload_ttl:86400,disk_free,disk_reserve}` |

### 9.2 部署与验证（web 目录，系统 python）

```powershell
python deploy\ecs_drop.py probe      # 只读：systemd / 健康 / 数据目录 / Caddy 路由 / journal
python deploy\ecs_drop.py deploy     # 分片上传 app.py + publish_key → 装 unit → 重启 → 本机健康检查
python deploy\ecs_site.py apply      # 重写 Caddy 加 /drop/*（默认 HTTPS；自动备份旧 Caddyfile；caddy validate 通过才 reload）
python deploy\ecs_drop.py verify     # 公网：/drop/__health + CORS 预检 + 无 token 401
python deploy\ecs_drop.py selftest   # 测试身份真实 E2E（token 不打印/不落盘）
```

- 公网基址：`https://tool.furina.fun/drop`（2026-11-23 备案通过 + HTTPS 启用后即为正式同源地址；`http://121.196.47.2/drop` 仅调试）；
  下载 URL 由服务端按 `X-Forwarded-Proto/Host` 自动生成，无需改代码。
- 回滚：`systemctl disable --now class-tools-drop` → 去掉 `ecs_site.py` 里的 drop handle 后 `apply`；
  旧 Caddyfile 备份在 `/var/www/tool_backup/<时间戳>/Caddyfile.old`；
  数据清理 `rm -rf /opt/class-tools/drop/{sessions,files,uploads}`（不影响站点/att/pptfiles）。

### 9.3 实测（v2.1，2026-11-11 22:08）

- 部署：`deploy/ecs_drop.py deploy` 成功（9 个分片 + publish_key，publish_key 1150 B/0640 不打印内容）；
  `app.py` **62,134 B**（`VERSION=2.1`）；`class-tools-drop.service` **active/enabled**（`.instance` 文件锁 + 端口绑定双保险，单实例）。
- 本机 + 公网 `/__health` = `{"ok":true,"version":"2.1","sessions":0,"files":0,"bytes":0,"ttl":259200,"ttl_hours":72,"file_ttl":259200,"session_idle_ttl":259200,"max_file_bytes":0,"max_session_bytes":0,"max_files":300,"upload_ttl":86400,"disk_free":32102490112,"disk_reserve":1073741824}`
  → **文件 TTL=259200s（逐文件 3 天）**、**会话空闲 TTL=259200s（滑动）**、**单文件/单会话不限（0）**、磁盘余量 1GiB。
- `verify` **PASS**：health ttl/file_ttl/session_idle_ttl=259200、max=0；OPTIONS 预检 204（ACAO 回显、Allow-Headers 含 `X-Device-Id,X-Upload-Id`）；
  无 token `/open` → **401**（fail closed）；无效 token → **401 未登录**（真实 `class_whoami` 生效）。
- 真实公网 E2E（测试身份，`selftest` **28/28 PASS**，token 不打印/不落盘）：
  - 两次登录拿不同 token、同 sid；token2 `/open` 复用 token1 会话（双端互见）；`/mine` 同会话；
  - 会话创建时 `expiresAt = 创建时刻 + 259200s`（72h 空闲滑动基准）；**声明 2GiB+8MiB（旧上限以上）的文件 `init` 成功（257 片）**，不再 413；
  - 小文件分片上传→finish→事件→下载 sha256 一致，`Content-Disposition: attachment; filename*=UTF-8''…`；
  - **20MiB 文件 3 片（8MiB/chunk）**：上传 2.67s（**7.49MB/s**），下载 3.84s（**5.21MB/s**）且 sha256 一致；
    `Range: bytes=100-1123` → **206** `Content-Range: bytes 100-1123/20971520`；HEAD 200 + 正确 Content-Length；
  - token2 `/state` 可见 file×2 事件，**事件里的 downloadUrl 每次读取重新签发（30min）且实测下载 200**（3 天文件保留的关键）；
  - token2 发文字 → token1 `/state` 收到（from=测试账号）；`/cmd toast` 200、未知 op 400 中文 reason；
  - `/close` → `/mine` 为空、旧下载链接 **404**（文件已删）、**未完成分片任务也删除（chunk → 404）**、
    健康统计回到基线（sessions/files=0/0，无残留；数据目录 `sessions/index.json` 为空索引）。
- 逐文件 TTL 的删除逻辑无法在真机等 72h，由**单测注入文件时间覆盖**（85 项全绿，含：旧文件过期删除/新文件保留、
  `/state` 过期事件标记 expired 无链接、会话空闲回收、有未过期文件时会话保留、活动滑动续期）。
- 磁盘：ECS `/` 40G，已用 7.4G，**可用 30G**（v2.1 无单文件/会话业务上限，磁盘保留 ≥1GiB；不足时 init/分片/拼接返回 507）。

### 9.4 已知限制（如实）

- 单实例（端口绑定 + 数据根 `.instance` 进程锁）、无持久化：**文件逐文件自上传完成起 72h 删除**；
  **会话空闲 72h 滑动回收**（有未过期文件期间不回收；文件全过期后再按空闲规则收尾）；关闭即删全部文件与未完成分片；
  服务重启不丢会话/事件（磁盘），只丢鉴权缓存。
- 单文件/单会话大小**不限**（0）；限制来自磁盘：保留 ≥1GiB 余量，不足返回 507；300 文件/会话、文字 1 万字、每会话事件 500 条（超出丢最旧）；env 可调。
- 未完成分片 **24h 无活动**（`DROP_UPLOAD_TTL_SEC=86400`）后由 60s 清理线程回收；断点续传不跨会话/不跨服务重启（刷新后需重传）。
- 下载签名 URL 30 分钟有效，过期需重新上传/刷新事件（不提供手动续签接口）。
- 鉴权依赖班级后端（正式域名）+ `class_whoami`：不可用时**全部 API 503**（fail closed），不影响站点其它功能。
- 2C2G 单机共享 CPU/磁盘/带宽：大文件并发上传/下载会与 `/pptfiles` 下载、站点访问争资源；删除超大文件为后台线程同步操作，
  可能持续数秒~数十秒（不阻塞 API 线程）；适合班级内使用。
- 房间码 `code` 只用于人工配对展示，**不是**鉴权凭据；权限完全等于班级 token（同 sid 即同权限）。

---

## 9. 自建 PostgreSQL 监控与异地备份（2026-11-18 迁移）

> 仅 P4 切流后使用；切流前 staging 也适用同一套命令。

- **监控**：`python deploy\ecs_pg.py monitor [--json] [--install-timer]`
  - 检查：PostgreSQL/PostgREST/Caddy active、loopback API 200、staging 路由 200、最新备份年龄 ≤36h、
    磁盘 ≤85%（≥75% 预警）、连接数 <72，以及 8 个 ECS 服务 127.0.0.1:8090-8097 健康端点（2026-11-30 扩展，§14）；
  - 输出 `/var/lib/class-tools/pg-monitor.json`：原键名不变，新增 `services`、`caddy_active`、`disk_dirs_mb`、
    `journal_disk`、`disk_growth_gb_per_day`、`days_to_full`；
  - `--install-timer` 已安装 `class-tools-pg-monitor.timer`（每 10 分钟），日志 `/var/log/class-tools-pg-monitor.log`，
    并安装 logrotate（每周/保留 8 份/压缩）；
  - 失败时输出 `MONITOR_FAIL` + WARN 明细，service 状态为 failed，可用 `systemctl status class-tools-pg-monitor.service`/日志定位。
- **异地备份**：`python deploy\ecs_pg.py offsite --keep 8`
  - 本机生成 30 分钟签名 PUT URL → ECS curl 上传最新 `pg_dump` 到**私有 OSS** `furina-site-logs/pg-backup/`；
  - ECS 不留 AK/SK；本机用 `head_object` 校验大小；自动保留最近 8 份；
  - **定时化见 §15**（本机 Windows 计划任务；ECS 侧不保存 AK/SK，不能做 ECS timer）。
- 恢复演练：`pg_restore -l <dump>` 可读 + `pg_restore -d <临时库>` 34 表/函数/策略计数与 manifest 对齐。
- 异地备份可恢复性：`python deploy\migration\verify_offsite_backup.py`（自动取私有 OSS 最新 dump → 下载 → sha256 对比 ECS 本机 dump → pg_restore 临时库 → 计数 → DROP；实测 34 表/89 函数/73 策略/notices 184）。
- **数据保留/清理**：会话表、PPT 分片、旧 dump、`tool_backup` 的 dry-run/`--apply` 命令见 §13；
  监控/健康/磁盘归因与 journald 上限见 §14。

### 9.1 诊断页可见字段（P4，health_probe 并入 `cloudbase` 行，2026-11-18）

> 目标不是新增诊断行（仍 18 行），而是让「云端数据库」这一行同时反映 ECS 自建 PG 的健康度。
> 代码：`deploy/functions/health_probe/health_beat.py`（ECS job 与 CloudBase 云函数同源副本）；
> 开关：`CLASS_PG_MONITOR`（默认 `/var/lib/class-tools/pg-monitor.json`）。

- **生效范围**：仅当 `CLASS_CB_BASE` 指向自建后端（staging / selfhosted）时读取监控文件；
  CloudBase 默认模式**完全不读**，`detail/meta` 与 P3 一致（CloudBase 云函数行为不变）。
- 监控 JSON 由 `class-tools-pg-monitor.timer`（每 10 分钟）写，权限 **644 root:root**（www-data 可读）；
  job 的 systemd unit `ProtectSystem=strict` 不影响只读访问。
- **诊断页「云端数据库」行**（`public.service_health` 行 id=`cloudbase`）：

| 场景 | status | detail（页面显示） | meta.pg |
|---|---|---|---|
| 监控新鲜、`ok=true` | `ok` | `HTTP 200 · Nms · PG ok · 15 连接 · 23% 磁盘 · 备份 1h` | `status:"ok"`, `ok:true`, `age_min`, `connections`, `disk_use_pct`, `backup_age_h`, `backup_count`, `db_size`, `prod_mode`, `source`, `ts` |
| 监控 `ok=false`（pg/pgrest 异常、备份>36h、磁盘>85%、连接≥72、staging 路由非 200） | `warn`（原 ok 行降级） | `HTTP 200 · Nms · PG 异常(备份99h)`（原因片段） | `status:"warn"`, `reasons:[...]` |
| 文件缺失 / 损坏 | `warn` | `… · PG 监控缺失` | `status:"missing"` |
| `ts` 超过 30 分钟 | `warn` | `… · PG 监控过期 35 分钟` | `status:"stale"` |
| 本机（Windows，无监控目录）在 staging 模式 | 不变 | 不变 | `{skipped:true, reason:"no-monitor-file-on-host"}` |

- 与既有契约的关系：行 id/名称/分组/状态色/「巡检未更新」15 分钟降级逻辑**均不变**；只扩展
  `detail` 文案与 `meta`（页面只渲染 status/detail/`meta.paused`，新增字段不影响渲染）。
- 排障：`systemctl status class-tools-pg-monitor.service`、`tail /var/log/class-tools-pg-monitor.log`、
  `cat /var/lib/class-tools/pg-monitor.json`；`CLASS_PG_MONITOR_STRICT=1` 可在无监控目录的主机上
  强制按「缺失→warn」处理（仅排障/单测）。
- **实测（2026-11-18 15:20–15:26，staging）**：正常 `ok` + detail PG 指标；改 `ok=false/backup_age_h=99`
  → `warn` + `PG 异常(备份99h)`；改 `ts` 过期 35 分钟 → `warn` + `PG 监控过期 35 分钟`；恢复后 sha256
  `MATCH`、smoke 回 `ok`；测试账号从 staging `service_health` 读到 `meta.pg.status=ok/connections=15/disk=23%`。
- **回滚**：`git checkout` 上一版 `deploy/functions/health_probe/health_beat.py` →
  `python deploy\ecs_cron.py install`（timer 仍禁用）；下一次 health_probe 运行即恢复 P3 行文案，
  残留 `meta.pg` 不参与页面渲染、无害。PG 监控 timer/JSON 本身不受影响。

---

## 10. 产品展示页（/showcase/，2026-11-24 上线）

> 页面源码：`G:\ClassTools\class-tools-showcase\dist`（独立静态站，**不是** `web/tools/index.html`；
> 321 文件 / ≈12 MB，含五端实拍 webp 与小程序二维码；HAP / Windows ZIP 已于 2026-11-24 22:08 下架）。
> 线上入口 **https://tool.furina.fun/showcase/**。

### 10.1 为什么挂在 /showcase/ 而不是新域名

- 网站备案是「一笔网站一个号」：主站 `tool.furina.fun` = `闽ICP备2026042939号-2` +
  `闽公网安备35010202002375号`。另开域名/子站要**另办一笔网站备案**（`docs/公安联网备案/05_备案后与配套事项.md` §2），
  展示页没有这个必要；
- 同域子路径天然复用同一套备案号，页脚展示即满足「底部显著位置、可点击、能查到」；
- Caddy 是 `root * /var/www/tool` + `file_server`，`showcase/` 目录放进去就能访问，**不需要改 Caddyfile**；
- 与主站互不影响：`ecs_site.py apply` 只替换固定文件清单，不会动 `/var/www/tool/showcase/`。

### 10.2 备案信息展示（发布前必须自检）

页脚（`dist/index.html` 的 `.foot-legal` 块 + `dist/style.css` 末尾）展示：

| 元素 | 值 | 链接 |
|---|---|---|
| 版权 | `© 2026 班级工具站` | — |
| 网站备案号 | `闽ICP备2026042939号-2` | `https://beian.miit.gov.cn/` |
| 公安联网备案号 | 图标 + `闽公网安备35010202002375号` | `https://beian.mps.gov.cn/#/query/webSearch?code=35010202002375` |
| 法律文本 | `隐私政策与用户协议` | `https://tool.furina.fun/legal/` |

- 图标 `dist/media/gongan.png` = 官方 62×67 logo（与主站 `web/tools/assets/gongan.png` 同一份），页面 13px 显示；
- 桌面一行、手机折三行（`.foot-legal` 的 `@media(max-width:740px)` 让「隐私政策与用户协议」独占一行）；
- `ecs_showcase.py` 在**打包前**和**远端解包后**各校验一次（两个备案号、两个链接、图标文件、`foot-legal` 样式），
  缺任何一项直接失败——没备案号的版本发不上去；
- **重建提醒**：若展示页被外部构建重新生成（`dist` 被整目录覆盖），页脚会被冲掉；
  按本节表格补回 `index.html` 的 `.foot-legal` 块与 `style.css` 的页脚样式（`deploy/ecs_showcase.py pack` 会先拦下来）。

### 10.3 发布

```powershell
cd G:\ClassTools\web
python deploy\ecs_showcase.py apply             # 打包 → 上传 OSS → 云助手解包 → 原子切换 → 线上校验
python deploy\ecs_showcase.py verify            # 只校验（sha256 / 备案号 / 图标 / 静态资源 / gzip）
python deploy\ecs_showcase.py apply --dry-run   # 只打印远端脚本
python deploy\ecs_showcase.py pack              # 只打包（可配 --src 指定构建目录）
```

- 打包产物 `deploy/_build/showcase-site.tar.gz`（≈24 MB，已 gitignore），OSS 对象 `showcase/site.tar.gz`；
- 远端流程：`curl` 下载 → 解到 `/var/www/tool/showcase.new.<TS>` → 自检（index 大小、备案号、链接、图标、css）
  → 旧目录移到 `/var/www/tool_backup/<TS>/showcase.old` → `mv` 原子切换 → `chmod -R a+rX` →
  本机 `:80` 入口抽查四类文件；
- 耗时 ≈ 1–3 分钟（24 MB 上传 + 香港 OSS → 杭州 ECS 回源）；香港 OSS 上传慢时先 `pack`，再单独重试。

### 10.4 回滚

```bash
# ECS 上：取最近一次发布的旧目录
BK=$(ls -d /var/www/tool_backup/*/ | tail -1)
rm -rf /var/www/tool/showcase && mv "$BK/showcase.old" /var/www/tool/showcase
```

或重新 `apply` 一次（用 OSS 当前打包）。展示页回滚不影响主站，主站回滚也不影响展示页。

### 10.5 实测

- **2026-11-24 21:41（首次上线）**：`/var/www/tool/showcase` 323 文件 / 30 MB，`index.html` **12,707 B /
  sha256 `4723c496…`**；`/showcase/` 200、`/showcase/style.css` 200、`/showcase/media/gongan.png` 200
  （`image/png`）、`/showcase/media/web/campus.webp` 200；
- **2026-11-24 22:08（获取方式调整）**：321 文件 / 13 M（HAP 5.7 MB 与 Windows ZIP 11.9 MB 下架），
  `index.html` 未变（12,707 B / `4723c496…`）；`platform-access.js` 线上含「联系开发者获取测试邀请」
  「Windows 版正在开发中」；`/showcase/get/class-tools-harmony-1.0.8-emulator.hap` 与
  `/showcase/get/class-tools-windows-0.1.1-x64.zip` 均 **404**，`/showcase/get/wechat-mini.jpg` **200**；
- 本机校验：线上 `index.html` 与本地打包件 **MATCH**，两个备案号 + 两个链接 + 图标全部 OK，
  `https://tool.furina.fun/showcase/` **200 / 12,707 B**（gzip 传输 4,450 B），`http://` **308 → https**；
- 桌面 1440 宽与手机 390 宽实拍核对：页脚两个备案号可见、可点击，图标非破图；
  五端卡片、小程序二维码弹层、鸿蒙「测试邀请」弹层、Windows「开发中」状态均已逐屏核对。

### 10.6 已知边界

- `robots.txt` 用主站根目录那一份（`Allow: /`，仅屏蔽 `/board`），展示页同样可被搜索引擎索引；
- 获取方式口径（2026-11-24 22:08 起）：网页端直链、Android 直链 APK、微信小程序只给二维码
  （`get/wechat-mini.jpg`，不再提供「唤起微信」外链）、HarmonyOS 改为**联系开发者获取测试邀请**
  （邮件 `Ko_Link@outlook.com`，与法律页公开的联系方式一致，不公开 HAP）、Windows 标注**正在开发中**
  （`disabled` 徽标，不提供下载）；改口径只改 `dist/platform-access.js`（状态徽标由
  `dist/guide.js::accessAction` 的 `disabled` 分支渲染，样式在 `dist/guide.css`）；
- Android 文案仍为 beta62（主站已发到 beta67，旧 APK 仍在 `/android/` 可下载；要换版本改
  `dist/platform-access.js` 后重新 `apply`）；
- 展示页是外部构建产物（同步到 `class-tools-showcase` 仓库），文案/截图改动应在构建侧做，再做 §10.2 的页脚补回与发布。

---

## 11. 缓存分层与预压缩（2026-11-30 perf-audit cloud-01/02/03）

### 11.1 生成的缓存规则（`ecs_site.py` → Caddyfile）

| 路径 | Cache-Control | 说明 |
|---|---|---|
| `/index.html`、`/`、`/tt.json` | `public, max-age=0, must-revalidate, stale-while-revalidate=86400` | 仍每次后台重验证；允许先渲染本地副本（SWR 1 天） |
| `/assets/*`、`/favicon.ico`、`/apple-touch-icon.png`、`/robots.txt` | `public, max-age=604800, stale-while-revalidate=86400` | 沿用 7 天，附加 SWR |
| `/showcase/*` | `public, max-age=86400, stale-while-revalidate=604800` | 展示页 330 文件；发布后旧内容最长 1 天 |
| `/legal/*` | `public, max-age=86400, stale-while-revalidate=604800` | 法律页低频更新 |
| `/map/*`（不含 `/map/api/*`） | `public, max-age=86400, stale-while-revalidate=604800` | 地图静态资源；API 动态状态不缓存 |
| `/android/*`（含 APK） | `public, max-age=3600, stale-while-revalidate=86400` | Caddy 2.6.2 的 path matcher 无中缀通配（`*.apk` 不可用），用前缀匹配 |
| `/android/latest.json` | `no-cache` | 必须每次回源，避免客户端拿旧版本清单 |
| `/board*`、`/.well-known/*`、`/l/*` | `no-cache` | 实时看板/关联文件/内容链接保持原语义 |

- 规则按“通用 → 具体”顺序生成，后出现的同名 header 覆盖前面的（`/android/latest.json` 覆盖 `/android/*`）。
- **线上尚未生效**：本仓库只改配置生成；需要一次经授权、低峰的 `python deploy\ecs_site.py apply` 才会替换 `/etc/caddy/Caddyfile`。
- 生效前先本地渲染评审：

```powershell
python deploy\ecs_site.py render --out deploy\_build\Caddyfile.https.new
python deploy\ecs_site.py apply --dry-run | Select-String -Pattern 'Cache-Control' -Context 0,0
```

- 生效后回读（本机公网，只读）：

```powershell
python deploy\ecs_site.py verify
curl.exe -sSI https://tool.furina.fun/ | Select-String 'Cache-Control'
curl.exe -sSI https://tool.furina.fun/android/latest.json | Select-String 'Cache-Control'
```

- 回滚：`apply` 前自动备份到 `/var/www/tool_backup/<TS>/Caddyfile.old`，恢复后 `systemctl reload caddy`；
  或重新 `apply` 一次（按仓库当前生成配置覆盖）。

### 11.2 预压缩侧车（可选，默认关闭）

- 目的（cloud-03）：首页 1.68MB 文本每次请求由 Caddy 现场 gzip/zstd；启用侧车后直接下发 `.gz`/`.zst`，
  2 vCPU 上的压缩 CPU 与 TTFB 降为 0（磁盘成本 +约 0.5MB）。
- 兼容性：Caddy 2.6.2 的 `file_server` 支持 `precompressed`（2.5+）；本项目仍按“先 validate、再小流量”流程启用。
- 启用（需授权，仍建议先 dry-run 看脚本）：

```powershell
python deploy\ecs_site.py apply --dry-run --precompress   # 只打印脚本
python deploy\ecs_site.py render --precompress --out deploy\_build\Caddyfile.pre
# 经审核后：
python deploy\ecs_site.py apply --precompress
```

- 行为：只对 `index.html`、`tt.json` 生成 `.gz`（`gzip -9 -n`）与 `.zst`（ECS 有 zstd 时）；生成后**解压比对源文件**
  一致才 rename，失败则中止且不替换 Caddyfile（不会发旧页面）。关闭预压缩时（普通 `apply`）会删除历史侧车。
- 风险：侧车与源文件必须同发同删；`ecs_cutover.py` 等脚本重写配置时按默认（无 precompressed）生成，会把该能力关掉，
  与侧车残留共存无害但不会生效——需要时重新 `apply --precompress`。
- 回滚：再跑一次普通 `apply`（去掉 `--precompress`）即删除侧车并写回无 precompressed 的配置。
- 验证：`curl -H 'Accept-Encoding: gzip' -o NUL -w '%{size_download} %{time_starttransfer}' https://tool.furina.fun/`，
  响应体 sha 与源文件一致；`curl -H 'Accept-Encoding: zstd'` 观察 `Content-Encoding`。

---

## 12. APK 发布与保留策略（2026-11-30 perf-audit cloud-20/23）

### 12.1 发布时自动 prune（默认 dry-run）

`android_release.py` 发布成功后自动检查 ECS `/var/www/tool/android`：

- 保留 `latest.json` 当前版本 + 最近 `--keep-apk` 个回滚版本（默认 **3**）；
- 默认**只打印将删除清单**（dry-run）；加 `--prune-apply` 才删除；
- 删除前在 ECS 写 `/var/www/tool_backup/deleted-apks.txt` 清单（文件名+字节数，不复制 APK 本体）。

```powershell
python deploy\android_release.py --apk <path> --version-name 1.0.0-beta8 --version-code 91
python deploy\android_release.py ... --keep-apk 3              # 调整保留版本数
python deploy\android_release.py ... --prune-apply             # 发布成功后真正删除旧 APK
python deploy\android_release.py ... --no-prune                # 发布后不检查
```

单独执行（首次清理可先离线看脚本）：

```powershell
python deploy\android_release.py prune --keep 3 --print-script # 不连 ECS，只打印远端脚本
python deploy\android_release.py prune --keep 3                # 只读列清单（dry-run）
python deploy\android_release.py prune --keep 3 --apply        # 执行删除
```

- 回滚：旧版安装包在 OSS `android/<file>.bin` 归档里仍保留（归档兜底），需要时重新发布/上传即可；
  `latest.json` 与近期 3 个版本不受影响。
- **本机不再写 `web/android/*.apk.bin`**（cloud-23）：OSS 归档直接由 APK 上传；本机只留 `.apk`，
  历史 `.bin` 的删除属于本机清理（cloud-29，需另行确认）。

### 12.2 OSS 归档 lifecycle（可选，需 OSS 控制台/ossutil 授权）

```powershell
python deploy\android_release.py lifecycle --days 90    # 只打印建议 XML/命令，不调用 OSS 写接口
```

- 建议：仅对 `android/` 归档前缀设置 90 天过期；注意 OSS lifecycle 是前缀规则，`android/` 会同时命中
  `latest.json`，启用前需在控制台确认能否排除（或约定 `android/archive/` 前缀后再用）。
- 风险：过期删除不可恢复；首次启用前先 `ossutil ls oss://tool-furina-fun/android/` 导出对象清单。
- 回滚：控制台删除规则 / `ossutil lifecycle --method delete oss://tool-furina-fun/`。

---

## 13. 数据保留与清理命令（2026-11-30 perf-audit cloud-10/22/25/26）

> 统一安全模型：**默认 dry-run 只打印远端脚本（不连 ECS）**；`--list` 只读预览行数/文件清单；
> `--apply` 才删除。所有 `--apply` 先打印目标库与影响行数/路径，需要时先落备份，并输出回滚说明。
> 这些命令都通过云助手在 ECS 执行，不在本机直连数据库。

| 命令 | 作用 | 默认保留/宽限 | 删除前备份 |
|---|---|---|---|
| `ecs_pg.py retention --days 7` | `private.class_sessions` 过期行 + `public.login_jobs` 过期行 | 7 天宽限 | `pg_dump -t` 两张表到 `/opt/class-tools/backup/cleanup/` |
| `ecs_pg.py ppt-chunks --days 7` | `public.ppt_upload_chunks` TTL 清理（ts 毫秒） | 7 天 | `pg_dump -t` 分片表 |
| `ecs_pg.py backups --days 14 --keep-prod 7 --keep-old 2` | 旧 `*.dump` / 旧库 dump 轮转 | 14 天，且保留最近 7/2 份 | 删除文件清单（不可恢复） |
| `ecs_pg.py tool-backup --keep 12` | `/var/www/tool_backup` 发布备份目录轮转 | 最近 12 份 | 删除目录清单 |

```powershell
python deploy\ecs_pg.py retention --days 7                 # 纯 dry-run：打印脚本
python deploy\ecs_pg.py retention --days 7 --list          # 只读预览：行数/表大小
python deploy\ecs_pg.py retention --days 7 --apply         # 执行（自动备份 + VACUUM）
python deploy\ecs_pg.py ppt-chunks --days 7 --list
python deploy\ecs_pg.py backups --days 14 --list
python deploy\ecs_pg.py tool-backup --keep 12 --list
```

- 预期收益（审计口径）：会话表 15,554 行回落到有效会话量级；PPT 分片约 -30MB；旧 dump/旧库 dump
  与 tool_backup 释放数百 MB。
- 回滚：`retention`/`ppt-chunks` 的删除不可恢复，回滚介质是脚本打印的 dump（`pg_restore -l` 可读；
  含 token/口令字段，0700 root，勿外传）；`backups`/`tool-backup` 删除不可恢复，
  但 OSS 异地备份与当前发布回滚点（最新 dump / 最新 tool_backup 目录）仍保留。
- 建议节奏：先 `--list` 确认，再低峰 `--apply`；之后可挂到本机计划任务（见 §15）或 pg-monitor 之后人工执行。
- 顺带：`ecs_pg.py monitor` 已记录 `backup_count`，清理后可在 `pg-monitor.json` 复核数量。

---

## 14. 服务健康/磁盘/日志（2026-11-30 perf-audit cloud-16/18/19）

### 14.1 8 个 ECS 服务健康探测

- `ecs_pg.py monitor`（每 10 分钟 timer）新增 8 个服务的回环探测：
  `board:8090 /api/status`、`att:8091 /__health`、`pptfiles:8092 /__health`、`drop:8093 /__health`、
  `account:8094 /__health`、`map:8095 /__health`、`task-ai:8096 /__health`、
  `home-context:8097 /home-context/content/v1`；2xx=ok、503=warn（服务在但降级）、其余=fail。
- 另加：Caddy active、磁盘 ≥75% 预警 / ≥85% 失败、目录 `du -x` 归因（`/var/www/tool`、`/opt/class-tools`、
  `/opt/briefdesk`、`/var/lib/postgresql`、`/var/lib/class-tools`、`/var/log`、`/var/cache/apt`）、
  journald 占用、相对上一份 JSON 的磁盘日增速与预计满盘天数。全部写入 `/var/lib/class-tools/pg-monitor.json`
  （原有键名不变，诊断页 18 行契约不变）。
  2026-11-30 起（cloud-09）还写 `pg_stats`（`on`/`NA`）与 `pg_top_queries`（top5 total/mean 耗时，
  query 截断 160 字；health_probe 只读白名单键，不会把查询文本带上诊断页）。
- 安装/更新 monitor timer（**生产变更，需授权**；默认先 dry-run 看脚本）：

```powershell
python deploy\ecs_pg.py monitor              # 立即只跑一次（写 JSON、只读检查）
python deploy\ecs_pg.py monitor --json       # 机器可读
# 更新 timer 脚本/日志轮转（会重装 class-tools-pg-monitor.service/timer）：
python deploy\ecs_pg.py monitor --install-timer
```

- 随时人工定位（只读，不写状态）：

```powershell
python deploy\ecs_health.py probe --dry-run    # 本机打印远端检查脚本，不连 ECS
python deploy\ecs_health.py probe             # 云助手执行只读检查（8 服务 + 磁盘）
python deploy\ecs_health.py disk --json       # 只做磁盘归因
# 已部署到 ECS 本地时（任意目录）：
python3 ecs_health.py local --json
```

- 验证：停一个服务 → 10 分钟内 monitor `MONITOR_FAIL`/`SVCWARN`；诊断页 cloudbase 行在 PG 异常时降级
  （服务健康只进 JSON/日志，不改变 18 行页面契约）。

### 14.2 journald 上限与监控日志轮转

- `ecs_site.py apply` 现在写入 `/etc/systemd/journald.conf.d/99-class-tools.conf`：
  `SystemMaxUse=500M`、`SystemMaxFileSize=50M`、`MaxRetentionSec=180day`（保留 180 天但总占用封顶，cloud-18）。
- `ecs_pg.py monitor --install-timer` 额外安装 `/etc/logrotate.d/class-tools-pg-monitor`（每周轮转、保留 8 份、
  compress），解决监控日志无轮转问题。
- 应用方式：`apply` 或 `monitor --install-timer` 均为生产变更，需授权与低峰窗口；验证
  `journalctl --disk-usage`、`du -sh /var/log/caddy`、`ls /var/log/class-tools-pg-monitor.log*`。

---

## 15. 备份异地定时化（2026-11-30 perf-audit cloud-14）

> `ecs_pg.py offsite` 必须在本机运行：它用本机 AK/SK 生成 30 分钟签名 PUT URL，ECS 侧不保存 AK/SK
> （这是既有安全边界）。因此**不能**做成 ECS 端 timer；用本机 Windows 计划任务最稳妥。

```powershell
# 1) 手动先验证一次（只读取最新 dump + 生成签名 URL；--dry-run 会先查远端最新备份再打印目标）：
cd G:\ClassTools\web
python deploy\ecs_pg.py offsite --keep 8

# 2) 注册本机每日 04:10 计划任务（示例；请按本机 python 绝对路径调整）：
schtasks /Create /TN "ClassTools-PG-Offsite" /SC DAILY /ST 04:10 /F ^
  /TR "cmd /c cd /d G:\ClassTools\web && python deploy\ecs_pg.py offsite --keep 8 >> G:\ClassTools\web\deploy\_build\offsite.log 2>&1"

# 3) 查看/删除：
schtasks /Query /TN "ClassTools-PG-Offsite" /V /FO LIST
schtasks /Delete /TN "ClassTools-PG-Offsite" /F

# 4) 恢复演练（季度）：python deploy\migration\verify_offsite_backup.py
```

- 若将来备份机换成 Linux，可用同样安全模型的本机 systemd timer：

```ini
# /etc/systemd/system/class-tools-pg-offsite.service
[Service]
Type=oneshot
WorkingDirectory=/opt/ClassTools/web
ExecStart=/usr/bin/python3 deploy/ecs_pg.py offsite --keep 8
# /etc/systemd/system/class-tools-pg-offsite.timer
[Timer]
OnCalendar=*-*-* 04:10:00
Persistent=true
```

- 风险：本机离线/休眠时会跳过（`Persistent=true` 需 Linux timer）；`offsite` 会删除 OSS 上超过 `--keep` 的份数，
  先确认 `head_object` 校验通过再让计划任务长期运行。回滚：`schtasks /Delete` 停用即可，不影响已有备份。

---

## 16. 待确认生产变更（deferred，本仓库不改线上）

> 下列项已在本次审计修复中**只做方案/命令记录**，不与代码一起 apply；执行前需对应授权与低峰窗口。

| id | 方案要点 | 主要风险 | 关键命令/入口 | 回滚 |
|---|---|---|---|---|
| cloud-04 | Caddy 2.6.2 → 官方 apt 源新版本，先 staging `caddy validate` + 端口回归 | 曾有 apply 误写掉 443 事故；需旧二进制/旧 Caddyfile 备份 | `caddy version`；官方 apt 源安装；`systemctl reload caddy` | 保留旧二进制 + `/var/www/tool_backup/*/Caddyfile.old` |
| cloud-05 | 接阿里云 CDN：源站 ECS/OSS；静态路径按 §11 TTL 配置，HTML/API 走重验证 | 域名/证书/刷新流程；PPT 签名 URL 不可误缓存 | CDN 控制台 + DNS CNAME；回源 HOST=tool.furina.fun | 删除 CDN 加速域名、DNS 指回 ECS |
| cloud-06 | DNS 多 A/TTL 300 + 备用入口或 CDN；做 `dig`+证书+首页 200 的一分钟切换演练 | 极低；备用入口需先可用/备案 | `deploy/domain_switch.py`（手动切换/回滚） | 改回原 A 记录（`deploy/_dns_backup/` 有备份） |
| cloud-07 | `ecs_pg.py pgrest-plan` 生成的 db-pool=15/超时/行数/日志级别，低峰改配置并重启 | db-max-rows 需确认四端分页；log-level 降低会少请求级日志 | `python deploy\ecs_pg.py pgrest-plan` | 备份 `pgrest.conf` 后 `systemctl restart class-tools-pgrest` |
| cloud-09 | `shared_preload_libraries='pg_stat_statements'` + CREATE EXTENSION + monitor 写 top 查询；`track_io_timing=on`、慢查询 200ms | 需重启 PG（PostgREST 短暂重连）；脚本已做幂等/失败自动回滚配置 | `python deploy\ecs_pg.py pg-stats plan / enable --apply / check --apply`（§17.1） | 删除 conf.d 片段 + 重启 PG；详见 §17.1 |
| cloud-11 | 通知 meta 在 RPC 内一次解析身份、payload 逐项改纯 JSON 判断 | 输出必须与旧实现逐字节一致（sha 校验），四端通知页回归 | `deploy/migration/2026-11-30_notice_meta_roleset_draft.sql`（草稿）+ `2026-11-30_set_auth_eval.md` | 恢复旧函数体（草稿 §3） |
| cloud-12 | 高频 RLS 策略改 `using ((select auth_ok()) and ...)`，staging 复制库先 EXPLAIN 验证 | 语义错误会越权/误拒（76 条逐条回归） | 本轮只评估：`deploy/migration/2026-11-30_set_auth_eval.md` §4 | 按 pg_policies 备份重建策略 |
| cloud-13 | 补 `notices(archived, ts DESC)`、`marks(seat, kind)` 两条索引（长表已有索引不重复建） | 写放大可忽略；CONCURRENTLY 失败会留下无效索引需 DROP 重跑 | `deploy/migration/2026-11-30_notices_marks_indexes.sql`（§17.2） | `DROP INDEX CONCURRENTLY`（文件 §5） |
| cloud-17 | 8 个 Python 服务 unit 加 `MemoryMax`/`CPUQuota`/`TimeoutStopSec`（默认保守、可配）；Caddy 全局 `timeouts` 未做 | 阈值过低会被 OOM kill/限流，需部署后观察 systemd-cgtop | `deploy/service_limits.py` + 各 `ecs_*.py deploy`（§18） | `render --reset` 生成 drop-in 回滚（§18.4） |
| cloud-21 | 四端新版齐后开 `NOTICE_ATTACH_EXTERNALIZE`，外置 41 个附件并清理归档正文 | 旧客户端只认 data URI；归档正文需先备份 | 附件服务 `attachments/README.md` §2 | 关开关 + 从备份恢复正文 |
| cloud-28 | 清理旧库 `class_tools`（73MB）、CloudBase 到期副本、快照残留 | CloudBase 回滚档已移除；旧库仅作人工比对，删除前确认 cut 库备份 | `dropdb class_tools`（确认 cut 库备份后）；云控制台删快照 | 保留最近 dump；快照删除不可恢复 |
| cloud-29 | 本机清理：`web/android/*.bin`、`tools/tests` 旧产物、`_backup` 等约 70GB | 误删未跟踪但仍有用的产物；需先列清单 | 先 `Get-ChildItem`/`du` 列清单，确认后删除 | 归档到 `releases/` 或外部盘后再删 |

> 上表中 cloud-09/13 的操作细节见 §17，cloud-17 见 §18，cloud-04/05/06 的一页式方案见 §19；
> cloud-11/12 的评估与迁移草稿见 `deploy/migration/2026-11-30_set_auth_eval.md`。
> 2026-11-30 第二轮（cloud-w2）新增的命令全部**默认 dry-run**，只有显式 `--apply` 才执行生产动作。

---

## 17. PostgreSQL 可观测性与索引（2026-11-30 perf-audit cloud-09/13）

### 17.1 pg_stat_statements（cloud-09）

现状：无 `shared_preload_libraries`、无 `pg_stat_statements`，`log_min_duration_statement=1000`
（只记录 >1s）；监控只有存活/连接/磁盘，慢查询不可见、索引缺少证据（cloud-13 因此一直挂着）。

```powershell
cd G:\ClassTools\web
# 1) 纯离线计划：建议值、ECS 操作步骤、风险、回滚（不连 ECS）
python deploy\ecs_pg.py pg-stats plan
# 2) 打印可重复执行的启用脚本（默认 dry-run，不连 ECS）
python deploy\ecs_pg.py pg-stats enable
# 3) 低峰窗口、经授权后执行：备份 → 写 conf.d → 重启 PG → CREATE EXTENSION → 校验
python deploy\ecs_pg.py pg-stats enable --apply
# 4) 只读校验（配置/扩展/top5 慢查询；--apply 也只读）
python deploy\ecs_pg.py pg-stats check --apply
# 5) 可选：让 10 分钟监控写入 pg_stats/pg_top_queries（需授权，重装 monitor timer）
python deploy\ecs_pg.py monitor --install-timer
```

- 写入内容（单独片段 `/etc/postgresql/18/main/conf.d/20-classtools-pg-stats.conf`，不改 `10-classtools.conf`）：
  `shared_preload_libraries='pg_stat_statements'`（保留已有库再追加）、`pg_stat_statements.max=5000`、
  `pg_stat_statements.track=all`（RPC/函数内部嵌套 SQL 也统计）、`track_io_timing=on`、
  `log_min_duration_statement=200`。
- 幂等：脚本先读当前 `SHOW` 值；已达标不重启、不 reload，只补 `CREATE EXTENSION`/校验；
  `shared_preload_libraries`/`.max` 需要重启时才重启（PostgREST 会自动重连，约 1–2s）；
  重启失败自动删除/恢复配置片段并尝试启动 PG。
- 参数可配：`CLASS_PG_STATS_MAX`、`CLASS_PG_STATS_TRACK`（top/all/none）、
  `CLASS_PG_STATS_TRACK_IO_TIMING`（on/off）、`CLASS_PG_STATS_LOG_MIN_MS`；
  新装/重装时 `CLASS_PG_STATS_PROVISION=1` 可让 `provision` 直接写入（默认关闭，行为不变）。
- 风险：需重启 PG（低峰 + 有人值守）；`track=all` + `track_io_timing` 有少量固定开销；
  200ms 慢查询日志会增加 journal 量（受 journald 500M 上限保护，cloud-18）。
- 回滚：`rm -f /etc/postgresql/18/main/conf.d/20-classtools-pg-stats.conf && pg_ctlcluster 18 main restart`
  （脚本会打印当次备份目录与 before 快照 `/var/lib/class-tools/pg-stats-before.txt`，仅 GUC 值、无凭据）；
  可选 `DROP EXTENSION IF EXISTS pg_stat_statements;`。
- 验收：`pg-stats check --apply` 输出 `PG_STATS_CHECK_OK` + top5；`SHOW shared_preload_libraries` 含目标库；
  PostgREST root 200；观察 24h 无 5xx、P50 无回退。

### 17.2 通知/标记索引（cloud-13）

证据：切流快照中 `public.notices` 只有 `notices_pkey`/`notices_audience_idx`，
`public.marks` 只有 `marks_pkey`；PLAN.md 遗留的 `power_history(roomverify,ts)`、`visits(ts)`、
`poll_votes(poll_id)` 在快照里已存在，不重复建。

```powershell
# 先本地 dry-run 评审远端脚本（不连 ECS；SQL 含 CONCURRENTLY，必须事务外执行）
python deploy\ecs_pg.py apply-sql --file deploy\migration\2026-11-30_notices_marks_indexes.sql --db class_tools_cut --dry-run
# 授权后、低峰窗口（建议 02:00–05:00，避开 03:30 备份）执行：
python deploy\ecs_pg.py apply-sql --file deploy\migration\2026-11-30_notices_marks_indexes.sql --db class_tools_cut
```

- 索引：`notices_archived_ts_idx (archived, ts DESC)`、`marks_seat_kind_idx (seat, kind)`；
  均 `CREATE INDEX CONCURRENTLY IF NOT EXISTS`，可重复执行，不锁写。
- 前置：先按 17.1 用 `pg_stat_statements` 证据确认是顺序扫描（避免盲建）。
- 失败处理：`CONCURRENTLY` 失败留下 `indisvalid=false` 的索引，按 SQL 文件 §4 查到后
  `DROP INDEX CONCURRENTLY` 再重跑（不影响查询与写入）。
- 回滚：SQL 文件 §5 的 `DROP INDEX CONCURRENTLY IF EXISTS ...`（同样事务外执行）。
- 验收：SQL 文件 §4 的 `indisvalid`/`idx_scan`/`EXPLAIN (ANALYZE)`；四端通知/marks 列表回归。

---

## 18. 8 个 Python 服务资源上限（2026-11-30 perf-audit cloud-17）

8 个服务（8090–8097）都是每请求一线程的 ThreadingHTTPServer/uvicorn，原 unit 无内存/CPU/停止超时上限。
本轮把上限做成**唯一来源** `deploy/service_limits.py`，各部署脚本生成 unit 时注入（带标记的托管块），
默认值如下（保守；2 vCPU / 3.6GiB 可用内存）：

| 服务 | unit | MemoryMax | CPUQuota | TimeoutStopSec |
| --- | --- | --- | --- | --- |
| board 8090 | briefdesk-board | 512M | 80% | 15s |
| att 8091 | class-tools-att | 256M | 50% | 10s |
| pptfiles 8092 | class-tools-pptfiles | 384M | 80% | 15s |
| drop 8093 | class-tools-drop | 512M | 80% | 15s |
| account 8094 | class-tools-account | 256M | 50% | 10s |
| map 8095 | class-tools-map | 128M | 25% | 10s |
| task-ai 8096 | class-tools-task-ai | 512M | 100% | 15s |
| home-context 8097 | class-tools-home-context-api | 512M | 100% | 15s |

> `CPUQuota=100%` = 1 核（2 vCPU 机器的一半），不是整机；`MemoryMax` 是硬上限（超限会 OOM kill，
> 各 unit 的 Restart 会自愈）；`TimeoutStopSec` 只影响停止/重启等待。

### 18.1 预览（纯离线 dry-run）

```powershell
cd G:\ClassTools\web
python deploy\service_limits.py plan                                # 默认值/覆盖方式/风险/验收/回滚
python deploy\service_limits.py render --service all                # 8 个 unit 片段
python deploy\service_limits.py render --service drop --memory-max 768M --cpu-quota 100%
python deploy\service_limits.py render --service board --format dropin   # board 的 drop-in
python deploy\service_limits.py render --reset --format dropin      # 回滚片段
```

参数可配（部署脚本生成 unit 时读取；也可用于 render 预览）：

- 环境变量（服务级 → 全局兜底）：`CLASS_LIMIT_<SERVICE>_MEMORY_MAX` / `_CPU_QUOTA` / `_TIMEOUT_STOP_SEC` /
  `_TASKS_MAX`，以及 `CLASS_LIMIT_MEMORY_MAX` / `_CPU_QUOTA` / `_TIMEOUT_STOP_SEC`；
  例：`set CLASS_LIMIT_TASK_AI_MEMORY_MAX=768M`（service 名大写、`-`→`_`）；
- 各部署命令的 `--memory-max / --cpu-quota / --timeout-stop-sec / --tasks-max`；
- `TasksMax` 默认不写（需先压测班级 70 人并发再决定）。

负责生成的部署脚本（均已接入，`--dry-run` 类命令会展示含托管块的 unit）：

| 服务 | 生成/部署入口 |
| --- | --- |
| att | `python deploy\ecs_attachments.py deploy` |
| pptfiles | `python deploy\ecs_pptfiles.py deploy` |
| drop | `python deploy\ecs_drop.py deploy` |
| account | `python deploy\ecs_account.py deploy` |
| map | `python deploy\ecs_map.py deploy` |
| task-ai | `python deploy\ecs_task_ai.py deploy`（`--dry-run` 可看完整脚本/unit） |
| home-context | `python deploy\ecs_home_context.py`（api.service 静态文件已含默认块，部署时按参数重渲染） |
| board | unit 不在本仓库（briefdesk 仓）；按 18.2 手工装 drop-in |

### 18.2 board 的 drop-in（生产变更，需授权）

```bash
# 在 ECS 执行；内容来自本机 `python deploy\service_limits.py render --service board --format dropin`
install -d -m 0755 /etc/systemd/system/briefdesk-board.service.d
cat > /etc/systemd/system/briefdesk-board.service.d/99-cloud-17-limits.conf <<'EOF'
[Service]
MemoryMax=512M
CPUQuota=80%
TimeoutStopSec=15s
EOF
systemctl daemon-reload
# 不需要 restart 即生效；为确认可用 restart briefdesk-board（会短暂中断 /api/*）
```

### 18.3 验收

```bash
systemctl show -p MemoryMax -p CPUQuotaPerSecUSec -p TimeoutStopUSec class-tools-drop
systemd-cgtop -m --iterations=1 | grep -E 'class-tools|briefdesk'   # 实际占用
curl -m 5 http://127.0.0.1:8093/__health; echo
journalctl -u class-tools-drop -n 50 --no-pager   # 上线 24h 检查有无 OOM/kill
```

压测建议：20–50 并发上传/下载、通知刷新；若 `MemoryMax` 触发 OOM kill 或 `CPUQuota` 明显限流，
按服务用 `--memory-max/--cpu-quota` 上调后重新 deploy。

### 18.4 回滚

不改旧 unit、不改 git：用 `render --reset --format dropin` 生成同路径 drop-in 覆盖托管块：

```bash
cat > /etc/systemd/system/class-tools-drop.service.d/99-cloud-17-limits.conf <<'EOF'
[Service]
MemoryMax=infinity
CPUQuota=
TimeoutStopSec=90s
EOF
systemctl daemon-reload
```

（同样的回滚片段适用于 8 个 service；board 路径见 18.2。）若想回到无 drop-in 状态，
删除该文件后 `daemon-reload`，再按旧版本部署脚本重装 unit 即可。

---

## 19. Caddy 升级 / CDN / DNS 故障切换（2026-11-30 perf-audit cloud-04/05/06）

> 以下三项都**不在本轮执行**：涉及系统二进制、域名/证书/计费与控制台操作，登记为待确认生产变更。
> 共同前提：低峰窗口、有人值守、先备份、先 dry-run/validate、准备回滚。

### 19.1 Caddy 2.6.2 → 官方源新版本（cloud-04）

现状：Caddy **2.6.2**（2022 年），配置 `/etc/caddy/Caddyfile`；安装来源未在文档记录，
升级前必须先确认来源。落后版本缺 HTTP/2 Rapid Reset 等安全修复与新日志能力（cloud-18 的访问日志压缩依赖新版本）。

```bash
# 0) 现状确认（只读）
which caddy; caddy version; dpkg -l | grep -i caddy || true; systemctl cat caddy
# 1) 备份（每次 apply 也会备份 Caddyfile 到 /var/www/tool_backup/<TS>/）
TS=$(date +%Y%m%d-%H%M%S); BK=/opt/class-tools/caddy_upgrade/$TS; mkdir -p "$BK"
cp -a /etc/caddy/Caddyfile "$BK/Caddyfile.old"; cp -a "$(command -v caddy)" "$BK/caddy-2.6.2.bak"
cp -a /etc/systemd/system/caddy.service "$BK/caddy.service.old" 2>/dev/null || true
caddy version > "$BK/version.old"
# 2) 本机渲染新 Caddyfile（不连 ECS），上传后用新二进制 validate（不替换 active）
#    python deploy\ecs_site.py render --out Caddyfile.new
# 3) 安装官方 apt 源（Ubuntu；以官方文档为准）
sudo apt-get install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' \
  | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' \
  | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt-get update && sudo apt-get install -y caddy
# 4) 先 validate 再重启（二进制替换必须 restart，不能只 reload）
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile && systemctl restart caddy
# 5) 回归
caddy version; systemctl is-active caddy; journalctl -u caddy -n 60 --no-pager
curl -sI https://tool.furina.fun/ | head -3
curl -sI http://tool.furina.fun/ | head -3            # 期望 308 → https
curl --http3 -sI https://tool.furina.fun/ | head -3    # HTTP/3 可用
```

- 风险：历史上曾有 apply 误写掉 443 的事故（ECS_DEPLOY.md §5），升级期间证书/HTTP3 行为可能变化；
  apt 版 Caddy 与手工二进制混装时，systemd 的 `ExecStart` 路径必须已指向真正使用的新二进制
  （`systemctl cat caddy` 确认；如仍指 `/usr/local/bin/caddy`，改 unit 指向 `/usr/bin/caddy` 再 restart）。
- 回滚（任一步失败立即执行）：
  `systemctl stop caddy` → 恢复 `$BK/caddy-2.6.2.bak` 到原路径（或 apt remove 后放回）→
  恢复 `$BK/caddy.service.old`（如改过）→ `systemctl daemon-reload && systemctl start caddy`；
  Caddyfile 用 `$BK/Caddyfile.old` 或 `/var/www/tool_backup/<TS>/Caddyfile.old` 覆盖后 reload。
- 验收：新版本号、80→443 跳转、证书有效、首页与 8 个服务路由 200、`/v1/rdb/rest/` 401（未带凭据）、
  观察 24h 5xx=0。升级完成后再评估启用新版 `log` 压缩（cloud-18 收尾）。

### 19.2 接入阿里云 CDN（cloud-05）

现状：无 CDN；`tool.furina.fun` 单 A → `121.196.47.2`；641MB 静态站与 API/8 个 Python 服务同域单机直出。

目标：静态前缀走 CDN 缓存，**动态/鉴权路径永不缓存**，HTML 保持重验证；ECS 带宽/CPU 让给 API。
控制台步骤（阿里云 CDN，需域名已备案，费用按量确认）：

1. 添加加速域名（建议先用 `cdn.furina.fun` 子域演练，稳定后再考虑主域）；业务类型「图片小文件」；
   加速区域「中国内地」（全球需额外成本/合规确认）。
2. 源站：IP 源 `121.196.47.2`，端口 443，回源协议 HTTPS，回源 HOST `tool.furina.fun`，SNI 开启。
3. 缓存规则（优先级从高到低）：
   - **不缓存**：`/v1/*`、`/att/*`、`/drop/*`、`/account/*`、`/map/api/*`、`/task-ai/*`、
     `/home-context/*`、`/api/*`、`/board*`（API/鉴权/签名 URL）；
   - **不缓存/回源验证**：`/`、`/index.html`、`/tt.json`、`/android/latest.json`
     （浏览器侧仍用 cloud-01 的 stale-while-revalidate，发布后主动刷新）；
   - **缓存**：`/assets/*`、`/showcase/*`、`/legal/*`、静态 `/map/*`（1–7 天，开忽略参数）；`/android/*` 1 小时；
   - **`/pptfiles/*` 不缓存**（签名 URL 鉴权 + ECS 本地 LRU 是既定行为，避免越权/错内容）。
4. HTTPS：配置证书并强制 HTTPS（可复用阿里云免费证书；源站协议 HTTPS、回源 SNI 正确）。
5. DNS：加速域名 CNAME 到 CDN 分配的 CNAME；若直接切主域，需同时更新证书与回源 HOST。
6. 发布流程：发布后刷新 `/`、`/index.html`、`/tt.json`、`/android/latest.json`（控制台/API），
   或在页面 URL 用版本号 query 强刷；把刷新步骤写进发布清单。

- 风险：误缓存 API/PPT 签名 URL → 越权或错内容（规则必须优先排除）；证书/DNS 切换窗口；
  流量计费需成本确认；备案主体一致。
- 回滚：控制台停用/删除加速域名（或把缓存规则改成全部不缓存），DNS 恢复 A → ECS
  （`python deploy\domain_switch.py status` 核对；`restore --file deploy\_dns_backup\<TS>.json`）；
  `curl -I` 确认响应头来自源站。
- 验收：CDN 控制台命中率/回源带宽；多地 `curl -w '%{time_starttransfer}'` 对比；ECS Caddy 日志静态请求下降；
  API 无凭据 401/带测试身份 200 不变；发布一次验证刷新流程；手机 4G 实测首屏。

### 19.3 DNS 故障切换（cloud-06）

现状：`tool` 单 A 记录（TTL 600）→ 单台 ECS；无备用实例，`deploy/domain_switch.py` 为手动切换工具。

```powershell
# 只读现状
python deploy\domain_switch.py status
# 切换/回滚演练（--dry-run 只打印；真正写操作需授权）
python deploy\domain_switch.py to-ecs --dry-run
# python deploy\domain_switch.py restore --file deploy\_dns_backup\<TS>.json
# 生效轮询（阿里 DoH）
python deploy\domain_switch.py wait --timeout 600
```

1. **降 TTL**：DNS 控制台把 `tool` 的 TTL 600 → 300（等待旧 TTL 过期 ≥10 分钟）。
   `domain_switch.py` 里的 TTL/ECS_IP 是常量，换备用 IP 前需改常量或走控制台；本轮不改代码。
2. **准备备用入口**（三选一，需先落地再演练）：
   - 另开一台轻量 ECS 冷备：预装 Caddy + 同一静态站 + 同域名证书（DNS-01 或切换后 HTTP-01）；
   - 阿里云 OSS 静态站只读降级页（API 不可用，仅公告/引导）；
   - 先落地 §19.2 CDN，由 CDN 多节点兜底（推荐与 CDN 一起决策）。
3. **故障判定（1 分钟）**：`curl -sS -o /dev/null -w '%{http_code}' https://tool.furina.fun/`；
   `dig +short tool.furina.fun`；证书 `openssl s_client -connect tool.furina.fun:443 -servername tool.furina.fun </dev/null | openssl x509 -noout -enddate`；
   `python deploy\ecs_health.py probe`（8 服务 + 磁盘）。
4. **切换**：`domain_switch.py status` 记录当前记录 → 控制台把 A 指向备用 IP
   （或按 `_dns_backup` 里的记录用 `domain_switch.py restore`）→ `wait --timeout 600` 确认公共 DNS 生效。
5. **回滚**：`python deploy\domain_switch.py restore --file deploy\_dns_backup\<TS>.json`
   （或控制台改回原 A `121.196.47.2`）→ `wait` 确认 → 复验首页/证书/API。

- 风险：低（只动 `tool` 一条记录，脚本会先备份）；备用入口需已可用且备案；TTL 缓存期内仍有 5–10 分钟尾延迟；
  切换期间证书必须与域名匹配（同一域名证书可复用）。
- 验收：完整演练一次「切换 + 回滚」并记录耗时（目标 <5 分钟生效）；`dig` 多地解析；首页 200、
  `/v1/rdb/rest/` 无凭据 401、证书有效期正常；演练记录写入变更日志。

