import { unzlibSync, zlibSync } from "fflate";
import svgpath from "svgpath";
import { safeGraphic } from "./visual.js";

const number = (n) => (Number.isFinite(n) ? String(Number(n.toFixed(4))) : "0");
const hexText = (t) =>
  "<" +
  String(t)
    .split("")
    .map((c) => ("0000" + c.charCodeAt(0).toString(16)).slice(-4))
    .join("") +
  ">";
const numbers = (s) => (String(s || "").match(/[-+]?(?:\d*\.?\d+)(?:e[-+]?\d+)?/gi) || []).map(Number);
const decode = (s) =>
  s.replace(/&(lt|gt|amp|quot|apos);/g, (_, x) => ({ lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" })[x]);
function base64(s) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const out = new Uint8Array(Math.floor((s.replace(/=+$/, "").length * 6) / 8));
  let bits = 0,
    value = 0,
    j = 0;
  for (let i = 0; i < s.length; i++) {
    const n = alphabet.indexOf(s[i]);
    if (n < 0) continue;
    value = (value << 6) | n;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[j++] = (value >> bits) & 255;
    }
  }
  return out;
}
export function assetSvg(asset) {
  return decodeURIComponent(
    Array.from(base64(asset.data), (n) => "%" + ("0" + n.toString(16)).slice(-2)).join(""),
  );
}
function bytesHex(bytes) {
  const digits = "0123456789abcdef",
    chunks = [];
  for (let i = 0; i < bytes.length; i += 4096) {
    let s = "";
    for (let j = i; j < Math.min(bytes.length, i + 4096); j++)
      s += digits[bytes[j] >> 4] + digits[bytes[j] & 15];
    chunks.push(s);
  }
  return chunks.join("") + ">";
}
function png(asset) {
  const bytes = base64(asset.data),
    d = new DataView(bytes.buffer);
  if (d.getUint32(0) !== 0x89504e47) return null;
  const w = d.getUint32(16),
    h = d.getUint32(20),
    depth = bytes[24],
    kind = bytes[25];
  // The exchange service normalizes every accepted raster attachment to non-interlaced RGB/RGBA PNG.
  if (!w || !h || w * h > 4000000 || depth !== 8 || bytes[28] !== 0 || ![2, 6].includes(kind)) return null;
  const ids = [];
  let length = 0;
  for (let pos = 8; pos + 12 <= bytes.length; ) {
    const count = d.getUint32(pos),
      type = d.getUint32(pos + 4);
    if (count > bytes.length - pos - 12) return null;
    if (type === 0x49444154) {
      ids.push(bytes.subarray(pos + 8, pos + 8 + count));
      length += count;
    }
    pos += count + 12;
  }
  let compressed = new Uint8Array(length),
    at = 0;
  for (const id of ids) {
    compressed.set(id, at);
    at += id.length;
  }
  let predictor = 15;
  if (kind === 6) {
    const stride = w * 4,
      raw = unzlibSync(compressed, { out: new Uint8Array((stride + 1) * h) });
    const rgb = new Uint8Array(w * h * 3);
    let dst = 0;
    for (let y = 0; y < h; y++) {
      const off = y * (stride + 1) + 1,
        f = raw[off - 1];
      for (let j = 0; j < stride; j++) {
        const i = off + j,
          a = j >= 4 ? raw[i - 4] : 0,
          b = y ? raw[i - stride - 1] : 0,
          c = y && j >= 4 ? raw[i - stride - 5] : 0;
        const p = a + b - c,
          pa = Math.abs(p - a),
          pb = Math.abs(p - b),
          pc = Math.abs(p - c);
        const delta =
          f === 0
            ? 0
            : f === 1
              ? a
              : f === 2
                ? b
                : f === 3
                  ? (a + b) >> 1
                  : pa <= pb && pa <= pc
                    ? a
                    : pb <= pc
                      ? b
                      : c;
        raw[i] = (raw[i] + delta) & 255;
        if (j % 4 === 3) {
          const alpha = raw[i] / 255;
          for (let k = 3; k > 0; k--) rgb[dst++] = Math.round(255 + (raw[i - k] - 255) * alpha);
        }
      }
    }
    compressed = zlibSync(rgb, { level: 1 });
    predictor = 1;
  }
  const stream = bytesHex(compressed);
  const object =
    "<< /Type /XObject /Subtype /Image /Width " +
    w +
    " /Height " +
    h +
    " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [/ASCIIHexDecode /FlateDecode] /DecodeParms [null << /Predictor " +
    predictor +
    " /Colors 3 /Columns " +
    w +
    " /BitsPerComponent 8 >>] /Length " +
    stream.length +
    " >>\nstream\n" +
    stream +
    "\nendstream";
  return { w, h, object };
}
function rgb(raw) {
  const colors = {
    black: "#000000",
    white: "#ffffff",
    gray: "#808080",
    red: "#ff0000",
    green: "#008000",
    blue: "#0000ff",
    teal: "#008080",
    orange: "#ffa500",
    purple: "#800080",
    yellow: "#ffff00",
  };
  let hex = colors[raw] || raw || "";
  if (/^#[0-9a-f]{3}$/i.test(hex))
    hex =
      "#" +
      hex
        .slice(1)
        .split("")
        .map((x) => x + x)
        .join("");
  if (!/^#[0-9a-f]{6,8}$/i.test(hex)) return "0 0 0";
  return [1, 3, 5].map((i) => number(parseInt(hex.slice(i, i + 2), 16) / 255)).join(" ");
}
function transform(input) {
  let code = "";
  for (const m of String(input || "").matchAll(/(translate|scale|rotate|matrix)\s*\(([^)]*)\)/g)) {
    const v = numbers(m[2]);
    let matrix;
    if (m[1] === "translate") matrix = [1, 0, 0, 1, v[0], v[1] || 0];
    if (m[1] === "scale") matrix = [v[0], 0, 0, v[1] ?? v[0], 0, 0];
    if (m[1] === "matrix" && v.length === 6) matrix = v;
    if (m[1] === "rotate") {
      const a = (v[0] * Math.PI) / 180,
        c = Math.cos(a),
        s = Math.sin(a),
        x = v[1] || 0,
        y = v[2] || 0;
      matrix = [c, s, -s, c, x - x * c + y * s, y - x * s - y * c];
    }
    if (matrix) code += matrix.map(number).join(" ") + " cm\n";
  }
  return code;
}
function geometry(d) {
  const path = svgpath(d).abs().unshort().unarc(),
    ops = [];
  if (path.err) return "";
  path.iterate((s, _, x, y) => {
    const [kind, ...v] = s;
    let a = v,
      end;
    if (kind === "M") end = "m";
    else if (kind === "L") end = "l";
    else if (kind === "H") {
      a = [v[0], y];
      end = "l";
    } else if (kind === "V") {
      a = [x, v[0]];
      end = "l";
    } else if (kind === "C") end = "c";
    else if (kind === "Q") {
      a = [
        x + (2 / 3) * (v[0] - x),
        y + (2 / 3) * (v[1] - y),
        v[2] + (2 / 3) * (v[0] - v[2]),
        v[3] + (2 / 3) * (v[1] - v[3]),
        v[2],
        v[3],
      ];
      end = "c";
    } else if (kind.toUpperCase() === "Z") {
      ops.push("h");
      return;
    }
    if (end) ops.push(a.map(number).join(" ") + " " + end);
  });
  return ops.join("\n");
}
function vector(svg) {
  if (!safeGraphic(svg)) return null;
  const stack = [],
    out = [];
  let bounds,
    depth = 0;
  for (const token of svg.match(/<[^>]+>|[^<]+/g) || []) {
    if (token.startsWith("</")) {
      if (stack.length) {
        stack.pop();
        out.push("Q");
      }
      continue;
    }
    const p = stack[stack.length - 1];
    if (!token.startsWith("<")) {
      if (p?.tag === "text" && p.visible) {
        out.push(
          "BT /F1 " +
            number(parseFloat(p.font) || 14) +
            " Tf 1 0 0 -1 " +
            number(p.x) +
            " " +
            number(p.y) +
            " Tm " +
            hexText(decode(token)) +
            " Tj ET",
        );
      }
      continue;
    }
    const tag = /^<([\w:-]+)/.exec(token)?.[1];
    if (!tag) continue;
    const attr = {};
    for (const m of token.matchAll(/\s([\w:-]+)\s*=\s*(["'])(.*?)\2/g)) attr[m[1]] = decode(m[3]);
    const n = (k) => parseFloat(attr[k]) || 0;
    const fill = attr.fill ?? p?.fill ?? "black",
      stroke = attr.stroke ?? p?.stroke ?? "none";
    const style = {
      tag,
      fill,
      stroke,
      font: attr["font-size"] || p?.font,
      x: n("x"),
      y: n("y"),
      visible:
        (p?.visible ?? true) && !["defs", "clipPath", "mask", "title", "desc", "metadata"].includes(tag),
    };
    if (!bounds && tag === "svg") {
      bounds = numbers(attr.viewBox);
      if (bounds.length !== 4) bounds = [0, 0, n("width") || 400, n("height") || 190];
    }
    out.push("q");
    if (depth++ > 10000) return null;
    if (style.visible) {
      out.push(transform(attr.transform), rgb(fill) + " rg", rgb(stroke) + " RG");
      if (attr["stroke-width"]) out.push(number(n("stroke-width")) + " w");
      let shape = "";
      if (tag === "line") shape = [n("x1"), n("y1"), "m", n("x2"), n("y2"), "l"].join(" ");
      else if (tag === "rect") shape = [n("x"), n("y"), n("width"), n("height"), "re"].join(" ");
      else if (tag === "path") shape = geometry(attr.d || "");
      else if (tag === "polyline" || tag === "polygon")
        shape = geometry("M" + (attr.points || "") + (tag === "polygon" ? "Z" : ""));
      else if (tag === "circle" || tag === "ellipse") {
        const x = n("cx"),
          y = n("cy"),
          rx = n("rx") || n("r"),
          ry = n("ry") || n("r");
        shape = geometry(
          "M" +
            (x - rx) +
            " " +
            y +
            "a" +
            rx +
            " " +
            ry +
            " 0 1 0 " +
            2 * rx +
            " 0a" +
            rx +
            " " +
            ry +
            " 0 1 0 " +
            -2 * rx +
            " 0Z",
        );
      }
      if (shape)
        out.push(
          shape,
          tag === "line"
            ? stroke === "none"
              ? "n"
              : "S"
            : fill !== "none"
              ? stroke === "none"
                ? "f"
                : "B"
              : stroke === "none"
                ? "n"
                : "S",
        );
    }
    if (token.endsWith("/>")) out.push("Q");
    else stack.push(style);
  }
  if (!bounds || bounds[2] <= 0 || bounds[3] <= 0) return null;
  return {
    w: bounds[2],
    h: bounds[3],
    code: "1 0 0 1 " + number(-bounds[0]) + " " + number(-bounds[1]) + " cm\n" + out.join("\n"),
  };
}
export function makePdf(doc, cards) {
  const assets = new Map((doc.exchangeAssets || []).map((a) => [a.id, a])),
    objects = [
      "<< /Type /Catalog /Pages 2 0 R >>",
      "",
      "<< /Type /Font /Subtype /Type0 /BaseFont /STSong-Light /Encoding /UniGB-UCS2-H /DescendantFonts [4 0 R] >>",
      "<< /Type /Font /Subtype /CIDFontType0 /BaseFont /STSong-Light /CIDSystemInfo << /Registry (Adobe) /Ordering (GB1) /Supplement 4 >> /FontDescriptor 5 0 R /DW 1000 >>",
      "<< /Type /FontDescriptor /FontName /STSong-Light /Flags 6 /FontBBox [-25 -254 1000 880] /ItalicAngle 0 /Ascent 880 /Descent -120 /CapHeight 737 /StemV 58 >>",
    ];
  const pages = [],
    images = new Map();
  let ops = [],
    cursor = 790;
  const page = () => {
    pages.push(ops);
    ops = [];
    cursor = 790;
  };
  const reserve = (h) => {
    if (cursor - h < 45) page();
  };
  const text = (s) => {
    for (const row of String(s ?? "").split("\n")) {
      const chars = Array.from(row);
      for (let i = 0; i < Math.max(1, chars.length); i += 42) {
        reserve(16);
        ops.push(
          "BT /F1 11 Tf 1 0 0 1 48 " +
            number(cursor) +
            " Tm " +
            hexText(chars.slice(i, i + 42).join("")) +
            " Tj ET",
        );
        cursor -= 16;
      }
    }
  };
  const image = (m) => {
    try {
      const a = assets.get(m.id);
      let g;
      if (a?.mime === "image/png") {
        g = images.get(a.id);
        if (!g) {
          g = png(a);
          if (g) {
            g.id = objects.push(g.object);
            delete g.object;
            images.set(a.id, g);
          }
        }
      } else {
        let svg = m.svg;
        if (!svg && a?.mime === "image/svg+xml")
          svg = decodeURIComponent(
            Array.from(base64(a.data), (n) => "%" + ("0" + n.toString(16)).slice(-2)).join(""),
          );
        if (svg) g = vector(svg);
      }
      if (g) {
        const scale = Math.min(1, 499 / g.w, 210 / g.h),
          w = g.w * scale,
          h = g.h * scale;
        reserve(h + 10);
        const matrix = g.id ? [w, 0, 0, h, 48, cursor - h] : [scale, 0, 0, -scale, 48, cursor];
        ops.push("q " + matrix.map(number).join(" ") + " cm", g.id ? "/I" + g.id + " Do" : g.code, "Q");
        cursor -= h + 10;
      }
    } catch {
      /* A caption stays available for unsupported graphic features. */
    }
    if (m.alt) text(m.alt);
  };
  text(doc.title);
  text(doc.summary);
  if (doc.cover) image({ id: doc.cover.replace(/^asset:/, ""), alt: "" });
  for (const c of cards) {
    if (c.title) text(c.title);
    c.lines.forEach(text);
    c.media.forEach(image);
    for (const row of c.table) text(row.join("    "));
    cursor -= 8;
  }
  page();
  const kids = [],
    refs = [...images.values()].map((g) => "/I" + g.id + " " + g.id + " 0 R").join(" ");
  for (const commands of pages) {
    const id = objects.length + 1;
    kids.push(id + " 0 R");
    const stream = commands.join("\n") + "\n";
    objects.push(
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> /XObject << " +
        refs +
        " >> >> /Contents " +
        (id + 1) +
        " 0 R >>",
      "<< /Length " + stream.length + " >>\nstream\n" + stream + "endstream",
    );
  }
  objects[1] = "<< /Type /Pages /Count " + pages.length + " /Kids [" + kids.join(" ") + "] >>";
  let out = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((obj, i) => {
    offsets.push(out.length);
    out += i + 1 + " 0 obj\n" + obj + "\nendobj\n";
  });
  const xref = out.length;
  out +=
    "xref\n0 " +
    offsets.length +
    "\n0000000000 65535 f \n" +
    offsets
      .slice(1)
      .map((n) => ("0000000000" + n).slice(-10) + " 00000 n \n")
      .join("");
  return out + "trailer\n<< /Size " + offsets.length + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n";
}
