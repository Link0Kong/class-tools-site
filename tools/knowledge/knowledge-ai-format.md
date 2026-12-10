# 知识工坊 AI 文章格式规范

- 规范版本：1
- 内容协议：Knowledge Markdown 1（KMD v1）
- 组件数量：32 种
- 机器可读注册表：`/knowledge/core/registry.json`
- 静态文件地址：`/knowledge/knowledge-ai-format.md`
- 生成来源：`tools/knowledge/core/registry.js` → `knowledge-build/build.mjs`

> 本文件是生成文件，请勿手工修改。它面向所有 AI 和自动化工具：把文件作为附件、项目文件或系统提示，再给出主题与要求，生成的 JSON 或 KMD 可以直接粘贴到知识工坊的「导入文章」。

## 1. 给 AI 的快速指令

把本文件作为附件、项目文件或系统提示发给 AI，再给出主题与要求。也可以把下面这段和本文件全文一起粘贴到对话开头。

```text
你是知识工坊的文章生成器。请完整阅读并严格遵守《知识工坊 AI 文章格式规范》（KMD v1）。只输出最终结果，不要解释，不要输出多个版本，不要用 Markdown 代码围栏包裹结果。输出必须是完整 JSON 文档，或用户明确要求的单组件 JSON / KMD Markdown。如用户需要封面，请按第 3.2 节另生成 cover.svg；正文 JSON 可省略 cover/assets，封面文件单独交付。所有内容块只能使用规范中已注册的类型和 version=1，props 必须符合对应 Schema。图形和交互块要提供 alt 与 fallback。禁止脚本、外链图片、真实个人信息和未注册类型。输出前按规范第 9 节逐项自检。
```

建议在用户消息中明确：

- 输出范围：完整文章 / 单个组件
- 输出格式：完整 JSON 文档（推荐）/ 单组件 JSON / KMD Markdown
- 是否需要封面 SVG（另存为 cover.svg，正文另存为 article.json）
- 主题、学科、读者基础、篇幅、希望包含的组件
- 必须说明的假设、单位和数据来源

## 2. 硬性规则

以下规则同时适用于整篇文章和单个组件。违反任一项都可能被导入器或服务端拒绝，或在读者端降级。

1. **只输出一种结果。** 输出一个完整 JSON 文档、一个单组件 JSON，或一份 KMD Markdown；不要混用，不要给多个候选版本。
2. **不要包裹输出。** 最终回答从 `{` 或 `#` 开始，前后不要加解释、标题、文件名或 Markdown 代码围栏。尤其不要用 JSON 代码围栏包裹。导入器虽然能容忍一层外层 JSON 围栏，但不要依赖它。
3. **只用注册类型。** `type` 必须是第 6 节列出的类型之一，`version` 必须是整数 `1`。禁止 sandbox、html、image、video、iframe 等未注册类型。
4. **`props` 必须是对象。** 只使用该类型 Schema 中声明的字段；必填字段必须存在；数字必须是有限数值；不要使用 NaN、Infinity、函数、正则或注释。
5. **ID 必须唯一且合法。** 文档 `id` 和每个内容块 `id` 只能包含字母、数字、下划线、短横线，长度 1–100；一篇文章内所有块 ID（含嵌套块）不得重复。
6. **图形和交互必须可降级。** svg、mermaid、chart、data-table、实验、步进、测验、绘图等块应提供 `alt`（简短替代文字）和 `fallback`（阅读器不支持时的说明）。
7. **不要引入可执行内容。** 禁止脚本、事件属性、iframe、外链图片、外链样式、javascript: 和任意 HTML 实验。SVG 与 Mermaid 只使用第 6 节允许的子集。
8. **不要输出私有数据。** 只用虚构教学数据；不要真实姓名、学号、手机号、宿舍号、账号、令牌或密钥。
9. **引用必须可核验。** `references` 只放 HTTP(S) 链接，最多 128 条；不要编造无法访问的来源。
10. **必须在限额内。** 全文最多 512 个块（单层列表最多 256 个）、嵌套最多 8 层、文档 JSON 最多 1 MiB；各组件限额见第 8 节。
11. **必须完整。** 不要用 `...`、`// 省略`、`（略）` 或截断内容；JSON 不能有尾随逗号、注释或未闭合的括号。
12. **先满足用户要求。** 按用户给定的主题、读者基础、长度、交互数量和语言输出；在正文中说明假设、单位和数据来源。

## 3. 完整 JSON 文档

推荐 AI 使用这种格式。把整个 JSON 对象粘贴到「导入文章」，或保存为 `.json` 文件后导入。

| 字段 | 类型 | 必须 | 说明 |
| --- | --- | --- | --- |
| protocolVersion | 整数 | 是 | 固定为 1。 |
| id | 字符串 | 是 | 字母、数字、下划线、短横线，1–100 字符。 |
| title | 字符串 | 是 | 1–240 字符，不能为空。 |
| blocks | 数组 | 是 | 至少 1 个内容块，全文最多 512 个。 |
| summary | 字符串 | 否 | ≤ 4,000 字符。 |
| category | 字符串 | 否 | ≤ 160 字符。 |
| tags | 字符串数组 | 否 | ≤ 32 项，每项 ≤ 80 字符。 |
| references | 数组 | 否 | ≤ 128 项，每项为 `{title, url}` 或 URL 字符串。 |
| collection | 字符串 | 否 | ≤ 160 字符。 |
| metadata | 对象 | 否 | 自由元数据；AI 通常不需要输出。 |
| assets / cover | 数组 / 字符串 | 否 | 作者上传封面和图片后由编辑器维护；AI 的 `article.json` 可省略。需要封面时另交 `cover.svg`，见 3.2 节。 |
| author / releaseVersion / createdAt / updatedAt / minRendererVersion | — | 否 | 服务端或编辑器维护；AI 不要输出。 |
| exchangeAssets | 数组 | 否 | 只在导出含图片的交换包时出现；AI 不要输出。 |

最小结构如下。`blocks` 中每个元素的结构见 3.1 节。

<!-- validate-document -->
```json
{
  "protocolVersion": 1,
  "id": "my-article-001",
  "title": "文章标题",
  "summary": "一句话摘要",
  "category": "数学",
  "tags": [
    "标签一",
    "标签二"
  ],
  "references": [
    {
      "title": "来源名称",
      "url": "https://www.example.com/source"
    }
  ],
  "blocks": [
    {
      "id": "block-001",
      "type": "markdown",
      "version": 1,
      "props": {
        "source": "正文"
      }
    }
  ]
}
```

一个含正文和图表、可直接导入的完整示例：

<!-- validate-document -->
```json
{
  "protocolVersion": 1,
  "id": "example-linear-function",
  "title": "一次函数：斜率改变了什么",
  "summary": "用虚构的借阅数据观察斜率对图像的影响。",
  "category": "数学",
  "tags": [
    "一次函数",
    "斜率"
  ],
  "references": [
    {
      "title": "示例参考",
      "url": "https://www.example.com/linear-function"
    }
  ],
  "blocks": [
    {
      "id": "example-text-1",
      "type": "markdown",
      "version": 1,
      "props": {
        "source": "## 观察\n\n先读出两点的坐标，再比较 $\\Delta y / \\Delta x$。斜率表示 x 每增加 1 时 y 的变化量。"
      },
      "alt": "说明斜率的含义",
      "fallback": "斜率表示 x 每增加 1 时 y 的变化量。"
    },
    {
      "id": "example-chart-1",
      "type": "chart",
      "version": 1,
      "props": {
        "kind": "line",
        "labels": [
          "0",
          "1",
          "2",
          "3"
        ],
        "series": [
          {
            "name": "y = 2x + 1",
            "values": [
              1,
              3,
              5,
              7
            ]
          }
        ],
        "xLabel": "x",
        "yLabel": "y",
        "source": "虚构教学数据"
      },
      "alt": "直线 y = 2x + 1 经过 (0,1)、(1,3)、(2,5)、(3,7)。",
      "fallback": "直线 y = 2x + 1 经过 (0,1)、(1,3)、(2,5)、(3,7)。"
    }
  ]
}
```

### 3.1 内容块

| 字段 | 必须 | 说明 |
| --- | --- | --- |
| id | 是 | 全文唯一，规则同文档 id。 |
| type | 是 | 第 6 节列出的注册类型。 |
| version | 是 | 固定为整数 1。 |
| props | 是 | 该类型的参数对象。 |
| alt | 否 | 简短替代文字；图形和交互块建议必填。 |
| fallback | 否 | 阅读器无法显示时的说明；图形和交互块建议必填。 |
| layout | 否 | `{width: "reading"\|"full", align: "start"\|"center"\|"end", spacing: "compact"\|"normal"\|"spacious"}`。 |
| theme | 否 | `{diagramInk: "text"\|"accent"\|"muted"\|"danger", diagramBackground: "surface"}`。 |
| assets | 否 | 本块引用的图片资源 ID；AI 不要输出。 |

嵌套容器（tabs、collapse、comparison、columns、cards、callout）的每个 item 结构：

```json
{
  "title": "标签页标题",
  "blocks": [
    {
      "id": "nested-block-001",
      "type": "markdown",
      "version": 1,
      "props": {
        "source": "嵌套块也必须是完整内容块。"
      }
    }
  ]
}
```

### 3.2 封面 SVG

