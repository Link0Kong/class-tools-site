# 知识工坊验收记录

## 2026-12-10 原生界面

| 运行面 | 本次验收 |
| --- | --- |
| 网页 | 隔离 Edge 中通过主站工具卡、直接文章链接、登录后回到原文与后退。导航套件覆盖 22 个成员入口和 25 个管理员入口。 |
| Android | Robolectric Activity 加载生产 Compose 阅读页，点按“查看答案”后在控件树读到答案。随包 Rhino 模型、原生图片和受限 HTTP 接口一起验证。 |
| 微信 | 原生分包六篇课程及通用单元回归通过 621 项。 |
| HarmonyOS | 未签名 HAP 编译及 527 项单元回归通过。使用独立模拟器包名和回环测试服务，ArkUI 控件树能读取课程、点按记忆卡并显示答案。 |
| Windows | WinUI 3 实际窗口打开课程、操作记忆卡，262 项单元回归通过。 |
| 服务控制台 | WPF 测试窗口用已登记的虚构身份创建草稿、保存并发布到隔离库，实际生成 PNG。桌面构建均为零警告、零错误。 |

跨端文章用例复验六篇已有课程、九种学习组件、游客访问、阅读位置、表格分页、负数和缺失值。二次函数课程 PDF 在独立阅读库中打开为两页，可提取中文并栅格化，解析得到 31 个图形对象。移动实机、生产角色与线上发布另行验收。

## 2026-12-02 至 03 初次交付

本轮在 2026 年 12 月 2 日至 3 日的 Windows 工作区执行。文章、作者、读者、班级和模型响应均为教学或测试数据。网页测试使用真实 Edge 和真实服务路由，涉及主站登录的单项用例以虚构身份替代账号网关。本文只将实际观察到的行为记为通过。

## 创作到撤回

| 阶段 | 操作与结果 |
| --- | --- |
| 提示词和导入 | 管理员在界面选择主题并复制含当前注册表的创作提示词。六份 KMD JSON 均从文件选择器导入，校验器解析 38 个顶层块。导入数据与用户创作文稿走同一保存路径。Markdown、SVG、CSV、HTML、Mermaid、旧 JSON 和资源包另有协议回归。 |
| 单次粘贴完整文章 | Edge 收到一次真实 Ctrl+V 文本粘贴事件，附带文件数为零。整篇 Markdown 中的正文、SVG、公式、图表、函数和测验均进入草稿并按班级发布。成员将速度从 2 改为 3，三秒路程从 6 变到 9，曲线同步变化。另一篇图表的错误定位到第 14 行，修正一个字符后六块均保存。[剪贴板回执](qa/paste-browser.json) |
| 编辑、恢复、预览 | 在数据库文章中修改 SVG 的“教学客户端”和筛选初值；依次切换 KMD 源码、分栏、可视化编辑，检查改动仍在。切换 390px 深色视口，保存草稿取得真实修订。断网、额度不足、重复标签页、异步回执和恢复冲突分别另行测试。 |
| 发布、阅读、分享 | 六篇文章均通过网页确认向当前班级发布。独立成员会话打开六篇，逐段渲染。二次函数滑块改变曲线，数据库测验给出正确反馈，收藏成功，班级分享链接不含公开分享凭据。 |
| 更新、历史、撤回 | 改标题并仅保存草稿，成员仍看到旧标题；重新发布后成员看到新标题；作者回滚、成员重开后看到原题；管理员撤回后旧链接无法展示文章。公开分享撤权、私有图片及缓存另由服务和恢复测试覆盖。 |
| 导出 | 对真实阅读页下载 Markdown、KMD、JSON、PNG 长图、PDF、离线 HTML。检查文档 ID、PNG/PDF 文件头与 PDF 页结构，并从本地文件打开离线版，断开 HTTP 后仍可改变函数参数。独立核心测试覆盖 SVG、CSV 和图表的授权下载。 |

[文章流程数据](qa/web-journey.json) · [知识广场](qa/plaza.png) · [编辑器](qa/editor.png) · [手机深色视口的函数实验](qa/function-dark-mobile.png)

## 设备、服务与特殊场景

