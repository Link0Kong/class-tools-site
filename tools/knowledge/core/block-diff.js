const layouts = new Set(["columns", "tabs", "collapse", "cards", "comparison", "callout"]);

// Compare JSON values exactly, including unknown fields. Object member order has no meaning.
function signature(value) {
  return JSON.stringify(value, (_, item) =>
    item && typeof item === "object" && !Array.isArray(item)
      ? Object.fromEntries(Object.keys(item).sort().map((k) => [k, item[k]])) : item);
}

export function indexBlocks(doc) {
  const nodes = new Map();
  let valid = true;
  function visit(blocks, parent, slot, root, depth) {
    if (depth > 8 || !Array.isArray(blocks)) { valid = false; return; }
    for (const [index, block] of blocks.entries()) {
      if (!block || typeof block.id !== "string" || !block.id || nodes.has(block.id) || nodes.size >= 512) {
        valid = false;
        return;
      }
      const id = block.id;
      const nested = block.version === 1 && layouts.has(block.type) && Array.isArray(block.props?.items);
      const items = nested ? block.props.items : [];
      const own = nested ? { ...block, props: { ...block.props,
        items: items.map((item) => { const { blocks, ...header } = item ?? {}; return header; }) } } : block;
      nodes.set(id, { parent, slot, root: root ?? id, index, type: block.type, version: block.version, content: signature(own) });
      items.forEach((item, i) => visit(item?.blocks, id, i, root ?? id, depth + 1));
    }
  }
  visit(doc.blocks, null, 0, null, 0);
  const context = signature([doc.id, doc.protocolVersion, doc.minRendererVersion ?? 1, doc.assets ?? [], doc.exchangeAssets ?? []]);
  return { nodes, context, valid, revision: doc.releaseVersion ?? 0 };
}

export function diffBlocks(before, after) {
  const reset = !before.valid || !after.valid || before.context !== after.context;
  const operations = [], redraw = new Set();
  function change(kind, id, old, next) {
    const position = (n) => n && { parent: n.parent, slot: n.slot, index: n.index };
    operations.push({ kind, id, from: position(old), to: position(next) });
    if (old?.parent != null) redraw.add(old.root);
    if (next && (next.parent != null || kind === "update" || kind === "replace")) redraw.add(next.root);
  }
  if (!reset) {
    const lastSeen = new Map();
    for (const [id, old] of before.nodes) if (!after.nodes.has(id)) change("remove", id, old, null);
    for (const [id, next] of after.nodes) {
      const old = before.nodes.get(id);
      if (!old) { change("insert", id, null, next); continue; }
      if (old.parent !== next.parent || old.slot !== next.slot) change("move", id, old, next);
      else {
        const group = JSON.stringify([next.parent, next.slot]);
        const previous = lastSeen.get(group) ?? -1;
        if (old.index < previous) change("move", id, old, next);
        else lastSeen.set(group, old.index);
      }
      if (old.content !== next.content)
        change(old.type === next.type && old.version === next.version ? "update" : "replace", id, old, next);
    }
  }
  return { reset, fromVersion: before.revision, toVersion: after.revision, operations, redraw };
}
