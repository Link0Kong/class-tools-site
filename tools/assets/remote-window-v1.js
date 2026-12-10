/* One explicitly approved Windows application window. Frames and ordered input share a lease. */
(() => {
  "use strict";
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const keys = new Set("ControlLeft ControlRight ShiftLeft ShiftRight ArrowLeft ArrowRight ArrowUp ArrowDown Home End PageUp PageDown Backspace Delete Enter Tab KeyA KeyC KeyV KeyX KeyZ".split(" "));
  async function open(call, device, {signal, control, onState, onGeometry}, finished) {
    const life = new AbortController(), mode = control ? "control" : "view";
    let ticket, monitor, frame, container, granted = false, closed = false, ready = false;
    let seq = 0, geometry = 0, batch = 0, timer, typing = false, pending = [], dropping = null, level = "";
    const api = (action, extra = {}) => call("window/"+action, {...ticket, ...extra}, life.signal);
    function close() {
      if (closed) return;
      closed = true; clearTimeout(timer); life.abort(); pending = [];
      signal.removeEventListener("abort", close);
      if (ticket) call("window/end", ticket).catch(() => {});
      finished(); container = frame = null;
    }
    function lost() { if (closed) return; close(); if (ready) onState("disconnected"); }
    async function refresh() {
      const data = await api("watch", {after:seq});
      level = data.level;
      if (!data.jpeg || closed) return;
      const picture = new Image();
      picture.alt = "电脑端授权的 Windows 应用窗口"; picture.draggable = false;
      picture.src = "data:image/jpeg;base64," + data.jpeg;
      await picture.decode();
      if (closed) return;
      const changed = geometry !== data.geometry;
      seq = data.seq; geometry = data.geometry;
      monitor = {id:"window", name:"授权应用窗口", width:data.width, height:data.height};
      frame = picture;
      if (container) container.replaceChildren(frame);
      if (changed && ready) { pending.length = 0; onGeometry?.(monitor); }
    }
    async function watch() {
      while (!closed) {
        await wait(document.hidden ? 1200 : 150);
        if (closed) return;
        try { await refresh(); } catch { lost(); }
      }
    }
    async function flush() {
      if (typing || closed || !pending.length || !granted) return;
      typing = true;
      try {
        while (!closed && granted && pending.length) {
          const events = pending.splice(0,32);
          const next = batch + 1;
          const reply = await api("input", {batch:next, geometry, events});
          if (reply.batch !== next) throw Error("电脑未确认这批输入");
          batch = next;
        }
      } catch (error) { if (granted || error.status !== 403) lost(); }
      finally { typing = false; }
    }
    function input(e) {
      if (!granted || closed) return;
      if (e.type === "key" && !keys.has(e.code)) return;
      if (e.type === "pointer" && e.action === "move" && pending.at(-1)?.action === "move") pending.pop();
      if (e.type === "text") {
        const chars = [...e.text.replace(/\r\n?/g,"\n")].filter(c => c >= " " || c === "\n" || c === "\t");
        for (let i=0; i<chars.length; i+=256) pending.push({type:"text",text:chars.slice(i,i+256).join("")});
      } else if (e.type === "wheel") {
        pending.push({...e,dx:Math.max(-4000,Math.min(4000,e.dx)),dy:Math.max(-4000,Math.min(4000,e.dy))});
      } else pending.push(e);
      if (pending.length > 128) { lost(); return; }
      if (!typing) { clearTimeout(timer); timer=setTimeout(flush, e.type === "release" ? 0 : 12); }
    }
    async function requestControl() {
      if (dropping) await dropping;
      let status = await api("mode", {mode:"control"});
      while (!closed && status.level !== "control") {
        if (status.want !== "control") throw Error("电脑端未批准操控，当前仍可查看");
        await wait(260); status = await api("watch", {after:seq});
      }
      if (closed) throw Error("窗口会话已结束");
      granted = true;
    }
    function dropControl() {
      if (!granted || closed) return;
      granted = false; pending = [];
      dropping = api("mode", {mode:"view"}).catch(lost).finally(() => { dropping = null; });
    }
    if (signal.aborted) throw window.CTRemotePeer.aborted();
    signal.addEventListener("abort", close, {once:true});
    try {
      const invite = await call("window/open", {device, mode, client:"web"}, life.signal);
      ticket = {device, peer:invite.peer, key:invite.key};
      const until = Date.now() + 60000;
      while (!frame) {
        if (Date.now() > until) throw Error("等待窗口画面超时，请重新请求");
        if (closed) throw window.CTRemotePeer.aborted();
        await refresh(); if (!frame) await wait(220);
      }
      granted = !!control && level === "control"; ready = true; watch();
      return {get monitor(){return monitor;}, get monitors(){return [monitor];}, selectMonitor:async()=>monitor,
        attach(node){container=node;node.replaceChildren(frame);}, input, close, requestControl, dropControl};
    } catch (e) { close(); throw e; }
  }
  window.CTRemoteWindow = {open};
})();
