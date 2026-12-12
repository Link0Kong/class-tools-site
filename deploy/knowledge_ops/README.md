# 知识服务的节点安装与恢复

## 控制台登记与撤销

控制台「知识管理」的「复制本机登记指纹」提供当前 Windows 用户设备的 SHA-256 指纹。由节点管理员把允许的指纹写入 `/etc/class-tools/knowledge-consoles.json`，内容为 JSON 字符串数组。可用 `KNOWLEDGE_CONSOLE_REGISTRY` 指向其他受保护的文件。由管理员持有写权限，`ctknowledge` 需要读权限。可通过同目录临时文件原子替换清单。

设备凭据使用 Windows DPAPI 的 CurrentUser 范围保护，注册文件只保存摘要。移除指纹后，下次管理请求和排程执行都会重新检查。升级前创建的排程缺少设备绑定，到期会取消，管理员可在登记后重新安排。草稿、已发布版本和历史阅读数据继续使用原表。这次源代码交付的登记文件由实际部署时按设备配置。

## 生产盘点

2026-12-03 通过云助手只读检查确认 ECS 使用 Ubuntu 26.04 x86_64、Python 3.14.4、PostgreSQL 与本机 PostgREST。网关当前指向 `class_tools_cut`，班级身份和管理员 RPC 均存在。库中尚无 `knowledge_studio`，18762 端口当时空闲，服务目录、systemd 单元和环境文件均未安装。既有 PostgreSQL 备份存在。本次盘点没有读取真实账号、凭据或文章。

受保护节点的 server 项目有 ECS 渠道，当前组件清单指向首页内容服务，知识服务缺少自己已核验的渠道基线和配置。启用前，管理员须在受保护节点为独立知识服务卷建立适配器、基线、专项迁移证据及重载和只读观察入口。保持已有首页服务的目标与独占卷。首装前的空目录不能冒充运行版本。节点原有服务通道要求实际运行的基线；首次安装须通过经授权的节点引导流程取得真实观测证据。正式发布仍使用绑定提交、渠道及完整说明的 Windows 操作者确认。[节点适配器契约](../version_manager/ADAPTERS.md)

## 文件与运行时

从 web 仓运行 `python deploy/knowledge_ops/component.py --revision <已审核的完整提交 SHA>`。结果给出节点所需的逐文件 `files.web` 和 ECS `routes`，包括实际运行代码、共享 HTTP 函数、KMD 资源及第三方声明。`--preview` 只检查工作区。节点读取固定 Git 对象；开发演练、六篇课程、测试会话及可选身份库 SQL 不进入服务候选。共享 `deploy/task_ai_app.py` 仅提供 `post_json`。知识服务自行传入网关 URL。

专属卷约定为 `/opt/class-tools/knowledge`。每版内容位于 `versions/<snapshot>`，由节点选择 `current`，保留 `deploy/knowledge` 和 `tools/knowledge` 的相对位置。独立虚拟环境位于 `runtime`。服务用户及同名 Linux 组为 `ctknowledge`，使用专用系统用户、禁交互登录。仅管理员可写单元、运行时、版本目录与配置。代码目录只读。源文件 `class-tools-knowledge.service` 提供 systemd 单元。

在与生产 Python ABI、Linux 架构和 glibc 匹配的构建节点，按 `deploy/knowledge/requirements.txt` 下载二进制 wheel 并核实直接和间接依赖、来源及校验和。将批准的 wheelhouse 与哈希清单送到运行时目录外的受管缓存，验签后离线安装到专用 venv；执行 `python -m pip check` 并导入 Flask、Pillow、psycopg 与协议注册表。只读探测证明 ECS 上提供 Python 3.14 的 ensurepip。本机验证的工具链为 Python 3.12，正式节点仍须完成自己的依赖安装和运行回读。

## 数据库与首次启用

**离线首装命令。** 在开发机以 `python deploy/knowledge_ops/wheelhouse.py <wheel目录>` 下载生产 Linux x86_64 CPython 3.14 使用的二进制依赖，核查 PyPI 发布摘要、wheel 内每个 RECORD 项、平台条件与依赖闭包。确认源码提交后，以 `python deploy/knowledge_ops/bundle.py --revision <完整提交SHA> --wheels <wheel目录> --output <新包.tar.gz>` 制备候选，保留输出的 SHA-256 供独立核验。包中含运行代码、静态资源、来源审计、全部 wheel 和管理脚本。ECS 不需要 Git 仓或联网安装。

管理员在已完成认证的 ECS 管理 shell 中，将候选放入仅管理员可写的临时目录，通过独立交付回执核验整个 tar.gz 哈希，然后 `tar -xzf <已核验的包.tar.gz>`。在解包根执行下列命令。第一条核查当前网关、名册、服务文件、端口、候选哈希和增量 Caddy 语法。第二条由已经获准首装的维护者执行。

```sh
python3 deploy/knowledge_ops/bootstrap.py --commit <完整提交SHA> --database class_tools_cut
python3 deploy/knowledge_ops/bootstrap.py --commit <完整提交SHA> --database class_tools_cut --apply
```

生产网关已核实为单班名册 `class_tools_cut.private.class_ids`，没有独立班级编号字段。此次首次分配的知识库可见范围为 `class-tools-main`，服务和种子模板使用同一标识，后续迁库保留。bootstrap 在本机检查两项身份 RPC 和名单结构，已有文章或不同的班级分配将使首装中止。初装会保存 Caddy 原件、候选和完整数据库的 pg_dump，并回读目录。安装后先检验受限进程和环回接口，再比对初始 Caddy 哈希，保留其原属主、属组和权限，仅添加知识路径与分享参数脱敏。任一线上回读失败会恢复本次修改的配置和知识单元。并发修改出现时保留现场。当前主站首页由网页单元独立发布。

