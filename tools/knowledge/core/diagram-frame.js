// The parent accepts only this opaque sandbox's WindowProxy and a bounded SVG reply.
async function library() {
  if (globalThis.mermaid) return globalThis.mermaid;
  for (let attempt = 0; attempt < 2; attempt++) {
    const script = document.createElement("script");
    script.src = new URL("./vendor/mermaid.js", location.href).href;
    await new Promise((resolve) => {
      script.onload = script.onerror = resolve;
      document.head.append(script);
    });
    if (globalThis.mermaid) return globalThis.mermaid;
    script.remove();
  }
  throw Error("无法加载本地结构图库");
}
if (parent !== window) {
  addEventListener("message", async function incoming(event) {
    if (event.source !== parent || event.origin !== new URL(location.href).origin) return;
    const { source, dark } = event.data ?? {};
    if (typeof source !== "string" || source.length > 20000) return;
    removeEventListener("message", incoming);
    try {
      const mermaid = await library();
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        htmlLabels: false,
        flowchart: { htmlLabels: false },
        theme: dark ? "dark" : "default",
        maxTextSize: 20000,
        maxEdges: 200,
        suppressErrorRendering: true,
      });
      const result = await mermaid.render("ksdiagram", source);
      // Mermaid inserts its theme stylesheet into the frame document, not the
      // returned SVG. Serialize the rendered frame with those styles inline so
      // the parent can display a self-contained SVG.
      const styleText = [...document.querySelectorAll("style")]
        .map((style) => style.textContent || "")
        .join("\n")
        .slice(0, 240000);
      const svg = styleText
        ? result.svg.replace(
            /<svg([^>]*)>/,
            (_match, attrs) =>
              "<svg" + attrs + "><style>" + styleText.replace(/<\/style/gi, "<\\/style") + "</style>",
          )
        : result.svg;
      parent.postMessage({ svg }, event.origin);
    } catch (e) {
      parent.postMessage({ error: String(e.message ?? e).slice(0, 800) }, event.origin);
    }
  });
  parent.postMessage({ ready: true }, new URL(location.href).origin);
}