封面图是文章的展示图，不是正文块，也不要求写进 `article.json`。建议单独生成一个 `cover.svg`：

- 画布比例约 **2.4:1**，推荐 `viewBox="0 0 1200 480"`；主体内容留出四周安全边距，缩到手机卡片时仍能看清。
- 使用白名单 SVG：`svg`、`g`、`rect`、`circle`、`ellipse`、`path`、`line`、`polyline`、`polygon`、`text`、`tspan`。
- 只写元素属性；不要 `<style>`、`class`、`script`、`foreignObject`、SMIL、滤镜、外链图片、字体或 CSS；颜色写十六进制或 `rgb()`/`hsl()`。
- 标题建议不超过 20 个汉字；正文说明不超过一行。避免真实姓名、照片、校名、学号和其它个人信息。
- 封面文件保存为 UTF-8 的 `cover.svg`，在知识工坊「资源管理」上传后，把文章信息里的封面设置为该资源 ID。

安全封面示例（保存为 `cover.svg`）：

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 480">
  <rect width="1200" height="480" fill="#edf4ec"/>
  <circle cx="986" cy="104" r="186" fill="#d9e9dc"/>
  <path d="M110 356 C 350 356, 540 126, 1090 126" fill="none" stroke="#2f6b4f" stroke-width="14" stroke-linecap="round"/>
  <path d="M118 218 C 390 218, 640 382, 1080 382" fill="none" stroke="#b86b3d" stroke-width="10" stroke-linecap="round"/>
  <text x="94" y="154" fill="#23372b" font-family="sans-serif" font-size="58" font-weight="700">看得见的二次函数</text>
  <text x="98" y="208" fill="#5e7265" font-family="sans-serif" font-size="26">用图形理解系数、顶点与开口</text>
</svg>
```

### 3.3 生成 JSON 文件

正文优先输出一个可直接保存的 `article.json`，而不是只给 Markdown 片段。生成和交付时遵守：

- 从第一个 `{` 开始到最后一个 `}` 结束；不要外层 Markdown 代码围栏、注释、尾随逗号、`...` 或截断内容。
- 顶层至少包含 `protocolVersion`、`id`、`title`、`blocks`；建议同时给出 `summary`、`category`、`tags`、`references`。
- 每个块都必须是完整对象：`id`、`type`、`version: 1`、`props`；全文块 id 唯一。
- 保存为 UTF-8 的 `article.json`，先通过 `JSON.parse` 再导入；文档上限 1 MiB。
- `cover` 和 `assets` 由作者上传资源后由编辑器维护；AI 生成的 JSON 可以省略它们。需要封面时另交 `cover.svg`，不要把 SVG 或 data URL 塞进正文块。

最小 `article.json` 示例（可直接保存后导入）：

```json
{
  "protocolVersion": 1,
  "id": "quadratic-cover-demo",
  "title": "看得见的二次函数",
  "summary": "用图形理解二次函数的系数、顶点与开口。",
  "category": "数学",
  "tags": [
    "二次函数",
    "图像"
  ],
  "references": [],
  "blocks": [
    {
      "id": "intro",
      "type": "markdown",
      "version": 1,
      "props": {
        "source": "改变系数，观察抛物线的方向、对称轴和顶点。"
      }
    }
  ]
}
```

交付时建议同时给出两个文件：`cover.svg` 和 `article.json`。先导入 `article.json`，再上传封面并在文章信息中选择封面资源；不要把封面 SVG 作为普通内容块追加到正文。

## 4. 单组件 JSON

用于「AI 优化此块」或只插入一个组件。只输出一个组件对象，不要加文档包装：

```json
{
  "id": "block-001",
  "type": "chart",
  "version": 1,
  "props": {
    "kind": "bar",
    "labels": [
      "第一周",
      "第二周",
      "第三周"
    ],
    "series": [
      {
        "name": "借阅册数",
        "values": [
          12,
          18,
          15
        ]
      }
    ],
    "xLabel": "周次",
    "yLabel": "册数",
    "source": "虚构教学数据"
  },
  "alt": "三周借阅册数的柱形图：12、18、15。",
  "fallback": "第一周 12 册，第二周 18 册，第三周 15 册。"
}
```

`id` 可以省略，导入器会分配；提供时仍须符合 ID 规则。第 6 节每种类型都给出可直接导入的完整组件示例。

## 5. KMD Markdown

如果用户明确要求 Markdown，或想让人直接阅读和修改，使用这种格式。它由标准 Markdown 和专用围栏组成。

### 5.1 标准 Markdown 部分

- 第一个 `# ` 一级标题作为文章标题；小节从 `##` 开始。
- 段落、列表、表格、链接、脚注直接写标准 Markdown。
- 行内公式写 `$...$`；独立公式写成单独段落的 `$$...$$`。
- 普通语言围栏（例如 `python`）只是 Markdown 代码，不会变成 code 组件。需要 code 组件时使用 `kmd:code`。
- 展示 SVG 源码时使用 `xml` 围栏；`svg` 围栏会被识别为 SVG 组件。

### 5.2 组件围栏

在代码围栏的 info 位置写这些标记：

| 标记 | 用途 | 围栏内容 |
| --- | --- | --- |
| `kmd:svg` | SVG 图形 | 原始 SVG 文本 |
| `kmd:mermaid` | 结构图 | 原始 Mermaid 文本 |
| `kmd:math` | 独立公式 | 原始 LaTeX 文本 |
| `kmd:code` | 代码组件 | 原始代码文本；语言需用组件头指定 |
| `kmd:chart`、`kmd:quiz` 等 | 结构化组件 | JSON 参数对象 |
| `kmd-block` | 完整块 JSON | 一个完整内容块对象，用于未知或历史版本 |

文本类围栏（markdown、svg、mermaid、math、code、sandbox）保存原始文本；其它已注册类型围栏使用 JSON 参数。可以加 `kmd:` 前缀。

### 5.3 组件头与无损形式

需要在围栏外保留 id、alt、fallback、layout 或 theme 时，在内容围栏前放一个 `kmd-header`。组件头必须与紧随其后的同类型围栏配对：

````markdown
```kmd-header
{"id":"block-001","type":"chart","version":1,"props":{},"alt":"三周借阅册数柱形图","fallback":"第一周 12 册，第二周 18 册，第三周 15 册。","assets":[]}
```

```kmd:chart
{
  "kind": "bar",
  "labels": [
    "第一周",
    "第二周",
    "第三周"
  ],
  "series": [
    {
      "name": "借阅册数",
      "values": [
        12,
        18,
        15
      ]
    }
  ],
  "xLabel": "周次",
  "yLabel": "册数",
  "source": "虚构教学数据"
}
```
````

整篇无损导出在最前面放 `kmd-document` 元数据围栏。该 JSON 不能包含 `blocks`，块按顺序跟在后面。完整示例：

<!-- validate-kmd -->
````markdown
```kmd-document
{
  "protocolVersion": 1,
  "id": "kmd-example-1",
  "title": "无损 KMD 示例",
  "summary": "展示元数据、组件头与正文围栏的配对方式。",
  "category": "通识",
  "tags": [
    "示例"
  ],
  "references": [],
  "releaseVersion": 0,
  "createdAt": "",
  "updatedAt": "",
  "minRendererVersion": 1
}
```

```kmd-header
{"id":"kmd-block-1","type":"markdown","version":1,"props":{},"layout":{},"theme":{},"alt":"","fallback":"","assets":[]}
```

```kmd:markdown
## 小节

正文。
```

```kmd-header
{"id":"kmd-block-2","type":"chart","version":1,"props":{},"layout":{},"theme":{},"alt":"三周借阅册数柱形图","fallback":"第一周 12 册，第二周 18 册，第三周 15 册。","assets":[]}
```

```kmd:chart
{
  "kind": "bar",
  "labels": [
    "第一周",
    "第二周",
    "第三周"
  ],
  "series": [
    {
      "name": "借阅册数",
      "values": [
        12,
        18,
        15
      ]
    }
  ],
  "xLabel": "周次",
  "yLabel": "册数",
  "source": "虚构教学数据"
}
```
````

### 5.4 日常 Markdown 示例

下面这份内容可直接导入，标题、正文和结构化组件都在同一个文档里：

<!-- validate-kmd -->
````markdown
# 一次函数：斜率改变了什么

先读图，再改变斜率观察变化。

```kmd:chart
{
  "kind": "bar",
  "labels": [
    "第一周",
    "第二周",
    "第三周"
  ],
  "series": [
    {
      "name": "借阅册数",
      "values": [
        12,
        18,
        15
      ]
    }
  ],
  "xLabel": "周次",
  "yLabel": "册数",
  "source": "虚构教学数据"
}
```
````

## 6. 组件目录

下表是本规范生成的类型清单。详细 Schema 和可直接导入的示例在后面。班级可能在兼容接口中停用个别组件；页面提示词列出的可用类型优先。

Schema 使用 JSON Schema 的常用关键字：`type`、`required`、`properties`、`enum`、`maxLength`、`maxItems`、`minimum`、`maximum`、`pattern`。`type` 为数组表示这些类型之一；`additionalProperties` 表示该对象的键可自由命名，值受其 Schema 约束。

