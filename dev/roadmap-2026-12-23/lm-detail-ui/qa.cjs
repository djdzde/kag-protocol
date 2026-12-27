const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'../../..'),base=path.join(root,'test-builds/KAG_v4.38_batch4b_offline.html'),file=path.join(root,'test-builds/KAG_v4.38_batch4b_LM_menu_fixed_offline.html');
const out=process.env.QA_OUT||'/tmp/kag-lm-detail';fs.mkdirSync(out,{recursive:true});
process.env.KAG=file;process.env.QA_OUT=out;
const {open,group,shown,state,realCopy,zoom,errors}=require('../batch4a/qa.cjs');
const r=p=>p.locator('#arts .row[data-k=tr]:not(.grow)'),mo=p=>r(p).locator('.mo'),an=p=>r(p).locator('.lm-anatomy');
const label=(p,k)=>an(p).locator('label').filter({has:p.locator('input.lm-'+k)});
const click=async p=>{await r(p).hover();await mo(p).click()};
const model=p=>p.evaluate(()=>({open:row('tr').classList.contains('open'),hidden:$('.lm-anatomy').hidden,det:getComputedStyle($('.det',row('tr'))).display,short:$('.lm-short').checked,sep:$('.lm-separate').checked,disabled:row('tr').classList.contains('lm-unavailable'),h:row('tr').getBoundingClientRect().height,aria:$('.mo',row('tr')).getAttribute('aria-expanded'),texts:Array.from({length:6},(_,i)=>$('#o'+(i+1)).value)}));
async function start(b,f=file){const p=await b.newPage({viewport:{width:1632,height:1100}});p.on('pageerror',e=>errors.push(String(e)));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(f).href);p.setDefaultTimeout(7500);return p}
async function shot(p,n){await r(p).scrollIntoViewIfNeeded();await r(p).screenshot({path:out+'/'+n+'.png',animations:'disabled'})}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});
try {
 const old=await start(b,base);assert.ok(await an(old).isVisible());assert.equal((await model(old)).open,false);await shot(old,'baseline-default');await old.close();
 for(const z of [1,1.2,1.5]){
  const p=await start(b);await zoom(p,z);const initial=await model(p);
  assert.equal(initial.open,false);assert.equal(initial.short,false);assert.equal(initial.sep,false);assert.equal(initial.det,'none');assert.equal(await an(p).isVisible(),false);
  await shot(p,z+'-closed');await click(p);assert.ok(await an(p).isVisible());assert.equal((await model(p)).aria,'true');await shot(p,z+'-expanded');
  await label(p,'short').click();let s=await model(p);assert.ok(s.short&&!s.sep);assert.match(s.texts[0],/Ствол ЛКА: короткий,/);
  await click(p);s=await model(p);assert.equal(s.short,true);assert.equal(s.det,'none');assert.equal(await an(p).isVisible(),false);assert.ok(Math.abs(s.h-initial.h)<3);
  await click(p);assert.ok(await label(p,'short').locator('input').isChecked());await label(p,'short').click();
  await click(p);assert.equal(await an(p).isVisible(),false);assert.ok(!(await model(p)).short);await p.close();console.log('PASS default and toggle',z);
 }
 const p=await start(b);let approve=false,dialogs=0;p.on('dialog',d=>{dialogs++;return approve?d.accept():d.dismiss()});
 await click(p);await label(p,'short').click();await r(p).locator('.sg .v').first().fill('60');await r(p).locator('.sg .v').first().press('Tab');
 const prior=await model(p);assert.match(prior.texts[0],/короткий[^.]*60%/);
 await label(p,'separate').click();let s=await model(p);assert.ok(s.short&&!s.sep);assert.equal(dialogs,1);assert.equal(s.texts[0],prior.texts[0]);
 approve=true;await label(p,'separate').click();s=await model(p);assert.ok(s.sep&&!s.short&&s.disabled);assert.ok(await an(p).isVisible());assert.match(s.texts[0],/ПМЖВ и ОВ отходят от аорты отдельными устьями\./);assert.doesNotMatch(s.texts[0],/Ствол ЛКА:/);
 assert.ok(await r(p).locator('.sgw').evaluate(e=>e.inert));await shot(p,'separate-open');
 await click(p);s=await model(p);assert.ok(s.sep&&s.disabled);assert.equal(s.det,'none');assert.ok(await mo(p).isVisible());await shot(p,'separate-closed');
 await click(p);assert.ok(await label(p,'separate').locator('input').isChecked());await label(p,'separate').click();assert.ok(!(await model(p)).disabled);
 await p.locator('#undo').click();s=await model(p);assert.ok(s.sep&&s.disabled);await p.locator('#undo').click();s=await model(p);assert.ok(s.short&&!s.sep);assert.equal(s.texts[0],prior.texts[0]);
 await p.locator('#rst').click();await p.locator('#rst').click();s=await model(p);assert.ok(!s.open&&!s.sep&&!s.short);assert.equal(s.det,'none');
 await p.close();console.log('PASS selected short/sep, conflict cancel/confirm, reversible plus, Undo and reset');
 const q=await open(b);await click(q);await label(q,'separate').click();await click(q);
 await q.evaluate(()=>{for(const k of ['pm','ov']){$$('.v',row(k))[0].value='80';upd()}});
 for(const k of ['pm','ov']){await q.locator('.srow[data-k='+k+'] [data-addst]').evaluate(e=>e.click());const e=q.locator('.srow[data-k='+k+'] .ent').last();await e.locator('.ez').fill('3020');await e.locator('.ez').press('Tab')}
 const ss=await state(q);assert.match(ss.text,/устье ПМЖВ/);assert.match(ss.text,/устье ОВ/);assert.doesNotMatch(ss.text,/устье левой коронарной артерии|устье ЛКА/);assert.equal(ss.text,await realCopy(q));assert.equal(ss.errors,0);await q.close();console.log('PASS separate ostia PCI actual ostia and copy');
 const w=await open(b);const c=await group(w,{tech:'cul',kiss:async()=>{await w.locator('#bfch .kiss-add').click();await w.locator('#bfch [name=ki1]').fill('225')}});
 const ws=await state(w);assert.match(ws.text,/БК 2,25 мм/);assert.equal((ws.text.match(/выполнена «киссинг»-дилатация/g)||[]).length,2);assert.equal(ws.text,await realCopy(w));assert.equal(ws.errors,0);await w.close();console.log('PASS 4b smoke');
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
