/* Local-only remote-control fixture. All files, samples and desktop pixels belong to this tab. */
(function () {
  "use strict";
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const grants = ["status.read", "screen.view", "input.send", "files.list", "files.read", "files.write"];
  const monitors = [
    {id:"main", name:"主显示器", width:1920, height:1080, scale:1.25},
    {id:"side", name:"副显示器", width:1280, height:1024, scale:1.5}
  ];
  const opening = "本周已完成课堂资料归档及教室设备检查。";
  const paragraphs = ["整理本周进展，确认下周的工作安排。", "01　已完成事项", opening,
    "已将会议记录与本周排期归入共享工作目录。", "02　下周安排", "周三前核对资料清单，周五汇总各组反馈。"];
  const abort = signal => { if (signal.aborted) throw new DOMException("任务已取消","AbortError"); };
  function file(id, name, text) {
    return {id, name, kind:"file", blob:new Blob([text],{type:"text/plain;charset=utf-8"})};
  }
  function drawDesktop(canvas, monitor, doc, caret, pointer, menu, selected, range, scroll) {
    const c = canvas.getContext("2d");
    if (canvas.width!==monitor.width || canvas.height!==monitor.height) {
      canvas.width=monitor.width; canvas.height=monitor.height;
    }
    const W=canvas.width, H=canvas.height, k=Math.min(W/1440,H/810);
    c.setTransform(k,0,0,k,0,0);
    const w=W/k,h=H/k,x=(w-1090)/2,y=(h-666)/2-10;
    const font = (size,weight=400) => (weight+" "+size+"px 'Microsoft YaHei', system-ui, sans-serif");
    function area(x,y,w,h,color,r=0) {
      c.fillStyle=color; c.beginPath(); c.roundRect(x,y,w,h,r); c.fill();
    }
    function txt(text,x,y,size,color="#283b37",weight=400) {
      c.fillStyle=color;c.font=font(size,weight);c.fillText(text,x,y);
    }
    function stroke(x1,y1,x2,y2,color) {
      c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
    }
    const bg=c.createLinearGradient(0,0,w,h);
    bg.addColorStop(0,"#1a4647");bg.addColorStop(.55,"#275c5b");bg.addColorStop(1,"#628b72");
    area(0,0,w,h,bg);
    c.save();c.strokeStyle="rgba(189,224,191,.20)";c.lineWidth=1.3;
    for(let i=-22;i<38;i++){
      c.beginPath();c.moveTo(-120,i*18);
      c.bezierCurveTo(w*.22,i*18-135,w*.12,h*.73+i*13,w*.57,h*.79+i*13);
      c.bezierCurveTo(w*.82,h*.79+i*13,w*.74,h*.34+i*16,w+100,h*.28+i*18);c.stroke();
    }
    c.restore();
    c.save();c.shadowColor="rgba(6,32,30,.36)";c.shadowBlur=35;c.shadowOffsetY=13;
    area(x,y,1090,666,"#f6f7f4",12);c.restore();
    area(x,y,1090,52,"#eaf1ed",[12,12,0,0]);area(x+20,y+13,26,26,"#2d7762",5);
    txt("W",x+24,y+32,15,"white",700);txt("周工作简报.txt",x+57,y+32,18,"#29463b",600);
    txt("文档编辑器",x+235,y+32,15,"#61766c");txt("—      □      ×",x+970,y+32,17,"#547166");
    area(x,y+52,1090,48,"#fbfcfa");
    ["文件","开始","插入","布局","审阅"].forEach((s,i)=>txt(s,x+24+i*77,y+83,16,i===1?"#25745b":"#56655c",i===1?700:400));
    area(x+100,y+94,33,3,"#38846c",2);
    const pageX=x+133,pageY=y+116,pageW=824,bodyX=pageX+62;
    c.save();c.beginPath();c.rect(x,y+101,1090,527);c.clip();
    area(x,y+101,1090,527,"#e5ebe6");c.translate(0,-scroll);
    area(pageX,pageY,pageW,670,"#fffef9",2);
    area(bodyX,pageY+42,38,4,"#46816b",2);
    txt("办公记录  /  本周工作",bodyX,pageY+76,16,"#618075",600);
    txt(monitor.id==="main"?"周工作简报":"下周工作计划",bodyX,pageY+143,53,"#203f35",700);
    stroke(bodyX,pageY+169,pageX+pageW-62,pageY+169,"#d9e1d9");
    const layout=[];
    let lineY=pageY+209;
    const lines=doc.split("\n");let start=0;
    for(let i=0;i<lines.length;i++){
      const heading=/^0[12]　/.test(lines[i]);
      const size=heading?24:19,weight=heading?650:400;
      c.font=font(size,weight);
      let fragment="", offset=start;
      function line() {
        const width=c.measureText(fragment).width;
        if(selected)area(bodyX,lineY-size,Math.max(width,2),size+5,"#c0dfd3");
        else if(range&&range[1]>offset&&range[0]<offset+fragment.length){
          const a=c.measureText(fragment.slice(0,Math.max(0,range[0]-offset))).width;
          const b=c.measureText(fragment.slice(0,Math.min(fragment.length,range[1]-offset))).width;
          area(bodyX+a,lineY-size,Math.max(1,b-a),size+5,"#c0dfd3");
        }
        txt(fragment,bodyX,lineY,size,heading?"#2f6855":"#43594c",weight);
        layout.push({text:fragment,offset,x:bodyX,y:lineY,size,weight});
        if(!selected&&caret>=offset&&caret<=offset+fragment.length){
          const cx=bodyX+c.measureText(fragment.slice(0,caret-offset)).width;
          area(cx,lineY-size,2,size+4,"#27765c");
        }
        offset+=fragment.length;lineY+=heading?45:37;fragment="";
      }
      for(const ch of lines[i]){
        if(fragment && c.measureText(fragment+ch).width>pageW-124)line();
        fragment+=ch;
      }
      line();start+=lines[i].length+1;
    }
    c.restore();
    area(x,y+627,1090,39,"#f3f5ef",[0,0,12,12]);
    txt("1 页",x+21,y+652,14,"#607469");txt("中文（简体）",x+83,y+652,14,"#607469");
    txt("100 %",x+1008,y+652,14,"#607469");
    area(0,h-44,w,44,"rgba(19,53,51,.9)");
    for(let i=0;i<4;i++)area(w/2-61+i%2*9,h-29+Math.floor(i/2)*9,7,7,"#c6e2d0");
    area(w/2-23,h-31,22,16,"#c79a5c",3);area(w/2+22,h-33,19,21,"#6ea68b",3);
    txt("W",w/2+25,h-18,12,"white",700);txt("简",w-72,h-15,15,"#deebe1");
    const px=pointer.x*w,py=pointer.y*h;
    if(menu){
      const mx=Math.min(menu.x*w,w-160),my=Math.min(menu.y*h,h-91);
      area(mx,my,148,74,"#fffcf5",6);txt("全选",mx+18,my+28,17);txt("关闭菜单",mx+18,my+55,15,"#687c70");
    }
    c.fillStyle="#f9fff9";c.strokeStyle="#275646";c.lineWidth=2;c.beginPath();
    c.moveTo(px,py);c.lineTo(px+5,py+24);c.lineTo(px+11,py+17);c.lineTo(px+21,py+16);c.closePath();c.fill();c.stroke();
    return {w,h,layout,scroll,font,ctx:c};
  }
  function create(owner) {
    const changed=new Set(), transfers=new Map();
    const now=Date.now(), folders=new Map(), docs=new Map();
    let online=true, closed=false, timer=0, activeSession=null, sequence=10;
    const initial=paragraphs.join("\n");
    function folder(id,name,parent,items){folders.set(id,{id,name,parent,items});}
    folder("office","办公文件",null,[
      {id:"meetings",kind:"directory",name:"会议资料"},{id:"archive",kind:"directory",name:"已归档"},
      file("report","周工作简报.txt",initial),file("schedule","本周排期.csv","日期,事项\n周三,核对资料\n周五,汇总反馈\n"),
      file("notes","交接说明.md","# 交接说明\n本目录按周保存工作记录。\n")
    ]);
    folder("meetings","会议资料","office",[file("minutes","会议记录.txt","会议记录\n1. 核对设备\n2. 整理资料")]);
    folder("archive","已归档","office",[]);
    const make=(id,name,availability,permissions,ago) => ({id,name,accountSid:owner,
      availability,permissions,system:"Windows 11 专业版",lastSeen:ago,monitors});
    function devices(){
      return [make("demo-office","办公室电脑",online?"online":"offline",grants,online?Date.now():lastOnline),
        make("demo-laptop","随身笔记本","offline",grants,now-3*3600000),
        make("demo-view","会议室电脑","online",["status.read","screen.view"],Date.now()),
        make("demo-pending","待授权电脑","pending",[],null)];
    }
    let lastOnline=now;
    function allow(id,p,needsOnline=true){
      const d=devices().find(dev=>dev.id===id);
      if(closed||!d||!d.permissions.includes(p))throw Error("此操作尚未获授权");
      if(needsOnline&&d.availability!=="online")throw Error("设备离线");
      return d;
    }
    const emit=()=>changed.forEach(fn=>fn(devices()));
    function status(id){
      const d=allow(id,"status.read",false);
      return {sampledAt:d.lastSeen,cpuPercent:18,memoryUsedBytes:6.4*2**30,memoryTotalBytes:16*2**30,
        diskFreeBytes:186*2**30,network:"以太网 · 1 Gbps"};
    }
    function directory(id,key) {
      allow(id,"files.list");
      const dir=folders.get(key||"office");if(!dir)throw Error("目录未获授权");
      const crumbs=[];let parent=dir;
      while(parent){crumbs.unshift({id:parent.id,name:parent.name});parent=folders.get(parent.parent);}
      return {id:dir.id,breadcrumbs:crumbs,path:"D:\\"+crumbs.map(c=>c.name).join("\\"),
        entries:dir.items.map(({id,name,kind,blob})=>({id,name,kind,size:blob?.size}))};
    }
    function openDesktop(id,{onState,onCaret}){
      const device=allow(id,"screen.view");
      let monitor=device.monitors[0],doc=docs.get(id)||initial,caret=doc.length,selected=false,scroll=0,menu=false;
      let pointer={x:.64,y:.64},anchor=null,canvas=null,layout=null,ended=false,down=new Set();
      function draw(){
        if(!canvas)return;
        layout=drawDesktop(canvas,monitor,doc,caret,pointer,menu,selected,range,scroll);
        const l=layout.layout.find(row=>caret>=row.offset&&caret<=row.offset+row.text.length);
        if(l&&onCaret){
          layout.ctx.font=layout.font(l.size,l.weight);
          onCaret({monitorId:monitor.id,x:(l.x+layout.ctx.measureText(l.text.slice(0,caret-l.offset)).width)/layout.w,
            y:(l.y-scroll)/layout.h});
        }
      }
      function hit(){
        if(!layout)return caret;
        const x=pointer.x*layout.w,y=pointer.y*layout.h+scroll;
        const row=layout.layout.reduce((a,l)=>Math.abs(l.y-y)<Math.abs(a.y-y)?l:a);
        layout.ctx.font=layout.font(row.size,row.weight);
        let i=0;
        while(i<row.text.length&&layout.ctx.measureText(row.text.slice(0,i+1)).width<x-row.x)i++;
        return row.offset+i;
      }
      let range=null;
      function insert(text){
        const [s,e]=selected?[0,doc.length]:(range||[caret,caret]);
        doc=doc.slice(0,s)+text+doc.slice(e);caret=s+text.length;range=null;selected=false;docs.set(id,doc);
        if(id==="demo-office"){const f=folders.get("office").items.find(f=>f.id==="report");f.blob=new Blob([doc],{type:"text/plain;charset=utf-8"});}
      }
      const session={
        monitors:device.monitors, monitor,
        attach(host){canvas=document.createElement("canvas");canvas.setAttribute("aria-label","演示电脑中的文档编辑器");host.replaceChildren(canvas);draw();},
        selectMonitor(key){monitor=monitors.find(m=>m.id===key)||monitor;session.monitor=monitor;draw();return monitor;},
        input(evt){
          if(evt.type==="release"){down.clear();anchor=null;return;}
          allow(id,"input.send");if(ended||evt.monitorId!==monitor.id)return;
          if(evt.type==="pointer"){
            pointer={x:evt.x,y:evt.y};
            if(evt.action==="down"&&evt.button===2)menu={...pointer};
            if(evt.action==="down"&&evt.button===0){
              if(menu){
                const mx=Math.min(menu.x*layout.w,layout.w-160),my=Math.min(menu.y*layout.h,layout.h-91);
                const px=pointer.x*layout.w,py=pointer.y*layout.h;
                if(px>=mx&&px<=mx+148&&py>=my&&py<=my+38){selected=true;range=null;}
                menu=false;
              }else{range=null;selected=false;caret=hit();anchor=caret;}
            }
            if(evt.action==="move"&&anchor!==null){caret=hit();range=[Math.min(anchor,caret),Math.max(anchor,caret)];}
            if(evt.action==="up")anchor=null;
          }else if(evt.type==="wheel"){scroll=Math.max(0,Math.min(Math.max(160,doc.length*3),scroll+evt.dy*.5));}
          else if(evt.type==="text")insert(evt.text);
          else if(evt.type==="key"){
            if(evt.action==="up")down.delete(evt.code);
            else {
              down.add(evt.code);
              if((down.has("ControlLeft")||down.has("ControlRight")||down.has("MetaLeft"))&&evt.code==="KeyA")selected=true;
              else if(evt.code==="Backspace"){if(!selected&&!range)range=[Math.max(0,caret-1),caret];insert("");}
              else if(evt.code==="Delete"){if(!selected&&!range)range=[caret,Math.min(doc.length,caret+1)];insert("");}
              else if(evt.code==="Enter")insert("\n");
              else if(evt.code==="Tab")insert("    ");
              else if(evt.code==="End"||evt.code==="Home"){
                const next=doc.indexOf("\n",caret);
                caret=evt.code==="End"?(next<0?doc.length:next):doc.lastIndexOf("\n",Math.max(-1,caret-1))+1;
                selected=false;range=null;
              }
              else if(evt.code==="ArrowLeft"||evt.code==="ArrowRight"){selected=false;range=null;caret=Math.max(0,Math.min(doc.length,caret+(evt.code==="ArrowLeft"?-1:1)));}
            }
          }
          draw();
        },
        notify(state){if(!ended)onState(state);},
        close(){ended=true;down.clear();canvas=null;if(activeSession===session)activeSession=null;}
      };
      activeSession=session;return session;
    }
    function beginTransfer(req){
      const upload=req.direction==="upload";
      allow(req.deviceId,upload?"files.write":"files.read");abort(req.signal);
      const dir=folders.get(req.directoryId);
      if(!dir)throw Error("目录未获授权");
      const source=upload?req.file:dir.items.find(f=>f.id===req.entryId)?.blob;
      if(!source)throw Error("文件已不存在");
      if(upload&&dir.items.some(f=>f.name===req.name))throw Error("目标目录已有同名文件");
      const task={id:"demo-transfer-"+(++sequence),size:source.size,offset:0,resumable:true};
      transfers.set(task.id,{task,source,dir,upload,req});return {...task};
    }
    async function runTransfer(id,{signal,onProgress}){
      const rec=transfers.get(id);if(!rec)throw Error("任务已失效");
      const {task,source,dir,upload,req}=rec;
      const step=Math.max(1,Math.min(512*1024,Math.ceil(source.size/24)));
      onProgress(task.offset,task.size);
      while(task.offset<task.size){
        await wait(115);abort(signal);allow(req.deviceId,upload?"files.write":"files.read");
        task.offset=Math.min(source.size,task.offset+step);onProgress(task.offset,task.size);
      }
      abort(signal);allow(req.deviceId,upload?"files.write":"files.read");
      if(upload){
        if(dir.items.some(f=>f.name===req.name))throw Error("目标目录已有同名文件");
        dir.items.push({id:"uploaded-"+(++sequence),kind:"file",name:req.name,blob:source});
      }
      transfers.delete(id);return upload?{}:{blob:source};
    }
    return {
      listDevices:async()=>devices(),subscribeDevices(fn){changed.add(fn);return ()=>changed.delete(fn);},
      getStatus:async id=>status(id),listDirectory:async(id,dir)=>directory(id,dir),
      openDesktop:async(id,opt)=>{await wait(160);abort(opt.signal);return openDesktop(id,opt);},
      beginTransfer:async req=>beginTransfer(req),runTransfer,
      cancelTransfer:async id=>{transfers.delete(id);},
      reconnectDemo(){
        if(!online)return;lastOnline=Date.now();online=false;activeSession?.notify("reconnecting");emit();
        timer=setTimeout(()=>{online=true;emit();activeSession?.notify("connected");},3500);
      },
      dispose(){closed=true;clearTimeout(timer);activeSession?.close();changed.clear();transfers.clear();folders.clear();docs.clear();}
    };
  }
  window.CTRemoteDemo={create};
})();
