# -*- coding: utf-8 -*-
"""_qa_v2 CDP 基座：headless Edge + Chrome DevTools Protocol 直连。

为什么不用 --virtual-time-budget + XHR 上报（现有 roster_check 的方式）：
需求 2/4/5 要验证「真实滚动 / 真实触摸手势」，必须用 **可信输入事件**
（Input.dispatchWheelEvent / Input.dispatchTouchEvent）；DOM 里 dispatchEvent
出来的 WheelEvent/TouchEvent 是 untrusted 的，浏览器不会真的滚动，无法作为证据。
另外 CDP 可以逐事件观察滚动位置、注入假身份、拦截网络、模拟移动视口与
prefers-reduced-motion，比虚拟时间更接近真机。

依赖：python `websocket-client`（本机已有）。不启动任何常驻服务（本地 HTTP 由调用方负责）。
"""
import json
import os
import socket
import subprocess
import tempfile
import time
import urllib.request

import websocket  # websocket-client

EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"


def _free_port():
    s = socket.socket()
    try:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]
    finally:
        s.close()


class Browser(object):
    """一个 headless Edge 进程；可开多个 page（target）。"""

    def __init__(self, edge=EDGE, window=(430, 900), extra_flags=None,
                 user_data_dir=None, startup_timeout=30):
        self.edge = edge
        self.port = _free_port()
        self.profile = user_data_dir or tempfile.mkdtemp(prefix="edgeqa_")
        self._owns_profile = user_data_dir is None
        args = [edge, "--headless=new", "--disable-gpu", "--no-first-run",
                "--no-default-browser-check", "--disable-extensions",
                "--disable-background-networking", "--disable-sync",
                "--hide-scrollbars", "--force-device-scale-factor=1",
                "--window-size=%d,%d" % (window[0], window[1]),
                "--remote-debugging-port=%d" % self.port,
                "--user-data-dir=" + self.profile, "about:blank"]
        if extra_flags:
            args = [edge] + extra_flags + args[1:]
        self._errf = tempfile.TemporaryFile()
        self.proc = subprocess.Popen(args, stdout=self._errf, stderr=self._errf)
        self._ws_host = "127.0.0.1:%d" % self.port
        self._session = None
        self._pid = None
        self._wait_devtools(startup_timeout)

    # ------------------------------------------------------------ 进程/调试端点
    def _http(self, path, method="GET"):
        url = "http://%s%s" % (self._ws_host, path)
        req = urllib.request.Request(url, method=method)
        with urllib.request.urlopen(req, timeout=10) as r:
            return json.loads(r.read().decode("utf-8"))

    def _wait_devtools(self, timeout):
        t0 = time.time()
        last = None
        while time.time() - t0 < timeout:
            try:
                self._http("/json/version")
                return
            except Exception as e:  # noqa: BLE001
                last = e
                if self.proc.poll() is not None:
                    raise RuntimeError("Edge 启动失败（退出码 %s）: %s" % (self.proc.returncode, self._err_tail()))
                time.sleep(0.15)
        raise RuntimeError("CDP 端口未就绪: %s" % last)

    def _err_tail(self, n=2000):
        try:
            self._errf.seek(0)
            return self._errf.read().decode("utf-8", "replace")[-n:]
        except Exception:
            return ""

    # ------------------------------------------------------------ target
    def new_page(self, url="about:blank"):
        # 新版 Chrome 要求 PUT；老版本 GET 也可
        try:
            info = self._http("/json/new?" + urllib.parse.quote(url, safe=""), method="PUT")
        except Exception:
            info = self._http("/json/new?" + urllib.parse.quote(url, safe=""))
        page = Page(self, info)
        page.navigate(url)
        return page

    def close(self):
        try:
            if self.proc and self.proc.poll() is None:
                try:
                    endpoint = self._http("/json/version")["webSocketDebuggerUrl"]
                    connection = websocket.create_connection(endpoint, timeout=2, suppress_origin=True)
                    try:
                        connection.send(json.dumps({"id": 1, "method": "Browser.close"}))
                    finally:
                        connection.close(timeout=1)
                    self.proc.wait(timeout=8)
                except (OSError, KeyError, ValueError, subprocess.TimeoutExpired, websocket.WebSocketException):
                    self.proc.kill()
                    self.proc.wait(timeout=15)
        finally:
            try:
                self._errf.close()
            except Exception:
                pass
            if self._owns_profile:
                import shutil
                shutil.rmtree(self.profile, ignore_errors=True)


