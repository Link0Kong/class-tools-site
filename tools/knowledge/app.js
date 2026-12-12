import { host, root, surface, current, target, syncHost } from "./host.js";
import { main, node, btn, select, route, toast, dateLabel, icon } from "./ui.js";
import { api, identity, waitSession, nativeMode, embedMode, consoleMode, recoverAll, activeToken, loadArticle } from "./session.js";
import { articleAssets, coverId } from "./assets.js";

const statusLabels = {
  draft: "草稿",
  review: "待审核",
  published: "已发布",
  updated: "已更新",
  withdrawn: "已撤回",
  archived: "已归档",
};
if (embedMode) document.documentElement.dataset.knowledgeEmbed = "";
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
    return btn(label, () => navigate(route("recover", record.document.id, "", record.slot)), "recovery-item", "refresh");
  });
}
function login() {
  if(host){ window.identityClear(); location.reload(); return; }
  if (embedMode) {
    parent.postMessage({ type: "ct-knowledge-login" }, location.origin);
    return;
  }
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
    { class: "panel error-state" },
    node("span", { class: "state-icon", "aria-hidden": "true" }, icon(err.status === 401 ? "users" : "refresh")),
    node("h2", {}, err.status === 401 ? "需要班级身份" : "暂时无法打开"),
    node("p", {}, err.message),
    node(
      "div",
      { class: "actions" },
      btn("重试", openPage, "", "refresh"),
      err.status === 401 ? btn("前往班级登录", login, "primary", "external") : null,
      btn("返回知识广场", () => navigate(route("square")), "", "square"),
    ),
  );
}
function skeletonStory(index) {
  return node(
    "article",
    { class: "story skeleton", "aria-hidden": "true", style: "--i:" + index },
    node("div", { class: "story-cover" }),
    node(
      "div",
      { class: "story-body" },
      node("span", { class: "skeleton-line w-30" }),
      node("span", { class: "skeleton-line w-80 tall" }),
      node("span", { class: "skeleton-line w-95" }),
      node("span", { class: "skeleton-line w-60" }),
      node("span", { class: "skeleton-line w-45 small" }),
    ),
  );
}
function readerSkeleton() {
  return node(
    "div",
    { class: "reader-skeleton", role: "status", "aria-label": "正在载入文章" },
    node("div", { class: "reader-skeleton-cover" }),
    node("div", { class: "reader-skeleton-head" },
      node("span", { class: "skeleton-line w-30" }),
      node("span", { class: "skeleton-line w-75 tall" }),
      node("span", { class: "skeleton-line w-48" }),
    ),
    node("div", { class: "reader-skeleton-lines" },
      node("span", { class: "skeleton-line w-95" }),
      node("span", { class: "skeleton-line w-100" }),
      node("span", { class: "skeleton-line w-88" }),
      node("span", { class: "skeleton-line w-64" }),
    ),
    node("p", { class: "reader-skeleton-label" }, "正在载入文章与互动内容…"),
  );
}
let readingSource;
function card(item, view, covers, hide) {
  const url = route(view === "drafts" ? "edit" : "read", item.id);
  const key = coverId(item.cover);
  const coverBox = node("div", { class: "story-cover" });
  const initial = (item.category || "知识").trim().slice(0, 1);
  coverBox.dataset.category = item.category || "知识";
  coverBox.append(
    node(
      "span",
      { class: "cover-fallback", "aria-hidden": "true" },
      node("b", {}, initial),
      node("small", {}, item.category || "知识"),
    ),
  );
  const author = typeof item.author === "object" ? item.author?.name : item.author;
  const story = node(
    "article",
    { class: "story clickable" },
    coverBox,
    node(
      "div",
      { class: "story-body" },
      node(
        "div",
        { class: "card-top" },
        item.category ? node("span", { class: "card-cat" }, item.category) : null,
        item.collection ? node("span", { class: "card-collection" }, item.collection) : null,
        item.interactive ? node("span", { class: "card-badge" }, icon("bolt"), "互动") : null,
      ),
      node("h2", {}, node("a", { href: url, "data-nav": true }, item.title || "无标题")),
      item.reason ? node("div", { class: "discovery-reason" }, icon("bookOpen"), item.reason,
        hide ? btn("减少推荐", () => hide(item), "quiet") : null) : null,
      item.summary ? node("p", { class: "card-summary" }, item.summary) : null,
      node(
        "div",
        { class: "card-meta" },
        author ? node("span", { class: "avatar", "aria-hidden": "true" }, String(author).slice(0, 1)) : null,
        author ? node("span", { class: "card-author" }, author) : null,
        author && dateLabel(item.publishedAt || item.updatedAt) ? node("span", { class: "dot", "aria-hidden": "true" }) : null,
        node("span", {}, dateLabel(item.publishedAt || item.updatedAt)),
        item.progress>0 ? node("small",{},item.progress>=.99?"已读完":"已读 "+Math.round(item.progress*100)+"%"):null,
        view === "drafts" && item.status
          ? node("span", { class: "card-status" }, statusLabels[item.status] || item.status)
          : null,
      ),
    ),
  );
  if (key) {
    const image = node("img", { class: "cover", alt: "", loading: "lazy" });
    const assets = articleAssets(item.id);
    let observer;
    const load = () => {
      observer?.disconnect();
      assets
        .resolveAsset(key)
        .then((src) => {
          image.src = src;
          coverBox.classList.add("has-cover");
          coverBox.append(image);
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
  story.dataset.article = item.id;
  if (item.progress > 0) {
    const bar = node("progress", {class:"story-progress", max:1, value:item.progress, "aria-label":"阅读进度"});
    story.querySelector(".story-body").append(bar);
  }
  story.addEventListener("click", (event) => {
    if (!event.target.closest("button,input,select,textarea") && !event.ctrlKey && !event.metaKey && view !== "drafts")
      readingSource = {id:item.id, rect:story.getBoundingClientRect()};
    if (event.target.closest("a,button,input,select,textarea")) return;
    if (window.getSelection()?.toString()) return;
    navigate(url);
  });
  return story;
}
async function plaza(ctx, studio = false) {
  const title = studio ? "创作工作台" : "知识广场";
  const eyebrow = studio ? "作者空间" : "班级知识库";
  const lede = studio
    ? "继续编辑本机草稿或云端草稿，也可以从 Markdown、KMD 或 AI 对话开始一篇新文章。"
    : "按学科、专栏或标签找文章，也可以从推荐和阅读记录继续学习。";
  const header = node(
    "div",
    { class: "page-head" },
    node(
      "div",
      { class: "page-head-copy" },
      node("p", { class: "eyebrow" }, icon(studio ? "pen" : "bookOpen"), eyebrow),
      node("h1", {}, title),
      node("p", { class: "lede" }, lede),
    ),
    ctx.me?.canCreate && studio
      ? node(
          "div",
          { class: "hero-actions" },
          studio
            ? btn(
                "AI 格式规范",
                async () => {
                  const { downloadAiSpec } = await import("./authoring.js");
                  downloadAiSpec();
                },
                "",
                "file",
              )
            : null,
          studio ? btn("导入 ChatGPT 分享", () => navigate(route("import")), "", "sparkles") : null,
          btn("新建文章", () => navigate(route("new")), "primary", "plus"),
        )
      : null,
  );
  const search = node("input", {
    class: "search",
    type: "search",
    placeholder: studio ? "搜索草稿标题、正文或标签" : "搜索标题、正文、作者或专栏",
    "aria-label": "搜索知识",
  });
  const category = select([["", "全部学科"]]),
    collection = select([["", "全部专栏"]]),
    tag = node("input", { type: "search", placeholder: "标签", "aria-label": "标签" });
  category.setAttribute("aria-label", "学科");
  collection.setAttribute("aria-label", "专栏");
  const list = node("div", { class: "articles" }),
    state = node("p", { role: "status", class: "result-count" }),
    tabs = node("div", { class: "tabs", role: "group", "aria-label": "内容排序与筛选" }),
    local = node("div", { class: "recovery-zone" }),
    pages = node("div", { class: "pager" });
  const reset = btn(
    "重置筛选",
    () => {
      search.value = "";
      tag.value = "";
      category.value = "";
      collection.value = "";
      start();
    },
    "quiet reset-filters",
    "close",
  );
  reset.hidden = true;
  const filterForm = node(
    "form",
    {
      class: "filter-bar",
      role: "search",
      onsubmit: (e) => {
        e.preventDefault();
        start();
      },
    },
    node("div", { class: "search-wrap" }, icon("search"), search),
    node("div", { class: "filter-selects" }, category, collection, node("div", { class: "tag-wrap" }, icon("tag"), tag)),
    node("div", { class: "filter-actions" }, reset, node("button", { class: "primary", type: "submit" }, icon("search"), "搜索")),
  );
  const feedback = node("div", { class: "discovery-feedback", role: "status" });
  if (!studio && ctx.me?.feedEnabled) {
    const member = await import("./member.js");
    if (!ctx.alive()) return;
    header.append(node("div",{class:"hero-actions"},btn("阅读偏好",()=>member.interests(start)),btn("实验记录",()=>navigate(route("notes")))));
  }
  main.replaceChildren(header, filterForm, tabs, local, feedback, state, list, pages);
  const cursors = new Map();
  async function hide(item) {
    await api("/articles/"+encodeURIComponent(item.id)+"/dismiss","PUT",{enabled:true});
    if (!ctx.alive()) return;
    feedback.replaceChildren("已减少推荐《"+item.title+"》",btn("撤销",async()=>{
      await api("/articles/"+encodeURIComponent(item.id)+"/dismiss","PUT",{enabled:false});
      feedback.replaceChildren(); start();
    }));
    start();
  }
  const saved = !studio && ctx.name!=="history" ? plazaState : null;
  if(saved) {
    search.value=saved.q;tag.value=saved.tag;
    for(const [el,v] of [[category,saved.category],[collection,saved.collection]]) if(v)el.add(new Option(v,v,true,true));
    for(const [k,v] of saved.cursors)cursors.set(k,v);
  }
  let offset = saved?.offset || 0,
    seq = 0,
    view = saved?.view || (studio ? "drafts" : ctx.name === "history" ? "history" : ctx.me?.feedEnabled ? "for_you" : "latest"),
    delay,
    covers = [];
  const views = studio
    ? [["drafts", "我的草稿"]]
    : [
        ...(ctx.me?.feedEnabled ? [["for_you", "为你推荐"]] : []),
        ["latest", "最新发布"],
        ["recommended", "编辑精选"],
        ["popular", "热门"],
        ["recent", "最近更新"],
        ...(ctx.me
          ? [
              ["bookmarks", "收藏"],
              ["history", "最近阅读"],
            ]
          : []),
      ];
  if(!views.some(([key])=>key===view))view="latest";
  for (const [v, label] of views) {
    const b = btn(label, () => {
      view = v;
      start();
    }, "tab");
    b.dataset.view = v;
    b.setAttribute("aria-pressed", "false");
    tabs.append(b);
  }
  if (views.length === 1) tabs.classList.add("single");
  let restoreY=saved?.y||0;
  const activeFilters = () =>
    Boolean(search.value.trim() || tag.value.trim() || category.value || collection.value);
  function start() {
    restoreY=0;
    offset = 0;
    cursors.clear();
    void load();
  }
  async function load() {
    covers.forEach((stop) => stop());
    covers = [];
    if(!ctx.alive())return;
    const thisSeq = ++seq;
    tabs
      .querySelectorAll("button")
      .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
    reset.hidden = !activeFilters();
    state.textContent = "正在读取…";
    list.setAttribute("aria-busy", "true");
    list.replaceChildren(...Array.from({ length: 6 }, (_, i) => skeletonStory(i)));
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
      const ranked = view === "for_you";
      if (ranked && cursors.get(offset)) qs.set("cursor",cursors.get(offset));
      const data = await api((ranked ? "/feed?" : "/articles?") + qs);
      if (!ctx.alive() || thisSeq !== seq) return;
      list.removeAttribute("aria-busy");
      if (ranked) cursors.set(offset+24,data.nextCursor);
      list.replaceChildren(...data.items.map((i) => card(i, view, covers, ranked ? hide : null)));
      if (!studio && (restoreY || readingSource)) {
        const y=restoreY, source=readingSource;
        restoreY=0;
        readingSource=null;
        requestAnimationFrame(()=>{
          if(!ctx.alive() || seq!==thisSeq)return;
          const item=[...list.querySelectorAll(".story")].find(el=>el.dataset.article===source?.id);
          window.scrollTo({top:item ? window.scrollY+item.getBoundingClientRect().top-source.rect.top : y,behavior:"instant"});
          item?.querySelector("a")?.focus({preventScroll:true});
          if(item && !matchMedia("(prefers-reduced-motion: reduce)").matches)
            item.animate([{opacity:.65,transform:"scale(.985)"},{opacity:1,transform:"none"}],180);
        });
      }
      state.textContent = data.total
        ? studio
          ? "共 " + data.total + " 份草稿"
          : "共 " + data.total + " 篇文章"
        : "";
      state.classList.toggle("has-results", Boolean(data.total));
      if (!data.items.length) {
        list.replaceChildren();
        list.append(
          node(
            "div",
            { class: "empty-state" },
            node("span", { class: "state-icon", "aria-hidden": "true" }, icon(studio ? "pen" : "search")),
            node("h2", {}, activeFilters() ? (studio ? "没有符合条件的草稿" : "没有找到相关文章") : studio ? "还没有草稿" : "这里还很安静"),
            node(
              "p",
              {},
              activeFilters()
                ? "换个关键词或清除筛选条件再试一次。"
                : studio
                  ? "新建一篇文章，或把 AI 生成的 KMD / Markdown 粘贴进来。"
                  : "等第一篇班级知识发布后，它会出现在这里。",
            ),
            node(
              "div",
              { class: "actions" },
              activeFilters() ? btn("清除筛选", () => reset.click(), "", "close") : null,
              !activeFilters() && studio && ctx.me?.canCreate ? btn("开始写第一篇", () => navigate(route("new")), "primary", "plus") : null,
            ),
          ),
        );
      }
      if (offset > 0)
        pages.append(
          btn(
            "上一页",
            () => {
              offset -= 24;
              load();
            },
            "",
            "arrowLeft",
          ),
        );
      if (ranked ? data.nextCursor : offset + 24 < data.total)
        pages.append(
          btn(
            "下一页",
            () => {
              offset += 24;
              load();
            },
            "",
            "arrowRight",
          ),
        );
    } catch (e) {
      if (ctx.alive() && thisSeq === seq) {
        list.removeAttribute("aria-busy");
        state.textContent = "";
        list.replaceChildren(errorPanel(e));
        if(view==="for_you" && e.status===404){ view="latest";start(); }
        else if(e.code==="feed_expired" && offset){feedback.textContent="推荐已更新，已回到第一页";start();}
      }
    }
  }
  let filterDelay;
  for (const el of [category, collection])
    el.onchange = () => {
      reset.hidden = !activeFilters();
      clearTimeout(filterDelay);
      filterDelay = setTimeout(start, 80);
    };
  for (const el of [search, tag])
    el.oninput = () => {
      reset.hidden = !activeFilters();
      clearTimeout(delay);
      delay = setTimeout(start, 260);
    };
  for (const [kind, el] of [
    ["categories", category],
    ["collections", collection],
  ]) {
    api("/catalog/" + kind)
      .then(({ items }) => {
        if (ctx.alive()) for (const it of items) if(![...el.options].some(o=>o.value===it.name))el.append(node("option", { value: it.name }, it.name));
      })
      .catch(() => {});
  }
  if (ctx.name === "preferences" && ctx.me?.feedEnabled) (await import("./member.js")).interests(start).catch(e=>toast(e.message));
  if (!studio && ctx.me?.feedEnabled && ctx.name !== "history") {
    api("/articles?view=history&limit=4").then(({items})=>{
      const last=items.find(v=>v.progress<.99);
      if(ctx.alive() && last)local.append(node("a",{class:"continue-reading",href:route("read",last.id),"data-nav":true},
        node("span",{},icon("bookOpen"),"继续上次学习"),node("strong",{},last.title),
        node("small",{},"已读 "+Math.round(last.progress*100)+"%")));
    }).catch(()=>{});
  }
  if (studio) {
    const records = await recoverAll();
    if (ctx.alive() && records.length) {
      local.append(
        node(
          "section",
          { class: "recovery-panel" },
          node(
            "div",
            { class: "recovery-head" },
            node("span", { class: "recovery-icon", "aria-hidden": "true" }, icon("save")),
            node("div", {}, node("h2", {}, "本机待恢复"), node("p", {}, "这些草稿加密保存在本机，选择后可继续编辑。")),
            node("span", { class: "count-pill" }, records.length + " 份"),
          ),
          node("div", { class: "recovery-list" }, recoveryChoices(records)),
        ),
      );
    }
  }
  const dispose = () => {
    if(!studio)plazaState={q:search.value,category:category.value,collection:collection.value,tag:tag.value,view,offset,cursors:[...cursors],y:window.scrollY};
    clearTimeout(delay);
    clearTimeout(filterDelay);
    seq++;
    covers.forEach((stop) => stop());
  };
  if(ctx.alive()) cleanup=dispose;
  await load();
  return ctx.alive() ? dispose : null;
}
let active=!host, lastRoute="", plazaState=null;
const title=document.title;
async function openPage(to, replace = false) {
  if(!active)return;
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
  if (typeof to === "string") history[replace ? "replaceState" : "pushState"](host?{zqTab:"knowledge",knowledge:true}:{}, "", host?target(to):to);
  lastRoute=location.href;
  const generation = ++serial;
  cleanup();
  cleanup = () => {};
  root.querySelectorAll("dialog").forEach((d) => d.close());
  const u = current(),
    hash = u.hash.slice(1),
    aid = u.searchParams.get("article"),
    share = u.searchParams.get("share") || "";
  const name = hash || (aid ? "read" : "square"),
    alive = () => generation === serial;
  (host||document.body).dataset.page = name;
  window.scrollTo(0, 0);
  main.replaceChildren(name === "read" ? readerSkeleton() : node("p", { class: "loading-state", role: "status" }, "正在读取…"));
  try {
    await waitSession();
    let articlePromise = null;
    if (name === "read" && aid && (identity()?.token || share)) {
      // Article access and /me can run together; the reader only needs the resolved entry.
      articlePromise = loadArticle(aid, share);
      articlePromise.catch(() => {});
    }
    let me = null,
      offline = false;
    if (identity()?.token) {
      try {
        if (!activeToken()) throw Object.assign(Error("班级身份已失效，请重新登录。"), { status: 401 });
        me = await api("/me");
      } catch (e) {
        if (e.status === 401) {
          if (!aid || !share) throw e;
          articlePromise = loadArticle(aid, share);
          articlePromise.catch(() => {});
        } else if (e instanceof TypeError || e.status >= 500) {
          const local = consoleMode ? await recoverAll() : [];
          if (!alive()) return;
          if (!local.length) throw e;
          if (name === "recover" && local.some((r) => r.document.id === aid)) {
            offline = true;
            me = { canCreate: true, isAdmin: false };
          } else {
            main.replaceChildren(
              node("p", { class: "eyebrow" }, icon("save"), "本机草稿"),
              node("h1", {}, "暂时无法连接班级服务"),
              node(
                "p",
                { class: "lede" },
                "可以继续编辑此身份加密保存的草稿，联网后再核验权限和修订。",
              ),
              node("div", { class: "recovery-list" }, recoveryChoices(local)),
              btn("重试连接", openPage, "primary", "refresh"),
            );
            return;
          }
        } else throw e;
      }
    }
    if (!alive()) return;
    if (consoleMode && me?.canCreate) {
      const nav = document.querySelector("header nav");
      for (const [section,label] of [["studio","创作工作台"],["admin","内容管理"]])
        if (!nav.querySelector('a[href="#'+section+'"]') && (section !== "admin" || me.isAdmin)) nav.append(node("a",{href:"#"+section},label));
    }
    if(!host)for (const a of document.querySelectorAll("nav a")) {
      if (a.hash === "#studio" || a.hash === "#admin") a.hidden = !(consoleMode && me?.canCreate && (a.hash !== "#admin" || me?.isAdmin));
      a.removeAttribute("aria-current");
      const target =
        name === "read" ? "square" : ["edit", "new", "import", "recover"].includes(name) ? "studio" : name;
      if (a.hash === "#" + target) a.setAttribute("aria-current", "page");
    }
    const pageTitles = {
      edit: "编辑文章",
      new: "新建文章",
      import: "导入文章",
      recover: "恢复草稿",
      studio: "创作工作台",
      admin: "内容管理",
      read: "阅读",
    };
    document.title = (pageTitles[name] || "知识广场") + " · 知识工坊";
    const ctx = { me, lab:u.searchParams.get("lab"), origin: readingSource?.id===aid ? readingSource.rect : null, block:u.searchParams.get("block"), alive, navigate, aid, share, login, name, offline, article: articlePromise, slot: u.searchParams.get("slot") };
    let close;
    if (name === "read" && aid) {
      if (!me && !share) throw Object.assign(Error("登录后会继续打开这篇文章。"), { status: 401 });
      close = await (await import("./reader.js")).reader(ctx);
    } else if (["studio", "edit", "new", "import", "recover", "admin"].includes(name)) {
      if (!me) throw Object.assign(Error("请先登录班级工具站。"), { status: 401 });
      if (!consoleMode || !me.canCreate || (name === "admin" && !me.isAdmin)) { navigate(route("square"), true); return; }
      if (name === "studio") close = await plaza(ctx, true);
      else if (name === "admin") close = await (await import("./admin.js")).admin(ctx);
      else close = await (await import("./editor.js")).editor(ctx);
    } else if (name === "notes" && me) await (await import("./member.js")).personalNotes(main, alive);
    else close = await plaza(ctx);
    if (alive()) cleanup = close || (() => {});
    else close?.();
  } catch (e) {
    if (alive()) main.replaceChildren(errorPanel(e));
  }
}
root.addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if (a.classList.contains("skip") && a.hash === "#main") {
    e.preventDefault();
    main.focus();
    main.scrollIntoView();
  } else if (a.closest("header nav") || a.classList.contains("brand")) {
    e.preventDefault();
    navigate(route(a.hash.slice(1) || "square"));
  } else if (host && /^https?:$/.test(a.protocol) && (a.origin===location.origin||a.origin==="https://tool.furina.fun") &&
    (a.pathname==="/knowledge/" || (a.pathname==="/"&&/^#tab=knowledge(?:&|$)/.test(a.hash)))) {
    if(a.classList.contains("toc-link"))return;
    e.preventDefault(); navigate(target(a.href));
  } else if (a.hasAttribute("data-nav")) {
    e.preventDefault();
    navigate(a.href);
  }
});
if(!host)window.addEventListener("popstate",openPage);
else window.addEventListener("hashchange",()=>{if(active&&location.hash.startsWith("#tab=knowledge"))enter();});
window.addEventListener("knowledge-access-changed", () => {
  if(!active)return;plazaState=null;
  navigation++;
  serial++;
  cleanup();
  cleanup = () => {};
  main.replaceChildren();
  void openPage();
});
window.addEventListener("pageshow", (e) => {
  if(e.persisted && (!host || host.closest("section").classList.contains("on"))) {active=true;void openPage();}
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
let observer;
export function enter(){
  if(active && lastRoute===location.href)return;
  active=true;
  syncHost();
  if(!observer){
    observer=new MutationObserver(syncHost);
    observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-appearance"]});
    window.addEventListener("resize",syncHost);
  }
  try{
    const pending=sessionStorage.getItem("knowledge.return");
    sessionStorage.removeItem("knowledge.return");
    if(pending && location.hash==="#tab=knowledge"){
      const url=new URL(pending,location.origin);
      if(url.origin===location.origin&&url.pathname==="/knowledge/")history.replaceState(history.state,"",target(url));
    }
  }catch{}
  void openPage();
}
export function leave(reset=false){
  if(active){
    active=false; ++serial; ++navigation;
    cleanup();cleanup=()=>{};main.replaceChildren();
    for(const dialog of root.querySelectorAll("dialog"))dialog.close();
    root.querySelector("#toast").hidden=true;
    observer?.disconnect();observer=null;
    window.removeEventListener("resize",syncHost);
    document.title=title;
  }
  if(reset)plazaState=null;
}
if(!host){
const header = document.querySelector("header");
function syncHeader() {
  document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
}
if ("ResizeObserver" in window) new ResizeObserver(syncHeader).observe(header);
window.addEventListener("resize", syncHeader);
syncHeader();
if(location.hostname==="tool.furina.fun" && !nativeMode && !consoleMode && !embedMode &&
   !new URL(location.href).searchParams.has("console") &&
   (identity()?.token || !new URL(location.href).searchParams.get("share"))) location.replace("/"+target(location.href));
else void openPage();
if (!nativeMode && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./service-worker.js", { scope: "./" }).catch(() => {});
}
