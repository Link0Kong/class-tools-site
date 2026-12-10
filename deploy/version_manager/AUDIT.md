# 版本管理实施审计 · 2026-12-02

下表保留首次盘点的证据。当前开发和操作流程见 [版本管理](README.md) 与 [渠道配置](ADAPTERS.md)。

本次审计以 G:\ClassTools 的开发主副本为准。五端仓均有未提交的其他工作。初次扫描点见 projects.json，表示开始观察的提交。生产基线还需要已分发产物、渠道回执和提交三者对应。

|发布单元|版本或渠道证据|构建、检查与风险|
|---|---|---|
|网页|web/tools 与独立 OSS、ECS 入口|静态资源预检、sync_tools 与 ecs_site 可独立覆盖站点，sync-index 有预压缩和远端步骤|
|共享服务|web/deploy、jwxt、通知、PPT、地图及数据库脚本|各 ECS 服务独立安装或重载，部分命令默认部署。不要把日常通知、课表数据和首页投放操作归作代码发布|
|Android|源码、公开 latest.json、本地已签 APK 均为 1.0.1-beta1 / 200，SHA-256 86fe88a88b4b4a68d4346e1903ae8502821bde8816ab4b2b28866f6e7c680d25。产物与提交的关系未验证|Gradle + 本机签名，assembleRelease 可串联 Python 推送 ECS/OSS。testDebugUnitTest 独立|
|HarmonyOS|AppScope 为 1.0.9 / 1000031，另有 APP 交付文件。商店状态未知|Hvigor 应用与模块、签名配置和 DevEco。普通源码检查和单元测试独立|
|微信小程序|utils/version.js 为 2.1.4，微信后台审核和线上版本未验证|开发者工具上传、微信平台审核，Node 用例，无仓内 push 发布工作流。cloudfunctions 为独立的服务端代码|
|Windows 客户端|Directory.Build.props 为 0.1.1|WinUI 3、自包含 dotnet publish，Debug 单测。公开更新渠道未确认|
|电脑控制端|ServiceConsole.csproj 为 1.7.5，已有同版本 EXE，目录未纳入 Git|.NET 10 WPF 一级导航，按页刷新。publish.ps1 可覆盖交付 EXE 和快捷方式。控制端还编译 Windows Visits 源码|
|展示官网|独立 main 仓，dist 为真实静态输入，公开地址 /showcase/。下载条件原由 dist/index.html 提供|build_theme.py --check，ecs_showcase 打包、OSS 中转、云助手切目录。旧 dry-run 会落盘正式压缩包|
|本机采集与服务|briefdesk/scripts 与 cloud 等无独立源码基线|有直接 SSH 部署和上传网页模板入口。采集、日常通知发布与软件发布分开|
|BriefDesk 采集应用|briefdesk/app 独立上游 ren-yc/briefdesk，pyproject 0.1.0|外部产品 PyPI、TestPyPI 工作流是手动 dispatch 加 environment，构建与上传同 job。push/PR 的 wheel/sdist 仅用于 CI 检查。班级工具站没有上游索引的发布权限凭据证明|

五端主仓与展示仓本地跟踪树未发现 Actions 发布工作流。额外 Android、Harmony 工作副本使用同一端的源码渠道，不另建版本。图标、共享契约和课表为输入依赖。其他域名的独立站点不纳入。Git 双远端同步上传源码，脚本会 add -A。执行前须隔离范围。远端分支保护、主机账号、外部 IDE 和供应商后台的实际权限需要管理员核实。

控制端已有本机 Python 子进程、按页刷新、现网运维授权、服务操作审计和本地持久化。发布记录沿用本机工作模式，通过 SQLite 事务维护独立账本；不改生产业务表。普通开发身份与生产机器之间的信任不能由本机工作区中的口令代替。

## 2026-12-10 六端发布复核

| 端 | 安装节点及独立验证 |
| --- | --- |
| 网页 | 正式版为 2.1.5。草稿 2.1.5-beta1 低于正式版。以 2.1.6 预检也曾被 tools/README.md 拦住。修复后用同一基线与提交重新检查，117 个交付文件通过范围及摘要校验。 |
| Android | 1.0.1 通过节点预检。ECS 和 OSS 的公网清单均为 1.0.1-beta2（201），分别与各自账本摘要吻合。 |
| Windows | 0.1.6 通过旧预检。按本次固定源码检查，原离线源缺少 Jint。使用补齐的离线源和空缓存实际编译，校验版本资源与候选 ZIP。 |
| 服务控制台 | 旧节点的 1.9.7 预检无法纳入独立控制台仓的新登记提交。修复三仓增量、共享源码范围和离线依赖后，从固定提交实际编译并校验控制台 ZIP。 |
| 微信、鸿蒙 | 2.2.0 ZIP 和 1.0.10 APP 均与现有快照的候选摘要一致。微信 CLI 已登录，已有开发版上传缺少可核实的成功回执。两个平台均待人工确认。 |

本轮使用隔离候选验证构建和回执恢复。受保护节点继续运行原安装版本，保留两个待平台确认的快照。维护工具的使用方式见[版本管理](README.md)。

同日再次从桌面操作后，服务控制台两次在 `prepare_windows` 阶段报告独立控制台仓和 Windows 仓的提交与更新池不一致。Windows 0.1.6 的离线编译报告 NU1101，缺少 Jint。Android 1.0.1-beta3 在三个 Gradle 任务中读取 Rhino 1.8.1 失败，原依赖文件在用户缓存中，构建账户没有读取权限。两份失败快照均未进入渠道发布。维护流程现可保留这些记录，重试使用重新审核的输入。微信 2.2.0 和鸿蒙 1.0.10 沿用原授权、交付文件与正式回执入口。
