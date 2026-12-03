import re


def markdown_refs(source, convert):
    # Preserve code spans and fences when rewriting inline image/link targets and reference definitions.
    inline = re.compile(
        r"(?P<code>(?P<ticks>\x60+)[^\n]*?(?P=ticks))|"
        r"(?P<target>\]\(\s*<?asset:|^\s{0,3}\[[^\]\n]+\]:\s*<?asset:)"
        r"(?P<id>[A-Za-z0-9_-]{1,100})(?=[\s)>]|$)",
        re.MULTILINE,
    )

    def rewrite(match):
        if match["code"]:
            return match[0]
        return match["target"] + convert(match["id"])

    lines = []
    fence = None
    for line in source.splitlines(keepends=True):
        delimiter = re.match(r"^ {0,3}(\x60{3,}|~{3,})(.*)$", line.rstrip("\r\n"))
        if fence:
            lines.append(line)
            if (
                delimiter
                and delimiter[1][0] == fence[0]
                and len(delimiter[1]) >= len(fence)
                and not delimiter[2].strip()
            ):
                fence = None
        elif delimiter:
            fence = delimiter[1]
            lines.append(line)
        elif line.startswith(("    ", "\t")):
            lines.append(line)
        else:
            lines.append(inline.sub(rewrite, line))
    return "".join(lines)
