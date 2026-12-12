import {
  createDocument,
  createBlock,
  registry,
  importContent,
  exportKmd,
} from "../../tools/knowledge/core/protocol.js";
import { shareDocument } from "../../tools/knowledge/chatgpt.js";
import { buildAiPrompt } from "../../tools/knowledge/core/ai-prompt.js";
import { renderBlock, sections } from "./blocks.js";

const enc = encodeURIComponent;
const clone = (o) => JSON.parse(JSON.stringify(o));
const pretty = (o) => JSON.stringify(o, null, 2);
const scopes = {
  self: "仅自己",
  members: "指定成员",
  class: "本班成员",
  site: "站内成员",
  public: "持有效公开链接者",
};
export function install(bridge) {
  const s = new Studio();
  bridge.attachStudio(s);
}
class Studio {
  constructor() {
    this.index = 0;
    this.mode = "compose";
    this.items = [];
    this.disabled = [];
  }
  path(tail = "") {
    return "articles/" + enc(this.doc.id) + tail;
  }
  clear() {
    this.doc = null;
    this.candidate = null;
    this.snapshot = null;
    this.rows = [];
    this.templates = [];
    this.states = {};
    this.history = [];
  }
  load(u, route, d) {
    if (route === "studio" || route === "admin") {
      this.doc = null;
      this.rows = [];
      this.source = route === "studio" ? "articles?view=drafts" : "admin/feedback";
      this.list(u);
      return;
    }
    if (route === "draft") {
      this.mode = "compose";
      this.index = 0;
      this.candidate = null;
      this.states = {};
      this.history = [];
      this.templates = [];
      this.doc = null;
      this.revision = 0;
      this.scope = "class";
      this.members = [];
      this.dirty = false;
      if (d.id) u.api("articles/" + enc(d.id) + "/draft", (v) => this.set(u, v));
      else {
        this.doc = createDocument();
        this.doc.blocks = [createBlock("markdown")];
        this.doc.blocks[0].props.source = "";
        this.dirty = true;
      }
      u.api("compatibility", (r) => {
        this.disabled = Object.keys(r.components).filter((k) => !r.components[k].enabled);
      });
      u.api("catalog/templates", (r) => {
        this.templates = r.items || [];
      });
    }
  }
  set(u, v) {
    this.doc = v.document;
    this.revision = v.revision;
    this.scope = v.scope || "class";
    this.members = v.members || [];
    this.dirty = false;
    this.index = 0;
    u.fields = {};
  }
  list(u, more = false) {
    if (!more) this.rows = [];
    const query =
      this.source + (this.source.includes("?") ? "&" : "?") + "limit=30&offset=" + this.rows.length;
    u.api(query, (v) => {
      this.rows.push(...(v.items || []));
      this.total = v.total ?? (v.items?.length === 30 ? this.rows.length + 1 : this.rows.length);
      this.components = v.components || {};
    });
  }
  back(u) {
    if (u.route !== "draft" || !this.doc) return false;
    if (this.mode !== "compose") {
      this.mode = "compose";
      u.fields = {};
      return true;
    }
    if (this.dirty) {
      this.mode = "leave";
      return true;
    }
    return false;
  }
  take(u) {
    if (!this.doc || this.mode !== "compose") return;
    const f = u.fields,
      d = this.doc;
    if ("title" in f) d.title = f.title;
    for (const k of ["summary", "category", "collection", "cover"]) if (k in f) d[k] = f[k];
    if ("tags" in f)
      d.tags = f.tags
        .split(/[,，、]/)
        .map((t) => t.trim())
        .filter(Boolean);
    const b = d.blocks[this.index];
    if (!b) return;
    if ("alt" in f) b.alt = f.alt;
    if ("fallback" in f) b.fallback = f.fallback;
    const props = { ...b.props };
    for (const key of Object.keys(props)) {
      if (!("prop/" + key in f)) continue;
      const raw = f["prop/" + key];
      props[key] = typeof props[key] === "string" ? raw : JSON.parse(raw);
    }
    b.props = props;
  }
  stash(u) {
    if (!this.doc) return;
    u.fx(
      "stash",
      {
        key: this.doc.id,
        value: JSON.stringify({
          document: this.doc,
          revision: this.revision,
          scope: this.scope,
          members: this.members,
          fields: u.fields,
          index: this.index,
        }),
      },
      null,
      null,
      true,
    );
  }
  edit(u, fn) {
    this.take(u);
    this.dirty = true;
    fn();
    u.fields = {};
    this.stash(u);
  }
  save(u, after) {
    this.take(u);
    if (!this.doc.title.trim()) throw Error("请填写文章标题");
    u.api(
      this.path("/draft"),
      (r) => {
        this.revision = r.revision;
        this.doc = r.document || this.doc;
        this.dirty = false;
        u.fx("stash", { key: this.doc.id, value: "" }, null, null, true);
        u.message = "草稿已保存";
        if (after) after();
      },
      "PUT",
      { baseRevision: this.revision, document: this.doc },
    );
  }
  render(u) {
    const admin = u.me?.isAdmin;
    if (u.route === "studio" || u.route === "admin") {
      const management = u.route === "admin";
      u.page.title = management ? "内容管理" : "创作工作台";
      const bar = u.card();
      u.button(bar, "新建文章", () => u.move("draft"), true);
      u.button(bar, "阅读预览", () => u.move("home"));
      if (!management && admin) u.button(bar, "内容管理", () => u.move("admin"));
      if (management) u.button(bar, "创作工作台", () => u.move("studio"));
      u.button(bar, "恢复本机草稿", () =>
        u.fx("recover", {}, (v) => {
          if (!v?.document) return;
          u.move("draft");
          this.set(u, v);
          this.dirty = true;
          this.index = v.index || 0;
          u.fields = v.fields || {};
        }),
      );
      const sources = management
        ? {
            待处理纠错: "admin/feedback",
            审核与草稿: "articles?view=drafts",
            已发布文章: "articles?view=latest",
            归档文章: "articles?view=archived",
            班级分类: "catalog/categories?all=1",
            班级专栏: "catalog/collections?all=1",
            模板: "catalog/templates?all=1",
            创作者授权: "admin/creators",
            组件开关: "compatibility",
            审计记录: "admin/audit",
          }
        : {
            我的草稿: "articles?view=drafts",
            已发布文章: "articles?view=latest",
            归档文章: "articles?view=archived",
          };
      const label = Object.keys(sources).find((k) => sources[k] === this.source) || Object.keys(sources)[0];
      u.field(bar, "scopeList", "内容列表", label, Object.keys(sources));
      u.button(bar, "查看", () => {
        this.source = sources[u.value("scopeList")];
        this.list(u);
      });
      if (management && this.source === "admin/creators") {
        u.field(bar, "creator", "成员学号");
        for (const [label, enabled] of [
          ["授权创作", true],
          ["撤销授权", false],
        ])
          u.button(bar, label, () =>
            u.api("admin/creators/" + enc(u.value("creator")), () => this.list(u), "PUT", { enabled }),
          );
      }
      if (management && /^catalog\/(categories|collections)/.test(this.source)) {
        u.field(bar, "catalogId", "条目标识");
        u.field(bar, "catalogName", "显示名称");
        u.button(bar, "保存条目", () =>
          u.api(this.source.split("?")[0] + "/" + enc(u.value("catalogId")), () => this.list(u), "PUT", {
            name: u.value("catalogName"),
            enabled: true,
          }),
        );
      }
      if (this.source === "compatibility")
        for (const [id, x] of Object.entries(this.components || {})) {
          const c = u.card(x.label);
          u.button(c, x.enabled ? "停用组件" : "启用组件", () =>
            u.api("admin/components/" + enc(id), () => this.list(u), "PUT", { enabled: !x.enabled }),
          );
        }
      for (const row of this.rows) {
        const c = u.card(
          row.title || row.name || row.action || row.text || row.sid,
          [row.summary, row.time, row.status, row.article].filter(Boolean),
        );
        if (this.source.startsWith("articles?"))
          u.button(c, "打开文稿", () => u.move("draft", { id: row.id }));
        else if (this.source === "admin/feedback")
          u.button(c, row.resolved ? "重新打开" : "标为已处理", () =>
            u.api("admin/feedback/" + enc(row.id), () => this.list(u), "PATCH", { resolved: !row.resolved }),
          );
        else if (this.source.startsWith("catalog/"))
          u.button(c, row.enabled ? "停用" : "启用", () =>
            u.api(this.source.split("?")[0] + "/" + enc(row.id), () => this.list(u), "PUT", {
              ...row,
              enabled: !row.enabled,
            }),
          );
      }
      if (this.rows.length < this.total) u.button(u.card(), "加载更多", () => this.list(u, true));
      return;
    }
    if (u.route !== "draft" || !this.doc) return;
    const d = this.doc,
      bar = u.card();
    u.page.title = d.title || "新建文章";
    const switchMode = (m) => {
      this.take(u);
      if (this.dirty) this.stash(u);
      this.mode = m;
      u.fields = {};
    };
    if (this.mode === "leave") {
      bar.title = "保留未保存的修改";
      u.button(bar, "继续编辑", () => {
        this.mode = "compose";
      });
      u.button(bar, "保存并返回", () => {
        this.mode = "compose";
        this.save(u, () => u.back());
      });
      u.button(bar, "保留本机副本后返回", () => {
        this.stash(u);
        this.dirty = false;
        this.mode = "compose";
        u.back();
      });
      return;
    }
    if (this.mode === "preview" || this.mode === "candidate") {
      const proposal = this.mode === "candidate",
        doc = proposal ? this.candidate : d;
      if (proposal)
        u.button(
          bar,
          "采用预览到草稿",
          () => {
            const id = d.id;
            this.doc = clone(doc);
            this.doc.id = id;
            this.index = 0;
            this.mode = "compose";
            this.dirty = true;
            u.fields = {};
            this.stash(u);
          },
          true,
        );
      u.button(bar, proposal ? "放弃预览" : "继续编辑", () => {
        this.mode = "compose";
        u.fields = {};
      });
      u.card(doc.title, [doc.summary].filter(Boolean));
      for (const row of sections(doc.blocks))
        renderBlock(u, row, (this.states[row.block.id] ||= {}), {
          asset: (c, k, alt) => {
            if (this.revision) c.media.push({ path: this.path("/assets/" + enc(k)), alt });
          },
          link: (c, l, url) => u.external(c, l, url),
          note: () => {},
        });
      return;
    }
    if (this.mode === "transfer") {
      bar.title = "导入与 AI 辅助";
      const preview = (out) => {
        if (out.issues?.some((i) => i.severity === "error"))
          throw Error(out.issues.map((i) => i.message).join("\n"));
        this.candidate = out.document;
        this.mode = "candidate";
        this.states = {};
        u.fields = {};
      };
      u.field(bar, "source", "粘贴 KMD、Markdown、JSON、SVG、HTML 或 CSV", "", [], true);
      u.button(bar, "预览粘贴内容", () => preview(importContent(u.value("source"))));
      u.button(bar, "选择文件导入", () =>
        u.fx("openFile", { accept: "text" }, (f) => {
          if (f) preview(importContent(f.text, f.name));
        }),
      );
      u.field(bar, "share", "ChatGPT 公开分享链接");
      u.button(bar, "读取分享", () =>
        u.api(
          "import/chatgpt",
          (r) => {
            this.snapshot = r;
          },
          "POST",
          { url: u.value("share") },
        ),
      );
      if (this.snapshot) {
        const opts = [
          "全部对话",
          ...this.snapshot.messages
            .map((m, i) => (m.role === "assistant" ? "回答 " + (i + 1) : ""))
            .filter(Boolean),
        ];
        u.field(bar, "selection", "导入范围", opts[0], opts);
        u.button(bar, "预览对话", () => {
          const x = u.value("selection");
          preview(shareDocument(this.snapshot, x === opts[0] ? "all" : Number(x.split(" ")[1]) - 1));
        });
      }
      u.field(bar, "instruction", "AI 写作要求", "", [], true);
      u.button(bar, "导出提示词", () => {
        const result = buildAiPrompt({
          availableTypes: Object.keys(registry).filter((k) => !this.disabled.includes(k)),
          topic: u.value("instruction"),
        });
        u.save("知识工坊提示词.txt", typeof result === "string" ? result : result.prompt);
      });
      if (u.me.aiEnabled)
        u.button(bar, "确认发送给配置的 AI 并预览", () =>
          u.api("ai/assist", preview, "POST", {
            mode: "article",
            instruction: u.value("instruction"),
            document: d,
            confirmExternal: true,
          }),
        );
      if (this.templates.length) {
        const opts = this.templates.map((t) => t.name);
        u.field(bar, "template", "模板", opts[0], opts);
        u.button(bar, "预览所选模板", () =>
          preview({ document: this.templates[opts.indexOf(u.value("template"))].document }),
        );
      }
      u.button(bar, "继续编辑", () => switchMode("compose"));
      return;
    }
    if (this.mode === "release") {
      bar.title = "发布与版本";
      u.field(bar, "scope", "可见范围", scopes[this.scope] || scopes.class, Object.values(scopes));
      u.field(bar, "members", "指定成员，多个学号用逗号分隔", this.members.join(","));
      const audience = () => ({
        scope: Object.keys(scopes).find((k) => scopes[k] === u.value("scope")),
        members: u
          .value("members")
          .split(/[，,\s]+/)
          .filter(Boolean),
      });
      const operate = (tail, body = {}) =>
        u.api(
          this.path("/" + tail),
          (r) => {
            this.revision = r.revision ?? this.revision;
            this.scope = r.scope || this.scope;
            u.message = "操作已保存";
          },
          "POST",
          { baseRevision: this.revision, ...body },
        );
      if (admin) {
        u.button(bar, "确认发布", () => operate("publish", audience()), true);
        if (u.me.scheduleEnabled) {
          u.field(bar, "time", "定时发布（带时区的日期时间）");
          u.button(bar, "确认预约", () => operate("schedule", { ...audience(), publishAt: u.value("time") }));
          u.button(bar, "查看排程", () =>
            u.api(this.path("/schedule"), (r) => {
              this.schedule = r.scheduled;
              u.message = r.scheduled ? r.scheduled.publishAt + " · " + r.scheduled.state : "暂无排程";
            }),
          );
          if (this.schedule?.state === "pending")
            u.button(bar, "取消排程", () => operate("schedule/cancel", { scheduleId: this.schedule.id }));
        }
        for (const [label, op] of [
          ["撤回文章", "withdraw"],
          ["归档文章", "archive"],
          ["恢复归档", "restore"],
        ])
          u.button(bar, label, () =>
            u.fx("confirm", { text: "确认" + label + "？" }, (yes) => {
              if (yes) operate(op);
            }),
          );
        for (const enabled of [true, false])
          u.button(bar, enabled ? "设为编辑精选" : "取消编辑精选", () => operate("recommend", { enabled }));
      }
      u.button(bar, "提交审核", () => operate("review"));
      u.button(bar, "查看阅读统计", () =>
        u.api(this.path("/stats"), (r) => {
          u.message = "阅读 " + r.readers + " · 收藏 " + r.bookmarks + " · 点赞 " + r.likes;
        }),
      );
      for (const [label, key] of [
        ["草稿修订", "drafts"],
        ["发布历史", "versions"],
      ])
        u.button(bar, label, () =>
          u.api(this.path("/" + key), (r) => {
            this.history = r.items;
            this.historyKind = key;
          }),
        );
      for (const h of this.history) {
        const v = h.version || h.revision,
          c = u.card("版本 " + v, [h.title || "", h.createdAt || ""]);
        u.button(c, "预览版本", () =>
          u.api(this.path("/" + this.historyKind + "/" + v), (r) => {
            this.candidate = r.document;
            this.mode = "candidate";
          }),
        );
        if (admin && this.historyKind === "versions")
          u.button(c, "确认回滚此版", () =>
            u.fx("confirm", { text: "发布此历史版本并沿用当前受众？" }, (yes) => {
              if (yes) operate("rollback", { version: v });
            }),
          );
      }
      u.button(bar, "继续编辑", () => switchMode("compose"));
      return;
    }
    u.field(bar, "title", "文章标题", d.title);
    u.field(bar, "summary", "摘要", d.summary, [], true);
    for (const [id, label] of [
      ["category", "分类"],
      ["collection", "专栏"],
      ["cover", "封面资源"],
    ])
      u.field(bar, id, label, d[id]);
    u.field(bar, "tags", "标签", (d.tags || []).join("，"));
    u.button(bar, "保存草稿", () => this.save(u), true);
    u.button(bar, "阅读预览", () => switchMode("preview"));
    u.button(bar, "导入与 AI", () => {
      this.snapshot = null;
      switchMode("transfer");
    });
    u.button(bar, "发布与版本", () =>
      this.save(u, () => {
        this.mode = "release";
        u.fields = {};
      }),
    );
    u.button(bar, "导出 KMD", () => {
      this.take(u);
      u.save((d.title || "知识文稿") + ".kmd", exportKmd(d));
    });
    const c = u.card("内容组件"),
      b = d.blocks[this.index];
    const types = Object.keys(registry).filter((k) => !this.disabled.includes(k)),
      labels = types.map((k) => registry[k].label);
    u.field(c, "newType", "组件类型", registry.markdown.label, labels);
    u.button(c, "添加组件", () =>
      this.edit(u, () => {
        const block = createBlock(types[labels.indexOf(u.value("newType"))]);
        d.blocks.splice(this.index + 1, 0, block);
        this.index = d.blocks.indexOf(block);
      }),
    );
    if (b) {
      const names = d.blocks.map((x, i) => i + 1 + " · " + (registry[x.type]?.label || x.type));
      u.field(c, "pickBlock", "当前组件", names[this.index], names);
      u.button(c, "切换组件", () =>
        this.edit(u, () => {
          this.index = names.indexOf(u.value("pickBlock"));
        }),
      );
      const props = u.card(names[this.index]);
      for (const [key, v] of Object.entries(b.props || {}))
        u.field(
          props,
          "prop/" + key,
          key === "source" ? "正文 / 源码" : key,
          typeof v === "string" ? v : pretty(v),
          [],
          true,
        );
      u.field(props, "alt", "无障碍说明", b.alt);
      u.field(props, "fallback", "静态替代", b.fallback, [], true);
      for (const [delta, label] of [
        [-1, "上移"],
        [1, "下移"],
      ])
        if (d.blocks[this.index + delta])
          u.button(props, label, () =>
            this.edit(u, () => {
              d.blocks.splice(this.index, 1);
              this.index += delta;
              d.blocks.splice(this.index, 0, b);
            }),
          );
      u.button(props, "移除组件", () =>
        u.fx("confirm", { text: "移除这个组件？" }, (yes) => {
          if (yes)
            this.edit(u, () => {
              d.blocks.splice(this.index, 1);
              this.index = Math.max(0, this.index - 1);
            });
        }),
      );
    }
    if (this.revision)
      u.button(c, "导入图片", () =>
        u.fx("openFile", { accept: "image" }, (f) => {
          if (f)
            u.api(
              this.path("/assets"),
              (a) => {
                this.edit(u, () => {
                  d.assets.push(a);
                  const b = createBlock("markdown");
                  b.props.source = "![" + a.name + "](asset:" + a.id + ")";
                  b.assets = [a.id];
                  d.blocks.push(b);
                  this.index = d.blocks.length - 1;
                });
              },
              "POST",
              f,
            );
        }),
      );
    u.field(c, "templateName", "模板名", d.title);
    u.button(c, "保存个人模板", () => {
      this.take(u);
      u.api(
        "catalog/templates/" + enc(createDocument().id),
        () => {
          u.message = "模板已保存";
        },
        "PUT",
        { name: u.value("templateName"), enabled: true, shared: false, document: d },
      );
    });
  }
}
