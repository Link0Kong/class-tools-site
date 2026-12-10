/* A single desktop surface is retained across all workbench layouts. */
(function () {
  "use strict";
  const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
  class DesktopSurface {
    constructor(root,{canInput,changed,failed}) {
      this.root=root;this.canInput=canInput;this.changed=changed;this.failed=failed;
      this.view=root.querySelector("#rdView");this.frame=root.querySelector("#rdFrame");
      this.keyboard=root.querySelector("#rdKeys");this.ime=root.querySelector("#rdIME");
      this.pointers=new Map();this.pressed=new Set();this.buttons=new Set();
      this.cursor={x:.5,y:.5};this.gesture="direct";this.fit();this.armed=false;
      this.bind();
      let resizeFrame=0;
      this.observer=new ResizeObserver(()=>{
        if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;this.layout();this.revealCaret();});
      });
      this.observer.observe(this.view);
    }
    fit(){this.actual=false;this.zoom=1;this.panX=0;this.panY=0;this.layout();}
    layout(){
      if(!this.monitor||!this.view.clientWidth||!this.view.clientHeight)return;
      const vw=this.view.clientWidth,vh=this.view.clientHeight;
      const scale=this.actual?1:Math.min(vw/this.monitor.width,vh/this.monitor.height);
      const w=this.monitor.width*scale*this.zoom,h=this.monitor.height*scale*this.zoom;
      this.panX=clamp(this.panX,-Math.max(0,(w-vw)/2),Math.max(0,(w-vw)/2));
      this.panY=clamp(this.panY,-Math.max(0,(h-vh)/2),Math.max(0,(h-vh)/2));
      Object.assign(this.frame.style,{width:w+"px",height:h+"px",left:((vw-w)/2+this.panX)+"px",top:((vh-h)/2+this.panY)+"px"});
      this.root.querySelector("#rdZoomRead").textContent=this.actual?"原始大小":(this.zoom===1?"适配窗口":Math.round(this.zoom*100)+"%");
    }
    point(cx,cy,clipped=false){
      const r=this.frame.getBoundingClientRect();
      if(!r.width||!r.height)return null;
      const x=(cx-r.left)/r.width,y=(cy-r.top)/r.height;
      if(!clipped&&(x<0||x>=1||y<0||y>=1))return null;
      return {x:clamp(x,0,1),y:clamp(y,0,1)};
    }
    magnify(ratio,cx,cy){
      if(!this.monitor)return;
      const v=this.view.getBoundingClientRect();cx=cx??v.left+v.width/2;cy=cy??v.top+v.height/2;
      const p=this.point(cx,cy,true);
      this.zoom=clamp(this.zoom*ratio,.5,6);this.layout();
      if(p){const f=this.frame.getBoundingClientRect();this.panX+=cx-f.left-f.width*p.x;this.panY+=cy-f.top-f.height*p.y;this.layout();}
    }
    setMonitor(monitor){
      if(!(monitor?.width>0&&monitor?.height>0))throw Error("显示器未提供有效的画面尺寸");
      this.release();this.monitor=monitor;this.caret=null;this.cursor={x:.5,y:.5};this.fit();
    }
    attach(session){
      this.detach();this.session=session;this.setMonitor(session.monitor);
      if(session.stream){
        const video=document.createElement("video");video.autoplay=true;video.muted=true;video.playsInline=true;
        if(session.frameGeometry)video.addEventListener("resize",()=>{
          if(this.session!==session||!video.videoWidth||!video.videoHeight)return;
          if(this.monitor.width===video.videoWidth&&this.monitor.height===video.videoHeight)return;
          this.monitor={...this.monitor,width:video.videoWidth,height:video.videoHeight};this.layout();this.changed();
        });
        video.srcObject=session.stream;this.frame.replaceChildren(video);
      }else session.attach(this.frame);
      this.layout();
    }
    detach(){
      this.arm(false);this.session=null;this.monitor=null;this.caret=null;
      const video=this.frame.querySelector("video");if(video){video.pause();video.srcObject=null;}
      this.frame.replaceChildren();this.fit();
    }
    inside(el){return el===this.view||el===this.ime;}
    focused(){return this.inside(document.activeElement);}
    ready(){return !!(this.armed&&this.session&&this.focused()&&this.canInput()&&!document.hidden);}
    send(event){
      if(!this.ready())return false;
      try{this.session.input({...event,monitorId:this.monitor.id});return true;}
      catch(err){this.failed(err);return false;}
    }
    release(){
      clearTimeout(this.hold);this.hold=0;this.multi=null;this.dragLock=false;
      this.pointers.clear();this.pressed.clear();this.buttons.clear();
      this.composing=false;this.skipText=null;this.ime.value="";
      if(this.session){try{this.session.input({type:"release",monitorId:this.monitor?.id});}catch(_){}}
    }
    arm(value,takeFocus=true){
      this.release();if(this.armed&&!value)this.session?.dropControl?.();this.armed=!!value;
      if(!value){this.keyboard.hidden=true;if(this.focused())document.activeElement.blur();}
      else if(takeFocus)this.focus(false);
      this.changed();
    }
    focus(soft){
      if(!this.armed||!this.canInput())return;
      if(soft)this.keyboard.hidden=false;
      const useIME=soft||!this.keyboard.hidden||!matchMedia("(pointer: coarse)").matches;
      (useIME?this.ime:this.view).focus({preventScroll:true});
      if(soft){this.keyboard.scrollIntoView({block:"nearest"});requestAnimationFrame(()=>this.revealCaret());}
      this.changed();
    }
    closeKeyboard(){this.keyboard.hidden=true;this.ime.blur();this.release();this.changed();}
    setGesture(value){this.release();this.gesture=value;this.changed();}
    revealCaret(){
      if(!this.caret||this.keyboard.hidden||!this.monitor||this.caret.monitorId!==this.monitor.id)return;
      const f=this.frame.getBoundingClientRect(),v=this.view.getBoundingClientRect();
      if(!f.width||!v.height)return;
      const viewport=window.visualViewport,sticky=document.getElementById("tabsBar");
      const top=Math.max(v.top,viewport?.offsetTop||0,sticky?.getBoundingClientRect().bottom||0)+12;
      const bottom=Math.min(v.bottom,(viewport?.offsetTop||0)+(viewport?.height||innerHeight))-10;
      if(bottom<=top)return;
      const px=f.left+this.caret.x*f.width,py=f.top+this.caret.y*f.height;
      this.panX+=clamp(px,v.left+12,v.right-12)-px;this.panY+=clamp(py,top,bottom)-py;this.layout();
    }
    pointer(action,button,pos){
      if(!pos||!this.ready())return;
      this.cursor=pos;
      if(action==="down")this.buttons.add(button);
      if(action==="up")this.buttons.delete(button);
      this.send({type:"pointer",action,button,...pos});
    }
    click(button=0){this.pointer("down",button,this.cursor);this.pointer("up",button,this.cursor);}
    combo(codes){
      this.focus(false);if(!this.ready())return;
      codes.forEach(code=>this.send({type:"key",action:"down",code}));
      codes.slice().reverse().forEach(code=>this.send({type:"key",action:"up",code}));
    }
    begin(e){
      if(!this.session||!this.monitor)return;
      const pos=this.point(e.clientX,e.clientY);
      if(!pos&&this.pointers.size===0)return;
      e.preventDefault();if(this.armed)this.focus(false);
      this.view.setPointerCapture(e.pointerId);
      const p={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,pos,button:e.button,moved:false};
      this.pointers.set(e.pointerId,p);
      if(this.pointers.size>=2){
        clearTimeout(this.hold);
        for(const b of Array.from(this.buttons))this.pointer("up",b,this.cursor);
        this.multi=this.pair();return;
      }
      if(e.pointerType!=="touch"){
        if(this.gesture!=="pan"&&this.armed)this.pointer("down",e.button,pos);
        return;
      }
      if(!this.ready()||this.gesture==="pan")return;
      if(this.gesture==="direct")this.cursor=pos;
      this.hold=setTimeout(()=>{if(!p.moved&&this.pointers.size===1&&this.ready()){this.click(2);p.held=true;}},560);
    }
    pair(){
      const [a,b]=this.pointers.values();
      return {cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
    }
    move(e){
      if(!this.session)return;
      const p=this.pointers.get(e.pointerId);
      if(!p){if(e.pointerType!=="touch"&&this.ready()&&this.gesture!=="pan")this.pointer("move",0,this.point(e.clientX,e.clientY));return;}
      const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
      if(Math.hypot(p.x-p.startX,p.y-p.startY)>5){p.moved=true;clearTimeout(this.hold);}
      if(this.pointers.size>=2){
        const m=this.pair(),prev=this.multi||m;
        if(Math.abs(m.d-prev.d)>1)this.magnify(m.d/prev.d,m.cx,m.cy);
        if(this.ready()&&this.gesture!=="pan")this.send({type:"wheel",dx:prev.cx-m.cx,dy:prev.cy-m.cy,...this.cursor});
        else {this.panX+=m.cx-prev.cx;this.panY+=m.cy-prev.cy;this.layout();}
        this.multi=m;return;
      }
      if(p.multi||p.held)return;
      if(this.gesture==="pan"||!this.armed){this.panX+=dx;this.panY+=dy;this.layout();return;}
      if(!this.ready())return;
      if(e.pointerType==="touch"&&this.gesture==="trackpad"){
        const f=this.frame.getBoundingClientRect();
        this.pointer("move",0,{x:clamp(this.cursor.x+dx/Math.min(f.width,this.view.clientWidth)*1.25,0,1),
          y:clamp(this.cursor.y+dy/Math.min(f.height,this.view.clientHeight)*1.25,0,1)});return;
      }
      if(e.pointerType==="touch"&&!p.moved)return;
      if(e.pointerType==="touch"&&!this.buttons.has(0))this.pointer("down",0,p.pos);
      this.pointer("move",Math.max(0,e.button),this.point(e.clientX,e.clientY,true));
    }
    end(e){
      const p=this.pointers.get(e.pointerId);if(!p)return;
      clearTimeout(this.hold);this.pointers.delete(e.pointerId);
      if(this.multi){for(const other of this.pointers.values())other.multi=true;this.multi=null;return;}
      if(p.multi||p.held||this.gesture==="pan")return;
      if(e.pointerType==="touch"){
        if(this.buttons.has(0)&&!this.dragLock)this.pointer("up",0,this.cursor);
        else if(!p.moved&&!this.dragLock&&this.ready())this.click();
      }else if(this.buttons.has(e.button))this.pointer("up",e.button,this.point(e.clientX,e.clientY,true));
    }
    bind(){
      const v=this.view,ime=this.ime,view=this;
      v.addEventListener("pointerdown",e=>this.begin(e));v.addEventListener("pointermove",e=>this.move(e));
      v.addEventListener("pointerup",e=>this.end(e));
      for(const name of ["pointercancel","lostpointercapture"])v.addEventListener(name,e=>{if(this.pointers.has(e.pointerId))this.release();});
      v.addEventListener("contextmenu",e=>{if(this.session)e.preventDefault();});
      v.addEventListener("wheel",e=>{
        if(!this.session)return;
        if(e.ctrlKey){e.preventDefault();this.magnify(e.deltaY<0?1.12:1/1.12,e.clientX,e.clientY);return;}
        const pos=this.point(e.clientX,e.clientY);
        if(this.ready()&&pos){e.preventDefault();const unit=e.deltaMode===1?16:e.deltaMode===2?v.clientHeight:1;
          this.send({type:"wheel",dx:e.deltaX*unit,dy:e.deltaY*unit,...pos});}
      },{passive:false});
      for(const el of [v,ime]){
        el.addEventListener("focus",()=>this.changed());
        el.addEventListener("blur",e=>{if(!this.inside(e.relatedTarget)){this.release();this.changed();}});
        el.addEventListener("keydown",e=>{
          if(!this.ready())return;e.stopPropagation();
          if(e.isComposing||this.composing||e.keyCode===229||["Process","Dead","Unidentified"].includes(e.key))return;
          if(e.key==="Escape"){e.preventDefault();this.arm(false);return;}
          if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
            if(el===v){e.preventDefault();this.send({type:"text",text:e.key});}return;
          }
          if(e.key!=="Shift")e.preventDefault();
          this.pressed.add(e.code);this.send({type:"key",action:"down",code:e.code,repeat:e.repeat});
        });
        el.addEventListener("keyup",e=>{
          if(!this.ready())return;e.stopPropagation();if(!this.pressed.delete(e.code))return;
          e.preventDefault();this.send({type:"key",action:"up",code:e.code});
        });
      }
      ime.addEventListener("compositionstart",()=>{this.composing=true;this.skipText=null;});
      ime.addEventListener("compositionend",e=>{
        this.composing=false;const value=e.data??ime.value;
        if(value)this.send({type:"text",text:value});this.skipText=value;ime.value="";
        clearTimeout(this.imeTimer);this.imeTimer=setTimeout(()=>{this.skipText=null;},0);
      });
      ime.addEventListener("input",e=>{
        if(this.composing||e.isComposing)return;
        const text=ime.value||e.data||"";
        if(text&&!(this.skipText!==null&&text===this.skipText))this.send({type:"text",text});
        ime.value="";this.skipText=null;
      });
      ime.addEventListener("beforeinput",e=>{
        if(!this.ready()||this.composing||e.isComposing)return;
        const code={deleteContentBackward:"Backspace",deleteContentForward:"Delete",insertLineBreak:"Enter",insertParagraph:"Enter"}[e.inputType];
        if(code){e.preventDefault();this.send({type:"key",action:"down",code});this.send({type:"key",action:"up",code});}
      });
      document.addEventListener("pointerdown",e=>{
        if(view.armed&&!v.contains(e.target)&&e.target!==ime){view.release();if(view.focused())document.activeElement.blur();}
      },true);
      window.addEventListener("blur",()=>{this.release();if(this.focused())document.activeElement.blur();this.changed();});
      document.addEventListener("visibilitychange",()=>{if(document.hidden){this.arm(false);}});
      window.visualViewport?.addEventListener("resize",()=>{
        this.root.style.setProperty("--rd-visible",window.visualViewport.height+"px");
        if(!this.keyboard.hidden){this.keyboard.scrollIntoView({block:"nearest"});this.revealCaret();}
      });
    }
  }
  window.CTRemoteDesktop=DesktopSurface;
})();