| 类型 | 名称 | 典型用途 | 必填 props | 主要限额 |
| --- | --- | --- | --- | --- |
| `flashcards` | 记忆卡 | 记忆卡 | cards | 数组长度、数值范围和字符串长度见本节 Schema。 |
| `glossary` | 术语表 | 术语表 | entries | 数组长度、数值范围和字符串长度见本节 Schema。 |
| `source-card` | 资料来源 | 资料来源 | sources | 数组长度、数值范围和字符串长度见本节 Schema。 |
| `order-practice` | 排序练习 | 排序练习 | prompt, steps | 数组长度、数值范围和字符串长度见本节 Schema。 |
| `branching` | 分支推演 | 分支推演 | start, nodes | 数组长度、数值范围和字符串长度见本节 Schema。 |
| `parameter-sweep` | 参数扫描 | 参数扫描 | expression, from, to, samples, xLabel, yLabel | 数组长度、数值范围和字符串长度见本节 Schema。 |
| `linear-fit` | 线性拟合 | 线性拟合 | xLabel, yLabel, points | 数组长度、数值范围和字符串长度见本节 Schema。 |
| `unit-converter` | 单位换算 | 单位换算 | dimension, from, to, value | 数组长度、数值范围和字符串长度见本节 Schema。 |
| `lab-notebook` | 实验记录 | 实验记录 | prompt, prompts | 数组长度、数值范围和字符串长度见本节 Schema。 |
| `markdown` | 正文 | 正文、标题、链接、表格、脚注与公式。 | source | source ≤ 65,536 字符；图片只能引用已上传资源。 |
| `svg` | SVG 图形 | 矢量示意图、坐标图、流程图等静态图形。 | source | source ≤ 65,536 字符；节点 ≤ 1,800；嵌套 ≤ 32 层；每节点属性 ≤ 45。 |
| `mermaid` | 结构图 | 流程图、时序图、状态图、类图、ER 图、思维导图、甘特图等。 | source | source ≤ 20,000 字符且 ≤ 350 行（客户端比服务端更严）。 |
| `math` | 数学公式 | 需要放大展示的独立数学公式。 | source | source ≤ 65,536 字符；KaTeX 渲染，trust=false。 |
| `code` | 代码 | 展示代码，带行号、语法高亮和复制按钮。 | source | source ≤ 65,536 字符；最多显示 2,048 行。 |
| `chart` | 数据图表 | 柱形、折线、面积、饼图、散点、雷达、热力、直方、箱线、关系图、桑基图和指标卡。 | kind、series | series ≤ 32；每组 values ≤ 2,000；labels ≤ 512；links ≤ 256。 |
| `data-table` | 数据表格 | 可筛选、排序、分页和导出 CSV 的数据表。 | columns、rows | rows ≤ 2,000；每行 ≤ 64 列；columns ≤ 512。 |
| `function`、`geometry`、`interactive`、`controls` | 函数实验 / 几何实验 / 交互实验 / 参数控制器 | 声明式参数实验：控件改变曲线、几何图元、表格、图表和读数。 | 无（建议至少给出 controls、curves、marks 或 outputs 之一） | controls ≤ 24；curves ≤ 12；marks ≤ 128；outputs ≤ 32；表格 rows ≤ 2,000；表达式 ≤ 512 字符。 |
| `steps`、`animation`、`code-trace` | 分步讲解 / 动画演示 / 代码追踪 | 分步讲解、动画演示和代码执行轨迹。 | steps | steps ≤ 256；每一步的 array、bars、active ≤ 256。 |
| `quiz` | 自测 | 单选、多选、判断和填空自测，在设备上评分。 | questions | questions ≤ 32；choices、hints ≤ 512 项。 |
| `tabs`、`collapse`、`comparison`、`columns`、`cards`、`callout` | 标签页 / 折叠 / 对比 / 多列 / 卡片组合 / 提示说明 | 标签页、折叠、对比、多列、卡片和提示说明等容器。 | items | items ≤ 24；每个 item.blocks ≤ 64 个块；嵌套 ≤ 8 层。 |
| `drawing` | 自由绘图 | 自由绘图：矩形、椭圆、线、箭头和文字，可导出 SVG。 | shapes | shapes ≤ 256；坐标限制在 -8192..8192；画布宽高至少 32。 |
| `sandbox` | 高级实验静态说明 | 历史存档类型；当前部署不执行任意作者代码，只显示 fallback。 | source | 仅存档，不应生成。 |

### 6.1 记忆卡

- 类型：`flashcards`
- 用途：记忆卡
- 必填 props：cards
- 限额：数组长度、数值范围和字符串长度见本节 Schema。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "cards": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "front": {
            "type": "string",
            "minLength": 1,
            "maxLength": 1200
          },
          "back": {
            "type": "string",
            "minLength": 1,
            "maxLength": 1200
          }
        },
        "required": [
          "front",
          "back"
        ],
        "additionalProperties": false
      },
      "minItems": 1,
      "maxItems": 48
    }
  },
  "required": [
    "cards"
  ],
  "additionalProperties": false
}
```

可直接导入的组件示例：

<!-- validate-component: flashcards -->
```json
{
  "id": "ex-flashcards",
  "type": "flashcards",
  "version": 1,
  "props": {
    "cards": [
      {
        "front": "速度的国际单位是什么？",
        "back": "米每秒，记作 m/s。"
      },
      {
        "front": "匀速运动中，怎样求路程？",
        "back": "路程等于速度乘时间。"
      }
    ]
  },
  "layout": {},
  "theme": {},
  "assets": [],
  "alt": "记忆卡",
  "fallback": "速度的国际单位是什么？ — 米每秒，记作 m/s。\n匀速运动中，怎样求路程？ — 路程等于速度乘时间。"
}
```

注意：

- 每张卡只问一个可回忆的问题，背面给出答案和简短解释。

### 6.2 术语表

- 类型：`glossary`
- 用途：术语表
- 必填 props：entries
- 限额：数组长度、数值范围和字符串长度见本节 Schema。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "entries": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "term": {
            "type": "string",
            "minLength": 1,
            "maxLength": 1200
          },
          "definition": {
            "type": "string",
            "minLength": 1,
            "maxLength": 1200
          }
        },
        "required": [
          "term",
          "definition"
        ],
        "additionalProperties": false
      },
      "minItems": 1,
      "maxItems": 48
    }
  },
  "required": [
    "entries"
  ],
  "additionalProperties": false
}
```

可直接导入的组件示例：

<!-- validate-component: glossary -->
```json
{
  "id": "ex-glossary",
  "type": "glossary",
  "version": 1,
  "props": {
    "entries": [
      {
        "term": "斜率",
        "definition": "横坐标每增加一个单位时，直线上纵坐标的改变量。"
      }
    ]
  },
  "layout": {},
  "theme": {},
  "assets": [],
  "alt": "术语表",
  "fallback": "斜率 · 横坐标每增加一个单位时，直线上纵坐标的改变量。"
}
```

注意：

- 术语可检索，每条定义应能独立阅读。

### 6.3 资料来源

- 类型：`source-card`
- 用途：资料来源
- 必填 props：sources
- 限额：数组长度、数值范围和字符串长度见本节 Schema。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "sources": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "title": {
            "type": "string",
            "minLength": 1,
            "maxLength": 1200
          },
          "publisher": {
            "type": "string",
            "minLength": 1,
            "maxLength": 1200
          },
          "url": {
            "type": "string",
            "maxLength": 2048,
            "pattern": "^https?://"
          },
          "note": {
            "type": "string",
            "minLength": 1,
            "maxLength": 1200
          }
        },
        "required": [
          "title",
          "publisher",
          "url",
          "note"
        ],
        "additionalProperties": false
      },
      "minItems": 1,
      "maxItems": 24
    }
  },
  "required": [
    "sources"
  ],
  "additionalProperties": false
}
```

可直接导入的组件示例：

<!-- validate-component: source-card -->
```json
{
  "id": "ex-source-card",
  "type": "source-card",
  "version": 1,
  "props": {
    "sources": [
      {
        "title": "国际单位制",
        "publisher": "国际计量局",
        "url": "https://www.bipm.org/en/measurement-units",
        "note": "用于核对单位名称、符号和量纲。"
      }
    ]
  },
  "layout": {},
  "theme": {},
  "assets": [],
  "alt": "资料来源",
  "fallback": "国际单位制（国际计量局） 用于核对单位名称、符号和量纲。 https://www.bipm.org/en/measurement-units"
}
```

注意：

- 说明每条来源支持哪个结论，填写可核验的资料名、发布方和 HTTP(S) 地址。

### 6.4 排序练习

- 类型：`order-practice`
- 用途：排序练习
- 必填 props：prompt, steps
- 限额：数组长度、数值范围和字符串长度见本节 Schema。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "prompt": {
      "type": "string",
      "minLength": 1,
      "maxLength": 1200
    },
    "steps": {
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1,
        "maxLength": 1200
      },
      "minItems": 2,
      "maxItems": 20
    }
  },
  "required": [
    "prompt",
    "steps"
  ],
  "additionalProperties": false
}
```

可直接导入的组件示例：

<!-- validate-component: order-practice -->
```json
{
  "id": "ex-order-practice",
  "type": "order-practice",
  "version": 1,
  "props": {
    "prompt": "按测量流程排列操作",
    "steps": [
      "检查零点",
      "进行测量",
      "记录读数与单位"
    ]
  },
  "layout": {},
  "theme": {},
  "assets": [],
  "alt": "排序练习",
  "fallback": "按测量流程排列操作\n1. 检查零点\n2. 进行测量\n3. 记录读数与单位"
}
```

