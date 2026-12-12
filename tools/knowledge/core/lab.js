// The link is public input, never a source of formulas, labels, field names or permissions.
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const validId = /^[a-zA-Z0-9_-]{1,100}$/;
const kinds = ["function", "geometry", "controls", "interactive"];
export const labFormats = ["html", "pdf", "pages", "png", "card", "qr"];

export function timeline(p) {
  const c = p.clock;
  if (!c?.key) return null;
  const min = c.min ?? 0, { max, step, key } = c;
  if (![min,max,step].every(Number.isFinite) || max <= min || step <= 0) return null;
  return { min, max, step, key, ms: Math.max(40, Math.min(3000, Number(c.ms) || 100)) };
}

export function tick(t, value, by = 1) {
  const next = Number(value) + t.step * by;
  return Math.min(t.max, Math.max(t.min, Number(next.toPrecision(13))));
}

function specs(b) {
  const p = b.props, clock = timeline(p);
  const list = (p.controls || []).filter(c =>
    ["number","range","switch","select","radio","segment","multi"].includes(c.kind));
  if (clock && !list.some(c => c.key === clock.key))
    list.push({ ...clock, kind: "range", value: clock.min });
  return list;
}

export function shareable(b) {
  return b?.version === 1 && kinds.includes(b.type) && specs(b).length > 0;
}

// Sort object keys for parity across platform JSON serializers. This identifies a
// definition across revisions, not a signature. Revalidate every value independently.
function canonical(obj) {
  if (Array.isArray(obj)) return "[" + obj.map(canonical).join(",") + "]";
  if (!obj || typeof obj !== "object") return JSON.stringify(obj);
  return "{" + Object.keys(obj).sort().map(k => JSON.stringify(k)+":"+canonical(obj[k])).join(",") + "}";
}
function fingerprint(b) {
  const s = canonical([b.type, b.version, b.props]);
  let a = 2166136261, h = 5381;
  for (let i=0; i<s.length; i++) {
    const code = s.charCodeAt(i);
    a ^= code;
    a = (a + (a<<1) + (a<<4) + (a<<7) + (a<<8) + (a<<24)) >>> 0;
    h = ((h * 33) ^ code) >>> 0;
  }
  return a.toString(36) + "." + h.toString(36);
}

// Only ASCII IDs, numbers, flags and option indices cross the link.
function pack(s) {
  let bits = 0, n = 0, out = "";
  for (let i=0; i<s.length; i++) {
    bits = (bits<<8) | s.charCodeAt(i);
    n += 8;
    while (n >= 6) out += alphabet[(bits >> (n-=6)) & 63];
  }
  return n ? out + alphabet[(bits << (6-n)) & 63] : out;
}
function unpack(s) {
  if (typeof s !== "string" || !/^[\w-]{1,16384}$/.test(s)) throw Error();
  let bits = 0, n = 0, out = "";
  for (let i=0; i<s.length; i++) {
    bits = (bits<<6) | alphabet.indexOf(s[i]);
    n += 6;
    if (n >= 8) out += String.fromCharCode((bits >> (n-=8)) & 255);
  }
  if (pack(out) !== s) throw Error();
  return JSON.parse(out);
}
function convert(c, raw, decode) {
  const bad = () => { throw Error("请检查实验参数「"+ (c.label || c.key) +"」"); };
  if (c.kind === "switch") {
    if (typeof raw === "boolean") return raw;
    if (!decode && (raw === "true" || raw === "false")) return raw === "true";
    return bad();
  }
  if (["range","number"].includes(c.kind)) {
    const v = !decode && typeof raw === "string" && raw.trim() ? Number(raw) : raw;
    if (!Number.isFinite(v) || v < (c.min ?? -1e12) || v > (c.max ?? 1e12)) return bad();
    return v;
  }
  const options = (c.options || []).map(o => String(o.label ?? o));
  const item = v => {
    const index = decode ? v : options.indexOf(v);
    if (!Number.isInteger(index) || index < 0 || index >= options.length) return bad();
    return decode ? options[index] : index;
  };
  if (c.kind !== "multi") return item(raw);
  if (!Array.isArray(raw) || raw.length > options.length || new Set(raw).size !== raw.length) return bad();
  return raw.map(item);
}
export function encodeLab(article, version, block, values = {}) {
  if (!validId.test(article) || !validId.test(block.id) || !shareable(block) || !Number.isInteger(version)) throw Error("实验不可分享");
  const list = specs(block).map(c => convert(c, values[c.key] ?? c.value, false));
  return pack(JSON.stringify([1,article,version,block.id,fingerprint(block),list]));
}
export function restoreLab(token, article, blocks) {
  if (!token) return null;
  let id = "";
  try {
    const data = unpack(token);
    if (!Array.isArray(data) || data.length !== 6 || data[0] !== 1 || data[1] !== article ||
        !Number.isInteger(data[2]) || data[2] <= 0 || typeof data[3] !== "string" || !validId.test(data[3])) throw Error();
    const block = blocks.find(b => b.id === data[3]);
    if (!shareable(block)) throw Error();
    id = block.id;
    const fields = specs(block), list = data[5];
    if (data[4] !== fingerprint(block) || !Array.isArray(list) || fields.length !== list.length) throw Error();
    const values = Object.create(null);
    fields.forEach((c,i) => { values[c.key] = convert(c,list[i],true); });
    // Round-trip prevents arbitrary text and non-canonical encodings entering QR codes.
    if (encodeLab(article,data[2],block,values) !== token) throw Error();
    return { id, values };
  } catch {
    return { id, error:"实验已更新或参数无效，已使用当前课程原例。" };
  }
}
export function withLab(url, token) {
  const link = url + (token ? "&lab=" + token : "");
  if (link.length > 1200) throw Error("链接过长，请改用离线 HTML 或选择课程原例。");
  return link;
}

// Only animate an unambiguous permutation. Duplicate values have no stable identity.
export function motion(previous, next, elapsed, reduced=false) {
  if (!previous || !next || previous.length !== next.length || next.length > 48) return [];
  const unique = new Set(previous).size === previous.length && new Set(next).size === next.length;
  const swap = unique && next.every(v => previous.includes(v));
  return next.map((v,i) => ({
    changed: previous[i] !== v,
    from: !reduced && elapsed >= 180 && swap ? previous.indexOf(v) : i,
    duration: reduced || elapsed < 120 ? 0 : Math.min(390, Math.round(elapsed * .55)),
  }));
}
