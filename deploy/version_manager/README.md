# 版本管理

控制台左侧打开「版本管理」，选择项目即可查看正式版本、发布时间及待发布说明。版本号输入框的建议值只供参考。整段说明支持复制、粘贴、删改和排序，停笔、切换项目或关闭窗口时自动保存。其他窗口同时改写时，可在冲突窗口对照两份内容再保存。发布历史按时间倒序排列。页面分别显示各渠道的最近核实版本和当前阶段，点击「发布条件」可查看源码和渠道预检。

## 日常开发

修改、验证、同步源码后，从工作区根目录执行一次登记。选择实际受影响的项目，使用稳定的任务编号，一句话说明实际变化。相同请求可安全重放。一次涉及多个项目时分别登记。

```console
python -X utf8 web/deploy/version_manager/client.py append console --id TASK-console --note "版本管理支持直接编辑并自动保存更新说明。" --commit windows-class-tools=完整SHA --evidence "通过的检查及遗留问题"
```

可重复传入 `--commit 仓库=完整SHA`。尚未提交时可以先登记，补交后通过原有 `register` 请求关联同一记录的修订。保留兼容、迁移等专项验证字段供执行节点检查。网络失败的登记保存在本机 outbox，恢复后运行 `client.py replay`。开发构建和验证产物仅留本机。日常登记、重放和查看页面均不会修改正式版本、构建发行包、上传、部署、创建 Tag 或 Release。

| 项目键 | 发布单元 |
| --- | --- |
| android / harmony / mp / windows | Android、HarmonyOS、微信小程序、Windows 客户端 |
| web / showcase | 网页端、展示官网 |
| server / collector | 共享服务端、本机采集与云端通知服务 |
| console | 电脑控制端，包括本模块及 WPF 页面 |

上游 BriefDesk 依赖沿用其自己的流程。服务端变更单独累计。开发规范文档变动不要求客户端重新发包。

## 正式发布

在对应项目整理说明、输入版本号，点击「打包并发布」或「部署并发布」。已接入的节点核对版本、渠道、基线、工作区、登记的提交范围及适配器，然后由受保护的 Windows 确认窗口显示目标、版本、渠道和完整说明。取消会保留编辑稿。空说明也可确认。系统可能另行显示 Windows UAC 身份验证。

一次确认绑定本次源码、文案和渠道。同一项目只运行一个快照。节点逐步构建、校验产物、调用渠道并回读。进度和日志直接显示在编辑页。外部上传、等待审核、全部渠道正式可用分别记录。回执丢失或节点重启后优先只读核对。仅当已核实旧基线且没有待审版本时允许重新发起相应渠道写入。构建失败可直接重试或修改说明。全部渠道核实后，只归档本次快照的登记。期间追加的说明留在下次待发区。

## 已有账本与执行节点

开发账本仍位于 `briefdesk/data/service-console/version-management/versions.sqlite3`。新版原位读取既有草稿、公开文案、历史、修订、提交关联和渠道回执。旧内部记录保留在账本，维持原来的公开范围。缺乏正式回执或可信基线时显示「未核实」。旧版按渠道记录的同一快照在历史窗口合并为一次发布。

受保护服务与普通开发环境保持原有权限边界。首次接入或从旧自动执行节点升级时，在维护窗口备份账本及配置，完成已有活动发布，核对旧登记收件箱。由管理员通过原安装流程升级执行代码和 Windows 确认程序，再运行 `python -X utf8 web/deploy/version_manager/client.py connect`。命令使用已登记的本机操作员身份，验证新协议，将开发待发记录事务性合入受保护账本。冲突会中止迁移。成功后 CLI 和编辑器使用同一受保护账本，保留本地历史供查询。旧客户端已有独立 release-client.json 的安装沿用原连接。源码更新与节点安装分别进行。

配对后，登记、编辑和执行都使用受保护服务的一本活动账。开发库保留配对标记和原始历史。构建临时文件随任务清理。

升级工具源码位于 `windows/assemble_upgrade.py`。它保留原镜像、已开通的项目权限和渠道范围，移除旧自动交付策略。每个项目仍需真实基线、可复现源码、签名或上传环境和独立渠道观察器。首页可设置 `adapters.web.homepage=true` 和 `release_channels.web=["oss","ecs"]`，沿用已有首页哈希资源校验、OSS 与 ECS 云助手。可用旧 route.json 的提交及入口摘要核对源码与两个渠道的现状，再登记正式基线。其他网页和服务使用原先配置的组件适配器。详见[渠道配置](ADAPTERS.md)。

## 备份和恢复

运行 `client.py backup` 备份开发账本。新版节点支持 `client.py backup --protected`，备份存放在节点受保护的 backups 目录中。SQLite 在线备份包含 WAL 中已提交的内容，并检查完整性和外键。运行 `client.py restore --file 备份文件 --to 新目录` 得到可单独打开的恢复库。正式恢复时，管理员在维护窗口停止服务，保全当前账本及 WAL/SHM，核对恢复库、同批策略、候选与回执后再换入原目录。配对状态和待重放 outbox 一起保留。

## 本机验证

```console
python -X utf8 -m unittest discover -s web/deploy/version_manager -p "test_*.py"
dotnet build service-console/ServiceConsole.csproj -c Debug
```

双进程界面验收使用 Windows 仓中 `service-console/versions/tests/VersionUiCheck.csproj`。独立工作区需要本模块、空的 ui-fixture 标记和测试历史。write 和 reopen 依次验证九个单元、自动保存、关闭重开、渠道状态、长文本和深浅主题。带此标记的 CLI 只使用本地隔离账本。
