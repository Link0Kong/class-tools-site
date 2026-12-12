# 知识服务的信任边界和验收

## 身份、受众与数据

同源服务通过已有 `task_ai_app.post_json` 调用固定 HTTPS 身份网关。该调用限制响应长度、禁用重定向、设置超时。服务从 `class_whoami` 取经过班级会话验证的本人，再用现有 `auth_is_admin` 判断角色，每次请求重新验证。权限字段来自请求体或本地缓存时没有授权作用。公开链接用随机能力串授权读取一篇已发布文档，关闭公开范围、归档或撤回会清除该串。匿名分享的 GET 不写入阅读历史。

创作请求同时校验班级授权和已登记的控制台设备。控制台使用当前 Windows 账号的 DPAPI 保护设备凭证，服务每次从登记表核对设备指纹。移除登记会中止该设备后续写入。个人实验记录按身份、班级、文章与组件隔离，文章导出只含实验提纲。

草稿和不可变发布版本分表。用户修改文稿时，只有当服务端成功完成重新校验、访问范围更新、发布快照写入、版本切换、审计和幂等回执，读者才会看到新文稿。数据库同时串行化同一文章的写操作；baseRevision 阻止旧设备覆盖新稿。PostgreSQL 使用事务级 advisory lock，SQLite 验收服务使用即时写事务。数据库连接池的 search_path 与查询超时仅在当前事务生效。

