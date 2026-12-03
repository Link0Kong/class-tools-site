# 构建与发布适配器

版本管理执行器按 projects.json 的 adapter 字段选取实现。开发账本可登记、预检和编辑。实际执行仍需受保护的安装副本、经核实的基线及绑定整次发布快照的人工确认。以下配置由执行节点维护，文中的路径和摘要均为占位。

## Android

1. 审核固定 Android 提交及 Web 更新契约提交、版本草稿、变更成员、两个目标渠道和各自的旧清单 SHA-256。审核通过后可以继续开发。打包只读取快照里的 Git 对象。
2. 确认发布后，执行器启动按镜像摘要固定的离线 SDK 容器。只读挂载 Git 导出和受保护配方，仅开放空的输出目录。版本号和构建门禁的派生改写发生在容器临时副本。镜像须提供 Python 3.11+、工程匹配的 Gradle、Java 17、Android SDK 和离线依赖。需要嵌入客户端的厂商配置使用 client_files 显式登记。签名库和云凭据留在容器外。
3. 执行器检查 DEX 中实际定义的 ClassToolsApp 和 MainActivity，执行 16 KiB 页对齐、签名和 apksigner verify，核验唯一签名者、证书摘要和 v2/v3 签名。aapt 回读包名、版本名、内部编号及 debuggable。成功后候选进入私有目录。
4. ECS 和 OSS 分别校验人工确认的渠道范围、同一候选 SHA-256 和快照。ECS 使用管理员挂载的现网 android 目录，要求同目录原子替换和单写者。上传版本化 APK 后回读公开地址，然后切换 latest.json。OSS 使用受保护身份的 oss2 客户端写入 android 前缀，保留 .apk.bin。两个渠道的 apkUrl 均为既有 ECS HTTPS 直链。先发 OSS 时，只有同一 APK 已经能从 ECS 下载才能切换 OSS 清单。
5. 每次切换保存旧清单原始字节，历史安装包原位保留。读取到已切换的清单、APK 和对应备用文件后才记发布历史。一端完成时只更新该端。所有选定渠道都完成后才归档本次快照的成员。

受保护 policy.json 中，为 Android 配置以下字段。

|路径|内容|
|---|---|
|baselines.android|已核实的 version、number、evidence，以及 android-class-tools、web 两个完整 heads|
|baselines.android.channel_markers|ecs、oss 各自当前 latest.json 原始字节的 SHA-256。后续由已核验渠道历史接续|
|adapters.android.build|docker 为工具引用，image 为仓库名加 @sha256 和镜像摘要，os 为 linux 或 windows。镜像和依赖须预置，本流程使用 --pull=never 和 --network=none|
|adapters.android.build.client_files|可选。仅支持 oppo.properties、honor.properties、vivo.properties，各自指向预配的客户端嵌入配置及其 SHA-256。请按正式功能核对需启用的厂商能力|
|adapters.android.sign|java、apksigner、zipalign、aapt 各为工具引用，其中 apksigner 指向 SDK 的 JAR。certificate 是正式签名证书的 64 位小写十六进制 SHA-256。keystore、alias、store_password_file 和可选 key_password_file 由签名节点提供|
|adapters.android.ecs_directory|指向 ECS 正在对外提供的 android 目录的绝对挂载路径，目录支持临时文件与原子改名|
|keys 中的操作权限|旧分步签名保留 review、build、publish、verify_channel 和 cancel。整次发布使用 release，重试使用 resume_release，projects 限定发布单元。发布及回读签名者还可用 channels 限定可操作的渠道|

工具引用形如 `{"path":"C:/ReleaseTools/tool.exe","sha256":"<工具文件的 SHA-256>"}`。安装目录、工具、解释器、依赖缓存、只读镜像及容器运行时只允许受信账户修改。私钥及口令保存在受保护的凭据目录中。配置存路径，日志和审核包只记录工具配置摘要及允许展示的证据。OSS 沿用独立服务账户环境中的 ALIYUN_AK_ID 和 ALIYUN_AK_SECRET。两个渠道的正式可写目录各保留唯一写入者，关闭旧脚本、控制台用户和其他服务的平行写入权限。可对目录或桶单独备份。

## 其他单元

|单元|候选构建|渠道及开通条件|
|---|---|---|
|HarmonyOS|离线 Hvigor assembleApp 生成临时 unsigned.app。受保护签名器逐个处理 HAP/HSP，回读内部、外层 pack.info、证书链与 provision 文件|delivery 为独占交付目录，核验版本化 APP 和 latest.json。应用市场另有审核流程|
|Windows|隔离的 Windows SDK 容器执行 win-x64 自包含 dotnet publish，核验 PE ProductVersion 的版本和内部编号后打 ZIP|delivery 先落完整版本包，再原子切换目录清单|
|电脑控制端|从 service-console、Windows Visits/版本视图及 Web 版本管理代码固定构建 WPF，交付包内包含版本管理 Python 目录|delivery 与客户端各用独立目录和基线，控制端宿主需先有受保护 Git 镜像|
|微信小程序|从固定提交导出客户端，排除 cloudfunctions；在临时副本写入显示版本并冻结上传 ZIP|wechat 用开发者工具 CLI 上传，描述含快照和候选摘要片段。只读平台观察器用该关联查询真实票据。开发版上传、平台审核中均须等待正式可用证据|
|网页|按核定静态组件文件列表打包，每个渠道显式映射包内文件到公开路径|ecs 与 oss 独立。先写新资源或确认已有同名文件字节一致，再切换指定 HTML 入口并逐文件公网回读。复用同名可变资产须先调整为可并存的资源名|
|共享服务|按已登记 Git 源逐文件生成组件 ZIP；预检核对本次提交范围与组件清单|ecs 在受管卷保留版本目录，切换后重载特定服务并核验运行版本和健康状态；cloud-functions 按环境和函数名调用 tcb fn deploy 并另行观察云端运行版本|
|本机采集服务|从受保护的 Git 镜像按组件文件构建。原目录继续支持开发指纹观察|local 和 ecs 各有自己的发布卷、重载入口、运行状态观察器和正式基线|
|展示官网、上游 BriefDesk|展示官网沿用既有固定 dist 构建。BriefDesk 上游保持依赖观察|展示官网继续使用既有 ECS 适配器；上游无本项目渠道|

