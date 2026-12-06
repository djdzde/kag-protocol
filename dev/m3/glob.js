// Читает ли что-нибудь внутри gen() общие переменные, которые сама gen и выставляет (до записи в этом же вызове).
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
await p.goto('file:///mnt/user-data/outputs/kag2.html');await p.waitForTimeout(300);
await p.evaluate(()=>{window.__G={};let on_=0,W=null;const N='FFRL FFRW _RVT PDL EVL EVBY EVTXT IVL DEADJ DEPDJ SEGS SEGSC SEGBF ST2T'.split(' ');
 N.forEach(n=>{let v=window[n];Object.defineProperty(window,n,{configurable:true,get(){if(on_){const st=new Error().stack.split('\n')[2].trim().slice(0,90);const k=(W.has(n)?'после записи ':'до записи ')+n+' ← '+st;__G[k]=(__G[k]||0)+1}return v},set(x){if(on_)W.add(n);v=x}})});
 const g=window.gen;window.gen=function(){W=new Set();on_++;try{return g.apply(this,arguments)}finally{on_--}}});
const G=JSON.parse(fs.readFileSync('/home/claude/work/et/good.json'));
await p.evaluate(async S=>await ETR.run(S),G.scenarios.map(s=>({name:s.name,steps:s.steps})));
console.log(JSON.stringify(await p.evaluate(()=>__G),null,1));await b.close()})();
