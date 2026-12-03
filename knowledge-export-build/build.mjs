import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(root, "../tools/knowledge/vendor");
await fs.mkdir(out, { recursive: true });
for (const [source, target] of [
  ["qrcode-generator/dist/qrcode.mjs", "qrcode.mjs"],
  ["html-to-image/dist/html-to-image.js", "html-to-image.js"],
  ["html-to-image/LICENSE", "LICENSE-html-to-image.txt"],
  ["jspdf/dist/jspdf.umd.min.js", "jspdf.js"],
]) {
  await fs.copyFile(
    path.join(root, "node_modules", source),
    path.join(out, target),
  );
}
const lock = JSON.parse(
  await fs.readFile(path.join(root, "package-lock.json"), "utf8"),
);
const notices = [];
for (const [key, pkg] of Object.entries(lock.packages)) {
  if (!key || pkg.dev) continue;
  const directory = path.join(root, key);
  const meta = JSON.parse(
    await fs.readFile(path.join(directory, "package.json"), "utf8"),
  );
  notices.push(
    "## " +
      meta.name +
      " " +
      meta.version +
      " · " +
      (pkg.license || meta.license),
  );
  for (const name of (await fs.readdir(directory)).sort()) {
    if (!/^(?:license|licence|copying|notice)(?:$|[.\-_])/i.test(name))
      continue;
    if ((await fs.stat(path.join(directory, name))).isFile())
      notices.push(await fs.readFile(path.join(directory, name), "utf8"));
  }
}
notices.push(await fs.readFile(path.join(out, "LICENSE-qrcode.txt"), "utf8"));
await fs.writeFile(
  path.join(out, "THIRD-PARTY-NOTICES.txt"),
  notices.join("\n\n") + "\n",
);
