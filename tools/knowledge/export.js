import { timeline, restoreLab, withLab } from "./core/lab.js";
import { outline as studyOutline } from "./core/study.js";
import { node, btn, dialog, copy, download, toast, icon } from "./ui.js";
import { learningLabels } from "./core/learning-types.js";
import { learningReader } from "./core/learning-reader.js";
import { exportKmd, exportMarkdown, renderDocument } from "./core/index.js";
import { coverId } from "./assets.js";

const libraries = new Map();
async function loadExportLibrary(file, symbol) {
  if (!libraries.has(file))
    libraries.set(
      file,
      new Promise((resolve, reject) => {
        const script = node("script", {
          src: new URL("./vendor/" + file, import.meta.url).href,
        });
        script.onload = () => resolve(window[symbol]);
        script.onerror = () => {
          libraries.delete(file);
          reject(Error("无法加载导出组件"));
        };
        document.head.append(script);
      }),
    );
  return libraries.get(file);
}
const images = () => loadExportLibrary("html-to-image.js", "htmlToImage");
async function blobCanvas(canvas) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error("图像超过当前设备导出能力"))), "image/png"),
  );
}
function fileLabel(title) {
  return (title || "知识文章").replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_").slice(0, 90);
}
function wrapText(ctx, text, x, y, width, limit, line) {
  let row = "",
    count = 1;
  for (const ch of String(text || "")) {
    if (ctx.measureText(row + ch).width > width && row) {
      ctx.fillText(row, x, y);
      row = "";
      y += line;
      if (++count > limit) return y;
    }
    row += ch;
  }
  if (row) ctx.fillText(row, x, y);
  return y + line;
}
function shareURL(entry) {
  const doc = entry.doc || entry.document;
  const url = new URL("/knowledge/", location.origin);
  url.searchParams.set("article", doc.id);
  if (entry.scope === "public" && entry.share) url.searchParams.set("share", entry.share);
  return new URL(withLab(url.href,entry.lab));
}
async function shareQR(url) {
  const { default: qrcode } = await import("./vendor/qrcode.mjs");
  const qr = qrcode(0, "M");
  qr.addData(url.href);
  qr.make();
  return qr;
}
function qrCanvas(qr, size = 156) {
  const modules = qr.getModuleCount(),
    quiet = 4,
    pixel = Math.max(1, Math.floor(size / (modules + quiet * 2))),
    side = (modules + quiet * 2) * pixel;
  const canvas = node("canvas", {
    class: "share-qr",
    width: side,
    height: side,
    "aria-label": "分享二维码",
  });
  const g = canvas.getContext("2d");
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, side, side);
  g.fillStyle = "#15241a";
  for (let y = 0; y < modules; y++)
    for (let x = 0; x < modules; x++)
      if (qr.isDark(y, x))
        g.fillRect((x + quiet) * pixel, (y + quiet) * pixel, pixel, pixel);
  return canvas;
}
function coverCard(doc, qr) {
  const card = node("canvas", {
    "aria-label": "知识文章分享卡和二维码",
    width: 840,
    height: 400,
  });
  card.style.width = "100%";
  const g = card.getContext("2d");
  g.fillStyle = "#fffcf6";
  g.fillRect(0, 0, 840, 400);
  g.fillStyle = "#285e48";
  g.font = "bold 24px sans-serif";
  g.fillText("班级工具站 · 知识工坊", 32, 52);
  g.fillStyle = "#27342c";
  g.font = "bold 34px sans-serif";
  let y = wrapText(g, doc.title, 32, 124, 478, 3, 45);
  g.font = "22px sans-serif";
  wrapText(g, doc.summary, 32, y + 22, 478, 3, 32);
  const modules = qr.getModuleCount(),
    pixel = Math.floor(252 / (modules + 8)),
    x0 = 555,
    y0 = 48;
  g.fillStyle = "#fff";
  g.fillRect(x0, y0, (modules + 8) * pixel, (modules + 8) * pixel);
  g.fillStyle = "#15241a";
  for (let y = 0; y < modules; y++)
    for (let x = 0; x < modules; x++)
      if (qr.isDark(y, x)) g.fillRect(x0 + (x + 4) * pixel, y0 + (y + 4) * pixel, pixel, pixel);
  g.fillStyle = "#56655d";
  g.font = "20px sans-serif";
  g.fillText("扫码阅读", x0, 345);
  return card;
}
function shareFormat(label, description, iconName, action, primary = false) {
  const control = node(
    "button",
    {
      type: "button",
      class: "share-format" + (primary ? " primary" : ""),
      "aria-label": label,
      onclick: async () => {
        try {
          await action();
        } catch (e) {
          toast(e.message || String(e));
        }
      },
    },
    node("span", { class: "share-format-icon", "aria-hidden": "true" }, icon(iconName)),
    node("strong", {}, label),
    node("small", {}, description),
  );
  return control;
}
export async function shareArticle(entry, options = {}) {
  const doc = entry.document,
    url = shareURL(entry),
    name = fileLabel(doc.title);
  let qr;
  try {
    qr = await shareQR(url);
  } catch {
    qr = null;
  }
  const link = node("input", {
    readonly: true,
    value: url.href,
    "aria-label": "分享链接",
    class: "wide share-link-input",
  });
  const state = node("p", { role: "status", class: "share-state" }, options.lab ? "已附带实验参数，持有链接的人可以查看。" : "链接可直接复制，或选择下面的图片与 PDF 分享方式。");
  let running = false;
  const controls = [];
  async function run(task) {
    if (running) return;
    running = true;
    controls.forEach((control) => (control.disabled = true));
    try {
      await task();
    } catch (e) {
      state.textContent = e.message || String(e);
    } finally {
      running = false;
      controls.forEach((control) => (control.disabled = false));
    }
  }
  const linkActions = node(
    "div",
    { class: "actions share-link-actions" },
    btn("复制链接", () => copy(url.href), "", "copy"),
    navigator.share
      ? btn(
          "系统分享",
          async () => {
            try {
              await navigator.share({ title: doc.title, text: doc.summary, url: url.href });
            } catch (e) {
              if (e.name !== "AbortError") throw e;
            }
          },
          "",
          "share",
        )
      : null,
    qr ? btn("保存二维码", () => run(async () => options.file
      ? options.file("qr") : download(name+"-二维码.png", await blobCanvas(qrCanvas(qr,512)))), "", "download") : null,
    qr ? btn("保存封面卡", () => run(async () => options.file
      ? options.file("card") : download(name+"-分享.png", await blobCanvas(coverCard(doc,qr)))), "", "image") : null,
  );
  const shareImage = async () => {
    if (!options.assets || !options.authorizeExport) throw Error("当前页面缺少导出资源，请刷新后重试。");
    state.textContent = "正在核验权限并准备多图…";
    const current = await options.authorizeExport("png");
    const resources = { ...exportImages(options.assets), lab: options.lab };
    const { bitmap, snapshot } = await renderBitmap(current, resources, state);
    try {
      const ranges = pageRanges(snapshot, bitmap);
      const files = [];
      for (const [index, range] of ranges.entries()) {
        state.textContent = "正在生成多图 " + (index + 1) + "/" + ranges.length + "…";
        const canvas = node("canvas", { width: bitmap.width, height: range.height });
        canvas
          .getContext("2d")
          .drawImage(bitmap, 0, range.y, bitmap.width, range.height, 0, 0, bitmap.width, range.height);
        const blob = await blobCanvas(canvas);
        files.push(
          new File([blob], name + "-" + String(index + 1).padStart(2, "0") + ".png", {
            type: "image/png",
          }),
        );
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      if (await shareFiles(files, current.title, state)) return;
      await downloadFiles(files, state);
    } finally {
      snapshot.dispose();
    }
  };
  const sharePdf = async () => {
    if(options.file)return options.file("pdf");
    if (!options.assets || !options.authorizeExport) throw Error("当前页面缺少导出资源，请刷新后重试。");
    state.textContent = "正在核验权限并准备 PDF…";
    const current = await options.authorizeExport("pdf");
    const resources = { ...exportImages(options.assets), lab: options.lab };
    const { bitmap, snapshot } = await renderBitmap(current, resources, state);
    try {
      download(name + ".pdf", await pdfBlob(bitmap, current.title, state));
      state.textContent = "PDF 已生成。";
    } finally {
      snapshot.dispose();
    }
  };
  const shareLong = async () => {
    if(options.file)return options.file("png");
    if (!options.assets || !options.authorizeExport) throw Error("当前页面缺少导出资源，请刷新后重试。");
    state.textContent = "正在核验权限并生成长图…";
    const current = await options.authorizeExport("png");
    const resources = { ...exportImages(options.assets), lab: options.lab };
    const { bitmap, snapshot } = await renderBitmap(current, resources, state);
    try {
      download(name + ".png", await blobCanvas(bitmap));
      state.textContent = "长图已生成。";
    } finally {
      snapshot.dispose();
    }
  };
  const formats = node(
    "div",
    { class: "share-format-grid" },
    shareFormat(
      "多图分享",
      "按内容自动分页，适合聊天、动态和手机相册。",
      "image",
      () => run(shareImage),
      true,
    ),
    shareFormat("PDF 分享", "A4 分页，适合打印、归档和发到群文件。", "file", () => run(sharePdf)),
    shareFormat("长图分享", "生成一张完整文章长图，适合收藏和转发。", "download", () => run(shareLong)),
  );
  controls.push(...formats.querySelectorAll("button"));
  const d = dialog(
    "分享文章",
    node(
      "div",
      { class: "share-panel-intro" },
      node("p", { class: "eyebrow" }, icon("share"), "一键分享"),
      node("p", { class: "muted" }, entry.scope === "public" ? "公开链接无需登录，转发前请确认可见范围。" : "链接需要班级身份验证，读者登录后可继续阅读。"),
    ),
    node(
      "div",
      { class: "share-link-card" },
      qr ? qrCanvas(qr) : node("span", { class: "share-qr-fallback" }, icon("share")),
      node(
        "div",
        { class: "share-link-body" },
        node("label", { class: "field" }, "分享链接", link),
        linkActions,
      ),
    ),
    node("h3", { class: "share-section-title" }, "选择分享方式"),
    formats,
    state,
    node(
      "p",
      { class: "share-note" },
      "图片按文章内容分页，不会切开发布章节；如浏览器询问多文件下载，请选择允许。",
    ),
  );
  d.addEventListener("close", () => {
    running = false;
  });
}

async function shareFiles(files, title, state) {
  // Desktop browsers download the generated pages; the native share sheet is
  // reserved for touch devices where multi-file sharing is useful.
  if (!matchMedia("(pointer: coarse)").matches) return false;
  if (!navigator.canShare?.({ files })) return false;
  try {
    state.textContent = "正在打开系统分享…";
    await navigator.share({ files, title });
    state.textContent = "已交给系统分享。";
    return true;
  } catch (e) {
    if (e.name === "AbortError") {
      state.textContent = "已取消分享。";
      return true;
    }
    return false;
  }
}
async function downloadFiles(files, state) {
  for (const [index, file] of files.entries()) {
    download(file.name, file);
    state.textContent = "正在下载 " + (index + 1) + "/" + files.length + " 张图片…";
    await new Promise((resolve) => setTimeout(resolve, 280));
  }
  state.textContent = "已生成 " + files.length + " 张图片。若浏览器拦截多文件下载，请允许后重试。";
}
function exportImages(assets) {
  const byUrl = new Map();
  const byId = new Map();
  function data(id) {
    if (!byId.has(id)) {
      const result = assets.resolveBlob(id).then(
        (blob) =>
          new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(Error("无法读取文章图片"));
            reader.readAsDataURL(blob);
          }),
      );
      byId.set(id, result);
    }
    return byId.get(id);
  }
  async function resolveAsset(id) {
    const url = await assets.resolveAsset(id);
    byUrl.set(url, id);
    return url;
  }
  async function inline(root) {
    for (const image of root.querySelectorAll("img")) {
      const id = byUrl.get(image.src);
      if (id) image.src = await data(id);
      image.loading = "eager";
      await image.decode();
    }
  }
  return { data, inline, resolveAsset };
}
async function mountSnapshot(doc, resources, withCover = false) {
  const host = node(
    "article",
    { class: "paper" },
    node("h1", {}, doc.title),
    node("p", {}, doc.summary || ""),
  );
  host.dataset.attachMenu = "true";
  host.dataset.export = "true";
  // Attach at a fixed readable width so layout and font metrics match the browser.
  const frame = node("div", { "aria-hidden": true });
  Object.assign(frame.style, {
    position: "absolute",
    left: "-18000px",
    top: "0",
    width: "840px",
    pointerEvents: "none",
  });
  frame.append(host);
  document.body.append(frame);
  const out = node("div", { class: "reading-text" });
  host.append(out);
  if (doc.references?.length)
    host.append(
      node("h2", {}, "来源与参考资料"),
      node(
        "ul",
        {},
        doc.references.map((r) =>
          node("li", {}, typeof r === "string" ? r : [r.title, r.url].filter(Boolean).join(" · ")),
        ),
      ),
    );
  const stop = renderDocument(out, doc, { eager: true, staticLearning: true,
    lab: resources.lab, keyframes: true, resolveAsset: resources.resolveAsset });
  try {
    const cover = withCover && coverId(doc.cover);
    if (cover)
      host.prepend(
        node(
          "figure",
          { class: "paper-cover" },
          node("img", { alt: doc.title, src: await resources.data(cover) }),
        ),
      );
    await stop?.ready;
    for (const details of out.querySelectorAll("details")) details.open = true;
    for (const tab of out.querySelectorAll("section.ks-block[data-type=tabs]")) {
      const labels = tab.querySelector(":scope > .ks-toolbar")?.querySelectorAll("button") || [];
      [...tab.querySelectorAll(":scope > section")].forEach((panel, index) => {
        panel.hidden = false;
        panel.prepend(node("h3", {}, labels[index]?.textContent || ""));
      });
    }
    await resources.inline(host);
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return {
      host,
      out,
      dispose: () => {
        stop?.();
        frame.remove();
      },
    };
  } catch (e) {
    stop?.();
    frame.remove();
    throw e;
  }
}
async function renderBitmap(doc, resources, state) {
  if (state) state.textContent = "正在渲染文章图像…";
  const snapshot = await mountSnapshot(doc, resources, true);
  try {
    if (snapshot.host.scrollWidth * snapshot.host.scrollHeight > 30000000)
      throw Error("文章超过本机单张快照上限，请改用 PDF 或分节导出。");
    const bitmap = await (
      await images()
    ).toCanvas(snapshot.host, {
      pixelRatio: 1,
      backgroundColor: getComputedStyle(snapshot.host).backgroundColor,
      skipFonts: true,
    });
    return { bitmap, snapshot };
  } catch (e) {
    snapshot.dispose();
    throw e;
  }
}
function pageRanges(snapshot, bitmap) {
  const host = snapshot.host,
    total = Math.max(1, host.scrollHeight),
    scale = bitmap.height / total,
    top = host.getBoundingClientRect().top,
    maxPage = 1500;
  const anchors = [
    ...snapshot.out.querySelectorAll(".ks-reader > .ks-block"),
    ...snapshot.out.querySelectorAll(".ks-reader .ks-block h1, .ks-reader .ks-block h2, .ks-reader .ks-block h3"),
  ]
    .map((el) => el.getBoundingClientRect().top - top)
    .filter((y) => Number.isFinite(y) && y > 8 && y < total - 8)
    .sort((a, b) => a - b)
    .filter((value, index, list) => index === 0 || value - list[index - 1] > 12);
  const ranges = [];
  let start = 0;
  for (const y of anchors) {
    if (y - start > maxPage) {
      ranges.push([start, y]);
      start = y;
    }
  }
  if (total - start > 2) ranges.push([start, total]);
  if (!ranges.length) ranges.push([0, total]);
  return ranges.map(([start, end]) => {
    const y = Math.max(0, Math.min(bitmap.height - 1, Math.round(start * scale)));
    return {
      y,
      height: Math.max(1, Math.min(bitmap.height - y, Math.round((end - start) * scale))),
    };
  });
}
async function pdfBlob(bitmap, title, state) {
  if (state) state.textContent = "正在排版 PDF…";
  const { jsPDF } = await loadExportLibrary("jspdf.js", "jspdf");
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });
  pdf.setProperties({ title });
  const width = 190,
    slice = Math.floor((bitmap.width * 277) / width);
  for (let y = 0; y < bitmap.height; y += slice) {
    if (y) pdf.addPage();
    const tile = node("canvas", {
      width: bitmap.width,
      height: Math.min(slice, bitmap.height - y),
    });
    tile
      .getContext("2d")
      .drawImage(bitmap, 0, y, tile.width, tile.height, 0, 0, tile.width, tile.height);
    pdf.addImage(
      tile.toDataURL("image/jpeg", 0.93),
      "JPEG",
      10,
      10,
      width,
      (tile.height * width) / tile.width,
    );
  }
  return pdf.output("blob");
}
async function trustedText(path) {  const result = await fetch(new URL(path, import.meta.url), {
    credentials: "omit",
    redirect: "error",
  });
  if (!result.ok) throw Error("缺少离线导出所需的本地资源");
  return result.text();
}
async function staticHTML(doc, resources) {
  const page = document.implementation.createHTMLDocument(doc.title),
    head = page.head;
  const [runtime, style] = await Promise.all([
    trustedText("./core/vendor/offline.js"),
    trustedText("./core/reader.css"),
  ]);
  const hasChart=blocks=>blocks.some(b=>b.type==="chart"||b.props?.chart||
    (b.props?.items||[]).some(item=>Array.isArray(item?.blocks)&&hasChart(item.blocks)));
  const charts=hasChart(doc.blocks)?await trustedText("./core/vendor/echarts.js"):"";
  const script = (
    charts + "\n;" + runtime +
    '\n;(()=>{const rows=JSON.parse(document.getElementById("experiments").textContent);for(const [id,b,values] of rows){const h=document.getElementById(id);if(window.knowledgeOffline.canRender(b)){window.knowledgeOffline.render(h,b,values).catch(()=>{});}}})();'
  )
    .replace(/<\/script/gi, "<\\/script")
    .replace(/\r\n?/g, "\n");
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(script));
  const digest = btoa(String.fromCharCode(...new Uint8Array(hash))),
    experiments = [];
  head.prepend(
    node("meta", { charset: "utf-8" }),
    node("meta", {
      "http-equiv": "Content-Security-Policy",
      content:
        "default-src 'none'; script-src 'sha256-" +
        digest +
        "'; connect-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-src 'none'",
    }),
  );
  head.append(
    node("meta", {
      name: "viewport",
      content: "width=device-width,initial-scale=1",
    }),
    node(
      "style",
      {},
      style +
        "\nbody{overflow-wrap:anywhere}body>.ks-block{max-width:100%;box-sizing:border-box;overflow-x:auto}.ks-block>svg{max-width:100%;height:auto}body{font:18px/1.85 system-ui,sans-serif;max-width:760px;margin:auto;padding:clamp(16px,4vw,42px);background:#fffefa;color:#1b3043}h1,h2,h3{font-family:Georgia,STSong,SimSun,serif}h1{border-top:4px solid #0a7885;padding-top:1em}details{padding:.5em 1em;background:#f2f7fa;border-radius:14px}img{max-width:100%;height:auto}pre{white-space:pre-wrap}details{margin:.75em 0}summary{cursor:pointer}",
    ),
  );
  page.body.append(node("h1", {}, doc.title), node("p", {}, doc.summary || ""));
  const cover = coverId(doc.cover);
  if (cover)
    page.body.prepend(node("img", { class: "cover", alt: doc.title, src: await resources.data(cover) }));
  const renderer = await images();
  async function appendBlock(parent, b) {
    const target = node("section", { class: "ks-block" });
    parent.append(target);
    if (doc.protocolVersion !== 1 || doc.minRendererVersion > 1 || b.version !== 1) {
      target.append(node("p", {}, b.fallback || b.alt || "请使用更新的知识阅读器。"));
      return;
    }
    if (
      doc.protocolVersion === 1 &&
      (doc.minRendererVersion ?? 1) <= 1 &&
      b.version === 1 &&
      ["tabs", "comparison", "columns", "collapse", "cards", "callout"].includes(b.type)
    ) {
      for (const item of b.props.items) {
        const part = node("details", {}, node("summary", {}, item.title));
        target.append(part);
        for (const child of item.blocks) await appendBlock(part, child);
      }
      return;
    }
    if (
      doc.protocolVersion === 1 &&
      (doc.minRendererVersion ?? 1) <= 1 &&
      b.version === 1 &&
      [
        "function",
        "geometry",
        "interactive",
        "controls",
        "animation",
        "steps",
        "code-trace",
        "quiz", "code", "chart", "data-table",
        ...Object.keys(learningLabels).filter(type=>type !== "lab-notebook"),
      ].includes(b.type)
    ) {
      target.id = "experiment-" + experiments.length;
      experiments.push([
        target.id,
        {
          type: b.type,
          version: b.version,
          props: b.props,
          alt: b.alt,
          fallback: b.fallback,
        },
        resources.lab?.id === b.id ? resources.lab.values : null,
      ]);
    }
    if (Object.hasOwn(learningLabels,b.type)) {
      learningReader(target,b,{staticLearning:true},null);
    } else if (b.type === "quiz") {
      for (const q of b.props.questions) {
        target.append(
          node("h3", {}, q.prompt),
          node(
            "ul",
            {},
            (q.choices || []).map((c) => node("li", {}, c)),
          ),
          node(
            "details",
            {},
            node("summary", {}, "查看答案与解析"),
            node("p", {}, [q.answer].flat().join("、") + " · " + (q.explanation || "")),
          ),
        );
      }
    } else if (["animation", "steps", "code-trace"].includes(b.type)) {
      if (b.props.source) target.append(node("pre", {}, b.props.source));
      for (const s of b.props.steps)
        target.append(
          node(
            "details",
            {},
            node("summary", {}, s.title),
            node("p", {}, s.text || ""),
            node("pre", {}, JSON.stringify(s.variables || s.array || s.bars || {}, null, 2)),
          ),
        );
    } else {
      const snap = await mountSnapshot({ ...doc, blocks: [b] }, resources);
      try {
        if (["markdown", "code"].includes(b.type) && !snap.out.querySelector("svg,math,.katex")) {
          // Copy only semantic text structure from the rendered content. No URL, handler, or stylesheet is retained.
          const allowed = new Set(
            "H1 H2 H3 H4 H5 H6 P UL OL LI EM STRONG S DEL BLOCKQUOTE PRE CODE TABLE THEAD TBODY TR TH TD HR BR SUP SUB".split(
              " ",
            ),
          );
          function appendText(parent, child) {
            if (child.nodeType === 3) {
              parent.append(child.textContent);
              return;
            }
            if (child.nodeType !== 1 || ["BUTTON", "SCRIPT", "STYLE"].includes(child.tagName)) return;
            if (child.tagName === "IMG") {
              if (/^data:image\/(?:png|jpeg|webp|svg\+xml)[;,]/i.test(child.src))
                parent.append(node("img", { src: child.src, alt: child.alt || "" }));
              return;
            }
            const part = allowed.has(child.tagName)
              ? node(child.tagName.toLowerCase())
              : document.createDocumentFragment();
            for (const c of child.childNodes) appendText(part, c);
            parent.append(part);
          }
          for (const c of snap.out.childNodes) appendText(target, c);
        } else {
          const src = await renderer.toPng(snap.out, {
            pixelRatio: 1,
            backgroundColor: getComputedStyle(snap.host).backgroundColor,
            skipFonts: true,
          });
          target.append(
            node("img", { src, alt: b.alt || b.fallback || b.type }),
            node("p", {}, b.fallback || ""),
          );
        }
      } finally {
        snap.dispose();
      }
    }
  }
  for (const b of doc.blocks) await appendBlock(page.body, b);
  if (doc.references?.length)
    page.body.append(
      node("h2", {}, "来源与参考资料"),
      node(
        "ul",
        {},
        doc.references.map((r) =>
          node("li", {}, typeof r === "string" ? r : [r.title, r.url].filter(Boolean).join(" · ")),
        ),
      ),
    );
  if (experiments.length)
    page.body.append(
      node(
        "script",
        { id: "experiments", type: "application/json" },
        JSON.stringify(experiments).replace(/</g, "\\u003c"),
      ),
      node("script", {}, script),
    );
  return "<!doctype html>\n" + page.documentElement.outerHTML;
}
export function exportDialog({ authorizeExport, assets, file, lab }) {
  const controller = new AbortController();
  let running = false;
  const state = node("p", { role: "status", class: "export-state" }, "选择格式后开始生成。");
  const controls = [];
  function run(task) {
    if (running) return Promise.resolve();
    running = true;
    controls.forEach((control) => (control.disabled = true));
    state.textContent = "正在核验权限并准备导出…";
    return task()
      .then(() => {
        state.textContent = "导出内容已准备好。";
      })
      .catch((e) => {
        state.textContent = e.message;
      })
      .finally(() => {
        running = false;
        controls.forEach((control) => (control.disabled = false));
      });
  }
  function formatCard(format, label, description, iconName) {
    const control = btn(
      label,
      () =>
        run(async () => {
          if(file)return file(format,"",controller.signal);
          const current = await authorizeExport(format);
          const name = fileLabel(current.title);
          const resources = { ...exportImages(assets), lab };
          if (format === "png" || format === "pdf") {
            const { bitmap, snapshot } = await renderBitmap(current, resources, state);
            try {
              if (format === "png") download(name + ".png", await blobCanvas(bitmap));
              else download(name + ".pdf", await pdfBlob(bitmap, current.title, state));
            } finally {
              snapshot.dispose();
            }
          } else {
            state.textContent = "正在整理 " + label + "…";
            const content =
              format === "html"
                ? await staticHTML(current, resources)
                : format === "json"
                  ? JSON.stringify(current, null, 2)
                  : format === "md"
                    ? exportMarkdown(current)
                    : exportKmd(current);
            download(
              name + "." + format,
              new Blob([content], {
                type:
                  format === "json"
                    ? "application/json"
                    : format === "html"
                      ? "text/html;charset=utf-8"
                      : "text/markdown;charset=utf-8",
              }),
            );
          }
        }),
      "format-card",
      iconName,
    );
    control.setAttribute("aria-label", label);
    control.dataset.format = format;
    control.append(node("small", { class: "format-desc" }, description));
    controls.push(control);
    return control;
  }
  const imageGroup = node(
    "section",
    { class: "export-group" },
    node("h3", { class: "export-group-title" }, icon("image"), "分享图片"),
    node(
      "div",
      { class: "format-grid" },
      file ? formatCard("pages", "分页图片", "按内容分页，保存为 PNG 压缩包。", "image") : null,
      formatCard("png", "文章长图", "单张完整 PNG，适合保存和直接转发。", "image"),
      formatCard("pdf", "静态 PDF", "A4 分页，适合打印、归档和群文件。", "file"),
    ),
  );
  const textGroup = node(
    "section",
    { class: "export-group" },
    node("h3", { class: "export-group-title" }, icon("download"), "文本与离线"),
    node(
      "div",
      { class: "format-grid format-grid-text" },
      formatCard("kmd", "KMD", "保留块结构和参数的源文件，可再次导入编辑。", "file"),
      formatCard("md", "Markdown", "通用文本格式，适合复制到其他编辑器。", "file"),
      formatCard("json", "结构化 JSON", "完整文章数据，适合备份与程序处理。", "file"),
      formatCard("html", "离线 HTML", "断网也能打开的独立网页，保留互动实验。", "globe"),
    ),
  );
  const modal=dialog(
    "导出文章",
    node("p", { class: "muted export-intro" }, "静态格式展示实验关键画面与读数。源文件保留课程原例。离线 HTML 可继续操作记忆卡、分支、换算和实验。个人记录可在「我的实验记录」单独导出。"),
    imageGroup,
    textGroup,
    state,
  );
  modal.addEventListener("close",()=>controller.abort(),{once:true});
}

