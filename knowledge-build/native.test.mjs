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
function open(doc, { anonymous = false, program = bundle, studio, deferReplies = false, fileExports=false, lab="", position={} } = {}) {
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
    lab, share: anonymous ? "test-share" : "",
  });
  const [read] = reply(
    me,
    anonymous ? {} : { sid: "99990002", canCreate: false, isAdmin: false },
    anonymous ? 401 : 200,
  );
  assert.equal(read.anonymous, anonymous);
  const pending = reply(read, { id: "sample", version: 3, document: doc, fileExports, ...position });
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

test("32 component types, deep outlines and 512 blocks use the shipped mobile and desktop models", () => {
  const variants = {
    WinUI:bundle,
    Android:fs.readFileSync(root("../../android-class-tools/app/src/main/assets/knowledge/reader.js"),"utf8"),
    ArkUI:fs.readFileSync(root("../../harmony-class-tools/entry/src/main/ets/features/knowledge/runtime.js"),"utf8")
      .replace("export const createReader = knowledgeNative.createReader;", ""),
  };
  const blocks=Object.entries(registry).map(([type,s])=>block(type,s.defaults));
  assert.equal(blocks.length,32);
  const padding=Array.from({length:477},(_,i)=>block("markdown",{source:"段落"+i},"p"+i));
  const code=block("code",{language:"javascript",source:"console.log(6*7)"},"last");
  const nested=block("tabs",{items:[{title:"甲",blocks:[]},{title:"乙",blocks:[
    block("collapse",{items:[{title:"内层",blocks:[code]}]},"fold")]}]},"nested");
  for(const [name,program] of Object.entries(variants)){
    const r=open(article([...blocks,...padding,nested]),{program,fileExports:true});
    const count=()=>r.page().cards.filter(c=>c.anchor).length;
    assert.ok(count()<=10,name);
    for(let i=0;i<5;i++)r.send({type:"viewport",more:true});
    for(const b of blocks){
      const card=r.page().cards.find(c=>c.anchor===b.id);
      assert.ok(card,name+"/"+b.type);
      if(b.type!=="sandbox")assert.ok(!card.lines.includes("旧版提示"),name+"/"+b.type);
    }
    const list=r.page().cards[0].fields.find(f=>f.id==="partJump").options;
    assert.ok(list.length>=512);
    r.click("跳转",{partJump:list.at(-1)});
    assert.equal(r.page().jump,"last");
    assert.ok(r.page().cards.some(c=>c.anchor==="last"));
    const last=r.page().cards.find(c=>c.anchor==="last");
    r.send({type:"action",key:last.buttons.find(b=>b.label==="运行预览").key});
    assert.ok(r.page().cards.find(c=>c.anchor==="last").lines.includes("42"));
    assert.ok(!r.page().cards.flatMap(c=>c.buttons).some(b=>b.label==="下一节"));
  }
});
test("anonymous exports bind the share, format, version and file to one cancellable job",()=>{
  const r=open(article([block("markdown",{source:"hello"})]),{anonymous:true,fileExports:true});
  const [create]=r.click("导出文章",{format:"PDF"});
  assert.deepEqual(JSON.parse(create.body),{version:3,format:"pdf",block:""});
  const [check]=r.reply(create,{id:"abc"});
  const [delay]=r.reply(check,{state:"working"});
  assert.equal(delay.kind,"delay");
  const [again]=r.reply(delay,{});
  const [file]=r.reply(again,{state:"ready",name:"test.pdf"});
  for(const e of [create,check,again,file]){
    assert.equal(e.anonymous,true);
    assert.match(e.path,/\?share=test-share$/);
  }
  assert.equal(file.kind,"file");
  assert.match(file.path,/\/exports\/abc\/file\?/);
  assert.equal(r.reply(file,{})[0].method,"DELETE");
});

const labApi = await import("data:text/javascript;base64," +
  fs.readFileSync(root("../tools/knowledge/core/lab.js")).toString("base64"));
const electric = JSON.parse(fs.readFileSync(root("../docs/knowledge-studio/lessons/electric-work.json")))
  .blocks.find(b => b.type === "interactive");
