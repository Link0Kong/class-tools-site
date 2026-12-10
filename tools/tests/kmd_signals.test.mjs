import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { compileSignals, createSignalRuntime } from "../knowledge/core/signals.js";
import { importContent, exportKmd } from "../knowledge/core/protocol.js";
import { repairSignalSource, signalRepairPrompt } from "../knowledge/core/signal-authoring.js";
import { indexBlocks, diffBlocks } from "../knowledge/core/block-diff.js";

const cases = JSON.parse(fs.readFileSync(new URL("./kmd-signal-cases.json", import.meta.url)));
const { block, events } = cases;
const article = (blocks) => ({ id: "lesson", protocolVersion: 1, title: "研究样例", blocks });
const group = (blocks) => ({ id: "group", type: "tabs", version: 1, props: { items: [{title:"一", blocks}] } });

test("IR survives JSON exchange and object member reordering; incremental execution equals cold replay", () => {
  const p = block.props;
  const plan = compileSignals(p);
  assert.deepEqual(compileSignals({ ...p, derived: Object.fromEntries(Object.entries(p.derived).reverse()) }), plan);
  const update = createSignalRuntime(JSON.parse(JSON.stringify(plan)));
  for (const e of events) {
    const step = update(e.inputs);
    assert.deepEqual(step.outputs, e.outputs);
    assert.deepEqual(step.evaluated, e.evaluated);
    assert.deepEqual(step.outputs, createSignalRuntime(plan)(e.inputs).outputs);
  }
  assert.throws(() => createSignalRuntime({ ...plan, irVersion: 2 }));
});

test("event-only inputs, constant shadowing, short circuit and recovery after a failed evaluation", () => {
  const update = createSignalRuntime(compileSignals({
    controls: [{key:"pi",value:2}, {key:"x",value:"a"}], clock:{key:"t",min:3}, onSelect:{key:"picked"},
    derived:{ alpha:"x+x", beta:"pi+t" }, outputs:[{label:"结果",expr:"picked || (beta==5 ? alpha : '变化')"}]
  }));
  assert.deepEqual(update().outputs, ["aa"]);
  assert.throws(() => update({x:"a".repeat(1025)}));
  assert.deepEqual(update().evaluated, []);
  assert.deepEqual(update({picked:"A"}).outputs, ["A"]);
});

test("structured diagnostics and guarded repairs target one nested field", () => {
  for (const bad of cases.invalid) {
    const b = structuredClone(block);
    if (bad.derived) b.props.derived = bad.derived;
    else b.props.outputs[0].expr = bad.expr;
    const doc = article([group([b])]);
    const text = JSON.stringify(doc);
    const { issues } = importContent(text);
    const issue = issues.find((i) => i.code === bad.code);
    assert.ok(issue, JSON.stringify(issues));
    assert.equal(issue.blockId, b.id);
    assert.match(issue.path, /^blocks\[0\]\.props\.items\[0\]\.blocks\[0\]\.props\./);
    assert.match(signalRepairPrompt(doc, issue), /motion/);
    if (bad.replacement) {
      const repaired = JSON.parse(repairSignalSource(text, issue));
      b.props.outputs[0].expr = bad.replacement;
      assert.deepEqual(repaired, doc);
      assert.equal(repairSignalSource(JSON.stringify(doc), issue), null);
      assert.deepEqual(importContent(exportKmd(repaired)).issues, []);
    } else assert.equal(repairSignalSource(text, issue), null);
  }
});

test("multi-select snapshots survive a caller reusing and mutating its input array", () => {
  const run = createSignalRuntime(compileSignals({ controls:[{ key:"choice",value:[] }],
    derived:{ label:"'' + choice" }, outputs:[{label:"已选",expr:"label"}] }));
  const choice = ["甲"];
  const first = run({choice});
  choice.push("乙");
  assert.deepEqual(first.values.choice, ["甲"]);
  assert.deepEqual(run({choice}).outputs, ["甲,乙"]);
  assert.deepEqual(run({choice:[...choice]}).evaluated, []);
});

test("block identity discriminates moves, inserts, version changes and document-wide compatibility", () => {
  const a = {...block, id:"a"}, b = {...block, id:"b"}, c = {...block, id:"c"};
  const old = article([a, group([b]), c]);
  const diff = (next) => diffBlocks(indexBlocks(old), indexBlocks(next));
  const next = article([c, group([{...b, version:2}]), a]);
  const changed = diff(next);
  assert.ok(changed.operations.some((o) => o.kind === "move"));
  assert.ok(changed.operations.some((o) => o.id === "b" && o.kind === "replace"));
  assert.deepEqual([...changed.redraw], ["group"]);
  assert.deepEqual(diff(article([{...a,id:"new"},...old.blocks])).operations.map((x) => x.kind), ["insert"]);
  assert.ok(diff(article([a,a])).reset);
  assert.ok(diff({...old, minRendererVersion:2}).reset);
  assert.equal(diff({...old, title:"新标题"}).operations.length, 0);
  assert.equal(diff(article([a, c, group([])])).operations.filter((o) => o.kind === "remove")[0].id, "b");
});

test("existing courses import and preserve stable IDs through KMD and JSON", () => {
  const dir = new URL("../../docs/knowledge-studio/lessons/", import.meta.url);
  for (const name of fs.readdirSync(dir).filter((n) => n.endsWith(".json"))) {
    const {document, issues} = importContent(fs.readFileSync(new URL(name,dir),"utf8"));
    assert.deepEqual(issues.filter((i) => i.severity === "error"), [], name);
    const again = importContent(exportKmd(document));
    assert.deepEqual(diffBlocks(indexBlocks(document),indexBlocks(again.document)).operations, [], name);
  }
});