| 验收项目 | 实测与限制 |
| --- | --- |
| 注册器、表达式、布局与导出 | Edge 158，390px 浅色与 1280px 深色各验证全部正式类型与未知类型的降级。六篇文章逐篇无组件异常。两档各另验九种断网导出行为，外部请求数为零。[组件明细和耗时](RENDERER_TESTS.md) |
| 草稿并发与异常恢复 | `knowledge_recovery_browser.py`、`knowledge_multitab_recovery.py` 均通过。覆盖本地加密存储、离线重开、重连保存、另一设备修订领先、另存副本、多标签迟到回执、旧版恢复记录、写入配额不足时保留编辑器，以及释放空间后重试。 |
| 管理、模板与可选 AI | 三个真实浏览器会话共八项通过。未确认发送时模型调用为零，预览不写入，单块应用保留 ID；作者个人模板由管理员推广后成员可见；送审后作者自发被拒，管理员发布后成员可读。模型替身接到两次确认请求，未接入真实外部账号。[管理与 AI 回执](qa/admin-ai-browser.json) |
| API、权限与备份 | PostgreSQL 18.7 共 24 项通过；SQLite 共 23 项通过并跳过 1 项 PostgreSQL 专属的身份函数检查。两种库均实际备份、恢复，恢复后成员能获取文章与 SVG，撤回的公开链接和资源匿名请求均为 404。六张封面均核对导入、成员取图、外班拒绝及导出字节。独立双来源 HTTPS 用例验证五种重定向被拒，另一来源收包数为零。[权限、环境和恢复证据](SECURITY.md) |
| 定时发布 | Edge 实际从发布窗口选择本地时间，预约后成员不可见，主动取消后仍不可见。第二次预约到期后由服务进程复核，成员看到预期内容，只新增一个正式版本。浏览器未报错。[定时发布回执](qa/scheduled-browser.json) |
| 受保护的图片导出 | 使用虚构成员从阅读器实际下载文件。PNG 内查到 SVG 封面与正文 PNG 的两种原始颜色，各超过 500 像素；PDF 含图像页；离线 HTML 保留正文文字及两幅可加载图片。撤回后在同一导出窗口重试被拒。[导出回执](qa/asset-exports.json) |
| 阅读目录与身份撤销 | 长文目录能直接定位尚未挂载的标题、展开嵌套标签/折叠、定位各自脚注，并保留文章地址。真实浏览器另行验证两个窗口收到身份失效通知后清理展示，断网重载不能打开旧身份草稿，同一成员新凭据可创建和恢复自己的新草稿。 |
| 主站入口 | 知识工坊已作为主站普通工具页内嵌：从「全部」卡片或 `#tab=knowledge` 进入 `#s-knowledge`，知识页自身页头隐藏；未登录私有文章仍先进入班级身份页，登录后回到内嵌工具并恢复文章；成员权限继续由知识服务检查。 |
| 微信 | 官方开发者工具通过六篇正式发布文稿的阅读验证，包含参数变动、测验、收藏、返回和撤回。已验证成员及有效匿名分享凭据可取正文插图、撤回后旧图返回 404，断网保留替代文字。全仓两次运行分别为 619 通过 / 2 失败和 620 通过 / 1 失败，失败项属于已有电费同期比较用例。正式域名与真机分享待核。[微信截图与复验方法](PLATFORM_COMPATIBILITY.md) |
| Android、HarmonyOS | Android 共 2151 项，2149 通过、2 项需要 staging 的用例跳过；六张封面均用原生图形栈验证。API 37 多种启动配置均停在 ADB offline。HarmonyOS SDK 26 编译通过，本机无 HDC 目标。尚无这些设备的实际手势、返回、会话传递或导出文件回执。 |
| Windows 和控制端 | WinUI Debug 构建、209 项测试和真实窗口入口通过；WPF Debug、真实导航面板和三个按钮通过。网页身份由浏览器重新核对。此项未访问线上班级。 |
| 性能 | 同机 PostgreSQL、30 篇 × 154 块、15 轮，列表和正文 P95 分别为 5.66 与 6.60 ms。110 块文档的两个视口只挂载可见区域附近的图表，详见[测量条件、堆大小及优化对照](RENDERER_TESTS.md)和[服务端原始条件](SECURITY.md)。 |
| 视口、无障碍与弱网模拟 | 编辑器实际切换四档模拟设备、1.35 倍字号、深色与低性能文字降级；键盘跳至正文保留编辑器路由。以 180 ms 延迟、200 KiB/s 下行和 60 KiB/s 上行读取，2117 ms 显示文章标题，函数滑块可操作。手机视口的 24 篇文章首次仅申请 3 张封面，跳至最后一篇后累计 8 张。[视口与网络回执](qa/viewport-network.json) · [封面加载回执](qa/plaza-cover-load.json) |
| 人工确认 | 实体手机、真实分享接收端、正式微信主体和域名、OS 读屏、低内存设备压力及生产身份网关未完成验收。浏览器限速和断网模拟分别覆盖部分网络情形。 |

