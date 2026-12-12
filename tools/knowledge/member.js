import { api } from "./session.js";
import { node, btn, dialog, field, download, toast, route } from "./ui.js";

export async function interests(changed) {
  const prefs = await api("/preferences");
  const toggle = node("input", { type: "checkbox", checked: prefs.personalized });
  const terms = node("input", { value: prefs.interests.join("、"), placeholder: "例如 物理、统计" });
  const d = dialog(
    "阅读偏好",
    field("使用我的阅读记录推荐", toggle),
    field("关注的学科或标签", terms),
    btn(
      "保存偏好",
      async () => {
        await api("/preferences", "PUT", {
          personalized: toggle.checked,
          interests: [
            ...new Set(
              terms.value
                .split(/[、,，]/)
                .map((s) => s.trim())
                .filter(Boolean),
            ),
          ],
        });
        d.close();
        changed();
      },
      "primary",
    ),
  );
}
export async function personalNotes(host, alive) {
  let offset = 0;
  const list = node("div", { class: "personal-notes" }),
    pages = node("div", { class: "pager" });
  const downloadNotes = async () => {
    const { items: all } = await api("/notes/export");
    download("我的实验记录.json", new Blob([JSON.stringify(all, null, 2)], { type: "application/json" }));
  };
  host.replaceChildren(
    node("div", { class: "page-head" }, node("a",{href:route("square"),"data-nav":true},"返回知识广场"), node("h1", {}, "我的实验记录"), btn("导出记录", downloadNotes)),
    list,
    pages,
  );
  async function load() {
    const result = await api("/notes?limit=30&offset=" + offset);
    if (!alive()) return;
    list.replaceChildren(
      ...result.items.map((row) =>
        node(
          "article",
          { class: "note-entry" },
          node("time", {}, new Date(row.updatedAt).toLocaleString()),
          node("p", {}, row.text),
          node("a",{href:route("read",row.article)+(location.pathname==="/knowledge/"?"":"&block="+encodeURIComponent(row.block)),"data-nav":true},"阅读原文"),
          btn("编辑记录",()=>{
            const input=node("textarea",{value:row.text,maxlength:12000,rows:6});
            const d=dialog("编辑实验记录",input,btn("保存",async()=>{
              if(!input.value.trim())throw Error("清空记录请使用删除");
              await api("/notes/"+encodeURIComponent(row.article)+"/"+encodeURIComponent(row.block),"PUT",{text:input.value,baseRevision:row.revision});
              d.close();await load();
            }));
          }),
          btn("删除记录", () => {
            const d = dialog(
              "删除这条个人记录？",
              btn("确认删除", async () => {
                await api(
                  "/notes/" + encodeURIComponent(row.article) + "/" + encodeURIComponent(row.block),
                  "PUT",
                  { text: "", baseRevision: row.revision },
                );
                d.close();
                toast("记录已删除");
                await load();
              }),
            );
          }),
        ),
      ),
    );
    if (!result.items.length) list.append(node("p", {}, "还没有实验记录"));
    pages.replaceChildren();
    if (offset)
      pages.append(
        btn("上一页", () => {
          offset -= 30;
          return load();
        }),
      );
    if (offset + 30 < result.total)
      pages.append(
        btn("下一页", () => {
          offset += 30;
          return load();
        }),
      );
  }
  await load();
}