// Called in a clean headless context with the immutable publication and its allowed assets.
export async function renderFile(doc, format, block) {
  const lab = doc._lab && restoreLab(doc._lab.token, doc._lab.article,
    studyOutline(doc.blocks).map(row => row.block));
  if (lab?.error) throw Error(lab.error);
  if (format==="qr" || format==="card") {
    const url = new URL("https://tool.furina.fun/knowledge/");
    url.searchParams.set("article", doc.id);
    if(doc.share)url.searchParams.set("share",doc.share);
    const qr=await shareQR(new URL(withLab(url.href,doc._lab?.token)));
    return (format==="card"?coverCard(doc,qr):qrCanvas(qr,512)).toDataURL().split(",")[1];
  }
  if (format === "md") return exportMarkdown(doc);
  if (format === "kmd") return exportKmd(doc);
  const images = new Map(doc.exchangeAssets.map(a=>[a.id,"data:"+a.mime+";base64,"+a.data]));
  const data=async key=>{ if(!images.has(key))throw Error("missing image");return images.get(key); };
  const resources={data,lab,resolveAsset:data,inline:async root=>{
    for(const image of root.querySelectorAll("img")){image.loading="eager";await image.decode();}
  }};
  if(format==="html")return staticHTML(doc,resources);
  const {host,out}=await mountSnapshot(doc,resources,!block);
  const view=block ? out.querySelector("[data-block-id]") : host;
  if(!view)throw Error("Missing component");
  if(format==="svg"){
    const svg=view.querySelector("svg:not(button svg)");
    if(svg)return new XMLSerializer().serializeToString(svg);
    const image=view.querySelector("img");
    if(image?.src.startsWith("blob:")||image?.src.startsWith("data:image/svg+xml"))
      return (await fetch(image.src)).text();
    throw Error("Missing SVG");
  }
  document.body.replaceChildren(view);
  const style=document.createElement("style");
  style.textContent="body{margin:0;padding:0;background:white;min-height:0}body>article,body>section{width:100%;max-width:none;margin:0;box-shadow:none;border:0} .ks-block,figure,tr{break-inside:avoid}button,.ks-lab-inputs,.ks-toolbar,.ks-figure-tools,.ks-chart-controls{display:none!important}pre{white-space:pre-wrap} .ks-figure,.ks-table-wrap{max-height:none;overflow:visible}";
  document.head.append(style);
  await document.fonts.ready;
  return {width:840,height:Math.max(1,Math.ceil(view.getBoundingClientRect().bottom)),
    ends:[...view.querySelectorAll(".ks-block,p,li,tr,figure")].map(e=>Math.ceil(e.getBoundingClientRect().bottom))};
}
