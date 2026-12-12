import { expression } from "../../tools/knowledge/core/expression.js";
import { readSignals, formatSignal } from "../../tools/knowledge/core/signals.js";
import {
  learningLabels,
  learningView,
  learningChange,
  learningState,
} from "../../tools/knowledge/core/learning-model.js";
import MarkdownIt from "markdown-it";
import { ordered, chartView } from "../../tools/knowledge/core/study.js";
import { runExample } from "../../tools/knowledge/core/teaching.js";
import { chart } from "./chart.js";
import { formula, drawing, diagram, safeGraphic } from "./visual.js";

const markdown = MarkdownIt({ html: false, linkify: false });
const layouts = ["tabs", "columns", "comparison", "collapse", "cards", "callout"];
const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fmt = (n) => (Number.isFinite(n) ? String(Number(n.toPrecision(7))) : "无定义");
const safeLink = (url) => /^https?:\/\/[^\s]+$/i.test(url);
export function sections(blocks, groups = [], out = []) {
  for (const block of blocks || []) {
    if (block.version === 1 && layouts.includes(block.type)) {
      for (const item of block.props.items || []) sections(item.blocks, groups.concat(item.title || ""), out);
    } else out.push({ block, group: groups.filter(Boolean).join(" / ") });
  }
  return out;
}

function prose(c, text, article) {
  let list = "",
    link = "";
  for (const token of markdown.parse(text || "", {})) {
    if (token.type === "list_item_open") list = "• ";
    if (token.type === "fence" || token.type === "code_block") c.lines.push(token.content);
    if (token.type !== "inline") continue;
    let line = list;
    list = "";
    for (const part of token.children || []) {
      if (part.type === "image") {
        const k = /^asset:([\w-]+)$/.exec(part.attrGet("src") || "");
        if (k) article.asset(c, k[1], part.content || "文章插图");
        else line += part.content || "图片";
      } else if (part.type === "link_open") link = part.attrGet("href") || "";
      else if (part.type === "link_close") {
        if (safeLink(link)) article.link(c, link, link);
        link = "";
      } else if (part.type === "softbreak" || part.type === "hardbreak") line += "\n";
      else line += part.content || "";
    }
    if (line.trim()) {
      c.lines.push(line.trim());
      for (const match of line.matchAll(/\$([^$\n]{1,512})\$/g)) {
        try {
          c.media.push({ svg: formula(match[1]), alt: match[1] });
        } catch {}
      }
    }
  }
}
const correct = (q, value) => {
  if (q.kind === "multiple")
    return JSON.stringify(value.slice().sort()) === JSON.stringify([].concat(q.answer).sort());
  if (q.kind === "boolean" && typeof q.answer === "boolean") return value === (q.answer ? "是" : "否");
  return String(value || "").trim() === String(q.answer).trim();
};

