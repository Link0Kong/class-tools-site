import { el, button } from "./surface.js";
import { learningState, learningChange, learningView, learningSummary } from "./learning-model.js";

export function learningReader(host, block, options, scope) {
  const { type, props: p } = block;
  let state = learningState(type, p);
  const box = el("div", undefined, "ks-learning");
  const heading = el("h3"),
    fields = el("div", undefined, "ks-learning-fields"),
    result = el("div"),
    actions = el("div", undefined, "ks-toolbar");
  result.setAttribute("aria-live", "polite");
  box.append(heading, fields, result, actions);
  host.append(box);
  function update(key, value) {
    state = learningChange(type, p, state, key, value);
    paint();
  }
  function paint() {
    const model = learningView(type, p, state);
    heading.textContent = model.title;
    const lines =
      options.staticLearning && ["flashcards", "branching", "order-practice"].includes(type)
        ? learningSummary(type, p)
        : model.lines;
    result.replaceChildren(...lines.map((t) => el("p", t)));
    for (const link of model.links) {
      const a = el("a", link.label);
      a.href = link.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      result.append(a, el("p", link.detail + (options.staticLearning ? " " + link.url : "")));
    }
    if (options.staticLearning) return;
    if (!fields.childElementCount)
      for (const spec of model.fields) {
        const label = el("label", spec.label),
          field = el(spec.options.length ? "select" : "input");
        if (spec.options.length) for (const choice of spec.options) field.append(el("option", choice));
        field.value = spec.value;
        field.addEventListener(spec.options.length ? "change" : "input", () => update(spec.key, field.value));
        label.append(field);
        fields.append(label);
      }
    const focus = actions.contains(document.activeElement) && document.activeElement.dataset.key;
    actions.replaceChildren(
      ...model.actions.map((a) => {
        const b = button(a.label, () => update(a.key));
        b.dataset.key = a.key;
        return b;
      }),
    );
    if (focus) [...actions.children].find((b) => b.dataset.key === focus)?.focus({ preventScroll: true });
  }
  paint();
  if (type !== "lab-notebook" || options.staticLearning || !options.notes) return;
  const notes = options.notes(block.id),
    input = el("textarea"),
    status = el("output");
  input.rows = 5;
  input.maxLength = 12000;
  input.setAttribute("aria-label", "我的实验记录");
  status.setAttribute("role", "status");
  let revision = 0,
    busy = false;
  const remote = el("pre"),
    reload = button("载入其他设备的版本", async () => {
      try {
        const row = await notes.get();
        if (scope.closed) return;
        revision = row.revision;
        // Keep the local draft available for an explicit merge.
        if (input.disabled) {
          input.value = row.text;
          input.disabled = save.disabled = false;
          status.textContent = "";
        } else {
          remote.textContent = row.text;
          status.textContent = "已载入另一版本，可对照合并后保存。";
        }
        reload.hidden = true;
      } catch (e) {
        status.textContent = e.message;
      }
    });
  reload.hidden = true;
  const save = button("保存我的记录", async () => {
    if (busy) return;
    busy = true;
    try {
      const row = await notes.save(input.value, revision);
      if (scope.closed) return;
      revision = row.revision;
      status.textContent = "已保存";
      remote.textContent = "";
      reload.hidden = true;
    } catch (e) {
      status.textContent = e.message;
      reload.hidden = e.status !== 409;
    } finally {
      busy = false;
    }
  });
  input.disabled = save.disabled = true;
  box.append(input, save, status, remote, reload);
  notes
    .get()
    .then((row) => {
      if (scope.closed) return;
      revision = row.revision;
      input.value = row.text;
      input.disabled = save.disabled = false;
    })
    .catch((e) => {
      if (!scope.closed) {
        status.textContent = e.message;
        reload.hidden = false;
      }
    });
}
