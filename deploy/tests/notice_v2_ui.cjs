// Optional integration test: synthetic data only. Run via notice_v2.cjs with N2_BROWSER=1.
const path = require("node:path");
const assert = require("node:assert/strict");
const fs = require("node:fs");
module.exports = async function ui({rpc, login}) {
  const {chromium} = require(process.env.N2_PLAYWRIGHT || "playwright-core");
  const browser = await chromium.launch({executablePath:process.env.N2_EDGE,headless:true});
  try {
    const page = await browser.newPage({viewport:{width:390,height:820}});
    await page.route("**/*",r=>r.abort());
    page.setDefaultTimeout(4500);
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("dialog",d=>d.accept());
    await page.setContent('<section id="s-nt" class="on"></section>');
    const src=path.resolve(__dirname,"../../tools/src");
    await page.addStyleTag({path:path.join(src,"app.css")});
    const component=fs.readFileSync(path.join(src,'app.js'),'utf8').split('/* END NOTICE V2 COMPONENT */')[0];
    await page.addScriptTag({content:component});
    await page.exposeFunction('command',rpc);
    await page.evaluate(()=>{
      window.owner="9999000001";
      window.panel=window.NoticeV2.mount({identity:()=>window.owner,rpc:(_,body)=>window.command(body.p),changed:()=>{}});
    });
    const click=cmd=>page.locator('[data-cmd="'+cmd+'"]').first().click();
    const fill=(name,value)=>page.locator('[name="'+name+'"]').first().fill(value);
    await page.locator('.n2-open').click();
    await click("publish");
    await fill('title','跨端测试');
    await fill('summary','请完成回执');
    await fill('text','通知示例');
    await page.selectOption('[name=kind]','receipt');
    await fill('actionTitle','回执测试');
    await fill('deadline','2099-01-01T12:00');
    await click('save');
    await page.getByText('已保存',{exact:true}).waitFor();
    await click('grant');
    await page.locator('[data-id=grants]').click();
    await fill('seat','2');
    await page.check('[name=stats]');
    await click('save');
    await page.getByText('已保存',{exact:true}).waitFor();
    const item=(await rpc({op:"list"})).actions.find(a=>a.title==="回执测试");
    await page.evaluate(()=>{window.owner='9999000002'});
    await page.locator('#notice-v2').waitFor({state:'hidden'});
    await login(2);
    await page.evaluate(id=>window.panel.open(id),item.interactionId);
    assert.equal(await page.locator('[data-cmd=grant]').count(),0);
    await click('submit');
    await page.getByText('已保存',{exact:true}).waitFor();
    await click('stats');
    await page.getByText('已提交 1',{exact:false}).waitFor();
    await click('back');
    await click('withdraw');
    await page.getByText('已保存',{exact:true}).waitFor();
    const after=(await rpc({op:"list"})).actions.find(a=>a.interactionId===item.interactionId);
    assert.equal(after.mine.status,'withdrawn');
    assert.equal(await page.evaluate(()=>document.querySelector('#notice-v2').scrollWidth>window.innerWidth),false);
    assert.deepEqual(errors,[]);
    const actual=await browser.newPage({viewport:{width:420,height:880}});
    actual.setDefaultTimeout(6000);
    const tools=path.resolve(src,'..');
    await actual.route('**/*',async r=>{
      const u=new URL(r.request().url());
      if(u.hostname==='mock.invalid'&&u.pathname==='/')return r.fulfill({path:path.join(tools,'index.html')});
      if(u.hostname==='mock.invalid'&&/^\/assets\/[a-zA-Z0-9.-]+$/.test(u.pathname))return r.fulfill({path:path.join(tools,u.pathname)});
      const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET, POST, OPTIONS'};
      if(u.pathname.endsWith('/rpc/notice_v2')&&r.request().method()==='POST')
        return r.fulfill({headers,json:await rpc(r.request().postDataJSON().p)});
      return r.fulfill({headers,json:[]});
    });
    await actual.addInitScript(()=>{window.__ctMobileSession={sid:'9999000002',name:'测试',token:'synthetic-only',ts:Date.now()}});
    await actual.goto('https://mock.invalid/?mobileTool=nt#ntv2='+item.interactionId);
    await actual.locator('#notice-v2').getByText('回执测试',{exact:true}).waitFor();
    console.log('notice-v2 Edge UI OK');
    await login(1);
  } finally { await browser.close(); }
};