const preset = { q: -1, d: 4, t: .5 };
test("only permitted parameters cross revisions, article and experiment boundaries", () => {
  const { encodeLab, restoreLab, withLab, motion } = labApi;
  const b = block("controls", {controls: [
    {key:"name", kind:"text", value:"private"},
    {key:"factor", kind:"number", min:0, max:2, value:1},
    {key:"mode", kind:"select", options:["first", "second"], value:"second"},
    {key:"layers", kind:"multi", options:["first", "second"], value:["first"]},
    {key:"enabled", kind:"switch", value:true},
  ]});
  const token = encodeLab("sample",1,b,{name:"student",notes:"private",factor:2});
  assert.doesNotMatch(Buffer.from(token,"base64url").toString(), /student|private|second|first/);
  const restore = (token, source=b) => restoreLab(token,"sample",[source]);
  assert.deepEqual({...restore(token).values},{factor:2, mode:"second", layers:["first"], enabled:true});
  assert.ok(restoreLab(token,"other",[b]).error);
  assert.ok(restore(token+"!").error);
  assert.ok(restore(token,{...b, props:{...b.props,unit:"kg"}}).error);
  const tamper = JSON.parse(Buffer.from(token,"base64url").toString());
  for (const value of [3,-1,"1",null,["2"]]) {
    tamper[5][0] = value;
    assert.ok(restore(Buffer.from(JSON.stringify(tamper)).toString("base64url")).error);
  }
  assert.throws(()=>withLab("x".repeat(1200),token), /离线/);
  assert.throws(()=>encodeLab("sample",1,b,{factor:3}));
  const swap=(a,b,t,reduced)=>motion(a,b,t,reduced).map(m=>m.from);
  assert.deepEqual(swap([4,1,3,2],[1,4,3,2],500),[1,0,2,3]);
  assert.deepEqual(swap([4,1,1],[1,4,1],500),[0,1,2]);
  assert.deepEqual(swap([4,1],[1,4],80),[0,1]);
  assert.deepEqual(swap([4,1],[1,4],500,true),[0,1]);
});
test("three native students open web links, step, cancel stale timers and share back to web", () => {
  const { encodeLab, restoreLab } = labApi;
  const lab=encodeLab("sample",1,electric,preset);
  const variants=[
    bundle,
    fs.readFileSync(root("../../android-class-tools/app/src/main/assets/knowledge/reader.js"),"utf8"),
    fs.readFileSync(root("../../harmony-class-tools/entry/src/main/ets/features/knowledge/runtime.js"),"utf8")
      .replace("export const createReader = knowledgeNative.createReader;",""),
  ];
  for (const program of variants) {
    const position={position:.3,positionVersion:3,blockId:"intro"};
    const intro=block("markdown",{source:"## 标题"},"intro");
    const doc=article([intro,electric]);
    const r=open(doc,{lab,program,position,fileExports:true});
    const panel=()=>r.page().cards.find(c=>c.anchor===electric.id);
    assert.equal(panel().progress,.5);
    assert.match(panel().lines.join(" "),/-4/);
    const share=values=>{
      const [access]=r.click("分享",values);
      assert.match(access.path,/access/);
      const [effect]=r.reply(access,{version:3,scope:"class"});
      r.reply(effect,{});
      return new URL(effect.text).searchParams.get("lab");
    };
    assert.equal(share({}),null);
    const choices=r.page().cards[0].fields.find(f=>f.id==="labSource").options;
    const token=share({labSource:choices[1]});
    assert.deepEqual({...restoreLab(token,"sample",[electric]).values},{E:2,...preset});
    const [job]=r.click("导出文章",{format:"PDF",labSource:choices[1]});
    assert.equal(JSON.parse(job.body).lab,token);
    const [cancel]=r.reply(job,{id:"old-server"});
    assert.equal(cancel.method,"DELETE");
    assert.match(r.page().message,/暂不支持/);
    r.reply(cancel,{});
    assert.equal(share({labSource:choices[0]}),null);
    const [delay]=r.click("播放");
    assert.equal(delay.kind,"delay");
    assert.equal(r.page().loading,false);
    const [late]=r.reply(delay,{});
    assert.equal(panel().progress,.52);
    r.click("暂停");
    r.reply(late,{});
    assert.equal(panel().progress,.52);
    r.click("上一步");
    assert.equal(panel().progress,.5);
    r.click("回到起点");
    assert.equal(panel().progress,0);
    r.click("推进一个时间步");
    assert.equal(panel().progress,.02);
    r.send({type:"labInput",key:electric.id+"/t",values:{[electric.id+"/t"]:"1"}});
    assert.match(panel().lines.join(" "),/-8/);
    r.click("重置实验");
    assert.equal(panel().progress,1);
    assert.match(panel().lines.join(" "),/6/);
    const [offscreen]=r.click("播放");
    r.send({type:"viewport",key:"intro",visible:["intro"],manual:false});
    r.reply(offscreen,{});
    assert.equal(panel().progress,0);
    assert.ok(panel().buttons.some(b=>b.label==="播放"));
    r.click("从头阅读");
    assert.equal(r.page().jump,"article-top");
    const resumed=open(doc,{program,position,deferReplies:true});
    assert.equal(resumed.page().jump,"intro");
    assert.equal(open(doc,{program,position:{...position,positionVersion:2},deferReplies:true}).page().jump,"");
  }
});