;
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

;
/* Same-account signaling, scoped to the current page. Only SDP travels through /drop. */
(() => {
  "use strict";
  const aborted = () => new DOMException("操作已取消", "AbortError");
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  function signalClient(headers) {
    return async function signal(action, body = {}, signal) {
      const auth = headers();
      if (!auth["X-Device-Id"]) throw Object.assign(Error("请重新登录后打开工作台"), {status:401});
      const controller = new AbortController();
      const relay = () => controller.abort();
      if (signal?.aborted) throw aborted();
      signal?.addEventListener("abort", relay, {once:true});
      const timeout = setTimeout(relay, 9000);
      try {
        const response = await fetch("/drop/remote/" + action, {
          method:"POST", cache:"no-store", credentials:"same-origin", redirect:"error",
          keepalive:action === "stop" || action === "close",
          headers:{"Content-Type":"application/json", "X-Device-Id":auth["X-Device-Id"]},
          body:JSON.stringify(body), signal:controller.signal
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.ok) {
          const hint = response.status === 404 || response.ok ? "电脑共享服务尚未接入此站点" : "连接设备服务失败";
          throw Object.assign(Error(data.reason || hint), {status:response.status});
        }
        return data;
      } finally {
        clearTimeout(timeout);
        signal?.removeEventListener("abort", relay);
      }
    };
  }

  async function localSdp(pc, description, signal) {
    await pc.setLocalDescription(description);
    const until = Date.now() + 6500;
    while (pc.iceGatheringState !== "complete" && Date.now() < until) {
      if (signal.aborted || pc.signalingState === "closed") throw aborted();
      await sleep(60);
    }
    if (signal.aborted) throw aborted();
    return pc.localDescription.sdp;
  }

  // The caller owns this connection and can close it during any negotiation step.
  function dial(signalCall, device, kind, prepare) {
    const controller = new AbortController(), signal = controller.signal;
    let pc, ticket;
    function forget() {
      if (!ticket) return;
      const body = ticket;
      ticket = null;
      signalCall("close", body).catch(() => {});
    }
    function close() {
      controller.abort(); forget(); pc?.close();
    }
    async function connect() {
      try {
        if (!window.RTCPeerConnection) throw Error("此浏览器无法建立设备直连");
        const config = await signalCall("ice", {device}, signal);
        pc = new RTCPeerConnection({iceServers:config.iceServers});
        const resource = prepare(pc);
        const sdp = await localSdp(pc, await pc.createOffer(), signal);
        const reply = await signalCall("offer", {device, kind, sdp}, signal);
        ticket = {device, peer:reply.peer, key:reply.key};
        const end = Date.now() + 85000;
        for (;;) {
          if (signal.aborted) throw aborted();
          const answer = await signalCall("receive", ticket, signal);
          if (answer.state === "denied") throw Error(kind === "screen" ? "电脑端已拒绝本次预览" : "电脑端未接受文件连接");
          if (answer.state === "accepted") {
            await pc.setRemoteDescription({type:"answer", sdp:answer.sdp});
            break;
          }
          if (Date.now() >= end) throw Error("电脑端未在时限内响应");
          await sleep(550);
        }
        const deadline = Date.now() + 18000;
        while (pc.connectionState !== "connected" || !resource.ready()) {
          if (signal.aborted) throw aborted();
          if (pc.connectionState === "failed" || Date.now() >= deadline) throw Error("设备直连失败，请检查同一局域网或站点的中继配置");
          await sleep(65);
        }
        forget();
        return resource;
      } catch (error) {
        close();
        throw error;
      }
    }
    return {connect, close};
  }

  function rpc(channel, disconnected) {
    let seq = 0, closed = false;
    const requests = new Map();
    function finish(id, callback) {
      const req = requests.get(id);
      if (!req) return;
      requests.delete(id);
      clearTimeout(req.timer);
      callback(req);
    }
    function close() {
      if (closed) return;
      closed = true;
      for (const id of requests.keys()) finish(id, r => r.reject(Error("文件连接已断开")));
      disconnected();
    }
    channel.addEventListener("close", close);
    channel.addEventListener("error", close);
    channel.addEventListener("message", event => {
      try {
        const {id, result, error} = JSON.parse(event.data);
        finish(id, req => error ? req.reject(Error(error)) : req.resolve(result));
      } catch { close(); }
    });
    function call(op, args = {}) {
      if (closed || channel.readyState !== "open") return Promise.reject(Error("文件通道已关闭"));
      const id = ++seq;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => finish(id, r => r.reject(Object.assign(Error("电脑端响应超时，可在本次连接中重试"), {retryable:true}))), 20000);
        requests.set(id, {resolve, reject, timer});
        try { channel.send(JSON.stringify({id, op, args})); }
        catch (e) { finish(id, r => r.reject(e)); }
      });
    }
    return {call, close};
  }
  window.CTRemotePeer = {signalClient, dial, localSdp, rpc, aborted};
})();

