"""名单页团员计数回归。用本地 Edge 和模拟接口覆盖首次加载、请求合并、失败重试与空名单。"""
import tempfile
from pathlib import Path

from sync_browser_fixture import browser_fixture, click, screenshot, wait


class RosterService:
    tables = ["auth_ok", "class_members", "class_league"]

    def __init__(self):
        self.members = [dict(seat=i, name=f"测试同学{i}", role="班长" if i == 1 else "",
                             badge="", is_admin=False) for i in range(1, 6)]
        self.reply = dict(ok=True, count=3, seats=[dict(seat=i, name=f"测试同学{i}") for i in range(1, 4)])

    def __call__(self, req):
        assert req["method"] == "POST" and req["token"] == "fixture-a"
        if req["table"] == "auth_ok":
            return 200, True, {}
        if req["table"] == "class_members":
            return 200, self.members, {}
        assert req["table"] == "class_league" and req["body"] == {}
        return 200, self.reply, {}


LEAGUE = '#cmTabs [data-cmtab="league"]'
REQUESTS = "calls.filter(c=>c.table==='class_league').length"
COUNT = "document.querySelector('#cmCntL').textContent"
ROWS = "document.querySelectorAll('#cmOut .cmrow').length"


def open_roster(open_page, width, height):
    page = open_page(seed="""
      window.consoleErrors=[];
      console.error=(...args)=>consoleErrors.push(String(args[0]));
      window.hold=req=>req.table==='class_league';
    """)
    page.set_device(width, height, 2, True)
    assert page.evaluate(REQUESTS) == 0
    page.evaluate("window.__diag.gotoTab('committee')")
    wait(page, "!!window.release && document.querySelector('#cmCntA').textContent==='5'")
    assert page.evaluate(COUNT) == "…"
    return page


def check_layout(open_page, width, height):
    page = open_roster(open_page, width, height)
    if width > height:
        click(page, LEAGUE)
        click(page, '#cmTabs [data-cmtab="committee"]')
    page.evaluate("release()")
    wait(page, COUNT + "==='3'")
    assert page.evaluate(REQUESTS) == 1
    click(page, LEAGUE)
    wait(page, ROWS + "===3")
    assert page.evaluate(COUNT) == "3"
    click(page, '#cmTabs [data-cmtab="all"]')
    click(page, LEAGUE)
    assert page.evaluate(REQUESTS) == 1 and page.evaluate(ROWS) == 3
    assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
    assert page.evaluate("jsErrors.concat(consoleErrors)") == []
    assert page.evaluate("performance.getEntriesByType('resource').every(e=>!/^https?:/.test(e.name)||new URL(e.name).origin===location.origin)")
    with tempfile.TemporaryDirectory() as directory:
        screenshot(page, Path(directory), "league")
        assert (Path(directory) / "league.png").stat().st_size > 0
    page.close()
    print(f"PASS {width}×{height} 预取、切换、计数和布局")


def main():
    service = RosterService()
    with browser_fixture(service) as open_page:
        check_layout(open_page, 390, 844)
        check_layout(open_page, 844, 390)
        service.reply = dict(ok=True, count=3, seats=[])
        page = open_roster(open_page, 390, 844)
        page.evaluate("release()")
        wait(page, COUNT + "==='—'")
        service.reply = dict(ok=False)
        click(page, LEAGUE)
        wait(page, COUNT + "==='—' && " + REQUESTS + "===2")
        assert "重试" in page.evaluate("document.querySelector('#cmOut').textContent")
        service.reply = dict(ok=True, count=0, seats=[])
        click(page, LEAGUE)
        wait(page, COUNT + "==='0'")
        assert page.evaluate(ROWS) == 0 and page.evaluate(REQUESTS) == 3
        assert page.evaluate("jsErrors.concat(consoleErrors)") == []
        page.close()
        print("PASS 异常空数组、鉴权失败、点击重试、有效空名单")


if __name__ == "__main__":
    main()
