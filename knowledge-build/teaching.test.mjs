import test from "node:test";
import assert from "node:assert/strict";
import {runExample} from "../tools/knowledge/core/teaching.js";
test("teaching programs use local scopes and bounded computation",()=>{
  assert.equal(runExample("function sq(x){return x*x} const a=[];for(let i=1;i<4;i++){a.push(sq(i))} console.log(a)"),"[1,4,9]");
  assert.equal(runExample("let a=0;while(a<4){a++}if(a===4)console.log('ok')"),"ok");
  for (const s of ["while(true){}", "console.log(window)","fetch('https://invalid')","let x='a'; while(1)x=x+x", "console.log([1].constructor)", "let a=[];a.push(a)"])
    assert.match(runExample(s),/^运行错误/);
});

test("large repeated output is refused before serialization",()=>{
  assert.match(runExample('let s="a";while(s.length<32768)s=s+s;let a=[];for(let i=0;i<1800;i++)a.push(s);console.log(a)'),/输出过多/);
});
