# 构建与发布适配器

版本管理执行器按 projects.json 的 adapter 字段选取实现。开发账本可登记、预检和编辑。实际执行仍需受保护的安装副本、经核实的基线及绑定整次发布快照的人工确认。以下配置由执行节点维护，文中的路径和摘要均为占位。

## 构建环境

微信候选直接从固定 Git 提交生成 ZIP。网页、展示官网和服务组件用原有文件打包及部署适配器。以上路径只需要现有解释器和 Git。

Android、HarmonyOS、Windows 与控制端复用已安装的原生工具。受保护策略的 build.engine 设为 native，tool 填工具绝对路径和 SHA-256，environment 只接受 native_build.py 列出的 SDK 与离线缓存目录。控制端及 Windows 填 CT_NATIVE_NUGET_SOURCE，Android 可填 JAVA_HOME、ANDROID_HOME、CT_NATIVE_JDK17 与只读 GRADLE_RO_DEP_CACHE，鸿蒙可填 DEVECO_SDK_HOME、CT_NATIVE_NODE_HOME 和已验收的 CT_NATIVE_OH_MODULES。目录或工具无法核对时，预检给出原因。

ClassToolsRelease 保管正式账本、回执和渠道身份。经人工确认后，原生项目由一个无触发器的 Windows 按需任务调用 SDK，以 LOCAL SERVICE 运行。这个身份只读固定输入，写回本次候选及进度。发布服务复核回传摘要，再执行项目签名、渠道写入和独立回读。构建进程结束后释放工作目录。在已开通控制端交付的机器上，离线升级程序会原位备份配置和账本，并实际编译现有固定源码验证这个身份。升级沿用既有项目授权。曾明确配置离线镜像的其他节点继续支持原配置，本机原生路线无需 Docker、WSL 或第二套 SDK。

同一受保护节点的新源码对象按仓库共享。项目独立锁定提交与更新说明，原有显式维护的控制端源码快照继续有效。

## Android

1. 审核固定 Android 提交及 Web 更新契约提交、版本草稿、变更成员、两个目标渠道和各自的旧清单 SHA-256。审核通过后可以继续开发。打包只读取快照里的 Git 对象。
2. 发布确认绑定 Android 源码、版本号及更新说明。执行器导出已核定的 Git 对象，复用本机 Gradle、JDK 和 Android SDK，离线生成未签名 APK。厂商客户端配置由 client_files 逐个核对，正式签名库留在受保护身份下。
3. 执行器检查 DEX 中实际定义的 ClassToolsApp 和 MainActivity，执行 16 KiB 页对齐、签名和 apksigner verify，核验唯一签名者、证书摘要和 v2/v3 签名。aapt 回读包名、版本名、内部编号及 debuggable。成功后候选进入私有目录。
4. ECS 和 OSS 分别校验人工确认的渠道范围、同一候选 SHA-256 和快照。ECS 使用管理员挂载的现网 android 目录，要求同目录原子替换和单写者。上传版本化 APK 后回读公开地址，然后切换 latest.json。OSS 使用受保护身份的 oss2 客户端写入 android 前缀，保留 .apk.bin。两个渠道的 apkUrl 均为既有 ECS HTTPS 直链。先发 OSS 时，只有同一 APK 已经能从 ECS 下载才能切换 OSS 清单。
5. 每次切换保存旧清单原始字节，历史安装包原位保留。读取到已切换的清单、APK 和对应备用文件后才记发布历史。一端完成时只更新该端。所有选定渠道都完成后才归档本次快照的成员。

受保护 policy.json 中，为 Android 配置以下字段。