## 复验入口

工作目录为班级工具站根目录。使用开发 Python 安装 Flask、Playwright 与相应测试依赖，选择本机 Edge。各脚本自行建立临时本机服务和虚构身份。

```powershell
python -X utf8 web/deploy/tests/test_knowledge.py -v
python -X utf8 web/deploy/tests/test_knowledge_schedule.py -v
python -X utf8 web/deploy/tests/knowledge_asset_exports.py
python -X utf8 web/deploy/tests/knowledge_code_browser.py
python -X utf8 web/deploy/tests/knowledge_chart_browser.py
python -X utf8 web/deploy/tests/knowledge_attachment_browser.py
python -X utf8 web/deploy/tests/knowledge_share_browser.py
python -X utf8 web/deploy/tests/knowledge_browser.py
python -X utf8 web/deploy/tests/knowledge_paste_browser.py
python -X utf8 web/deploy/tests/knowledge_accessibility_preview.py
python -X utf8 web/deploy/tests/knowledge_admin_browser.py
python -X utf8 web/deploy/tests/knowledge_host_entry.py
python -X utf8 web/deploy/tests/knowledge_outline_browser.py
python -X utf8 web/deploy/tests/knowledge_schedule_browser.py
python -X utf8 web/deploy/tests/knowledge_revoked_session_browser.py
python -X utf8 web/deploy/tests/knowledge_recovery_browser.py
python -X utf8 web/deploy/tests/knowledge_multitab_recovery.py
python -X utf8 web/deploy/tests/knowledge_ai_redirect_check.py
python -X utf8 web/deploy/tests/knowledge_restore_check.py
python -X utf8 web/deploy/tests/knowledge_benchmark.py
python -B web/tools/tests/knowledge_renderer_check.py
node web/tools/tests/knowledge_ai_spec_check.mjs
python -X utf8 web/deploy/tests/test_knowledge_ai_format.py
```

2026 年 12 月 7 日新增 AI 格式规范的下载与校验入口：静态规范由组件注册表生成，其中的完整文档、组件和 KMD 示例同时通过共享导入器与服务端 `validate_document` 校验；静态文件与生成结果不一致时测试失败。

## 2026-12-07 界面、操作与页面适配复验

本轮只调整网页端知识工坊的界面与交互，不改动 KMD 协议、知识 API、数据库或客户端导航。五个页面共用新的标题、卡片、面板、按钮、状态色和焦点样式：广场增加筛选栏、结果数、骨架屏与空状态；创作工作台增加草稿状态、标题信息条、文档大纲筛选、块级操作、可折叠属性栏、源码字数与移动端固定操作栏；阅读页增加吸顶操作条、阅读进度、字号控制、桌面目录栏与回到顶部；内容管理增加状态徽标和统一的筛选与行布局。页面标题、按钮名称、KMD 内容、公开分享和旧缓存路径均保持兼容。

