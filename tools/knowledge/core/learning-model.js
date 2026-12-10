import { expression } from "./expression.js";
import { learningLabels, learningSummary, units } from "./learning-types.js";
export { learningLabels, learningSummary };
const fmt = (n) => (Number.isFinite(n) ? String(Number(n.toPrecision(8))) : "无定义");
const action = (key, label) => ({ key, label });
const input = (key, label, value, options) => ({ key, label, value: String(value), options: options || [] });
export function learningState(type, p) {
  switch (type) {
    case "flashcards":
      return { at: 0, flipped: false };
    case "glossary":
      return { search: "" };
    case "order-practice":
      return { order: p.steps.map((_, i) => (i + 1) % p.steps.length), checked: false };
    case "branching":
      return { path: [p.start] };
    case "parameter-sweep":
      return { from: String(p.from), to: String(p.to) };
    case "linear-fit":
      return { excluded: [] };
    case "unit-converter":
      return { from: p.from, to: p.to, value: String(p.value) };
    default:
      return {};
  }
}
export function learningChange(type, p, s, key, value) {
  if (key === "reset") return learningState(type, p);
  if (type === "flashcards") {
    if (key === "flip") return { ...s, flipped: !s.flipped };
    return { ...s, at: (s.at + (key === "prev" ? -1 : 1) + p.cards.length) % p.cards.length, flipped: false };
  }
  if (type === "order-practice") {
    if (key === "check") return { ...s, checked: true };
    const i = Number(key.slice(3)),
      order = s.order.slice();
    if (key.startsWith("up:") && i > 0 && i < order.length)
      [order[i - 1], order[i]] = [order[i], order[i - 1]];
    return { order, checked: false };
  }
  if (type === "branching") {
    if (key === "back" && s.path.length > 1) return { path: s.path.slice(0, -1) };
    const current = p.nodes.find((n) => n.id === s.path[s.path.length - 1]);
    if (current?.choices.some((c) => "go:" + c.to === key) && s.path.length < 32)
      return { path: [...s.path, key.slice(3)] };
    return s;
  }
  if (type === "linear-fit" && key.startsWith("point:")) {
    const i = Number(key.slice(6));
    return { excluded: s.excluded.includes(i) ? s.excluded.filter((v) => v !== i) : [...s.excluded, i] };
  }
  if (Object.prototype.hasOwnProperty.call(s, key)) return { ...s, [key]: value };
  return s;
}
export function fitLine(points) {
  if (points.length < 2) return null;
  const mean = (key) => points.reduce((acc, p) => acc + p[key], 0) / points.length;
  const mx = mean("x"),
    my = mean("y");
  let xx = 0,
    xy = 0,
    yy = 0;
  for (const { x, y } of points) {
    xx += (x - mx) ** 2;
    xy += (x - mx) * (y - my);
    yy += (y - my) ** 2;
  }
  if (!xx) return null;
  const slope = xy / xx,
    intercept = my - slope * mx;
  const residuals = points.map((p) => p.y - (my + slope * (p.x - mx)));
  return { slope, intercept, r2: yy ? 1 - residuals.reduce((s, r) => s + r * r, 0) / yy : null, residuals };
}
export function learningView(type, p, s) {
  const v = { title: learningLabels[type], lines: [], actions: [], fields: [], links: [] };
  switch (type) {
    case "flashcards": {
      const card = p.cards[s.at];
      v.lines = [s.at + 1 + " / " + p.cards.length, card.front, ...(s.flipped ? [card.back] : [])];
      v.actions = [
        action("prev", "上一张"),
        action("flip", s.flipped ? "收起答案" : "查看答案"),
        action("next", "下一张"),
      ];
      break;
    }
    case "glossary":
      v.fields = [input("search", "查找术语", s.search)];
      v.lines = p.entries
        .filter((e) => (e.term + " " + e.definition).toLowerCase().includes(s.search.trim().toLowerCase()))
        .map((e) => e.term + " · " + e.definition);
      if (!v.lines.length) v.lines = ["没有匹配的术语"];
      break;
    case "source-card":
      v.links = p.sources
        .filter((t) => /^https?:\/\//i.test(t.url))
        .map((t) => ({ label: t.title, url: t.url, detail: t.publisher + " · " + t.note }));
      break;
    case "order-practice":
      v.lines = [p.prompt, ...s.order.map((idx, i) => i + 1 + ". " + p.steps[idx])];
      v.actions = [
        ...s.order.slice(1).map((idx, i) => action("up:" + (i + 1), "上移「" + p.steps[idx] + "」")),
        action("check", "检查顺序"),
      ];
      if (s.checked) v.lines.push(s.order.every((idx, i) => idx === i) ? "顺序正确" : "请再调整顺序");
      break;
    case "branching": {
      const current = p.nodes.find((n) => n.id === s.path[s.path.length - 1]);
      if (!current) {
        v.lines = ["未找到该分支"];
        break;
      }
      v.lines = [current.text];
      v.actions = current.choices.map((c) => action("go:" + c.to, c.label));
      if (s.path.length > 1) v.actions.push(action("back", "返回上一步"));
      break;
    }
    case "parameter-sweep": {
      v.fields = [input("from", "起点", s.from), input("to", "终点", s.to)];
      v.lines = [p.yLabel + " = " + p.expression, p.xLabel + " → " + p.yLabel];
      try {
        const fn = expression(p.expression),
          a = Number(s.from),
          b = Number(s.to);
        if (!s.from.trim() || !s.to.trim() || !Number.isFinite(a) || !Number.isFinite(b) || a === b)
          throw Error();
        for (let i = 0; i < p.samples; i++) {
          const x = a + ((b - a) * i) / (p.samples - 1);
          v.lines.push(fmt(x) + " → " + fmt(fn({ x })));
        }
      } catch {
        v.lines.push("请检查表达式与扫描区间");
      }
      break;
    }
    case "linear-fit": {
      const points = p.points.filter((_, i) => !s.excluded.includes(i)),
        fit = fitLine(points);
      v.lines = [p.xLabel + " / " + p.yLabel];
      if (fit)
        v.lines.push(
          "斜率 " +
            fmt(fit.slope) +
            " · 截距 " +
            fmt(fit.intercept) +
            " · R² " +
            (fit.r2 == null ? "无定义" : fmt(fit.r2)),
          ...points.map((d, i) => fmt(d.x) + ", " + fmt(d.y) + " · 残差 " + fmt(fit.residuals[i])),
        );
      else v.lines.push("请至少选中两个横坐标不同的点");
      v.actions = p.points.map((d, i) =>
        action("point:" + i, (s.excluded.includes(i) ? "加入" : "排除") + "点 " + (i + 1)),
      );
      break;
    }
    case "unit-converter": {
      const allowed = units[p.dimension],
        names = Object.keys(allowed);
      v.fields = [
        input("value", "数值", s.value),
        input("from", "源单位", s.from, names),
        input("to", "目标单位", s.to, names),
      ];
      const a = allowed[s.from],
        b = allowed[s.to],
        n = Number(s.value);
      v.lines = [
        a && b && s.value.trim() && Number.isFinite(n)
          ? fmt(n) + " " + s.from + " = " + fmt((n * a[0] + a[1] - b[1]) / b[0]) + " " + s.to
          : "请输入有效数值并选择同量纲单位",
      ];
      break;
    }
    case "lab-notebook":
      v.lines = learningSummary(type, p);
      break;
  }
  return v;
}
