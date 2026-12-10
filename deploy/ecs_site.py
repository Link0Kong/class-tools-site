# -*- coding: utf-8 -*-
"""ECS 班级工具站部署（阿里云云助手 RunCommand，不需要 SSH / 22 端口）。

用途（2026-11-10 迁移第 1 步）：
  把 OSS 上的最新静态站（index.html / tt.json / assets / 图标）同步到阿里云 ECS
  的 /var/www/tool，并把 Caddy 切成「gzip/zstd + 缓存头」配置；同时生成一份
  已就绪的 HTTPS 配置（域名备案通过、DNS 恢复后再启用）。

  2026-11-30 perf-audit web-01/02/03/19、cloud-08：index.html 的内联 CSS/JS 已拆成
  assets/app-<sha8>.css|js（tools/build_static_assets.py 生成）。本脚本从 OSS 拉取
  index.html 里引用的全部 assets（清单在渲染时从本地 tools/ 校验后嵌入），
  并把 /assets/app-* 设为 1 年 immutable；HTML 仍是短缓存 + 重验证。

为什么用云助手：
  ECS 安全组 22 只放行家庭固定 IP（目前连不上），云助手（Cloud Assistant）
  Agent 在线，可通过阿里云 OpenAPI 执行 shell，无需密钥登录。

凭据：
  复用 `deploy/sync_tools.py::load_creds()`（环境变量或 deploy/creds.env 的
  ALIYUN_AK_ID / ALIYUN_AK_SECRET）。本脚本**不打印任何凭据**。

用法（在 web 目录下，用带 aliyunsdkcore 的 Python，例如系统 python）：
  python deploy\\ecs_site.py probe            # 只读：查看 ECS 现状
  python deploy\\ecs_site.py apply            # 部署最新静态站 + HTTP Caddy 配置（gzip/缓存）
  python deploy\\ecs_site.py apply --https    # 同上，但直接启用 tool.furina.fun 的 HTTPS 站点块
  python deploy\\ecs_site.py apply --dry-run  # 只打印将要执行的远端脚本
  python deploy\\ecs_site.py apply --precompress  # 可选：生成 index.html/tt.json/assets 的 .gz/.zst 预压缩侧车并启用 Caddy precompressed
  python deploy\\ecs_site.py render --out Caddyfile.test  # 只在本机渲染 Caddyfile（不连 ECS；可配 --http-only/--precompress）
  python deploy\\ecs_site.py verify           # 从本机校验 ECS 上的字节与 gzip/接口状态（含 /pptfiles/__health）
  python deploy\\ecs_site.py sync-index --expected-sha <sha256>  # 只同步 HTML（先校验 assets 已在 ECS）

缓存策略（2026-11-30 perf-audit cloud-01/02/03）：
  - index.html / tt.json：max-age=0 + must-revalidate + stale-while-revalidate=86400（仍每次后台校验，但可先渲染本地副本）；
  - /assets/app-<sha8>.css|js：1 年 + immutable（内容哈希命名，换内容必换 URL）；
  - /assets/* 其它（图标等）与 /favicon.ico、robots.txt：7 天 + SWR；/showcase/*、/legal/*、/map/*：1 天 + 7 天 SWR；/android/*.apk：1 小时 + 1 天 SWR；
  - /android/latest.json 与 /board* 保持 no-cache，避免客户端拿到旧版本清单；
  - 预压缩（.gz/.zst 侧车 + file_server precompressed）默认关闭：Caddy 2.6.2 需先在 ECS `caddy validate` 后低峰启用；
  - 旧版哈希资源在 ECS 上保留 7 天后清理（覆盖 HTML 的 SWR 窗口），不影响回滚。

安全：
  - 所有远端脚本都以 base64 传给云助手，执行内容固定、不含密钥；
  - 部署前自动备份旧 Caddyfile 与旧 index.html；
  - 新 Caddyfile 先 `caddy validate` 通过才替换并 reload。
"""
import argparse
import base64
import gzip
import hashlib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

IID = "i-bp1ibr9hs7ewepmm1ugw"
REGION = "cn-hangzhou"
ECS_IP = "121.196.47.2"
OSS_BASE = "https://tool-furina-fun.oss-cn-hongkong.aliyuncs.com"
SITE = os.environ.get("SITE_URL") or "https://tool.furina.fun"
LE_EMAIL = "3299207275@qq.com"

# 生产 API 上游模式（2026-11-30 起只保留 selfhosted）：
#   selfhosted —— /v1/rdb/rest/* 指 ECS 本地 PostgREST（127.0.0.1:3000，剥 Authorization）。
# 2026-11-30 起 CloudBase 回滚档已移除；CLASS_API_MODE / deploy/.api-mode 只接受 selfhosted，
# 避免一次漏传参数的发布把生产路由写回已到期的 CloudBase。
PROD_API_MODES = ("selfhosted",)
API_MODE_FILE = os.path.join(HERE, ".api-mode")


def prod_api_mode():
    mode = (os.environ.get("CLASS_API_MODE") or "").strip().lower()
    if not mode:
        try:
            with open(API_MODE_FILE, "r", encoding="utf-8") as fh:
                mode = fh.read().strip().lower()
        except OSError:
            mode = ""
    if not mode:
        mode = "selfhosted"
    if mode != "selfhosted":
        raise SystemExit("CloudBase 回滚档已移除；CLASS_API_MODE 只接受 selfhosted，收到：%r" % mode)
    return mode


def remember_api_mode(mode: str):
    """切流/回滚成功后记录当前模式，供后续 apply 沿用（deploy/.api-mode，已 gitignore）。"""
    mode = (mode or "").strip().lower()
    if mode not in PROD_API_MODES:
        raise SystemExit("cannot remember API mode %r" % (mode,))
    with open(API_MODE_FILE, "w", encoding="utf-8") as fh:
        fh.write(mode + "\n")


def _prod_api_route():
    """生成生产 /v1/rdb/rest/* 路由块（含前导 tab 缩进）。"""
    prod_api_mode()  # 只接受 selfhosted；CloudBase 回滚档已移除
    return """	# 自建后端（P4 已切流）：PostgreSQL 18 + PostgREST 13
	# 客户端可能仍带旧匿名 JWT -> 自建侧剥掉 Authorization（RLS 靠 X-Device-Id/X-Class-Token）。
	handle_path /v1/rdb/rest/* {
		reverse_proxy 127.0.0.1:3000 {
			header_up -Authorization
		}
	}"""

# ---------------------------------------------------------------- 阿里云调用


def _client():
    from aliyunsdkcore.client import AcsClient
    import sync_tools
    ak, sk = sync_tools.load_creds()
    return AcsClient(ak, sk, REGION)


def _call(c, action, params):
    from aliyunsdkcore.request import CommonRequest
    req = CommonRequest()
    req.set_domain("ecs.aliyuncs.com")
    req.set_version("2014-05-26")
    req.set_action_name(action)
    req.set_method("POST")
    for k, v in params.items():
        req.add_query_param(k, v)
    return json.loads(c.do_action_with_exception(req).decode("utf-8"))


