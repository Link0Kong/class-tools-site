/* Attended browser host. System pickers run only inside the corresponding host gesture. */
(() => {
  "use strict";
  const network = () => navigator.connection?.effectiveType ? "浏览器估计 · " + navigator.connection.effectiveType.toUpperCase() : "";
  function mount(container, signal, changed, authenticated) {
    container.innerHTML = '<details class="rd-host-card"><summary><span><strong>共享这台电脑</strong><small>同账号设备可访问你选择的内容</small></span><span class="rd-host-state">设置共享</span></summary>' +
      '<div class="rd-host-body"><label>设备名称<input data-host-name maxlength="60" value="我的电脑" autocomplete="off"></label>' +
      '<fieldset><legend>共享文件</legend><div class="rd-host-choices"><button type="button" class="rd-btn" data-host-dir>选择文件夹</button>' +
      '<button type="button" class="rd-btn" data-host-pick>选择文件</button><input type="file" multiple hidden data-host-files></div>' +
      '<p data-host-path>尚未选择文件</p><label><input type="checkbox" data-host-write>允许向所选文件夹上传</label></fieldset>' +
      '<details data-host-windows><summary>关联 Windows 客户端的共享窗口</summary><label>本机 Windows 端显示的一次性关联码<input data-folder-code maxlength="22" autocomplete="off" spellcheck="false" placeholder="输入后选择文件夹或文件"></label></details>' +
      '<label><input type="checkbox" data-host-screen>允许请求屏幕预览，每次在这台电脑上确认</label>' +
      '<p class="rd-host-note">文件直接保存到所选目录，单个文件最多 64 MiB。保持本页打开，离开远程控制工具会结束共享。</p>' +
      '<div class="rd-host-choices"><button type="button" class="rd-btn rd-primary" data-host-start>开始共享</button>' +
      '<button type="button" class="rd-btn" data-host-stop hidden>停止共享</button></div><p role="status" data-host-msg></p>' +
      '<div data-host-requests></div></div></details>';
    const q = s => container.querySelector(s);
    const panel = q("details"), path = q("[data-host-path]"), msg = q("[data-host-msg]"),
      name = q("[data-host-name]"), write = q("[data-host-write]"), screen = q("[data-host-screen]"),
      start = q("[data-host-start]"), stopButton = q("[data-host-stop]"), chooser = q("[data-host-files]");
    const code = q("[data-folder-code]");
    const lifetime = new AbortController(), peers = new Map();
    let directory = null, files = [], current = null, epoch = 0, timer, pending = false, closed = false, selecting = false;
    function paint() {
      const busy = !!current || pending;
      for (const el of [name, q("[data-host-pick]"), chooser]) el.disabled = busy || selecting;
      q("[data-host-dir]").disabled = busy || selecting || !window.showDirectoryPicker;
      write.disabled = busy || selecting || !window.showDirectoryPicker || files.length > 0;
      code.disabled = busy;
      if (code.value.trim()) screen.checked = false;
      screen.disabled = busy || !!code.value.trim() || !navigator.mediaDevices?.getDisplayMedia;
      start.hidden = busy; start.disabled = selecting || !name.value.trim();
      stopButton.hidden = !busy;
      const count = [...peers.values()].filter(p => p.phase === "live").length;
      q(".rd-host-state").textContent = current ? "共享中 · " + count + " 个连接" : pending ? "连接中" : "设置共享";
      path.textContent = directory ? "共享目录 · " + directory.name : files.length ? "已选择 " + files.length + " 个文件，只读" : "尚未选择文件，仅提供已开启的能力";
      const list = q("[data-host-requests]");
      list.replaceChildren();
      for (const [key, peer] of peers) {
        if (peer.kind !== "screen") continue;
        const row = document.createElement("div"); row.className = "rd-host-request";
        const label = document.createElement("strong");
        label.textContent = peer.phase === "asking" ? "同账号设备请求查看屏幕" : peer.phase === "live" ? "屏幕预览中" : "正在连接屏幕";
        row.append(label);
        const button = (label, action) => {
          const b = document.createElement("button"); b.type = "button"; b.className = "rd-btn"; b.textContent = label; b.dataset.hostAction = action;
          b.onclick = () => act(key, action); row.append(b);
        };
        if (peer.phase === "asking") { button("选择共享屏幕", "allow"); button("拒绝", "deny"); }
        else button("结束预览", "end");
        list.append(row);
      }
    }
    function release(p) {
      if (peers.get(p.peer) !== p) return;
      peers.delete(p.peer); p.controller.abort();
      clearTimeout(p.timeout); p.detach?.(); p.control?.close(); p.pc?.close();
      p.stream?.getTracks().forEach(t => t.stop());
      paint();
    }
    async function reject(p) {
      const h = current;
      if (h) await signal("answer", {device:h.id, key:h.key, peer:p.peer, deny:true}, lifetime.signal).catch(() => {});
    }
    function act(key, action) {
      const p = peers.get(key);
      if (!p) return;
      if (action === "end" || action === "deny") { reject(p); release(p); return; }
      if (p.phase !== "asking" || !current?.screen) return;
      // The browser's permission dialog requires the original trusted click.
      const selection = navigator.mediaDevices.getDisplayMedia({video:true, audio:false});
      establish(p, selection);
    }
    async function establish(p, selection) {
      const h = current;
      p.phase = "negotiating"; paint();
      try {
        if (selection) {
          const stream = await selection;
          if (p.controller.signal.aborted) { stream.getTracks().forEach(t => t.stop()); return; }
          p.stream = stream;
          stream.getVideoTracks()[0].addEventListener("ended", () => release(p), {once:true});
        }
        const config = await signal("ice", {device:h.id}, p.controller.signal);
        const pc = p.pc = new RTCPeerConnection({iceServers:config.iceServers});
        pc.onconnectionstatechange = () => {
          if (pc.connectionState === "connected") { clearTimeout(p.timeout); p.phase = "live"; paint(); }
          if (pc.connectionState === "failed" || pc.connectionState === "closed") release(p);
          if (pc.connectionState === "disconnected") {
            clearTimeout(p.timeout); p.timeout = setTimeout(() => release(p), 10000);
          }
        };
        pc.ondatachannel = e => {
          if (p.kind === "screen" && e.channel.label === "class-tools-preview-v1" && !p.control) {
            p.control = e.channel;
            e.channel.addEventListener("close", () => release(p), {once:true});
            return;
          }
          if (p.kind !== "files" || e.channel.label !== "class-tools-files-v1" || p.detach) { e.channel.close(); return; }
          p.detach = h.store.serve(e.channel);
          e.channel.addEventListener("close", () => release(p), {once:true});
        };
        await pc.setRemoteDescription({type:"offer", sdp:p.sdp});
        if (p.stream) pc.addTrack(p.stream.getVideoTracks()[0], p.stream);
        if (p.kind === "files" && pc.getTransceivers().length) throw Error("文件连接包含无效的媒体请求");
        const sdp = await window.CTRemotePeer.localSdp(pc, await pc.createAnswer(), p.controller.signal);
        p.publishing = true;
        await signal("answer", {device:h.id, key:h.key, peer:p.peer, sdp}, p.controller.signal);
        if (pc.connectionState !== "connected") p.timeout = setTimeout(() => release(p), 25000);
      } catch (e) {
        if (!p.controller.signal.aborted) {
          msg.textContent = e.name === "NotAllowedError" ? "已取消屏幕授权" : "连接未建立 · " + e.message;
          await reject(p); release(p);
        }
      }
    }
    async function poll(h) {
      if (h !== current) return;
      try {
        const result = await signal("poll", {device:h.id, key:h.key, network:network()}, h.controller.signal);
        if (h !== current) return;
        h.lastSeen = Date.now();
        if (h.retrying) { h.retrying = false; msg.textContent = "设备服务已重新连接"; }
        const offered = new Set(result.offers.map(r => r.peer));
        for (const p of peers.values()) if (p.phase !== "live" && !p.publishing && !offered.has(p.peer)) release(p);
        for (const item of result.offers) {
          if (peers.has(item.peer)) continue;
          const p = {...item, phase:"asking", controller:new AbortController()};
          if (peers.size >= 8) { reject(p); continue; }
          peers.set(p.peer, p);
          if (p.kind === "files" && h.store) establish(p);
          else if (p.kind === "screen" && h.screen) { panel.open = true; paint(); }
          else { reject(p); release(p); }
        }
      } catch (e) {
        if (h !== current) return;
        if ([401,403,404,410].includes(e.status) || Date.now() - h.lastSeen > 65000) {
          stop("共享已结束 · " + e.message); return;
        }
        h.retrying = true; msg.textContent = "设备服务连接中断，正在重试";
      }
      if (current === h) timer = setTimeout(() => poll(h), 1800);
    }
    function stop(reason) {
      ++epoch; clearTimeout(timer); pending = false;
      const h = current; current = null;
      if (h) {
        h.controller.abort();
        for (const p of [...peers.values()]) release(p);
        signal("stop", {device:h.id, key:h.key}).catch(() => {});
      }
      directory = null; files = []; chooser.value = ""; write.checked = screen.checked = false;
      code.value = ""; selecting = false; msg.textContent = reason || "已停止共享"; paint(); changed();
    }
    start.onclick = async () => {
      if (pending || current || selecting) return;
      const attempt = ++epoch; pending = true; msg.textContent = ""; paint();
      try {
        const label = name.value.trim(), allowedScreen = screen.checked && !!navigator.mediaDevices?.getDisplayMedia;
        const hasFiles = !!directory || files.length > 0, writable = !!directory && write.checked;
        if ((hasFiles || allowedScreen) && !window.RTCPeerConnection) throw Error("此浏览器无法共享文件或屏幕");
        const system = navigator.userAgentData?.platform || navigator.platform || "";
        const folderCode = code.value.replace(/[\s-]/g,"").toLowerCase();
        if (folderCode && (!/^[a-f0-9]{16}$/.test(folderCode) || !hasFiles)) throw Error("请输入 Windows 端的 16 位关联码，并选择要授权的目录或文件");
        const entry = await signal("register", {name:label, system, network:network(), files:hasFiles, write:writable, screen:allowedScreen, folderCode});
        if (attempt !== epoch || closed) { signal("stop", {device:entry.id, key:entry.key}).catch(() => {}); return; }
        current = {...entry, screen:allowedScreen, lastSeen:Date.now(), controller:new AbortController(),
          store:hasFiles ? window.CTRemoteFiles.share({directory, files, write:writable,
            authorized:() => current?.id === entry.id && Date.now()-current.lastSeen < 65000 && authenticated()}) : null};
        pending = false; code.value = "";
        msg.textContent = entry.parentDevice ? "已关联本机 Windows 窗口，文件出现在同一设备工作台。保持此页打开。" : "请在另一台设备登录同一账号，打开「远程控制 → 我的电脑」。";
        paint(); changed(); poll(current);
      } catch (e) { if (attempt === epoch) { pending = false; msg.textContent = e.message; paint(); } }
    };
    q("[data-host-dir]").onclick = async () => {
      const version = epoch;
      selecting = true; paint();
      try {
        const handle = await window.showDirectoryPicker({mode:write.checked ? "readwrite" : "read"});
        if (version === epoch) { directory = handle; files = []; chooser.value = ""; msg.textContent = ""; }
      } catch (e) { if (e.name !== "AbortError") msg.textContent = e.message; }
      finally { if (version === epoch) { selecting = false; paint(); } }
    };
    write.onchange = async () => {
      if (!write.checked || !directory) return;
      const version = epoch; selecting = true; paint();
      try {
        if (await directory.requestPermission({mode:"readwrite"}) !== "granted") throw Error("电脑端未授权写入目录");
      } catch (e) { if (version === epoch) { write.checked = false; msg.textContent = e.message; } }
      finally { if (version === epoch) { selecting = false; paint(); } }
    };
    q("[data-host-pick]").onclick = () => chooser.click();
    chooser.onchange = () => {
      if (!chooser.files.length || current || pending) return;
      const selected = Array.from(chooser.files);
      if (selected.length > 4096 || new Set(selected.map(f => f.name)).size !== selected.length) {
        msg.textContent = "请选择最多 4096 个名称各不相同的文件"; chooser.value = ""; return;
      }
      directory = null; files = selected; write.checked = false; msg.textContent = ""; paint();
    };
    stopButton.onclick = () => stop();
    name.oninput = code.oninput = paint;
    const url = new URL(location.href);
    if (url.searchParams.get("remoteShare") === "1") {
      panel.open = q("[data-host-windows]").open = true;
      url.searchParams.delete("remoteShare"); history.replaceState(history.state,"",url);
    }
    paint();
    return {get id() { return current?.id; }, get parentDevice() { return current?.parentDevice; }, get active() { return !!current || pending; }, stop,
      dispose() { closed = true; stop(); lifetime.abort(); container.replaceChildren(); }};
  }
  window.CTRemoteHost = {mount};
})();
