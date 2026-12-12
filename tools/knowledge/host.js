// A single document can own either the public reader or a tool mounted in the class shell.
export const host = document.getElementById("knowledgeRoot");
export const root = host ? host.attachShadow({mode:"open"}) : document;
export const surface = host || document.documentElement;
export const layer = host ? root : document.body;
if (host) {
  for (const path of ["studio.css","core/reader.css","core/vendor/katex.css","host.css"]) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = new URL(path,import.meta.url);
    root.append(link);
  }
  const main = document.createElement("main");
  main.tabIndex = -1;
  const status = document.createElement("div");
  status.id = "toast"; status.hidden = true;
  status.setAttribute("role","status");
  root.append(main,status);
}
const views = new Set(["square","notes","history","preferences","read"]);
export function target(value) {
  const u = new URL(value,location.href);
  const params = u.pathname==="/knowledge/" ? u.searchParams : new URLSearchParams(u.hash.slice(1));
  const q = new URLSearchParams({tab:"knowledge"});
  const article = params.get("article");
  if (/^[\w-]{1,100}$/.test(article||"")) {
    q.set("article",article);
    if (params.has("lab")) q.set("lab",/^[\w-]{1,1160}$/.test(params.get("lab")) ? params.get("lab") : "invalid");
    for(const key of ["share","block"]) if(/^[\w-]{1,200}$/.test(params.get(key)||"")) q.set(key,params.get(key));
  } else {
    const name = u.pathname==="/knowledge/" ? u.hash.slice(1) : params.get("view");
    if(views.has(name)&&name!=="read"&&name!=="square")q.set("view",name);
  }
  return "#"+q;
}
export function current() {
  if(!host)return new URL(location.href);
  const q=new URLSearchParams(target(location.href).slice(1));
  const u=new URL("/knowledge/",location.origin);
  u.search=q; u.hash=q.get("view")||"";
  return u;
}
export function syncHost() {
  if(!host)return;
  host.dataset.theme=document.documentElement.dataset.appearance||"light";
  const bar=document.getElementById("tabsBar");
  host.style.setProperty("--header-h",(bar.offsetHeight+parseFloat(getComputedStyle(bar).top||0)+6)+"px");
}
