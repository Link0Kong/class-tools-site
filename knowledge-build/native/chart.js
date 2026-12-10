// Keep original values in the table, including missing samples and multidimensional points.
import { expression } from "../../tools/knowledge/core/expression.js";
const palette = ["#277b75", "#4b6eae", "#bb624a", "#80619d", "#b4822b", "#43899c"];
const color = (i) => palette[i % palette.length];
const scalar = (v) =>
  typeof v === "number" && Number.isFinite(v)
    ? v
    : typeof v === "string" && v.trim() && Number.isFinite(Number(v))
      ? Number(v)
      : null;
const show = (v) =>
  v == null || v === ""
    ? "缺失"
    : Array.isArray(v)
      ? v.map(show).join("，")
      : typeof v === "object"
        ? JSON.stringify(v)
        : String(v);
const number = (x) => Number(x.toFixed(2));
const line = (x, y, xx, yy, stroke, width = 2) =>
  '<line x1="' +
  number(x) +
  '" y1="' +
  number(y) +
  '" x2="' +
  number(xx) +
  '" y2="' +
  number(yy) +
  '" stroke="' +
  stroke +
  '" stroke-width="' +
  width +
  '"/>';
const dot = (x, y, r, fill) =>
  '<circle cx="' + number(x) + '" cy="' + number(y) + '" r="' + number(r) + '" fill="' + fill + '"/>';
const rect = (x, y, w, h, fill) =>
  '<rect x="' +
  number(x) +
  '" y="' +
  number(y) +
  '" width="' +
  number(w) +
  '" height="' +
  number(h) +
  '" fill="' +
  fill +
  '"/>';
const path = (points, fill, stroke, close = false) =>
  points.length
    ? '<path d="M' +
      points.map(([x, y]) => number(x) + " " + number(y)).join(" L") +
      (close ? " Z" : "") +
      '" fill="' +
      fill +
      '" stroke="' +
      stroke +
      '" stroke-width="2"/>'
    : "";
