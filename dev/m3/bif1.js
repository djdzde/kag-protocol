// «Бифуркации из модели», шаг 1: сверка записи бифуркаций (BIFCHK) на всех эталонах и при переборе действий.
//  node bif1.js [фильтр]   NP вкладок (4). Действия на каждом сценарии с бифуркацией: каждая техника, каждая основная
//  и боковая ветвь (и возврат), выключение тумблера «бифуркация» на каждом её стенте + «Отменить».
const {chromium}=require('playwright');const fs=require('fs');
const HTML=process.env.KAG||'/mnt/user-data/outputs/kag2.html',NP=+process.env.NP||4,F=process.argv[2]||'';
const SC=JSON.parse(fs.readFileSync(__dirname+'/../et/good.json')).scenarios.filter(s=>!F||s.name.includes(F));
(async()=>{const b=await chromium.launch();const T0=Date.now();const res={base:{},act:{},n:0,nb:0,ops:0,perr:[]};
 const add=(o,k,ex)=>{(o[k]=o[k]||[]).push(ex)};
 const work=async q=>{const p=await b.newPage({viewport:{width:1500,height:900}});p.on('pageerror',e=>res.perr.push(e.message));await p.goto('file://'+HTML);await p.waitForTimeout(700);
  const play=async s=>{await p.evaluate(async s=>{const R0=window.RESET;let n=0;window.RESET=function(){if(n++==0)return R0.apply(this,arguments)};try{await ETR.run([s])}finally{window.RESET=R0}},s);await p.waitForTimeout(60)};
  const chk=()=>p.evaluate(()=>BIFCHK());const impl=()=>p.evaluate(()=>BIFIMPL());
  while(q.length){const s=q.shift();res.n++;await play(s);const c=await chk();c.forEach(x=>add(res.base,x.replace(/^[^:]*?(\d+\/)?/,''),s.name));
   const nb=await p.evaluate(()=>document.querySelectorAll('.bifb').length);if(!nb)continue;res.nb++;res.impl=(res.impl||0)+(await impl()?1:0);
   const ops=await p.evaluate(()=>{const o=[];document.querySelectorAll('.bifb').forEach((b,bi)=>{for(const c of ['bt','bm','bs2']){const s=b.querySelector('select.'+c);if(!s)continue;[...s.options].filter(x=>!x.hidden&&!x.disabled&&x.value!=s.value).forEach(x=>o.push({bi,c,v:x.value,t:x.textContent.trim()}))}});
     [...document.querySelectorAll('.srow .ent:not(.bap)')].forEach((e,ei)=>{if(e.querySelector('.ebf').checked)o.push({ei,off:1,k:e.closest('.srow').dataset.k})});return o});
   for(const op of ops){await play(s);res.ops++;let tag;
    if(op.off){tag='тумблер выкл ('+op.k+')';await p.evaluate(ei=>{const e=[...document.querySelectorAll('.srow .ent:not(.bap)')][ei];e.querySelector('.ebf').click()},op.ei);await p.waitForTimeout(80);(await chk()).forEach(x=>add(res.act,tag+' → '+x,s.name));
     await p.evaluate(()=>undo());await p.waitForTimeout(80);(await chk()).forEach(x=>add(res.act,tag+' + «Отменить» → '+x,s.name))}
    else{tag=({bt:'техника',bm:'основная',bs2:'боковая'})[op.c]+' → '+op.t;const orig=await p.evaluate(op=>{const s=document.querySelectorAll('.bifb')[op.bi].querySelector('select.'+op.c);const o=s.value;s.value=op.v;s.dispatchEvent(new Event('change',{bubbles:true}));upd();return o},op);await p.waitForTimeout(80);(await chk()).forEach(x=>add(res.act,tag+' → '+x,s.name));
     if(op.c!='bt'){await p.evaluate(([op,o])=>{const b=document.querySelectorAll('.bifb')[op.bi];if(!b)return;const s=b.querySelector('select.'+op.c);s.value=o;s.dispatchEvent(new Event('change',{bubbles:true}));upd()},[op,orig]);await p.waitForTimeout(80);(await chk()).forEach(x=>add(res.act,tag+' и обратно → '+x,s.name))}}}}
  await p.close()};
 const q=SC.slice();await Promise.all([...Array(NP)].map(()=>work(q)));await b.close();
 const pr=(t,o)=>{const e=Object.entries(o).sort((a,b)=>b[1].length-a[1].length);console.log(t+': '+e.reduce((a,x)=>a+x[1].length,0)+' случаев, видов '+e.length);e.slice(0,25).forEach(([k,v])=>console.log('  · '+k+' — '+v.length+' (напр. «'+v[0]+'»)'))};
 console.log(`Сценариев ${res.n}, с бифуркацией ${res.nb}, действий ${res.ops}, за ${Math.round((Date.now()-T0)/1000)} с`);
 console.log('— сценариев, где стент привязан неявно (угадывается по ряду): '+(res.impl||0));pr('— расхождения на эталонах',res.base);pr('— расхождения после действий',res.act);console.log('— ошибки страницы: '+res.perr.length+(res.perr.length?' ('+[...new Set(res.perr)].slice(0,3).join(' | ')+')':''));
 fs.writeFileSync('/tmp/bif1.json',JSON.stringify(res));})();