| 验收项目 | 实测结果 |
| --- | --- |
| 响应式溢出 | 以 320、390、768、1024、1440、1920 六档宽度，对广场、创作工作台、编辑器、阅读页和内容管理分别使用浅色与深色，共 60 组真实浏览器页面。每组检查根元素横向溢出、解析失败和控制台页面错误，结果均为 0；页头、吸顶工具栏、阅读目录、移动端操作栏和横向标签栏均可操作。 |
| 桌面与平板 | 1440 与 1920 下编辑器使用大纲、正文、属性三栏，阅读页使用目录、正文、讨论三栏；1024 下属性栏收起为可展开的侧栏，768 下编辑器单列、阅读操作条换行。广场在 1920 下显示五列卡片。 |
| 手机 | 390 与 320 下页头和导航换行，筛选、卡片和表单保持单列；编辑器工具栏可横向滑动，底部提供「返回列表」「保存」「发布文章」；长按区块显示上移、下移、副本和删除按钮；「更多操作」展开为收纳在工具栏内的面板，不被裁切。阅读公式可横向滚动，目录和讨论保持在正文下方。 |
| 回归 | `knowledge_browser.py` 六篇导入、编辑、发布、阅读、导出与撤回全部通过；`knowledge_paste_browser.py` 两项通过；`knowledge_admin_browser.py` 八项通过；`knowledge_recovery_browser.py`、`knowledge_multitab_recovery.py`、`knowledge_revoked_session_browser.py`、`knowledge_outline_browser.py`、`knowledge_schedule_browser.py`、`knowledge_asset_exports.py`、`knowledge_chatgpt_browser.py`、`knowledge_host_entry.py`、`knowledge_accessibility_preview.py` 均通过。四档模拟视口仍分别量到 390、412、375、768 像素；1.35 倍字号、低性能降级、键盘跳至正文和弱网滑块操作保持可用。 |
| 单元与渲染器 | `test_knowledge.py`、`test_knowledge_chatgpt.py`、`test_knowledge_ai_format.py` 共 25 项、17 个子测试通过；`knowledge_renderer_check.py` 的离线实验、三档组件和图表降级通过；`knowledge_ai_spec_check.mjs` 通过。`knowledge_node_check.py` 需要本机 PostgreSQL 的 `psycopg` 环境，本轮未安装，未记为通过。 |

图片证据更新为[新广场](qa/plaza.png)和[新编辑器](qa/editor.png)；[手机深色函数实验](qa/function-dark-mobile.png)、[视口与网络回执](qa/viewport-network.json)、[文章流程](qa/web-journey.json)、[管理回执](qa/admin-ai-browser.json)、[粘贴回执](qa/paste-browser.json)、[定时发布回执](qa/scheduled-browser.json)与[导出回执](qa/asset-exports.json)随本轮复跑更新。本机原先没有 Playwright，验收时临时安装到工作区 `work/ks-ui-verify`（约 43 MB），使用本机 Edge 158.0.4370.61 运行，完成后删除。未执行生产部署、版本号变更、签名或客户端发包。

## 2026-12-08 文章展示与一键分享复验

本轮聚焦文章呈现、控件手感和分享路径，仍不改 KMD、知识 API 或数据库。阅读页增加封面框、分类/标签/互动信息条、更清晰的文章头部和正文阅读卡片；代码、表格、图形、折叠面板、实验与测验使用同一套纸面样式。阅读操作条在手机端改为两行：第一行保留返回、目录、字号、分享和导出，第二行显示进度、收藏、点赞和编辑草稿，所有按钮直接可见，不再需要横向滑动寻找。分享面板把链接、二维码、封面卡、系统分享收在一处，并提供多图、PDF、长图三种一键生成方式。

