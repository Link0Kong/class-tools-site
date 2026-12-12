import jsQR from 'jsqr'
export async function read(source){
  try{
    const img=new Image()
    img.src=source
    await img.decode()
    const scale=Math.min(1,1600/Math.max(img.width,img.height))
    const canvas=document.createElement('canvas')
    canvas.width=img.width*scale;canvas.height=img.height*scale
    const ctx=canvas.getContext('2d')
    ctx.drawImage(img,0,0,canvas.width,canvas.height)
    const data=ctx.getImageData(0,0,canvas.width,canvas.height)
    return jsQR(data.data,data.width,data.height)?.data||''
  }catch{return ''}
}
