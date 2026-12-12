/* Optional Edge smoke test. Serve only local fixtures, no school or production traffic. */
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {sample}=require('./test.cjs')
const path=require('node:path')
const fs=require('node:fs')
const {execFileSync}=require('node:child_process')
const preview=execFileSync('python',['-X','utf8','-c',"import v2_chsi_check as c;print(c.build_preview())"],{
  cwd:path.join(__dirname,'../tools/tests'),maxBuffer:8000000}).toString()
const base='http://127.0.0.1:14561/'
const raw=sample('2026-03-08','在籍','计算机学院')
async function test(){
  const browser=await chromium.launch({channel:'msedge',headless:true})
  try{
    const page=await browser.newPage({viewport:{width:390,height:860}})
    page.setDefaultTimeout(9000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',route=>{
      const href=route.request().url()
      if(href===base)return route.fulfill({contentType:'text/html',body:preview})
      if(/^assets\/chsi-[\w-]+\.(js|css)$/.test(href.slice(base.length))&&href.startsWith(base))
        return route.fulfill({path:path.join(__dirname,'../tools',href.slice(base.length))})
      return route.abort()
    })
    await page.goto(base)
    await page.waitForFunction(()=>window.__chsitest?.bootDone())
    await page.evaluate(()=>window.__chsitest.gotoTab('chsi'))
    async function upload(buffer){
      const [choose]=await Promise.all([page.waitForEvent('filechooser'),page.locator('[data-chsi=file]').click()])
      await choose.setFiles({name:'demo.pdf',mimeType:'application/pdf',buffer})
    }
    await upload(raw)
    await page.getByText('计算机学院',{exact:true}).first().waitFor()
    await upload(sample('2026-07-02','毕业',''))
    await page.locator('.cs-study small').first().waitFor()
    const text=await page.locator('.cs-study').innerText()
    assert.match(text,/补充自导入报告 · 2026-03-08/)
    assert(!text.includes('9999000001'))
    for(const width of [320,390,1200]){
      await page.setViewportSize({width,height:880})
      assert(await page.evaluate(()=>document.querySelector('#chsiArchive').scrollWidth<=document.querySelector('#chsiArchive').clientWidth))
      if(process.env.CHSI_SCREEN)await page.screenshot({path:path.join(process.env.CHSI_SCREEN,'web'+width+'.png')})
    }
    await page.locator('[data-chsi^="choose:"]').last().click()
    assert.match(await page.locator('.cs-study').innerText(),/在籍/)
    await page.locator('[data-chsi=reveal]').click()
    assert.match(await page.locator('.cs-study').innerText(),/9999000001/)
    await page.evaluate(()=>window.__chsitest.gotoTab('all'))
    assert.equal(await page.locator('#chsiArchive').textContent(),'')
    console.log('Web 320/390/1200, PDF, merge, switch, hide, leave OK')
    for(const target of ['android-class-tools/app/src/main/assets','windows-class-tools/src/ClassTools.App/Assets','harmony-class-tools/entry/src/main/resources/rawfile']){
      const html=fs.readFileSync(path.join(__dirname,'../..',target,'chsi.html'),'utf8')
      await page.goto('about:blank')
      await page.setContent(html)
      const result=await page.evaluate(async pdf=>{
        let view
        window.ChsiPort={postMessage:s=>{view=JSON.parse(s).data}}
        Archive.start()
        Archive.run('pdf',pdf)
        await new Promise(resolve=>setTimeout(resolve,50))
        return view.blocks.some(b=>b.lines.some(l=>l.value==='计算机学院'))
      },raw.toString('base64'))
      assert(result,target)
    }
    assert.deepEqual(errors,[])
    console.log('Android / Windows / Harmony offline calculation bundles OK')
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e.message.slice(0,500));process.exitCode=1})
