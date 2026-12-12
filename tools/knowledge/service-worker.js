/* Public shell only. Every document, image, export and ACL request goes to the API. */
const cacheName = "ct-knowledge-static-v5";
const base = new URL("./", self.location.href);
const shell = [
  "./",
  "app.js",
  "host.js",
  "host.css",
  "ui.js",
  "assets.js",
  "session.js",
  "studio.css",
  "editor.js",
  "authoring.js",
  "member.js",
  "learning-form.js",
  "core/learning-types.js",
  "core/learning-model.js",
  "core/learning-reader.js",
  "chatgpt.js",
  "reader.js",
  "core/index.js",
  "core/lab.js",
  "core/study.js",
  "core/registry.js",
  "core/registry.json",
  "core/ai-spec.js",
  "core/ai-prompt.js",
  "core/protocol.js",
  "core/surface.js",
  "core/reading.js",
  "core/teaching.js",
  "core/vendor/parser.js",
  "core/exchange.js",
  "core/relational.js",
  "core/data.js",
  "core/experiment.js",
  "core/expression.js",
  "core/signals.js",
  "core/signal-authoring.js",
  "core/block-diff.js",
  "core/drawing.js",
  "core/mermaid.js",
  "core/reader.css",
  "core/vendor/text.js",
];
const absolute = (p) => new URL(p, base).href;
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll(
        shell.map(
          (p) =>
            new Request(absolute(p), { credentials: "omit", cache: "reload" }),
        ),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("ct-knowledge-static-") && key !== cacheName)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const r = event.request,
    u = new URL(r.url);
  if (
    r.method !== "GET" ||
    u.origin !== base.origin ||
    !u.pathname.startsWith(base.pathname)
  )
    return;
  const relative = u.pathname.slice(base.pathname.length);
  if (
    relative &&
    !/^(?:(?:core\/)?(?:vendor\/(?:fonts\/)?)?)?[A-Za-z0-9_.-]+\.(?:m?js|html|css|woff2?|ttf|json)$/.test(
      relative,
    )
  )
    return;
  // Remove navigation query parameters (including public share keys) from the cache key.
  const url = absolute(relative || "./");
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName);
      try {
        const fresh = await fetch(url, {
          credentials: "omit",
          cache: "no-cache",
          redirect: "error",
        });
        if (
          fresh.ok &&
          !/no-store/i.test(fresh.headers.get("Cache-Control") || "")
        )
          await cache.put(url, fresh.clone()).catch(() => {});
        return fresh;
      } catch (e) {
        const hit = await cache.match(url);
        if (hit) return hit;
        throw e;
      }
    })(),
  );
});