function experiment(c, p, state, controls, showTable) {
  const env = Object.create(null);
  for (const control of p.controls || []) {
    const options = (control.options || []).map((x) => String(x.label ?? x));
    const value = state[control.key] ?? control.value;
    if (control.kind === "multi") {
      const selected = Array.isArray(value) ? value : [];
      for (const opt of options)
        controls.button((selected.includes(opt) ? "☑ " : "☐ ") + opt, () => {
          state[control.key] = selected.includes(opt)
            ? selected.filter((v) => v !== opt)
            : selected.concat(opt);
        });
      env[control.key] = selected;
    } else if (control.kind === "button") {
      env[control.key] = Number(value) || 0;
      controls.button(control.label || control.key, () => (state[control.key] = env[control.key] + 1));
    } else {
      const numeric =
        typeof control.value === "number" || control.kind === "number" || control.kind === "range";
      controls.input(
        control.key,
        control.label || control.key,
        value,
        control.kind === "switch" ? ["true", "false"] : options,
        control,
      );
      env[control.key] = numeric
        ? Math.max(control.min ?? -1e12, Math.min(control.max ?? 1e12, Number(value)))
        : control.kind === "switch"
          ? String(value) === "true"
          : value;
    }
  }
  for (const key of [p.clock?.key, p.onSelect?.key]) {
    if (key && own(state, key) && !own(env, key)) env[key] = state[key];
  }
  const signals = readSignals(p, env, state);
  Object.assign(env, signals.values);
  controls.apply();
  const domain = p.domain || [-5, 5, -5, 5];
  const coord = (v, axis) => (v - domain[axis]) / (domain[axis + 1] - domain[axis]);
  const point = (x, y) => [coord(x, 0), 1 - coord(y, 2)];
  const graph = [];
  function path(label, points) {
    if (points.length > 1) graph.push({ label, points });
  }
  path("横轴", [point(domain[0], 0), point(domain[1], 0)]);
  path("纵轴", [point(0, domain[2]), point(0, domain[3])]);
  for (const curve of p.curves || []) {
    const run = expression(curve.expr),
      px = curve.xExpr ? expression(curve.xExpr) : null;
    const a = curve.from ?? domain[0],
      b = curve.to ?? domain[1];
    let points = [];
    for (let i = 0; i <= 100; i++) {
      const t = a + ((b - a) * i) / 100,
        scope = Object.assign(Object.create(null), env, { x: t, t });
      const pair = point(px ? px(scope) : t, run(scope));
      if (pair.every((n) => Number.isFinite(n) && Math.abs(n) < 3)) points.push(pair);
      else {
        path(curve.label, points);
        points = [];
      }
    }
    path(curve.label, points);
  }
  for (const m of p.marks || []) {
    const val = (x) => Number(expression(x ?? 0)(env));
    if (m.when && !expression(m.when)(env)) continue;
    const x = val(m.x),
      y = val(m.y),
      kind = m.kind;
    if (kind === "line" || kind === "arrow") path(kind, [point(x, y), point(val(m.x2), val(m.y2))]);
    else if (kind === "polyline")
      path(
        kind,
        (m.points || []).map((q) => point(val(q[0]), val(q[1]))),
      );
    else if (kind === "circle")
      path(
        kind,
        Array.from({ length: 49 }, (_, i) =>
          point(x + val(m.r) * Math.cos((i * Math.PI) / 24), y + val(m.r) * Math.sin((i * Math.PI) / 24)),
        ),
      );
    else if (kind === "point") path(kind, [point(x - 0.04, y), point(x + 0.04, y)]);
    if (m.label || m.text) c.lines.push(String(m.label || m.text) + " (" + fmt(x) + ", " + fmt(y) + ")");
  }
  c.graph = graph.filter((s) => s.points.every((q) => q.every(Number.isFinite)));
  (p.outputs || []).forEach((o, i) => c.lines.push(o.label + "   " + formatSignal(signals.outputs[i])));
  if (p.svg && safeGraphic(p.svg)) {
    let svg = p.svg;
    for (const binding of p.bindings || []) {
      if (
        !/^[\w-]+$/.test(binding.id) ||
        ![
          "x",
          "y",
          "x1",
          "y1",
          "x2",
          "y2",
          "cx",
          "cy",
          "r",
          "width",
          "height",
          "opacity",
          "fill",
          "stroke",
        ].includes(binding.attribute)
      )
        continue;
      const v = String(expression(binding.expr)(env));
      if (!/^(?:[-+\d.eE]+|#[\da-fA-F]{3,8}|[a-zA-Z]+)$/.test(v)) continue;
      const name = new RegExp("\\bid\\s*=\\s*[\"']" + binding.id + "[\"']");
      const attribute = new RegExp("\\s" + binding.attribute + "\\s*=\\s*[\"'][^\"']*[\"']");
      svg = svg.replace(/<[a-zA-Z][^>]*>/g, (tag) => {
        if (!name.test(tag)) return tag;
        const pair = " " + binding.attribute + '="' + v + '"';
        return attribute.test(tag) ? tag.replace(attribute, pair) : tag.replace(/\/?>$/, (end) => pair + end);
      });
    }
    c.media.push({ svg, alt: "实验示意图" });
    if (p.onSelect?.key)
      for (const item of p.svg.matchAll(/\bid=["']([\w-]{1,60})["']/g))
        controls.button("选择 " + item[1], () => (state[p.onSelect.key] = item[1]));
  }
  if (p.clock) {
    const timer = p.clock;
    const step = () => {
      const n = Number(state[timer.key] ?? env[timer.key] ?? timer.min ?? 0) + timer.step;
      state[timer.key] = n > timer.max ? (timer.min ?? 0) : n;
      controls.sync(timer.key, state[timer.key]);
    };
    controls.button("推进一个时间步", step);
  }
  let rows = p.table?.rows || [];
  if (p.table?.filter) {
    const match = expression(p.table.filter);
    rows = rows.filter((row) => {
      const v = Object.assign(Object.create(null), env);
      p.table.columns.forEach((k, i) => {
        v[k] = row[i];
        v["c" + i] = row[i];
      });
      return !!match(v);
    });
  }
  let cols = p.table?.columns || [];
  if (p.table?.join) {
    const j = p.table.join,
      index = new Map();
    for (const row of j.rows || []) {
      const key = row[j.rightColumn];
      if (!index.has(key)) index.set(key, []);
      index.get(key).push(row);
    }
    const joined = [];
    for (const row of rows) {
      for (const rhs of index.get(row[j.leftColumn]) || []) {
        joined.push(row.concat(rhs));
        if (joined.length === 2000) break;
      }
      if (joined.length === 2000) break;
    }
    rows = joined;
    cols = cols.concat(j.columns);
  }
  if (p.chart?.aggregate) {
    const a = p.chart.aggregate,
      group = new Map();
    for (const row of rows) {
      const k = String(row[a.groupColumn]);
      group.set(k, (group.get(k) || 0) + (a.operation === "sum" ? Number(row[a.valueColumn]) || 0 : 1));
    }
    chart(
      c,
      {
        ...p.chart,
        labels: [...group.keys()],
        series: [{ name: a.operation === "sum" ? "合计" : "数量", values: [...group.values()] }],
      },
      env,
      showTable,
    );
  } else if (p.chart) chart(c, p.chart, env, showTable);
  if (p.table) showTable(cols, rows);
}

function table(c, columns, rows, state, buttons) {
  const filtered = ordered(rows,state.search,state.column,state.direction);
  const size = 25,
    last = Math.max(0, Math.ceil(filtered.length / size) - 1),
    page = Math.min(state.tablePage || 0, last);
  const visible = buttons ? filtered.slice(page * size, (page + 1) * size) : filtered;
  c.table = [columns.map(String), ...visible.map((row) => row.map(String))];
  if (!buttons || !last) return;
  c.lines.push("表格 " + (page + 1) + " / " + (last + 1) + " · 共 " + filtered.length + " 行");
  if (page > 0) buttons("上一页数据", () => (state.tablePage = page - 1));
  if (page < last) buttons("下一页数据", () => (state.tablePage = page + 1));
}

export function renderBlock(client, row, state, article) {
  const b = row.block,
    p = b.props || {},
    type = b.type;
  const c = client.card(row.group || b.alt || learningLabels[type] || "", []);
  const field = (key, label, value, options = [], spec = null) => {
    client.field(c, b.id + "/" + key, label, String(value ?? ""), options);
    if (
      spec?.kind === "range" &&
      Number.isFinite(spec.min) &&
      Number.isFinite(spec.max) &&
      spec.max > spec.min
    )
      Object.assign(c.fields[c.fields.length - 1], {
        range: true,
        min: spec.min,
        max: spec.max,
        step: spec.step || 1,
      });
  };
  const value = (key) => client.value(b.id + "/" + key);
  const button = (label, fn) => client.button(c, label, fn);
  const showTable = (cols, rows) => table(c, cols, rows, state, client.static ? null : button);
  const apply = () => {
    for (const f of c.fields) state[f.id.slice(b.id.length + 1)] = client.value(f.id);
  };
  const fallback = () => c.lines.push(b.fallback || b.alt || p.source || "此版本提供的替代说明为空。");
  try {
    if (b.version !== 1) {
      fallback();
      return;
    }
    if (own(learningLabels, type)) {
      if (!state.learning) state.learning = learningState(type, p);
      const v = learningView(type, p, state.learning);
      // A background reply can redraw the model before the host presents its next frame.
      const actionKeys = (state.learningActionKeys ||= []);
      let slot = 0;
      const learningButton = (label, fn) => {
        const run = () => {
          state.learningActionKeys = [];
          fn();
        };
        actionKeys[slot] = client.button(c, label, run, false, actionKeys[slot]);
        slot++;
      };
      c.title = row.group ? row.group + " · " + v.title : v.title;
      c.lines.push(...v.lines);
      for (const f of v.fields) field(f.key, f.label, f.value, f.options);
      const change = (key, val) => {
        state.learning = learningChange(type, p, state.learning, key, val);
      };
      if (v.fields.length)
        learningButton("更新结果", () => {
          for (const f of v.fields) change(f.key, value(f.key));
        });
      for (const a of v.actions) learningButton(a.label, () => change(a.key));
      for (const l of v.links) {
        c.lines.push(l.detail);
        article.link(c, l.label, l.url);
      }
      if (type === "lab-notebook") article.note(c, b.id);
      return;
    }
    if (type === "markdown") return prose(c, p.source, article);
    if (type === "svg") {
      if (safeGraphic(p.source)) c.media.push({ svg: p.source, alt: b.alt || "教学图" });
      else fallback();
      return;
    }
    if (type === "math") {
      c.style = "math";
      try {
        c.media.push({ svg: formula(p.source), alt: b.alt || p.source });
      } catch {
        c.lines.push(p.source);
      }
      return;
    }
    if (type === "code") {
      c.title = c.title || p.language || "代码";
      c.lines.push(p.source);
      c.style = "code";
      if(!client.static){
        button("复制代码",()=>client.fx("copy",{text:p.source}));
        if(/^(js|mjs|javascript)$/i.test(p.language))button("运行预览",()=>{state.output=runExample(p.source);});
        if(/^(html|svg)$/i.test(p.language))button("渲染预览",()=>{state.preview=true;});
        if(state.output)c.lines.push(state.output);
        if(state.preview){
          if(safeGraphic(p.source))c.media.push({svg:p.source,alt:"预览"});
          else c.lines.push(p.source.replace(/<script[\s\S]*?<\/script>/gi,"").replace(/<[^>]*>/g,""));
        }
      }
      return;
    }
    if (type === "data-table") {
      field("search", "筛选表格", state.search || "");
      button("筛选", () => {
        apply();
        state.tablePage = 0;
      });
      if(!client.static && p.columns?.length) {
        const names=p.columns.map((name,i)=>(i+1)+" · "+name);
        field("column","排序字段",names[0],names);
        for(const [label,direction] of [["升序",1],["降序",-1]])button(label,()=>{
          state.column=names.indexOf(value("column"));state.direction=direction;state.tablePage=0;
        });
      }
      showTable(p.columns || [], p.rows || []);
      return;
    }
    if (type === "chart") {
      if(client.static){chart(c,p,null,showTable);return;}
      const sortable=["bar","line","area","pie","radar","metric"].includes(p.kind);
      if(sortable){
        field("search","筛选类别",state.search||"");
        button("筛选",()=>{state.search=value("search");state.tablePage=0;});
        button("升序",()=>{state.order=1;state.tablePage=0;});
        button("降序",()=>{state.order=-1;state.tablePage=0;});
      }
      (p.series||[]).forEach((s,i)=>button((state["hidden"+i]?"显示 ":"隐藏 ")+(s.name||"系列 "+(i+1)),()=>{
        state["hidden"+i]=!state["hidden"+i];state.tablePage=0;
      }));
      button("重置",()=>{for(const k in state)delete state[k];client.fields[b.id+"/search"]="";});
      const view=chartView(p,state);
      if(!view.series.length&&p.series?.length)c.lines.push("所有系列已隐藏");
      else if(sortable&&!view.labels.length)c.lines.push("没有匹配的类别");
      else chart(c,view,null,showTable);
      return;
    }
    if (["steps", "animation", "code-trace"].includes(type)) {
      const at = state.step || 0,
        s = p.steps[at];
      c.title = s.title || "第 " + (at + 1) + " 步";
      c.lines.push(s.text || "");
      for (const [k, v] of Object.entries(s.variables || {})) c.lines.push(k + " = " + v);
      if (s.array || s.bars) c.lines.push((s.array || s.bars).join("    "));
      if (p.source) c.lines.push(p.source);
      if (s.svg) c.media.push({ svg: s.svg, alt: s.title });
      if(!client.static){
        const advance=()=>{
          if(!state.playing||state.step>=p.steps.length-1){state.playing=false;return;}
          client.fx("delay",{text:String(900/(state.speed||1))},()=>{
            if(!state.playing)return;
            state.step++;advance();
          },null,false);
        };
        button(state.playing?"暂停":"播放",()=>{
          state.playing=!state.playing;
          if(state.playing){state.step=at>=p.steps.length-1?0:at;advance();}
        });
        button((state.speed||1)+"× 速度",()=>state.speed=state.speed===2?.5:state.speed===.5?1:2);
        button("重置",()=>{state.step=0;state.playing=false;});
      }
      if (at > 0) button("上一步", () => (state.step = at - 1));
      if (at + 1 < p.steps.length) button("下一步", () => (state.step = at + 1));
      return;
    }
    if (type === "quiz") {
      const at = state.question || 0,
        q = p.questions[at],
        opts = q.choices || (q.kind === "boolean" ? ["是", "否"] : []);
      c.lines.push(at + 1 + "/" + p.questions.length + "  " + q.prompt);
      if (q.kind === "multiple") {
        const selected = state.selected || [];
        for (const o of opts)
          button((selected.includes(o) ? "☑ " : "☐ ") + o, () => {
            state.result = "";
            state.selected = selected.includes(o) ? selected.filter((x) => x !== o) : selected.concat(o);
          });
      } else field("answer" + at, "答案", opts[0] || "", opts);
      button(
        "检查答案",
        () =>
          (state.result =
            (correct(q, q.kind === "multiple" ? state.selected || [] : value("answer" + at))
              ? "回答正确"
              : "请再想一想") + (q.explanation ? " · " + q.explanation : "")),
      );
      button("揭晓答案",()=>state.result="答案："+[].concat(q.answer).join("、")+" "+(q.explanation||""));
      button("重新作答",()=>{state.selected=[];state.result="";state.hint=0;client.fields[b.id+"/answer"+at]="";});
      if (state.result) c.lines.push(state.result);
      if (q.hints?.length)
        button("提示", () => {
          state.result = q.hints[(state.hint || 0) % q.hints.length];
          state.hint = (state.hint || 0) + 1;
        });
      if (p.questions.length > 1)
        button("下一题", () => {
          state.question = (at + 1) % p.questions.length;
          state.selected = [];
          state.result = "";
        });
      return;
    }
    if (["geometry", "function", "controls", "interactive"].includes(type))
      return experiment(
        c,
        p,
        state,
        {
          input: field,
          apply: () => {
            button("更新实验",apply);
            button("重置实验",()=>{for(const k in state)delete state[k];for(const f of c.fields)delete client.fields[f.id];});
          },
          button,
          sync: (key, v) => {
            client.fields[b.id + "/" + key] = String(v);
          },
        },
        showTable,
      );
    if (type === "drawing") {
      c.media.push({ svg: drawing(p), alt: b.alt || "教学绘图" });
      return;
    }
    if (type === "mermaid") {
      const figure = diagram(p.source);
      if (figure) c.media.push({ svg: figure, alt: b.alt || "关系图" });
      else {
        fallback();
        if (p.source !== b.fallback) c.lines.push(p.source);
      }
      return;
    }
    fallback();
  } catch (_) {
    fallback();
  }
}
