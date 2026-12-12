// Run after build.cjs in the five-repository checkout. Only in-memory mock identities.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const assert=require('node:assert/strict')
const {webcrypto}=require('node:crypto')
const {PGlite}=require('@electric-sql/pglite')
const {unzlibSync}=require('fflate')
const jsQR=require('jsqr')
const {sample}=require('./test.cjs')
const read=f=>fs.readFileSync(path.join(__dirname,'../..',f),'utf8')
const base64=a=>Buffer.from(a).toString('base64')
function scan(url){
  const png=Buffer.from(url.split(',')[1],'base64')
  const size=png.readUInt32BE(16),length=png.readUInt32BE(33)
  const data=unzlibSync(png.subarray(41,41+length))
  const rgba=new Uint8ClampedArray(size*size*4)
  for(let i=0;i<size*size;i++){
    const value=data[i+Math.floor(i/size)+1]
    rgba.set([value,value,value,255],i*4)
  }
  return jsQR(rgba,size,size).data
}
const wx={
  arrayBufferToBase64:base64,
  base64ToArrayBuffer:s=>Uint8Array.from(Buffer.from(s,'base64')).buffer,
  getRandomValues:({length,success})=>success({randomValues:webcrypto.getRandomValues(new Uint8Array(length)).buffer})
}
const targets={
  Web:'web/tools/assets/chsi-v1.js',
  WeChat:'mp-class-tools/pages/chsi/core.js',
  Android:'android-class-tools/app/src/main/assets/chsi.html',
  HarmonyOS:'harmony-class-tools/entry/src/main/resources/rawfile/chsi.html',
  Windows:'windows-class-tools/src/ClassTools.App/Assets/chsi.html'
}
function host(name,rpc){
  let view,done,app,saved
  const context=vm.createContext({setTimeout,clearTimeout,...(name==='WeChat'?{wx,module:{}}:{crypto:webcrypto,btoa,atob,TextDecoder,hostEncoder:new TextEncoder()})})
  // A browser's TextEncoder returns a Uint8Array from its own JS realm.
  if(name!=='WeChat')vm.runInContext('class TextEncoder {encode(s){return Uint8Array.from(hostEncoder.encode(s))}}',context)
  const source=read(targets[name])
  const render=model=>{view=model;if(!model.busy)done?.()}
  const native=targets[name].endsWith('.html')
  if(native){
    const postMessage=async message=>{
      const {method,id,data}=JSON.parse(message)
      if(method==='view')render(data)
      else if(method==='save')saved=data
      else if(method==='store')app.reply(id,await rpc(data.p_request))
      else throw Error(method)
    }
    context.window=name==='Windows'?{chrome:{webview:{postMessage}}}:{ChsiPort:{postMessage}}
    for(const match of source.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(match[1],context)
    app=context.Archive
    app.start()
  }else{
    vm.runInContext(source,context)
    app=(context.module?.exports||context.Chsi).create({rpc,render,save:s=>{saved=s}})
    app.render()
  }
  return {
    async run(action,value){
      await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error(name+' '+action+' timeout')),20000)
        done=()=>{clearTimeout(timer);resolve()}
        app.run(action,value)
      })
      return view
    },
    current:()=>view,saved:()=>saved
  }
}
async function main(){
  const db=new PGlite()
  try{
    await db.exec("create role anon;create function auth_sid() returns text language sql as $$select '9999000001'::text$$;create function auth_ok() returns boolean language sql as $$select true$$;")
    await db.exec(read('web/deploy/cloudbase/2026-12-12_chsi.sql'))
    await db.exec('set role anon')
    const rpc=async req=>(await db.query('select public.chsi_store($1::jsonb) as v',[JSON.stringify(req)])).rows[0].v
    const [web,mp,android,hm,win]=Object.keys(targets).map(name=>host(name,rpc))
    const first=base64(sample('2026-03-08','在籍','计算机学院'))
    const last=base64(sample('2026-07-02','毕业',''))
    for(const client of [web,mp,android,hm,win]){
      await client.run('pdf',first)
      const v=await client.run('pdf',last)
      assert.equal(v.blocks[1].kind,'study',v.status)
      assert.match(v.blocks[1].note,/毕业/)
      assert.match(JSON.stringify(v.blocks[1].lines),/补充自导入报告 · 2026-03-08/)
      assert(!JSON.stringify(v).includes('9999000001'))
      const choose=v.blocks[2].buttons[1].id
      assert.match((await client.run(choose)).blocks[1].note,/在籍/)
      if(client!==mp)await client.run('lockYes')
    }
    const pass='synthetic-only-2026'
    await mp.run('cloud');await mp.run('create');await mp.run('prepare',pass)
    const backup=await mp.run('prepared',pass)
    assert.equal(backup.blocks[0].kind,'secret',backup.status)
    const recovery=backup.blocks[0].lines[0].value
    assert.match((await mp.run('enable')).status,/开启/)
    async function unlock(device,mode,secret){
      await device.run('cloud');await device.run(mode)
      const v=await device.run('open',secret)
      assert.match(v.blocks[1]?.note||'',/在籍/,v.status)
      assert(!JSON.stringify(v).includes('save:'))
    }
    await unlock(web,'unlock',pass)
    await unlock(android,'recover',recovery)
    await unlock(hm,'unlock',pass)
    await unlock(win,'recover',recovery)
    await win.run('lockYes');await win.run('cloud')
    const code=scan((await win.run('pair')).blocks[0].image)
    await android.run('cloud')
    assert.match((await android.run('scanned',code)).blocks[0].title,/授权这台新设备/)
    await android.run('approve')
    assert.match((await win.run('claim')).blocks[1].note,/在籍/)
    await android.run('home')
    await web.run('cloud')
    assert.match((await web.run('password')).blocks[0].title,/更换/)
    await web.run('prepare',pass+'2')
    assert.match((await web.run('prepared',pass+'2')).status,/已更新/)
    await mp.run('cloud');await mp.run('pull');await mp.run('cloud');await mp.run('pdfMode')
    assert.match((await mp.run('filesYes')).blocks[0].note,/原始 PDF/)
    const v=await win.run('pull')
    const save=v.blocks.flatMap(b=>b.buttons).find(b=>b.id.startsWith('save:'))
    await win.run(save.id)
    assert.equal(win.saved(),first)
    await win.run('cloud');await win.run('pdfMode');await win.run('keep')
    assert(!JSON.stringify(await android.run('pull')).includes('save:'))
    await android.run('cloud');await android.run('deleteFiles');await android.run('deleteYes')
    assert(!JSON.stringify(await hm.run('pull')).includes('save:'))
    await hm.run('cloud');await hm.run('stop');await hm.run('deleteAsk');await hm.run('deleteYes')
    const stale=await mp.run('retry')
    assert.match(stale.status,/云端已变更/)
    assert.equal((await rpc({op:'header'})).header,null)
    console.log('Five local bundles: Chinese PDF, masked fields, primary selection, WeChat → Web/Android/HarmonyOS/Windows, password, recovery, Android ↔ Windows QR, saved original, keep/delete and stale write OK')
  } finally {await db.close()}
}
main().catch(e=>{console.error(e.message,e.stack?.split('\n').slice(1,5));process.exitCode=1})
