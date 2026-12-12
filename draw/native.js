// Local document, no network, no credential transfer. Native hosts whitelist messages.
(function(){
  let sequence=0,panel,ready=false;
  const calls=new Map();
  function send(method,params){
    const id=++sequence;
    return new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>{calls.delete(id);reject(Error('请求超时，请重试'));},method==='save'?120000:18000);
      calls.set(id,x=>{clearTimeout(timeout);if(x&&x.error)reject(Error(x.error));else resolve(x);});
      const json=JSON.stringify({id,method,params});
      if(window.chrome&&window.chrome.webview)window.chrome.webview.postMessage(json);
      else window.DrawNative.send(json);
    });
  }
  window.DrawHost={
    reply(id,value){const fn=calls.get(id);calls.delete(id);if(fn)fn(value);},
    start(options){
      if(ready)return;ready=true;
      panel=window.DrawPanel(document.body,options,{
        gen:qrGen,rpc:send,copy:text=>send('copy',{text}),
        save:(image,file)=>send('save',{image:image.slice(image.indexOf(',')+1),file}),
        close:()=>send('close',{})
      });
    },
    back(){if(panel)panel.back();}
  };
})();
