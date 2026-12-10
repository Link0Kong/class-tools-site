import MarkdownIt from "markdown-it";
import csv from "papaparse";
import jsep from "jsep";

export { csv, jsep };
export const md = MarkdownIt({ html: false, linkify: false });
export function htmlText(value) {
  return md.utils
    .unescapeAll(
      String(value)
        .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, "")
        .replace(/<\/?(?:p|div|section|article|li|h[1-6]|br|tr)\b[^>]*>/gi, "\n")
        .replace(/<[^>]*>/g, ""),
    )
    .trim();
}
