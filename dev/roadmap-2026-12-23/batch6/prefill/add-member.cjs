const assert=require('node:assert/strict'),path=require('node:path'),{chromium}=require('playwright');
const {open,group,shown,seed,realCopy,errors}=require('../../batch4a/qa.cjs');
const file=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_batch6_prefill_offline.html');
const old=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_batch6_offline.html');
const settle=p=>p.waitForTimeout(140),text=p=>p.evaluate(()=>$('#o2').value);
async function run(b,f,role,undo,oldBuild=false){
 const p=await open(b,oldBuild?old:file);
 try{
  await p.evaluate(()=>{for(const k of ['pka','zbv','zmzhv']){row(k).classList.remove('hid');$$('.v',row(k))[0].value='80'}upd()});
  const sr=p.locator('.srow[data-k=pka]');
  // Preceding separate RCA→PDA distal implant.
  let ordinaryId=null;
  if(!f.inv&&role==='side'){
  await sr.locator('[data-addst]').first().evaluate(e=>e.click());
  const ordinary=sr.locator('.ent').last();ordinaryId=await ordinary.getAttribute('data-seq');
  await ordinary.locator('.ez').fill('3020');await ordinary.locator('.ez').press('Tab');
  if(!await ordinary.locator('.etx').isChecked())await ordinary.locator('label:has(>.etx)').click();
  await ordinary.locator('.exb').selectOption('zmzhv');await ordinary.locator('.ext').selectOption('2');
  await settle(p);
  }
  const c=await group(p,f);await shown(p,c);await settle(p);
  const sel=c.locator('[data-bf-pick='+role+']'),id=await sel.inputValue();assert.ok(id);
  const member=p.locator('.ent[data-seq="'+id+'"]');
  // Explicitly remove the live member, then exercise the saved card.
  await member.locator('[data-del]').click();await settle(p);
  assert.equal(await sel.inputValue(),'');
  if(undo){await c.locator('.bpb').fill('25');await c.locator('.bpb').press('Tab');await p.locator('#undo').click();await settle(p);}
  const button=sel.locator('..').locator('button');
  assert.equal(await button.isVisible(),true);assert.equal(await button.isEnabled(),true);
  const n=await p.locator('.ent:not(.bap)').count();
  await button.click();await settle(p);
  if(oldBuild){assert.equal(await p.locator('.ent:not(.bap)').count(),n);assert.equal(await sel.inputValue(),'');console.log('BASELINE RED: Undo-restored + Стент ignored');return}
  assert.equal(await p.locator('.ent:not(.bap)').count(),n+1,'exactly one new member');
  const newId=await sel.inputValue();assert.ok(newId&&newId!==id&&newId!==ordinaryId);
  const repl=p.locator('.ent[data-seq="'+newId+'"]');assert.equal(await repl.getAttribute('data-bf-pick-role'),role);
  assert.equal(await repl.getAttribute('data-bfx'),await c.getAttribute('data-seq'));
  await repl.locator('.ez').fill('2522');await repl.locator('.ez').press('Tab');await settle(p);
  if(ordinaryId)assert.equal(await p.locator('.ent[data-seq="'+ordinaryId+'"]').getAttribute('data-bf-pick-role'),null);
  const t=await text(p);assert.match(t,/TAP-стентирование/);assert.match(t,/2,5×22|2,5 × 22/);assert.equal(await realCopy(p),t);
  assert.equal(await button.isVisible(),false);console.log('PASS',f.inv,role,undo,newId,t.match(/.{0,60}TAP-стентирование.{0,10}/)?.[0]);
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 await run(b,{k:'pka',side:'zbv',tech:'T',inv:false},'side',true,true);
 for(const undo of [false,true])for(const inv of [false,true])await run(b,{k:'pka',side:'zbv',tech:'T',inv},'side',undo);
 await run(b,{k:'pka',side:'zbv',tech:'T',inv:true},'main',true);
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
