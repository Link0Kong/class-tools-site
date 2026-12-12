import {host, syncHost} from "./host.js";
import { id } from "./ui.js";
export const nativeMode = new URL(location.href).searchParams.get("native") === "1";
export const consoleMode = !!window.chrome?.webview && new URL(location.href).searchParams.get("console") === "1";
const consolePreview = !!window.chrome?.webview && new URL(location.href).searchParams.get("console") === "preview";
export const embedMode = new URL(location.href).searchParams.get("embed") === "1";
export function viewHeaders() {
  return (consoleMode || consolePreview) && window.__ctKnowledgeView ?
    { "X-Knowledge-View": window.__ctKnowledgeView } : {};
}
let embedded = null;
let embeddedReady;
const nativeReady = new Promise((resolve) => (embeddedReady = resolve));
function theme(value) {
  if(host){ syncHost(); return; }
  const preference = value || localStorage.getItem("zq_appearance_v1") || "system";
  const resolved =
    preference === "system"
      ? matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : preference;
  document.documentElement.dataset.theme = resolved;
  const chrome = resolved === "dark" ? "#111614" : "#f4f0e6";
  for (const meta of document.querySelectorAll('meta[name="theme-color"]'))
    meta.setAttribute("content", chrome);
}
export function identity() {
  if (nativeMode || consoleMode || consolePreview) return embedded;
  try {
    return JSON.parse(localStorage.getItem("zq_class_identity") || "null");
  } catch {
    return null;
  }
}
theme();
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => theme(embedded?.theme));
if (nativeMode)
  window.addEventListener("message", (event) => {
    if (window !== window.top || !event.isTrusted || event.source !== null || typeof event.data !== "string")
      return;
    let packet;
    try {
      packet = JSON.parse(event.data);
    } catch {
      return;
    }
    const s = packet.session;
    if (
      packet.type !== "ct-native-session" ||
      !s ||
      typeof s.token !== "string" ||
      !s.token ||
      typeof s.sid !== "string"
    )
      return;
    const changed = embedded && embedded.token !== s.token;
    embedded = { sid: s.sid, token: s.token, theme: packet.theme };
    theme(packet.theme);
    if (/^#[\da-f]{6}$/i.test(packet.accent || ""))
      document.documentElement.style.setProperty("--accent", packet.accent);
    if (Number.isFinite(packet.fontScale))
      document.documentElement.style.setProperty(
        "--native-scale",
        String(Math.max(0.85, Math.min(2.5, packet.fontScale))),
      );
    embeddedReady();
    if (changed) location.reload();
  });
export async function waitSession() {
  if ((consoleMode || consolePreview) && !embedded) {
    const alias=window.__ctKnowledgeAccount;
    const cacheKey=consoleMode && /^[a-f0-9]{64}$/.test(alias || "") ? "ct.knowledge.console."+alias : null;
    try {
      const response=await fetch("/knowledge-api/me",{headers:viewHeaders(),cache:"no-store",credentials:"omit",redirect:"error"});
      const json=await response.json();
      if(!response.ok || (consoleMode && (!json.console || !json.localSession))) {
        if(cacheKey && (response.status<500)) localStorage.removeItem(cacheKey);
        throw new ApiError(response.status,json.error || {message:"请核对控制台设备登记与班级身份"});
      }
      embedded={sid:json.sid,token:json.localSession || "preview-"+json.classId+"-"+json.sid};
      if(cacheKey && alias===json.localSession)localStorage.setItem(cacheKey,JSON.stringify(embedded));
    } catch(e) {
      const old=cacheKey && (e instanceof TypeError || e.status>=500) && stored(cacheKey);
      if(!old)throw e;
      const saved=JSON.parse(old);
      if(saved.token!==alias || !saved.sid)throw e;
      embedded=saved;
    }
  }
  if (nativeMode && !embedded) await Promise.race([nativeReady, new Promise((r) => setTimeout(r, 3000))]);
  await localAccess(identity());
}
export class ApiError extends Error {
  constructor(status, error) {
    super(error?.message || "服务请求失败（" + status + "）");
    this.status = status;
    this.code = error?.code;
    this.field = error?.field;
  }
}
let rejectedToken;
const grantPrefix = "ct.knowledge.session.";
let grantMemo;
async function localAccess(s) {
  if (!s?.token || !crypto.subtle) return null;
  if (grantMemo?.token !== s.token || grantMemo.sid !== s.sid) {
    const memo = { sid: s.sid, token: s.token };
    memo.ready = crypto.subtle
      .digest("SHA-256", new TextEncoder().encode("knowledge-local-access/v1/" + s.token))
      .then((value) => {
        const digest = Array.from(new Uint8Array(value), (n) => n.toString(16).padStart(2, "0")).join("");
        const key = grantPrefix + s.sid + "." + digest;
        memo.grant = key + ".a";
        memo.denial = key + ".d";
        return memo;
      });
    grantMemo = memo;
  }
  return grantMemo.ready;
}
function stored(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function authorized(s, access, creator = false) {
  if (!access || s.token !== activeToken() || s.sid !== identity()?.sid || stored(access.denial))
    return false;
  const value = stored(access.grant);
  return value === "creator" || (!creator && value === "reader");
}
export async function rejectSessionToken(token, notify = true) {
  const s = identity();
  if (!token || s?.token !== token) return;
  const already = rejectedToken === token;
  rejectedToken = token;
  const access = await localAccess(s);
  if (access) {
    // Revocation never relies on finding free quota. Removing a positive grant alone seals local reads.
    try {
      localStorage.removeItem(access.grant);
      localStorage.setItem(access.denial, "1");
    } catch {}
  }
  if (notify && !already && identity()?.token === token)
    window.dispatchEvent(new Event("knowledge-access-changed"));
}
async function rememberAccess(s, canCreate) {
  const access = await localAccess(s);
  if (!access || s.token !== activeToken() || stored(access.denial)) return;
  const role = canCreate ? "creator" : "reader";
  try {
    if (stored(access.grant) !== role) localStorage.setItem(access.grant, role);
  } catch {
    // Online access still works without storage. A demotion must invalidate a previously cached role.
    if (!canCreate) localStorage.removeItem(access.grant);
  }
}
export function activeToken() {
  const token = identity()?.token;
  return token === rejectedToken ||
    (grantMemo?.token === token && grantMemo?.denial && stored(grantMemo.denial))
    ? null
    : token;
}
export async function api(path, method = "GET", body, options = {}) {
  if (!path.startsWith("/") || path.startsWith("//")) throw Error("知识接口路径无效");
  const session = identity();
  const headers = { ...viewHeaders(), Accept: "application/json" };
  if (activeToken()) headers["X-Class-Token"] = activeToken();
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (method !== "GET") headers["Idempotency-Key"] = options.key || id();
  const res = await fetch("/knowledge-api" + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    signal: options.signal,
  });
  if (identity()?.token !== session?.token) throw new ApiError(401, { message: "班级身份已切换" });
  const json = await res.json().catch(() => null);
  if (res.status === 401 && headers["X-Class-Token"])
    await rejectSessionToken(headers["X-Class-Token"], path !== "/me");
  if (!res.ok || json === null) throw new ApiError(res.status, json?.error);
  if (headers["X-Class-Token"] && headers["X-Class-Token"] !== activeToken())
    throw new ApiError(401, { message: "该会话已失效，请重新登录。" });
  if (path === "/me" && session?.token && headers["X-Class-Token"]) {
    if (String(json.sid) !== String(session.sid)) {
      await rejectSessionToken(session.token, false);
      throw new ApiError(401, { message: "当前会话与本机班级身份不匹配，请重新登录。" });
    }
    await rememberAccess(session, json.canCreate === true);
  }
  return json;
}
export const articlePath = (aid, suffix = "") => "/articles/" + encodeURIComponent(aid) + suffix;
const prefix = "ct.knowledge.recovery.";
const recent = "ct.knowledge.recent.";
const enc = new TextEncoder();
function bytes64(buf) {
  return btoa(Array.from(new Uint8Array(buf), (b) => String.fromCharCode(b)).join(""));
}
function from64(s) {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
async function keyFor(s) {
  return crypto.subtle.importKey(
    "raw",
    await crypto.subtle.digest("SHA-256", enc.encode("knowledge-recovery/v1/" + s.token)),
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"],
  );
}
// Each mounted editor has a fresh random slot, including duplicated browser tabs.
function recoveryKey(s, aid, slot) {
  return prefix + s.sid + "." + aid + (slot === "legacy" ? "" : "." + slot);
}
function withKeyLock(key, operation) {
  return navigator.locks ? navigator.locks.request(key, operation) : operation();
}
export function registerRecoveryWriter(slot) {
  if (!navigator.locks) return () => {};
  let release;
  const lifetime = new Promise((resolve) => (release = resolve));
  navigator.locks.request(prefix + "active." + slot, () => lifetime).catch(() => {});
  return release;
}
export async function stash(record, slot, alive) {
  const s = identity();
  if (!s?.token || !crypto.subtle) throw Error("当前环境无法加密保存本机草稿");
  const key = recoveryKey(s, record.document.id, slot),
    access = await localAccess(s);
  if (!authorized(s, access, true)) throw Error("创作身份需要重新在线核验");
  const iv = crypto.getRandomValues(new Uint8Array(12)),
    snapshot = bytes64(iv);
  const plaintext = enc.encode(JSON.stringify({ ...record, slot, savedAt: Date.now() }));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyFor(s), plaintext);
  return withKeyLock(key, () => {
    if (!authorized(s, access, true)) throw Error("创作身份需要重新在线核验");
    if (!alive()) return false;
    localStorage.setItem(key, JSON.stringify([snapshot, bytes64(encrypted)]));
    return true;
  });
}
export async function recoverAll() {
  const s = identity();
  if (!s?.token || !crypto.subtle) return [];
  const access = await localAccess(s);
  if (!authorized(s, access, true)) return [];
  const p = prefix + s.sid + ".";
  const key = await keyFor(s);
  const records = [];
  for (const k of Object.keys(localStorage).filter((k) => k.startsWith(p))) {
    try {
      const [snapshot, raw] = JSON.parse(localStorage.getItem(k));
      const clear = await crypto.subtle.decrypt({ name: "AES-GCM", iv: from64(snapshot) }, key, from64(raw));
      const record = JSON.parse(new TextDecoder().decode(clear)),
        slot = record.slot || "legacy";
      if (k === recoveryKey(s, record.document.id, slot)) records.push({ ...record, slot, snapshot });
    } catch {
      /* A rotated credential or transient read must never destroy another draft. */
    }
  }
  return authorized(s, access, true) ? records.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0)) : [];
}
export function isRecoveryCurrent(record, owner) {
  const session = identity();
  if (!session || session.token !== owner) return false;
  const item = localStorage.getItem(recoveryKey(session, record.document.id, record.slot));
  return JSON.parse(item || "null")?.[0] === record.snapshot;
}
export async function discard(aid, slot, owner, snapshot, allowed = () => true) {
  const s = identity();
  if (!s || s.token !== owner || !slot) return;
  const key = recoveryKey(s, aid, slot);
  // Without cross-context locks preserve a recovered source another window may still edit.
  if (snapshot && !navigator.locks) return;
  const remove = () =>
    withKeyLock(key, () => {
      if (identity()?.token !== owner || !allowed()) return;
      if (snapshot && JSON.parse(localStorage.getItem(key) || "null")?.[0] !== snapshot) return;
      localStorage.removeItem(key);
    });
  if (snapshot)
    await navigator.locks.request(
      prefix + "active." + slot,
      { ifAvailable: true },
      (lock) => lock && remove(),
    );
  else await remove();
}
export function forgetReading(aid) {
  const s = identity();
  if (s) localStorage.removeItem(recent + s.sid + "." + aid);
}
export async function cacheReading(doc, version) {
  const s = identity();
  if (!s?.token || !crypto.subtle || nativeMode) return;
  const access = await localAccess(s);
  if (!authorized(s, access)) return;
  const plaintext = enc.encode(JSON.stringify(doc));
  if (plaintext.byteLength > 520000) return;
  const iv = crypto.getRandomValues(new Uint8Array(12)),
    key = await keyFor(s);
  const data = bytes64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext));
  if (!authorized(s, access)) return;
  const owner = recent + s.sid + ".",
    storageKey = owner + doc.id;
  try {
    const previous = Object.keys(localStorage)
      .filter((k) => k !== storageKey && k.startsWith(owner))
      .sort(
        (a, b) =>
          Number(JSON.parse(localStorage.getItem(b)).ts) - Number(JSON.parse(localStorage.getItem(a)).ts),
      );
    previous.slice(2).forEach((k) => localStorage.removeItem(k));
    localStorage.setItem(storageKey, JSON.stringify({ ts: Date.now(), version, iv: bytes64(iv), data }));
  } catch {
    /* Application storage quotas do not interrupt reading. */
  }
}
export async function loadArticle(aid, share = "") {
  const path = articlePath(aid),
    query = share ? "?share=" + encodeURIComponent(share) : "",
    s = activeToken() ? identity() : null;
  const permission = await localAccess(s);
  const storageKey = s && recent + s.sid + "." + aid,
    stored = storageKey && localStorage.getItem(storageKey);
  if (stored && crypto.subtle && authorized(s, permission)) {
    let access;
    try {
      access = await api(path + "/access" + query);
    } catch (e) {
      if ([401, 403, 404, 410].includes(e.status)) localStorage.removeItem(storageKey);
      throw e;
    }
    try {
      const record = JSON.parse(stored);
      if (record.version === access.version) {
        const plain = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: from64(record.iv) },
          await keyFor(s),
          from64(record.data),
        );
        if (!authorized(s, permission)) throw Error("身份已切换或权限已失效");
        const doc = JSON.parse(new TextDecoder().decode(plain));
        if (doc.id === aid) return { ...access, document: doc };
      }
    } catch {
      localStorage.removeItem(storageKey);
    }
  }
  const entry = await api(path + query);
  if (activeToken()) cacheReading(entry.document, entry.version).catch(() => {});
  return entry;
}
window.addEventListener("storage", (e) => {
  if (e.key === "zq_appearance_v1") theme();
  if (grantMemo?.token === identity()?.token && grantMemo) {
    if (e.key === grantMemo.denial && e.newValue) {
      rejectedToken = grantMemo.token;
      window.dispatchEvent(new Event("knowledge-access-changed"));
    } else if (e.key === grantMemo.grant && e.oldValue === "creator" && e.newValue === "reader") {
      window.dispatchEvent(new Event("knowledge-access-changed"));
    }
  }
  if (!nativeMode && (e.key === "zq_class_identity" || e.key === null)) {
    let old, current;
    try {
      old = JSON.parse(e.oldValue);
      current = JSON.parse(e.newValue);
    } catch {}
    if (old?.token && old.token === current?.token) return;
    if (old?.sid) {
      for (const k of Object.keys(localStorage).filter((k) =>
        [prefix, recent, grantPrefix].some((p) => k.startsWith(p + old.sid + ".")),
      ))
        localStorage.removeItem(k);
    }
    if(host)window.dispatchEvent(new Event("classtools:sessionchange"));
    else location.reload();
  }
});
