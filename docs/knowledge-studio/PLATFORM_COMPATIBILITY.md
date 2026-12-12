# 知识工坊客户端接入与验收

## 2026-12-12 客户端界面与内容范围

| 使用位置 | 知识工坊入口与正文 | 设备能力 |
| --- | --- | --- |
| 网页 | 广场、正文与个人记录均在主站工具栏下打开。主站路由为 `#tab=knowledge`，原链接仍可使用，匿名公开分享直接进入同一阅读器。 | Web 分享和下载 |
| Android | Jetpack Compose 和 Material 3 实现广场、文章、个人记录和偏好。 | Android 文件选择器、分享面板、原生图像解码和 Canvas |
| 微信小程序 | 知识分包的 Page、WXML 与 WXSS 实现广场、正文和学习控件。文章卡片进入原生阅读页。 | 微信收藏、文件与分享接口 |
| HarmonyOS | ArkUI 的 List、Text、Select、Slider、Canvas、Image 和 Button 展示文章并处理学习操作。 | ArkUI 返回、File Kit、Share Kit |
| Windows 班级客户端 | WinUI 3 在应用内提供阅读、搜索、偏好与实验记录。 | Windows 文件选择器、剪贴板、WinUI 图形 |
| 服务控制台 | WPF 主窗口侧栏下打开编辑、管理与预览。未保存时可继续、保存后返回或保留本机副本。 | 系统文件对话框、按账号保护的本机草稿和已登记设备身份 |

客户端读取同一份 KMD 发布快照和知识 API。Android、HarmonyOS、WinUI 与 WPF 的文章规则随应用安装，产生标题、字段、图像和可操作项。各平台负责构造控件、调用系统服务和发送经过身份校验的 HTTP 请求。文章内的工坊链接继续在阅读器中打开，外部参考资料可以交给系统浏览器。

九种学习组件复用相同的计算与判定规则。练习答案留在当前阅读会话，个人实验记录按账号和修订号同步。文字表格支持筛选和分页。公式使用本地图形布局，流程和时序关系具有原生示意图，其他图语法或未知版本展示作者的说明、源码或替代内容。五端都可联网申请已发布版本的 PDF、长图、分页图片、离线 HTML、Markdown、KMD、JSON、二维码和封面。微信通过文件分享、PDF 查看和图片预览或保存交付，具体取决于微信版本与相册权限。

成员可推荐阅读、收藏、点赞、分享、导出、纠错及维护个人记录。写草稿、管理和发布由已登记的控制台结合服务端角色授权。

## 学生阅读、实验复现与导出

- 从广场进入后，明确的实验或章节链接优先于普通续读。只有未读完且文章版本相同的阅读位置才自动恢复。自动跳转不写入手动阅读位置，读者可选择「从头阅读」。返回广场保留筛选、列表位置和可用的来源卡片。
- 学生主动播放后按课程时钟推进。手动单步、拖动、离开实验区或切到后台时暂停。回到起点保留其他参数，重置实验恢复作者的全部初值。排序元素能唯一对应时才做位移，连点、重复值和减少动态效果场景保留当前步骤及变化标记。
- 原例是默认选择。选择一项实验后，分享 URL 在原有文章与访问参数之外增加可选的 `lab`。它是无填充 Base64URL 编码的 ASCII JSON 数组，依次包含协议号 1、文章 ID、发布版本、内容块 ID、实验定义指纹和按控件顺序排列的参数。数值、开关、选项索引和时间轴可以进入链接。自由文本、个人记录、答题内容及身份数据均排除。链接持有人能读取参数，完整链接最多 1,200 字符。
- `tools/knowledge/core/lab.js` 负责五端一致的参数校验。先验证当前课程访问权，再用当前实验类型、组件版本及规范化的 props 比对定义。指纹仅用于识别定义变化，不能授予权限。版本变化但定义未变时可重算。定义不兼容、参数越界或损坏时提示并回到当前原例。
- 整篇文件请求可向 `POST /knowledge-api/articles/<aid>/exports` 传入 `lab`。服务只在当前导出任务中使用它，响应的 `labAccepted` 表示任务接收了该字段。旧服务缺少确认时客户端取消带参任务，避免误交付课程原例。离线 HTML 保留可调实验。PDF、长图和分页图片按步骤保留关键画面和读数。二维码及封面卡带回相同链接。KMD、JSON、Markdown 和单组件下载使用课程原例。
- 回归入口包括 `deploy/tests/knowledge_student_browser.py`、`knowledge-build/native.test.mjs` 和小程序的 `tests/knowledge*_test.cjs`。用电场课核对半程和终点，原例应为 3、6 μJ，电荷量 −1 μC、终点 4 m 时应为 −4、−8 μJ。用排序课核对交换后为 1、4、3、2，末两项留在原位。

