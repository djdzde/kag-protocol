// Этап 3, Ш1: модель строится во всех эталонных сценариях; полнота (всё, что читает gen, есть в модели),
// повторяемость (две сборки подряд одинаковы), JSON без потерь.  node cov.js [фильтр]
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///mnt/user-data/outputs/kag2.html');await p.waitForTimeout(300);
await p.evaluate(()=>{window.__X={miss:{},err:[],nd:0,calls:0,size:0};let on_=0,RD=null;
 const ds=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+(typeof e.className=='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/)[0]:''));
 const hook=(P,prop)=>{const d=Object.getOwnPropertyDescriptor(P,prop);Object.defineProperty(P,prop,{configurable:true,enumerable:d.enumerable,get(){if(on_&&RD){const s=RD.get(this)||new Set();s.add(prop=='checked'?'checked':prop);RD.set(this,s)}return d.get.call(this)},set:d.set})};
 [[HTMLInputElement.prototype,'value'],[HTMLInputElement.prototype,'checked'],[HTMLSelectElement.prototype,'value'],[HTMLTextAreaElement.prototype,'value'],[HTMLElement.prototype,'hidden'],[HTMLElement.prototype,'dataset'],[Element.prototype,'classList']].forEach(x=>hook(...x));
 const g=window.gen;window.gen=function(){__X.calls++;let M1,M2,C;try{window.__MC=C=new Map();M1=MODEL();window.__MC=null;M2=MODEL();const j1=JSON.stringify(M1);if(j1!==JSON.stringify(M2))__X.nd++;if(JSON.stringify(JSON.parse(j1))!==j1)__X.err.push('json');__X.size=Math.max(__X.size,j1.length)}catch(e){__X.err.push(String(e.message||e))}
  RD=new Map();on_++;try{return g.apply(this,arguments)}finally{on_--;RD.forEach((ps,e)=>{const have=C&&C.get(e);ps.forEach(pr=>{if(have&&have.has(pr))return;let x=e,c=null;while(x&&!c){if(C&&C.has(x))c=x;x=x.parentElement}const k=pr+' '+ds(e)+(c?' (в '+ds(c)+')':'');__X.miss[k]=(__X.miss[k]||0)+1})});RD=null}}});
const G=JSON.parse(fs.readFileSync('/home/claude/work/et/good.json'));const f=process.argv[2];
const S=G.scenarios.filter(s=>!f||s.name.includes(f)).map(s=>({name:s.name,steps:s.steps}));
const r=await p.evaluate(async S=>{const r=await ETR.run(S);return r.map(x=>x.err).filter(Boolean)},S);
const X=await p.evaluate(()=>__X);
console.log('Сценариев',S.length+', вызовов сборки текста',X.calls+', наибольшая модель',Math.round(X.size/1024),'КБ');console.log('— ошибки шагов:',r.length);console.log('— ошибки модели:',X.err.length,[...new Set(X.err)].slice(0,5).join('; '));console.log('— модель неповторяема:',X.nd);console.log('— ошибки страницы:',errs.length,errs.slice(0,3).join('; '));
// Известное: gen сам пишет в эти элементы (вкладки, рамки полей, блок ВСУЗИ) — уйдёт на шаге 2 (побочные действия).
const SIDE=/^(classList (div\.tm|div\.tw|div\.card|#o\d)|dataset div\.tm)|\(в #ivd\)$/;const E=Object.entries(X.miss).sort((a,b)=>b[1]-a[1]),bad=E.filter(([k])=>!SIDE.test(k)),side=E.filter(([k])=>SIDE.test(k));
console.log('— пропуски модели (gen читает то, чего нет в модели):',bad.length);bad.forEach(([k,n])=>console.log('   ',k,'×'+n));
console.log('— известные побочные чтения (до шага 2):',side.length);await b.close()})();