原生项目在 adapters 下分别配置 build。Harmony 的 sign 包含 java、hap_sign_tool 两个工具引用，certificate、provision_sha256、provision、app_cert、keystore、alias、compatible_api、store_password_file 和 key_password_file。Harmony 的 SDK、离线依赖及密码交互方式需要在同版本的隔离签名节点验收。Windows 镜像须有对应 Windows SDK、.NET 10、Python 及预缓存的 NuGet 包。

delivery 渠道在 channels.delivery.directory 指定独占目录。目录需已有核实并登记摘要的 latest.json。第一次建立交付渠道时，由管理员放置并登记空渠道基线。文件来源未纳入 Git 的单元，可由管理员在受信镜像工作区同名位置放置独立仓，并在 mirror_starts 中登记其已核验的首次提交。仍需另行填写正式 baselines。开发侧不会把现存脏目录或本机数据打入候选。

服务与 Web 使用 adapters.<单元>.files，以仓库名映射交付文件的精确相对路径。仅参与开发或被替代的源文件可以逐个列入 source_only。未归类的提交差异会阻断审核。各渠道的 routes 将「仓名/源码文件」映射到相对目标，所选渠道须覆盖交付内容。网页每个渠道另有 entry、public_base 和 directory（ECS）或 region、bucket、prefix（OSS）；entry 填包内文件名。源站需预置资产目录。

服务卷以 versions 存放不可变的版本目录，服务通过 current 目录链接启动；Windows 等环境也可配置 pointer_mode 为 file，以原子替换的 current.id 选择启动目录。预置版本的 release.json 含 files 到内容摘要的映射。reload 为只重载该服务的连接器，observe 另行执行运行版本及功能健康检查。必须配置服务实际监听端口、已加载代码身份及必要的权限。数据库迁移和需跨端兼容验证的版本仍需专项验证。

## 平台回执与失败恢复

本机维护的交付镜像可将项目键列入受保护策略的 `admin_mirrors`。执行器在其数据目录的 `sources/<项目键>/<仓名>` 读取固定提交。管理员更新这些镜像后，再从控制端确认发布。某条内部待发记录如果只关联交付提交的直接后继，且登记文件与该后继的实际变更完全相符，会留到后续版本。选中该后继后会执行该记录原有的依赖与兼容校验。离线构建镜像可以登记仓库清单摘要，或者登记本机不可变的 `sha256:<64 位十六进制镜像 ID>`。

微信渠道配置 cli、appid、observe。云函数渠道配置 cli、environment、function、observe，仅对明确登记的一项函数执行上传。每个连接器是受保护、固定摘要的可执行文件，以标准输入和标准输出传输 UTF-8 JSON。部署账户与只读观察账户分开。对于 Windows SDK 的批处理入口，应由管理员固定其整套 SDK 安装及受控参数。

- 平台观察器接收 action=observe、project、channel、snapshot、sha256、version、number、baseline、submission_id。即使写入回执丢失，也要能按快照及产物关联查询。返回前六项身份字段、status 和实际观测证据。waiting_review 须给供应商 submission_id。published 须给 evidence 和新 marker。baseline_verified 须给已核对的基线 marker、pending=false 和 evidence，以证明没有进行中的提交。观察器应从供应商后台或独立审计源取证。
- 服务重载入口接收 action=reload 和版本标识；只读入口接收 action=health，返回 project、channel、healthy、marker 和 evidence。marker 是正在运行版本的 release.json 摘要。仅查询磁盘上的部署指针无法证明进程已经加载新版本。
- 签名失败后保留审核快照和更新池，下一次构建须新授权。渠道异常先选「核验渠道回执」。已经生效时只补登记；确认旧基线和旧包健全后才开放新的发布请求，新签名绑定 retry_of。回读失败、内容冲突、服务重载不明或供应商仍在处理时保留现场。
- 候选目录中的 <构建任务 ID>.<渠道>.previous 保留切换前清单。服务端旧版本目录继续存在。如现场与候选及原基线均不同，须由运维核对、恢复或处理冲突，再发起只读核验。

## 离线验收

在工作区运行 `python -X utf8 -m unittest discover -s web/deploy/version_manager -p "test_*.py" -v`。测试创建临时 Git 仓库、账本和发布目录，厂商及云端操作使用替身。Android SDK 用例用临时 DEX、资源、APK 及随机测试证书执行真正的对齐、签名及验签。SDK 缺失时该项会明确跳过。原生配方测试截获打包命令。Gradle 完整应用构建、第三方平台审批、云端实际传输、生产卷原子性和服务账户权限须在另行开通的环境验收。
