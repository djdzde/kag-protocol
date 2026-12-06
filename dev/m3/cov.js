// Этап 3: модель строится во всех эталонных сценариях без ошибок, повторяемо (две сборки подряд одинаковы),
// JSON без потерь. Полноту (сборка текста не читает страницу) проверяет rd.js.  node cov.js [фильтр]
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///mnt/user-data/outputs/kag2.html');await p.waitForTimeout(300);
await p.evaluate(()=>{window.__X={err:[],nd:0,calls:0,size:0};
 const g=window.gen;window.gen=function(){__X.calls++;try{const j1=JSON.stringify(MODEL()),j2=JSON.stringify(MODEL());if(j1!==j2)__X.nd++;if(JSON.stringify(JSON.parse(j1))!==j1)__X.err.push('json');__X.size=Math.max(__X.size,j1.length)}catch(e){__X.err.push(String(e.message||e))}return g.apply(this,arguments)}});
const G=JSON.parse(fs.readFileSync('/home/claude/work/et/good.json'));const f=process.argv[2];
const S=G.scenarios.filter(s=>!f||s.name.includes(f)).map(s=>({name:s.name,steps:s.steps}));
const r=await p.evaluate(async S=>{const r=await ETR.run(S);return r.map(x=>x.err).filter(Boolean)},S);
const X=await p.evaluate(()=>__X);
console.log('Сценариев',S.length+', вызовов сборки текста',X.calls+', наибольшая модель',Math.round(X.size/1024),'КБ');console.log('— ошибки шагов:',r.length);console.log('— ошибки модели:',X.err.length,[...new Set(X.err)].slice(0,5).join('; '));console.log('— модель неповторяема:',X.nd);console.log('— ошибки страницы:',errs.length,errs.slice(0,3).join('; '));await b.close()})();
