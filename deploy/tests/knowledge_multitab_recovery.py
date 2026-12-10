"""Exercise concurrent recovery slots against the real draft API in a local Chromium browser."""

import json
import logging
from pathlib import Path
import tempfile
import threading
from time import monotonic
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright
from werkzeug.serving import make_server

from knowledge_browser import DOCS, EDGE
from knowledge_fixture import Database, fixture


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        app = fixture(Database(str(Path(tmp) / "drafts.sqlite")))
        server = make_server("127.0.0.1", 0, app, threaded=True)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        origin = f"http://127.0.0.1:{server.server_port}"
        edit = "/knowledge/?article=quadratic#edit"
        client = app.test_client()
        headers = {"X-Class-Token": "test-admin", "X-Knowledge-Console": "qa-loopback-console"}
        endpoint = "/knowledge-api/articles/quadratic/draft"
        doc = json.loads((DOCS / "lessons/quadratic.json").read_text(encoding="utf8"))
        created = client.put(endpoint, json={"document": doc, "baseRevision": 0}, headers=headers)
        assert created.status_code == 200
        browser = pw.chromium.launch(executable_path=EDGE if Path(EDGE).exists() else None)
        ctx = browser.new_context()
        from knowledge_fixture import console_context
        console_context(ctx,origin,"test-admin")
        ctx.add_init_script("""
          if (window===top) localStorage.setItem('zq_class_identity',JSON.stringify({
            sid:'99990001',token:'test-admin'
          }));
        """)
        errors = []

        def page(path):
            tab = ctx.new_page()
            tab.set_default_timeout(10000)
            tab.on("pageerror", lambda error: errors.append(str(error)))
            tab.goto(origin + path)
            return tab

        def button(tab, label):
            return tab.get_by_role("button", name=label, exact=True)

        def title(tab):
            return tab.get_by_label("文章标题", exact=True)

        def draft_choices(tab):
            return tab.locator("main button").filter(has_text="同题的两份修改")

        def slots(tab):
            return tab.evaluate("""async () => (await (await import('./session.js')).recoverAll())
              .map(r => ({slot:r.slot,title:r.document.title,raw:r.raw}))""")

        def wait(tab, predicate, arg=None):
            until = monotonic() + 10
            while not tab.evaluate(predicate, arg):
                if monotonic() >= until:
                    raise AssertionError(predicate)
                tab.wait_for_timeout(30)

        # The server has committed A, but its successful HTTP response is held at A's fetch boundary.
        a, b = page(edit), page(edit)
        expect(title(a)).to_have_value(doc["title"])
        expect(title(b)).to_have_value(doc["title"])
        a.evaluate("navigator.serviceWorker.ready")
        wait(a, "navigator.serviceWorker.controller !== null")
        a.evaluate("""() => {
          const real=window.fetch, hold=new Promise(r=>window.releaseAck=r);
          window.fetch=async (...args)=>{
            const response=await real(...args);
            if(args[1]?.method==='PUT' && String(args[0]).endsWith('/draft')){
              window.gotAck=response.ok; await hold;
            }
            return response;
          };
        }""")
        title(a).fill("已写入服务器的甲稿")
        button(a, "保存草稿").click()
        wait(a, "window.gotAck === true")
        assert client.get(endpoint, headers=headers).json["revision"] == 2
        ctx.set_offline(True)
        title(b).fill("网络断开时的乙稿")
        wait(b, """async () => (await (await import('./session.js')).recoverAll())
          .some(r=>r.document.title==='网络断开时的乙稿')""")
        assert len(slots(b)) == 2
        a.evaluate("window.releaseAck()")
        expect(a.locator("main")).to_contain_text("草稿已保存 · 修订 2")
        kept = slots(b)
        assert len(kept) == 1 and kept[0]["title"] == "网络断开时的乙稿"
        print("PASS late acknowledgement removed only the saving tab's copy")

        # Same article ID and visible title, different unsaved document bodies.
        for tab, marker in [(a, "甲窗口独有正文"), (b, "乙窗口独有正文")]:
            title(tab).fill("同题的两份修改")
            tab.get_by_label("编辑模式").select_option("source")
            source = tab.get_by_label("KMD 源码")
            existing = source.input_value()
            source.fill(existing + "\n\n" + marker)
        # Hold the last encryption operation, then try to leave in the same JavaScript turn.
        a.evaluate("""() => {
          const proto=SubtleCrypto.prototype, original=proto.encrypt;
          const hold=new Promise(resolve=>window.releaseEncryption=resolve);
          proto.encrypt=async function(...args){
            if(args[0]?.name==='AES-GCM'){window.writingRecovery=true;await hold;}
            return original.apply(this,args);
          };
          const source=document.querySelector('textarea[aria-label="KMD 源码"]');
          source.value+='（离开前的最后一笔）';source.dispatchEvent(new Event('input'));
          [...document.querySelectorAll('button')].find(b=>b.textContent==='草稿列表').click();
        }""")
        wait(a, "window.writingRecovery===true")
        assert a.url.endswith("#edit") and title(a).is_visible()
        a.evaluate("window.releaseEncryption()")
        expect(draft_choices(a)).to_have_count(2)
        assert a.url.endswith("#studio")
        stored = slots(a)
        assert len({r["slot"] for r in stored}) == 2
        # Abnormal close after client-side encryption, without the beforeunload confirmation.
        b.close(run_before_unload=False)
        labels = draft_choices(a).all_text_contents()
        assert labels[0] != labels[1]
        observed = set()
        for label in labels:
            button(a, label).click()
            expect(title(a)).to_have_value("同题的两份修改")
            slot = parse_qs(urlsplit(a.url).query)["slot"][0]
            source = a.get_by_label("KMD 源码").input_value()
            assert source == next(r["raw"] for r in stored if r["slot"] == slot)
            observed.add(source.splitlines()[-1])
            button(a, "草稿列表").click()
            expect(draft_choices(a)).to_have_count(2)
        assert observed == {"甲窗口独有正文（离开前的最后一笔）", "乙窗口独有正文"}
        print("PASS navigation waited for encryption; both same-title offline copies reopened after abrupt close")

        # Real storage error boundary: reject recovery writes while retaining an interactive editor.
        button(a, labels[0]).click()
        expect(title(a)).to_be_visible()
        a.evaluate("""() => {
          const original=Storage.prototype.setItem;
          Storage.prototype.setItem=function(key,...args){
            if(key.startsWith('ct.knowledge.recovery.'))throw new DOMException('Quota','QuotaExceededError');
            return original.call(this,key,...args);
          };
          window.restoreQuota=()=>{Storage.prototype.setItem=original;};
        }""")
        title(a).fill("配额不足时保留在编辑器")
        button(a, "草稿列表").click()
        expect(a.get_by_role("alert")).to_contain_text("释放浏览器空间")
        expect(title(a)).to_have_value("配额不足时保留在编辑器")
        before = a.url
        a.evaluate("() => {addEventListener('popstate',()=>window.sawBack=true,{once:true});history.back();}")
        expect(a.get_by_role("alert")).to_contain_text("释放浏览器空间")
        wait(a, "href=>window.sawBack&&location.href===href", before)
        a.evaluate("window.restoreQuota()")
        button(a, "草稿列表").click()
        expect(a.locator("main").get_by_role("button", name="配额不足时保留在编辑器")).to_be_visible()
        assert len(slots(a)) == 2
        print("PASS quota failure and browser back preserved the editor; retry retained both drafts")
        # Decode a record produced by the previous single-key format alongside both current slots.
        legacy = {**doc, "title": "旧版恢复记录"}
        awaitable = """async document => {
          const text=new TextEncoder(), iv=crypto.getRandomValues(new Uint8Array(12));
          const digest=await crypto.subtle.digest('SHA-256',text.encode('knowledge-recovery/v1/'+window.__ctKnowledgeAccount));
          const key=await crypto.subtle.importKey('raw',digest,{name:'AES-GCM'},false,['encrypt']);
          const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,
            text.encode(JSON.stringify({document,raw:null,revision:2,unfinished:{}})));
          const b64=bytes=>btoa(Array.from(new Uint8Array(bytes),b=>String.fromCharCode(b)).join(''));
          localStorage.setItem('ct.knowledge.recovery.99990001.quadratic',JSON.stringify([b64(iv),b64(data)]));
        }"""
        a.evaluate(awaitable, legacy)
        a.reload()
        a.get_by_role("button", name="旧版恢复记录").click()
        expect(title(a)).to_have_value("旧版恢复记录")
        ctx.set_offline(False)
        expect(a.locator("main")).to_contain_text("草稿已保存 · 修订 3")
        assert len(slots(a)) == 2
        assert client.get(endpoint, headers=headers).json["document"]["title"] == "旧版恢复记录"
        assert not errors, errors
        print("PASS legacy encrypted record restored and saved without removing either current slot")
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    run()