def run_script(script, timeout=240, wait=420, label="script", compress=False):
    """在 ECS 上执行 shell 脚本并回读输出（云助手）。返回 (status, exit_code, output)。

    compress=True 时先把脚本 gzip 再用 base64 放进一条很短的引导命令，
    绕过云助手对单条 CommandContent 长度（约 18K 字符）的限制；站点配置本体会超过该上限。
    """
    c = _client()
    if compress:
        packed = base64.b64encode(gzip.compress(script.encode("utf-8"), mtime=0)).decode("ascii")
        script = (
            "tmp=$(mktemp /tmp/ct-run.XXXXXXXX.sh)\n"
            "printf '%s' '" + packed + "' | base64 -d | gunzip > \"$tmp\"\n"
            "bash \"$tmp\"; rc=$?\n"
            "rm -f \"$tmp\"\n"
            "exit $rc\n"
        )
    enc = base64.b64encode(script.encode("utf-8")).decode("ascii")
    d = _call(c, "RunCommand", {
        "RegionId": REGION,
        "Type": "RunShellScript",
        "CommandContent": enc,
        "ContentEncoding": "Base64",
        "InstanceId.1": IID,
        "Timeout": str(int(timeout)),
        "Name": "class-tools-deploy" if label == "apply" else "class-tools-probe",
    })
    inv = d.get("InvokeId")
    if not inv:
        raise SystemExit("RunCommand 未返回 InvokeId: %s" % (d.get("RequestId")))
    print("[云助手] %s InvokeId=%s" % (label, inv))
    t0 = time.time()
    last = None
    while time.time() - t0 < wait:
        time.sleep(3)
        r = _call(c, "DescribeInvocationResults", {
            "RegionId": REGION, "InvokeId": inv, "InstanceId": IID})
        items = (((r.get("Invocation") or {}).get("InvocationResults") or {})
                 .get("InvocationResult") or [])
        for it in items:
            st = it.get("InvocationStatus")
            last = (st, it.get("ExitCode"))
            if st in ("Success", "Failed", "Timeout", "Stopped", "Error"):
                raw = it.get("Output") or ""
                try:
                    out = base64.b64decode(raw).decode("utf-8", "replace")
                except Exception:  # noqa: BLE001
                    out = raw
                return st, it.get("ExitCode"), out
    raise SystemExit("云助手执行超时（%ss），最后状态=%s" % (wait, last))


# ---------------------------------------------------------------- 远端脚本

# 安全响应头 + 访问日志（2026-11-23 合规整改：等保/安全检查加固项 + 日志留存 ≥6 个月）
# HSTS 只加在 HTTPS 站点块；CSP 先用 Report-Only，避免单文件内联脚本被拦导致白屏。
SEC_HEADERS = """	header {
		X-Content-Type-Options "nosniff"
		X-Frame-Options "SAMEORIGIN"
		Referrer-Policy "strict-origin-when-cross-origin"
		Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()"
		Content-Security-Policy-Report-Only "default-src 'self'; base-uri 'self'; object-src 'none'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; media-src 'self' blob: https:; font-src 'self' data:; connect-src 'self' https:; frame-src 'self' data: blob:; form-action 'self'"
	}
	header /board* X-Robots-Tag "noindex, nofollow"
"""
HSTS_HEADER = '	header Strict-Transport-Security "max-age=31536000"\n'

# 缓存分层（2026-11-30 perf-audit cloud-01/02）：
# - HTML/JSON 仍每次后台重验证（must-revalidate），但允许先用本地副本渲染（SWR 窗口 1 天）；
# - 静态资源显式分类，避免回访时大量条件请求；发布后同名文件最长按 max-age 复用；
# - /android/latest.json 与 /board* 保持 no-cache（版本清单/实时看板不能吃缓存）。
# Caddy 的 header 指令按出现顺序执行，后出现的同名 header 覆盖先出现的，因此更具体的路径写在后面。
CACHE_HEADERS = """	# ---- 缓存策略（perf-audit cloud-01/02）----
	@noCache path /index.html / /tt.json
	header @noCache Cache-Control "public, max-age=0, must-revalidate, stale-while-revalidate=86400"
	header / Cache-Control "public, max-age=0, must-revalidate, stale-while-revalidate=86400"
	@static path /assets/* /favicon.ico /apple-touch-icon.png /robots.txt
	header @static Cache-Control "public, max-age=604800, stale-while-revalidate=86400"
	# 内容哈希资源（app-<sha8>.css|js）：内容变则 URL 变，可安全一年 immutable（web-01/02/19、cloud-08）。
	# 写在 @static 之后，同名 header 覆盖前面的 7 天策略。
	@hashAssets path_regexp hashed_assets ^/assets/(app|remote)-[a-f0-9]{8}[.](css|js)$
	header @hashAssets Cache-Control "public, max-age=31536000, immutable"
	header /showcase/* Cache-Control "public, max-age=86400, stale-while-revalidate=604800"
	header /legal/* Cache-Control "public, max-age=86400, stale-while-revalidate=604800"
	@mapStatic {
		path /map/*
		not path /map/api/*
	}
	header @mapStatic Cache-Control "public, max-age=86400, stale-while-revalidate=604800"
	# Caddy 2.6.2 的 path matcher 只支持前缀/后缀通配，不支持 `/android/*.apk` 中缀通配，
	# 这里用 /android/* 前缀匹配，并显式排除 latest.json（避免同名 header 覆盖顺序不确定）。
	@androidFiles {
		path /android/*
		not path /android/latest.json
	}
	header @androidFiles Cache-Control "public, max-age=3600, stale-while-revalidate=86400"
	@androidLatest path /android/latest.json
	header @androidLatest Cache-Control "no-cache"
"""


def _asset_files():
    """返回本次发布要同步的 tools/assets 文件清单（相对 tools/），并校验 index.html 引用。

    发布形态（web-01/02/03/19、cloud-08）：index.html 引用 assets/app-<sha8>.css|js，
    清单在渲染部署脚本时从本地仓校验后嵌入远端脚本，避免远端只拉固定文件名。
    """
    tools = os.path.abspath(os.path.join(HERE, "..", "tools"))
    assets_dir = os.path.join(tools, "assets")
    files = []
    if os.path.isdir(assets_dir):
        files = ["assets/" + f for f in sorted(os.listdir(assets_dir))
                 if os.path.isfile(os.path.join(assets_dir, f))]
    refs = set()
    index_path = os.path.join(tools, "index.html")
    if os.path.exists(index_path):
        with open(index_path, encoding="utf-8") as fh:
            refs = set(re.findall(r"assets/(?:app|remote)-[0-9a-f]{8}\.(?:css|js)", fh.read()))
    if not refs:
        raise SystemExit("index.html 未发现 assets/app-<sha8> 引用：先运行 tools/build_static_assets.py")
    missing = sorted(refs - set(files))
    if missing:
        raise SystemExit("index.html 引用的静态资源不存在：%s（先运行 tools/build_static_assets.py）"
                         % ", ".join(missing))
    return files, sorted(refs)