;
/* The host resolves opaque IDs to handles explicitly given to this browser tab. */
(() => {
  "use strict";
  const LIMIT = 64 * 1024 * 1024, CHUNK = 11 * 1024, PAGE = 24;
  const rootID = "shared";
  const id = () => crypto.randomUUID();
  const encode = bytes => btoa(String.fromCharCode(...bytes));
  const decode = data => Uint8Array.from(atob(data), c => c.charCodeAt(0));
  const validName = name => typeof name === "string" && name.length > 0 && name.length <= 240 &&
    !/[<>:"/\\|?*\x00-\x1f]/.test(name) && !/[. ]$/.test(name) && !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(name);

  async function requireNew(parent, name) {
    try { await parent.getFileHandle(name); }
    catch (e) { if (e.name === "NotFoundError") return; if (e.name !== "TypeMismatchError") throw e; }
    throw Error("目标目录已有同名项目，请先更改文件名");
  }
  function share({directory, files, write, authorized}) {
    const root = {id:rootID, name:directory?.name || "已选文件", kind:"directory", handle:directory};
    const nodes = new Map([[root.id, root]]), names = new Map(), reserved = new Set();
    let reservedBytes = 0;
    function remember(parent, item, kind) {
      const lookup = parent.id + "/" + item.name;
      let key = names.get(lookup);
      if (!key) {
        if (nodes.size >= 8192) throw Error("本次共享的目录索引已满，请缩小共享范围");
        names.set(lookup, key = id());
      }
      const node = {id:key, parent, kind, name:item.name};
      if (item instanceof File) node.file = item; else node.handle = item;
      nodes.set(key, node);
      return node;
    }
    async function accessible(node, mode = "read") {
      if (!authorized()) throw Error("电脑端共享授权已结束");
      if (!node) throw Error("项目已失效，请刷新目录");
      if (directory) {
        if (directory.queryPermission && await directory.queryPermission({mode}) !== "granted")
          throw Error("电脑端目录授权已撤回，请重新选择目录");
        const path = node.id === rootID ? [] : await directory.resolve(node.handle);
        if (!path) throw Error("项目已移出共享目录");
        return [root.name, ...path];
      }
      return node === root ? [root.name] : [root.name, node.name];
    }
    const fileOf = node => node.file || node.handle.getFile();
    function serve(channel) {
      const tasks = new Map(), requests = new Map(), listings = new Map();
      let closed = false;
      function release(t) {
        if (!tasks.delete(t.id)) return;
        requests.delete(t.request);
        if (t.key) { reserved.delete(t.key); reservedBytes -= t.size; }
        t.parts = [];
      }
      async function directoryPage({directoryId, cursor}) {
        let pageKey = cursor, record;
        if (cursor) {
          record = listings.get(cursor);
          if (!record || record.parent.id !== directoryId) throw Error("目录已更新，请刷新");
        } else {
          const parent = nodes.get(directoryId || rootID);
          const path = await accessible(parent);
          if (parent.kind !== "directory") throw Error("目标并非目录");
          const rows = [];
          if (directory) {
            for await (const item of parent.handle.values()) {
              if (rows.length >= 4096) throw Error("目录超过 4096 项，请缩小共享范围");
              rows.push(remember(parent, item, item.kind));
            }
          } else {
            for (const file of files) rows.push(remember(root, file, "file"));
          }
          rows.sort((a,b) => (a.kind !== b.kind ? (a.kind === "directory" ? -1 : 1) : a.name.localeCompare(b.name, "zh-CN")));
          const breadcrumbs = [];
          for (let n = parent; n; n = n.parent) breadcrumbs.unshift({id:n.id, name:n.name});
          if (listings.size >= 8) listings.delete(listings.keys().next().value);
          pageKey = id();
          record = {parent, rows, path:path.join(" / "), breadcrumbs, offset:0};
          listings.set(pageKey, record);
        }
        await accessible(record.parent);
        const slice = record.rows.slice(record.offset, record.offset + PAGE);
        const entries = await Promise.all(slice.map(async n => {
          await accessible(n);
          return {id:n.id, name:n.name, kind:n.kind, size:n.kind === "file" ? (await fileOf(n)).size : 0};
        }));
        record.offset += entries.length;
        const next = record.offset < record.rows.length ? pageKey : null;
        if (!next) listings.delete(pageKey);
        return {id:record.parent.id, path:record.path, breadcrumbs:record.breadcrumbs, entries, next};
      }
      async function begin(a) {
        if (requests.has(a.request)) return requests.get(a.request);
        if (tasks.size >= 8 || typeof a.request !== "string" || a.request.length > 80) throw Error("文件任务过多");
        const parent = nodes.get(a.directoryId), upload = a.direction === "upload";
        if (!upload && a.direction !== "download") throw Error("传输方向无效");
        if (upload && !write) throw Error("电脑端只允许读取文件");
        if (!parent || parent.kind !== "directory") throw Error("目标目录无效");
        await accessible(parent, upload ? "readwrite" : "read");
        const t = {id:id(), parent, request:a.request, upload, offset:0, parts:[]};
        if (upload) {
          if (!validName(a.name) || !Number.isSafeInteger(a.size) || a.size < 0) throw Error("文件名或大小无效");
          t.name = a.name; t.size = a.size;
          if (a.size > LIMIT || reservedBytes + a.size > 2 * LIMIT) throw Error("单文件上限 64 MiB，同时接收上限 128 MiB");
          await requireNew(parent.handle, t.name);
          t.key = parent.id + "/" + t.name.normalize("NFC").toLowerCase();
          if (reserved.has(t.key)) throw Error("同名文件正在传输");
          reserved.add(t.key); reservedBytes += t.size;
        } else {
          const node = nodes.get(a.entryId);
          if (!node || node.kind !== "file" || node.parent.id !== parent.id) throw Error("未获授权读取这个文件");
          await accessible(node);
          t.node = node; t.file = await fileOf(node); t.size = t.file.size;
          if (t.size > LIMIT) throw Error("网页共享单文件上限为 64 MiB");
        }
        tasks.set(t.id, t);
        const result = {id:t.id, size:t.size, offset:0, resumable:true};
        requests.set(a.request, result);
        if (closed) { release(t); throw Error("文件连接已关闭"); }
        return result;
      }
      async function commit(t) {
        if (t.offset !== t.size) throw Error("文件尚未传完");
        const parent = t.parent.handle;
        await accessible(t.parent, "readwrite");
        await requireNew(parent, t.name);
        if (closed) throw Error("文件连接已关闭");
        const handle = await parent.getFileHandle(t.name, {create:true});
        let writer;
        try {
          if ((await handle.getFile()).size) throw Error("目标名称刚被占用");
          writer = await handle.createWritable({mode:"exclusive"});
          await writer.write(new Blob(t.parts));
          await accessible(t.parent, "readwrite");
          if (closed) throw Error("文件写入已取消");
          await writer.close();
        } catch (error) {
          if (writer) await writer.abort().catch(() => {});
          try {
            if (await handle.isSameEntry(await parent.getFileHandle(t.name)) && (await handle.getFile()).size === 0)
              await parent.removeEntry(t.name);
          } catch { /* Directory permission may have been withdrawn. */ }
          throw error;
        }
      }
      async function dispatch(op, a) {
        if (closed || !authorized()) throw Error("共享已停止");
        if (op === "dir") return directoryPage(a);
        if (op === "begin") return begin(a);
        const t = tasks.get(a.id);
        if (op === "cancel") { if (t) release(t); return {}; }
        if (!t) throw Error("文件任务已结束");
        if (op === "checkpoint") {
          if (t.upload) {
            await accessible(t.parent, "readwrite");
            await requireNew(t.parent.handle, t.name);
          } else {
            await accessible(t.node);
            const source = await fileOf(t.node);
            if (source.size !== t.size || source.lastModified !== t.file.lastModified)
              throw Error("源文件已变化，请重新下载");
          }
          return {offset:t.offset, size:t.size};
        }
        if (op === "finish") {
          try { if (t.upload) await commit(t); return {size:t.size}; }
          finally { release(t); }
        }
        const offset = a.offset, length = Math.min(CHUNK, t.size - offset);
        if (!Number.isSafeInteger(offset) || offset < 0 || offset % CHUNK || length <= 0) throw Error("文件偏移无效");
        if (op === "read" && !t.upload) {
          await accessible(t.node);
          const bytes = new Uint8Array(await t.file.slice(offset, offset+length).arrayBuffer());
          if (bytes.length !== length) throw Error("源文件在传输期间已改变");
          return {offset, data:encode(bytes)};
        }
        if (op === "write" && t.upload && offset === t.offset && typeof a.data === "string" && a.data.length <= Math.ceil(CHUNK/3)*4) {
          const chunk = decode(a.data);
          if (chunk.length !== length) throw Error("分片长度不符");
          t.parts.push(chunk); t.offset += length;
          return {offset:t.offset};
        }
        throw Error("文件请求无效");
      }
      let queue = Promise.resolve(), waiting = 0;
      channel.onmessage = event => {
        if (closed) return;
        if (typeof event.data !== "string" || event.data.length > 17000 || ++waiting > 96) { channel.close(); close(); return; }
        queue = queue.then(async () => {
          if (closed) return;
          const {id, op, args} = JSON.parse(event.data);
          let reply;
          try { reply = {id, result:await dispatch(op, args || {})}; }
          catch (e) { reply = {id, error:String(e.message).slice(0,200)}; }
          if (channel.readyState === "open") channel.send(JSON.stringify(reply));
        }).catch(() => { channel.close(); close(); }).finally(() => waiting--);
      };
      function close() {
        closed = true;
        for (const t of tasks.values()) release(t);
        listings.clear();
      }
      channel.addEventListener("close", close);
      return close;
    }
    return {serve};
  }
  window.CTRemoteFiles = {share, LIMIT, CHUNK, encode, decode};
})();

;
/* Attended browser host. System pickers run only inside the corresponding host gesture. */
(() => {
  "use strict";
  const network = () => navigator.connection?.effectiveType ? "浏览器估计 · " + navigator.connection.effectiveType.toUpperCase() : "";
  function mount(container, signal, changed, authenticated) {
    container.innerHTML = '<details class="rd-host-card"><summary><span><strong>共享这台电脑</strong><small>同账号设备可访问你选择的内容</small></span><span class="rd-host-state">设置共享</span></summary>' +
      '<div class="rd-host-body"><label>设备名称<input data-host-name maxlength="60" value="我的电脑" autocomplete="off"></label>' +
      '<fieldset><legend>共享文件</legend><div class="rd-host-choices"><button type="button" class="rd-btn" data-host-dir>选择文件夹</button>' +
      '<button type="button" class="rd-btn" data-host-pick>选择文件</button><input type="file" multiple hidden data-host-files></div>' +
      '<p data-host-path>尚未选择文件</p><label><input type="checkbox" data-host-write>允许向所选文件夹上传</label></fieldset>' +
      '<details data-host-windows><summary>关联 Windows 客户端的共享窗口</summary><label>本机 Windows 端显示的一次性关联码<input data-folder-code maxlength="22" autocomplete="off" spellcheck="false" placeholder="输入后选择文件夹或文件"></label></details>' +
      '<label><input type="checkbox" data-host-screen>允许请求屏幕预览，每次在这台电脑上确认</label>' +
      '<p class="rd-host-note">文件直接保存到所选目录，单个文件最多 64 MiB。保持本页打开，离开远程控制工具会结束共享。</p>' +
      '<div class="rd-host-choices"><button type="button" class="rd-btn rd-primary" data-host-start>开始共享</button>' +
      '<button type="button" class="rd-btn" data-host-stop hidden>停止共享</button></div><p role="status" data-host-msg></p>' +
      '<div data-host-requests></div></div></details>';
    const q = s => container.querySelector(s);
    const panel = q("details"), path = q("[data-host-path]"), msg = q("[data-host-msg]"),
      name = q("[data-host-name]"), write = q("[data-host-write]"), screen = q("[data-host-screen]"),
      start = q("[data-host-start]"), stopButton = q("[data-host-stop]"), chooser = q("[data-host-files]");
    const code = q("[data-folder-code]");
    const lifetime = new AbortController(), peers = new Map();
    let directory = null, files = [], current = null, epoch = 0, timer, pending = false, closed = false, selecting = false;
    function paint() {
      const busy = !!current || pending;
      for (const el of [name, q("[data-host-pick]"), chooser]) el.disabled = busy || selecting;
      q("[data-host-dir]").disabled = busy || selecting || !window.showDirectoryPicker;
      write.disabled = busy || selecting || !window.showDirectoryPicker || files.length > 0;
      code.disabled = busy;
      if (code.value.trim()) screen.checked = false;
      screen.disabled = busy || !!code.value.trim() || !navigator.mediaDevices?.getDisplayMedia;
      start.hidden = busy; start.disabled = selecting || !name.value.trim();
      stopButton.hidden = !busy;
      const count = [...peers.values()].filter(p => p.phase === "live").length;
      q(".rd-host-state").textContent = current ? "共享中 · " + count + " 个连接" : pending ? "连接中" : "设置共享";
      path.textContent = directory ? "共享目录 · " + directory.name : files.length ? "已选择 " + files.length + " 个文件，只读" : "尚未选择文件，仅提供已开启的能力";
      const list = q("[data-host-requests]");
      list.replaceChildren();
      for (const [key, peer] of peers) {
        if (peer.kind !== "screen") continue;
        const row = document.createElement("div"); row.className = "rd-host-request";
        const label = document.createElement("strong");
        label.textContent = peer.phase === "asking" ? "同账号设备请求查看屏幕" : peer.phase === "live" ? "屏幕预览中" : "正在连接屏幕";
        row.append(label);
        const button = (label, action) => {
          const b = document.createElement("button"); b.type = "button"; b.className = "rd-btn"; b.textContent = label; b.dataset.hostAction = action;
          b.onclick = () => act(key, action); row.append(b);
        };
        if (peer.phase === "asking") { button("选择共享屏幕", "allow"); button("拒绝", "deny"); }
        else button("结束预览", "end");
        list.append(row);
      }
    }
    function release(p) {
      if (peers.get(p.peer) !== p) return;
      peers.delete(p.peer); p.controller.abort();
      clearTimeout(p.timeout); p.detach?.(); p.control?.close(); p.pc?.close();
      p.stream?.getTracks().forEach(t => t.stop());
      paint();
    }
    async function reject(p) {
      const h = current;
      if (h) await signal("answer", {device:h.id, key:h.key, peer:p.peer, deny:true}, lifetime.signal).catch(() => {});
    }
    function act(key, action) {
      const p = peers.get(key);
      if (!p) return;
      if (action === "end" || action === "deny") { reject(p); release(p); return; }
      if (p.phase !== "asking" || !current?.screen) return;
      // The browser's permission dialog requires the original trusted click.
      const selection = navigator.mediaDevices.getDisplayMedia({video:true, audio:false});
      establish(p, selection);
    }
    async function establish(p, selection) {
      const h = current;
      p.phase = "negotiating"; paint();
      try {
        if (selection) {
          const stream = await selection;
          if (p.controller.signal.aborted) { stream.getTracks().forEach(t => t.stop()); return; }
          p.stream = stream;
          stream.getVideoTracks()[0].addEventListener("ended", () => release(p), {once:true});
        }
        const config = await signal("ice", {device:h.id}, p.controller.signal);
        const pc = p.pc = new RTCPeerConnection({iceServers:config.iceServers});
        pc.onconnectionstatechange = () => {
          if (pc.connectionState === "connected") { clearTimeout(p.timeout); p.phase = "live"; paint(); }
          if (pc.connectionState === "failed" || pc.connectionState === "closed") release(p);
          if (pc.connectionState === "disconnected") {
            clearTimeout(p.timeout); p.timeout = setTimeout(() => release(p), 10000);
          }
        };
        pc.ondatachannel = e => {
          if (p.kind === "screen" && e.channel.label === "class-tools-preview-v1" && !p.control) {
            p.control = e.channel;
            e.channel.addEventListener("close", () => release(p), {once:true});
            return;
          }
          if (p.kind !== "files" || e.channel.label !== "class-tools-files-v1" || p.detach) { e.channel.close(); return; }
          p.detach = h.store.serve(e.channel);
          e.channel.addEventListener("close", () => release(p), {once:true});
        };
        await pc.setRemoteDescription({type:"offer", sdp:p.sdp});
        if (p.stream) pc.addTrack(p.stream.getVideoTracks()[0], p.stream);
        if (p.kind === "files" && pc.getTransceivers().length) throw Error("文件连接包含无效的媒体请求");
        const sdp = await window.CTRemotePeer.localSdp(pc, await pc.createAnswer(), p.controller.signal);
        p.publishing = true;
        await signal("answer", {device:h.id, key:h.key, peer:p.peer, sdp}, p.controller.signal);
        if (pc.connectionState !== "connected") p.timeout = setTimeout(() => release(p), 25000);
      } catch (e) {
        if (!p.controller.signal.aborted) {
          msg.textContent = e.name === "NotAllowedError" ? "已取消屏幕授权" : "连接未建立 · " + e.message;
          await reject(p); release(p);
        }
      }
    }
    async function poll(h) {
      if (h !== current) return;
      try {
        const result = await signal("poll", {device:h.id, key:h.key, network:network()}, h.controller.signal);
        if (h !== current) return;
        h.lastSeen = Date.now();
        if (h.retrying) { h.retrying = false; msg.textContent = "设备服务已重新连接"; }
        const offered = new Set(result.offers.map(r => r.peer));
        for (const p of peers.values()) if (p.phase !== "live" && !p.publishing && !offered.has(p.peer)) release(p);
        for (const item of result.offers) {
          if (peers.has(item.peer)) continue;
          const p = {...item, phase:"asking", controller:new AbortController()};
          if (peers.size >= 8) { reject(p); continue; }
          peers.set(p.peer, p);
          if (p.kind === "files" && h.store) establish(p);
          else if (p.kind === "screen" && h.screen) { panel.open = true; paint(); }
          else { reject(p); release(p); }
        }
      } catch (e) {
        if (h !== current) return;
        if ([401,403,404,410].includes(e.status) || Date.now() - h.lastSeen > 65000) {
          stop("共享已结束 · " + e.message); return;
        }
        h.retrying = true; msg.textContent = "设备服务连接中断，正在重试";
      }
      if (current === h) timer = setTimeout(() => poll(h), 1800);
    }
    function stop(reason) {
      ++epoch; clearTimeout(timer); pending = false;
      const h = current; current = null;
      if (h) {
        h.controller.abort();
        for (const p of [...peers.values()]) release(p);
        signal("stop", {device:h.id, key:h.key}).catch(() => {});
      }
      directory = null; files = []; chooser.value = ""; write.checked = screen.checked = false;
      code.value = ""; selecting = false; msg.textContent = reason || "已停止共享"; paint(); changed();
    }
    start.onclick = async () => {
      if (pending || current || selecting) return;
      const attempt = ++epoch; pending = true; msg.textContent = ""; paint();
      try {
        const label = name.value.trim(), allowedScreen = screen.checked && !!navigator.mediaDevices?.getDisplayMedia;
        const hasFiles = !!directory || files.length > 0, writable = !!directory && write.checked;
        if ((hasFiles || allowedScreen) && !window.RTCPeerConnection) throw Error("此浏览器无法共享文件或屏幕");
        const system = navigator.userAgentData?.platform || navigator.platform || "";
        const folderCode = code.value.replace(/[\s-]/g,"").toLowerCase();
        if (folderCode && (!/^[a-f0-9]{16}$/.test(folderCode) || !hasFiles)) throw Error("请输入 Windows 端的 16 位关联码，并选择要授权的目录或文件");
        const entry = await signal("register", {name:label, system, network:network(), files:hasFiles, write:writable, screen:allowedScreen, folderCode});
        if (attempt !== epoch || closed) { signal("stop", {device:entry.id, key:entry.key}).catch(() => {}); return; }
        current = {...entry, screen:allowedScreen, lastSeen:Date.now(), controller:new AbortController(),
          store:hasFiles ? window.CTRemoteFiles.share({directory, files, write:writable,
            authorized:() => current?.id === entry.id && Date.now()-current.lastSeen < 65000 && authenticated()}) : null};
        pending = false; code.value = "";
        msg.textContent = entry.parentDevice ? "已关联本机 Windows 窗口，文件出现在同一设备工作台。保持此页打开。" : "请在另一台设备登录同一账号，打开「远程控制 → 我的电脑」。";
        paint(); changed(); poll(current);
      } catch (e) { if (attempt === epoch) { pending = false; msg.textContent = e.message; paint(); } }
    };
    q("[data-host-dir]").onclick = async () => {
      const version = epoch;
      selecting = true; paint();
      try {
        const handle = await window.showDirectoryPicker({mode:write.checked ? "readwrite" : "read"});
        if (version === epoch) { directory = handle; files = []; chooser.value = ""; msg.textContent = ""; }
      } catch (e) { if (e.name !== "AbortError") msg.textContent = e.message; }
      finally { if (version === epoch) { selecting = false; paint(); } }
    };
    write.onchange = async () => {
      if (!write.checked || !directory) return;
      const version = epoch; selecting = true; paint();
      try {
        if (await directory.requestPermission({mode:"readwrite"}) !== "granted") throw Error("电脑端未授权写入目录");
      } catch (e) { if (version === epoch) { write.checked = false; msg.textContent = e.message; } }
      finally { if (version === epoch) { selecting = false; paint(); } }
    };
    q("[data-host-pick]").onclick = () => chooser.click();
    chooser.onchange = () => {
      if (!chooser.files.length || current || pending) return;
      const selected = Array.from(chooser.files);
      if (selected.length > 4096 || new Set(selected.map(f => f.name)).size !== selected.length) {
        msg.textContent = "请选择最多 4096 个名称各不相同的文件"; chooser.value = ""; return;
      }
      directory = null; files = selected; write.checked = false; msg.textContent = ""; paint();
    };
    stopButton.onclick = () => stop();
    name.oninput = code.oninput = paint;
    const url = new URL(location.href);
    if (url.searchParams.get("remoteShare") === "1") {
      panel.open = q("[data-host-windows]").open = true;
      url.searchParams.delete("remoteShare"); history.replaceState(history.state,"",url);
    }
    paint();
    return {get id() { return current?.id; }, get parentDevice() { return current?.parentDevice; }, get active() { return !!current || pending; }, stop,
      dispose() { closed = true; stop(); lifetime.abort(); container.replaceChildren(); }};
  }
  window.CTRemoteHost = {mount};
})();

;
/* One explicitly approved Windows application window. Frames and ordered input share a lease. */
(() => {
  "use strict";
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const keys = new Set("ControlLeft ControlRight ShiftLeft ShiftRight ArrowLeft ArrowRight ArrowUp ArrowDown Home End PageUp PageDown Backspace Delete Enter Tab KeyA KeyC KeyV KeyX KeyZ".split(" "));
  async function open(call, device, {signal, control, onState, onGeometry}, finished) {
    const life = new AbortController(), mode = control ? "control" : "view";
    let ticket, monitor, frame, container, granted = false, closed = false, ready = false;
    let seq = 0, geometry = 0, batch = 0, timer, typing = false, pending = [], dropping = null, level = "";
    const api = (action, extra = {}) => call("window/"+action, {...ticket, ...extra}, life.signal);
    function close() {
      if (closed) return;
      closed = true; clearTimeout(timer); life.abort(); pending = [];
      signal.removeEventListener("abort", close);
      if (ticket) call("window/end", ticket).catch(() => {});
      finished(); container = frame = null;
    }
    function lost() { if (closed) return; close(); if (ready) onState("disconnected"); }
    async function refresh() {
      const data = await api("watch", {after:seq});
      level = data.level;
      if (!data.jpeg || closed) return;
      const picture = new Image();
      picture.alt = "电脑端授权的 Windows 应用窗口"; picture.draggable = false;
      picture.src = "data:image/jpeg;base64," + data.jpeg;
      await picture.decode();
      if (closed) return;
      const changed = geometry !== data.geometry;
      seq = data.seq; geometry = data.geometry;
      monitor = {id:"window", name:"授权应用窗口", width:data.width, height:data.height};
      frame = picture;
      if (container) container.replaceChildren(frame);
      if (changed && ready) { pending.length = 0; onGeometry?.(monitor); }
    }
    async function watch() {
      while (!closed) {
        await wait(document.hidden ? 1200 : 150);
        if (closed) return;
        try { await refresh(); } catch { lost(); }
      }
    }
    async function flush() {
      if (typing || closed || !pending.length || !granted) return;
      typing = true;
      try {
        while (!closed && granted && pending.length) {
          const events = pending.splice(0,32);
          const next = batch + 1;
          const reply = await api("input", {batch:next, geometry, events});
          if (reply.batch !== next) throw Error("电脑未确认这批输入");
          batch = next;
        }
      } catch (error) { if (granted || error.status !== 403) lost(); }
      finally { typing = false; }
    }
    function input(e) {
      if (!granted || closed) return;
      if (e.type === "key" && !keys.has(e.code)) return;
      if (e.type === "pointer" && e.action === "move" && pending.at(-1)?.action === "move") pending.pop();
      if (e.type === "text") {
        const chars = [...e.text.replace(/\r\n?/g,"\n")].filter(c => c >= " " || c === "\n" || c === "\t");
        for (let i=0; i<chars.length; i+=256) pending.push({type:"text",text:chars.slice(i,i+256).join("")});
      } else if (e.type === "wheel") {
        pending.push({...e,dx:Math.max(-4000,Math.min(4000,e.dx)),dy:Math.max(-4000,Math.min(4000,e.dy))});
      } else pending.push(e);
      if (pending.length > 128) { lost(); return; }
      if (!typing) { clearTimeout(timer); timer=setTimeout(flush, e.type === "release" ? 0 : 12); }
    }
    async function requestControl() {
      if (dropping) await dropping;
      let status = await api("mode", {mode:"control"});
      while (!closed && status.level !== "control") {
        if (status.want !== "control") throw Error("电脑端未批准操控，当前仍可查看");
        await wait(260); status = await api("watch", {after:seq});
      }
      if (closed) throw Error("窗口会话已结束");
      granted = true;
    }
    function dropControl() {
      if (!granted || closed) return;
      granted = false; pending = [];
      dropping = api("mode", {mode:"view"}).catch(lost).finally(() => { dropping = null; });
    }
    if (signal.aborted) throw window.CTRemotePeer.aborted();
    signal.addEventListener("abort", close, {once:true});
    try {
      const invite = await call("window/open", {device, mode, client:"web"}, life.signal);
      ticket = {device, peer:invite.peer, key:invite.key};
      const until = Date.now() + 60000;
      while (!frame) {
        if (Date.now() > until) throw Error("等待窗口画面超时，请重新请求");
        if (closed) throw window.CTRemotePeer.aborted();
        await refresh(); if (!frame) await wait(220);
      }
      granted = !!control && level === "control"; ready = true; watch();
      return {get monitor(){return monitor;}, get monitors(){return [monitor];}, selectMonitor:async()=>monitor,
        attach(node){container=node;node.replaceChildren(frame);}, input, close, requestControl, dropControl};
    } catch (e) { close(); throw e; }
  }
  window.CTRemoteWindow = {open};
})();

;
/* Built-in attended provider. Native providers can still be injected by the site host. */
(() => {
  "use strict";
  function create({headers}) {
    const {signalClient, dial, rpc, aborted} = window.CTRemotePeer;
    const {LIMIT, CHUNK, encode, decode} = window.CTRemoteFiles;
    const signalCall = signalClient(headers), fileLinks = new Map(), tasks = new Map(), screens = new Map();
    const lifetime = new AbortController();
    let host = null, disposed = false, lastList = 0, windowDevices = new Set(), fileDevices = new Map();
    function dropLink(device, link) {
      if (fileLinks.get(device) !== link) return;
      fileLinks.delete(device);
      link.rpc?.close(); link.dial.close();
    }
    function filesLink(device) {
      if (disposed) throw aborted();
      const hit = fileLinks.get(device);
      if (hit) return hit.ready;
      const link = {target:fileDevices.get(device) || device};
      link.dial = dial(signalCall, link.target, "files", pc => {
        const channel = pc.createDataChannel("class-tools-files-v1", {ordered:true});
        link.rpc = rpc(channel, () => dropLink(device, link));
        return {ready:() => channel.readyState === "open"};
      });
      fileLinks.set(device, link);
      link.ready = link.dial.connect().then(() => link.rpc).catch(e => { dropLink(device, link); throw e; });
      return link.ready;
    }
    async function listDevices() {
      const seq = ++lastList;
      try {
        const {devices} = await signalCall("list", {}, lifetime.signal);
        if (!Array.isArray(devices)) throw Error("设备服务返回了无效清单");
        if (seq === lastList) {
          windowDevices = new Set(devices.filter(d => d.source === "windows-window").map(d => d.id));
          fileDevices = new Map(devices.filter(d => d.fileDevice).map(d => [d.id, d.fileDevice]));
          const online = new Map(devices.filter(d => d.availability === "online").map(d => [d.id, d]));
          for (const [key, link] of fileLinks) if (!online.get(key)?.permissions.includes("files.list") || (fileDevices.get(key) || key) !== link.target) dropLink(key, link);
          for (const s of [...screens.values()]) if (!online.get(s.device)?.permissions.includes("screen.view")) s.end();
        }
        return devices.filter(d => d.id !== host?.id && d.id !== host?.parentDevice);
      } catch (e) {
        if ([401,403].includes(e.status) && seq === lastList) {
          for (const [key, link] of fileLinks) dropLink(key, link);
          for (const s of [...screens.values()]) s.end();
          if (host?.active) host.stop("登录授权已失效，共享已结束");
        }
        throw e;
      }
    }
    async function listDirectory(device, directoryId) {
      const link = await filesLink(device);
      let page = await link.call("dir", {directoryId});
      const result = {id:page.id, path:page.path, breadcrumbs:page.breadcrumbs, entries:[]};
      for (;;) {
        if (!Array.isArray(page.entries) || result.entries.length + page.entries.length > 4096) throw Error("目录响应无效");
        result.entries.push(...page.entries);
        if (!page.next) return result;
        if (!page.entries.length) throw Error("目录游标无效");
        page = await link.call("dir", {directoryId:result.id, cursor:page.next});
      }
    }
    async function beginTransfer(a) {
      if (a.signal.aborted) throw aborted();
      if (!Number.isSafeInteger(a.size) || a.size < 0 || a.size > LIMIT) throw Error("网页共享单文件上限为 64 MiB");
      const link = await filesLink(a.deviceId);
      if (a.signal.aborted) throw aborted();
      const info = await link.call("begin", {request:a.requestId, direction:a.direction, directoryId:a.directoryId,
        name:a.name, size:a.size, entryId:a.entryId});
      const buffered = [...tasks.values()].filter(t => t.direction === "download").reduce((n,t) => n+t.size, 0);
      if (a.signal.aborted || info.size !== a.size || (a.direction === "download" && buffered + info.size > 2*LIMIT)) {
        await link.call("cancel", {id:info.id}).catch(() => {});
        if (a.signal.aborted) throw aborted();
        throw Error(info.size !== a.size ? "文件已更新，请刷新目录后重试" : "同时接收的文件超过 128 MiB");
      }
      tasks.set(info.id, {link, size:info.size, direction:a.direction, file:a.file, offset:0, parts:[], flight:Promise.resolve()});
      return info;
    }
    async function cancelTransfer(id) {
      const t = tasks.get(id);
      if (!t) return;
      tasks.delete(id);
      await t.link.call("cancel", {id}).catch(() => {});
    }
    function runTransfer(id, options) {
      const t = tasks.get(id);
      if (!t) return Promise.reject(Error("文件任务已结束"));
      // Drain any acknowledged chunks from a prior run before reconciling its offset.
      const next = t.flight.catch(() => {}).then(() => transferBytes(id, options));
      t.flight = next;
      return next;
    }
    async function transferBytes(id, {signal, onProgress, onCommitting}) {
      const t = tasks.get(id);
      if (!t) throw Error("文件任务已结束");
      const active = () => { if (signal.aborted || !tasks.has(id) || disposed) throw aborted(); };
      const upload = t.direction === "upload";
      let finishing = false;
      try {
        active();
        const state = await t.link.call("checkpoint", {id});
        let offset = upload ? state.offset : t.offset;
        if (state.size !== t.size || !Number.isSafeInteger(offset) || offset < 0 || offset > t.size ||
            (offset !== t.size && offset % CHUNK)) throw Error("断点已失效，请重新传输");
        active(); onProgress(offset, t.size);
        while (offset < t.size) {
          active();
          const end = Math.min(t.size, offset + CHUNK * 6);
          const batch = upload ? new Uint8Array(await t.file.slice(offset,end).arrayBuffer()) : null;
          active();
          const pending = [];
          for (let at = offset; at < end; at += CHUNK) {
            const length = Math.min(CHUNK, end-at);
            if (upload) {
              const data = encode(batch.subarray(at-offset, at-offset+length));
              pending.push(t.link.call("write", {id, offset:at, data}).then(r => {
                if (r.offset !== at+length) throw Error("电脑端确认的进度不符");
              }));
            } else {
              pending.push(t.link.call("read", {id, offset:at}).then(r => {
                const bytes = decode(r.data);
                if (r.offset !== at || bytes.length !== length) throw Error("下载分片长度或位置不符");
                return bytes;
              }));
            }
          }
          const results = await Promise.all(pending);
          active();
          if (!upload) t.parts.push(...results);
          offset = end; t.offset = end; onProgress(offset, t.size);
        }
        active();
        finishing = true;
        if (upload) onCommitting?.();
        let receipt;
        try { receipt = await t.link.call("finish", {id}); }
        catch (e) { throw Error(upload ? "未取得写入回执，请核对目标目录 · " + e.message : e.message); }
        if (receipt.size !== t.size) throw Error("文件大小验证失败");
        tasks.delete(id);
        return upload ? {saved:true} : {blob:new Blob(t.parts)};
      } catch (e) {
        if (finishing || (!signal.aborted && !e.retryable)) await cancelTransfer(id);
        throw e;
      }
    }
    async function openDesktop(device, options) {
      const {signal, onState} = options;
      if (disposed || signal.aborted) throw aborted();
      const key = crypto.randomUUID();
      if (windowDevices.has(device)) {
        const owner = new AbortController(), end = () => owner.abort();
        signal.addEventListener("abort", end, {once:true});
        screens.set(key, {device, end:() => {end(); onState("disconnected");}});
        return window.CTRemoteWindow.open(signalCall, device, {...options, signal:owner.signal}, () => {
          signal.removeEventListener("abort", end); screens.delete(key);
        });
      }
      let video, stream, control, sessionReady = false, ended = false;
      const connection = dial(signalCall, device, "screen", pc => {
        video = document.createElement("video"); video.muted = true; video.playsInline = true;
        pc.addTransceiver("video", {direction:"recvonly"});
        control = pc.createDataChannel("class-tools-preview-v1");
        control.onclose = end;
        pc.ontrack = e => {
          if (ended) return;
          stream = new MediaStream([e.track]);
          video.srcObject = stream; video.play().catch(() => {});
          e.track.onended = end;
        };
        pc.onconnectionstatechange = () => {
          if (!sessionReady || ended) return;
          if (pc.connectionState === "failed" || pc.connectionState === "closed") end();
          else if (pc.connectionState === "disconnected") onState("reconnecting");
          else if (pc.connectionState === "connected") onState("connected");
        };
        return {ready:() => control.readyState === "open" && video.videoWidth > 0};
      });
      function close() {
        if (ended) return;
        ended = true; screens.delete(key); signal.removeEventListener("abort", close);
        control?.close(); connection.close();
        if (video) video.srcObject = null;
        stream?.getTracks().forEach(t => t.stop());
      }
      function end() { if (ended) return; const notify = sessionReady; close(); if (notify) onState("disconnected"); }
      screens.set(key, {device, end});
      signal.addEventListener("abort", close, {once:true});
      try {
        await connection.connect();
        if (ended) throw aborted();
        const monitor = {id:"shared", name:"电脑端选择的画面", width:video.videoWidth, height:video.videoHeight};
        video.srcObject = null; sessionReady = true;
        return {stream, monitor, frameGeometry:true, monitors:[monitor], selectMonitor:async () => monitor, close,
          input(e) { if (e.type !== "release") throw Error("网页共享只允许查看屏幕"); }};
      } catch (e) { close(); throw e; }
    }
    return {listDevices, listDirectory, beginTransfer, runTransfer, cancelTransfer, openDesktop,
      getStatus:async device => (await signalCall("status", {device}, lifetime.signal)).sample,
      mountHost(container, changed) { host = window.CTRemoteHost.mount(container, signalCall, changed, () => !!headers()["X-Device-Id"]); return host; },
      dispose() {
        disposed = true; lifetime.abort(); host?.dispose();
        for (const s of [...screens.values()]) s.end();
        for (const [key, link] of fileLinks) dropLink(key, link);
        tasks.clear();
      }};
  }
  window.CTRemoteBrowser = {create};
})();

;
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