## 组件与操作验收

| 范围 | 五端共同验收内容 |
| --- | --- |
| 文章与个人状态 | 广场搜索、学科、专栏、标签、推荐、最新、热门、最近更新、收藏、历史、点赞、纠错、偏好和实验记录。遇到旧服务缺少推荐接口时显示普通列表。 |
| 连续阅读 | 滚动到末尾加载，无需按章节翻页。目录可揭开嵌套选项卡和折叠内容。位置按文章版本与块 ID 绑定，409 时保留其他设备的进度。 |
| 正文与布局 | Markdown、公式、标签页、折叠、卡片、分栏、对比和提示。手机按阅读顺序排列。 |
| 图形与数据 | SVG、绘图、结构图、图表、表格、实验、几何、函数和控件。检查负值、零、缺失值、多系列开关、表格搜索排序和分页。可按组件取得 PNG、SVG 或 CSV。 |
| 练习与演示 | 测验、分步、动画、代码跟踪、代码和高级实验说明。教学脚本使用受限解释器，步骤支持播放、暂停、变速、重置。 |
| 学习组件 | 九种学习组件共用状态与计算模型。个人记录单独保存、编辑、删除或导出，公开文章文件不含个人记录。 |

自动检查覆盖 32 类注册组件、六篇示例课和长文。网页用实际浏览器，微信用开发者工具和模型测试，三端原生模型由已生成代码重放。模型测试只验证状态和输出，系统分享、文件选择器、辅助功能、键盘和设备渲染仍须分别验收。

## 历史记录 · 2026-12-09 原生适配增强

本轮不改 KMD 协议或服务端权限，只把知识工坊的原生外壳、系统能力和不同窗口尺寸接好。网页仍是完整 KMD 渲染器；Android/HarmonyOS 的阅读内核仍是共享网页，但原生侧负责会话、主题、字体缩放、分享、返回和窗口安全。