注意：

- steps 按正确顺序写入，阅读器打乱展示。每一步须可区分。

### 6.5 分支推演

- 类型：`branching`
- 用途：分支推演
- 必填 props：start, nodes
- 限额：数组长度、数值范围和字符串长度见本节 Schema。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "start": {
      "type": "string",
      "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,39}$"
    },
    "nodes": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,39}$"
          },
          "text": {
            "type": "string",
            "minLength": 1,
            "maxLength": 1200
          },
          "choices": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "label": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 1200
                },
                "to": {
                  "type": "string",
                  "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,39}$"
                }
              },
              "required": [
                "label",
                "to"
              ],
              "additionalProperties": false
            },
            "minItems": 0,
            "maxItems": 8
          }
        },
        "required": [
          "id",
          "text",
          "choices"
        ],
        "additionalProperties": false
      },
      "minItems": 1,
      "maxItems": 32
    }
  },
  "required": [
    "start",
    "nodes"
  ],
  "additionalProperties": false
}
```

可直接导入的组件示例：

<!-- validate-component: branching -->
```json
{
  "id": "ex-branching",
  "type": "branching",
  "version": 1,
  "props": {
    "start": "start",
    "nodes": [
      {
        "id": "start",
        "text": "两组测量相差较大，可以先检查什么？",
        "choices": [
          {
            "label": "量程和单位",
            "to": "units"
          },
          {
            "label": "测量条件",
            "to": "condition"
          }
        ]
      },
      {
        "id": "units",
        "text": "统一量程与单位后再比较读数。",
        "choices": []
      },
      {
        "id": "condition",
        "text": "记录环境与操作差异，控制条件后重复测量。",
        "choices": []
      }
    ]
  },
  "layout": {},
  "theme": {},
  "assets": [],
  "alt": "分支推演",
  "fallback": "两组测量相差较大，可以先检查什么？ → 量程和单位 / 测量条件\n统一量程与单位后再比较读数。\n记录环境与操作差异，控制条件后重复测量。"
}
```

注意：

- 节点 id 唯一，所有分支从 start 可达并到达终点。终点 choices 为空。

### 6.6 参数扫描

- 类型：`parameter-sweep`
- 用途：参数扫描
- 必填 props：expression, from, to, samples, xLabel, yLabel
- 限额：数组长度、数值范围和字符串长度见本节 Schema。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "expression": {
      "type": "string",
      "minLength": 1,
      "maxLength": 256
    },
    "from": {
      "type": "number",
      "minimum": -1000000000000,
      "maximum": 1000000000000
    },
    "to": {
      "type": "number",
      "minimum": -1000000000000,
      "maximum": 1000000000000
    },
    "samples": {
      "type": "integer",
      "minimum": 2,
      "maximum": 64
    },
    "xLabel": {
      "type": "string",
      "minLength": 1,
      "maxLength": 1200
    },
    "yLabel": {
      "type": "string",
      "minLength": 1,
      "maxLength": 1200
    }
  },
  "required": [
    "expression",
    "from",
    "to",
    "samples",
    "xLabel",
    "yLabel"
  ],
  "additionalProperties": false
}
```

可直接导入的组件示例：

<!-- validate-component: parameter-sweep -->
```json
{
  "id": "ex-parameter-sweep",
  "type": "parameter-sweep",
  "version": 1,
  "props": {
    "expression": "x^2",
    "from": -2,
    "to": 2,
    "samples": 5,
    "xLabel": "x",
    "yLabel": "x²"
  },
  "layout": {},
  "theme": {},
  "assets": [],
  "alt": "参数扫描",
  "fallback": "x² = x^2\nx ∈ [-2, 2]"
}
```

注意：

- 只使用白名单数学表达式和自变量 x。说明输入、输出和单位，区间含两个端点。

### 6.7 线性拟合

- 类型：`linear-fit`
- 用途：线性拟合
- 必填 props：xLabel, yLabel, points
- 限额：数组长度、数值范围和字符串长度见本节 Schema。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "xLabel": {
      "type": "string",
      "minLength": 1,
      "maxLength": 1200
    },
    "yLabel": {
      "type": "string",
      "minLength": 1,
      "maxLength": 1200
    },
    "points": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "x": {
            "type": "number",
            "minimum": -1000000000000,
            "maximum": 1000000000000
          },
          "y": {
            "type": "number",
            "minimum": -1000000000000,
            "maximum": 1000000000000
          }
        },
        "required": [
          "x",
          "y"
        ],
        "additionalProperties": false
      },
      "minItems": 2,
      "maxItems": 64
    }
  },
  "required": [
    "xLabel",
    "yLabel",
    "points"
  ],
  "additionalProperties": false
}
```

可直接导入的组件示例：

<!-- validate-component: linear-fit -->
```json
{
  "id": "ex-linear-fit",
  "type": "linear-fit",
  "version": 1,
  "props": {
    "xLabel": "时间 (s)",
    "yLabel": "路程 (m)",
    "points": [
      {
        "x": 0,
        "y": 0.1
      },
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 2,
        "y": 4.1
      }
    ]
  },
  "layout": {},
  "theme": {},
  "assets": [],
  "alt": "线性拟合",
  "fallback": "时间 (s) / 路程 (m)\n0, 0.1\n1, 2\n2, 4.1"
}
```

注意：

- 写明坐标单位，至少使用两个不同的横坐标。检查斜率、截距、残差与决定系数。

### 6.8 单位换算

- 类型：`unit-converter`
- 用途：单位换算
- 必填 props：dimension, from, to, value
- 限额：数组长度、数值范围和字符串长度见本节 Schema。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "dimension": {
      "enum": [
        "length",
        "mass",
        "time",
        "temperature"
      ]
    },
    "from": {
      "enum": [
        "mm",
        "cm",
        "m",
        "km",
        "mg",
        "g",
        "kg",
        "s",
        "min",
        "h",
        "°C",
        "K",
        "°F"
      ]
    },
    "to": {
      "enum": [
        "mm",
        "cm",
        "m",
        "km",
        "mg",
        "g",
        "kg",
        "s",
        "min",
        "h",
        "°C",
        "K",
        "°F"
      ]
    },
    "value": {
      "type": "number",
      "minimum": -1000000000000,
      "maximum": 1000000000000
    }
  },
  "required": [
    "dimension",
    "from",
    "to",
    "value"
  ],
  "additionalProperties": false
}
```

可直接导入的组件示例：

<!-- validate-component: unit-converter -->
```json
{
  "id": "ex-unit-converter",
  "type": "unit-converter",
  "version": 1,
  "props": {
    "dimension": "length",
    "from": "cm",
    "to": "m",
    "value": 125
  },
  "layout": {},
  "theme": {},
  "assets": [],
  "alt": "单位换算",
  "fallback": "125 cm → m"
}
```

注意：

- 仅比较同一量纲的单位。温度采用含偏移量的换算。

### 6.9 实验记录

- 类型：`lab-notebook`
- 用途：实验记录
- 必填 props：prompt, prompts
- 限额：数组长度、数值范围和字符串长度见本节 Schema。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "prompt": {
      "type": "string",
      "minLength": 1,
      "maxLength": 1200
    },
    "prompts": {
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1,
        "maxLength": 1200
      },
      "minItems": 1,
      "maxItems": 8
    }
  },
  "required": [
    "prompt",
    "prompts"
  ],
  "additionalProperties": false
}
```

可直接导入的组件示例：

<!-- validate-component: lab-notebook -->
```json
{
  "id": "ex-lab-notebook",
  "type": "lab-notebook",
  "version": 1,
  "props": {
    "prompt": "记录小车运动实验",
    "prompts": [
      "写下实验假设和单位。",
      "记录一次测量和可能的误差。",
      "比较观察结果与预测。"
    ]
  },
  "layout": {},
  "theme": {},
  "assets": [],
  "alt": "实验记录",
  "fallback": "记录小车运动实验\n写下实验假设和单位。\n记录一次测量和可能的误差。\n比较观察结果与预测。"
}
```

注意：

- 只写实验要求和记录提纲。成员的作答保存在个人实验记录中。

### 6.10 正文

- 类型：`markdown`
- 用途：正文、标题、链接、表格、脚注与公式。
- 必填 props：source
- 限额：source ≤ 65,536 字符；图片只能引用已上传资源。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "source": {
      "type": "string",
      "maxLength": 65536
    }
  },
  "required": [
    "source"
  ]
}
```

可直接导入的组件示例：

<!-- validate-component: markdown -->
```json
{
  "id": "ex-markdown",
  "type": "markdown",
  "version": 1,
  "props": {
    "source": "## 先看结论\n\n把两个量放在同一坐标系里比较：斜率越大，变化越快。\n\n行内公式 $y = ax + b$；单独成段的公式：\n\n$$\na = \\frac{\\Delta y}{\\Delta x}\n$$\n\n| 参数 | 含义 |\n| --- | --- |\n| $a$ | 斜率 |\n| $b$ | 截距 |\n\n脚注用于补充假设[^1]。\n\n[^1]: 本文数据均为虚构教学数据。\n\n参考：[一次函数](https://www.example.com/linear-function)。"
  },
  "alt": "带公式、表格和脚注的说明文字",
  "fallback": "带公式、表格和脚注的说明文字"
}
```

注意：

