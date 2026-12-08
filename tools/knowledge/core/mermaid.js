import { validMermaid } from "./protocol.js";
import { el, figure } from "./surface.js";
import { purify } from "./vendor/text.js";
function diagramImage(svg) {
  const safe = purify.sanitize(svg, {
    USE_PROFILES: { svg: true },
    ADD_TAGS: ["style"],
    FORBID_TAGS: ["foreignObject", "a", "image", "use", "animate", "set", "animateTransform", "script"],
    FORBID_ATTR: ["href", "xlink:href"],
    NAMESPACE: "http://www.w3.org/2000/svg",
  });
  const root = new DOMParser().parseFromString(safe, "image/svg+xml").documentElement;
  if (root.localName !== "svg") throw Error("图表生成结果无效");
  const external = (style) =>
    /[@\\]|\/\*|(?:https?:|data:|javascript:)|url\s*\((?!\s*['"]?#[\w.-]+['"]?\s*\))/i.test(style);
  const safeStyle = (css) =>
    css
      .replace(/@import[\s\S]*?(?:;|$)/gi, "")
      .replace(/url\s*\((?!\s*['"]?#[\w.-]+['"]?\s*\))[^)]*\)/gi, "none")
      .replace(/expression\s*\(/gi, "")
      .replace(/javascript:/gi, "");
  for (const style of root.querySelectorAll("style")) style.textContent = safeStyle(style.textContent);
  for (const node of root.querySelectorAll("*"))
    for (const attr of [...node.attributes]) if (external(attr.value)) node.removeAttribute(attr.name);
  return new XMLSerializer().serializeToString(root);
}
let queue = Promise.resolve();
// Render one isolated opaque frame at a time so a long article cannot start dozens of engines at once.
export function renderMermaid(host, source, alt, scope) {
  const run = async () => {
    if (scope.closed) return;
    if (!validMermaid(source)) throw Error("图表配置或链接不受支持");
    if (source.split(/-->|---|->>|-->>|\n/).length > 450) throw Error("结构图过于复杂");
    const frame = el("iframe");
    frame.title = "生成结构图";
    frame.tabIndex = -1;
    frame.setAttribute("aria-hidden", "true");
    frame.setAttribute("sandbox", "allow-scripts");
    frame.referrerPolicy = "no-referrer";
    if ("credentialless" in frame) frame.credentialless = true;
    frame.className = "ks-render-frame";
    const dark =
      (host.closest("[data-theme]")?.dataset.theme || getComputedStyle(host).colorScheme) === "dark";
    frame.src = new URL("./diagram-frame.html", import.meta.url).href;
    const svg = await new Promise((resolve, reject) => {
      let done = false;
      function end(value, error) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        window.removeEventListener("message", receive);
        frame.remove();
        if (error) reject(Error(error));
        else resolve(value);
      }
      function receive(e) {
        if (e.source !== frame.contentWindow || e.origin !== "null") return;
        if (e.data?.ready) frame.contentWindow.postMessage({ source, dark }, "*");
        else if (typeof e.data?.svg === "string" && e.data.svg.length <= 2000000) end(e.data.svg);
        else end(null, e.data?.error ?? "结构图生成失败");
      }
      const timer = setTimeout(() => end(null, "结构图生成超时"), 15000);
      window.addEventListener("message", receive);
      scope.add(() => end(null, "已离开阅读页面"));
      host.append(frame);
    });
    if (!scope.closed) figure(host, diagramImage(svg), alt || "结构图", { sanitized: true });
  };
  const next = queue.then(run, run);
  queue = next.catch(() => {});
  return next;
}
