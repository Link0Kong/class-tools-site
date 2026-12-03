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
    labels = (p.labels ?? []).slice(0, 512).map(String);
  const base = {
    animation: false,
    textStyle: { color, fontFamily: css.fontFamily },
    aria: { enabled: true },
    tooltip: { trigger: "item", renderMode: "richText" },
    legend: { type: "scroll", top: 0, textStyle: { color } },
    grid: { left: 48, right: 20, top: 50, bottom: 58, containLabel: true },
    series: [],
  };
  const cat = { type: "category", data: labels, name: p.xLabel ?? "", axisLabel: { color } },
    val = { type: "value", name: p.yLabel ?? "", axisLabel: { color } };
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
    };
    base.series = [{ type: "radar", data: source.map((s) => ({ name: s.name, value: s.values })) }];
  } else if (p.kind === "graph" || p.kind === "sankey") {
    base.series = [
      {
        type: p.kind,
        layout: p.kind === "graph" ? "circular" : undefined,
        roam: p.kind === "graph",
        data: labels.map((name) => ({ name })),
        links,
        label: { show: true, color },
      },
    ];
  } else if (p.kind === "pie") {
    base.series = source
      .slice(0, 1)
      .map((s) => ({
        type: "pie",
        name: s.name,
        radius: ["20%", "65%"],
        data: s.values.map((value, i) => ({ name: labels[i] ?? String(i + 1), value })),
        label: { color },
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
    };
    base.series = [
      {
        type: "heatmap",
        data: data.every(Array.isArray) ? data : source.flatMap((s, y) => s.values.map((v, x) => [x, y, v])),
      },
    ];
  } else {
    base.xAxis = p.kind === "scatter" ? { ...val, name: p.xLabel ?? "" } : cat;
    base.yAxis = val;
    base.dataZoom = [
      { type: "inside", filterMode: "none", zoomOnMouseWheel: "ctrl", moveOnMouseMove: "shift" },
      { type: "slider", height: 14, bottom: 4 },
    ];
    base.series = source.map((s) => ({
      type: { area: "line", histogram: "bar" }[p.kind] ?? p.kind,
      name: s.name,
      data: s.values,
      ...(p.kind === "area" ? { areaStyle: {} } : {}),
    }));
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
    const dl = el("dl");
    for (const s of p.series) {
      dl.append(el("dt", s.name), el("dd", s.values.join(" / ")));
    }
    host.append(dl);
    return;
  }
  const panel = el("div", undefined, "ks-chart");
  panel.style.height = "320px";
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
  const detail = el("details");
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
    const filter = el("details"),
      toolbar = el("div", undefined, "ks-toolbar"),
      term = el("input"),
      order = el("select");
    filter.append(el("summary", "筛选与排序"), toolbar);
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
    host.append(filter);
    const pickers = new Map();
    for (const name of p.kind === "pie" ? p.labels : p.series.map((series) => series.name)) {
      const label = el("label"),
        toggle = el("input");
      toggle.type = "checkbox";
      toggle.checked = true;
      toggle.setAttribute("aria-label", "显示 " + name);
      toggle.onchange = () =>
        inst.dispatchAction({ type: toggle.checked ? "legendSelect" : "legendUnSelect", name });
      pickers.set(name, toggle);
      label.append(toggle, document.createTextNode(name));
      toolbar.append(label);
    }
    inst.on("legendselectchanged", (event) => {
      for (const [key, toggle] of pickers) toggle.checked = event.selected[key] !== false;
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
      inst.setOption(options);
      table?.setRows(tableRows());
    }
    term.oninput = order.onchange = apply;
  }
  host.append(
    exportButton(host, "下载图表", () => saveBlob(inst.renderToSVGString(), "图表.svg", "image/svg+xml")),
    detail,
  );
  if (p.source) host.append(el("small", p.source));
}