- 正文使用标准 Markdown；小节标题从 `##` 开始，文章标题由文档 `title` 或第一个 `#` 标题提供。
- 表格使用管道语法；脚注使用 `[^1]` 定义；行内公式用 `$...$`，独立公式用单独成段的 `$$...$$`。
- HTML 会被净化，不要依赖 HTML 排版；外部图片不会加载。
- 图片写作 `![说明](asset:资源ID)`，资源必须已在文档 `assets` 中。AI 不应生成图片资源，建议改用文字或 SVG。

### 6.11 SVG 图形

- 类型：`svg`
- 用途：矢量示意图、坐标图、流程图等静态图形。
- 必填 props：source
- 限额：source ≤ 65,536 字符；节点 ≤ 1,800；嵌套 ≤ 32 层；每节点属性 ≤ 45。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "source": {
      "type": "string",
      "maxLength": 65536
    }
  },
  "required": [
    "source"
  ]
}
```

可直接导入的组件示例：

<!-- validate-component: svg -->
```json
{
  "id": "ex-svg",
  "type": "svg",
  "version": 1,
  "props": {
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 180\" role=\"img\" aria-label=\"三个方案的数量对比\"><rect x=\"40\" y=\"90\" width=\"60\" height=\"60\" fill=\"#7fb3d5\"/><rect x=\"140\" y=\"50\" width=\"60\" height=\"100\" fill=\"#f5b041\"/><rect x=\"240\" y=\"70\" width=\"60\" height=\"80\" fill=\"#82c785\"/><text x=\"70\" y=\"80\" text-anchor=\"middle\" font-size=\"14\" fill=\"#222d28\">方案甲</text><text x=\"170\" y=\"40\" text-anchor=\"middle\" font-size=\"14\" fill=\"#222d28\">方案乙</text><text x=\"270\" y=\"60\" text-anchor=\"middle\" font-size=\"14\" fill=\"#222d28\">方案丙</text></svg>"
  },
  "alt": "三个方案的数量对比柱形示意图",
  "fallback": "方案甲 60，方案乙 100，方案丙 80。"
}
```

注意：

- 根元素必须是 `<svg>`，建议提供 `viewBox`。
- 只允许基本图形、文本、渐变、marker 和 clipPath；禁止 script、style、image、foreignObject、use、a、动画和事件属性。
- 颜色使用十六进制、rgb()/hsl() 或本文档内 `url(#id)`；不要外链、CSS 类或 `style` 属性。
- 可用 `theme.diagramInk` 取 text、accent、muted、danger 跟随宿主文字色；可用 `theme.diagramBackground: "surface"` 跟随宿主底色。显式填色会保留。

### 6.12 结构图

- 类型：`mermaid`
- 用途：流程图、时序图、状态图、类图、ER 图、思维导图、甘特图等。
- 必填 props：source
- 限额：source ≤ 20,000 字符且 ≤ 350 行（客户端比服务端更严）。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "source": {
      "type": "string",
      "maxLength": 65536
    }
  },
  "required": [
    "source"
  ]
}
```

可直接导入的组件示例：

<!-- validate-component: mermaid -->
```json
{
  "id": "ex-mermaid",
  "type": "mermaid",
  "version": 1,
  "props": {
    "source": "flowchart LR\n  A[输入数据] --> B{满足条件}\n  B -->|是| C[输出结果]\n  B -->|否| D[调整参数]\n  D --> B"
  },
  "alt": "输入数据后判断条件，满足则输出结果，否则调整参数后重新判断。",
  "fallback": "输入数据 → 判断条件 → 满足则输出结果，不满足则调整参数后重试。"
}
```

注意：

- 只使用 Mermaid 的声明语法；禁止 `%%{...}%%` 初始化、click、链接、style、classDef、HTML 标签、外部 URL 和 `@{...}` 图标语法。
- 图形在隔离 iframe 中渲染；不要依赖点击、跳转或自定义主题。
- 复杂布局优先用 SVG 或普通文字，避免不同 Mermaid 版本的渲染差异。

### 6.13 数学公式

- 类型：`math`
- 用途：需要放大展示的独立数学公式。
- 必填 props：source
- 限额：source ≤ 65,536 字符；KaTeX 渲染，trust=false。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "source": {
      "type": "string",
      "maxLength": 65536
    }
  },
  "required": [
    "source"
  ]
}
```

可直接导入的组件示例：

<!-- validate-component: math -->
```json
{
  "id": "ex-math",
  "type": "math",
  "version": 1,
  "props": {
    "source": "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}"
  },
  "alt": "一元二次方程求根公式",
  "fallback": "x 等于负 b 加减根号下 b 平方减 4ac，再除以 2a。"
}
```

注意：

- 使用 KaTeX 支持的 LaTeX 数学子集；不要使用 `\href`、`\htmlClass`、`\includegraphics` 等受信任扩展。
- 行内公式应写在 markdown 块中；本组件用于独立公式。
- 公式过长时拆分；不要依赖外部宏包或自定义命令。

### 6.14 代码

- 类型：`code`
- 用途：展示代码，带行号、语法高亮和复制按钮。
- 必填 props：source
- 限额：source ≤ 65,536 字符；最多显示 2,048 行。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "source": {
      "type": "string",
      "maxLength": 65536
    },
    "language": {
      "type": "string",
      "maxLength": 65536
    }
  },
  "required": [
    "source"
  ]
}
```

可直接导入的组件示例：

<!-- validate-component: code -->
```json
{
  "id": "ex-code",
  "type": "code",
  "version": 1,
  "props": {
    "language": "python",
    "source": "total = 0\nfor n in range(1, 6):\n    total += n\nprint(total)"
  },
  "alt": "Python 循环求和示例",
  "fallback": "从 1 到 5 依次累加，结果是 15。"
}
```

注意：

- `language` 使用 highlight.js 语言名，例如 python、javascript、c、cpp、java、sql；未知语言按纯文本显示。
- 代码只展示，不执行。普通 Markdown 语言围栏不会变成 code 组件；需要 code 组件时使用 `kmd:code`。

### 6.15 数据图表

- 类型：`chart`
- 用途：柱形、折线、面积、饼图、散点、雷达、热力、直方、箱线、关系图、桑基图和指标卡。
- 必填 props：kind、series
- 限额：series ≤ 32；每组 values ≤ 2,000；labels ≤ 512；links ≤ 256。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "kind": {
      "enum": [
        "bar",
        "line",
        "area",
        "pie",
        "scatter",
        "radar",
        "heatmap",
        "histogram",
        "boxplot",
        "graph",
        "sankey",
        "metric"
      ]
    },
    "labels": {
      "type": "array",
      "items": {
        "type": "string",
        "maxLength": 65536
      },
      "maxItems": 512
    },
    "series": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": {
            "type": "string",
            "maxLength": 65536
          },
          "values": {
            "type": "array",
            "items": {},
            "maxItems": 2000
          }
        },
        "required": [
          "name",
          "values"
        ]
      },
      "maxItems": 32
    },
    "links": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "source": {
            "type": "string",
            "maxLength": 65536
          },
          "target": {
            "type": "string",
            "maxLength": 65536
          },
          "value": {
            "type": "number"
          }
        },
        "required": [
          "source",
          "target"
        ]
      },
      "maxItems": 256
    },
    "source": {
      "type": "string",
      "maxLength": 65536
    },
    "xLabel": {
      "type": "string",
      "maxLength": 65536
    },
    "yLabel": {
      "type": "string",
      "maxLength": 65536
    }
  },
  "required": [
    "kind",
    "series"
  ]
}
```

可直接导入的组件示例：

<!-- validate-component: chart -->
```json
{
  "id": "ex-chart",
  "type": "chart",
  "version": 1,
  "props": {
    "kind": "bar",
    "labels": [
      "第一周",
      "第二周",
      "第三周"
    ],
    "series": [
      {
        "name": "借阅册数",
        "values": [
          12,
          18,
          15
        ]
      }
    ],
    "xLabel": "周次",
    "yLabel": "册数",
    "source": "虚构教学数据"
  },
  "alt": "三周借阅册数的柱形图：12、18、15。",
  "fallback": "第一周 12 册，第二周 18 册，第三周 15 册。"
}
```

注意：

- `kind` 取 bar、line、area、pie、scatter、radar、heatmap、histogram、boxplot、graph、sankey、metric。
- `series[].values` 使用数字；类别轴用 `labels`。
- 关系图/桑基图用 `links: [{source, target, value}]`，source/target 写节点名。
- 提供 `source` 说明数据为虚构或给出处；`xLabel`/`yLabel` 可选。

### 6.16 数据表格