function scale(values, minPixel, maxPixel, withZero = false) {
  let lo = withZero ? 0 : Infinity,
    hi = withZero ? 0 : -Infinity;
  for (const v of values)
    if (v !== null && Number.isFinite(v)) {
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
  if (lo === hi || lo > hi) return () => (minPixel + maxPixel) / 2;
  const norm = Math.max(Math.abs(lo), Math.abs(hi)) || 1;
  return (v) => minPixel + (maxPixel - minPixel) * ((v / norm - lo / norm) / (hi / norm - lo / norm));
}
function picture(parts) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 190">' + parts.join("") + "</svg>";
}
const bounds = { left: 12, right: 448, top: 8, bottom: 178 };
export function chart(c, p, env, table) {
  const kind = p.kind || "bar",
    labels = p.labels || [],
    series = p.series || [],
    parts = [];
  const values = series.map((s) =>
    (s.values || []).map((raw) => {
      if (!env || typeof raw !== "string" || !raw.trim() || scalar(raw) !== null) return raw;
      try {
        return expression(raw)(env);
      } catch {
        return raw;
      }
    }),
  );
  if (p.xLabel || p.yLabel) c.lines.push([p.xLabel, p.yLabel].filter(Boolean).join(" / "));
  if (p.source) c.lines.push(p.source);
  const total = values.reduce((n, v) => Math.max(n, v.length), labels.length);
  const indices = Array.from({ length: total }, (_, i) => i);
  const label = (i) => String(labels[i] ?? i + 1);
  if (kind === "graph" || kind === "sankey") {
    const links = p.links || [],
      names = [...new Set(labels.concat(links.flatMap((e) => [e.source, e.target])))];
    const pos = new Map(
      names
        .slice(0, 48)
        .map((n, i, list) => [
          n,
          [
            230 + 185 * Math.cos((i * 2 * Math.PI) / list.length),
            94 + 78 * Math.sin((i * 2 * Math.PI) / list.length),
          ],
        ]),
    );
    for (const edge of links) {
      const a = pos.get(edge.source),
        b = pos.get(edge.target);
      if (a && b)
        parts.push(
          line(
            ...a,
            ...b,
            color(1),
            kind === "sankey" ? Math.max(1, Math.min(9, Math.sqrt(Math.max(0, scalar(edge.value) || 0)))) : 1,
          ),
        );
    }
    for (const xy of pos.values()) parts.push(dot(...xy, 5, color(0)));
    table(
      ["起点", "终点", "权重"],
      links.map((e) => [e.source, e.target, show(e.value)]),
    );
  } else {
    table(
      ["项目", ...series.map((s) => s.name)],
      indices.map((i) => [label(i), ...values.map((v) => show(v[i]))]),
    );
    const { left, right, top, bottom } = bounds;
    const simple = values.map((v) => v.map(scalar));
    const y = scale(simple.flat(), bottom, top, ["bar", "area"].includes(kind));
    // The figure is a bounded preview. The table retains every original sample.
    const visible = Math.min(total, 80),
      slot = (right - left) / Math.max(1, visible);
    const x = (i) => left + slot * (i + 0.5);
    if (total > visible) c.lines.push("图形预览前 " + visible + " 项，完整数据见表格。");
    if (["bar", "line", "area", "metric"].includes(kind)) {
      if (kind === "bar" || kind === "area") parts.push(line(left, y(0), right, y(0), "#87949a", 1));
      simple.forEach((row, s) => {
        const ink = color(s);
        let segment = [];
        const close = () => {
          if (!segment.length) return;
          if (kind === "area")
            parts.push(
              path(
                [[segment[0][0], y(0)], ...segment, [segment[segment.length - 1][0], y(0)]],
                ink,
                ink,
                true,
              ),
            );
          else if (segment.length > 1) parts.push(path(segment, "none", ink));
          else parts.push(dot(...segment[0], 2, ink));
          segment = [];
        };
        row.slice(0, visible).forEach((v, i) => {
          if (v === null) {
            close();
            return;
          }
          if (kind === "bar") {
            const w = (slot * 0.84) / simple.length;
            parts.push(
              rect(
                left + i * slot + slot * 0.08 + s * w,
                Math.min(y(v), y(0)),
                w,
                Math.abs(y(v) - y(0)),
                ink,
              ),
            );
          } else if (kind !== "metric") segment.push([x(i), y(v)]);
        });
        close();
        if (kind === "metric") c.lines.push(series[s].name + " · " + show(values[s][0]));
      });
    } else if (kind === "scatter" || kind === "heatmap") {
      const points = values.map((v) =>
        v.slice(0, visible).map((q, i) => (Array.isArray(q) ? q.map(scalar) : [i, scalar(q)])),
      );
      const valid = points.flat().filter((q) => q[0] !== null && q[1] !== null);
      const sx = scale(
          valid.map((q) => q[0]),
          left,
          right,
        ),
        sy = scale(
          valid.map((q) => q[1]),
          bottom,
          top,
        );
      const intensity = scale(
        valid.map((q) => q[2]),
        0.15,
        1,
      );
      points.forEach((row, s) =>
        row.forEach((q) => {
          if (q[0] === null || q[1] === null) return;
          if (kind === "scatter") parts.push(dot(sx(q[0]), sy(q[1]), 3, color(s)));
          else if (q[2] != null)
            parts.push(
              '<g opacity="' +
                number(intensity(q[2])) +
                '">' +
                rect(sx(q[0]) - 5, sy(q[1]) - 5, 10, 10, color(s)) +
                "</g>",
            );
        }),
      );
    } else if (kind === "pie") {
      const positive = (simple[0] || []).slice(0, visible).map((v) => Math.max(0, v || 0));
      const largest = Math.max(0, ...positive);
      if (largest) {
        const sum = positive.reduce((a, v) => a + v / largest, 0);
        let start = -Math.PI / 2;
        positive.forEach((v, i) => {
          if (!v) return;
          const angle = (v / largest / sum) * 2 * Math.PI;
          const steps = Math.max(2, Math.ceil(angle * 18));
          const points = [[230, 93]];
          for (let k = 0; k <= steps; k++)
            points.push([
              230 + 78 * Math.cos(start + (angle * k) / steps),
              93 + 78 * Math.sin(start + (angle * k) / steps),
            ]);
          parts.push(path(points, color(i), color(i), true));
          start += angle;
        });
      }
    } else if (kind === "radar" && visible >= 3) {
      const r = scale(simple.flat(), 0, 77, true);
      simple.forEach((row, s) => {
        const points = row
          .slice(0, visible)
          .map((v, i) =>
            v === null
              ? null
              : [
                  230 + r(v) * Math.cos((i * 2 * Math.PI) / visible - Math.PI / 2),
                  94 + r(v) * Math.sin((i * 2 * Math.PI) / visible - Math.PI / 2),
                ],
          );
        if (points.length === visible && points.every(Boolean))
          parts.push(path(points, "none", color(s), true));
      });
    } else if (kind === "boxplot") {
      const list = values
        .flatMap((row, s) =>
          row.slice(0, visible).map((v, i) => ({ v: Array.isArray(v) ? v.map(scalar) : [], i, s })),
        )
        .filter((q) => q.v.length === 5 && q.v.every((v) => v !== null));
      const fy = scale(
        list.flatMap((q) => q.v),
        bottom,
        top,
      );
      for (const q of list) {
        const [lo, q1, m, q3, hi] = q.v,
          mid = x(q.i),
          w = slot * 0.24,
          ink = color(q.s);
        parts.push(
          line(mid, fy(lo), mid, fy(hi), ink),
          rect(mid - w, Math.min(fy(q1), fy(q3)), 2 * w, Math.abs(fy(q3) - fy(q1)), ink),
          line(mid - w, fy(m), mid + w, fy(m), "#ffffff"),
        );
      }
    } else if (kind === "histogram") {
      const data = simple.flat().filter((v) => v !== null);
      if (data.length) {
        const bins = Array(12).fill(0),
          index = scale(data, 0, 11.99);
        for (const v of data) bins[Math.floor(index(v))]++;
        const sy = scale(bins, bottom, top, true);
        bins.forEach((n, i) =>
          parts.push(
            rect(left + (i * (right - left)) / 12, sy(n), (right - left) / 12 - 1, bottom - sy(n), color(0)),
          ),
        );
      }
    }
  }
  if (parts.length) c.media.push({ svg: picture(parts), alt: (c.title || "数据图表") + "，完整数值见表格" });
  if (!total && !(p.links || []).length) c.lines.push("暂无图表数据");
}
