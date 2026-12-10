import { compileSignals, experimentTypes } from "./signals.js";

const at = (root, path) => path.reduce((item, key) =>
  item != null && Object.prototype.hasOwnProperty.call(item, key) ? item[key] : undefined, root);

export function signalRepairPrompt(doc, issue) {
  const block = at(doc, issue.blockPath);
  if (!block || !issue.signalField) return "";
  const props = block.props;
  return [
    "修复 KMD v1 文章中的一个字段。保留块 ID 和其它字段，给出该字段可替换的 JSON 值。",
    JSON.stringify({ blockId: block.id, type: block.type, path: issue.path, diagnostic: issue.code,
      message: issue.message, value: at(props, issue.signalField),
      inputs: (props.controls ?? []).map((c) => c.key), clock: props.clock?.key, selection: props.onSelect?.key,
      derived: props.derived ?? {} }),
    "派生量按依赖计算，引用须已声明且无环。数学函数直接写函数名。",
  ].join("\n");
}

// Only a fresh compiler diagnostic can authorize replacing that exact field in a JSON import.
export function repairSignalSource(source, issue) {
  if (!issue.repair || !issue.blockPath || !issue.signalField) return null;
  let raw;
  try { raw = JSON.parse(source.replace(/^\uFEFF/, "")); } catch { return null; }
  const block = Array.isArray(raw?.blocks) ? at(raw, issue.blockPath) : raw;
  if (!block || !experimentTypes.has(block.type) || (block.version ?? 1) !== 1 ||
      (block.id !== undefined && block.id !== issue.blockId)) return null;
  try { compileSignals(block.props); } catch (error) {
    const d = error.diagnostic;
    if (d?.code !== issue.code || JSON.stringify(d.field) !== JSON.stringify(issue.signalField) ||
        !d.repair || d.repair.before !== issue.repair.before || d.repair.after !== issue.repair.after) return null;
    const target = at(block.props, d.field.slice(0, -1));
    target[d.field[d.field.length - 1]] = d.repair.after;
    return JSON.stringify(raw, null, 2);
  }
  return null;
}
