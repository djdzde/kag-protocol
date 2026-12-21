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
  if(process.env.KAG_AUDIT_ONLY&&!process.env.KAG_AUDIT_ONLY.split(",").includes(name))return;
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
    assert(await add.evaluate(e=>{let n=e.nextElementSibling;while(n&&n.hidden)n=n.nextElementSibling;return n?.matches('.phys-pullback')}),'visible plus must precede Pullback');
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
    return {plus,sw,cross,centered,pickerInk};
   });
   await run('pullback-'+toggle,z,async p=>{
    for(let i=0;i<3;i++)await step(p,['v','pm',i,'80']);
    await step(p,['on',toggle]);await step(p,['r','pm',check]);
    const g=p.locator('.row[data-k=pm] .'+dr+' .phys-values'),add=g.locator('.phys-add'),pb=g.locator('.phys-pullback'),slots=g.locator('.phys-slot input');
    assert(await pb.isVisible());
    await pb.click();assert(await pb.locator('input').isChecked());assert(!await add.isVisible());assert.equal(await g.locator('.phys-pbv:visible').count(),3);
    const vals=['0,94','0,87','0,77'];for(let i=0;i<3;i++){await g.locator('.phys-pbv').nth(i).fill(vals[i]);await g.locator('.phys-pbd').nth(i).fill('0,06')}
    const dims=()=>g.locator('.phys-pb-grid').evaluate(e=>[...e.querySelectorAll('input,label')].map(x=>{const b=x.getBoundingClientRect();return [b.x,b.y,b.width,b.height]}));const before=await dims();await g.locator('.phys-diff').last().click();assert.deepEqual(await dims(),before);
    await screenshot(g,'phys-'+toggle+'-three',z);
    const txt=await out(p);assert(txt.o3.includes('0,77')&&!txt.o3.includes('0,94'),txt.o3);
    await g.locator('.phys-pb-help').click();assert(await p.locator('.phys-pb-tip').isVisible());assert.match(await p.locator('.phys-pb-tip').innerText(),/ΔМРК ≥ 0,03.*ΔФРК ≥ 0,05/);await p.keyboard.press('Escape');assert.equal(await p.locator('.phys-pb-tip').count(),0);
    await pb.click();assert.equal(await slots.count(),3);await p.locator('#undo').click();assert(await pb.locator('input').isChecked());assert.equal(await g.locator('.phys-pbv:visible').count(),3);
    return {txt};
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
   const crosses=[await ink(p,e.locator('.pre2x'),'second pre cross',z),await ink(p,e.locator('.pb2x'),'second post cross',z)];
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
   return {pre,crosses};
  });
  await run('cutting',z,async p=>{
   await step(p,['on','stent']);await step(p,['v','pm',1,'80']);await step(p,['v','ov',1,'85']);
   await p.evaluate(()=>{const s=document.querySelector('.srow[data-k=pm]');addSt(s,'1');upd();BAPT(s.querySelector('.ent'),true);addSt(s,'1');addSt(s,'0');addSt(document.querySelector('.srow[data-k=ov]'),'1');upd()});
   const cut=p.locator('.srow[data-k=pm] .ent.bap'),same=p.locator('.srow[data-k=pm] .ent:not(.bap)').nth(0),diff=p.locator('.srow[data-k=pm] .ent:not(.bap)').nth(1),other=p.locator('.srow[data-k=ov] .ent:not(.bap)').first();
   await cut.locator('.eb').fill('2,75'); // ordinary predilatation on the other card remains automatic
   const original=await same.locator('.eb').inputValue(),d=await diff.locator('.eb').inputValue(),o=await other.locator('.eb').inputValue();
   const switcher=cut.locator('.bap-cut-label');await audit(p,switcher,'cut switch');const switchInk=await ink(p,switcher,'cut switch',z,true);await switcher.click();assert(await switcher.locator('input').isChecked());
   assert.equal(await same.locator('.eb').inputValue(),'');assert.equal(await same.locator('.eq').inputValue(),'');assert(!await same.locator('.eb').evaluate(e=>e.readOnly),"cut-first ordinary diameter must remain editable");
   assert.equal(await diff.locator('.eb').inputValue(),d);assert.equal(await other.locator('.eb').inputValue(),o);
   const text=await out(p);assert.equal((text.o2.match(/режущим (?:баллонным катетером|БК)/gi)||[]).length,1,text.o2);assert(!/выполнена предилатация стеноза средней трети ПМЖВ/i.test(text.o2),text.o2);
   await screenshot(cut,'cut',z);await screenshot(same.locator('.g-pre'),'cut-empty-pre',z);
   await switcher.click();assert.equal(await same.locator('.eb').inputValue(),original);await p.locator('#undo').click();assert.equal(await same.locator('.eb').inputValue(),'');
   return {text,original,d,o,switchInk};
  });
  await run('cutting-after-manual',z,async p=>{
   await step(p,['on','stent']);await step(p,['v','pm',1,'90']);
   await p.evaluate(()=>{const s=document.querySelector('.srow[data-k=pm]');addSt(s,'1');upd()});
   const card=p.locator('.srow[data-k=pm] .ent:not(.bap)').first(),cut=p.locator('.srow[data-k=pm] .ent.bap');
   assert.equal(await p.locator('[data-pdcut]').count(),0,'automatic default must not offer extra cutting step');
   await card.locator('.eb').fill('2,25');await card.locator('.eq').fill('14');await card.locator('.ez').fill('3018');await card.locator('.ez').blur();
   await card.locator('.pre2a').click();await card.locator('.eb2').fill('2,5');await card.locator('.eq2').fill('16');await card.locator('.eq2').blur();
   const before=await out(p);const plus=p.locator('[data-pdcut]');assert.equal(await plus.count(),1);
   await plus.locator('xpath=../..').hover();await plus.click();
   assert.equal(await cut.count(),1,'cut card inserted');
   assert(await cut.locator('.bap-cut').isChecked());assert.equal(await card.locator('.eb').inputValue(),'2,25');assert.equal(await card.locator('.eq').inputValue(),'14');assert.equal(await card.locator('.eb2').inputValue(),'2,5');assert.equal(await card.locator('.eq2').inputValue(),'16');assert(await card.locator('.pre2on').isChecked());
   await cut.locator('.eb').fill('2,75');await cut.locator('.eq').fill('10');await cut.locator('.eq').blur();
   const actual=await out(p);
   const p1=actual.o2.indexOf('выполнена предилатация'),p2=actual.o2.search(/режущим (?:баллонным катетером|БК)/i),p3=actual.o2.search(/имплантирован/i);
   assert(p1>=0&&p1<p2&&p2<p3,actual.o2);assert.equal((actual.o2.match(/режущим (?:баллонным катетером|БК)/gi)||[]).length,1);assert.match(actual.o2,/2,25 мм/);assert.match(actual.o2,/2,5 мм/);assert.match(actual.o2,/2,75 мм/);
   const ribbon=await p.evaluate(()=>[...document.querySelectorAll('#stline .mb')].map(e=>e.innerText));
   assert.match(ribbon[1],/Режущий БК/);assert.match(ribbon[0],/2,25/);assert.equal(ribbon.length,3);assert.equal(await p.locator('[data-pdcut]').count(),0);assert.equal(await p.locator('[data-pdreset]').count(),0,"linked clinical order must not be reset");
   assert.deepEqual(await p.evaluate(()=>[...document.querySelector('.srow[data-k=pm] .ent.bap').querySelectorAll('.es')].map(e=>e.checked)),[false,true,false]);
   await screenshot(p.locator('#stline'),'cut-inserted-ribbon',z);
   await cut.locator('[data-del]').click();assert.equal(await cut.count(),0);assert.equal(await card.locator('.eb').inputValue(),'2,25');await p.locator('#undo').click();assert.equal(await cut.count(),1);assert.equal((await out(p)).o2,actual.o2);
   return {before,actual,ribbon};
  });
  await run('cutting-picker',z,async p=>{
   await step(p,['on','stent']);for(const i of [1,0]){await step(p,['v','pm',i,'90']);await p.evaluate(i=>{addSt(document.querySelector('.srow[data-k=pm]'),String(i));upd()},i)}
   const pm=p.locator('.srow[data-k=pm] .ent:not(.bap)').first(),second=p.locator('.srow[data-k=pm] .ent:not(.bap)').nth(1);
   for(const c of [pm,second]){await c.locator('.eb').fill('2,25');await c.locator('.eq').fill('14');await c.locator('.eq').blur()}
   const plus=p.locator('[data-pdcut]').first();await plus.locator('xpath=../..').hover();await plus.click();
   const menu=p.locator('#stadd .stpp.pd-cut-picker');assert(await menu.isVisible());assert.equal(await menu.locator('[data-cutafter]').count(),2);
   for(const button of await menu.locator('[data-cutafter]').all()){await audit(p,button,'cut target');const got=await button.evaluate(e=>{const a=getComputedStyle(e),b=getComputedStyle(document.querySelector('#stadd [data-addbap]'));return ['fontSize','borderRadius','paddingLeft','paddingRight','backgroundColor'].every(k=>a[k]===b[k])});assert(got,'R12 new target style differs')}
   await screenshot(menu,'cut-picker',z);await menu.locator('[data-cutafter]').filter({hasText:/ П$/}).click();const c=p.locator('.srow[data-k=pm] .ent.bap');assert.equal(await c.count(),1);assert.deepEqual(await c.locator('.es').evaluateAll(a=>a.map(e=>e.checked)),[true,false,false]);assert.equal(await pm.locator('.eb').inputValue(),'2,25');assert.equal(await second.locator('.eb').inputValue(),'2,25');
   return await out(p);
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
   const card=row.locator('.fistula-card');assert(await card.isVisible());
   const drain=card.locator('[data-fistula-field=drainage]');await drain.click();const popup=p.locator('#accpop');assert(await popup.isVisible(),'custom fistula list not opened');await popup.locator('[data-v=pt]').click();
   const conclusion=card.locator('.fistula-toggle:has([data-fistula-field=conclusion])');await audit(p,conclusion,'fistula conclusion switch');const fInk=await ink(p,conclusion,'fistula conclusion switch',z,true);
   await conclusion.click();assert(await conclusion.locator('input').isChecked());assert(/коронарно-лёгочная фистула/i.test((await out(p)).o3));
   await conclusion.click();assert(!(await conclusion.locator('input').isChecked()));assert(!/коронарно-лёгочная фистула/i.test((await out(p)).o3));
   const details=card.locator('details > summary');if(await details.count())await details.click();
   for(const name of ['feeder','aneurysm']){
    const label=card.locator('.fistula-toggle:has([data-fistula-field='+name+'])');await audit(p,label,name);await ink(p,label,name,z,true);await label.click();assert(await label.locator('input').isChecked());assert(await card.locator('details').evaluate(e=>e.open));
   }
   const remove=card.locator('[data-fistula-remove]');await audit(p,remove,'fistula cross');const cross=await ink(p,remove,'fistula cross',z);
   assert.equal(await card.locator('input[type=checkbox]').count(),await card.locator('input[type=checkbox][role=switch]').count(),'bare checkbox remains');
   assert(await row.locator('.diad').isVisible());assert.match(await row.locator('.diad .dk').textContent(),/Диаметр/);
   const overflow=await card.evaluate(e=>{const r=e.getBoundingClientRect();return [...e.querySelectorAll('input,select,textarea,button,label')].filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden'&&getComputedStyle(x).opacity!=='0').map(x=>[x.getBoundingClientRect(),x.className]).filter(([q])=>q.left<r.left-1||q.right>r.right+1).map(([,s])=>s)});
   assert.deepEqual(overflow,[]);await screenshot(row.locator('.det'),'fistula-diameter',z);
   return {overflow,fInk,cross};
  });
  await run('recan-toggle',z,async p=>{
   await step(p,['q','pka',1,'х']);await step(p,['on','stent']);
   await p.locator('.srow[data-k=pka] [data-addrecan]:visible').click();
   const e=p.locator('.srow .ent.recan'),label=e.locator('.recan-sub-toggle');await audit(p,label,'subintimal switch');const center=await ink(p,label,'subintimal switch',z,true);
   await label.click();assert(await label.locator('input').isChecked());assert.match((await out(p)).o2,/субинтимальный ход/);
   await screenshot(e,'recan-toggle',z);await p.locator('#undo').click();assert(!(await label.locator('input').isChecked()));
   return center;
  });
  await run('graft-multiple',z,async p=>{
   await step(p,['q','ov',0,'ш']);await step(p,['r','g_ov','gdm']);await step(p,['rs','g_ov','gma','12']);await step(p,['rs','g_ov','gmp','85']);
   const g=p.locator('.grow[data-k=g_ov]'),label=g.locator('.graft-multiple-toggle');await label.evaluate(e=>{document.activeElement?.blur();e.scrollIntoView({block:'center'})});await p.waitForTimeout(150);await audit(p,label,'graft multiple switch');const center=await ink(p,label,'graft multiple switch',z,true);await label.click();assert(await label.locator('input').isChecked());assert.match((await out(p)).o1,/множественными участками сужения просвета до 85%/);
   await screenshot(label,'graft-multiple',z);
   return center;
  });
  await run('graft-chooser',z,async p=>{
   await p.locator('#addt').click();await p.locator('#addg').click();const d=p.locator('#graft-targets');assert(await d.isVisible());
   const opts=d.locator('.graft-target-option');assert(await opts.count()>=2);await audit(p,opts.first(),'graft target row');await opts.first().click();await opts.nth(1).click();assert.equal(await d.locator('.graft-target-option input:checked').count(),2);await screenshot(d,'graft-choice',z);assert.equal(await d.locator('button[value=apply]').getAttribute('title'),'Добавить выбранные шунты');await d.locator('button[value=apply]').click();await p.waitForFunction(()=>document.querySelectorAll('.row:not(.grow) .cabg:checked').length===2);assert.equal(await p.locator('.row:not(.grow) .cabg:checked').count(),2);return true;
  });
  async function openGraft(p){
   if(!await p.locator('#addg').isVisible())await p.locator('#addt').click();
   await p.locator('#addg').click();const d=p.locator('#graft-targets');assert(await d.isVisible());return d;
  }
  async function selectRight(p,key,d){
   const sw=d.locator('.graft-right-toggle');await audit(p,sw,'right mammary switch');await sw.click();assert(await d.locator('.graft-right-field').isVisible());assert(!(await d.locator('button[value=apply]').isEnabled()),"right target must be selected");
   const a=d.locator('[data-graft-right-choice="'+key+'"]');await a.click();assert.equal(await a.getAttribute('aria-pressed'),'true');assert.equal(await d.locator('.graft-right-option[aria-pressed=true]').count(),1);return a;
  }
  await run('right-graft-default',z,async p=>{
   await step(p,['r','pm','cabg']);const before=await out(p);
   let d=await openGraft(p);
   const other=d.locator('.graft-target-option').filter({hasText:/^\s*ДВ$/});await other.first().click();
   await selectRight(p,'ov',d);assert(await d.locator('[data-graft-right-choice=dv]').isDisabled());assert(await d.locator('.graft-target-option').filter({hasText:/^\s*ОВ$/}).locator('input').isDisabled());
   await d.locator('#graft-right-toggle').press('Escape');await p.waitForFunction(()=>!document.querySelector('#graft-targets'));assert.equal(await p.evaluate(()=>gRightTarget()),"");assert.equal((await out(p)).o1,before.o1);
   d=await openGraft(p);await d.locator('.graft-target-option').filter({hasText:/^\s*ДВ$/}).first().click();await selectRight(p,'ov',d);
   // One selection replacing another, preserved ordinary check.
   await d.locator('[data-graft-right-choice=pka]').click();assert.equal(await d.locator('.graft-right-option[aria-pressed=true]').count(),1);await d.locator('[data-graft-right-choice=ov]').click();assert.equal(await d.locator('.graft-right-option[aria-pressed=true]').count(),1);assert.equal(await d.locator('.graft-target-option input:checked').count(),1);
   const ok=d.locator('button[value=apply]');const INK=require('./inkm3.js'),okInk=await INK(p,[await ok.elementHandle()]);assert(okInk.length===1&&okInk[0].off!==null&&Math.abs(okInk[0].off)<=rules.R5_центровка.заглавные_и_цифры_px,JSON.stringify(okInk));
   for(const b of await d.locator('.graft-right-option').elementHandles())assert(await b.getAttribute('aria-label'));
   await screenshot(d,'right-graft-picker',z);
   await d.locator('button[value=apply]').click();await p.waitForFunction(()=>gRightTarget()==="ov");
   const state=await p.evaluate(()=>({g:grafts(),right:gRightTarget(),tags:STATC()}));assert(state.g.some(x=>x.k==="pm"&&x.t==="МКШ"));assert(state.g.some(x=>x.k==="ov"&&x.t==="МКШ"));assert(state.g.some(x=>x.k==="dv"&&x.t==="АКШ"));assert(state.tags.includes("шунт пМКШ")&&state.tags.includes("шунт лМКШ"));
   assert.match(await p.locator('.grow[data-k=g_pm] .gl').textContent(),/лМКШ/);assert.match(await p.locator('.grow[data-k=g_ov] .gl').textContent(),/пМКШ/);
   const t=await out(p);assert.match(t.o1,/левого маммарокоронарного шунта \(лМКШ\) к ПМЖВ/);assert.match(t.o1,/правого маммарокоронарного шунта \(пМКШ\) к ОВ/);assert.match(t.o3,/шунтирования ПМЖВ левой внутренней грудной артерией \(лМКШ\)/);assert.match(t.o3,/шунтирования ОВ правой внутренней грудной артерией \(пМКШ\)/);
   assert.equal((t.o1.match(/\(пМКШ\)/g)||[]).length,1);assert.equal((t.o1.match(/\(лМКШ\)/g)||[]).length,1);
   await p.locator('#undo').click();assert.equal(await p.evaluate(()=>gRightTarget()),"");assert.equal((await out(p)).o1,before.o1);
   return {state,t};
  });
  await run('right-graft-personal',z,async p=>{
   await step(p,['pz',{lvga:1}]);await step(p,['r','pm','cabg']);
   const d=await openGraft(p);assert.match(await d.locator('.graft-right-toggle').textContent(),/Правая ВГА/);await selectRight(p,'ov',d);await d.locator('button[value=apply]').click();await p.waitForFunction(()=>gRightTarget()==="ov");
   await step(p,['r','g_ov','gdm']);await step(p,['rs','g_ov','gma','all']);await step(p,['rs','g_ov','gmp','95']);
   const t=await out(p);assert.match(t.o1,/из правой внутренней грудной артерии \(ПВГА\) к ОВ/);assert.match(t.o1,/из левой внутренней грудной артерии \(ЛВГА\) к ПМЖВ/);assert.match(t.o3,/шунтирования ПМЖВ левой внутренней грудной артерией \(ЛВГА\)/);assert.match(t.o3,/ПВГА к ОВ проходим, дегенеративно изменён на всём протяжении с сужением просвета до 95%/);
   await step(p,['r','g_ov','gstr']);const eff=await out(p);assert.match(eff.o3,/ПВГА к ОВ прослеживается на всём протяжении в виде нитевидного канала \(эффект струны\)/);assert(!eff.o3.includes("ПВГА к ОВ проходим"));
   await step(p,['v','g_ov',1,'80']);await step(p,['on','stent']);await step(p,['pd','g_ov',3]);await step(p,['f','ez',['3018']]);const op=await out(p);assert.match(op.o2,/правой внутренней грудной артерии \(ПВГА\)/);assert.equal(op.o2.indexOf("ПВГА"),op.o2.indexOf("(ПВГА)")+1,"the first mention must be expanded");assert(!op.o2.includes("АКШ к ОВ"));assert.equal(await p.evaluate(()=>gtype('ov')),"МКШ");
   await p.locator('#km-toggle').click();await p.locator('[data-kmode=one]').click();const combined=await out(p);
   assert.equal((combined.o2.match(/\(ПВГА\)/gi)||[]).length,1,"combined document must not expand the same acronym twice");assert.equal((combined.o2.match(/\(ЛВГА\)/gi)||[]).length,1);
   return {t,eff,op,combined};
  });
  await run('right-graft-only-and-removal',z,async p=>{
   let d=await openGraft(p);await selectRight(p,'pm',d);await d.locator('button[value=apply]').click();await p.waitForFunction(()=>gRightTarget()==="pm");assert.equal(await p.evaluate(()=>gtype('pm')),"МКШ");assert(!(await p.locator('.row[data-k=pm] .gtp').isVisible()));let t=await out(p);assert.match(t.o1,/правого маммарокоронарного шунта \(пМКШ\)/);assert(!t.o1.includes("лМКШ"));
   d=await openGraft(p);assert(await d.locator('#graft-right-toggle').isDisabled());await d.locator('button[value=cancel]').click();await p.waitForFunction(()=>!document.querySelector('#graft-targets'));
   const g=p.locator('.grow[data-k=g_pm]');await g.hover();await g.locator('.gdel').click();assert.equal(await p.evaluate(()=>gRightTarget()),"");assert(!(await g.isVisible()));
   await p.locator('#undo').click();assert.equal(await p.evaluate(()=>gRightTarget()),"pm");await p.evaluate(()=>RESET());assert.equal(await p.evaluate(()=>gRightTarget()),"");
   return t;
  });
  await run('graft-morph-conclusion',z,async p=>{
   await step(p,['pz',{lvga:1}]);await step(p,['r','pm','cabg']);await step(p,['r','g_pm','gdm']);await step(p,['rs','g_pm','gma','all']);await step(p,['rs','g_pm','gmp','95']);const t=await out(p);
   assert.match(t.o3,/Состояние после шунтирования ПМЖВ левой внутренней грудной артерией \(ЛВГА\)/);assert.match(t.o3,/Шунт проходим, дегенеративно изменён на всём протяжении с сужением просвета до 95%/);
   await step(p,['va','g_pm','70']);const other=await out(p);assert.match(other.o3,/анастомоза.*70%/);assert.match(other.o3,/95%/);
   await step(p,['r','g_pm','gstr']);const str=await out(p);assert.match(str.o3,/эффект струны/);assert(!str.o3.includes("Шунт проходим, дегенеративно"));
   return {t,other,str};
  });
  await run('recan-chooser-style',z,async p=>{
   await step(p,['q','pka',0,'х']);await p.evaluate(()=>{const r=row('pka');r.querySelectorAll('.oc')[1].checked=true;upd()});await step(p,['on','stent']); // legacy/programmatic multi-site snapshot, normal UI enforces one site
   const b=p.locator('.srow[data-k=pka] [data-addrecan]:visible');await b.click();const d=p.locator('#recan-targets');assert(await d.isVisible());assert.equal(await d.locator('[data-recan-target]').count(),2);
   await screenshot(d,'recan-chooser',z);await d.locator('.recan-cancel').click();assert.equal(await p.locator('.ent.recan').count(),0);
   await b.click();await d.locator('[data-recan-target="1"]').click();assert.equal(await p.locator('.ent.recan .rc-seg').inputValue(),'1');assert.equal(await p.locator('.ent.recan').count(),1);return (await out(p)).o2;
  });
  await run('clear-pci',z,async p=>{
   await step(p,['v','pm',0,'85']);const base=await out(p);assert(!(await p.locator('#clear-pci').isVisible()));
   await step(p,['on','stent']);await step(p,['pd','pm',1]);await step(p,['f','ez',['3018']]);await step(p,['on','ivus']);
   const btn=p.locator('#clear-pci'),r=await audit(p,btn,'clear PCI');assert(await btn.evaluate(e=>e.nextElementSibling.id==='rst'));
   await screenshot(p.locator('.tbar'),'reset-buttons',z);
   const before=await out(p);await btn.click();assert.equal(await p.locator('.srow .ent').count(),1);assert.equal((await out(p)).o2,before.o2);assert.match(await btn.textContent(),/Точно сбросить ЧКВ/);assert(await btn.evaluate(e=>e.classList.contains('dng')));
   if(z===1){await p.waitForTimeout(3600);assert.equal(await btn.textContent(),'Сброс ЧКВ');assert.equal(await p.locator('.srow .ent').count(),1);await btn.click();}
   await btn.click();assert.equal(await p.locator('.srow .ent').count(),0);assert.equal((await out(p)).o1,base.o1);
   await p.locator('#undo').click();assert.equal((await out(p)).o2,before.o2);
   return r;
  });
 }
 }finally{await b.close();fs.writeFileSync(path.join(report,'roadmap-ui.json'),JSON.stringify({results,errors},null,2))}
 console.log('SUMMARY',JSON.stringify({total:results.length,passed:results.filter(x=>x.pass).length,failures:results.filter(x=>!x.pass).map(({name,z,error})=>({name,z,error})),errors}));assert.deepEqual(errors,[]);assert(results.every(x=>x.pass));
})().catch(e=>{console.error(e);process.exit(1)});
