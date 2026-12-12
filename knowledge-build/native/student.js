import MarkdownIt from "markdown-it";
import { renderBlock } from "./blocks.js";
import { timeline, tick, motion } from "../../tools/knowledge/core/lab.js";

// Keep the author preview and exchange formats independent of student controls.
const markdown = MarkdownIt({html:false,linkify:false});
function typography(c, source) {
  c.style="prose";
  c.lineStyles=[];
  let heading="";
  for (const token of markdown.parse(source || "",{})){
    if(token.type==="heading_open")heading=token.tag;
    if(token.type==="heading_close")heading="";
    if(token.type==="fence" || token.type==="code_block")c.lineStyles.push("code");
    if(token.type!=="inline" || !token.children?.some(part=>part.type!=="image" && part.content?.trim()))continue;
    const emphasis=token.children.some(t=>t.type==="strong_open" || t.type==="em_open");
    c.lineStyles.push(heading || (emphasis?"strong":""));
  }
}
export function studentBlock(client,row,state,article) {
  const b=row.block, type=b.type, p=b.props;
  if (b.version===1 && p?.steps?.length && ["steps","animation","code-trace"].includes(type)) {
    const c=client.card();
    const button = (label, fn) => client.button(c, label, fn, false, "student/"+b.id+"/"+label);
    const at = state.step || 0,
      s = p.steps[at];
    c.title = s.title || "第 " + (at + 1) + " 步";
    c.lines.push(s.text || "");
    for (const [k, v] of Object.entries(s.variables || {})) c.lines.push(k + " = " + v);
    c.style="sequence";
    c.progress=(at+1)/p.steps.length;
    const values=s.bars || s.array;
    if (values) {
      const prior = p.steps[state.prior];
      const moves = motion(prior?.bars || prior?.array,values,state.elapsed || 0);
      c.cells=values.map((v,i)=>({
        value:String(v),active:!!s.active?.includes(i),changed:!!moves[i]?.changed,
        shift:(moves[i]?.from??i)-i,duration:moves[i]?.duration||0
      }));
    }
    state.prior=undefined;
    if (p.source) c.lines.push(p.source);
    if (s.svg) c.media.push({ svg: s.svg, alt: s.title });
    const move=index=>{
      const now=Date.now();
      state.elapsed=now-(state.time||0);state.time=now;
      state.prior=state.step??0;state.step=index;
    };
    button(client.playback?.id===b.id?"暂停":"播放",()=>{
      if(at>=p.steps.length-1)move(0);
      client.play(b.id,900/(state.speed||1),()=>{
        const next=(state.step||0)+1;
        if(next>=p.steps.length)return false;
        move(next);return next<p.steps.length-1;
      });
    });
    button((state.speed||1)+"× 速度",()=>{client.pause();state.speed = state.speed === 2 ? .5 : state.speed === .5 ? 1 : 2;});
    button("重置",()=>{client.pause();move(0);});
    if (at > 0) button("上一步", () => {client.pause();move(at-1);});
    if (at + 1 < p.steps.length) button("下一步", () => {client.pause();move(at+1);});
    return;
  }

  const lab=b.version===1 && ["geometry","function","interactive","controls"].includes(type);
  const t=lab && timeline(p);
  // Show one slider per clock. The timing controller below owns all stepping.
  let target=row;
  if(t){
    const controls=[...(p.controls||[])];
    if(!controls.some(c=>c.key===t.key))
      controls.push({ ...t,label:"实验进度",kind:"range",value:t.min });
    target={...row,block:{...b,props:{...p,clock:undefined,controls}}};
  }
  renderBlock(client,target,state,article);
  const c=client.page.cards[client.page.cards.length-1];
  if(b.version===1 && type==="markdown")typography(c,p.source);
  if(!lab)return;
  c.style="lab";
  for(const btn of c.buttons){
    const fn=client.actions.get(btn.key);
    client.actions.set(btn.key,()=>{client.pause();fn();});
  }
  if(!t)return;
  const now=Number(state[t.key]??p.controls?.find(c=>c.key===t.key)?.value??t.min);
  c.progress=(now-t.min)/(t.max-t.min);
  c.lines.push("实验进度　"+Math.round(c.progress*100)+"%");
  const button = (label, fn) => client.button(c, label, fn, false, "student/"+b.id+"/"+label);
  const apply=()=>{
    for(const f of c.fields)state[f.id.slice(b.id.length+1)]=client.value(f.id);
  };
  const set=v=>{state[t.key]=v;client.fields[b.id+"/"+t.key]=String(v);};
  const move=by=>{client.pause();apply();set(tick(t, state[t.key]??now, by));};
  button(client.playback?.id===b.id?"暂停":"播放",()=>{
    apply();
    if (Number(state[t.key]??now)>=t.max)set(t.min);
    client.play(b.id,t.ms,()=>{
      const value=tick(t,state[t.key]??now);
      set(value);
      return value<t.max;
    });
  });
  button("上一步",()=>move(-1));
  button("推进一个时间步",()=>move(1));
  button("回到起点",()=>{client.pause();apply();set(t.min);});
}
