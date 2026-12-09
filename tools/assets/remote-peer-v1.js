/* Same-account signaling, scoped to the current page. Only SDP travels through /drop. */
(() => {
  "use strict";
  const aborted = () => new DOMException("操作已取消", "AbortError");
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  function signalClient(headers) {
    return async function signal(action, body = {}, signal) {
      const auth = headers();
      if (!auth["X-Device-Id"]) throw Object.assign(Error("请重新登录后打开工作台"), {status:401});
      const controller = new AbortController();
      const relay = () => controller.abort();
      if (signal?.aborted) throw aborted();
      signal?.addEventListener("abort", relay, {once:true});
      const timeout = setTimeout(relay, 9000);
      try {
        const response = await fetch("/drop/remote/" + action, {
          method:"POST", cache:"no-store", credentials:"same-origin", redirect:"error",
          keepalive:action === "stop" || action === "close",
          headers:{"Content-Type":"application/json", "X-Device-Id":auth["X-Device-Id"]},
          body:JSON.stringify(body), signal:controller.signal
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.ok) {
          const hint = response.status === 404 || response.ok ? "电脑共享服务尚未接入此站点" : "连接设备服务失败";
          throw Object.assign(Error(data.reason || hint), {status:response.status});
        }
        return data;
      } finally {
        clearTimeout(timeout);
        signal?.removeEventListener("abort", relay);
      }
    };
  }

  async function localSdp(pc, description, signal) {
    await pc.setLocalDescription(description);
    const until = Date.now() + 6500;
    while (pc.iceGatheringState !== "complete" && Date.now() < until) {
      if (signal.aborted || pc.signalingState === "closed") throw aborted();
      await sleep(60);
    }
    if (signal.aborted) throw aborted();
    return pc.localDescription.sdp;
  }

  // The caller owns this connection and can close it during any negotiation step.
  function dial(signalCall, device, kind, prepare) {
    const controller = new AbortController(), signal = controller.signal;
    let pc, ticket;
    function forget() {
      if (!ticket) return;
      const body = ticket;
      ticket = null;
      signalCall("close", body).catch(() => {});
    }
    function close() {
      controller.abort(); forget(); pc?.close();
    }
    async function connect() {
      try {
        if (!window.RTCPeerConnection) throw Error("此浏览器无法建立设备直连");
        const config = await signalCall("ice", {device}, signal);
        pc = new RTCPeerConnection({iceServers:config.iceServers});
        const resource = prepare(pc);
        const sdp = await localSdp(pc, await pc.createOffer(), signal);
        const reply = await signalCall("offer", {device, kind, sdp}, signal);
        ticket = {device, peer:reply.peer, key:reply.key};
        const end = Date.now() + 85000;
        for (;;) {
          if (signal.aborted) throw aborted();
          const answer = await signalCall("receive", ticket, signal);
          if (answer.state === "denied") throw Error(kind === "screen" ? "电脑端已拒绝本次预览" : "电脑端未接受文件连接");
          if (answer.state === "accepted") {
            await pc.setRemoteDescription({type:"answer", sdp:answer.sdp});
            break;
          }
          if (Date.now() >= end) throw Error("电脑端未在时限内响应");
          await sleep(550);
        }
        const deadline = Date.now() + 18000;
        while (pc.connectionState !== "connected" || !resource.ready()) {
          if (signal.aborted) throw aborted();
          if (pc.connectionState === "failed" || Date.now() >= deadline) throw Error("设备直连失败，请检查同一局域网或站点的中继配置");
          await sleep(65);
        }
        forget();
        return resource;
      } catch (error) {
        close();
        throw error;
      }
    }
    return {connect, close};
  }

  function rpc(channel, disconnected) {
    let seq = 0, closed = false;
    const requests = new Map();
    function finish(id, callback) {
      const req = requests.get(id);
      if (!req) return;
      requests.delete(id);
      clearTimeout(req.timer);
      callback(req);
    }
    function close() {
      if (closed) return;
      closed = true;
      for (const id of requests.keys()) finish(id, r => r.reject(Error("文件连接已断开")));
      disconnected();
    }
    channel.addEventListener("close", close);
    channel.addEventListener("error", close);
    channel.addEventListener("message", event => {
      try {
        const {id, result, error} = JSON.parse(event.data);
        finish(id, req => error ? req.reject(Error(error)) : req.resolve(result));
      } catch { close(); }
    });
    function call(op, args = {}) {
      if (closed || channel.readyState !== "open") return Promise.reject(Error("文件通道已关闭"));
      const id = ++seq;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => finish(id, r => r.reject(Object.assign(Error("电脑端响应超时，可在本次连接中重试"), {retryable:true}))), 20000);
        requests.set(id, {resolve, reject, timer});
        try { channel.send(JSON.stringify({id, op, args})); }
        catch (e) { finish(id, r => r.reject(e)); }
      });
    }
    return {call, close};
  }
  window.CTRemotePeer = {signalClient, dial, localSdp, rpc, aborted};
})();
