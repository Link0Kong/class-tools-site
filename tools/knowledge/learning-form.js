import { btn, field, node } from "./ui.js";
import { learningSummary, units } from "./core/learning-types.js";
const names = {
  front: "问题",
  back: "答案",
  term: "术语",
  definition: "定义",
  publisher: "发布方",
  url: "网址",
  note: "引用用途",
  title: "标题",
  prompt: "任务",
  start: "起始节点",
  nodes: "节点",
  id: "标识",
  text: "说明",
  label: "选项名称",
  choices: "选项",
  to: "目标",
  from: "起点",
  value: "数值",
  dimension: "量纲",
  expression: "表达式",
  samples: "采样数",
  xLabel: "横轴",
  yLabel: "纵轴",
  x: "x",
  y: "y",
  points: "测量点",
  sources: "来源",
  cards: "记忆卡",
  entries: "术语",
  steps: "步骤",
  prompts: "记录提示",
};
function empty(schema) {
  if (schema.enum) return schema.enum[0];
  if (schema.type === "object")
    return Object.fromEntries(Object.entries(schema.properties).map(([k, v]) => [k, empty(v)]));
  if (schema.type === "array") return Array.from({ length: schema.minItems || 0 }, () => empty(schema.items));
  return schema.type === "string" ? "" : Math.max(0, schema.minimum || 0);
}
export function learningForm(block, spec, onChange, remember) {
  const root = node("div", { class: "learning-form" });
  root.addEventListener("focusin", remember);
  let lastFallback = learningSummary(block.type, block.props).join("\n").slice(0, 10000);
  function changed() {
    const summary = learningSummary(block.type, block.props).join("\n").slice(0, 10000);
    if (!block.fallback || block.fallback === lastFallback) block.fallback = summary;
    lastFallback = summary;
    onChange();
    root.dispatchEvent(new Event("input"));
  }
  function render(label, schema, parent, key) {
    const value = parent[key];
    if (schema.type === "object") {
      const group = node("fieldset", {}, node("legend", {}, label));
      for (const [k, s] of Object.entries(schema.properties))
        group.append(render(names[k] || k, s, value, k));
      return group;
    }
    if (schema.type === "array") {
      const group = node("fieldset", {}, node("legend", {}, label));
      const refresh = () => {
        group.replaceChildren(node("legend", {}, label));
        value.forEach((_, i) => {
          const row = node("div", {}, render(label + " " + (i + 1), schema.items, value, i));
          if (value.length > (schema.minItems || 0))
            row.append(
              btn("移除", () => {
                remember();
                value.splice(i, 1);
                refresh();
                changed();
              }),
            );
          group.append(row);
        });
        if (value.length < schema.maxItems)
          group.append(
            btn("添加" + label, () => {
              remember();
              value.push(empty(schema.items));
              refresh();
              changed();
            }),
          );
      };
      refresh();
      return group;
    }
    const numeric = ["number", "integer"].includes(schema.type);
    const choices =
      block.type === "unit-converter" && (key === "from" || key === "to")
        ? Object.keys(units[block.props.dimension] || {})
        : schema.enum;
    const control = choices
      ? node("select", {}, ...choices.map((v) => node("option", { value: v }, v)))
      : node("input", {
          type: numeric ? "number" : "text",
          ...(numeric ? { step: schema.type === "integer" ? 1 : "any" } : {}),
          required: true,
        });
    control.value = value;
    control.addEventListener("input", (e) => {
      e.stopPropagation();
      if (numeric && !Number.isFinite(control.valueAsNumber)) return;
      parent[key] = numeric ? control.valueAsNumber : control.value;
      if (block.type === "unit-converter" && key === "dimension") {
        const available = Object.keys(units[control.value]);
        parent.from = available[0];
        parent.to = available[1];
        refreshForm();
      }
      changed();
    });
    return field(label, control);
  }
  function refreshForm() {
    root.replaceChildren(render(spec.label, spec.schema, { props: block.props }, "props"));
  }
  refreshForm();
  return root;
}
