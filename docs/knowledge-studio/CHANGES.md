# 知识工坊变更记录

## 2026-12-12 五端阅读与发布文件

主站保留工具栏，控制台保留侧栏。五端连续阅读、目录定位、学习交互和教学示例使用一致的协议。知识服务按可见的已发布版本生成文件，微信也能分享离线 HTML、长图和 PDF。修复图表零值、缺失值、联动与翻卡状态，保留个人记录的修订保护。

验收入口见[客户端兼容性](PLATFORM_COMPATIBILITY.md)、[导出接口](API.md)与[运行环境](../../deploy/knowledge_ops/README.md)。本次为源码变更，发布与部署另行确认。

## 2026-12-10 KMD 实验编译与增量预览

四种声明式实验共享可序列化执行计划、依赖排序、增量求值和一致的文本读数。网页轻量模式可操作纯读数实验，分栏编辑按稳定块 ID 更新预览。导入和服务端保存提供字段级语义诊断，JSON 导入可按建议修正数学函数写法。共享样例、操作轨迹与覆盖范围见[研究记录](RESEARCH.md)。

## 2026-12-10 原生阅读与控制台工作台

Android 改用 Compose 阅读正文，HarmonyOS 使用 ArkUI，Windows 使用 WinUI 3。WPF 控制台直接编辑、预览、保存并发布。微信沿用原生知识分包。网页首页改为打开同源顶层知识页，支持返回工具列表。图文、实验、个人记录、推荐和权限的数据来源见[平台矩阵](PLATFORM_COMPATIBILITY.md)。

## 2026-12-10 推荐阅读、学习组件与管理边界

成员端保留检索、收藏、点赞、阅读进度、导出分享和私下纠错。文章讨论接口下线，管理写入统一校验已登记设备与班级角色。推荐融合内容、收藏相似、近期质量、更新与编辑精选，支持兴趣设置、关闭个性化、减少推荐及撤销。新增九种学习组件与按个人修订合并的实验记录。入口、字段和设备登记分别见 API、平台兼容性及部署说明。

以下为首次接入时的工作区和验收记录。当前入口见[多端兼容矩阵](PLATFORM_COMPATIBILITY.md)。

## 网页、共享渲染器与知识服务

工作目录为 `G:\ClassTools\web`。网页宿主采用原生 JavaScript，知识工坊采用独立的同源 ES 模块；编辑、阅读和静态导出共用 KMD 内容结构。服务端采用 Flask、PostgreSQL 和 psycopg，SQLite 用于隔离验收与恢复演练。[总体架构](ARCHITECTURE.md) · [API](API.md) · [协议](CONTENT_PROTOCOL.md)

