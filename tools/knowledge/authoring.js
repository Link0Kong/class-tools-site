import { registry, exportKmd, importContent } from "./core/index.js";
import { buildAiSpec, SPEC_FILENAME } from "./core/ai-spec.js";
import { buildAiPrompt } from "./core/ai-prompt.js";
import { signalRepairPrompt, repairSignalSource } from "./core/signal-authoring.js";
import { node, btn, field, select, dialog, copy, toast, download } from "./ui.js";
import { api } from "./session.js";
import { shareDocument } from "./chatgpt.js";

export function downloadAiSpec() {
  download(
    SPEC_FILENAME,
    new Blob([buildAiSpec()], {
      type: "text/markdown;charset=utf-8",
    }),
  );
  toast("已下载 AI 格式规范");
}

export function copyAiSpec() {
  return copy(buildAiSpec());
}

export async function promptDialog(currentBlock = null) {
  const remote = await api("/compatibility");
  const available = Object.entries(registry).filter(
    ([k, entry]) =>
      k !== "sandbox" &&
      remote.components[k]?.enabled !== false &&
      remote.components[k]?.version === entry.version,
  );
  if (!available.length) throw Error("当前班级没有已启用的兼容组件。");
  const availableTypes = available.map(([key]) => key);
  const defaults = [
    ["知识主题", ""],
    ["学科", "通识"],
    ["读者基础", "入门"],
    ["讲解难度", "循序渐进"],
    ["文章长度", "约 1200 字"],
    ["可视化占比", "约一半"],
    ["交互程度", "两个可操作的实验"],
  ];
  const fields = defaults.map(([name, value]) => [
    name,
    node("input", { value }),
  ]);
  const options = [
    "SVG",
    "数学公式",
    "动态实验",
    "知识测验",
    "参考来源",
    "优先适配移动端",
  ].map((name) => [name, node("input", { type: "checkbox", checked: true })]);
  const types = select(
    [["", "整篇文章"], ...available.map(([k, v]) => [k, v.label || k])],
    currentBlock?.type,
  );
  const outputFormat = select(
    [
      ["json", "JSON 文档（推荐）"],
      ...(availableTypes.includes("markdown") ? [["kmd", "KMD Markdown"]] : []),
    ],
    "json",
  );
  const output = node("textarea", {
    class: "prompt mono",
    readonly: true,
    "aria-label": "生成的提示词",
  });
  function generate() {
    output.value = buildAiPrompt({
      availableTypes,
      componentType: types.value,
      outputFormat: outputFormat.value,
      topic: fields[0][1].value,
      subject: fields[1][1].value,
      reader: fields[2][1].value,
      difficulty: fields[3][1].value,
      length: fields[4][1].value,
      visual: fields[5][1].value,
      interaction: fields[6][1].value,
      include: options.filter(([, i]) => i.checked).map(([n]) => n),
      currentBlock,
    });
  }
  const controls = node(
    "div",
    { class: "stack" },
    node(
      "div",
      { class: "formgrid" },
      field("输出范围", types),
      field("输出格式", outputFormat),
    ),
    node(
      "div",
      { class: "formgrid" },
      fields.map(([n, i]) => field(n, i)),
    ),
    node(
      "div",
      { class: "bar" },
      options.map(([n, i]) => node("label", {}, i, " " + n)),
    ),
  );
  controls.addEventListener("input", generate);
  controls.addEventListener("change", generate);
  generate();
  dialog(
    "AI 创作提示词",
    controls,
    field("提示词", output),
    node(
      "p",
      { class: "muted" },
      "提示词只列当前班级可用的组件。下载的规范文件包含全部注册类型的完整字段、示例、限额和自检表，可作为附件发给任何 AI。",
    ),
    node(
      "div",
      { class: "actions" },
      btn("复制 AI 创作提示词", () => copy(output.value), "primary"),
      btn("下载格式规范", () => downloadAiSpec()),
      btn("复制规范全文", () => copyAiSpec()),
    ),
  );
}

