// «Бифуркации из модели», шаг 1: сверка записи бифуркаций (BIFCHK) на всех эталонах и при переборе действий.
//  node bif1.js [фильтр]   NP вкладок (4). Действия на каждом сценарии с бифуркацией: каждая техника, каждая основная
//  и боковая ветвь (и возврат), выключение тумблера «бифуркация» на каждом её стенте + «Отменить».
const {chromium}=require('playwright');const fs=require('fs');
const HTML=process.env.KAG||'/mnt/user-data/outputs/kag2.html',NP=+process.env.NP||4,F=process.argv[2]||'';
const {currentWizard}=require('./bif-current-fixtures.cjs');
const SC=JSON.parse(fs.readFileSync(__dirname+'/../et/good.json')).scenarios.map(currentWizard).filter(s=>!F||s.name.includes(F)).slice(Number(process.env.BIF_START||0),process.env.BIF_END==null?undefined:Number(process.env.BIF_END));
(async()=>{const b=await chromium.launch();const T0=Date.now();const res={base:{},act:{},n:0,nb:0,ops:0,perr:[],fail:[],completed:[]};const output=process.env.BIF_OUTPUT||'/tmp/bif-current.json';const flush=()=>fs.writeFileSync(output,JSON.stringify(res));
 const add=(o,k,ex)=>{(o[k]=o[k]||[]).push(ex)};
 const work=async q=>{const p=await b.newPage({viewport:{width:1500,height:900}});p.on('pageerror',e=>res.perr.push(e.message));await p.goto('file://'+HTML);await p.waitForTimeout(700);
  const play=async s=>{await p.evaluate(async s=>{const R0=window.RESET;let n=0;window.RESET=function(){if(n++==0)return R0.apply(this,arguments)};const originalSelect=ETR.H.s;ETR.H.s=(sel,key,...args)=>{if(sel==='#addgs'){confirmGraftTargets(new Set([key]));if(key==='pm'){row(key).querySelector('.gtp').value='МКШ';upd()}return}return originalSelect(sel,key,...args)};try{const result=await ETR.run([s]);if(result[0].err)throw Error(result[0].err)}finally{ETR.H.s=originalSelect;window.RESET=R0}},s);await p.waitForTimeout(60)};
  const chk=()=>p.evaluate(()=>BIFCHK());const impl=()=>p.evaluate(()=>BIFIMPL());
  while(q.length){const s=q.shift();res.n++;if(res.n%25===0)console.log('progress',res.n,'/',SC.length,'operations',res.ops);try{await play(s);const c=await chk();c.forEach(x=>add(res.base,x.replace(/^[^:]*?(\d+\/)?/,''),s.name));
   const nb=await p.evaluate(()=>document.querySelectorAll('.bifb').length);if(!nb)continue;res.nb++;res.impl=(res.impl||0)+(await impl()?1:0);
   const ops=await p.evaluate(()=>{const o=[];document.querySelectorAll('.bifb').forEach((b,bi)=>{for(const c of ['bt','bm','bs2']){const s=b.querySelector('select.'+c);if(!s)continue;[...s.options].filter(x=>!x.hidden&&x.value!=s.value).forEach(x=>{o.push({bi,c,v:x.value,t:x.textContent.trim()});const pv=b.querySelector('.bprv');if(pv&&pv.checked&&!b.querySelector('.bpv').hidden)o.push({bi,c,v:x.value,t:x.textContent.trim(),prvOff:1})})}});
     [...document.querySelectorAll('.srow .ent:not(.bap)')].forEach((e,ei)=>{if(e.querySelector('.ebf').checked)o.push({ei,off:1,k:e.closest('.srow').dataset.k})});return o});
   for(const op of ops){await play(s);res.ops++;let tag;await p.evaluate(()=>upd());
    if(op.off){tag='тумблер выкл ('+op.k+')';await p.evaluate(ei=>{const e=[...document.querySelectorAll('.srow .ent:not(.bap)')][ei];e.querySelector('.ebf').click()},op.ei);await p.waitForTimeout(80);(await chk()).forEach(x=>add(res.act,tag+' → '+x,s.name));
     await p.evaluate(()=>undo());await p.waitForTimeout(80);(await chk()).forEach(x=>add(res.act,tag+' + «Отменить» → '+x,s.name))}
    else{if(op.prvOff){await p.evaluate(bi=>{const b=document.querySelectorAll('.bifb')[bi];const c=b.querySelector('.bprv');c.click();upd()},op.bi);await p.waitForTimeout(80)}
     tag=(op.prvOff?'[«ранее уст.» выкл] ':'')+({bt:'техника',bm:'основная',bs2:'боковая'})[op.c]+' → '+op.t;
     const st0=await p.evaluate(bi=>{const b=document.querySelectorAll('.bifb')[bi];return{bt:b.querySelector('.bt').value,prv:b.querySelector('.bprv').checked}},op.bi);
     /* 4.25: настоящими щелчками — как врач: два варианта переключаются щелчком, больше — через список */
     const pick=async(bi,c,v)=>{const card=p.locator('.bifb').nth(bi);if(await card.evaluate(e=>e.classList.contains('fold14'))){const fold=card.locator('.foldButton14').first();if(await fold.count())await fold.click();else await card.click()}const l=card.locator('select.'+c);await l.scrollIntoViewIfNeeded();await l.click();await p.waitForTimeout(120);const it=p.locator(`#accpop .aci[data-v="${v}"]`);if(await p.evaluate(()=>!!document.getElementById('accpop'))&&await it.count()){if(await p.evaluate(v=>{const s=document.querySelector('#accpop .aci[data-v="'+v+'"]');return !!s&&!s.classList.contains('dis')},v))await it.click();else await p.keyboard.press('Escape')}await p.waitForTimeout(120);await p.mouse.click(3,3);await p.waitForTimeout(60)};
     const orig=await p.evaluate(op=>document.querySelectorAll('.bifb')[op.bi].querySelector('select.'+op.c).value,op);
     await pick(op.bi,op.c,op.v);
     const st1=await p.evaluate(bi=>{const b=document.querySelectorAll('.bifb')[bi];return b?{bt:b.querySelector('.bt').value,prv:b.querySelector('.bprv').checked}:null},op.bi);
     (await chk()).filter(x=>!(op.prvOff&&/нет стента основной ветви/.test(x))).forEach(x=>add(res.act,tag+' → '+x,s.name));/* после выключения «ранее уст.» основного стента ещё нет — карточка просит «+ стент», это ожидаемо */
     if(st1&&op.c!='bt'&&st1.bt!==st0.bt)add(res.act,tag+' → техника сменилась сама: '+st0.bt+' → '+st1.bt,s.name);
     if(st1&&st0.prv&&!st1.prv)add(res.act,tag+' → «ранее уст. стент» снялся сам',s.name);
     if(op.c!='bt'){await pick(op.bi,op.c,orig);(await chk()).filter(x=>!(op.prvOff&&/нет стента основной ветви/.test(x))).forEach(x=>add(res.act,tag+' и обратно → '+x,s.name))}}}}catch(error){res.fail.push({name:s.name,error:String(error.message||error)});console.log('SCENARIO FAILED',s.name,String(error.message||error).slice(0,200));if(p.isClosed())throw error;await p.keyboard.press('Escape').catch(()=>{})}finally{res.completed.push(s.name);flush()}}
  await p.close()};
 const q=SC.slice();await Promise.all([...Array(NP)].map(()=>work(q)));await b.close();
 const pr=(t,o)=>{const e=Object.entries(o).sort((a,b)=>b[1].length-a[1].length);console.log(t+': '+e.reduce((a,x)=>a+x[1].length,0)+' случаев, видов '+e.length);e.slice(0,25).forEach(([k,v])=>console.log('  · '+k+' — '+v.length+' (напр. «'+v[0]+'»)'))};
 console.log(`Сценариев ${res.n}, с бифуркацией ${res.nb}, действий ${res.ops}, за ${Math.round((Date.now()-T0)/1000)} с`);
 console.log('— сценариев, где стент привязан неявно (угадывается по ряду): '+(res.impl||0));pr('— расхождения на эталонах',res.base);pr('— расхождения после действий',res.act);console.log('— ошибки страницы: '+res.perr.length+(res.perr.length?' ('+[...new Set(res.perr)].slice(0,3).join(' | ')+')':''));
 console.log('— ошибки выполнения сценариев:',res.fail.length,JSON.stringify(res.fail));flush();if(res.fail.length||res.perr.length)process.exitCode=1;})();