|路径|内容|
|---|---|
|baselines.android|已核实的 version、number、evidence，以及 android-class-tools、web 两个完整 heads|
|baselines.android.channel_markers|ecs、oss 各自当前 latest.json 原始字节的 SHA-256。后续由已核验渠道历史接续|
|adapters.android.build|engine 为 native，tool 固定本机 gradle.bat 及摘要，environment 指向现有工具和缓存。只有已开通旧镜像的节点沿用 docker 与 image 字段|
|adapters.android.build.client_files|可选。仅支持 oppo.properties、honor.properties、vivo.properties，各自指向预配的客户端嵌入配置及其 SHA-256。请按正式功能核对需启用的厂商能力|
|adapters.android.sign|java、apksigner、zipalign、aapt 各为工具引用，其中 apksigner 指向 SDK 的 JAR。certificate 是正式签名证书的 64 位小写十六进制 SHA-256。keystore、alias、store_password_file 和可选 key_password_file 由签名节点提供|
|adapters.android.ecs_directory|指向 ECS 正在对外提供的 android 目录的绝对挂载路径，目录支持临时文件与原子改名|
|keys 中的操作权限|旧分步签名保留 review、build、publish、verify_channel 和 cancel。整次发布使用 release，重试使用 resume_release，projects 限定发布单元。发布及回读签名者还可用 channels 限定可操作的渠道|

工具引用形如 `{"path":"C:/ReleaseTools/tool.exe","sha256":"<工具文件的 SHA-256>"}`。安装目录、工具、解释器、依赖缓存、只读镜像及容器运行时只允许受信账户修改。私钥及口令保存在受保护的凭据目录中。配置存路径，日志和审核包只记录工具配置摘要及允许展示的证据。OSS 沿用独立服务账户环境中的 ALIYUN_AK_ID 和 ALIYUN_AK_SECRET。两个渠道的正式可写目录各保留唯一写入者，关闭旧脚本、控制台用户和其他服务的平行写入权限。可对目录或桶单独备份。

## 其他单元

|单元|候选构建|渠道及开通条件|
|---|---|---|
|HarmonyOS|离线 Hvigor assembleApp 生成 APP。应用市场单渠道对原始 APP 整包签名；包含本机交付时，先签 HAP/HSP，再签外层 APP。SDK 回读整包证书、授权描述和所有模块的版本，另验本机交付模块的签名|delivery 为独占交付目录，核验版本化 APP 和 latest.json。应用市场另有审核流程|
|Windows|在固定源码导出中调用原 .NET SDK 的 dotnet publish，回读 PE ProductVersion 与内部编号后打 ZIP|delivery 核对版本化交付包和目录清单；其他平台分别核验正式分发回执|
|电脑控制端|从 service-console、Windows 共享的 Visits、Knowledge、版本视图及 Web 版本管理代码固定构建 WPF，交付包内包含版本管理 Python 目录|delivery 与客户端各用独立目录和基线，控制端宿主需先有受保护 Git 镜像|
|微信小程序|从固定提交导出客户端，排除 cloudfunctions；在临时副本写入显示版本并冻结上传 ZIP|wechat 用开发者工具 CLI 上传，描述含快照和候选摘要片段。只读平台观察器用该关联查询真实票据。开发版上传、平台审核中均须等待正式可用证据|
|网页|按核定静态组件文件列表打包，每个渠道显式映射包内文件到公开路径|ecs 与 oss 独立。先写新资源或确认已有同名文件字节一致，再切换指定 HTML 入口并逐文件公网回读。复用同名可变资产须先调整为可并存的资源名|
|共享服务|按已登记 Git 源逐文件生成组件 ZIP；预检核对本次提交范围与组件清单|ecs 在受管卷保留版本目录，切换后重载特定服务并核验运行版本和健康状态；cloud-functions 按环境和函数名调用 tcb fn deploy 并另行观察云端运行版本|
|本机采集服务|从受保护的 Git 镜像按组件文件构建。原目录继续支持开发指纹观察|local 和 ecs 各有自己的发布卷、重载入口、运行状态观察器和正式基线|
|展示官网、上游 BriefDesk|展示官网沿用既有固定 dist 构建。BriefDesk 上游保持依赖观察|展示官网继续使用既有 ECS 适配器；上游无本项目渠道|

原生项目分别配置 build。Harmony 的 sign 包含 java、hap_sign_tool、certificate、provision_sha256、provision、app_cert、keystore、alias、compatible_api 和口令文件引用。需要在实际 SDK 与签名身份上验签。Windows 使用现有 .NET 10、Windows SDK 与离线包源。

