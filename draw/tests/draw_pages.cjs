// Run with playwright-core and locally installed Edge, output in a temporary directory.
const { chromium } = require('playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const kit=require('../core.js');
const dir=process.argv[2];
const digest=text=>crypto.createHash('sha256').update(text).digest('hex');
const id='d1234567890abcdefghijklmnopqrst',url=kit.link(id,0),at=Date.now();
function fixture(){
  const params={title:'第十二周值日安排 🌿',count:3,dup:false,range:[1,10],excl:[]};
  const pool=[1,2,3,4,5,6,7,8,9,10],result=[9,10,4],seed='0123456789abcdef',labels=[{n:4,nm:'四号组'}];
  const day=kit.time(at).slice(0,10),algo='draw-v1';
  const canon=['v1',id,at,day,1,algo,seed,'',...[params,pool,result,labels].map(x=>JSON.stringify(x))].join('\n');
  const hash=digest(canon),ev={kind:'remove',n:9,added:6,at,seq:1,note:'',prev_hash:hash};
  ev.hash=digest(['e1',id,1,'remove',9,6,'',at,hash].join('\n'));
  return {id,params,pool,result,seed,labels,day,algo,canon,hash,prev_hash:'',seq_day:1,at,event_count:1,events:[ev]};
}
async function main(){
  assert(dir);
  const rec=fixture();
  assert.deepEqual(kit.verify(rec,0,id).items.map(x=>x.n),[9,10,4]);
  assert.deepEqual(kit.verify(rec,null,id).items.map(x=>x.n),[10,4,6]);
  for(const tamper of [r=>r.params.title='changed',r=>r.events[0].added=2,r=>r.result.reverse(),r=>r.events.pop()]){
    const copy=fixture();tamper(copy);assert.throws(()=>kit.verify(copy,0,id));
  }
  assert.throws(()=>kit.verify(rec,2,id));
  assert.equal(kit.title('🌿'.repeat(40)).length,80);
  assert.throws(()=>kit.title('🌿'.repeat(41)));
  assert.equal(kit.time(kit.due('2026-12-14','09:30')),'2026-12-14 09:30:00');
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=fs.readFileSync(path.join(__dirname,'../../../android-class-tools/app/src/main/assets/draw.html'),'utf8');
    await page.setContent(html);
    const manifest=[];
    for(const n of [1,6,30,70,300,1000]){
      const pages=await page.evaluate(({n,url,id,at})=>{
        const g=document.createElement('canvas'),k=window.DrawKit;
        const data={id,at,generated:at,url,hash:'ff'.repeat(32),range:[1,1000],total:1000,dup:false,rev:0,
          title:n===300?'超长抽签标题'.repeat(6)+'🌿🌿':'第十二周值日安排',
          items:Array.from({length:n},(_,i)=>({n:i+1,nm:n>70&&i%13===0?'长'.repeat(40):n<100?'第'+(i+1)+'组':''}))};
        const list=k.pages(g.getContext('2d'),data);
        return list.map((p,i)=>{
          k.paint(g,data,list,i,qrGen);
          if(p.height>2100||p.rows.some(row=>row.y+row.height>p.height-334))throw Error('layout overflow');
          return {src:g.toDataURL(),entries:p.rows.flatMap(r=>r.cells.map(c=>c.n))};
        });
      },{n,url,id,at});
      assert.deepEqual(pages.flatMap(x=>x.entries),Array.from({length:n},(_,i)=>i+1));
      pages.forEach((p,i)=>{
        const file='draw-'+n+'-'+i+'.png';
        fs.writeFileSync(path.join(dir,file),Buffer.from(p.src.split(',')[1],'base64'));
        manifest.push({file,url});
      });
      console.log(n,'results,',pages.length,'pages');
    }
    fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(manifest));
    await page.evaluate(({id,rec})=>{
      window.DrawNative={send(raw){
        const msg=JSON.parse(raw);
        window.DrawHost.reply(msg.id,{ok:true,record:rec});
      }};
      DrawHost.start({id,rev:0});
    },{id,rec});
    await page.waitForSelector('#grid');
    assert.match(await page.locator('header').innerText(),/核验通过/);
    await page.screenshot({path:path.join(dir,'view.png')});
    assert.deepEqual(await page.locator('#grid b').allTextContents(),['9','10','4']);
    await page.click('#latest');
    await page.waitForSelector('#grid');
    assert.deepEqual(await page.locator('#grid b').allTextContents(),['10','4','6']);
    await page.fill('#query','四号组');
    assert.deepEqual(await page.locator('#grid b').allTextContents(),['4']);
    await page.click('#posterBtn');await page.waitForSelector('#poster');
    assert.deepEqual(errors,[]);
    console.log('native message bridge, versions, hash, search, poster OK');
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
