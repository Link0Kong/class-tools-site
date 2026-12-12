# 知识服务与 KMD 图片交换

交付的 Caddy 配置为既有站点预留同源的 `/knowledge/` 和 `/knowledge-api/`。知识服务位于 `deploy/knowledge`，静态目录仅暴露 `tools/knowledge`。前端、原生端和控制端使用相同的 JSON API。书写和读取分别针对草稿与已发布快照。静态目录中的 `knowledge-ai-format.md` 是面向 AI 的生成规范，`core/registry.json` 是对应的机器注册表。

## 身份与接口约定

网页带 `X-Device-Id` 或 `X-Class-Token`，原生端沿用现有班级会话。服务对班级网关调用 `class_whoami` 和 `auth_is_admin`。当前账号表 `private.class_ids` 是单班名单，`class_whoami` 返回本人 sid、seat、name。服务绑定的 `KNOWLEDGE_CLASS_ID` 作为该名册的班级标识。接入其他班级时应从受信任的名册服务获得实际班级归属。业务请求中的 classId 不授予身份。

未登录用户凭仍有效的公开分享钥匙读取指定文章；其余读取遵循发布范围。创作和内容管理须在已登记的 WPF 服务控制台内使用。管理员或获得本班创作授权的作者可编辑，发布由本班管理员确认。响应主体为 JSON 对象。错误为 `{"error":{"code":"revision_conflict","message":"…","field":"baseRevision"}}`，诊断可附 `line`。错误状态使用 401、403、404、409、413、422 与 503。受保护对象的访问拒绝和不存在统一返回 404。正文、私有图片和查询的 HTTP 响应均为 `private, no-store`。

下表省略 `/knowledge-api`。列表使用 `limit` 和 `offset`，默认 30、上限 100。目录会返回启用条目和当前身份能读取的文章中使用的分类、专栏。管理目录详情使用 `?all=1`。