def _site_handler(precompress=False):
    """兜底 file_server 处理块；precompress=True 时启用预压缩侧车（cloud-03）。"""
    if precompress:
        return """handle {
		root * /var/www/tool
		file_server {
			precompressed zstd gzip
		}
	}"""
    return """handle {
		root * /var/www/tool
		file_server
	}"""


TASK_AI_ROUTE = """	handle /task-ai/suggest {
		reverse_proxy 127.0.0.1:8096 {
			transport http {
				dial_timeout 2s
				response_header_timeout 28s
			}
		}
	}"""

HOME_CONTEXT_ROUTE = """	handle /home-context/content/v1 {
		reverse_proxy 127.0.0.1:8097
	}
	handle /home-context/weather/v1 {
		reverse_proxy 127.0.0.1:8097
	}"""


# 统一内容链接 + 平台关联文件（契约 docs/app-links/CONTRACT.md）
# - /l/...：单页应用按 location.pathname 渲染，地址栏保留原链接；不覆盖 API、下载、展示页、法律页。
# - /.well-known/...：Android assetlinks.json / 鸿蒙 applinking.json 必须由本域直接返回，
#   不经登录、验证码、HTML 回退或重定向（Apple AASA 未部署，见 docs/app-links/SETUP.md）。
# 只处理必要路径：`/l` 精确路径跳到首页，其余前缀不受影响。
APP_LINK_ROUTES = """	# 统一内容链接（docs/app-links/CONTRACT.md）：/l/... 交给单页应用按路径分发
	handle /l/* {
		root * /var/www/tool
		rewrite * /index.html
		file_server
	}
	handle /l {
		redir * / 302
	}
	# 平台关联文件：由本域直接返回、无登录、无重定向
	handle /.well-known/* {
		root * /var/www/tool
		file_server
	}
	header /l/* Cache-Control "no-cache"
	header /l/* X-Robots-Tag "noindex, nofollow"
	header /.well-known/* Cache-Control "no-cache"
"""


def _access_log(name):
    # 2026-11-23：X-Device-Id / X-Class-Token 是班级令牌，绝不能明文进日志（Caddy 默认只脱敏
    # Authorization/Cookie）。filter 编码器把这两个头的值替换为 REDACTED，其余字段保持 JSON。
    return """	log {
		output file /var/log/caddy/%s {
			roll_size 50MiB
			roll_keep 24
			roll_keep_for 180d
		}
		format filter {
			wrap json
			fields {
				request>headers>X-Device-Id replace REDACTED
				request>headers>X-Class-Token replace REDACTED
				request>uri query {
					delete share
				}
			}
		}
	}
""" % name


# Workshop assets are served by the same versioned installation as its API.
KNOWLEDGE_ROUTE = """	handle /knowledge-api/* {
		reverse_proxy 127.0.0.1:18762
	}
	handle /knowledge {
		redir * /knowledge/ 308
	}
	handle /knowledge/* {
		root * /var/www/tool
		try_files {path} {path}/index.html /knowledge/index.html
		file_server
	}
"""


KNOWLEDGE_HTTP = """	@knowledge path /knowledge /knowledge/* /knowledge-api/*
	redir @knowledge https://tool.furina.fun{uri} 308
"""


def _caddy_http(precompress=False):
    return r""":80 {
	encode zstd gzip
__SEC_HTTP__
	handle /api/* {
		reverse_proxy 127.0.0.1:8090
	}
	# 通知附件服务（签名 URL；见 attachments/CONTRACT.md）
	handle /att/* {
		reverse_proxy 127.0.0.1:8091
	}
	# PPT 文件本地缓存（OSS 香港太慢；见 deploy/ECS_DEPLOY.md §8）
	handle /pptfiles/* {
		uri strip_prefix /pptfiles
		reverse_proxy 127.0.0.1:8092
	}
	# 文件传输服务（同账号跨端传文件/文字/遥控，72h 逐文件过期；见 drop/CONTRACT.md）
	handle /drop/* {
		uri strip_prefix /drop
		reverse_proxy 127.0.0.1:8093
	}

	# OPPO 账号绑定/快捷登录验证服务（deploy/ecs_account.py；见 android-class-tools/docs/OPPO_ACCOUNT.md）
	handle /account/* {
		uri strip_prefix /account
		reverse_proxy 127.0.0.1:8094
	}
	# 校园地图共享状态（deploy/ecs_map.py）
	handle /map/api/* {
		uri strip_prefix /map/api
		reverse_proxy 127.0.0.1:8095
	}
	# 迁移 staging：自建 PostgreSQL 18 + PostgREST 13（生产同源路由已切自建）
	# 见 deploy/migration/PLAN.md §5 / deploy/ecs_pg.py；P4 切流时才把生产路由改指 127.0.0.1:3000。
	# 客户端可能仍带旧匿名 JWT -> 自建侧剥掉 Authorization（RLS 靠 X-Device-Id/X-Class-Token）。
	handle_path /v1/rdb/rest-next/* {
		reverse_proxy 127.0.0.1:3000 {
			header_up -Authorization
		}
	}
	__PROD_API_ROUTE__
	__APP_LINK_ROUTES__
__KNOWLEDGE_ROUTE__
	handle /board* {
		rewrite * /board.html
		root * /opt/briefdesk/data
		file_server
	}
	__SITE_HANDLER__
	header /board* Cache-Control "no-cache"
__CACHE_HEADERS__
}
""".replace("__PROD_API_ROUTE__", _prod_api_route()) \
   .replace("__KNOWLEDGE_ROUTE__", KNOWLEDGE_HTTP).replace("__APP_LINK_ROUTES__", APP_LINK_ROUTES) \
   .replace("__SEC_HTTP__", SEC_HEADERS + _access_log("tool-http-access.log")) \
   .replace("__CACHE_HEADERS__", CACHE_HEADERS) \
   .replace("__SITE_HANDLER__", _site_handler(precompress))


