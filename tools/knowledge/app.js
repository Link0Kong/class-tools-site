import { main, node, btn, field, select, route, toast, dateLabel } from "./ui.js";
import { api, identity, waitSession, nativeMode, recoverAll, activeToken } from "./session.js";
import { articleAssets, coverId } from "./assets.js";

let cleanup = () => {},
  serial = 0,
  navigation = 0;
function navigate(to, replace = false) {
  return openPage(to, replace);
}
function recoveryChoices(records) {
  return records.map((record) => {
    const title = record.document.title || "未命名草稿";
    const saved = record.savedAt
      ? new Date(record.savedAt).toLocaleString("zh-CN", { hour12: false })
      : "旧版草稿";
    const label = title + " · " + saved + " · " + record.slot.slice(0, 8);
    return btn(label, () => navigate(route("recover", record.document.id, "", record.slot)));
  });
}
function login() {
  if (nativeMode) {
    toast("请返回客户端重新登录");
    return;
  }
  sessionStorage.setItem("knowledge.return", location.pathname + location.search + location.hash);
  location.assign("/#tab=knowledge");
}
function errorPanel(err) {
  return node(
    "div",
    { class: "panel" },
    node("h2", {}, err.status === 401 ? "需要班级身份" : "暂时无法打开"),
    node("p", {}, err.message),
    node(
      "div",
      { class: "actions" },
      btn("重试", openPage),
      err.status === 401 ? btn("前往班级登录", login, "primary") : null,
      btn("返回知识广场", () => navigate(route("square"))),
    ),
  );
}
function card(item, view, covers) {
  const url = route(view === "drafts" ? "edit" : "read", item.id);
  const key = coverId(item.cover);
  const cover = key ? node("img", { class: "cover", alt: "", loading: "lazy", hidden: true }) : null;
  const story = node(
    "article",
    { class: "story" },
    cover,
    node("small", {}, [item.category, item.collection].filter(Boolean).join(" · ")),
    node("h2", {}, node("a", { href: url, "data-nav": true }, item.title || "无标题")),
    item.summary ? node("p", {}, item.summary) : null,
    node(
      "small",
      {},
      [
        typeof item.author === "object" ? item.author?.name : item.author,
        dateLabel(item.publishedAt || item.updatedAt),
        item.interactive ? "含互动组件" : "",
      ]
        .filter(Boolean)
        .join(" · "),
    ),
  );
  if (cover) {
    const assets = articleAssets(item.id);
    let observer;
    const load = () => {
      observer?.disconnect();
      assets
        .resolveAsset(key)
        .then((src) => {
          cover.src = src;
          cover.hidden = false;
        })
        .catch(() => {});
    };
    if (window.IntersectionObserver) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) load();
        },
        { rootMargin: "180px" },
      );
      observer.observe(story);
    } else load();
    covers.push(() => {
      observer?.disconnect();
      assets.dispose();
    });
  }
  return story;
}
async function plaza(ctx, studio = false) {
  const title = studio ? "创作工作台" : "知识广场";
  const header = node("div", { class: "spread intro" }, node("h1", {}, title));
  if (ctx.me?.canCreate)
    header.append(
      node(
        "div",
        { class: "actions" },
        studio
          ? btn("AI 格式规范", async () => {
              const { downloadAiSpec } = await import("./authoring.js");
              downloadAiSpec();
            })
          : null,
        studio ? btn("导入 ChatGPT 分享", () => navigate(route("import"))) : null,
        btn("新建文章", () => navigate(route("new")), "primary"),
      ),
    );
  const search = node("input", {
    class: "search",
    type: "search",
    placeholder: "搜索标题、正文、作者或专栏",
    "aria-label": "搜索知识",
  });
  const category = select([["", "全部学科"]]),
    collection = select([["", "全部专栏"]]),
    tag = node("input", { type: "search", placeholder: "标签", "aria-label": "标签" });
  category.setAttribute("aria-label", "学科");
  collection.setAttribute("aria-label", "专栏");
  const list = node("div", { class: "articles" }),
    state = node("p", { role: "status", class: "muted" }),
    tabs = node("div", { class: "bar filters" }),
    local = node("div"),
    pages = node("div", { class: "bar" });
  main.replaceChildren(
    header,
    node(
      "form",
      {
        class: "bar",
        onsubmit: (e) => {
          e.preventDefault();
          start();
        },
      },
      search,
      category,
      collection,
      tag,
      node("button", { class: "primary" }, "搜索"),
    ),
    tabs,
    local,
    state,
    list,
    pages,
  );
  let offset = 0,
    seq = 0,
    view = studio ? "drafts" : "latest",
    delay,
    covers = [];
  const views = studio
    ? [["drafts", "我的草稿"]]
    : [
        ["latest", "最新发布"],
        ["recommended", "推荐"],
        ["popular", "热门"],
        ["recent", "最近更新"],
        ...(ctx.me
          ? [
              ["bookmarks", "收藏"],
              ["history", "最近阅读"],
            ]
          : []),
      ];
  for (const [v, label] of views) {
    const b = btn(label, () => {
      view = v;
      start();
    });
    b.dataset.view = v;
    tabs.append(b);
  }
  function start() {
    offset = 0;
    void load();
  }
  async function load() {
    covers.forEach((stop) => stop());
    covers = [];
    const thisSeq = ++seq;
    tabs
      .querySelectorAll("button")
      .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
    state.textContent = "正在读取…";
    list.replaceChildren();
    pages.replaceChildren();
    try {
      const qs = new URLSearchParams({
        view,
        q: search.value.trim(),
        category: category.value,
        collection: collection.value,
        tag: tag.value.trim(),
        limit: "24",
        offset: String(offset),
      });
      const data = await api("/articles?" + qs);
      if (!ctx.alive() || thisSeq !== seq) return;
      list.replaceChildren(...data.items.map((i) => card(i, view, covers)));
      state.textContent = data.total ? "共 " + data.total + " 篇" : "";
      if (!data.items.length)
        list.append(
          node(
            "p",
            { class: "empty" },
            studio ? "还没有草稿。可以新建文章，或粘贴 AI 生成的 KMD。" : "此条件下还没有可阅读的文章。",
          ),
        );
      if (offset > 0)
        pages.append(
          btn("上一页", () => {
            offset -= 24;
            load();
          }),
        );
      if (offset + 24 < data.total)
        pages.append(
          btn("下一页", () => {
            offset += 24;
            load();
          }),
        );
    } catch (e) {
      if (ctx.alive() && thisSeq === seq) {
        state.textContent = "";
        list.replaceChildren(errorPanel(e));
      }
    }
  }
  for (const el of [category, collection]) el.onchange = start;
  for (const el of [search, tag])
    el.oninput = () => {
      clearTimeout(delay);
      delay = setTimeout(start, 260);
    };
  for (const [kind, el] of [
    ["categories", category],
    ["collections", collection],
  ]) {
    api("/catalog/" + kind)
      .then(({ items }) => {
        if (ctx.alive()) for (const it of items) el.append(node("option", { value: it.name }, it.name));
      })
      .catch(() => {});
  }
  if (studio) {
    const records = await recoverAll();
    if (ctx.alive() && records.length)
      local.append(node("div", { class: "panel" }, node("h2", {}, "本机待恢复"), recoveryChoices(records)));
  }
  await load();
  return () => {
    clearTimeout(delay);
    seq++;
    covers.forEach((stop) => stop());
  };
}
async function openPage(to, replace = false) {
  const intent = ++navigation;
  const previous = cleanup;
  try {
    await previous.beforeLeave?.();
  } catch (e) {
    if (intent === navigation) {
      if (typeof to !== "string" && previous.url) history.replaceState({}, "", previous.url());
      toast(e.message);
    }
    return;
  }
  if (intent !== navigation) return;
  if (typeof to === "string") history[replace ? "replaceState" : "pushState"]({}, "", to);
  const generation = ++serial;
  cleanup();
  cleanup = () => {};
  document.querySelectorAll("dialog").forEach((d) => d.close());
  const u = new URL(location.href),
    hash = u.hash.slice(1),
    aid = u.searchParams.get("article"),
    share = u.searchParams.get("share") || "";
  const name = hash || (aid ? "read" : "square"),
    alive = () => generation === serial;
  if (name !== "read") window.scrollTo(0, 0);
  main.replaceChildren(node("p", { role: "status" }, "正在读取…"));
  try {
    await waitSession();
    let me = null,
      offline = false;
    if (identity()?.token) {
      try {
        if (!activeToken()) throw Object.assign(Error("班级身份已失效，请重新登录。"), { status: 401 });
        me = await api("/me");
      } catch (e) {
        if (e.status === 401) {
          if (!aid || !share) throw e;
        } else if (e instanceof TypeError || e.status >= 500) {
          const local = await recoverAll();
          if (!alive()) return;
          if (!local.length) throw e;
          if (name === "recover" && local.some((r) => r.document.id === aid)) {
            offline = true;
            me = { canCreate: true, isAdmin: false };
          } else {
            main.replaceChildren(
              node("h1", {}, "本机草稿"),
              node(
                "p",
                {},
                "暂时无法连接班级服务。可以继续编辑此身份加密保存的草稿，联网后再核验权限和修订。",
              ),
              node("div", { class: "stack" }, recoveryChoices(local)),
              btn("重试连接", openPage),
            );
            return;
          }
        } else throw e;
      }
    }
    if (!alive()) return;
    document.querySelector("#studioLink").hidden = !me?.canCreate;
    document.querySelector("#adminLink").hidden = !me?.isAdmin;
    for (const a of document.querySelectorAll("nav a")) {
      a.removeAttribute("aria-current");
      if (a.hash === "#" + (["edit", "new", "import", "recover"].includes(name) ? "studio" : name))
        a.setAttribute("aria-current", "page");
    }
    const ctx = { me, alive, navigate, aid, share, login, name, offline, slot: u.searchParams.get("slot") };
    let close;
    if (name === "read" && aid) {
      if (!me && !share) throw Object.assign(Error("登录后会继续打开这篇文章。"), { status: 401 });
      close = await (await import("./reader.js")).reader(ctx);
    } else if (["studio", "edit", "new", "import", "recover", "admin"].includes(name)) {
      if (!me) throw Object.assign(Error("请先登录班级工具站。"), { status: 401 });
      if (!me.canCreate || (name === "admin" && !me.isAdmin)) throw Error("当前账号没有此项创作或管理权限。");
      if (name === "studio") close = await plaza(ctx, true);
      else if (name === "admin") close = await (await import("./admin.js")).admin(ctx);
      else close = await (await import("./editor.js")).editor(ctx);
    } else close = await plaza(ctx);
    if (alive()) cleanup = close || (() => {});
    else close?.();
  } catch (e) {
    if (alive()) main.replaceChildren(errorPanel(e));
  }
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if (a.classList.contains("skip") && a.hash === "#main") {
    e.preventDefault();
    main.focus();
    main.scrollIntoView();
  } else if (a.closest("header nav") || a.classList.contains("brand")) {
    e.preventDefault();
    navigate(route(a.hash.slice(1) || "square"));
  } else if (a.hasAttribute("data-nav")) {
    e.preventDefault();
    navigate(a.href);
  }
});
window.addEventListener("popstate", openPage);
window.addEventListener("knowledge-access-changed", () => {
  navigation++;
  serial++;
  cleanup();
  cleanup = () => {};
  main.replaceChildren();
  void openPage();
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) openPage();
});
window.addEventListener("pagehide", () => {
  navigation++;
  serial++;
  cleanup.beforeLeave?.().catch(() => {});
  cleanup();
  cleanup = () => {};
  main.replaceChildren();
});
window.addEventListener("online", () => window.dispatchEvent(new Event("knowledge-online")));
void openPage();
if (!nativeMode && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./service-worker.js", { scope: "./" }).catch(() => {});
