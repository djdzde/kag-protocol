const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
const target=process.env.KAG;
const rr=(p,k)=>p.locator('.row[data-k='+k+']');
async function setup(p,k,code){await p.evaluate(()=>{window._ETR=1;RESET();setTab("in");upd()});const r=rr(p,k);await r.locator('.h').hover();await r.locator('.mo').click();await r.locator('label:has(>.bif)').click();if(!await r.locator('.md').isChecked())await r.locator('label:has(>.md)').click();const field=r.locator('.bifd input.m');await field.fill(code);await field.blur()}
async function set(p,k,v,ost=null,i=0){const r=rr(p,k);if(ost!=null&&(await r.locator('.ost').isChecked())!==ost){await r.locator('.h').hover();await r.locator('label:has(>.ost)').click()}const f=r.locator('.v').nth(i);await f.fill(v);await f.blur()}
async function oc(p,k){const r=rr(p,k);await r.locator('.h').hover();await r.locator('label:has(>.occ)').click();await r.locator('label:has(>.oost)').click()}
const read=p=>p.evaluate(()=>({miss:MISS.map(e=>({k:e.closest('.row')?.dataset.k,field:e.className})),warn:WARN.map(x=>x.t),kag:$('#o1').value,conclusion:$('#o3').value}));
const codeFmt=c=>c.split('').join(',');
const ambiguous=s=>assert.match(s.conclusion,/Не уточнено поражённое устье ЗБВ или ЗМЖВ\./);
const notNormal=s=>assert.doesNotMatch(s.conclusion,/Стенотического поражения коронарных артерий не выявлено/);
const main=p=>p.evaluate(()=>['zbv','zmzhv'].map(k=>[$('.ost',row(k)).checked,$$('.v',row(k))[0].value]));
const copy=async p=>{await p.evaluate(()=>{window.__copied=[];Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.__copied.push(t)}}})});const button=p.locator('[data-c="o3"]');if(!await button.isVisible())await p.locator('[data-tab="out"]').click();await button.click();return p.evaluate(()=>window.__copied.at(-1))};
const soft=s=>s.warn.filter(w=>w.includes('Проверьте соответствие Medina'));
(async()=>{const browser=await chromium.launch();try{const p=await browser.newPage({viewport:{width:1366,height:768}}),err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(target).href);
 for(const code of ['001','010','101','110']){
  await setup(p,'pka',code);let s=await read(p);ambiguous(s);notNormal(s);assert.equal((s.conclusion.match(/Medina/g)||[]).length,1);assert.deepEqual(await main(p),[[false,''],[false,'']]);
  if(code[0]==='0'){assert.match(s.kag,new RegExp('ПРАВАЯ КОРОНАРНАЯ АРТЕРИЯ \\(ПКА\\): стенотического поражения не выявлено\\. Бифуркация — Medina '+codeFmt(code)));assert.match(s.conclusion,new RegExp('Бифуркация ПКА — Medina '+codeFmt(code)));}
  if(code[0]==='1')await set(p,'pka','75');
  const before=await read(p);ambiguous(before);notNormal(before);assert.equal((before.conclusion.match(/Medina/g)||[]).length,1);
  if(code==='001'){assert.equal(await copy(p),before.conclusion);if(await p.locator('[data-tab="in"]').isVisible())await p.locator('[data-tab="in"]').click();await set(p,'pm','80');assert.match((await read(p)).conclusion,/ПМЖВ.*80%/);ambiguous(await read(p))}
  await set(p,code[1]==='1'?'zmzhv':'zbv','49',true);let mild=await read(p);ambiguous(mild);notNormal(mild);
  await set(p,code[1]==='1'?'zmzhv':'zbv','50',true);let resolved=await read(p);assert.doesNotMatch(resolved.conclusion,/Не уточнено поражённое устье/);assert.match(resolved.conclusion,/50%/);assert(!resolved.warn.some(x=>x.includes('уточните стенозы устьев')));
  await p.locator('#undo').click();let restored=await read(p);assert.equal(restored.conclusion,mild.conclusion);ambiguous(restored);
  console.log('PASS asymmetric RCA',code,'empty/mild/resolved/undo');
 }
 await setup(p,'pka','011');let s=await read(p);notNormal(s);assert.doesNotMatch(s.conclusion,/Не уточнены значимые поражения устьев/);assert.match(s.conclusion,/степень стеноза не указана/);
 await set(p,'zbv','75',true);s=await read(p);notNormal(s);assert.doesNotMatch(s.conclusion,/Не уточнены значимые поражения устьев/);await set(p,'zmzhv','49',true);s=await read(p);assert.match(s.conclusion,/Не уточнены значимые поражения устьев/);await set(p,'zmzhv','50',true);assert.doesNotMatch((await read(p)).conclusion,/Не уточнены значимые поражения устьев/);console.log('PASS RCA 011 incomplete without duplicates and mild/resolved');
 await setup(p,'pka','001');await oc(p,'zbv');s=await read(p);assert.doesNotMatch(s.conclusion,/Не уточнено поражённое устье/);assert.match(s.conclusion,/окклюзия ЗБВ/i);console.log('PASS RCA ostial occlusion resolves count');
 await setup(p,'pka','001');await oc(p,'pka');s=await read(p);notNormal(s);assert.match(s.conclusion,/окклюзия ПКА/i);ambiguous(s);assert.equal((s.conclusion.match(/Medina/g)||[]).length,1);console.log('PASS RCA occlusion hides ostia without inference');
 await setup(p,'pka','001');await set(p,'zbv','80',true);await p.locator('#dom').selectOption('л');s=await read(p);notNormal(s);ambiguous(s);assert.doesNotMatch(s.conclusion,/ЗБВ.*80%/);console.log('PASS hidden ostium excluded from count');
 for(const [k,side] of [['pm','dv'],['ov','vtk']]){
  for(const code of ['000','001']){
   await setup(p,k,code);if(code==='001')await set(p,side,'80',true);await set(p,k,'49');assert.equal(soft(await read(p)).length,0);
   await set(p,k,'50');s=await read(p);assert.equal(soft(s).length,1);assert.equal((soft(s)[0].match(/Medina/g)||[]).length,1);assert.match(soft(s)[0],/в области бифуркации/);assert.equal(s.miss.length,0);assert.equal(await rr(p,k).locator('.bifd input.m').inputValue(),code);
   await set(p,k,'30',null,2);s=await read(p);assert.equal(soft(s).length,0);assert.match(s.conclusion,/50%/);assert.equal(s.miss.length,0);
   await set(p,k,'60',null,2);s=await read(p);assert.equal(soft(s).length,1);await p.locator('#undo').click();assert.equal(soft(await read(p)).length,0);
   console.log('PASS linear',k,code,'49/50/local group/remote/undo');
  }
 }
 assert.deepEqual(err,[]);
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