def _caddy_https(precompress=False):
    """HTTPS 站点块（自动 Let's Encrypt，HTTP-01）。DNS 恢复后 Caddy 自动签发。"""
    return r"""{
	email __LE_EMAIL__
}

tool.furina.fun {
	encode zstd gzip
__SEC_HTTPS__
__TASK_AI_ROUTE__
__HOME_CONTEXT_ROUTE__
	handle /api/* {
		reverse_proxy 127.0.0.1:8090
	}
	# 通知附件服务（签名 URL；见 attachments/CONTRACT.md）
	handle /att/* {
		reverse_proxy 127.0.0.1:8091
	}
	# PPT 文件本地缓存（OSS 香港太慢；见 deploy/ECS_DEPLOY.md §8）
	handle /pptfiles/* {
		uri strip_prefix /pptfiles
		reverse_proxy 127.0.0.1:8092
	}
	# 文件传输服务（同账号跨端传文件/文字/遥控，72h 逐文件过期；见 drop/CONTRACT.md）
	handle /drop/* {
		uri strip_prefix /drop
		reverse_proxy 127.0.0.1:8093
	}

	# OPPO 账号绑定/快捷登录验证服务（deploy/ecs_account.py；见 android-class-tools/docs/OPPO_ACCOUNT.md）
	handle /account/* {
		uri strip_prefix /account
		reverse_proxy 127.0.0.1:8094
	}
	# 校园地图共享状态（deploy/ecs_map.py）
	handle /map/api/* {
		uri strip_prefix /map/api
		reverse_proxy 127.0.0.1:8095
	}
	# 迁移 staging：自建 PostgreSQL 18 + PostgREST 13（生产同源路由已切自建）
	# 见 deploy/migration/PLAN.md §5 / deploy/ecs_pg.py；P4 切流时才把生产路由改指 127.0.0.1:3000。
	# 客户端可能仍带旧匿名 JWT -> 自建侧剥掉 Authorization（RLS 靠 X-Device-Id/X-Class-Token）。
	handle_path /v1/rdb/rest-next/* {
		reverse_proxy 127.0.0.1:3000 {
			header_up -Authorization
		}
	}
	__PROD_API_ROUTE__
	__APP_LINK_ROUTES__
__KNOWLEDGE_ROUTE__
	handle /board* {
		rewrite * /board.html
		root * /opt/briefdesk/data
		file_server
	}
	__SITE_HANDLER__
	header /board* Cache-Control "no-cache"
__CACHE_HEADERS__
}

# IP 直连 / 备案前调试入口（域名 HTTPS 启用后仍保留）
:80 {
	encode zstd gzip
__SEC_HTTP__
	handle /api/* {
		reverse_proxy 127.0.0.1:8090
	}
	# 通知附件服务（签名 URL；见 attachments/CONTRACT.md）
	handle /att/* {
		reverse_proxy 127.0.0.1:8091
	}
	# PPT 文件本地缓存（OSS 香港太慢；见 deploy/ECS_DEPLOY.md §8）
	handle /pptfiles/* {
		uri strip_prefix /pptfiles
		reverse_proxy 127.0.0.1:8092
	}
	# 文件传输服务（同账号跨端传文件/文字/遥控，72h 逐文件过期；见 drop/CONTRACT.md）
	handle /drop/* {
		uri strip_prefix /drop
		reverse_proxy 127.0.0.1:8093
	}

	# OPPO 账号绑定/快捷登录验证服务（deploy/ecs_account.py；见 android-class-tools/docs/OPPO_ACCOUNT.md）
	handle /account/* {
		uri strip_prefix /account
		reverse_proxy 127.0.0.1:8094
	}
	# 校园地图共享状态（deploy/ecs_map.py）
	handle /map/api/* {
		uri strip_prefix /map/api
		reverse_proxy 127.0.0.1:8095
	}
	# 迁移 staging：自建 PostgreSQL 18 + PostgREST 13（生产同源路由已切自建）
	# 见 deploy/migration/PLAN.md §5 / deploy/ecs_pg.py；P4 切流时才把生产路由改指 127.0.0.1:3000。
	# 客户端可能仍带旧匿名 JWT -> 自建侧剥掉 Authorization（RLS 靠 X-Device-Id/X-Class-Token）。
	handle_path /v1/rdb/rest-next/* {
		reverse_proxy 127.0.0.1:3000 {
			header_up -Authorization
		}
	}
	__PROD_API_ROUTE__
	__APP_LINK_ROUTES__
__KNOWLEDGE_HTTP__
	handle /board* {
		rewrite * /board.html
		root * /opt/briefdesk/data
		file_server
	}
	__SITE_HANDLER__
	header /board* Cache-Control "no-cache"
__CACHE_HEADERS__
}
""".replace("__LE_EMAIL__", LE_EMAIL) \
     .replace("__PROD_API_ROUTE__", _prod_api_route()) \
     .replace("__KNOWLEDGE_ROUTE__", KNOWLEDGE_ROUTE).replace("__KNOWLEDGE_HTTP__", KNOWLEDGE_HTTP).replace("__APP_LINK_ROUTES__", APP_LINK_ROUTES) \
     .replace("__SEC_HTTPS__", HSTS_HEADER + SEC_HEADERS + _access_log("tool-access.log")) \
     .replace("__TASK_AI_ROUTE__", TASK_AI_ROUTE) \
     .replace("__HOME_CONTEXT_ROUTE__", HOME_CONTEXT_ROUTE) \
     .replace("__SEC_HTTP__", SEC_HEADERS + _access_log("tool-http-access.log")) \
     .replace("__CACHE_HEADERS__", CACHE_HEADERS) \
     .replace("__SITE_HANDLER__", _site_handler(precompress))



