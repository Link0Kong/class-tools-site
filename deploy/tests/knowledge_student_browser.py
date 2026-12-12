"""Student interaction and replay checks with a synthetic article on loopback only."""

import json
import logging
import tempfile
import threading
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import sync_playwright
from werkzeug.serving import make_server

from knowledge_browser import EDGE
from knowledge_fixture import Database
from knowledge_preview import preview


def run(shots=None):
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        app = preview(Database(str(Path(tmp) / "student.sqlite")))
        server = make_server("127.0.0.1", 0, app, threaded=True)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        origin = f"http://127.0.0.1:{server.server_port}"
        browser = pw.chromium.launch(executable_path=EDGE)
        try:
            ctx = browser.new_context(viewport={"width": 1280, "height": 880}, color_scheme="light")
            page = ctx.new_page()
            page.set_default_timeout(15000)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))

            def shot(name):
                if shots:
                    page.screenshot(path=str(shots / (name + ".png")))

            page.goto(origin + "/test-session/member")
            page.locator(".story[data-article=electric-work]").wait_for()
            page.wait_for_timeout(550)
            shot("plaza")
            page.locator(".story[data-article=electric-work] h2 a").click()
            article = page.locator("article.paper")
            article.wait_for()
            lab = article.locator('[data-type=interactive]').first
            lab.scroll_into_view_if_needed()
            lab.locator(".ks-scrub").wait_for()
            page.wait_for_timeout(420)
            lab.evaluate("e=>e.scrollIntoView({block:'start'})")
            sliders = lab.locator(".ks-controls input[type=range]")
            assert sliders.count() >= 3
            def adjust(field, value):
                field.evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}",value)
                page.wait_for_timeout(90)
            def button(name, scope=page):
                return scope.get_by_role("button", name=name, exact=True).first
            adjust(sliders.nth(1), -1)
            adjust(sliders.nth(2), 4)
            adjust(lab.locator(".ks-scrub input"), 0.5)
            assert "50%" in lab.locator(".ks-scrub").inner_text()
            assert "-4" in lab.locator(".ks-outputs").inner_text()
            button("播放",lab).click()
            page.wait_for_timeout(220)
            button("上一步",lab).click()
            assert button("播放",lab).is_visible()
            button("回到起点",lab).click()
            assert sliders.nth(1).input_value()=="-1"
            adjust(lab.locator(".ks-scrub input"), 0.5)
            shot("experiment")
            button("分享").click()
            link=page.get_by_label("分享链接",exact=True)
            assert "lab" not in parse_qs(urlsplit(link.input_value()).query)
            page.keyboard.press("Escape")
            page.locator(".lab-source").select_option(index=1)
            button("分享").click()
            url=link.input_value()
            assert "lab" in parse_qs(urlsplit(url).query) and len(url)<=1200
            page.keyboard.press("Escape")
            page.goto(url)
            lab.locator(".ks-scrub").wait_for()
            assert "-4" in lab.locator(".ks-outputs").inner_text()
            assert page.evaluate("window.scrollY")>0
            button("从头阅读").click()
            page.wait_for_timeout(200)
            assert page.evaluate("window.scrollY")<5
            page.locator(".lab-source").select_option(index=1)
            button("导出").click()
            with page.expect_download(timeout=100000) as capture:
                page.locator('[data-format=html]').click()
            saved = Path(tmp) / "offline.html"
            capture.value.save_as(saved)
            offline = browser.new_page(offline=True,viewport={"width":390,"height":844})
            offline.goto(saved.as_uri())
            panel=offline.locator(".ks-reader[data-type=interactive]").first
            panel.locator(".ks-scrub").wait_for(timeout=15000)
            assert "-4" in panel.locator(".ks-outputs").inner_text()
            button("重置",panel).click()
            assert "6" in panel.locator(".ks-outputs").inner_text()
            assert offline.evaluate("document.documentElement.scrollWidth<=innerWidth"), offline.evaluate(
                "[...document.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>innerWidth).slice(0,12).map(e=>[e.tagName,e.className,e.getBoundingClientRect().right])"
            )
            page.set_viewport_size({"width":375,"height":800})
            page.emulate_media(color_scheme="dark",reduced_motion="reduce")
            page.goto(url+"&check=small")
            lab.locator(".ks-scrub").wait_for()
            page.wait_for_timeout(200)
            page.wait_for_timeout(500)
            shot("mobile")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.goto(origin+"/knowledge/?article=electric-work&lab=broken")
            page.locator("article.paper").wait_for()
            assert "原例" in page.locator("#toast").inner_text()
            page.goto(origin+"/knowledge/?article=sorting#read")
            demo = page.locator('[data-type=animation]').first
            demo.scroll_into_view_if_needed()
            demo.locator(".ks-bars").wait_for()
            advance = button("下一步",demo)
            advance.click()
            advance.click()
            assert demo.locator(".ks-bars li").all_text_contents()==["1","4","3","2"]
            assert demo.locator(".ks-changed").count()==2
            assert demo.locator("ol").evaluate("e=>!e.getAnimations({subtree:true}).length")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.set_viewport_size({"width":1280,"height":880})
            page.emulate_media(color_scheme="light",reduced_motion="no-preference")
            demo.evaluate("e=>e.scrollIntoView({block:'center'})")
            page.wait_for_timeout(600)
            shot("sorting")
            doc = json.loads((Path(__file__).resolve().parents[2] / "docs/knowledge-studio/lessons/electric-work.json").read_text("utf-8"))
            doc.pop("cover",None)
            doc["exchangeAssets"] = []
            render = """async doc=>{
                const {renderFile}=await import('/knowledge/export.js');
                await renderFile(doc,'pdf','');
                return [...document.querySelectorAll('.ks-keyframe')].map(panel=>
                  [panel.querySelector('figcaption').innerText, panel.querySelector('.ks-outputs dd:last-child').innerText]);
            }"""
            for token,expected in [(None,[0,3,6]),(parse_qs(urlsplit(url).query)["lab"][0],[0,-4,-8])]:
                page.goto(origin+"/knowledge/?article=electric-work#read")
                article.wait_for()
                if token:
                    doc["_lab"]={"article":"electric-work","token":token}
                frames=page.evaluate(render,doc)
                assert [v[0].split()[0] for v in frames]==["起点","半程","终点"],frames
                assert [float(v[1]) for v in frames]==expected,frames
            assert not errors,errors
            print("PASS classroom, lab, playback, share, restore, offline reset, malformed link and mobile")
        finally:
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    run()