| 方法与路径 | 输入及结果 |
| --- | --- |
| GET /me | sid、name、classId、console、feedEnabled、canCreate、isAdmin、aiEnabled、scheduleEnabled。管理能力需要已登记设备和对应班级角色 |
| GET /compatibility | 当前 protocolVersion、rendererVersion、components 注册表 |
| PUT /admin/components/{type} | 本班管理员提交 `{enabled}`。兼容接口对各类型返回 enabled。停用后禁止新发布、回滚发布和推广含该组件的共享模板，同时保留已发布文章的显示 |
| POST /ai/assist | 仅授权创作者。提交 `{instruction,mode:"article"或"block",document?或block?,componentType?,confirmExternal:true}`。返回校验后的 `{document,block?}` 供预览 |
| POST /import 或 /validate | `{document}`。返回复核的 KMD。Markdown、HTML、CSV 文件由共享导入器定位原文与错误行，传输规范结构到服务端复核 |
| POST /import/chatgpt | 授权创作者提交 `{url}`，返回 `{title,messages:[{role,text,attachments}]}` 供本次预览。服务只向 ChatGPT 的匿名分享端点读取指定快照，使用准确匹配的官方主机和分享 ID，不转发班级会话。分享不可用或格式不兼容返回 422，过大返回 413，限流返回 429，上游故障返回 502。选择范围后仍通过原有的 KMD 复核、保存草稿与发布接口。 |
| GET /articles | `q,category,collection,tag,view,limit,offset`。latest 按首次发布排序，recent 按最近更新排序，其余支持 popular、recommended、bookmarks、history、drafts、archived。返回 items 和按同一访问条件计算的 total |
| PUT /articles/{id}/draft | `{document,baseRevision}`。新建填 0。响应含 id、revision、version、status、scope、share。带交换包时额外返回完成资源重映射的 document |
| GET /articles/{id}/draft | 当前可编辑文档、服务器修订号、发布范围、指定成员 |
| GET /articles/{id}/drafts 或 /drafts/{revision} | 列出最近四十次保存，或读取单次草稿。创作者可将指定文稿以当前 baseRevision 保存为新修订 |
| POST /articles/{id}/review | `{baseRevision}` 送交管理员。已发布版本在审核期间继续按原范围展示 |
| POST /articles/{id}/publish | `{baseRevision,scope,members?}`。scope 取 self、members、class、site、public。缺省沿用当前范围，初次是 class。members 是本班可匹配的成员标识。管理员在已登记控制台确认发布 |
| GET /articles/{id} 或 /articles/{id}/export | 返回已授权的 document、version、revision、scope、status、canEdit、bookmarked、liked、progress。公开链接传 `share`；导出传 `format`，JSON/KMD/Markdown 资源包规则见下 |
| GET /articles/{id}/access | 每次复验当前凭证或公开 share，返回发布版本及个人互动状态，SQL 仅读元信息。缓存的版本号不同须重新获取正文；撤权和内容关闭返回 404 |
| GET /articles/{id}/versions 或 /versions/{version} | 发布版本列表或快照，仅作者与本班管理员 |
| POST /articles/{id}/rollback | `{version,baseRevision}`。重新验证历史内容并追加新发布版本。该动作沿用当前发布范围，操作前须核对当前受众 |
| POST /articles/{id}/withdraw、/archive、/restore | `{baseRevision}`。立即关闭发布入口；恢复归档后回到草稿，需主动发布 |
| POST /articles/{id}/assets | `{name,mime,data}`，data 为 Base64。图片检查后返回 id、name、mime、size |
| GET /articles/{id}/assets、/assets/{key} | 前者为编辑用资源列表；后者返回授权图片字节，公开分享须带 share。仅当前发布文稿引用的图片可由读者访问 |
| DELETE /articles/{id}/assets/{key} | JSON 空对象。当前草稿、保留草稿或任何历史发布仍引用时返回 409 |
| PUT /articles/{id}/bookmark、/like | `{enabled:true/false}`，更新当前身份的状态 |
| POST /articles/{id}/read | `{progress:0..1}` 推进阅读最高进度。附加 `version,blockId,positionRevision` 时以修订号保存本次位置，旧设备打开文章不会清零 |
| GET /feed | mode 支持 for_you、related、trending。related 需要 article。可带 q、category、collection、tag、limit。续页使用 nextCursor，同一身份和查询有效 15 分钟，过期返回 409，每页重新核对可见性 |
| GET 或 PUT /preferences | 本人个性化开关 personalized 和最多 32 个学科或标签 interests |
| PUT 或 POST /articles/{id}/dismiss | `{enabled:true}` 减少此文推荐，false 撤销 |
| GET /notes/export | 同一数据库快照内导出本人的全部非空记录 |
| GET /notes | 按修订时间分页读取本人记录，含 article、block、text、revision、updatedAt |
| GET 或 PUT /notes/{id}/{block} | 按身份独立保存。写入需要 text 和 baseRevision，修订冲突返回 409。已撤回文章的原记录可从个人入口读取、导出或清空 |
| POST /articles/{id}/corrections | 登录读者通过 `{text}` 私下提交纠错，由本班管理员处理 |
| GET /articles/{id}/stats | 返回 readers、bookmarks、likes 的汇总。作者和本班管理员可查 |
| GET /catalog/{categories,collections,templates} | `{items:[{id,name,enabled,document?,shared?}]}`。个人模板对创建者可见 |
| PUT /catalog/{kind}/{id} | `{name,enabled,document?,shared?}`。管理员管理班级目录。授权创作者可保存与修改自己的自包含模板；管理员可设 shared=true 将模板共享给全班 |
| GET /admin/creators，PUT /admin/creators/{sid} | 授予或撤销本班创作者资格，写入 `{enabled}` |
| GET /admin/feedback，PATCH /admin/feedback/{id} | 读取本班纠错队列，`{hidden?,resolved?}` 控制显示和处理状态 |
| POST /articles/{id}/recommend，GET /admin/audit | 推荐使用 `{enabled}`，审计列出本班的文章、操作者、动作与时间 |

每次草稿保存、发布、撤回、恢复、回滚、送审均可传 `Idempotency-Key`。同一成员、请求路径、方法、请求体和编号的重试返回原回执；不同内容重用编号返回 409。数据库事务同时写入快照、行版本、受众、审计与回执。并发保存的失败端可下载当前草稿并合并。客户端可以把失败的原始输入留在按身份隔离的恢复区。