delivery 渠道在 channels.delivery.directory 指定独占目录。目录需已有核实并登记摘要的 latest.json。第一次建立交付渠道时，由管理员放置并登记空渠道基线。文件来源未纳入 Git 的单元，可由管理员在受信镜像工作区同名位置放置独立仓，并在 mirror_starts 中登记其已核验的首次提交。仍需另行填写正式 baselines。开发侧不会把现存脏目录或本机数据打入候选。

服务与 Web 使用 adapters.<单元>.files，以仓库名映射交付文件的精确相对路径。仅参与开发或被替代的源文件可以逐个列入 source_only。未归类的提交差异会阻断审核。各渠道的 routes 将「仓名/源码文件」映射到相对目标，所选渠道须覆盖交付内容。网页每个渠道另有 entry、public_base 和 directory（ECS）或 region、bucket、prefix（OSS）；entry 填包内文件名。源站需预置资产目录。

服务卷以 versions 存放不可变的版本目录，服务通过 current 目录链接启动；Windows 等环境也可配置 pointer_mode 为 file，以原子替换的 current.id 选择启动目录。预置版本的 release.json 含 files 到内容摘要的映射。reload 为只重载该服务的连接器，observe 另行执行运行版本及功能健康检查。必须配置服务实际监听端口、已加载代码身份及必要的权限。数据库迁移和需跨端兼容验证的版本仍需专项验证。

## 平台回执与失败恢复

本机维护的交付镜像可将项目键列入受保护策略的 `admin_mirrors`。执行器在其数据目录的 `sources/<项目键>/<仓名>` 读取固定提交。管理员更新这些镜像后，再从控制端确认发布。某条内部待发记录如果只关联交付提交的直接后继，且登记文件与该后继的实际变更完全相符，会留到后续版本。选中该后继后会执行该记录原有的依赖与兼容校验。离线构建镜像可以登记仓库清单摘要，或者登记本机不可变的 `sha256:<64 位十六进制镜像 ID>`。

微信渠道配置 cli、appid、observe。云函数渠道配置 cli、environment、function、observe，仅对明确登记的一项函数执行上传。每个连接器是受保护、固定摘要的可执行文件，以标准输入和标准输出传输 UTF-8 JSON。部署账户与只读观察账户分开。对于 Windows SDK 的批处理入口，应由管理员固定其整套 SDK 安装及受控参数。

- 平台观察器接收 action=observe、project、channel、snapshot、sha256、version、number、baseline、submission_id。即使写入回执丢失，也要能按快照及产物关联查询。返回前六项身份字段、status 和实际观测证据。uploaded、waiting_review 和 approved 均须给供应商 submission_id。审核通过后仍等待正式可用回执。published 须给 evidence 和新 marker。baseline_verified 须给已核对的基线 marker、pending=false 和 evidence，以证明没有进行中的提交。观察器应从供应商后台或独立审计源取证。
- 服务重载入口接收 action=reload 和版本标识；只读入口接收 action=health，返回 project、channel、healthy、marker 和 evidence。marker 是正在运行版本的 release.json 摘要。仅查询磁盘上的部署指针无法证明进程已经加载新版本。
- 签名失败后保留审核快照和更新池，下一次构建须新授权。渠道异常先选「核验渠道回执」。已经生效时只补登记；确认旧基线和旧包健全后才开放新的发布请求，新签名绑定 retry_of。回读失败、内容冲突、服务重载不明或供应商仍在处理时保留现场。
- 候选目录中的 <构建任务 ID>.<渠道>.previous 保留切换前清单。服务端旧版本目录继续存在。如现场与候选及原基线均不同，须由运维核对、恢复或处理冲突，再发起只读核验。

## 离线验收

后端回归命令见 [版本管理](README.md)。验收报告应分别列出实际编译、隔离渠道写入、平台替身和现网只读观测。正式发布记录以独立渠道回执为准。
