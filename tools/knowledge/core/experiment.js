import { timeline, tick } from "./lab.js";
import { el, sv, button, cleanSvg, safeColor, loadUmd } from "./surface.js";
import { expression } from "./expression.js";
import { compileSignals, createSignalRuntime, formatSignal } from "./signals.js";
import { dataTable, chartOption, metric } from "./data.js";
import { joinTable, aggregateChart } from "./relational.js";
const validKey = (k) => typeof k === "string" && /^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(k);
const W = 600,
  H = 320,
  M = 28;
function inputPanel(p, state, inputs, change) {
  const controls = el("div", undefined, "ks-controls");
  for (const c of (p.controls ?? []).slice(0, 24)) {
    if (!validKey(c.key)) throw Error("控件参数名无效");
    if (["radio", "multi", "segment"].includes(c.kind)) {
      const field = el("fieldset"),
        legend = el("legend", c.label),
        options = [],
        name = crypto.randomUUID();
      field.append(legend);
      if (c.kind === "segment") field.classList.add("ks-segment");
      for (const value of c.options ?? []) {
        const opt = el("label"),
          input = el("input");
        input.type = c.kind === "multi" ? "checkbox" : "radio";
        input.name = name;
        input.value = value;
        options.push(input);
        opt.append(input, document.createTextNode(value));
        field.append(opt);
      }
      const sync = () =>
        options.forEach(
          (o) =>
            (o.checked = Array.isArray(state[c.key])
              ? state[c.key].includes(o.value)
              : state[c.key] === o.value),
        );
      field.oninput = () => {
        const chosen = options.filter((o) => o.checked).map((o) => o.value);
        state[c.key] = c.kind === "multi" ? chosen : chosen[0];
        change();
      };
      sync();
      inputs.push(sync);
      controls.append(field);
      continue;
    }
    const label = el("label"),
      name = el("span", c.label);
    label.append(name);
    let input, read, write, badge;
    if (c.kind === "button") {
      input = button(c.label, () => {
        state[c.key] = (Number(state[c.key]) || 0) + 1;
        change();
      });
      name.hidden = true;
      write = () => {};
    } else if (c.kind === "select") {
      input = el("select");
      for (const opt of c.options ?? []) {
        const option = el("option", opt);
        option.value = opt;
        input.append(option);
      }
      read = () => input.value;
      write = (v) => (input.value = String(v));
    } else {
      input = el("input");
      input.type = { range: "range", switch: "checkbox", number: "number", text: "text" }[c.kind] ?? "number";
      if (input.type === "number" || input.type === "range") {
        input.min = Number.isFinite(c.min) ? c.min : -100;
        input.max = Number.isFinite(c.max) ? c.max : 100;
        input.step = c.step > 0 ? c.step : 0.1;
      }
      if (input.type === "range") badge = el("output", undefined, "ks-value");
      read = () =>
        input.type === "checkbox"
          ? input.checked
          : input.type === "text"
            ? input.value.slice(0, 256)
            : Number.isFinite(input.valueAsNumber)
              ? Math.min(+input.max, Math.max(+input.min, input.valueAsNumber))
              : state[c.key];
      write = (v) => {
        if (input.type === "checkbox") input.checked = !!v;
        else input.value = String(v);
        if (badge) badge.textContent = input.value;
      };
    }
    write(state[c.key]);
    if (read)
      input.oninput = () => {
        state[c.key] = read();
        if (badge) badge.textContent = input.value;
        change();
      };
    inputs.push(() => write(state[c.key]));
    label.append(input);
    if (badge) label.append(badge);
    controls.append(label);
  }
  return controls;
}

export function supportsReadouts(p) {
  return Array.isArray(p.outputs) && p.outputs.length > 0 &&
    !p.svg && !p.chart && !p.table && !p.clock && !p.onSelect &&
    !p.curves?.length && !p.marks?.length && !p.bindings?.length;
}

