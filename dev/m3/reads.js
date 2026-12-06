// Какие элементы страницы читает gen() (со всеми помощниками) во всех эталонных сценариях.
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
await p.goto('file:///mnt/user-data/outputs/kag2.html');await p.waitForTimeout(300);
await p.evaluate(()=>{window.__R={};let on_=0;
 const ctx=e=>{const c=[];const r=e.closest&&e.closest('.row[data-k]');if(r)c.push('row');const ev=e.closest&&e.closest('.evt');if(ev)c.push('evt:'+ev.dataset.t);if(e.closest&&e.closest('.ent'))c.push('ent');if(e.closest&&e.closest('.bifb'))c.push('bif');if(e.closest&&e.closest('.srow'))c.push('srow');if(e.closest&&e.closest('.det'))c.push('det');return c.join('/')};
 const ds=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className&&typeof e.className=='string'?'.'+e.className.trim().split(/\s+/).filter(x=>!/^(e0|on|act|sel|hid|bfz)$/.test(x)).slice(0,2).join('.'):''));
 const hook=(P,prop)=>{const d=Object.getOwnPropertyDescriptor(P,prop);Object.defineProperty(P,prop,{configurable:true,enumerable:d.enumerable,get(){if(on_&&!window.__in){window.__in=1;try{const k=prop+' '+ds(this)+' ['+ctx(this)+']';__R[k]=(__R[k]||0)+1}finally{window.__in=0}}return d.get.call(this)},set:d.set})};
 hook(HTMLInputElement.prototype,'value');hook(HTMLInputElement.prototype,'checked');hook(HTMLSelectElement.prototype,'value');hook(HTMLTextAreaElement.prototype,'value');hook(HTMLElement.prototype,'hidden');hook(HTMLElement.prototype,'dataset');hook(Node.prototype,'textContent');hook(HTMLSelectElement.prototype,'selectedIndex');hook(HTMLElement.prototype,'offsetParent');hook(Element.prototype,'classList');
 const g=window.gen;window.gen=function(){on_++;try{return g.apply(this,arguments)}finally{on_--}};});
const G=JSON.parse(fs.readFileSync('/home/claude/work/et/good.json'));
const res=await p.evaluate(async S=>{const r=await ETR.run(S);return r.filter(x=>x.err).length},G.scenarios.map(s=>({name:s.name,steps:s.steps})));
const R=await p.evaluate(()=>__R);fs.writeFileSync('/tmp/reads.json',JSON.stringify(R,null,1));console.log('err',res,Object.keys(R).length);await b.close()})();
