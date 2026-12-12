"""Verify chart toolbar, filtering, legend and empty-state interactions."""

import json
import logging
import math
import tempfile
import threading
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from werkzeug.serving import make_server

from knowledge_browser import DOCS, EDGE
from knowledge_fixture import Database
from knowledge_preview import preview


def check_numbers(page):
    result = page.evaluate("""async () => {
        const {chartOption, chart} = await import('/knowledge/core/data.js');
        const {experiment} = await import('/knowledge/core/experiment.js');
        const host = document.body.appendChild(document.createElement('div'));
        const cleanup = [], scope = {add: fn => cleanup.push(fn)};
        const spec = (kind, rows, labels=['a','b','c']) => ({
            kind, labels, series:rows.map((values,i) => ({name:'s'+i,values}))
        });
        const options = (kind, rows) => chartOption(spec(kind, rows), host);
        try {
            const gaps = [1, null, '', false, '0xff', '0.0', -2];
            const heat = options('heatmap', [[-4,null], [90,0], [[1,1,-50]]]);
            const radar = options('radar', [[-10,2,0],[4,-8,0]]);
            const pie = options('pie', [[null,-4,0,'2']]).series[0];
            const links = [{source:'a',target:'b',value:null}, {source:'b',target:'a',value:0},
                {source:'a',target:'c'}, {source:'b',target:'c',value:-2}];
            const edges = kind => chartOption({...spec(kind,[]),links},host).series[0].links;
            const samples = options('histogram',[[-Number.MAX_VALUE,null,0,Number.MAX_VALUE]]);
            await chart(host,spec('metric',[[null,0,false,'3.50']]),scope);
            const metric = host.querySelector('dd').textContent;
            const graphHost = host.appendChild(document.createElement('div'));
            await chart(graphHost, {...spec('graph',[]),links}, scope);
            const detail = graphHost.querySelector('details');
            detail.open = true;
            detail.ontoggle();
            const edgeRows = Array.from(detail.querySelectorAll('table')[1].tBodies[0].rows,
                row => Array.from(row.cells, cell => cell.textContent));
            const lab = host.appendChild(document.createElement('div'));
            await experiment(lab, {controls:[], chart:spec('metric', [['2+3', null]])},scope);
            await chart(host,spec('bar',[[null,-1,'2',false]],['missing','negative','positive','invalid']),scope);
            const panel = host.querySelector(':scope > .ks-chart[role=img]');
            const inst = window.echarts.getInstanceByDom(panel);
            const order = host.querySelector('.ks-chart-filter select'), orders = [];
            for (const direction of ['asc','desc']) {
                order.value = direction;
                order.dispatchEvent(new Event('change'));
                orders.push(inst.getOption().xAxis[0].data);
            }
            return {
                lines:['line','area'].map(kind => {
                    const s=options(kind,[gaps]).series[0]; return [s.data,s.connectNulls];
                }),
                heat:[heat.visualMap.min,heat.visualMap.max,heat.series[0].data],
                radar:radar.radar.indicator.map(({min,max}) => [min,max]),
                pie:[pie.data.map(d => d.value),pie.stillShowZeroSum],
                graph:edges('graph'),sankey:edges('sankey'),
                histogram:[samples.series[0].data,samples.xAxis.data],
                box:options('boxplot',[[[0,1,2,3,4],[5,4,3,2,1]]]).series[0].data,
                scatter:options('scatter',[[[2,-4],[null,1]]]).series[0].data,
                metric, edgeRows, labMetric:lab.querySelector('.ks-chart-metric dd').textContent, orders,
            };
        } finally { cleanup.reverse().forEach(fn => fn()); host.remove(); }
    }""")
    assert result["lines"] == [[[1, None, None, None, None, 0, -2], False]] * 2
    assert result["heat"] == [-50, 90, [[0, 0, -4], [0, 1, 90], [1, 1, 0], [1, 1, -50]]]
    assert result["radar"] == [[-10, 4], [-8, 2], [0, 1]]
    assert result["pie"] == [[0, 2], False]
    assert result["sankey"] == [{"source": "b", "target": "a", "value": 0}, {"source": "a", "target": "c", "value": 1}]
    assert result["graph"] == result["sankey"] + [{"source": "b", "target": "c", "value": -2}]
    assert result["histogram"][0] == [1, 2]
    assert all(math.isfinite(float(x)) for x in result["histogram"][1])
    assert result["box"] == [[0, 1, 2, 3, 4], None]
    assert result["scatter"] == [[2, -4], None]
    assert result["edgeRows"] == [["a", "b", "缺失"], ["b", "a", "0"], ["a", "c", "未指定"], ["b", "c", "-2"]]
    assert result["metric"] == "缺失 / 0 / 无效数据 / 3.50"
    assert result["labMetric"] == "5 / 缺失"
    assert result["orders"] == [["negative", "positive", "missing", "invalid"], ["positive", "negative", "missing", "invalid"]]
    print("PASS chartOption values, rendered metrics and numeric sorting")


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    evidence = DOCS / "qa"
    evidence.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        app = preview(Database(str(Path(tmp) / "chart.sqlite")))
        server = make_server("127.0.0.1", 0, app, threaded=True)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=EDGE, headless=True)
        try:
            context = browser.new_context(viewport={"width": 1200, "height": 1000}, reduced_motion="reduce")
            context.add_init_script(
                "localStorage.setItem('zq_class_identity','{\"sid\":\"99990001\",\"token\":\"test-admin\"}');"
                "localStorage.setItem('zq_appearance_v1','light')"
            )
            page = context.new_page()
            page.goto(f"http://127.0.0.1:{server.server_port}/knowledge/?article=sorting#read")
            page.wait_for_selector("article.paper h1", timeout=20000)
            page.wait_for_timeout(900)
            chart = page.locator('[data-type="chart"]').first
            chart.scroll_into_view_if_needed()
            expect(chart.locator(".ks-chart-controls")).to_be_visible()
            expect(chart.locator('.ks-chart-filter input[type="search"]')).to_be_visible()
            expect(chart.locator('input[type="checkbox"]').first).to_be_visible()
            chart.locator('.ks-chart-filter input[type="search"]').fill("不存在")
            expect(chart.locator(".ks-chart-empty")).to_be_visible()
            chart.get_by_role("button", name="重置", exact=True).click()
            expect(chart.locator(".ks-chart-empty")).to_be_hidden()
            chart.locator('input[type="checkbox"]').first.uncheck()
            expect(chart.locator(".ks-chart-empty")).to_be_visible()
            chart.get_by_role("button", name="重置", exact=True).click()
            expect(chart.locator(".ks-chart-empty")).to_be_hidden()
            check_numbers(page)
            chart.screenshot(path=str(evidence / "chart-panel.png"))
            page.set_viewport_size({"width": 390, "height": 900})
            page.wait_for_timeout(500)
            chart.scroll_into_view_if_needed()
            chart.screenshot(path=str(evidence / "chart-mobile.png"))
            (evidence / "chart-browser.json").write_text(
                json.dumps(
                    {
                        "controls": True,
                        "filterEmpty": "没有匹配的类别，清除筛选后重试。",
                        "legendEmpty": "所有系列已隐藏，勾选上方图例恢复显示。",
                        "resetRestores": True,
                    },
                    ensure_ascii=False,
                    indent=2,
                )
                + "\n",
                encoding="utf-8",
            )
        finally:
            browser.close()
            server.shutdown()
    print("PASS chart controls, filter, legend and empty states; evidence", evidence / "chart-browser.json")


if __name__ == "__main__":
    run()