| 类型 | 仓内路径 | 本次修改 |
| --- | --- | --- |
| 修改 | `tools/src/app.js` | 主站工具目录、知识工坊入口、登录返回与身份变更时的本机数据处理。 |
| 修改 | `tools/index.html` | 更新拆分宿主脚本的内容哈希引用。 |
| 新增生成文件 | `tools/assets/app-5e4c19a6.js` | 当前 HTML 实际引用的主站脚本，退出账号时会清理该人的阅读、恢复及授权记录。工作区在开始前已存在旧资源 `tools/assets/app-1158023f.js` 的删除和 `tools/assets/app-0ff1b714.js` 的新增。重新生成宿主包时需保留同期主站改动。 |
| 修改 | `deploy/ecs_site.py` | 在 Caddy 配置生成逻辑加入 `/knowledge/`、`/knowledge-api/` 和 HTTPS 重定向。本任务只修改生成器源码。 |
| 新增 | [tools/knowledge](../../tools/knowledge/) | 页面入口 `index.html`、`studio.css`、`app.js`、`ui.js`；会话与资源 `session.js`、`assets.js`、`service-worker.js`；创作、阅读、管理、导出 `authoring.js`、`editor.js`、`reader.js`、`admin.js`、`export.js`。 |
| 新增 | [tools/knowledge/core](../../tools/knowledge/core/) | 注册与交换 `registry.js`、生成的 `registry.json`、`protocol.js`、`exchange.js`、`index.js`；阅读与图形 `reading.js`、`reader.css`、`surface.js`、`drawing.js`、`mermaid.js`、`diagram-frame.html`、`diagram-frame.js`；实验、数据及表达式 `experiment.js`、`expression.js`、`data.js`、`relational.js`。 |
| 新增生成目录 | `tools/knowledge/core/vendor/`、`tools/knowledge/vendor/` | 按需加载的本地图表、数学字体、图形、文本运行时、离线导出及 QR/PDF 资源，含所用依赖的许可证与声明。 |
| 新增 | [knowledge-build](../../knowledge-build/) | 渲染器依赖和构建输入 `.gitignore`、`package.json`、`package-lock.json`、`build.mjs`、`text-entry.js`、`highlight-entry.js`、`offline-entry.js`、`notices/`。 |
| 新增 | [knowledge-export-build](../../knowledge-export-build/) | 导出资源的 `.gitignore`、`package.json`、`package-lock.json`、`build.mjs`。 |
| 新增 | [deploy/knowledge](../../deploy/knowledge/) | 服务入口 `__init__.py`、`__main__.py`、`app.py`；持久化 `storage.sql`、`store.py`；定时发布 `schedule.py`、`schedule_authority.sql`；验证、资源与 KMD 转换 `protocol.py`、`asset_references.py`、`exchange.py`；AI 与模板 `assistant.py`、`templates.py`、`templates.json`；依赖清单 `requirements.txt`。 |
| 新增测试 | `tools/tests/knowledge_renderer_check.py`、`tools/tests/knowledge_renderer_suite.js` | Edge 渲染、交互、组件降级及视口测试。 |
| 新增测试 | `deploy/tests/test_knowledge.py`、`deploy/tests/test_knowledge_schedule.py`、`deploy/tests/knowledge_*.py` | 服务与协议用例、隔离身份/数据库、浏览器创作发布流程、定时发布、管理及 AI、主站入口、移动预览、多标签与草稿恢复、明确撤销会话后的多标签清理（`knowledge_revoked_session_browser.py`）、文章目录与深层标签跳转（`knowledge_outline_browser.py`）、备份恢复、AI 请求跳转和性能测量。测试入口按此目录的 `knowledge_` 前缀核对。 |
| 新增文档与验收素材 | [docs/knowledge-studio](./) | 架构、调研、开源声明、协议、组件规范、AI 指引、API、安全、多端兼容及测试记录；`lessons/` 中六篇 KMD JSON；`qa/`、`evidence/` 与 `sorting-reader-edge.png` 中的本地验收截图和结果。 |

渲染器及导出依赖的具体版本、许可证和本地适配见[第三方清单](THIRD_PARTY.md)与[调研记录](RESEARCH.md)。本机 `node_modules/`、`__pycache__/` 和各工具链的中间产物由构建生成。

## Android 枫丹工具箱

工作目录为 `G:\ClassTools\android-class-tools`。以下 Kotlin 路径以 `app/src/main/kotlin/com/furina/classtools/` 为起点。Compose 实现广场，Android System WebView 承载共享页面，HTTP 层沿用 OkHttp。

| 类型 | 仓内文件 |
| --- | --- |
| 修改应用链接、目录与导航 | `app/src/main/AndroidManifest.xml`；上述 Kotlin 源码目录中的 `MainActivity.kt`、`data/tool/ToolCatalog.kt`、`ui/navigation/MainNavHost.kt`。 |
| 新增 | `data/knowledge/KnowledgeRepository.kt`、`ui/screens/knowledge/KnowledgeScreen.kt`、`ui/screens/knowledge/KnowledgeDownloads.kt`、`ui/screens/knowledge/KnowledgeCover.kt`。 |
| 封面依赖 | `gradle/libs.versions.toml`、`app/build.gradle.kts`、`app/src/main/assets/licenses/androidsvg.txt`。 |
| 新增测试 | `app/src/test/kotlin/com/furina/classtools/data/knowledge/KnowledgeRepositoryTest.kt`、同目录 `KnowledgeCoverTest.kt`。 |

