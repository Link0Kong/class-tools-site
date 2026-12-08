import { main, node, btn, dialog, toast, copy, route, dateLabel, safeLink, icon } from "./ui.js";
import { api, articlePath, loadArticle, forgetReading } from "./session.js";
import { articleAssets, coverId } from "./assets.js";
import { renderDocument } from "./core/index.js";

const scaleKey = "ct.knowledge.readerScale";
function readingMinutes(doc) {
  let chars = 0;
  for (const block of doc.blocks || []) {
    if (typeof block.props?.source === "string") chars += block.props.source.length;
    else chars += 180;
  }
  return Math.max(1, Math.round(chars / 320));
}
export async function reader(ctx) {
  const { aid, me, share, alive, navigate } = ctx;
  const args = share ? "?share=" + encodeURIComponent(share) : "";
  const endpoint = (suffix) => articlePath(aid, suffix) + args;
  let response = await loadArticle(aid, share);
  if (!alive()) return;
  const doc = response.document,
    assets = articleAssets(aid, share);
  document.title = (doc.title || "阅读") + " · 知识工坊";
  const body = node("div", { class: "reading-text" }),
    actions = node("div", { class: "reading-actions" }),
    feedback = node("section", { class: "reader-discuss" });
  const refs = node("div", { class: "sources" }),
    author = typeof doc.author === "object" ? doc.author?.name : doc.author;
  const reading = readingMinutes(doc);
  const interactive = (doc.blocks || []).some((block) =>
    ["function", "geometry", "interactive", "controls", "animation", "steps", "quiz", "code-trace"].includes(block.type),
  );
  const chips = [];
  const seenChips = new Set();
  const addChip = (kind, text, iconName) => {
    if (!text || seenChips.has(text)) return;
    seenChips.add(text);
    chips.push(node("span", { class: "paper-chip " + kind }, icon(iconName), text));
  };
  addChip("", doc.category, "book");
  addChip("muted", doc.collection, "layers");
  if (Array.isArray(doc.tags)) for (const tag of doc.tags.slice(0, 3)) addChip("muted", tag, "tag");
  if (interactive) chips.push(node("span", { class: "paper-chip accent" }, icon("bolt"), "含互动内容"));
  const kicker = node("div", { class: "paper-kicker" }, chips);
  const paperHead = node(
    "div",
    { class: "paper-head" },
    kicker,
    node("h1", {}, doc.title),
    node(
      "p",
      { class: "byline" },
      node("span", { class: "avatar", "aria-hidden": "true" }, String(author || "知").slice(0, 1)),
      node("span", {}, author || "班级作者"),
      node("span", { class: "dot", "aria-hidden": "true" }),
      node("span", {}, dateLabel(response.publishedAt)),
      node("span", { class: "dot", "aria-hidden": "true" }),
      node("span", {}, "第 " + response.version + " 版"),
      node("span", { class: "dot", "aria-hidden": "true" }),
      node("span", {}, "约 " + reading + " 分钟"),
    ),
    doc.summary ? node("p", { class: "paper-summary" }, doc.summary) : null,
  );
  const paper = node("article", { class: "paper" }, paperHead, body, refs);
  if (coverId(doc.cover)) {
    assets
      .resolveAsset(coverId(doc.cover))
      .then((u) => {
        if (!alive()) return;
        paper.prepend(
          node(
            "figure",
            { class: "paper-cover" },
            node("img", { src: u, alt: doc.title, loading: "eager" }),
          ),
        );
      })
      .catch(() => {});
  }
  if (doc.references?.length) {
    refs.append(
      node("h2", {}, "来源与参考资料"),
      node(
        "ul",
        {},
        doc.references.map((r) => {
          const name = typeof r === "string" ? r : r.title || r.label || r.url;
          const href = safeLink(typeof r === "string" ? r : r.url);
          return node("li", {}, href ? node("a", { href, target: "_blank", rel: "noopener noreferrer" }, name) : name || "");
        }),
      ),
    );
  }
  const progress = node("progress", {
    class: "reading-progress",
    max: "1",
    value: "0",
    "aria-label": "阅读进度",
  });
  const rail = node("aside", { class: "reader-rail", "aria-label": "文章导航" });
  const readerMain = node("div", { class: "reader-main" }, paper, feedback);
  const layout = node("div", { class: "reader-layout" }, rail, readerMain);
  main.replaceChildren(progress, actions, layout);
  async function authorizeExport(format = "json") {
    const path = articlePath(aid, "/export") + "?" + new URLSearchParams({ format, ...(share ? { share } : {}) });
    const latest = await api(path);
    if (!alive() || latest.version !== response.version) throw Error("文章已更新，请重新打开后导出。");
    return latest.document;
  }
  const stop = renderDocument(body, doc, {
    resolveAsset: assets.resolveAsset,
    authorizeExport: () => authorizeExport("component"),
    theme: document.documentElement.dataset.theme,
  });
  function toggleEngage(kind, key, on, off) {
    return async () => {
      const value = !response[key];
      await api(endpoint("/" + kind), "PUT", { enabled: value });
      response[key] = value;
      toast(value ? on : off);
    };
  }
  function outline() {
    const headings = stop.headings();
    const list = node("div", { class: "outline-list" }),
      pages = node("div", { class: "pager" });
    const d = dialog("文章目录", list, pages);
    let page = 0;
    function display() {
      const visible = headings.slice(page * 80, (page + 1) * 80);
      list.replaceChildren(
        ...visible.map((h) => {
          const control = btn(h.title, () => {
            d.close();
            if (!stop.goToHeading(h)) toast("该分节已不可用，请重新打开文章。");
          }, "outline-link");
          control.style.paddingInlineStart = 0.75 + Math.max(0, h.level - 1) * 0.85 + "em";
          return control;
        }),
      );
      if (!headings.length) list.append(node("p", { class: "muted" }, "正文暂无分节标题。"));
      pages.replaceChildren();
      if (page > 0)
        pages.append(
          btn("上一页", () => {
            page--;
            display();
          }, "", "arrowLeft"),
        );
      if ((page + 1) * 80 < headings.length)
        pages.append(
          btn("下一页", () => {
            page++;
            display();
          }, "", "arrowRight"),
        );
    }
    display();
  }
  const headings = stop.headings();
  const toc = node("nav", { class: "rail-toc", "aria-label": "文章目录" });
  for (const [index, heading] of headings.slice(0, 60).entries()) {
    const link = node(
      "a",
      {
        href: "#" + heading.slug,
        class: "toc-link level-" + heading.level,
        style: "padding-inline-start:" + (Math.max(0, heading.level - 1) * 0.8 + 0.65) + "em",
        onclick: (e) => {
          e.preventDefault();
          if (!stop.goToHeading(heading)) toast("该分节已不可用，请重新打开文章。");
        },
      },
      heading.title,
    );
    link.dataset.index = String(index);
    toc.append(link);
  }
  if (headings.length > 60) toc.append(node("p", { class: "rail-note" }, "另有 " + (headings.length - 60) + " 个小节，可通过「目录」查看。"));
  if (!headings.length) toc.append(node("p", { class: "rail-note" }, "本文没有分节标题。"));
  rail.append(
    node(
      "div",
      { class: "rail-card rail-toc-card" },
      node(
        "p",
        { class: "rail-label" },
        icon("outline"),
        "本文目录",
        headings.length ? node("span", { class: "rail-count" }, headings.length + " 节") : null,
      ),
      toc,
    ),
    node(
      "div",
      { class: "rail-card rail-meta-card" },
      node("p", { class: "rail-label" }, icon("file"), "文章信息"),
      node("dl", { class: "rail-meta" }, node("dt", {}, "作者"), node("dd", {}, author || "班级作者"), node("dt", {}, "版本"), node("dd", {}, "第 " + response.version + " 版"), node("dt", {}, "篇幅"), node("dd", {}, "约 " + reading + " 分钟"), node("dt", {}, "分类"), node("dd", {}, [doc.category, doc.collection].filter(Boolean).join(" · ") || "未分类")),
    ),
  );
  let storedScale = 1;
  try {
    storedScale = Number(localStorage.getItem(scaleKey)) || 1;
  } catch {}
  let scale = Math.min(1.8, Math.max(0.9, storedScale));
  function applyScale(next) {
    scale = Math.min(1.8, Math.max(0.9, Math.round(next * 10) / 10));
    paper.style.setProperty("--reader-scale", scale);
    paper.dataset.scale = scale.toFixed(1);
    try {
      localStorage.setItem(scaleKey, String(scale));
    } catch {}
  }
  applyScale(scale);
  const initialProgress = Number(response.progress || 0);
  const backButton = btn("知识广场", () => navigate(route("square")), "ghost reader-back", "arrowLeft");
  backButton.setAttribute("aria-label", "返回知识广场");
  backButton.title = "返回知识广场";
  const shareButton = btn(
    "分享",
    async () => {
      const fresh = await api(endpoint(""));
      if (!alive()) return;
      const module = await import("./export.js");
      await module.shareArticle(fresh, { assets, authorizeExport });
    },
    "share-action",
    "share",
  );
  shareButton.title = "一键生成链接、多图或 PDF 分享";
  const actionsMain = node(
    "div",
    { class: "reader-actions-main" },
    backButton,
    btn("目录", outline, "", "outline"),
    node("span", { class: "reader-divider", "aria-hidden": "true" }),
    shareButton,
    node(
      "span",
      { class: "reader-hint", "aria-hidden": "true" },
      node("span", { class: "hint-desktop" }, "右键或 Shift+F10 更多"),
      node("span", { class: "hint-mobile" }, "长按更多"),
    ),
  );
  actions.append(actionsMain);

  let menuEl = null;
  function closeMenu(returnFocus = false) {
    if (!menuEl) return;
    const restore = menuEl._restore;
    menuEl.remove();
    menuEl = null;
    if (returnFocus && restore?.isConnected) restore.focus();
  }
  function menuItem(menu, label, iconName, action) {
    const control = btn(
      label,
      async () => {
        closeMenu(true);
        await action();
      },
      "context-menu-item",
      iconName,
    );
    control.setAttribute("role", "menuitem");
    menu.append(control);
  }
  function menuSeparator(menu) {
    menu.append(node("div", { class: "context-menu-sep", role: "separator" }));
  }
  function currentLink() {
    const url = new URL(location.href);
    url.hash = "";
    return url.href;
  }
  function openMenu(x, y) {
    closeMenu();
    const menu = node("div", {
      class: "context-menu",
      role: "menu",
      "aria-label": "阅读操作",
      tabindex: "-1",
    });
    menu._restore = document.activeElement;
    menu.append(node("p", { class: "context-menu-head" }, icon("menu"), "阅读操作"));
    const selection = window.getSelection()?.toString().trim();
    if (selection) menuItem(menu, "复制选中文本", "copy", () => copy(selection));
    if (me) {
      menuItem(menu, response.bookmarked ? "取消收藏" : "收藏", "bookmark", toggleEngage("bookmark", "bookmarked", "已收藏", "已取消收藏"));
      menuItem(menu, response.liked ? "取消点赞" : "点赞", "heart", toggleEngage("like", "liked", "已点赞", "已取消点赞"));
      menuSeparator(menu);
    }
    menuItem(menu, "增大字号", "plus", () => applyScale(scale + 0.1));
    menuItem(menu, "减小字号", "minus", () => applyScale(scale - 0.1));
    menuItem(menu, "导出", "download", async () => {
      const mod = await import("./export.js");
      mod.exportDialog({ authorizeExport, assets });
    });
    if (initialProgress > 0 && initialProgress < 0.99)
      menuItem(menu, "继续上次阅读", "bookOpen", () =>
        window.scrollTo({
          top: initialProgress * (document.documentElement.scrollHeight - innerHeight),
          behavior: "smooth",
        }),
      );
    if (response.canEdit)
      menuItem(menu, "编辑草稿", "pen", () => navigate(route("edit", aid)));
    if (scrollY > 0)
      menuItem(menu, "回到顶部", "arrowUp", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    menuItem(menu, "复制链接", "copy", () => copy(currentLink()));
    document.body.append(menu);
    const rect = menu.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(x, innerWidth - rect.width - 8)) + "px";
    menu.style.top = Math.max(8, Math.min(y, innerHeight - rect.height - 8)) + "px";
    menuEl = menu;
    menu.addEventListener("keydown", (event) => {
      const items = [...menu.querySelectorAll('[role="menuitem"]')];
      const index = items.indexOf(document.activeElement);
      if (event.key === "ArrowDown") {
        event.preventDefault();
        items[(index + 1) % items.length]?.focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        items[(index - 1 + items.length) % items.length]?.focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        items[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        items.at(-1)?.focus();
      } else if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
      } else if (event.key === "Tab") {
        closeMenu(true);
      }
    });
    requestAnimationFrame(() => menu.querySelector('[role="menuitem"]')?.focus());
  }
  function outsideMenu(event) {
    if (menuEl && !menuEl.contains(event.target)) closeMenu();
  }
  function onContextMenu(event) {
    if (event.target.closest("button, input, select, textarea, summary, a, label, iframe")) return;
    event.preventDefault();
    clearPress();
    openMenu(event.clientX, event.clientY);
  }
  let pressTimer = null,
    pressOrigin = null,
    suppressClick = false;
  function clearPress() {
    clearTimeout(pressTimer);
    pressTimer = null;
    pressOrigin = null;
  }
  function suppressNextClick(event) {
    if (!suppressClick) return;
    suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  }
  function onPointerDown(event) {
    if (event.pointerType !== "touch" || event.target.closest("button, input, select, textarea, summary, a, label, iframe"))
      return;
    pressOrigin = { x: event.clientX, y: event.clientY };
    pressTimer = setTimeout(() => {
      pressTimer = null;
      if (pressOrigin) {
        suppressClick = true;
        setTimeout(() => {
          suppressClick = false;
        }, 900);
        openMenu(pressOrigin.x, pressOrigin.y);
      }
    }, 520);
  }
  function onPointerMove(event) {
    if (!pressOrigin) return;
    if (Math.abs(event.clientX - pressOrigin.x) > 10 || Math.abs(event.clientY - pressOrigin.y) > 10)
      clearPress();
  }
  function onKeyboardMenu(event) {
    if (!(event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))) return;
    if (document.querySelector("dialog[open]") || event.target.closest("input, textarea, select, [contenteditable]"))
      return;
    const rect = paper.getBoundingClientRect();
    event.preventDefault();
    openMenu(Math.max(12, rect.left + 48), Math.max(12, Math.min(innerHeight - 260, rect.top + 96)));
  }
  function closeOnScroll() {
    closeMenu();
  }
  function closeOnResize() {
    closeMenu();
  }
  document.addEventListener("pointerdown", outsideMenu, true);
  window.addEventListener("scroll", closeOnScroll, { passive: true });
  window.addEventListener("resize", closeOnResize);
  window.addEventListener("keydown", onKeyboardMenu);
  readerMain.addEventListener("contextmenu", onContextMenu);
  readerMain.addEventListener("pointerdown", onPointerDown);
  readerMain.addEventListener("pointermove", onPointerMove);
  readerMain.addEventListener("pointerup", clearPress);
  readerMain.addEventListener("pointercancel", clearPress);
  readerMain.addEventListener("click", suppressNextClick, true);
  async function comments() {
    const result = await api(endpoint("/comments"));
    if (!alive()) return;
    const input = node("textarea", {
      rows: 3,
      maxlength: 2000,
      placeholder: "写下评论或指出需要更正的内容",
      "aria-label": "评论或纠错内容",
    });
    const send = async (kind) => {
      if (!input.value.trim()) throw Error("请填写内容");
      await api(endpoint("/" + kind), "POST", { text: input.value.trim() });
      toast(kind === "comments" ? "评论已提交" : "纠错已提交");
      await comments();
    };
    feedback.replaceChildren(
      node(
        "div",
        { class: "discuss-head" },
        node("h2", {}, "讨论与纠错"),
        node("span", { class: "count-pill" }, result.items.length + " 条"),
      ),
      ...result.items.map((c) =>
        node(
          "div",
          { class: "comment" },
          node("span", { class: "avatar", "aria-hidden": "true" }, String(c.author || "读").slice(0, 1)),
          node(
            "div",
            { class: "comment-body" },
            node("div", { class: "comment-meta" }, node("b", {}, c.author)),
            node("p", {}, c.text),
          ),
        ),
      ),
      node(
        "div",
        { class: "comment-form" },
        input,
        node(
          "div",
          { class: "actions" },
          btn("发表评论", () => send("comments"), "primary", "comment"),
          btn("提交纠错", () => send("corrections"), "", "check"),
        ),
      ),
    );
  }
  if (me)
    comments().catch((e) => {
      if (alive())
        feedback.replaceChildren(
          node("div", { class: "discuss-head" }, node("h2", {}, "讨论与纠错")),
          node("p", { class: "err" }, e.message),
          btn("重试评论", comments, "", "refresh"),
        );
    });
  let last = initialProgress,
    readTimer,
    tocFrame = 0,
    closed = false,
    checking = false;  function paintToc() {
    if (!headings.length) return;
    const marks = [...paper.querySelectorAll("h1,h2,h3,h4,h5,h6")];
    let active = null;
    for (const mark of marks) if (mark.getBoundingClientRect().top < 180) active = mark.textContent.trim();
    if (!active) return;
    const current = [...toc.querySelectorAll(".toc-link")].find((a) => a.textContent.trim() === active);
    for (const link of toc.querySelectorAll(".toc-link")) {
      const selected = link === current;
      link.classList.toggle("active", selected);
      if (selected) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  const scroll = (event) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const value = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 1;
    progress.value = value;
    if (event && me && Math.abs(value - last) > 0.025) {
      clearTimeout(readTimer);
      readTimer = setTimeout(() => {
        if (alive())
          api(endpoint("/read"), "POST", { progress: value })
            .then(() => (last = value))
            .catch(() => {});
      }, 950);
    }
    if (!tocFrame)
      tocFrame = requestAnimationFrame(() => {
        tocFrame = 0;
        paintToc();
      });
  };
  if (me) {
    api(endpoint("/read"), "POST", { progress: initialProgress }).catch(() => {});
  }
  function dispose() {
    if (closed) return;
    closed = true;
    clearTimeout(readTimer);
    clearInterval(refresh);
    cancelAnimationFrame(tocFrame);
    stop?.();
    assets.dispose();
    closeMenu();
    window.removeEventListener("scroll", scroll);
    window.removeEventListener("scroll", closeOnScroll);
    window.removeEventListener("resize", syncReaderTop);
    window.removeEventListener("resize", closeOnResize);
    window.removeEventListener("keydown", onKeyboardMenu);
    document.removeEventListener("pointerdown", outsideMenu, true);
    document.removeEventListener("visibilitychange", verify);
    window.removeEventListener("online", verify);
    readerMain.removeEventListener("contextmenu", onContextMenu);
    readerMain.removeEventListener("pointerdown", onPointerDown);
    readerMain.removeEventListener("pointermove", onPointerMove);
    readerMain.removeEventListener("pointerup", clearPress);
    readerMain.removeEventListener("pointercancel", clearPress);
    readerMain.removeEventListener("click", suppressNextClick, true);
  }
  async function verify() {
    if (document.hidden || closed || checking || !alive()) return;
    checking = true;
    try {
      const next = await api(endpoint("/access"));
      if (alive() && next.version !== response.version) navigate(route("read", aid, share), true);
    } catch (e) {
      if (alive() && [401, 403, 404, 410].includes(e.status)) {
        forgetReading(aid);
        dispose();
        main.replaceChildren(
          node(
            "div",
            { class: "panel" },
            node("h2", {}, "文章已不可访问"),
            btn("返回知识广场", () => navigate(route("square")), "primary", "square"),
          ),
        );
      }
    } finally {
      checking = false;
    }
  }
  const refresh = setInterval(verify, 45000);
  function syncReaderTop() {
    document.documentElement.style.setProperty("--reader-actions-h", actions.offsetHeight + "px");
  }
  requestAnimationFrame(syncReaderTop);
  window.addEventListener("resize", syncReaderTop);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("online", verify);
  document.addEventListener("visibilitychange", verify);
  scroll();
  return dispose;
}
