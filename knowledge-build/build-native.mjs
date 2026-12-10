import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import ts from "typescript";
const here = path.dirname(fileURLToPath(import.meta.url)),
  root = path.resolve(here, "../..");
const check = process.argv.includes("--check");
const polyfills = await fs.readFile(path.join(here, "native/polyfills.js"), "utf8");
async function bundle(entry, name, legacy = false) {
  const output = await build({
    absWorkingDir: here,
    entryPoints: [path.join(here, "native", entry)],
    bundle: true,
    write: false,
    format: "iife",
    globalName: name,
    target: "es2017",
    legalComments: "eof",
    charset: "utf8",
    metafile: true,
    minify: !legacy,
    plugins: [
      {
        name: "native-data",
        setup(b) {
          b.onResolve({ filter: /\.\/vendor\/text\.js$|\.\/core\/vendor\/text\.js$/ }, () => ({
            path: path.join(here, "native/text.js"),
          }));
        },
      },
    ],
  });
  let js = output.outputFiles[0].text;
  if (legacy)
    js = (await import("esbuild")).transformSync(
      ts.transpileModule(js, {
        compilerOptions: { target: ts.ScriptTarget.ES5, downlevelIteration: true, removeComments: false },
      }).outputText,
      { minify: true, legalComments: "eof", target: "es5", charset: "utf8" },
    ).code;
  const dirs = new Set();
  for (const file of Object.keys(output.metafile.inputs)) {
    if (!file.includes("node_modules")) continue;
    let folder = path.dirname(path.resolve(here, file));
    while (folder !== path.dirname(folder)) {
      try {
        const pkg = JSON.parse(await fs.readFile(path.join(folder, "package.json"), "utf8"));
        if (pkg.name && pkg.version) {
          dirs.add(folder);
          break;
        }
      } catch {}
      folder = path.dirname(folder);
    }
  }
  let notices = "";
  for (const folder of [...dirs].sort()) {
    const license = (await fs.readdir(folder)).find((f) =>
      /^(?:LICENSE|LICENCE|COPYING)(?:$|[.\-_])/i.test(f),
    );
    if (license)
      notices +=
        "\n" + path.basename(folder) + "\n" + (await fs.readFile(path.join(folder, license), "utf8"));
  }
  return polyfills + "\n" + js + "\n/*" + notices.replace(/\*\//g, "* /") + "\n*/\n";
}
async function put(file, data) {
  const dest = path.join(root, file);
  data = data.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "");
  if (check) {
    if ((await fs.readFile(dest, "utf8")).replace(/\r\n/g, "\n") !== data) throw Error("需要重建 " + file);
  } else {
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.writeFile(dest, data);
  }
}
const modern = await bundle("reader.js", "knowledgeNative");
await put("windows-class-tools/src/ClassTools.Core/Knowledge/reader.js", modern);
await put(
  "android-class-tools/app/src/main/assets/knowledge/reader.js",
  await bundle("reader.js", "knowledgeNative", true),
);
const harmony = modern;
await put(
  "harmony-class-tools/entry/src/main/ets/features/knowledge/runtime.js",
  harmony + "\nexport const createReader = knowledgeNative.createReader;\n",
);
await put("service-console/KnowledgeStudio.js", await bundle("studio.js", "knowledgeStudio"));
console.log(check ? "Native models match source" : "Built Android, ArkUI, WinUI and WPF models");
