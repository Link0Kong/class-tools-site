// KMD 1 learning components. Defaults double as working teaching examples in the AI guide.
const text = { type: "string", minLength: 1, maxLength: 1200 };
const numeric = { type: "number", minimum: -1e12, maximum: 1e12 };
const key = { type: "string", pattern: "^[A-Za-z][A-Za-z0-9_-]{0,39}$" };
const object = (fields) => ({
  type: "object",
  properties: fields,
  required: Object.keys(fields),
  additionalProperties: false,
});
const list = (items, minItems = 1, maxItems = 48) => ({ type: "array", items, minItems, maxItems });
export const units = {
  length: { mm: [0.001, 0], cm: [0.01, 0], m: [1, 0], km: [1000, 0] },
  mass: { mg: [0.000001, 0], g: [0.001, 0], kg: [1, 0] },
  time: { s: [1, 0], min: [60, 0], h: [3600, 0] },
  temperature: { "°C": [1, 273.15], K: [1, 0], "°F": [5 / 9, 255.3722222222222] },
};
const unit = { enum: Object.values(units).flatMap(Object.keys) };
export const learningTypes = [
  [
    "flashcards",
    "记忆卡",
    object({ cards: list(object({ front: text, back: text })) }),
    {
      cards: [
        { front: "速度的国际单位是什么？", back: "米每秒，记作 m/s。" },
        { front: "匀速运动中，怎样求路程？", back: "路程等于速度乘时间。" },
      ],
    },
    "每张卡只问一个可回忆的问题，背面给出答案和简短解释。",
  ],
  [
    "glossary",
    "术语表",
    object({ entries: list(object({ term: text, definition: text })) }),
    { entries: [{ term: "斜率", definition: "横坐标每增加一个单位时，直线上纵坐标的改变量。" }] },
    "术语可检索，每条定义应能独立阅读。",
  ],
  [
    "source-card",
    "资料来源",
    object({
      sources: list(
        object({
          title: text,
          publisher: text,
          url: { type: "string", maxLength: 2048, pattern: "^https?://" },
          note: text,
        }),
        1,
        24,
      ),
    }),
    {
      sources: [
        {
          title: "国际单位制",
          publisher: "国际计量局",
          url: "https://www.bipm.org/en/measurement-units",
          note: "用于核对单位名称、符号和量纲。",
        },
      ],
    },
    "说明每条来源支持哪个结论，填写可核验的资料名、发布方和 HTTP(S) 地址。",
  ],
  [
    "order-practice",
    "排序练习",
    object({ prompt: text, steps: list(text, 2, 20) }),
    { prompt: "按测量流程排列操作", steps: ["检查零点", "进行测量", "记录读数与单位"] },
    "steps 按正确顺序写入，阅读器打乱展示。每一步须可区分。",
  ],
  [
    "branching",
    "分支推演",
    object({
      start: key,
      nodes: list(object({ id: key, text, choices: list(object({ label: text, to: key }), 0, 8) }), 1, 32),
    }),
    {
      start: "start",
      nodes: [
        {
          id: "start",
          text: "两组测量相差较大，可以先检查什么？",
          choices: [
            { label: "量程和单位", to: "units" },
            { label: "测量条件", to: "condition" },
          ],
        },
        { id: "units", text: "统一量程与单位后再比较读数。", choices: [] },
        { id: "condition", text: "记录环境与操作差异，控制条件后重复测量。", choices: [] },
      ],
    },
    "节点 id 唯一，所有分支从 start 可达并到达终点。终点 choices 为空。",
  ],
  [
    "parameter-sweep",
    "参数扫描",
    object({
      expression: { ...text, maxLength: 256 },
      from: numeric,
      to: numeric,
      samples: { type: "integer", minimum: 2, maximum: 64 },
      xLabel: text,
      yLabel: text,
    }),
    { expression: "x^2", from: -2, to: 2, samples: 5, xLabel: "x", yLabel: "x²" },
    "只使用白名单数学表达式和自变量 x。说明输入、输出和单位，区间含两个端点。",
  ],
  [
    "linear-fit",
    "线性拟合",
    object({ xLabel: text, yLabel: text, points: list(object({ x: numeric, y: numeric }), 2, 64) }),
    {
      xLabel: "时间 (s)",
      yLabel: "路程 (m)",
      points: [
        { x: 0, y: 0.1 },
        { x: 1, y: 2 },
        { x: 2, y: 4.1 },
      ],
    },
    "写明坐标单位，至少使用两个不同的横坐标。检查斜率、截距、残差与决定系数。",
  ],
  [
    "unit-converter",
    "单位换算",
    object({ dimension: { enum: Object.keys(units) }, from: unit, to: unit, value: numeric }),
    { dimension: "length", from: "cm", to: "m", value: 125 },
    "仅比较同一量纲的单位。温度采用含偏移量的换算。",
  ],
  [
    "lab-notebook",
    "实验记录",
    object({ prompt: text, prompts: list(text, 1, 8) }),
    {
      prompt: "记录小车运动实验",
      prompts: ["写下实验假设和单位。", "记录一次测量和可能的误差。", "比较观察结果与预测。"],
    },
    "只写实验要求和记录提纲。成员的作答保存在个人实验记录中。",
  ],
];
export const learningLabels = Object.create(null);
for (const [type, label] of learningTypes) learningLabels[type] = label;
export function learningSummary(type, p) {
  switch (type) {
    case "flashcards":
      return p.cards.map((c) => c.front + " — " + c.back);
    case "glossary":
      return p.entries.map((e) => e.term + " · " + e.definition);
    case "source-card":
      return p.sources.map((s) => s.title + "（" + s.publisher + "） " + s.note + " " + s.url);
    case "order-practice":
      return [p.prompt, ...p.steps.map((s, i) => i + 1 + ". " + s)];
    case "branching":
      return p.nodes.map(
        (n) => n.text + (n.choices.length ? " → " + n.choices.map((c) => c.label).join(" / ") : ""),
      );
    case "parameter-sweep":
      return [p.yLabel + " = " + p.expression, p.xLabel + " ∈ [" + p.from + ", " + p.to + "]"];
    case "linear-fit":
      return [p.xLabel + " / " + p.yLabel, ...p.points.map((v) => v.x + ", " + v.y)];
    case "unit-converter":
      return [p.value + " " + p.from + " → " + p.to];
    case "lab-notebook":
      return [p.prompt, ...p.prompts];
    default:
      return [];
  }
}
