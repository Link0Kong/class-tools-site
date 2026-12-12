import { encodeLab, restoreLab, shareable, labFormats } from "./core/lab.js";
import { outline as studyOutline } from "./core/study.js";
import { root, layer, surface } from "./host.js";
import { main, node, btn, dialog, field, toast, copy, route, dateLabel, safeLink, download, icon } from "./ui.js";
import { activeToken, api, articlePath, loadArticle, forgetReading } from "./session.js";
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
  let response = await (ctx.article || loadArticle(aid, share));
  if (!alive()) return;
  const doc = response.document,
    assets = articleAssets(aid, share);
  document.title = (doc.title || "阅读") + " · 知识工坊";
  const rows = studyOutline(doc.blocks);
  const labs = rows.filter(r=>shareable(r.block)), states = new Map();
  const lab = restoreLab(ctx.lab, aid, rows.map(r=>r.block));
  if (lab) toast(lab.error || "已载入分享参数，可以继续调节实验。");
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
  paper.dataset.attachMenu = "true";
  const coverKey = coverId(doc.cover);
  if (coverKey) {
    const cover = node(
      "figure",
      { class: "paper-cover loading", "aria-busy": "true" },
      node(
        "span",
        { class: "paper-cover-fallback", "aria-hidden": "true" },
        node("b", {}, String(doc.category || "知识").slice(0, 6)),
        node("small", {}, "知识工坊"),
      ),
    );
    paper.prepend(cover);
    assets
      .resolveAsset(coverKey)
      .then((u) => {
        if (!alive()) return;
        cover.classList.remove("loading");
        cover.removeAttribute("aria-busy");
        cover.replaceChildren(
          node("img", { src: u, alt: doc.title, loading: "eager", decoding: "async" }),
        );
      })
      .catch(() => {
        cover.classList.remove("loading");
        cover.classList.add("failed");
        cover.removeAttribute("aria-busy");
      });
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
      onclick: () => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }),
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
  const tasks=new Set();
  const file=response.fileExports ? async(format,block="",signal,tokenLab)=>{
    const token=activeToken(), params=share?"?share="+encodeURIComponent(share):"";
    const path=articlePath(aid,"/exports");
    const job=await api(path+params,"POST",{format,block,version:response.version,lab:tokenLab});
    const url=path+"/"+job.id;
    const cancel=()=>{ if(activeToken()===token)api(url+params,"DELETE",{}).catch(()=>{}); };
    tasks.add(cancel);
    try {
      if(tokenLab && job.labAccepted!==true)throw Error("当前服务暂不支持带参数导出，请选择课程原例。");
      for(let attempt=0;attempt<240;attempt++){
        if(!alive()||signal?.aborted||activeToken()!==token)return;
        const row=await api(url+params,"GET",undefined,{signal});
        if(row.state==="failed")throw Error(row.message);
        if(row.state==="ready"){
          const headers=token?{"X-Class-Token":token}:{};
          const res=await fetch("/knowledge-api"+url+"/file"+params,{signal,headers,cache:"no-store",credentials:"omit",redirect:"error"});
          if(!res.ok)throw Error("授权已变化，请重新打开文章");
          const blob=await res.blob();
          if(blob.size!==row.size)throw Error("文件下载不完整，请重试");
          if(alive()&&!signal?.aborted&&activeToken()===token)download(row.name,blob);
          return;
        }
        await new Promise(r=>setTimeout(r,500));
      }
      throw Error("生成时间较长，请稍后重试");
    } finally { if(tasks.delete(cancel))cancel(); }
  }:null;
  const choice = node("select",{class:"lab-source","aria-label":"分享与导出参数"},
    node("option",{value:""},"课程原例"),
    ...labs.map(({block,name},i)=>node("option",{value:block.id},"附带参数 · "+(i+1)+" "+name)));
  function outputOptions() {
    const b = labs.find(r=>r.block.id===choice.value)?.block;
    if (!b) return { file, authorizeExport, assets };
    const token = encodeLab(aid,response.version,b,states.get(b.id) || (lab?.id===b.id ? lab.values : undefined));
    const restored = restoreLab(token,aid,[b]);
    if(restored.error)throw Error(restored.error);
    return { assets,authorizeExport,token,lab:restored,file:file && ((format,block,signal)=>
      file(format,block,signal,!block && labFormats.includes(format) ? token : undefined)) };
  }
  choice.onchange = () => {
    try {
      const values=outputOptions().lab?.values;
      toast(values ? "链接将公开以下实验参数　"+Object.entries(values).map(([k,v])=>k+" = "+v).join(" · ") : "使用课程原例");
    } catch(e) {choice.value="";toast(e.message);}
  };
  const stop = renderDocument(body, doc, {
    lab, onLab: (b,state)=>states.set(b.id,state),
    resolveAsset: assets.resolveAsset,
    authorizeExport: async (block,label)=>{
      if(file && block && ["svg","drawing","chart","mermaid","data-table"].includes(block.dataset.type)){
        await file(label.includes("CSV")?"csv":label==="PNG"?"png":"svg",block.dataset.blockId);
        return true;
      }
      await authorizeExport("component");
    },
    notes: me && !response.offline ? block => {
      const path="/notes/"+encodeURIComponent(aid)+"/"+encodeURIComponent(block)+args;
      return {get:()=>api(path),save:(text,baseRevision)=>api(path,"PUT",{text,baseRevision})};
    } : null,
    theme: surface.dataset.theme,
  });
  let attachMenu = null;
  function closeAttachMenu(returnFocus = false) {
    if (!attachMenu) return;
    const restore = attachMenu._restore;
    attachMenu.remove();
    attachMenu = null;
    if (returnFocus && restore?.isConnected) restore.focus();
  }
  function attachmentActions(target) {
    const actions = [],
      figure = target.closest(".ks-figure");
    if (figure) {
      const labels = { "−": "缩小图形", "＋": "放大图形", SVG: "下载 SVG", PNG: "下载 PNG" };
      for (const control of figure.querySelectorAll(".ks-figure-tools button"))
        actions.push([labels[control.textContent.trim()] || control.textContent.trim() || control.getAttribute("aria-label"), control]);
    }
    for (const kind of ["data-table", "chart"]) {
      const block = target.closest('[data-type="' + kind + '"]');
      if (!block) continue;
      for (const control of block.querySelectorAll(".ks-attachment-action"))
        actions.push([control.textContent.trim() || (kind === "chart" ? "下载图表" : "下载 CSV"), control]);
      if (kind === "chart" && file) {
        const png = btn("下载 PNG",()=>file("png",block.dataset.blockId));
        actions.push(["下载 PNG",png]);
      }
    }
    const code = target.closest('[data-type="code"]');
    const copy = code?.querySelector(".ks-code-tools button");
    if (copy) actions.push(["复制代码", copy]);
    return actions;
  }
  function openAttachMenu(event) {
    if (event.target.closest("button, input, select, textarea, summary, a, iframe")) return;
    const actions = attachmentActions(event.target);
    if (!actions.length) return;
    event.preventDefault();
    showAttachMenu(event.target, event.clientX, event.clientY, actions);
  }
  function showAttachMenu(target, x, y, actions = attachmentActions(target)) {
    if (!actions.length) return false;
    clearAttachPress();
    closeAttachMenu();
    const menu = node("div", {
      class: "ks-attachment-menu",
      role: "menu",
      "aria-label": "附件操作",
      tabindex: "-1",
    });
    menu._restore = root.activeElement;
    menu.append(node("p", { class: "ks-attachment-menu-head" }, "附件操作"));
    for (const [label, control] of actions) {
      const item = btn(
        label,
        () => {
          closeAttachMenu(true);
          control.click();
        },
        "ks-attachment-menu-item",
        label.includes("下载")
          ? "download"
          : label.includes("全屏")
            ? "preview"
            : label.includes("缩小")
              ? "minus"
              : label.includes("放大")
                ? "plus"
                : label.includes("复制")
                  ? "copy"
                  : "sliders",
      );
      item.setAttribute("role", "menuitem");
      menu.append(item);
    }
    layer.append(menu);
    const rect = menu.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(x, innerWidth - rect.width - 8)) + "px";
    menu.style.top = Math.max(8, Math.min(y, innerHeight - rect.height - 8)) + "px";
    attachMenu = menu;
    menu.addEventListener("keydown", (key) => {
      const items = [...menu.querySelectorAll('[role="menuitem"]')];
      const index = items.indexOf(root.activeElement);
      if (key.key === "ArrowDown") {
        key.preventDefault();
        items[(index + 1) % items.length]?.focus();
      } else if (key.key === "ArrowUp") {
        key.preventDefault();
        items[(index - 1 + items.length) % items.length]?.focus();
      } else if (key.key === "Escape") {
        key.preventDefault();
        closeAttachMenu(true);
      }
    });
    requestAnimationFrame(() => menu.querySelector('[role="menuitem"]')?.focus());
    return true;
  }
  let attachPressTimer = null,
    attachPressOrigin = null;
  function clearAttachPress() {
    clearTimeout(attachPressTimer);
    attachPressTimer = null;
    attachPressOrigin = null;
  }
  function onAttachPressStart(event) {
    if (event.pointerType !== "touch" || event.target.closest("button, input, select, textarea, summary, a, iframe")) return;
    if (!event.target.closest(".ks-figure, [data-type='data-table'], [data-type='chart'], [data-type='code']")) return;
    attachPressOrigin = { x: event.clientX, y: event.clientY, target: event.target };
    attachPressTimer = setTimeout(() => {
      if (!attachPressOrigin) return;
      showAttachMenu(attachPressOrigin.target, attachPressOrigin.x, attachPressOrigin.y);
      attachPressOrigin = null;
    }, 550);
  }
  function onAttachPressMove(event) {
    if (!attachPressOrigin) return;
    if (Math.abs(event.clientX - attachPressOrigin.x) > 10 || Math.abs(event.clientY - attachPressOrigin.y) > 10)
      clearAttachPress();
  }

  function closeAttachOnScroll() {
    closeAttachMenu();
  }
  function onAttachKey(event) {
    if (event.key === "Escape" && attachMenu) {
      event.preventDefault();
      closeAttachMenu(true);
    }
  }
  function onAttachPointer(event) {
    if (attachMenu && !attachMenu.contains(event.target)) closeAttachMenu();
  }
  paper.addEventListener("contextmenu", openAttachMenu);
  paper.addEventListener("pointerdown", onAttachPressStart);
  paper.addEventListener("pointermove", onAttachPressMove);
  paper.addEventListener("pointerup", clearAttachPress);
  paper.addEventListener("pointercancel", clearAttachPress);
  root.addEventListener("pointerdown", onAttachPointer, true);
  window.addEventListener("scroll", closeAttachOnScroll, { passive: true });
  window.addEventListener("resize", closeAttachOnScroll);
  window.addEventListener("keydown", onAttachKey);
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
      const options = await outputOptions();
      if (!options || !alive()) return;
      const fresh = await api(endpoint(""));
      if (!alive()) return;
      const module = await import("./export.js");
      if (fresh.version !== response.version) return toast("课程已更新，请重新打开后分享。");
      await module.shareArticle({...fresh,lab:options.token}, options);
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
    labs.length ? choice : null,
    shareButton,
    btn(
      "导出",
      async () => {
        const mod = await import("./export.js");
        const options = await outputOptions();
        if (options && alive()) mod.exportDialog(options);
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
  );
  actions.append(actionsMain, actionsAside);
  if (me) {
    const input=node("textarea",{rows:3,maxlength:4000,placeholder:"指出具体段落和需要更正之处","aria-label":"私下纠错内容"});
    feedback.append(node("details",{},node("summary",{},"向管理员纠错"),input,btn("提交纠错",async()=>{
      if(!input.value.trim()) throw Error("请填写纠错内容");
      await api(endpoint("/corrections"),"POST",{text:input.value.trim()}); input.value=""; toast("纠错已发给管理员");
    })));
    if(me.feedEnabled) api("/feed?"+new URLSearchParams({mode:"related",article:aid,limit:"4",...(share?{share}:{})})).then(data=>{
      if(alive() && data.items.length)feedback.append(node("section",{class:"related-reading"},node("h2",{},"延伸阅读"),
        ...data.items.map(item=>node("a",{href:route("read",item.id),"data-nav":true},item.title,node("small",{},item.reason)))));
    }).catch(()=>{});
  }
  const initialProgress = Number(response.position ?? response.progress ?? 0);
  let positionRevision = response.positionRevision || 0;
  let positionLocked = false;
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
  let savingPosition=false, pendingPosition=null;
  async function savePosition(value) {
    if(positionLocked || !alive())return;
    if(savingPosition){pendingPosition=value;return;}
    savingPosition=true;
    try {
      const current=[...paper.querySelectorAll("[data-block-id]")].filter(el=>el.getBoundingClientRect().top<200).at(-1);
      const row=await api(endpoint("/read"),"POST",{progress:value,version:response.version,blockId:current?.dataset.blockId || "",positionRevision});
      positionRevision=row.positionRevision; last=value;
    } catch(e){ if(e.status===409){positionLocked=true;toast("另一设备已更新阅读位置，重新打开文章后可继续同步");} }
    finally { savingPosition=false; if(pendingPosition!==null){const next=pendingPosition;pendingPosition=null;void savePosition(next);} }
  }
  let manual = false;
  const intent = () => { manual = true; };
  const inputs = ["wheel","touchmove","keydown","pointerdown"];
  inputs.forEach(name=>window.addEventListener(name,intent,{passive:true}));
  const scroll = (event) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const value = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 1;
    progress.value = value;
    meterFill.style.width = value * 100 + "%";
    meterValue.textContent = Math.round(value * 100) + "%";
    toTop.hidden = scrollY < 520;
    if (manual && event && me && Math.abs(value - last) > 0.025) {
      clearTimeout(readTimer);
      readTimer = setTimeout(() => {
        if (alive())
          savePosition(value);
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
  const resume = me && initialProgress > 0 && initialProgress < 1 &&
    response.positionVersion === response.version ? response.blockId : "";
  const target = [lab?.id, ctx.block, resume].find(id => id && headings.some(h => h.blockId === id));
  if (target) actionsAside.prepend(btn("从头阅读",()=>{
    manual=true;
    window.scrollTo({top:0,behavior:"instant"});
    clearTimeout(readTimer);
    if(me)void savePosition(0);
    paperHead.querySelector("h1").tabIndex=-1;
    paperHead.querySelector("h1").focus({preventScroll:true});
  },"","bookOpen"));
  function dispose() {
    inputs.forEach(name=>window.removeEventListener(name,intent));
    if (closed) return;
    closed = true;
    clearTimeout(readTimer);
    clearInterval(refresh);
    for(const cancel of tasks)cancel();tasks.clear();
    cancelAnimationFrame(tocFrame);
    stop?.();
    assets.dispose();
    closeAttachMenu();
    clearAttachPress();
    paper.removeEventListener("contextmenu", openAttachMenu);
    paper.removeEventListener("pointerdown", onAttachPressStart);
    paper.removeEventListener("pointermove", onAttachPressMove);
    paper.removeEventListener("pointerup", clearAttachPress);
    paper.removeEventListener("pointercancel", clearAttachPress);
    root.removeEventListener("pointerdown", onAttachPointer, true);
    window.removeEventListener("scroll", closeAttachOnScroll);
    window.removeEventListener("resize", closeAttachOnScroll);
    window.removeEventListener("keydown", onAttachKey);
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
    surface.style.setProperty("--reader-actions-h", actions.offsetHeight + "px");
  }
  requestAnimationFrame(syncReaderTop);
  window.addEventListener("resize", syncReaderTop);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("online", verify);
  document.addEventListener("visibilitychange", verify);
  scroll();
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (target) layout.style.opacity = "0";
  requestAnimationFrame(()=>{
    if(!alive() || closed)return;
    if(target && !manual) {
      const row=headings.find(v=>v.blockId===target);
      if(row)stop.goToHeading(row);
    }
    layout.style.opacity="";
    if(reduce || !layout.animate)return;
    const rect=ctx.origin, box=layout.getBoundingClientRect();
    if (!target && rect && rect.bottom>0 && rect.top<innerHeight && navigator.hardwareConcurrency>2 && !navigator.connection?.saveData) {
      const inset=[rect.top-box.top,box.right-rect.right,box.bottom-rect.bottom,rect.left-box.left]
        .map(v=>Math.max(0,v)+"px").join(" ");
      layout.animate([{opacity:.35,clipPath:"inset("+inset+" round 20px)"},{opacity:1,clipPath:"inset(0 round 0px)"}],
        {duration:330,easing:"cubic-bezier(.2,.74,.22,1)"});
    } else layout.animate([{opacity:.1},{opacity:1}],150);
  });
  return dispose;
}