- 类型：`data-table`
- 用途：可筛选、排序、分页和导出 CSV 的数据表。
- 必填 props：columns、rows
- 限额：rows ≤ 2,000；每行 ≤ 64 列；columns ≤ 512。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "columns": {
      "type": "array",
      "items": {
        "type": "string",
        "maxLength": 65536
      },
      "maxItems": 512
    },
    "rows": {
      "type": "array",
      "items": {
        "type": "array",
        "items": {
          "type": [
            "string",
            "number",
            "boolean",
            "null"
          ]
        },
        "maxItems": 64
      },
      "maxItems": 2000
    },
    "source": {
      "type": "string",
      "maxLength": 65536
    }
  },
  "required": [
    "columns",
    "rows"
  ]
}
```

可直接导入的组件示例：

<!-- validate-component: data-table -->
```json
{
  "id": "ex-data-table",
  "type": "data-table",
  "version": 1,
  "props": {
    "columns": [
      "小组",
      "完成题数",
      "正确率"
    ],
    "rows": [
      [
        "甲组",
        18,
        0.9
      ],
      [
        "乙组",
        16,
        0.8
      ]
    ],
    "source": "虚构教学数据"
  },
  "alt": "甲乙两组完成题数与正确率表格",
  "fallback": "甲组 18 题，正确率 0.9；乙组 16 题，正确率 0.8。"
}
```

注意：

- `columns` 是表头字符串数组；`rows` 是二维数组，单元格用字符串、数字、布尔值或 null。
- 每行长度应与列数一致，不要用对象作为单元格。
- 提供 `source` 说明虚构数据或来源。

### 6.17 函数实验 / 几何实验 / 交互实验 / 参数控制器

- 类型：`function`、`geometry`、`interactive`、`controls`
- 用途：声明式参数实验：控件改变曲线、几何图元、表格、图表和读数。
- 必填 props：无（建议至少给出 controls、curves、marks 或 outputs 之一）
- 限额：controls ≤ 24；curves ≤ 12；marks ≤ 128；outputs ≤ 32；表格 rows ≤ 2,000；表达式 ≤ 512 字符。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "domain": {
      "type": "array",
      "items": {
        "type": "number"
      },
      "maxItems": 4
    },
    "controls": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "key": {
            "type": "string",
            "pattern": "^[A-Za-z][A-Za-z0-9_]{0,31}$"
          },
          "label": {
            "type": "string",
            "maxLength": 65536
          },
          "kind": {
            "enum": [
              "range",
              "number",
              "text",
              "switch",
              "select",
              "radio",
              "multi",
              "segment",
              "button"
            ]
          },
          "min": {
            "type": "number"
          },
          "max": {
            "type": "number"
          },
          "step": {
            "type": "number"
          },
          "value": {},
          "options": {
            "type": "array",
            "items": {
              "type": "string",
              "maxLength": 65536
            },
            "maxItems": 512
          }
        },
        "required": [
          "key",
          "label",
          "kind",
          "value"
        ]
      },
      "maxItems": 24
    },
    "derived": {
      "type": "object",
      "additionalProperties": {
        "type": "string",
        "maxLength": 65536
      }
    },
    "curves": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string",
            "maxLength": 65536
          },
          "expr": {
            "type": "string",
            "maxLength": 65536
          },
          "xExpr": {
            "type": "string",
            "maxLength": 65536
          },
          "from": {
            "type": "number"
          },
          "to": {
            "type": "number"
          },
          "color": {
            "type": "string",
            "maxLength": 65536
          },
          "fill": {
            "type": "boolean"
          }
        },
        "required": [
          "expr"
        ]
      },
      "maxItems": 12
    },
    "marks": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "kind": {
            "enum": [
              "line",
              "circle",
              "text",
              "rect",
              "polyline",
              "arrow"
            ]
          },
          "x": {
            "type": [
              "number",
              "string"
            ]
          },
          "y": {
            "type": [
              "number",
              "string"
            ]
          },
          "x2": {
            "type": [
              "number",
              "string"
            ]
          },
          "y2": {
            "type": [
              "number",
              "string"
            ]
          },
          "r": {
            "type": [
              "number",
              "string"
            ]
          },
          "w": {
            "type": [
              "number",
              "string"
            ]
          },
          "h": {
            "type": [
              "number",
              "string"
            ]
          },
          "text": {
            "type": "string",
            "maxLength": 65536
          },
          "points": {
            "type": "array",
            "items": {
              "type": "array",
              "items": {
                "type": [
                  "number",
                  "string"
                ]
              },
              "maxItems": 2
            },
            "maxItems": 256
          },
          "color": {
            "type": "string",
            "maxLength": 65536
          },
          "when": {
            "type": "string",
            "maxLength": 65536
          },
          "dragX": {
            "type": "string",
            "pattern": "^[A-Za-z][A-Za-z0-9_]{0,31}$"
          },
          "dragY": {
            "type": "string",
            "pattern": "^[A-Za-z][A-Za-z0-9_]{0,31}$"
          }
        },
        "required": [
          "kind"
        ]
      },
      "maxItems": 128
    },
    "outputs": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string",
            "maxLength": 65536
          },
          "expr": {
            "type": "string",
            "maxLength": 65536
          }
        },
        "required": [
          "label",
          "expr"
        ]
      },
      "maxItems": 32
    },
    "svg": {
      "type": "string",
      "maxLength": 65536
    },
    "bindings": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "maxLength": 65536
          },
          "attribute": {
            "type": "string",
            "maxLength": 65536
          },
          "expr": {
            "type": "string",
            "maxLength": 65536
          }
        },
        "required": [
          "id",
          "attribute",
          "expr"
        ]
      },
      "maxItems": 64
    },
    "onSelect": {
      "type": "object",
      "properties": {
        "key": {
          "type": "string",
          "pattern": "^[A-Za-z][A-Za-z0-9_]{0,31}$"
        }
      },
      "required": []
    },
    "table": {
      "type": "object",
      "properties": {
        "columns": {
          "type": "array",
          "items": {
            "type": "string",
            "maxLength": 65536
          },
          "maxItems": 512
        },
        "rows": {
          "type": "array",
          "items": {
            "type": "array",
            "items": {
              "type": [
                "string",
                "number",
                "boolean",
                "null"
              ]
            },
            "maxItems": 64
          },
          "maxItems": 2000
        },
        "source": {
          "type": "string",
          "maxLength": 65536
        },
        "filter": {
          "type": "string",
          "maxLength": 65536
        },
        "join": {
          "type": "object",
          "properties": {
            "columns": {
              "type": "array",
              "items": {
                "type": "string",
                "maxLength": 65536
              },
              "maxItems": 512
            },
            "rows": {
              "type": "array",
              "items": {
                "type": "array",
                "items": {
                  "type": [
                    "string",
                    "number",
                    "boolean",
                    "null"
                  ]
                },
                "maxItems": 64
              },
              "maxItems": 2000
            },
            "source": {
              "type": "string",
              "maxLength": 65536
            },
            "leftColumn": {
              "type": "integer",
              "minimum": 0,
              "maximum": 63
            },
            "rightColumn": {
              "type": "integer",
              "minimum": 0,
              "maximum": 63
            }
          },
          "required": [
            "columns",
            "rows",
            "leftColumn",
            "rightColumn"
          ]
        }
      },
      "required": [
        "columns",
        "rows"
      ]
    },
    "chart": {
      "type": "object",
      "properties": {
        "kind": {
          "enum": [
            "bar",
            "line",
            "area",
            "pie",
            "scatter",
            "radar",
            "heatmap",
            "histogram",
            "boxplot",
            "graph",
            "sankey",
            "metric"
          ]
        },
        "labels": {
          "type": "array",
          "items": {
            "type": "string",
            "maxLength": 65536
          },
          "maxItems": 512
        },
        "series": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "maxLength": 65536
              },
              "values": {
                "type": "array",
                "items": {},
                "maxItems": 2000
              }
            },
            "required": [
              "name",
              "values"
            ]
          },
          "maxItems": 32
        },
        "links": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "source": {
                "type": "string",
                "maxLength": 65536
              },
              "target": {
                "type": "string",
                "maxLength": 65536
              },
              "value": {
                "type": "number"
              }
            },
            "required": [
              "source",
              "target"
            ]
          },
          "maxItems": 256
        },
        "source": {
          "type": "string",
          "maxLength": 65536
        },
        "xLabel": {
          "type": "string",
          "maxLength": 65536
        },
        "yLabel": {
          "type": "string",
          "maxLength": 65536
        },
        "aggregate": {
          "type": "object",
          "properties": {
            "groupColumn": {
              "type": "integer",
              "minimum": 0,
              "maximum": 63
            },
            "operation": {
              "enum": [
                "count",
                "sum"
              ]
            },
            "valueColumn": {
              "type": "integer",
              "minimum": 0,
              "maximum": 63
            }
          },
          "required": [
            "groupColumn",
            "operation"
          ]
        }
      },
      "required": [
        "kind",
        "series"
      ]
    },
    "clock": {
      "type": "object",
      "properties": {
        "key": {
          "type": "string",
          "pattern": "^[A-Za-z][A-Za-z0-9_]{0,31}$"
        },
        "min": {
          "type": "number"
        },
        "max": {
          "type": "number"
        },
        "step": {
          "type": "number"
        },
        "ms": {
          "type": "number"
        }
      },
      "required": [
        "key",
        "max",
        "step"
      ]
    }
  },
  "required": []
}
```

可直接导入的组件示例：

<!-- validate-component: function geometry interactive controls -->
```json
{
  "id": "ex-function",
  "type": "function",
  "version": 1,
  "props": {
    "domain": [
      -5,
      5,
      -5,
      5
    ],
    "controls": [
      {
        "key": "a",
        "label": "斜率 a",
        "kind": "range",
        "min": -2,
        "max": 2,
        "step": 0.5,
        "value": 1
      }
    ],
    "derived": {},
    "curves": [
      {
        "label": "y = a x",
        "expr": "a*x"
      }
    ],
    "marks": [
      {
        "kind": "circle",
        "x": 1,
        "y": 1,
        "r": 0.2
      }
    ],
    "outputs": [
      {
        "label": "当前斜率",
        "expr": "a"
      }
    ]
  },
  "alt": "拖动斜率参数，观察 y = ax 的直线变化。",
  "fallback": "直线 y = ax 随斜率 a 改变倾斜程度。"
}
```

