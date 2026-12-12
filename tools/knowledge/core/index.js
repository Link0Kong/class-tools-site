import { timeline } from "./lab.js";
import { learningLabels } from "./learning-types.js";
import { learningReader } from "./learning-reader.js";
import { registry } from "./registry.js";
import { el, button, figure, serialize, exportGuards, lifecycle, applyPresentation } from "./surface.js";
import { markdown, formula, code, quiz, sequence, markdownHeadings, focusTarget } from "./reading.js";
import { chart, dataTable } from "./data.js";
import { experiment, supportsReadouts } from "./experiment.js";
import { experimentTypes } from "./signals.js";
import { indexBlocks, diffBlocks } from "./block-diff.js";
import { drawingSvg } from "./drawing.js";
import { renderMermaid } from "./mermaid.js";
export {
  registry,
  importContent,
  exportKmd,
  exportMarkdown,
  createBlock,
  createDocument,
} from "./protocol.js";
export { editDrawing } from "./drawing.js";
const heavy = new Set([
  "chart",
  "mermaid",
  "geometry",
  "function",
  "interactive",
  "animation",
  "code-trace",
  "drawing",
  "controls",
]);
function stylesheet() {
  if (document.querySelector("link[data-ks-core]")) return;
  const link = el("link");
  link.rel = "stylesheet";
  link.href = new URL("./reader.css", import.meta.url);
  link.dataset.ksCore = "";
  document.head.append(link);
}
export function renderDocument(container, doc, options = {}) {
  stylesheet();
  const lightweight = options.lowPerformance || navigator.connection?.saveData === true ||
    typeof requestAnimationFrame !== "function" || typeof SVGSVGElement !== "function";
  const root = el("div", undefined, "ks-reader"),
    scope = lifecycle(),
    pending = [],
    ids = new Set();
  let total = 0, snapshot = options.live ? indexBlocks(doc) : null;
  const top = new Map();
  root.dataset.ksReader = "";
  if (typeof options.authorizeExport === "function") exportGuards.set(root, options.authorizeExport);
  container.replaceChildren(root);
  const refreshDiagrams = () => {
    root.querySelectorAll(".ks-themed-diagram").forEach((img) => img.dispatchEvent(new Event("ks-theme")));
  };
  const themeObserver = new MutationObserver(refreshDiagrams),
    css = document.querySelector("link[data-ks-core]");
  css?.addEventListener("load", refreshDiagrams);
  for (let n = container; n; n = n.parentElement)
    if (n === container || n === document.documentElement || n.hasAttribute("data-theme"))
      themeObserver.observe(n, { attributes: true, attributeFilter: ["data-theme", "style"] });
  scope.add(() => {
    themeObserver.disconnect();
    css?.removeEventListener("load", refreshDiagrams);
  });
  const queue = new Map(),
    mounted = new Map();
  let outline;
  function headings() {
    if (outline) return outline;
    outline = [];
    const used = new Set(),
      suffixes = new Map();
    function entry(item) {
      const base =
        item.title
          .toLowerCase()
          .normalize("NFKC")
          .trim()
          .replace(/[^\p{L}\p{N}_ -]/gu, "")
          .replace(/\s+/g, "-") || "section";
      let slug = base,
        n = suffixes.get(base) || 1;
      while (used.has(slug)) slug = base + "-" + n++;
      suffixes.set(base, n);
      used.add(slug);
      outline.push({ ...item, slug });
    }
    let count = 0;
    function visit(list, parents = []) {
      if (!Array.isArray(list) || parents.length > 8) return;
      for (const b of list) {
        if (++count > 512) return;
        if (b?.version !== 1 || !Object.hasOwn(registry, b.type) || !b.props) continue;
        const md = b.type === "markdown" && typeof b.props.source === "string" ? markdownHeadings(b.props.source) : [];
        if (!md.length) {
          const text = b.type === "markdown" ? String(b.props.source || "").trim().slice(0, 42) : "";
          entry({ blockId:b.id, parents, whole:true, level:Math.min(6,parents.length+2),
            title: String(b.props.title || b.alt || text || registry[b.type].label || b.type).slice(0, 80) });
        }
        if (md.length) {
          md.forEach((h, index) =>
            entry({ ...h, index, parents, blockId: b.id }),
          );
        } else if (["columns", "tabs", "collapse", "cards", "comparison", "callout"].includes(b.type)) {
          (Array.isArray(b.props.items) ? b.props.items : []).slice(0, 24).forEach((item, i) => {
            if (!item || typeof item !== "object") return;
            const frame = { blockId: b.id, item: i };
            if (typeof item.title === "string" && item.title)
              entry({ ...frame, parents, title: item.title, level: Math.min(6, parents.length + 2) });
            visit(item.blocks, [...parents, frame]);
          });
        }
      }
    }
    if (doc.protocolVersion === 1 && (doc.minRendererVersion ?? 1) <= 1) visit(doc.blocks);
    return outline;
  }
  function locate(frame) {
    const view = mounted.get(frame.blockId);
    if (!view) return null;
    if (queue.has(view.base)) {
      queue.delete(view.base);
      observer?.unobserve(view.base);
      view.run();
    }
    if (frame.whole) return view.base;
    if (frame.item !== undefined) return view.open[frame.item]?.();
    return view.base.querySelectorAll("h1,h2,h3,h4,h5,h6")[frame.index] || null;
  }
  function goToHeading(item) {
    if (scope.closed || !item) return false;
    for (const ancestor of item.parents) if (!locate(ancestor)) return false;
    return focusTarget(locate(item));
  }
  function followHeading(fragment) {
    return goToHeading(headings().find((h) => h.slug === fragment || h.title === fragment));
  }
  const observer =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (items) => {
            for (const item of items)
              if (item.isIntersecting) {
                const fn = queue.get(item.target);
                queue.delete(item.target);
                observer.unobserve(item.target);
                fn?.();
              }
          },
          { rootMargin: "360px" },
        )
      : null;
  scope.add(() => {
    observer?.disconnect();
    for (const group of top.values()) group.close();
    top.clear();
    queue.clear();
    mounted.clear();
  });
  function blocks(parent, all, depth = 0, owner = scope, offset = 0) {
    if (owner.closed || !Array.isArray(all) || depth > 8) return;
    all.slice(0, 512).forEach((b, i) => {
      if (total >= 512) return;
      const index = offset + i;
      const group = depth ? owner : lifecycle();
      const base = el("section", undefined, "ks-block");
      if (!depth) top.set(base, group);
      total++;
      group.add(() => { total--; });
      parent.append(base);
      if (!b || typeof b.type !== "string") {
        base.textContent = "内容块格式无效";
        return;
      }
      base.dataset.type = b.type;
      applyPresentation(base, b);
      base.dataset.blockId = b.id ?? "";
      base.setAttribute("aria-label", b.alt || registry[b.type]?.label || "知识组件");
      const fallback = b.fallback || b.alt || "此组件需要较新的阅读器。";
      if (
        doc.protocolVersion !== 1 ||
        (doc.minRendererVersion ?? 1) > 1 ||
        !Object.hasOwn(registry, b.type) ||
        b.version !== 1 ||
        b.type === "sandbox"
      ) {
        base.append(el("p", fallback));
        return;
      }
      let local = lifecycle();
      group.add(() => local.close());
      const compact = lightweight && experimentTypes.has(b.type) && b.props && supportsReadouts(b.props);
      let running = false;
      const run = async () => {
        if (group.closed || running) return;
        running = true;
        delete base.dataset.error;
        base.replaceChildren();
        try {
          const p = b.props;
          switch (b.type) {
            case "markdown":
              await markdown(base, p.source, local, { ...options, followHeading });
              break;
            case "code":
              await code(base, p, local);
              break;
            case "math": {
              const box = el("div", undefined, "ks-math");
              base.append(box);
              await formula(box, p.source, true, local);
              base.append(button("放大公式", () => box.classList.toggle("ks-expanded")));
              break;
            }
            case "svg":
              figure(base, p.source, b.alt);
              break;
            case "mermaid":
              await renderMermaid(base, p.source, b.alt, local);
              break;
            case "chart":
              await chart(base, p, local);
              break;
            case "data-table":
              dataTable(base, p);
              break;
            case "quiz":
              quiz(base, p);
              break;
            case "geometry":
            case "function":
            case "controls":
            case "interactive":
              {
                const preset = options.lab?.id === b.id ? options.lab.values : null;
                const t = timeline(p);
                if (!options.keyframes) {
                  await experiment(base, p, local, compact, preset, state => options.onLab?.(b,state));
                  break;
                }
                const summary = (p.controls || []).filter(c => c.key !== t?.key && c.kind !== "text")
                  .map(c => (c.label || c.key) + " " + (preset?.[c.key] ?? c.value));
                if (summary.length) base.append(el("p",summary.join("　·　"),"ks-parameters"));
                const frames = t ? [t.min, (t.min+t.max)/2, t.max] : [0];
                if (t && preset && !frames.includes(preset[t.key])) frames.push(preset[t.key]);
                for (const [i,value] of frames.entries()) {
                  const panel = el("figure", undefined, "ks-keyframe");
                  if (t) panel.append(el("figcaption",["起点","半程","终点","分享位置"][i] +
                    "　" + Math.round(100*(value-t.min)/(t.max-t.min)) + "%"));
                  base.append(panel);
                  await experiment(panel, p, local, false, t ? {...preset, [t.key]:value} : preset);
                  panel.querySelectorAll(".ks-lab-inputs,.ks-toolbar,button").forEach(n=>n.remove());
                }
              }
              break;
            case "steps":
            case "animation":
            case "code-trace":
              if (options.keyframes && p.steps?.length) {
                const last = Math.min(p.steps.length,256)-1;
                const first = p.steps[0].bars || p.steps[0].array;
                const changed = first ? p.steps.findIndex(step => JSON.stringify(step.bars || step.array) !== JSON.stringify(first)) : -1;
                for (const index of new Set([0, changed > 0 ? changed : Math.floor(last/2), last])) {
                  const panel = el("figure",undefined,"ks-keyframe");
                  base.append(panel);
                  await sequence(panel,p,local,b.type,index);
                  panel.querySelectorAll(".ks-toolbar,button").forEach(n=>n.remove());
                }
              } else await sequence(base, p, local, b.type);
              break;
            case "drawing":
              figure(base, serialize(drawingSvg(p)), b.alt || "自由绘图");
              break;
            default:
              if (Object.hasOwn(learningLabels, b.type)) learningReader(base, b, options, local);
              else layout(base, b.type, p, depth, view, group);
          }
          if (group.closed) return;
          for (const h of base.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
            if (h.id) continue;
            const requested = (b.id || index) + "-" + (h.textContent || "section");
            let id = requested,
              n = 1;
            while (ids.has(id)) id = requested + "-" + n++;
            ids.add(id);
            group.add(() => ids.delete(id));
            h.id = id;
          }
          if (b.alt && heavy.has(b.type)) base.append(el("small", b.alt));
        } catch (e) {
          if (!group.closed) {
            local.close();
            running = false;
            base.replaceChildren(
              el("p", b.fallback || b.alt || "组件未能显示"),
              el("small", String(e.message).slice(0, 500)),
              button("重试组件", () => {
                local = lifecycle();
                return run();
              }),
            );
            base.dataset.error = "true";
          }
        }
      };
      const view = { base, run, open: [] };
      mounted.set(b.id, view);
      group.add(() => {
        queue.delete(base);
        observer?.unobserve(base);
        if (mounted.get(b.id) === view) mounted.delete(b.id);
      });
      if (lightweight && heavy.has(b.type) && !compact) {
        base.append(el("p", b.fallback || b.alt || registry[b.type].label), button("加载完整组件", run));
      } else if (observer && !options.eager && (heavy.has(b.type) || index > 10)) {
        base.append(el("p", b.fallback || b.alt || registry[b.type].label));
        queue.set(base, run);
        observer.observe(base);
      } else pending.push(run());
    });
  }
  function layout(base, type, p, depth, view, groupScope) {
    const items = (p.items ?? []).slice(0, 24);
    if (type === "tabs") {
      const menu = el("div", undefined, "ks-toolbar"),
        panes = [];
      base.append(menu);
      items.forEach((item, i) => {
        const tab = button(item.title, () => {
            panes.forEach(([panel, control, init], j) => {
              panel.hidden = i !== j;
              control.setAttribute("aria-pressed", i === j);
              if (i === j) init();
            });
          }),
          pane = el("section");
        let loaded = false;
        const init = () => {
          if (!loaded) {
            loaded = true;
            blocks(pane, item.blocks, depth + 1, groupScope);
          }
        };
        panes.push([pane, tab, init]);
        view.open[i] = () => {
          tab.click();
          return tab;
        };
        pane.hidden = i !== 0;
        tab.setAttribute("aria-pressed", i === 0);
        menu.append(tab);
        base.append(pane);
        if (!i || options.eager) init();
      });
    } else if (type === "collapse") {
      for (const item of items) {
        const d = el("details");
        d.append(el("summary", item.title));
        base.append(d);
        let loaded = false;
        const open = () => {
          if (!loaded) {
            loaded = true;
            blocks(d, item.blocks, depth + 1, groupScope);
          }
        };
        d.ontoggle = () => {
          if (d.open) open();
        };
        view.open.push(() => {
          d.open = true;
          open();
          return d.firstElementChild;
        });
        if (options.eager) open();
      }
    } else {
      const group = el("div", undefined, "ks-" + type);
      base.append(group);
      for (const item of items) {
        const part = el("section");
        part.append(el("h3", item.title));
        view.open.push(() => part.firstElementChild);
        group.append(part);
        blocks(part, item.blocks, depth + 1, groupScope);
      }
    }
  }
  blocks(root, doc.blocks);
  const dispose = () => {
    scope.close();
    exportGuards.delete(root);
    if (root.parentNode === container) root.remove();
  };
  dispose.ready = Promise.allSettled(pending.splice(0));
  if (snapshot) dispose.update = (nextDoc) => {
    if (scope.closed) return;
    const next = indexBlocks(nextDoc), delta = diffBlocks(snapshot, next);
    doc = nextDoc;
    snapshot = next;
    if (!delta.reset && !delta.operations.length) return delta;
    outline = undefined;
    const kept = new Map();
    for (const [base, group] of top) {
      const id = base.dataset.blockId, entry = next.nodes.get(id);
      if (!delta.reset && entry && entry.parent === null && !delta.redraw.has(id)) kept.set(id, base);
      else { group.close(); top.delete(base); base.remove(); }
    }
    let cursor = root.firstElementChild;
    for (const [i, block] of (Array.isArray(doc.blocks) ? doc.blocks.slice(0, 512) : []).entries()) {
      let base = kept.get(block?.id);
      if (!base) {
        const fragment = document.createDocumentFragment();
        blocks(fragment, [block], 0, scope, i);
        base = fragment.firstElementChild;
      }
      if (!base) continue;
      if (base !== cursor) {
        if (base.parentNode === root && root.moveBefore) root.moveBefore(base, cursor);
        else root.insertBefore(base, cursor);
      }
      cursor = base.nextElementSibling;
    }
    dispose.ready = Promise.allSettled(pending.splice(0));
    return delta;
  };
  dispose.headings = headings;
  dispose.goToHeading = goToHeading;
  return dispose;
}
