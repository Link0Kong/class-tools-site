import { strFromU8, strToU8, zlibSync } from 'fflate'
import { sha256 } from '@noble/hashes/sha2'
import qr from 'qrcode-generator'

export function check(ok,msg) { if(!ok) throw Object.assign(new Error(msg),{display:msg}) }
export const bytes = s => strToU8(s)
export const hash = a => hex(sha256(typeof a==='string'?bytes(a):a))
export const hex = a => Array.from(a,b=>b.toString(16).padStart(2,'0')).join('')
export function unhex(s) {
  check(/^[\da-f]{64}$/i.test(s),'请输入完整的恢复码')
  return Uint8Array.from(s.match(/../g), x=>parseInt(x,16))
}
export const text = a => strFromU8(a)
export const binary = a => strFromU8(a,true)
export const binBytes = s => strToU8(s,true)
export const b64 = a => typeof wx!=='undefined' && wx.arrayBufferToBase64 ?
  wx.arrayBufferToBase64(a.buffer.slice(a.byteOffset,a.byteOffset+a.length)):btoa(binary(a))
export const from64 = s => typeof wx!=='undefined' && wx.base64ToArrayBuffer ?
  new Uint8Array(wx.base64ToArrayBuffer(s)):binBytes(atob(s))
export function join(...parts) {
  const out=new Uint8Array(parts.reduce((n,a)=>n+a.length,0))
  let n=0
  for(const a of parts){out.set(a,n); n+=a.length}
  return out
}
function word(i){return Uint8Array.of(i>>>24,i>>>16,i>>>8,i)}
function chunk(name,body) {
  const data=join(bytes(name),body)
  let crc=-1
  for(const b of data){
    crc^=b
    for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)*0xedb88320)
  }
  return join(word(body.length),data,word(~crc))
}
export function png(w,h,colors,raw){
  return 'data:image/png;base64,'+b64(join(Uint8Array.of(137,80,78,71,13,10,26,10),
    chunk('IHDR',join(word(w),word(h),Uint8Array.of(8,colors===3?2:0,0,0,0))),
    chunk('IDAT',zlibSync(raw)),chunk('IEND',new Uint8Array())))
}
export function qrImage(code){
  const q=qr(0,'M')
  q.addData(code);q.make()
  const n=q.getModuleCount(),w=(n+8)*6,buf=new Uint8Array(w*(w+1))
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){
    const a=Math.floor(y/6)-4,b=Math.floor(x/6)-4
    buf[y*(w+1)+1+x]=a>=0&&b>=0&&a<n&&b<n&&q.isDark(a,b)?0:255
  }
  return png(w,w,1,buf)
}