| 验收项目 | 实测结果 |
| --- | --- |
| 一键分享面板 | 桌面与手机均能打开「分享文章」；班级链接只含 `article=<id>`，公开范围才附加分享凭据；面板同时提供复制链接、系统分享、保存封面卡、多图分享、PDF 分享和长图分享。手机面板宽度 352 px，未出现横向溢出。 |
| 多图导出 | 二次函数文章在 840 px 宽度下按块和标题边界自动切成 **2 张 PNG**（1612 px 与 432 px 高），每张仍是完整卡片，不在段落中间裁切；桌面逐张下载，触屏设备在支持时交给系统分享。 |
| PDF 与长图 | 同一篇文章生成的 PDF 以 `%PDF-` 开头且包含图像流；长图仍生成单张 PNG。撤回后同一面板重试会显示服务端拒绝信息。 |
| 文章展示 | 浅色/深色下封面、标题、信息条、摘要、目录、代码块、表格、图形和互动组件均按统一卡片呈现；分类与标签自动去重，重复的「数学」不再出现两次。桌面阅读页保持目录、正文、讨论三栏。结构图渲染补回 Mermaid 生成的自包含主题样式，节点、连线、文字和返回字段不再显示为黑块或被截断。 |
| 适配 | 320、390、768、1024、1440、1920 六档宽度 × 广场、工作台、编辑器、阅读页、内容管理 × 浅深色共 60 组页面复核：根元素无横向溢出，阅读操作条按钮全部位于视口内；手机分享面板宽 352 px。 |
| 回归 | `knowledge_browser.py` 六篇全流程通过；`knowledge_share_browser.py` 通过；`knowledge_paste_browser.py`、`knowledge_asset_exports.py`、`knowledge_accessibility_preview.py`、`knowledge_outline_browser.py`、`knowledge_admin_browser.py` 均通过。新增测试同时核对多图尺寸、PDF 文件头和手机分享面板；Mermaid 样式只保留本地引用，作者 `style`、`classDef`、`linkStyle` 指令继续被拒绝。 |

证据见[文章阅读页](qa/reader-share.png)、[分享面板](qa/share-panel.png)、[手机分享面板](qa/share-panel-mobile.png)、[结构图](qa/mermaid-reader.png)和[分享回执](qa/share-browser.json)。本轮 Playwright 临时环境放在 `work/share-verify`（约 43 MB），使用本机 Edge 158.0.4370.61，验收后删除；未执行生产部署、版本号变更、签名或客户端发包。

## 2026-12-09 封面、附件控件与 SVG 交互复验

本轮修正上一轮对「操作控件」的理解：阅读器常用操作条保留，隐藏的是**正文附件类控件**。SVG/图形工具条、表格「下载 CSV」、图表「下载图表」默认不占正文空间，桌面右键、触屏长按或在图形/表格上打开「附件操作」菜单后调用；缩放、全屏、导出 SVG/PNG、下载 CSV/图表仍可用。封面改为 2.35:1 画布，带加载骨架、错误兜底和分类占位，避免加载时抖动。交互组件补充滑块数值徽标、网格化控件卡片、坐标图底板、输出卡片和可聚焦状态。AI 格式规范增加 3.2 封面 SVG、3.3 生成 `article.json` 及完整文件示例。

| 验收项目 | 实测结果 |
| --- | --- |
| 附件控件 | `figure.ks-figure-tools` 在阅读页为 `display:none`，所有 `.ks-attachment-action` 隐藏；桌面右键图形出现「缩小图形/放大图形/全屏/下载 SVG/下载 PNG」，表格出现「下载 CSV」，图表出现「下载图表」。通过菜单实际下载 SVG 和 CSV 成功，文件名分别以 `.svg`、`.csv` 结尾。390 px 手机长按图形 650 ms 打开同一菜单，菜单位于视口内。 |
| 封面 | 桌面封面 878×374 px（2.35:1），手机 364×155 px（2.35:1）；加载骨架、分类兜底和图片加载后的容器切换正常，封面不改变正文首屏宽度。 |
| SVG 交互 | 二次函数实验的 3 个滑块均显示实时数值徽标，滑块轨道和拇指在 Edge 下可操作；控件卡片在桌面三列、手机单列；坐标图、当前/参考曲线按钮、输出表和重置/缩放按钮保持可用。`knowledge_renderer_check.py` 的滑块局部更新、实验重置和 390 px 初始化通过。 |
| 提示词规范 | `knowledge-ai-format.md` 重新生成后 47,190 字符，新增封面 SVG 安全白名单、`cover.svg`/`article.json` 交付步骤、完整最小 `article.json` 示例；`knowledge_ai_spec_check.mjs` 和 `test_knowledge_ai_format.py` 通过。 |
| 回归 | `knowledge_browser.py` 六篇全流程、`knowledge_share_browser.py`、`knowledge_attachment_browser.py`、`knowledge_asset_exports.py`、`knowledge_paste_browser.py`、`knowledge_accessibility_preview.py`、`knowledge_outline_browser.py` 均通过；`knowledge_renderer_check.py` 全部组件检查和离线实验通过。 |
| 适配 | 320、390、768、1024、1440、1920 六档宽度 × 五个页面 × 浅深色共 60 组复核：根元素无横向溢出，阅读操作条和控件卡片均在视口内，SVG 工具条在全部组合中保持隐藏；手机功能实验仍可拖动滑块和重置。 |

