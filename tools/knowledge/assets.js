import { viewHeaders, activeToken, articlePath, rejectSessionToken } from "./session.js";
export function coverId(value) {
  if (value && typeof value === "object") value = value.id;
  if (typeof value !== "string") return "";
  const match =
    /^(?:asset:|\/knowledge-api\/articles\/[A-Za-z0-9_-]+\/assets\/)?([A-Za-z0-9_-]{1,128})$/.exec(value);
  return match?.[1] || "";
}
export function articleAssets(articleId, share = "") {
  const urls = new Map(),
    blobs = new Map(),
    controller = new AbortController(),
    token = activeToken();
  const pending = new Map();
  async function resolveAsset(aid) {
    if (!/^[a-z0-9_-]{1,128}$/i.test(aid) || controller.signal.aborted || activeToken() !== token)
      throw Error("资源不可用");
    if (urls.has(aid)) return urls.get(aid);
    if (pending.has(aid)) return pending.get(aid);
    const op = (async () => {
      const url =
        "/knowledge-api" +
        articlePath(articleId, "/assets/" + encodeURIComponent(aid)) +
        (share ? "?share=" + encodeURIComponent(share) : "");
      const r = await fetch(url, {
        headers: { ...viewHeaders(), ...(token ? { "X-Class-Token": token } : {}) },
        credentials: "omit",
        redirect: "error",
        cache: "no-store",
        signal: controller.signal,
      });
      if (r.status === 401 && token) await rejectSessionToken(token);
      if (!r.ok) throw Error("图片不可用或无权读取");
      const blob = await r.blob();
      if (
        !["image/png", "image/jpeg", "image/webp", "image/svg+xml"].includes(blob.type.split(";")[0]) ||
        controller.signal.aborted ||
        activeToken() !== token
      )
        throw Error("资源格式或权限已变化");
      const uri = URL.createObjectURL(blob);
      blobs.set(aid, blob);
      urls.set(aid, uri);
      return uri;
    })();
    pending.set(aid, op);
    try {
      return await op;
    } finally {
      pending.delete(aid);
    }
  }
  return {
    resolveAsset,
    async resolveBlob(aid) {
      await resolveAsset(aid);
      if (controller.signal.aborted || activeToken() !== token || !blobs.has(aid)) throw Error("资源不可用");
      return blobs.get(aid);
    },
    dispose() {
      controller.abort();
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
      blobs.clear();
    },
  };
}