def build_apply_script(https=False, precompress=False):
    caddy_http = _caddy_http(precompress=precompress)
    caddy_https = _caddy_https(precompress=precompress)
    caddy_active = caddy_https if https else caddy_http
    mode = "https" if https else "http"
    # 拆分后的资源清单：渲染时从本地 tools/ 读取并校验，嵌入远端脚本（远端无需解析 HTML）。
    asset_files, asset_refs = _asset_files()
    asset_list = " ".join(asset_files)
    asset_text = " ".join(r for r in asset_refs if r.endswith((".css", ".js")))
    return r"""#!/bin/bash
set -e
TS=$(date +%Y%m%d-%H%M%S)
BASE="__OSS_BASE__"
TMP="/var/www/tool.new.$TS"
BK="/var/www/tool_backup/$TS"
PRECOMPRESS="__PRECOMPRESS__"
# 要同步的 assets 清单（内容哈希 CSS/JS + 既有图标）；顺序：先 assets 后 index.html
ASSET_FILES="__ASSET_FILES__"
# 需要预压缩的文本资源（index/tt 之外，主要是拆分出的 CSS/JS）
TEXT_ASSETS="__ASSET_TEXT__"
mkdir -p "$TMP/assets" "$BK" /etc/caddy
install -d -m 0750 /var/log/caddy
if id -u caddy >/dev/null 2>&1; then chown caddy:caddy /var/log/caddy; fi

echo "=== 1. 备份旧文件 ==="
cp -a /var/www/tool/index.html "$BK/index.html.old" 2>/dev/null || true
cp -a /etc/caddy/Caddyfile "$BK/Caddyfile.old" 2>/dev/null || true
ls -la "$BK" | head -5

echo "=== 2. 从 OSS 拉取最新静态站到临时目录 ==="
curl -fsSL --retry 3 --retry-delay 2 --max-time 180 -o "$TMP/index.html" "$BASE/index.html"
curl -fsSL --retry 3 --retry-delay 2 --max-time 120 -o "$TMP/tt.json" "$BASE/tt.json"
for f in $ASSET_FILES; do
  mkdir -p "$TMP/$(dirname "$f")"
  curl -fsSL --retry 3 --retry-delay 2 --max-time 180 -o "$TMP/$f" "$BASE/$f"
done
for f in favicon.ico apple-touch-icon.png robots.txt; do
  curl -fsSL --retry 3 --retry-delay 2 --max-time 120 -o "$TMP/$f" "$BASE/$f" || echo "WARN 跳过 $f"
done
# 平台关联文件（docs/app-links/CONTRACT.md）：必须成功，缺失会让 App Links 静默失效
mkdir -p "$TMP/.well-known"
for f in .well-known/assetlinks.json .well-known/applinking.json; do
  curl -fsSL --retry 3 --retry-delay 2 --max-time 60 -o "$TMP/$f" "$BASE/$f"
done
IN_SZ=$(stat -c%s "$TMP/index.html")
# 拆分后 HTML 只保留首屏壳（约 110KB）；下限定在 30KB，防截断/空文件误发布
if [ "$IN_SZ" -lt 30000 ]; then echo "FATAL index.html 太小: $IN_SZ"; exit 3; fi
# 自检：index.html 引用的哈希资源必须都已拉取，避免发布后 404 白屏
REFS=$(grep -oE 'assets/(app|remote)-[0-9a-f]{8}\.(css|js)' "$TMP/index.html" | sort -u || true)
if [ -z "$REFS" ]; then echo "FATAL index.html 未引用哈希资源（拆分产物缺失？）"; exit 4; fi
for r in $REFS; do
  if [ ! -s "$TMP/$r" ]; then echo "FATAL index.html 引用的 $r 未拉取到"; exit 4; fi
done
echo "index.html 引用资源：$(echo $REFS | tr '\n' ' ')"

echo "=== 3. 原子替换站点文件 ==="
install -d -m 0755 /var/www/tool/assets
cp -a "$TMP/assets/." /var/www/tool/assets/
cp -a "$TMP/tt.json" /var/www/tool/tt.json
install -m 0644 "$TMP/index.html" /var/www/tool/.index.next
mv -f /var/www/tool/.index.next /var/www/tool/index.html
for f in favicon.ico apple-touch-icon.png robots.txt; do
  [ -f "$TMP/$f" ] && cp -a "$TMP/$f" "/var/www/tool/$f" || true
done
install -d -m 0755 /var/www/tool/.well-known
install -m 0644 "$TMP/.well-known/assetlinks.json" /var/www/tool/.well-known/assetlinks.json
install -m 0644 "$TMP/.well-known/applinking.json" /var/www/tool/.well-known/applinking.json
chmod -R a+rX /var/www/tool

echo "=== 3.2 清理过期哈希资源（HTML SWR 窗口内保留上一版，7 天后回收空间） ==="
for f in /var/www/tool/assets/app-*; do
  [ -e "$f" ] || continue
  rel=${f#/var/www/tool/}
  case " $ASSET_FILES " in *" $rel "*) continue;; esac
  if [ -n "$(find "$f" -maxdepth 0 -mtime +7 -print -quit 2>/dev/null)" ]; then
    rm -f -- "$f" "$f.gz" "$f.zst"
    echo "清理过期资源: $rel"
  fi
done
sha256sum /var/www/tool/index.html /var/www/tool/tt.json /var/www/tool/.well-known/assetlinks.json /var/www/tool/.well-known/applinking.json
for f in $REFS; do sha256sum "/var/www/tool/$f"; done

echo "=== 3.5 预压缩侧车（cloud-03，PRECOMPRESS=$PRECOMPRESS） ==="
if [ "$PRECOMPRESS" = "1" ]; then
  # 侧车必须与源文件同源同发：先生成临时文件并解压比对，通过后才 rename；
  # 失败则退出（此时 Caddyfile 尚未替换，线上继续用旧配置 + 现场 encode，不会发旧页面）。
  for f in index.html tt.json $TEXT_ASSETS; do
    rm -f "/var/www/tool/$f.gz" "/var/www/tool/$f.zst"
    gzip -9 -n -c "/var/www/tool/$f" > "/var/www/tool/$f.gz.tmp"
    if gzip -dc "/var/www/tool/$f.gz.tmp" | cmp -s - "/var/www/tool/$f"; then
      chmod 0644 "/var/www/tool/$f.gz.tmp"
      mv -f "/var/www/tool/$f.gz.tmp" "/var/www/tool/$f.gz"
    else
      rm -f "/var/www/tool/$f.gz.tmp"
      echo "FATAL 预压缩校验失败：$f"
      exit 8
    fi
  done
  if command -v zstd >/dev/null 2>&1; then
    for f in index.html tt.json $TEXT_ASSETS; do
      if zstd -19 -q -f "/var/www/tool/$f" -o "/var/www/tool/$f.zst" \
         && zstd -d -q -c "/var/www/tool/$f.zst" | cmp -s - "/var/www/tool/$f"; then
        chmod 0644 "/var/www/tool/$f.zst"
      else
        rm -f "/var/www/tool/$f.zst"
        echo "WARN zstd 侧车校验失败 $f（回退 gzip/现场压缩）"
      fi
    done
  else
    echo "WARN 未安装 zstd：只生成 gzip 侧车（precompressed zstd gzip 缺失 zst 时自动回退）"
  fi
  ls -l /var/www/tool/index.html.gz /var/www/tool/tt.json.gz 2>/dev/null || true
  ls -l /var/www/tool/assets/*.gz 2>/dev/null | head -5 || true
else
  # 关闭预压缩时清掉历史侧车，避免旧标/侧车残留（即使 Caddyfile 已不再引用）
  rm -f /var/www/tool/index.html.gz /var/www/tool/index.html.zst /var/www/tool/tt.json.gz /var/www/tool/tt.json.zst
  find /var/www/tool/assets -maxdepth 1 -type f \( -name '*.gz' -o -name '*.zst' \) -delete 2>/dev/null || true
fi

echo "=== 4. 写入并校验 Caddy 配置（__MODE__） ==="
cat > /etc/caddy/Caddyfile.new <<'CADDY_EOF'
__CADDY_ACTIVE__
CADDY_EOF
caddy validate --config /etc/caddy/Caddyfile.new --adapter caddyfile
# 预生成 HTTPS 就绪配置（域名为 tool.furina.fun；DNS 恢复后可直接切换）
cat > /etc/caddy/Caddyfile.https.ready <<'CADDY_HTTPS_EOF'
__CADDY_HTTPS__
CADDY_HTTPS_EOF
caddy validate --config /etc/caddy/Caddyfile.https.ready --adapter caddyfile
mv /etc/caddy/Caddyfile.new /etc/caddy/Caddyfile

echo "=== 5. reload Caddy ==="
# journald 上限（cloud-18）：保留 180 天但限制总盘占用；PostgREST/Caddy 日志不会无限吃满 40GB 系统盘。
mkdir -p /etc/systemd/journald.conf.d
cat > /etc/systemd/journald.conf.d/99-class-tools.conf <<'JEOF'
[Journal]
SystemMaxUse=500M
SystemMaxFileSize=50M
MaxRetentionSec=180day
JEOF
systemctl restart systemd-journald || true
systemctl reload caddy || systemctl restart caddy
sleep 1
systemctl is-active caddy
echo "=== 6. 日志落盘检查 ==="
ls -la /var/log/caddy | head -5
journalctl --disk-usage 2>/dev/null || true
echo "done: $(date -Is)"
""".replace("__OSS_BASE__", OSS_BASE) \
   .replace("__ASSET_FILES__", asset_list) \
   .replace("__ASSET_TEXT__", asset_text) \
   .replace("__CADDY_ACTIVE__", caddy_active) \
   .replace("__CADDY_HTTPS__", caddy_https) \
   .replace("__MODE__", mode) \
   .replace("__PRECOMPRESS__", "1" if precompress else "0")