## 已发布文章的文件导出

文章响应含 `fileExports: true` 时启用下述流程。路径均相对于 `/knowledge-api`。每次请求均须带原身份，使用公开链接的请求须始终带相同的 `share` 参数。会话通过请求头传递。

1. `POST /articles/{id}/exports` 提交 `{"version":1,"format":"html","block":""}`。版本必须等于正在阅读的已发布版本。成功返回 202、任务 ID、文件名与状态。
2. `GET /articles/{id}/exports/{job}` 查询 `state`。生成中为 `working`，完成为 `ready` 并带 `size`，失败为 `failed` 并带用户可读的 `message`。
3. `GET /articles/{id}/exports/{job}/file` 再次核对发布状态、身份和版本后返回附件。完成或取消时用 `DELETE /articles/{id}/exports/{job}` 释放文件。撤回、分享失效或版本变更后不能继续取件。
4. 文章格式支持 `pdf`、`png`、`pages`（分页 PNG 的 ZIP）、`html`、`kmd`、`md`、`json`、`qr` 和 `card`。指定组件 ID 时可对图形取 PNG 或 SVG，对表格、图表取 CSV。导出使用已发布数据和初始参数。
5. 单进程使用一个生成线程，生成与排队合计最多 3 个，任务总数上限 24。文件保留最多 300 秒，单件最多 64 MiB，已生成文件合计最多 96 MiB。队列满返回 429，发布版本变化返回 409。重启后需重新申请。旧版 `/export` 数据接口继续可用。

## 定时发布

`GET /me` 的 `scheduleEnabled` 表示本站已启用排程，当前操作者为登记控制台的管理员。执行时重新核验班级角色与排程设备指纹。每篇文章可保留一个待执行排程。

| 请求 | 请求体或效果 |
| --- | --- |
| GET /articles/{id}/schedule | 返回标准文章回执及 `scheduled`。从未安排时为 null |
| POST /articles/{id}/schedule | `{baseRevision,publishAt,scope,members?}`。publishAt 为带时区的 ISO 8601 时间，必须在未来 30 天内。scope、members 与立即发布一致。创建成功时保存草稿快照、受众、操作者身份和修订号 |
| POST /articles/{id}/schedule/cancel | `{baseRevision,scheduleId}`。按 ID 与修订号取消当前待执行排程，避免误取消后来建立的新排程 |

三个接口的 `scheduled` 结构一致。字段为 `id,state,publishAt,scope,baseRevision,reason,version`；时间统一输出 UTC。`baseRevision` 指排程使用的草稿修订；标准回执的 `revision` 指文章最新修订。创建与取消支持 `Idempotency-Key`。客户端在重试后可 GET 最新状态。状态为 pending、published 或 cancelled，成功交付后 version 为实际发布版本。

保存新草稿、提交审核、立即发布、版本回滚、撤回、归档和撤销创作权限都会取消相应排程。草稿初次发布前读者无权读取正文。在线文章在到期事务提交时统一切换正文、资源可见性、版本与受众。身份暂时不可复核时，reason 为 identity_retry，排程继续等待。会话失效或人员权限撤销会终止排程；错过原定时间超过 24 小时的排程以 delivery_expired 结束。读者列表、访问回执和公开分享不暴露排程。

