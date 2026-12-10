"""Static checks for KMD experiment signals. Never evaluate an author's expressions on the service."""

import math
import re
from graphlib import CycleError, TopologicalSorter


MATH_FUNCTIONS = frozenset("sin cos tan asin acos atan atan2 sqrt abs min max round floor ceil exp log pow".split())
_NAME = re.compile(r"[A-Za-z][A-Za-z0-9_]{0,31}\Z")
_RESERVED = {"constructor", "prototype", "this", "true", "false", "null"}
_NUMBER = r"(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?"
_TOKEN = re.compile(
    r"""(?P<string>'(?:\\[\s\S]|[^'\\])*'|"(?:\\[\s\S]|[^"\\])*")"""
    rf"|(?P<number>{_NUMBER})|(?P<name>(?:[^\W\d]|\$)[\w$]*)"
    r"|(?P<op>===|!==|==|!=|<=|>=|\*\*|&&|\|\||\?\.|[-+*/%^!?():,;<>])|(?P<space>[ \t\r\n]+)"
)
_PREC = {op: p for p, ops in enumerate(
    (("||",), ("&&",), ("==", "!=", "===", "!=="), ("<", "<=", ">", ">="),
     ("+", "-"), ("*", "/", "%"), ("^", "**")), 1) for op in ops}


def expression_reads(source):
    """Parse the allowlisted grammar, collecting both arms of a conditional and enforcing AST limits."""
    if not isinstance(source, str) or len(source.encode("utf-16-le")) > 1024:
        raise ValueError("表达式最多 512 字符")
    tokens, pos = [], 0
    while pos < len(source):
        match = _TOKEN.match(source, pos)
        if not match:
            raise ValueError("不支持的表达式运算")
        if match.lastgroup == "number" and re.match(r"[\w$.]", source[match.end():]):
            raise ValueError("数值字面量格式错误")
        if match.lastgroup != "space":
            tokens.append((match.lastgroup, match[0]))
        pos = match.end()
    tokens.append(("end", ""))
    index = 0

    def take(expected):
        nonlocal index
        if tokens[index][1] != expected:
            raise ValueError("表达式缺少 " + expected)
        index += 1

    def group():
        nonlocal index
        # jsep accepts separators around a single root/group expression.
        while tokens[index][1] in {",", ";"}:
            index += 1
        tree = parse()
        while tokens[index][1] in {",", ";"}:
            index += 1
        return tree

    def operand():
        nonlocal index
        kind, value = tokens[index]
        if kind == "end":
            raise ValueError("表达式缺少参数")
        index += 1
        if value in {"!", "+", "-"}:
            return ("operation", operand())
        if value == "(":
            tree = group()
            take(")")
        elif kind == "name" and value not in {"true", "false", "null", "this"}:
            tree = ("name", value)
        elif kind == "string" or value in {"true", "false"}:
            tree = ("literal",)
        elif kind == "number" and math.isfinite(float(value)):
            tree = ("literal",)
        else:
            raise ValueError("不支持的表达式运算")
        if tokens[index][1] == "?.":
            take("?.")
            if tokens[index][1] != "(":
                raise ValueError("不支持的表达式运算")
        if tokens[index][1] == "(":
            if tree[0] != "name" or tree[1] not in MATH_FUNCTIONS:
                raise ValueError("请直接调用已注册的数学函数")
            take("(")
            args = []
            if tokens[index][1] != ")":
                commas = 0
                while True:
                    args.append(parse())
                    if len(args) > 8:
                        raise ValueError("数学函数最多八个参数")
                    if tokens[index][1] == ")":
                        break
                    if tokens[index][1] == ",":
                        commas += 1
                        if commas != len(args):
                            raise ValueError("实参分隔符不一致")
                        take(",")
                    elif commas:
                        raise ValueError("实参之间缺少逗号")
            take(")")
            tree = ("operation", *args)
        return tree

    def parse(level=0):
        nonlocal index
        tree = operand()
        while (power := _PREC.get(tokens[index][1], -1)) >= level:
            op = tokens[index][1]
            index += 1
            tree = ("operation", tree, parse(power if op in {"^", "**"} else power + 1))
        if level == 0 and tokens[index][1] == "?":
            take("?")
            yes = parse()
            take(":")
            tree = ("operation", tree, yes, parse())
        return tree

    tree = group()
    if tokens[index][0] != "end":
        raise ValueError("表达式包含多余内容")
    reads, stack, count = set(), [(tree, 0)], 0
    while stack:
        node, depth = stack.pop()
        count += 1
        if count > 128 or depth > 24:
            raise ValueError("表达式过于复杂")
        if node[0] == "name":
            reads.add(node[1])
        elif node[0] == "operation":
            stack.extend((child, depth + 1) for child in node[1:])
    return reads


def validate_signals(props, path, reject):
    inputs = set()
    derived = props.get("derived", {})

    def declare(key, field):
        if not _NAME.fullmatch(key) or key in _RESERVED:
            reject("signal.name", field, "请使用可引用的参数名")
        if key in inputs:
            reject("signal.duplicate", field, "参数重名：" + key)

    for i, control in enumerate(props.get("controls", [])):
        key = control["key"]
        declare(key, f"{path}.controls[{i}].key")
        inputs.add(key)
    for source in ("clock", "onSelect"):
        key = props.get(source, {}).get("key")
        if key is not None and key not in inputs:
            declare(key, f"{path}.{source}.key")
            inputs.add(key)
    for key in sorted(derived):
        declare(key, f"{path}.derived.{key}")
    known = inputs | derived.keys() | {"e", "pi"}

    def reads(source, field):
        try:
            names = expression_reads(source)
        except (ValueError, RecursionError) as exc:
            reject("signal.expression", field, str(exc))
        missing = sorted(names - known)
        if missing:
            reject("signal.undefined", field, "未声明参数：" + "、".join(missing))
        return names

    graph = {key: reads(derived[key], f"{path}.derived.{key}") & derived.keys() for key in sorted(derived)}
    try:
        TopologicalSorter(graph).prepare()
    except CycleError as error:
        cycle = error.args[1]
        reject("signal.cycle", f"{path}.derived.{cycle[0]}", "派生量循环引用：" + " → ".join(cycle))
    for i, output in enumerate(props.get("outputs", [])):
        reads(output["expr"], f"{path}.outputs[{i}].expr")