PROBE_SCRIPT = r"""#!/bin/bash
set +e
echo "=== disk ==="; df -h / | tail -2
echo "=== caddy ==="; caddy version 2>/dev/null; echo "active=$(systemctl is-active caddy)"
echo "=== Caddyfile ==="; sed -n '1,160p' /etc/caddy/Caddyfile 2>/dev/null
echo "=== site file ==="; ls -la /var/www/tool | head -20
echo "=== assets ==="; ls -la /var/www/tool/assets 2>/dev/null | head -20
echo "=== index size/hash ==="; wc -c /var/www/tool/index.html; sha256sum /var/www/tool/index.html
echo "=== local http ==="; curl -s -m 5 -o /dev/null -w 'root=%{http_code} size=%{size_download}\n' http://127.0.0.1/
curl -s -m 8 -o /dev/null -w 'board=%{http_code}\n' http://127.0.0.1/board
curl -s -m 5 -o /dev/null -w 'api=%{http_code}\n' http://127.0.0.1/api/status
echo "=== gzip ==="; curl -s -m 5 -H 'Accept-Encoding: gzip' -D - -o /dev/null http://127.0.0.1/ | tr -d '\r' | grep -Ei 'content-encoding|content-length'
echo "=== cache headers（perf-audit cloud-01/02） ==="
for p in / /tt.json /showcase/ /legal/manifest.json /map/ /android/latest.json; do
  printf '%-22s ' "$p"
  curl -s -m 5 -o /dev/null -D - "http://127.0.0.1$p" 2>/dev/null | tr -d '\r' | grep -i '^cache-control:' | head -1 || echo "(missing)"
done
# 拆分后的内容哈希资源（web-01/02/19）：应命中 1 年 immutable
A="$(ls /var/www/tool/assets/app-*.css 2>/dev/null | head -1)"
if [ -n "$A" ]; then
  printf '%-22s ' "/assets/$(basename "$A")"
  curl -s -m 5 -o /dev/null -D - "http://127.0.0.1/assets/$(basename "$A")" 2>/dev/null | tr -d '\r' | grep -i '^cache-control:' | head -1 || echo "(missing)"
fi
echo "=== disk attribution（cloud-19，du -x 单层） ==="
df -h / | tail -2
for d in /var/www/tool /opt/class-tools /opt/briefdesk /var/log /var/lib/postgresql /var/cache/apt; do
  [ -e "$d" ] && du -shx "$d" 2>/dev/null
done
du -shx /var/www/tool/android /var/www/tool/showcase /opt/class-tools/pptfiles 2>/dev/null || true
echo "=== journald ==="; journalctl --disk-usage 2>/dev/null || true
echo "=== https ready config ==="; ls -la /etc/caddy/Caddyfile.https.ready 2>/dev/null || echo "(尚未生成)"
echo "=== done ==="; exit 0
"""


# ---------------------------------------------------------------- 本机校验


def _fetch(url, headers=None, timeout=30):
    req = urllib.request.Request(url, headers=headers or {})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.status, dict(r.headers), r.read()


def sync_index(expected_sha=None, dry_run=False):
    """从发布源同步已上传的 index.html，核对正式域名的文件内容。"""
    url = OSS_BASE + "/index.html"
    headers = {"Cache-Control": "no-cache", "Accept-Encoding": "identity"}
    status, _, source = _fetch(url, headers, timeout=20)
    if status != 200 or len(source) < 30_000 or not source.lstrip().lower().startswith(b"<!doctype html"):
        raise SystemExit("OSS index.html 校验失败")
    sha = hashlib.sha256(source).hexdigest()
    if expected_sha is not None and sha != expected_sha:
        raise SystemExit("OSS index.html 与已通过自检的文件哈希不一致")

    try:
        status, _, live = _fetch(SITE + "/", headers, timeout=15)
        if status == 200 and live == source:
            print("INDEX_MATCH sha256=" + sha)
            return 0
    except urllib.error.HTTPError as exc:
        if exc.code != 404 and not 500 <= exc.code < 600:
            raise
    # 拆分后只换 index.html 前，必须确认 ECS 已有它引用的哈希资源，否则会 404 白屏。
    tools = os.path.abspath(os.path.join(HERE, "..", "tools"))
    refs = set()
    local_index = os.path.join(tools, "index.html")
    if os.path.exists(local_index):
        with open(local_index, encoding="utf-8") as fh:
            refs = set(re.findall(r"assets/(?:app|remote)-[0-9a-f]{8}\.(?:css|js)", fh.read()))
    for ref in sorted(refs):
        try:
            st, hd, body = _fetch(SITE + "/" + ref, {"Accept-Encoding": "identity"}, timeout=20)
        except urllib.error.HTTPError as exc:
            raise SystemExit("ECS 缺少 %s（HTTP %s）：先运行 python deploy\\ecs_site.py apply 同步 assets"
                             % (ref, exc.code))
        if st != 200 or not body:
            raise SystemExit("ECS 上 %s 不可用（HTTP %s）" % (ref, st))
        if hashlib.sha256(body).hexdigest()[:8] != ref.rsplit("-", 1)[1].split(".")[0]:
            raise SystemExit("ECS 上 %s 的内容哈希不符" % ref)
        if "immutable" not in (hd.get("Cache-Control") or ""):
            print("WARN %s 缓存头=%r（预期 immutable；旧 Caddy 配置可忽略）"
                  % (ref, hd.get("Cache-Control")))
    script = r'''#!/bin/bash
set -euo pipefail
exec 9>/var/www/.class-tools-index.lock
flock -w 10 9
target=/var/www/tool/index.html
tmp=$(mktemp /var/www/tool/.index.XXXXXXXX)
trap 'rm -f -- "$tmp"' EXIT
curl -fsS --retry 2 --max-time 35 -o "$tmp" '__URL__'
echo "__SHA__  $tmp" | sha256sum -c --status
if [ -f "$target" ] && cmp -s "$target" "$tmp"; then exit 0; fi
mkdir -p /var/www/tool_backup
if [ -f "$target" ]; then
  backup=$(mktemp -d /var/www/tool_backup/index.XXXXXXXX)
  cp -p -- "$target" "$backup/index.html.old"
fi
chmod 0644 "$tmp"
mv -f -- "$tmp" "$target"
echo 'INDEX_INSTALLED __SHA__'
'''.replace("__URL__", url).replace("__SHA__", sha)
    if dry_run:
        print(script)
        return 0
    status, rc, output = run_script(script, timeout=120, wait=145, label="sync-index")
    print(output)
    if status != "Success" or rc not in (0, "0", None):
        raise SystemExit("ECS index.html 同步未成功")
    status, _, live = _fetch(SITE + "/", headers, timeout=20)
    if status != 200 or live != source:
        raise SystemExit("正式网页回读与发布源不一致")
    print("INDEX_MATCH sha256=" + sha)
    return 0


