import {create} from './archive'
let sequence=0,client
const pending=new Map()
function send(method,data,id=0){
  const message=JSON.stringify({method,data,id})
  if(window.chrome?.webview)window.chrome.webview.postMessage(message)
  else window.ChsiPort.postMessage(message)
}
function rpc(method,data){
  return new Promise(resolve=>{
    const id=++sequence
    const timer=setTimeout(()=>reply(id,null),45000)
    pending.set(id,value=>{clearTimeout(timer);resolve(value)})
    send(method,data,id)
  })
}
export function reply(id,value){pending.get(id)?.(value);pending.delete(id)}
export function run(action,value=''){client?.run(action,value)}
export function start(){
  client?.close()
  client=create({rpc:req=>rpc('store',{p_request:req}),official:()=>rpc('official',{}),
    render:v=>send('view',v),save:pdf=>send('save',pdf)})
  client.render()
}
