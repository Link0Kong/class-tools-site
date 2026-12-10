/* Built-in attended provider. Native providers can still be injected by the site host. */
(() => {
  "use strict";
  function create({headers}) {
    const {signalClient, dial, rpc, aborted} = window.CTRemotePeer;
    const {LIMIT, CHUNK, encode, decode} = window.CTRemoteFiles;
    const signalCall = signalClient(headers), fileLinks = new Map(), tasks = new Map(), screens = new Map();
    const lifetime = new AbortController();
    let host = null, disposed = false, lastList = 0, windowDevices = new Set(), fileDevices = new Map();
    function dropLink(device, link) {
      if (fileLinks.get(device) !== link) return;
      fileLinks.delete(device);
      link.rpc?.close(); link.dial.close();
    }
    function filesLink(device) {
      if (disposed) throw aborted();
      const hit = fileLinks.get(device);
      if (hit) return hit.ready;
      const link = {target:fileDevices.get(device) || device};
      link.dial = dial(signalCall, link.target, "files", pc => {
        const channel = pc.createDataChannel("class-tools-files-v1", {ordered:true});
        link.rpc = rpc(channel, () => dropLink(device, link));
        return {ready:() => channel.readyState === "open"};
      });
      fileLinks.set(device, link);
      link.ready = link.dial.connect().then(() => link.rpc).catch(e => { dropLink(device, link); throw e; });
      return link.ready;
    }
    async function listDevices() {
      const seq = ++lastList;
      try {
        const {devices} = await signalCall("list", {}, lifetime.signal);
        if (!Array.isArray(devices)) throw Error("设备服务返回了无效清单");
        if (seq === lastList) {
          windowDevices = new Set(devices.filter(d => d.source === "windows-window").map(d => d.id));
          fileDevices = new Map(devices.filter(d => d.fileDevice).map(d => [d.id, d.fileDevice]));
          const online = new Map(devices.filter(d => d.availability === "online").map(d => [d.id, d]));
          for (const [key, link] of fileLinks) if (!online.get(key)?.permissions.includes("files.list") || (fileDevices.get(key) || key) !== link.target) dropLink(key, link);
          for (const s of [...screens.values()]) if (!online.get(s.device)?.permissions.includes("screen.view")) s.end();
        }
        return devices.filter(d => d.id !== host?.id && d.id !== host?.parentDevice);
      } catch (e) {
        if ([401,403].includes(e.status) && seq === lastList) {
          for (const [key, link] of fileLinks) dropLink(key, link);
          for (const s of [...screens.values()]) s.end();
          if (host?.active) host.stop("登录授权已失效，共享已结束");
        }
        throw e;
      }
    }
    async function listDirectory(device, directoryId) {
      const link = await filesLink(device);
      let page = await link.call("dir", {directoryId});
      const result = {id:page.id, path:page.path, breadcrumbs:page.breadcrumbs, entries:[]};
      for (;;) {
        if (!Array.isArray(page.entries) || result.entries.length + page.entries.length > 4096) throw Error("目录响应无效");
        result.entries.push(...page.entries);
        if (!page.next) return result;
        if (!page.entries.length) throw Error("目录游标无效");
        page = await link.call("dir", {directoryId:result.id, cursor:page.next});
      }
    }
    async function beginTransfer(a) {
      if (a.signal.aborted) throw aborted();
      if (!Number.isSafeInteger(a.size) || a.size < 0 || a.size > LIMIT) throw Error("网页共享单文件上限为 64 MiB");
      const link = await filesLink(a.deviceId);
      if (a.signal.aborted) throw aborted();
      const info = await link.call("begin", {request:a.requestId, direction:a.direction, directoryId:a.directoryId,
        name:a.name, size:a.size, entryId:a.entryId});
      const buffered = [...tasks.values()].filter(t => t.direction === "download").reduce((n,t) => n+t.size, 0);
      if (a.signal.aborted || info.size !== a.size || (a.direction === "download" && buffered + info.size > 2*LIMIT)) {
        await link.call("cancel", {id:info.id}).catch(() => {});
        if (a.signal.aborted) throw aborted();
        throw Error(info.size !== a.size ? "文件已更新，请刷新目录后重试" : "同时接收的文件超过 128 MiB");
      }
      tasks.set(info.id, {link, size:info.size, direction:a.direction, file:a.file, offset:0, parts:[], flight:Promise.resolve()});
      return info;
    }
    async function cancelTransfer(id) {
      const t = tasks.get(id);
      if (!t) return;
      tasks.delete(id);
      await t.link.call("cancel", {id}).catch(() => {});
    }
    function runTransfer(id, options) {
      const t = tasks.get(id);
      if (!t) return Promise.reject(Error("文件任务已结束"));
      // Drain any acknowledged chunks from a prior run before reconciling its offset.
      const next = t.flight.catch(() => {}).then(() => transferBytes(id, options));
      t.flight = next;
      return next;
    }
    async function transferBytes(id, {signal, onProgress, onCommitting}) {
      const t = tasks.get(id);
      if (!t) throw Error("文件任务已结束");
      const active = () => { if (signal.aborted || !tasks.has(id) || disposed) throw aborted(); };
      const upload = t.direction === "upload";
      let finishing = false;
      try {
        active();
        const state = await t.link.call("checkpoint", {id});
        let offset = upload ? state.offset : t.offset;
        if (state.size !== t.size || !Number.isSafeInteger(offset) || offset < 0 || offset > t.size ||
            (offset !== t.size && offset % CHUNK)) throw Error("断点已失效，请重新传输");
        active(); onProgress(offset, t.size);
        while (offset < t.size) {
          active();
          const end = Math.min(t.size, offset + CHUNK * 6);
          const batch = upload ? new Uint8Array(await t.file.slice(offset,end).arrayBuffer()) : null;
          active();
          const pending = [];
          for (let at = offset; at < end; at += CHUNK) {
            const length = Math.min(CHUNK, end-at);
            if (upload) {
              const data = encode(batch.subarray(at-offset, at-offset+length));
              pending.push(t.link.call("write", {id, offset:at, data}).then(r => {
                if (r.offset !== at+length) throw Error("电脑端确认的进度不符");
              }));
            } else {
              pending.push(t.link.call("read", {id, offset:at}).then(r => {
                const bytes = decode(r.data);
                if (r.offset !== at || bytes.length !== length) throw Error("下载分片长度或位置不符");
                return bytes;
              }));
            }
          }
          const results = await Promise.all(pending);
          active();
          if (!upload) t.parts.push(...results);
          offset = end; t.offset = end; onProgress(offset, t.size);
        }
        active();
        finishing = true;
        if (upload) onCommitting?.();
        let receipt;
        try { receipt = await t.link.call("finish", {id}); }
        catch (e) { throw Error(upload ? "未取得写入回执，请核对目标目录 · " + e.message : e.message); }
        if (receipt.size !== t.size) throw Error("文件大小验证失败");
        tasks.delete(id);
        return upload ? {saved:true} : {blob:new Blob(t.parts)};
      } catch (e) {
        if (finishing || (!signal.aborted && !e.retryable)) await cancelTransfer(id);
        throw e;
      }
    }
    async function openDesktop(device, options) {
      const {signal, onState} = options;
      if (disposed || signal.aborted) throw aborted();
      const key = crypto.randomUUID();
      if (windowDevices.has(device)) {
        const owner = new AbortController(), end = () => owner.abort();
        signal.addEventListener("abort", end, {once:true});
        screens.set(key, {device, end:() => {end(); onState("disconnected");}});
        return window.CTRemoteWindow.open(signalCall, device, {...options, signal:owner.signal}, () => {
          signal.removeEventListener("abort", end); screens.delete(key);
        });
      }
      let video, stream, control, sessionReady = false, ended = false;
      const connection = dial(signalCall, device, "screen", pc => {
        video = document.createElement("video"); video.muted = true; video.playsInline = true;
        pc.addTransceiver("video", {direction:"recvonly"});
        control = pc.createDataChannel("class-tools-preview-v1");
        control.onclose = end;
        pc.ontrack = e => {
          if (ended) return;
          stream = new MediaStream([e.track]);
          video.srcObject = stream; video.play().catch(() => {});
          e.track.onended = end;
        };
        pc.onconnectionstatechange = () => {
          if (!sessionReady || ended) return;
          if (pc.connectionState === "failed" || pc.connectionState === "closed") end();
          else if (pc.connectionState === "disconnected") onState("reconnecting");
          else if (pc.connectionState === "connected") onState("connected");
        };
        return {ready:() => control.readyState === "open" && video.videoWidth > 0};
      });
      function close() {
        if (ended) return;
        ended = true; screens.delete(key); signal.removeEventListener("abort", close);
        control?.close(); connection.close();
        if (video) video.srcObject = null;
        stream?.getTracks().forEach(t => t.stop());
      }
      function end() { if (ended) return; const notify = sessionReady; close(); if (notify) onState("disconnected"); }
      screens.set(key, {device, end});
      signal.addEventListener("abort", close, {once:true});
      try {
        await connection.connect();
        if (ended) throw aborted();
        const monitor = {id:"shared", name:"电脑端选择的画面", width:video.videoWidth, height:video.videoHeight};
        video.srcObject = null; sessionReady = true;
        return {stream, monitor, frameGeometry:true, monitors:[monitor], selectMonitor:async () => monitor, close,
          input(e) { if (e.type !== "release") throw Error("网页共享只允许查看屏幕"); }};
      } catch (e) { close(); throw e; }
    }
    return {listDevices, listDirectory, beginTransfer, runTransfer, cancelTransfer, openDesktop,
      getStatus:async device => (await signalCall("status", {device}, lifetime.signal)).sample,
      mountHost(container, changed) { host = window.CTRemoteHost.mount(container, signalCall, changed, () => !!headers()["X-Device-Id"]); return host; },
      dispose() {
        disposed = true; lifetime.abort(); host?.dispose();
        for (const s of [...screens.values()]) s.end();
        for (const [key, link] of fileLinks) dropLink(key, link);
        tasks.clear();
      }};
  }
  window.CTRemoteBrowser = {create};
})();
