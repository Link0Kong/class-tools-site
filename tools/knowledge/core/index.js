import { learningLabels } from "./learning-types.js";
import { learningReader } from "./learning-reader.js";
import { registry } from "./registry.js";
import { el, button, figure, serialize, exportGuards, lifecycle, applyPresentation } from "./surface.js";
import { markdown, formula, code, quiz, sequence, markdownHeadings, focusTarget } from "./reading.js";
import { chart, dataTable } from "./data.js";
import { experiment } from "./experiment.js";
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
  const root = el("div", undefined, "ks-reader"),
    scope = lifecycle(),
    pending = [],
    ids = new Set();
  let total = 0;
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
        if (b.type === "markdown" && typeof b.props.source === "string") {
          markdownHeadings(b.props.source).forEach((h, index) =>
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
    queue.clear();
    mounted.clear();
  });
  function blocks(parent, all, depth = 0) {
    if (!Array.isArray(all) || depth > 8) return;
    all.slice(0, 512).forEach((b, index) => {
      if (total++ >= 512) return;
      const base = el("section", undefined, "ks-block");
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
      scope.add(() => local.close());
      let running = false;
      const run = async () => {
        if (scope.closed || running) return;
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
              await experiment(base, p, local);
              break;
            case "steps":
            case "animation":
            case "code-trace":
              await sequence(base, p, local, b.type);
              break;
            case "drawing":
              figure(base, serialize(drawingSvg(p)), b.alt || "自由绘图");
              break;
            default:
              if (Object.hasOwn(learningLabels, b.type)) learningReader(base, b, options, local);
              else layout(base, b.type, p, depth, view);
          }
          if (scope.closed) return;
          for (const h of base.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
            if (h.id) continue;
            const requested = (b.id || index) + "-" + (h.textContent || "section");
            let id = requested,
              n = 1;
            while (ids.has(id)) id = requested + "-" + n++;
            ids.add(id);
            h.id = id;
          }
          if (b.alt && heavy.has(b.type)) base.append(el("small", b.alt));
        } catch (e) {
          if (!scope.closed) {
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
      if (options.lowPerformance && heavy.has(b.type)) {
        base.append(el("p", b.fallback || b.alt || registry[b.type].label), button("加载完整组件", run));
      } else if (observer && !options.eager && (heavy.has(b.type) || index > 10)) {
        base.append(el("p", b.fallback || b.alt || registry[b.type].label));
        queue.set(base, run);
        observer.observe(base);
      } else pending.push(run());
    });
  }
  function layout(base, type, p, depth, view) {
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
            blocks(pane, item.blocks, depth + 1);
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
            blocks(d, item.blocks, depth + 1);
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
        blocks(part, item.blocks, depth + 1);
      }
    }
  }
  blocks(root, doc.blocks);
  const dispose = () => {
    scope.close();
    exportGuards.delete(root);
    if (root.parentNode === container) root.remove();
  };
  dispose.ready = Promise.allSettled(pending);
  dispose.headings = headings;
  dispose.goToHeading = goToHeading;
  return dispose;
}
