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
