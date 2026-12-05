import { createBlock, createDocument, importContent } from "./core/protocol.js";
import { md } from "./core/vendor/text.js";

const block = (type, props) => ({ ...createBlock(type), props });
const prose = (source) => block("markdown", { source });

function knowledgeJson(source) {
  if (!source.startsWith("{")) return false;
  try {
    const obj = JSON.parse(source);
    return Array.isArray(obj.blocks) || (obj.type && obj.props) || Array.isArray(obj.series) ||
      (Array.isArray(obj.columns) && Array.isArray(obj.rows));
  } catch {
    return false;
  }
}

function tableProps(tokens, start) {
  const rows = [];
  for (let i = start + 1; i < tokens.length && tokens[i].type !== "table_close"; i++) {
    const t = tokens[i];
    if (t.type === "tr_open") rows.push([]);
    if (t.type !== "inline") continue;
    // Formatted cells and links keep their original Markdown rendering.
    if (/\\[([]/.test(t.content) || !t.children.every((child) => child.type === "text")) return null;
    rows.at(-1).push(t.children.map((child) => child.content).join(""));
  }
  return rows.length && rows[0].length <= 64 && rows.length <= 2001
    ? { columns: rows[0], rows: rows.slice(1) }
    : null;
}

function paragraphBlocks(source, keepMarkdown = false) {
  const blocks = [], pending = [];
  const flush = () => {
    const text = pending.join("").trim();
    if (text) blocks.push(prose(text));
    pending.length = 0;
  };
  // Protect inline code, which can contain literal TeX delimiters.
  const ends = { "\\(": "\\)", "\\[": "\\]", "$$": "$$" };
  let offset = 0, code = "", opening = null;
  for (const match of source.matchAll(/`+|\\[()[\]]|\$\$/g)) {
    const token = match[0];
    if (!opening && token.startsWith("`")) {
      if (!code || code === token) code = code ? "" : token;
      continue;
    }
    if (code) continue;
    if (opening && token === ends[opening[0]]) {
      const formula = source.slice(opening.index + 2, match.index).trim();
      if (formula) {
        pending.push(source.slice(offset, opening.index));
        if (opening[0] === "\\(") pending.push("$" + formula + "$");
        else if (keepMarkdown) pending.push("$$" + formula + "$$");
        else {
          flush();
          blocks.push(block("math", { source: formula }));
        }
        offset = match.index + 2;
      }
      opening = null;
    } else if (Object.hasOwn(ends, token)) opening = match;
  }
  pending.push(source.slice(offset));
  if (keepMarkdown) return pending.join("");
  flush();
  return blocks;
}

function nativeMarkdown(original) {
  const source = original.props.source;
  // Reference definitions and footnotes must stay in the same Markdown scope as their uses.
  if (/^ {0,3}\[[^\n]+\]:/m.test(source)) return [original];
  const lines = source.split(/\r?\n/), tokens = md.parse(source, {}), blocks = [];
  for (const [i, t] of tokens.entries()) {
    // Lists, headings and formatted tables keep their structure, including inline math.
    if (!t.map || !(t.type === "table_open" || (t.type === "inline" &&
      !(tokens[i - 1]?.type === "paragraph_open" && tokens[i - 1].level === 0)))) continue;
    for (let line = t.map[0]; line < t.map[1]; line++)
      if (/\\[([]/.test(lines[line])) lines[line] = paragraphBlocks(lines[line], true);
  }
  let cursor = 0;
  const flush = (end) => {
    const text = lines.slice(cursor, end).join("\n").trim();
    if (text) blocks.push(prose(text));
  };
  for (const [i, t] of tokens.entries()) {
    if (t.level || !t.map) continue;
    let converted;
    if (t.type === "fence" || t.type === "code_block") {
      const language = t.info.trim().split(/\s+/)[0] || "text", body = t.content.replace(/\n$/, "");
      converted = /^(latex|tex)$/i.test(language) && !body.includes("\\documentclass")
        ? [block("math", { source: body })]
        : [block("code", { language, source: body })];
    } else if (t.type === "table_open") {
      const props = tableProps(tokens, i);
      if (props) converted = [block("data-table", props)];
    } else if (t.type === "paragraph_open") {
      const text = lines.slice(...t.map).join("\n");
      if (/\\[([]|\$\$/.test(text)) converted = paragraphBlocks(text);
    }
    if (!converted) continue;
    flush(t.map[0]);
    blocks.push(...converted);
    cursor = t.map[1];
  }
  if (!blocks.length) return [{ ...original, props: { ...original.props, source: lines.join("\n") } }];
  flush(lines.length);
  return blocks;
}

function messageContent(message) {
  let source = message.text.trim();
  if (/^(?:`{3,}|~{3,})/.test(source)) {
    const tokens = md.parse(source, {});
    if (tokens.length === 1 && tokens[0].type === "fence") {
      const { info, content } = tokens[0];
      if (/^(?:kmd|md|markdown)$/i.test(info.trim()) ||
          (info.trim() === "json" && knowledgeJson(content.trim()))) source = content.trim();
    }
  }
  const literal = source.startsWith("{") && !knowledgeJson(source);
  const result = literal
    ? { document: { ...createDocument(), blocks: [prose(source)] }, issues: [] }
    : importContent(source);
  // An authored KMD/JSON document already specifies the type and identity of its blocks.
  if (!knowledgeJson(source) && !/^(?:`{3,}|~{3,})kmd-(?:document|block|header)\b/m.test(source)) {
    result.document.blocks = result.document.blocks.flatMap((b) => b.type === "markdown" ? nativeMarkdown(b) : [b]);
  }
  for (const name of message.attachments) {
    const label = name.replace(/[\r\n]/g, " ").replace(/([\\`*_{}\[\]()<>#!|])/g, "\\$1");
    result.document.blocks.push(prose("附件：" + label + "（请在原分享中查看）"));
  }
  return result;
}

export function shareDocument(snapshot, selection) {
  const whole = selection === "all", messages = whole ? snapshot.messages : [snapshot.messages[Number(selection)]];
  let document = createDocument();
  const issues = [], ids = new Set(), assets = new Map(), images = new Map();
  function uniqueId(b) {
    if (ids.has(b.id)) b.id = createBlock().id;
    ids.add(b.id);
    if (Array.isArray(b.props?.items))
      for (const item of b.props.items) if (Array.isArray(item?.blocks)) item.blocks.forEach(uniqueId);
  }
  for (const [i, message] of messages.entries()) {
    const result = messageContent(message);
    issues.push(...result.issues);
    if (!whole || messages.length === 1) {
      document = result.document;
      break;
    }
    const incoming = result.document;
    for (const asset of incoming.assets || []) assets.set(typeof asset === "string" ? asset : asset.id, asset);
    for (const image of incoming.exchangeAssets || []) {
      if (images.has(image.id) && images.get(image.id).data !== image.data)
        throw Error("两条回答使用了相同的图片 ID，但图片内容不同。请选择其中一条回答导入。");
      images.set(image.id, image);
    }
    incoming.blocks.forEach(uniqueId);
    document.blocks.push(prose("## " + (message.role === "user" ? "提问" : "ChatGPT 回答") + " · " + (i + 1)));
    document.blocks.push(...incoming.blocks);
    document.references.push(...(incoming.references || []));
  }
  document.title ||= snapshot.title || "ChatGPT 分享对话";
  if (assets.size) document.assets = [...assets.values()];
  if (images.size) document.exchangeAssets = [...images.values()];
  if (document.blocks.length > 256) throw Error("内容超过单篇 256 个顶层块，请选择单条回答。");
  const checked = importContent(JSON.stringify(document), "share.json");
  return { document: checked.document, issues: [...issues, ...checked.issues] };
}
