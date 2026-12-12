import nacl from 'tweetnacl'
import {scryptAsync} from '@noble/hashes/scrypt'
import {check,bytes,text,b64,from64,hex,unhex,hash,join} from './codec'

// All secrets and nonces originate from the OS. No PRNG fallback, even for pairing.
async function random(n){
  if(typeof wx!=='undefined'&&wx.getRandomValues){
    const a=await new Promise((resolve,reject)=>wx.getRandomValues({length:n,success:r=>resolve(new Uint8Array(r.randomValues)),fail:reject}))
    check(a.length===n,'设备随机源不可用');return a
  }
  check(typeof crypto!=='undefined'&&crypto.getRandomValues,'请使用支持安全随机数的客户端')
  return crypto.getRandomValues(new Uint8Array(n))
}
async function seal(key,data){
  const nonce=await random(24)
  return b64(join(nonce,nacl.secretbox(data,nonce,key)))
}
function open(key,value){
  const a=from64(value)
  const plain=nacl.secretbox.open(a.subarray(24),a.subarray(0,24),key)
  check(plain,'解锁失败，请核对密码、恢复码或档案完整性')
  return plain
}
const derive=(password,salt)=>scryptAsync(bytes(password),from64(salt),{N:32768,r:8,p:3,dkLen:32,asyncTick:8})
const keyFor=(master,name)=>nacl.hash(join(bytes('ClassTools/chsi/1/'+name),master)).slice(0,32)
const proof=key=>hex(keyFor(key,'write'))
const errors={auth:'请先重新登录本人账号',expired:'授权码已过期或已使用，请重新生成',locked:'档案已锁定，无法访问',
  conflict:'云端已变更，请重新解锁并核对最新记录。未同步的修改不会覆盖云端。',limit:'档案过大或格式不兼容，请减少同步的文件'}
export class Vault {
  constructor(rpc){this.rpc=rpc;this.close()}
  close(){
    this.master?.fill(0);this.pairKey?.fill(0)
    this.master=null;this.pairKey=null;this.rev=null;this.epoch=null;this.header=null;this.enabled=false;this.kept=false
  }
  async request(op,props={}){
    const req={op,...props}
    if(this.master){req.proof=proof(this.master);req.rev=this.rev;req.epoch=this.epoch}
    const r=await this.rpc(req)
    check(r&&!r.error&&typeof r==='object',errors[r?.error]||'档案云服务暂不可用，请稍后重试')
    return r
  }
  async prepare(password){
    check(password.trim().length>=12&&password.length<=128,'请使用 12 至 128 位独立密码，不要使用学信网密码')
    const salt=b64(await random(16)),master=await random(32),recovery=await random(32)
    const derived=await derive(password,salt)
    this.header={salt,password:await seal(derived,master),recovery:await seal(recovery,master)}
    this.master=master
    derived.fill(0)
    return hex(recovery).match(/.{8}/g).join('-')
  }
  async unlock(value,recover){
    this.close()
    const {header}=await this.request('header')
    check(header,'该账号还没有云端档案，请先在原设备开启同步')
    const k=recover?unhex(value.replace(/[-\s]/g,'')):await derive(value,header.salt)
    const master=open(k,recover?header.recovery:header.password)
    k.fill(0)
    return this.load(master)
  }
  async load(master){
    const r=await this.request('read',{proof:proof(master)})
    const doc=JSON.parse(text(open(keyFor(master,'records'),r.body)))
    check(doc.v===1&&Array.isArray(doc.records)&&doc.picks,'档案版本不兼容')
    const files=r.originals?JSON.parse(text(open(keyFor(master,'pdf'),r.originals))):{}
    this.master=master;this.rev=r.rev;this.epoch=r.epoch;this.header=r.header;this.enabled=r.enabled;this.kept=r.kept
    return {doc,files}
  }
  async restoreFiles(){
    const r=await this.request('originals')
    return r.originals?JSON.parse(text(open(keyFor(this.master,'pdf'),r.originals))):{}
  }
  async changePassword(password,doc,files){
    const old=this.header,salt=b64(await random(16)),key=await derive(password,salt)
    this.header={...old,salt,password:await seal(key,this.master)}
    key.fill(0)
    try{await this.write(doc,files)}catch(e){this.header=old;throw e}
  }
  async write(doc,files,mode=this.enabled?'replace':'keep'){
    const data=bytes(JSON.stringify(doc))
    check(data.length<3100000,errors.limit)
    const args={header:this.header,files:mode,body:await seal(keyFor(this.master,'records'),data)}
    if(mode==='replace'||mode==='paused'){
      const raw=bytes(JSON.stringify(files))
      check(raw.length<8900000,'同步的 PDF 合计不能超过约 6 MB，档案字段可单独同步')
      args.originals=await seal(keyFor(this.master,'pdf'),raw)
    }
    const r=await this.request('write',args)
    check(r.rev,'写入未确认，请重新打开核对')
    this.rev=r.rev;this.epoch=r.epoch;this.enabled=mode==='replace';this.kept=this.enabled||mode==='paused'||(mode==='keep'&&this.kept)
  }
  async pair(){
    this.pairKey=await random(32)
    await this.request('pair',{ticket:hash(this.pairKey)})
    return 'CT-CHSI-1:'+hex(this.pairKey)
  }
  async approve(code){
    check(/^CT-CHSI-1:[0-9a-f]{64}$/.test(code),'请扫描新设备上的学信档案专用二维码')
    const key=unhex(code.slice(10))
    await this.request('approve',{ticket:hash(key),sealed:await seal(key,this.master)})
  }
  async claim(){
    check(this.pairKey,'请重新生成授权码')
    const key=this.pairKey,r=await this.request('claim',{ticket:hash(key)})
    check(!r.pending,'等待已解锁设备扫码确认，完成后请再次检查')
    const master=open(key,r.sealed)
    key.fill(0);this.pairKey=null
    return this.load(master)
  }
}
