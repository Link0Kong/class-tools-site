import {parse} from "./vendor/parser.js";

// Interpret a small language over primitive values and flat arrays only. A scope is
// a Map, never a JS object exposed to the lesson. No dynamic lookup of host methods.
export function runExample(source) {
  const log=[];
  const fail=message=>{throw new Error(message);};
  try {
    if(typeof source!=="string"||source.length>12000)fail("示例过长");
    const end=Date.now()+350;
    const tree=parse(source,{ecmaVersion:2020});
    let steps=20000,space=250000,output=0;
    const functions=new Map(),root=[new Map()];
    const scope=(env,name)=>env.find(m=>m.has(name))||fail("未知名称 "+name);
    const scalar=x=>{if(x!==null&&!["number","string","boolean","undefined"].includes(typeof x))fail("只允许基本数值");return x;};
    function charge(n) {
      space-=n;
      if(space<0)fail("超过存储上限");
    }
    function op(key,a,b){
      scalar(a);scalar(b);
      switch(key){
        case "+": { const v=a+b;if(typeof v==="string")charge(v.length);return v; }
        case "-":return a-b;case "*":return a*b;case "/":return a/b;case "%":return a%b;case "**":return a**b;
        case "==":return a==b;case "!=":return a!=b;case "===":return a===b;case "!==":return a!==b;
        case "<":return a<b;case ">":return a>b;case "<=":return a<=b;case ">=":return a>=b;
        default:fail("不支持运算 "+key);
      }
    }
    function ref(n,env,depth){
      if(n.type==="Identifier"){
        const m=scope(env,n.name),v=m.get(n.name);
        return {get:()=>v.value,set:x=>{if(v.fixed)fail("常量不能重新赋值");v.value=x;}};
      }
      if(n.type!=="MemberExpression")fail("赋值目标无效");
      const a=run(n.object,env,depth+1);
      if(!Array.isArray(a)&&typeof a!=="string")fail("只允许读取数组和字符串");
      const k=n.computed?run(n.property,env,depth+1):n.property.name;
      if(k==="length")return {get:()=>a.length,set:()=>fail("长度只读")};
      if(!Number.isInteger(k)||k<0||k>4095)fail("下标超出范围");
      return {get:()=>a[k],set:x=>{if(!Array.isArray(a))fail("字符串只读");charge(Math.max(0,k-a.length+1));a[k]=scalar(x);}};
    }
    function run(n,env,depth){
      if(--steps<0||Date.now()>end||depth>64)fail("运行超时或超过计算上限");
      const ev=(node,context=env)=>run(node,context,depth+1);
      switch(n.type){
        case "Program":case "BlockStatement":{
          const scope=n.type==="Program"?env:[new Map(),...env];
          for(const stmt of n.body){const r=ev(stmt,scope);if(r)return r;}return;
        }
        case "EmptyStatement":return;
        case "ExpressionStatement":ev(n.expression);return;
        case "VariableDeclaration":
          for(const decl of n.declarations){
            if(decl.id.type!=="Identifier")fail("变量名无效");
            env[0].set(decl.id.name,{value:decl.init?ev(decl.init):undefined,fixed:n.kind==="const"});
          }return;
        case "Literal":if(n.regex||n.bigint)fail("不支持该字面量");return scalar(n.value);
        case "Identifier":case "MemberExpression":return ref(n,env,depth).get();
        case "ArrayExpression":charge(n.elements.length);return n.elements.map(x=>x?scalar(ev(x)):undefined);
        case "UnaryExpression":{
          const v=scalar(ev(n.argument));if(n.operator==="!")return !v;
          if(n.operator==="-")return -v;if(n.operator==="+")return +v;break;
        }
        case "BinaryExpression":return op(n.operator,ev(n.left),ev(n.right));
        case "LogicalExpression":return n.operator==="&&"?ev(n.left)&&ev(n.right):n.operator==="||"?ev(n.left)||ev(n.right):ev(n.left)??ev(n.right);
        case "ConditionalExpression":return ev(n.test)?ev(n.consequent):ev(n.alternate);
        case "AssignmentExpression":{
          const p=ref(n.left,env,depth),v=n.operator==="="?ev(n.right):op(n.operator.slice(0,-1),p.get(),ev(n.right));
          p.set(v);return v;
        }
        case "UpdateExpression":{
          const p=ref(n.argument,env,depth),v=Number(scalar(p.get())),next=v+(n.operator==="++"?1:-1);
          p.set(next);return n.prefix?next:v;
        }
        case "IfStatement":return ev(n.test)?ev(n.consequent):n.alternate?ev(n.alternate):undefined;
        case "ForStatement":case "WhileStatement":{
          const context=[new Map(),...env];
          if(n.init)ev(n.init,context);
          while(!n.test||ev(n.test,context)){
            const r=ev(n.body,context);
            if(r?.stop)return;if(r?.returned)return r;
            if(n.update)ev(n.update,context);
          }return;
        }
        case "BreakStatement":return {stop:true};
        case "ContinueStatement":return {skip:true};
        case "FunctionDeclaration":
          if(depth!==1||n.async||n.generator||n.params.some(p=>p.type!=="Identifier"))fail("只支持普通顶层函数");
          functions.set(n.id.name,n);return;
        case "ReturnStatement":return {returned:true,value:n.argument?ev(n.argument):undefined};
        case "CallExpression":{
          const c=n.callee, args=n.arguments.map(x=>ev(x));
          if(c.type==="Identifier"&&functions.has(c.name)){
            const fn=functions.get(c.name);
            return ev(fn.body,[new Map(fn.params.map((p,i)=>[p.name,{value:args[i]}])),...root])?.value;
          }
          if(c.type!=="MemberExpression"||c.computed)break;
          const key=c.property.name;
          if(c.object.type==="Identifier"&&c.object.name==="console"&&["log","warn","error"].includes(key)){
            const parts=[];
            for(const arg of args){
              // A short array can repeat the same large string thousands of times.
              // Bound the size before allocating the serialized representation.
              if(Array.isArray(arg)){
                let length=arg.length;
                for(const item of arg)if((length+=String(item).length)>8192)fail("输出过多");
              }
              const text=Array.isArray(arg)?JSON.stringify(arg):String(arg);
              output+=text.length+1;if(output>8192||log.length>=100)fail("输出过多");
              parts.push(text);
            }
            log.push(parts.join(" "));return;
          }
          if(c.object.type==="Identifier"&&c.object.name==="Math"&&["abs","round","floor","ceil","pow","max","min","sqrt","sin","cos"].includes(key))
            return Math[key](...args.map(scalar));
          if(key==="push"){
            const a=ev(c.object);
            if(Array.isArray(a)&&a.length+args.length<=4096){charge(args.length);return a.push(...args.map(scalar));}
          }
          break;
        }
      }
      fail("教学模式不支持 "+n.type);
    }
    run(tree,root,0);
    return log.join("\n")||"执行完成（无输出）";
  } catch(e) {return "运行错误："+String(e.message).slice(0,240);}
}
