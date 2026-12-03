const KIB = 1024;
export const MAX_FILE_BYTES = 4 * KIB * KIB;
const encoder = new TextEncoder();
export const byteLength = (value) => encoder.encode(value).byteLength;
const mimeTypes = new Set(["image/png", "image/jpeg", "image/webp", "image/svg+xml"]);
export function validateExchange(doc, issues) {
  const { exchangeAssets, ...canonical } = doc;
  const add = (path, message, severity = "error") => issues.push({ path, message, severity });
  if (byteLength(JSON.stringify(canonical)) > KIB * KIB)
    add("document", "文章内容超过 1 MiB，请拆分或单独上传图片");
  if (
    doc.minRendererVersion !== undefined &&
    (!Number.isInteger(doc.minRendererVersion) || doc.minRendererVersion < 1)
  )
    add("minRendererVersion", "最低阅读器版本须为正整数");
  if (doc.minRendererVersion > 1) add("minRendererVersion", "当前阅读器将显示降级内容", "warning");
  if (exchangeAssets === undefined) return;
  if (!Array.isArray(exchangeAssets) || exchangeAssets.length > 64) {
    add("exchangeAssets", "交换图片最多 64 项");
    return;
  }
  const declared = new Set(
      Array.isArray(doc.assets) ? doc.assets.map((a) => (typeof a === "string" ? a : a?.id)) : [],
    ),
    seen = new Set();
  let decoded = 0;
  exchangeAssets.forEach((a, i) => {
    const path = "exchangeAssets[" + i + "]";
    if (!a || typeof a !== "object") {
      add(path, "图片条目需要对象");
      return;
    }
    if (
      typeof a.id !== "string" ||
      !/^[A-Za-z0-9_-]{1,100}$/.test(a.id) ||
      seen.has(a.id) ||
      !declared.has(a.id)
    )
      add(path + ".id", "图片 ID 重复、无效或未登记");
    seen.add(a.id);
    if (typeof a.name !== "string" || !a.name.trim() || a.name.length > 140)
      add(path + ".name", "请提供 1–140 字符的文件名");
    if (!mimeTypes.has(a.mime)) add(path + ".mime", "仅允许 PNG、JPEG、WebP 和 SVG 图片");
    if (
      typeof a.data !== "string" ||
      !a.data.length ||
      a.data.length > 3 * KIB * KIB ||
      a.data.length % 4 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(a.data)
    ) {
      add(path + ".data", "图片须为有效的 Base64，最长 3 MiB");
      return;
    }
    decoded += (a.data.length / 4) * 3 - (a.data.endsWith("==") ? 2 : a.data.endsWith("=") ? 1 : 0);
  });
  if (decoded > 2250 * KIB) add("exchangeAssets", "图片交换包超过 2250 KiB，请压缩或单独上传");
}
