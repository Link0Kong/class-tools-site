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
    const pages = Math.max(1, Math.ceil(items.length / 50));
    page = Math.max(0, Math.min(pages - 1, page));
    prev.disabled = !page;
    next.disabled = page >= pages - 1;
    summary.textContent = page + 1 + " / " + pages + " · " + items.length + " 行";
    pagination.hidden = pages === 1;
    body.replaceChildren();
    for (const r of items.slice(page * 50, page * 50 + 50)) {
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
const number = (v) => (Number.isFinite(Number(v)) ? Number(v) : null);
const points = (v) => v.slice(0, 2000).map((x) => (Array.isArray(x) ? x.slice(0, 6).map(number) : number(x)));
export function chartOption(p, host) {
  const css = getComputedStyle(host),
    color = css.color,
    surface = css.getPropertyValue("--surface").trim() || "#fff",
    labels = (p.labels ?? []).slice(0, 512).map(String),
    palette = ["#2f6b4f", "#b86b3d", "#4e7fa8", "#8b6aa8", "#c39b3a", "#4a8c8c", "#a95656", "#6b7f45"];
  const cartesian = !["radar", "graph", "sankey", "pie", "heatmap"].includes(p.kind);
  const dark = document.documentElement.dataset.theme === "dark";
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
  const source = p.series.slice(0, 32).map((s) => ({ name: String(s.name), values: points(s.values) }));
  const links = (p.links ?? [])
    .slice(0, 512)
    .map((l) => ({ source: String(l.source), target: String(l.target), value: number(l.value) ?? 1 }));
  if (p.kind === "radar") {
    base.radar = {
      indicator: labels.map((name, i) => ({
        name,
        max: Math.max(1, ...source.map((s) => Number(s.values[i]) || 0)) * 1.1,
      })),
      axisName: { color },
      splitLine: { lineStyle: { color, opacity: 0.18 } },
      splitArea: { areaStyle: { color: ["transparent", "rgba(47,107,79,.035)"] } },
    };
    base.series = [
      {
        type: "radar",
        data: source.map((s) => ({ name: s.name, value: s.values })),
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
        data: labels.map((name) => ({ name })),
        links,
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
        data: s.values.map((value, i) => ({ name: labels[i] ?? String(i + 1), value })),
        label: { color, formatter: "{b}\n{d}%" },
        labelLine: { lineStyle: { color, opacity: 0.35 } },
      }));
  } else if (p.kind === "heatmap") {
    const data = source[0]?.values ?? [];
    base.xAxis = cat;
    base.yAxis = { type: "category", data: source.map((s) => s.name), axisLabel: { color } };
    base.visualMap = {
      min: 0,
      max: Math.max(1, ...data.map((d) => (Array.isArray(d) ? d[2] : d))),
      calculable: true,
      orient: "horizontal",
      bottom: 0,
      textStyle: { color },
      inRange: { color: ["#eef5ef", "#9cc6a8", "#2f6b4f"] },
    };
    base.series = [
      {
        type: "heatmap",
        data: data.every(Array.isArray) ? data : source.flatMap((s, y) => s.values.map((v, x) => [x, y, v])),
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
        n = Math.min(32, Math.max(1, Math.ceil(Math.sqrt(raw.length)))),
        width = (hi - lo || 1) / n;
      cat.data = Array.from({ length: n }, (_, i) => (lo + i * width).toFixed(2));
      base.series = source.map((s) => {
        const counts = Array(n).fill(0);
        for (const x of s.values)
          if (Number.isFinite(x)) counts[Math.min(n - 1, Math.floor((x - lo) / width))]++;
        return { name: s.name, type: "bar", data: counts, barGap: "0%", barCategoryGap: "0%" };
      });
    }
  }
  return base;
}
export async function chart(host, p, scope) {
  if (p.kind === "metric") {
    const dl = el("dl", undefined, "ks-chart-metric");
    for (const s of p.series) {
      const item = el("div", undefined, "ks-metric-item");
      item.append(el("dt", s.name), el("dd", s.values.join(" / ")));
      dl.append(item);
    }
    host.append(dl);
    return;
  }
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
  detail.append(el("summary", "查看图表数据"));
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
    table = dataTable(detail, { columns: ["系列", "类别", "数值"], rows: tableRows() });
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
    const scalar = (i) => {
      const v = p.series[0]?.values[i];
      return Number(Array.isArray(v) ? v[2] : v) || 0;
    };
    function apply() {
      const needle = term.value.trim().toLocaleLowerCase(),
        indices = p.labels
          .map((_, i) => i)
          .filter((i) => String(p.labels[i]).toLocaleLowerCase().includes(needle));
      if (order.value !== "original")
        indices.sort((a, b) => (scalar(a) - scalar(b)) * (order.value === "asc" ? 1 : -1));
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
  const full = button("全屏", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else panel.requestFullscreen?.().catch(() => {});
  }, "", "preview");
  controls.append(full);
  const onFullscreen = () => {
    full.textContent = document.fullscreenElement === panel ? "退出全屏" : "全屏";
    setTimeout(() => panel.clientWidth && inst.resize(), 30);
  };
  document.addEventListener("fullscreenchange", onFullscreen);
  scope.add(() => {
    document.removeEventListener("fullscreenchange", onFullscreen);
    if (document.fullscreenElement === panel) document.exitFullscreen().catch(() => {});
  });
  host.append(detail, exportButton(host, "下载图表", () => saveBlob(inst.renderToSVGString(), "图表.svg", "image/svg+xml")));
  if (p.source) host.append(el("small", p.source));
}
