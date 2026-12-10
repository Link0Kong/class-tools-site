import { nativeFormula } from "../../../mp-class-tools/tests/knowledge_math.mjs";
import katex from "katex";
const xml = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c],
  );
const num = (s, d = 0) => (Number.isFinite(Number(s)) ? Math.max(-8192, Math.min(8192, Number(s))) : d);
const paint = (s, d) => (/^(?:#[a-fA-F0-9]{3,8}|[a-zA-Z]{1,18})$/.test(s || "") ? s : d);
const svg = (w, h, body) =>
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '">' + body + "</svg>";
export function safeGraphic(s) {
  return (
    typeof s === "string" &&
    s.length <= 1024 * 1024 &&
    /^\s*<svg\b/i.test(s) &&
    !/<!|<\?|<(?:script|style|image|foreignObject|iframe|use|a|animate|set)\b|\s(?:on[\w-]+|(?:xlink:)?href|style)\s*=|url\(\s*[^#]/i.test(
      s,
    )
  );
}
export function formula(tex) {
  const src = katex.renderToString(tex, {
    output: "mathml",
    displayMode: true,
    trust: false,
    maxExpand: 200,
    maxSize: 12,
    throwOnError: true,
    strict: "ignore",
  });
  return decodeURIComponent(nativeFormula(src).url.split(",").slice(1).join(","));
}

export function drawing(p) {
  const shapes = p.shapes || [],
    byId = new Map(shapes.map((s) => [s.id, s]));
  const width = Math.max(32, num(p.width, 640)),
    height = Math.max(32, num(p.height, 360));
  const body = [];
  if (p.background)
    body.push(
      '<rect width="' + width + '" height="' + height + '" fill="' + paint(p.background, "none") + '"/>',
    );
  if (p.backdrop && safeGraphic(p.backdrop)) body.push(p.backdrop);
  for (const s of shapes) {
    let x = num(s.x),
      y = num(s.y),
      w = num(s.w, 60),
      h = num(s.h, 40);
    const a = byId.get(s.from),
      b = byId.get(s.to);
    if ((s.kind === "line" || s.kind === "arrow") && a && b) {
      x = a.x + a.w / 2;
      y = a.y + a.h / 2;
      w = b.x + b.w / 2 - x;
      h = b.y + b.h / 2 - y;
    }
    const xx = x + w,
      yy = y + h,
      cx = (x + xx) / 2,
      cy = (y + yy) / 2;
    body.push(
      '<g fill="' +
        paint(s.fill, "none") +
        '" stroke="' +
        paint(s.stroke, "#426799") +
        '" stroke-width="2" transform="rotate(' +
        num(s.angle) +
        " " +
        cx +
        " " +
        cy +
        ')">',
    );
    if (s.kind === "rect")
      body.push(
        '<rect x="' +
          Math.min(x, xx) +
          '" y="' +
          Math.min(y, yy) +
          '" width="' +
          Math.abs(w) +
          '" height="' +
          Math.abs(h) +
          '"/>',
      );
    else if (s.kind === "circle")
      body.push(
        '<ellipse cx="' +
          cx +
          '" cy="' +
          cy +
          '" rx="' +
          Math.abs(w) / 2 +
          '" ry="' +
          Math.abs(h) / 2 +
          '"/>',
      );
    else if (s.kind === "text")
      body.push(
        '<text x="' +
          x +
          '" y="' +
          (y + 16) +
          '" fill="' +
          paint(s.fill, "#324c58") +
          '" stroke="none" font-size="16">' +
          xml(s.text) +
          "</text>",
      );
    else {
      body.push('<line x1="' + x + '" y1="' + y + '" x2="' + xx + '" y2="' + yy + '"/>');
      if (s.kind === "arrow") {
        const t = Math.atan2(h, w);
        body.push(
          '<path fill="none" d="M' +
            (xx - 9 * Math.cos(t - 0.5)) +
            " " +
            (yy - 9 * Math.sin(t - 0.5)) +
            " L" +
            xx +
            " " +
            yy +
            " L" +
            (xx - 9 * Math.cos(t + 0.5)) +
            " " +
            (yy - 9 * Math.sin(t + 0.5)) +
            '"/>',
        );
      }
    }
    body.push("</g>");
  }
  return svg(width, height, body.join(""));
}
// Flowchart and sequence relations are published as labeled local graphics. Other grammars retain their authored description.
export function diagram(source) {
  const nodes = new Map(),
    edges = [];
  const name = (id, label) => {
    if (!nodes.has(id) || label) nodes.set(id, label || id);
  };
  const expr =
    /([\w\u3400-\u9fff-]+)(?:\s*[\[({]+\s*["']?([^\]\)\}"']+)["']?[\])}]+)?\s*(?:-->|---|==>|-\.->|->>|-->>|->|--\|>)\s*(?:\|([^|]*)\|)?\s*([\w\u3400-\u9fff-]+)(?:\s*[\[({]+\s*["']?([^\]\)\}"']+)["']?[\])}]+)?(?:\s*:\s*(.*))?/g;
  for (const line of String(source).split(/[;\n]/)) {
    for (const m of line.matchAll(expr)) {
      name(m[1], m[2]);
      name(m[4], m[5]);
      edges.push([m[1], m[4], m[3] || m[6] || ""]);
    }
  }
  if (!edges.length || nodes.size > 60) return "";
  const lines = [],
    height = 66 * edges.length + 12;
  for (const [i, [a, b, label]] of edges.entries()) {
    const y = 8 + i * 66;
    for (const [x, id] of [
      [4, a],
      [254, b],
    ]) {
      lines.push(
        '<rect x="' + x + '" y="' + y + '" width="142" height="44" rx="7" fill="#eaf2f3" stroke="#467481"/>',
        '<text x="' +
          (x + 8) +
          '" y="' +
          (y + 27) +
          '" fill="#244250" font-size="15">' +
          xml(nodes.get(id).slice(0, 16)) +
          "</text>",
      );
    }
    lines.push(
      '<path d="M148 ' + (y + 22) + ' H250 m-7 -4 7 4 -7 4" fill="none" stroke="#467481" stroke-width="2"/>',
    );
    if (label)
      lines.push(
        '<text x="155" y="' +
          (y + 15) +
          '" font-size="11" fill="#385967">' +
          xml(label.slice(0, 14)) +
          "</text>",
      );
  }
  return svg(400, height, lines.join(""));
}
