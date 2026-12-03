# 班级工具站版本管理

双击桌面的「班级工具站服务控制台」，从左侧打开「版本管理」，选择要操作的端。

| 你要做什么 | 怎么做 |
| --- | --- |
| 在手机试用 Android 更新 | 登记已提交的 Android 改动后会自动生成独立测试包。点「打开测试包目录」，把 APK 发到手机安装。也可以点「生成 Android 测试包」重取当前提交的包。 |
| 发布 Android 正式版 | 打开正式执行环境，分别确认正式打包、选定渠道和发布。测试包只保存在本机。 |
| 更新网页首页 | 将首页、引用的哈希资源和对应源码一起提交，双远端同步后登记通过的测试。控制台自动更新 OSS 和 ECS，回读两个地址后写入「发布历史」。 |
| 发布微信、鸿蒙或 Windows | 选择该端，打开原有工具，按平台的上传和审核流程操作。接入平台上传、回读程序后，执行服务可代为提交并等待审核。 |
| 查看顶部卡片 | 选择「共享服务端」。本次卡片的首次正式切换仍需确认。 |

首页首次接入运行 `python -X utf8 web/deploy/version_manager/web_home_delivery.py enroll`，会核对两个线上入口及各自的脚本、样式。其他网页目录与服务使用各自适配器。已有正式服务可使用由 `windows/assemble_upgrade.py` 生成的 ClassTools.AutoDeliverySetup.exe 安装常驻执行器更新。升级自动备份原配置及账本；上线仍需要真实渠道环境和版本基线。

## 开发登记

选择实际受影响的单元。打开总览、刷新或停留在版本页的自动刷新都会观察已注册的源码。启用隔离执行器后，空闲时也会轮询各单元，约五分钟一轮。Git 提交自动生成「待补充」条目，原主题默认只在内部展示。进入待发布更新，补充标题、分类、测试证据与公开文案。一个提交可关联多条业务记录。合并、拆分、分类、上移、标记撤销和修订均保留原记录。取消展示只影响文案。

在工作区根目录，用 UTF-8 JSON 文件登记任务，失败后可原样重试。

```console
python -X utf8 web/deploy/version_manager/client.py request --file change.json
python -X utf8 web/deploy/version_manager/client.py replay
python -X utf8 web/deploy/version_manager/client.py overview
```

```json
{"schema_version":1,"request_id":"example-task-1","action":"register","project":"android","data":{"id":"example-android-1","revision":0,"fields":{"title":"修复课表返回","type":"fix","task":"任务编号","test_status":"not_run","user_visible":true,"public":true,"public_text":"修复从工作台进入课表后返回异常的问题。"},"links":[]}}
```

实际登记应使用自己的稳定编号。提交后用独立请求更新 revision，附加形如 `{"repo":"android-class-tools","sha":"完整提交 SHA"}` 的关联。服务端核验提交和文件范围。未提交的任务可以先登记，发布审核会核对缺失关联。测试证据只记录实际执行结果。数据路径为工作区 briefdesk/data/service-console/version-management，登记请求先写 outbox。多人编辑用修订号控制冲突。不要把数据库、签名材料或运行记录放入源码仓。

## Android 正式版及手动交付项

1. 在「版本总览」按项目、名称、状态搜索，点击列头排序，双击行进入该端。查看开发分支、未提交文件与待补充数。来源不明的历史正式版显示未核实。
2. 在「版本草稿」编辑目标版本、内部编号、渠道、说明和恢复方案。逐条选择对用户公开的文案后可以生成 Markdown 初稿。已有草稿覆盖前会询问。各渠道说明、简版和开发日志可分别编辑。
3. 执行发布前检查。完整提交范围、工作区、记录、编号、渠道、适配器自检及核验过的正式基线都参与判断。兼容性或迁移缺少专项验证时阻断。初始观察点仅用于发现新提交。
4. 在已安装的 Windows 主机点「打开正式执行环境」。检查通过后点「确认审核」，核对更新和源码。在需要生成候选包时点「确认打包」。候选通过后，选中渠道再点「确认正式发布」。每项操作单独弹出 Windows 管理员确认窗口，发布窗口同时显示候选文件的 SHA-256。使用独立签名设备的安装可在折叠栏中导出请求及导入回执。