证据见[封面展示](qa/reader-cover.png)、[附件操作菜单](qa/attachment-menu.png)、[手机长按附件菜单](qa/attachment-menu-mobile.png)、[函数实验控件](qa/function-controls.png)、[表格控件](qa/table-attachment.png)、[文章阅读页](qa/reader-share.png)、[分享面板](qa/share-panel.png)、[手机分享面板](qa/share-panel-mobile.png)、[结构图](qa/mermaid-reader.png)、[附件回执](qa/attachment-browser.json)和[分享回执](qa/share-browser.json)。本轮 Playwright 临时环境放在 `work/share-verify`（约 43 MB），使用本机 Edge 158.0.4370.61；验收后删除。未执行生产部署、版本号变更、签名或客户端发包。

## 2026-12-09 微信知识工坊打开失败修复

用户反馈小程序知识工坊打开失败率偏高。针对首次打开、返回列表和长期使用的高概率失败路径处理：

| 失败路径 | 处理 |
| --- | --- |
| 知识工坊是独立分包，首次点击时边下载分包边导航，弱网或分包下载失败时 `navigateTo` 没有可见反馈 | `app.json` 在工作台/工具页预下载 knowledge 分包；工具入口显式 `wx.preloadSubpackage`，先显示「正在打开知识工坊」，下载完成后再导航；失败显示可读提示。 |
| 连续打开文章或工具导致页面栈达到 10 层，`navigateTo` 静默失败 | 工具入口和文章打开统一走 `openPage`，识别 page limit 后改用 `redirectTo`，仍失败再提示。 |
| token 过期返回 401 时页面只停在错误态 | 广场、阅读和收藏请求遇 401 调用 `identity.onAuthExpired()`，清理身份并回身份页重新验证。 |
| 弱网/服务端 5xx/408/429 时一次失败即报错 | 知识 API 的 GET 自动重试一次（260 ms 后）；写操作不重试，避免重复收藏/进度写入。 |
| 从文章返回时清空列表再重新请求，网络失败就只剩错误页 | 广场隐藏时保留文章标题/摘要，只释放封面数据；返回时重新挂可见封面并恢复滚动位置，不再强制清空重载。 |

验证：`knowledge_test.cjs` 通过；官方开发者工具逐篇打开六篇文章、收藏、私有插图授权/离线/撤回链路通过并正常退出；`unit.js` 620 通过、1 个既有通知页长期安排断言失败（与本任务无关）。未取得真机弱网/页面栈实测，建议在正式体验版补一次连续打开 10 篇和断网恢复验收。



## 2026-12-09 五端原生适配复验

本轮按「五端知识工坊」推进，保留共享 KMD 协议，重点补原生外壳、系统能力和窗口/安全区适配。Android 和 HarmonyOS 的阅读内核仍是共享网页，不能把本轮表述为原生重写正文渲染器；小程序继续使用原生子集渲染，Windows 继续使用系统浏览器登录。

