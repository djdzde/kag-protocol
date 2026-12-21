const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
(async()=>{const b=await chromium.launch();let n=0;
 const read=p=>p.evaluate(()=>Object.fromEntries(['o1','o2','o3','o5'].map(k=>[k,$('#'+k).value])));
 const fail=(t,pat,label)=>assert.match(t,pat,label+' '+t);
 async function setup({k='ov',targets=[['vtk','90','']],v=['50','',''],an='',meth=['mrk'],mode=0,site='s0',lvga=false,right=false,stent=true,bap=false,other=false}={}){
  const p=await b.newPage({viewport:{width:1366,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(process.env.KAG).href);
  await p.evaluate(({k,targets,v,an,meth,mode,site,lvga,right,stent,bap,other})=>{
   window._ETR=1;RESET();if(lvga){LS.pz=LS.pz||{};LS.pz.lvga=true}
   confirmGraftTargets(new Set(right?['pm']:[k]),right?k:'');
   for(const m of meth)$('#'+m).checked=true;
   const r=row('g_'+k);$$('.v',r).forEach((f,i)=>f.value=v[i]??'');if(an)$('.va',r).value=an;
   for(const m of meth) $('.'+(m==='mrk'?'mr':'fr'),r).checked=true;
   $('#stent').checked=stent;$('#st2').checked=mode>0;$('#nkg').checked=mode===2;upd();
   for(const [target,sv,av,oc] of targets)ETR.H.sq(k,target,sv,av,oc);
   if(other){$$('.v',row('pka'))[1].value='80';upd();addSt($('.srow[data-k=pka]'),'1');$('.ez',$('.srow[data-k=pka] .ent')).value='3018';upd()}
   if(stent){const sr=$('.srow[data-k=g_'+k+']');addSt(sr,site==='first'?'a':'1');upd();if(site&&site!=='first'){const q=$('.ent .esq',sr);q.value=site;q.dispatchEvent(new Event('change',{bubbles:true}));upd()}if(bap){BAPT($('.ent',sr),true);upd()}}
  },{k,targets,v,an,meth,mode,site,lvga,right,stent,bap,other});
  if(stent&&!bap){await p.locator('.srow[data-k=g_'+k+'] .ent .ez').fill('3018');await p.locator('.srow[data-k=g_'+k+'] .ent .ez').blur()}
  return {p,k,errors};
 }
 const group=(s,method)=>s.p.locator('.row[data-k=g_'+s.k+'] .'+(method==='mrk'?'mrd':'frd'));
 async function pb(s,m,arr){let g=group(s,m);await g.locator('.phys-pullback').click();for(const [i,v] of arr.entries())if(v)await g.locator('.phys-pbv').nth(i).fill(v);await g.locator('.phys-pbv').last().blur()}
 async function loc(s,m,arr){const g=group(s,m);for(let i=1;i<arr.length;i++)await g.locator('.phys-add').click();for(const [i,v] of arr.entries()){const f=g.locator('.phys-slot input').nth(i);await f.fill(v);await f.blur()}}
 function common(t){for(const id in t)assert(!/по секвенциальный|по шунт из/i.test(t[id]),id+': '+t[id]);}
 async function done(s,label){const t=await read(s.p);common(t);assert.deepEqual(s.errors,[]);await s.p.close();console.log('PASS',++n,label)}
 try{
 if(process.env.SEQ_EXTRA_ONLY!=="1"){
 // Exact Astra P0 and wording across all three modes.
 for(const mode of [0,1,2]){const s=await setup({mode});await pb(s,'mrk',['','','0,85']);const t=await read(s.p);console.log('EPIC',mode,t.o5);fail(t.o5,/Секвенциальный АКШ к ОВ и ВТК: в проксимальной трети стенозирован до 50%, межанастомозный сегмент ОВ–ВТК стенозирован до 90%\. При протяжке по секвенциальному АКШ к ОВ и ВТК: МРК 0,85 – гемодинамически значимое поражение/,'Astra P0');fail(t.o2,/Протяжка МРК по секвенциальному АКШ к ОВ и ВТК/,'PCI grammar');fail(t.o2,/имплантирован в межанастомозном сегменте ОВ–ВТК/,'PCI location');await done(s,'P0 mode '+mode)}
 // Every site of a real 3-target graft retained, including the first and both subsequent anastomoses.
 for(const site of ['s0','a0','s1','a1','first']){const s=await setup({targets:[['vtk','90','76'],['zbvo','88','64']],v:['50','55',''],an:'62',site});await pb(s,'mrk',['0,97','0,91','0,85']);const t=await read(s.p);
  for(const re of [/в проксимальной трети стенозирован до 50%/,/в средней трети — до 55%/,/анастомоз с ОВ стенозирован до 62%/,/межанастомозный сегмент ОВ–ВТК стенозирован до 90%/,/анастомоз с ВТК стенозирован до 76%/,/межанастомозный сегмент ВТК–ЗБВ ОВ стенозирован до 88%/,/анастомоз с ЗБВ ОВ стенозирован до 64%/,/При протяжке по секвенциальному АКШ к .*: МРК 0,85 – гемодинамически значимое поражение/])fail(t.o5,re,'all anatomy '+site);
  await done(s,'three targets '+site)}
 // Ordinary localized FFR belongs to its own third, not an anastomotic site or the pullback.
 for(const [ord,pull,values,pbv] of [['frk','mrk',['0,92','0,76'],'0,85'],['mrk','frk',['0,96','0,84'],'0,78']]){const s=await setup({v:['80','55',''],meth:[ord,pull],an:'65'});await loc(s,ord,values);await pb(s,pull,['','',''+pbv]);const t=await read(s.p);const ok=ord==='frk'?'ФРК':'МРК',pk=pull==='frk'?'ФРК':'МРК';
  fail(t.o5,new RegExp('80% \\('+ok+' '+values[0]+' – гемодинамически незначимое поражение\\), в средней трети — до 55% \\('+ok+' '+values[1]+' – гемодинамически значимое поражение\\).*межанастомозный сегмент ОВ–ВТК стенозирован до 90%\\. При протяжке.*'+pk+' '+pbv+' – гемодинамически значимое поражение'),'mixed methods');
  await done(s,ord+' local + '+pull+' pullback')}
 {const s=await setup({meth:[],targets:[['vtk','90','75'],['zbvo','80','65']],v:['50','',''],an:'60'});const t=await read(s.p);for(const v of ['50%','60%','90%','75%','80%','65%'])assert(t.o5.includes(v),t.o5);assert(!t.o5.includes('протяжке'));await done(s,'sequential without physiology')}
 {const s=await setup({meth:[],targets:[['vtk','90','75'],['zbvo','99','97',true]],v:['50','',''],an:'60'});const t=await read(s.p);fail(t.o5,/межанастомозный сегмент ОВ–ВТК стенозирован до 90%/,'before occlusion');fail(t.o5,/окклюзия межанастомозного сегмента ВТК–ЗБВ ОВ/,'occlusion');assert(!t.o5.includes('99%')&&!t.o5.includes('97%'),t.o5);await done(s,'occlusion suppresses downstream unvisualized stenoses')}
 {const s=await setup({k:'pm',targets:[['dv','90','75']],lvga:true});await pb(s,'mrk',['','','0,85']);const t=await read(s.p);for(const id of ['o2','o5'])fail(t[id],/по секвенциальному шунту из левой внутренней грудной артерии \(ЛВГА\) к ПМЖВ и ДВ/,'dative LVGA '+id);await done(s,'LVGA sequential grammar')}
 {const s=await setup({k:'ov',targets:[],v:['80','',''],an:'55',site:'first'});await pb(s,'mrk',['','','0,85']);const t=await read(s.p);fail(t.o5,/дистального анастомоза до 55%/,'treated non-seq anastomosis');assert(t.o5.includes('80%')&&t.o5.includes('МРК 0,85'),t.o5);await done(s,'nonsequential treated anastomosis retained')}
 {const s=await setup({meth:[],v:['','',''],bap:true,other:true});const t=await read(s.p);fail(t.o5,/межанастомозный сегмент ОВ–ВТК стенозирован до 90%/,'BAP-only graft retained alongside other stent');await done(s,'BAP graft + native stent')}
 {const s=await setup({stent:false});await pb(s,'mrk',['','','0,85']);const t=await read(s.p);assert(!t.o5.includes('90%')&&!t.o5.includes('МРК 0,85'),t.o5);await done(s,'untreated sequential excluded from epic')}
 }
 // No proximal lesion must not produce an unlabeled maximum or duplicate the treated site.
 {const s=await setup({v:['','',''],an:'',targets:[['vtk','90','']],site:'s0'});await pb(s,'mrk',['','','0,85']);const t=await read(s.p);fail(t.o5,/межанастомозный сегмент ОВ–ВТК стенозирован до 90%\. При протяжке/,'isolated sequential segment');assert.equal((t.o5.match(/90%/g)||[]).length,1);await done(s,'only interanastomotic lesion')}
 {const s=await setup({v:['','',''],an:'62',targets:[['vtk','','88']],site:'a0',meth:['frk']});await pb(s,'frk',['','','0,76']);const t=await read(s.p);fail(t.o5,/анастомоз с ОВ стенозирован до 62%, анастомоз с ВТК стенозирован до 88%\. При протяжке.*ФРК 0,76 – гемодинамически значимое поражение/,'anastomoses only');await done(s,'only anastomoses')}
 {const s=await setup({k:'ov',targets:[],v:['','75',''],an:'',site:'',lvga:true,right:true});await pb(s,'mrk',['','','0,85']);const t=await read(s.p);fail(t.o2,/по шунту из ПВГА к ОВ/,'right mammary dative');await done(s,'right mammary grammar')}
 console.log('TOTAL',n);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
