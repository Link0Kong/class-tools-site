"""在隔离浏览器内验收旧账号数据、抽签分组、课表、作业、通知与体测。"""

import json

from _test_account import TEST_SID
from identity_sync_check import IdentityService
from sync_browser_fixture import browser_fixture, click, wait


class SmokeService(IdentityService):
    tables = IdentityService.tables + ["class_members", "class_notices_meta", "homework", "tt.json"]

    def __call__(self, request):
        route = request["table"]
        if route == "class_members":
            return 200, [{"seat": i, "name": f"验收同学{i}"} for i in range(1, 13)], {}
        if route == "class_notices_meta":
            notice = {"id": "qa-notice", "title": "验收通知", "cat": "班级事务",
                      "deadline": "2098-12-31T18:00:00+08:00",
                      "items": [{"kind": "text", "time": "11-25 09:00", "text": "验收正文"}]}
            return 200, [{"id": "qa-notice-row", "ts": 1764040000000,
                          "body": "[[CLASS_NOTICE_V1]]" + json.dumps(notice, ensure_ascii=False)}], {}
        if route == "homework":
            return 200, [{"id": "qa-homework", "subject": "英语", "content": "验收练习",
                          "due": "长期", "ts": 1764040000000}], {}
        if route == "tt.json":
            return 200, {"t": "2026-08-31",
                         "c": [{"name": "验收课程", "teacher": "测试老师", "room": "A301",
                                "day": 0, "start": 1, "end": 2, "weeks": "1-99", "parity": "all"}]}, {}
        return super().__call__(request)


def open_tool(page, key):
    click(page, "#tabsBar [data-tab=all]")
    click(page, f"#allCards [data-card={key}] button[data-open]")


def main():
    service = SmokeService()
    # 旧账号桶缺少新字段。用本账号数据验收，保留登录门禁与账号隔离。
    legacy = {"homeTools": ["draw", "hw", "nt", "tt"],
              "draw": {"start": 1, "end": 12, "count": 5}, "termStart": "2026-08-31"}
    seed = f"localStorage.setItem('zq_tools_v2_{TEST_SID}', {json.dumps(json.dumps(legacy))});"
    seed += """
    window.downloads=[];
    const originalClick=HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click=function(){
      if(this.download){downloads.push(this.download);return;}
      return originalClick.call(this);
    };
    """
    with browser_fixture(service) as open_page:
        page = open_page(seed=seed)
        assert page.evaluate("document.querySelector('#aCount').value === '5'")
        open_tool(page, "draw")
        click(page, "#aRun")
        wait(page, "document.querySelectorAll('#aOut .rcell').length === 5")
        for direction in ("desc", "asc"):
            click(page, f"#aSortRow [data-asort={direction}]")
            values = page.evaluate("[...document.querySelectorAll('#aOut .rcell')].map(n=>Number(n.dataset.n))")
            assert values == sorted(values, reverse=direction == "desc")
        click(page, "#aOut .rcell .rx")
        wait(page, "document.querySelector('#aOut').dataset.log === '1' && document.querySelectorAll('#aOut .rcell').length === 5")
        click(page, "#aImg")
        wait(page, "downloads.some(name=>name.endsWith('.png'))")
        open_tool(page, "group")
        page.evaluate("document.querySelector('#gNum').value='4'")
        click(page, "#gRun")
        wait(page, "document.querySelectorAll('#gOut .gcard').length === 4")
        open_tool(page, "draw")
        click(page, "#aReset")
        wait(page, "document.querySelectorAll('#aOut .rcell').length === 0")

        open_tool(page, "tt")
        click(page, '#tViewSeg [data-ttview=week]')
        wait(page, "document.querySelector('#tGrid').textContent.includes('验收课程')")
        open_tool(page, "hw")
        wait(page, "!!document.querySelector('#hList [data-hw-id=qa-homework] [data-tg]')")
        click(page, "#hViewAll")
        click(page, "#hList [data-hw-id=qa-homework] [data-tg]")
        wait(page, "!!document.querySelector('#hList [data-hw-id=qa-homework].done')")
        click(page, "#hList [data-hw-id=qa-homework] [data-tg]")
        wait(page, "!!document.querySelector('#hList [data-hw-id=qa-homework]:not(.done)')")

        open_tool(page, "nt")
        wait(page, "document.querySelector('#noticeHost iframe')?.contentDocument?.body?.textContent.includes('验收通知')")
        open_tool(page, "ft")
        wait(page, "!document.querySelector('#cFitOv').hidden")
        click(page, "#cFitYes")
        wait(page, "document.querySelector('#s-ft').classList.contains('on')")
        values = {"fH": 175, "fW": 65, "fVc": 4300, "fR50": 7.1, "fSit": 17.7,
                  "fJump": 248, "fPull": 15, "fDurM": 3, "fDurS": 42}
        page.evaluate("""(values => {
          for (const [id, value] of Object.entries(values)) {
            const field = document.getElementById(id);
            field.value = value;
            field.dispatchEvent(new Event('input', {bubbles:true}));
          }
        })(%s)""" % json.dumps(values))
        wait(page, "document.querySelector('#fSum .big').textContent === '83.0' && document.querySelectorAll('#fRows .ftrow').length === 7")
        click(page, "#fWipe")
        wait(page, "document.querySelector('#fSum .big').textContent === '—'")
        assert not page.evaluate("document.querySelector('.bottom-nav') !== null")
        assert not page.evaluate("window.jsErrors"), page.evaluate("window.jsErrors")
        page.close()

    print("PASS: 旧账号桶、抽签及导出、分组、课表、作业完成切换、通知、体测和零 JS 异常")


if __name__ == "__main__":
    main()