| 端 | 实测结果 |
| --- | --- |
| Web | 手动浅/深外观会同步 `theme-color`，系统状态栏颜色不再只跟系统；阅读器保留安全区、系统分享和右键附件菜单。`session.js`、`reader.js` 通过 Node 语法检查；此前 60 组宽度/主题适配复核仍是基线。 |
| Android | 知识广场改为 Material 3 卡片、骨架、下拉刷新、搜索清除、空态/错误态、滚动自动加载；WebView 使用主题背景、禁用多窗口和过滚动条。`:app:testDebugUnitTest --offline` 为 **192 suite、2152 项、0 失败、2 跳过**；`:app:compileDebugKotlin` 成功。beta3（versionCode 202）源码和更新记录已就绪，但本地工作区发布门禁拒绝打包，需受保护版本管理候选构建后上传。 |
| 微信 | 广场/阅读增加骨架、安全区底距、卡片列表和返回滚动恢复；知识分包预下载、工具入口显式预加载、页面栈满回退、401 重新认证、GET 重试和返回保留列表已接入。`knowledge_test.cjs` 通过；开发者工具六篇/收藏/媒体授权与撤回通过；`unit.js` **620 通过、1 个既有通知页断言失败**，未改通知实现。 |
| HarmonyOS | 知识页顶栏加入系统分享，Share Kit 分享当前正文链接；主题、系统字体缩放、品牌强调色和系统栏图标通过原生桥接。SDK 26 `default@CompileArkTS` 成功，未签名 HAP **3,668,750 B**；`scripts/test.ps1` **527 通过、0 失败**。真机手势和系统分享面板仍待设备验收。 |
| Windows | 知识页升级为原生启动台：系统浏览器打开、复制链接、二维码手机接力，以及 760 px 断点下的两栏/单栏切换。WinUI x64 Debug 编译成功；`ClassTools.Tests` **252 通过**；`knowledge_ui_check.ps1` 在真实窗口 UI Automation 树中找到两个入口并生成截图。 |

证据见[微信广场](evidence/wechat-plaza.png)和[Windows 原生启动台](qa/windows-knowledge.png)。Android 未生成可用设备截图；HarmonyOS 无设备。Android 的本地 beta 发布因仓内 `requireManagedBuild` 门禁被拒绝，未绕过该门禁，待受保护版本管理节点构建和确认。

## 2026-12-09 代码字体、执行预览与文章加载

- 代码字体统一为 `--font-code`（Cascadia Code / JetBrains Mono / Fira Code / 系统等宽回退），代码行、行号和执行输出使用等宽数字与固定 1.62 行高；关闭连字，避免 `=>`、`!=` 等被合成后影响代码辨识。
- 代码组件新增工具栏：`复制代码`；JavaScript 显示`运行预览`，HTML/SVG 显示`渲染预览`，其它语言保持静态示例。JavaScript 在 `sandbox="allow-scripts"` 的一次性 iframe 中执行，iframe 自身 CSP 为 `default-src 'none'`，只回传 console 结果；父页不执行作者代码。HTML/SVG 预览走 DOMPurify 净化，脚本被移除。
- 拖动条：Web 已是 `input` 事件 + `requestAnimationFrame` 实时更新；微信原生滑块改为 `bindchanging` 实时计算，松开后的 `bindchange` 再落一次最终值。
- 文章加载：阅读路由先显示封面/标题/正文骨架；`/me` 与文章读取并行，缩短首次打开等待；微信分包预下载和返回保留列表已在前一节修复。
- 组件视觉：代码块工具条、预览面板、输出面板、行号弱化、表格/坐标/控件卡片继续沿用上一轮阅读卡片样式。

| 验收项目 | 实测结果 |
| --- | --- |
| 代码预览 | 注入 JavaScript/HTML/Python 三个代码块：JavaScript `const a=1; console.log(a+2)` 输出 `3`；HTML 代码显示“安全预览”且无 `script` 节点；Python 不显示运行按钮。父页无脚本执行，预览 iframe 无网络能力。 |
| 代码字体 | 代码行、输出使用统一等宽栈，行号右对齐、弱化；HTML 源码与渲染结果分离。 |
| 拖动条 | Web 输入事件实时计算；微信模板已改为 `bindchanging`，静态检查通过，未做真机拖动帧率验收。 |
| 加载 | 阅读骨架和并行请求接入；六篇文章全流程、分享和渲染器回归继续通过。 |

证据见[代码预览](qa/code-preview.png)、[代码预览回执](qa/code-preview.json)。新增命令 `python -X utf8 web/deploy/tests/knowledge_code_browser.py`。

## 2026-12-09 图表显示与操作

