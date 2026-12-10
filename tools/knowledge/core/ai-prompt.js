import { registry } from "./registry.js";
import {
  createAiExampleBlock,
  createAiExampleDocument,
  createAiExampleKmd,
  SPEC_FILENAME,
} from "./ai-spec.js";

const TEXT_TYPES = new Set(["markdown", "svg", "mermaid", "math", "code", "sandbox"]);

function formatFor(keys) {
  const groups = new Map();
  for (const key of keys) {
    const entry = registry[key];
    const signature = JSON.stringify([entry.schema, entry.defaults]);
    if (!groups.has(signature))
      groups.set(signature, { types: [], schema: entry.schema, defaults: entry.defaults });
    groups.get(signature).types.push(key);
  }
  return [...groups.values()]
    .map(
      (group) =>
        "- " +
        group.types.join(" / ") +
        "：Schema " +
        JSON.stringify(group.schema) +
        "；默认参数 " +
        JSON.stringify(group.defaults),
    )
    .join("\n");
}

function kmdBlockExample(type) {
  const block = createAiExampleBlock(type);
  const body = TEXT_TYPES.has(type) ? block.props.source : JSON.stringify(block.props, null, 2);
  return "```kmd:" + type + "\n" + body + "\n```";
}

function articleExample(availableTypes) {
  const document = createAiExampleDocument();
  document.blocks = document.blocks.filter((block) => availableTypes.includes(block.type));
  if (!document.blocks.length) document.blocks = [createAiExampleBlock(availableTypes[0])];
  return document;
}

function articleKmd(availableTypes) {
  if (availableTypes.includes("chart") && availableTypes.includes("markdown"))
    return createAiExampleKmd();
  return "# 示例文章\n\n正文。";
}