开发 fixture 默认启用虚构身份复核；`python deploy/tests/test_knowledge_schedule.py -v` 可复跑。部署所需的独立身份数据库权限、服务端配置、停用与恢复见 [安全设计](SECURITY.md#定时发布与身份复核)。

## 自包含图片

交换文档可在顶层附 `exchangeAssets`。每项同时出现在 `assets` 表中。例如 KMD 的文档头可以包含 `assets:["figure1"]` 和 `exchangeAssets:[{id:"figure1",name:"图.svg",mime:"image/svg+xml",data:"实际图片的 Base64"}]`。Markdown 正文写 `![文字说明](asset:figure1)`，组件也可在 `block.assets` 引用该 ID。封面接受 `asset:figure1`。支持 PNG、JPEG、WebP、受限 SVG。交换包最多 64 图，净化后的总字节数上限 2250 KiB；HTTP 请求上限 4 MiB，去除传输字节后的 KMD 上限 1 MiB。

保存时先解析与净化所有图片，由目标文章 ID 和图片内容产生文章内资源键，重写封面、内容块清单、嵌套布局和 Markdown 链接目标，保留代码示例的文字。资源、快照与版本在同一事务提交。任何缺失引用或非法图片都会回滚整个保存。客户端采用响应 `document` 替换对应已确认源快照；正在输入的新改动应按 editor 的编辑序号合并。数据库只保留图片表字节与正式文档中的引用。

读取 `/export?format=json`、`kmd`、`md` 或 `markdown` 时重新鉴权并仅打包本次发布版本列出的图片。超过交换包上限会返回 413，可改用静态导出或压缩图片。普通阅读按需获取单张授权图片。若单独导入已清除资源的文档，需先上传缺失图片并调整清单。

## 运行与回滚

开发者可运行 `python deploy/tests/knowledge_fixture.py --port 18872`。它绑定本机，临时文件数据库和虚构的四个身份随进程运行。单元/集成测试命令为 `python deploy/tests/test_knowledge.py -v`，性能脚本为 `python deploy/tests/knowledge_benchmark.py`，工作目录均为 web。真实 PostgreSQL 集成测试仅接受 loopback 的 `KNOWLEDGE_QA_PG`，要求测试实例名称 `ct-knowledge-qa`，测试自动创建并删除自己创建的随机临时数据库。

正式源树内保留 `deploy/knowledge`、`deploy/task_ai_app.py` 与 `tools/knowledge`。在独立 Python 3.12 环境安装 `deploy/knowledge/requirements.txt`。经独立迁移授权、备份和恢复演练后，从 deploy 工作目录以迁移角色运行 `python -m knowledge migrate`，于现有 PostgreSQL 创建独立的 `knowledge_studio` schema。schema 不在 PostgREST 的公开列表中。使用单独运行角色，只授予 schema USAGE 和知识表所需的 SELECT/INSERT/UPDATE/DELETE；不授予站点成员资料或认证表的访问权限。迁移角色和运行角色的 DSN 均由各自执行环境提供。

显式的 `python -m knowledge seed-templates` 以 `KNOWLEDGE_CLASS_ID` 为目标，首次添加十份文章模板及十四份教学组件模板。按主键去重，后续重跑保留管理端的修改和停用状态。六篇验收文章在 docs/knowledge-studio/lessons 中，由导入与发布流程录入测试库。

服务以 `python -m knowledge serve --port 18762` 绑定 127.0.0.1。配置 `KNOWLEDGE_DATABASE_DSN`、`KNOWLEDGE_CLASS_ID`、`KNOWLEDGE_PUBLISH_KEY`，可选 `KNOWLEDGE_GATEWAY` 和 `KNOWLEDGE_STATIC_DIR`。生产请求使用 1–8 个数据库池连接，事务结束归还。真实班级网关需开放已有两个身份 RPC。代理应保留知识路径和现有班级身份头，日志去除 share 查询字段，禁用 API 缓存。运行时不会自行建表或发布种子文章。

当前自建网关使用班级会话头核验身份，允许省略 `KNOWLEDGE_PUBLISH_KEY`。节点安装、组件文件清单、独立角色的增量迁移、运行进程回读与故障回退见[受保护节点部署说明](../../deploy/knowledge_ops/README.md)。

软件回退时关闭知识路由或恢复上一份服务/静态文件，保留 schema。数据库备份应覆盖整个 schema，包括 assets、版本历史和受众，使用 pg_dump 自定义格式和独立实例恢复核验；先复核已撤回分享凭证与访问范围，再开放恢复实例。开发环境运行 `python deploy/tests/knowledge_restore_check.py` 可复验恢复和撤权结果。PostgreSQL 场景沿用上述临时数据库保护条件，并通过 `KNOWLEDGE_QA_PGBIN` 指定相同主版本的 pg_dump 和 pg_restore 目录。生产数据库和真实账号不参与本地测试。