### 练习顶部卡片

在日常工作区选择「共享服务端」，点击「本地演练顶部卡片」。演练从待发布池读取原登记，在临时目录运行旧版、迁移测试、七天回放和新版。切换时模拟丢失回执，再向正在运行的服务请求四种视图。结束后界面显示报告位置。演练采用一次性测试身份，数据单独保存在 releases/card-rehearsals 下。

### Windows 执行环境

本机安装程序 ClassTools.ReleaseSetup.exe 和同目录的 release-host.zip 成套使用。安装人通过系统提示后，安装程序校验载荷摘要，安装受保护的 Python、固定提交镜像及 ClassToolsRelease 服务。桌面操作员以安装时登记的 Windows SID 访问正式窗口，日常开发继续使用原账本。安装只导入顶部卡片的开发登记。管理员确认由受保护的 ClassTools.Approval.exe 完成，请求和回执按操作、快照、渠道、产物及十分钟期限核验。安装日志位于 C:\Program Files\ClassTools Release\installation.log。

首次接入 ECS 时须核实现行服务与源码的对应关系、正式版本和内部编号，配置专用服务卷、重载与运行回读入口。顶部卡片的旧部署使用 /opt/class-tools/home-context 和 systemd；生产切换前须一并核对定时任务、内容策略及状态备份。安装配置刻意保留空的渠道及基线，真实现场资料由管理员登记，演练资料只供比对。

在「打开正式执行环境」中点击「检查 ECS 接入」，桌面通过现有云助手管理通道调用两条无参数的固定命令，每次保存新回执。ctcardobserve 读取 systemd 运行进程、启动时间、旧版五个文件的摘要和四种视图。ctcardstage 在 /srv/classtools-card-release/incoming 的临时目录和回环端口启动旧版，核对相同的四种视图。这两个系统身份均无法写入现网程序、状态和单元文件。准备脚本位于 ecs_cards/prepare.py，prepare 建立隔离区，check 仅复核。正式切换、给执行服务绑定生产写入途径及完整共享服务基线的登记另行确认。
5. 打包完成后在任务页核对结果。授权后节点持久化排队，并在独立进程执行。新开发继续累计。只在全部选定渠道验证通过后归档快照成员。部分成功时只更新成功渠道。发布中断或结果未知进入人工核查。选择「核验渠道回执」可单独授权只读回查。展示官网会对照候选完整目录、备份回执和公网首页，全部匹配才归档。已送审的渠道可以继续核验，重复提交会被拦截。
6. 「联合计划」记录顺序、依赖、迁移和恢复条件。已完成状态要求关联真实变更，已发布要求真实历史。项目配置支持提醒阈值和源码对比。提醒只产生提示。

## 受保护执行节点

本机默认是开发账本。控制端和开发 CLI 没有签发权限。实际开通由管理员在隔离 Windows 身份/主机完成，以下配置在本次建设中未安装或启用。

- 将经审查的执行程序安装至 `C:\Program Files\ClassTools Release\deploy\version_manager`，将既有 ECS 传输依赖 ecs_site.py、sync_tools.py 安装在同级 deploy 目录。固定 Python、cryptography、oss2、阿里云 SDK 与 Git 安装版本。解释器、模块、环境变量、Git 配置与可执行文件须由受信管理员维护。
- 使用独立 Windows 服务账户。其目录 `C:\ProgramData\ClassTools Release` 只允许执行账户和管理员写入。镜像固定于可信仓库、只允许受保护的同步任务写入；开发账户不得修改镜像、Git 过滤器、hooks、执行器或账本。隔离 OSS/ECS 最小权限身份、移动签名、微信上传、远端发布环境与可触发部署的仓库设置。服务账户从其凭据存储取得传输认证。保留独立日常内容投放权限。
- 在安装目录配置 policy.json。authority 是部署实例的唯一名称。workspace 指向受信镜像的父目录。clients 每项包括 name、role 和客户端高熵随机令牌的 SHA-256；role 可为 developer、editor、operator。keys 按管理员标识保存 Ed25519 公钥的 Base64、允许的 actions 和 projects。生产私钥保存在另一个需要人工操作的签名设备。baselines 按单元保存 version、number、heads 和 evidence。每个注册源都要有已核验的完整 SHA；新接入的旧产物无法映射时保持阻断。
- 使用受限账户启动安装副本的 executor.py。固定监听 127.0.0.1:18763。每台客户端只在当前用户 AppData/Local/ClassTools/ServiceConsole/release-client.json 存放自身令牌的 token 字段，设置仅限该用户的 ACL。异机接入需要经认证的隧道，严禁公开管理 POST 接口。若开通公网版本数据，只代理 GET /v1/public/manifest。
- 本地开发模式与受保护账本分开。首次启用前保存 SQLite 在线备份，迁移经过核对的开发记录，用可信源重新扫描。不要将开发库的审批、任务或历史导入生产。实际上线需独立验证 ACL、审核人签名、渠道凭据、备份恢复和平台约束。

