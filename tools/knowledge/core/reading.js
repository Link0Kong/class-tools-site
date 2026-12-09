import { el, button, figure, safeMarkdown } from "./surface.js";
import { md } from "./vendor/text.js";
const mathModule = () => import("./vendor/katex.js");
function mathCss() {
  if (document.querySelector("link[data-ks-math]")) return;
  const link = el("link");
  link.rel = "stylesheet";
  link.href = new URL("./vendor/katex.css", import.meta.url);
  link.dataset.ksMath = "";
  document.head.append(link);
}
export async function formula(host, text, display, scope) {
  mathCss();
  const { default: katex } = await mathModule();
  if (scope.closed) return;
  katex.render(String(text).slice(0, 8000), host, {
    displayMode: display,
    throwOnError: true,
    trust: false,
    strict: "warn",
    maxSize: 16,
    maxExpand: 256,
    output: "htmlAndMathml",
  });
}
export async function code(host, p, scope) {
  const pre = el("pre", undefined, "ks-code"),
    code = el("code");
  pre.append(code);
  const tools = el("div", undefined, "ks-code-tools");
  const preview = el("div", undefined, "ks-code-preview");
  preview.hidden = true;
  const output = el("pre", undefined, "ks-code-output");
  let frame = null,
    frameTimer = 0,
    frameListener = null;
  function closePreview() {
    clearTimeout(frameTimer);
    frameTimer = 0;
    if (frameListener) window.removeEventListener("message", frameListener);
    frameListener = null;
    if (frame) frame.remove();
    frame = null;
    preview.hidden = true;
    preview.replaceChildren();
  }
  function renderPreview(renderOnly) {
    closePreview();
    preview.hidden = false;
    if (renderOnly) {
      const box = el("div", undefined, "ks-code-rendered");
      box.append(safeMarkdown(String(p.source ?? "")));
      preview.append(box);
      preview.dataset.kind = "render";
      return;
    }
    preview.dataset.kind = "run";
    output.textContent = "运行中…";
    preview.append(output);
    const runner = document.createElement("iframe");
    runner.className = "ks-code-runner";
    runner.title = "JavaScript 执行预览";
    runner.setAttribute("sandbox", "allow-scripts");
    runner.setAttribute("aria-hidden", "true");
    runner.src = "./code-preview.html";
    const id = crypto.randomUUID();
    const finish = (text) => {
      clearTimeout(frameTimer);
      frameTimer = 0;
      output.textContent = text;
    };
    frameListener = (event) => {
      const data = event.data;
      if (event.source !== runner.contentWindow || !data || data.source !== "ct-code-preview") return;
      if (data.id !== id) return;
      if (data.type === "runtime-error") {
        finish("运行错误：" + (data.error || "未知错误"));
        return;
      }
      if (data.type !== "result") return;
      const logs = Array.isArray(data.logs) ? data.logs : [];
      finish(
        data.ok
          ? logs.length
            ? logs.join("\n")
            : "执行完成（无输出）"
          : "运行错误：" + (data.error || "未知错误") + (logs.length ? "\n" + logs.join("\n") : ""),
      );
    };
    window.addEventListener("message", frameListener);
    runner.addEventListener("load", () => {
      runner.contentWindow?.postMessage({ source: "ct-code-host", type: "run", id, code: p.source }, "*");
    });
    frameTimer = setTimeout(() => {
      finish("执行超时。请检查是否存在无限循环。");
      runner.remove();
      if (frame === runner) frame = null;
    }, 2500);
    preview.append(runner);
    frame = runner;
  }
  const copy = button("复制代码", async (e) => {
    try {
      await navigator.clipboard.writeText(p.source);
      e.target.textContent = "已复制";
    } catch {
      e.target.textContent = "请选中代码复制";
    }
  });
  tools.append(copy);
  const language = String(p.language || "").replace(/^\./, "").toLowerCase();
  if (location.protocol !== "file:" && ["js", "javascript", "mjs"].includes(language))
    tools.append(button("运行预览", () => renderPreview(false), "", "play"));
  else if (location.protocol !== "file:" && ["html", "svg"].includes(language))
    tools.append(button("渲染预览", () => renderPreview(true), "", "preview"));
  scope.add(closePreview);
  host.append(tools, pre, preview);
  const { default: hljs } = await import("./vendor/highlight.js");
  if (scope.closed) return;
  const lang = typeof p.language === "string" && hljs.getLanguage(p.language) ? p.language : null;
  for (const [i, line] of String(p.source ?? "")
    .split("\n")
    .slice(0, 2048)
    .entries()) {
    const row = el("span", undefined, "ks-code-line");
    row.dataset.line = i + 1;
    if (lang) row.append(safeMarkdown(hljs.highlight(line, { language: lang, ignoreIllegals: true }).value));
    else row.textContent = line;
    code.append(row);
  }
}
md.renderer.rules.image = (tokens, i) => {
  const tok = tokens[i],
    url = tok.attrGet("src") ?? "",
    alt = md.utils.escapeHtml(tok.content ?? "");
  return /^asset:[a-zA-Z0-9_-]{1,128}$/.test(url)
    ? '<span class="ks-asset">' + url.slice(6) + "|" + alt + "</span>"
    : "<span>" + alt + "（图片需导入资源库）</span>";
};
let markdownInstance = 0;
export async function markdown(host, source, scope, options) {
  host.append(safeMarkdown(md.render(source ?? "")));
  const footnotes = new Map(),
    prefix = "ks-note-" + ++markdownInstance + "-";
  for (const n of host.querySelectorAll("[id]")) {
    const previous = n.id;
    n.id = prefix + previous;
    footnotes.set(previous, n);
  }
  host.querySelectorAll("a").forEach((a) => {
    const href = a.getAttribute("href") ?? "";
    if (href.startsWith("#")) {
      let fragment = href.slice(1);
      try {
        fragment = decodeURIComponent(fragment);
      } catch {
        /* Keep malformed fragments inert. */
      }
      const local = footnotes.get("user-content-" + fragment);
      if (local) a.setAttribute("href", "#" + local.id);
      a.addEventListener("click", (event) => {
        event.preventDefault();
        if (local) focusTarget(local);
        else if (!options.followHeading?.(fragment)) {
          let message = host.querySelector(".ks-link-status");
          if (!message) {
            message = el("output", undefined, "ks-link-status");
            message.setAttribute("role", "status");
            host.append(message);
          }
          message.textContent = "未找到该文内位置。";
        }
      });
    } else if (/^https?:\/\//i.test(href)) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    } else {
      a.removeAttribute("href");
    }
  });
  const jobs = [];
  for (const n of host.querySelectorAll(".ks-math-inline"))
    jobs.push(
      formula(n, n.textContent, n.dataset.display === "1", scope).catch((e) => {
        n.title = e.message;
      }),
    );
  for (const n of host.querySelectorAll(".ks-asset"))
    jobs.push(
      (async () => {
        const raw = n.textContent,
          split = raw.indexOf("|"),
          id = raw.slice(0, split),
          alt = raw.slice(split + 1),
          url = await options.resolveAsset?.(id);
        if (scope.closed) return;
        if (typeof url !== "string" || !url.startsWith("blob:")) {
          n.textContent = alt + "（资源不可用）";
          return;
        }
        const image = el("img");
        image.alt = alt;
        image.src = url;
        image.loading = "lazy";
        image.className = "ks-image";
        image.tabIndex = 0;
        const zoom = () => image.classList.toggle("ks-expanded");
        image.onclick = zoom;
        image.onkeydown = (e) => {
          if (e.key === "Enter") zoom();
        };
        n.replaceWith(image);
      })().catch(() => (n.textContent = "图片资源不可用")),
    );
  for (const pre of [...host.querySelectorAll("pre")]) {
    const c = pre.firstElementChild;
    if (!c) continue;
    const wrap = el("div");
    pre.replaceWith(wrap);
    jobs.push(
      code(
        wrap,
        { source: c.textContent.replace(/\n$/, ""), language: c.className.replace(/^language-/, "") },
        scope,
      ),
    );
  }
  await Promise.all(jobs);
}
export function focusTarget(element) {
  if (!element?.isConnected) return false;
  if (!element.matches("a[href],button,summary,[tabindex]")) element.tabIndex = -1;
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: "start", behavior: "instant" });
  return true;
}
export function markdownHeadings(source) {
  const tokens = md.parse(source ?? "", {}),
    result = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type !== "heading_open") continue;
    const inline = tokens[i + 1],
      title =
        (inline.children || [])
          .map((t) => t.content || "")
          .join("")
          .trim() || inline.content.trim();
    result.push({ title, level: Number(tokens[i].tag.slice(1)) });
  }
  return result;
}
export function quiz(host, p) {
  let solved = 0;
  const progress = el("output");
  host.append(progress);
  const items = p.questions.slice(0, 32);
  function count() {
    progress.textContent = "已答对 " + solved + " / " + items.length;
  }
  for (const [i, q] of items.entries()) {
    const field = el("fieldset"),
      title = el("legend", i + 1 + ". " + q.prompt);
    field.append(title);
    if (q.svg) figure(field, q.svg, q.prompt);
    const answer = el("output"),
      hint = el("p"),
      form = el("div", undefined, "ks-choice"),
      actions = el("div", undefined, "ks-toolbar"),
      name = crypto.randomUUID();
    let correct = false,
      seen = 0;
    const inputs = [];
    if (q.kind === "text") {
      const input = el("input");
      input.type = "text";
      input.setAttribute("aria-label", q.prompt);
      form.append(input);
      inputs.push(input);
    } else
      for (const value of q.choices ?? ["正确", "错误"]) {
        const label = el("label"),
          input = el("input");
        input.type = q.kind === "multiple" ? "checkbox" : "radio";
        input.name = name;
        input.value = value;
        inputs.push(input);
        label.append(input, document.createTextNode(value));
        form.append(label);
      }
    const normalized = (v) => String(v).trim().normalize("NFKC").toLocaleLowerCase();
    const expected = Array.isArray(q.answer)
      ? q.answer.map(normalized).sort()
      : [
          normalized(
            q.kind === "boolean" && typeof q.answer === "boolean" ? (q.answer ? "正确" : "错误") : q.answer,
          ),
        ];
    const grade = () => {
      const selected =
        q.kind === "text"
          ? [normalized(inputs[0].value)]
          : inputs
              .filter((x) => x.checked)
              .map((x) => normalized(x.value))
              .sort();
      const ok = JSON.stringify(selected) === JSON.stringify(expected);
      if (ok !== correct) {
        solved += ok ? 1 : -1;
        correct = ok;
      }
      answer.textContent = (ok ? "答对了。" : "再想一想。") + (q.explanation ?? "");
      count();
    };
    actions.append(button("检查答案", grade));
    if (q.hints?.length)
      actions.append(
        button("提示", () => {
          seen = Math.min(seen + 1, q.hints.length);
          hint.textContent = q.hints.slice(0, seen).join(" · ");
        }),
      );
    actions.append(
      button("揭晓答案", () => {
        answer.textContent =
          "答案：" +
          (Array.isArray(q.answer) ? q.answer.join("、") : q.answer) +
          "。" +
          (q.explanation ?? "");
      }),
      button("重新作答", () => {
        if (correct) solved--;
        correct = false;
        seen = 0;
        for (const v of inputs) {
          v.checked = false;
          if (v.type === "text") v.value = "";
        }
        answer.textContent = hint.textContent = "";
        count();
      }),
    );
    answer.setAttribute("aria-live", "polite");
    field.append(form, actions, hint, answer);
    host.append(field);
  }
  count();
}
export async function sequence(host, p, scope, type) {
  if (!p.steps?.length) throw Error("至少需要一个演示步骤");
  const steps = p.steps.slice(0, 256),
    area = el("div"),
    tools = el("div", undefined, "ks-toolbar"),
    speed = el("select");
  speed.setAttribute("aria-label", "播放速度");
  for (const n of [0.5, 1, 2, 4]) {
    const o = el("option", n + "×");
    o.value = n;
    o.selected = n === 1;
    speed.append(o);
  }
  let i = 0,
    clock = 0;
  const play = button("播放", () => (clock ? stop() : start())),
    prev = button("上一步", () => show(i - 1)),
    next = button("下一步", () => show(i + 1));
  function stop() {
    clearInterval(clock);
    clock = 0;
    play.textContent = "播放";
  }
  function start() {
    if (i === steps.length - 1) show(0);
    play.textContent = "暂停";
    clock = setInterval(
      () => {
        if (i === steps.length - 1) stop();
        else show(i + 1);
      },
      900 / Number(speed.value),
    );
  }
  speed.onchange = () => {
    if (clock) {
      stop();
      start();
    }
  };
  tools.append(
    prev,
    next,
    play,
    speed,
    button("重置", () => {
      stop();
      show(0);
    }),
  );
  host.append(tools);
  let lines = [];
  if (p.source) {
    host.append(el("small", type === "code-trace" ? "模拟执行 · 按作者给定步骤回放" : "示意代码"));
    const box = el("div");
    host.append(box);
    await code(box, p, scope);
    lines = [...box.querySelectorAll(".ks-code-line")];
  }
  host.append(area);
  function show(index) {
    i = Math.min(steps.length - 1, Math.max(0, index));
    const s = steps[i];
    area.replaceChildren(el("h4", i + 1 + " / " + steps.length + " · " + s.title), el("p", s.text ?? ""));
    lines.forEach((l, j) => l.classList.toggle("ks-current-line", j + 1 === s.line));
    prev.disabled = i === 0;
    next.disabled = i === steps.length - 1;
    if (s.variables) {
      const dl = el("dl", undefined, "ks-outputs");
      for (const [k, v] of Object.entries(s.variables)) {
        dl.append(el("dt", k), el("dd", v));
      }
      area.append(dl);
    }
    const vals = s.bars ?? s.array;
    if (vals?.length) {
      const row = el("ol", undefined, s.bars ? "ks-bars" : "ks-array");
      const peak = Math.max(1, ...vals.map((v) => Number(v) || 0));
      for (const [j, v] of vals.entries()) {
        const cell = el("li", v);
        if (s.bars) cell.style.height = Math.max(18, ((Number(v) || 0) / peak) * 110) + "px";
        if (s.active?.includes(j)) {
          cell.classList.add("ks-active");
          cell.setAttribute("aria-label", "当前元素 " + v);
        }
        row.append(cell);
      }
      area.append(row);
    }
    if (s.svg) figure(area, s.svg, s.title);
  }
  const observer = new IntersectionObserver((e) => {
    if (!e[0].isIntersecting) stop();
  });
  observer.observe(host);
  scope.add(() => {
    stop();
    observer.disconnect();
  });
  show(0);
}
