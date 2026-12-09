// 4.25: проводники 1-2-3. На каждом эталоне: какой текст даёт каждый вариант; после WIRECMP() —
// выделен ли вариант, который на самом деле в тексте, бледные ли варианты, не меняющие текст; время WIRECMP.
const {chromium}=require('playwright');const fs=require('fs');
const HTML=process.env.KAG||'/mnt/user-data/outputs/kag2.html',NP=+process.env.NP||6;
const SC=JSON.parse(fs.readFileSync(__dirname+'/../et/good.json')).scenarios;
(async()=>{const b=await chromium.launch();const out=[],perr=[];
 const work=async q=>{const p=await b.newPage({viewport:{width:1500,height:900}});p.on('pageerror',e=>perr.push(e.message));await p.goto('file://'+HTML);await p.waitForTimeout(700);
  while(q.length){const s=q.shift();
   await p.evaluate(async s=>{const R0=window.RESET;let n=0;window.RESET=function(){if(n++==0)return R0.apply(this,arguments)};try{await ETR.run([s])}finally{window.RESET=R0}},s);await p.evaluate(()=>upd());await p.waitForTimeout(30);
   const r=await p.evaluate(()=>{const g=()=>(GEN.o2||'');if(!document.querySelector('.srow .ent'))return null;const w2=document.getElementById('w2'),w3=document.getElementById('w3');
     const vis=!document.getElementById('wrw').hidden,tri=!document.getElementById('wireTriple').hidden,cur=w3.checked?3:w2.checked?2:1,before=g();
     const t0=performance.now();const c=WIRECMP();const ms=performance.now()-t0;const after=g();
     const T={};for(const n of [1,2,3]){w2.checked=n>=2;w3.checked=n==3;upd(1);T[n]=g()}
     const sh=c?c.show:cur;w2.checked=sh>=2;w3.checked=sh==3;upd(1);
     const pale=[...document.querySelectorAll('#wrw .wpale')].map(x=>x.dataset.wire||x.textContent);
     return {vis,tri,cur,c,ms,same:before===after,T,pale}});
   if(r)out.push({name:s.name,...r})}
  await p.close()};
 const q=SC.slice();await Promise.all([...Array(NP)].map(()=>work(q)));await b.close();
 const bad=[],add=(k,n)=>bad.push(k+' — '+n);const real=t=>/третий проводник/.test(t)?3:/второй проводник/.test(t)?2:1;
 for(const o of out){if(!o.same)add('WIRECMP поменял текст',o.name);if(!o.vis){if(o.c)add('скрыт, но сравнивался',o.name);continue}
  const ns=o.tri?[1,2,3]:[1,2],sh=o.c.show;
  if(real(o.T[sh])!==sh&&ns.some(n=>n!==sh&&o.T[n]===o.T[sh]))add('выделен «'+sh+'», а в тексте '+real(o.T[sh]),o.name);
  ns.filter(n=>n!==sh).forEach(n=>{const p=o.c.pale.includes(n);if(o.T[n]===o.T[sh]&&!p)add('«'+n+'» не меняет текст, но не бледный',o.name);if(o.T[n]!==o.T[sh]&&p)add('«'+n+'» меняет текст, но бледный',o.name)})}
 const V=out.filter(o=>o.vis),ms=V.map(o=>o.ms).sort((a,b)=>a-b);
 console.log(`Проводники: сценариев со стентами ${out.length}, переключатель виден ${V.length}, из них с бледными вариантами ${V.filter(o=>o.c.pale.length).length}; сравнение в паузе: медиана ${ms.length?ms[ms.length>>1].toFixed(0):0} мс, наибольшее ${ms.length?ms[ms.length-1].toFixed(0):0} мс`);
 console.log('— расхождений: '+bad.length);bad.slice(0,15).forEach(x=>console.log('   · '+x));console.log('— ошибки страницы: '+perr.length+(perr.length?' ('+[...new Set(perr)].slice(0,2).join(' | ')+')':''));
 fs.writeFileSync('/tmp/wires.json',JSON.stringify(out));
})();
