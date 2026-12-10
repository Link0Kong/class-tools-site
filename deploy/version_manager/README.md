# 版本管理

控制台左侧打开「版本管理」。页面显示版本号、更新说明、发布进度和渠道回执。点发布按钮右侧的「切换」（或按 Alt+↓）可选择六个端。停笔、切换和关闭窗口时会自动保存草稿。点击按钮主体核对草稿和源码，在 Windows 确认窗口提交发布。取消会保留草稿。

## 日常开发

修改、验证、同步源码后，从工作区根目录执行一次登记。选择实际受影响的项目，使用稳定的任务编号，一句话说明实际变化。相同请求可安全重放。一次涉及多个项目时分别登记。

```console
python -X utf8 web/deploy/version_manager/client.py append console --id TASK-console --note "版本管理支持直接编辑并自动保存更新说明。" --commit windows-class-tools=完整SHA --evidence "通过的检查及遗留问题"
```

可重复传入 `--commit 仓库=完整SHA`。尚未提交时可以先登记，补交后通过原有 `register` 请求关联同一记录的修订。保留兼容、迁移等专项验证字段供执行节点检查。网络失败的登记保存在本机 outbox，恢复后运行 `client.py replay`。开发构建和验证产物仅留本机。日常登记、重放和查看页面均不会修改正式版本、构建发行包、上传、部署、创建 Tag 或 Release。

| 项目键 | 发布单元 |
| --- | --- |
| web | 网页版 |
| android / harmony / mp | Android 版、鸿蒙版、微信小程序 |
| windows / console | Windows 客户端、服务控制台 |

展示官网、共享服务端、本机采集与云端通知服务已移出版本管理，原账本的历史和回执可查询。以上项目有改动时，按实际组件使用各自的部署流程。展示官网和共享服务见 [ECS 部署说明](../ECS_DEPLOY.md)，采集与通知按 [运行面布局](../../../docs/desktop-layout-and-update.md) 和各任务配置更新。上游 BriefDesk 依赖沿用自己的流程。

## 正式发布

在对应项目整理说明、输入版本号，点击「发布」按钮主体。已接入的节点核对版本、渠道、基线、工作区、登记的提交范围及适配器，然后由受保护的 Windows 确认窗口显示目标、版本、渠道和完整说明。取消会保留编辑稿。空说明也可确认。系统可能另行显示 Windows UAC 身份验证。

一次确认绑定本次源码、文案和渠道。同一项目只运行一个快照。节点逐步构建、校验产物、调用渠道并回读。发布按钮反映当前操作，悬停可查阶段或最近错误，完整日志保存在账本。外部上传、等待审核、全部渠道正式可用分别记录。待平台确认时，按钮定位本次候选文件并显示文件名，避免和交付目录中的旧候选混淆。回执丢失或节点重启后优先只读核对。仅当已核实旧基线且没有待审版本时允许重新发起相应渠道写入。构建失败可直接重试或修改说明。全部渠道核实后，只归档本次快照的登记。期间追加的说明留在下次待发区。

## 已有账本与执行节点

开发账本位于数据根 `C:\ProgramData\ClassTools Control\briefdesk\data\service-console\version-management\versions.sqlite3`（未安装时回退到工作区同名路径）。新版原位读取既有草稿、公开文案、历史、修订、提交关联和渠道回执。旧内部记录保留在账本，维持原来的公开范围。缺乏正式回执或可信基线时显示「未核实」。旧版按渠道记录的同一快照在历史窗口合并为一次发布。

受保护服务与普通开发环境保持原有权限边界。首次接入或从旧自动执行节点升级时，在维护窗口备份账本及配置，完成已有活动发布，核对旧登记收件箱。由管理员通过原安装流程升级执行代码和 Windows 确认程序，再运行 `python -X utf8 web/deploy/version_manager/client.py connect`。命令使用已登记的本机操作员身份，验证新协议，将开发待发记录事务性合入受保护账本。冲突会中止迁移。成功后 CLI 和编辑器使用同一受保护账本，保留本地历史供查询。旧客户端已有独立 release-client.json 的安装沿用原连接。源码更新与节点安装分别进行。

