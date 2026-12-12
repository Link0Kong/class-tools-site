import { el, button, exportButton, loadUmd, saveBlob } from "./surface.js";
import { csv } from "./vendor/text.js";
export function dataTable(host, p) {
  const toolbar = el("div", undefined, "ks-toolbar"),
    q = el("input");
  q.type = "search";
  q.placeholder = "筛选数据";
  q.setAttribute("aria-label", "筛选数据");
  const wrap = el("div", undefined, "ks-table-wrap"),
    tbl = el("table"),
    head = tbl.createTHead().insertRow(),
    body = tbl.createTBody();
  let order = -1,
    asc = true,
    items = [],
    page = 0;
  const cols = p.columns.slice(0, 64);
  let rows = p.rows.slice(0, 2000);
  const pagination = el("div", undefined, "ks-toolbar"),
    summary = el("output"),
    prev = button("上一页", () => {
      page--;
      display();
    }),
    next = button("下一页", () => {
      page++;
      display();
    });
  pagination.append(prev, summary, next);
  function display() {
    const size = host.closest('[data-export="true"]') ? 2000 : 50;
    const pages = Math.max(1, Math.ceil(items.length / size));
    page = Math.max(0, Math.min(pages - 1, page));
    prev.disabled = !page;
    next.disabled = page >= pages - 1;
    summary.textContent = page + 1 + " / " + pages + " · " + items.length + " 行";
    pagination.hidden = pages === 1;
    body.replaceChildren();
    for (const r of items.slice(page * size, (page + 1) * size)) {
      const tr = body.insertRow();
      for (let i = 0; i < cols.length; i++) tr.append(el("td", r[i] ?? ""));
    }
  }
  function update() {
    const needle = q.value.trim().toLowerCase();
    items = rows.filter((r) => r.some((v) => String(v).toLowerCase().includes(needle)));
    if (order >= 0)
      items.sort(
        (a, b) =>
          String(a[order] ?? "").localeCompare(String(b[order] ?? ""), "zh", { numeric: true }) *
          (asc ? 1 : -1),
      );
    page = 0;
    display();
  }
  cols.forEach((k, i) => {
    const th = el("th");
    th.scope = "col";
    th.append(
      button(k, () => {
        asc = order === i ? !asc : true;
        order = i;
        for (const cell of head.cells) cell.removeAttribute("aria-sort");
        th.setAttribute("aria-sort", asc ? "ascending" : "descending");
        update();
      }),
    );
    head.append(th);
  });
  q.oninput = update;
  toolbar.append(
    q,
    exportButton(host, "下载 CSV", () =>
      saveBlob(
        "\uFEFF" + csv.unparse([cols, ...items], { escapeFormulae: true }),
        "数据.csv",
        "text/csv;charset=utf-8",
      ),
    ),
  );
  wrap.append(tbl);
  host.append(toolbar, wrap, pagination);
  if (p.source) host.append(el("small", p.source));
  update();
  return {
    setRows(values) {
      rows = values.slice(0, 2000);
      update();
    },
  };
}
const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
function number(v) {
  if (typeof v === "string" && decimal.test(v.trim())) {
    const parsed = Number(v);
    if (parsed === 0 && /[1-9]/.test(v.split(/e/i)[0])) return null;
    v = parsed;
  }
  return Number.isFinite(v) ? (v || 0) : null;
}
function points(values, kind) {
  return values.slice(0, 2000).map((v) => {
    if (kind === "scatter" || kind === "boxplot" || (kind === "heatmap" && Array.isArray(v))) {
      const length = { scatter: 2, boxplot: 5, heatmap: 3 }[kind];
      if (!Array.isArray(v) || (kind === "scatter" ? v.length < length : v.length !== length)) return null;
      const tuple = v.map(number);
      if (tuple.includes(null) || (kind === "boxplot" && tuple.some((n, i) => i && n < tuple[i-1]))) return null;
      return tuple;
    }
    const n = number(v);
    return kind === "pie" && n < 0 ? null : n;
  });
}
export function chartOption(p, host) {
  const css = getComputedStyle(host),
    color = css.color,
    surface = css.getPropertyValue("--surface").trim() || "#fff",
    labels = (p.labels ?? []).slice(0, 512).map(String),
    palette = ["#2f6b4f", "#b86b3d", "#4e7fa8", "#8b6aa8", "#c39b3a", "#4a8c8c", "#a95656", "#6b7f45"];
  const cartesian = !["radar", "graph", "sankey", "pie", "heatmap"].includes(p.kind);
  const dark = (document.documentElement.dataset.theme || document.documentElement.dataset.appearance) === "dark";
  const base = {
    animation: false,
    color: palette,
    textStyle: { color, fontFamily: css.fontFamily },
    aria: { enabled: true },
    tooltip: {
      trigger: cartesian ? "axis" : "item",
      renderMode: "richText",
      confine: true,
      borderWidth: 1,
      borderColor: dark ? "rgba(190,215,199,.28)" : "rgba(31,100,72,.18)",
      backgroundColor: dark ? "rgba(20,30,24,.97)" : "rgba(255,252,246,.97)",
      textStyle: { color: dark ? "#eef5ef" : "#1c2629", fontFamily: css.fontFamily },
      axisPointer: { type: cartesian ? "shadow" : "line", lineStyle: { color, opacity: 0.35 } },
    },
    legend: { show: ["radar", "graph", "sankey"].includes(p.kind), type: "scroll", top: 0, textStyle: { color } },
    grid: { left: 46, right: 20, top: 34, bottom: cartesian && labels.length > 12 ? 64 : 38, containLabel: true },
    series: [],
  };
  const cat = {
      type: "category",
      data: labels,
      name: p.xLabel ?? "",
      axisLabel: { color, hideOverlap: true, interval: "auto", width: 110, overflow: "truncate" },
      axisLine: { lineStyle: { color, opacity: 0.35 } },
      axisTick: { show: false },
    },
    val = {
      type: "value",
      name: p.yLabel ?? "",
      axisLabel: { color },
      splitLine: { lineStyle: { color, opacity: 0.1 } },
    };
  const source = p.series.slice(0, 32).map((s) => ({ name: String(s.name), values: points(s.values, p.kind) }));
  if (p.kind === "radar") {
    base.radar = {
      indicator: labels.map((name, i) => {
        const values = source.map((s) => s.values[i]).filter(Number.isFinite);
        const min = Math.min(0, ...values), max = Math.max(0, ...values);
        return { name, min, max: max || (min ? 0 : 1) };
      }),
      axisName: { color },
      splitLine: { lineStyle: { color, opacity: 0.18 } },
      splitArea: { areaStyle: { color: ["transparent", "rgba(47,107,79,.035)"] } },
    };
    base.series = [
      {
        type: "radar",
        data: source.filter((s) => labels.every((_, i) => Number.isFinite(s.values[i])))
          .map((s) => ({ name: s.name, value: s.values })),
        lineStyle: { width: 2 },
        areaStyle: { opacity: 0.12 },
      },
    ];
  } else if (p.kind === "graph" || p.kind === "sankey") {
    base.series = [
      {
        type: p.kind,
        layout: p.kind === "graph" ? "circular" : undefined,
        roam: p.kind === "graph",
        data: (p.nodes ?? labels).map((node) => ({ name: String(node?.name ?? node) })),
        links: (p.links ?? []).flatMap((link) => {
          const weight = Object.hasOwn(link, "value") ? number(link.value) : 1;
          if (weight === null || (p.kind === "sankey" && weight < 0)) return [];
          return [{ source: link.source, target: link.target, value: weight }];
        }),
        ...(p.kind === "graph" ? { edgeSymbol: ["none", "arrow"] } : {}),
        label: { show: true, color },
        lineStyle: { color: "source", curveness: 0.12, opacity: 0.45 },
        emphasis: { focus: "adjacency" },
      },
    ];
  } else if (p.kind === "pie") {
    base.series = source
      .slice(0, 1)
      .map((s) => ({
        type: "pie",
        name: s.name,
        radius: ["26%", "68%"],
        center: ["50%", "47%"],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: surface, borderWidth: 2, borderRadius: 4 },
        stillShowZeroSum: false,
        data: s.values.flatMap((value, i) => value === null ? [] : [{ name: labels[i] ?? String(i + 1), value }]),
        label: { color, formatter: "{b}\n{d}%" },
        labelLine: { lineStyle: { color, opacity: 0.35 } },
      }));
  } else if (p.kind === "heatmap") {
    const data = source.flatMap((s, y) => s.values.flatMap((v, x) =>
      v === null ? [] : [Array.isArray(v) ? v : [x, y, v]]));
    const levels = data.map((d) => d[2]);
    base.xAxis = cat;
    base.yAxis = { type: "category", data: source.map((s) => s.name), axisLabel: { color } };
    base.visualMap = {
      min: levels.length ? Math.min(...levels) : 0,
      max: levels.length ? Math.max(...levels) : 1,
      calculable: true,
      orient: "horizontal",
      bottom: 0,
      textStyle: { color },
      inRange: { color: ["#eef5ef", "#9cc6a8", "#2f6b4f"] },
    };
    base.series = [
      {
        type: "heatmap",
        data,
        itemStyle: { borderColor: surface, borderWidth: 2 },
        emphasis: { itemStyle: { shadowBlur: 8, shadowColor: "rgba(27,52,37,.25)" } },
      },
    ];
  } else {
    base.xAxis = p.kind === "scatter" ? { ...val, name: p.xLabel ?? "" } : cat;
    base.yAxis = val;
    if (labels.length > 12)
      base.dataZoom = [
        { type: "inside", filterMode: "none", zoomOnMouseWheel: "ctrl", moveOnMouseMove: "shift" },
        { type: "slider", height: 14, bottom: 4, borderColor: "transparent" },
      ];
    base.series = source.map((s, index) => {
      const type = { area: "line", histogram: "bar" }[p.kind] ?? p.kind;
      const paint = palette[index % palette.length];
      return {
        type,
        name: s.name,
        data: s.values,
        ...(type === "line" ? { connectNulls: false } : {}),
        itemStyle: { color: paint, borderRadius: type === "bar" ? [6, 6, 0, 0] : 0 },
        lineStyle: { width: 2.5, color: paint },
        symbol: "circle",
        symbolSize: 7,
        showSymbol: labels.length <= 18,
        emphasis: { focus: "series", itemStyle: { shadowBlur: 10, shadowColor: "rgba(27,52,37,.22)" } },
        ...(type === "bar" ? { barMaxWidth: 42, barCategoryGap: "28%" } : {}),
        ...(p.kind === "area" ? { areaStyle: { color: paint, opacity: 0.12 } } : {}),
      };
    });
    if (p.kind === "histogram") {
      const raw = source.flatMap((s) => s.values).filter(Number.isFinite),
        lo = raw.length ? Math.min(...raw) : 0,
        hi = raw.length ? Math.max(...raw) : 1,
        n = lo === hi ? 1 : Math.min(32, Math.ceil(Math.sqrt(raw.length)));
      // Convex interpolation across zero avoids overflowing hi - lo.
      const edges = Array.from({ length: n }, (_, i) => lo < 0 && hi > 0
        ? lo * (1 - i / n) + hi * (i / n) : lo + (hi - lo) * (i / n));
      cat.data = edges.map(String);
      base.series = source.map((s) => {
        const counts = Array(n).fill(0);
        for (const x of s.values)
          if (Number.isFinite(x)) {
            const next = edges.findIndex((edge) => edge > x);
            counts[next < 0 ? n - 1 : next - 1]++;
          }
        return { name: s.name, type: "bar", data: counts, barGap: "0%", barCategoryGap: "0%" };
      });
    }
  }
  return base;
}
export function metric(p) {
  const dl = el("dl", undefined, "ks-chart-metric");
  for (const s of p.series) {
    const item = el("div", undefined, "ks-metric-item");
    const values = s.values.map((v) => {
      if (number(v) !== null) return String(v);
      return v == null || (typeof v === "string" && !v.trim()) ? "缺失" : "无效数据";
    });
    item.append(el("dt", s.name), el("dd", values.join(" / ")));
    dl.append(item);
  }
  return dl;
}
export async function chart(host, p, scope) {
  if (p.kind === "metric") return host.append(metric(p));
  const panel = el("div", undefined, "ks-chart");
  panel.style.height = "clamp(280px, 34vw, 420px)";
  panel.setAttribute("role", "img");
  panel.setAttribute("aria-label", (p.yLabel || "数据图表") + " " + (p.kind || ""));
  host.append(panel);
  const api = await loadUmd("echarts.js", "echarts");
  if (scope.closed) return;
  const inst = api.init(panel, null, { renderer: "svg" });
  scope.add(() => inst.dispose());
  inst.setOption(chartOption(p, host));
  const ro = new ResizeObserver(() => {
    if (panel.clientWidth) inst.resize();
  });
  ro.observe(panel);
  scope.add(() => ro.disconnect());
  const controls = el("div", undefined, "ks-chart-controls");
  host.insertBefore(controls, panel);
  const empty = el("p", undefined, "ks-chart-empty");
  empty.hidden = true;
  host.insertBefore(empty, panel);
  const detail = el("details", undefined, "ks-chart-data");
  const relational = p.kind === "graph" || p.kind === "sankey";
  detail.append(el("summary", relational ? "查看节点与连接数据" : "查看图表数据"));
  if (relational && p.links?.some(link => !Object.hasOwn(link, "value"))) {
    host.append(el("small", "未指定权重的连接按 1 绘制。"));
  }
  let view = p,
    table;
  const tableRows = () =>
    view.series.flatMap((s) =>
      s.values.map((value, i) => [
        s.name,
        view.labels?.[i] ?? i + 1,
        Array.isArray(value) ? value.join(", ") : value,
      ]),
    );
  detail.ontoggle = () => {
    if (table || !detail.open) return;
    if (relational) {
      const nodes = (p.nodes ?? p.labels ?? []).map(n => [n?.name ?? n]);
      dataTable(detail, { columns: ["节点"], rows: nodes });
      const edges = (p.links ?? []).map(l => [l.source, l.target,
        Object.hasOwn(l, "value") ? (l.value ?? "缺失") : "未指定"]);
      table = dataTable(detail, { columns: ["起点", "终点", "权重"], rows: edges });
    } else table = dataTable(detail, { columns: ["系列", "类别", "数值"], rows: tableRows() });
  };
  if (["bar", "line", "area", "pie", "boxplot"].includes(p.kind) && p.labels?.length) {
    const toolbar = el("div", undefined, "ks-chart-filter"),
      term = el("input"),
      order = el("select");
    term.type = "search";
    term.placeholder = "按类别筛选";
    term.setAttribute("aria-label", "按图表类别筛选");
    order.setAttribute("aria-label", "按第一组数值排序");
    for (const [value, name] of [
      ["original", "原始顺序"],
      ["asc", "升序"],
      ["desc", "降序"],
    ]) {
      const o = el("option", name);
      o.value = value;
      order.append(o);
    }
    toolbar.append(term, order);
    const reset = button("重置", () => {
      term.value = "";
      order.value = "original";
      for (const toggle of pickers.values()) toggle.checked = true;
      view = p;
      inst.setOption(chartOption(p, host), true);
      empty.hidden = true;
      table?.setRows(tableRows());
    });
    toolbar.append(reset);
    controls.append(toolbar);
    const pickers = new Map();
    function syncEmpty() {
      if (!view.labels.length) {
        empty.hidden = false;
        empty.textContent = "没有匹配的类别，清除筛选后重试。";
        return;
      }
      const anyVisible = [...pickers.values()].some((toggle) => toggle.checked);
      empty.hidden = anyVisible;
      empty.textContent = "所有系列已隐藏，勾选上方图例恢复显示。";
    }
    for (const name of p.kind === "pie" ? p.labels : p.series.map((series) => series.name)) {
      const label = el("label", undefined, "ks-chart-legend-toggle"),
        toggle = el("input");
      toggle.type = "checkbox";
      toggle.checked = true;
      toggle.setAttribute("aria-label", "显示 " + name);
      toggle.onchange = () => {
        inst.dispatchAction({ type: toggle.checked ? "legendSelect" : "legendUnSelect", name });
        syncEmpty();
      };
      pickers.set(name, toggle);
      label.append(toggle, document.createTextNode(name));
      controls.append(label);
    }
    inst.on("legendselectchanged", (event) => {
      for (const [key, toggle] of pickers) toggle.checked = event.selected[key] !== false;
      syncEmpty();
    });
    const sortValues = points(p.series[0]?.values ?? [], p.kind).map(v => Array.isArray(v) ? v[2] : v);
    function apply() {
      const needle = term.value.trim().toLocaleLowerCase(),
        indices = p.labels
          .map((_, i) => i)
          .filter((i) => String(p.labels[i]).toLocaleLowerCase().includes(needle));
      if (order.value !== "original")
        indices.sort((a, b) => {
          const left = sortValues[a] ?? null, right = sortValues[b] ?? null;
          if (left === null || right === null) return (left === null) - (right === null);
          return (left - right) * (order.value === "asc" ? 1 : -1);
        });
      view = {
        ...p,
        labels: indices.map((i) => p.labels[i]),
        series: p.series.map((s) => ({ ...s, values: indices.map((i) => s.values[i]) })),
      };
      const selected = inst.getOption().legend?.[0]?.selected,
        options = chartOption(view, host);
      options.legend.selected = selected;
      inst.setOption(options, true);
      syncEmpty();
      table?.setRows(tableRows());
    }
    term.oninput = order.onchange = apply;
  }
  const fullscreen=()=>panel.getRootNode().fullscreenElement;
  const full = button("全屏", () => {
    if (fullscreen()) document.exitFullscreen();
    else panel.requestFullscreen?.().catch(() => {});
  }, "", "preview");
  controls.append(full);
  const onFullscreen = () => {
    full.textContent = fullscreen() === panel ? "退出全屏" : "全屏";
    setTimeout(() => panel.clientWidth && inst.resize(), 30);
  };
  document.addEventListener("fullscreenchange", onFullscreen);
  scope.add(() => {
    document.removeEventListener("fullscreenchange", onFullscreen);
    if (fullscreen() === panel) document.exitFullscreen().catch(() => {});
  });
  host.append(detail, exportButton(host, "下载图表", () => saveBlob(inst.renderToSVGString(), "图表.svg", "image/svg+xml")));
  if (p.source) host.append(el("small", p.source));
}
