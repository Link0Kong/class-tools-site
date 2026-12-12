import {hash,check} from './codec'
import {readPdf} from './pdf'

// Long names take precedence over substrings, e.g. 预计毕业日期 / 毕业日期.
const names={
  name:'姓名|学生姓名', school:'学校名称|院校名称|毕业院校|就读学校|学校|院校|培养单位',
  department:'分院|院系所|所在院系|院系|学院名称', major:'专业名称|所学专业|专业',
  level:'学历层次|培养层次|层次', mode:'学习形式|学习方式', category:'学历类别|教育类别',
  student:'学号', className:'班级', length:'学制', start:'入学日期|入学时间|入学年月',
  expected:'预计毕业日期|预计毕业时间|预计毕业年月', end:'毕结业日期|毕业日期|毕业时间|毕业年月|离校日期|毕（结）业日期|毕(结)业日期',
  status:'学籍状态|学籍情况', finish:'毕结业结论|毕结业状态|毕结业|结业结论|毕（结）业|毕(结)业',
  degree:'学位类别|学位名称|所获学位|获得学位|学位层次', subject:'学科专业|学科/专业|学科（专业）|学位专业|学科门类|学科',
  institution:'学位授予单位|学位授予学校|授予单位|授予学校', award:'学位授予日期|获得学位日期|获学位日期|授予日期|授予时间',
  certificate:'学历证书编号|学位证书编号|证书编号|证书号码|学位证书号码',
  date:'报告更新时间|报告更新日期|报告生成时间|报告生成日期|报告出具日期|报告日期|更新日期|打印日期|出具日期|申请时间|制表日期',
  expiry:'在线验证有效期至|在线验证有效期截止日期|验证有效期至|验证截止日期|有效期截止日期|有效期至',
  skip:'身份证号|身份证件号码|证件号码|证件类型|出生日期|性别|民族|国籍|备注|在线验证码|验证网址|校长姓名|校（院）长姓名|说明|注意事项|报告编号|查询网址|照片|验证须知|二维码|网址|注册时间|考生号|验证有效期|学位授予单位所在地'
}
const lookup=new Map()
for(const [k,s] of Object.entries(names))for(const name of s.split('|'))lookup.set(name,k)
const exp=[...lookup.keys()].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[()]/g,'\\$&')).join('|')
const dateKeys=['start','end','expected','award','date','expiry']
export function iso(value){
  const m=/((?:19|20)\d\d)[年./-](\d{1,2})(?:[月./-](\d{1,2}))?/.exec(value)
  if(!m)return ''
  const y=+m[1],mo=+m[2],day=+(m[3]||1),d=new Date(Date.UTC(y,mo-1,day))
  if(d.getUTCMonth()+1!==mo||d.getUTCDate()!==day)return ''
  return d.toISOString().slice(0,m[3]?10:7)
}
export function fields(body){
  const clean=body.replace(/[ \t\u3000\xa0]+/g,'').replace(/[\r\n]+/g,'\n').trim()
    .replace(/验证有效期[:：]?((?:19|20)\d\d[年./-]\d{1,2}[月./-]\d{1,2}日?)(?:至|到|~|－|—|-)/g,'验证有效期至')
  const title=clean.replace(/\s/g,'')
  const type=/学籍在线验证报告/.test(title)?'学籍':/学历证书电子注册备案表/.test(title)?'学历':
    /学位在线验证报告/.test(title)?'学位':''
  check(type,'未识别到中文学籍、学历或学位报告标题，请重新选择官方 PDF。')
  check(new Set(title.match(/学籍在线验证报告|学历证书电子注册备案表|学位在线验证报告/g)).size<=1,'请分别导入不同类型的报告')
  const pairs=clean.split(new RegExp('('+exp+')[:：]?','g')),f={}
  for(let i=1;i<pairs.length;i+=2){
    const key=lookup.get(pairs[i])
    let value=(pairs[i+1]||'').trim().split(/\n|https?:|中国高等教育学生信息网|本报告|以上信息/)[0].trim()
    if(key==='skip'||!value||/^(暂无|无|未提供|--+|\/)$/.test(value))continue
    if(dateKeys.includes(key))value=iso(value)
    if(['name','school','student','certificate'].includes(key)&&value&&f[key]&&f[key]!==value)
      check(false,'报告存在相互冲突的身份或证书信息，请选择本人的单份报告')
    if(value&&value.length<=100&&!f[key])f[key]=value
  }
  if(!f.date)f.date=iso((clean.match(/(?:验证报告|电子注册备案表)\s*[\(（]?((?:19|20)\d\d[年./-]\d{1,2}[月./-]\d{1,2})/)||[])[1])
  delete f.skip
  return {type,f}
}
function record(type,f,photo,id,source){
  check(['学籍','学历','学位'].includes(type)&&f.name&&(f.school||f.institution)&&Object.values(f).filter(Boolean).length>=3,'无法可靠识别姓名、学校或其他资料。请查看原件或重新导入。')
  // Only same-person, same-school, same-admission and stable student identifier may enrich one another.
  const key=type==='学籍'&&f.student&&f.start&&f.school&&!/[*＊•]/.test(f.student+f.name+f.school)?
    hash(JSON.stringify([f.name,f.school,f.start,f.student])):type!=='学籍'&&f.certificate&&!/[*＊•]/.test(f.certificate+f.name)?
    hash(JSON.stringify([type,f.name,f.school||f.institution,f.certificate])):id
  return {id,key,type,f,photo,source}
}
export function imported(buf){
  const {body,photo}=readPdf(buf)
  const {type,f}=fields(body)
  return record(type,f,photo,hash(buf),'导入报告')
}
export function official(data){
  check(data&&data.fields&&typeof data.fields==='object','授权结果暂不可用')
  const f={}
  for(const key of Object.keys(names)){
    const value=data.fields[key]
    if(key!=='skip'&&typeof value==='string'&&value.length<=100)f[key]=dateKeys.includes(key)?iso(value):value.trim()
  }
  const photo=/^data:image\/(?:jpeg|png);base64,[0-9a-z+/=]{8,360000}$/i.test(data.photo||'')?data.photo:''
  return record(data.type,f,photo,hash(JSON.stringify([data.type,f,photo])),'授权查询')
}
export const stamp=r=>r.source+' · '+(r.f.date||'日期未提供')
export function groups(doc){
  const result=new Map()
  for(const r of doc.records){
    if(!result.has(r.key))result.set(r.key,[])
    result.get(r.key).push(r)
  }
  return Array.from(result.values(),items=>{
    items.sort((a,b)=>(b.f.date||'').localeCompare(a.f.date||''))
    const main=items.find(r=>r.id===doc.picks[r.key])||items[0]
    const f={...main.f},from={}
    for(const k of ['department','major','length','level','mode','category','className']){
      if(f[k])continue
      const refs=items.filter(r=>r.f[k])
      if(refs.length&&new Set(refs.map(r=>r.f[k])).size===1){
        f[k]=refs[0].f[k];from[k]='补充自'+stamp(refs[0])
      }
    }
    return {main,items,f,from}
  })
}
export function rows(g,show){
  const labels={name:'姓名',school:'院校',student:'学号',department:'院系',className:'班级',major:'专业',level:'层次',mode:'学习形式',category:'教育类别',length:'学制',start:'入学',expected:'预计毕业',end:'毕业 / 离校',status:'学籍状态',finish:'毕结业',degree:'学位',subject:'学科',institution:'授予单位',award:'授予日期',certificate:'证书编号',expiry:'验证有效期至'}
  const {f,from}=g
  const lines=[]
  for(const [k,label] of Object.entries(labels)){
    if(!f[k])continue
    let value=f[k]
    if(!show&&['student','certificate','name'].includes(k))value=k==='name'?value.slice(0,1)+'＊＊':value.length>6?'•••• '+value.slice(-4):'••••'
    lines.push({label,value,source:from[k]||''})
  }
  if(f.expiry?.length===10){
    const today=new Date(Date.now()+8*3600000).toISOString().slice(0,10)
    const days=Math.round((Date.parse(f.expiry)-Date.parse(today))/86400000)
    lines.push({label:'按报告所列期限',value:days<0?'已过期':days===0?'今天到期':'剩余 '+days+' 天',source:'延期情况请到官网核对'})
  }
  return lines
}
export function timeline(all){
  return all.flatMap(({f})=>[['start','入学'],['end',f.finish||'毕业 / 离校'],['award','授予学位']].filter(([k])=>f[k])
    .map(([k,event])=>({label:f[k],value:event,source:(f.school||f.institution)+' · '+(f.major||f.degree||f.subject||'')})))
    .sort((a,b)=>a.label.localeCompare(b.label))
}