配对后，登记、编辑和执行都使用受保护服务的一本活动账。开发库保留配对标记和原始历史。构建临时文件随任务清理。

升级工具源码位于 `windows/assemble_upgrade.py`。它保留原镜像、已开通的项目权限和渠道范围，移除旧自动交付策略。每个项目仍需真实基线、可复现源码、签名或上传环境和独立渠道观察器。首页可设置 `adapters.web.homepage=true` 和 `release_channels.web=["oss","ecs"]`，沿用已有首页哈希资源校验、OSS 与 ECS 云助手。可用旧 route.json 的提交及入口摘要核对源码与两个渠道的现状，再登记正式基线。其他网页和服务使用原先配置的组件适配器。详见[渠道配置](ADAPTERS.md)。

已配置原生构建并保留控制台历史快照的节点，可在维护窗口通过 `windows/assemble_upgrade.py <输出目录> --refresh-console-sources` 组装本机升级工具，再运行生成的 `ClassTools.ManualReleaseSetup.exe`。如果只有微信或鸿蒙的已交付候选在等待人工确认，可追加 `--preserve-platform-handoffs`。升级工具在停服前、停服后和替换模块后逐份核对原授权、账本候选、交付目录中的文件和回执位置。每份候选只可在本次核验过的环境中回读原渠道。队列有任务、文件或授权不一致时停止升级。升级工具保留账本和授权，同步桌面 Python 工具与节点，向标准离线源补入经摘要核验的 Jint 和 Acornima，并用上次正式快照的输入演练构建。安装后，控制台自身、Windows 共享组件和 Web 发布工具均按各自已登记且双远端一致的提交准备增量。节点核对 Git 对象、快进关系和完整提交范围，预检后恢复原引用。未启用该选项的旧节点继续使用原固定快照。单次增量超过 48 MiB 时需维护者同步快照。

安装态的 `tools\web` 是运行副本，不包含 Git 历史；发布页准备增量时优先使用源码工作区 `G:\ClassTools`（也可用环境变量 `CLASS_TOOLS_SOURCE` 或 `C:\ProgramData\ClassTools Control\service-console\source-root.txt` 指定其他 Git 工作区），找不到 Git 工作区时改由受保护节点使用已锁定的源码。源码工作区只用于本机准备与验证，不参与已安装服务运行。

Android 节点可通过 `--gradle-modules <Gradle缓存>/modules-2` 同时生成 `gradle-dependencies.zip`，与维护程序放在同一目录。维护程序校验摘要，将模块文件和仓库元数据复制到构建账户可读的独立离线源。维护窗口中若有 Android 或 Windows 的失败构建，它会用原快照重新编译，在临时目录核验产物。只有失败构建且没有渠道操作的快照可原样保留。用户点击重试时会看到重新核对的发布确认，确认成功才用新快照替换原失败记录。

预检和发布确认按仓库准备源码。仓库没有登记提交，或只登记了节点当前锁定的提交时，直接复用节点上的源码。传输新登记的提交前，仍须核对该仓库的双远端及提交范围。

启用三仓增量后，节点在首次接收增量时创建自己可写的对象库，以旧库当前锁定的提交为起点。旧镜像作为只读对象来源，原有工作树和目录权限保持原样。

## 六个端的发布入口

在版本管理页用发布按钮右侧的箭头选项目，编辑版本号和更新说明，点击按钮主体确认。每次确认只授权这一个项目的当前快照。Windows 客户端的正式 ZIP 交付到本机 `C:\Program Files\ClassTools Control\Release\windows-delivery`。控制端沿用同级的 `console-delivery`。

网页和 Android 下载源在本机服务验证候选后，由当前登录的桌面账号调用已有部署工具。桌面会话中断后，再点同一按钮会核对原任务和已发生的写入。服务在收到与快照匹配的渠道回执后归档。桌面操作按次启动。

