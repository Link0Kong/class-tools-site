/* The host resolves opaque IDs to handles explicitly given to this browser tab. */
(() => {
  "use strict";
  const LIMIT = 64 * 1024 * 1024, CHUNK = 11 * 1024, PAGE = 24;
  const rootID = "shared";
  const id = () => crypto.randomUUID();
  const encode = bytes => btoa(String.fromCharCode(...bytes));
  const decode = data => Uint8Array.from(atob(data), c => c.charCodeAt(0));
  const validName = name => typeof name === "string" && name.length > 0 && name.length <= 240 &&
    !/[<>:"/\\|?*\x00-\x1f]/.test(name) && !/[. ]$/.test(name) && !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(name);

  async function requireNew(parent, name) {
    try { await parent.getFileHandle(name); }
    catch (e) { if (e.name === "NotFoundError") return; if (e.name !== "TypeMismatchError") throw e; }
    throw Error("目标目录已有同名项目，请先更改文件名");
  }
  function share({directory, files, write, authorized}) {
    const root = {id:rootID, name:directory?.name || "已选文件", kind:"directory", handle:directory};
    const nodes = new Map([[root.id, root]]), names = new Map(), reserved = new Set();
    let reservedBytes = 0;
    function remember(parent, item, kind) {
      const lookup = parent.id + "/" + item.name;
      let key = names.get(lookup);
      if (!key) {
        if (nodes.size >= 8192) throw Error("本次共享的目录索引已满，请缩小共享范围");
        names.set(lookup, key = id());
      }
      const node = {id:key, parent, kind, name:item.name};
      if (item instanceof File) node.file = item; else node.handle = item;
      nodes.set(key, node);
      return node;
    }
    async function accessible(node, mode = "read") {
      if (!authorized()) throw Error("电脑端共享授权已结束");
      if (!node) throw Error("项目已失效，请刷新目录");
      if (directory) {
        if (directory.queryPermission && await directory.queryPermission({mode}) !== "granted")
          throw Error("电脑端目录授权已撤回，请重新选择目录");
        const path = node.id === rootID ? [] : await directory.resolve(node.handle);
        if (!path) throw Error("项目已移出共享目录");
        return [root.name, ...path];
      }
      return node === root ? [root.name] : [root.name, node.name];
    }
    const fileOf = node => node.file || node.handle.getFile();
    function serve(channel) {
      const tasks = new Map(), requests = new Map(), listings = new Map();
      let closed = false;
      function release(t) {
        if (!tasks.delete(t.id)) return;
        requests.delete(t.request);
        if (t.key) { reserved.delete(t.key); reservedBytes -= t.size; }
        t.parts = [];
      }
      async function directoryPage({directoryId, cursor}) {
        let pageKey = cursor, record;
        if (cursor) {
          record = listings.get(cursor);
          if (!record || record.parent.id !== directoryId) throw Error("目录已更新，请刷新");
        } else {
          const parent = nodes.get(directoryId || rootID);
          const path = await accessible(parent);
          if (parent.kind !== "directory") throw Error("目标并非目录");
          const rows = [];
          if (directory) {
            for await (const item of parent.handle.values()) {
              if (rows.length >= 4096) throw Error("目录超过 4096 项，请缩小共享范围");
              rows.push(remember(parent, item, item.kind));
            }
          } else {
            for (const file of files) rows.push(remember(root, file, "file"));
          }
          rows.sort((a,b) => (a.kind !== b.kind ? (a.kind === "directory" ? -1 : 1) : a.name.localeCompare(b.name, "zh-CN")));
          const breadcrumbs = [];
          for (let n = parent; n; n = n.parent) breadcrumbs.unshift({id:n.id, name:n.name});
          if (listings.size >= 8) listings.delete(listings.keys().next().value);
          pageKey = id();
          record = {parent, rows, path:path.join(" / "), breadcrumbs, offset:0};
          listings.set(pageKey, record);
        }
        await accessible(record.parent);
        const slice = record.rows.slice(record.offset, record.offset + PAGE);
        const entries = await Promise.all(slice.map(async n => {
          await accessible(n);
          return {id:n.id, name:n.name, kind:n.kind, size:n.kind === "file" ? (await fileOf(n)).size : 0};
        }));
        record.offset += entries.length;
        const next = record.offset < record.rows.length ? pageKey : null;
        if (!next) listings.delete(pageKey);
        return {id:record.parent.id, path:record.path, breadcrumbs:record.breadcrumbs, entries, next};
      }
      async function begin(a) {
        if (requests.has(a.request)) return requests.get(a.request);
        if (tasks.size >= 8 || typeof a.request !== "string" || a.request.length > 80) throw Error("文件任务过多");
        const parent = nodes.get(a.directoryId), upload = a.direction === "upload";
        if (!upload && a.direction !== "download") throw Error("传输方向无效");
        if (upload && !write) throw Error("电脑端只允许读取文件");
        if (!parent || parent.kind !== "directory") throw Error("目标目录无效");
        await accessible(parent, upload ? "readwrite" : "read");
        const t = {id:id(), parent, request:a.request, upload, offset:0, parts:[]};
        if (upload) {
          if (!validName(a.name) || !Number.isSafeInteger(a.size) || a.size < 0) throw Error("文件名或大小无效");
          t.name = a.name; t.size = a.size;
          if (a.size > LIMIT || reservedBytes + a.size > 2 * LIMIT) throw Error("单文件上限 64 MiB，同时接收上限 128 MiB");
          await requireNew(parent.handle, t.name);
          t.key = parent.id + "/" + t.name.normalize("NFC").toLowerCase();
          if (reserved.has(t.key)) throw Error("同名文件正在传输");
          reserved.add(t.key); reservedBytes += t.size;
        } else {
          const node = nodes.get(a.entryId);
          if (!node || node.kind !== "file" || node.parent.id !== parent.id) throw Error("未获授权读取这个文件");
          await accessible(node);
          t.node = node; t.file = await fileOf(node); t.size = t.file.size;
          if (t.size > LIMIT) throw Error("网页共享单文件上限为 64 MiB");
        }
        tasks.set(t.id, t);
        const result = {id:t.id, size:t.size, offset:0, resumable:true};
        requests.set(a.request, result);
        if (closed) { release(t); throw Error("文件连接已关闭"); }
        return result;
      }
      async function commit(t) {
        if (t.offset !== t.size) throw Error("文件尚未传完");
        const parent = t.parent.handle;
        await accessible(t.parent, "readwrite");
        await requireNew(parent, t.name);
        if (closed) throw Error("文件连接已关闭");
        const handle = await parent.getFileHandle(t.name, {create:true});
        let writer;
        try {
          if ((await handle.getFile()).size) throw Error("目标名称刚被占用");
          writer = await handle.createWritable({mode:"exclusive"});
          await writer.write(new Blob(t.parts));
          await accessible(t.parent, "readwrite");
          if (closed) throw Error("文件写入已取消");
          await writer.close();
        } catch (error) {
          if (writer) await writer.abort().catch(() => {});
          try {
            if (await handle.isSameEntry(await parent.getFileHandle(t.name)) && (await handle.getFile()).size === 0)
              await parent.removeEntry(t.name);
          } catch { /* Directory permission may have been withdrawn. */ }
          throw error;
        }
      }
      async function dispatch(op, a) {
        if (closed || !authorized()) throw Error("共享已停止");
        if (op === "dir") return directoryPage(a);
        if (op === "begin") return begin(a);
        const t = tasks.get(a.id);
        if (op === "cancel") { if (t) release(t); return {}; }
        if (!t) throw Error("文件任务已结束");
        if (op === "checkpoint") {
          if (t.upload) {
            await accessible(t.parent, "readwrite");
            await requireNew(t.parent.handle, t.name);
          } else {
            await accessible(t.node);
            const source = await fileOf(t.node);
            if (source.size !== t.size || source.lastModified !== t.file.lastModified)
              throw Error("源文件已变化，请重新下载");
          }
          return {offset:t.offset, size:t.size};
        }
        if (op === "finish") {
          try { if (t.upload) await commit(t); return {size:t.size}; }
          finally { release(t); }
        }
        const offset = a.offset, length = Math.min(CHUNK, t.size - offset);
        if (!Number.isSafeInteger(offset) || offset < 0 || offset % CHUNK || length <= 0) throw Error("文件偏移无效");
        if (op === "read" && !t.upload) {
          await accessible(t.node);
          const bytes = new Uint8Array(await t.file.slice(offset, offset+length).arrayBuffer());
          if (bytes.length !== length) throw Error("源文件在传输期间已改变");
          return {offset, data:encode(bytes)};
        }
        if (op === "write" && t.upload && offset === t.offset && typeof a.data === "string" && a.data.length <= Math.ceil(CHUNK/3)*4) {
          const chunk = decode(a.data);
          if (chunk.length !== length) throw Error("分片长度不符");
          t.parts.push(chunk); t.offset += length;
          return {offset:t.offset};
        }
        throw Error("文件请求无效");
      }
      let queue = Promise.resolve(), waiting = 0;
      channel.onmessage = event => {
        if (closed) return;
        if (typeof event.data !== "string" || event.data.length > 17000 || ++waiting > 96) { channel.close(); close(); return; }
        queue = queue.then(async () => {
          if (closed) return;
          const {id, op, args} = JSON.parse(event.data);
          let reply;
          try { reply = {id, result:await dispatch(op, args || {})}; }
          catch (e) { reply = {id, error:String(e.message).slice(0,200)}; }
          if (channel.readyState === "open") channel.send(JSON.stringify(reply));
        }).catch(() => { channel.close(); close(); }).finally(() => waiting--);
      };
      function close() {
        closed = true;
        for (const t of tasks.values()) release(t);
        listings.clear();
      }
      channel.addEventListener("close", close);
      return close;
    }
    return {serve};
  }
  window.CTRemoteFiles = {share, LIMIT, CHUNK, encode, decode};
})();
