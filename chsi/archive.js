import {check,from64,qrImage} from './codec'
import {Vault} from './vault'
import {groups,imported,official,rows,timeline,stamp} from './records'
const button=(id,label)=>({id,label})
const block=(title,note='',buttons=[],lines=[],kind='card',image='',input='')=>({title,note,buttons,lines,kind,image,input})
const cancel=button('home','返回档案')
const empty=()=>({v:1,records:[],picks:{}})
const routes=['https://my.chsi.com.cn/archive/index.jsp','https://my.chsi.com.cn/archive/bab/index.jsp','https://www.chsi.com.cn/xlcx/bgcx.jsp']
const help=[button('link0','学信档案'),button('link1','申请报告'),button('link2','官方查验')]
const stampOf=r=>stamp(r)+' · '+r.id.slice(0,6)
function identityMatch(a,b){
  return !a||!b||a.f.name===b.f.name
}
export function create(host){
  let doc=empty(),files={},mode='home',message='',status='',show=false,busy=false,alive=true
  let recovery='',pair='',pending='',picked=null,dirty=false,firstPassword=''
  const vault=new Vault(req=>{check(alive,'页面已关闭');return host.rpc(req)})
  const active=()=>!!vault.rev
  function reset(){
    vault.close();doc=empty();files={};show=false;firstPassword=recovery=pair=pending=''
    picked=null;mode='home';dirty=false
  }
  function content(){
    const cards=[],all=groups(doc)
    const isActive=active()
    const head=block('我的学信档案',doc.records.length?
      all.length+' 组档案 · '+doc.records.length+' 份记录 · '+(isActive?(dirty?'未同步':'已同步'):'仅本次查看'):
      '可检查本人授权，或导入学信网中文 PDF。文件在本机读取，开启同步前不上传。离开页面将清除本次资料。',
      [button('official','授权查询'),button('file','导入报告'),button('cloud',isActive?'管理同步':'云端档案')],[],'hero')
    if(doc.records.length)head.buttons.push(button('reveal',show?'遮挡隐私':'查看完整信息'))
    if(doc.records.length||isActive)head.buttons.push(button('lock','锁定并清空本机'))
    if(mode==='home'){
      cards.push(head)
      if(dirty)cards.push(block('修改待同步','云端写入未确认，离开将丢失本次修改。若其他设备已更新，请先保留原件再重新解锁。',[button('retry','重试上传')]))
      if(!doc.records.length)cards.push(block('从一份报告开始','在学信档案申请学籍、学历或学位在线验证报告，下载 PDF 后回到这里。每份不超过 4 MB，暂不支持扫描件。',help))
      for(const group of all){
        const {main,items,f}=group
        const elected=doc.picks[main.key]
        const tag=f.status||f.finish||f.degree||f.level||'资料'
        const hero=block(main.type+'  ·  '+(f.school||f.institution),
          tag+'  /  '+(f.major||f.subject||f.level||'未列明专业')+'\n'+stamp(main)+(elected?' · 手动指定':items.length>1?' · 默认记录':''),
          [],rows(group,show),main.type==='学籍'?'study':'certificate',show?main.photo:'')
        if(!main.photo&&main.type==='学籍')hero.note+='\n此记录未识别到照片'
        if(main.photo&&!show)hero.note+='\n照片已遮挡'
        if(elected&&main!==items[0]&&items[0].f.date)hero.note+='\n另有 '+items[0].f.date+' 的记录，已保留你的选择'
        if(main.type!=='学籍'&&!f.certificate)hero.note+='\n本记录未提供可识别的证书编号'
        if(elected)hero.buttons.push(button('auto:'+main.id,'恢复自动选择'))
        cards.push(hero)
        if(items.length>1){
          cards.push(block('切换主要记录','只影响这段经历。补充字段保留原始来源。',items.map(r=>
            button('choose:'+r.id,(main===r?'✓ ':'')+stampOf(r)))))
        }
      }
      if(doc.records.length){
        const events=timeline(all)
        if(events.length)cards.push(block('教育经历','按已知日期排列',[],events,'timeline'))
        const undated=all.filter(({f})=>!f.start&&!f.end&&!f.award)
        if(undated.length)cards.push(block('日期待核对','未读到入学、离校或授予日期，未加入时间轴。',[],
          undated.map(({main,f})=>({label:main.type,value:f.school||f.institution,source:stamp(main)}))))
        cards.push(block('验证报告','导入成功不代表已通过官方核验。验证期限以官网为准。',help))
        for(const r of doc.records){
          const actions=[button('inspect:'+r.id,'查看原记录')]
          if(files[r.id])actions.push(button('save:'+r.id,'保存 PDF'))
          actions.push(button('remove:'+r.id,'移除'))
          cards.push(block(r.type+' · '+(r.f.school||r.f.institution),stampOf(r)+'\n'+(r.f.expiry?'验证有效期至 '+r.f.expiry:'未读到验证截止日期'),actions))
        }
      }
    }else if(mode==='inspect'){
      cards.push(block(picked.type+' · '+stampOf(picked),'原始字段，不使用其他报告补充',[cancel],rows({f:picked.f,from:{}},show),'study',show?picked.photo:''))
    }else if(mode==='remove'){
      cards.push(block('移除这份记录？',stampOf(picked)+'\n'+(isActive?'同时删除云端对应记录及其原件。':'只移除本次导入的副本。')+'自行下载的文件不受影响。',[button('removeYes','确认移除'),cancel]))
    }else if(mode==='official'){
      cards.push(block('本人授权查询','仅在学信网为本产品开通授权后读取本人档案。请在官网完成身份核验，工具箱不接收学信网密码。',[button('direct','检查授权并读取'),button('file','导入报告'),...help,cancel]))
    }else if(mode==='cloud'){
      if(isActive){
        cards.push(block('已解锁 · 加密同步',vault.enabled?'同步档案与原始 PDF':'仅同步档案资料'+(vault.kept?' · 云端保留原件':''),
          [button('pull','刷新云端'),button('scan','扫码授权新设备'),button('password','更换密码'),
           button('pdfMode',vault.enabled?'关闭原件同步':'开启原件同步'),
           ...(!vault.enabled&&vault.kept?[button('deleteFiles','删除已保留的原件')]:[]),button('stop','关闭档案同步'),cancel]))
      }else{
        cards.push(block('云端档案','仅供本人使用。解锁会载入云端档案并替换本次临时记录。首次使用请先在本机导入报告。',[
          button('unlock','密码解锁'),button('pair','出示授权码'),button('recover','使用恢复码'),button('create','首次开启同步'),cancel]))
      }
    }else if(mode==='create'||mode==='password'){
      cards.push(block(mode==='create'?'开启档案同步':'更换独立密码',mode==='create'?
        '确认资料属于本人。开启后，姓名、学籍、学历、学位、学号、照片和完整证书编号等将加密保存到云端，供本人五端使用，直至选择删除。PDF 原件需另行开启。请设置独立密码，至少 12 位。':
        '请设置至少 12 位的新档案密码。已授权的设备仍能访问。',[button('prepare','继续'),cancel],[],'card','','新档案密码'))
    }else if(mode==='confirmPassword'){
      cards.push(block('再次输入密码','请确认两次输入一致',[button('prepared','确认密码'),cancel],[],'card','','再次输入新密码'))
    }else if(mode==='backup'){
      cards.push(block('请离线保存恢复码','忘记密码时可用于恢复档案。请勿转发。密码、恢复码和已授权设备都遗失时，旧档案将无法解密。',[button('enable','已妥善保管，同意并开启同步'),cancel],[{label:'仅显示本次',value:recovery,source:''}],'secret'))
    }else if(mode==='unlock'||mode==='recover'){
      cards.push(block(mode==='unlock'?'使用档案密码':'使用本人恢复码','仅在本机解密，请勿输入学信网账号密码。',[button('open','解锁并载入'),cancel],[],'card','',mode==='unlock'?'独立档案密码':'恢复码'))
    }else if(mode==='pair'){
      cards.push(block('新设备授权','请用已解锁设备的「管理同步 → 扫码授权新设备」扫描。两分钟内有效，仅限本次使用。核对尾号 '+pair.slice(-6)+'，勿向他人展示。',[button('claim','已确认，检查授权'),button('pair','重新生成'),cancel],[],'qr',qrImage(pair)))
    }else if(mode==='authorize'){
      cards.push(block('授权这台新设备？','核对新设备上的尾号 '+pending.slice(-6)+'。对方将能读取你的完整档案，请只授权自己的设备。',[button('approve','确认本人设备'),cancel]))
    }else if(mode==='lock'){
      cards.push(block('锁定并清空本机？','移除内存中的档案和解锁信息。未同步内容将丢失，云端副本和自行保存的 PDF 不受影响。',[button('lockYes','清空本机'),cancel]))
    }else if(mode==='startFiles'){
      cards.push(block('同步原始报告？','原始 PDF 可能包含证件号码、照片和在线验证码。将恢复已保留的原件，并加密同步本次和后续导入的原件，合计约 6 MB。',[button('filesYes','同意并开启'),cancel]))
    }else if(mode==='stop'||mode==='stopFiles'){
      const only=mode==='stopFiles'
      cards.push(block(only?'关闭原件同步':'关闭档案同步',only?'档案字段与照片继续同步。':'本机停止同步并锁定，其他设备需要重新解锁。请先保存未同步的资料。',
        [button('keep','保留云端副本'),button('deleteAsk',only?'删除云端原件':'删除全部云端档案'),cancel]))
    }else if(mode==='delete'||mode==='deleteFiles'){
      cards.push(block('确认从云端删除？',mode==='deleteFiles'?'只删除已同步的 PDF 原件，无法撤销。':'档案、照片及原件将从云端移除，无法撤销。离线设备及另存的副本无法远程清除。',[button('deleteYes','确认删除'),cancel]))
    }
    return cards
  }
  function render(){
    if(alive)host.render({busy,status:busy?status:message,blocks:content()})
  }
  async function write(){
    if(active()){
      dirty=true
      await vault.write(doc,files)
      dirty=false
    }
  }
  async function add(records,pdf){
    const list=doc.records.slice()
    for(const r of records){
      check(identityMatch(list[0],r),'姓名与本次档案不一致，已停止合并')
      if(!list.some(old=>old.id===r.id))list.push(r)
    }
    check(list.length<=30,'一次最多保留 30 份报告')
    if(pdf){
      const next={...files,[records[0].id]:pdf}
      check(Object.values(next).reduce((n,s)=>n+s.length,0)<8800000,'本次原件合计超过约 6 MB，请减少文件')
      files=next
    }
    const duplicate=list.length===doc.records.length
    doc.records=list;mode='home';show=false
    await write()
    message=duplicate?'已有相同报告，未重复添加':'读取完成，请核对来源和字段'
  }
  async function run(action,value=''){
    if(!alive||busy)return
    const [cmd,id]=action.split(':')
    const r=id?doc.records.find(t=>t.id===id):null
    busy=true;status='处理中…';message=''
    const timer=setTimeout(()=>{if(alive&&busy)render()},200)
    try{
      if(cmd==='home'){
        if(!active())vault.close()
        mode='home';recovery=firstPassword=pending=pair=''
      }else if(cmd==='pdf'){
        check(value.length<=5592410,'每份报告不能超过 4 MB')
        const rec=imported(from64(value))
        await add([rec],value)
      }else if(cmd==='direct'){
        const result=await host.official()
        check(result?.reason!=='authorization_required','需要本人完成官方授权，请前往学信档案核验身份。')
        check(result?.authorized===true&&Array.isArray(result.records),'尚未接通学信网授权。请前往学信档案下载并导入 PDF。')
        check(result.records.length,'本次授权查询未返回记录，已有档案仍然保留。')
        await add(result.records.map(official))
      }else if(cmd==='reveal')show=!show
      else if(cmd==='choose'||cmd==='auto'){
        if(cmd==='auto')delete doc.picks[r.key]
        else doc.picks[r.key]=r.id
        await write()
      }else if(cmd==='inspect'||cmd==='remove'){picked=r;mode=cmd}
      else if(cmd==='removeYes'){
        const paused=active()&&vault.kept&&!vault.enabled
        const old=paused?await vault.restoreFiles():null
        const next={...doc,picks:{...doc.picks},records:doc.records.filter(t=>t.id!==picked.id)}
        if(next.picks[picked.key]===picked.id)delete next.picks[picked.key]
        const local={...files}
        delete local[picked.id]
        if(old){delete old[picked.id];await vault.write(next,old,'paused')}
        else if(active())await vault.write(next,local)
        doc=next;files=local;mode='home';dirty=false
      }else if(cmd==='save'){
        host.save(files[id])
      }else if(cmd==='lockYes')reset()
      else if(cmd==='retry')await write()
      else if(cmd==='create'){
        check(doc.records.length,'请先导入本人报告后再开启同步')
        check(!(await vault.request('header')).header,'已存在云端档案。请先保存本次原件，解锁后再导入。')
        mode='create'
      }else if(cmd==='prepare'){
        check(value.trim().length>=12&&value.length<=128,'请使用 12 至 128 位独立密码')
        firstPassword=value;mode='confirmPassword'
      }else if(cmd==='prepared'){
        check(firstPassword===value,'两次输入不一致，请重试')
        firstPassword='';status='正在生成加密密钥…';render()
        if(active()){
          await vault.changePassword(value,doc,files);mode='cloud';message='档案密码已更新'
        }else{recovery=await vault.prepare(value);mode='backup'}
      }else if(cmd==='enable'){
        await vault.write(doc,files)
        recovery='';mode='cloud';message='加密同步已开启，PDF 原件默认不同步'
      }else if(['open','claim','pull'].includes(cmd)){
        check(!dirty,'请先重试上传或锁定后重新解锁，避免丢失修改')
        status='正在解锁…';render()
        const result=cmd==='open'?await vault.unlock(value,mode==='recover'):cmd==='claim'?await vault.claim():await vault.load(vault.master)
        if(cmd==='pull')for(const r of result.doc.records){
          if(files[r.id]&&!result.files[r.id])result.files[r.id]=files[r.id]
        }
        doc=result.doc;files=result.files;show=false;pair='';mode='home';message='已载入云端档案'
      }else if(cmd==='pair'){pair=await vault.pair();mode='pair'}
      else if(cmd==='scanned'){
        check(active()&&/^CT-CHSI-1:[a-f0-9]{64}$/.test(value),'请扫描学信档案授权码')
        pending=value;mode='authorize'
      }else if(cmd==='approve'){
        await vault.approve(pending);pending='';mode='cloud';message='授权已发送，请在新设备检查'
      }else if(cmd==='pdfMode')mode=vault.enabled?'stopFiles':'startFiles'
      else if(cmd==='filesYes'){
        const next={...await vault.restoreFiles(),...files}
        await vault.write(doc,next,'replace');files=next;mode='cloud';dirty=false
      }else if(cmd==='deleteAsk')mode=mode==='stop'?'delete':'deleteFiles'
      else if(cmd==='keep'||cmd==='deleteYes'){
        if(mode==='stop'||mode==='delete'){
          await vault.request(mode==='stop'?'pause':'delete')
          reset();message=cmd==='keep'?'已停止同步，云端副本已保留':'已删除云端档案'
        }else{
          await vault.write(doc,files,cmd==='keep'?'keep':'clear')
          mode='cloud';dirty=false;message='已关闭原件同步'
        }
      }else if(cmd==='error')message=value
      else if(['cloud','password','unlock','recover','stop','lock','official','deleteFiles'].includes(cmd))mode=cmd
    }catch(e){message=e?.display||'操作未完成，请检查报告格式、网络或云端服务后重试'}
    finally{clearTimeout(timer);busy=false;render()}
  }
  return {run,render,close(){alive=false; reset()},routes}
}
export {routes}
