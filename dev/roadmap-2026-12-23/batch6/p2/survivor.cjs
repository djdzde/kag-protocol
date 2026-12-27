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
const base=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_batch6_pill_offline.html');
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
async function linearLegacy(p){
 await p.evaluate(()=>{for(const k of ['pm','dv']){row(k).classList.remove('hid');$$('.v',row(k))[0].value='80'}upd()});
 const sr=p.locator('.srow[data-k=pm]');await sr.locator('[data-addst]').first().evaluate(e=>e.click());
 const main=sr.locator('.ent').last();await main.locator('.ez').fill('3028');await main.locator('.ez').press('Tab');
 await main.locator('label:has(>.ebf)').click();await settle(p);
 const g=p.locator('.bifb[data-src=pm]').first();await shown(p,g);await g.locator('.bm').selectOption('pm-dv');await settle(p);
 await g.locator('.bt').selectOption('T');await settle(p,450);
 const entries=sr.locator('.ent');assert.equal(await entries.count(),2);
 for(let i=0;i<2;i++){const e=entries.nth(i);await e.locator('.ez').fill(i?'2519':'3028');await e.locator('.ez').press('Tab')}
 return g;
}
async function run(b,{origin,inv,tech,changeRoute,role},baseline=false){
 const p=await open(b,baseline?base:file);try{
 const g=origin==='linear'?await linearLegacy(p):await setup(p,origin,inv);console.log('initial',origin,inv,await state(p,g));
 await edit(p,g,tech,changeRoute);const before=await state(p,g);console.log('edited',before);
 const id=before.entries.find(e=>e[3]===role)?.[0]||(origin==='linear'?before.entries.find(e=>role==='main'?e[5]:!e[5]):before.entries.find(e=>e[1]===(role==='side'?before.side:'pka')))?.[0];assert.ok(id,JSON.stringify(before));
 const e=p.locator('.ent[data-seq="'+id+'"]');await e.locator('.dxin').click();await p.locator('[data-m=br]').click();await settle(p,300);
 const missing=await state(p,g);console.log('missing',missing);
 const btn=pill(g,missing.explicit?'wizard':'legacy',role);if(baseline&&origin==='linear'){assert.equal(await btn.isVisible(),false);assert.equal(missing.entries[0][5],true);console.log('BASELINE RED linear: surviving side incorrectly changed into transition');return}assert.equal(await btn.isVisible(),true);await btn.click();await settle(p,700);
 const draft=await state(p,g);console.log('draft',draft);
 const newId=draft.entries.find(x=>x[3]===role&&x[0]!==id)?.[0];assert.ok(newId,JSON.stringify(draft));
 const next=p.locator('.ent[data-seq="'+newId+'"]');await next.locator('.ez').fill('3020');await next.locator('.ez').press('Tab');await settle(p,300);
 const valid=await state(p,g);console.log('valid',valid);
 if(baseline){console.log('BASELINE RED?',valid.red,valid.picks);return}
 assert.equal(valid.red,false,JSON.stringify(valid));assert.ok(valid.picks.every(x=>x[2]));assert.equal(valid.entries.length,2);
 assert.match(await text(p),/3,0\s*×\s*20/);assert.equal(await realCopy(p),await text(p));
 for(let i=0;i<5&&await next.count();i++){await p.locator('#undo').click();await settle(p,80)}
 assert.equal(await next.count(),0);assert.equal(await p.locator('.bent[data-seq="'+id+'"]').count(),1);
 assert.equal(await pill(g,missing.explicit?'wizard':'legacy',role).isVisible(),true);
 await p.locator('#clear-pci').click();await p.locator('#clear-pci').click();assert.equal(await p.locator('.bent,.bifb,.ent').count(),0);
 await p.locator('#undo').click();await settle(p);assert.equal(await p.locator('.bent[data-seq="'+id+'"]').count(),1);
 await p.locator('#rst').click();await p.locator('#rst').click();assert.equal(await p.locator('.bent,.bifb,.ent').count(),0);
 console.log('PASS membership/Undo/clearPCI/reset',origin,inv,tech,role);
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 const cases=[{origin:'linear',inv:true,tech:'T',role:'main'},{origin:'legacy',inv:false,tech:'T',role:'side'},{origin:'legacy',inv:false,tech:'cul',role:'main'},{origin:'legacy',inv:true,tech:'cul',role:'side'},{origin:'legacy',inv:false,tech:'T',changeRoute:true,role:'side'},{origin:'wizard',inv:true,tech:'cul',role:'main'}];
 if(!process.env.NO_BASE)await run(b,cases[0],true);for(const c of process.env.LINEAR?[cases[0]]:cases)await run(b,c);assert.deepEqual(errors,[]);
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