列表、检索、计数、推荐、历史、收藏、正文、导出以及图片均检查可见性。普通列表只读发布摘要及搜索投影。轻量访问回执 `GET /articles/{id}/access` 复用同一权限查询与发布版本元数据，无文档字节。私有图像的请求携带会话或明确的公开分享凭证，服务端要求图片属于目标文章并出现在当前发布版本清单。数据库身份响应与知识数据采用 `no-store`。实际部署的代理不得缓存这些响应。工程参考了 OWASP 对每次请求和静态资源均执行对象权限检查的建议。[OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

已有通知附件服务向对应内容发放长期签名 URL 并使用 immutable 缓存。知识文章撤回或缩小范围后需要即时阻止之后的读取，因此图片保存在同一知识 schema 中，使用与发布快照相同的鉴权和事务。每篇 32 MiB 的资源配额适用于图片讲解。大附件仍沿用已有产品流程。[通知附件签名契约](../../attachments/CONTRACT.md)

## 内容和资源如何进入正式存储

| 输入 | 服务端检查 | 阅读约束 |
| --- | --- | --- |
| 文档、布局、结构化组件 | 最多 1 MiB、512 个总块、组内 256 项、8 层布局。检查重复标识、保留属性、引用完整性和共享 JSON Schema。413/422 可回传字段、部分语法错误的原始组件行 | 客户端使用同一注册表，未知类型或超出组件版本时读 fallback |
| SVG | defusedxml 解析并禁用外部实体、DTD；验证元素/属性白名单、本地片段和绘制预算。拒绝脚本、事件、foreignObject、外部地址、CSS 声明、任意动画元素。重新序列化安全树。嵌套实验、测验、轨迹、绘图背景及上传使用同一路径 | 默认安全图片；交互图形的受控属性由共享声明式引擎更新。外部引用与作者脚本没有执行入口。图片响应带独立 sandbox CSP 和 nosniff |
| 代码执行预览 | 五端复用 Acorn 解析与白名单语法树解释器。只接受基本值、扁平数组、普通函数、有限的数学运算和控制流。点击才执行，最大 12,000 字符、20,000 步、350 毫秒时间预算、深度 64、输出 8,192 字符或 100 次。无设备、文件、网络与全局对象接口。高级实验只展示静态说明。 |
| 发布文件 | 任务绑定文章、发布版本、账号和分享凭据摘要。渲染上下文不携带账号，网络只允许虚拟源上受限的本地资源，下载响应禁止缓存。文件一旦保存就能脱机阅读，撤回无法删除已保存的副本。 |
| PNG/JPEG/WebP | 校验 Base64、真实格式和 400 万像素上限，解码后重新编码 PNG，清除元数据。每图不超过 4 MiB，每篇最多 100 图和 32 MiB | 数据库保存不可执行图片字节；上传者的文件名作为显示名称 |
| Markdown、HTML | 主站渲染器把原始 Markdown 当作文本输入，HTML 导入先转换为文本。服务端校验文档与组件参数。Markdown 代码示例保留原文 | 共享阅读器关闭 Markdown 内嵌 HTML，并在允许的标签集内净化生成 DOM。来源链接仅接受明确的 HTTP(S)。Markdown 图片通过资产读取器取授权字节 |
| Mermaid 与公式 | Mermaid 源码限长，拒绝前置配置、初始化指令、交互链接与外部样式指令。公式和源码仅作为字符串存储 | 兼容、安全选项由阅读器控制在 opaque 隔离 frame 内执行；渲染后只把 Mermaid 生成的主题样式剔除 `@import`、外部 `url()`、`expression` 和 `javascript:` 再内联到自包含 SVG，父页仍按 SVG 元素/属性白名单复验。数学表达式走受限语法，代码追踪读取预录的步骤 |
| 自定义实验 | sandbox 组件只保存文本和静态替代。服务没有运行作者代码的进程、Worker 或网络转发接口 | 以可阅读的降级内容显示。普通实验状态停留在阅读器本地 |
| 资源交换包 | 在正式保存前完成解码、图片净化、大小检查、ID 重映射与引用核验。全包失败回滚。输出按当前文章、当前版本权限打包 | 交换文档只携带作者声明的图片。客户端分享链接中仅可包含文章标识及公开能力串 |

SVG 白名单侧重可确认的形状、文字、渐变、箭头及裁切。普通 SVG 源码可带未获准的元素，如 filter、style、use、SMIL；导入会指向对应字段，创作者可保留原稿并改为受控图形和参数绑定。该方案使用 defusedxml 而非允许整个 SVG 词汇，然后依赖浏览器阻断脚本。[defusedxml ElementTree 源码](https://github.com/tiran/defusedxml/blob/v0.7.1/defusedxml/ElementTree.py) · [Python XML 安全说明](https://docs.python.org/3/library/xml.html) · [MDN SVG 图片上下文](https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/SVG_as_an_image) · [OWASP 文件上传](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)

## 服务端选型与依赖

保留站点的 Python 服务和 PostgreSQL。普通 PostgREST 表直写难以复用安全 XML 处理和图片重编码，也会给不同客户端留下绕过导入器的写入口。知识表位于私有 schema，只有经校验的服务写入。SQLite 仅供测试与本地预演。WSGI 路由使用 Flask，Waitress 的进程绑定在 loopback，由既有 Caddy 终止 HTTPS。标准库 HTTP 服务的请求解析与错误分派可用于已有工具；本服务复用成熟 WSGI 边界、限长和异常处理。[Flask 官方文档](https://flask.palletsprojects.com/) · [Waitress](https://docs.pylonsproject.org/projects/waitress/en/stable/) · [PostgreSQL 事务隔离](https://www.postgresql.org/docs/current/transaction-iso.html)

运行依赖通过 Python 的公开接口调用。保留各 wheel 随附的 LICENSE/NOTICE 和内含库的许可证。后端不复制这些项目的源码。2026-12-02 针对测试环境实际版本逐项核对 PyPI 发布元数据、许可证及漏洞记录。发现本机原 Werkzeug 3.1.8 的安全公告，模块依赖固定到上游修复版本 3.1.9；测试在该版本重跑。PyPI 核对仅覆盖当时已登记的公告。[Werkzeug 上游修复公告](https://github.com/pallets/werkzeug/security/advisories/GHSA-g6x2-hccm-hh4m)

| 组件与版本 | 许可证 | 在代码中的用途和维护说明 |
| --- | --- | --- |
| Flask 3.1.3、Werkzeug 3.1.9 | BSD-3-Clause | app.py 的请求、静态目录、限长、响应和蓝图式路由 |
| Waitress 3.0.2 | ZPL 2.1 | 生产 WSGI，限制请求体、线程及通道寿命 |
| defusedxml 0.7.1 | PSFL | protocol.py 使用 ElementTree 安全模式，随后增加教学图形白名单 |
| jsonschema 4.26.0 | MIT | Draft202012Validator 核验共享 registry.json 对应参数 |
| Pillow 13.0.0 | MIT-CMU | exchange.py 限定图片解码器、去除原始元数据及二次编码 |
| psycopg、psycopg-binary 3.3.9，psycopg-pool 3.3.3 | LGPL-3.0-only | 经公共接口调用独立可替换的驱动/连接池。当前使用未修改的分发包。若随安装包重新分发驱动及 libpq 等二进制，应保留许可证和适用的源码获取方式。部署流程使用独立 Python 环境 |
| Jinja2 3.1.6、MarkupSafe 3.0.3、itsdangerous 2.2.0、click 8.4.2、colorama 0.4.6 | BSD 系 | Flask/CLI 间接依赖；使用发布 wheel |
| blinker 1.9.0、attrs 26.1.0、referencing 0.37.0、rpds-py 2026.6.3、jsonschema-specifications 2025.9.1 | MIT | Flask 信号及 JSON Schema 依赖 |
| typing-extensions 4.16.0、tzdata 2026.6 | PSF-2.0、Apache-2.0 | 驱动的类型及 Windows 时区依赖 |

驱动库、已编译图片解码器及其下游库应在服务隔离环境中升级，避免影响本机其他软件所用 Pillow。连接池最大 8 个连接，对等待队列和超时设限。升级依赖时重新运行双数据库事务测试和多端资源回归。[Psycopg 连接池](https://www.psycopg.org/psycopg3/docs/advanced/pool.html) · [Pillow 发行说明](https://pillow.readthedocs.io/en/stable/releasenotes/index.html) · [JSON Schema 验证器](https://python-jsonschema.readthedocs.io/en/stable/validate/)

## 实际证据与运行环境边界

管理员可显式设置服务端环境 `KNOWLEDGE_AI_ENABLED=1`、`KNOWLEDGE_AI_URL`（可信 HTTPS 聊天补全端点）、`KNOWLEDGE_AI_MODEL` 与 `KNOWLEDGE_AI_KEY`，重启服务后为授权创作者启用内置 AI。默认和缺少配置时仅使用本地提示词与导入工作流。此适配器复用了已有 HTTP 客户端，通过公开的 messages 与 JSON 输出协议调用模型。每次显式发送须确认。请求和所选教学材料分别限制为 96 KiB、64 KiB；每账号每小时 6 次，每个服务进程最多同时 2 次，请求设 24 秒超时。仅发送指令、文章标题、摘要和已选内容的注册字段；私有图片、身份、token、share 与审计信息没有自动传输路径。用户选中的正文由用户决定，发送前应确认适合外部模型处理。模型输出再次通过共享 Schema、服务器 SVG、资源和组件启用校验，仅返回内存中的草稿预览，另行保存后方可发布。测试使用注入的适配器并检查明确确认、禁用分支、配额、恶意图形的拒绝和文章表无新增记录。真实模型账户及可计费请求未参与测试。[JSON 输出协议示例](https://api-docs.deepseek.com/guides/json_mode/)

AI 重定向专项 `deploy/tests/knowledge_ai_redirect_check.py` 启动两个不同端口的真实 loopback HTTPS 服务。测试生成一小时有效的合成证书，仅为测试信任该证书，沿用生产的 NoRedirect 和请求适配器。配置端点收到五次带合成凭据的请求，依次返回 301、302、303、307、308；全部返回受控 AI 服务错误，第二个来源的接收数为 0。测试证书由本机已有 cryptography 50.0.0 生成，临时目录在脚本退出时清理。后端未向真实提供商发出请求。

2026-12-02，本机 SQLite 和 PostgreSQL 18.7 各通过全部 16 组集成场景，共 32 组执行。静态 Web 服务使用 localhost，身份代理使用虚构成员；网关成功、拒绝、畸形结果和管理员判定由隔离的网关响应测试。服务端测试记录见 `deploy/tests/test_knowledge.py`。场景覆盖六篇导入/发布/读取/导出、草稿隔离、范围收缩、撤回后的链接、修订冲突、并发编辑、幂等发布、权限撤销、嵌套图形和组件诊断、评论审核、资源权限、跨文档图片交换、模板编辑和种子重放。此处未使用生产身份 token，也未向真实数据库写入。

Windows 11 (10.0.26300)、Python 3.12.8、PostgreSQL 18.7 的独立临时实例使用 SCRAM 和随机凭证绑定 127.0.0.1。PG 二进制来自 `@embedded-postgres/windows-x64@18.7.0-beta.19`（包装仓 gitHead `dc246deae052e8abeacda44c90fddd1120951d19`），校验包的 SHA512 并直接使用 PostgreSQL 的 initdb/pg_ctl，未运行 npm 安装脚本。测试工具只驻留在临时目录。[包装项目](https://github.com/leinelissen/embedded-postgres) · [PostgreSQL 许可证](https://www.postgresql.org/about/licence/)

### 定时发布与身份复核

服务默认关闭定时发布。启用时，同一知识服务进程每 5 秒检查数据库队列，每批最多 32 篇。单篇文章最多一个待执行任务。管理员在登记控制台确认排程时生成随机任务 ID，快照与受众保存在私有知识库。复核依据为当前会话、人员标识和任务 ID 的一次用途摘要。工作进程不能用摘要访问站点身份 API。读者可见性及分享能力串只在到期、事务性交付成功后变化。任务完成或取消即清除摘要、快照和待发成员清单。

启用前，经单独的身份库迁移许可，由具有本班身份表读取权限及建角色权限的受信任维护者执行 `deploy/knowledge/schedule_authority.sql`。它在现有班级身份数据库创建私有 schema、`knowledge_schedule_verify NOLOGIN` 能力角色和固定签名的 `verify(text,text,text)`。该函数查询当前有效会话与当前班级名单，只对匹配任务返回一行管理员标志。它在同一迁移事务中撤销 PUBLIC 权限，仅向能力角色授予 schema USAGE 与函数 EXECUTE。只允许受信任的所有者在该 schema 建函数，保持 schema 不出现在 PostgREST 暴露列表；对运行时角色不授予身份表权限。函数的 search_path 显式固定，先 pg_catalog 再 pg_temp，表全名明确。[PostgreSQL 函数安全](https://www.postgresql.org/docs/18/sql-createfunction.html)

为此功能单独建立受限登录角色并授予其 `knowledge_schedule_verify`，按既有密钥配置将对应连接放入 `KNOWLEDGE_SCHEDULE_AUTH_DSN`，明确设置 `KNOWLEDGE_SCHEDULE_ENABLED=1`。跨主机连接应使用信任根与 verify-full；本机 Unix 套接字可沿用部署环境鉴权。身份库 DSN 必须对应当前 `KNOWLEDGE_CLASS_ID` 的权威名册。网关临时故障时新建请求无法通过身份校验。已有排程独立复核身份数据库，连接或鉴权查询错误时延期，从 15 秒开始指数退避，到 15 分钟封顶。会话失效、成员移除、文章编辑权限或审核身份变化、组件不再可发布及错过 24 小时补发窗口均会阻止交付。

发布前重查文章、管理员身份和排程设备的登记。升级前缺少设备绑定的排程会取消，需要管理员重新安排。知识库事务锁协调其他服务进程、创作者授权变更和手动编辑。数据库保存点保证组件或资源校验失败时先撤销受众变更，然后终止任务并写审计。并行进程和重启重试只交付一个版本。[PostgreSQL 显式锁](https://www.postgresql.org/docs/18/explicit-locking.html)

停用时关闭 `KNOWLEDGE_SCHEDULE_ENABLED` 并重启知识服务，有文章编辑权限的操作者仍可在登记控制台逐文检查及取消已有排程。要永久移除身份复核，先处理待发任务，再从专用登录角色撤销 `knowledge_schedule_verify` 成员资格，按数据库变更流程移除 `knowledge_schedule_auth.verify(text,text,text)` 与空 schema。操作不需要删除文章、修改会话或重写名单。灾备恢复较早快照时，保持调度关闭，复核或取消备份后已失效的排程，再启动工作线程。

2026-12-03 复测 SQLite 通过 23 个内容及调度场景，PostgreSQL 18.7 通过 24 个。额外的 PostgreSQL 场景执行了受限身份函数迁移，并验证管理员降级、会话过期、角色无法 SELECT 名单或 token、撤回 EXECUTE 后延期。共同覆盖两个工作进程竞争、快照恢复、取消及幂等、撤权后重新授权、过期补发、发布校验失败仍保留原版与受众。六篇课程逐一验证导入封面 SVG、授权读取、外班拒绝及自包含导出字节一致。

### 性能实测

测试机为 Intel Core i5-14600K、Windows 11 (10.0.26300)，Python 3.12.8。创建 30 篇虚构文章，每篇 154 个块，15 轮单机 WSGI 调用，tracemalloc 在采样期内启用。

| 本机用例 | 调整前中位数 / P95 | 池化连接与 UTF-8 响应后中位数 / P95 | 最终响应 / Python 分配峰值 |
| --- | --- | --- | --- |
| PostgreSQL，30 条摘要 | 55.44 / 156.82 ms | 3.21 / 5.66 ms | 13663 B / 173 KiB |
| PostgreSQL，单篇正文 | 64.08 / 76.64 ms | 5.97 / 6.60 ms | 127413 B / 692 KiB |
| SQLite，30 条摘要 | 18.10 / 22.32 ms | 10.94 / 13.17 ms | 13663 B / 168 KiB |
| SQLite，单篇正文 | 9.50 / 11.14 ms | 6.02 / 6.50 ms | 127413 B / 693 KiB |

其中 PostgreSQL 池化后、尚未切换 UTF-8 直出时的单独复测为列表中位数 5.23 ms、正文 8.28 ms。SQLite 不启用连接池。最终诊断基线读取 30 份 PostgreSQL 全文以取标题，峰值分配 4057 KiB。脚本 `deploy/tests/knowledge_benchmark.py` 可在相同数据规模复跑。采样没有计入真实身份网关往返、浏览器首屏、真机内存和服务进程 RSS。

### 跨数据库恢复演练

`deploy/tests/knowledge_restore_check.py` 已在两种数据库各完成一次全流程。PostgreSQL 先用 18.7 的 pg_dump 生成自定义格式 schema 备份，再用 pg_restore 导入全新的随机临时数据库。两个工具取自 PostgreSQL 官方下载页链接的 EDB Windows 发行包，Windows Authenticode 校验均为 Valid，签名者为 EnterpriseDB Corporation。SQLite 使用在线备份接口复制到另一个独立库。[PostgreSQL Windows 下载](https://www.postgresql.org/download/windows/) · [pg_dump 官方文档](https://www.postgresql.org/docs/18/app-pgdump.html)

恢复后通过正式读取接口确认两个发布版本、24 份模板、收藏和审计记录。当前授权成员取回文章与 SVG 图片，旧公开链接和对应图片的匿名读取均为 404。此次演练使用保存撤权结果之后的备份；若灾难恢复选取更早的时间点，需要重放该时间后的撤权或轮换分享能力串后再开放服务。

发布前在隔离 staging 复核网关对两个身份 RPC 的授权、代理日志字段、私有 schema 的 PostgreSQL 角色、撤回后的缓存失效及整库备份恢复。实验状态不采集。读者只提交本人阅读进度和明确的互动操作。公开分享是可撤销的访问能力，已由获准读者下载的文件无法远程收回。
