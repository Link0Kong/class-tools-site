import { restoreLab, encodeLab, shareable, withLab, labFormats } from "../../tools/knowledge/core/lab.js";
import { formats, outline, visible, reveal, chooseGroup } from "../../tools/knowledge/core/study.js";
import { studentBlock } from "./student.js";
import { htmlFile, pdfFile, posterFile } from "./export.js";
import { exportKmd, exportMarkdown } from "../../tools/knowledge/core/protocol.js";

const enc = encodeURIComponent;
const idOk = (s) => /^[a-zA-Z0-9_-]{1,100}$/.test(s || "");
const shareOk = (s) => /^[a-zA-Z0-9_-]{1,200}$/.test(s || "");
const views = {
  for_you: "为你推荐",
  latest: "最新发布",
  recommended: "编辑精选",
  popular: "热门",
  recent: "最近更新",
  bookmarks: "收藏",
  history: "最近阅读",
};
const batch = 10;
export class Reader {
  constructor() {
    this.route = "home";
    this.stack = [];
    this.fields = {};
    this.effects = [];
    this.pending = new Map();
    this.seq = 0;
    this.serial = 0;
    this.epoch = 0;
    this.actions = new Map();
    this.me = null;
    this.library = { mode: "for_you", query: "", items: [] };
    this.message = "";
    this.editor = null;
    this.privateMode = false;
    this.active = false;
  }
  value(id) {
    return this.fields[id] ?? "";
  }
  card(title = "", lines = [], style = "") {
    const c = {
      title: title || "",
      lines: lines.map(String),
      style,
      buttons: [],
      fields: [],
      media: [],
      table: [],
      graph: [],
    };
    this.page.cards.push(c);
    return c;
  }
  field(c, id, label, value = "", options = [], multiline = false) {
    if (!Object.prototype.hasOwnProperty.call(this.fields, id)) this.fields[id] = String(value ?? "");
    c.fields.push({ id, label, value: String(this.fields[id]), options: options.map(String), multiline });
  }
  button(c, label, fn, primary = false, key = "a" + this.serial + "-" + this.actions.size) {
    c.buttons.push({ key, label, primary });
    this.actions.set(key, fn);
    return key;
  }
  fx(kind, props, ok, fail, quiet = false) {
    const id = ++this.seq;
    this.effects.push({ id, kind, ...props });
    this.pending.set(id, { epoch: this.epoch, ok, fail, quiet, timer: kind === "delay" });
  }
  api(path, ok, method = "GET", body = null, fail = null, quiet = false) {
    this.fx(
      "api",
      {
        path,
        method,
        anonymous: !this.me && this.route === "article" && !!this.details?.share,
        body: body === null ? "" : JSON.stringify(body),
      },
      ok,
      fail,
      quiet,
    );
  }
  move(route, details = {}, push = true) {
    if(push)this.stack.push({route:this.route,details:{...this.details,anchor:this.anchor}});
    this.pause();
    this.anchor=details.anchor||"";
    this.exporting=false;this.exportJob="";this.focusBlock="";
    this.jump="";
    this.epoch++;
    this.pending.clear();
    this.effects = this.effects.filter((e) => e.kind === "stash");
    this.fields = {};
    this.message = "";
    this.route = route;
    this.details = details;
    if (route !== "article") {
      this.current = null;
      this.parts = [];
      this.blockStates = {};
    }
    if (route === "home"){
      if(push||!this.library.items.length)this.loadList(false);
      else this.jump=this.anchor;
      if(this.me?.feedEnabled)this.api("articles?view=history&limit=5",x=>{
        this.library.resume=x.items?.find(a=>a.progress>0&&a.progress<1);
      },"GET",null,()=>true);
    }
    else if (route === "article") this.loadArticle();
    else if (route === "preferences")
      this.api("preferences", (x) => {
        this.preferences = x;
      });
    else if (route === "notes") {
      this.notes = [];
      this.loadNotes();
    } else if (route === "note") this.loadNote();
    else this.editor?.load(this, route, details);
  }
  back() {
    if(this.focusBlock){this.pause();this.focusBlock="";this.jump=this.anchor;return;}
    if (this.editor?.back(this)) return;
    if (!this.stack.length) {
      this.fx("close", {});
      return;
    }
    const previous = this.stack.pop();
    this.move(previous.route, previous.details, false);
  }
  start(e) {
    this.privateMode = !!e.editing;
    this.useSystemPdf = e.platform === "winui";
    this.initial = { lab:e.lab || "", block:e.block || "", section: e.section || "home", article: e.article || "", share: e.share || "" };
    this.route = "start";
    this.stack = [];
    this.active = true;
    this.verify();
  }
  verify() {
    const i = this.initial;
    const open = () => {
      const editor = this.privateMode && this.me?.console && this.me?.canCreate && this.editor;
      const route = idOk(i.article)
        ? "article"
        : ["preferences", "notes"].includes(i.section) && this.me
          ? i.section
          : editor && (i.section === "studio" || i.section === "admin")
            ? i.section
            : "home";
      this.move(route, { id: i.article, lab:i.lab, anchor:idOk(i.block)?i.block:"", share: shareOk(i.share) ? i.share : "" }, false);
    };
    this.api(
      "me",
      (m) => {
        this.me = m;
        if(m.feedEnabled===false)this.library.mode="latest";
        open();
      },
      "GET",
      null,
      (message, status) => {
        this.me = null;
        if (status === 401 && idOk(i.article) && shareOk(i.share)) {
          open();
          return true;
        }
        this.message = message;
        return true;
      },
    );
  }
  loadList(more) {
    const l = this.library;
    if (!more) {
      l.items = [];
      l.cursor = "";
      l.total = 0;
      l.generation = (l.generation || 0) + 1;
    }
    const generation = l.generation;
    let path =
      (l.mode === "for_you" ? "feed?mode=for_you" : "articles?view=" + enc(l.mode)) +
      "&limit=24&q=" +
      enc(l.query)+"&category="+enc(l.category||"")+"&collection="+enc(l.collection||"")+"&tag="+enc(l.tag||"");
    if (more) path += l.mode === "for_you" ? "&cursor=" + enc(l.cursor) : "&offset=" + l.items.length;
    this.api(
      path,
      (x) => {
        if (l.generation !== generation) return;
        const seen = new Set(l.items.map((v) => v.id));
        l.items.push(...(x.items || []).filter((v) => !seen.has(v.id)));
        l.cursor = x.nextCursor || "";
        l.total = x.total || 0;
      },
      "GET",
      null,
      (msg, status) => {
        if (l.generation !== generation) return true;
        if(status===404 && l.mode==="for_you"){
          this.me.feedEnabled=false;l.mode="latest";this.fields.view=views.latest;
          this.loadList(false);return true;
        }
        if (more && status === 409) {
          this.loadList(false);
          return true;
        }
        return false;
      },
    );
  }
  articlePath(suffix = "", extra = "") {
    const d = this.details,
      query = [d.share && "share=" + enc(d.share), extra].filter(Boolean).join("&");
    return "articles/" + enc(d.id) + suffix + (query ? "?" + query : "");
  }
  loadArticle() {
    this.pause();
    this.current = null;
    this.parts = [];
    this.blockStates = {};
    this.labChoice="";
    this.related = [];
    this.noteData = {};
    this.positionLocked=false;this.reading=false;this.queued=null;this.groups=Object.create(null);
    this.api(this.articlePath(), (a) => {
      this.current = a;
      this.parts = outline(a.document.blocks);
      this.part = 0;
      this.limit=batch;
      this.labs=this.parts.filter(r=>shareable(r.block));
      const shared=restoreLab(this.details.lab,this.details.id,this.parts.map(r=>r.block));
      if(shared){
        this.message=shared.error||"已载入分享参数，可以继续调整实验。";
        if(shared.values)this.blockStates[shared.id]=shared.values;
      }
      const position=a.position??a.progress??0;
      const resume=position>0 && position<1 && a.positionVersion===a.version ? a.blockId : "";
      const initial=this.details.anchor||shared?.id||resume;
      this.autoTarget=initial||"";
      if(initial)this.seek(initial,false);
      if (this.me) {
        this.api(this.articlePath("/read"), () => {}, "POST", { progress: 0 }, null, true);
        if(this.me.feedEnabled!==false)this.api("feed?mode=related&limit=4&article="+enc(a.id)+(this.details.share?"&share="+enc(this.details.share):""),x=>{
          this.related=x.items||[];
        },"GET",null,()=>true);
      }
      this.loadBlockNotes();
    });
  }
  loadBlockNotes() {
    if (!this.me) return;
    for (const { block: b } of this.rows()) {
      if (b.type !== "lab-notebook" || this.noteData[b.id]) continue;
      this.noteData[b.id]={loading:true};
      this.api("notes/" + enc(this.details.id) + "/" + enc(b.id), (x) => {
        this.noteData[b.id] = x;
      });
    }
  }
  revalidate() {
    if(this.checking===this.epoch)return;
    if (this.privateMode && (this.route === "draft" || this.route === "studio" || this.route === "admin")) {
      const revoke = (msg) => {
        this.epoch++;
        this.pending.clear();
        this.me = null;
        this.editor?.clear();
        this.route = "start";
        this.stack = [];
        this.fields = {};
        this.message = msg;
      };
      this.api(
        "me",
        (m) => {
          if (!m.console || !m.canCreate || m.sid !== this.me?.sid || (this.route === "admin" && !m.isAdmin))
            revoke("编辑权限已变化，请重新验证班级身份与设备");
          else this.me = m;
        },
        "GET",
        null,
        (msg, status) => {
          if (status === 401 || status === 403) {
            revoke(msg);
            return true;
          }
          return true;
        },
        true,
      );
      return;
    }
    if (this.route !== "article" || !this.current) return;
    this.checking=this.epoch;
    this.api(
      this.articlePath("/access"),
      (a) => {
        this.checking=null;
        if (this.current && this.current.version !== a.version) {
          this.epoch++;
          this.pending.clear();
          this.fields = {};
          this.loadArticle();
        }
      },
      "GET",
      null,
      (message,status) => {
        this.checking=null;
        if(![401,403,404,410].includes(status))return true;
        this.epoch++;
        this.pending.clear();
        this.pause();
        this.current = null;
        this.parts = [];
        this.fields = {};
        this.blockStates = {};
        this.noteData = {};
        this.message = message;
        return true;
      },
      true,
    );
  }
  rows(){
    return (this.parts||[]).slice(0,this.limit).filter(r=>visible(r,this.groups));
  }
  seek(id,save=true){
    const at=this.parts.findIndex(r=>r.block.id===id);
    if(at<0)return;
    this.limit=Math.max(this.limit,at+batch);
    reveal(this.parts[at],this.groups);
    this.jump=this.anchor=id;
    if(save){this.loadBlockNotes();this.recordPosition(at);}
  }
  recordPosition(index, complete=false){
    const a=this.current;
    if(this.positionLocked||!a||!this.me||index<0||!this.parts[index])return;
    if(this.reading){this.queued=[index,complete];return;}
    this.reading=true;
    const progress=complete?1:Math.min(.985,index/Math.max(1,this.parts.length));
    this.api(this.articlePath("/read"),v=>{
      Object.assign(a,v);this.reading=false;
      if(this.queued){const next=this.queued;this.queued=null;this.recordPosition(...next);}
    },"POST",{progress,blockId:this.parts[index].block.id,version:a.version,positionRevision:a.positionRevision||0},
      (msg,status)=>{
        this.reading=false;this.queued=null;
        if(status!==409)return false;
        this.positionLocked=true;
        this.api(this.articlePath("/access"),v=>{Object.assign(a,v);this.message="另一设备已更新阅读位置，已保留云端进度。";});
        return true;
      },true);
  }
  pause(){
    this.playback=null;
  }
  play(id,ms,step) {
    if(this.playback?.id===id){this.pause();return;}
    const run={id};
    this.playback=run;
    const advance=()=>this.fx("delay",{text:String(Math.round(ms))},()=>{
      if(this.playback!==run)return;
      if(!this.rows().some(r=>r.block.id===id) || (this.focusBlock && this.focusBlock!==id) || !step()){
        this.pause();
        return;
      }
      advance();
    },()=>{this.pause();return true;});
    advance();
  }
  labCode(){
    const row=this.labs?.find(r=>r.block.id===this.labChoice);
    if(!row)return "";
    const b=row.block, values={...this.blockStates[b.id]};
    for(const c of b.props.controls||[]){
      const key=b.id+"/"+c.key;
      if(this.fields[key]!==undefined)values[c.key]=this.fields[key];
    }
    return encodeLab(this.details.id,this.current.version,b,values);
  }
  exportFile(format,block=""){
    if(this.exporting)return;
    const a=this.current;
    if(!a?.fileExports){this.message="知识服务尚未提供该导出格式";return;}
    const lab=!block && labFormats.includes(format) ? this.labCode() : "";
    this.exporting=true;
    const fail=(msg)=>{this.exporting=false;this.exportJob="";this.message=msg;return true;};
    this.api(this.articlePath("/exports"),job=>{
      this.exportJob=job.id;
      const base="/exports/"+enc(job.id);
      if(lab && job.labAccepted!==true){
        fail("当前服务暂不支持带参数导出，请选择课程原例。");
        this.api(this.articlePath(base),()=>{},"DELETE",null,()=>true,true);
        return;
      }
      let remaining=170;
      const poll=()=>{
        if(this.exportJob!==job.id)return;
        if(--remaining<=0){fail("生成超时，请重试");this.api(this.articlePath(base),()=>{},"DELETE");return;}
        this.api(this.articlePath(base),status=>{
          if(this.exportJob!==job.id)return;
          if(status.state==="working"){
            this.fx("delay",{text:"700"},poll,fail,true);return;
          }
          if(status.state!=="ready"){fail(status.message||"文件生成失败");return;}
          this.exportJob="";this.exporting=false;
          this.fx("file",{path:this.articlePath(base+"/file"),name:status.name,anonymous:!this.me},()=>{
            this.api(this.articlePath(base),()=>{},"DELETE",null,()=>true,true);
          });
        },"GET",null,fail,true);
      };
      poll();
    },"POST",{format,version:a.version,block,...(lab?{lab}:{})},fail);
  }
  loadNotes(more = false) {
    this.api("notes?limit=32&offset=" + (more ? this.notes.length : 0), (x) => {
      this.notes = (more ? this.notes : []).concat(x.items);
      this.noteTotal = x.total;
    });
  }
  loadNote() {
    const d = this.details;
    this.note = null;
    this.api("notes/" + enc(d.id) + "/" + enc(d.block), (x) => {
      this.note = x;
    });
  }
  notebook(c, aid, bid, record, save) {
    if (!record || record.loading) {
      c.lines.push("正在读取个人记录");
      return;
    }
    const key = "note/" + aid + "/" + bid;
    this.field(c, key, "仅自己可见", record.text || "", [], true);
    this.button(c, "保存个人记录", () => {
      this.api(
        "notes/" + enc(aid) + "/" + enc(bid),
        (x) => {
          save(x);
          this.message = "个人记录已保存";
        },
        "PUT",
        { text: this.value(key), baseRevision: record.revision },
        (msg, status) => {
          if (status !== 409) return false;
          this.api("notes/" + enc(aid) + "/" + enc(bid), (x) => {
            save(x);
            this.message = "另一设备已保存新版本，请核对云端记录后再保存。";
            this.conflict = { key, text: x.text };
          });
          return true;
        },
      );
    });
    if (this.conflict?.key === key) c.lines.push("云端记录：" + this.conflict.text);
  }
  external(c, label, url) {
    const local =
      /^https?:\/\/tool\.furina\.fun(?:\/knowledge\/?(?:\?([^#]*))?(?:#([\w-]*))?|\/?#tab=knowledge)$/i.exec(
        url.replace(/^(https?:\/\/tool\.furina\.fun\/)#tab=knowledge&/i,"$1knowledge/?"),
      );
    if (local) {
      const query = local[1] || "",
        id = /(?:^|&)article=([\w-]+)(?:&|$)/.exec(query),
        share = /(?:^|&)share=([\w-]+)(?:&|$)/.exec(query);
      this.button(c, label, () => {
        if (id) {
          this.goArticle(id[1], share?.[1] || "", /(?:^|&)lab=([\w-]+)(?:&|$)/.exec(query)?.[1] || "");
          return;
        }
        this.move(this.me && ["notes", "preferences"].includes(local[2]) ? local[2] : "home");
      });
      return;
    }
    if (/^https?:\/\/[^\s]+$/i.test(url)) this.button(c, label, () => this.fx("link", { url }));
  }
  asset(c, key, alt) {
    if (idOk(key))
      c.media.push({
        path: this.articlePath("/assets/" + enc(key)),
        alt: alt || "文章插图",
        anonymous: !this.me,
      });
  }
  save(name, text) {
    this.fx("save", { name, text });
  }
  toggle(kind, field) {
    const a = this.current,
      enabled = !a[field];
    this.api(
      this.articlePath("/" + kind),
      () => {
        a[field] = enabled;
        if(this.library.mode==="bookmarks" && field==="bookmarked"&&!enabled)
          this.library.items=this.library.items.filter(v=>v.id!==a.id);
      },
      "PUT",
      { enabled },
    );
  }
  goArticle(id, share = "", lab = "") {
    if (idOk(id)) this.move("article", { id, lab, share: shareOk(share) ? share : "" });
  }
  tiles(list, dismiss = false) {
    for (const a of list) {
      const c = this.card(
        a.title || "未命名文章",
        [a.summary, a.reason, [a.category, a.author].filter(Boolean).join(" · ")].filter(Boolean),
        "article",
      );
      c.progress=a.progress||0;
      c.anchor=a.id;if(a.progress>0)c.lines.push("已读 "+Math.round(100*a.progress)+"%");
      const key = String(a.cover || "").replace(/^.*\/assets\/|^asset:/, "");
      if (idOk(a.id) && idOk(key))
        c.media.push({ path: "articles/" + enc(a.id) + "/assets/" + enc(key), alt: "文章封面" });
      this.button(c, "阅读文章", () => {this.anchor=a.id;this.goArticle(a.id);}, true);
      if (dismiss)
        this.button(c, "减少推荐", () =>
          this.api(
            "articles/" + enc(a.id) + "/dismiss",
            () => {
              this.dismissed = a.id;
              this.loadList(false);
            },
            "PUT",
            { enabled: true },
          ),
        );
    }
  }
  renderHome() {
    const l = this.library,
      bar = this.card();
    bar.style="library";
    this.field(bar, "search", "搜索文章", l.query);
    if (this.useSystemPdf){
      this.field(bar,"articleLink","知识工坊分享链接","");
      this.button(bar,"打开链接",()=>{
        const url=this.value("articleLink").trim();
        if(url.length>1200 || !/^https:\/\/tool\.furina\.fun\/knowledge\/\?/.test(url))throw Error("请粘贴知识工坊文章链接");
        const get=k=>new RegExp("[?&]"+k+"=([\\w-]+)(?:&|$)").exec(url)?.[1]||"";
        if(!idOk(get("article")))throw Error("缺少文章编号");
        this.goArticle(get("article"),get("share"),get("lab"));
      });
    }
    for(const [key,label] of [["category","学科"],["collection","专栏"],["tag","标签"]])this.field(bar,key,label,l[key]||"");
    this.button(
      bar,
      "搜索",
      () => {
        l.query = this.value("search").trim();
        for(const key of ["category","collection","tag"])l[key]=this.value(key).trim();
        this.loadList(false);
      },
      true,
    );
    this.field(bar, "view", "栏目", views[l.mode], Object.keys(views).filter(k=>k!=="for_you"||this.me?.feedEnabled!==false).map(k=>views[k]));
    this.button(bar, "查看栏目", () => {
      l.mode = Object.keys(views).find((k) => views[k] === this.value("view")) || "for_you";
      this.loadList(false);
    });
    if(this.me?.feedEnabled!==false)this.button(bar, "阅读偏好", () => this.move("preferences"));
    if(this.me?.feedEnabled!==false)this.button(bar, "实验记录", () => this.move("notes"));
    if (this.dismissed)
      this.button(bar, "撤销减少推荐", () =>
        this.api(
          "articles/" + enc(this.dismissed) + "/dismiss",
          () => {
            this.dismissed = "";
            this.loadList(false);
          },
          "PUT",
          { enabled: false },
        ),
      );
    if(l.resume && !l.query && !l.tag && !l.category && !l.collection && l.mode!=="history"){
      const c=this.card("继续阅读",[l.resume.title]);
      c.anchor="resume/"+l.resume.id;c.style="resume";c.progress=l.resume.progress;
      this.button(c,"继续阅读",()=>{this.anchor=c.anchor;this.goArticle(l.resume.id);},true);
    }
    this.tiles(l.items, l.mode === "for_you" && !!this.me);
    if (l.mode === "for_you" ? l.cursor : l.items.length < l.total)
      this.button(this.card(), "加载更多", () => this.loadList(true));
    if (!l.items.length && !this.pending.size && !this.message) this.card("暂无匹配文章");
  }
  renderArticle() {
    const a = this.current;
    if (!a) {
      if (!this.pending.size) this.button(this.card(), "重新加载文章", () => this.loadArticle());
      return;
    }
    const doc = a.document;
    this.page.title = doc.title;
    const info = this.card(
      doc.title,
      [doc.summary, [doc.category, doc.author].filter(Boolean).join(" · ")].filter(Boolean),
      "hero",
    );
    if (doc.cover) this.asset(info, doc.cover.replace(/^asset:/, ""), "文章封面");
    if (this.me) {
      this.button(info, a.bookmarked ? "取消收藏" : "收藏", () => this.toggle("bookmark", "bookmarked"));
      this.button(info, a.liked ? "取消点赞" : "点赞", () => this.toggle("like", "liked"));
    }
    if(this.autoTarget || this.page.jump==="article-top")info.anchor="article-top";
    const fromStart=()=>{
      this.pause();
      this.jump=this.anchor="article-top";
      this.recordPosition(0);
    };
    if(this.autoTarget)this.button(info,"从头阅读",fromStart);
    if(this.labs.length){
      const choices=["课程原例",...this.labs.map((r,i)=>(i+1)+" · "+r.name)];
      this.field(info,"labSource","分享与导出参数",choices[0],choices);
      info.lines.push("选择实验后，链接将包含该实验的数值和选项。");
      this.readChoice=()=>{this.labChoice=this.labs[choices.indexOf(this.value("labSource"))-1]?.block.id||"";};
    } else this.readChoice=()=>{};
    this.button(info, "分享", () => {
      this.readChoice();
      const token=this.labCode();
      this.api(this.articlePath("/access"), (v) => {
        if(v.version && v.version!==a.version)throw Error("课程已更新，请重新打开。");
        this.fx("share", {text:withLab("https://tool.furina.fun/knowledge/?article="+enc(a.id)+
          (v.scope === "public" && v.share ? "&share=" + enc(v.share) : ""),token)});
      });
    });
    this.button(info,"字号 −",()=>this.scale=Math.max(.9,(this.scale||1)-.1));
    this.button(info,"字号 ＋",()=>this.scale=Math.min(1.8,(this.scale||1)+.1));
    this.field(info, "format", "导出格式", "KMD", a.fileExports?Object.keys(formats):["KMD", "JSON", "Markdown", "HTML", "PDF", "PNG 长图"]);
    if(this.exporting) {
      info.lines.push("正在生成文件…");
      if(this.exportJob)this.button(info,"取消导出",()=>{
        const job=this.exportJob;this.exportJob="";this.exporting=false;
        this.api(this.articlePath("/exports/"+enc(job)),()=>{},"DELETE");
      });
    }
    this.button(info, "导出文章", () => {
      this.readChoice();
      const f = this.value("format");
      if(!a.fileExports && this.labChoice && labFormats.includes(formats[f]))throw Error("当前服务暂不支持带参数导出");
      if(a.fileExports)return this.exportFile(formats[f]);
      this.api(this.articlePath("/export", "format=json"), (v) => {
        const d = v.document,
          name = (d.title || "知识文章").replace(/[\\/:*?"<>|]/g, "-").slice(0, 70);
        if (f === "HTML")
          this.fx("offlineRuntime", {}, (code) => this.save(name + ".html", htmlFile(d, code)));
        else if (f === "PNG 长图")
          this.fx("poster", { name: name + ".png", text: this.useSystemPdf ? pdfFile(d) : posterFile(d) });
        else if (f === "PDF") this.save(name + ".pdf", pdfFile(d));
        else
          this.save(
            name + { KMD: ".kmd", JSON: ".json", Markdown: ".md" }[f],
            f === "JSON" ? JSON.stringify(d, null, 2) : f === "KMD" ? exportKmd(d) : exportMarkdown(d),
          );
      });
    });
    const render = {
      asset: (c, id, alt) => this.asset(c, id, alt),
      link: (c, label, url) => this.external(c, label, url),
      note: (c, bid) => {
        if (this.me) this.notebook(c, a.id, bid, this.noteData[bid], (x) => (this.noteData[bid] = x));
      },
    };
    if(this.parts.length){
      const names=this.parts.map((r,i)=>(i+1)+" · "+r.name);
      this.field(info,"partJump","文章目录",names[0],names);
      this.button(info,"跳转",()=>{
        const row=this.parts[names.indexOf(this.value("partJump"))];
        if(row)this.seek(row.block.id);
      });
      info.lines.push("已读 "+Math.round(100*(a.progress||0))+"%");
    }
    for(const row of this.rows()){
      const b=row.block;
      if(this.focusBlock&&this.focusBlock!==b.id)continue;
      if(row.nested){
        const group=this.card(row.name);
        if(["tabs","collapse"].includes(b.type))b.props.items.forEach((item,i)=>{
          const selected=b.type==="tabs"?(this.groups[b.id]||0)===i:!!this.groups[b.id+"/"+i];
          this.button(group,(selected?"● ":"")+item.title,()=>{
            chooseGroup(this.groups,b,i);this.loadBlockNotes();
          });
        });
      }else studentBlock(this,row,(this.blockStates[b.id] ||= {}),render);
      const c=this.page.cards[this.page.cards.length-1];
      c.anchor=b.id;
      if(this.autoTarget===b.id && !this.focusBlock)
        this.button(c,"从头阅读",fromStart);
      if(["chart","svg","drawing","mermaid","data-table","geometry","function","interactive"].includes(b.type)){
        this.button(c,this.focusBlock?"退出全屏":"全屏",()=>{this.pause();this.focusBlock=this.focusBlock?"":b.id;this.jump=this.anchor=b.id;});
        if(a.fileExports){
          const types=b.type==="data-table"?["csv"]:b.type==="chart"?["svg","png","csv"]:["chart","svg","drawing","mermaid"].includes(b.type)?["svg","png"]:["png"];
          for(const format of types)this.button(c,"下载 "+format.toUpperCase(),()=>this.exportFile(format,b.id));
        }
      }
    }
    if(this.focusBlock){this.page.cards.shift();return;}
    if(this.limit<this.parts.length){
      this.button(this.card(),"继续加载",()=>{this.limit+=batch;this.loadBlockNotes();});
      return;
    }
    if (this.me) {
      if (this.parts.length && (a.progress || 0) < 1)
        this.button(this.card(), "标记为已读", () => this.recordPosition(this.parts.length - 1, true));
      const c = this.card("私下纠错");
      this.field(c, "correction", "纠错内容", "", [], true);
      this.button(c, "提交给管理员", () => {
        const text = this.value("correction").trim();
        if (!text) throw Error("请填写纠错内容");
        this.api(
          this.articlePath("/corrections"),
          () => {
            this.fields.correction = "";
            this.message = "纠错已提交";
          },
          "POST",
          { text },
        );
      });
      if (this.related?.length) {
        this.card("相关阅读");
        this.tiles(this.related);
      }
    }
  }
  render() {
    this.actions.clear();
    this.serial++;
    this.page = {
      key:
        this.route + "/" + (this.details?.id || "") + "/" + (this.route === "article" ? this.part || 0 : ""),
      title: { preferences: "阅读偏好", notes: "个人实验记录", note: "实验记录" }[this.route] || "知识工坊",
      cards: [],
      message: this.message,
      loading: [...this.pending.values()].some((v) => !v.quiet && !v.timer),
      back: this.stack.length > 0,
      dirty: !!this.editor?.dirty,
      jump:this.jump||"", scale:this.scale||1,
    };
    this.jump="";
    if (this.route === "home") this.renderHome();
    else if (this.route === "article") this.renderArticle();
    else if (this.route === "preferences" && this.preferences) {
      const p = this.preferences,
        c = this.card("阅读偏好");
      this.field(c, "personal", "个性化推荐", p.personalized ? "开启" : "关闭", ["开启", "关闭"]);
      this.field(c, "interests", "兴趣标签，多个标签用逗号分隔", (p.interests || []).join("，"));
      this.button(
        c,
        "保存偏好",
        () =>
          this.api(
            "preferences",
            (x) => {
              this.preferences = x;
              this.message = "偏好已保存";
            },
            "PUT",
            {
              personalized: this.value("personal") === "开启",
              interests: this.value("interests")
                .split(/[，,、]/)
                .map((s) => s.trim())
                .filter(Boolean),
            },
          ),
        true,
      );
    } else if (this.route === "notes") {
      const c = this.card();
      this.button(c, "导出全部记录", () =>
        this.api("notes/export", (x) => this.save("个人实验记录.json", JSON.stringify(x, null, 2))),
      );
      for (const n of this.notes || []) {
        const row = this.card(n.article, [n.text, n.updatedAt]);
        this.button(row, "编辑记录", () => this.move("note", { id: n.article, block: n.block }));
        this.button(row, "阅读原文", () => this.move("article",{id:n.article,anchor:n.block}));
        this.button(row,"删除记录",()=>{
          if(this.deleting!==n){this.deleting=n;this.message="再次点击删除记录以确认";return;}
          this.api("notes/"+enc(n.article)+"/"+enc(n.block),()=>this.loadNotes(),"PUT",{text:"",baseRevision:n.revision});
        });
      }
      if (this.notes?.length < this.noteTotal) this.button(c, "加载更多", () => this.loadNotes(true));
      if (!this.notes?.length && !this.pending.size && !this.message) this.card("还没有实验记录");
    } else if (this.route === "note")
      this.notebook(this.card(), this.details.id, this.details.block, this.note, (x) => (this.note = x));
    else if (this.route === "start") {
      if (!this.pending.size) this.button(this.card(), "重试身份验证", () => this.verify());
    } else this.editor?.render(this);
    if (this.message && !this.pending.size && !this.page.cards.some((c) => c.buttons.length))
      this.button(this.card(), "重试", () => this.move(this.route, this.details, false));
    return this.page;
  }
  dispatch(e) {
    this.effects = [];
    let redraw = true;
    try {
      if (e.values) Object.assign(this.fields, e.values);
      if (e.type === "start") this.start(e);
      else if (e.type === "leave" && this.route === "draft" && this.editor?.dirty) {
        this.editor.mode = "leave";
      }
      else if (e.type === "back") this.back();
      else if (e.type==="pause") { this.pause(); }
      else if (e.type==="labInput") {
        const row=this.labs?.find(r=>e.key?.startsWith(r.block.id+"/"));
        if(row && this.current){
          this.pause();
          const b=row.block, state=this.blockStates[b.id] ||= {};
          for(const c of [...(b.props.controls||[]),b.props.clock].filter(Boolean)){
            const id=b.id+"/"+c.key;
            if(this.fields[id]!==undefined) state[c.key]=this.fields[id];
          }
        } else redraw=false;
      }
      else if (e.type==="viewport") {
        redraw=false;
        if(this.route==="article" && this.current && !this.focusBlock){
          if(this.playback && Array.isArray(e.visible) && !e.visible.includes(this.playback.id)){
            this.pause();
            redraw=true;
          }
          if(e.key && this.anchor!==e.key && e.manual!==false){
            this.autoTarget="";
            this.anchor=e.key;
            this.recordPosition(this.parts.findIndex(r=>r.block.id===e.key));
          }
          if(e.more && this.limit<this.parts.length){this.limit+=batch;this.loadBlockNotes();redraw=true;}
        }
      }
      else if (e.type === "resume") {
        this.revalidate();
        redraw = false;
      } else if (e.type === "changes") {
        if (this.route === "draft" && this.editor?.doc && this.editor.mode === "compose") {
          this.editor.dirty = true;
          this.editor.stash(this);
        }
        redraw = false;
      } else if (e.type === "action") {
        const fn = this.actions.get(e.key);
        if (fn) {
          this.message = "";
          fn();
        } else redraw = false;
      } else if (e.type === "reply") {
        const req = this.pending.get(e.id);
        if (!req || req.epoch !== this.epoch) redraw = false;
        else {
          this.pending.delete(e.id);
          const before = this.seq,
            route = this.route,
            current = this.current;
          if (e.status >= 200 && e.status < 300) {
            if (req.ok) req.ok(e.data);
          } else {
            const msg = e.data?.error?.message || e.message || "请求失败 (" + e.status + ")";
            if (!req.fail?.(msg, e.status)) this.message = msg;
          }
          if (
            req.quiet &&
            this.seq === before &&
            current === this.current &&
            route === this.route &&
            !this.message
          )
            redraw = false;
        }
      }
    } catch (err) {
      this.message = String(err.message || err);
    }
    return { page: redraw ? this.render() : null, effects: this.effects };
  }
}
export function createReader() {
  const reader = new Reader();
  return (json) => JSON.stringify(reader.dispatch(JSON.parse(json)));
}
let client;
export function attachStudio(studio) {
  if (!client) client = new Reader();
  client.editor = studio;
}
export function dispatch(json) {
  if (!client) client = new Reader();
  return JSON.stringify(client.dispatch(JSON.parse(json)));
}
