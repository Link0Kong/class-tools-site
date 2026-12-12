import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { registry } from "../tools/knowledge/core/registry.js";
import { buildAiSpec, SPEC_FILENAME } from "../tools/knowledge/core/ai-spec.js";
const root = path.dirname(fileURLToPath(import.meta.url)),
  core = path.resolve(root, "../tools/knowledge/core"),
  dst = path.join(core, "vendor");
await fs.mkdir(dst, { recursive: true });
await fs.writeFile(path.join(core, "registry.json"), JSON.stringify(registry, null, 2) + "\n");
await fs.writeFile(path.resolve(root, "../tools/knowledge", SPEC_FILENAME), buildAiSpec());
for (const [name, source] of Object.entries({ text: "text-entry.js", parser:"parser-entry.js", highlight: "highlight-entry.js" })) {
  await build({
    entryPoints: [path.join(root, source)],
    bundle: true,
    minify: true,
    format: "esm",
    target: "es2020",
    outfile: path.join(dst, name + ".js"),
    legalComments: "eof",
  });
}
const files = {
  "mermaid/dist/mermaid.min.js": "mermaid.js",
  "echarts/dist/echarts.min.js": "echarts.js",
  "katex/dist/katex.mjs": "katex.js",
  "katex/dist/katex.min.css": "katex.css",
};
for (const [src, name] of Object.entries(files))
  await fs.copyFile(path.join(root, "node_modules", src), path.join(dst, name));
await fs.cp(path.join(root, "node_modules/katex/dist/fonts"), path.join(dst, "fonts"), { recursive: true });
const lock = JSON.parse(await fs.readFile(path.join(root, "package-lock.json"), "utf8"));
const notices = [
  "Unmodified third-party JavaScript and font assets.\nDOMPurify is used under Apache-2.0. elkjs is available under EPL-2.0.\nelkjs corresponding source: https://github.com/kieler/elkjs/tree/4ef2a1def157aab8a5ba6ae0807f888c982f8f7d\n",
];
for (const [key, pkg] of Object.entries(lock.packages)) {
  if (!key || pkg.dev || pkg.optional) continue;
  const dir = path.join(root, key),
    entries = await fs.readdir(dir);
  const licenses = entries.filter((n) =>
    /^(?:licen[cs]e|notice|copying|third_party_notices)(?:[.\-_].*)?$/i.test(n),
  );
  const meta = JSON.parse(await fs.readFile(path.join(dir, "package.json"), "utf8"));
  notices.push(
    "\n## " + meta.name + " " + meta.version + " (" + (pkg.license ?? JSON.stringify(meta.license)) + ")\n",
  );
  for (const file of licenses) {
    const info = await fs.stat(path.join(dir, file));
    if (info.isFile()) notices.push("\n" + file + "\n" + (await fs.readFile(path.join(dir, file), "utf8")));
  }
}
for (const file of (await fs.readdir(path.join(root, "notices"))).sort()) {
  notices.push("\n" + file + "\n" + (await fs.readFile(path.join(root, "notices", file), "utf8")));
}
await fs.writeFile(path.join(dst, "THIRD-PARTY-NOTICES.txt"), notices.join("\n"));
// Inline distributions retain the notices even after separation from the website.
await build({
  entryPoints: [path.join(root, "offline-entry.js")],
  bundle: true,
  minify: true,
  format: "iife",
  globalName: "knowledgeOffline",
  target: "es2020",
  legalComments: "eof",
  define: { KNOWLEDGE_OFFLINE: "true", "import.meta.url": '"about:blank"' },
  supported: { "inline-script": false },
  footer: {
    js:
      "/*\n" +
      notices
        .join("\n")
        .replaceAll("*/", "* /")
        .replace(/<\/script/gi, "< /script") +
      "\n*/",
  },
  outfile: path.join(dst, "offline.js"),
});
