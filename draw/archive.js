// Store already compressed PNGs in one UTF-8 ZIP so the browser needs one download.
window.DrawArchive=async function(count,getPage,guard){
  const table=Uint32Array.from({length:256},(_,v)=>{
    for(let i=0;i<8;i++)v=(v>>>1)^(v&1?0xedb88320:0);
    return v;
  });
  const u16=x=>[x&255,(x>>>8)&255],u32=x=>u16(x).concat(u16(x>>>16));
  const files=[],central=[],encoder=new TextEncoder();
  let offset=0,base='',size=0;
  for(let i=0;i<count;i++){
    guard();
    const {src,name}=getPage(i),filename=encoder.encode(name);
    const png=atob(src.slice(src.indexOf(',')+1)),data=new Uint8Array(png.length);
    let crc=-1;
    for(let j=0;j<png.length;j++){
      data[j]=png.charCodeAt(j);
      crc=(crc>>>8)^table[(crc^data[j])&255];
    }
    const shared=[...u16(20),...u16(2048),0,0,0,0,33,0,...u32(~crc),
      ...u32(data.length),...u32(data.length),...u16(filename.length),0,0];
    const header=new Uint8Array([80,75,3,4,...shared,...filename]);
    const entry=new Uint8Array([80,75,1,2,20,0,...shared,0,0,0,0,0,0,0,0,0,0,...u32(offset),...filename]);
    files.push(header,data);central.push(entry);
    size+=entry.length;offset+=header.length+data.length;
    if(!i)base=name.replace(/_001\.png$/,'.zip');
    await new Promise(resolve=>setTimeout(resolve,0));
  }
  guard();
  const end=new Uint8Array([80,75,5,6,0,0,0,0,...u16(count),...u16(count),...u32(size),...u32(offset),0,0]);
  return {name:base,blob:new Blob([...files,...central,end],{type:'application/zip'})};
};