export function buildAiPrompt({
  availableTypes,
  componentType = "",
  outputFormat = "json",
  topic = "",
  subject = "通识",
  reader = "入门",
  difficulty = "循序渐进",
  length = "约 1200 字",
  visual = "约一半",
  interaction = "两个可操作的实验",
  include = [],
  currentBlock = null,
} = {}) {
  if (!Array.isArray(availableTypes) || !availableTypes.length)
    throw Error("当前班级没有已启用的兼容组件。");
  if (componentType && !availableTypes.includes(componentType))
    throw Error("所选组件当前不可用：" + componentType);
  if (!["json", "kmd"].includes(outputFormat))
    throw Error("不支持的输出格式：" + outputFormat);
  if (outputFormat === "kmd" && !availableTypes.includes("markdown"))
    throw Error("当前班级未启用 markdown，无法使用 KMD 整篇输出。");
  const single = Boolean(componentType);
  const keys = single ? [componentType] : availableTypes;
  const kmd = outputFormat === "kmd";
  const part = [
    "请严格按《知识工坊 AI 文章格式规范》v1（KMD v1）生成中文教学内容。",
    [
      "知识主题：" + topic,
      "学科：" + subject,
      "读者基础：" + reader,
      "讲解难度：" + difficulty,
      "文章长度：" + length,
      "可视化占比：" + visual,
      "交互程度：" + interaction,
    ].join("；"),
    include.length ? "包含 " + include.join("、") + "。" : "",
    "输出范围：" +
      (single ? "单个组件" : "完整知识文章") +
      "。输出格式：" +
      (kmd ? "KMD Markdown" : "JSON 文档") +
      "。",
    "解释结论、假设和单位，使用虚构教学数据；图形和交互块提供 alt 与 fallback；引用可核验的原始资料。",
  ];
  if (single) part.push(registry[componentType].interaction);
  else part.push("根据学习目标选择互动。记忆用记忆卡，辨析用排序或分支，数据实验可用扫描和拟合。实验记录只生成提纲。");
  if (!single)
    part.push(
      "封面与正文分开：如需要封面，按规范第 3.2 节另生成 cover.svg（安全 SVG，约 2.4:1，不要外链或脚本）；正文 JSON 或 KMD 中不要写 assets/cover，作者上传封面后再设置资源。",
      "正文如使用 JSON，按规范第 3.3 节输出一个完整、可直接保存为 article.json 的对象。",
    );
  if (kmd) {
    if (single) {
      part.push(
        "只输出一个组件围栏，不要输出整篇文章，不要解释。",
        "结构化组件在围栏 info 位置写 kmd:<type>，围栏内只放 JSON 参数；文本类组件写 kmd:<type>，围栏内放原始文本。",
        "目标类型：" + componentType + "。",
        "示例：",
        kmdBlockExample(componentType),
        "该类型的参数结构：",
        formatFor([componentType]),
      );
    } else {
      part.push(
        "只输出 Markdown 正文，不要解释，不要用外层代码围栏包裹整篇文章。",
        "第一个 # 一级标题作为文章标题；正文、表格、列表、脚注直接写标准 Markdown。",
        "结构化组件在围栏 info 位置写 kmd:<type>，围栏内只放 JSON 参数；文本类组件写 kmd:svg、kmd:mermaid、kmd:math、kmd:code，围栏内放原始文本。",
        "需要逐块指定 id、alt 或 fallback 时，使用 kmd-header 与 kmd:<type> 的成对写法（见规范第 5.3 节）。",
        "普通语言围栏（例如 python）只是 Markdown 代码；需要 code 组件时用 kmd:code。",
        "示例：",
        articleKmd(availableTypes),
        "可用组件与参数：",
        formatFor(keys),
      );
    }
  } else if (single) {
    part.push(
      "只输出最终结果，不要解释、不要多个版本、不要用 Markdown 代码围栏包裹。JSON 从 { 开始到 } 结束。",
      "只输出一个组件对象：必须包含 type、version=1、props；建议包含 id、alt、fallback。不要输出 blocks、protocolVersion 或文档包装。",
      "目标类型：" + componentType + "。",
      "组件示例（结构与字段以此为准）：",
      JSON.stringify(createAiExampleBlock(componentType), null, 2),
      "该类型的参数结构：",
      formatFor([componentType]),
    );
  } else {
    part.push(
      "只输出最终结果，不要解释、不要多个版本、不要用 Markdown 代码围栏包裹。JSON 从 { 开始到 } 结束。",
      "只输出一个完整 JSON 文档：protocolVersion=1、id、title、summary、category、tags、references、blocks。不要输出 assets、cover、author、releaseVersion、createdAt、updatedAt、minRendererVersion、exchangeAssets。可直接保存为 article.json。",
      "每个块包含 id、type、version=1、props；图形、实验、步进、测验和绘图块必须有 alt 与 fallback。所有块 id 全文唯一，只能使用字母、数字、下划线和短横线。",
      "完整文档示例（结构与字段以此为准）：",
      JSON.stringify(articleExample(availableTypes), null, 2),
      "可用组件与参数：",
      formatFor(keys),
    );
  }
  part.push(
    "实验的控件名唯一；派生量依赖须无环。先声明被引用的派生量以兼容旧阅读器。outputs 仅引用本实验的参数、常量和已注册函数，使用 sin(a) 等直接调用。",
    "输出前自检：1) JSON.parse 或围栏配对通过；2) 所有 type 已注册且 version=1；3) 所有 id 唯一且合法；4) props 必填字段齐全；5) 图形、实验、步进、测验和绘图块有 alt 与 fallback；6) 没有脚本、外链图片、真实个人信息；7) 没有 ... 或截断。",
    "完整规范（全部类型、字段、示例、限额和自检表）：" +
      SPEC_FILENAME +
      "。如果平台支持附件，请同时阅读该文件；以上内容已包含本次生成所需的硬性约束。",
  );
  if (currentBlock)
    part.push(
      "请优化或修复下列当前组件，保留原有教学意图与可用字段；只输出优化后的结果：\n" +
        JSON.stringify(currentBlock),
    );
  return part.filter(Boolean).join("\n\n");
}
