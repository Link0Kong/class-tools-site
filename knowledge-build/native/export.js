import { sections, renderBlock } from "./blocks.js";
import { makePdf, assetSvg } from "./pdf.js";
import { safeGraphic } from "./visual.js";
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (k) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[k],
  );
function staticCards(doc) {
  const cards = [];
  const presenter = {
    static: true,
    card(title) {
      const c = { title, lines: [], fields: [], media: [], table: [], graph: [] };
      cards.push(c);
      return c;
    },
    field(c, id, label, value) {
      c.fields.push({ id, label, value });
    },
    button() {},
    value() {
      return "";
    },
  };
  for (const row of sections(doc.blocks)) {
    renderBlock(
      presenter,
      row,
      {},
      {
        asset: (c, id, alt) => c.media.push({ id, alt }),
        link: (c, label, url) => c.lines.push(label + " · " + url),
        note: () => {},
      },
    );
    const card = cards[cards.length - 1];
    if (card.graph.length) {
      const colors = ["#277b75", "#4b6eae", "#bb624a"];
      const paths = card.graph.map(
        (curve, i) =>
          '<polyline fill="none" stroke="' +
          colors[i % 3] +
          '" stroke-width="2" points="' +
          curve.points.map(([x, y]) => (x * 440).toFixed(2) + "," + (y * 190).toFixed(2)).join(" ") +
          '"/>',
      );
      card.media.push({
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 190">' + paths.join("") + "</svg>",
        alt: "实验初始图形",
      });
    }
  }
  return cards;
}
export function htmlFile(doc, runtime) {
  const assets = new Map((doc.exchangeAssets || []).map((a) => [a.id, a]));
  const content = staticCards(doc)
    .map((c, i) => {
      const media = c.media
        .map((m) => {
          const a = assets.get(m.id);
          const src = a
            ? "data:" + a.mime + ";base64," + a.data
            : m.svg
              ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(m.svg)
              : "";
          return src ? '<img src="' + esc(src) + '" alt="' + esc(m.alt) + '">' : esc(m.alt);
        })
        .join("");
      return (
        "<section><h2>" +
        esc(c.title) +
        '</h2><div id="b' +
        i +
        '">' +
        c.lines.map((x) => "<p>" + esc(x) + "</p>").join("") +
        media +
        (c.table.length
          ? "<table>" +
            c.table.map((r) => "<tr>" + r.map((v) => "<td>" + esc(v) + "</td>").join("") + "</tr>").join("") +
            "</table>"
          : "") +
        "</div></section>"
      );
    })
    .join("");
  const data = JSON.stringify(sections(doc.blocks).map((r) => r.block)).replace(/</g, "\\u003c");
  return (
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; connect-src \'none\'"><title>' +
    esc(doc.title) +
    "</title><style>body{max-width:52rem;margin:auto;padding:1.2rem;font:1rem/1.65 system-ui}img,svg{max-width:100%}p{white-space:pre-wrap}td,th{padding:.35rem;border:1px solid #aaa}button,input,select{font:inherit;margin:.25rem}</style><h1>" +
    esc(doc.title) +
    "</h1><p>" +
    esc(doc.summary) +
    "</p>" +
    content +
    "<script>" +
    String(runtime).replace(/<\/script/gi, "<\\/script") +
    "</script><script>var b=" +
    data +
    ';b.forEach(function(x,i){if(knowledgeOffline.canRender(x))knowledgeOffline.render(document.getElementById("b"+i),x)});</script></html>'
  );
}
export function pdfFile(doc) {
  return makePdf(doc, staticCards(doc));
}

export function posterFile(doc) {
  const width = 900,
    margin = 38,
    parts = [],
    assets = new Map((doc.exchangeAssets || []).map((a) => [a.id, a]));
  let y = margin;
  function advance(height) {
    y += height;
    if (y > 16000) throw Error("文章超过单张长图上限，请选择 PDF 或 HTML");
  }
  function text(value, size = 23) {
    if (!value) return;
    for (const line of String(value).split("\n")) {
      const chars = Array.from(line),
        n = Math.floor((width - margin * 2) / size);
      for (let i = 0; i < Math.max(chars.length, 1); i += n) {
        advance(size * 1.5);
        parts.push(
          '<text x="' +
            margin +
            '" y="' +
            y +
            '" fill="#1d343c" font-size="' +
            size +
            '">' +
            esc(chars.slice(i, i + n).join("")) +
            "</text>",
        );
      }
    }
  }
  function media(m) {
    const a = assets.get(m.id),
      svg = m.svg || (a?.mime === "image/svg+xml" ? assetSvg(a) : "");
    if (svg && safeGraphic(svg)) {
      const bounds = /\bviewBox=["']([^"']+)["']/i
        .exec(svg)?.[1]
        .split(/[\s,]+/)
        .map(Number);
      const [x, z, w, h] = bounds?.length === 4 && bounds[2] > 0 && bounds[3] > 0 ? bounds : [0, 0, 640, 360];
      const scale = Math.min((width - margin * 2) / w, 360 / h);
      advance(10);
      parts.push(
        '<g transform="matrix(' +
          [scale, 0, 0, scale, margin - x * scale, y - z * scale].join(" ") +
          ')">' +
          svg.replace(/^\s*<svg\b[^>]*>/i, "<g>").replace(/<\/svg>\s*$/i, "</g>") +
          "</g>",
      );
      advance(h * scale);
    } else if (a?.mime === "image/png") {
      advance(10);
      parts.push(
        '<image x="' +
          margin +
          '" y="' +
          y +
          '" width="' +
          (width - margin * 2) +
          '" height="320" preserveAspectRatio="xMidYMid meet" xlink:href="data:image/png;base64,' +
          a.data +
          '"/>',
      );
      advance(320);
    }
    if (m.alt) text(m.alt, 18);
  }
  text(doc.title, 34);
  text(doc.summary);
  if (doc.cover) media({ id: doc.cover.replace(/^asset:/, "") });
  for (const c of staticCards(doc)) {
    advance(16);
    text(c.title, 27);
    c.lines.forEach((t) => text(t));
    c.media.forEach(media);
    c.table.forEach((row) => text(row.join("    "), 19));
  }
  advance(margin);
  const height = Math.ceil(y);
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' +
    width +
    '" height="' +
    height +
    '" viewBox="0 0 ' +
    width +
    " " +
    height +
    '"><rect width="' +
    width +
    '" height="' +
    height +
    '" fill="#ffffff"/>' +
    parts.join("") +
    "</svg>"
  );
}
