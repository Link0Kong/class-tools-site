/* Device inventory, direct transfers and desktop sessions have independent lifetimes. */
(function () {
  "use strict";
  const paths={
    monitor:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    files:'<path d="M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
    status:'<path d="M2 12h5l3-8 4 16 3-8h5"/>', upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
    download:'<path d="M12 3v13m-5-5 5 5 5-5M4 16v4h16v-4"/>',
    cloud:'<path d="M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13-1 5.5 5.5 0 1 1 0 11Z"/>',
    expand:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
    panel:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
    pointer:'<path d="m5 3 14 10-7 1-3 7Z"/>',play:'<path d="m7 4 13 8-13 8Z"/>',
    back:'<path d="m14 5-7 7 7 7"/>',chev:'<path d="m9 5 7 7-7 7"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
    search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
    doc:'<path d="M5 2h9l5 5v15H5zM14 2v6h5M8 12h8m-8 4h6"/>',
    grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M10 3v18"/>',
    key:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M5 9h1m3 0h1m3 0h1m3 0h1M6 12h1m4 0h1m4 0h1M8 15h8"/>',
    more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    stop:'<rect x="5" y="5" width="14" height="14" rx="2"/>',options:'<path d="M3 7h18M3 17h18"/><circle cx="9" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
    refresh:'<path d="M20 11a8 8 0 1 0-2 7m2-14v6h-6"/>', lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
  };
  const icon=k=>'<svg class="rd-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>';
  const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const by=id=>document.getElementById(id);
  const size=n=>!Number.isFinite(n)?"—":n<1024?n+" B":n<2**20?(n/1024).toFixed(1)+" KB":n<2**30?(n/2**20).toFixed(1)+" MB":(n/2**30).toFixed(1)+" GB";
  const stamp=n=>Number.isFinite(n)&&n>0?new Date(n).toLocaleString("zh-CN",{hour12:false}):"未提供";
  const label={online:"在线",offline:"离线",pending:"等待授权"};
  const tabName={desktop:"桌面",files:"文件",status:"状态"};
  const tabButton=k=>'<button type="button" data-pane="'+k+'">'+icon(k==="desktop"?"monitor":k)+tabName[k]+'</button>';
  const btn=(id,ico,title,cls="")=>'<button type="button" id="'+id+'" class="rd-btn '+cls+'" title="'+title+'" aria-label="'+title+'">'+icon(ico)+'<span>'+title+'</span></button>';
  const iconButton=(id,ico,title)=>btn(id,ico,title,"rd-icon-only");
  const root=by("remoteRoot"),section=by("s-remote");
  let host,identity,engine,unwatch,tick,surface,mounted=false,active=false,demo=false,inventory=[],device=null,invSeq=0,dirSeq=0,statSeq=0,providerEpoch=0;
  let tab="files",side="files",sideOpen=true,full=false,savedLayout=null,fold=false,wantDirectory=null,dir=null,dirError="",staged=null,pickTarget=null;
  let browserHost=null;
  let session=null,opening=null,phase="idle",deskError="",monitorSeq=0,monitorBusy=false;
  let tasks=[],taskSerial=0,samples=new Map(),sampleError="",queryStatus=false;
  const has=p=>!!device?.permissions.includes(p);
  function alive(){const user=host?.identity();return !!identity&&user?.sid===identity.sid&&user.token===identity.token;}
  const available=(p,d=device)=>!!(alive()&&d?.availability==="online"&&d.permissions.includes(p));
  const inputOK=()=>phase==="connected"&&!monitorBusy&&available("input.send")&&available("screen.view");
  function markup(){
    root.innerHTML=`
      <div id="rdList" class="rd-inventory">
        <div class="rd-crumb">${icon("monitor")} 远程控制</div>
        <div class="rd-list-head"><div><h2 id="rdListTitle">我的电脑</h2><p id="rdListHint"></p></div>${btn("rdRefresh","refresh","刷新设备")}</div>
        <div id="rdDevices" class="rd-devices" aria-live="polite"></div>
        <div class="rd-demo-entry"><span id="rdDemoHint"></span><button type="button" class="rd-text" id="rdDemoSwitch"></button></div>
      </div>
      <div id="rdHost" hidden></div>
      <div id="rdWork" hidden>
        <div class="rd-head"><div class="rd-heading"><button class="rd-crumb" id="rdBack" type="button">${icon("back")} 远程控制 <span>/</span> 我的设备</button>
          <div class="rd-title"><h2 id="rdName"></h2><span id="rdOnline" class="rd-pill"></span><span id="rdDemoBadge" class="rd-demo">本地演示</span></div></div>
          <div class="rd-head-actions">${iconButton("rdFoldDesk","options","折叠或展开桌面工具栏")}${btn("rdImm","expand","沉浸模式")}${iconButton("rdPanel","panel","展开或收起侧栏")}</div></div>
        <nav class="rd-tabs rd-mobile-tabs" aria-label="工作台视图">${["desktop","files","status"].map(tabButton).join("")}</nav>
        <div id="rdFoldIdentity"></div><div class="rd-float"><button id="rdWakeBar" type="button" class="rd-btn">${icon("options")}<span id="rdBarLabel">收起工具栏</span></button><button id="rdExit" type="button" class="rd-btn">${icon("back")} 退出沉浸</button></div>
        <div class="rd-layout">
          <div class="rd-desk">
            <div class="rd-desk-head"><div class="rd-desk-title"><i class="rd-tile">${icon("monitor")}</i><div><h3 id="rdDeskName">远程桌面</h3><span id="rdMode" role="status"></span></div><span class="rd-demo" id="rdImmDemo" hidden>本地演示</span></div>
              <div class="rd-row">${btn("rdControl","pointer","开始操控","rd-primary")}${iconButton("rdStop","stop","关闭预览")}</div></div>
            <div id="rdView" tabindex="0" role="group" aria-label="远程桌面画面">
              <div id="rdFrame"></div>
              <div id="rdBlank"><i>${icon("monitor")}</i><strong id="rdBlankTitle">桌面预览未开启</strong><span id="rdBlankHint">文件和设备状态可独立使用</span>${btn("rdPreview","play","开启预览")}</div>
            </div>
            <div class="rd-keyboard"><textarea id="rdIME" rows="1" tabindex="-1" enterkeyhint="enter" autocomplete="off" autocapitalize="off" aria-label="远程中文输入" placeholder="在此输入，选词后发送"></textarea><span id="rdKeys" hidden>${iconButton("rdHideKeys","close","收起键盘")}</span></div>
            <div class="rd-desk-foot"><label class="rd-display">${icon("monitor")}<select id="rdMonitor" aria-label="显示器"></select></label><span class="rd-resolution" id="rdResolution"></span>
              <div class="rd-foot-right">${iconButton("rdShowKeys","key","远程键盘")}
                <details id="rdOptions"><summary class="rd-btn" aria-label="画面与手势设置">${icon("options")}<span id="rdZoomRead">适配窗口</span></summary>
                  <div class="rd-menu"><strong>画面与手势</strong>
                    <label>缩放 <select id="rdScale"><option value="fit">适配窗口</option><option value="actual">原始大小</option></select></label>
                    <div class="rd-pair"><button type="button" id="rdMinus">缩小 −</button><button type="button" id="rdPlus">放大 ＋</button></div>
                    <label>手势 <select id="rdGesture"><option value="direct">直接触控</option><option value="trackpad">触控板</option><option value="pan">平移画面</option></select></label>
                    <div class="rd-pair"><button type="button" id="rdRight">右键</button><button type="button" id="rdDrag">拖动锁定</button></div>
                    <div class="rd-pair"><button type="button" data-combo="ControlLeft,KeyA">Ctrl+A</button><button type="button" data-combo="AltLeft,Tab">Alt+Tab</button></div>
                    <button type="button" id="rdSystemFull">系统全屏</button></div>
                </details></div></div>
            <div class="rd-immersive-tabs">${tabButton("files")}${tabButton("status")}</div>
          </div>
          <aside class="rd-side"><div class="rd-side-head"><nav class="rd-tabs" aria-label="设备面板">${tabButton("files")}${tabButton("status")}</nav>${iconButton("rdCloseSide","panel","收起面板")}</div>
            <div id="rdFiles"><div class="rd-panel-heading"><i class="rd-tile">${icon("files")}</i><div><h3>设备文件</h3><small>直接传到电脑</small></div>${iconButton("rdFilesRefresh","refresh","刷新目录")}</div>
              <div class="rd-target"><span>目标目录</span><b id="rdPath">—</b></div>
              <nav id="rdCrumbs" aria-label="授权目录路径"></nav>
              <div class="rd-file-commands"><div class="rd-search">${icon("search")}<input id="rdSearch" aria-label="搜索当前目录" placeholder="搜索当前目录" type="search" autocomplete="off"></div>
                ${btn("rdUpload","upload","上传","rd-primary")}<input type="file" id="rdPicker" multiple hidden></div>
              <div id="rdStaging"></div><div id="rdEntries"></div>
              <div class="rd-queue"><h4>传输任务 <span id="rdCount"></span></h4><div id="rdTasks" aria-live="off"></div></div>
              <button class="rd-cloud" type="button" id="rdCloud">${icon("cloud")}<span><b>临时云空间</b><small>同账号共享 · 云端保留 3 天</small></span>${icon("chev")}</button>
            </div>
            <div id="rdStatus" hidden><div class="rd-panel-heading"><i class="rd-tile">${icon("status")}</i><div><h3>设备状态</h3><small id="rdSampleState"></small></div>${iconButton("rdStatusRefresh","refresh","刷新状态")}</div><div id="rdStats"></div>
              <button id="rdDisconnect" type="button" class="rd-btn">演示断线与重连</button></div>
          </aside>
        </div>
        <div class="rd-feedback" role="status" id="rdFeedback" hidden></div>
      </div>`;
    surface=new window.CTRemoteDesktop(root,{canInput:inputOK,changed:paintDesktop,failed:err=>{connection("reconnecting");notice(err.message);}});
    bind();mounted=true;
  }
  function notice(text){const el=by("rdFeedback");el.textContent=text;el.hidden=!text;clearTimeout(notice.timer);if(text)notice.timer=setTimeout(()=>el.hidden=true,4500);}
  function setProvider(isDemo){
    const epoch=++providerEpoch;
    clearSelected();discardTasks();unwatch?.();unwatch=null;engine?.dispose?.();engine=null;browserHost=null;by("rdHost").hidden=true;demo=isDemo;
    samples.clear();inventory=[];showList();
    try{
      if(isDemo)engine=window.CTRemoteDemo.create(identity.sid);
      else {
        const provider=window.ClassToolsRemoteEngineV1||window.CTRemoteBrowser;
        engine=provider.create({headers:()=>alive()?host.headers():{}});
        if(engine.mountHost){
          browserHost=engine.mountHost(by("rdHost"),()=>{if(epoch===providerEpoch&&alive()){paintHost();refreshDevices();}});
          paintHost();
        }
      }
      if(engine?.subscribeDevices)unwatch=engine.subscribeDevices(items=>{if(providerEpoch===epoch&&alive()){invSeq++;applyDevices(items);}});
      refreshDevices();
    }catch(err){paintList(err.message);}
  }
  async function refreshDevices(){
    const seq=++invSeq;
    if(!engine){paintList();return;}
    try{const rows=await engine.listDevices();if(seq===invSeq&&alive())applyDevices(rows);}
    catch(err){
      if(seq!==invSeq||!alive())return;
      if(err.status===401||err.status===403){applyDevices([]);paintList(err.message);return;}
      const message="设备清单暂未更新 · "+err.message;
      if(device)notice(message);else paintList(message);
    }
  }
  function applyDevices(rows){
    inventory=Array.isArray(rows)?rows.filter(d=>d&&typeof d.id==="string"&&d.accountSid===identity.sid&&Array.isArray(d.permissions)&&Object.hasOwn(label,d.availability)):[];
    for(const t of tasks){
      const d=inventory.find(d=>d.id===t.deviceId),permission=t.direction==="upload"?"files.write":"files.read";
      if(!d?.permissions.includes(permission)||d.availability==="pending"){cancelTask(t,true);continue;}
      if(d.availability!=="online"&&t.state==="running")interruptTask(t);
    }
    if(!device){
      paintList();
      const url=new URL(location.href),requested=url.searchParams.get("remoteFiles");
      if(!demo&&requested){
        url.searchParams.delete("remoteFiles");history.replaceState(history.state,"",url);
        if(inventory.some(d=>d.id===requested&&d.permissions.includes("files.list")))selectDevice(requested,"files");
      }
      return;
    }
    const fresh=inventory.find(d=>d.id===device.id);
    if(!fresh){showList();return;}
    const wasOnline=device.availability==="online",couldList=has("files.list"),couldStatus=has("status.read");
    device=fresh;
    if(!has("screen.view")||device.availability==="pending")stopDesktop();
    else if(device.availability!=="online"&&phase!=="idle"){if(session)connection("reconnecting");else stopDesktop();}
    if(!has("input.send")&&surface.armed)surface.arm(false);
    if(!available("files.list")){dirSeq++;dir=null;dirError="";}
    if(!available("files.write")){staged=null;pickTarget=null;}
    if(!has("status.read")){statSeq++;samples.delete(device.id);sampleError="";}
    paintDevice();
    if((!wasOnline||!couldList)&&available("files.list"))loadDirectory(wantDirectory);
    if((!wasOnline||!couldStatus)&&available("status.read")&&side==="status")loadStatus();
  }
  function paintList(error){
    by("rdListTitle").textContent=demo?"演示电脑":"我的电脑";
    by("rdListHint").textContent=demo?"下列设备与读数均为模拟，文件仅保存在当前页面。":"选择一台已授权的电脑进入设备工作台。";
    by("rdDevices").innerHTML=(error?'<p class="rd-empty">'+esc(error)+'</p>':"")+(inventory.length?inventory.map(d=>
      '<div class="rd-device-row"><button type="button" class="rd-device" data-device="'+esc(d.id)+'"><i class="rd-device-icon">'+icon("monitor")+'</i><span><b>'+esc(d.name)+'</b><small>'+esc(d.permissions.includes("status.read")?(d.system||"系统未提供"):"已绑定")+'</small></span><em class="rd-pill" data-state="'+d.availability+'">'+label[d.availability]+'</em>'+icon("chev")+'</button>'+
      (d.permissions.includes("status.read")?'<button type="button" class="rd-text rd-device-status" data-device-status="'+esc(d.id)+'" aria-label="'+esc("查看 "+d.name+" 的状态")+'">状态</button>':'')+'</div>').join(""):
      '<div class="rd-list-empty"><i>'+icon("monitor")+'</i><h3>'+(!engine?"远控服务尚未接入":"暂无已授权的电脑")+'</h3><p>'+(!engine?"可进入本地演示，体验桌面操控和文件直传。":(browserHost?"在要访问的电脑上打开本页，展开「共享这台电脑」。":"绑定并授权后，电脑会出现在这里。"))+'</p></div>');
    by("rdDemoHint").textContent=demo?"返回查看账号已授权的设备":"本地演示使用独立的模拟设备";
    by("rdDemoSwitch").textContent=demo?"返回我的电脑":"体验演示设备";
    by("rdRefresh").disabled=!engine;
  }
  function paintHost(){by("rdHost").hidden=!browserHost||!!device&&!browserHost.active;}
  function showList(){
    clearSelected();by("rdList").hidden=false;by("rdWork").hidden=true;paintList();paintHost();
  }
  function clearSelected(){
    exitImmersive();stopDesktop();dirSeq++;statSeq++;device=null;dir=null;wantDirectory=null;dirError="";staged=null;pickTarget=null;sampleError="";queryStatus=false;
    if(mounted){by("rdSearch").value="";by("rdFeedback").hidden=true;}
  }
  function selectDevice(id,initialPane){
    clearSelected();device=inventory.find(d=>d.id===id);if(!device)return;
    side=initialPane==="status"?"status":has("files.list")||has("files.write")?"files":"status";
    const landscape=root.clientWidth>window.innerHeight&&window.innerHeight<=560;
    tab=landscape&&!initialPane?"desktop":side;sideOpen=!landscape||!!initialPane;fold=false;phase="idle";deskError="";
    by("rdList").hidden=true;by("rdWork").hidden=false;paintHost();paintDevice();
    if(side==="files"&&sideOpen&&available("files.list"))loadDirectory(null);
    if(side==="status"&&has("status.read"))loadStatus();
  }
  function layout(){
    if(!device)return;
    const w=root.clientWidth,h=window.innerHeight;
    root.dataset.layout=w>=780&&!(h<=510&&w>h)?"wide":(w>h&&h<=560?"land":"compact");
    root.dataset.tab=tab;root.dataset.side=side;root.dataset.sideopen=String(sideOpen);
    root.dataset.fold=String(fold);root.dataset.immersive=String(full);
    by("rdDeskName").textContent=full?device.name:"远程桌面";by("rdImmDemo").hidden=!full||!demo;
    by("rdBarLabel").textContent=fold?"显示工具栏":"收起工具栏";
    by("rdFoldIdentity").textContent=device.name+(demo?" · 本地演示":"");
    for(const b of root.querySelectorAll("[data-pane]")){
      const value=b.dataset.pane,selected=b.closest(".rd-side")?side===value:tab===value;
      b.setAttribute("aria-pressed",String(selected));b.classList.toggle("is-active",selected);
    }
    by("rdFiles").hidden=side!=="files";by("rdStatus").hidden=side!=="status";
    by("rdPanel").setAttribute("aria-expanded",String(sideOpen));by("rdFoldDesk").setAttribute("aria-expanded",String(!fold));surface.layout();
  }
  function pane(k){
    if(!Object.hasOwn(tabName,k))return;
    surface.release();tab=k;
    if(k!=="desktop"){side=k;sideOpen=true;if(k==="status")loadStatus();else if(!dir&&available("files.list"))loadDirectory(wantDirectory);}
    else sideOpen=false;
    layout();
  }
  function paintDevice(){
    if(!device)return;
    by("rdName").textContent=device.name;by("rdOnline").textContent=label[device.availability];
    by("rdOnline").dataset.state=device.availability;by("rdDemoBadge").hidden=!demo&&!["browser","windows-window"].includes(device.source);by("rdDemoBadge").textContent=demo?"本地演示":device.source==="windows-window"?"Windows 窗口":"网页共享";
    paintDesktop();paintFiles();paintStatus();layout();
  }
  async function loadDirectory(key){
    if(!available("files.list"))return;
    const seq=++dirSeq;wantDirectory=key;dirError="";
    if(!dir||dir.id!==key){dir=null;by("rdSearch").value="";}paintFiles();
    try{const result=await engine.listDirectory(device.id,key);
      if(seq!==dirSeq||!available("files.list"))return;
      dir=result;wantDirectory=dir.id;paintFiles();
    }catch(err){if(seq===dirSeq){dir=null;dirError=err.message;paintFiles();}}
  }
  function paintEntries(){
    const q=by("rdSearch").value.trim().toLocaleLowerCase();
    const rows=(dir?.entries||[]).filter(e=>!q||e.name.toLocaleLowerCase().includes(q));
    by("rdEntries").innerHTML=rows.length?rows.map(e=>{
      const folder=e.kind==="directory",style=folder?"folder":/\.csv$/i.test(e.name)?"sheet":"paper";
      return '<button type="button" class="rd-entry" data-entry="'+esc(e.id)+'" '+(!folder&&!available("files.read")?"disabled":"")+' aria-label="'+esc((folder?"打开 ":"下载 ")+e.name)+'"><i class="rd-file-icon '+style+'">'+icon(folder?"files":style==="sheet"?"grid":"doc")+'</i><span><b>'+esc(e.name)+'</b><small>'+(folder?"文件夹":size(e.size))+'</small></span>'+icon(folder?"chev":"download")+'</button>';
    }).join(""):'<p class="rd-empty">'+esc(!has("files.list")?"未获授权浏览目录":device.availability!=="online"?"电脑离线，暂时无法浏览文件":dirError||(!dir?"正在读取目录…":q?"没有匹配的文件":"目录为空"))+'</p>';
    if(dirError)by("rdEntries").insertAdjacentHTML("beforeend",'<button type="button" class="rd-text" data-dir-retry>重试</button>');
  }
  function uploadTarget(){
    if(!available("files.write"))return null;
    if(dir)return {deviceId:device.id,directoryId:dir.id,path:dir.path};
    const inbox=device.uploadTarget;
    return !has("files.list")&&inbox?.id&&inbox.path?{deviceId:device.id,directoryId:inbox.id,path:inbox.path}:null;
  }
  function paintFiles(){
    by("rdPath").textContent=dir?.path||uploadTarget()?.path||"—";
    const crumbs=dir?.breadcrumbs||[];by("rdCrumbs").hidden=crumbs.length<2;
    by("rdCrumbs").innerHTML=crumbs.map(c=>'<button type="button" class="rd-text" data-dir="'+esc(c.id)+'">'+esc(c.name)+'</button>').join(" / ");
    by("rdUpload").disabled=!uploadTarget();by("rdSearch").disabled=!dir;by("rdFilesRefresh").disabled=!available("files.list");
    paintEntries();paintStage();paintTasks();
  }
  async function loadStatus(){
    if(!has("status.read")||!alive())return;
    const id=device.id,seq=++statSeq;queryStatus=true;paintStatus();
    try{const sample=await engine.getStatus(id);if(seq!==statSeq||!alive()||!has("status.read"))return;
      samples.set(id,sample);sampleError="";
    }catch(err){if(seq===statSeq){if(err.status===401||err.status===403)samples.delete(id);sampleError=err.message;}}
    finally{if(seq===statSeq){queryStatus=false;paintStatus();}}
  }
  function paintStatus(){
    if(!device)return;
    const sample=has("status.read")?samples.get(device.id):null;
    const stale=device.availability!=="online", rows=[["设备名称",device.name],["连接状态",label[device.availability]]];
    if(has("status.read"))rows.push(["操作系统",device.system||"未提供"],["最近在线",stamp(device.lastSeen)]);
    if(sample){
      if(Number.isFinite(sample.cpuPercent))rows.push(["CPU 使用率",sample.cpuPercent+"%"]);
      if(Number.isFinite(sample.memoryUsedBytes))rows.push(["内存使用",size(sample.memoryUsedBytes)+(Number.isFinite(sample.memoryTotalBytes)?" / "+size(sample.memoryTotalBytes):"")]);
      if(Number.isFinite(sample.diskFreeBytes))rows.push(["磁盘可用",size(sample.diskFreeBytes)]);
      if(sample.network)rows.push(["网络",sample.network]);rows.push(["采样时间",stamp(sample.sampledAt)]);
    }
    by("rdStats").innerHTML=rows.map(([k,v])=>'<div class="rd-stat"><span>'+k+'</span><b>'+esc(v)+'</b></div>').join("")+(sampleError?'<p class="rd-empty">'+esc(sampleError)+'</p>':"");
    by("rdSampleState").textContent=!has("status.read")?"未授权读取性能数据":sample?(stale?"离线 · 上次读数":"最近一次采样"):(queryStatus?"正在读取…":"暂无采样");
    by("rdStatusRefresh").disabled=!has("status.read");by("rdDisconnect").hidden=!(demo&&device.id==="demo-office");by("rdDisconnect").disabled=stale;
  }
  function paintStage(){
    const el=by("rdStaging");
    el.innerHTML=staged?'<div class="rd-stage"><b>'+esc(staged.files.length===1?staged.files[0].name:"已选 "+staged.files.length+" 个文件")+'</b><small>'+size(staged.files.reduce((sum,f)=>sum+f.size,0))+' → '+esc(device.name+" · "+staged.path)+'</small>'+(demo?'<small>本地演示文件仅保存在当前页面，退出演示即清空。</small>':"")+'<div><button type="button" class="rd-btn rd-primary" data-send>发送到此电脑</button><button type="button" class="rd-text" data-discard>取消</button></div></div>':"";
  }
  const words={committing:"正在写入电脑",running:"传输中",paused:"已暂停",interrupted:"传输中断",cancelled:"已取消",failed:"失败",done:"已完成"};
  const taskDestination=t=>(t.direction==="upload"?"上传至 "+t.path:"从 "+t.path+" 下载至本机")+" · "+size(t.offset)+" / "+size(t.total);
  function paintTasks(){
    const jobs=tasks.filter(t=>t.deviceId===device?.id);
    by("rdCount").textContent=jobs.length?String(jobs.length):"";
    by("rdTasks").innerHTML=jobs.length?jobs.slice().reverse().map(t=>{
      const pct=t.state==="done"?100:t.total?Math.min(99,Math.floor(t.offset/t.total*100)):0;
      const status=t.state==="done"&&t.direction==="download"?"已取回":words[t.state];
      let controls="";
      if(t.state==="running"&&t.handle?.resumable)controls+='<button type="button" data-job="pause">暂停</button>';
      if(t.state==="paused"&&available(t.direction==="upload"?"files.write":"files.read"))controls+='<button type="button" data-job="resume">续传</button>';
      if(t.state==="paused"||t.state==="running")controls+='<button type="button" data-job="cancel">取消</button>';
      if(t.url)controls+='<a download="'+esc(t.name)+'" href="'+esc(t.url)+'">保存到本机</a>';
      return '<div class="rd-task" data-task="'+t.key+'"><div><b>'+esc(t.name)+'</b><em>'+status+(t.state==="running"?" "+pct+"%":"")+'</em></div><progress max="100" value="'+pct+'"></progress><small class="rd-task-size">'+esc(taskDestination(t))+'</small>'+(t.error?'<small>'+esc(t.error)+'</small>':"")+'<span>'+controls+'</span></div>';
    }).join(""):'<p class="rd-empty rd-queue-empty">暂无传输任务</p>';
  }
  function updateProgress(t){
    const row=by("rdTasks").querySelector('[data-task="'+t.key+'"]');
    if(!row)return;
    const percent=t.total?Math.min(99,Math.floor(t.offset/t.total*100)):0;
    row.querySelector("progress").value=percent;
    row.querySelector("em").textContent=words.running+" "+percent+"%";
    row.querySelector(".rd-task-size").textContent=taskDestination(t);
  }
  function stageFiles(files,target){
    if(!files.length||!target||target.deviceId!==device?.id||!available("files.write"))return;
    staged={...target,files:Array.from(files)};paintStage();
  }
  function startTask(direction,{file,entry,directoryId,path}){
    if(!available(direction==="upload"?"files.write":"files.read"))return;
    const t={key:++taskSerial,deviceId:device.id,engine,direction,directoryId,path,file,entryId:entry?.id,name:file?.name??entry.name,
      total:file?.size??entry.size,offset:0,state:"running",handle:null,controller:null};
    tasks.push(t);runTask(t);
  }
  async function runTask(t){
    const controller=new AbortController(),signal=controller.signal;t.controller=controller;t.state="running";t.error="";paintTasks();
    const current=()=>!signal.aborted&&t.controller===controller&&tasks.includes(t)&&alive();
    try{
      if(!t.handle){
        const h=await t.engine.beginTransfer({deviceId:t.deviceId,direction:t.direction,directoryId:t.directoryId,
          entryId:t.entryId,name:t.name,file:t.file,size:t.total,requestId:String(t.key),signal});
        if(!current()){await t.engine.cancelTransfer(h.id);return;}t.handle=h;t.total=h.size;t.offset=h.offset||0;
      }
      paintTasks();
      const result=await t.engine.runTransfer(t.handle.id,{signal,onCommitting(){if(current()){t.state="committing";paintTasks();}},onProgress(offset,total){
        if(!current())return;t.offset=offset;t.total=total;updateProgress(t);
      }});
      if(!current())return;
      if(t.direction==="download"){
        if(result?.blob instanceof Blob){
          t.url=URL.createObjectURL(result.blob);const link=document.createElement("a");
          link.href=t.url;link.download=t.name;document.body.appendChild(link);link.click();link.remove();
        }else if(!result?.saved)throw Error("未收到文件内容");
      }
      t.offset=t.total;t.state="done";t.file=null;t.handle=null;
      if(t.direction==="upload"&&device?.id===t.deviceId&&dir?.id===t.directoryId)loadDirectory(dir.id);
    }catch(err){
      if(current()){
        const resumable=t.handle?.resumable&&err?.retryable===true;
        t.state=resumable?"paused":"failed";t.error=err.message;
        if(!resumable)disposeHandle(t);
      }
    }finally{if(t.controller===controller)t.controller=null;paintTasks();}
  }
  function disposeHandle(t){
    const h=t.handle;t.handle=null;t.file=null;
    if(h)Promise.resolve().then(()=>t.engine.cancelTransfer(h.id)).catch(()=>{});
  }
  function interruptTask(t){
    if(t.state!=="running")return;
    t.controller?.abort();t.controller=null;
    t.state=t.handle?.resumable?"paused":"interrupted";
    if(t.state==="interrupted")disposeHandle(t);
    paintTasks();
  }
  function cancelTask(t,forget=false){
    if(!forget&&!["paused","running"].includes(t.state))return;
    t.controller?.abort();t.controller=null;disposeHandle(t);
    t.state="cancelled";if(t.url){URL.revokeObjectURL(t.url);t.url=null;}
    if(forget)tasks=tasks.filter(item=>item!==t);
    paintTasks();
  }
  function discardTasks(){for(const t of tasks.slice())cancelTask(t,true);tasks=[];}
  function connection(state){
    if(!["connected","reconnecting","disconnected"].includes(state))return;
    if(state==="disconnected"){stopDesktop();deskError="连接已断开，可重新开启预览";paintDesktop();return;}
    phase=state;if(state!=="connected")surface.arm(false);paintDesktop();
  }
  async function startDesktop(control){
    if(!available("screen.view")||(control&&!available("input.send")))return;
    if(session){
      if(phase!=="connected")return;
      const current=session,activator=document.activeElement;
      if(control&&current.requestControl){
        monitorBusy=true;paintDesktop();
        try{await current.requestControl();}catch(err){if(session===current)notice(err.message);return;}
        finally{if(session===current){monitorBusy=false;paintDesktop();}}
      }
      if(session===current&&(!control||inputOK())){
        if(control&&document.hidden)current.dropControl?.();
        else surface.arm(control,document.activeElement===activator);
      }
      return;
    }
    if(opening)return;
    const controller=new AbortController(),id=device.id,activator=document.activeElement;
    opening=controller;phase="connecting";deskError="";paintDesktop();
    try{
      const live=await engine.openDesktop(id,{signal:controller.signal,control,
        onState:state=>{if(!controller.signal.aborted&&alive()&&device?.id===id)connection(state);},
        onGeometry:m=>{if(!controller.signal.aborted&&session&&surface.monitor?.id===m.id){surface.setMonitor(m);paintDesktop();}},
        onCaret:p=>{if(!controller.signal.aborted&&surface.monitor?.id===p.monitorId){surface.caret=p;surface.revealCaret();}}});
      if(controller.signal.aborted||!available("screen.view")||device.id!==id){live.close();return;}
      session=live;surface.attach(live);if(phase==="connecting")phase="connected";
      paintDesktop();
      if(control&&inputOK()){
        if(document.hidden)live.dropControl?.();
        else surface.arm(true,document.activeElement===activator);
      }
    }catch(err){if(!controller.signal.aborted){stopDesktop();deskError=err.message;}}
    finally{if(opening===controller&&!session)opening=null;paintDesktop();}
  }
  function stopDesktop(){
    monitorSeq++;monitorBusy=false;opening?.abort();opening=null;
    if(surface)surface.detach();const s=session;session=null;if(s)try{s.close();}catch(_){}
    phase="idle";deskError="";paintDesktop();
  }
  function paintDesktop(){
    if(!surface||!device)return;
    const connected=!!session&&phase==="connected",armed=connected&&surface.armed;
    const modes={idle:!has("screen.view")?"屏幕未授权":!has("input.send")?"仅可预览":"按需开启",connecting:"连接中",reconnecting:"重连中",connected:armed?(surface.focused()?"正在操控":"操控已就绪 · 点击画面"):"仅查看"};
    by("rdMode").textContent=monitorBusy&&session?.requestControl?"等待电脑端批准操控":modes[phase];by("rdMode").dataset.active=String(connected);
    by("rdControl").querySelector("span").textContent=armed?"结束操控":"开始操控";
    by("rdControl").setAttribute("aria-label",armed?"结束操控":"开始操控");
    by("rdControl").hidden=!has("input.send");
    by("rdControl").disabled=!(available("input.send")&&available("screen.view"))||monitorBusy||["connecting","reconnecting"].includes(phase);
    by("rdStop").hidden=phase==="idle";by("rdPreview").hidden=!available("screen.view")||phase!=="idle";
    by("rdBlank").hidden=connected;by("rdFrame").hidden=!connected;
    by("rdBlankTitle").textContent=phase==="reconnecting"?"正在重新连接":phase==="connecting"?"正在连接桌面":device.availability==="offline"?"设备已离线":device.availability==="pending"?"等待设备授权":!has("screen.view")?"未获授权查看屏幕":"桌面预览未开启";
    by("rdBlankHint").textContent=deskError||(device.source==="windows-window"&&phase==="connecting"?"请在 Windows 客户端批准本次窗口访问":device.source==="browser"&&phase==="connecting"?"请在电脑端选择共享屏幕，或拒绝本次请求":phase==="reconnecting"?"连接恢复后可重新开始操控":"文件和设备状态可独立使用");
    by("rdView").dataset.focus=String(!!(armed&&surface.focused()));
    const opts=has("screen.view")?(session?.monitors||device.monitors||[]):[],select=by("rdMonitor");
    const optHTML=opts.map((m,i)=>'<option value="'+esc(m.id)+'">'+esc(m.name||"显示器 "+(i+1))+'</option>').join("");
    if(select.innerHTML!==optHTML)select.innerHTML=optHTML;
    if(surface.monitor)select.value=surface.monitor.id;select.disabled=!connected||monitorBusy||opts.length<2;
    const m=surface.monitor;by("rdResolution").textContent=m?m.width+" × "+m.height:"";
    for(const id of ["rdRight","rdDrag","rdShowKeys"])by(id).disabled=!armed||!inputOK();
    for(const b of root.querySelectorAll("[data-combo]"))b.disabled=!armed||!inputOK()||(device.source==="windows-window"&&b.dataset.combo.includes("Alt"));
    by("rdDrag").textContent=surface.dragLock?"松开鼠标":"锁定拖动";
    by("rdScale").disabled=by("rdPlus").disabled=by("rdMinus").disabled=!connected;
    by("rdScale").value=surface.actual?"actual":"fit";by("rdGesture").value=surface.gesture;
  }
  async function changeMonitor(){
    const s=session;if(!s||monitorBusy)return;
    const seq=++monitorSeq,key=by("rdMonitor").value;monitorBusy=true;surface.release();paintDesktop();
    try{const monitor=await s.selectMonitor(key);
      if(seq===monitorSeq&&s===session)surface.setMonitor(monitor);
    }catch(err){if(seq===monitorSeq)notice(err.message);}
    finally{if(seq===monitorSeq){monitorBusy=false;paintDesktop();}}
  }
  function enterImmersive(){
    if(full||!device)return;
    savedLayout={tab,side,sideOpen};full=true;fold=false;tab="desktop";sideOpen=false;
    section.classList.add("rd-immersive");document.body.classList.add("rd-immersing");layout();
  }
  function exitImmersive(){
    if(!full)return;
    if(document.fullscreenElement===section)document.exitFullscreen()?.catch(()=>{});
    section.classList.remove("rd-immersive");document.body.classList.remove("rd-immersing");full=false;fold=false;
    if(savedLayout)({tab,side,sideOpen}=savedLayout);savedLayout=null;layout();
  }
  function bind(){
    by("rdRefresh").onclick=refreshDevices;by("rdBack").onclick=showList;by("rdDemoSwitch").onclick=()=>setProvider(!demo);
    by("rdImm").onclick=enterImmersive;by("rdExit").onclick=exitImmersive;
    by("rdWakeBar").onclick=by("rdFoldDesk").onclick=()=>{fold=!fold;layout();};
    by("rdPanel").onclick=()=>{if(sideOpen)pane("desktop");else pane(side);};
    by("rdCloseSide").onclick=()=>pane("desktop");
    by("rdControl").onclick=()=>{if(surface.armed)surface.arm(false);else startDesktop(true);};
    by("rdPreview").onclick=()=>startDesktop(false);by("rdStop").onclick=stopDesktop;
    by("rdMonitor").onchange=changeMonitor;
    by("rdShowKeys").onclick=()=>surface.focus(true);by("rdHideKeys").onclick=()=>surface.closeKeyboard();
    by("rdRight").onclick=()=>{by("rdOptions").open=false;surface.focus(false);surface.click(2);};
    by("rdDrag").onclick=()=>{const held=surface.dragLock;by("rdOptions").open=false;surface.focus(false);surface.dragLock=!held;surface.pointer(held?"up":"down",0,surface.cursor);paintDesktop();};
    by("rdGesture").onchange=e=>surface.setGesture(e.target.value);
    by("rdScale").onchange=e=>{surface.fit();surface.actual=e.target.value==="actual";surface.layout();};
    by("rdMinus").onclick=()=>surface.magnify(1/1.3);by("rdPlus").onclick=()=>surface.magnify(1.3);
    by("rdSystemFull").disabled=!section.requestFullscreen||document.fullscreenEnabled===false;
    by("rdSystemFull").onclick=()=>{by("rdOptions").open=false;enterImmersive();section.requestFullscreen?.().catch(()=>notice("已使用页内沉浸模式"));};
    let nativeFull=false;document.addEventListener("fullscreenchange",()=>{if(nativeFull&&!document.fullscreenElement)exitImmersive();nativeFull=document.fullscreenElement===section;});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&full&&!e.isComposing){exitImmersive();}});
    let resizeFrame=0;
    const queueLayout=()=>{if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;layout();});};
    new ResizeObserver(queueLayout).observe(root);window.addEventListener("resize",queueLayout);
    by("rdSearch").oninput=paintEntries;by("rdFilesRefresh").onclick=()=>loadDirectory(wantDirectory);
    by("rdUpload").onclick=()=>{pickTarget=uploadTarget();if(pickTarget)by("rdPicker").click();};
    by("rdPicker").onchange=e=>{stageFiles(e.target.files,pickTarget);pickTarget=null;e.target.value="";};
    by("rdCloud").onclick=()=>host.openCloud();
    by("rdStatusRefresh").onclick=loadStatus;by("rdDisconnect").onclick=()=>{if(demo)engine.reconnectDemo();};
    root.addEventListener("click",e=>{
      const b=e.target.closest("button");if(!b||b.disabled)return;
      if(b.dataset.deviceStatus){selectDevice(b.dataset.deviceStatus,"status");return;}
      if(b.dataset.device){selectDevice(b.dataset.device);return;}
      if(b.dataset.pane){pane(b.dataset.pane);return;}
      if(b.dataset.dir){loadDirectory(b.dataset.dir);return;}
      if(b.hasAttribute("data-dir-retry")){loadDirectory(wantDirectory);return;}
      if(b.dataset.entry&&dir){
        const entry=dir.entries.find(f=>f.id===b.dataset.entry);if(!entry)return;
        if(entry.kind==="directory")loadDirectory(entry.id);else startTask("download",{entry,directoryId:dir.id,path:dir.path});return;
      }
      if(b.hasAttribute("data-discard")){staged=null;paintStage();return;}
      if(b.hasAttribute("data-send")&&staged){
        const send=staged;staged=null;paintStage();
        for(const file of send.files)startTask("upload",{file,directoryId:send.directoryId,path:send.path});return;
      }
      if(b.dataset.combo){by("rdOptions").open=false;surface.combo(b.dataset.combo.split(","));return;}
      if(b.dataset.job){
        const t=tasks.find(t=>t.key===Number(b.closest("[data-task]").dataset.task));
        if(!t||t.deviceId!==device?.id)return;
        if(b.dataset.job==="pause")interruptTask(t);else if(b.dataset.job==="cancel")cancelTask(t);
        else if(t.state==="paused"&&available(t.direction==="upload"?"files.write":"files.read"))runTask(t);
      }
    });
    document.addEventListener("pointerdown",e=>{
      const options=by("rdOptions");if(options.open&&!options.contains(e.target))options.open=false;
    });
    window.addEventListener("storage",e=>{if((e.key==="zq_class_identity"||e.key===null)&&identity&&!alive())reset();});
    window.addEventListener("pagehide",reset);
  }
  function leave(){
    if(!active)return;active=false;if(browserHost?.active)browserHost.stop();clearInterval(tick);tick=0;exitImmersive();stopDesktop();
  }
  function reset(){
    if(!mounted)return;
    leave();++providerEpoch;++invSeq;clearSelected();discardTasks();unwatch?.();unwatch=null;
    engine?.dispose?.();engine=null;browserHost=null;by("rdHost").hidden=true;identity=null;inventory=[];samples.clear();demo=false;
    by("rdWork").hidden=true;by("rdList").hidden=true;by("rdPicker").value="";
    for(const id of ["rdDevices","rdName","rdOnline","rdPath","rdCrumbs","rdEntries","rdStats","rdStaging","rdTasks","rdResolution","rdSampleState","rdMonitor","rdFoldIdentity"])by(id).replaceChildren();
  }
  function enter(context){
    const user=context.identity();if(!user)return;
    if(!mounted)markup();host=context;
    const sameAccount=identity&&identity.sid===user.sid&&identity.token===user.token;
    if(!sameAccount){reset();identity={sid:user.sid,token:user.token};setProvider(false);}
    if(active){layout();return;}active=true;
    if(sameAccount)refreshDevices();
    tick=setInterval(()=>{if(!alive()){reset();return;}if(!document.hidden){refreshDevices();if(device&&side==="status"&&available("status.read"))loadStatus();}},15000);
    if(!device)showList();else paintDevice();
  }
  window.CTRemote={enter,leave,reset};
})();
