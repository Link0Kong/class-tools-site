import { node, btn, dialog, copy, download, toast } from "./ui.js";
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
export async function shareArticle(entry) {
  const { doc = entry.document } = entry;
  const url = new URL("/knowledge/", location.origin);
  url.searchParams.set("article", doc.id);
  if (entry.scope === "public" && entry.share) url.searchParams.set("share", entry.share);
  const { default: qrcode } = await import("./vendor/qrcode.mjs");
  const qr = qrcode(0, "M");
  qr.addData(url.href);
  qr.make();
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
  g.fillText(entry.scope === "public" ? "扫码阅读" : "扫码后验证阅读权限", x0, 345);
  const link = node("input", {
    readonly: true,
    value: url.href,
    "aria-label": "分享链接",
    class: "wide",
  });
  const actions = node(
    "div",
    { class: "actions" },
    btn("复制链接", () => copy(url.href)),
    btn("保存封面卡", async () => download(fileLabel(doc.title) + "-分享.png", await blobCanvas(card))),
  );
  if (navigator.share)
    actions.prepend(
      btn(
        "系统分享",
        async () => {
          try {
            await navigator.share({
              title: doc.title,
              text: doc.summary,
              url: url.href,
            });
          } catch (e) {
            if (e.name !== "AbortError") throw e;
          }
        },
        "primary",
      ),
    );
  dialog("分享文章", card, link, actions);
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
  const stop = renderDocument(out, doc, { eager: true, resolveAsset: resources.resolveAsset });
  try {
    const cover = withCover && coverId(doc.cover);
    if (cover)
      host.prepend(node("img", { class: "cover", alt: doc.title, src: await resources.data(cover) }));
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
async function trustedText(path) {
  const result = await fetch(new URL(path, import.meta.url), {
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
  const script = (
    runtime +
    '\n;(()=>{const rows=JSON.parse(document.getElementById("experiments").textContent);for(const [id,b] of rows){const h=document.getElementById(id);if(window.knowledgeOffline.canRender(b)){window.knowledgeOffline.render(h,b).catch(()=>{});}}})();'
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
        "\nbody{font:18px/1.7 system-ui,sans-serif;max-width:820px;margin:auto;padding:20px}img{max-width:100%;height:auto}pre{white-space:pre-wrap}details{margin:.75em 0}summary{cursor:pointer}",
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
      doc.minRendererVersion <= 1 &&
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
      doc.minRendererVersion <= 1 &&
      b.version === 1 &&
      [
        "function",
        "geometry",
        "interactive",
        "controls",
        "animation",
        "steps",
        "code-trace",
        "quiz",
      ].includes(b.type) &&
      !b.props.chart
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
      ]);
    }
    if (b.type === "quiz") {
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
export function exportDialog({ authorizeExport, assets }) {
  let running = false;
  const state = node("p", { role: "status" });
  const actions = node("div", { class: "menu" });
  for (const [format, label] of [
    ["kmd", "KMD"],
    ["md", "Markdown"],
    ["json", "结构化 JSON"],
    ["png", "文章长图"],
    ["pdf", "静态 PDF"],
    ["html", "离线 HTML"],
  ]) {
    actions.append(
      btn(label, async () => {
        if (running) return;
        running = true;
        state.textContent = "正在核验权限并准备导出…";
        try {
          const current = await authorizeExport(format);
          const name = fileLabel(current.title);
          const resources = exportImages(assets);
          if (format === "pdf" || format === "png") {
            const snapshot = await mountSnapshot(current, resources, true);
            try {
              if (snapshot.host.scrollWidth * snapshot.host.scrollHeight > 30000000)
                throw Error("文章超过本机单张快照上限，请分节导出或使用 KMD。");
              const bitmap = await (
                await images()
              ).toCanvas(snapshot.host, {
                pixelRatio: 1,
                backgroundColor: getComputedStyle(snapshot.host).backgroundColor,
                skipFonts: true,
              });
              if (format === "png") {
                download(name + ".png", await blobCanvas(bitmap));
              } else {
                const { jsPDF } = await loadExportLibrary("jspdf.js", "jspdf");
                const pdf = new jsPDF({
                  orientation: "portrait",
                  unit: "mm",
                  format: "a4",
                  compress: true,
                });
                pdf.setProperties({ title: current.title });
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
                download(name + ".pdf", pdf.output("blob"));
              }
            } finally {
              snapshot.dispose();
            }
          } else {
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
          state.textContent = "导出内容已准备好。";
        } catch (e) {
          state.textContent = e.message;
        } finally {
          running = false;
        }
      }),
    );
  }
  dialog(
    "导出文章",
    node("p", {}, "静态格式使用实验的初始状态。离线 HTML 保留可用的参数实验、步骤和自测。"),
    actions,
    state,
  );
}
