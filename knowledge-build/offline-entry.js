import { createBlock, importContent } from "../tools/knowledge/core/protocol.js";
import { el, lifecycle, applyPresentation } from "../tools/knowledge/core/surface.js";
import { experiment } from "../tools/knowledge/core/experiment.js";
import { quiz, sequence } from "../tools/knowledge/core/reading.js";

import { learningLabels } from "../tools/knowledge/core/learning-types.js";
import { learningReader } from "../tools/knowledge/core/learning-reader.js";
const experiments = new Set(["function", "geometry", "controls", "interactive"]);
const sequences = new Set(["steps", "code-trace", "animation"]);
const mounted = new WeakMap();
export function canRender(block) {
  if (!block || block.version !== 1 || !block.props || typeof block.props !== "object") return false;
  return (
    (experiments.has(block.type) && !block.props.chart) || sequences.has(block.type) || block.type === "quiz" ||
    (Object.hasOwn(learningLabels, block.type) && block.type !== "lab-notebook")
  );
}
export function dispose(host) {
  mounted.get(host)?.close();
  mounted.delete(host);
}
export async function render(host, block) {
  if (!(host instanceof Element) || !canRender(block)) return false;
  let scope;
  try {
    const canonical = { ...createBlock(block.type), ...block };
    const raw = JSON.stringify(canonical);
    if (raw.length > 1048576) return false;
    const parsed = importContent(raw, "block.json");
    if (parsed.issues.some((i) => i.severity === "error")) return false;
    dispose(host);
    scope = lifecycle();
    mounted.set(host, scope);
    const view = el("section", undefined, "ks-reader ks-block");
    view.dataset.type = block.type;
    applyPresentation(view, block);
    view.setAttribute("aria-label", block.alt || "离线知识实验");
    if (experiments.has(block.type)) await experiment(view, block.props, scope);
    else if (sequences.has(block.type)) await sequence(view, block.props, scope, block.type);
    else if (Object.hasOwn(learningLabels, block.type)) learningReader(view, block, {}, scope);
    else quiz(view, block.props);
    if (scope.closed) return false;
    host.replaceChildren(view);
    return true;
  } catch {
    if (mounted.get(host) === scope) dispose(host);
    return false;
  }
}
