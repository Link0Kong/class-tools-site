export const main = document.querySelector("main");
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
export const btn = (label, action, css = "") =>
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
    label,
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
      { class: "spread" },
      node("h2", {}, title),
      btn("关闭", () => d.close()),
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