微信与鸿蒙生成的候选分别在 `mp-platform` 和 `harmony-platform`。微信还会用桌面上已登录的开发者工具上传开发版并核对回执。点击“待平台确认”打开交付目录，在对应平台提交审核并手工发布。正式版本对用户开放后，用管理员身份运行已安装的 `runtime\python.exe -I -B deploy\version_manager\record_platform.py 项目键 快照编号 正式版本 平台记录号`，工作目录为上述安装目录。核对窗口显示文件名和 SHA-256，服务只接受与这一候选绑定的记录。

接入节点时，`windows/assemble_upgrade.py --channel-plan` 接受已有正式包、线上组件的摘要和源码提交。项目源码按登记增量传递，网页仓复用已有对象。通知发布仓只包含两份调度脚本和云端服务入口。人工审核中的版本与仍在开发的变更保留在待处理记录。

## 安装位置与兼容联接

桌面套件安装后，受保护节点的程序、镜像与交付目录位于 `C:\Program Files\ClassTools Control\Release`；2026-12-07 运行面迁移后旧路径 `C:\Program Files\ClassTools Release` 的兼容联接已移除，节点、发布工具与运行面统一以控制台安装目录为根。账本与回执仍在 `C:\ProgramData\ClassTools Release`，迁移不改变它们。节点升级、接回和确认工具以 `ClassTools Control\Release` 为根。
## 备份和恢复

在原 Windows 机器上重新运行新版独立安装程序 `ClassTools.ReleaseSetup.exe`，可以接回保留的发布节点。安装程序核对服务映像、虚拟账号、程序、授权文件和账本目录的访问权限。原注册仍在时，保留原启停设置。如果注册已移除，管理员可选择“接回原发布节点”。安装程序在受保护的临时目录校验包含 WAL 的账本副本，成功后按原映像和账号恢复手动启动的服务。启动前请先核对待处理的发布任务。

接回需要同时保留 `C:\Program Files\ClassTools Control\Release`（含原策略、操作员授权、程序及镜像）和 `C:\ProgramData\ClassTools Release`（含账本和回执）。材料缺失时，先从同一节点、同一批受保护备份恢复，并保留原 ACL；同名服务身份冲突时由管理员先核实归属。首次安装与接回使用独立流程。接回沿用原配对信息和发布权限。

运行 `client.py backup` 备份开发账本。新版节点支持 `client.py backup --protected`，备份存放在节点受保护的 backups 目录中。SQLite 在线备份包含 WAL 中已提交的内容，并检查完整性和外键。运行 `client.py restore --file 备份文件 --to 新目录` 得到可单独打开的恢复库。正式恢复时，管理员在维护窗口停止服务，保全当前账本及 WAL/SHM，核对恢复库、同批策略、候选与回执后再换入原目录。配对状态和待重放 outbox 一起保留。

## 本机验证

从工作区根目录运行以下命令，可用草稿或建议版本核对六个端。命令逐端输出预检结果，已有活动快照的端返回现有阶段。任何一项预检受阻时退出码为 1。指定单端和版本可验证备选版本号。

```console
python -X utf8 web/deploy/version_manager/client.py preflight
python -X utf8 web/deploy/version_manager/client.py preflight web --version 2.1.6
```

Windows 和控制台的原生预检读取固定提交中的项目和依赖引用，列出离线源中缺少的显式包版本。微信在新发布确认前核对桌面开发者工具的登录状态。开发版上传成功后若节点应答中断，可点击待平台确认按钮回传本机保存的同一次上传回执。缺少成功回执时继续在平台核对当前候选。

```console
python -X utf8 -m unittest discover -s web/deploy/version_manager -p "test_*.py"
dotnet build service-console/ServiceConsole.csproj -c Debug
```

桌面验收使用 Windows 仓中 `service-console/versions/tests/VersionUiCheck.csproj`。独立工作区需要本模块和空的 ui-fixture 标记。write 和 reopen 验证六项切换、自动保存、重开、长文本和主题。channels 核对六个端的渠道和逐项提交。flow 验证点击去重、取消和失败后编辑。带此标记的 CLI 只使用本地隔离账本。
