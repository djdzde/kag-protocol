const assert=require('node:assert/strict'),path=require('node:path'),{chromium}=require('playwright');
const {open,group,shown,realCopy,errors}=require('../../batch4a/qa.cjs');
const file=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_batch6_replacement_offline.html');
const base=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_batch6_prefill_offline.html');
const settle=p=>p.waitForTimeout(140),text=p=>p.evaluate(()=>$('#o2').value);
const role=(p,r)=>p.locator('.ent[data-bf-pick-role="'+r+'"]').first(),loc=e=>e.evaluate(e=>bfFailureLocation(e));
async function seedRCA(p){await p.evaluate(()=>{for(const k of ['pka','zbv','zmzhv']){row(k).classList.remove('hid');$$('.v',row(k))[0].value='80'}upd()})}
async function configure(e,site,end){
 await e.evaluate((e,{site,end})=>{
  $$('.es,.egb,.eo2',e).forEach(x=>x.checked=false);
  if(site==='ost'){$('.eo2',e).checked=true;$$('.es',e)[0].checked=true}
  else if(site==='boundary')$$('.egb',e)[1].checked=true;
  else if(site==='multiple'){for(const i of [0,1])$$('.es',e)[i].checked=true}
  else $$ ('.es',e)[2].checked=true;
  if(end!=null){const x=$('.ext,.trt',e);if(x)x.value=end}
  e.dataset.m='1';upd()
 },{site,end});
}
async function fail(p,e){const id=await e.getAttribute('data-seq');await e.locator('.dxin').click();await p.locator('[data-m=br]').click();await settle(p);return p.locator('.bent[data-seq="'+id+'"]')}
async function add(p,g,r){const sel=g.locator('[data-bf-pick='+r+']'),button=sel.locator('..').locator('button');assert.equal(await sel.inputValue(),'');assert.equal(await button.isVisible(),true);await button.click();await settle(p);const id=await sel.inputValue();assert.ok(id);return p.locator('.ent[data-seq="'+id+'"]')}
async function run(b,f,r,site,end,baseline=false){
 const p=await open(b,baseline?base:file);try{await seedRCA(p);const g=await group(p,f);await shown(p,g);const old=role(p,r);await configure(old,site,end);await settle(p);const want=await old.evaluate(e=>({source:e.closest('.srow').dataset.k,es:$$('.es',e).map(x=>x.checked),egb:$$('.egb',e).map(x=>x.checked),ost:$('.eo2',e).checked,transition:!!$('.etx,.tr1',e)?.checked,target:$('.exb,.trs',e)?.value||'',end:$('.ext,.trt',e)?.value||''}));const n=await p.locator('.ent:not(.bap)').count();
 const broken=await fail(p,old),oldId=await broken.getAttribute('data-seq'),groupId=await g.getAttribute('data-seq');
 const count=await p.evaluate(()=>STCOUNT().length);
 const newEntry=await add(p,g,r);
 assert.equal(await newEntry.locator('.ez').inputValue(),'');
 assert.equal(await p.evaluate(()=>STCOUNT().length),count);
 assert.equal(await newEntry.getAttribute('data-bfx'),groupId);
 assert.equal(await newEntry.getAttribute('data-bf-pick-role'),r);
 const got=await newEntry.evaluate(e=>({source:e.closest('.srow').dataset.k,es:$$('.es',e).map(x=>x.checked),egb:$$('.egb',e).map(x=>x.checked),ost:$('.eo2',e).checked,transition:!!$('.etx,.tr1',e)?.checked,target:$('.exb,.trs',e)?.value||'',end:$('.ext,.trt',e)?.value||''}));
 if(baseline){assert.notDeepEqual(got,want);console.log('BASELINE RED',want,got);return}
 assert.deepEqual(got,want);
 assert.equal(await newEntry.locator('.ez').evaluate(e=>e===document.activeElement),true);
 assert.equal(await p.locator('.ent:not(.bap)').count(),n);
 assert.equal(await broken.count(),1);
 assert.ok((await text(p)).includes('его повторное использование невозможно.'));
 await newEntry.locator('.ez').fill('3022');await newEntry.locator('.ez').press('Tab');await settle(p);const t=await text(p);assert.match(t,/3,0\s*×\s*22/);assert.equal(await realCopy(p),t);
 for(let i=0;i<4&&await newEntry.locator('.ez').inputValue();i++){await p.locator('#undo').click();await settle(p)}assert.equal(await newEntry.locator('.ez').inputValue(),'');
 await p.locator('#undo').click();await settle(p);assert.equal(await g.locator('[data-bf-pick='+r+']').inputValue(),'');assert.equal(await p.locator('.bent[data-seq="'+oldId+'"]').count(),1);
 console.log('PASS',f.inv,r,site,end,want);
 }finally{await p.close()}
}
async function ambiguity(b){
 const p=await open(b,file);try{await seedRCA(p);const g=await group(p,{k:'pka',side:'zbv',tech:'T'});await shown(p,g);
 let old=role(p,'main');await configure(old,'distal','2');const first=await fail(p,old),id=await first.getAttribute('data-seq'),want=await loc(first);
 old=await add(p,g,'main');await old.locator('.ez').fill('3020');await old.locator('.ez').press('Tab');await configure(old,'ost','0');await fail(p,old);
 const sel=g.locator('[data-bf-pick=main]');assert.equal(await sel.inputValue(),'');assert.equal(await sel.locator('..').locator('button').isVisible(),false);
 assert.equal(await sel.locator('option[value^="__new:"]').count(),2);
 await sel.selectOption('__new:'+id);await settle(p);const replacement=p.locator('.ent[data-seq="'+await sel.inputValue()+'"]');
 assert.deepEqual(await loc(replacement),want);assert.equal(await replacement.locator('.ez').inputValue(),'');
 assert.equal(await p.locator('.bent').count(),2);console.log('PASS distinct failed localizations offer explicit selection, no silent guess');
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 const f={k:'pka',side:'zbv',tech:'T',inv:false};
 if(!process.env.AMBIGUITY_ONLY){
 await run(b,f,'main','distal','2',true);
 await run(b,f,'main','distal','2');
 await run(b,f,'side','ost',null);
 await run(b,{...f,inv:true},'main','boundary','1');
 await run(b,{...f,inv:true},'side','multiple',null);
 }
 await ambiguity(b);
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
