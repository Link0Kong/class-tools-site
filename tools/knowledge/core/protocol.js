import { registry } from "./registry.js";
import { md, csv, htmlText } from "./vendor/text.js";
import { validateExchange, byteLength, MAX_FILE_BYTES } from "./exchange.js";
export { registry };
import { expression } from "./expression.js";
import { compileSignals, experimentTypes } from "./signals.js";
import { learningLabels, learningSummary, units } from "./learning-types.js";
export const PROTOCOL = 1;
const uid = () =>
  globalThis.crypto?.randomUUID?.() ??
  "k-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
const clone = (data) => JSON.parse(JSON.stringify(data));
export function createDocument() {
  const now = new Date().toISOString();
  return {
    protocolVersion: 1,
    id: uid(),
    title: "",
    summary: "",
    cover: "",
    author: "",
    category: "",
    tags: [],
    collection: "",
    blocks: [],
    assets: [],
    metadata: {},
    references: [],
    releaseVersion: 0,
    createdAt: now,
    updatedAt: now,
    minRendererVersion: 1,
  };
}
export function createBlock(type = "markdown") {
  const entry = Object.hasOwn(registry, type) ? registry[type] : null;
  return {
    id: uid(),
    type,
    version: 1,
    props: clone(entry?.defaults ?? {}),
    layout: {},
    theme: {},
    alt: learningLabels[type] || "",
    fallback: learningLabels[type] ? learningSummary(type, entry.defaults).join("\n") : "",
    assets: [],
  };
}
const sourceTypes = new Set(["markdown", "svg", "mermaid", "math", "code", "sandbox"]);
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
function validate(schema, value, path, issue) {
  if (!schema) return;
  const kind = Array.isArray(value) ? "array" : value === null ? "null" : typeof value;
  const types = [schema.type].flat();
  if (schema.type && !types.includes(kind) && !(types.includes("integer") && Number.isInteger(value))) {
    issue(path, "类型应为 " + types.join("/"));
    return;
  }
  if (schema.enum && !schema.enum.includes(value)) issue(path, "允许值：" + schema.enum.join(" / "));
  if (
    kind === "string" &&
    (value.length < (schema.minLength ?? 0) || value.length > (schema.maxLength ?? 100000) ||
      (schema.pattern && !new RegExp(schema.pattern).test(value)))
  )
    issue(path, "文字长度或格式不符合要求");
  if (kind === "number" && (!Number.isFinite(value) || value < (schema.minimum ?? -Infinity) || value > (schema.maximum ?? Infinity)))
    issue(path, "数值超出范围");
  if (kind === "array") {
    if (value.length < (schema.minItems ?? 0)) issue(path, "项目数量不足");
    if (value.length > (schema.maxItems ?? 2048)) {
      issue(path, "项目数量超限");
      return;
    }
    value.forEach((v, i) => validate(schema.items, v, path + "[" + i + "]", issue));
  }
  if (kind === "object") {
    for (const k of schema.required ?? []) if (!Object.hasOwn(value, k)) issue(path + "." + k, "缺少字段");
    for (const [k, v] of Object.entries(value)) {
      const field = Object.hasOwn(schema.properties ?? {}, k)
        ? schema.properties[k]
        : schema.additionalProperties;
      if (field === false) issue(path + "." + k, "未知字段");
      if (field && typeof field === "object") validate(field, v, path + "." + k, issue);
    }
  }
}
function validateTree(doc, issues) {
  validateExchange(doc, issues);
  const ids = new Set();
  let count = 0;
  function walk(blocks, path, depth, segments) {
    if (depth > 8 || !Array.isArray(blocks) || blocks.length > 512) {
      issues.push({ path, message: "内容块深度或数量超限", severity: "error" });
      return;
    }
    blocks.forEach((b, i) => {
      const loc = path + "[" + i + "]",
        add = (p, message, severity = "error") => issues.push({ path: p, message, severity, blockId: b?.id });
      if (++count > 512) {
        if (count === 513) add(loc, "文章最多 512 个内容块");
        return;
      }
      if (!isObject(b) || typeof b.type !== "string" || !isObject(b.props)) {
        add(loc, "需要 type 和 props 对象");
        return;
      }
      if (typeof b.id !== "string" || !b.id || ids.has(b.id)) add(loc + ".id", "内容块标识缺失或重复");
      ids.add(b.id);
      if (!Object.hasOwn(registry, b.type) || b.version !== 1) {
        add(loc, "当前阅读器使用该组件的降级说明", "warning");
        return;
      }
      const countBefore=issues.length;
      validate(registry[b.type].schema, b.props, loc + ".props", add);
      if (experimentTypes.has(b.type) && countBefore === issues.length) {
        try {
          compileSignals(b.props);
        } catch (error) {
          const d = error.diagnostic;
          if (!d) throw error;
          const { field: signalField, ...detail } = d;
          const suffix = signalField.map((key) => typeof key === "number" ? "[" + key + "]" : "." + key).join("");
          issues.push({ ...detail, signalField, path: loc + ".props" + suffix,
            blockId: b.id, blockPath: [...segments, i], severity: "error" });
        }
      }
      if (learningLabels[b.type] && countBefore===issues.length && (!b.fallback ||
          b.fallback===learningSummary(b.type,registry[b.type].defaults).join("\n")))
        b.fallback=learningSummary(b.type,b.props).join("\n").slice(0,10000);
      if (learningLabels[b.type] && countBefore===issues.length) {
        const p=b.props;
        if (b.type==="branching") {
          const nodes=new Map(p.nodes.map(n=>[n.id,n])), reached=new Set();
          function visit(key,active) {
            if (active.has(key) || !nodes.has(key)) return false;
            if (reached.has(key)) return true;
            const path=new Set(active);path.add(key);
            if (!nodes.get(key).choices.every(c=>visit(c.to,path)))return false;
            reached.add(key);return true;
          }
          if (!visit(p.start,new Set()) || nodes.size!==p.nodes.length || reached.size!==nodes.size) add(loc+".props.nodes","分支目标无效、循环或不可达");
        }
        if (b.type==="unit-converter" && (![p.from,p.to].every(u=>Object.hasOwn(units[p.dimension],u)))) add(loc+".props","单位必须属于同一量纲");
        if (b.type==="order-practice" && new Set(p.steps).size!==p.steps.length) add(loc+".props.steps","排序步骤需可区分");
        if (b.type==="linear-fit" && new Set(p.points.map(point=>point.x)).size<2) add(loc+".props.points","至少需要两个不同的横坐标");
        if (b.type==="parameter-sweep") {
          try {
            if(p.from===p.to || !/^[\da-z+*/^%().,\s-]+$/i.test(p.expression))throw Error();
            expression(p.expression)({x:p.from});
          } catch {add(loc+".props.expression","请检查数学表达式、自变量 x 与扫描区间");}
        }
      }
      if (b.type === "mermaid" && !validMermaid(b.props.source))
        add(loc + ".props.source", "不允许图表配置、外部链接或交互指令");
      if (
        ["tabs", "comparison", "collapse", "columns", "cards", "callout"].includes(b.type) &&
        Array.isArray(b.props.items)
      )
        b.props.items.forEach((item, j) =>
          walk(item?.blocks, loc + ".props.items[" + j + "].blocks", depth + 1, [...segments, i, "props", "items", j, "blocks"]),
        );
    });
  }
  walk(doc.blocks, "blocks", 0, ["blocks"]);
}
export function validMermaid(text) {
  return (
    typeof text === "string" &&
    text.length <= 20000 &&
    text.split("\n").length <= 350 &&
    !/(?:%%\s*\{|^\s*---|^\s*(?:click|classDef|style|linkStyle)\b|https?:\/\/|javascript\s*:|<\s*(?:iframe|img|script|style|a)\b|@\{\s*img\s*:)/im.test(
      text,
    )
  );
}
// Models often wrap their whole answer in one Markdown fence. Unwrap only a
// single outer fence with a recognised info string, so ordinary code examples
// inside an article keep their meaning.
function singleFence(text) {
  const match = /^\s*(`{3,}|~{3,})([^\n]*)\n([\s\S]*?)\n\1\s*$/.exec(text);
  if (!match) return null;
  const info = match[2].trim().split(/\s+/)[0].toLowerCase();
  if (["json", "kmd", "markdown", "md"].includes(info)) return match[3];
  if (!info && match[3].trimStart().startsWith("{")) return match[3];
  return null;
}
export function importContent(input, filename = "") {
  const supplied = String(input ?? "").replace(/^\uFEFF/, ""),
    original = singleFence(supplied) ?? supplied,
    raw = original.trim();
  let document = createDocument();
  const issues = [],
    issue = (message, line = 1, path = "source", severity = "error") =>
      issues.push({ line, path, message, severity });
  const append = (type, props) => {
    const b = createBlock(type);
    b.props = props;
    if (learningLabels[type]) b.fallback = "";
    document.blocks.push(b);
    return b;
  };
  function appendJson(type, content, line, canonical = false) {
    try {
      const p = JSON.parse(content);
      if (!isObject(p)) throw Error("需要 JSON 对象");
      if (canonical) {
        if (!isObject(p.props) || !p.type) throw Error("需要组件类型和 props");
        document.blocks.push(p);
      } else append(type, p);
    } catch (e) {
      issue(e.message + "；源文本已保留", line, type);
      append("code", { language: "json", source: content });
    }
  }
  try {
    if (original.length > MAX_FILE_BYTES || byteLength(original) > MAX_FILE_BYTES)
      throw Error("输入文件最多 4 MiB");
    if (/\.json$/i.test(filename) || raw.startsWith("{")) {
      const obj = JSON.parse(raw);
      if (Array.isArray(obj.blocks)) {
        document = { ...document, ...obj };
        if (!Object.hasOwn(obj, "protocolVersion") || obj.protocolVersion === 0) {
          document.protocolVersion = 1;
          document.blocks = obj.blocks.map((b) => ({
            ...createBlock(b.type ?? "markdown"),
            ...b,
            props: b.props ?? { source: b.source ?? b.text ?? "" },
          }));
          issue("已将旧版内容迁移至 KMD 1", 1, "protocolVersion", "warning");
        }
      } else if (obj.type && isObject(obj.props)) {
        document.blocks.push({ ...createBlock(obj.type), ...obj });
      } else if (Array.isArray(obj.columns) && Array.isArray(obj.rows)) append("data-table", obj);
      else if (Array.isArray(obj.series)) append("chart", obj);
      else throw Error("JSON 需包含 blocks、组件 props、图表 series 或数据表列和行");
    } else if (/\.svg$/i.test(filename) || /^(?:<\?xml[^>]*>\s*)?<svg\b/i.test(raw))
      append("svg", { source: raw });
    else if (/\.csv$/i.test(filename)) {
      const result = csv.parse(raw, { skipEmptyLines: true });
      if (result.errors.length) issue(result.errors[0].message, (result.errors[0].row ?? 0) + 1);
      append("data-table", { columns: result.data[0] ?? [], rows: result.data.slice(1) });
    } else if (/\.html?$/i.test(filename) || /^(?:<!doctype\b|<html\b|<article\b|<p[\s>])/i.test(raw))
      append("markdown", { source: htmlText(raw) });
    else if (
      /^(?:flowchart|sequenceDiagram|graph\s|stateDiagram|classDiagram|erDiagram|mindmap|gantt|architecture-beta)\b/.test(
        raw,
      )
    )
      append("mermaid", { source: raw });
    else {
      const lines = original.split(/\r?\n/),
        tokens = md.parse(original, {});
      let last = 0,
        lineMap = new Map(),
        pendingHeader = null;
      const flush = (end) => {
        const source = lines.slice(last, end).join("\n").trim();
        if (source) {
          const b = append("markdown", { source });
          lineMap.set(b.id, last + 1);
        }
      };
      for (const t of tokens) {
        if (t.type !== "fence" || t.level !== 0) continue;
        const tag = t.info.trim(),
          name = tag.startsWith("kmd:") ? tag.slice(4) : tag;
        if (
          !Object.hasOwn(registry, name) &&
          !["kmd-document", "kmd-block", "kmd-header"].includes(tag) &&
          !tag.startsWith("kmd:")
        )
          continue;
        flush(t.map[0]);
        const line = t.map[0] + 1,
          content = t.content.replace(/\n$/, "");
        if (tag === "kmd-document") {
          const metadata = JSON.parse(content);
          if (!isObject(metadata) || Object.hasOwn(metadata, "blocks")) throw Error("文档头格式错误");
          document = { ...document, ...metadata, blocks: document.blocks };
        } else if (tag === "kmd-header") {
          try {
            const h = JSON.parse(content);
            if (!isObject(h) || typeof h.type !== "string" || !isObject(h.props))
              throw Error("组件头需含 type 和 props");
            if (pendingHeader) issue("组件头缺少后续内容", pendingHeader.line, "kmd-header");
            pendingHeader = { block: h, line };
          } catch (e) {
            issue(e.message, line + 1, "kmd-header");
            append("code", { language: "json", source: content });
          }
        } else if (pendingHeader && tag === "kmd:" + pendingHeader.block.type) {
          const h = pendingHeader.block;
          pendingHeader = null;
          try {
            const props = sourceTypes.has(name) ? { ...h.props, source: content } : JSON.parse(content);
            if (!isObject(props)) throw Error("需要 JSON 参数");
            document.blocks.push({ ...h, props });
          } catch (e) {
            issue(e.message, line + 1, name);
            append("code", { language: "json", source: content });
          }
        } else if (tag === "kmd-block") appendJson(name, content, line + 1, true);
        else if (sourceTypes.has(name)) append(name, { source: content });
        else appendJson(name, content, line + 1);
        if (document.blocks.length) lineMap.set(document.blocks.at(-1).id, line);
        last = t.map[1];
      }
      flush(lines.length);
      if (pendingHeader) issue("组件头缺少后续内容", pendingHeader.line, "kmd-header");
      if (!document.title) {
        const heading = tokens.findIndex((t) => t.type === "heading_open" && t.tag === "h1");
        if (heading >= 0) document.title = tokens[heading + 1].content;
      }
      validateTree(document, issues);
      issues.forEach((i) => {
        if (!i.line && lineMap.has(i.blockId)) i.line = lineMap.get(i.blockId);
      });
      if (document.protocolVersion !== 1) issue("当前阅读器只认识 KMD 1", 1, "protocolVersion", "warning");
      return { document, issues };
    }
    validateTree(document, issues);
    if (document.protocolVersion !== 1) issue("当前阅读器只认识 KMD 1", 1, "protocolVersion", "warning");
  } catch (e) {
    issue(e.message);
    if (!document.blocks.length && original.length <= 1048576)
      append("code", { language: "text", source: original });
  }
  return { document, issues };
}
function fence(tag, value) {
  let n = 3;
  for (const run of value.matchAll(/^ {0,3}(`+)/gm)) n = Math.max(n, run[1].length + 1);
  const edge = "`".repeat(n);
  return edge + tag + "\n" + value + "\n" + edge;
}
export function exportKmd(document) {
  const { blocks, ...metadata } = document;
  return [
    fence("kmd-document", JSON.stringify(metadata, null, 2)),
    ...blocks.map((b) => {
      if (b.version !== 1 || !Object.hasOwn(registry, b.type) || !isObject(b.props))
        return fence("kmd-block", JSON.stringify(b, null, 2));
      const plain = sourceTypes.has(b.type);
      if (plain && typeof b.props.source !== "string") return fence("kmd-block", JSON.stringify(b, null, 2));
      const header = { ...b, props: { ...b.props } };
      let body;
      if (plain) {
        body = header.props.source;
        delete header.props.source;
      } else {
        body = JSON.stringify(b.props, null, 2);
        header.props = {};
      }
      return fence("kmd-header", JSON.stringify(header)) + "\n" + fence("kmd:" + b.type, body);
    }),
  ].join("\n\n");
}
export function exportMarkdown(doc) {
  if (doc.assets?.length || doc.exchangeAssets?.length) return exportKmd(doc);
  return [
    "# " + doc.title,
    ...doc.blocks.map((b) =>
      b.type === "markdown"
        ? b.props.source
        : b.type === "code"
          ? fence(b.props.language ?? "", b.props.source)
          : fence(
              "kmd:" + b.type,
              sourceTypes.has(b.type) ? b.props.source : JSON.stringify(b.props, null, 2),
            ),
    ),
  ].join("\n\n");
}
