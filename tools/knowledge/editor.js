import { learningForm } from "./learning-form.js";
import { main, node, btn, select, field, dialog, toast, copy, id, route, formText, icon } from "./ui.js";
import {
  api,
  articlePath,
  identity,
  stash,
  recoverAll,
  discard,
  registerRecoveryWriter,
  isRecoveryCurrent,
} from "./session.js";
import {
  registry,
  createDocument,
  createBlock,
  importContent,
  exportKmd,
  renderDocument,
  editDrawing,
} from "./core/index.js";
import { importDialog, promptDialog } from "./authoring.js";
import { articleAssets } from "./assets.js";

export async function editor(ctx) {
  const { aid, alive, navigate, me } = ctx;
  const slot = id();
  let recoveredRecord = null;
  let doc,
    rev = 0,
    version = 0,
    status = "draft",
    raw = null,
    sourceError = "",
    recover = false,
    unfinished = {},
    visibility = "class",
    audience = [];
  if (ctx.name === "recover") {
    const candidates = (await recoverAll()).filter((r) => r.document.id === aid);
    if (!ctx.slot && candidates.length > 1)
      throw Error("这篇文章有多份本机草稿，请回到创作工作台选择保存时间和草稿编号。");
    const record = ctx.slot ? candidates.find((r) => r.slot === ctx.slot) : candidates[0];
    if (!record) throw Error("找不到此身份的本机草稿");
    recoveredRecord = record;
    doc = record.document;
    rev = record.revision;
    raw = record.raw ?? null;
    unfinished = record.unfinished || {};
    recover = true;
    if (rev && !ctx.offline) {
      const live = await api(articlePath(aid, "/draft"));
      visibility = live.scope;
      audience = live.members || [];
      status = live.status;
      version = live.version;
    }
  } else if (aid && ctx.name !== "import") {
    const result = await api(articlePath(aid, "/draft"));
    doc = result.document;
    rev = result.revision;
    version = result.version;
    status = result.status;
    visibility = result.scope;
    audience = result.members || [];
  } else {
    doc = createDocument();
    doc.title = "";
    doc.blocks = [];
  }
  if (!alive()) return;
  const owner = identity()?.token;
  let editorURL = location.href;
  function replaceEditorRoute(aid) {
    history.replaceState({}, "", route("edit", aid));
    editorURL = location.href;
  }
  const releaseWriter = registerRecoveryWriter(slot);
  let assets = articleAssets(doc.id);
  const render = (host, model, opts = {}) =>
    renderDocument(host, model, { resolveAsset: assets.resolveAsset, ...opts });
  let selected = doc.blocks[0]?.id,
    checked = new Set(),
    clipboard = [],
    undo = [],
    redo = [],
    mode = raw != null ? "source" : "visual";
  let serial = recover ? 1 : 0,
    synced = 0,
    closed = false,
    conflict = false,
    saving = null,
    saveTimer,
    previewTimer,
    drawCleanup,
    previewCleanup;
  let backupTask = null,
    backedUpSeq = -1,
    backedUpRev = -1;
  let left = matchMedia("(min-width: 981px)").matches,
    right = matchMedia("(min-width: 1180px)").matches,
    previewTheme = document.documentElement.dataset.theme,
    previewWidth = "",
    low = false,
    fontSize = 1,
    rawValid = true;
  let pendingRequest = null;
  let blockDisposers = [];
  function clearBlocks() {
    blockDisposers.forEach((stop) => stop());
    blockDisposers = [];
  }
  const title = node("input", {
    class: "draft-title",
    value: doc.title,
    placeholder: "文章标题",
    "aria-label": "文章标题",
  });
  const titleMeta = node("div", { class: "title-meta" });
  const titleWrap = node(
    "div",
    { class: "title-wrap" },
    node("p", { class: "eyebrow" }, icon("pen"), "编辑草稿"),
    title,
    titleMeta,
  );
  const saveState = node("span", { role: "status", class: "save-pill" }),
    warning = node("p", { class: "err editor-warning", role: "alert" });
  const toolbar = node("div", { class: "bar editorbar" }),
    grid = node("div", { class: "editor" }),
    side = node("aside", { class: "sidebar" }),
    work = node("div", { class: "workspace" }),
    props = node("aside", { class: "sidebar props-side" });
  grid.append(side, work, props);
  const editorHead = node(
    "div",
    { class: "editor-head" },
    node("div", { class: "editor-title-row" }, titleWrap, node("div", { class: "editor-status" }, saveState)),
  );
  const mobileDock = node(
    "div",
    { class: "mobile-dock" },
    btn("返回列表", () => navigate(route("studio")), "ghost", "arrowLeft"),
    btn("保存", () => save().catch(report), "save-action", "save"),
    btn("发布文章", publish, "primary", "globe"),
  );
  main.replaceChildren(editorHead, toolbar, warning, grid, mobileDock);
  const current = () => doc.blocks.find((b) => b.id === selected);
  const own = () => identity()?.token === owner;
  function renderTitleMeta() {
    const chips = [];
    const seen = new Set();
    const add = (kind, text) => {
      if (!text || seen.has(text)) return;
      seen.add(text);
      chips.push([kind, text]);
    };
    add("category", doc.category);
    add("collection", doc.collection);
    if (Array.isArray(doc.tags)) for (const tag of doc.tags.slice(0, 4)) add("tag", tag);
    chips.push(["count", doc.blocks.length + " 个内容块"]);
    if (doc.visibility || visibility)
      add(
        "visibility",
        visibility === "self"
          ? "仅自己"
          : visibility === "class"
            ? "当前班级"
            : visibility === "members"
              ? "指定成员"
              : visibility === "site"
                ? "全站登录"
                : visibility === "public"
                  ? "公开链接"
                  : visibility,
      );
    if (status && status !== "draft")
      add(
        "status",
        { review: "待审核", published: "已发布", updated: "已更新", withdrawn: "已撤回", archived: "已归档", scheduled: "已排期" }[status] ||
          status,
      );
    titleMeta.replaceChildren(
      ...chips.map(([kind, text]) =>
        node(
          "span",
          { class: "meta-chip " + kind },
          icon(kind === "tag" ? "tag" : kind === "count" ? "list" : kind === "visibility" ? "eye" : kind === "status" ? "check" : kind === "collection" ? "layers" : "folder"),
          text,
        ),
      ),
      btn("编辑信息", metadata, "quiet meta-edit", "sliders"),
    );
  }
  function snapshot() {
    return JSON.stringify({ doc, raw, unfinished });
  }
  function remember() {
    const s = snapshot();
    if (undo.at(-1) !== s) {
      undo.push(s);
      if (undo.length > 35) undo.shift();
    }
    redo = [];
  }
  function dirty() {
    serial++;
    pendingRequest = null;
    updateStatus();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => void save().catch(report), 1200);
    localBackup();
  }
  function change(action, rerender = true) {
    remember();
    action();
    raw = null;
    rawValid = true;
    sourceError = "";
    dirty();
    if (rerender) layout();
  }
  async function discardSource() {
    const record = recoveredRecord;
    if (!record) return;
    await discard(record.document.id, record.slot, owner, record.snapshot);
    if (recoveredRecord === record) recoveredRecord = null;
  }
  async function discardSaved(aid, seq) {
    await discard(aid, slot, owner, null, () => serial === seq && synced === seq);
    await discardSource();
  }
  async function flushLocal() {
    // Coalesce edits made during encryption. After an edit the last plaintext always wins.
    while (own() && serial !== synced && (backedUpSeq !== serial || backedUpRev !== rev)) {
      if (backupTask) {
        await backupTask;
        continue;
      }
      const seq = serial,
        revision = rev;
      const record = { document: doc, raw, revision, unfinished };
      backupTask = stash(record, slot, () => own() && serial === seq && synced < seq && rev === revision)
        .then((stored) => {
          if (stored) {
            backedUpSeq = seq;
            backedUpRev = revision;
          }
        })
        .finally(() => {
          backupTask = null;
        });
      await backupTask;
    }
  }
  function localBackup() {
    flushLocal()
      .then(() => {
        if (alive()) updateStatus();
      })
      .catch(() => {
        if (alive() && serial !== synced) {
          warning.textContent = "本机草稿暂存失败，请保存到班级服务后再离开。";
          updateStatus();
        }
      });
  }
  async function beforeLeave() {
    try {
      if (serial === 1 && recoveredRecord && isRecoveryCurrent(recoveredRecord, owner)) return;
      await flushLocal();
      if (own() && backedUpSeq === serial && serial !== synced) await discardSource();
    } catch (e) {
      if (own() && serial !== synced) {
        warning.textContent = "本机草稿暂存失败，请留在此页，释放浏览器空间或联网保存后再离开。";
        throw Error(warning.textContent, { cause: e });
      }
    }
  }
  async function forkDraft() {
    const seq = serial,
      newId = id(),
      packed = new Map((doc.exchangeAssets || []).map((a) => [a.id, a]));
    if (doc.assets?.length) {
      const { items } = await api(articlePath(doc.id, "/assets"));
      for (const item of doc.assets) {
        const key = typeof item === "string" ? item : item.id;
        if (packed.has(key)) continue;
        const meta = items.find((a) => a.id === key);
        if (!meta) throw Error("草稿引用的图片不可访问，请先修复该引用。");
        const blob = await assets.resolveBlob(key);
        const data = await new Promise((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(r.result.split(",")[1]);
          r.onerror = reject;
          r.readAsDataURL(blob);
        });
        packed.set(key, { id: key, name: meta.name, mime: meta.mime, data });
      }
    }
    if (serial !== seq || !alive()) throw Error("草稿已修改，请重新另存。");
    const old = doc.id,
      copyDoc = { ...doc, id: newId, ...(packed.size ? { exchangeAssets: [...packed.values()] } : {}) };
    const result = await api(articlePath(newId, "/draft"), "PUT", { document: copyDoc, baseRevision: 0 });
    if (!alive()) return;
    if (serial !== seq) {
      toast("副本已保存，当前页保留了保存期间的新修改。");
      return;
    }
    assets.dispose();
    assets = articleAssets(newId);
    doc = result.document || copyDoc;
    rev = result.revision;
    version = 0;
    status = "draft";
    raw = null;
    conflict = false;
    synced = serial;
    await discardSaved(old, seq);
    if (!alive()) return;
    replaceEditorRoute(newId);
    warning.textContent = "已保留为独立草稿";
    layout();
  }
  function report(e) {
    if (!alive()) return;
    if (e.status === 409) {
      conflict = true;
      warning.replaceChildren(
        "另一设备已更新。请核对本机修改。",
        btn("另存为新草稿", forkDraft),
        btn("读取服务器草稿", async () => {
          if (confirm("放弃本机修改，读取服务器草稿？")) {
            synced = serial;
            await discardSaved(doc.id, serial);
            if (alive()) navigate(route("edit", doc.id), true);
          }
        }),
      );
    } else warning.textContent = (e.field ? e.field + " · " : "") + e.message;
    updateStatus();
  }
  function updateStatus() {
    let label = rev ? "草稿已保存 · 修订 " + rev : "新草稿";
    let state = "saved";
    if (serial !== synced) {
      const local = (backedUpSeq === serial && backedUpRev === rev) || (recoveredRecord && serial === 1);
      label = navigator.onLine ? "有未保存的修改" : local ? "离线 · 已在本机暂存" : "离线 · 尚未在本机保存";
      state = local ? "local" : "dirty";
    }
    if (saving) {
      label = "正在保存…";
      state = "saving";
    }
    if (conflict) {
      label = "版本冲突";
      state = "conflict";
    }
    saveState.textContent = label;
    saveState.dataset.state = state;
    if (conflict) saveState.dataset.state = "conflict";
  }
  function parseRaw() {
    if (raw === null) return true;
    try {
      const r = importContent(raw, "article.kmd"),
        errors = (r.issues || []).filter((x) => x.severity !== "warning");
      if (errors.length) {
        sourceError = errors
          .map((x) => (x.line ? "第 " + x.line + " 行 " : "") + (x.message || x))
          .join("\n");
        return (rawValid = false);
      }
      const original = doc;
      doc = { ...original, ...r.document, id: original.id, title: r.document.title || original.title };
      title.value = doc.title;
      sourceError = "";
      return (rawValid = true);
    } catch (e) {
      sourceError = e.message;
      return (rawValid = false);
    }
  }
  async function save() {
    if (saving) {
      await saving;
      if (!closed && synced < serial) return save();
      return;
    }
    if (closed || conflict || synced === serial || !own()) return;
    if (Object.keys(unfinished).length) throw Error("有组件的 JSON 参数待修复，原文已在本机暂存。");
    if (!parseRaw()) {
      warning.textContent = sourceError;
      throw Error("请先修复源码诊断，原文已暂存。");
    }
    if (!doc.title.trim()) {
      warning.textContent = "请填写文章标题";
      return;
    }
    if (!doc.blocks.length) {
      warning.textContent = "请至少添加一个内容块";
      return;
    }
    const seq = serial,
      body = { baseRevision: rev, document: structuredClone(doc) };
    const key = pendingRequest?.seq === seq ? pendingRequest.key : id();
    pendingRequest = { seq, key };
    saving = api(articlePath(doc.id, "/draft"), "PUT", body, { key })
      .then(async (result) => {
        rev = result.revision;
        version = result.version || version;
        status = result.status || status;
        synced = seq;
        if (result.document && serial === seq) {
          doc = result.document;
          raw = null;
          title.value = doc.title;
          if (alive()) layout();
        }
        if (own() && serial === seq) await discardSaved(doc.id, seq);
        if (
          alive() &&
          (ctx.name === "new" ||
            ctx.name === "recover" ||
            new URL(location.href).searchParams.get("article") !== doc.id)
        )
          replaceEditorRoute(doc.id);
        if (alive()) {
          warning.textContent = "";
          if (serial !== seq) localBackup();
        }
      })
      .finally(() => {
        saving = null;
        updateStatus();
      });
    updateStatus();
    return saving;
  }
  function stepHistory(from, to) {
    const s = from.pop();
    if (!s) return;
    to.push(snapshot());
    const v = JSON.parse(s);
    doc = v.doc;
    raw = v.raw;
    unfinished = v.unfinished || {};
    title.value = doc.title;
    selected = doc.blocks[0]?.id;
    dirty();
    layout();
  }
  function switchMode(next) {
    if (Object.keys(unfinished).length) {
      warning.textContent = "请先修复当前块的 JSON 参数。";
      layout();
      return;
    }
    if (mode !== "visual" && !parseRaw()) {
      warning.textContent = sourceError;
      return;
    }
    mode = next;
    if (next === "visual") raw = null;
    layout();
  }
  function insert(blocks, after = selected) {
    const pos = doc.blocks.findIndex((b) => b.id === after) + 1;
    const fresh = structuredClone(blocks);
    function rekey(b) {
      b.id = id();
      for (const it of Array.isArray(b.props?.items) ? b.props.items : [])
        for (const child of Array.isArray(it?.blocks) ? it.blocks : []) rekey(child);
    }
    fresh.forEach(rekey);
    doc.blocks.splice(pos, 0, ...fresh);
    selected = fresh[0]?.id;
  }
  function importAt(replace) {
    importDialog((incoming, original, issues) => {
      if (!replace && issues.some((x) => x.severity !== "warning"))
        throw Error("请在导入窗口修复此组件后再插入，当前文章已保留。");
      if (!replace) {
        const existing = new Map((doc.assets || []).map((a) => [typeof a === "string" ? a : a.id, a]));
        const packed = new Map((doc.exchangeAssets || []).map((a) => [a.id, a]));
        for (const a of incoming.exchangeAssets || []) {
          if (existing.has(a.id) && (!packed.has(a.id) || packed.get(a.id).data !== a.data))
            throw Error("图片 ID 冲突：" + a.id + "。请更改导入内容中的资源 ID 及对应引用。");
        }
      }
      if (replace && doc.blocks.length && !confirm("用导入内容替换当前正文？可通过撤销恢复。"))
        throw Error("已保留当前正文");
      change(() => {
        if (replace) {
          doc = { ...incoming, id: doc.id };
          title.value = doc.title;
          selected = doc.blocks[0]?.id;
        } else {
          const key = (a) => (typeof a === "string" ? a : a.id);
          doc.assets = [
            ...new Map([...(doc.assets || []), ...(incoming.assets || [])].map((a) => [key(a), a])).values(),
          ];
          if (incoming.exchangeAssets?.length)
            doc.exchangeAssets = [
              ...new Map(
                [...(doc.exchangeAssets || []), ...incoming.exchangeAssets].map((a) => [a.id, a]),
              ).values(),
            ];
          insert(incoming.blocks);
        }
      });
      if (issues.some((x) => x.severity !== "warning")) {
        raw = original;
        mode = "source";
        rawValid = false;
        sourceError = "导入诊断待修复";
        localBackup();
        layout();
      }
    });
  }
  function editText(block) {
    if (registry[block.type]?.editor === "learning" && block.version === 1) {
      try { return learningForm(block,registry[block.type],()=>{ raw=null; dirty(); },remember); }
      catch { /* An incomplete imported block can still be corrected in the JSON field. */ }
    }
    const textBased =
      registry[block.type]?.version === block.version &&
      typeof block.props?.source === "string" &&
      ["markdown", "svg", "mermaid", "math", "code", "sandbox"].includes(block.type);
    const input = node("textarea", {
      class: textBased && block.type === "markdown" ? "" : "mono",
      rows: Math.min(
        14,
        Math.max(
          3,
          (textBased ? block.props.source : JSON.stringify(block.props, null, 2)).split("\n").length,
        ),
      ),
      value: textBased ? block.props.source : JSON.stringify(block.props, null, 2),
      "aria-label": (registry[block.type]?.label || block.type) + "内容",
    });
    if (unfinished[block.id] != null) input.value = unfinished[block.id];
    input.addEventListener("focus", () => {
      selected = block.id;
      remember();
      highlight();
      properties();
    });
    input.addEventListener("input", () => {
      if (textBased) {
        block.props.source = input.value;
        if (input.value.startsWith("/") && !input.value.includes("\n")) slash(input, block);
      } else {
        try {
          const json = JSON.parse(input.value);
          if (!json || typeof json !== "object" || Array.isArray(json)) throw Error();
          block.props = json;
          delete unfinished[block.id];
          input.setCustomValidity("");
        } catch {
          unfinished[block.id] = input.value;
          dirty();
          input.setCustomValidity("请输入有效的参数对象");
          warning.textContent = "此块参数尚未成为有效 JSON，原文会暂存到本机。";
          return;
        }
      }
      raw = null;
      dirty();
    });
    return input;
  }
  function slash(input, block) {
    const row = input.closest(".block");
    row.querySelector(".menu")?.remove();
    const menu = node("div", { class: "menu", role: "group", "aria-label": "插入组件" });
    const q = input.value.slice(1).toLowerCase();
    for (const [k, v] of Object.entries(registry)
      .filter(([k, v]) => (k + " " + v.label).toLowerCase().includes(q))
      .slice(0, 12))
      menu.append(
        btn("/" + k + " " + v.label, () =>
          change(() => {
            const next = createBlock(k);
            Object.assign(block, next, { id: block.id });
            selected = block.id;
          }),
        ),
      );
    if (menu.children.length) {
      row.append(menu);
      input.onkeydown = (e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          menu.querySelector("button")?.focus();
        }
        if (e.key === "Escape") menu.remove();
      };
    }
  }
  function move(target, delta) {
    const i = doc.blocks.findIndex((b) => b.id === target),
      j = i + delta;
    if (i < 0 || j < 0 || j >= doc.blocks.length) return;
    change(() => {
      doc.blocks.splice(j, 0, doc.blocks.splice(i, 1)[0]);
    });
  }
  function highlight() {
    work
      .querySelectorAll(".block")
      .forEach((row) => row.classList.toggle("selected", row.dataset.id === selected));
  }
  function iconAction(label, iconName, action, extra = "") {
    return node(
      "button",
      {
        type: "button",
        class: "icon-button " + extra,
        "aria-label": label,
        title: label,
        onclick: (e) => {
          e.stopPropagation();
          try {
            action();
          } catch (err) {
            toast(err.message || String(err));
          }
        },
      },
      icon(iconName),
    );
  }
  function visual() {
    let bulkBar;
    const compact = matchMedia("(max-width: 720px)").matches;
    const rows = doc.blocks.map((b, i) => {
      const kind = registry[b.type]?.label || b.type;
      const check = node("input", {
        type: "checkbox",
        checked: checked.has(b.id),
        "aria-label": "选中第 " + (i + 1) + " 块",
        onchange: (e) => {
          e.target.checked ? checked.add(b.id) : checked.delete(b.id);
          if (bulkBar) bulkBar.hidden = compact && !checked.size;
        },
      });
      const handle = node(
        "button",
        {
          type: "button",
          class: "icon-button block-handle",
          draggable: true,
          "aria-label": "拖动第 " + (i + 1) + " 块",
          title: "拖动排序",
          ondragstart: (e) => {
            e.dataTransfer.setData("text/plain", b.id);
            e.dataTransfer.effectAllowed = "move";
          },
        },
        "⠿",
      );
      const input = editText(b),
        preview = node("div", { class: "reading-text" });
      const settings = node(
        "details",
        { class: "block-edit" },
        node(
          "summary",
          {},
          icon(b.type === "markdown" ? "pen" : "sliders"),
          node("span", {}, b.type === "markdown" ? "编辑正文" : "编辑内容与参数"),
          node("span", { class: "edit-hint" }, b.type === "markdown" ? "Markdown" : registry[b.type]?.editor === "learning" ? "组件字段" : "JSON 参数"),
        ),
        node("div", { class: "edit-body" }, input),
      );
      const row = node(
        "section",
        {
          class: "block",
          "data-id": b.id,
          "data-type": b.type,
          ondragover: (e) => {
            e.preventDefault();
            row.classList.add("drop-target");
          },
          ondragleave: () => row.classList.remove("drop-target"),
          ondrop: (e) => {
            e.preventDefault();
            row.classList.remove("drop-target");
            const j = doc.blocks.findIndex((x) => x.id === e.dataTransfer.getData("text/plain"));
            if (j >= 0 && i !== j) move(doc.blocks[j].id, i - j);
          },
        },
        node(
          "div",
          { class: "block-head" },
          node(
            "label",
            { class: "block-select" },
            check,
            node("span", { class: "block-index" }, String(i + 1).padStart(2, "0")),
            node("span", { class: "block-kind" }, kind),
            node("span", { class: "block-type" }, b.type),
          ),
          node(
            "div",
            { class: "block-actions" },
            handle,
            iconAction("上移第 " + (i + 1) + " 块", "arrowUp", () => move(b.id, -1), i === 0 ? "edge" : ""),
            iconAction(
              "下移第 " + (i + 1) + " 块",
              "arrowDown",
              () => move(b.id, 1),
              i === doc.blocks.length - 1 ? "edge" : "",
            ),
            iconAction("创建第 " + (i + 1) + " 块副本", "duplicate", () => change(() => insert([b], b.id))),
            iconAction("删除第 " + (i + 1) + " 块", "trash", () => {
              change(() => {
                const pos = doc.blocks.findIndex((x) => x.id === b.id);
                doc.blocks = doc.blocks.filter((x) => x.id !== b.id);
                delete unfinished[b.id];
                checked.delete(b.id);
                selected = doc.blocks[Math.min(pos, doc.blocks.length - 1)]?.id;
              });
            }, "danger"),
          ),
        ),
        node("div", { class: "block-preview" }, preview),
        settings,
        b.type === "drawing"
          ? node("div", { class: "block-foot" }, btn("编辑绘图", () => drawing(b), "small", "pen"))
          : null,
      );
      if (i === 0) row.classList.add("first");
      let stop, timer;
      const paint = () => {
        stop?.();
        stop = render(preview, { ...doc, blocks: [b] });
      };
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            observer.disconnect();
            paint();
          }
        },
        { rootMargin: "200px" },
      );
      observer.observe(row);
      input.addEventListener("input", () => {
        clearTimeout(timer);
        if (!input.validity?.customError) timer = setTimeout(paint, 240);
      });
      blockDisposers.push(() => {
        observer.disconnect();
        stop?.();
        clearTimeout(timer);
      });
      if (!b.props?.source && b.type === "markdown") settings.open = true;
      row.addEventListener("click", () => {
        if (selected !== b.id) {
          selected = b.id;
          highlight();
          properties();
        }
      });
      return row;
    });
    work.replaceChildren(...rows);
    if (!doc.blocks.length)
      work.append(
        node(
          "div",
          { class: "empty-state canvas-empty" },
          node("span", { class: "state-icon", "aria-hidden": "true" }, icon("pen")),
          node("h2", {}, "从第一个内容块开始"),
          node("p", {}, "可以直接插入组件、套用模板，或把已有的 Markdown / KMD 导入进来。"),
          node(
            "div",
            { class: "actions" },
            btn("从组件库选择", components, "", "layout"),
            btn("套用模板", templates, "", "book"),
            btn("导入整篇文章", () => importAt(true), "", "upload"),
          ),
        ),
      );
    work.append(
      node(
        "button",
        { type: "button", class: "add-block", onclick: () => components() },
        icon("plus"),
        node("span", { class: "btn-label" }, "添加内容块"),
        node("span", { class: "add-hint" }, "从组件库选择"),
      ),
      (bulkBar = node(
        "div",
        { class: "bulk-bar" },
        node("span", { class: "bulk-label" }, checked.size ? "已选 " + checked.size + " 块" : "批量操作"),
        [
          ["复制", "copy", "copy"],
          ["剪切", "cut", "scissors"],
          ["粘贴", "paste", "clipboard"],
          ["创建副本", "duplicate", "duplicate"],
          ["删除选中", "remove", "trash"],
        ].map(([label, k, iconName]) => {
          const control = btn(label, () => bulk(k), k === "remove" ? "danger" : "", iconName);
          control.setAttribute("aria-label", label);
          return control;
        }),
      )),
    );
    bulkBar.hidden = doc.blocks.length === 0 || (compact && !checked.size);
    highlight();
  }
  function drawing(b) {
    const holder = node("div");
    const d = dialog("编辑绘图", holder);
    drawCleanup = editDrawing(holder, b.props, (p) => {
      change(() => {
        b.props = structuredClone(p);
      }, false);
    });
    d.addEventListener("close", () => {
      drawCleanup?.();
      drawCleanup = null;
      layout();
    });
  }
  function properties() {
    props.replaceChildren();
    if (!right) return;
    const b = current();
    if (!b) return;
    const index = doc.blocks.findIndex((x) => x.id === b.id);
    const kind = registry[b.type]?.label || b.type;
    const alt = formText(b.alt || ""),
      fallback = formText(typeof b.fallback === "string" ? b.fallback : "");
    const type = select(
      Object.entries(registry).map(([k, v]) => [k, v.label]),
      b.type,
    );
    type.onchange = () =>
      change(() => {
        Object.assign(b, createBlock(type.value), { id: b.id });
      });
    const objFields = ["layout", "theme", "assets"].map((k) => {
      const t = node("textarea", {
        class: "mono",
        rows: 2,
        value: JSON.stringify(b[k] || (k === "assets" ? [] : {})),
      });
      t.onchange = () => {
        try {
          const val = JSON.parse(t.value);
          change(() => {
            b[k] = val;
          }, false);
        } catch {
          toast("请填写有效 JSON");
        }
      };
      return field(k === "layout" ? "布局 JSON" : k === "theme" ? "主题 JSON" : "资源列表 JSON", t);
    });
    for (const [input, key] of [
      [alt, "alt"],
      [fallback, "fallback"],
    ])
      input.onchange = () => change(() => (b[key] = input.value), false);
    const parameters = (b.version === 1 && Array.isArray(b.props.controls) ? b.props.controls : []).map(
      (c, index) => {
        const input = node("input", {
          value: String(c.value),
          type: typeof c.value === "number" ? "number" : "text",
          step: c.step || "any",
          min: c.min,
          max: c.max,
        });
        input.onchange = () => {
          if (!input.reportValidity()) return;
          change(() => {
            b.props.controls[index].value = typeof c.value === "number" ? Number(input.value) : input.value;
          });
        };
        return field(c.label + " · 初始值", input);
      },
    );
    props.append(
      node(
        "div",
        { class: "props-page" },
        node(
          "div",
          { class: "props-head" },
          node(
            "div",
            { class: "props-title" },
            node("p", { class: "side-label" }, "块属性"),
            node("h2", {}, kind),
            node("span", { class: "props-index" }, "第 " + (index + 1) + " 块 · " + b.id.slice(0, 8)),
          ),
          iconAction("收起属性面板", "panelRight", () => {
            right = false;
            layout();
          }),
        ),
        node(
          "div",
          { class: "props-body" },
          node(
            "section",
            { class: "props-section" },
            node("h3", {}, "基础"),
            field("组件类型", type),
            parameters,
          ),
          node(
            "section",
            { class: "props-section" },
            node("h3", {}, "无障碍与降级"),
            field("替代文本", alt),
            field("兼容降级说明", fallback),
          ),
          node("section", { class: "props-section" }, node("h3", {}, "高级参数"), objFields),
          node(
            "div",
            { class: "props-actions" },
            btn("单块预览", () => showPreview({ ...doc, blocks: [b] }), "", "eye"),
            btn("全屏编辑参数", () => {
              const input = editText(b);
              const d = dialog("编辑内容块", input);
              d.addEventListener("close", layout);
            }, "", "layout"),
            btn("AI 优化此块", () => promptDialog(b), "", "sparkles"),
            btn("保存为组件模板", () => saveTemplate([b]), "", "save"),
            btn("复制块 ID", () => copy(b.id), "quiet", "copy"),
          ),
        ),
      ),
    );
  }
  function typeIcon(type) {
    if (["markdown", "callout", "cards", "comparison"].includes(type)) return "pen";
    if (["svg", "drawing", "image"].includes(type)) return "image";
    if (["math", "code", "code-trace"].includes(type)) return "file";
    if (["function", "geometry", "interactive", "animation", "steps", "quiz"].includes(type)) return "bolt";
    if (["tabs", "collapse", "columns", "layout"].includes(type)) return "layout";
    return "square";
  }
  function components() {
    const search = node("input", {
      type: "search",
      placeholder: "搜索中文名称或组件类型",
      "aria-label": "搜索组件",
    });
    const menu = node("div", { class: "component-grid" });
    const d = dialog(
      "组件库",
      node("div", { class: "dialog-tools" }, icon("search"), search),
      menu,
    );
    function populate() {
      const q = search.value.trim().toLowerCase();
      const entries = Object.entries(registry).filter(([k, v]) =>
        (k + " " + v.label).toLowerCase().includes(q),
      );
      menu.replaceChildren(
        ...entries.map(([k, v]) =>
          node(
            "button",
            {
              type: "button",
              class: "component-card",
              onclick: () => {
                change(() => insert([createBlock(k)]));
                d.close();
              },
            },
            node("span", { class: "component-icon", "aria-hidden": "true" }, icon(typeIcon(k))),
            node("span", { class: "component-name" }, v.label),
            node("span", { class: "component-code" }, k),
          ),
        ),
      );
      if (!entries.length) menu.append(node("p", { class: "empty" }, "没有匹配的组件，试试更短的关键词。"));
    }
    search.oninput = populate;
    populate();
    search.focus();
  }
  async function saveTemplate(blocks = doc.blocks) {
    const name = formText(doc.title);
    const d = dialog(
      "保存为模板",
      field("模板名", name),
      btn(
        "保存模板",
        async () => {
          await api("/catalog/templates/" + id(), "PUT", {
            name: name.value.trim(),
            enabled: true,
            document: { ...structuredClone(doc), blocks: structuredClone(blocks) },
          });
          d.close();
          toast("模板已保存");
        },
        "primary",
      ),
    );
  }
  async function templates() {
    const { items } = await api("/catalog/templates");
    const d = dialog(
      "模板库",
      items.length
        ? node(
            "div",
            { class: "template-grid" },
            items.map((t) =>
              node(
                "button",
                {
                  type: "button",
                  class: "template-card",
                  onclick: () => {
                    if (!t.document?.blocks) return toast("模板内容不可用");
                    change(() => {
                      insert(t.document.blocks);
                      if (!doc.title) {
                        doc.title = t.name;
                        title.value = t.name;
                      }
                    });
                    d.close();
                  },
                },
                node("span", { class: "component-icon", "aria-hidden": "true" }, icon("book")),
                node("span", { class: "template-name" }, t.name),
                node(
                  "span",
                  { class: "template-meta" },
                  (t.document?.blocks?.length || 0) + " 个内容块 · 插入到当前块之后",
                ),
              ),
            ),
          )
        : node(
            "div",
            { class: "empty-state" },
            node("span", { class: "state-icon", "aria-hidden": "true" }, icon("book")),
            node("h2", {}, "尚无已启用的模板"),
            node("p", {}, "管理员可在内容管理中启用模板，或把当前文章保存为模板。"),
          ),
    );
  }
  function showPreview(documentModel = doc) {
    const body = node("div", { class: "preview reading-text" }),
      width = select(
        [
          ["", "桌面网页"],
          ["390px", "手机网页"],
          ["412px", "Android 视口"],
          ["375px", "微信视口"],
          ["768px", "平板视口"],
        ],
        previewWidth,
      );
    const scheme = select(
        [
          ["light", "浅色"],
          ["dark", "深色"],
        ],
        previewTheme,
      ),
      size = select(
        [
          ["1", "标准字号"],
          ["1.35", "大字号"],
        ],
        String(fontSize),
      );
    const degrade = node("input", { type: "checkbox", checked: low });
    width.setAttribute("aria-label", "预览设备尺寸");
    scheme.setAttribute("aria-label", "预览外观");
    size.setAttribute("aria-label", "预览字号");
    const d = dialog(
      "多端视口预览",
      node("p", { class: "muted" }, "尺寸与降级为浏览器模拟预览。"),
      node("div", { class: "bar" }, width, scheme, size, node("label", {}, degrade, " 低性能降级")),
      body,
    );
    d.style.width = Math.min(1320, Math.max(320, innerWidth * 0.96)) + "px";
    let stop;
    function refresh() {
      stop?.();
      previewWidth = width.value;
      previewTheme = scheme.value;
      fontSize = Number(size.value);
      low = degrade.checked;
      body.style.width = width.value || "100%";
      body.style.fontSize = fontSize + "rem";
      body.dataset.theme = previewTheme;
      stop = render(body, documentModel, { lowPerformance: low, eager: true, theme: previewTheme });
    }
    [width, scheme, size, degrade].forEach((el) => (el.onchange = refresh));
    refresh();
    d.addEventListener("close", () => stop?.(), { once: true });
  }
  function sidebar() {
    const items = doc.blocks.map((b) => {
      const title = (b.type === "markdown" && b.version === 1 && typeof b.props.source === "string"
        ? b.props.source
            .split("\n")
            .find((l) => l.trim())
            ?.replace(/^#+\s*/, "")
        : b.alt || registry[b.type]?.label || b.type
      )?.slice(0, 32) || "空白内容块";
      return [b, title];
    });
    const out = node(
      "ol",
      { class: "outline" },
      items.length
        ? items.map(([b, title]) =>
            node(
              "li",
              { "data-text": (title + " " + b.type).toLowerCase() },
              btn(
                title,
                () => {
                  selected = b.id;
                  highlight();
                  properties();
                  for (const r of work.querySelectorAll(".block"))
                    if (r.dataset.id === b.id) r.scrollIntoView({ block: "center", behavior: "smooth" });
                },
                "outline-item",
                typeIcon(b.type),
              ),
            ),
          )
        : node("li", { class: "outline-empty" }, "还没有内容块"),
    );
    const filter = node("input", {
      type: "search",
      class: "outline-search",
      placeholder: "筛选内容块",
      "aria-label": "筛选大纲",
    });
    filter.oninput = () => {
      const q = filter.value.trim().toLowerCase();
      for (const li of out.children)
        if (li.dataset.text) li.hidden = Boolean(q) && !li.dataset.text.includes(q);
    };
    side.replaceChildren(
      node(
        "div",
        { class: "side-actions" },
        btn("组件库", components, "", "layout"),
        btn("模板库", templates, "", "book"),
        btn("资源管理", resources, "", "image"),
        btn("文章信息", metadata, "", "file"),
        btn("保存文章模板", () => saveTemplate(), "", "save"),
      ),
      node(
        "details",
        { class: "panel side-panel outline-panel", open: true },
        node(
          "summary",
          {},
          icon("outline"),
          node("span", {}, "文档大纲"),
          node("span", { class: "count-pill" }, doc.blocks.length + " 块"),
        ),
        filter,
        node("div", { class: "outline-scroll" }, out),
      ),
    );
  }
  function metadata() {
    const fields = [
      ["摘要", "summary"],
      ["分类", "category"],
      ["专栏", "collection"],
      ["标签（逗号分隔）", "tags"],
      ["封面资源 ID", "cover"],
    ].map(([label, k]) => [k, formText(Array.isArray(doc[k]) ? doc[k].join(", ") : doc[k] || ""), label]);
    const refs = node("textarea", { rows: 4, value: JSON.stringify(doc.references || [], null, 2) });
    const d = dialog(
      "文章信息",
      node(
        "div",
        { class: "stack" },
        fields.map(([, i, l]) => field(l, i)),
        field("参考资料 JSON", refs),
      ),
      btn(
        "应用",
        () => {
          const rr = JSON.parse(refs.value);
          if (!Array.isArray(rr)) throw Error("参考资料须为数组");
          change(() => {
            for (const [k, i] of fields)
              doc[k] =
                k === "tags"
                  ? i.value
                      .split(/[,，]/)
                      .map((s) => s.trim())
                      .filter(Boolean)
                  : i.value;
            if (
              doc.cover &&
              !doc.cover.startsWith("asset:") &&
              !doc.cover.startsWith("/knowledge-api/articles/")
            )
              doc.cover = "asset:" + doc.cover;
            doc.references = rr;
          });
          d.close();
        },
        "primary",
      ),
    );
  }
  async function resources() {
    await save();
    if (!rev) throw Error("请先保存含标题和正文的草稿");
    const result = await api(articlePath(doc.id, "/assets"));
    const list = node("div", { class: "stack" });
    const input = node("input", { type: "file", accept: "image/png,image/jpeg,image/webp,image/svg+xml" });
    const d = dialog(
      "文章资源",
      list,
      field("选择图片或 SVG", input),
      btn(
        "上传资源",
        async () => {
          const f = input.files[0];
          if (!f) throw Error("请选择文件");
          if (f.size > 2 * 1024 * 1024) throw Error("图片超过 2 MiB");
          const data = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(",")[1]);
            reader.onerror = reject;
            reader.readAsDataURL(f);
          });
          const asset = await api(articlePath(doc.id, "/assets"), "POST", {
            name: f.name,
            mime: f.type,
            data,
          });
          change(() => {
            doc.assets = [...(doc.assets || []), asset.id];
          });
          d.close();
          await resources();
        },
        "primary",
      ),
    );
    for (const a of result.items)
      list.append(
        node(
          "div",
          { class: "listrow" },
          a.name,
          btn("复制资源 ID", () => copy(a.id)),
          btn("插入图片", () => {
            const b = createBlock("markdown");
            b.props.source = "![" + a.name.replace(/[\[\]\\]/g, "") + "](asset:" + a.id + ")";
            b.assets = [a.id];
            b.alt = a.name;
            change(() => {
              if (!doc.assets.includes(a.id)) doc.assets.push(a.id);
              insert([b]);
            });
            d.close();
          }),
          btn("删除未引用资源", async () => {
            if (!confirm("删除此未引用资源？")) return;
            await api(articlePath(doc.id, "/assets/" + a.id), "DELETE", {});
            d.close();
            await resources();
          }),
        ),
      );
  }
  function bulk(kind) {
    const set = checked.size ? checked : new Set([selected]);
    const blocks = doc.blocks.filter((b) => set.has(b.id));
    if (kind === "paste") {
      if (!clipboard.length) throw Error("请先复制或剪切内容块");
      change(() => insert(clipboard));
      return;
    }
    if (!blocks.length) return;
    if (kind === "copy" || kind === "cut") clipboard = structuredClone(blocks);
    if (kind === "remove" || kind === "cut")
      change(() => {
        doc.blocks = doc.blocks.filter((b) => !set.has(b.id));
        for (const k of set) delete unfinished[k];
        selected = doc.blocks[0]?.id;
        checked.clear();
      });
    if (kind === "duplicate") change(() => insert(blocks));
  }
  async function historyDialog() {
    if (!rev) throw Error("当前文章还没有历史版本");
    const { items } = await api(articlePath(doc.id, "/versions"));
    const d = dialog(
      "发布历史",
      node(
        "div",
        { class: "stack" },
        items.length
          ? items.map((it) =>
              node(
                "div",
                { class: "listrow" },
                "v" + it.version + " · " + it.title,
                me.isAdmin ? btn("回滚到此版", async () => {
                  if (!confirm("将此历史版本重新设为发布内容？")) return;
                  await save();
                  const result = await api(articlePath(doc.id, "/rollback"), "POST", {
                    baseRevision: rev,
                    version: it.version,
                  });
                  rev = result.revision;
                  d.close();
                  navigate(route("edit", doc.id), true);
                }) : null,
              ),
            )
          : node("p", {}, "还没有发布版本。"),
      ),
    );
  }
  async function draftHistory() {
    if (!rev) throw Error("当前草稿没有已保存的修订");
    const { items } = await api(articlePath(doc.id, "/drafts"));
    const d = dialog(
      "草稿修订",
      node(
        "div",
        { class: "stack" },
        items.map((it) =>
          node(
            "div",
            { class: "listrow" },
            "修订 " + it.revision + " · " + it.title,
            btn("恢复到编辑器", async () => {
              const past = await api(articlePath(doc.id, "/drafts/" + it.revision));
              change(() => {
                doc = structuredClone(past.document);
                title.value = doc.title;
                selected = doc.blocks[0]?.id;
                unfinished = {};
              });
              d.close();
              toast("已恢复到草稿");
            }),
          ),
        ),
      ),
    );
  }
  async function publish() {
    await save();
    if (!rev || synced !== serial || conflict) throw Error("发布前请先解决草稿问题并保存。");
    const live = await api(articlePath(doc.id, "/draft"));
    if (live.revision !== rev) throw Error("草稿已在其他设备更新，请载入最新修订。");
    const scope = select(
        [
          ["class", "当前班级"],
          ["self", "仅自己"],
          ["members", "指定成员"],
          ["site", "全站已登录用户"],
          ["public", "可撤销公开链接"],
        ],
        live.scope || "class",
      ),
      members = formText((live.members || []).join(", "), "成员编号，以逗号分隔");
    const current = me.scheduleEnabled ? (await api(articlePath(doc.id, "/schedule"))).scheduled : null;
    const pending = current?.state === "pending";
    const localTime = (at) => new Date(at).toLocaleString("zh-CN", { hour12: false });
    const explain = node("p", { role: "status" });
    const timing = select([
      ["now", "立即发布"],
      ["later", "定时发布"],
    ]);
    const when = node("input", { type: "datetime-local", step: "1" });
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const dateField = field("发布时间（" + zone + "）", when);
    const memberField = field("指定成员", members);
    const updateScope = () => {
      memberField.hidden = scope.value !== "members";
    };
    scope.onchange = updateScope;
    updateScope();
    let lastRequest;
    const confirmButton = btn(
      "确认发布",
      async () => {
        const later = me.scheduleEnabled && timing.value === "later";
        const date = new Date(when.value);
        if (later && (!when.value || !Number.isFinite(date.getTime()) || date.getTime() <= Date.now())) {
          explain.textContent = "请选择未来的本地日期和时间。";
          when.focus();
          return;
        }
        const body = {
          baseRevision: live.revision,
          scope: scope.value,
          members: scope.value === "members" ? members.value.split(/[,，\s]+/).filter(Boolean) : [],
          ...(later ? { publishAt: date.toISOString() } : {}),
        };
        const action = later ? "/schedule" : "/publish";
        const fingerprint = action + JSON.stringify(body);
        if (lastRequest?.fingerprint !== fingerprint) lastRequest = { fingerprint, key: id() };
        confirmButton.disabled = true;
        try {
          const result = await api(articlePath(doc.id, action), "POST", body, { key: lastRequest.key });
          rev = result.revision;
          version = result.version;
          status = result.status;
          d.close();
          if (later) {
            updateStatus();
            toast("已安排在 " + localTime(result.scheduled.publishAt) + " 发布");
          } else {
            toast("已发布第 " + version + " 版");
            navigate(route("read", doc.id, result.share || ""));
          }
        } catch (err) {
          explain.textContent = err.message;
        } finally {
          confirmButton.disabled = false;
        }
      },
      "primary",
    );
    const dateMode = () => {
      const later = timing.value === "later";
      dateField.hidden = !later;
      confirmButton.textContent = later ? "确认定时发布" : "确认发布";
      explain.textContent = later ? "将发布当前已保存的修订。再次修改草稿会取消本次安排。" : "";
    };
    timing.onchange = dateMode;
    dateMode();
    const d = dialog("发布设置");
    if (pending) {
      const cancelKey = id();
      const cancel = btn("取消定时发布", async () => {
        cancel.disabled = true;
        try {
          const result = await api(
            articlePath(doc.id, "/schedule/cancel"),
            "POST",
            {
              baseRevision: live.revision,
              scheduleId: current.id,
            },
            { key: cancelKey },
          );
          rev = result.revision;
          status = result.status;
          updateStatus();
          d.close();
          toast("已取消定时发布");
        } catch (err) {
          explain.textContent = err.message;
        } finally {
          cancel.disabled = false;
        }
      });
      d.append(node("p", {}, "已安排在 " + localTime(current.publishAt) + " 发布。"), explain, cancel);
      return;
    }
    d.append(field("可见范围", scope), memberField);
    if (me.scheduleEnabled) d.append(field("发布方式", timing), dateField);
    d.append(explain, confirmButton);
  }
  async function submitForReview() {
    await save();
    if (!rev || synced !== serial || conflict) throw Error("请先保存草稿并解决版本冲突。");
    const result = await api(articlePath(doc.id, "/review"), "POST", { baseRevision: rev });
    rev = result.revision;
    status = result.status;
    layout();
    toast("已提交管理员审核");
  }
  function assistantDialog() {
    const instruction = node("textarea", {
      rows: 4,
      placeholder: "例如：为这段讲解增加一道带提示的自测题。",
    });
    const scope = select([
      ["article", "生成整篇草稿"],
      ["block", "生成或修改选中组件"],
    ]);
    const include = node("input", { type: "checkbox" }),
      consent = node("input", { type: "checkbox" });
    const answer = node("div", { class: "reading-text" }),
      state = node("p", { role: "status" });
    let proposal = null,
      dispose;
    const apply = btn(
      "应用到当前草稿",
      () => {
        if (!proposal) return;
        change(() => {
          if (scope.value === "block") {
            const b = proposal.block || proposal.document.blocks[0];
            const pos = doc.blocks.findIndex((x) => x.id === selected);
            if (pos >= 0) doc.blocks.splice(pos, 1, { ...b, id: selected });
            else insert([b]);
          } else {
            doc = { ...proposal.document, id: doc.id };
            title.value = doc.title;
            selected = doc.blocks[0]?.id;
          }
        });
        d.close();
      },
      "primary",
    );
    apply.disabled = true;
    const ask = btn("发送并预览", async () => {
      if (!consent.checked || !instruction.value.trim()) throw Error("请填写要求并确认本次发送。");
      ask.disabled = true;
      apply.disabled = true;
      [instruction, scope, include, consent].forEach((control) => (control.disabled = true));
      state.textContent = "正在等待已配置的 AI 服务…";
      try {
        const blockMode = scope.value === "block",
          b = current(),
          payload = { mode: scope.value, instruction: instruction.value.trim(), confirmExternal: true };
        if (blockMode && b) payload.componentType = b.type;
        if (include.checked) {
          if (blockMode && b) payload.block = structuredClone(b);
          else if (!blockMode) payload.document = structuredClone(doc);
        }
        proposal = await api("/ai/assist", "POST", payload);
        if (!d.open) return;
        dispose?.();
        dispose = render(answer, proposal.document, { eager: true });
        state.textContent = "请核对生成内容后决定是否应用。";
        apply.disabled = false;
      } catch (e) {
        state.textContent = e.message;
      } finally {
        ask.disabled = false;
        [instruction, scope, include, consent].forEach((control) => (control.disabled = false));
      }
    });
    for (const control of [instruction, scope, include, consent])
      control.oninput = () => {
        proposal = null;
        dispose?.();
        apply.disabled = true;
      };
    const d = dialog(
      "AI 辅助创作",
      field("输出范围", scope),
      field("创作要求", instruction),
      node("label", {}, include, " 附上当前正文或选中组件"),
      node("p", {}, "要求和勾选的内容将发送至管理员配置的 AI 服务。"),
      node("label", {}, consent, " 同意本次发送"),
      node("div", { class: "actions" }, ask, apply),
      state,
      answer,
    );
    d.addEventListener("close", () => dispose?.(), { once: true });
  }
  function source() {
    const t = node("textarea", {
      class: "source mono",
      "aria-label": "KMD 源码",
      value: raw ?? exportKmd(doc),
      spellcheck: "false",
    });
    const preview = node("div", { class: "preview reading-text" });
    const status = node("span", { class: "source-status" });
    const updateCount = () => {
      status.textContent = t.value.split("\n").length + " 行 · " + t.value.length + " 字符";
    };
    function refresh() {
      if (mode === "split" && rawValid) {
        if (previewCleanup) previewCleanup.update(doc);
        else previewCleanup = render(preview, doc, { live: true });
      } else {
        previewCleanup?.();
        previewCleanup = null;
      }
    }
    t.addEventListener("focus", remember);
    t.oninput = () => {
      raw = t.value;
      const ok = parseRaw();
      warning.textContent = ok ? "" : sourceError;
      updateCount();
      dirty();
      clearTimeout(previewTimer);
      previewTimer = setTimeout(refresh, 180);
    };
    updateCount();
    const head = node(
      "div",
      { class: "source-head" },
      node("div", { class: "source-title" }, icon("file"), node("b", {}, "KMD v1 源码")),
      status,
    );
    work.replaceChildren(
      node(
        "div",
        { class: "source-view" },
        head,
        mode === "split"
          ? node(
              "div",
              { class: "source-split" },
              node("div", { class: "source-pane source-code" }, t),
              node(
                "div",
                { class: "source-pane source-preview" },
                node("div", { class: "pane-label" }, "实时预览"),
                preview,
              ),
            )
          : node("div", { class: "source-pane source-code" }, t),
      ),
    );
    refresh();
  }
  function syncEditorTop() {
    requestAnimationFrame(() => {
      const headerH =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64;
      document.documentElement.style.setProperty(
        "--editor-top",
        Math.round(headerH + toolbar.offsetHeight + 16) + "px",
      );
    });
  }
  function layout() {
    clearBlocks();
    clearTimeout(previewTimer);
    previewCleanup?.();
    previewCleanup = null;
    const modes = select(
      [
        ["visual", "可视化编辑"],
        ["source", "KMD 源码"],
        ["split", "分栏实时预览"],
      ],
      mode,
    );
    modes.className = "mode-select";
    modes.setAttribute("aria-label", "编辑模式");
    modes.onchange = () => switchMode(modes.value);
    const more = node(
      "details",
      { class: "edit-more" },
      node("summary", {}, icon("more"), node("span", { class: "btn-label" }, "更多操作")),
      node(
        "div",
        { class: "panel stack more-menu" },
        btn("插入组件文件", () => importAt(false), "", "file"),
        btn("草稿修订", draftHistory, "", "clock"),
        btn("撤销", () => stepHistory(undo, redo), "", "undo"),
        btn("重做", () => stepHistory(redo, undo), "", "redo"),
        btn("大纲", () => {
          left = !left;
          layout();
        }, "", "panelLeft"),
        btn("属性", () => {
          right = !right;
          layout();
        }, "", "panelRight"),
        status !== "review"
          ? btn("提交审核", submitForReview, "", "check")
          : node("span", { class: "waiting" }, icon("clock"), "等待管理员审核"),
      ),
    );
    const toolgroup = (...children) => node("div", { class: "toolgroup" }, children);
    const saveButton = btn("保存草稿", () => save().catch(report), "save-action", "save");
    saveButton.title = "保存草稿（Ctrl+S）";
    const actionGroup = toolgroup(
      saveButton,
      me.isAdmin ? btn("发布", publish, "primary", "globe") : null,
      btn("发布历史", historyDialog, "", "clock"),
      more,
    );
    actionGroup.classList.add("action-group");
    more.addEventListener("toggle", () => {
      toolbar.classList.toggle("more-open", more.open);
      syncEditorTop();
    });
    toolbar.replaceChildren(
      ...[
        toolgroup(
          btn("草稿列表", () => navigate(route("studio")), "ghost", "arrowLeft"),
          node("label", { class: "mode-field" }, icon("layout"), modes),
        ),
        toolgroup(
          btn("导入文章", () => importAt(true), "", "upload"),
          btn("AI 提示词", () => promptDialog(), "", "sparkles"),
          btn(
            "多端预览",
            () => {
              if (parseRaw()) showPreview();
              else toast(sourceError);
            },
            "",
            "preview",
          ),
        ),
        node("span", { class: "toolbar-spacer" }),
        me.aiEnabled ? btn("AI 辅助创作", assistantDialog, "ai-action", "sparkles") : null,
        actionGroup,
      ].filter(Boolean),
    );
    side.hidden = !left;
    const showProps = right && doc.blocks.length > 0;
    props.hidden = !showProps;
    grid.className =
      "editor" +
      (left ? "" : " left-off") +
      (showProps ? "" : " right-off") +
      (showProps ? " props-open" : "");
    grid.dataset.mode = mode;
    if (left) sidebar();
    properties();
    if (mode === "visual") visual();
    else source();
    renderTitleMeta();
    updateStatus();
    syncEditorTop();
  }
  title.addEventListener("focus", remember);
  title.oninput = () => {
    doc.title = title.value;
    if (raw !== null && rawValid) {
      raw = null;
      layout();
    }
    dirty();
  };
  const retry = () => {
    if (!conflict) save().catch(report);
  };
  window.addEventListener("knowledge-online", retry);
  function guard(e) {
    if (serial !== synced) {
      e.preventDefault();
      e.returnValue = "";
    }
  }
  window.addEventListener("beforeunload", guard);
  const onResize = () => syncEditorTop();
  window.addEventListener("resize", onResize);
  function shortcuts(e) {
    if (e.isComposing || e.defaultPrevented) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && (e.key === "s" || e.key === "S")) {
      e.preventDefault();
      save().catch(report);
      return;
    }
    if (mod && e.key === "Enter") {
      e.preventDefault();
      publish().catch((err) => toast(err.message || String(err)));
      return;
    }
    if (
      e.altKey &&
      !mod &&
      mode === "visual" &&
      (e.key === "ArrowUp" || e.key === "ArrowDown") &&
      current()
    ) {
      e.preventDefault();
      move(selected, e.key === "ArrowUp" ? -1 : 1);
    }
  }
  window.addEventListener("keydown", shortcuts);
  layout();
  if (ctx.name === "import") importAt(true);
  if (recover) {
    warning.textContent = "已恢复本机草稿，保存时将核对服务器修订。";
  }
  function close() {
    closed = true;
    releaseWriter();
    clearBlocks();
    assets.dispose();
    previewCleanup?.();
    drawCleanup?.();
    clearTimeout(saveTimer);
    clearTimeout(previewTimer);
    window.removeEventListener("knowledge-online", retry);
    window.removeEventListener("beforeunload", guard);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("keydown", shortcuts);
  }
  close.beforeLeave = beforeLeave;
  close.url = () => editorURL;
  return close;
}