注意：

- `controls[].key` 用 ASCII 字母开头，后接字母、数字、下划线，最多 32 字符；`value` 是初值。
- `derived` 是无环的表达式依赖图。控件名和派生量名须唯一。先写被依赖的量，可兼容仍按声明顺序计算的旧阅读器。
- `curves[].expr` 可读取横坐标 x；参数曲线用 `xExpr` 和 `expr`，`from`/`to` 控制参数范围。
- `marks` 支持 line、circle、text、rect、polyline、arrow；坐标可为数字或表达式；`when` 控制显示，dragX/dragY 绑定参数。
- `table` 支持 columns、rows、filter、join；filter 中用 c0、c1... 访问当前行；join 按 0 基列序匹配。
- `chart` 可放在实验内并绑定参数表达式；`chart.aggregate` 可按 groupColumn 分组，operation 为 count 或 sum，sum 时用 valueColumn；`clock` 只在用户播放后运行。
- `bindings` 只允许白名单 SVG 属性；`onSelect.key` 接收读者选取的图元 ID。
- 类型选择：函数曲线用 function，几何图元用 geometry，表格/图表联动用 interactive，只提供参数控件用 controls。

### 6.18 分步讲解 / 动画演示 / 代码追踪

- 类型：`steps`、`animation`、`code-trace`
- 用途：分步讲解、动画演示和代码执行轨迹。
- 必填 props：steps
- 限额：steps ≤ 256；每一步的 array、bars、active ≤ 256。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "source": {
      "type": "string",
      "maxLength": 65536
    },
    "language": {
      "type": "string",
      "maxLength": 65536
    },
    "steps": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "title": {
            "type": "string",
            "maxLength": 65536
          },
          "text": {
            "type": "string",
            "maxLength": 65536
          },
          "line": {
            "type": "integer",
            "minimum": 1
          },
          "variables": {
            "type": "object",
            "additionalProperties": {
              "type": [
                "string",
                "number",
                "boolean",
                "null"
              ]
            }
          },
          "array": {
            "type": "array",
            "items": {
              "type": [
                "string",
                "number",
                "boolean",
                "null"
              ]
            },
            "maxItems": 256
          },
          "active": {
            "type": "array",
            "items": {
              "type": "integer",
              "minimum": 0
            },
            "maxItems": 256
          },
          "bars": {
            "type": "array",
            "items": {
              "type": "number"
            },
            "maxItems": 256
          },
          "svg": {
            "type": "string",
            "maxLength": 65536
          }
        },
        "required": [
          "title"
        ]
      },
      "maxItems": 256
    }
  },
  "required": [
    "steps"
  ]
}
```

可直接导入的组件示例：

<!-- validate-component: steps animation code-trace -->
```json
{
  "id": "ex-steps",
  "type": "steps",
  "version": 1,
  "props": {
    "steps": [
      {
        "title": "第一步：读入数组",
        "text": "把三个数字依次放入数组。",
        "line": 1,
        "variables": {
          "i": 0,
          "total": 0
        },
        "array": [
          5,
          3,
          8
        ],
        "active": [
          0
        ],
        "bars": [
          5,
          3,
          8
        ]
      },
      {
        "title": "第二步：比较相邻元素",
        "text": "5 大于 3，交换位置。",
        "line": 2,
        "variables": {
          "i": 1,
          "total": 0
        },
        "array": [
          3,
          5,
          8
        ],
        "active": [
          1
        ],
        "bars": [
          3,
          5,
          8
        ]
      }
    ]
  },
  "alt": "用两步说明相邻元素的比较与交换。",
  "fallback": "第一步读入数组 5、3、8；第二步比较并交换 5 和 3，得到 3、5、8。"
}
```

注意：

- `steps[].title` 必填；`text` 是说明；`line` 用于代码行定位（从 1 开始）；`variables` 显示变量表。
- `array` 显示数组/内存格，`active` 高亮下标，`bars` 显示柱形数值；`svg` 可放该步的 SVG 源码。
- steps 用于静态分步，animation 用于数值/柱形动画，code-trace 用于代码执行轨迹。
- 不要把完整代码重复放进每个 step；code-trace 的代码放 `source`，并可用 `language` 指定语言。

### 6.19 自测

- 类型：`quiz`
- 用途：单选、多选、判断和填空自测，在设备上评分。
- 必填 props：questions
- 限额：questions ≤ 32；choices、hints ≤ 512 项。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "questions": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "kind": {
            "enum": [
              "single",
              "multiple",
              "boolean",
              "text"
            ]
          },
          "prompt": {
            "type": "string",
            "maxLength": 65536
          },
          "choices": {
            "type": "array",
            "items": {
              "type": "string",
              "maxLength": 65536
            },
            "maxItems": 512
          },
          "answer": {
            "type": [
              "array",
              "string",
              "boolean"
            ]
          },
          "explanation": {
            "type": "string",
            "maxLength": 65536
          },
          "hints": {
            "type": "array",
            "items": {
              "type": "string",
              "maxLength": 65536
            },
            "maxItems": 512
          },
          "svg": {
            "type": "string",
            "maxLength": 65536
          }
        },
        "required": [
          "kind",
          "prompt",
          "answer"
        ]
      },
      "maxItems": 32
    }
  },
  "required": [
    "questions"
  ]
}
```

可直接导入的组件示例：

<!-- validate-component: quiz -->
```json
{
  "id": "ex-quiz",
  "type": "quiz",
  "version": 1,
  "props": {
    "questions": [
      {
        "kind": "single",
        "prompt": "若 y = 2x + 1，当 x 增加 1 时，y 增加多少？",
        "choices": [
          "1",
          "2",
          "3"
        ],
        "answer": "2",
        "explanation": "斜率为 2，所以 x 每增加 1，y 增加 2。",
        "hints": [
          "比较 x 与 y 的变化量。"
        ]
      }
    ]
  },
  "alt": "关于一次函数斜率的一道单选题",
  "fallback": "题目：y = 2x + 1，x 增加 1 时 y 增加多少？答案是 2。"
}
```

注意：

- `kind` 取 single、multiple、boolean、text。
- single/multiple 的 `answer` 必须是 `choices` 中的文本，不是下标；multiple 用文本数组，顺序无关。
- boolean 的 `answer` 用 true/false；text 的 `answer` 是标准答案字符串，比较时去空格、NFKC 规范化并转小写。
- 提供 `explanation` 和可选 `hints`；题目图形可放在 `svg`。

### 6.20 标签页 / 折叠 / 对比 / 多列 / 卡片组合 / 提示说明

