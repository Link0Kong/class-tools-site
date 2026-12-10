# Knowledge Markdown 1

KMD 把人能编辑的 Markdown、开放的交换格式与服务器保存的 JSON 文档连接起来。协议读写入口在 `tools/knowledge/core/protocol.js`。组件的机器可读参数见 `tools/knowledge/core/registry.json`。网页创作提示词、编辑器与服务端都使用该注册表。

面向 AI 的完整格式规范由同一注册表生成，静态文件为 `/knowledge/knowledge-ai-format.md`，生成器在 `tools/knowledge/core/ai-spec.js`，构建入口为 `knowledge-build/build.mjs`。规范包含完整文档结构、单组件与 KMD 示例、全部组件 Schema、表达式说明、限额和输出前自检表。`importContent` 容忍模型把整篇答案包在一层 `json`、`kmd` 或 `markdown` 围栏中；文章内部的普通代码围栏仍按 Markdown 语义保留。

## 文档与内容块

文档必备字段是 `protocolVersion`（整数 1）、`id`、`title` 与 `blocks`。创建器同时给出 `summary, cover, author, category, tags, collection, assets, metadata, references, releaseVersion, createdAt, updatedAt, minRendererVersion`。服务端决定实际作者、发布版本、权限与时间记录，文档内这些字段仅用于导入和交换。资源清单以 ID 关联本文章资源。图片语法为 `![说明](asset:资源ID)`。引用的资源也须出现在文档资产清单和相应块的 `assets` 中。

每块包括 `id, type, version, props, layout, theme, alt, fallback, assets`。ID 在整篇文章含嵌套布局内唯一。布局的 `items[].blocks` 保存子块，内容顺序就是数组顺序。共享阅读器支持 `layout.width`（reading、full）、`layout.align`（start、center、end）和 `layout.spacing`（compact、normal、spacious）。SVG 可用 `theme.diagramInk` 选择宿主语义颜色 text、accent、muted、danger，可用 `theme.diagramBackground: "surface"` 选择宿主主题底色。教学图元显式指定的填色和描边保留。缺省时继承宿主的文字和透明图形背景。作者应为重要交互撰写可独立阅读的 `fallback`。目前协议 1 的阅读器对未来文档版本和未知的组件类型或版本显示降级说明，服务端拒收不能理解的文档大版本。协议 0 或无版本的结构化导入可将旧的 `text/source` 迁移成 `props.source`，保留未知字段。

## 三种文本表示

1. 日常创作使用标准 Markdown。正文可混合标题、链接、脚注、表格、行内公式和单独段落中的双美元公式。普通 HTML、JavaScript 等源码栅栏始终是代码。顶层命名栅栏 `svg`、`math`、`mermaid` 保存原始文本；其它已注册组件栅栏使用 JSON 参数。可加 `kmd:` 前缀。展示 SVG 源码时使用普通 `xml` 栅栏。引用和列表中的栅栏保留 Markdown 原语义。
2. 无损 KMD 导出包含 `kmd-document` 元数据栅栏、`kmd-header` 组件头和随后的人类可编辑 `kmd:类型` 栅栏。文本类型保留多行原文，结构组件显示 JSON 参数。未知版本和历史导出可使用 `kmd-block` 完整 JSON 栅栏。交换文档使用该表示或 JSON，可以保留未知字段、块 ID、布局、交互默认值和降级文案。
3. 普通 Markdown 导出以标题、正文和专用组件栅栏排列。含资产的 Markdown 自动使用完整 KMD 文档头、组件头和正文栅栏，将资产清单、图片字节、封面与块引用一同带出。服务端导出返回的 `exchangeAssets` 为数组，每项含 id、name、mime、data（Base64）。保存交换包时服务端校验并重建图片，将新文章的资源 ID 与引用一起写入。

~~~~markdown
# 参数与图像

拖动系数，观察直线经过的点。

```function
{"domain":[-5,5,-5,5],"controls":[{"key":"a","label":"斜率","kind":"range","min":-2,"max":2,"step":0.1,"value":1}],"curves":[{"label":"y=ax","expr":"a*x"}],"outputs":[{"label":"斜率","expr":"a"}]}
```
~~~~

导入接受整篇 JSON、独立块、图表或表格 JSON、Markdown、KMD、SVG、Mermaid、HTML 或 CSV 文件。HTML 经 DOMPurify 限定标签后转换为文本结构；网页脚本、外链图片和 CSS 不会进入文档。CSV 使用 Papa Parse，导出对电子表格公式前缀转义。外部图片须作为文章资源上传。无效的组件 JSON 存为源码，并返回错误所在行及组件字段，编辑器可以显示原始输入。部分输入可在前端预览后继续修复，入库和发布仍须通过服务端验证。

## 限额与升级

`function`、`geometry`、`interactive`、`controls` 的 `derived` 是具名表达式的有向无环图。`controls[].key` 唯一，时钟与选择事件可使用已声明的输入名，也可声明各自的输入。派生名与输入名须可区分。输出可以引用任意声明顺序的派生量。为兼容按字段顺序读取的旧版本，创作时仍宜先写被引用的量。数值输出采用七位有效数字显示，非有限计算结果显示“无定义”，文本与布尔值保留原义。

执行计划由读取方从上述字段生成，版本字段为 `irVersion`。IR v1 保存输入初值、拓扑排序后的派生量，以及按原数组顺序排列的输出。每项计算保存 `tree` 和 `reads`。执行器接收当前输入快照，省略的输入回到声明初值。每个阅读会话独立缓存结果。作者端和服务端可返回 `signal.name`、`signal.duplicate`、`signal.undefined`、`signal.cycle`、`signal.expression` 与字段位置。服务端继续使用原有的结构、资源和内容净化校验。[实验与兼容边界](RESEARCH.md)

导入文件最多 4 MiB UTF-8；除交换图片外，紧凑 JSON 文档最多 1 MiB。交换图片最多 64 项，合计 2250 KiB，每项 Base64 字符串最多 3 MiB。服务端另行解码、验证 MIME、控制像素与规范化存储。阅读器最多处理 512 块和八层布局。最低渲染器版本超过 1 的文档显示作者的降级说明。图表、曲线、表格、题目及单个表达式另有限额，见注册表及渲染器。下载前由宿主验证当前访问权。数据接口对资源读取和共享链接单独验证。

升级现有组件时新增版本和明确迁移，不应复用同一版本更改字段含义。新增的可选字段应有默认值。以现有六篇文档、未知组件和旧文档运行往返/渲染测试，并在服务端与客户端使用同一份注册表。