- 图表控件从折叠的「筛选与排序」移到图表上方常驻：类别筛选、排序、重置、系列图例和全屏均可直接操作。
- ECharts 图表使用品牌色序列、深浅主题 tooltip、坐标轴/网格、圆角柱、线宽、数据点、饼图百分比和热力图色阶；图表高度桌面自适应到约 408 px、手机 280 px，全屏时占满视口。
- 图例复选框与 ECharts 图例双向同步；筛选无结果或关闭全部系列时显示明确空态，不再只剩空白画布。
- `metric` 指标改为独立指标卡；数据表仍在「查看图表数据」中按需展开。
- 微信原生图表改为卡片式横条：系列色点、可折叠系列、数值/轨道/数值标签三列，移动端更易读；标签和空值统一格式化。
- 文章内的图表仍只在可见时初始化，保留长文懒加载和低性能模式。

| 验收项目 | 实测结果 |
| --- | --- |
| 图表交互 | `knowledge_renderer_check.py` 的「图表筛选与可访问图例联动」「图表及筛选 CSV 下载都要求授权」通过。浏览器测试：控件可见；搜索无匹配显示「没有匹配的类别」；重置恢复；关闭全部系列显示「所有系列已隐藏」；重置后图表恢复。 |
| 图表视觉 | 桌面图表 746×554 px，手机 336×475 px；柱形、坐标轴、图例、工具条和折叠数据表均无横向溢出。 |
| 微信图表 | 模板已改为色点/系列折叠/横条结构；`knowledge_test.cjs` 与官方开发者工具六篇阅读通过。 |
| 回归 | 六篇文章全流程、分享、渲染器和 60 组适配基线继续通过；没有新增图表协议字段。 |

证据见[桌面图表](qa/chart-panel.png)、[手机图表](qa/chart-mobile.png)、[图表回执](qa/chart-browser.json)。新增命令 `python -X utf8 web/deploy/tests/knowledge_chart_browser.py`。

## 2026-12-09 知识工坊融入普通工具

- 知识工坊不再是主站外跳的独立页面：主站 `#s-knowledge` 作为普通工具页承载同源 iframe，顶部主站导航和 tab 仍保留，知识页自己的页头、返回主站链接和独立导航在嵌入态隐藏。
- 「全部」里的知识卡片、工具栏 `#tab=knowledge`、浏览器恢复路径都直接切换到该工具页；首次进入才加载 iframe，重复切换不重建，刷新按钮在原工具页内重载当前文章。
- 发布、创作和内容管理从普通工具公开界面移除：广场不再显示「新建文章」，阅读器不再显示「编辑草稿」，页头不再显示「创作工作台 / 内容管理」。这些能力只保留在管理控制台的「发布与内容管理」「创作与草稿」入口；控制台继续直接打开独立页 `#admin` / `#studio`。
- 未登录的独立文章链接仍先进入主站身份页；登录后回到内嵌工具并恢复原文章；管理控制台的创作/管理深链登录后回到独立页，不落入普通阅读工具。
- 管理控制台「知识工坊」页更名为「知识管理」，入口文案改为「发布与内容管理」「创作与草稿」「知识广场预览」。

| 验收项目 | 实测结果 |
| --- | --- |
| 普通工具入口 | `knowledge_host_entry.py` 通过：从「全部」卡片进入后 `#s-knowledge` 可见、主站 URL 为 `#tab=knowledge`、知识页自身页头隐藏、无创作/管理导航和「新建文章」；点击文章在内嵌页打开阅读器，且无「编辑草稿」。 |
| 深链与权限 | 未登录私有文章链接经主站身份页登录后回到内嵌工具并显示原文章；普通成员仍显示「暂时无法打开」。 |
| 管理入口 | 控制端 WPF Debug 构建 0 警告 0 错误；`--knowledge` UI 检查通过，三个入口仍定位 `#admin`、`#studio` 和知识广场，标题与失败重试状态通过。 |
| 回归 | 独立页 `knowledge_browser.py` 六篇文章、编辑/发布/回滚/撤回仍通过；`knowledge_share_browser.py` 通过；主站构建 `build_static_assets.py --check` 通过。 |

证据见[内嵌知识工坊](qa/embedded-knowledge.png)、[内嵌回执](qa/embedded-knowledge.json)、[控制台知识管理入口](qa/console-knowledge.png)。

数据库测试对 PostgreSQL 主机和数据库名有专门限制，环境设置见 [API](API.md)。各端编译、开发工具和设备用例见[多端兼容矩阵](PLATFORM_COMPATIBILITY.md)。
