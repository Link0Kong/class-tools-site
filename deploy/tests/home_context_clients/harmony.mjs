import fs from 'node:fs';
import assert from 'node:assert/strict';
import {HomeContextRules as Rules, HomePhraseContext, HomeCourseContext} from './Harmony1000031.ts';
const raw=fs.readFileSync(process.argv[2],'utf8').trim().split('\n');
const first=Date.parse(JSON.parse(raw[0]).generatedAt);
if (process.argv[4]) {
 const previous=fs.readFileSync(process.argv[4],'utf8');
 const at=Date.parse(JSON.parse(previous).generatedAt);
 const cached=Rules.batch(previous,at);
 assert(cached);
 const seen=new Map(cached.card.items.map(i=>[i.id,at]));
 assert(Rules.pickCard(cached.card,false,seen,at,'',42));
 assert.equal(Rules.batch(previous,Date.parse(cached.expiresAt)),undefined);
}
const out=[];
for(const english of [true,false]) for(const stress of [false,true]){
 let history=new Map(), seq=0, previous='', cache;
 for(let w=0;w<84;w++){
  const offsets=new Set(Array.from({length:12},(_,i)=>i*10));
  for(const m of (stress? Array.from({length:40},(_,i)=>1+i*3):[3,37,65,99])) offsets.add(m);
  for(const m of [...offsets].sort((a,b)=>a-b)){
   const now=first+(w*120+m)*60000;
   seq++;
   if(m===3 || m===65){
    history=new Map(JSON.parse(JSON.stringify([...history].sort((a,b)=>a[1]-b[1]).slice(-160))));
    previous=[...history].at(-1)?.[0]??'';
   }
   const offline=w===7 && (m===30 || m===65);
   const payload=offline ? cache :raw[w*4+Math.floor(m/30)];
   const b=payload ? Rules.batch(payload,now):undefined;
   cache=b?payload:undefined;
   let pick;
   if(b){
    assert(b.card.items.every(i=> !i.url || Rules.creditUrl(i.url)));
    let seed=seq+new HomePhraseContext(now,'minhou',undefined,new HomeCourseContext()).period;
    for(const ch of '9999')seed=Math.imul(31,seed)+ch.charCodeAt(0);
    pick=Rules.pickCard(b.card,english,history,now,previous,seed);
    assert(english || !pick.group.startsWith('ENGLISH_'));
    previous=pick.id;
    history.set(pick.id,now);
   } else assert(offline);
   out.push([english,stress,w,m,pick?.id??'-',offline?'offline':'online'].join('\t'));
  }
 }
}
fs.writeFileSync(process.argv[3],out.join('\n')+'\n');
