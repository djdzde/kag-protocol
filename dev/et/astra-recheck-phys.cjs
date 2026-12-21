const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
(async()=>{const b=await chromium.launch();let n=0;
 const read=p=>p.evaluate(()=>Object.fromEntries(['o1','o2','o3','o5'].map(k=>[k,$('#'+k).value])));
 const fail=(t,pat,label)=>assert.match(t,pat,label+' '+t);
 const full=(kind,v,negative=false)=>new RegExp(kind+' '+v+' (?:–|—) гемодинамически '+(negative?'не':'')+'значимое поражение');
 async function setup(k='pm',v=['','75',''],methods=['mrk'],mode=0,stent=true,at=1){
  const p=await b.newPage({viewport:{width:1366,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(process.env.KAG).href);
  await p.evaluate(({k,v,methods,mode,stent,at})=>{window._ETR=1;RESET();if(k.startsWith('g_'))confirmGraftTargets(new Set([k.slice(2)]));for(const m of methods)$('#'+m).checked=true;const r=row(k);$$('.v',r).forEach((f,i)=>f.value=v[i]);for(const m of methods)$('.'+(m==='mrk'?'mr':'fr'),r).checked=true;$('#stent').checked=stent;$('#st2').checked=mode>0;$('#nkg').checked=mode===2;upd();if(stent){addSt($('.srow[data-k='+k+']'),String(at));upd()}},{k,v,methods,mode,stent,at});
  if(stent){await p.locator('.srow[data-k='+k+'] .ent .ez').fill('3018');await p.locator('.srow[data-k='+k+'] .ent .ez').blur()}
  return {p,k,errors};
 }
 const group=(s,method)=>s.p.locator('.row[data-k='+s.k+'] .'+(method==='mrk'?'mrd':'frd'));
 async function pb(s,m,arr){let g=group(s,m);await g.locator('.phys-pullback').click();for(const [i,v] of arr.entries())if(v)await g.locator('.phys-pbv').nth(i).fill(v);await g.locator('.phys-pbv').last().blur()}
 async function loc(s,m,arr){let g=group(s,m);for(let i=1;i<arr.length;i++)await g.locator('.phys-add').click();for(const [i,v] of arr.entries()){const f=g.locator('.phys-slot input').nth(i);await f.fill(v);await f.blur()}}
 async function done(s,label){assert.deepEqual(s.errors,[]);await s.p.close();console.log('PASS',++n,label)}
 try{
 // Ordinary positive and negative single measurements, all document types, native and graft.
 for(const k of (process.env.PHASE==='mixed'?[]:['pm','g_pm']))for(const [m,kind,pos,neg] of [['mrk','МРК','0,76','0,96'],['frk','ФРК','0,79','0,92']])for(const [v,negative] of [[pos,false],[neg,true]]){
  const s=await setup(k,['','75',''],[m]);await loc(s,m,[v]);let t=await read(s.p);
  for(const id of ['o1','o3','o5']){fail(t[id],full(kind,v,negative),id);assert(t[id].includes('75%'))}
  fail(t.o2,new RegExp(v+' \\(гемодинамически '+(negative?'не':'')+'значимое поражение\\)'), 'ordinary PCI');
  await done(s,k+' '+kind+' '+v);
 }
 // Specific P0: ordinary FFR in proximal and middle, separate MRK pullback; tested in all three modes.
 for(const k of ['pm','g_pm'])for(const mode of [0,1,2]){
  const s=await setup(k,['80','55',''],['mrk','frk'],mode,true,1);
  await loc(s,'frk',['0,92','0,76']);await pb(s,'mrk',['','','0,85']);
  const t=await read(s.p);console.log('EPIC',k,mode,t.o5);fail(t.o5,/в проксимальной трети стенозирован[а]? до 80% \(ФРК 0,92 – гемодинамически незначимое поражение\), в средней трети — до 55% \(ФРК 0,76 – гемодинамически значимое поражение\)\. При протяжке по /,'P0');fail(t.o5,full('МРК','0,85'));
  assert.equal((t.o5.match(/ФРК 0,92/g)||[]).length,1);assert.equal((t.o5.match(/ФРК 0,76/g)||[]).length,1);assert.equal((t.o5.match(/МРК 0,85/g)||[]).length,1);
  for(const id of mode===0?['o1','o3']:['o1']){if(t[id])for(const v of ['80%','55%','0,92','0,76','0,85'])assert(t[id].includes(v),id+' '+v)}
  fail(t.o2,/ФРК .*в проксимальной трети — 0,92 \(гемодинамически незначимое поражение\)/,'localized PCI proximal');fail(t.o2,/ФРК .*в средней трети — 0,76 \(гемодинамически значимое поражение\)/,'localized PCI middle');
  await done(s,k+' mixed local FFR and MRK pullback '+mode);
 }
 // Inverse methods, and pullback only: minimum measure stays vessel-level, treated lesser lesion preserved.
 {const s=await setup('pm',['80','55',''],['mrk','frk']);await loc(s,'mrk',['0,97','0,85']);await pb(s,'frk',['0,96','0,81','0,79']);const t=await read(s.p);fail(t.o5,/80% \(МРК 0,97 – гемодинамически незначимое поражение\).*55% \(МРК 0,85 – гемодинамически значимое поражение\).*При протяжке.*ФРК 0,79 – гемодинамически значимое поражение/,'inverse');await done(s,'inverse methods')}
 {const s=await setup('pm',['80','55',''],['mrk']);await pb(s,'mrk',['0,97','0,90','0,85']);const t=await read(s.p);fail(t.o5,/80%.*55%.*При протяжке.*МРК 0,85 – гемодинамически значимое поражение/,'treated low pct');await done(s,'treated lesser lesion without local index')}
 {const s=await setup('pm',['','75',''],['mrk']);await pb(s,'mrk',['0,97','0,90','0,84']);for(const box of await group(s,'mrk').locator('.phys-diff').all())await box.click();const t=await read(s.p);fail(t.o5,/ПМЖВ в средней трети стенозирована до 75% \(МРК 0,84 – гемодинамически значимое поражение диффузного характера\)/,'single diffuse compact');await done(s,'single diffuse compact')}
 {const s=await setup('pm',['','75',''],['mrk','frk']);await loc(s,'frk',['0,92']);await pb(s,'mrk',['','','0,85']);const t=await read(s.p);fail(t.o5,/75% \(ФРК 0,92 – гемодинамически незначимое поражение\).*При протяжке.*МРК 0,85 – гемодинамически значимое поражение/,'general mixed');await done(s,'single stenosis both methods')}
 {const s=await setup('pm',['','75',''],['mrk'],0,false);await pb(s,'mrk',['','','0,85']);const t=await read(s.p);assert(!t.o5.includes('МРК 0,85'));await done(s,'untreated artery not in epic')}
 console.log('TOTAL',n);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
