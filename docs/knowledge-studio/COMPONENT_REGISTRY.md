# 组件注册与扩展

`core/registry.js` 是参数契约的编辑入口，目录以 `web/tools/knowledge/` 为起点。每项描述类型、显示名、版本、JSON Schema、真实可编辑的默认值、交互、编辑方式、主题、安全、静态输出和降级模式。执行 `web/knowledge-build/build.mjs` 生成后端验证和提示词使用的 `registry.json`，以及面向 AI 的静态规范 `knowledge-ai-format.md`。网页注册 23 种类型。

| 类型 | 参数及阅读行为 | 实现 |
| --- | --- | --- |
| markdown、math、code | source，代码可给 language。Markdown 支持脚注、表格、资源图片和公式，代码保留行号和复制。 | reading.js |
| svg、mermaid | source。SVG 导入白名单重建；Mermaid 运行在单独的无同源权限 iframe，输出再次净化。图片支持缩放、全屏、SVG 和 PNG。 | surface.js、mermaid.js、diagram-frame.* |
| chart、data-table | chart 包含 kind、labels、series、links、source；表格包含 columns 和 rows。SVG 图表支持图例和图源下载；笛卡尔图提供区域缩放；表格含搜索、排序、翻页与 CSV。 | data.js |
| function、geometry、interactive、controls | 同一实验局部包含 controls、derived、outputs、curves、marks、svg/bindings、table、chart、clock。 | experiment.js、expression.js |
| code-trace、animation、steps | steps 含 title、text 和可选的 line、variables、array、bars、active、svg。播放、暂停、速度和重置通过同一个步进器；代码追踪显示“模拟执行”。 | reading.js |
| quiz | questions 包含 kind、prompt、choices、answer、explanation、hints、svg。答案使用选项文本，复选使用数组；自测在设备上评分。 | reading.js |
| tabs、collapse、comparison、columns、cards、callout | items 中每项为标题和子块集合。首次展开标签或折叠区时初始化子块。 | index.js |
| drawing | width、height、shapes、backdrop。图元数据支持矩形、椭圆、线、箭头和文字；连接线引用图元 ID，编辑结果可重新打开、组合、对齐、撤销与重做。上传的 SVG 是安全底图。 | drawing.js |
| sandbox | 原始字段只用于存档，阅读时显示 fallback。当前部署没有任意作者代码的执行环境。 | index.js |

## 实验表达式

参数名使用 ASCII 字母开头，随后可用字母、数字和下划线（最多 32 个字符）。初值来自 `controls[].value`；`derived` 根据键的声明顺序计算。表达式用 jsep 解析然后由白名单解释器读取 AST。支持数、短文字、布尔值、比较、算术、条件表达式、逻辑运算、pi、e、sin/cos/tan、常用反三角函数、sqrt、abs、min/max、round/floor/ceil、exp、log、pow。用括号显式表示负数和幂运算顺序。没有成员访问、任意函数、赋值或 JS 语句。每个表达式最多 512 字符、128 个 AST 节点及 24 层深度。表达式缓存仅在所属实验有效。

函数曲线可读取横坐标 x；参数曲线用 t、xExpr 和 expr；from/to 控制参数范围。几何图元的 x/y 等坐标既可为数值也可以是表达式，when 控制显示，dragX/dragY 联动已声明的参数。表格 filter 中用 c0、c1 等访问当前行，chart.series 的数值可以是参数表达式。SVG bindings 仅允许白名单属性；onSelect.key 接收读者选取的图元 ID。clock 只在用户播放后运行，离开视口会暂停。实验状态在页面卸载时释放。

## 新增一种组件

教学 SQL 实验使用字面量表。`table.join` 指定右表 columns、rows、leftColumn、rightColumn，按 0 基列序匹配，空键不匹配。结果先列出左表全部列，再加入右表的非连接列。过滤条件中的 c0、c1 等按结果列序取值。`chart.aggregate` 以 groupColumn 分组，当 operation 为 count 时计行，当 operation 为 sum 时对 valueColumn 求和。图形直接读取表格同一批筛选行。连接最多产生 2000 行、64 列，图表最多 512 组。代码位于 relational.js，可在离线实验内联接虚构数据。

1. 在 registry.js 新增类型、JSON Schema、默认参数、交互说明与兼容元数据。设计同一份数据的文字/图形替代信息并添加可编辑模板。
2. 在独立模块实现 `(host, props, scope)` 阅读接口，使用 DOM 文本与受限属性。将计时器、监听器、观察器和图表实例通过 `scope.add()` 注册清理；异步加载后先检查 `scope.closed`。
3. 在 index.js 注册分发，并把重型组件加入按可见性加载集合。登记编辑方式。通用属性编辑可直接工作，需要专用 UI 时追加可逆编辑适配。渲染错误由单个区块隔离。
4. 若接受 SVG、表达式、嵌套块、文件或网络资源，扩展服务端递归校验、限额和权限验证。图片只通过宿主提供的授权 blob URL 显示。组件下载使用 exportButton 和阅读器的 authorizeExport 回调。
5. 重新生成 `registry.json` 和 AI 规范。微信原生未实现的组件必须可显示作者的 fallback，可逐步补充原生映射。同步更新 Compose、ArkUI、WinUI 和 WPF 的随包文章模型，验证真实控件和静态导出。
6. 运行 `python -B web/tools/tests/knowledge_renderer_check.py`、`node web/tools/tests/knowledge_ai_spec_check.mjs`、`python -X utf8 web/deploy/tests/test_knowledge_ai_format.py` 和后端协议测试，增加针对该组件的参数变更、失败、重置、主题、静态降级与导出用例。需要真实发布时按版本管理流程执行。

新增基于已有组件的文章/组件模板可直接通过管理后台修改。更换渲染库时应更新锁文件、许可证记录、公告检查与浏览器用例。

`core/ai-spec.js` 按类型分组维护 AI 规范中的用途、限额、示例和说明。新增注册类型时必须在对应分组中登记；分组覆盖不全或共享 Schema 不一致时，`build.mjs` 会直接报错，避免规范与渲染器脱节。

离线导出的安全子集由 knowledge-build/offline-entry.js 复用同一表达式、实验、步进器和自测实现。编译出的普通脚本 core/vendor/offline.js 自包含，并内附许可证，可配合 core/reader.css 内嵌。接口为 knowledgeOffline.canRender(block)、await knowledgeOffline.render(host,block) 和 dispose(host)。失败时保留原有静态快照；含 chart 的实验、Mermaid、未知版本及任意代码实验使用快照。阅读端下载能力与外部脚本加载均从离线执行路径移除。
