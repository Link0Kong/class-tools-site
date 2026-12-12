/* Native DOM renderer. No report content is interpolated into markup or stored in browser storage. */
window.CTChsi=(()=>{
  'use strict'
  const root=document.getElementById('chsiArchive')
  let active=null,abort=null
  let readerReady
  function scanner(){
    if(!readerReady)readerReady=new Promise((resolve,reject)=>{
      const tag=document.createElement('script')
      tag.src='assets/chsi-scan-v1.js'
      tag.onload=()=>resolve(window.ChsiScan)
      tag.onerror=()=>{readerReady=null;reject(new Error('scanner'))}
      document.head.append(tag)
    })
    return readerReady
  }
  function leave(){
    active?.close()
    active=null
    abort?.abort()
    abort=null
    root?.replaceChildren()
  }
  window.addEventListener('classtools:sessionchange',leave)
  window.addEventListener('pagehide',leave)
  function node(tag,text,cls){
    const el=document.createElement(tag)
    if(text)el.textContent=text
    if(cls)el.className=cls
    return el
  }
  function enter(call){
    if(!root||active)return
    abort=new AbortController()
    const signal=abort.signal
    const notice=node('div','','cs-notice')
    notice.setAttribute('role','status')
    const wall=node('div','','cs-wall')
    root.replaceChildren(notice,wall)
    function pick(scan){
      const input=node('input')
      input.type='file'
      input.accept=scan?'image/png,image/jpeg':'application/pdf,.pdf'
      input.onchange=async()=>{
        const file=input.files[0]
        if(!file||signal.aborted)return
        if(file.size>4194304)return app.run('error','请选择 4 MB 以内的文件')
        const reader=new FileReader()
        reader.onload=async()=>{
          if(signal.aborted)return
          if(scan){
            try{app.run('scanned',await (await scanner()).read(reader.result))}
            catch{app.run('error','无法载入本机识码组件，请重试')}
          }else app.run('pdf',reader.result.split(',')[1])
        }
        reader.onerror=()=>app.run('error','无法读取文件')
        reader.readAsDataURL(file)
      }
      input.click()
    }
    function save(content){
      const link=node('a')
      const data=Uint8Array.from(atob(content),c=>c.charCodeAt(0))
      const url=URL.createObjectURL(new Blob([data],{type:'application/pdf'}))
      link.href=url;link.download='学信报告.pdf';link.click()
      setTimeout(()=>URL.revokeObjectURL(url),5000)
    }
    function render(view){
      if(signal.aborted)return
      notice.textContent=view.status
      wall.replaceChildren()
      for(const card of view.blocks){
        const panel=node('article','','cs-panel cs-'+card.kind)
        panel.append(node('h3',card.title),node('div',card.note,'cs-description'))
        if(card.image){
          const img=node('img')
          img.src=card.image
          img.alt=card.kind==='qr'?'学信档案授权二维码':'档案照片'
          panel.append(img)
        }
        if(card.lines.length){
          const list=node('dl')
          for(const entry of card.lines){
            const row=node('div')
            const data=node('dd',entry.value)
            if(entry.source)data.append(node('small',entry.source))
            row.append(node('dt',entry.label),data)
            list.append(row)
          }
          panel.append(list)
        }
        const input=node('input')
        if(card.input){
          input.type='password';input.autocomplete='off';input.maxLength=128
          input.placeholder=card.input;input.setAttribute('aria-label',card.input)
          panel.append(input)
        }
        const actions=node('div','','cs-actions')
        for(const {id,label} of card.buttons){
          const b=node('button',id==='scan'?'识别授权码图片':label)
          b.type='button';b.disabled=view.busy;b.dataset.chsi=id
          b.onclick=()=>{
            if(signal.aborted)return
            if(id==='file'||id==='scan')return pick(id==='scan')
            if(id.startsWith('link'))return window.open(app.routes[Number(id.slice(-1))],'_blank','noopener,noreferrer')
            const value=input.value
            input.value=''
            app.run(id,value)
          }
          actions.append(b)
        }
        if(card.buttons.length)panel.append(actions)
        if(card.input)input.onkeydown=e=>{if(e.key==='Enter')actions.firstChild.click()}
        wall.append(panel)
      }
      if(!view.busy&&root.getBoundingClientRect().bottom<100)root.scrollIntoView({block:'start'})
    }
    const app=Chsi.create({rpc:q=>call(false,{p_request:q},signal),official:()=>call(true,{},signal),render,save})
    active=app
    app.render()
  }
  return {enter,leave}
})()
