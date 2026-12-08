import { main, node, btn, dialog, field, toast, copy, route, dateLabel, safeLink, download, icon } from "./ui.js";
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
function iconAction(label, name, action, extra = "") {
  return node(
    "button",
    {
      type: "button",
      class: "icon-button " + extra,
      "aria-label": label,
      title: label,
      onclick: () => {
        try {
          action();
        } catch (err) {
          toast(err.message || String(err));
        }
      },
    },
    icon(name),
  );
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
  const toTop = node(
    "button",
    {
      type: "button",
      class: "to-top",
      "aria-label": "回到顶部",
      hidden: true,
      onclick: () => window.scrollTo({ top: 0, behavior: "smooth" }),
    },
    icon("arrowUp"),
    node("span", { class: "btn-label" }, "回到顶部"),
  );
  main.replaceChildren(progress, actions, layout, toTop);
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
  function engage(kind, key, off, on) {
    const b = btn(response[key] ? on : off, async () => {
      b.disabled = true;
      try {
        const value = !response[key];
        await api(endpoint("/" + kind), "PUT", { enabled: value });
        response[key] = value;
        b.textContent = value ? on : off;
        b.setAttribute("aria-pressed", String(value));
      } finally {
        b.disabled = false;
      }
    });
    b.setAttribute("aria-pressed", String(response[key]));
    return b;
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
  const scaleLabel = node("output", { class: "reader-scale", "aria-live": "polite" });
  function applyScale(next) {
    scale = Math.min(1.8, Math.max(0.9, Math.round(next * 10) / 10));
    paper.style.setProperty("--reader-scale", scale);
    paper.dataset.scale = scale.toFixed(1);
    scaleLabel.textContent = Math.round(scale * 100) + "%";
    try {
      localStorage.setItem(scaleKey, String(scale));
    } catch {}
  }
  applyScale(scale);
  const meterValue = node("span", { class: "meter-value" }, "0%");
  const meterFill = node("span", { class: "meter-fill" });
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
    node(
      "div",
      { class: "font-controls", role: "group", "aria-label": "字号" },
      iconAction("缩小字号", "minus", () => applyScale(scale - 0.1)),
      btn("字号", () => applyScale(scale >= 1.6 ? 1 : scale + 0.2)),
      iconAction("放大字号", "plus", () => applyScale(scale + 0.1)),
      scaleLabel,
    ),
    node("span", { class: "reader-divider", "aria-hidden": "true" }),
    shareButton,
    btn(
      "导出",
      async () => {
        const mod = await import("./export.js");
        mod.exportDialog({
          authorizeExport,
          assets,
        });
      },
      "",
      "download",
    ),
  );
  const actionsAside = node(
    "div",
    { class: "reader-actions-aside" },
    node("span", { class: "reading-meter", title: "阅读进度" }, meterFill, meterValue),
    me ? engage("bookmark", "bookmarked", "收藏", "已收藏") : null,
    me ? engage("like", "liked", "点赞", "已点赞") : null,
    response.canEdit ? btn("编辑草稿", () => navigate(route("edit", aid)), "", "pen") : null,
  );
  actions.append(actionsMain, actionsAside);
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
  const initialProgress = Number(response.progress || 0);
  let last = initialProgress,
    readTimer,
    tocFrame = 0,
    closed = false,
    checking = false;
  function paintToc() {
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
    meterFill.style.width = value * 100 + "%";
    meterValue.textContent = Math.round(value * 100) + "%";
    toTop.hidden = scrollY < 520;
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
    if (initialProgress > 0 && initialProgress < 0.99)
      actionsMain.append(
        btn(
          "继续上次阅读",
          () => window.scrollTo(0, initialProgress * (document.documentElement.scrollHeight - innerHeight)),
          "",
          "bookOpen",
        ),
      );
  }
  function dispose() {
    if (closed) return;
    closed = true;
    clearTimeout(readTimer);
    clearInterval(refresh);
    cancelAnimationFrame(tocFrame);
    stop?.();
    assets.dispose();
    window.removeEventListener("scroll", scroll);
    window.removeEventListener("resize", syncReaderTop);
    document.removeEventListener("visibilitychange", verify);
    window.removeEventListener("online", verify);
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
