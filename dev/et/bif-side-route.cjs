const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
const target=process.env.KAG;
async function setup(p,tech,transition){
 await p.evaluate(transition=>{window._ETR=1;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $('#cl').dataset.t;defCol();$('#stent').checked=true;$$('.v',row('pm'))[0].value='80';$$('.v',row('pm'))[1].value='85';$$('.v',row('dv'))[0].value='80';upd();addSt($('.srow[data-k=pm]'),'0');upd();addSt($('.srow[data-k='+(transition?'pm':'dv')+']'),transition?'1':'0');upd()},transition);
 const main=p.locator('.srow[data-k=pm] .ent').first(),side=p.locator('.srow[data-k='+ (transition?'pm':'dv') +'] .ent').last();
 for(const [card,size] of [[main,'3018'],[side,'3028']]){await card.locator('.ez').fill(size);await card.locator('.ez').blur()}
 if(transition){await side.locator('label:has(>.etx)').click();await side.locator('.exb').selectOption('dv');await side.locator('.ext').selectOption('0')}
}
const raw=p=>p.evaluate(()=>$$('.srow .ent:not(.bap)').map(e=>[e.dataset.seq,e.closest('.srow').dataset.k,$$('.es,.egb',e).map(x=>x.checked),$('.etx',e)?.checked,$('.exb',e)?.value,$('.ext',e)?.value,$('.ez',e).value,$('.ov',e)?.checked]));
const state=p=>p.evaluate(()=>{const b=$('.bifb[data-src=pm]');return {cardTitle:b?.title,missing:MISS.map(e=>e.className),warn:WARN.map(x=>x.t),record:BIFREC().map(r=>[r.tech,...r.st.map(s=>[s.row,s.role,s.el.dataset.seq])]),count:STCOUNT().length,bifcheck:BIFCHK(),out:['o1','o2','o3','o4','o5','o6'].map(id=>$('#'+id).value),stats:STATF(),tags:$$('.srow .ent:not(.bap) .ea').map(x=>x.textContent)}});
async function open(p,tech){await p.locator('#stline [data-stpop]').last().click();const add=p.locator('[data-addbf=pm]').last();if(!await add.isVisible())await p.locator('[data-apsp]').click();await add.click();await p.locator('#bfch [data-bfch-i="0"]').click();await p.locator('#bfch [data-bfch-t='+tech+']').click();await p.locator('#bfch .wiz-stent-line').first().click();await p.locator('#bfch .wiz-stent-line').first().click()}
async function finish(p){const kiss=p.locator('#bfch [name=kk]');if(!await kiss.isChecked())await kiss.check();for(const [k,v] of [['k1','3,0'],['k2','2,5'],['k1p','12'],['k2p','12']])await p.locator('#bfch [name='+k+']').fill(v);await p.locator('#bfch .dil13 .create11').click();await p.waitForFunction(()=>!document.querySelector('#bfch'))}
(async()=>{const b=await chromium.launch();try{for(const [tech,transition] of [['T',true],['cul',true],['T',false]]){const p=await b.newPage({viewport:{width:1366,height:768}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(target).href);await setup(p,tech,transition);const before=await raw(p),initial=await state(p);await open(p,tech);const prompt=p.locator('.wiz-side-confirm');
 if(tech==='T'&&transition){assert(await prompt.isVisible());assert.match(await prompt.innerText(),/небольшой протрузией/);assert.deepEqual(await raw(p),before);await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('#bfch'));assert.deepEqual(await raw(p),before);assert.deepEqual((await state(p)).out,initial.out);await open(p,tech);await prompt.locator('.create11').click()}
 else assert.equal(await prompt.count(),0);
 await finish(p);const after=await state(p);assert.deepEqual(await raw(p),before);assert.equal(after.count,2);assert.equal(after.record[0].length,3);assert.equal(after.cardTitle,'');assert.deepEqual(after.bifcheck,[]);assert.equal(after.missing.length,0);assert(after.stats.includes('стент: ДВ'));assert.match(after.out[2],/ПМЖВ-ДВ/);assert.match(after.out[4],/ДВ – стеноз до 80%/);assert.match(after.out[5],/ПМЖВ и ДВ \(2 стента\)/);
 if(tech==='T')assert.match(after.out[1],/имплантирован от устья в проксимальную треть ДВ с небольшой протрузией/);
 else assert.match(after.out[1],/имплантирован в средней трети ПМЖВ с переходом в проксимальную треть ДВ/);
 if(transition){assert.match(after.tags[1],tech==='T'?/^ДВ$/:/ПМЖВ-ДВ/);if(tech==='T')assert(after.warn.some(t=>t.includes('значимое поражение в С (85%) не покрыто')));else assert(!after.warn.some(t=>t.includes('не покрыто')));
 // Deleting the bifurcation removes the interpretation, not the underlying stent.
 const card=p.locator('.bifb[data-src=pm]');if(await card.evaluate(x=>x.classList.contains('fold14')))await card.locator('.foldButton14').click();await card.locator('[data-delbf]').click();assert.equal((await state(p)).record.length,0);assert.deepEqual(await raw(p),before);await p.locator('#undo').click();assert.deepEqual(await raw(p),before);const restored=await state(p);assert.deepEqual(restored.out,after.out);assert.deepEqual(restored.record,after.record);assert.deepEqual(restored.bifcheck,[])}
 if(transition){const diagnostic=await p.evaluate(()=>{const e=$$('.srow[data-k=pm] .ent').at(-1),v=e.dataset.bfSideConfirmed;e.dataset.bfSideConfirmed='stale';const warning=BIFCHK();e.dataset.bfSideConfirmed=v;return warning});assert(diagnostic.some(x=>x.includes('не подтверждён маршрут')));const mismatch=await p.evaluate(()=>{const original=sl;try{sl=()=>original().map(o=>o.bfSideRoute?{...o,k:'ov'}:o);return BIFCHK()}finally{sl=original}});assert(mismatch.some(x=>x.includes('клинический маршрут бокового стента не соответствует')))}
 if(tech==='T'&&transition){
  // Editing to an unsupported technique: original route is no longer a valid candidate.
  const card=p.locator('.bifb[data-src=pm]');if(await card.evaluate(x=>x.classList.contains('fold14')))await card.locator('.foldButton14').click();await card.locator('.bf-edit').click();await p.locator('#bfch [data-bfch-t=tt]').click();await p.locator('#bfch .wiz-stent-line').first().click();await p.locator('#bfch .wform button[type=submit]').click();
  assert.equal(await p.locator('#bfch .wiz-stent-line').count(),0);
  await p.locator('#bfch .wform [name=size]').fill('2515');await p.locator('#bfch .wform button[type=submit]').click();const save=p.locator('#bfch .dil13 .create11');await save.click();assert(await p.locator('#bfch .wiz-edit-message').isVisible());await save.click();await p.waitForFunction(()=>!document.querySelector('#bfch'));
  assert.equal((await state(p)).record[0][0],'tt');assert.deepEqual((await state(p)).bifcheck,[]);
  assert.deepEqual(await p.evaluate(()=>{const e=$$('.srow[data-k=pm] .ent').at(-1);return [e.dataset.bfSideConfirmed,e.dataset.bfPickRole,$('.etx',e).checked,$('.exb',e).value]}),[undefined,undefined,true,'dv']);
  await p.locator('#undo').click();assert.deepEqual((await state(p)).record,after.record);assert.deepEqual((await state(p)).out,after.out);
 }
 if(tech==='T'&&!transition){
  // Select another crossing candidate through the direct picker: no direct mutation.
  await p.evaluate(()=>{addSt($('.srow[data-k=pm]'),'1');upd()});const cross=p.locator('.srow[data-k=pm] .ent').last();await cross.locator('.ez').fill('3020');await cross.locator('.ez').blur();await cross.locator('label:has(>.etx)').click();await cross.locator('.exb').selectOption('dv');
  const beforePicker=await state(p),id=await cross.getAttribute('data-seq'),card=p.locator('.bifb[data-src=pm]');if(await card.evaluate(x=>x.classList.contains('fold14')))await card.locator('.foldButton14').click();await card.locator('[data-bf-pick=side]').selectOption(id);
  assert(await p.locator('#bfch').isVisible());assert.deepEqual((await state(p)).record,beforePicker.record);await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('#bfch'));assert.deepEqual((await state(p)).out,beforePicker.out);
 }
 assert.deepEqual(errors,[]);await p.close();console.log(tech,transition?'parent transition':'separate side','PASS') }
 // Ordinary unsupported techniques cannot offer the transition as side; direct side remains eligible.
 for(const tech of ['tt','rT','rtt','crush','dk']){
  const p=await b.newPage({viewport:{width:1366,height:768}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(target).href);await setup(p,tech,true);
  await p.evaluate(()=>{addSt($('.srow[data-k=dv]'),'0');upd()});const separate=p.locator('.srow[data-k=dv] .ent').last();await separate.locator('.ez').fill('2515');await separate.locator('.ez').blur();
  await p.locator('#stline [data-stpop]').last().click();const add=p.locator('[data-addbf=pm]').last();if(!await add.isVisible())await p.locator('[data-apsp]').click();await add.click();await p.locator('#bfch [data-bfch-i="0"]').click();await p.locator('#bfch [data-bfch-t='+tech+']').click();await p.locator('#bfch .wiz-stent-line').first().click();
  const candidates=await p.locator('#bfch .wiz-stent-line').allTextContents();assert.equal(candidates.length,1);assert.match(candidates[0],/ДВ/);assert.doesNotMatch(candidates[0],/ПМЖВ/);await p.keyboard.press('Escape');assert.deepEqual(errors,[]);await p.close();console.log(tech,'crossing side excluded; separate DV eligible PASS');
 }
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