| 客户端 | 本轮原生变化 | 验证 |
| --- | --- | --- |
| Web | 手动浅/深外观同步浏览器 `theme-color`，状态栏颜色不再只跟系统；知识工坊作为主站普通工具页 `#s-knowledge` 内嵌，不再外跳独立页面，发布/创作/管理入口只在管理控制台；代码块使用等宽字体、行号和 JavaScript/HTML/SVG 简易预览，文章打开先显示阅读骨架并并行读取权限与正文；图表提供常驻筛选/排序/图例/全屏、主题 tooltip、空态和指标卡；保留安全区、系统分享和单手阅读操作。 | `session.js`、`reader.js`、`core/reading.js` 语法检查；`knowledge_host_entry.py` 验证普通工具入口/内嵌/深链/权限；`knowledge_code_browser.py` 验证 JS 沙箱输出与 HTML 净化；`knowledge_chart_browser.py` 验证筛选/图例/空态；此前 60 组适配回归继续有效。 |
| Android | 知识广场改为 Material 3 卡片、骨架、下拉刷新、搜索清除、空态/错误态和滚动自动加载；封面按卡片尺寸解码，只在可见且前台时读取。阅读 WebView 使用主题背景、禁用多窗口弹出和过滚动条，减少暗色首帧。 | `:app:testDebugUnitTest --offline`：192 个 suite、2152 项、0 失败、2 跳过；`:app:compileDebugKotlin` 成功；beta3（versionCode 202）源码和版本号已就绪，但本地工作区发布门禁拒绝打包，需走受保护版本管理候选构建。 |
| 微信 | 广场/阅读加载骨架、安全区底距和卡片化文章列表；打开文章返回后恢复广场滚动位置；补充收藏菜单 `onAddToFavorites`、书签轻触反馈和文章分享卡；知识分包预下载、工具入口显式预加载、页面栈满回退、401 重新认证、GET 超时重试和返回保留列表已接入；滑块改用 `bindchanging` 实时计算预览；图表改为系列色点、可折叠系列和数值横条。 | `knowledge_test.cjs` 通过；官方开发者工具六篇发布文章、收藏、媒体授权/离线和撤回链路通过；`unit.js` 620 通过，1 个既有通知页断言失败，未改通知实现。 |
| HarmonyOS | 知识页顶栏加入系统「分享」，通过 Share Kit 分享当前正文链接；原生主题、系统字体缩放和品牌强调色通过消息桥传给阅读器；系统栏图标随深色切换。 | SDK 26 `default@CompileArkTS` 成功；`scripts/test.ps1` 527 通过、0 失败；HAP 未签名产物 3,668,750 B；设备手势/分享面板仍待真机。 |
| Windows | 知识页改为原生启动台：系统浏览器按钮、复制链接、二维码手机接力，以及宽屏两栏/窄屏单栏自适应。 | WinUI x64 Debug 编译成功；`ClassTools.Tests` 252 通过；`knowledge_ui_check.ps1` 在真实窗口的 UI Automation 树中找到两个入口并生成截图。 |
| 控制台 | 知识管理页提供「发布与内容管理」「创作与草稿」「知识广场预览」三个浏览器入口，不再把创作和管理入口放进普通知识工具。 | WPF Debug 构建 0 警告 0 错误；`--knowledge` UI 检查通过；三个 URL 和失败重试状态通过。 |

原生边界仍然明确：Android/HarmonyOS 的 KMD 正文显示复用共享网页内核，不能把本轮描述为「原生重写渲染器」；小程序继续使用原生 KMD 子集渲染；Windows 保持系统浏览器登录。这样避免五套渲染器对同一文章产生不同排版和兼容性漂移。

微信广场、Windows 真实窗口截图分别见 [wechat-plaza.png](evidence/wechat-plaza.png)、[windows-knowledge.png](qa/windows-knowledge.png)。

## 依据与边界

