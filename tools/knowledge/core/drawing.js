import { el, button, sv, cleanSvg, serialize, safeColor, saveBlob } from "./surface.js";
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Math.max(-8192, Math.min(8192, Number(v))) : d);
const uid = () => crypto.randomUUID();
export function drawingSvg(p, select) {
  const width = Math.max(32, num(p.width, 640)),
    height = Math.max(32, num(p.height, 360));
  const svg = sv("svg", { viewBox: "0 0 " + width + " " + height, role: "img", "aria-label": "可编辑绘图" });
  if (p.background) svg.append(sv("rect", { width, height, fill: safeColor(p.background, "none") }));
  if (p.backdrop) {
    const bg = cleanSvg(p.backdrop);
    bg.setAttribute("width", width);
    bg.setAttribute("height", height);
    svg.append(bg);
  }
  const shapes = (p.shapes ?? []).slice(0, 256),
    byId = new Map(shapes.map((s) => [s.id, s]));
  for (const s of shapes) {
    let x = num(s.x),
      y = num(s.y),
      w = num(s.w, 80),
      h = num(s.h, 50);
    const line = s.kind === "line" || s.kind === "arrow";
    if (line && s.from && s.to) {
      const a = byId.get(s.from),
        b = byId.get(s.to);
      if (a && b) {
        x = a.x + a.w / 2;
        y = a.y + a.h / 2;
        w = b.x + b.w / 2 - x;
        h = b.y + b.h / 2 - y;
      }
    }
    const cx = x + w / 2,
      cy = y + h / 2,
      g = sv("g", { transform: "rotate(" + num(s.angle) + " " + cx + " " + cy + ")" });
    const style = {
      fill: safeColor(s.fill, "none"),
      stroke: safeColor(s.stroke, "#426799"),
      "stroke-width": 2,
    };
    let node;
    if (s.kind === "rect")
      node = sv("rect", {
        ...style,
        x: Math.min(x, x + w),
        y: Math.min(y, y + h),
        width: Math.abs(w),
        height: Math.abs(h),
        rx: 3,
      });
    else if (s.kind === "circle")
      node = sv("ellipse", { ...style, cx, cy, rx: Math.abs(w) / 2, ry: Math.abs(h) / 2 });
    else if (s.kind === "text") {
      node = sv("text", {
        x,
        y: y + 18,
        fill: safeColor(s.stroke, "currentColor"),
        "font-size": Math.max(10, Math.min(120, Math.abs(h))),
      });
      node.textContent = s.text ?? "";
    } else if (line) {
      node = sv("line", { ...style, x1: x, y1: y, x2: x + w, y2: y + h });
      if (s.kind === "arrow") {
        const a = Math.atan2(h, w);
        const pts = [
          [x + w, y + h],
          [x + w - 10 * Math.cos(a - 0.5), y + h - 10 * Math.sin(a - 0.5)],
          [x + w - 10 * Math.cos(a + 0.5), y + h - 10 * Math.sin(a + 0.5)],
        ];
        g.append(sv("polygon", { fill: style.stroke, points: pts.map((v) => v.join(",")).join(" ") }));
      }
    }
    if (!node) continue;
    g.append(node);
    if (select) {
      g.dataset.shape = s.id;
      g.style.cursor = "move";
      g.addEventListener("pointerdown", (e) => select(e, s));
    }
    svg.append(g);
  }
  return svg;
}
export function editDrawing(host, props, onChange) {
  let p = structuredClone(props),
    selected = new Set(),
    undo = [],
    redo = [],
    mode = "select",
    drag = null,
    svg,
    closed = false;
  const tools = el("div", undefined, "ks-toolbar"),
    area = el("div", undefined, "ks-drawing"),
    attrs = el("div", undefined, "ks-controls"),
    status = el("output");
  host.replaceChildren(tools, area, attrs, status);
  const remember = () => {
    undo.push(JSON.stringify(p));
    if (undo.length > 40) undo.shift();
    redo = [];
  };
  const changed = () => {
    if (!closed) onChange?.(structuredClone(p));
  };
  const selectedShapes = () => p.shapes.filter((s) => selected.has(s.id));
  const cmd = (label, fn) => tools.append(button(label, fn));
  function selection(id, multiple) {
    if (!multiple) selected.clear();
    const s = p.shapes.find((s) => s.id === id);
    const ids = s?.group ? p.shapes.filter((o) => o.group === s.group).map((o) => o.id) : [id];
    const drop = multiple && selected.has(id);
    for (const key of ids) {
      if (drop) selected.delete(key);
      else selected.add(key);
    }
  }
  function pt(e) {
    const v = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [Math.round(v.x), Math.round(v.y)];
  }
  function start(e, s) {
    if (mode !== "select") return;
    e.stopPropagation();
    const [x, y] = pt(e);
    if (!selected.has(s.id) || e.shiftKey) selection(s.id, e.shiftKey);
    remember();
    drag = { x, y, items: selectedShapes().map((s) => [s, s.x, s.y]) };
    area.setPointerCapture(e.pointerId);
    render();
  }
  function render() {
    svg = drawingSvg(p, start);
    svg.style.touchAction = "none";
    for (const n of svg.querySelectorAll("[data-shape]"))
      if (selected.has(n.dataset.shape)) n.classList.add("ks-selected");
    svg.onpointerdown = (e) => {
      if (mode === "select") {
        selected.clear();
        render();
        return;
      }
      if (p.shapes.length >= 256) return;
      const [x, y] = pt(e);
      remember();
      const s = {
        id: uid(),
        kind: mode,
        x,
        y,
        w: 80,
        h: mode === "text" ? 20 : 48,
        angle: 0,
        fill: "none",
        stroke: "#426799",
        text: mode === "text" ? "文字" : "",
      };
      p.shapes.push(s);
      selection(s.id, false);
      mode = "select";
      render();
      changed();
    };
    area.replaceChildren(svg);
    attrs.replaceChildren();
    const list = el("select");
    list.setAttribute("aria-label", "选择图元");
    const placeholder = el("option", "选择图元");
    placeholder.value = "";
    list.append(placeholder);
    for (const [i, s] of p.shapes.entries()) {
      const o = el("option", i + 1 + " · " + (s.text || s.kind));
      o.value = s.id;
      list.append(o);
    }
    list.value = [...selected][0] ?? "";
    list.onchange = () => {
      selection(list.value, false);
      render();
    };
    attrs.append(list);
    const s = selectedShapes()[0];
    if (s) {
      for (const [key, label, type] of [
        ["x", "横坐标", "number"],
        ["y", "纵坐标", "number"],
        ["w", "宽度", "number"],
        ["h", "高度", "number"],
        ["angle", "旋转角度", "number"],
        ["stroke", "线条颜色", "text"],
        ["fill", "填充颜色", "text"],
        ["text", "文字", "text"],
      ]) {
        const field = el("label", label),
          input = el("input");
        input.type = type;
        input.value = s[key] ?? "";
        input.onchange = () => {
          remember();
          for (const item of selectedShapes())
            item[key] = type === "number" ? num(input.value) : input.value.slice(0, 256);
          render();
          changed();
        };
        field.append(input);
        attrs.append(field);
      }
    }
    status.textContent =
      mode === "select"
        ? selected.size
          ? "已选 " + selected.size + " 个图元；Shift 可多选。"
          : "选择图元以调整位置或样式。"
        : "点按画布放置图元";
  }
  for (const [k, n] of Object.entries({
    select: "选择",
    rect: "矩形",
    circle: "椭圆",
    line: "直线",
    arrow: "箭头",
    text: "文字",
  }))
    cmd(n, () => {
      mode = k;
      render();
    });
  cmd("连接", () => {
    const a = selectedShapes();
    if (a.length !== 2) {
      status.textContent = "按 Shift 选择两个节点后连接。";
      return;
    }
    remember();
    p.shapes.unshift({
      id: uid(),
      kind: "arrow",
      x: 0,
      y: 0,
      w: 0,
      h: 0,
      from: a[0].id,
      to: a[1].id,
      stroke: "#426799",
    });
    render();
    changed();
  });
  cmd("左对齐", () => {
    const a = selectedShapes();
    if (a.length < 2) return;
    remember();
    const x = Math.min(...a.map((v) => v.x));
    a.forEach((v) => (v.x = x));
    render();
    changed();
  });
  cmd("组合", () => {
    const a = selectedShapes();
    if (a.length < 2) return;
    remember();
    const g = uid();
    a.forEach((s) => (s.group = g));
    render();
    changed();
  });
  cmd("取消组合", () => {
    remember();
    selectedShapes().forEach((s) => delete s.group);
    render();
    changed();
  });
  cmd("删除", () => {
    if (!selected.size) return;
    remember();
    p.shapes = p.shapes.filter((s) => !selected.has(s.id) && !selected.has(s.from) && !selected.has(s.to));
    selected.clear();
    render();
    changed();
  });
  function restore(src, dst) {
    if (!src.length) return;
    dst.push(JSON.stringify(p));
    p = JSON.parse(src.pop());
    selected.clear();
    render();
    changed();
  }
  cmd("撤销", () => restore(undo, redo));
  cmd("重做", () => restore(redo, undo));
  cmd("导出 SVG", () => saveBlob(serialize(drawingSvg(p)), "绘图.svg", "image/svg+xml"));
  const upload = el("input");
  upload.type = "file";
  upload.accept = "image/svg+xml,.svg";
  upload.setAttribute("aria-label", "导入 SVG 底图");
  upload.onchange = async () => {
    try {
      if (!upload.files[0] || upload.files[0].size > 65536) throw Error("SVG 文件最多 64 KiB");
      const safe = serialize(cleanSvg(await upload.files[0].text()));
      if (closed) return;
      remember();
      p.backdrop = safe;
      render();
      changed();
    } catch (e) {
      status.textContent = e.message;
    }
  };
  tools.append(upload);
  area.onpointermove = (e) => {
    if (!drag) return;
    const [x, y] = pt(e);
    for (const [s, px, py] of drag.items) {
      s.x = px + x - drag.x;
      s.y = py + y - drag.y;
    }
    render();
  };
  area.onpointerup = area.onpointercancel = () => {
    if (drag) {
      drag = null;
      changed();
    }
  };
  render();
  return () => {
    closed = true;
    area.onpointermove = area.onpointerup = area.onpointercancel = null;
    host.replaceChildren();
  };
}
