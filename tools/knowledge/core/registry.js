// Runtime descriptors are also exported to registry.json by knowledge-build/build.mjs.
import { learningTypes } from "./learning-types.js";
const text = { type: "string", maxLength: 65536 };
const number = { type: "number" };
const bool = { type: "boolean" };
const any = {};
const stringList = { type: "array", items: text, maxItems: 512 };
const array = (items, maxItems = 256) => ({ type: "array", items, maxItems });
const obj = (properties, required = []) => ({ type: "object", properties, required });
const choice = (...values) => ({ enum: values });
const source = obj({ source: text }, ["source"]);
const fieldName = { type: "string", pattern: "^[A-Za-z][A-Za-z0-9_]{0,31}$" };
const atom = { type: ["string", "number", "boolean", "null"] };
const value = { type: ["number", "string"] };
const control = obj(
  {
    key: fieldName,
    label: text,
    kind: choice("range", "number", "text", "switch", "select", "radio", "multi", "segment", "button"),
    min: number,
    max: number,
    step: number,
    value: any,
    options: stringList,
  },
  ["key", "label", "kind", "value"],
);
const mark = obj(
  {
    kind: choice("line", "circle", "text", "rect", "polyline", "arrow"),
    x: value,
    y: value,
    x2: value,
    y2: value,
    r: value,
    w: value,
    h: value,
    text: text,
    points: array(array(value, 2)),
    color: text,
    when: text,
    dragX: fieldName,
    dragY: fieldName,
  },
  ["kind"],
);
const controls = array(control, 24);
const curve = obj(
  { label: text, expr: text, xExpr: text, from: number, to: number, color: text, fill: bool },
  ["expr"],
);
const chart = obj(
  {
    kind: choice(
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
      "metric",
    ),
    labels: stringList,
    series: array(obj({ name: text, values: array(any, 2000) }, ["name", "values"]), 32),
    links: array(obj({ source: text, target: text, value: number }, ["source", "target"])),
    source: text,
    xLabel: text,
    yLabel: text,
  },
  ["kind", "series"],
);
const table = obj({ columns: stringList, rows: array(array(atom, 64), 2000), source: text }, [
  "columns",
  "rows",
]);
const columnIndex = { type: "integer", minimum: 0, maximum: 63 };
const join = obj({ ...table.properties, leftColumn: columnIndex, rightColumn: columnIndex }, [
  "columns",
  "rows",
  "leftColumn",
  "rightColumn",
]);
const aggregate = obj(
  { groupColumn: columnIndex, operation: choice("count", "sum"), valueColumn: columnIndex },
  ["groupColumn", "operation"],
);
const lab = obj({
  domain: array(number, 4),
  controls,
  derived: { type: "object", additionalProperties: text },
  curves: array(curve, 12),
  marks: array(mark, 128),
  outputs: array(obj({ label: text, expr: text }, ["label", "expr"]), 32),
  svg: text,
  bindings: array(obj({ id: text, attribute: text, expr: text }, ["id", "attribute", "expr"]), 64),
  onSelect: obj({ key: fieldName }),
  table: obj({ ...table.properties, filter: text, join }, ["columns", "rows"]),
  chart: obj({ ...chart.properties, aggregate }, ["kind", "series"]),
  clock: obj({ key: fieldName, min: number, max: number, step: number, ms: number }, ["key", "max", "step"]),
});
const step = obj(
  {
    title: text,
    text: text,
    line: { type: "integer", minimum: 1 },
    variables: { type: "object", additionalProperties: atom },
    array: array(atom, 256),
    active: array({ type: "integer", minimum: 0 }, 256),
    bars: array(number, 256),
    svg: text,
  },
  ["title"],
);
const sequence = obj({ source: text, language: text, steps: array(step, 256) }, ["steps"]);
const quiz = obj(
  {
    questions: array(
      obj(
        {
          kind: choice("single", "multiple", "boolean", "text"),
          prompt: text,
          choices: stringList,
          answer: { type: ["array", "string", "boolean"] },
          explanation: text,
          hints: stringList,
          svg: text,
        },
        ["kind", "prompt", "answer"],
      ),
      32,
    ),
  },
  ["questions"],
);
const group = obj(
  { items: array(obj({ title: text, blocks: array({ type: "object" }, 64) }, ["title", "blocks"]), 24) },
  ["items"],
);
const drawing = obj(
  {
    width: number,
    height: number,
    background: text,
    shapes: array(
      obj(
        {
          id: text,
          kind: choice("rect", "circle", "line", "arrow", "text"),
          x: number,
          y: number,
          w: number,
          h: number,
          angle: number,
          text: text,
          fill: text,
          stroke: text,
          group: text,
          from: text,
          to: text,
        },
        ["id", "kind", "x", "y", "w", "h"],
      ),
      256,
    ),
    backdrop: text,
  },
  ["shapes"],
);
const range = { key: "a", label: "系数 a", kind: "range", min: -3, max: 3, step: 0.1, value: 1 };
const experiment = {
  domain: [-5, 5, -5, 5],
  controls: [range],
  derived: {},
  curves: [{ label: "y = ax", expr: "a*x" }],
  marks: [],
  outputs: [{ label: "当前系数", expr: "a" }],
};
const exampleStep = { steps: [{ title: "第一步", text: "说明本步观察到的变化。" }] };
const sections = { items: [{ title: "第一部分", blocks: [] }] };
const names = [
  ...learningTypes,
  ["markdown", "正文", source, { source: "" }, "文档链接、公式、表格与脚注"],
  [
    "svg",
    "SVG 图形",
    source,
    {
      source:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><circle cx="60" cy="40" r="24" fill="steelblue"/></svg>',
    },
    "缩放、全屏与导出",
  ],
  ["mermaid", "结构图", source, { source: "flowchart LR\n  A[开始] --> B[结束]" }, "源码、缩放与导出"],
  ["math", "数学公式", source, { source: "y=ax^2+bx+c" }, "放大公式"],
  [
    "code",
    "代码",
    obj({ source: text, language: text }, ["source"]),
    { language: "text", source: "" },
    "行号、语法高亮、复制",
  ],
  [
    "chart",
    "数据图表",
    chart,
    { kind: "bar", labels: ["甲", "乙"], series: [{ name: "次数", values: [1, 2] }] },
    "图例、缩放、查看数据、下载",
  ],
  [
    "data-table",
    "数据表格",
    table,
    {
      columns: ["项目", "数量"],
      rows: [
        ["甲", 1],
        ["乙", 2],
      ],
    },
    "搜索、排序、CSV 导出",
  ],
  ...[
    ["function", "函数实验"],
    ["geometry", "几何实验"],
    ["interactive", "交互实验"],
    ["controls", "参数控制器"],
  ].map(([t, n]) => [t, n, lab, experiment, "参数、曲线、图元、数据、重置"]),
  ...[
    ["steps", "分步讲解"],
    ["animation", "动画演示"],
    ["code-trace", "代码追踪"],
  ].map(([t, n]) => [t, n, sequence, exampleStep, "步进、回放、速度"]),
  [
    "quiz",
    "自测",
    quiz,
    {
      questions: [
        {
          kind: "single",
          prompt: "请选择答案",
          choices: ["选项一", "选项二"],
          answer: "选项一",
          hints: [],
          explanation: "",
        },
      ],
    },
    "作答、提示、解析、重试",
  ],
  ...[
    ["tabs", "标签页"],
    ["collapse", "折叠"],
    ["comparison", "对比"],
    ["columns", "多列"],
    ["cards", "卡片组合"],
    ["callout", "提示说明"],
  ].map(([t, n]) => [t, n, group, sections, "嵌套组件"]),
  ["drawing", "自由绘图", drawing, { width: 640, height: 360, shapes: [] }, "图元编辑与 SVG 导出"],
  ["sandbox", "高级实验静态说明", obj({ source: text }), { source: "" }, "静态降级"],
];
export const registry = Object.freeze(
  Object.fromEntries(
    names.map(([type, label, schema, defaults, interaction]) => [
      type,
      {
        type,
        label,
        schema,
        defaults,
        interaction,
        version: 1,
        editor: learningTypes.some(([name]) => name === type) ? "learning" : type === "drawing" ? "drawing" : "properties",
        reader: type,
        theme: "inherit",
        security: type === "sandbox" ? "disabled" : "declarative",
        fallback: "text",
        export: "static",
      },
    ]),
  ),
);
