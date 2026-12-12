import { purify } from "./vendor/text.js";
export const NS = "http://www.w3.org/2000/svg";
export function el(tag, content, cls) {
  const n = document.createElement(tag);
  if (content !== undefined) n.textContent = String(content);
  if (cls) n.className = cls;
  return n;
}
export function sv(tag, attributes = {}) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attributes)) if (v !== undefined) n.setAttribute(k, String(v));
  return n;
}
export function button(label, callback) {
  const b = el("button", label);
  b.type = "button";
  b.addEventListener("click", callback);
  return b;
}
export const exportGuards = new WeakMap();
export function exportButton(host, label, action) {
  if (typeof KNOWLEDGE_OFFLINE !== "undefined" && KNOWLEDGE_OFFLINE) return document.createComment("offline");
  const control = button(label, async () => {
    control.disabled = true;
    try {
      const reader = host.closest("[data-ks-reader]");
      if (reader && exportGuards.has(reader) && await exportGuards.get(reader)(host.closest("[data-block-id]"),label)===true) return;
      if (control.isConnected) await action();
    } catch (e) {
      const message = el("output", e.message);
      message.setAttribute("role", "alert");
      control.after(message);
    } finally {
      control.disabled = false;
    }
  });
  control.classList.add("ks-attachment-action");
  control.dataset.attachment = "export";
  return control;
}
export function saveBlob(data, name, type) {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })),
    a = el("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const serialize = (node) => new XMLSerializer().serializeToString(node);
export function applyPresentation(host, block) {
  const layout = block.layout || {},
    theme = block.theme || {};
  if (["reading", "full"].includes(layout.width)) host.dataset.width = layout.width;
  if (["start", "center", "end"].includes(layout.align)) host.dataset.align = layout.align;
  if (["compact", "normal", "spacious"].includes(layout.spacing)) host.dataset.spacing = layout.spacing;
  if (["text", "accent", "muted", "danger"].includes(theme.diagramInk)) host.dataset.ink = theme.diagramInk;
  if (theme.diagramBackground === "surface") host.dataset.diagramBackground = "surface";
}
const elements = new Set(
  "svg g defs title desc path rect circle ellipse line polyline polygon text tspan marker linearGradient radialGradient stop clipPath".split(
    " ",
  ),
);
const attrs = new Set(
  "viewBox width height x y x1 y1 x2 y2 cx cy r rx ry fx fy d points transform fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset opacity color font-size font-family font-weight text-anchor dominant-baseline dx dy offset stop-color stop-opacity gradientUnits gradientTransform markerWidth markerHeight refX refY orient marker-start marker-end marker-mid clip-path preserveAspectRatio id".split(
    " ",
  ),
);
const paint = new Set(["fill", "stroke", "color", "stop-color"]);
const refAttrs = new Set(["marker-start", "marker-end", "marker-mid", "clip-path"]);
const localRef = /^url\(#[A-Za-z_][\w.-]{0,63}\)$/;
export function safeColor(v, fallback = "currentColor") {
  return typeof v === "string" &&
    /^(?:#[0-9a-f]{3,8}|[a-z]{1,24}|(?:rgb|hsl)a?\([0-9., %+-]{1,70}\))$/i.test(v)
    ? v
    : fallback;
}
export function cleanSvg(source) {
  if (typeof source !== "string" || source.length > 65536 || /<!DOCTYPE|<!ENTITY/i.test(source))
    throw Error("SVG 过大或文档声明不受支持");
  const input = new DOMParser().parseFromString(source, "image/svg+xml").documentElement;
  if (input.localName !== "svg" || (input.namespaceURI && input.namespaceURI !== NS))
    throw Error("SVG XML 格式错误");
  let seen = 0;
  function copy(old, depth) {
    if (++seen > 1000 || depth > 24) throw Error("SVG 图元数量或嵌套超限");
    if (old.nodeType === 3) return document.createTextNode(old.textContent);
    if (old.nodeType !== 1 || !elements.has(old.localName) || (old.namespaceURI && old.namespaceURI !== NS))
      return null;
    const node = sv(old.localName);
    for (const a of old.attributes) {
      const k = a.name,
        v = a.value.trim();
      if (!attrs.has(k) || v.length > (k === "d" || k === "points" ? 12000 : 256)) continue;
      if (paint.has(k)) {
        if (safeColor(v, "") || localRef.test(v)) node.setAttribute(k, v);
        continue;
      }
      if (refAttrs.has(k)) {
        if (localRef.test(v)) node.setAttribute(k, v);
        continue;
      }
      if (k === "id") {
        if (/^[A-Za-z_][\w.-]{0,63}$/.test(v)) node.setAttribute(k, v);
        continue;
      }
      if (!/^[\w .,()%+\-]*$/.test(v) || /url|expression|var\(/i.test(v)) continue;
      node.setAttribute(k, v);
    }
    for (const child of old.childNodes) {
      const safe = copy(child, depth + 1);
      if (safe) node.append(safe);
    }
    return node;
  }
  const safe = copy(input, 0);
  if (!safe.hasAttribute("viewBox")) {
    const w = parseFloat(safe.getAttribute("width")),
      h = parseFloat(safe.getAttribute("height"));
    safe.setAttribute(
      "viewBox",
      "0 0 " + (w > 0 ? Math.min(8192, w) : 640) + " " + (h > 0 ? Math.min(8192, h) : 360),
    );
  }
  return safe;
}
export function svgImage(svg, alt) {
  const img = el("img");
  img.alt = alt || "知识图形";
  img.loading = "lazy";
  img.decoding = "async";
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  return img;
}
async function png(svg) {
  const image = svgImage(svg, "");
  image.loading = "eager";
  await image.decode();
  const scale = Math.min(2, 4096 / Math.max(image.naturalWidth, image.naturalHeight, 1));
  const canvas = el("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  canvas.toBlob((blob) => {
    if (blob) saveBlob(blob, "知识图形.png");
  });
}
export function figure(host, source, alt, { sanitized = false } = {}) {
  const original = sanitized ? null : cleanSvg(source),
    box = el("div", undefined, "ks-figure"),
    pan = el("div", undefined, "ks-pan"),
    img = el("img");
  img.alt = alt || "知识图形";
  img.loading = "lazy";
  img.decoding = "async";
  let svg;
  function applyInk() {
    if (sanitized) svg = source;
    else {
      const image = original.cloneNode(true),
        style = getComputedStyle(host);
      const ink = safeColor(
        style.getPropertyValue("--ks-diagram-ink").trim(),
        safeColor(style.color, "#29342f"),
      );
      if (!image.hasAttribute("color")) image.setAttribute("color", ink);
      if (!image.hasAttribute("fill")) image.setAttribute("fill", "currentColor");
      if (host.closest('[data-diagram-background="surface"]')) {
        const viewBox = image
          .getAttribute("viewBox")
          .trim()
          .split(/[\s,]+/)
          .map(Number);
        if (viewBox.length === 4 && viewBox.every(Number.isFinite)) {
          const [x, y, width, height] = viewBox;
          image.prepend(
            sv("rect", {
              x,
              y,
              width,
              height,
              fill: safeColor(style.getPropertyValue("--surface").trim(), "white"),
            }),
          );
        }
      }
      svg = serialize(image);
    }
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  if (!sanitized) {
    img.className = "ks-themed-diagram";
    img.addEventListener("ks-theme", applyInk);
  }
  applyInk();
  const tools = el("div", undefined, "ks-figure-tools");
  let scale = 1;
  function zoom(factor) {
    scale = Math.max(0.5, Math.min(scale * factor, 4));
    img.style.width = 100 * scale + "%";
  }
  tools.append(
    button("−", () => zoom(0.8)),
    button("＋", () => zoom(1.25)),
    button("全屏", () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else box.requestFullscreen?.().catch(() => {});
    }),
    exportButton(host, "SVG", () => saveBlob(svg, "知识图形.svg", "image/svg+xml")),
    exportButton(host, "PNG", () => png(svg)),
  );
  tools.children[0].setAttribute("aria-label", "缩小图形");
  tools.children[1].setAttribute("aria-label", "放大图形");
  const status = el("output");
  pan.append(img);
  box.append(pan, tools, status);
  host.append(box);
}
export function safeMarkdown(html) {
  return purify.sanitize(html, {
    RETURN_DOM_FRAGMENT: true,
    ALLOWED_TAGS: [
      "p",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "strong",
      "em",
      "s",
      "blockquote",
      "hr",
      "ul",
      "ol",
      "li",
      "table",
      "thead",
      "tbody",
      "tr",
      "th",
      "td",
      "pre",
      "code",
      "a",
      "sup",
      "br",
      "span",
      "section",
      "img",
    ],
    ALLOWED_ATTR: ["href", "class", "alt", "title", "id", "data-display", "start"],
    ADD_DATA_URI_TAGS: [],
    ALLOW_DATA_ATTR: false,
    SANITIZE_NAMED_PROPS: true,
  });
}
export async function loadUmd(file, global) {
  if (typeof KNOWLEDGE_OFFLINE !== "undefined" && KNOWLEDGE_OFFLINE) {
    if(file==="echarts.js" && global==="echarts" && globalThis.echarts)return globalThis.echarts;
    throw Error("离线环境不加载外部脚本");
  }
  const path = new URL("./vendor/" + file, import.meta.url).href;
  if (!scriptPromises.has(path))
    scriptPromises.set(
      path,
      new Promise((resolve, reject) => {
        const script = el("script");
        script.src = path;
        script.onload = () => resolve(globalThis[global]);
        script.onerror = () => {
          scriptPromises.delete(path);
          reject(Error("组件资源加载失败"));
        };
        document.head.append(script);
      }),
    );
  return scriptPromises.get(path);
}
const scriptPromises = new Map();

export function lifecycle() {
  const cleanup = [];
  return {
    closed: false,
    add(fn) {
      if (this.closed) fn();
      else cleanup.push(fn);
    },
    close() {
      this.closed = true;
      cleanup.reverse().forEach((fn) => {
        try {
          fn();
        } catch {}
      });
    },
  };
}
