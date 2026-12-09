import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import {
  buildAiSpec,
  SPEC_FILENAME,
  SPEC_VERSION,
} from "../knowledge/core/ai-spec.js";
import { importContent, registry } from "../knowledge/core/protocol.js";
import { buildAiPrompt } from "../knowledge/core/ai-prompt.js";

const here = fileURLToPath(new URL(".", import.meta.url));
const spec = buildAiSpec();
const committed = await readFile(here + "../knowledge/" + SPEC_FILENAME, "utf8");
assert.equal(
  committed,
  spec,
  "静态 AI 规范与注册表生成结果不一致；请运行 node knowledge-build/build.mjs",
);

const registryJson = JSON.parse(
  await readFile(here + "../knowledge/core/registry.json", "utf8"),
);
assert.deepEqual(
  registryJson,
  JSON.parse(JSON.stringify(registry)),
  "registry.json 与 registry.js 不一致；请运行 node knowledge-build/build.mjs",
);

const marker =
  /<!-- validate-(document|component|kmd|schema)(?:: ([a-z0-9 -]+))? -->\n(`{3,})([^\n]*)\n([\s\S]*?)\n\3/g;
const counts = { document: 0, component: 0, kmd: 0, schema: 0 };
const covered = new Set();
let firstDocument = null;

for (const match of spec.matchAll(marker)) {
  const [, kind, types = "", , info, body] = match;
  counts[kind]++;
  assert.ok(
    kind === "kmd" ? info === "markdown" : info === "json",
    `示例 ${kind} 的围栏语言应为 ${kind === "kmd" ? "markdown" : "json"}，实际为 ${info}`,
  );
  if (kind === "schema") {
    const schema = JSON.parse(body);
    assert.equal(schema.type, "object", "组件 Schema 必须是 object");
    continue;
  }
  if (kind === "document") {
    const document = JSON.parse(body);
    assert.equal(document.protocolVersion, 1, "文档示例的 protocolVersion 必须为 1");
    const result = importContent(JSON.stringify(document));
    assert.deepEqual(
      result.issues.filter((issue) => issue.severity !== "warning"),
      [],
      "文档示例未能导入",
    );
    assert.ok(result.document.blocks.length > 0, "文档示例必须包含内容块");
    assert.equal(result.document.title, document.title, "文档示例标题未被识别");
    firstDocument = document;
    continue;
  }
  if (kind === "component") {
    const names = types.split(/\s+/).filter(Boolean);
    assert.ok(names.length > 0, "组件示例必须标注类型");
    for (const type of names) {
      assert.ok(Object.hasOwn(registry, type), "组件示例包含未注册类型：" + type);
      covered.add(type);
      const component = JSON.parse(body);
      component.type = type;
      if (typeof component.id === "string") component.id = "ex-" + type;
      const result = importContent(JSON.stringify(component));
      assert.deepEqual(
        result.issues.filter((issue) => issue.severity !== "warning"),
        [],
        type + " 组件示例未能导入",
      );
      assert.equal(result.document.blocks.length, 1, type + " 组件示例应只生成一个块");
      assert.equal(result.document.blocks[0].type, type, type + " 组件示例类型不一致");
    }
    continue;
  }
  const result = importContent(body);
  assert.deepEqual(
    result.issues.filter((issue) => issue.severity !== "warning"),
    [],
    "KMD 示例未能导入",
  );
  assert.ok(result.document.blocks.length > 0, "KMD 示例必须包含内容块");
}

assert.ok(counts.document >= 2, "至少需要两个完整文档示例");
assert.ok(counts.component >= 12, "组件示例数量不足");
assert.ok(counts.kmd >= 2, "至少需要两个 KMD 示例");
assert.ok(counts.schema >= 12, "组件 Schema 数量不足");
const expected = new Set(Object.keys(registry).filter((type) => type !== "sandbox"));
assert.deepEqual([...covered].sort(), [...expected].sort(), "组件示例未覆盖全部注册类型");

assert.ok(spec.includes("规范版本：" + SPEC_VERSION), "规范版本缺失");
assert.ok(spec.includes(SPEC_FILENAME), "规范文件名缺失");
assert.ok(spec.includes("输出前自检"), "自检章节缺失");
assert.ok(spec.includes("### 3.2 封面 SVG"), "封面 SVG 章节缺失");
assert.ok(spec.includes("### 3.3 生成 JSON 文件"), "JSON 文件章节缺失");
assert.ok(spec.includes("cover.svg") && spec.includes("article.json"), "封面/JSON 文件约定缺失");
assert.ok(spec.includes("<!-- validate-document -->"), "文档示例标记缺失");

// The importer tolerates one whole-answer fence, but a code example inside an
// article must keep its original Markdown meaning.
const fencedJson = "```json\n" + JSON.stringify(firstDocument) + "\n```";
const unfenced = importContent(fencedJson);
assert.deepEqual(
  unfenced.issues.filter((issue) => issue.severity !== "warning"),
  [],
  "单层 JSON 围栏未被容错导入",
);
assert.equal(unfenced.document.blocks.length, firstDocument.blocks.length);

const fencedMarkdown = importContent("```markdown\n# 标题\n\n正文\n```");
assert.equal(fencedMarkdown.document.title, "标题");
assert.deepEqual(
  fencedMarkdown.issues.filter((issue) => issue.severity !== "warning"),
  [],
  "单层 Markdown 围栏未被容错导入",
);

const codeInsideArticle = importContent(
  "# 标题\n\n正文\n\n```python\nprint(1)\n```\n",
);
assert.equal(codeInsideArticle.document.blocks.length, 1);
assert.equal(codeInsideArticle.document.title, "标题");

const plainCode = importContent("```python\nprint(1)\n```");
assert.equal(plainCode.document.blocks.length, 1);
assert.equal(plainCode.document.blocks[0].type, "markdown");

const availableTypes = Object.keys(registry).filter((type) => type !== "sandbox");
const articlePrompt = buildAiPrompt({
  availableTypes,
  topic: "数据库查询",
  include: ["知识测验"],
});
assert.ok(articlePrompt.includes("数据库查询"));
assert.ok(articlePrompt.includes("知识测验"));
assert.ok(articlePrompt.includes("protocolVersion"));
assert.ok(articlePrompt.includes(SPEC_FILENAME));
assert.ok(articlePrompt.includes("cover.svg") && articlePrompt.includes("article.json"));
for (const type of availableTypes)
  assert.ok(articlePrompt.includes(type), "提示词缺少可用类型：" + type);
assert.ok(!articlePrompt.includes("```json"), "JSON 提示词不应包含代码围栏");
assert.ok(articlePrompt.includes('"protocolVersion": 1'));

const chartPrompt = buildAiPrompt({
  availableTypes,
  componentType: "chart",
  outputFormat: "json",
});
assert.ok(chartPrompt.includes("只输出一个组件对象"));
assert.ok(chartPrompt.includes('"type": "chart"'));
assert.ok(chartPrompt.includes('"kind": "bar"'));

const kmdPrompt = buildAiPrompt({ availableTypes, outputFormat: "kmd" });
assert.ok(kmdPrompt.includes("kmd:chart"));
assert.ok(kmdPrompt.includes("第一个 # 一级标题"));

const kmdBlockPrompt = buildAiPrompt({
  availableTypes,
  componentType: "quiz",
  outputFormat: "kmd",
});
assert.ok(kmdBlockPrompt.includes("```kmd:quiz"));

assert.throws(() => buildAiPrompt({ availableTypes: [] }), /没有已启用/);
assert.throws(
  () => buildAiPrompt({ availableTypes, componentType: "sandbox" }),
  /不可用/,
);
assert.throws(
  () =>
    buildAiPrompt({
      availableTypes: availableTypes.filter((type) => type !== "markdown"),
      outputFormat: "kmd",
    }),
  /markdown/,
);

const currentBlock = {
  id: "block-1",
  type: "markdown",
  version: 1,
  props: { source: "旧内容" },
};
const blockPrompt = buildAiPrompt({
  availableTypes,
  componentType: "markdown",
  currentBlock,
});
assert.ok(blockPrompt.includes("旧内容"));
for (const type of availableTypes) {
  const prompt = buildAiPrompt({ availableTypes, componentType: type });
  assert.ok(prompt.includes("目标类型：" + type), "单组件提示词缺少类型：" + type);
}

console.log(
  "PASS AI format spec: " +
    spec.length +
    " chars, " +
    counts.document +
    " document, " +
    counts.component +
    " component, " +
    counts.kmd +
    " KMD, " +
    counts.schema +
    " schema examples",
);
