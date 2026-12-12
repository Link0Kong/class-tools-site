// Account-bound hosts supply only the five RPCs and explicit user actions.
window.DrawPanel=function(root,options,host){
  'use strict';
  const k=window.DrawKit, $=s=>root.querySelector(s);
  const esc=x=>String(x==null?'':x).replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';');
  const btn=(id,name,cls='')=>'<button type="button" id="'+id+'" class="'+cls+'">'+name+'</button>';
  const tap=(id,fn)=>{const b=$('#'+id);if(!b)return;
    b.onclick=async()=>{if(b.disabled)return;b.disabled=true;
      try{notice('');await fn();}catch(e){notice(e.message||'操作未完成，请重试');}finally{b.disabled=false;}};
  };
  let timer,epoch=0,previous=null;
  const main=document.createElement('main');root.appendChild(main);
  function notice(t){if($('#notice'))$('#notice').textContent=t;}
  function clear(){clearInterval(timer);epoch++;}
  function close(){clear();main.remove();host.close();}
  function frame(name,body,back){
    clear();previous=back;
    main.className='';
    main.innerHTML='<nav>'+btn('back',back?'‹ 返回':'‹ 关闭')+'<strong>'+name+'</strong></nav><div id="notice" role="status"></div>'+body;
    tap('back',back||close);
    if(root.host)root.host.scrollTop=0;else window.scrollTo(0,0);
  }
  async function rpc(name,body){
    const response=await host.rpc(name,body);
    if(!response||!response.ok)throw Error(response&&response.reason||'网络连接失败，请重试');
    return response;
  }
  function share(url){
    if(!url)return;
    const canvas=$('#qr');k.qr(canvas.getContext('2d'),host.gen(url),0,0,390);
    tap('copyLink',async()=>{await host.copy(url);notice('已复制核验链接');});
  }
  const shareBox='<article><h2>班内分享</h2><canvas id="qr" width="390" height="390"></canvas><center><small>班级成员登录后扫码查看</small><p>'+btn('copyLink','复制链接发给同学')+'</p></center></article>';
  function manager(state='',offset=0){
    const reload=()=>manager(state,offset),urls=Object.entries(k.states);
    frame('预约管理','<div class="actions">'+[['','全部'],...urls].map(([s,n])=>btn('f'+s,n,state===s?'primary':'')).join('')+'</div><p id="list">正在读取…</p><div class="actions">'+
      (offset?btn('prev','上一页'):'')+btn('next','下一页')+btn('schedule','新建预约','primary')+btn('records','抽签记录')+'</div>');
    [['',''],...urls].forEach(([s])=>tap('f'+s,()=>manager(s)));
    tap('prev',()=>manager(state,offset-50));tap('next',()=>manager(state,offset+50));
    tap('schedule',()=>plan(options.draft||{},null,reload));tap('records',()=>records(reload));
    $('#next').hidden=true;
    const ver=epoch;
    rpc('draw_schedule_list',{p_state:state,p_offset:offset}).then(res=>{
      if(ver!==epoch)return;
      $('#next').hidden=res.schedules.length<50;
      list(res.schedules,reload);
    }).catch(e=>{if(ver===epoch)notice(e.message);});
  }
  function list(rows,back){
    $('#list').innerHTML=rows.map((r,i)=>btn('i'+i,esc(r.params.title||'随机抽签')+'<span>'+esc(k.time(r.due||r.at))+' · '+esc(k.states[r.state]||'第 '+r.seq_day+' 次')+' · '+(r.is_mine?'我发起':esc(r.op_name))+'</span>','item')).join('')||'暂无记录';
    rows.forEach((r,i)=>tap('i'+i,()=>detail(r.id,null,back)));
  }
  async function records(back){
    frame('抽签记录','<div id="list">正在读取…</div>',back);
    const v=epoch,res=await rpc('draw_record_list',{p_scope:'all',p_limit:100});
    if(v===epoch)list(res.records,()=>records(back));
  }
  function plan(d,source,back){
    const p=d.params||{},t=k.time(Date.now()+3600000),sel=p.rosterN?d.pool:[], labels=d.labels||[];
    const input=(id,n,v,type='text')=>'<label>'+n+'<input id="'+id+'" type="'+type+'" value="'+esc(v)+'"></label>';
    frame('定时抽签','<header><small>全班登录后可见</small><h1>预约抽签</h1>到点由服务器开奖，关掉页面也能抽。发布后不能修改，开奖前可取消重建。</header><article>'+
      input('title','抽签名称 · 最多 40 字',p.title||'')+'<div class="bar">'+input('date','开奖日期',t.slice(0,10),'date')+input('clock','北京时间',t.slice(11,16),'time')+'</div></article>'+
      '<article><h2>从哪些号码里抽？</h2><div class="bar">'+input('lo','开始号码',(p.range||[1])[0],'number')+input('hi','结束号码',(p.range||[1,70])[1],'number')+input('count','抽几个',p.count||1,'number')+'</div>'+
      input('pool','只抽指定号码（选填）',sel.join(','))+'<small>留空时按整个范围抽。只想抽 3 个组，可填 1,2,3。</small>'+
      input('exclude','排除号码（选填）',(p.excl||[]).join(','))+'<small>例如 3,7,10-12 会跳过 3、7、10、11、12 号。</small>'+
      '<label class="dup"><input type="checkbox" id="dup" '+(p.dup?'checked':'')+'> 同一个号码可以多次抽中</label></article>'+
      '<article><h2>给号码起名 <small>选填</small></h2>抽到 1 号时可显示「1 · 星河组」。起名不会改变抽签范围。'+
      '<label>每行填一个号码和名称，用空格分开<textarea id="names" rows="4" placeholder="1 星河组&#10;2 海洋组&#10;3 森林组">'+esc(labels.map(x=>x.n+' '+x.nm).join('\n'))+'</textarea></label>'+
      '<small>也可粘贴表格的两列，或只填名称从 1 开始编号。请用组名或代号，避免填写个人信息。</small>'+
      '<div class="actions">'+btn('example','填入示例')+btn('erase','清空名称')+'</div><div id="exampleResult" aria-live="polite"></div></article>'+
      '<article><strong id="summary" role="status"></strong><div class="actions">'+btn('submit','发布预约','primary')+btn('manage','预约管理')+'</div></article>',back);
    $('#title').placeholder='例如 第十二周值日安排';
    $('#pool').placeholder='全部号码';
    $('#exclude').placeholder='例如 3,7,10-12';
    function parse(value){
      const set=new Set();
      for(const v of value.trim().split(/[\s,，、]+/).filter(Boolean)){
        const m=/^(\d{1,5})(?:-(\d{1,5}))?$/.exec(v);
        if(!m||+(m[2]||m[1])<+m[1])throw Error('请用逗号分隔号码，连续号码可写成 10-12');
        for(let j=+m[1];j<=+(m[2]||m[1]);j++){set.add(j);if(set.size>1000)throw Error('一次最多可填 1000 个号码');}
      }
      return [...set].sort((a,b)=>a-b);
    }
    function read(preview){
      const lo=$('#lo').valueAsNumber,hi=$('#hi').valueAsNumber,count=$('#count').valueAsNumber,dup=$('#dup').checked;
      const seats=parse($('#pool').value),excl=parse($('#exclude').value),pool=[];
      if(![lo,hi].every(Number.isInteger)||lo<0||hi>99999||hi<lo)throw Error('号码范围为 0 到 99999，开始号码不能大于结束号码');
      if(seats.length>70)throw Error('最多可指定 70 个号码');
      if(excl.length>200)throw Error('最多可排除 200 个号码');
      for(let n=lo;n<=hi;n++)if((!seats.length||seats.includes(n))&&!excl.includes(n)){pool.push(n);if(pool.length>1000)throw Error('参与上限为 1000 个号码');}
      if(!pool.length)throw Error('没有可抽的号码，请检查范围、指定号码和排除号码');
      if(preview)return pool;
      const rows=k.mapping($('#names').value);
      const labels=rows.filter(x=>pool.includes(x.n));
      if(!Number.isInteger(count)||count<1||count>1000)throw Error('抽取数量请填 1 到 1000 之间的整数');
      if(!dup&&count>pool.length)throw Error('只有 '+pool.length+' 个号码可抽，请减少数量或允许重复抽中');
      return {p_due:k.due($('#date').value,$('#clock').value),p_source:source,p_pool:pool,p_labels:labels,
        p_params:{title:k.title($('#title').value),range:[lo,hi],count,dup,excl,sort:'draw',rosterN:seats.length,namesN:labels.length}};
    }
    let stamp='',key='';
    function update(){
      const text=$('#names').value,box=$('#exampleResult');
      $('#example').hidden=!!text.trim();$('#erase').hidden=!text.trim();
      box.textContent='';
      try{
        const pool=read(true),preview=k.namePreview(text,k.mapping(text),n=>pool.includes(n));
        box.innerHTML=preview.samples.map(s=>'<span>'+esc(s)+'</span>').join('')+(preview.note?'<p>'+esc(preview.note)+'</p>':'');
        const body=read();
        $('#summary').textContent=pool.length+' 个号码参与 · 抽 '+body.p_params.count+' 个'+(preview.used?' · '+preview.used+' 个已起名':'');
      }catch(e){$('#summary').textContent=e.message;}
    }
    tap('example',()=>{if(!$('#names').value.trim())$('#names').value=k.nameExample(read(true));update();});
    tap('erase',()=>{$('#names').value='';update();});
    main.querySelectorAll('article').forEach(box=>{box.oninput=update;});update();
    tap('manage',()=>manager());
    tap('submit',async()=>{
      const body=read(),fingerprint=JSON.stringify(body),v=epoch;
      if(stamp!==fingerprint){stamp=fingerprint;key='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,12);}
      const res=await rpc('draw_schedule_create',Object.assign({p_id:key},body));
      if(v===epoch)render(res,null,()=>manager(),key);
    });
  }
  async function detail(id,rev,back){
    frame('抽签核验','<article>正在读取班级记录…</article>',back);
    const v=epoch;
    try{
      k.link(id,rev);
      const res=await rpc('draw_schedule_get',{p_id:id});
      if(v===epoch)render(res,rev,back,id);
    }catch(e){
      if(v!==epoch)return;
      frame('抽签核验','<header class="bad"><h1>暂时无法查看</h1>'+esc(e.message)+'</header>'+btn('retry','重新读取'),back);
      tap('retry',()=>detail(id,rev,back));
    }
  }
  function render(res,rev,back,id){
    const d=res.schedule,r=res.record,p=(r||d).params;
    if(d&&d.id!==id)throw Error('预约编号不一致');
    let check,reason='';
    if(r)try{
      check=k.verify(r,rev,id);
      k.verifySchedule(r,d);
    }catch(e){reason=e.message;check=null;}
    const status=reason?'核验异常':!r?k.states[d.state]:check.reset?'已重置':check.history.length?'存在调整 · 核验通过':'核验通过';
    const url=k.link(id,d?null:rev),reload=()=>detail(id,rev,back);
    frame('抽签核验','<header class="'+(reason||d&&d.state==='error'?'bad':'')+'"><small>'+esc(status)+'　/　'+(d?'定时抽签':'即时抽签')+'</small><h1>'+esc(p.title||'随机抽签')+'</h1>'+
      esc((r||d).op_name||'班级成员')+' 发起　·　参与 '+(r||d).pool.length+'　·　抽取 '+esc(p.count)+
      (d?'<p>预约开奖　'+k.time(d.due)+'（北京）</p>':'')+
      (r?'<p>实际开奖　'+k.time(r.at)+'　·　当日第 '+esc(r.seq_day)+' 次</p>':'')+
      (d&&d.state==='waiting'?'<div id="timer"></div>':'')+(d&&d.state==='error'?'<p>服务器正在重试，稍后自动刷新。</p>':'')+
      (reason?'<p>'+esc(reason)+'</p>':'')+'</header>'+
      (check?'<article id="results"></article>':'')+
      '<details><summary>抽签规则 · '+(p.dup?'允许重复':'不重复')+'</summary><p>范围 '+esc(p.range.join(' – '))+'　排除 '+esc((p.excl||[]).join('、')||'无')+'</p>参与号码 '+esc((r||d).pool.join('、'))+'</details>'+
      (d?'<article>发布于 '+k.time(d.created)+(d.cancelled?'<p>取消于 '+k.time(d.cancelled)+'</p>':'')+'<div class="actions">'+
        (d.is_mine&&d.state==='waiting'?btn('cancel','取消预约','warn'):'')+btn('clone','用相同设置再约一次')+btn('all','预约管理')+
        (d.source?btn('source','查看原预约'):'')+d.copies.map((x,i)=>btn('c'+i,'后续预约 '+(i+1))).join('')+'</div></article>':'')+
      (check&&check.history.length?'<details><summary>原始结果与调整记录（'+check.history.length+'）</summary><p>'+esc(r.result.join('、'))+'</p>'+check.history.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':'')+
      (r?'<details><summary>技术核验 · '+(check?'复算一致':'未通过')+'</summary><code>'+esc([r.id,r.algo,'种子 '+r.seed,'SHA-256 '+r.hash,'前序 '+(r.prev_hash||'无')].join('\n'))+'</code></details>':'')+
      (!reason?shareBox:btn('retry','重新核验')),back);
    tap('retry',reload);
    if(check){
      const data={id,at:r.at,title:p.title,total:r.pool.length,items:check.items,due:p.due,range:p.range,excl:p.excl,
        dup:p.dup,hash:r.hash,url:k.link(id,d?null:check.target),rev:check.target};
      results(data,check.later,reload,()=>detail(id,null,back));
    }
    share(reason?null:url);
    if(!d)return;
    tap('all',()=>manager());tap('clone',()=>plan(d,id,reload));
    tap('source',()=>detail(d.source,null,reload));
    d.copies.forEach((x,i)=>tap('c'+i,()=>detail(x,null,reload)));
    tap('cancel',()=>{ $('#cancel').textContent='确认取消（无法恢复）';tap('cancel',async()=>{
      const v=epoch,out=await rpc('draw_schedule_cancel',{p_id:id}); if(v===epoch)render(out,null,back,id);
    });});
    if(r||d.state==='cancelled')return;
    const v=epoch,offset=res.now-Date.now();let next=0,busy=false;
    const tick=async()=>{
      const now=Date.now()+offset;
      if($('#timer'))$('#timer').textContent=k.remaining(Math.ceil((d.due-now)/1000));
      if(now<next||busy||document.hidden)return;
      next=now+(now<d.due?Math.min(15000,d.due-now):4000);busy=true;
      try{
        const fresh=await rpc('draw_schedule_get',{p_id:id});
        if(v===epoch&&(fresh.record||fresh.schedule.state!==d.state))render(fresh,rev,back,id);
      }catch(e){if(v===epoch)notice('网络中断，正在自动重试');}finally{busy=false;}
    };
    next=Math.min(d.due,res.now+15000);timer=setInterval(tick,1000);tick();
  }
  function results(data,later,back,latest){
    $('#results').innerHTML=(later?'<p>'+(data.rev?'本图为第 '+data.rev+' 次调整后的结果':'本图为原始结果')+'，此后有 '+later+' 条操作。 '+btn('latest','查看最新')+'</p>':'')+
      '<div class="bar"><input id="query" placeholder="搜索号码或名称" aria-label="搜索结果"><select id="sort" aria-label="排序"><option value="">原始排列</option><option value="asc">号码升序</option><option value="desc">号码降序</option></select></div>'+
      '<div id="grid"></div><div class="actions">'+btn('copy','复制结果')+btn('posterBtn','导出图片','primary')+btn('focus','全屏展示')+'</div>';
    const items=()=>k.select(data.items,$('#query').value,$('#sort').value);
    function refresh(){
      const arr=items();$('#grid').className='grid'+(arr.length<=6?' big':'');
      $('#grid').innerHTML=arr.map(x=>'<div><b>'+esc(x.n)+'</b>'+esc(x.nm)+'</div>').join('')||'暂无匹配结果';
    }
    $('#query').oninput=refresh;$('#sort').onchange=refresh;refresh();
    tap('focus',()=>{$('#focus').textContent=main.classList.toggle('focus')?'退出全屏':'全屏展示';});
    tap('latest',latest);
    tap('copy',async()=>{await host.copy(k.title(data.title)+'\n'+items().map(x=>x.n+' '+x.nm).join('\n'));notice('已复制');});
    if(!data.items.length)$('#posterBtn').hidden=true;
    tap('posterBtn',()=>poster(Object.assign({},data,{items:k.select(data.items,'',$('#sort').value)}),back));
  }
  function poster(raw,back){
    const data=Object.assign({generated:Date.now()},raw),cv=document.createElement('canvas');
    const pages=k.pages(cv.getContext('2d'),data);
    if(!pages.length)throw Error('没有可导出的结果');
    frame('导出预览','<article><img id="poster" alt="抽签结果预览"><div class="actions">'+btn('prev','上一张')+'<span id="page"></span>'+btn('next','下一张')+btn('save','保存此页')+btn('all','保存全部','primary')+'</div><p class="muted">每页保留抽签规则与编号。微信中可长按图片保存。</p></article>',back);
    const v=epoch;let index=0;
    const draw=i=>k.paint(cv,data,pages,i,host.gen).toDataURL('image/png');
    const display=i=>{index=i;$('#poster').src=draw(i);$('#page').textContent=(i+1)+' / '+pages.length;
      $('#prev').hidden=!i;$('#next').hidden=i===pages.length-1;$('#all').hidden=pages.length===1;};
    async function save(first,end){
      $('#all').disabled=$('#save').disabled=true;
      try{
        if(host.saveAll&&end-first>1){
          await host.saveAll(end,i=>({src:draw(i),name:k.file(data,i)}));
          if(v===epoch)notice('已打包 '+end+' 页');
          return;
        }
        for(let i=first;i<end&&v===epoch;i++){
        await host.save(draw(i),k.file(data,i));if(v===epoch)notice('已处理 '+(i-first+1)+' / '+(end-first)+' 页');
      }}finally{if(v===epoch)$('#all').disabled=$('#save').disabled=false;}
    }
    display(0);tap('prev',()=>display(index-1));tap('next',()=>display(index+1));
    tap('save',()=>save(index,index+1));tap('all',()=>save(0,pages.length));
  }
  function start(){
    const o=options;
    if(o.id)return detail(o.id,o.rev,null);
    if(o.action==='plan')return plan(o.draft||{},null,null);
    if(o.action==='records')return records(null);
    if(o.action==='result'||o.action==='poster'){
      const data=o.data;
      if(o.action==='poster')return poster(data,null);
      frame('抽签结果','<header><small>'+(data.url?'已存证':'未存证')+' · '+k.time(data.at)+'</small><h1>'+esc(k.title(data.title))+'</h1>参与 '+data.total+'　·　抽中 '+data.items.length+'</header><article id="results"></article>'+(data.url?shareBox:''));
      results(data,0,start);share(data.url);return;
    }
    manager();
  }
  try{Promise.resolve(start()).catch(e=>notice(e.message));}catch(e){frame('抽签','<article>'+esc(e.message)+'</article>');}
  return {destroy:clear,back:()=>{if(main.className==='focus')$('#focus').click();else (previous||close)();}};
};