def verify():
    print("=== 本机校验 ECS ===")
    local_index = os.path.join(os.path.dirname(HERE), "tools", "index.html")
    with open(local_index, "rb") as f:
        local = f.read()
    st, hd, body = _fetch("http://%s/" % ECS_IP, {"Accept-Encoding": "identity"})
    print("GET / -> HTTP %s，%d B" % (st, len(body)))
    print("本地 index.html %d B sha256=%s" % (len(local), hashlib.sha256(local).hexdigest()))
    print("ECS  index.html %d B sha256=%s -> %s" % (
        len(body), hashlib.sha256(body).hexdigest(),
        "MATCH" if body == local else "MISMATCH"))
    st, hd, gz = _fetch("http://%s/" % ECS_IP, {"Accept-Encoding": "gzip"})
    print("gzip: HTTP %s, Content-Encoding=%s, 传输字节=%d（未压缩 %d）"
          % (st, hd.get("Content-Encoding"), len(gz), len(body)))
    for path, name in (("/api/status", "board API"), ("/board", "board 页"), ("/tt.json", "课表")):
        try:
            st, hd, b = _fetch("http://%s%s" % (ECS_IP, path), timeout=60)
            print("%-10s HTTP %s %d B" % (name, st, len(b)))
        except Exception as e:  # noqa: BLE001
            print("%-10s ERR %s" % (name, type(e).__name__))
    try:
        st, hd, b = _fetch("http://%s/pptfiles/__health" % ECS_IP, timeout=15)
        payload = json.loads(b.decode("utf-8", "replace") or "{}")
        print("%-10s HTTP %s files=%s bytes=%.2fMB warming=%s"
              % ("pptfiles", st, payload.get("files"), (payload.get("bytes") or 0) / 1048576.0,
                 payload.get("warming")))
        hd2 = None
        req = urllib.request.Request("http://%s/pptfiles/__health" % ECS_IP, method="HEAD")
        with urllib.request.urlopen(req, timeout=15) as r:
            hd2 = dict(r.headers)
        print("pptfiles   HEAD HTTP 200 content-length=%s" % (hd2.get("Content-Length"),))
    except Exception as e:  # noqa: BLE001
        print("%-10s ERR %s" % ("pptfiles", type(e).__name__))
    # 安全响应头 + /board 去索引（2026-11-23 合规整改验收）
    try:
        st, hd, _ = _fetch(SITE + "/", {"Accept-Encoding": "identity"}, timeout=20)
        for k in ("Strict-Transport-Security", "X-Content-Type-Options", "X-Frame-Options",
                  "Referrer-Policy", "Permissions-Policy",
                  "Content-Security-Policy-Report-Only", "X-Robots-Tag"):
            print("header %-36s %s" % (k, hd.get(k, "(缺失)")))
    except Exception as e:  # noqa: BLE001
        print("header ERR %s" % type(e).__name__)
    # 缓存分层回读（perf-audit cloud-01/02）：HTML/JSON 短缓存+重验证，静态资源长缓存
    for path in ("/", "/tt.json", "/showcase/", "/legal/manifest.json",
                 "/android/latest.json", "/assets/qr_tools.png"):
        try:
            st, hd, _ = _fetch(SITE + path, {"Accept-Encoding": "identity"}, timeout=20)
            print("cache %-26s HTTP %s Cache-Control=%s"
                  % (path, st, hd.get("Cache-Control", "(缺失)")))
        except Exception as e:  # noqa: BLE001
            print("cache %-26s ERR %s" % (path, type(e).__name__))
    # 拆分资源回读（web-01/02/03/19、cloud-08）：字节与 1 年 immutable 缓存头
    try:
        _, asset_refs = _asset_files()
    except SystemExit as exc:
        print("assets 预检 WARN: %s" % exc)
        asset_refs = []
    asset_total = 0
    for ref in asset_refs:
        try:
            st, hd, body = _fetch(SITE + "/" + ref, {"Accept-Encoding": "identity"}, timeout=20)
            local_path = os.path.join(os.path.dirname(HERE), "tools", ref.replace("/", os.sep))
            same = os.path.exists(local_path) and len(body) == os.path.getsize(local_path)
            asset_total += len(body)
            print("asset  %-26s HTTP %s %7d B cache=%s -> %s"
                  % (ref, st, len(body), hd.get("Cache-Control", "(缺失)"),
                     "OK" if same else "CHECK"))
        except urllib.error.HTTPError as exc:
            print("asset  %-26s ERR HTTP %s" % (ref, exc.code))
        except Exception as e:  # noqa: BLE001
            print("asset  %-26s ERR %s" % (ref, type(e).__name__))
    if asset_refs:
        print("拆分资源 %d 个、合计 %d B；HTML %d B（首屏 raw 合计 %d B）"
              % (len(asset_refs), asset_total, len(local), asset_total + len(local)))
    try:
        req = urllib.request.Request(SITE + "/board", method="HEAD")
        with urllib.request.urlopen(req, timeout=20) as r:
            print("header /board X-Robots-Tag          %s" % r.headers.get("X-Robots-Tag", "(缺失)"))
    except Exception as e:  # noqa: BLE001
        print("header /board ERR %s" % type(e).__name__)
    verify_app_links()
    return 0


