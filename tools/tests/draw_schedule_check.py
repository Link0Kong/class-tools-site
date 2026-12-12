"""Synthetic scheduled draws, login continuation, version and batch downloads on loopback."""
import base64
import hashlib
import io
import json
from zipfile import ZipFile

import _source_utils
from draw_timeline_check import DrawService
from sync_browser_fixture import browser_fixture, click, wait


class ScheduleService(DrawService):
    tables = DrawService.tables + ["draw_schedule_create", "draw_schedule_cancel", "draw_schedule_list"]

    def __init__(self):
        super().__init__()
        self.plans = {}
        self.ready = False

    def __call__(self, req):
        method = req["table"]
        if not method.startswith("draw_schedule_"):
            return super().__call__(req)
        assert req["token"] == "fixture-a"
        b = req["body"]
        if method == "draw_schedule_list":
            return 200, dict(ok=True, schedules=list(self.plans.values())), {}
        key = b["p_id"]
        if method == "draw_schedule_create":
            self.plans[key] = dict(id=key, state="waiting", due=b["p_due"], is_mine=True,
                                   params=dict(b["p_params"], due=b["p_due"]), created=b["p_due"]-120000,
                                   pool=b["p_pool"], labels=b["p_labels"], source=b["p_source"], copies=[])
        d = self.plans[key]
        if method == "draw_schedule_cancel":
            d.update(state="cancelled", cancelled=d["due"]-20000)
        if self.ready and d["state"] == "waiting":
            d["state"] = "drawn"
            r = dict(id=key, at=d["due"]+5100, day="2026-12-12", seq_day=1, algo="draw-v1",
                     seed="0123456789abcdef", prev_hash="", event_count=0, events=[],
                     params=dict(d["params"], source=d["source"], scheduledAt=d["created"]),
                     pool=d["pool"], result=[9,10,4], labels=d["labels"])
            r["canon"] = "\n".join(["v1",key,str(r["at"]),r["day"],"1",r["algo"],r["seed"],""]+
                                   [json.dumps(r[k]) for k in ("params","pool","result","labels")])
            r["hash"] = hashlib.sha256(r["canon"].encode()).hexdigest()
            self.records[key] = r
        return 200, dict(ok=True, schedule=d, now=d["due"]-1000, record=self.records.get(key)), {}


def main():
    service = ScheduleService()
    # Serve the production link parser on loopback without accepting localhost in production.
    html = _source_utils.page_text().replace("raw=String(location.href);",
        'raw="https://tool.furina.fun"+location.pathname+location.search;')
    html = html.replace("try{window.CTAPPLINK=CTAPPLINK;", "window.qaLogin=()=>enterClass(owner);window.qaReady=()=>AUTH.ready;try{window.CTAPPLINK=CTAPPLINK;")
    with browser_fixture(service,html.encode()) as open_page:
        p = open_page()
        run = p.evaluate
        run("""window.__diag.gotoTab('draw');window.q=s=>document.querySelector('#drawStudio')?.shadowRoot.querySelector('#'+s);
            document.querySelector('#aTitle').value='周五展示 🌿'""")
        click(p,"#aNamesBtn")
        click(p,"#nmExample")
        assert run("document.querySelector('#nmText').value").startswith("1 星河组")
        run("""const field=document.querySelector('#nmText');
            field.value='3\\t星河组\\n3 海洋组\\n99999 备用组';field.dispatchEvent(new Event('input'))""")
        assert "3 → 海洋组" in run("document.querySelector('#nmSamples').textContent")
        note=run("document.querySelector('#nmNote').textContent")
        assert "1 个号码不参与" in note and "最后一行" in note
        click(p,"#nmCancel")
        wait(p,"!history.state?.modal")
        click(p,"#aPlan")
        wait(p,"!!q('title')")
        assert run("q('title').getBoundingClientRect().height>0 && q('title').getRootNode().host.clientWidth>0")
        assert run("q('title').value") == "周五展示 🌿"
        run("q('hi').value=10;q('count').value=3;q('exclude').value='1,3';q('example').click()")
        assert run("q('names').value").startswith('2 星河组')
        assert '8 个号码参与' in run("q('summary').textContent")
        run("q('erase').click();q('exclude').value='';q('names').value='4 第四组';q('submit').click()")
        wait(p,"!!q('cancel')&&!!q('timer')")
        key = next(iter(service.plans))
        assert service.plans[key]["pool"] == list(range(1,11))
        run("q('cancel').click()")
        run("q('cancel').click()")
        wait(p,"!!q('all')&&!q('cancel')")
        assert service.plans[key]["state"] == "cancelled"
        run("q('all').click()")
        wait(p,"!!q('i0')")
        run("q('i0').click()")
        wait(p,"!!q('clone')")
        run("q('clone').click()")
        assert run("q('names').value") == '4 第四组'
        run("q('submit').click()")
        wait(p,"!!q('timer')")
        new_key = list(service.plans)[-1]
        assert new_key != key and service.plans[new_key]["source"] == key
        service.ready = True
        wait(p,"!!q('grid')")
        assert run("q('grid').textContent.includes('第四组')&&!q('cancel')&&!DRAWPROOF.state().result")
        run("""window.got=null;window.DrawArchive(2,i=>({src:q('qr').toDataURL(),name:'值日_00'+(i+1)+'.png'}),()=>{})
            .then(r=>{let rd=new FileReader();rd.onload=()=>window.got=rd.result;rd.readAsDataURL(r.blob)})""")
        wait(p,"window.got")
        with ZipFile(io.BytesIO(base64.b64decode(run('got.split(",")[1]')))) as z:
            assert z.namelist()==["值日_001.png","值日_002.png"] and z.testzip() is None
        assert not run("window.jsErrors")
        p.close()
        for path in ["/l/draw/"+new_key+"?rev=0", "/#verify="+new_key]:
            p = open_page(seed=";localStorage.removeItem('zq_class_identity');history.replaceState(null,'',"+json.dumps(path)+");")
            assert not p.evaluate("qaReady()||!!document.querySelector('#drawStudio')||calls.some(c=>c.table==='draw_schedule_get')")
            p.evaluate("qaLogin()")
            wait(p,"!!document.querySelector('#drawStudio')?.shadowRoot.querySelector('#grid')")
            assert p.evaluate("document.querySelector('#drawStudio').shadowRoot.querySelector('#grid').offsetHeight>0")
            p.evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))")
            wait(p,"!document.querySelector('#drawStudio')")
            assert not p.evaluate("window.jsErrors")
            p.close()
        print("publish, cancel, copy, auto-refresh, latest draw isolation, ZIP, authenticated new and legacy links passed")


if __name__ == "__main__":
    main()
