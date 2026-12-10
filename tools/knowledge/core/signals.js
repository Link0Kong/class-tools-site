import { compileExpression, linkExpression, unqualifiedMathCall } from "./expression.js";

export const experimentTypes = new Set(["function", "geometry", "controls", "interactive"]);
const validKey = /^[A-Za-z][A-Za-z0-9_]{0,31}$/;
const reserved = new Set(["constructor", "prototype", "this", "true", "false", "null"]);
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

function fail(code, field, message, repair) {
  const error = new Error(message);
  error.diagnostic = { code, field, message, ...(repair && { repair }) };
  throw error;
}

// The wire document contains source. Only the compiler creates this local, JSON-serializable plan.
export function compileSignals(props) {
  const inputs = new Map();
  const derived = props.derived ?? {};
  const keys = Object.keys(derived).sort();
  function checkKey(key, field) {
    if (typeof key !== "string" || !validKey.test(key) || reserved.has(key))
      fail("signal.name", field, "请使用可引用的参数名");
  }
  for (const [i, control] of (props.controls ?? []).entries()) {
    const field = ["controls", i, "key"];
    checkKey(control.key, field);
    if (inputs.has(control.key)) fail("signal.duplicate", field, "控件参数重复：" + control.key);
    inputs.set(control.key, control.value);
  }
  for (const [name, value] of [["clock", props.clock?.min ?? 0], ["onSelect", ""]]) {
    const key = props[name]?.key;
    if (key === undefined) continue;
    checkKey(key, [name, "key"]);
    if (!inputs.has(key)) inputs.set(key, value);
  }
  for (const key of keys) {
    checkKey(key, ["derived", key]);
    if (inputs.has(key)) fail("signal.duplicate", ["derived", key], "派生量与输入重名：" + key);
  }
  const known = new Set([...inputs.keys(), ...keys, "e", "pi"]);
  function formula(source, field) {
    let term;
    try {
      term = compileExpression(source);
    } catch (error) {
      const after = unqualifiedMathCall(source);
      let repair;
      if (after !== undefined) {
        try {
          if (compileExpression(after).reads.every((key) => known.has(key))) repair = { before: source, after };
        } catch { /* Other errors require an author decision. */ }
      }
      fail("signal.expression", field, error.message, repair);
    }
    const missing = term.reads.filter((key) => !known.has(key));
    if (missing.length) fail("signal.undefined", field, "未声明参数：" + missing.join("、"));
    return term;
  }
  const nodes = new Map();
  const consumers = new Map(keys.map((key) => [key, []]));
  const remaining = new Map();
  const ready = [];
  for (const key of keys) {
    const term = formula(derived[key], ["derived", key]);
    const parents = term.reads.filter((ref) => consumers.has(ref));
    nodes.set(key, { key, ...term });
    remaining.set(key, parents.length);
    if (!parents.length) ready.push(key);
    for (const parent of parents) consumers.get(parent).push(key);
  }
  for (let i = 0; i < ready.length; i++) {
    for (const key of consumers.get(ready[i])) {
      const count = remaining.get(key) - 1;
      remaining.set(key, count);
      if (!count) ready.push(key);
    }
  }
  if (ready.length !== keys.length) {
    let key = keys.find((name) => remaining.get(name) > 0);
    const trail = new Map();
    while (!trail.has(key)) {
      trail.set(key, trail.size);
      key = nodes.get(key).reads.find((ref) => remaining.get(ref) > 0);
    }
    const cycle = [...trail.keys()].slice(trail.get(key)).concat(key);
    fail("signal.cycle", ["derived", key], "派生量循环引用：" + cycle.join(" → "));
  }
  return {
    irVersion: 1,
    inputs: Array.from(inputs, ([key, value]) => ({ key, value })),
    derived: ready.map((key) => nodes.get(key)),
    outputs: (props.outputs ?? []).map((o, i) => ({ label: o.label, ...formula(o.expr, ["outputs", i, "expr"]) })),
  };
}

// Each mount owns its cache. Publish the next snapshot only after all expressions succeed.
export function createSignalRuntime(plan) {
  if (plan.irVersion !== 1) throw Error("不支持的实验中间表示版本");
  const bind = (term) => ({ ...term, run: linkExpression(term.tree) });
  const derived = plan.derived.map(bind), outputs = plan.outputs.map(bind);
  let previous, previousOutputs;
  return (input = {}) => {
    const values = Object.assign(Object.create(null), previous);
    const dirty = new Set();
    const evaluated = [], changedOutputs = [];
    const results = previousOutputs ? previousOutputs.slice() : [];
    for (const { key, value } of plan.inputs) {
      let next = own(input, key) ? input[key] : value;
      if (next && typeof next === "object" && next !== previous?.[key]) {
        const json = JSON.stringify(next);
        next = previous && json === JSON.stringify(previous[key]) ? previous[key] :
          JSON.parse(json, (_, item) => item && typeof item === "object" ? Object.freeze(item) : item);
      }
      if (!previous || !Object.is(next, previous[key])) dirty.add(key);
      values[key] = next;
    }
    const needed = (term) => !previous || term.reads.some((key) => dirty.has(key));
    for (const term of derived) {
      if (!needed(term)) continue;
      const value = term.run(values);
      evaluated.push(term.key);
      if (!previous || !Object.is(value, previous[term.key])) dirty.add(term.key);
      values[term.key] = value;
    }
    outputs.forEach((term, i) => {
      if (!needed(term)) return;
      const value = term.run(values);
      if (!previous || !Object.is(value, results[i])) changedOutputs.push(i);
      results[i] = value;
    });
    previous = Object.freeze(values);
    previousOutputs = Object.freeze(results);
    return { values, outputs: results, evaluated, changedOutputs };
  };
}

export function formatSignal(value) {
  if (typeof value !== "number") return String(value);
  return Number.isFinite(value) ? String(Number(value.toPrecision(7))) : "无定义";
}

// Readers keep one props object per decoded block; editors replace it when committing a source edit.
const readerPrograms = new WeakMap();
export function readSignals(props, inputs, owner = props) {
  let session = readerPrograms.get(owner);
  if (session?.props !== props) {
    session = { props, update: createSignalRuntime(compileSignals(props)) };
    readerPrograms.set(owner, session);
  }
  return session.update(inputs);
}