export async function experiment(host, p, scope, readoutsOnly = false, preset, register) {
  const teachingTable = joinTable(p.table);
  const plan = compileSignals(p), calculate = createSignalRuntime(plan);
  const state = Object.create(null),
    inputs = [],
    initial = Object.create(null),
    cache = new Map(),
    error = el("output", undefined, "ks-error");
  for (const { key, value } of plan.inputs) {
    initial[key] = structuredClone(value);
    state[key] = structuredClone(value);
  }
  const timer = timeline(p);
  if (preset) Object.assign(state, structuredClone(preset));
  register?.(state);
  const get = (v, s = state) => {
    if (!cache.has(v)) cache.set(v, expression(v));
    return cache.get(v)(s);
  };
  const domain = p.domain ?? [-5, 5, -5, 5];
  let [xmin, xmax, ymin, ymax] = domain;
  if (!(xmax > xmin && ymax > ymin)) throw Error("坐标范围需要正跨度");
  const x = (v) => M + ((Number(v) - xmin) / (xmax - xmin)) * (W - 2 * M),
    y = (v) => H - M - ((Number(v) - ymin) / (ymax - ymin)) * (H - 2 * M);
  const labels = el("dl", undefined, "ks-outputs");
  const outputNodes = plan.outputs.map((o) => {
    const dd = el("dd");
    labels.append(el("dt", o.label), dd);
    return dd;
  });
  function updateOutputs() {
    const signals = calculate(state);
    Object.assign(state, signals.values);
    for (const i of signals.changedOutputs) outputNodes[i].textContent = formatSignal(signals.outputs[i]);
  }
  if (readoutsOnly && supportsReadouts(p)) {
    const refresh = () => {
      try {
        updateOutputs();
        error.textContent = "";
      } catch (e) {
        error.textContent = "实验参数：" + e.message;
      }
    };
    host.append(inputPanel(p, state, inputs, refresh), labels, button("重置", () => {
      Object.assign(state, structuredClone(initial));
      inputs.forEach((write) => write());
      refresh();
    }), error);
    refresh();
    return;
  }
  const canvas = sv("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "参数实验坐标图" }),
    axes = sv("g"),
    plots = sv("g"),
    marks = sv("g");
  canvas.classList.add("ks-coordinate");
  canvas.append(axes, plots, marks);
  const data = el("div"),
    chartHost = el("div", undefined, "ks-chart");
  const arrowId = "arrow-" + crypto.randomUUID(),
    defs = sv("defs"),
    marker = sv("marker", {
      id: arrowId,
      viewBox: "0 0 10 10",
      refX: 9,
      refY: 5,
      markerWidth: 5,
      markerHeight: 5,
      orient: "auto-start-reverse",
    });
  marker.append(sv("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: "context-stroke" }));
  defs.append(marker);
  canvas.prepend(defs);
  const drawables = (p.marks ?? [])
    .slice(0, 128)
    .map((m) => ({ m, node: sv({ arrow: "line" }[m.kind] ?? m.kind) }));
  for (const d of drawables) {
    if (d.m.kind === "arrow") d.node.setAttribute("marker-end", "url(#" + arrowId + ")");
    marks.append(d.node);
  }
  const curves = (p.curves ?? [])
    .slice(0, 12)
    .map((c) => ({ c, node: sv("path", { fill: "none", "stroke-width": 2 }) }));
  for (const c of curves) plots.append(c.node);
  let frame = 0,
    clock = 0,
    chart = null,
    chartApi = null,
    tableController = null;
  const change = () => {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
  };
  scope.add(() => {
    cancelAnimationFrame(frame);
    clearInterval(clock);
    chart?.dispose();
  });
  if (typeof IntersectionObserver === "function") {
    const visibility = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) stop();
    });
    visibility.observe(host);
    scope.add(() => visibility.disconnect());
  }
  const panel = timer ? { ...p, controls: (p.controls || []).filter(c => c.key !== timer.key) } : p;
  const controls = inputPanel(panel, state, inputs, () => { stop(); change(); });
  const visibilityChange = () => { if (document.hidden) stop(); };
  document.addEventListener("visibilitychange", visibilityChange);
  scope.add(() => document.removeEventListener("visibilitychange", visibilityChange));
  function reset() {
    stop();
    Object.keys(state).forEach((k) => delete state[k]);
    Object.assign(state, structuredClone(initial));
    [xmin, xmax, ymin, ymax] = domain;
    inputs.forEach((fn) => fn());
    update();
  }
  function zoom(factor) {
    const cx = (xmin + xmax) / 2,
      cy = (ymin + ymax) / 2,
      dx = ((xmax - xmin) * factor) / 2,
      dy = ((ymax - ymin) * factor) / 2;
    if (dx < 1e-8 || dx > 1e8) return;
    [xmin, xmax, ymin, ymax] = [cx - dx, cx + dx, cy - dy, cy + dy];
    update();
  }
  const tools = el("div", undefined, "ks-toolbar"),
    play = button("播放", () => {
      if (clock) return stop();
      if (!timer) return;
      if (state[timer.key] >= timer.max) seek(timer.min);
      play.textContent = "暂停";
      clock = setInterval(() => {
        seek(tick(timer, state[timer.key]));
        if (state[timer.key] >= timer.max) stop();
      }, timer.ms);
    });
  function seek(value) {
    state[timer.key] = value;
    inputs.forEach(write => write());
    change();
  }
  function stop() {
    clearInterval(clock);
    clock = 0;
    play.textContent = "播放";
  }
  if (timer) {
    const {key, min, max, step} = timer;
    const bar = el("input"), position = el("output");
    bar.type = "range";
    Object.assign(bar,{min,max,step});
    const label = p.controls?.find(c => c.key === key)?.label || "实验进度";
    bar.setAttribute("aria-label", label);
    const paint = () => {
      bar.value = state[key];
      position.textContent = Math.round((state[key]-min)*100/(max-min))+"%";
    };
    bar.oninput = () => {stop(); seek(bar.valueAsNumber);};
    const scrub = el("div", undefined, "ks-scrub");
    scrub.append(el("span", label), bar, position);
    inputs.push(paint);
    paint();
    tools.append(play, button("上一步",()=>{stop();seek(tick(timer,state[key],-1));}),
      button("下一步",()=>{stop();seek(tick(timer,state[key]));}),
      button("回到起点",()=>{stop();seek(min);}),scrub);
  }
  tools.append(button("重置", reset));
  const hasPlot = curves.length || drawables.length;
  if (hasPlot)
    tools.append(
      button("放大坐标系", () => zoom(0.8)),
      button("缩小坐标系", () => zoom(1.25)),
    );
  controls.classList.add("ks-lab-inputs");
  host.append(controls);
  if (hasPlot) host.append(canvas);
  if (curves.length) {
    const legend = el("div", undefined, "ks-toolbar");
    for (const [i, { c, node }] of curves.entries()) {
      const toggle = button(c.label || c.expr, () => {
        const visible = node.style.display !== "none";
        node.style.display = visible ? "none" : "";
        toggle.setAttribute("aria-pressed", String(!visible));
      });
      toggle.style.borderInlineStart =
        "4px " + (i % 2 ? "dashed" : "solid") + " " + safeColor(c.color, i % 2 ? "#b15926" : "#3978a4");
      toggle.setAttribute("aria-pressed", "true");
      if (i % 2) node.setAttribute("stroke-dasharray", "6 3");
      legend.append(toggle);
    }
    host.append(legend);
  }
  let figure,
    bindings = [];
  if (p.svg) {
    figure = cleanSvg(p.svg);
    if (!figure.hasAttribute("fill")) figure.setAttribute("fill", "currentColor");
    figure.classList.add("ks-bound-svg");
    // Keep author labels for bindings, and make fragment references private to this experiment.
    const nodes = [figure, ...figure.querySelectorAll("*")];
    const ids = new Map(nodes.filter((n) => n.id).map((n) => [n.id, n]));
    const prefix = "ks-svg-" + crypto.randomUUID() + "-";
    for (const n of nodes) {
      if (n.id) n.id = prefix + n.id;
      for (const attr of [...n.attributes]) {
        const ref = /^url\(#([\w.-]+)\)$/.exec(attr.value);
        if (!ref) continue;
        if (ids.has(ref[1])) n.setAttribute(attr.name, "url(#" + prefix + ref[1] + ")");
        else n.removeAttribute(attr.name);
      }
    }
    host.append(figure);
    const attrs = new Set([
      "x",
      "y",
      "x1",
      "x2",
      "y1",
      "y2",
      "cx",
      "cy",
      "r",
      "width",
      "height",
      "opacity",
      "fill",
      "stroke",
      "text",
    ]);
    for (const b of p.bindings ?? [])
      if (ids.has(b.id) && attrs.has(b.attribute)) bindings.push([ids.get(b.id), b.attribute, b.expr]);
    if (validKey(p.onSelect?.key)) {
      for (const [id, node] of ids) {
        const select = () => {
          state[p.onSelect.key] = id;
          for (const item of ids.values()) item.classList.toggle("ks-selected", item === node);
          change();
        };
        node.setAttribute("tabindex", "0");
        node.setAttribute("role", "button");
        node.setAttribute("aria-label", id);
        node.addEventListener("click", select);
        node.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            select();
          }
        });
      }
    }
  }
  host.append(labels, tools, error);
  if (p.table) host.append(data);
  if (p.chart) host.append(chartHost);
  if (p.chart?.kind === "metric") chartHost.className = "";
  else if (p.chart) {
    chartHost.style.height = "280px";
    chartApi = await loadUmd("echarts.js", "echarts");
    if (scope.closed) return;
    chart = chartApi.init(chartHost, null, { renderer: "svg" });
    const ro = new ResizeObserver(() => {
      if (chartHost.clientWidth) chart.resize();
    });
    ro.observe(chartHost);
    scope.add(() => ro.disconnect());
  }
  function axesUpdate() {
    axes.replaceChildren();
    for (let i = 0; i <= 4; i++) {
      const ax = xmin + ((xmax - xmin) * i) / 4,
        ay = ymin + ((ymax - ymin) * i) / 4;
      const xt = sv("text", { x: x(ax), y: H - 3, "text-anchor": "middle" });
      xt.textContent = Number(ax.toPrecision(3));
      const yt = sv("text", { x: 2, y: y(ay) });
      yt.textContent = Number(ay.toPrecision(3));
      axes.append(
        xt,
        yt,
        sv("line", { x1: x(ax), x2: x(ax), y1: M, y2: H - M }),
        sv("line", { x1: M, x2: W - M, y1: y(ay), y2: y(ay) }),
      );
    }
  }
  let lastDomain = "";
  canvas.style.touchAction = "pan-y";
  let pan = null;
  canvas.onpointerdown = (e) => {
    if (e.target.closest("[style*='pointer'], [style*='grab']")) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(canvas.getScreenCTM().inverse());
    pan = { x: pt.x, y: pt.y, xmin, xmax, ymin, ymax };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!pan || !canvas.hasPointerCapture(e.pointerId)) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(canvas.getScreenCTM().inverse());
    const dx = ((pan.x - pt.x) * (pan.xmax - pan.xmin)) / (W - 2 * M),
      dy = ((pt.y - pan.y) * (pan.ymax - pan.ymin)) / (H - 2 * M);
    xmin = pan.xmin + dx;
    xmax = pan.xmax + dx;
    ymin = pan.ymin + dy;
    ymax = pan.ymax + dy;
    change();
  };
  canvas.onpointerup = canvas.onpointercancel = () => (pan = null);
  function update() {
    try {
      updateOutputs();
      const key = [xmin, xmax, ymin, ymax].join();
      if (key !== lastDomain) {
        axesUpdate();
        lastDomain = key;
      }
      curves.forEach(({ c, node }, i) => {
        let d = "",
          segment = false;
        const vars = Object.assign(Object.create(null), state);
        const lo = c.from ?? xmin,
          hi = c.to ?? xmax;
        for (let j = 0; j <= 200; j++) {
          vars.x = vars.t = lo + ((hi - lo) * j) / 200;
          const px = x(c.xExpr ? get(c.xExpr, vars) : vars.x),
            py = y(get(c.expr, vars));
          if (!Number.isFinite(px) || !Number.isFinite(py) || py < -H * 2 || py > H * 3) {
            segment = false;
            continue;
          }
          d += (segment ? "L" : "M") + px.toFixed(2) + " " + py.toFixed(2);
          segment = true;
        }
        if (c.fill && segment) d += "L" + x(hi) + " " + y(0) + " L" + x(lo) + " " + y(0) + " Z";
        const paint = safeColor(c.color, i % 2 ? "#b15926" : "#3978a4");
        node.setAttribute("stroke", paint);
        node.setAttribute("fill", c.fill ? paint : "none");
        node.setAttribute("fill-opacity", ".2");
        node.setAttribute("d", d);
      });
      for (const { m, node } of drawables) {
        node.style.display = m.when && !get(m.when) ? "none" : "";
        const mx = x(get(m.x ?? 0)),
          my = y(get(m.y ?? 0)),
          color = safeColor(m.color, "currentColor");
        let attrs = { fill: color };
        if (m.kind === "circle")
          Object.assign(attrs, {
            cx: mx,
            cy: my,
            r: Math.abs((get(m.r ?? 0.12) * (W - 2 * M)) / (xmax - xmin)),
          });
        if (m.kind === "rect")
          Object.assign(attrs, {
            x: mx,
            y: my,
            width: Math.abs((get(m.w ?? 1) * (W - 2 * M)) / (xmax - xmin)),
            height: Math.abs((get(m.h ?? 1) * (H - 2 * M)) / (ymax - ymin)),
          });
        if (m.kind === "line" || m.kind === "arrow")
          Object.assign(attrs, {
            x1: mx,
            y1: my,
            x2: x(get(m.x2 ?? 0)),
            y2: y(get(m.y2 ?? 0)),
            stroke: color,
            "stroke-width": 2,
          });
        if (m.kind === "text") {
          Object.assign(attrs, { x: mx, y: my });
          node.textContent = m.text ?? "";
        }
        if (m.kind === "polyline")
          Object.assign(attrs, {
            fill: "none",
            stroke: color,
            points: (m.points ?? []).map(([a, b]) => x(get(a)) + "," + y(get(b))).join(" "),
          });
        for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
      }
      for (const [node, attr, expr] of bindings) {
        const result = get(expr);
        if (attr === "text") node.textContent = String(result);
        else if (["stroke", "fill"].includes(attr)) node.setAttribute(attr, safeColor(result));
        else if (Number.isFinite(Number(result))) node.setAttribute(attr, String(result));
      }
      let rows;
      if (teachingTable) {
        const t = teachingTable;
        rows = t.filter
          ? t.rows.filter((row) => {
              const vars = Object.assign(Object.create(null), state);
              row.forEach((v, i) => (vars["c" + i] = v));
              return get(t.filter, vars);
            })
          : t.rows;
        if (tableController) tableController.setRows(rows);
        else tableController = dataTable(data, { ...t, rows });
      }
      if (chart || p.chart?.kind === "metric") {
        const spec = p.chart.aggregate
          ? aggregateChart(p.chart, teachingTable, rows)
          : {
              ...p.chart,
              series: p.chart.series.map((s) => ({
                ...s,
                values: s.values.map((v) => (typeof v === "string" ? get(v) : v)),
              })),
            };
        if (spec.kind === "metric") chartHost.replaceChildren(metric(spec));
        else chart.setOption(chartOption(spec, host), true);
      }
      error.textContent = "";
    } catch (e) {
      error.textContent = "实验参数：" + e.message;
    }
  }
  drawables.forEach(({ m, node }) => {
    if (!validKey(m.dragX) && !validKey(m.dragY)) return;
    node.style.touchAction = "none";
    node.style.cursor = "grab";
    node.onpointerdown = (e) => node.setPointerCapture(e.pointerId);
    node.onpointermove = (e) => {
      if (!node.hasPointerCapture(e.pointerId)) return;
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(canvas.getScreenCTM().inverse());
      const apply = (k, v) => {
        const c = (p.controls ?? []).find((s) => s.key === k);
        if (c) state[k] = Math.min(c.max ?? Infinity, Math.max(c.min ?? -Infinity, v));
      };
      apply(m.dragX, xmin + ((pt.x - M) / (W - 2 * M)) * (xmax - xmin));
      apply(m.dragY, ymin + ((H - M - pt.y) / (H - 2 * M)) * (ymax - ymin));
      inputs.forEach((fn) => fn());
      change();
    };
  });
  update();
}
