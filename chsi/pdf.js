/* Read only text drawing operators, embedded ToUnicode tables and small portrait
 * images. Do not evaluate PDF actions, open links or execute embedded content. */
import { unzlibSync } from 'fflate'
import { check,binary,binBytes,text,b64,png } from './codec'
const MAX=4*1024*1024
const num=(s,k)=>Number((new RegExp('/'+k+'\\s+(\\d+)').exec(s)||[])[1])
function unicode(hex) {
  let s=''
  for(let i=0;i+3<hex.length;i+=4)s+=String.fromCharCode(parseInt(hex.slice(i,i+4),16))
  return s.replace(/^\ufeff/,'')
}
function cmap(source,budget){
  const chars=new Map()
  for(const part of source.match(/beginbf(?:char|range)[\s\S]*?endbf(?:char|range)/g)||[]){
    const range=part.startsWith('beginbfrange')
    const re=range?/<([\da-f]+)>\s*<([\da-f]+)>\s*(?:<([\da-f]+)>|\[([^\]]*)\])/gi:/<([\da-f]+)>\s*<([\da-f]+)>/gi
    let m
    while((m=re.exec(part))){
      const start=parseInt(m[1],16),end=range?parseInt(m[2],16):start
      if(m[1].length>8||m[2].length>32||(m[3]?.length||0)>32||end<start||end-start>65535)continue
      const list=m[4]?.match(/[\da-f]+/gi)||[]
      for(let i=start;i<=end;i++){
        check(--budget.maps>0,'报告字体映射过多')
        const v=!range?m[2]:m[3]?(parseInt(m[3],16)+i-start).toString(16).padStart(m[3].length,'0'):list[i-start]
        if(v&&v.length<=32)chars.set(i.toString(16).padStart(m[1].length,'0'),unicode(v))
      }
    }
  }
  const sizes=[...new Set([...chars.keys()].map(k=>k.length))].sort((a,b)=>b-a)
  return s=>{
    let out=''
    for(let i=0;i<s.length;){
      const width=sizes.find(n=>chars.has(s.slice(i,i+n)))
      if(width){out+=chars.get(s.slice(i,i+width));i+=width}
      else {out+=' ';i+=sizes[sizes.length-1]||2}
    }
    return out
  }
}
function decode(token,map) {
  let raw,hex
  if(token[0]==='<'){
    hex=token.slice(1,-1).replace(/\s/g,'').toLowerCase()
    raw=hex.replace(/../g,x=>String.fromCharCode(parseInt(x,16)))
  }else{
    raw=token.slice(1,-1).replace(/\\([0-7]{1,3}|\r\n|[\r\n]|.)/g,(_,c)=>
      /^[0-7]/.test(c)?String.fromCharCode(parseInt(c,8)):({n:'\n',r:'\r',t:'\t',b:'\b',f:'\f','\n':'','\r':'','\r\n':''}[c]??c))
    hex=Array.from(raw,c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('')
  }
  if(hex.startsWith('feff'))return unicode(hex)
  if(map)return map(hex)
  if(hex.includes('00')&&hex.length%4===0&&raw.includes('\0'))return unicode(hex)
  if(/^[\x00-\x7f]*$/.test(raw))return raw
  try{const s=text(binBytes(raw)); if(!s.includes('\ufffd'))return s}catch{}
  try{return new TextDecoder('gb18030').decode(binBytes(raw))}catch{return ''}
}
function contents(source,fonts,fallback,budget){
  const rows=new Map(), extra=[]
  let x=0,y=0,dy=0,map=fallback,token,parms=[],items=[]
  const re=/\((?:\\[\s\S]|[^\\()])*\)|<[\da-f\s]+>|\/[\w.+-]+|[-+]?(?:\d+\.?\d*|\.\d+)|[a-zA-Z*]+|['"]/gi
  while((token=re.exec(source))){
    check(--budget.ops>0,'报告内容过多')
    const v=token[0]
    if(v[0]==='('||v[0]==='<'){
      budget.encoded-=v.length
      check(v.length<=24000&&budget.encoded>0,'报告文字流超出限制')
      items.push(v);continue
    }
    if(v[0]==='/'||Number.isFinite(Number(v))){parms.push(v);if(parms.length>6)parms.shift();continue}
    const a=parms[parms.length-2],b=parms[parms.length-1]
    if(v==='BT'){x=0;y=0}
    if(v==='Tf')map=fonts.get(a)||fallback
    if(v==='Tm'){x=+a;y=+b}
    if(v==='Td'||v==='TD'){x+=+a;y+=+b;if(v==='TD')dy=+b}
    if(v==='TL')dy= -b
    if(v==='T*'||v==="'"||v==='"')y+=dy
    if(['Tj','TJ',"'",'"'].includes(v)){
      const s=items.map(t=>decode(t,map)).join('').trim()
      if(s){
        budget.text-=s.length;check(budget.text>0,'报告文字过长')
        const key=Math.round(y*2)
        if(!rows.has(key))rows.set(key,[])
        rows.get(key).push({x,s});extra.push(s)
      }
    }
    items=[];parms=[]
  }
  const lines=[...rows.values()].map(line=>line.sort((a,b)=>a.x-b.x).map(t=>t.s).join(' ')).join('\n')
  return rows.size>1?lines:extra.join('\n')
}
function portrait(dict,data){
  const w=num(dict,'Width'),h=num(dict,'Height')
  if(!(w>=70&&w<=1000&&h>w&&h<=1400&&w/h>=0.55&&w/h<=0.91))return ''
  if(/\/DCTDecode/.test(dict)&&data.length<=260000&&data[0]===255&&data[1]===216){
    // Reject dimension mismatches before sending to a native image decoder.
    for(let i=2;i+9<data.length&&data[i]===255;){
      const marker=data[i+1],n=(data[i+2]<<8)+data[i+3]
      if([192,193,194].includes(marker)){
        if(h===((data[i+5]<<8)+data[i+6])&&w===((data[i+7]<<8)+data[i+8]))return 'data:image/jpeg;base64,'+b64(data)
        break
      }
      if(n<2)break
      i+=n+2
    }
  }
  if(/\/DeviceRGB/.test(dict)&&num(dict,'BitsPerComponent')===8&&w*h<=140000&&data.length===3*w*h){
    const raw=new Uint8Array(h*(w*3+1))
    for(let i=0;i<h;i++)raw.set(data.subarray(i*w*3,(i+1)*w*3),i*(w*3+1)+1)
    return png(w,h,3,raw)
  }
  return ''
}
export function readPdf(input){
  check(input.length<=MAX,'每份报告不能超过 4 MB')
  const raw=binary(input)
  check(raw.startsWith('%PDF-')&&raw.includes('%%EOF'),'请选择完整的学信网 PDF 报告')
  check(!/\/Encrypt\b/.test(raw),'加密 PDF 暂不支持，请使用下载的原始报告')
  const budget={maps:180000,ops:300000,text:90000,encoded:900000,objects:4096,inflate:67108864},streams=[],maps=new Map(),fontIds=new Map(),fonts=new Map()
  let photo='',portraits=0,total=0,m
  const object=/\b(\d{1,10})\s{1,16}\d{1,5}\s{1,16}obj\b/g
  while((m=object.exec(raw))){
    check(--budget.objects>0,'报告对象过多')
    const end=raw.indexOf('endobj',object.lastIndex)
    if(end<0)break
    let dict=raw.slice(object.lastIndex,end)
    const start=/\bstream(?:\r\n|[\r\n])/.exec(dict)
    object.lastIndex=end+6
    if(!start)continue
    const pos=m.index+m[0].length+start.index+start[0].length
    dict=dict.slice(0,start.index)
    const stop=raw.indexOf('endstream',pos)
    if(stop<0||stop>end)continue
    let data=input.subarray(pos,stop)
    if(/\/FlateDecode/.test(dict)){
      const len=num(dict,'Length')
      if(len&&len<=data.length&&data.length-len<=2)data=data.subarray(0,len)
      const capacity=Math.min(MAX,data.length*150+65536)
      budget.inflate-=capacity
      check(budget.inflate>=0,'报告压缩流过多')
      try{data=unzlibSync(data,{out:new Uint8Array(capacity)})}catch{continue}
      check(data.length<capacity,'报告压缩流过大')
    }
    total+=data.length;check(total<=16*1024*1024,'报告解压后过大')
    if(/\/Subtype\s*\/Image\b/.test(dict)){
      const image=portrait(dict,data)
      if(image){photo=image;portraits++}
      continue
    }
    if(/\/(?:Length1|FontFile|Type\s*\/(?:XRef|ObjStm))\b/.test(dict))continue
    const src=binary(data)
    if(src.includes('begincmap'))maps.set(m[1],cmap(src,budget))
    else if(/\bBT\b/.test(src)&&/\bT[Jj]\b/.test(src))streams.push(src)
  }
  const refs=/\b(\d{1,10})\s{1,16}\d{1,5}\s{1,16}obj\b((?:(?!endobj|stream)[\s\S]){0,4096}?)\/ToUnicode\s+(\d{1,10})\s+\d{1,5}\s+R/g
  while((m=refs.exec(raw)))if(maps.has(m[3]))fontIds.set(m[1],maps.get(m[3]))
  const names=/\/([\w.+-]{1,128})\s+(\d{1,10})\s+\d{1,5}\s+R/g
  while((m=names.exec(raw)))if(fontIds.has(m[2]))fonts.set('/'+m[1],fontIds.get(m[2]))
  const body=streams.map(s=>contents(s,fonts,maps.size===1&&!fonts.size?[...maps.values()][0]:null,budget)).join('\n')
  check(body.trim(),'未读取到文字。请从学信档案重新下载文本版 PDF，扫描图片暂不支持。')
  return {body,photo:portraits===1?photo:''}
}
