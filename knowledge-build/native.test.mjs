import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = (rel) => fileURLToPath(new URL(rel, import.meta.url));
test("knowledge entry points mount each platform's own controls", () => {
  const source = (p) => fs.readFileSync(root(p), "utf8");
  const android = "../../android-class-tools/app/src/main/kotlin/com/furina/classtools/ui/screens/knowledge/";
  const harmony = source("../../harmony-class-tools/entry/src/main/ets/ui/tools/KnowledgeScreen.ets");
  const desktop = source("../../windows-class-tools/src/ClassTools.App/Pages/KnowledgePage.xaml.cs");
  const console = source("../../service-console/KnowledgeWorkspace.cs");
  assert.match(source(android + "KnowledgeScreen.kt"), /NativeKnowledgeReader\(/);
  assert.match(source(android + "NativeKnowledgeReader.kt"), /LazyColumn\(/);
  assert.doesNotMatch(source(android + "NativeKnowledgeReader.kt"), /android\.webkit|WebView\(/);
  assert.match(harmony, /ListItem\(/);
  assert.doesNotMatch(harmony, /@kit\.ArkWeb|Web\(\{/);
  assert.match(desktop, /new StackPanel/);
  assert.match(console, /StackPanel/);
  assert.doesNotMatch(desktop + console, /WebView2?|NavigateToString/);
  assert.doesNotMatch(source("../../mp-class-tools/pages/knowledge/read.wxml"), /<web-view\b/i);
  assert.doesNotMatch(source("../tools/index.html"), /id=["']knowledgeFrame["']/);
});

const bundle = fs.readFileSync(
  root("../../windows-class-tools/src/ClassTools.Core/Knowledge/reader.js"),
  "utf8",
);
const registry = JSON.parse(fs.readFileSync(root("../tools/knowledge/core/registry.json")));
function open(doc, { anonymous = false, program = bundle, studio, deferReplies = false } = {}) {
  const context = vm.createContext({});
  vm.runInContext(program, context);
  if (studio) {
    vm.runInContext(studio, context);
    context.knowledgeStudio.install(context.knowledgeNative);
  }
  const dispatch = studio ? context.knowledgeNative.dispatch : context.knowledgeNative.createReader();
  let current;
  const send = (e) => {
    const result = JSON.parse(dispatch(JSON.stringify(e)));
    if (result.page) current = result.page;
    return result.effects;
  };
  const reply = (effect, data, status = 200) => send({ type: "reply", id: effect.id, data, status });
  const [me] = send({
    type: "start",
    article: "sample",
    section: "studio",
    editing: true,
    share: anonymous ? "test-share" : "",
  });
  const [read] = reply(
    me,
    anonymous ? {} : { sid: "99990002", canCreate: false, isAdmin: false },
    anonymous ? 401 : 200,
  );
  assert.equal(read.anonymous, anonymous);
  const pending = reply(read, { id: "sample", version: 3, document: doc });
  if (!deferReplies) for (const e of pending) reply(e, { items: [], revision: 0, text: "" });
  return {
    page: () => current,
    send,
    pending,
    click(label, values = {}) {
      const action = current.cards.flatMap((c) => c.buttons).find((b) => b.label === label);
      assert.ok(action, label);
      return send({ type: "action", key: action.key, values });
    },
    reply,
  };
}
const article = (blocks) => ({ id: "sample", title: "原生课程", summary: "课程摘要", blocks });
const block = (type, props, id = type) => ({ id, type, version: 1, props, fallback: "旧版提示" });
test("shipped native models replay the same typed experiment outputs", () => {
  const cases = JSON.parse(fs.readFileSync(root("../tools/tests/kmd-signal-cases.json"), "utf8"));
  const read = (p) => fs.readFileSync(root(p), "utf8");
  const variants = [
    ["WinUI", {}],
    ["Android", { program: read("../../android-class-tools/app/src/main/assets/knowledge/reader.js") }],
    ["ArkUI", { program: read("../../harmony-class-tools/entry/src/main/ets/features/knowledge/runtime.js")
      .replace("export const createReader = knowledgeNative.createReader;", "") }],
    ["WPF", { studio: read("../../service-console/KnowledgeStudio.js") }],
  ];
  for (const [name, options] of variants) {
    const r = open(article([cases.block]), options);
    for (const event of cases.events) {
      r.click("更新实验", Object.fromEntries(Object.entries(event.inputs).map(([k,v]) => ["motion/"+k,String(v)])));
      const lines = r.page().cards.flatMap((c) => c.lines);
      cases.block.props.outputs.forEach((o,i) => assert.ok(lines.includes(o.label+"   "+event.outputs[i]), name+" "+o.label));
    }
  }
});
test("nine learning components remain local and articles respect member permissions", () => {
  const types = Object.entries(registry).filter(([, c]) => c.editor === "learning");
  assert.equal(types.length, 9);
  for (const [kind, spec] of types) {
    const r = open(article([block(kind, spec.defaults)]));
    assert.equal(r.page().message, "", kind);
    assert.ok(!JSON.stringify(r.page()).includes("旧版提示"), kind);
    assert.ok(!JSON.stringify(r.page()).includes("新建文章"));
    if (kind === "flashcards") {
      const actions = r.click("查看答案");
      assert.equal(actions.length, 0);
      assert.ok(JSON.stringify(r.page()).includes(spec.defaults.cards[0].back));
    }
  }
});
test("a flashcard tap survives a related-feed reply and can only flip the visible state once", () => {
  const r = open(article([block("flashcards", { cards: [{ front: "Question", back: "Answer" }] })]), {
    deferReplies: true,
  });
  const flip = r.page().cards.flatMap((card) => card.buttons).find((button) => button.label === "查看答案");
  assert.ok(flip);
  for (const effect of r.pending) r.reply(effect, { items: [] });
  const tap = { type: "action", key: flip.key };
  r.send(tap);
  const answerIsVisible = () => r.page().cards.some((card) => card.lines.includes("Answer"));
  assert.ok(answerIsVisible());
  r.send(tap);
  assert.ok(answerIsVisible());
});

test("table paging, article progress and a public link use the same native reader", () => {
  const doc = article([
    block("data-table", { columns: ["值"], rows: Array.from({ length: 61 }, (_, i) => [i]) }),
  ]);
  const r = open(doc);
  const table = () => r.page().cards.find((c) => c.table.length).table;
  assert.equal(table().length, 26);
  r.click("下一页数据");
  assert.equal(table()[1][0], "25");
  const [save] = r.click("标记为已读");
  assert.equal(JSON.parse(save.body).progress, 1);
  assert.equal(JSON.parse(save.body).version, 3);
  const anonymous = open(doc, { anonymous: true });
  assert.ok(!JSON.stringify(anonymous.page()).includes("提交给管理员"));
});
test("graphs preserve negative, missing and zero values in the native data table", () => {
  const doc = article([
    block("chart", {
      kind: "bar",
      labels: ["负", "空", "零"],
      series: [{ name: "样本", values: [-4, null, 0] }],
    }),
  ]);
  const chart = open(doc)
    .page()
    .cards.find((c) => c.table.length);
  assert.deepEqual(chart.table.slice(1), [
    ["负", "-4"],
    ["空", "缺失"],
    ["零", "0"],
  ]);
  assert.match(chart.media[0].svg, /<rect/);
});
test("native PDF includes local vector art and an exchange raster, with valid xref offsets", () => {
  const doc = article([
    block("math", { source: "x^2" }),
    block("markdown", { source: "![插图](asset:img)" }),
  ]);
  doc.exchangeAssets = [
    {
      id: "img",
      mime: "image/png",
      data: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR42mP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC",
    },
  ];
  const r = open(doc),
    [request] = r.click("导出文章", { format: "PDF" });
  const [file] = r.reply(request, { document: doc });
  assert.equal(file.kind, "save");
  assert.ok(file.text.startsWith("%PDF-1.4"));
  assert.match(file.text, /\/Subtype \/Image/);
  assert.match(file.text, /1 0 0 -1/);
  const offset = Number(/startxref\n(\d+)/.exec(file.text)[1]);
  assert.equal(file.text.slice(offset, offset + 4), "xref");
  for (const m of file.text.matchAll(/(\d{10}) 00000 n /g))
    assert.match(file.text.slice(Number(m[1])), /^\d+ 0 obj/);
});
test("long image uses the native rasterizer for each platform", () => {
  const doc = article([block("markdown", { source: "长图验收" }), block("math", { source: "x^2" })]);
  const reader = open(doc),
    [request] = reader.click("导出文章", { format: "PNG 长图" });
  const [file] = reader.reply(request, { document: doc });
  assert.equal(file.kind, "poster");
  assert.equal(file.name, "原生课程.png");
  assert.match(file.text, /长图验收/);
  assert.match(file.text, /viewBox="0 0 900 /);
});
test("six existing teaching documents render and export complete data offline", () => {
  const dir = root("../docs/knowledge-studio/lessons/");
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const doc = JSON.parse(fs.readFileSync(dir + name, "utf8"));
    const r = open(doc);
    assert.equal(r.page().message, "", name);
    const [request] = r.click("导出文章", { format: "JSON" });
    const [result] = r.reply(request, { document: doc });
    assert.deepEqual(JSON.parse(result.text), doc);
    while (r.page().cards.some((c) => c.buttons.some((b) => b.label === "下一节"))) r.click("下一节");
    assert.ok(r.page().cards.length > 0, name);
  }
});
