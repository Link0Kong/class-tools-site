import {
  main,
  node,
  btn,
  select,
  field,
  dialog,
  toast,
  route,
  id,
  formText,
  icon,
} from "./ui.js";
import { api, articlePath } from "./session.js";
import { registry } from "./core/index.js";
import { importDialog } from "./authoring.js";

const statusLabels = {
  draft: "草稿", review: "待审核", published: "已发布", updated: "已更新",
  withdrawn: "已撤回", archived: "已归档",
};

export async function admin(ctx) {
  const tabs = [
    ["articles", "文章"],
    ["categories", "分类"],
    ["collections", "专栏"],
    ["templates", "模板"],
    ["creators", "创作者权限"],
    ["feedback", "评论与纠错"],
    ["compatibility", "组件协议"],
    ["audit", "操作审计"],
  ];
  const menu = node("div", { class: "tabs admin-tabs", role: "group", "aria-label": "管理分类" }),
    body = node("section", { class: "admin-body stack" });
  main.replaceChildren(
    node(
      "div",
      { class: "page-head admin-head" },
      node(
        "div",
        { class: "page-head-copy" },
        node("p", { class: "eyebrow" }, icon("sliders"), "内容运营"),
        node("h1", {}, "内容管理"),
        node("p", { class: "lede" }, "审核、发布与整理班级知识内容，管理模板、成员权限和读者反馈。"),
      ),
    ),
    menu,
    body,
  );
  let screen = "articles",
    view = "drafts",
    offset = 0,
    seq = 0,
    q = "";
  const show = (name) => {
    screen = name;
    offset = 0;
    refresh();
  };
  for (const [k, label] of tabs) {
    const b = btn(label, () => show(k), "tab");
    b.dataset.screen = k;
    b.setAttribute("aria-pressed", "false");
    menu.append(b);
  }
  async function refresh() {
    const n = ++seq;
    body.replaceChildren(node("p", {}, "正在读取…"));
    menu
      .querySelectorAll("button")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.screen === screen)),
      );
    const good = () => ctx.alive() && seq === n;
    const display = (...elements) => {
      if (good()) body.replaceChildren(...elements.flat(Infinity));
    };
    const page = (num, total) =>
      node(
        "div",
        { class: "pager" },
        offset > 0
          ? btn("上一页", () => {
              offset -= 30;
              refresh();
            }, "", "arrowLeft")
          : null,
        (total != null ? offset + num < total : num === 30)
          ? btn("下一页", () => {
              offset += 30;
              refresh();
            }, "", "arrowRight")
          : null,
      );
    const row = (...v) => node("div", { class: "sectionline listrow admin-row" }, ...v);
    try {
      if (screen === "articles") {
        const data = await api(
          "/articles?" + new URLSearchParams({ view, q, offset, limit: 30 }),
        );
        const list = data.items.map((a) => {
          const op = async (action, label) => {
            if (!confirm(label + "《" + a.title + "》？")) return;
            await api(articlePath(a.id, "/" + action), "POST", {
              baseRevision: a.revision,
            });
            await refresh();
          };
          return row(
            node(
              "div",
              { class: "row-main" },
              node(
                "div",
                { class: "row-title" },
                node("b", {}, a.title),
                node("span", { class: "status-chip " + (a.status || "draft") }, statusLabels[a.status] || a.status),
              ),
              node(
                "p",
                { class: "muted" },
                [a.author, "修订 " + a.revision].filter(Boolean).join(" · "),
              ),
            ),
            node(
              "div",
              { class: "bar row-actions" },
              a.status === "archived"
                ? btn("恢复草稿", () => op("restore", "恢复"))
                : btn("打开编辑与审核", () =>
                    ctx.navigate(route("edit", a.id)),
                  ),
              a.version && a.status !== "archived"
                ? btn("阅读统计", async () => {
                    const s = await api(articlePath(a.id, "/stats"));
                    dialog(
                      "阅读统计",
                      node(
                        "p",
                        {},
                        "读者 " +
                          s.readers +
                          " · 收藏 " +
                          s.bookmarks +
                          " · 点赞 " +
                          s.likes,
                      ),
                    );
                  })
                : null,
              a.version && a.status !== "archived" && a.status !== "withdrawn"
                ? btn(a.recommended ? "取消推荐" : "推荐", async () => {
                    await api(articlePath(a.id, "/recommend"), "POST", {
                      enabled: !a.recommended,
                    });
                    refresh();
                  })
                : null,
              a.version && a.status !== "archived" && a.status !== "withdrawn"
                ? btn("撤回", () => op("withdraw", "撤回文章"))
                : null,
              a.status !== "archived"
                ? btn("归档", () => op("archive", "归档文章"))
                : null,
            ),
          );
        });
        const mode = select(
            [
              ["drafts", "在编与已发布"],
              ["review", "待审核文章"],
              ["archived", "归档文章"],
            ],
            view,
          ),
          search = formText(q, "按标题或正文搜索");
        mode.setAttribute("aria-label", "文章状态");
        search.setAttribute("aria-label", "检索管理文章");
        search.className = "search";
        mode.onchange = () => {
          view = mode.value;
          offset = 0;
          refresh();
        };
        display(
          node(
            "div",
            { class: "admin-toolbar" },
            node(
              "form",
              {
                class: "filter-bar admin-filter",
                onsubmit: (e) => {
                  e.preventDefault();
                  q = search.value.trim();
                  offset = 0;
                  refresh();
                },
              },
              node("div", { class: "search-wrap" }, icon("search"), search),
              mode,
              node("button", { class: "primary", type: "submit" }, icon("search"), "搜索"),            ),
            node("p", { class: "result-count" }, "共 " + data.total + " 篇文章"),
          ),
          list.length
            ? list
            : node(
                "div",
                { class: "empty-state" },
                node("span", { class: "state-icon", "aria-hidden": "true" }, icon("search")),
                node("h2", {}, "没有符合条件的文章"),
                node("p", {}, "尝试切换状态或调整搜索关键词。"),
              ),
          page(data.items.length, data.total),
        );
      } else if (["categories", "collections", "templates"].includes(screen)) {
        const kind = screen,
          { items } = await api("/catalog/" + kind + "?all=1");
        function edit(item) {
          const name = formText(item?.name || ""),
            enabled = node("input", {
              type: "checkbox",
              checked: item?.enabled ?? true,
            });
          let model = item?.document;
          const status = node("p", {}, model?.title || "");
          const d = dialog(
            tabs.find((x) => x[0] === kind)[1],
            field("名称", name),
            node("label", {}, enabled, " 启用"),
            kind === "templates"
              ? node(
                  "div",
                  {},
                  status,
                  btn("导入模板内容", () =>
                    importDialog((doc, _, issues) => {
                      if (issues.length)
                        throw Error("请修复模板内容的诊断问题");
                      model = doc;
                      status.textContent = doc.title;
                    }),
                  ),
                )
              : "",
            btn(
              "保存设置",
              async () => {
                if (!name.value.trim()) throw Error("请填写名称");
                await api(
                  "/catalog/" +
                    kind +
                    "/" +
                    encodeURIComponent(item?.id || id()),
                  "PUT",
                  {
                    name: name.value.trim(),
                    enabled: enabled.checked,
                    ...(kind === "templates"
                      ? { document: model, shared: true }
                      : {}),
                  },
                );
                d.close();
                refresh();
              },
              "primary",
            ),
          );
        }
        display(
          btn("新增" + tabs.find((x) => x[0] === kind)[1], () => edit()),
          items.map((i) =>
            row(
              node(
                "div",
                {},
                node("b", {}, i.name),
                " · " + (i.enabled ? "已启用" : "已停用"),
              ),
              btn("修改", () => edit(i)),
            ),
          ),
        );
      } else if (screen === "creators") {
        const { items } = await api("/admin/creators"),
          sid = formText("", "成员编号");
        const grant = async (k, enabled) => {
          if (!k.trim()) throw Error("请填写成员编号");
          if (!enabled && !confirm("撤销此成员的创作权限？")) return;
          await api("/admin/creators/" + encodeURIComponent(k.trim()), "PUT", {
            enabled,
          });
          refresh();
        };
        display(
          node(
            "div",
            { class: "bar" },
            sid,
            btn("授予创作权限", () => grant(sid.value, true)),
          ),
          items.map((i) =>
            row(
              i.sid,
              btn("撤销授权", () => grant(i.sid, false)),
            ),
          ),
        );
      } else if (screen === "feedback") {
        const { items } = await api(
          "/admin/feedback?limit=30&offset=" + offset,
        );
        display(
          items.length
            ? items.map((i) =>
                row(
                  node(
                    "div",
                    {},
                    node("b", {}, i.kind === "corrections" ? "纠错" : "评论"),
                    node("p", {}, i.text),
                    node("small", {}, i.author),
                  ),
                  node(
                    "div",
                    { class: "bar" },
                    ["hidden", "resolved"].map((k) =>
                      btn(
                        k === "hidden"
                          ? i.hidden
                            ? "恢复展示"
                            : "隐藏"
                          : i.resolved
                            ? "重新打开"
                            : "标为已处理",
                        async () => {
                          await api("/admin/feedback/" + i.id, "PATCH", {
                            [k]: !i[k],
                          });
                          refresh();
                        },
                      ),
                    ),
                  ),
                ),
              )
            : node("p", { class: "empty" }, "暂无读者反馈"),
          page(items.length),
        );
      } else if (screen === "audit") {
        const { items } = await api("/admin/audit?limit=30&offset=" + offset);
        display(
          items.map((i) =>
            row(node("b", {}, i.action), i.actor, i.article || "", i.time),
          ),
          page(items.length),
        );
      } else {
        const c = await api("/compatibility");
        display(
          node(
            "h2",
            {},
            "KMD v" + c.protocolVersion + " · 渲染器 v" + c.rendererVersion,
          ),
          Object.entries(c.components).map(([k, v]) =>
            row(
              node("b", {}, v.label || k),
              k,
              "服务端 v" + v.version,
              registry[k]?.version === v.version
                ? "本端可识别"
                : "使用静态降级",
              btn(
                v.enabled === false ? "允许新发布" : "停用新发布",
                async () => {
                  await api(
                    "/admin/components/" + encodeURIComponent(k),
                    "PUT",
                    { enabled: v.enabled === false },
                  );
                  refresh();
                },
              ),
            ),
          ),
        );
      }
    } catch (e) {
      display(node("p", { class: "err" }, e.message), btn("重试", refresh));
    }
  }
  await refresh();
  return () => seq++;
}
