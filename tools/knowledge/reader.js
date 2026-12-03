import { main, node, btn, dialog, field, toast, copy, route, dateLabel, safeLink, download } from "./ui.js";
import { api, articlePath, loadArticle, forgetReading } from "./session.js";
import { articleAssets, coverId } from "./assets.js";
import { renderDocument } from "./core/index.js";

export async function reader(ctx) {
  const { aid, me, share, alive, navigate } = ctx;
  const args = share ? "?share=" + encodeURIComponent(share) : "";
  const endpoint = (suffix) => articlePath(aid, suffix) + args;
  let response = await loadArticle(aid, share);
  if (!alive()) return;
  const doc = response.document,
    assets = articleAssets(aid, share);
  const body = node("div", { class: "reading-text" }),
    actions = node("div", { class: "reading-actions bar" }),
    feedback = node("section", { class: "reading-actions stack" });
  const refs = node("div", { class: "sources" }),
    author = typeof doc.author === "object" ? doc.author?.name : doc.author;
  const paper = node("article", { class: "paper" }, node("h1", {}, doc.title), node("p", { class: "byline" }, [author, doc.category, doc.collection, dateLabel(response.publishedAt), "第 " + response.version + " 版"].filter(Boolean).join(" · ")), doc.summary ? node("p", {}, doc.summary) : null, body, refs);
  if (coverId(doc.cover)) {
    assets
      .resolveAsset(coverId(doc.cover))
      .then((u) => {
        if (alive()) paper.prepend(node("img", { class: "cover", src: u, alt: doc.title }));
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
  main.replaceChildren(progress, actions, paper, feedback);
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
    const list = node("div", { class: "stack" }),
      pages = node("div", { class: "bar" });
    const d = dialog("文章目录", list, pages);
    let page = 0;
    function display() {
      const visible = headings.slice(page * 80, (page + 1) * 80);
      list.replaceChildren(
        ...visible.map((h) => {
          const control = btn(h.title, () => {
            d.close();
            if (!stop.goToHeading(h)) toast("该分节已不可用，请重新打开文章。");
          });
          control.style.textAlign = "start";
          control.style.paddingInlineStart = 0.75 + Math.max(0, h.level - 1) * 0.85 + "em";
          return control;
        }),
      );
      if (!headings.length) list.append(node("p", {}, "正文暂无分节标题。"));
      pages.replaceChildren();
      if (page > 0)
        pages.append(
          btn("上一页", () => {
            page--;
            display();
          }),
        );
      if ((page + 1) * 80 < headings.length)
        pages.append(
          btn("下一页", () => {
            page++;
            display();
          }),
        );
    }
    display();
  }
  actions.append(
    btn("知识广场", () => navigate(route("square"))),
    btn("目录", outline),
    btn("字号", () => {
      const scale = Number(paper.dataset.scale || 1);
      const next = scale >= 1.6 ? 1 : scale + 0.2;
      paper.dataset.scale = next.toFixed(1);
      paper.style.setProperty("--reader-scale", next);
    }),
    btn("分享", async () => {
      const fresh = await api(endpoint(""));
      if (!alive()) return;
      const module = await import("./export.js");
      await module.shareArticle(fresh);
    }),
    btn("导出", async () => {
      const mod = await import("./export.js");
      mod.exportDialog({
        authorizeExport,
        assets,
      });
    }),
  );
  if (me) actions.append(engage("bookmark", "bookmarked", "收藏", "已收藏"), engage("like", "liked", "点赞", "已点赞"));
  if (response.canEdit) actions.append(btn("编辑草稿", () => navigate(route("edit", aid))));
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
      node("h2", {}, "讨论与纠错"),
      ...result.items.map((c) => node("div", { class: "sectionline" }, node("b", {}, c.author), node("p", {}, c.text))),
      input,
      node(
        "div",
        { class: "actions" },
        btn("发表评论", () => send("comments")),
        btn("提交纠错", () => send("corrections")),
      ),
    );
  }
  if (me)
    comments().catch((e) => {
      if (alive()) feedback.replaceChildren(node("p", { class: "err" }, e.message), btn("重试评论", comments));
    });
  const initialProgress = Number(response.progress || 0);
  let last = initialProgress,
    readTimer,
    closed = false,
    checking = false;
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
  };
  if (me) {
    api(endpoint("/read"), "POST", { progress: initialProgress }).catch(() => {});
    if (initialProgress > 0 && initialProgress < 0.99) actions.append(btn("继续上次阅读", () => window.scrollTo(0, initialProgress * (document.documentElement.scrollHeight - innerHeight))));
  }
  function dispose() {
    if (closed) return;
    closed = true;
    clearTimeout(readTimer);
    clearInterval(refresh);
    stop?.();
    assets.dispose();
    window.removeEventListener("scroll", scroll);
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
            btn("返回知识广场", () => navigate(route("square"))),
          ),
        );
      }
    } finally {
      checking = false;
    }
  }
  const refresh = setInterval(verify, 45000);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("online", verify);
  document.addEventListener("visibilitychange", verify);
  scroll();
  return dispose;
}
