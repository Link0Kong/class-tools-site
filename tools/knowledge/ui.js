export const main = document.querySelector("main");
const paths = {
  book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v14.5H6.5A2.5 2.5 0 0 0 4 20V5.5Zm0 14.5A2.5 2.5 0 0 1 6.5 17.5H20",
  square: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  pen: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7.5 18.5 3 20l1.5-4.5Z",
  sliders: "M4 6h9m4 0h3M4 12h3m4 0h9M4 18h11m4 0h1M13 4v4M7 10v4M15 16v4",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  search: "M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm6-2 4 4",
  filter: "M3 5h18M6 12h12M10 19h4",
  chevronDown: "m6 9 6 6 6-6",
  chevronUp: "m6 15 6-6 6 6",
  arrowLeft: "M19 12H5M12 19l-7-7 7-7",
  arrowRight: "M5 12h14M12 5l7 7-7 7",
  arrowUp: "M12 19V5M6 11l6-6 6 6",
  arrowDown: "M12 5v14M18 13l-6 6-6-6",
  external: "M7 17 17 7M8 7h9v9",
  save: "M12 3v11M7.5 9.5 12 14l4.5-4.5M5 20h14",
  upload: "M12 21V10M7.5 14.5 12 10l4.5 4.5M5 3h14",
  sparkles: "m12 3 1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3ZM19 15l.9 2.1 2.1.9-2.1.9L19 21l-.9-2.1-2.1-.9 2.1-.9L19 15Z",
  preview: "M3 5h18v11H3zM8 20h8M12 16v4",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  undo: "M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11",
  redo: "m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13",
  panelLeft: "M4 4h16v16H4zM9.5 4v16",
  panelRight: "M4 4h16v16H4zM14.5 4v16",
  list: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
  outline: "M4 6h16M4 12h10M4 18h7",
  trash: "M4 7h16M9 7V4.5h6V7M6.5 7 8 21h8l1.5-14",
  copy: "M9 9h11v11H9zM15 9V4H4v11h5",
  duplicate: "M8 8h12v12H8zM16 8V4H4v12h4",
  scissors: "M6 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM6 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM8.2 7.4 20 20M20 4 8.2 16.6",
  clipboard: "M9 4h6v3H9zM8 5H5v15h14V5h-3M8.5 12h7M8.5 16h5",
  folder: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z",
  layers: "M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5",
  check: "m5 12.5 4.5 4.5L19 7",
  bookmark: "M6 3h12v18l-6-4.5L6 21Z",
  heart: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
  tag: "M20.5 13.5 12 22l-9.5-9.5V4H11l9.5 9.5ZM7.5 7.5h.01",
  image: "M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01",
  file: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9ZM14 3v6h6",
  layout: "M4 4h16v16H4zM4 9h16M9.5 20V9",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  share: "M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13",
  download: "M12 3v12M7.5 10.5 12 15l4.5-4.5M5 20h14",
  close: "m6 6 12 12M18 6 6 18",
  comment: "M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.5 2.5 3.8 5.6 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.6-3.8-9S9.5 5.5 12 3Z",
  bolt: "m13 2-8 12h6l-1 8 8-12h-6l1-8Z",
  bookOpen: "M12 6.5C10 4.8 7.6 4 5 4v15c2.6 0 5 .8 7 2.5 2-1.7 4.4-2.5 7-2.5V4c-2.6 0-5 .8-7 2.5ZM12 6.5V21.5",
  panel: "M4 4h16v16H4zM4 8.5h16",
  refresh: "M20 11a8 8 0 0 0-14-4L3 10M3 5v5h5M4 13a8 8 0 0 0 14 4l3-3M21 19v-5h-5",
};
export function icon(name, css = "") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", "icon" + (css ? " " + css : ""));
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", paths[name] || paths.book);
  svg.append(path);
  return svg;
}
export function node(tag, attrs = {}, ...children) {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith("on") && typeof value === "function") element.addEventListener(key.slice(2), value);
    else if (key === "class") element.className = value;
    else if (key === "value" || key === "checked" || key === "disabled") element[key] = value;
    else element.setAttribute(key, value === true ? "" : String(value));
  }
  for (const child of children.flat(Infinity)) if (child != null) element.append(child);
  return element;
}
export const btn = (label, action, css = "", iconName = "") =>
  node(
    "button",
    {
      type: "button",
      class: css,
      onclick: async (event) => {
        try {
          await action(event);
        } catch (err) {
          toast(err.message || String(err));
        }
      },
    },
    iconName ? icon(iconName) : null,
    node("span", { class: "btn-label" }, label),
  );
export const field = (label, input) => node("label", { class: "field" }, label, input);
export const select = (entries, value) => {
  const s = node(
    "select",
    {},
    entries.map((entry) => {
      const [key, label] = Array.isArray(entry) ? entry : [entry, entry];
      return node("option", { value: key }, label);
    }),
  );
  if (value != null) s.value = value;
  return s;
};
export function dialog(title, ...content) {
  const d = node(
    "dialog",
    { "aria-label": title },
    node(
      "div",
      { class: "dialog-head" },
      node("h2", {}, title),
      btn("关闭", () => d.close(), "quiet", "close"),
    ),
    ...content,
  );
  document.body.append(d);
  d.addEventListener("close", () => d.remove(), { once: true });
  d.showModal();
  return d;
}
let toastTimer;
export function toast(message) {
  const t = document.querySelector("#toast");
  t.textContent = message;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 5000);
}
export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("已复制");
  } catch {
    dialog("选择并复制", node("textarea", { class: "prompt", readonly: true, value: text }));
  }
}
export function download(name, blob) {
  const link = node("a", { download: name, href: URL.createObjectURL(blob) });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
export const formText = (value = "", placeholder = "") => node("input", { type: "text", value, placeholder });
export function id() {
  return (
    crypto.randomUUID?.() ||
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("")
  );
}
export function safeLink(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}
export function route(hash = "", article = "", share = "", slot = "") {
  const u = new URL(location.href);
  u.searchParams.delete("article");
  u.searchParams.delete("share");
  u.searchParams.delete("slot");
  if (article) u.searchParams.set("article", article);
  if (share) u.searchParams.set("share", share);
  if (hash === "recover" && slot) u.searchParams.set("slot", slot);
  u.hash = hash;
  return u.pathname + u.search + u.hash;
}
export const dateLabel = (value) => (value ? new Date(value).toLocaleDateString("zh-CN") : "");
