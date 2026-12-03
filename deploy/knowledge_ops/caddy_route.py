"""Add only the knowledge routes and capability redaction inside the two existing site blocks."""

import re

HTTPS = "\t@knowledge path /knowledge/* /knowledge-api/*\n\thandle @knowledge {\n\t\treverse_proxy 127.0.0.1:18762\n\t}\n\tredir /knowledge /knowledge/ 308\n"
HTTP = "\t@knowledge path /knowledge /knowledge/* /knowledge-api/*\n\tredir @knowledge https://tool.furina.fun{uri} 308\n"
ANCHOR = "\thandle /board* {\n"
LOG = "\t\t\t\trequest>headers>X-Class-Token replace REDACTED\n"
REDACT = "\t\t\t\trequest>uri query {\n\t\t\t\t\tdelete share\n\t\t\t\t}\n"


def candidate(original):
    result = original
    for host, route in (("tool.furina.fun", HTTPS), (":80", HTTP)):
        pattern = rf"^{re.escape(host)} \{{\n.*?^\}}(?=\n|$)"
        sites = list(re.finditer(pattern, result, re.MULTILINE | re.DOTALL))
        if len(sites) != 1:
            raise ValueError("Expected exactly one Caddy site: " + host)
        site = sites[0]
        scope = site[0]
        if scope.count(ANCHOR) != 1 or scope.count(LOG) != 1:
            raise ValueError("Existing service/log anchors are not unique: " + host)
        if "@knowledge" in scope or "/knowledge" in scope:
            if scope.count(route) != 1 or "/knowledge" in scope.replace(route, ""):
                raise ValueError("Another knowledge route is already present: " + host)
        else:
            scope = scope.replace(ANCHOR, route + ANCHOR)
        if "request>uri" in scope:
            if scope.count(REDACT) != 1:
                raise ValueError("Review existing Caddy URI filtering: " + host)
        else:
            scope = scope.replace(LOG, LOG + REDACT)
        result = result[: site.start()] + scope + result[site.end() :]
    return result
