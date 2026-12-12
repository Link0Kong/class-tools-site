(async () => {
  const K = await import("/knowledge/core/index.js"),
    S = await import("/knowledge/core/surface.js"),
    E = await import("/knowledge/core/expression.js");
  const checks = [],
    failures = [],
    pass = (name, v) => {
      (v ? checks : failures).push(name);
    };
  const doc = K.createDocument();
  doc.title = "知识组件集成测试";
  for (const k of Object.keys(K.registry)) doc.blocks.push(K.createBlock(k));
  const unknown = { ...K.createBlock("new-type"), version: 9, fallback: "兼容文本" };
  doc.blocks.push(unknown);
  const first = doc.blocks.find((b) => b.type === "markdown");
  const semantic = doc.blocks.find((b) => b.type === "svg");
  semantic.layout = { width: "reading", align: "center", spacing: "compact" };
  semantic.theme = { diagramInk: "accent", diagramBackground: "surface" };
  semantic.props.source =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><circle cx="20" cy="20" r="5" fill="#f23"/><text x="5" y="60" fill="currentColor">AB</text></svg>';
  first.props.source = "# 标题\n\n**加粗** 和 $x^2$。[^1]\n\n[^1]: 脚注\n\n![资源](asset:abc)";
  const canonical = K.exportKmd(doc),
    rebuilt = K.importContent(canonical);
  pass("KMD 元数据、嵌套及未知块无损往返", JSON.stringify(doc) === JSON.stringify(rebuilt.document));
  pass("所有注册组件默认值通过 schema", !rebuilt.issues.some((i) => i.severity === "error"));
  const bundled = K.createDocument(),
    picture = K.createBlock("markdown");
  picture.assets = ["img"];
  picture.props.source = "![教学数据](asset:img)";
  bundled.title = "含图片";
  bundled.blocks = [picture];
  bundled.assets = ["img"];
  bundled.exchangeAssets = [
    { id: "img", mime: "image/png", name: "fixture.png", data: await (await fetch("/image-fixture")).text() },
  ];
  for (const [format, raw] of [
    ["JSON", JSON.stringify(bundled)],
    ["KMD", K.exportKmd(bundled)],
    ["MD", K.exportMarkdown(bundled)],
  ]) {
    const parsed = K.importContent(raw, format === "JSON" ? "fixture.json" : "fixture.md");
    pass(
      "超过 1 MiB 自含图片往返 " + format,
      raw.length > 1048576 &&
        parsed.issues.length === 0 &&
        JSON.stringify(parsed.document) === JSON.stringify(bundled),
    );
  }
  const brokenBundle = structuredClone(bundled);
  brokenBundle.exchangeAssets[0].id = "missing";
  pass(
    "交换图片引用完整性与错误定位",
    K.importContent(JSON.stringify(brokenBundle)).issues.some((i) => i.path === "exchangeAssets[0].id"),
  );
  pass(
    "代码和 SVG 专用栅栏区分",
    K.importContent("# 标题\n\n~~~html\n<p>源码</p>\n~~~\n\n~~~svg\n<svg/>\n~~~")
      .document.blocks.map((b) => b.type)
      .join() === "markdown,svg",
  );
  pass("局部错误保留源码和行号", K.importContent("正文\n\n~~~chart\n{\n~~~").issues[0]?.line === 4);
  pass(
    "独立 CSV 和 HTML 导入",
    K.importContent("A,B\n1,2", "a.csv").document.blocks[0].props.rows.length === 1 &&
      K.importContent("<h1>甲</h1><p>乙</p>", "a.html").document.blocks[0].props.source.includes("# 甲"),
  );
  pass(
    "SVG 白名单过滤不支持标签和属性",
    !S.serialize(
      S.cleanSvg(
        '<svg xmlns="http://www.w3.org/2000/svg"><metadata>remove</metadata><rect width="2" data-custom="remove"/></svg>',
      ),
    ).includes("remove"),
  );
  const external = S.serialize(
    S.cleanSvg(
      '<svg xmlns="http://www.w3.org/2000/svg"><image href="https://invalid.example/unused"/><rect fill="url(https://invalid.example/paint)"/></svg>',
    ),
  );
  pass("作者 SVG 无外载资源属性", !external.includes("invalid.example") && !external.includes("<image"));
  pass(
    "数学表达式只解释允许节点",
    E.expression("sin(pi/2)+a^2")({ a: 3 }) === 10 &&
      (() => {
        try {
          E.expression("point.x")({});
          return false;
        } catch {
          return true;
        }
      })(),
  );
  const root = document.querySelector("main"),
    t = performance.now();
  let exports = 0;
  let opaque = false;
  const observeFrame = (e) => {
    const frame = root.querySelector("iframe");
    if (frame && e.source === frame.contentWindow && e.data?.ready)
      opaque =
        e.origin === "null" && frame.contentDocument === null && frame.sandbox.value === "allow-scripts";
  };
  addEventListener("message", observeFrame);
  const cleanup = K.renderDocument(root, doc, {
    eager: true,
    authorizeExport: async () => {
      exports++;
      throw Error("测试访问已终止");
    },
    resolveAsset: async () => undefined,
  });
  await cleanup.ready;
  removeEventListener("message", observeFrame);
  pass("Mermaid 具独立 opaque origin 与受限脚本权限", opaque);
  const themed = root.querySelector('[data-type="svg"]'),
    diagram = themed.querySelector("img");
  const exportedSvg = () =>
    new DOMParser().parseFromString(decodeURIComponent(diagram.src.split(",")[1]), "image/svg+xml")
      .documentElement;
  const previousTheme = document.documentElement.dataset.theme,
    beforeInk = exportedSvg().getAttribute("color");
  document.documentElement.dataset.theme = previousTheme === "light" ? "dark" : "light";
  await new Promise((resolve) => requestAnimationFrame(resolve));
  const after = exportedSvg();
  pass(
    "语义 SVG 随主题更新并保留教学色和版式",
    beforeInk !== after.getAttribute("color") &&
      after.firstElementChild.localName === "rect" &&
      after.querySelector("circle").getAttribute("fill") === "#f23" &&
      getComputedStyle(themed).textAlign === "center" &&
      themed.dataset.width === "reading",
  );
  document.documentElement.dataset.theme = previousTheme;
  const errors = [...root.querySelectorAll("[data-error]")].map((n) => n.dataset.type + " " + n.textContent);
  pass("注册组件在移动视口初始化", !errors.length);
  pass(
    "KaTeX、Mermaid、ECharts 实际输出",
    root.querySelector(".katex") &&
      root.querySelector('[data-type="mermaid"] img') &&
      root.querySelector(".ks-chart svg"),
  );
  const f = root.querySelector('[data-type="function"]'),
    input = f.querySelector("input"),
    out = f.querySelector("dd"),
    prev = out?.textContent;
  if (input) {
    input.value = 2;
    input.dispatchEvent(new Event("input"));
    await new Promise((r) => setTimeout(r, 60));
  }
  pass("滑块局部更新", out?.textContent === "2" && prev !== out.textContent);
  [...f.querySelectorAll("button")].find((b) => b.textContent === "重置")?.click();
  pass("实验重置", out?.textContent === prev);
  const quiz = root.querySelector('[data-type="quiz"]');
  quiz.querySelector("input")?.click();
  quiz.querySelector("button")?.click();
  pass("知识测验即时反馈", quiz.textContent.includes("答对了"));
  const table = root.querySelector('[data-type="data-table"]');
  table.querySelector("input").value = "甲";
  table.querySelector("input").dispatchEvent(new Event("input"));
  pass("表格筛选", table.querySelectorAll("tbody tr").length === 1);
  root.querySelector('[data-type="svg"] .ks-figure-tools button:nth-last-child(2)').click();
  await Promise.resolve();
  pass("导出重新验证并显示失败", exports === 1 && root.textContent.includes("测试访问已终止"));
  const graph = root.querySelector('[data-type="chart"]'),
    category = graph.querySelector('input[type="search"]'),
    picker = graph.querySelector('input[type="checkbox"]');
  category.value = "甲";
  category.dispatchEvent(new Event("input"));
  picker.click();
  const chartState = window.echarts.getInstanceByDom(graph.querySelector(".ks-chart")).getOption();
  pass(
    "图表筛选与可访问图例联动",
    chartState.xAxis[0].data.length === 1 &&
      chartState.xAxis[0].data[0] === "甲" &&
      chartState.legend[0].selected["次数"] === false,
  );
  [...graph.querySelectorAll("button")].find((b) => b.textContent === "下载图表").click();
  [...table.querySelectorAll("button")].find((b) => b.textContent === "下载 CSV").click();
  await Promise.resolve();
  pass("图表及筛选 CSV 下载都要求授权", exports === 3);
  pass(
    "HTML 资源替代与未知组件降级",
    root.textContent.includes("资源不可用") && root.textContent.includes("兼容文本"),
  );
  const memory = performance.memory?.usedJSHeapSize ?? null,
    elapsed = performance.now() - t;
  const draw = document.createElement("div");
  root.append(draw);
  let drawing;
  const closeDraw = K.editDrawing(draw, K.createBlock("drawing").props, (v) => (drawing = v));
  draw.querySelectorAll("button")[1].click();
  draw
    .querySelector("svg")
    .dispatchEvent(new PointerEvent("pointerdown", { clientX: 40, clientY: 40, bubbles: true }));
  pass("自由绘图插入并回调编辑器", drawing?.shapes?.length === 1);
  closeDraw();
  cleanup();
  pass("页面卸载释放视图", root.children.length === 1);
  const large = K.createDocument();
  large.title = "延迟初始化";
  for (let i = 0; i < 110; i++) {
    const b = K.createBlock(i % 5 === 0 ? "chart" : "markdown");
    if (b.type === "markdown") b.props.source = "第 " + i + " 段。".repeat(24);
    large.blocks.push(b);
  }
  const start = performance.now(),
    dispose = K.renderDocument(root, large);
  await dispose.ready;
  const lazyInitialMs = performance.now() - start;
  await new Promise((r) => setTimeout(r, 300));
  const chartCount = root.querySelectorAll(".ks-chart svg").length;
  pass("长文仅初始化可见图表", chartCount < 22);
  const lazyMs = performance.now() - start;
  dispose();
  const deep = K.createDocument();
  deep.blocks=Array.from({length:509},(_,i)=>({
    ...K.createBlock("markdown"), id:"paragraph-"+i, props:{source:"段落 "+i},
  }));
  const target={...K.createBlock("markdown"),id:"target",props:{source:"无标题的末段"}};
  const fold={...K.createBlock("collapse"),id:"fold",props:{items:[{title:"展开",blocks:[target]}]}};
  deep.blocks.push({...K.createBlock("tabs"),id:"tabs",props:{items:[
    {title:"第一组",blocks:[]},{title:"第二组",blocks:[fold]},
  ]}});
  const deepRender=K.renderDocument(root,deep);
  await deepRender.ready;
  const destination=deepRender.headings().find(h=>h.blockId==="target");
  pass("512 块目录跳转并自动打开嵌套标签与折叠内容",!!destination&&
    deepRender.goToHeading(destination)&&document.activeElement.dataset.blockId==="target"&&
    !!root.querySelector('details[open] [data-block-id="target"]'));
  deepRender();
  window.scrollTo(0,0);
  const eagerStart = performance.now(),
    eager = K.renderDocument(root, large, { eager: true });
  await eager.ready;
  const eagerMs = performance.now() - eagerStart,
    eagerInstances = root.querySelectorAll(".ks-chart svg").length;
  eager();
  let render = K.renderDocument(root, doc, { lowPerformance: true, eager: true });
  await render.ready;
  pass(
    "低性能模式可按需加载",
    root.querySelector('[data-type="chart"] button') && !root.querySelector(".ks-chart"),
  );
  render();
  const future = { ...doc, minRendererVersion: 2 };
  render = K.renderDocument(root, future, { eager: true });
  await render.ready;
  pass("未来最低阅读器要求整文安全降级", !root.querySelector(".ks-chart,.katex,input,iframe"));
  render();
  const signals = await (await fetch("/tests/kmd-signal-cases.json")).json();
  for (const lowPerformance of [false, true]) {
    const lab = signals.block, note = K.createBlock("markdown");
    note.props.source = "# 说明";
    const lesson = { ...K.createDocument(), blocks: [lab, note] };
    render = K.renderDocument(root, lesson, { eager: true, live: true, lowPerformance });
    await render.ready;
    const panel = root.querySelector('[data-block-id="motion"]');
    const inputs = [...panel.querySelectorAll("input")];
    const values = () => [...panel.querySelectorAll("dd")].map((n) => n.textContent);
    let matches = inputs.length === 2;
    if (matches) {
      for (const e of signals.events) {
        [e.inputs.v, e.inputs.t].forEach((v, i) => {
          inputs[i].value = String(v);
          inputs[i].dispatchEvent(new Event("input"));
        });
        await new Promise((r) => requestAnimationFrame(r));
        matches &&= JSON.stringify(values()) === JSON.stringify(e.outputs.map(String));
      }
    }
    pass((lowPerformance ? "轻量" : "标准") + "实验六步数值、文本、布尔读数一致", matches);
    const revised = { ...note, props: {source:"# 新说明"} };
    const delta = render.update({ ...lesson, blocks: [revised, lab] });
    await render.ready;
    pass("分栏预览移动和编辑保留同一实验控件及其输入 " + lowPerformance,
      root.querySelector('[data-block-id="motion"]') === panel && panel.querySelector("input") === inputs[0] &&
      inputs[0]?.value === "0" && root.querySelector("h1")?.textContent === "新说明" &&
      delta.operations.some((o) => o.kind === "update") && render.headings()[0].title === "新说明");
    [...panel.querySelectorAll("button")].find((b) => b.textContent === "重置").click();
    pass("实验重置恢复相同初值 " + lowPerformance,
      JSON.stringify(values()) === JSON.stringify(signals.events[0].outputs.map(String)));
    render.update({ ...lesson, blocks: [{ ...lab, version: 2 }] });
    await render.ready;
    pass("版本变更移除已卸载控件并显示降级内容 " + lowPerformance,
      !root.querySelector("input") && !panel.isConnected && root.textContent.includes(lab.fallback));
    render();
  }
  const { importDialog } = await import("/knowledge/authoring.js");
  let imported;
  importDialog((model) => { imported = model; });
  const dialog = document.querySelector('dialog[aria-label="导入知识内容"]');
  const bad = structuredClone(signals.block);
  bad.props.derived.distance = "Math.abs(displacement)";
  const source = dialog.querySelector("textarea");
  source.value = JSON.stringify(bad);
  source.dispatchEvent(new Event("input"));
  const action = (name) => [...dialog.querySelectorAll("button")].find((b) => b.textContent === name);
  action("检查内容").click();
  const repair = action("改为 abs(displacement)");
  if (repair) {
    repair.click();
    action("导入到编辑器").click();
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  pass("导入端按字段修复后保留原有组件并重验", imported?.blocks[0]?.id === bad.id &&
    JSON.stringify(imported.blocks[0].props) === JSON.stringify(signals.block.props));
  if (dialog.open) dialog.close();
  const families = K.createDocument();
  for (const kind of K.registry.chart.schema.properties.kind.enum) {
    const b = K.createBlock("chart");
    b.props.kind = kind;
    if (kind === "boxplot")
      b.props.series[0].values = [
        [1, 2, 3, 4, 5],
        [2, 4, 5, 6, 7],
      ];
    if (kind === "scatter")
      b.props.series[0].values = [
        [1, 2],
        [3, 4],
      ];
    if (kind === "graph" || kind === "sankey") b.props.links = [{ source: "甲", target: "乙", value: 2 }];
    families.blocks.push(b);
  }
  render = K.renderDocument(root, families, { eager: true });
  await render.ready;
  pass(
    "全部 12 种数据展示模式",
    !root.querySelector("[data-error]") && root.querySelectorAll(".ks-chart svg").length === 11,
  );
  render();
  const diagrams = K.createDocument();
  for (const spec of [
    "flowchart LR\n A[甲] --> B[乙]",
    "sequenceDiagram\n A->>B: 请求",
    "stateDiagram-v2\n [*] --> Ready",
    "classDiagram\n class Student",
    "erDiagram\n STUDENT ||--o{ BOOK : reads",
    "mindmap\n root((知识))\n  实验",
    "gantt\n title 教学\n dateFormat YYYY-MM-DD\n section 单元\n 任务 :a, 2026-01-01, 1d",
    "architecture-beta\n service api(server)[API]\n service db(database)[DB]\n api:R -- L:db",
  ]) {
    const b = K.createBlock("mermaid");
    b.props.source = spec;
    diagrams.blocks.push(b);
  }
  render = K.renderDocument(root, diagrams, { eager: true });
  await render.ready;
  const diagramErrors = [...root.querySelectorAll("[data-error]")].map((n) => n.textContent);
  pass(
    "八类 Mermaid 结构图与可读标签",
    !diagramErrors.length &&
      root.querySelectorAll("img").length === 8 &&
      decodeURIComponent(root.querySelector("img")?.src ?? "").includes("甲"),
  );
  render();
  const lessons = {};
  for (const id of ["database", "quadratic", "c-pointers", "electric-work", "network-request", "sorting"]) {
    const d = await (await fetch("/lesson/" + id)).json();
    const begin = performance.now();
    render = K.renderDocument(root, d, { eager: true });
    await render.ready;
    const issues = [...root.querySelectorAll("[data-error],.ks-error")]
      .map((n) => n.textContent)
      .filter(Boolean);
    lessons[id] = { blocks: d.blocks.length, issues, elapsedMs: Math.round(performance.now() - begin) };
    pass("验收文章 " + d.title, !issues.length);
    if (id === "database") {
      const query = root.querySelector('[data-block-id="b1"]'),
        slider = query.querySelector('input[type="range"]');
      slider.value = 5;
      slider.dispatchEvent(new Event("input"));
      await new Promise((r) => setTimeout(r, 60));
      const result = window.echarts.getInstanceByDom(query.querySelector(".ks-chart")).getOption();
      pass(
        "数据库文章用同一批筛选行驱动统计图",
        query.querySelectorAll("tbody tr").length === 1 &&
          result.xAxis[0].data.join() === "物理" &&
          result.series[0].data.join() === "1",
      );
      const joined = root.querySelector('[data-block-id="joined-dataset"]'),
        select = joined.querySelector("select");
      select.value = "天文";
      select.dispatchEvent(new Event("input"));
      await new Promise((r) => setTimeout(r, 60));
      const rows = [...joined.querySelectorAll("tbody tr")];
      pass(
        "内连接按主题键匹配、选择后保留两行",
        rows.length === 2 &&
          rows.map((r) => r.cells[0].textContent).join() === "K01,K03" &&
          rows.every((r) => r.cells[3].textContent === "天文"),
      );
      const { aggregateChart } = await import("/knowledge/core/relational.js");
      const summed = aggregateChart(
        { aggregate: { groupColumn: 0, valueColumn: 1, operation: "sum" } },
        { columns: ["主题", "次数"] },
        [
          ["物理", 2],
          ["天文", 1],
          ["物理", 5],
        ],
      );
      pass(
        "分组求和保留首现顺序并使用行数值",
        summed.labels.join() === "物理,天文" && summed.series[0].values.join() === "7,1",
      );
    }
    if (id !== "sorting") render();
  }
  return {
    checks,
    failures,
    errors,
    diagramErrors,
    lessons,
    renderer: navigator.userAgent,
    viewport: innerWidth,
    components: doc.blocks.length,
    elapsedMs: Math.round(elapsed),
    heapBytes: memory,
    lazyDocumentBlocks: 110,
    lazyChartInstances: chartCount,
    lazyInitialMs: Math.round(lazyInitialMs),
    lazyObservationMs: Math.round(lazyMs),
    eagerMs: Math.round(eagerMs),
    eagerChartInstances: eagerInstances,
  };
})();