class Page(object):
    """单个 CDP target 的会话；命令同步收发，事件走后台缓冲。"""

    def __init__(self, browser, info):
        self.browser = browser
        self.info = info
        self.target_id = info.get("id")
        ws_url = info.get("webSocketDebuggerUrl")
        if not ws_url:
            raise RuntimeError("target 无 webSocketDebuggerUrl: %r" % (info,))
        self.ws = websocket.create_connection(
            ws_url, timeout=60, enable_multithread=True, suppress_origin=True)
        self._id = 0
        self.events = []          # 全部 CDP 事件（按到达顺序）
        self._console = []        # console.error / 明确错误
        self._exceptions = []     # 未捕获异常
        self._log_entries = []    # Log.entryAdded（含网络/安全错误）
        self._net_requests = []
        self._pending_net = []    # 需要拦截响应时用（本脚手架只做 fetch mock，不用 Fetch 域）
        self._closed = False
        self.send("Page.enable")
        self.send("Runtime.enable")
        try:
            self.send("Log.enable")
        except Exception:
            pass
        try:
            self.send("Network.enable")
        except Exception:
            pass

    # ------------------------------------------------------------ 收发
    def send(self, method, params=None, timeout=30):
        if self._closed:
            raise RuntimeError("Page 已关闭")
        self._id += 1
        mid = self._id
        self.ws.send(json.dumps({"id": mid, "method": method, "params": params or {}}))
        t0 = time.time()
        while True:
            if time.time() - t0 > timeout:
                raise TimeoutError("CDP timeout: %s" % method)
            raw = self.ws.recv()
            if not raw:
                continue
            msg = json.loads(raw)
            if msg.get("id") == mid:
                if "error" in msg:
                    raise RuntimeError("%s -> %s" % (method, msg["error"]))
                return msg.get("result", {})
            self._dispatch(msg)

    def _dispatch(self, msg):
        method = msg.get("method", "")
        params = msg.get("params", {})
        self.events.append(msg)
        if len(self.events) > 4000:
            del self.events[:2000]
        if method == "Runtime.consoleAPICalled":
            args = []
            for a in params.get("args", []):
                if "value" in a:
                    args.append(a["value"])
                else:
                    args.append(a.get("description") or a.get("type") or "")
            text = " ".join(str(x) for x in args)
            if params.get("type") == "error":
                self._console.append(text)
        elif method == "Runtime.exceptionThrown":
            d = params.get("exceptionDetails", {})
            txt = d.get("text", "")
            ex = d.get("exception", {})
            if ex.get("description"):
                txt = ex["description"]
            self._exceptions.append(txt)
        elif method == "Log.entryAdded":
            e = params.get("entry", {})
            if e.get("level") in ("error",):
                self._log_entries.append("[%s] %s %s" % (e.get("source"), e.get("text"), e.get("url", "")))
        elif method == "Network.requestWillBeSent":
            self._net_requests.append(params.get("request", {}).get("url", ""))

    # ------------------------------------------------------------ 页面
    def navigate(self, url):
        self.send("Page.navigate", {"url": url})

    def wait_load(self, timeout=20):
        """等 load 事件；已 load 过的页面直接返回。"""
        t0 = time.time()
        while time.time() - t0 < timeout:
            try:
                st = self.evaluate("document.readyState")
                if st == "complete":
                    return True
            except Exception:
                pass
            time.sleep(0.1)
        return False

    def wait_for(self, expr, timeout=15, interval=0.08):
        """轮询 JS 表达式直到为真；返回是否成功。"""
        t0 = time.time()
        while time.time() - t0 < timeout:
            try:
                if self.evaluate(expr):
                    return True
            except Exception:
                pass
            time.sleep(interval)
        return False

    def sleep(self, sec):
        time.sleep(sec)

    def evaluate(self, expr, await_promise=False, timeout=30):
        res = self.send("Runtime.evaluate", {
            "expression": expr,
            "returnByValue": True,
            "awaitPromise": await_promise,
            "userGesture": False,
        }, timeout=timeout)
        if "exceptionDetails" in res:
            d = res["exceptionDetails"]
            raise RuntimeError("JS 异常: %s" % (d.get("exception", {}).get("description") or d.get("text")))
        return res.get("result", {}).get("value")

    def add_init_script(self, script, run_immediately=True):
        return self.send("Page.addScriptToEvaluateOnNewDocument",
                         {"source": script, "runImmediately": run_immediately})

    # ------------------------------------------------------------ 视口/媒体
    def set_device(self, width=430, height=900, dpr=2.0, mobile=True, touch=True):
        self.send("Emulation.setDeviceMetricsOverride", {
            "width": int(width), "height": int(height),
            "deviceScaleFactor": float(dpr), "mobile": bool(mobile),
        })
        self.send("Emulation.setTouchEmulationEnabled", {
            "enabled": bool(touch), "maxTouchPoints": 5,
        })
        # 保持 UA 为桌面 Edge（页面不按 UA 分支也要能测），仅移动视口 + 触摸
        return self

    def set_reduced_motion(self, reduce=True):
        self.send("Emulation.setEmulatedMedia", {
            "features": [{"name": "prefers-reduced-motion",
                          "value": "reduce" if reduce else "no-preference"}]
        })
        return self

    def set_mobile_ua(self, width=430):
        ua = ("Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) "
              "Chrome/126.0.0.0 Mobile Safari/537.36 EdgA/126.0.0.0")
        self.send("Emulation.setUserAgentOverride", {"userAgent": ua})
        return self

    # ------------------------------------------------------------ 输入事件（可信）
    def wheel(self, x, y, delta_y, delta_x=0):
        self.send("Input.dispatchMouseEvent", {
            "type": "mouseWheel", "x": int(x), "y": int(y),
            "deltaX": int(delta_x), "deltaY": int(delta_y),
            "pointerType": "mouse",
        })

    def mouse_wheel_steps(self, x, y, delta_y, steps=6, gap=0.05):
        for _ in range(steps):
            self.wheel(x, y, delta_y)
            time.sleep(gap)

    def scroll_gesture(self, x, y, delta_y, source="mouse", speed=800):
        """可信滚动手势（synthesizeScrollGesture）：跨 iframe 也能被浏览器路由，
        比 dispatchMouseEvent(mouseWheel) 更接近真实用户滚动。"""
        self.send("Input.synthesizeScrollGesture", {
            "x": int(x), "y": int(y), "xDistance": 0, "yDistance": int(delta_y),
            "gestureSourceType": source, "speed": speed, "repeatCount": 1,
        }, timeout=25)

    def touch_swipe(self, x1, y1, x2, y2, steps=10, gap=0.016):
        """可信触摸拖拽（单指）。"""
        pts = []
        for i in range(steps + 1):
            t = float(i) / steps
            pts.append((x1 + (x2 - x1) * t, y1 + (y2 - y1) * t))
        self.send("Input.dispatchTouchEvent", {
            "type": "touchStart",
            "touchPoints": [{"x": pts[0][0], "y": pts[0][1], "id": 0}],
        })
        for (px, py) in pts[1:]:
            self.send("Input.dispatchTouchEvent", {
                "type": "touchMove",
                "touchPoints": [{"x": px, "y": py, "id": 0}],
            })
            time.sleep(gap)
        self.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

    def touch_tap(self, x, y):
        self.send("Input.dispatchTouchEvent", {
            "type": "touchStart", "touchPoints": [{"x": x, "y": y, "id": 0}]})
        time.sleep(0.03)
        self.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

    def touch_begin(self, x, y):
        self.send("Input.dispatchTouchEvent", {
            "type": "touchStart", "touchPoints": [{"x": int(x), "y": int(y), "id": 0}]})

    def touch_move(self, x, y):
        self.send("Input.dispatchTouchEvent", {
            "type": "touchMove", "touchPoints": [{"x": int(x), "y": int(y), "id": 0}]})

    def touch_end(self, x, y):
        self.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

    def click(self, x, y):
        self.send("Input.dispatchMouseEvent", {"type": "mousePressed", "x": x, "y": y,
                                               "button": "left", "clickCount": 1})
        self.send("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": x, "y": y,
                                               "button": "left", "clickCount": 1})

    # ------------------------------------------------------------ 截图/日志
    def screenshot(self, path, full=False):
        params = {"format": "png"}
        if full:
            params["captureBeyondViewport"] = True
        try:
            res = self.send("Page.captureScreenshot", params, timeout=90)
        except Exception as e:  # noqa: BLE001
            return 0
        import base64
        data = base64.b64decode(res["data"])
        d = os.path.dirname(os.path.abspath(path))
        if d and not os.path.isdir(d):
            os.makedirs(d, exist_ok=True)
        with open(path, "wb") as fh:
            fh.write(data)
        return len(data)

    def console_errors(self):
        return list(self._console)

    def exceptions(self):
        return list(self._exceptions)

    def log_errors(self):
        return list(self._log_entries)

    def all_errors(self):
        return {"console": self.console_errors(), "exceptions": self.exceptions(),
                "log": self.log_errors()}

    def network_urls(self):
        return list(self._net_requests)

    def clear_errors(self):
        self._console[:] = []
        self._exceptions[:] = []
        self._log_entries[:] = []

    def close(self):
        if self._closed:
            return
        try:
            self.send("Page.close", timeout=3)
        except (RuntimeError, TimeoutError, OSError, websocket.WebSocketException):
            pass
        finally:
            self._closed = True
            self.ws.close()


# urllib.parse import 延迟（避免顶部多行 import 顺序）
import urllib.parse  # noqa: E402