def verify_app_links():
    """统一内容链接与平台关联文件的线上回读（docs/app-links/CONTRACT.md）。"""
    print("=== 内容链接与关联文件 ===")
    try:
        st, hd, body = _fetch(SITE + "/.well-known/assetlinks.json",
                              {"Accept-Encoding": "identity"}, timeout=20)
        payload = json.loads(body.decode("utf-8"))
        target = (payload[0] or {}).get("target") or {}
        prints = target.get("sha256_cert_fingerprints") or []
        print("assetlinks   HTTP %s type=%s package=%s sha256=%d"
              % (st, hd.get("Content-Type"), target.get("package_name"), len(prints)))
    except Exception as e:  # noqa: BLE001
        print("assetlinks   ERR %s" % type(e).__name__)
    try:
        st, hd, body = _fetch(SITE + "/.well-known/applinking.json",
                              {"Accept-Encoding": "identity"}, timeout=20)
        payload = json.loads(body.decode("utf-8"))
        apps = ((payload.get("applinking") or {}).get("apps") or [])
        print("applinking   HTTP %s type=%s apps=%s"
              % (st, hd.get("Content-Type"), [a.get("appIdentifier") for a in apps]))
    except Exception as e:  # noqa: BLE001
        print("applinking   ERR %s" % type(e).__name__)
    for path, name in (("/l/draw/d0000000000", "内容链接 /l/draw/"),
                       ("/l/notice/ctlinkprobe", "内容链接 /l/notice/"),
                       ("/l/course/2026-11-27/1-2", "内容链接 /l/course/"),
                       ("/l/file/ctlinkprobe", "内容链接 /l/file/")):
        try:
            st, hd, body = _fetch(SITE + path, {"Accept-Encoding": "identity"}, timeout=20)
            html = body.lstrip().lower().startswith(b"<!doctype html")
            print("%-22s HTTP %s html=%s bytes=%d" % (name, st, html, len(body)))
        except Exception as e:  # noqa: BLE001
            print("%-22s ERR %s" % (name, type(e).__name__))
    for path, name in (("/", "主页"), ("/legal/web/terms.html", "法律页"),
                       ("/api/status", "API")):
        try:
            st, hd, body = _fetch(SITE + path, {"Accept-Encoding": "identity"}, timeout=30)
            print("%-22s HTTP %s bytes=%d" % (name, st, len(body)))
        except Exception as e:  # noqa: BLE001
            print("%-22s ERR %s" % (name, type(e).__name__))
    try:
        st, hd, body = _fetch(SITE + "/.well-known/apple-app-site-association",
                              {"Accept-Encoding": "identity"}, timeout=15)
        print("aasa         HTTP %s（未部署 iOS 客户端时应为 404）" % st)
    except urllib.error.HTTPError as e:
        print("aasa         HTTP %s（未部署 iOS 客户端，符合预期）" % e.code)
    except Exception as e:  # noqa: BLE001
        print("aasa         ERR %s" % type(e).__name__)


# ---------------------------------------------------------------- main


def render(out_path=None, https=True, precompress=False):
    """只在本机渲染 Caddyfile（不连接 ECS），用于 caddy validate / 单测 / 评审 diff。"""
    text = _caddy_https(precompress=precompress) if https else _caddy_http(precompress=precompress)
    if out_path:
        with open(out_path, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(text)
        print("[render] 已写入 %s（%d B，%s%s）"
              % (out_path, len(text.encode("utf-8")), "https" if https else "http",
                 "，precompressed" if precompress else ""))
    else:
        sys.stdout.write(text)
    return 0


def main(argv=None):
    ap = argparse.ArgumentParser(description="ECS 静态站部署（云助手）")
    ap.add_argument("cmd", choices=["probe", "apply", "verify", "sync-index", "render"])
    ap.add_argument("--expected-sha", help="sync-index 使用的已通过自检的 index.html SHA-256")
    ap.add_argument("--https", action="store_true",
                    help="兼容旧参数：apply 默认已启用 HTTPS 站点块（保留此参数不报错）")
    ap.add_argument("--http-only", action="store_true",
                    help="仅 HTTP（仅在域名/证书尚未启用 HTTPS 时使用；已有 HTTPS 时会把 Caddy 写回 HTTP-only，慎用）")
    ap.add_argument("--precompress", action="store_true",
                    help="可选：apply/render 启用 .gz/.zst 预压缩侧车与 file_server precompressed（默认关闭）")
    ap.add_argument("--out", help="render 输出文件路径（默认打印到 stdout）")
    ap.add_argument("--dry-run", action="store_true", help="只打印远端脚本，不执行")
    ns = ap.parse_args(argv)
    if ns.cmd in ("apply", "sync-index") and not ns.dry_run:
        from release_gate import deny
        deny("ecs_site")

    if ns.cmd == "sync-index":
        if ns.expected_sha and not re.fullmatch(r"[\da-f]{64}", ns.expected_sha):
            ap.error("--expected-sha 需要 64 位小写十六进制 SHA-256")
        return sync_index(ns.expected_sha, ns.dry_run)
    if ns.cmd == "verify":
        return verify()
    if ns.cmd == "render":
        return render(ns.out, https=not ns.http_only, precompress=ns.precompress)
    if ns.cmd == "probe":
        script = PROBE_SCRIPT
        label = "probe"
    else:
        # 2026-11-12 教训：tool.furina.fun 的 HTTPS 已启用后，并行会话误跑 apply（旧默认 HTTP-only）
        # 会把 443 写没（21:23、21:40 两次事故）。默认改为 HTTPS，只有显式 --http-only 才降级。
        script = build_apply_script(https=not ns.http_only, precompress=ns.precompress)
        label = "apply"
    if ns.dry_run:
        print(script)
        if ns.cmd == "apply":
            print("\n# 注意：apply 成功后还会分片上传安装 PPT 文件缓存服务"
                  "（deploy/ecs_pptfiles.py：/opt/class-tools/pptfiles/app.py + "
                  "class-tools-pptfiles.service + 健康检查）")
            if not ns.precompress:
                print("# 提示：预压缩侧车默认关闭；确认 Caddy 2.6.2 `caddy validate` 通过后可用"
                      " apply --precompress 启用（cloud-03）")
        return 0
    st, rc, out = run_script(script, label=label,
                             timeout=300 if ns.cmd == "apply" else 120,
                             wait=480 if ns.cmd == "apply" else 180,
                             compress=ns.cmd == "apply")
    print(out)
    print("[结果] status=%s exit=%s" % (st, rc))
    if st != "Success" or rc not in (0, "0", None):
        return 1
    if ns.cmd == "apply":
        # PPT 文件缓存服务：代码 >16KB，不能塞进单条云助手命令，按分片上传安装
        try:
            import ecs_pptfiles
            print("\n[ecs_site] 安装/更新 PPT 文件缓存服务（分片上传 app.py）...")
            if ecs_pptfiles.install_service() != 0:
                print("[ecs_site] WARN PPT 文件缓存服务安装失败；站已更新，可重试："
                      " python deploy\\ecs_pptfiles.py deploy")
        except Exception as exc:  # noqa: BLE001
            print("[ecs_site] WARN PPT 文件缓存服务安装异常：%s" % exc.__class__.__name__)
        print()
        return verify()
    return 0


if __name__ == "__main__":
    sys.exit(main())