Android Developers 说明传统 JavaScriptInterface 会在所有 frame 暴露对象。知识页用内存消息、HTTPS 目标来源限制与顶层地址检查。[Android WebView 安全指南](https://developer.android.com/privacy-and-security/risks/insecure-webview-native-bridges)

微信官方文档明确个人类型小程序暂不支持 web-view，其他主体使用业务域名须配置后台，wx.request 要求已配置的 HTTPS 服务器域名。仓库中的 AppID、请求配置和开发工具的域名校验开关不能证明该账号线上主体或白名单状态。本次采用原生阅读，在分享时仅传文章定位；业务域名与请求域名的后台状态需在微信公众平台核验。[web-view](https://developers.weixin.qq.com/miniprogram/dev/component/web-view.html) · [网络](https://developers.weixin.qq.com/miniprogram/dev/framework/ability/network.html) · [转发](https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/share.html)

## 客户端交付与测试（2026-12-02）

| 客户端 | 实际交付 | 本地证据 | 待验 |
| --- | --- | --- | --- |
| Android 枫丹工具箱 | Compose 原生知识广场、实时搜索、最新/推荐/热门/收藏/历史、分页、授权创作入口；阅读和编辑使用受限 WebView；站点分享链接解析、系统分享、系统文件选择器导入与 8 MiB 以内 Blob 导出。按返回键先退出当前网页历史，再返回广场和原工具导航。 | JDK 17，Gradle offline `:app:testDebugUnitTest`，192 个 suite 共 **2152 项，2150 通过，2 跳过，0 失败**。两项跳过用例需显式开启 staging，分别为在线登录读取和 PPT 在线媒体。已验证可信分享地址、会话请求头、搜索参数、六篇原生封面解码及像素结果。 | API 37 的 ct-a37-tall 分别用只读冷启动、旧快照和关闭加速尝试，ADB 始终显示 offline，已停止测试进程。未取得新原生界面、真实 WebView 消息投递、SAF 文件保存、系统返回或设备截图；待经独立授权的候选构建运行该链路。 |
| 微信 | 原生分包广场与阅读器，查询、收藏、阅读进度、朋友/朋友圈分享、受限 MathML 图形、静态 SVG、表格、图表数据、声明式函数与实验、测验、分步及播放。逐批向 WXML 传递内容；隐藏时清除文章和播放计时器，重新打开需重新判权。 | 官方 WCC、WCSC 编译通过；`tests/knowledge_test.cjs` 对六篇协议文档通过。`tests/knowledge_devtools.cjs` 在官方开发者工具内逐篇打开六篇服务端发布的文章，验证二次函数从初值改变至 −2，重置、自测正确反馈、收藏、返回广场、撤回后的旧链接 404 与清除正文均通过。[广场](evidence/wechat-plaza.png) · [二次函数](evidence/wechat-quadratic.png) | 工具环境使用虚构凭据、单独项目和 loopback API；正式 request 域名配置、截图在真机上的贴合程度、分享发送到真实群聊、平台主体类型尚待人工核验。 |
| HarmonyOS | 工具目录、精确匹配 `/knowledge/` 的 App Linking、受限 ArkWeb、进度与重试、返回历史、系统分享、主题/字体桥接，仅在主窗口加载受信地址时发送同源会话。 | SDK 26，`default@CompileArkTS` 成功；未签名 HAP 3,668,750 B；`scripts/test.ps1` **527 通过、0 失败**；`hdc list targets` 显示空。 | 尚待在设备验证消息投递、手势/返回、系统分享面板、上传与导出；外部 HTTPS 参考链接交给浏览器。 |
| Windows 班级客户端 | WinUI 导航与搜索目录注册，页面通过系统浏览器进入知识广场或创作工作台。 | WinUI x64 Debug 编译成功，`ClassTools.Tests` **252 项通过**。隔离源码副本按正常 `--tab=knowledge` 启动真实窗口，独立目录恢复虚构读者 DPAPI 会话，测试注入的 HttpClient 拒绝网络请求，UI Automation 找到两处操作入口并生成二维码启动台截图。[实际窗口](qa/windows-knowledge.png) | 操作系统默认浏览器需要另行通过网页身份校验；共享阅读器的内容流程见网页验收。 |
| 电脑服务控制端 | WPF「知识管理」导航及「发布与内容管理」「创作与草稿」「知识广场预览」三处入口，发布和创作管理只在控制台提供，打开共享页面对应路由。 | .NET Debug 0 警告 0 错误；`--knowledge` UI 检查通过，三个 Tag 顺序和 URL 正确，失败重试状态通过。[实际面板](qa/console-knowledge.png) | 管理员权限由知识服务认定；二次登录及三种路由的正式环境跳转，待获准部署后核验。 |

微信全仓 `node tests/unit.js` 首次返回 **619 通过，2 失败**。两项均在原有电费页测试中：`power 页增量 43：13/16 隐藏 24h（自动 7 天）+ 自然周期同期比较 + 切回实时房恢复 24h` 读取空比较结果的 basis，`power 页 v2：75 天历史 → 30d 同期比较显示（70d 分片请求 3 次）+ 徽标带本月基准` 未产生期望的 30 天比较值。本任务没有改动电费实现或上述断言。12 月 3 日 00:09 的复跑结果为 **620 通过，1 失败**。该次电费增量 43 的「24h 今日 0.20 vs 昨日 0.10 → +100%」断言失败，75 天比较通过。知识目录、页面主题和既有合规扫描均通过。

## 原生广场封面

两端均从服务端返回的文章封面引用构造当前文章的资源地址，仅在列表项可见时带班级身份读取，没有磁盘图片缓存。每张原图的传输上限为 256 KiB；滚出视口或页面离开时释放图片。图片已显示期间每 30 秒通过轻量授权接口复查发布版本。Android 同时最多读取两张，SVG 在原生 Canvas 上栅格化为 320 × 128 像素。六篇验收封面逐篇经过 Robolectric 原生图形栈并检测到可见像素差异。微信按序读取，可见图片合计上限 1 MiB。官方微信开发者工具已滚动到六篇并验证对应封面；单元测试另行核对未进入视口时没有发起请求。[微信广场截图](evidence/wechat-plaza.png)

## 微信渲染边界与复用

本次分包源码含捆绑运行时约 431 KiB，精确发布体积以微信开发者工具构建报告为准。用 `mp-class-tools/tests/build_knowledge_runtime.cjs` 从网页锁文件依赖中构建；分发许可证位于 `mp-class-tools/pages/knowledge/vendor/NOTICES.txt`。Markdown 采用 markdown-it 15.0.3（MIT），关闭 HTML，通过平台 WXML 安全文本呈现代码；正文里的 `![说明](asset:资源ID)` 支持直接引用和 Markdown 引用式写法，接近视口时通过文章图片接口读取，再以内存数据展示在所属段落、表格或列表之后。外部图片链接、超出单图 256 KiB、单篇显示总额 1 MiB 或超出请求数量上限时保留替代文字。数学内容采用 KaTeX 0.19.1（MIT）的 MathML 输出。微信 rich-text 实测出现分式错排，适配层改将已知 MathML 布局转为 SVG，支持上下标、分式、根号、上下装饰及向量，复杂公式保留原始 TeX。图表通过带数字的系列列表和数值条降级，复杂结构图、自由绘图及未来版本通过作者说明降级。脚本实验静态展示。[KaTeX 安全选项](https://katex.org/docs/security.html) · [markdown-it 源码](https://github.com/markdown-it/markdown-it)

参数联动共用网页 `expression.js` 与 jsep 1.6.0（MIT）的表达式解析器。每个实验保存局部参数；点击和滑块输入更新当前块，普通操作不向服务端提交参数。已实现有界曲线、缩放到容器的坐标轴、图元、图形属性绑定、派生文字、表格过滤及数据系列。移动端只在读者主动翻页后加载后续内容。大型表格、数据系列在此端限 50 行/点；Mermaid、嵌套布局及高级编辑操作可转网页查看。[jsep](https://github.com/EricSmekens/jsep)

官方开发者工具另外验证了班级成员查看私有插图、外班成员被拒、有效匿名分享、错误分享、页面隐藏后重新授权，以及撤回后正文和图片清除。测试在临时 SQLite 服务上通过正式草稿、上传、发布、资源和撤回接口运行。断网事件下替代文字仍可见，恢复后重新载入。账号变化直接清空在读内容。在持续停留且已有插图的页面上，每 30 秒检查发布版本和权限，网络故障时释放图片。图片授权专项覆盖不可见段落、清单外引用、同图去重、MIME、字节限制，以及账号切换后丢弃迟到的响应。[微信实际插图截图](evidence/wechat-authorized-asset.png)

## 复验入口

- Android 从对应仓运行 `gradlew.bat :app:testDebugUnitTest --offline`。设备可用时重新验证登录态、打开六篇验收文章、系统返回、放大与缩放、下载、切换账号、撤回及清除权限。
- 微信从对应仓执行 `node tests/build_knowledge_runtime.cjs`、`node tests/knowledge_test.cjs`、`node tests/knowledge_media_test.cjs`、`node tests/knowledge_devtools.cjs ../web/docs/knowledge-studio/evidence`。DevTools 用例通过正式接口保存草稿并发布至单次临时数据库，退出测试进程后销毁测试库。
- HarmonyOS 使用 SDK 26 的 `hvigorw.bat --mode module -p product=default -p module=entry@default default@CompileArkTS --no-daemon`。
- Windows 从对应仓执行 `dotnet test tests/ClassTools.Tests/ClassTools.Tests.csproj -c Debug` 和 `pwsh -File tests/knowledge_ui_check.ps1`。控制端从 service-console 执行 `dotnet run --project checks/ui/UiCheck.csproj -- --knowledge -`，标准输出包括面板截图的 Base64 编码及断言结果。

新内容沿用服务端已有 KMD 协议与模板时，各端下次读取即可获得最新版本。新增微信原生渲染行为、修改客户端导航或原生 WebView 会话能力时需要重新发布相应客户端。私有文章本任务按在线重验处理，断网时显示重试提示；未授权的离线缓存不参与阅读。
