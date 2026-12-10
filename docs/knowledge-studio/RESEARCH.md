# 知识工坊调研与取舍

## 2026-12-10　KMD 的执行语义与增量渲染

第一轮选择匀速运动实验。作者可以先写 `distance = abs(displacement)`，再写 `displacement = v*t`。旧阅读器逐项遍历对象，会在第一次计算路程时读到尚未定义的位移。另一个可独立复现的问题出在原生输出层，方向“向左”曾被转成数字后显示为“无定义”。JSON 对象的成员没有协议顺序，数组才承载顺序，因此派生量需要按引用关系排序，控件和输出则应沿用作者给出的数组顺序。[RFC 8259 第 4、5 节](https://www.rfc-editor.org/rfc/rfc8259#section-4)

| 研究方向 | 本轮实现 | 可复验的判据 |
| --- | --- | --- |
| Compiler | 将四种实验块的输入、派生量和输出编译成 IR v1。每条表达式携带受限语法树和读取的变量名。 | 反转 `derived` 的键顺序，或把 IR 经过 JSON 序列化再还原，均得到相同读数。 |
| Runtime | 按拓扑顺序执行。输入发生变化才重新计算依赖项，派生值相同即可停止向下传播。一轮求值成功后才提交缓存。 | 六步重放和逐次从头计算的结果逐项相等。重复输入时派生量求值次数为零。 |
| Adaptive | 纯控件与读数实验在轻量设置、节流量偏好或缺少图形能力时使用同一组输入控件与执行计划。含曲线、图元或时钟的实验继续提供作者说明和完整视图入口。 | 完整与轻量视图都能改速度、改时间、重置，并得到一致的位移、路程、方向和布尔值。 |
| AI Engine | 生成提示词加入变量作用域和无环约束。导入诊断可生成仅围绕当前字段的修复提示词。对可确定的 `Math.abs(v)` 写法，可以确认替换为 `abs(v)`。 | 修复后重新解析。原值已变时拒绝旧建议，嵌套块的兄弟字段和稳定 ID 保持原值。 |
| Validator | 作者端检查结构并静态解析公式，服务端独立检查同一声明、表达式边界和依赖图。检查条件表达式的两个分支。 | 共享反例检验循环、重名、未声明引用、非法运算、过多实参和非有限字面量。HTTP 保存沿用 422 并给出具体字段。 |
| Diff | 按全篇块 ID 识别插入、删除、移动、内容及组件版本变化。网页分栏预览复用未修改的顶层块和它的控件实例。 | 移动正在操作的实验、编辑相邻正文后，原输入值和控件仍在。嵌套修改只重建所属顶层布局。 |

### 实验数据

在下表中，速度和时间是输入，位移、路程和方向是三个派生量，“在原点”是布尔输出。倒数第二步将速度设为零。此后单独改时间仍需检查位移，但位移依然为零，路程可以直接复用。

| 步 | 速度 | 时间 | 位移 | 路程 | 方向 | 在原点 | 本步计算的派生量数 |
| --- | ---: | ---: | ---: | ---: | --- | --- | ---: |
| 1 | 2 | 3 | 6 | 6 | 向右 | 否 | 3 |
| 2 | 2 | 4 | 8 | 8 | 向右 | 否 | 2 |
| 3 | -2 | 4 | -8 | 8 | 向左 | 否 | 3 |
| 4 | -2 | 4 | -8 | 8 | 向左 | 否 | 0 |
| 5 | 0 | 4 | 0 | 0 | 静止 | 是 | 3 |
| 6 | 0 | 5 | 0 | 0 | 静止 | 是 | 1 |

同一轨迹中全量求值 18 次，增量求值 12 次。这里计数的是派生表达式，页面耗时还受图形采样、绘制和宿主控件影响。实现保守地记录条件表达式两边的静态依赖。拓扑调度和按值停止传播的取舍可以对照增量构建研究。[输入与期待结果](../../tools/tests/kmd-signal-cases.json) · [Build Systems à la Carte](https://doi.org/10.1145/3236774)

本轮在 Chromium 158 的 390 像素视口完成 49 项渲染检查。离线 HTML 通过九项交互及降级检查，网络请求数为零。Node 的共享内核和随包模型通过 14 项测试，另用微信分包的实际阅读模型重放同一轨迹。知识服务的 42 项用例中通过 41 项，一项排程身份 SQL 用例需要独立的 PostgreSQL 测试库。移动端证据来自随包模型重放，设备性能与读屏尚待实测。

可从工作区根目录复验主要判据。

```powershell
node --test web/tools/tests/kmd_signals.test.mjs web/knowledge-build/native.test.mjs
node mp-class-tools/tests/knowledge_test.cjs
node web/knowledge-build/build-native.mjs --check
python -X utf8 -B -m unittest discover -s web/deploy/tests -p "test_k*py"
python -X utf8 -B web/tools/tests/knowledge_renderer_check.py
```

### 下一轮可验证的问题

1. 将曲线采样、表格过滤、图元和 SVG 绑定列为独立计算节点。分别定义采样变量 `x/t`、行变量 `c0…` 和块内变量的作用域，用“只改标题”和“只改一个参数”核对实际采样次数。
2. 为图表与表格定义共同观测量，覆盖单位、缺失值、分类顺序、筛选结果和图例选择。逐项比较真实终端操作后的观测结果，再扩大可自动降级的组件范围。
3. 把嵌套布局更新细化到每个已挂载的子块，验证跨选项卡移动、键盘焦点、延迟加载与异步资源释放。真机按同一事件轨迹核对运行结果和辅助技术的读数。

本轮的内容文件仍采用 KMD v1。内部 IR 在读取时生成，现有导入、草稿、导出与发布继续交换作者文档。研究用例分别从网页组件、微信阅读模型、随包原生模型和服务端保存校验进入。[内容契约](CONTENT_PROTOCOL.md) · [共享计算测试](../../tools/tests/kmd_signals.test.mjs) · [随包模型测试](../../knowledge-build/native.test.mjs) · [服务端语义测试](../../deploy/tests/test_kmd_signals.py)

这些资料分别对应编辑器、渲染器、隔离边界和导出代码。库的实际锁定版本与许可证见 THIRD_PARTY.md，以及 web/knowledge-build 的锁文件。

| 工程问题 | 研究位置与版本 | 取舍与实际落点 |
| --- | --- | --- |
| 连续阅读与交互 | [OpenAI 数学与科学交互讲解](https://openai.com/index/new-ways-to-learn-math-and-science-in-chatgpt/)、[PhET 设计研究](https://phet.colorado.edu/en/research) | reader.js 以文章方式排版，曲线、坐标和读数由同组输入改变；实验提供暂停、重置和文字解释。只研究公开体验。 |
| 块身份与排序 | [Notion 数据模型](https://www.notion.com/blog/data-model-behind-notion)、[Notion 编辑说明](https://www.notion.com/help/writing-and-editing-basics)、[ProseMirror 的 Node 模型](https://github.com/ProseMirror/prosemirror-model/blob/master/src/node.ts) | KMD 为每个块保存类型、版本和 ID。editor.js 移动保留 ID，复制重新生成子树 ID，斜杠菜单取自运行时注册表。主站使用原生 JS，因此未引入整套文档编辑运行时。Notion 的文章为产品参考，未复制代码。 |
| Markdown 是否能够无损交换 | [ProseMirror Markdown 序列化源码 6b95bfe](https://github.com/ProseMirror/prosemirror-markdown/blob/6b95bfe7b1252ae04f50b3eb9577da1a866b3620/src/to_markdown.ts)、[解析前导空白问题 #50](https://github.com/ProseMirror/prosemirror-markdown/issues/50) | 可读 Markdown 与保留块 ID、参数、原始文本的 KMD 分开导出。core/protocol.js 使用 markdown-it 的 token 和行位置分段，往返以 JSON 结构比较。ProseMirror MIT，仅参考。 |
| 文章级反应式计算 | [Observable Framework Markdown 源码 85e843e](https://github.com/observablehq/framework/blob/85e843e6acfa3dbe93129c125156352c9c50b697/src/markdown.ts)、[响应式语义](https://observablehq.com/framework/reactivity)、[Observable Plot](https://observablehq.com/plot/) | 采用输入、派生量、图形输出的组合方式。core/experiment.js 限定单个实验的状态，core/expression.js 对公开表达式做语法树解释。作者提供的 JavaScript 不参与页面执行。Framework 为 ISC，设计参考。 |
| 数据图形选型 | [ECharts 可视化类型](https://echarts.apache.org/examples/en/)、[D3](https://d3js.org/)、[Observable Plot marks](https://observablehq.com/plot/features/marks)、[Vega-Lite 概览](https://vega.github.io/vega-lite/) | D3 适于细粒度图元、Plot 适于统计与分面、Vega-Lite 提供声明式组合。ECharts 已提供关系图、桑基、雷达、箱线及交互图例。core/data.js 将 KMD 数据映射为受控 option，避免向作者暴露 HTML formatter 与任意 ECharts 配置。仅按需加载一个通用图表库。 |
| 数学与几何 | [Desmos](https://www.desmos.com/)、[GeoGebra](https://www.geogebra.org/)、[JSXGraph](https://jsxgraph.org/)、[KaTeX 安全参数](https://katex.org/docs/security.html) | 滑块、缩放、复位和图形读数沿用教学常用手势。有限表达式与 SVG 坐标面适合与表格或文本绑定；排版交给 KaTeX，配置 trust=false、maxSize、maxExpand。前两者仅作产品探索，未使用托管 API 或素材。 |
| 可再编辑绘图 | [Excalidraw 数据序列化 c2fe379](https://github.com/excalidraw/excalidraw/blob/c2fe379867cca5c275efa78a443b20fdcf02af0d/packages/excalidraw/data/json.ts) | 图形语义数据和最终 SVG 分开。core/drawing.js 保存图元、位置及连线，导出时按数据生成 SVG。未将需要 React 宿主的整套编辑器捆入网页。Excalidraw 为 MIT，仅参考数据模型。 |
| SVG、Markdown 与结构图隔离 | [OWASP HTML5 安全](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html)、[DOMPurify 公告](https://github.com/cure53/DOMPurify/security/advisories)、[Mermaid 配置](https://mermaid.js.org/config/usage)、[MDN iframe sandbox](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/iframe) | deploy/knowledge/protocol.py 校验大小、结构和 SVG 白名单；core/surface.js 过滤 DOM；Mermaid 使用固定、本地、不同源身份的 sandbox frame 和返回消息校验。高级作者代码仅展示降级内容。 |
| 不引入云端二维码及截图服务 | [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator/tree/master/js)、[html-to-image 导出实现](https://github.com/bubkoo/html-to-image/blob/master/src/index.ts)、[减少重复加载资源的 PR #69](https://github.com/bubkoo/html-to-image/pull/69) | export.js 在再次授权后本机生成二维码、分享卡和静态快照；受保护图片由同源资源请求换取临时 blob URL。两库均为 MIT，无运行时 npm 子依赖；分发文件及许可证在 tools/knowledge/vendor。 |
| 移动端认证与回退 | [Android WebView 桥安全](https://developer.android.com/privacy-and-security/risks/insecure-webview-native-bridges)、[微信 web-view](https://developers.weixin.qq.com/miniprogram/dev/component/web-view.html)、[微信网络](https://developers.weixin.qq.com/miniprogram/dev/framework/ability/network.html) | 原生可受控页面使用限定目标来源的一次会话消息；小程序按协议进行原生渲染。账号资质与线上白名单不可从仓库推断，详见 PLATFORM_COMPATIBILITY.md。 |
| 分页 PDF 与设备兼容 | [jsPDF 图像模块](https://github.com/parallax/jsPDF/blob/master/src/modules/addimage.js)、[上游公告](https://github.com/parallax/jsPDF/security/advisories) | 部分 WebView 没有系统打印对话框。export.js 使用锁定的 jsPDF 4.2.1 将净化后的快照分页，输出可下载的 PDF。浏览器测试实际检查文件签名和页结构。长文像素有上限，PDF 正文为图片，需要文字检索时可导出 Markdown 或 HTML。 |
| 可访问性与恢复 | [WAI 模态对话框](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)、[MDN beforeunload](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event)、[Web Share](https://developer.mozilla.org/en-US/docs/Web/API/Web_Share_API) | ui.js 使用原生 dialog、显式字段名与状态区。编辑时暂存加密草稿，自动保存使用修订号。分享根据平台暴露系统分享、复制链接和本地封面卡。 |

二维码 npm 包 SHA-512 为 mZSiP6RnbHl4xL2Ap5HfkjLnmxfKcPWpWe/c+5XxCuetEenqmNFf1FH/ftXPCtFG5/TDobjsjz6sSNL0Sr8Z9g==。html-to-image 1.11.13 的 SHA-512 为 cuOPoI7WApyhBElTTb9oqsawRvZ0rHhaHwghRLlTuffoD1B2aDemlCruLeZrUIIdvG7gs9xeELEPm6PhuASqrg==。从 npm 正式发布包校验摘要后提取浏览器发行文件。二维码分发文件含上游版权头，完整 MIT 许可证随附。


Android 列表缩略图复用了项目的 OkHttp、位图采样规则及原生 Canvas。Android 位图解码器覆盖栅格图；纯 SVG 采用 AndroidSVG 官方 AAR 1.4 的 `SVG.getFromString` 与 `renderToCanvas`。评估过为每个可见列表项创建 WebView、以及用服务端 resvg 转码，两种方案分别增加 WebView 实例和服务端依赖。接入点为 Android 仓的 `KnowledgeCover.kt`；库升级时需复跑 `KnowledgeCoverTest` 的六篇真实图形与权限、大小和静态元素检查。[AndroidSVG 官方说明及源码](https://github.com/BigBadaboom/androidsvg/tree/Release_1.4) · [resvg-py API](https://resvg-py.readthedocs.io/en/latest/api.html)