## 微信小程序

工作目录为 `G:\ClassTools\mp-class-tools`。微信原生分包使用 WXML、WXSS、JavaScript 和 `wx.request`，与共享核心复用表达式实现及受限 Markdown/数学依赖。

| 类型 | 仓内文件 |
| --- | --- |
| 修改注册、入口与登录恢复 | `app.js`、`app.json`、`utils/tools.js`、`pages/identity/identity.js`、`utils/identity.js` 中的身份变更监听。 |
| 修改测试 | `tests/unit.js` 的工具目录期望集合。 |
| 新增界面及数据适配 | [pages/knowledge](../../../mp-class-tools/pages/knowledge/) 中的 `api.js`、`covers.js`（按视口加载广场缩略图）、`media.js`（文章私有图片鉴权、视口加载和释放）、`model.js`、`plaza.js`、`plaza.json`、`plaza.wxml`、`plaza.wxss`、`read.js`、`read.json`、`read.wxml`、`read.wxss`、`style.wxss`；工具图标 `images/tool-knowledge.svg`。 |
| 新增生成文件 | `pages/knowledge/vendor/runtime.js`、`pages/knowledge/vendor/NOTICES.txt`。 |
| 新增构建输入与测试 | `tests/build_knowledge_runtime.cjs`、`tests/knowledge_runtime_entry.mjs`、`tests/knowledge_math.mjs`、`tests/knowledge_test.cjs`、`tests/knowledge_media_test.cjs`、`tests/knowledge_devtools.cjs`。 |

## HarmonyOS

工作目录为 `G:\ClassTools\harmony-class-tools`。ArkTS 与 ArkUI 注册工具，ArkWeb 承载共享页面。下列 ArkTS 文件均相对 `entry/src/main/ets/`。

| 类型 | 仓内文件 |
| --- | --- |
| 修改 App Linking、目录与导航 | `entry/src/main/module.json5`；上述 ArkTS 目录中的 `app/ToolLaunch.ets`、`data/tool/ToolCatalog.ets`、`ui/tools/ToolScreen.ets`。 |
| 新增 | `ui/tools/KnowledgeScreen.ets`。 |

## Windows 班级客户端

工作目录为 `G:\ClassTools\windows-class-tools`。WinUI 3 与 .NET 提供目录和启动页，系统浏览器复用正式网页会话和创作核心。

| 类型 | 仓内文件 |
| --- | --- |
| 修改 | `src/ClassTools.App/MainWindow.xaml`、`src/ClassTools.App/MainWindow.xaml.cs`、`src/ClassTools.App/Navigation/PageCatalog.cs`。 |
| 新增 | `src/ClassTools.App/Pages/KnowledgePage.xaml`、`src/ClassTools.App/Pages/KnowledgePage.xaml.cs`。 |
| 新增测试 | `tests/knowledge_ui_check.ps1`，使用临时源码副本、独立 DPAPI 测试会话和禁网传输，启动真实 WinUI 窗口。 |

## 电脑服务控制端

工作目录为 `G:\ClassTools\service-console`，属于本机 WPF/.NET 服务控制端。此目录当前没有独立 Git 元数据。

| 类型 | 工作目录内文件 |
| --- | --- |
| 修改导航及工作台入口 | `MainWindow.xaml`、`MainWindow.xaml.cs`。 |
| 修改测试 | `checks/ui/Program.cs`，增加知识面板导航断言与实际控件截图。 |

各端真实测试结果、未执行的验收项目及复验命令见[多端兼容矩阵](PLATFORM_COMPATIBILITY.md)。后续源代码同步、打包与生产部署按相应单元的待发布登记及独立授权办理。
