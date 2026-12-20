// Targeted acceptance for the new controls. Offline file, actual clicks, no real statistics.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const rules=require('./rules.json'),{PNG}=require('pngjs');
const report=process.env.REPORT_DIR||'/tmp/kag-roadmap-audit';
fs.mkdirSync(report,{recursive:true});
const results=[],errors=[];
(async()=>{
 const b=await chromium.launch();
 const step=(p,args)=>p.evaluate(a=>ETR.H[a[0]](...a.slice(1)),args);
 const out=p=>p.evaluate(()=>Object.fromEntries(['o1','o2','o3','o4','o5','o6'].map(id=>[id,document.getElementById(id).value])));
 const rect=l=>l.evaluate(e=>{let r=e.getBoundingClientRect(),s=getComputedStyle(e);return {x:r.x,y:r.y,w:r.width,h:r.height,bg:s.backgroundColor,fs:s.fontSize}});
 const audit=async(p,l,name)=>{
  assert(await l.isVisible(),name+' absent');
  const r=await rect(l);
  assert(r.w>0&&r.h>0,name+' zero size');
  const o=await l.evaluate(e=>{const s=getComputedStyle(e);return {h:Math.round(e.offsetHeight),fs:parseFloat(s.fontSize),overflow:e.scrollWidth>e.clientWidth+2&&s.overflow!=='visible'}});
  assert(rules.R1_размеры.высоты_px.includes(o.h),name+' height '+o.h);
  assert(rules.R1_размеры.шрифты_px.includes(o.fs),name+' font '+o.fs);
  assert(!o.overflow,name+' clipped');
  return r;
 };
 async function run(name,z,fn){
  const p=await b.newPage({viewport:{width:Math.round(1366/z),height:Math.round(900/z)},deviceScaleFactor:4*z});
  p.on('pageerror',e=>errors.push(name+' '+z+': '+e.message));await p.route(/^https?:/,r=>r.abort());
  try{await p.goto(pathToFileURL(process.env.KAG_UI_HTML).href);await p.evaluate(()=>{window._ETR=1;RESET()});await p.waitForTimeout(100);
   const evidence=await fn(p);results.push({name,z,pass:true,evidence});console.log(name,z,'PASS');
  }catch(e){results.push({name,z,pass:false,error:String(e),text:await out(p).catch(()=>({}))});console.log(name,z,'FAIL',String(e).slice(0,500));await p.screenshot({path:path.join(report,name+'-'+z+'-FAIL.png')}).catch(()=>{})}finally{await p.close()}
 }
 async function ink(p,l,name,z,verticalOnly=false){
  await l.scrollIntoViewIfNeeded();
  await p.addStyleTag({content:'.audit-hide-icon::before,.audit-hide-icon::after{visibility:hidden!important;transition:none!important}'});
  const a=PNG.sync.read(await l.screenshot({animations:'disabled'}));
  await l.evaluate(x=>x.classList.add('audit-hide-icon'));
  const b=PNG.sync.read(await l.screenshot({animations:'disabled'}));
  await l.evaluate(x=>x.classList.remove('audit-hide-icon'));
  assert.equal(a.width,b.width);assert.equal(a.height,b.height);
  let minX=a.width,minY=a.height,maxX=-1,maxY=-1;
  for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){let i=4*(y*a.width+x);if(Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2])>60){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}}
  assert(maxX>=0&&maxY>=0,name+' icon not measured');
  const dx=(minX+maxX+1-a.width)/(8*z),dy=(minY+maxY+1-a.height)/(8*z),lim=verticalOnly?rules.R5_центровка.тумблер_px:rules.R5_центровка.одиночная_строчная_и_значки_px;
  assert((verticalOnly||Math.abs(dx)<=lim)&&Math.abs(dy)<=lim,name+' offset '+dx+','+dy);
  return {dx,dy};
 }
 function screenshot(l,name,z){return l.screenshot({path:path.join(report,name+'-'+z+'.png')})}
 try{
 for(const z of rules.среда.масштабы){
  for(const [kind,toggle,check,dr] of [['МРК','mrk','mr','mrd'],['ФРК','frk','fr','frd']]){
   await run('phys-'+toggle,z,async p=>{
    for(let i=0;i<3;i++)await step(p,['v','pm',i,'80']);
    await step(p,['on',toggle]);await step(p,['r','pm',check]);
    const g=p.locator('.row[data-k=pm] .'+dr+' .phys-values'),add=g.locator('.phys-add'),pb=g.locator('.phys-pullback'),slots=g.locator('.phys-slot input');
    await add.click();assert.equal(await slots.count(),2);assert(await pb.isVisible());assert(await add.isVisible());
    assert(await add.evaluate(e=>e.nextElementSibling.matches('.phys-pullback')),'plus must precede Pullback in DOM');
    const plus=await audit(p,add,'plus'),sw=await audit(p,pb,'switch'),cross=await audit(p,g.locator('.phys-remove').first(),'cross');
    assert(await pb.evaluate(e=>getComputedStyle(e,'::before').width==='22px'));
    assert(plus.y<sw.y||plus.x<sw.x,'third plus not before Pullback');
    const centered=[await ink(p,add,'plus',z),await ink(p,g.locator('.phys-remove').first(),'cross',z),await ink(p,pb,'switch',z,true)];
    const INK=require('./inkm3.js');
    const pickers=await g.locator('.phys-third:visible').elementHandles();
    assert.equal(pickers.length,2);
    const pickerInk=await INK(p,pickers);
    assert.equal(pickerInk.length,2,'both third pickers must be measured');
    for(const v of pickerInk)assert(v.off!==null&&Math.abs(v.off)<=rules.R5_центровка.заглавные_и_цифры_px,JSON.stringify(v));
    await screenshot(g,'phys-'+toggle+'-two',z);
    await pb.click();assert(await pb.locator('input').isChecked());await add.click();assert.equal(await slots.count(),3);
    const vals={'0':'0,94','1':'0,87','2':'0,77'};for(let i=0;i<3;i++){let f=slots.nth(i);await f.fill(vals[await f.getAttribute('data-physeg')]);}
    await screenshot(g,'phys-'+toggle+'-three',z);
    const txt=await out(p);assert(txt.o3.includes('0,77')&&!txt.o3.includes('0,94'),txt.o3);
    await g.locator('.phys-remove').last().click();assert.equal(await slots.count(),2);await p.locator('#undo').click();assert.equal(await slots.count(),3);
    return {plus,sw,cross,centered,pickerInk,txt};
   });
  }
  await run('shared-balloon',z,async p=>{
   await step(p,['on','stent']);for(const k of ['pm','ov','pka']){await step(p,['v',k,0,'80']);await step(p,['pd',k,1])}
   const e=p.locator('.srow[data-k=pm] .ent').first();
   await e.locator('.pre2a').click();const pre=[];
   for(const [a,b] of [['eb','eb2'],['eq','eq2']]){
    const global=e.locator('.'+a),local=e.locator('.'+b);const g=await rect(global),l=await rect(local);
    assert.notEqual(g.bg,l.bg,'input background not different '+a);assert.match(await global.getAttribute('aria-description'),/Общий БК:.*ОВ/);assert.equal(await local.getAttribute('aria-description'),'Только этот стент');
    pre.push({a,g,l});
   }
   await screenshot(e.locator('.g-pre'),'shared-pre',z);
   await e.locator('.pb2a').click();
   for(const [a,b] of [['edb','edb2'],['edp','edp2']])assert.notEqual((await rect(e.locator('.'+a))).bg,(await rect(e.locator('.'+b))).bg,'post '+a+' not colored');
   await screenshot(e.locator('.g-post'),'shared-post',z);
   const ov=p.locator('.srow[data-k=ov] .ent').first(),pka=p.locator('.srow[data-k=pka] .ent').first();
   await e.locator('.eb').fill('2,75');await e.locator('.eq').fill('14');
   const marked=x=>x.evaluate(e=>e.closest('.u').classList.contains('balloon-shared'));
   assert(await marked(e.locator('.eb'))&&await marked(ov.locator('.eb'))&&!await marked(pka.locator('.eb')));
   assert(await marked(e.locator('.eq'))&&await marked(ov.locator('.eq'))&&!await marked(pka.locator('.eq')));
   assert.equal(await ov.locator('.eb').inputValue(),'2,75');assert.equal(await ov.locator('.eq').inputValue(),'14');
   assert.match(await ov.locator('.eb').getAttribute('aria-description'),/автоматически из ПМЖВ/);
   await screenshot(ov.locator('.g-pre'),'shared-recipient',z);
   await ov.locator('.eb').fill('3,0');await ov.locator('.eb').blur();assert(!(await marked(ov.locator('.eb'))));assert(!(await marked(e.locator('.eb'))));assert(await marked(ov.locator('.eq'))); // independent diameter override
   await p.locator('#undo').click();assert(await marked(ov.locator('.eb')));
   await e.locator('.pre2x').click();assert(await marked(e.locator('.eb'))&&await marked(ov.locator('.eb')));
   return pre;
  });
  await run('cutting',z,async p=>{
   await step(p,['on','stent']);await step(p,['v','pm',1,'80']);await step(p,['v','ov',1,'85']);
   await p.evaluate(()=>{const s=document.querySelector('.srow[data-k=pm]');addSt(s,'1');upd();BAPT(s.querySelector('.ent'),true);addSt(s,'1');addSt(s,'0');addSt(document.querySelector('.srow[data-k=ov]'),'1');upd()});
   const cut=p.locator('.srow[data-k=pm] .ent.bap'),same=p.locator('.srow[data-k=pm] .ent:not(.bap)').nth(0),diff=p.locator('.srow[data-k=pm] .ent:not(.bap)').nth(1),other=p.locator('.srow[data-k=ov] .ent:not(.bap)').first();
   await cut.locator('.eb').fill('2,75');await same.locator('.eb').fill('2,25');
   const original=await same.locator('.eb').inputValue(),d=await diff.locator('.eb').inputValue(),o=await other.locator('.eb').inputValue();
   const switcher=cut.locator('.bap-cut-label');await audit(p,switcher,'cut switch');const switchInk=await ink(p,switcher,'cut switch',z,true);await switcher.click();assert(await switcher.locator('input').isChecked());
   assert.equal(await same.locator('.eb').inputValue(),'');assert.equal(await same.locator('.eq').inputValue(),'');assert(await same.locator('.eb').evaluate(e=>e.readOnly));
   assert.equal(await diff.locator('.eb').inputValue(),d);assert.equal(await other.locator('.eb').inputValue(),o);
   const text=await out(p);assert.equal((text.o2.match(/режущим (?:баллонным катетером|БК)/gi)||[]).length,1,text.o2);assert(!/выполнена предилатация стеноза средней трети ПМЖВ/i.test(text.o2),text.o2);
   await screenshot(cut,'cut',z);await screenshot(same.locator('.g-pre'),'cut-empty-pre',z);
   await switcher.click();assert.equal(await same.locator('.eb').inputValue(),original);await p.locator('#undo').click();assert.equal(await same.locator('.eb').inputValue(),'');
   return {text,original,d,o,switchInk};
  });
  await run('artery-shunt-plus',z,async p=>{
   await step(p,['v','ov',0,'75']);
   const r=p.locator('.row[data-k=ov]');await r.hover();
   const a=r.locator('.mo');await audit(p,a,'artery plus');const A=await ink(p,a,'artery plus',z);
   await step(p,['q','pm',0,'ш']);const g=p.locator('.grow[data-k=g_pm]');await g.hover();
   const b=g.locator('.mo');await audit(p,b,'shunt plus');const B=await ink(p,b,'shunt plus',z);
   await screenshot(r.locator('.h'),'artery-row',z);await screenshot(g.locator('.h'),'shunt-row',z);
   return {A,B};
  });
  await run('fistula-diameter',z,async p=>{
   await step(p,['v','ov',0,'75']);await step(p,['v','ov',1,'85']);
   const row=p.locator('.row[data-k=ov]');await row.hover();await row.locator('.mo').click();await row.locator('.c:has(.dia)').click();await row.locator('[data-fistula-add]:visible').first().click();
   const card=row.locator('.fistula-card');assert(await card.isVisible());const details=card.locator('details > summary');if(await details.count())await details.click();
   assert(await row.locator('.diad').isVisible());assert.match(await row.locator('.diad .dk').textContent(),/Диаметр/);
   const overflow=await card.evaluate(e=>{const r=e.getBoundingClientRect();return [...e.querySelectorAll('input,select,textarea,button,label')].filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden'&&getComputedStyle(x).opacity!=='0').map(x=>[x.getBoundingClientRect(),x.className]).filter(([q])=>q.left<r.left-1||q.right>r.right+1).map(([,s])=>s)});
   assert.deepEqual(overflow,[]);await screenshot(row.locator('.det'),'fistula-diameter',z);
   return {overflow};
  });
  await run('clear-pci',z,async p=>{
   await step(p,['v','pm',0,'85']);const base=await out(p);assert(!(await p.locator('#clear-pci').isVisible()));
   await step(p,['on','stent']);await step(p,['pd','pm',1]);await step(p,['f','ez',['3018']]);await step(p,['on','ivus']);
   const btn=p.locator('#clear-pci'),r=await audit(p,btn,'clear PCI');assert(await btn.evaluate(e=>e.nextElementSibling.id==='rst'));
   await screenshot(p.locator('.tbar'),'reset-buttons',z);
   const before=await out(p);await btn.click();assert.equal(await p.locator('.srow .ent').count(),0);assert.equal((await out(p)).o1,base.o1);
   await p.locator('#undo').click();assert.equal((await out(p)).o2,before.o2);
   return r;
  });
 }
 }finally{await b.close();fs.writeFileSync(path.join(report,'roadmap-ui.json'),JSON.stringify({results,errors},null,2))}
 console.log('SUMMARY',JSON.stringify({total:results.length,passed:results.filter(x=>x.pass).length,failures:results.filter(x=>!x.pass).map(({name,z,error})=>({name,z,error})),errors}));assert.deepEqual(errors,[]);assert(results.every(x=>x.pass));
})().catch(e=>{console.error(e);process.exit(1)});