- 类型：`tabs`、`collapse`、`comparison`、`columns`、`cards`、`callout`
- 用途：标签页、折叠、对比、多列、卡片和提示说明等容器。
- 必填 props：items
- 限额：items ≤ 24；每个 item.blocks ≤ 64 个块；嵌套 ≤ 8 层。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "title": {
            "type": "string",
            "maxLength": 65536
          },
          "blocks": {
            "type": "array",
            "items": {
              "type": "object"
            },
            "maxItems": 64
          }
        },
        "required": [
          "title",
          "blocks"
        ]
      },
      "maxItems": 24
    }
  },
  "required": [
    "items"
  ]
}
```

可直接导入的组件示例：

<!-- validate-component: tabs collapse comparison columns cards callout -->
```json
{
  "id": "ex-tabs",
  "type": "tabs",
  "version": 1,
  "props": {
    "items": [
      {
        "title": "方法一：先平均再比较",
        "blocks": [
          {
            "id": "nested-average",
            "type": "markdown",
            "version": 1,
            "props": {
              "source": "先求平均，再比较每个数与平均值的差。"
            }
          }
        ]
      },
      {
        "title": "方法二：先排序再取中位数",
        "blocks": [
          {
            "id": "nested-median",
            "type": "markdown",
            "version": 1,
            "props": {
              "source": "先排序，再取中间位置的数。"
            }
          }
        ]
      }
    ]
  },
  "alt": "平均法与中位数法的对比说明",
  "fallback": "方法一先求平均再比较，方法二先排序再取中位数。"
}
```

注意：

- 每个 item 为 `{title, blocks}`；`blocks` 必须是完整内容块数组（含 id、type、version、props），不能只写 props。
- 嵌套块的 id 也必须全文唯一；建议用 `父块id-子序号` 命名。
- tabs/collapse 在首次展开时才初始化子块；comparison/columns/cards/callout 直接显示。
- 容器内不要嵌套过深；阅读器最多处理八层。

### 6.21 自由绘图

- 类型：`drawing`
- 用途：自由绘图：矩形、椭圆、线、箭头和文字，可导出 SVG。
- 必填 props：shapes
- 限额：shapes ≤ 256；坐标限制在 -8192..8192；画布宽高至少 32。

JSON Schema：

<!-- validate-schema -->
```json
{
  "type": "object",
  "properties": {
    "width": {
      "type": "number"
    },
    "height": {
      "type": "number"
    },
    "background": {
      "type": "string",
      "maxLength": 65536
    },
    "shapes": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "maxLength": 65536
          },
          "kind": {
            "enum": [
              "rect",
              "circle",
              "line",
              "arrow",
              "text"
            ]
          },
          "x": {
            "type": "number"
          },
          "y": {
            "type": "number"
          },
          "w": {
            "type": "number"
          },
          "h": {
            "type": "number"
          },
          "angle": {
            "type": "number"
          },
          "text": {
            "type": "string",
            "maxLength": 65536
          },
          "fill": {
            "type": "string",
            "maxLength": 65536
          },
          "stroke": {
            "type": "string",
            "maxLength": 65536
          },
          "group": {
            "type": "string",
            "maxLength": 65536
          },
          "from": {
            "type": "string",
            "maxLength": 65536
          },
          "to": {
            "type": "string",
            "maxLength": 65536
          }
        },
        "required": [
          "id",
          "kind",
          "x",
          "y",
          "w",
          "h"
        ]
      },
      "maxItems": 256
    },
    "backdrop": {
      "type": "string",
      "maxLength": 65536
    }
  },
  "required": [
    "shapes"
  ]
}
```

可直接导入的组件示例：

<!-- validate-component: drawing -->
```json
{
  "id": "ex-drawing",
  "type": "drawing",
  "version": 1,
  "props": {
    "width": 640,
    "height": 360,
    "background": "#fffcf6",
    "shapes": [
      {
        "id": "shape-rect",
        "kind": "rect",
        "x": 80,
        "y": 80,
        "w": 180,
        "h": 100,
        "fill": "#dbeafe",
        "stroke": "#2563eb"
      },
      {
        "id": "shape-text",
        "kind": "text",
        "x": 105,
        "y": 115,
        "w": 130,
        "h": 28,
        "text": "教学示意图",
        "stroke": "#1f2937"
      },
      {
        "id": "shape-arrow",
        "kind": "arrow",
        "x": 280,
        "y": 130,
        "w": 140,
        "h": 0,
        "stroke": "#2563eb"
      }
    ]
  },
  "alt": "一个矩形、一段说明文字和一支箭头的教学示意图",
  "fallback": "矩形标注教学示意图，箭头指向右侧。"
}
```

注意：

- 每个 shape 必须有 id、kind、x、y、w、h；kind 取 rect、circle、line、arrow、text。
- circle 的 w/h 是外接框宽高；line/arrow 的 w/h 是终点相对起点的位移；设置 from/to 可连接两个图元中心。
- text 的 h 决定字号（10–120），text 是文字内容；颜色用 fill/stroke 的十六进制或颜色名。
- `background` 是画布底色；`backdrop` 只接受安全 SVG 底图，AI 不应生成。

### 6.22 高级实验静态说明

- 类型：`sandbox`
- 用途：历史存档类型；当前部署不执行任意作者代码，只显示 fallback。
- 必填 props：source
- 限额：仅存档，不应生成。

该类型只用于历史存档，当前部署不会执行作者代码。不要生成。

## 7. 实验表达式

function、geometry、interactive、controls 的曲线、派生量、输出、图元坐标、表格过滤和图表数值使用受限表达式。

- 控件、时钟、选择事件与派生量提供具名变量。曲线采样额外提供 x、t，表格筛选额外提供 c0、c1 等列值。
- 导入诊断会指出循环、重名、未声明引用或不支持的运算及其字段。单独修复该字段后重新检查，保留块 ID。
- 常量：`pi`、`e`。
- 运算：`+`、`-`、`*`、`/`、`%`、`^`、`**`、比较 `<`、`>`、`<=`、`>=`、`==`、`!=`、`===`、`!==`、逻辑 `&&`、`||`、`!`、三元 `? :` 和括号。
- 函数：sin、cos、tan、asin、acos、atan、atan2、sqrt、abs、min、max、round、floor、ceil、exp、log、pow。
- 禁止：属性访问（如 a.b）、赋值、箭头函数、函数定义、字符串方法、Math.*、数组/对象字面量、任意函数调用。
- 每个表达式最多 512 字符、128 个语法节点、24 层嵌套；函数最多 8 个参数。
- 用括号明确负数和幂的顺序：`(-a)^2` 与 `-(a^2)` 不同。

示例：

```text
a*x + b
a > 0 ? "上升" : "下降"
sqrt(x*x + y*y)
round(10 * a) / 10
```

## 8. 限额

服务端、导入器和阅读器执行以下上限；超过时可能拒绝保存、显示降级或截断。生成时留出余量。

| 项目 | 上限 |
| --- | --- |
| 导入文件 | 4 MiB UTF-8 |
| 文档 JSON | 1 MiB（不含 exchangeAssets） |
| 内容块总数 | 512；单个 blocks 列表 256；嵌套 8 层 |
| 标题 / 摘要 / 分类或专栏 | 240 / 4,000 / 160 字符 |
| 标签 / 参考资料 | 32 项（每项 80 字符）/ 128 项 |
| 单个文本字段 | 65,536 字符 |
| SVG | 65,536 字符；1,800 节点；32 层；每节点 45 属性 |
| Mermaid | 20,000 字符；350 行 |
| 图表 | 32 个系列；每组 2,000 个值；512 个标签；256 条 links |
| 数据表 | 2,000 行；每行 64 列；512 列 |
| 实验 | 24 个控件；12 条曲线；128 个图元；32 个输出 |
| 步进 / 动画 / 代码追踪 | 256 步；每步 256 项数组、柱形或高亮 |
| 测验 | 32 题；每题 512 个选项或提示 |
| 布局容器 | 24 个 item；每个 item 64 个块 |
| 绘图 | 256 个图元；坐标 -8192..8192 |
| 表达式 | 512 字符；128 节点；24 层 |
| 图片交换包 | 64 项；合计 2,250 KiB；每项 Base64 ≤ 3 MiB |

## 9. 输出前自检

逐项确认后再输出：

- [ ] 只输出了一种结果，前后没有解释、标题或多个版本。
- [ ] JSON 能被 `JSON.parse` 解析；没有注释、尾随逗号、`...` 或未闭合括号。
- [ ] `protocolVersion` 为 1，文档 `id` 和 `title` 存在且合法。
- [ ] 每个块都有 `id`、`type`、`version: 1`、`props`；块 ID 全文唯一。
- [ ] 每个 `type` 都在第 6 节中，`props` 必填字段齐全，数值有限。
- [ ] 图形、实验、步进、测验和绘图块都有 `alt` 与 `fallback`。
- [ ] 没有脚本、事件属性、iframe、外链图片、外链样式、javascript: 或未注册类型。
- [ ] `references` 都是 HTTP(S) 链接；正文说明了假设、单位和数据来源。
- [ ] 没有真实姓名、学号、手机号、宿舍号、账号、令牌或密钥。
- [ ] 总块数、嵌套层数、文本长度和各组件限额都没有超过第 8 节。
- [ ] 输出内容覆盖了用户要求的主题、读者基础、篇幅和交互数量。

## 10. 常见错误与修正

| 错误 | 修正 |
| --- | --- |
| 把 JSON 包在 JSON 代码围栏里 | 去掉围栏，从 `{` 开始到 `}` 结束。导入器虽能容忍一层外层围栏，但不要依赖。 |
| 缺少 `props.source` | markdown、svg、mermaid、math、code 都必须有 `props.source`。 |
| `version` 缺失或写成字符串 | 使用整数 `1`。 |
| 使用未注册类型（image、html、video、iframe） | 改用第 6 节类型；图片由作者上传资源库。 |
| 多个块使用同一个 id | 每个块（含嵌套块）使用不同 id。 |
| 嵌套容器的 blocks 只写 props | 嵌套项也必须是完整内容块：id、type、version、props。 |
| quiz 的 answer 写下标 | single/multiple 写 choices 中的文本；boolean 写 true/false。 |
| chart 的 series 写成对象 | `series` 是数组，每项为 `{name, values}`。 |
| data-table 的 rows 写成对象数组 | `rows` 是二维数组，每行按 columns 顺序排列。 |
| Mermaid 使用 click、style、classDef 或外链 | 删除这些配置，只保留声明式图形。 |
| SVG 使用 style、script、foreignObject、外链或 CSS 类 | 改用白名单元素和属性，颜色写十六进制或 rgb()/hsl()。 |
| 表达式写 Math.sin(x) 或 a.b | 直接写 sin(x)，不要使用成员访问。 |
| 引用本地路径或 asset: 却没上传资源 | 删除图片引用，或由作者先在编辑器上传资源。 |
| references 使用非 HTTP(S) 链接 | 改为可核验的 https/http 地址。 |
| 输出被截断或用“略”代替内容 | 分成多段继续输出，保证最终 JSON 或 Markdown 完整。 |

## 11. 版本与兼容

- 本文件对应 KMD 协议 1。`protocolVersion` 和每个块的 `version` 都写整数 1。
- 本文件由 `tools/knowledge/core/registry.js` 生成，生成入口是 `knowledge-build/build.mjs`；机器可读注册表为 `/knowledge/core/registry.json`。
- 阅读器遇到未知类型、未知版本或 `minRendererVersion > 1` 时显示 `fallback`；服务端可能接受带 fallback 的未知块，但不要主动生成。
- 班级停用的组件不应生成；如果本文件列出的类型在当前班级不可用，以页面提示词中的可用列表为准。
- 组件协议升级时新增版本和迁移，不复用同一版本改变字段含义；本文件的 Schema 会随注册表重新生成。
