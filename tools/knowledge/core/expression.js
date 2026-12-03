import { jsep } from "./vendor/text.js";
jsep.addBinaryOp("^", 11, true);
const math = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  atan2: Math.atan2,
  sqrt: Math.sqrt,
  abs: Math.abs,
  min: Math.min,
  max: Math.max,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil,
  exp: Math.exp,
  log: Math.log,
  pow: Math.pow,
};
const binary = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => a / b,
  "%": (a, b) => a % b,
  "^": (a, b) => a ** b,
  "**": (a, b) => a ** b,
  "<": (a, b) => a < b,
  ">": (a, b) => a > b,
  "<=": (a, b) => a <= b,
  ">=": (a, b) => a >= b,
  "==": (a, b) => a === b,
  "!=": (a, b) => a !== b,
  "===": (a, b) => a === b,
  "!==": (a, b) => a !== b,
};
const unary = { "-": (a) => -a, "+": (a) => +a, "!": (a) => !a };
export function expression(source) {
  if (typeof source === "number" || typeof source === "boolean") return () => source;
  if (typeof source !== "string" || source.length > 512) throw Error("表达式最多 512 字符");
  let count = 0;
  function compile(n, depth) {
    if (depth > 24 || ++count > 128) throw Error("表达式过于复杂");
    const child = (v) => compile(v, depth + 1);
    switch (n.type) {
      case "Literal":
        if (typeof n.value === "object") break;
        return () => n.value;
      case "Identifier":
        return (s) => {
          if (Object.hasOwn(s, n.name)) return s[n.name];
          if (n.name === "pi") return Math.PI;
          if (n.name === "e") return Math.E;
          throw Error("未定义参数 " + n.name);
        };
      case "UnaryExpression": {
        if (!Object.hasOwn(unary, n.operator)) break;
        const a = child(n.argument);
        return (s) => unary[n.operator](a(s));
      }
      case "BinaryExpression": {
        const a = child(n.left),
          b = child(n.right);
        if (n.operator === "&&") return (s) => a(s) && b(s);
        if (n.operator === "||") return (s) => a(s) || b(s);
        if (!Object.hasOwn(binary, n.operator)) break;
        return (s) => {
          const v = binary[n.operator](a(s), b(s));
          if (typeof v === "string" && v.length > 2048) throw Error("表达式结果过长");
          return v;
        };
      }
      case "ConditionalExpression": {
        const cond = child(n.test),
          a = child(n.consequent),
          b = child(n.alternate);
        return (s) => (cond(s) ? a(s) : b(s));
      }
      case "CallExpression": {
        if (n.callee.type !== "Identifier" || !Object.hasOwn(math, n.callee.name) || n.arguments.length > 8)
          break;
        const args = n.arguments.map(child);
        return (s) => math[n.callee.name](...args.map((a) => a(s)));
      }
    }
    throw Error("不支持的表达式运算");
  }
  return compile(jsep(source), 0);
}
