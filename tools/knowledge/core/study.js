// Reading order, group paths and menu state must agree across mobile and desktop.
export const formats = {
  "PNG 长图":"png","分页图片":"pages","PDF":"pdf","HTML":"html","KMD":"kmd",
  "Markdown":"md","JSON":"json","二维码":"qr","分享封面卡":"card",
};
export const layoutTypes=["tabs","collapse","comparison","columns","cards","callout"];
export function outline(blocks,groups=[],out=[]){
  for(const b of blocks||[]){
    if(!b||!b.props)continue;
    const nested=b.version===1&&layoutTypes.includes(b.type);
    const name=(b.type==="markdown"?/^#{1,6}\s+(.+)/m.exec(b.props.source||"")?.[1]:null)||
      b.props.title||b.alt||groups[groups.length-1]?.title||(b.type==="markdown"?String(b.props.source).slice(0,26):"")||b.type;
    out.push({block:b,groups,nested,group:groups.map(x=>x.title).filter(Boolean).join(" / "),name:String(name).slice(0,72)});
    if(nested && groups.length<8)(b.props.items||[]).forEach((item,index)=>
      outline(item.blocks,groups.concat({id:b.id,type:b.type,index,title:item.title||"第 "+(index+1)+" 组"}),out));
  }
  return out;
}
export function visible(row,groups){
  return row.groups.every(g=>g.type==="tabs"?(groups[g.id]||0)===g.index:g.type!=="collapse"||!!groups[g.id+"/"+g.index]);
}
export function reveal(row,groups){
  for(const g of row.groups){
    if(g.type==="tabs")groups[g.id]=g.index;
    if(g.type==="collapse")groups[g.id+"/"+g.index]=true;
  }
}
export function chooseGroup(groups,b,index){
  const key=b.id+"/"+index;
  if(b.type==="tabs")groups[b.id]=index;
  else if(b.type==="collapse")groups[key]=!groups[key];
}
export function ordered(rows, query, column, direction=1){
  const q=String(query||"").trim().toLowerCase();
  const list=q?rows.filter(row=>row.some(x=>String(x??"").toLowerCase().includes(q))):rows.slice();
  if(column>=0)list.sort((a,b)=>{
    const x=a[column],y=b[column];
    if(x==null||y==null)return x==null?(y==null?0:1):-1;
    if(String(x).trim()&&String(y).trim()&&Number.isFinite(+x)&&Number.isFinite(+y))return direction*(+x-+y);
    return direction*String(x).localeCompare(String(y));
  });
  return list;
}
export function chartView(p,state){
  const series=(p.series||[]).filter((s,i)=>!state["hidden"+i]);
  if(!["bar","line","area","pie","metric","radar"].includes(p.kind))return {...p,series};
  const count=Math.max((p.labels||[]).length,...series.map(s=>s.values?.length||0));
  const rows=Array.from({length:count},(_,i)=>[p.labels?.[i]??String(i+1),...series.map(s=>s.values?.[i])]);
  const data=ordered(rows,state.search,state.order?1:-1,state.order);
  return {...p,labels:data.map(row=>row[0]),series:series.map((s,i)=>({...s,values:data.map(row=>row[i+1])}))};
}