受信审批方先审阅版本、源码及回滚方案，将请求的 message 按 UTF-8 JSON 序列化（键排序、不转义 Unicode、逗号和冒号无空白）。返回含 message、signer、signature 的 JSON，signature 是 Ed25519 签名的 Base64。签名有效期最多十分钟，执行前再次核验。控制端不持有审批私钥。管理员可在独立工作站运行 sign_request.py：该工具先核对证据包摘要、实例、版本和有效期，显示完整证据，要求输入操作与版本，并通过隐藏输入解锁管理员独立保管的加密私钥。也可用已登记的硬件签名器签署相同规范字节。审核范围改变需取消或替换快照，重新取得授权。

例如，在管理员独立签名机上处理已导出的审核请求。sign_request.py 和 ledger.py 随工具分发，由管理员保存受信副本。

```console
python sign_request.py review-request.json review-signed.json --authority 实例名 --signer 管理员标识 --encrypted-key 加密私钥路径
```

确认发布时可额外传 --artifact 核对所见文件的摘要。签名机不连接控制端，签好后通过界面导入签名回执。

## 接口与存储

管理协议通过本机标准输入或受保护的 POST /v1/request 使用同一处理器。开发登记与编辑需 request_id，重试相同内容返回原结果；同编号不同内容被拒绝。authorize 使用一次性签名 nonce，重复请求拒绝。SQL 参数化写入、SQLite WAL、BEGIN IMMEDIATE、单节点执行锁及唯一索引控制并发。SQLite user_version 用于版本兼容判断。独立开发账本未改生产业务库。

|用途|action|
|---|---|
|查看|overview、project、jobs、history、audit、manifest、revisions、diff、compare|
|开发|register、organize、save_draft、notes、check|
|联合计划及提醒|plans、save_plan、settings、save_settings|
|独立签名操作|challenge、authorize；message.action 为 review、build、publish、verify_channel 或 cancel|

发布账本分开保存 revisions、links、drafts、snapshots、members、receipts、jobs、channels、history、audit。保留原始修订和正式历史。公开投影只输出有实际发布回执的稳定 HTTPS 渠道，剔除内部操作者、机器路径、凭据与候选。既有 Android latest.json 在迁移期间继续生效，展示页只在识别到受支持的正式 Android 渠道时使用新投影。

## 适配与恢复

projects.json 按实际仓库、路径与发布渠道注册单元。受信执行器单独启用相应实现。展示官网读取固定 Git dist 树，验证备案、脚本、CSS、图标和文件类型；授权后才制包。产物仅存于执行节点候选目录。发布适配器复用既有云助手，在 ECS 核验整包摘要、备份站点、切换并回读公网首页。其余自有单元已接入专用配方和渠道回读。各端的配置、恢复步骤及验证范围见[构建与发布适配器](ADAPTERS.md)。

对历史重写或丢失源码，保留原始链接，比较实际提交并由管理员核对基线。构建失败可重新授权；发布中断应先核查实际官网、云助手与目录备份，再处理发布归属。对外已分发的客户端沿用平台撤回或更高编号修复。恢复账本应停止执行服务并使用 SQLite 备份 API 或完整一致的数据库备份；不要在 WAL 正在写入时只复制主文件。

自动化回归命令为 `python -X utf8 -m unittest discover -s web/deploy/version_manager -p "test_*.py"`。全部验收使用临时 Git 仓库、临时账本、测试签名和模拟渠道。当前完成程度及下一步接入条件见 REPORT.md。