export function importDialog(onImport) {
  const text = node("textarea", {
    class: "source mono",
    placeholder: "粘贴 ChatGPT 公开分享链接，或 KMD、Markdown、JSON、SVG、Mermaid、HTML 正文",
    "aria-label": "导入原文",
  });
  const file = node("input", {
    type: "file",
    accept: ".md,.markdown,.kmd,.json,.svg,.html,.htm,.mmd,.csv,text/*",
  });
  const report = node("div", { "aria-live": "polite" });
  const shareOptions = node("div", { class: "stack share-options", hidden: true });
  let filename = "", snapshot, scope, controller, generation = 0, applying = false;
  function reset() {
    generation++;
    controller?.abort();
    controller = null;
    snapshot = scope = null;
    shareOptions.hidden = true;
    shareOptions.replaceChildren();
    report.replaceChildren();
  }
  text.addEventListener("input", () => {
    reset();
    if (isShare()) filename = "";
  });
  file.onchange = async () => {
    const f = file.files[0];
    if (!f) return;
    reset();
    const revision = generation;
    if (f.size > 4 * 1024 * 1024) {
      toast("文件超过 4 MiB，请拆分后导入。");
      return;
    }
    const source = await f.text();
    if (generation === revision && d.open) {
      filename = f.name;
      text.value = source;
      inspect();
    }
  };
  function showScope() {
    const entries = [["all", "整段对话（" + snapshot.messages.length + " 条消息）"]];
    snapshot.messages.forEach((m, i) => {
      if (m.role === "assistant") entries.push([String(i), "第 " + (i + 1) + " 条 · " +
        (m.text.trim().slice(0, 48) || "含附件的回答")]);
    });
    scope = select(entries, "all");
    scope.onchange = inspect;
    shareOptions.replaceChildren(node("strong", {}, snapshot.title || "ChatGPT 分享对话"), field("导入范围", scope));
    shareOptions.hidden = false;
  }
  function isShare() {
    return /^https?:\/\/(?:chatgpt\.com|chat\.openai\.com)(?=[:/?#]|$)\S*$/i.test(text.value.trim());
  }
  function sharePreview() {
    const messages = scope.value === "all" ? snapshot.messages : [snapshot.messages[Number(scope.value)]];
    const transcript = messages.map((m) => [
      m.role === "user" ? "提问" : "ChatGPT 回答",
      m.text,
      ...m.attachments.map((a) => "附件：" + a),
    ].filter(Boolean).join("\n")).join("\n\n");
    return node("details", {}, node("summary", {}, "预览分享原文"),
      node("pre", { class: "share-preview" }, transcript));
  }
  async function inspect() {
    if (controller) return;
    const revision = generation;
    try {
      if (!text.value.trim()) throw Error("请先输入文章内容。");
      if (!filename && isShare() && !snapshot) {
        controller = new AbortController();
        report.replaceChildren(node("p", {}, "正在读取 ChatGPT 公开分享…"));
        const data = await api("/import/chatgpt", "POST", { url: text.value.trim() }, { signal: controller.signal });
        if (generation !== revision || !d.open) return;
        snapshot = data;
        showScope();
      }
      const result = snapshot ? shareDocument(snapshot, scope.value) : importContent(text.value, filename);
      const issues = result.issues || [];
      report.replaceChildren(
        node("p", {}, "识别到 " + result.document.blocks.length + " 个内容块"),
        ...(snapshot ? [sharePreview()] : []),
        ...issues.map((x) =>
          node(
            "p",
            { class: "err" },
            [
              x.line ? "第 " + x.line + " 行" : "",
              x.field || x.path,
              x.message || String(x),
            ]
              .filter(Boolean)
              .join(" · "),
          ),
        ),
      );
      for (const issue of issues.filter((x) => x.signalField)) {
        report.append(btn("复制此字段的修复提示词", () => copy(signalRepairPrompt(result.document, issue))));
        if (snapshot || !issue.repair || !/^\s*\{/.test(text.value)) continue;
        report.append(btn("改为 " + issue.repair.after, () => {
          const updated = repairSignalSource(text.value, issue);
          if (updated === null) return;
          text.value = updated;
          text.dispatchEvent(new Event("input"));
          return inspect();
        }));
      }
      return result;
    } catch (e) {
      if (generation === revision && d.open) report.replaceChildren(node("p", { class: "err" }, e.message));
    } finally {
      if (generation === revision) controller = null;
    }
  }
  const d = dialog(
    "导入知识内容",
    field("选择本地文件", file),
    field("正文或 ChatGPT 分享链接", text),
    shareOptions,
    report,
    node(
      "div",
      { class: "actions" },
      btn("检查内容", inspect),
      btn(
        "导入到编辑器",
        async () => {
          if (applying) return;
          const r = await inspect();
          if (!r) return;
          if (!(r.document.blocks || []).length) {
            toast("没有识别到可导入的内容块");
            return;
          }
          applying = true;
          const revision = generation, selected = scope?.value;
          try {
            let doc = r.document;
            if (snapshot) {
              if (r.issues.some((issue) => issue.severity !== "warning"))
                throw Error("请根据诊断选择其他回答，或粘贴正文修复后导入。");
              ({ document: doc } = await api("/import", "POST", { document: doc }));
            }
            if (!d.open || generation !== revision || scope?.value !== selected) return;
            await onImport(doc, snapshot ? exportKmd(doc) : text.value, r.issues || []);
            d.close();
          } catch (e) {
            if (d.open && generation === revision) report.append(node("p", { class: "err" }, e.message));
          } finally {
            applying = false;
          }
        },
        "primary",
      ),
    ),
  );
  d.addEventListener("close", reset, { once: true });
}
