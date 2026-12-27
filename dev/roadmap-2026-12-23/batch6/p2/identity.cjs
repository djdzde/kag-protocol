const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright');
const {open,group,shown,realCopy,errors}=require('../../batch4a/qa.cjs');
const file=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_batch6_P2_offline.html'),out=process.env.QA_OUT||'/tmp/batch6-p1-member';fs.mkdirSync(out,{recursive:true});
const settle=(p,ms=160)=>p.waitForTimeout(ms),text=p=>p.evaluate(()=>$('#o2').value);
async function seed(p){await p.evaluate(()=>{for(const k of ['pka','zbv','zmzhv']){row(k).classList.remove('hid');$$('.v',row(k))[0].value='80'}upd()})}
async function legacy(p,inv){
 const sr=p.locator('.srow[data-k=pka]');
 await sr.locator('[data-addst]').first().evaluate(e=>e.click());
 const main=sr.locator('.ent').last();await main.locator('.ez').fill('3028');await main.locator('.ez').press('Tab');
 await main.locator('label:has(>.ebf)').click();await settle(p);
 const g=p.locator('.bifb[data-src=pka]').first();await shown(p,g);
 if(inv){await g.locator('.bm').selectOption('pka-zbv');await settle(p)}
 await g.locator('.bt').selectOption('T');await settle(p,450);
 const side=await g.locator('.bs2').inputValue(),e=p.locator('.srow[data-k='+side+'] .ent').last();
 assert.equal(await e.count(),1);await e.locator('.ez').fill('2519');await e.locator('.ez').press('Tab');
 return g;
}
async function setup(p,origin,inv){await seed(p);const g=origin==='legacy'?await legacy(p,inv):await group(p,{k:'pka',side:'zbv',tech:'T',inv});await shown(p,g);await settle(p);return g}
function pill(g,origin,r){return origin==='legacy'?g.locator('[data-bfadd='+(r==='side'?'s':'m')+']'):g.locator('[data-bf-pick='+r+']').locator('..').locator('button')}
const base=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_batch6_P1_offline.html');
async function state(p,g){return g.evaluate(b=>({id:b.dataset.seq,explicit:b.dataset.bfPick||"",route:$('.bm',b).value,side:$('.bs2',b).value,tech:$('.bt',b).value,red:b.classList.contains('req'),title:b.title,picks:$$('[data-bf-pick]',b).map(x=>[x.dataset.bfPick,x.value,x.validity.valid]),entries:$$('.ent:not(.bap)').filter(e=>$('.ebf',e).checked).map(e=>[e.dataset.seq,e.closest('.srow').dataset.k,e.dataset.bfx||"",e.dataset.bfPickRole||"",$(".ez",e).value,$('.etx',e)?.checked,$('.exb',e)?.value])}))}
async function edit(p,g,tech,changeRoute=false){
 await g.locator('.bf-edit').click();await p.locator('#bfch').waitFor();
 if(changeRoute){const inv=p.locator('#bfch [data-bfch-i="1"]');await inv.click()}
 await p.locator('#bfch [data-bfch-t='+tech+']').click();
 for(let i=0;i<2;i++){
  if(await p.locator('#bfch .dil13').isVisible())break;
  const form=p.locator('#bfch .wform');
  const choice=p.locator('#bfch .wiz-stent-line.selected11').first();
  const exists=await choice.count();
  if(await form.isVisible()){}else if(exists){await choice.click()}else{
   const first=p.locator('#bfch .wiz-stent-line').first();
   if(await first.count())await first.click();else await p.locator('#bfch .woptions button').filter({hasText:'+ Новый стент'}).click();
  }
  if(await form.isVisible()){const size=form.locator('[name=size]');if(await size.count()&&!await size.inputValue())await size.fill(i?'2519':'3028');await form.locator('button[type=submit]').click()}
  const confirm=p.locator('#bfch .wiz-side-confirm .create11');if(await confirm.isVisible())await confirm.click();
 }
 await p.locator('#bfch .dil13').waitFor();
 for(const [k,v] of [['bpb','20'],['bpq','12'],['k1','30'],['k2','25'],['k1p','16'],['k2p','18']])await p.locator('#bfch [name='+k+']').fill(v);
 await p.locator('#bfch .create11').click();
 if(await p.locator('#bfch .wiz-edit-message').isVisible()){console.log('confirm',await p.locator('#bfch .wiz-edit-message').textContent());await p.locator('#bfch .create11').click()}
 await p.locator('#bfch').waitFor({state:'detached'});await settle(p,300);
}
async function addOrdinary(p,target="zmzhv",size="3020"){
 const sr=p.locator('.srow[data-k=pka]'),ids=await p.locator('.ent').evaluateAll(a=>a.map(e=>e.dataset.seq));
 await sr.locator('[data-addst]').first().evaluate(e=>e.click());
 const id=await p.locator('.ent').evaluateAll((a,ids)=>a.find(e=>!ids.includes(e.dataset.seq)).dataset.seq,ids);
 const e=p.locator('.ent[data-seq="'+id+'"]');
 await e.locator('.ez').fill(size);await e.locator('.ez').press('Tab');
 if(!await e.locator('.etx').isChecked())await e.locator('label:has(>.etx)').click();
 if(await e.locator('.exb').inputValue()!==target)await e.locator('.exb').selectOption(target);
 await e.locator('.ext').selectOption('0');
 await e.evaluate(e=>{$$('.es,.egb,.eo2',e).forEach(x=>x.checked=false);$$('.es',e)[2].checked=true;e.dataset.m='1';upd()});
 await settle(p);return e;
}
async function fail(p,e){const id=await e.getAttribute('data-seq');await e.locator('.dxin').click();await p.locator('[data-m=br]').click();await settle(p,300);return p.locator('.bent[data-seq="'+id+'"]')}
async function move(p,priorId,groupId,after){
 const src=p.locator('#stline .mb[data-seq="'+priorId+'"]'),dst=p.locator('#stline .mb[data-bf="'+groupId+'"]');
 assert.equal(await src.count(),1);assert.equal(await dst.count(),1);
 const r=await dst.boundingBox();await src.dragTo(dst,{targetPosition:{x:after?r.width-4:4,y:r.height/2}});await settle(p,300);
 const order=await p.locator('#stline .mb').evaluateAll(a=>a.map(e=>[e.dataset.seq,e.dataset.bf]));
 const a=order.findIndex(x=>x[0]===priorId),b=order.findIndex(x=>x[1]===groupId);
 assert.ok(after?a>b:a<b,JSON.stringify(order));console.log('DRAG',after?'after':'before',order);
}
async function run(b,{order='after',reorder=null,mode='pill',origin='legacy',other=false,baseline=false,repeat=false}={}){
 const p=await open(b,baseline?base:file);try{await seed(p);
 let prior=order==='before'?await addOrdinary(p):null;
 const g=origin==='legacy'?await legacy(p,false):await group(p,{k:'pka',side:'zbv',tech:'T'});await shown(p,g);await edit(p,g,'cul');
 if(!prior)prior=await addOrdinary(p);
 const priorId=await prior.getAttribute('data-seq'),groupId=await g.getAttribute('data-seq'),sel=g.locator('[data-bf-pick=main]');
 const oldId=await sel.inputValue(),old=p.locator('.ent[data-seq="'+oldId+'"]'),bk=p.locator('.ent[data-seq="'+priorId+'"]');
 assert.ok(oldId&&oldId!==priorId);assert.equal(await bk.getAttribute('data-bf-pick-role'),null);
 let otherId=null;if(other){const x=await addOrdinary(p,'zbv','3024');otherId=await x.getAttribute('data-seq')}
 if(reorder!==null)await move(p,priorId,groupId,reorder==='after');
 const broken=await fail(p,old);
 if(baseline){assert.equal(await sel.inputValue(),priorId);assert.equal(await bk.getAttribute('data-bf-pick-role'),'main');console.log('BASELINE RED',order,reorder,oldId,priorId);return}
 const snapshot=JSON.parse(await broken.getAttribute('data-bf-break'));
 assert.ok(snapshot.preexisting.includes(priorId));if(otherId)assert.ok(snapshot.preexisting.includes(otherId));
 assert.equal(await sel.inputValue(),'');assert.equal(await bk.getAttribute('data-bf-pick-role'),null);
 if(otherId){const x=p.locator('.ent[data-seq="'+otherId+'"]');await x.locator('.exb').selectOption('zmzhv');await settle(p,200);assert.equal(await sel.inputValue(),'');assert.equal(await x.getAttribute('data-bf-pick-role'),null);console.log('PASS edited pre-existing other-route remains explicit-only');}

 const btn=pill(g,'wizard','main');assert.equal(await btn.isVisible(),true);assert.equal(await g.evaluate(e=>e.classList.contains('req')),true);
 // Exact Undo snapshot of failure-time membership, then break again.
 if(repeat){await p.locator('#undo').click();await settle(p,200);assert.equal(await broken.count(),0);assert.equal(await sel.inputValue(),oldId);await fail(p,old);assert.equal(await sel.inputValue(),'');assert.ok(JSON.parse(await broken.getAttribute('data-bf-break')).preexisting.includes(priorId));}
 if(mode==='explicit'){await sel.selectOption(priorId);await settle(p,200);assert.equal(await sel.inputValue(),priorId);assert.equal(await bk.getAttribute('data-bf-pick-role'),'main');console.log('PASS explicit prior selection',order);return}
 let replacement;
 if(mode==='manual'){replacement=await addOrdinary(p,'zmzhv','3023');await settle(p)}
 else{await btn.click();await settle(p,600);replacement=p.locator('.ent[data-seq="'+await sel.inputValue()+'"]');assert.equal(await replacement.locator('.ez').inputValue(),'');await replacement.locator('.ez').fill('3022');await replacement.locator('.ez').press('Tab');await settle(p)}
 const newId=await replacement.getAttribute('data-seq');assert.ok(newId&&newId!==oldId&&newId!==priorId);assert.equal(await sel.inputValue(),newId);assert.equal(await bk.getAttribute('data-bf-pick-role'),null);assert.equal(await bk.locator('.ez').inputValue(),'3,0 × 20');
 assert.equal(await g.evaluate(e=>e.classList.contains('req')),false);
 assert.equal(await p.evaluate(()=>STCOUNT().length),other?4:3);assert.equal(await realCopy(p),await text(p));
 if(repeat){
  const beforeSecond=await addOrdinary(p,'zmzhv','3025');const id2=await beforeSecond.getAttribute('data-seq');
  const second=await fail(p,replacement);const s2=JSON.parse(await second.getAttribute('data-bf-break'));
  assert.ok(s2.preexisting.includes(priorId)&&s2.preexisting.includes(id2));assert.equal(await sel.inputValue(),'');assert.equal(await beforeSecond.getAttribute('data-bf-pick-role'),null);
  const x=await addOrdinary(p,'zmzhv','3026');await settle(p);assert.equal(await sel.inputValue(),await x.getAttribute('data-seq'));assert.equal(await beforeSecond.getAttribute('data-bf-pick-role'),null);assert.equal(await realCopy(p),await text(p));
  await p.locator('#rst').click();await p.locator('#rst').click();assert.equal(await p.locator('.ent,.bent,.bifb').count(),0);
 }
 console.log('PASS',order,reorder,origin,mode,other,repeat,priorId,newId);
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 if(!process.env.OTHER_ONLY){await run(b,{baseline:true});await run(b,{baseline:true,reorder:'before'});}
 for(const cfg of process.env.OTHER_ONLY?[{origin:'wizard',other:true}]:[{},{order:'before'},{reorder:'before'},{reorder:'after'},{origin:'wizard',other:true},{mode:'explicit'},{mode:'manual',repeat:true}])await run(b,cfg);
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
