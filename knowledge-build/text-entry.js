import MarkdownIt from "markdown-it";
import footnote from "markdown-it-footnote";
import DOMPurify from "dompurify";
import csv from "papaparse";
import jsep from "jsep";
export { DOMPurify as purify, csv, jsep };
export const md = new MarkdownIt({
  html: false,
  breaks: false,
  linkify: false,
  typographer: false,
  maxNesting: 20,
}).use(footnote);
md.inline.ruler.before("escape", "kmd_math", (state, silent) => {
  const start = state.pos;
  if (state.src[start] !== "$" || /\s/.test(state.src[start + 1] ?? " ")) return false;
  const display = state.src[start + 1] === "$",
    edge = display ? "$$" : "$",
    end = state.src.indexOf(edge, start + edge.length);
  if (end < start + edge.length + 1 || end - start > 4096 || state.src[end - 1] === "\\") return false;
  if (!silent) {
    const token = state.push("kmd_math", "", 0);
    token.content = state.src.slice(start + edge.length, end);
    token.meta = { display };
  }
  state.pos = end + edge.length;
  return true;
});
md.renderer.rules.kmd_math = (tokens, i) =>
  '<span class="ks-math-inline" data-display="' +
  (tokens[i].meta.display ? "1" : "0") +
  '">' +
  md.utils.escapeHtml(tokens[i].content) +
  "</span>";
export function htmlText(source) {
  const body = DOMPurify.sanitize(source, {
    RETURN_DOM: true,
    ALLOWED_TAGS: [
      "p",
      "br",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "strong",
      "b",
      "em",
      "i",
      "li",
      "ol",
      "ul",
      "blockquote",
      "pre",
      "code",
      "a",
      "table",
      "tr",
      "td",
      "th",
      "thead",
      "tbody",
      "section",
      "article",
    ],
    ALLOWED_ATTR: ["href"],
  });
  function read(node) {
    if (node.nodeType === 3) return node.textContent;
    const inner = [...node.childNodes].map(read).join("");
    switch (node.localName) {
      case "br":
        return "\n";
      case "p":
      case "section":
      case "article":
        return "\n\n" + inner + "\n\n";
      case "h1":
      case "h2":
      case "h3":
      case "h4":
      case "h5":
      case "h6":
        return "\n\n" + "#".repeat(Number(node.localName[1])) + " " + inner + "\n\n";
      case "strong":
      case "b":
        return "**" + inner + "**";
      case "em":
      case "i":
        return "*" + inner + "*";
      case "li":
        return "\n" + (node.parentElement?.localName === "ol" ? "1. " : "- ") + inner;
      case "blockquote":
        return "\n> " + inner.trim().replace(/\n/g, "\n> ") + "\n";
      case "a":
        return /^https?:\/\//i.test(node.getAttribute("href") ?? "")
          ? "[" + inner + "](" + encodeURI(node.href).replace(/[()]/g, encodeURIComponent) + ")"
          : inner;
      case "pre": {
        const edge = "~".repeat(Math.max(3, ...(inner.match(/~+/g) ?? []).map((v) => v.length + 1)));
        return "\n" + edge + "\n" + inner + "\n" + edge + "\n";
      }
      case "tr":
        return [...node.children].map((c) => c.textContent).join(" | ") + "\n";
      default:
        return inner;
    }
  }
  return read(body)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