1. 受保护节点从现用 PostgREST 的配置独立核实目标数据库名称、主机和 schema 可见范围。以受限权限备份已有知识单元、环境文件、当前指针和运行版本回执。若已存在知识 schema，先对它执行 `pg_dump -Fc -n knowledge_studio`，用 `pg_restore -l` 回读并在独立恢复库验证。首次安装记录 schema 不存在的事实并核实现用数据库的可恢复备份。备份文件只对维护角色开放。
2. 经审核的 DBA 迁移步骤从固定提交运行 `psql -X --dbname=<已核实的目标库> --file=deploy/knowledge_ops/provision.sql`。该事务先检查既有角色与 schema 所有者，创建专属无登录属主和服务角色，只在知识 schema 建表并授予 DML。它不修改现有身份表。默认使用本机 PostgreSQL peer，Linux 用户与 PostgreSQL 登录角色均为 `ctknowledge`。保持既有全局认证策略，节点预检要实际以服务用户连通原库，并验证无法写入其他 schema；若身份配置不支持 peer，另配受管、最小权限凭据。
3. 将下列配置置于 `/etc/class-tools/knowledge.env`，由 root 管理、0600。班级标识应与该库实际名册建立稳定映射。当前生产网关剥离旧匿名 Authorization 并检查 `X-Device-Id`，知识服务可以省略 `KNOWLEDGE_PUBLISH_KEY`。服务逐次向正式网关确认成员和管理权限。

   ```ini
   KNOWLEDGE_DATABASE_DSN="dbname=class_tools_cut user=ctknowledge host=/var/run/postgresql"
   KNOWLEDGE_GATEWAY=https://tool.furina.fun/v1/rdb/rest/
   KNOWLEDGE_CLASS_ID=class-tools-main
   KNOWLEDGE_SCHEDULE_ENABLED=0
   KNOWLEDGE_AI_ENABLED=0
   ```

4. 在候选目录的 `deploy` 下以专属服务用户及同一套环境执行 `/opt/class-tools/knowledge/runtime/bin/python -m knowledge seed-templates`。24 个通用模板按主键插入，重复执行保留已有管理端变更。首次投产文章数应为零。
5. 首装单元时由已授权引导流程安装 `class-tools-knowledge.service`，`systemctl daemon-reload` 后只启动该单元。之后由 service-channel 进行目录切换，固定摘要的 reload 连接器只允许重载此单元。只读观察器 `observe.py` 需在 Linux 服务节点运行，通过受保护连接器接收 `{action:"health",project:"server",channel:"ecs"}`。观察账户只需读取 MainPID、该进程 cwd/文件描述符、release.json 并访问环回端口。确认 systemd 当前进程持有 127.0.0.1:18762 的监听 socket，且实际加载目录、两份静态文件的 HTTP 内容摘要、数据库拒绝私有读取、匿名身份门禁与候选相符后，才把运行版本记入回执。
6. 单独的网页路由发布把 `/knowledge/*` 和 `/knowledge-api/*` 原路径代理到环回端口，禁止记录 share 查询参数或缓存私有 API。回读公网 HTTPS 的页面和匿名门禁，再以既有合规测试身份只读检验登录。成员资料、令牌和私有文章不得写入验收日志。

## 回退

节点验证失败时先保持旧公开路由或撤下知识路径。保存失败候选及其真实日志，核实上一个受管快照、单元和运行时，再由节点原子恢复先前指针并只重载知识服务，重复同一观察流程。首次安装没有旧服务时停用该单元，保留专用 schema 及已生成内容。服务回退不会自动删除文章或恢复旧访问令牌。数据库恢复在独立库先行，核对发布版本、资源和撤权，正式切换另行授权。

## 已执行的本机验证

`deploy/tests/knowledge_node_check.py` 在仅绑定 loopback、带测试标记的 PostgreSQL 18.7 临时数据库两次应用同一 DDL，检验服务角色无 schema CREATE 权限、两次播种仍为 24 个模板和 0 篇文章。真实 HTTP 请求回读入口与注册表字节，匿名身份和广场均返回 401，访问文章回执返回 404。该测试环境没有 Linux systemd；生产 MainPID、监听 socket 和运行目录须由实际节点观察器完成核验。

## 2026-12-08 调整：前端随网页静态发布

知识工坊前端（`tools/knowledge/`）已纳入网页发布候选，随 `index.html` 和带哈希资源一起上传 OSS，并由 ECS Caddy 直接从 `/var/www/tool/knowledge` 静态提供；`/knowledge-api/*` 仍反代到 127.0.0.1:18762。知识服务版本仍负责 API、数据库与运行时，但前端修复不再需要单独重建知识服务。
## 文件导出运行条件

知识服务使用原 HTTP 进程中的有界队列，无需新常驻服务。保留单进程多线程部署，异步任务保存在本进程内存中。配套更新知识服务、知识静态文件和主站入口，先验证服务与静态模块，再开放新主站与客户端。旧客户端仍可使用数据导出。

发布前，使用服务身份验证 Playwright、Pillow、中文字体和带沙箱的 Chromium 可用，必要时通过 KNOWLEDGE_CHROMIUM 指定审核过的浏览器绝对路径。wheelhouse 包含 Python 依赖，浏览器与中文字体须由节点单独提供。保持系统安全限制和浏览器沙箱，确认服务的内存与进程配额可以同时承载浏览器与 HTTP 请求。在隔离环境生成含中文、公式、表格和图表的 HTML、PDF、PNG 与分页 ZIP，断网打开 HTML，再验证撤回后任务不能下载。微信需允许知识服务域名的请求与文件下载。
