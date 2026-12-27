const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright');
const {open,shown,realCopy,errors}=require('../../batch4a/qa.cjs');
const file=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_item24_tab_tour_offline.html'),out=process.env.QA_OUT||'/tmp/item24-tab-tour';fs.mkdirSync(out,{recursive:true});
const settle=(p,ms=150)=>p.waitForTimeout(ms),text=p=>p.evaluate(()=>$('#o2').value);
async function seed(p,keys){await p.evaluate(keys=>{for(const k of keys){row(k).classList.remove('hid');$$('.v',row(k))[0].value='80'}upd()},keys)}
async function ordinary(p,{src='pm',target=null,size='3028',site='1',end='0'}={}){
 const sr=p.locator('.srow[data-k='+src+']'),ids=await p.locator('.ent').evaluateAll(a=>a.map(e=>e.dataset.seq));
 await sr.locator('[data-addst]').first().evaluate(e=>e.click());const id=await p.locator('.ent').evaluateAll((a,ids)=>a.find(e=>!ids.includes(e.dataset.seq)).dataset.seq,ids),e=p.locator('.ent[data-seq="'+id+'"]');
 if(size){await e.locator('.ez').fill(size);await e.locator('.ez').press('Tab')}
 await e.evaluate((e,{src,target,site,end})=>{
  $$('.es,.egb,.eo2',e).forEach(x=>x.checked=false);
  if(site==='o'){$('.eo2',e).checked=true;$$('.es',e)[0].checked=true}
  else if(site.startsWith('b'))$$('.egb',e)[+site[1]].checked=true;else $$ ('.es',e)[+site].checked=true;
  const t=$('.tr1,.etx',e),b=$('.trs,.exb',e),d=$('.trt,.ext',e);if(t)t.checked=!!target;if(target&&b)b.value=target;if(d)d.value=end;
  e.dataset.m='1';upd()
 },{src,target,site,end});
 await settle(p);return e;
}
const toggle=e=>e.locator('label:has(>.ebf)');
const snapshot=p=>p.evaluate(()=>({seq:SEQ,h:HIST.length,gen:GEN.o2,text:$('#o2').value,st:$$('.ent').map(e=>[e.dataset.seq,e.closest('.srow').dataset.k,$('.ez',e).value,$('.ebf',e).checked,e.dataset.bfx||'',e.dataset.bfPickRole||'',bfFailureLocation(e)]),groups:$$('.bifb').map(b=>[b.dataset.seq,b.dataset.src,$('.bm',b).value,$('.bs2',b).value,$('.bt',b).value,$('.kk',b).checked,$('.kk',b).dataset.m||'',!!$('.kk',b).dataset.autoPhys,b.classList.contains('fold14'),$('[data-bf-pick=main]',b)?.value]),stats:STATF()}));
async function quick(p,e,side=null){await toggle(e).click();await settle(p);const pop=p.locator('#bfQuickChoice');if(await pop.count()){assert.ok(side);await pop.locator('button').filter({hasText:new RegExp('^'+side+'$')}).click();await settle(p)}assert.equal(await p.locator('#bfch').count(),0);return p.locator('.bifb[data-seq="'+await p.locator('.bifb').last().getAttribute('data-seq')+'"]')}
async function manual(p,e,{src,side=null,inv=false,target=null}){const sr=p.locator('.srow[data-k='+src+']');await sr.locator('[data-addbf='+src+']').evaluate(e=>e.click());await p.locator('#bfch').waitFor();
 const branch=inv&&target?target:side;if(branch&&await p.locator('#bfch [data-bfch-s='+branch+']').count())await p.locator('#bfch [data-bfch-s='+branch+']').click();
 await p.locator('#bfch [data-bfch-i="'+(inv?1:0)+'"]').click();await p.locator('#bfch [data-bfch-t=prov]').click();
 const id=await e.getAttribute('data-seq'),choice=p.locator('#bfch .wiz-stent-line[data-seq="'+id+'"]');assert.equal(await choice.count(),1);await choice.click();
 const form=p.locator('#bfch .wform');if(await form.isVisible())await form.locator('button[type=submit]').click();
 await p.locator('#bfch .dil13').waitFor();
 const kk=p.locator('#bfch [name=kk]');if(await kk.isChecked())await kk.click();
 await p.locator('#bfch .create11').click();await p.locator('#bfch').waitFor({state:'detached'});await settle(p);return p.locator('.bifb[data-seq="'+await p.locator('.bifb').last().getAttribute('data-seq')+'"]');
}
async function check(p,e,g,route,side){const s=await snapshot(p);const id=await e.getAttribute('data-seq'),gid=await g.getAttribute('data-seq');assert.equal(await g.locator('.bm').inputValue(),route);assert.equal(await g.locator('.bs2').inputValue(),side);
 assert.equal(await g.locator('.bt').inputValue(),'prov');assert.equal(await g.locator('.kk').isChecked(),false);assert.equal(await g.locator('.kk').getAttribute('data-m'),'1');assert.equal(await g.locator('[data-bf-pick=main]').inputValue(),id);assert.equal(await e.getAttribute('data-bfx'),gid);assert.equal(await toggle(e).isVisible(),true);assert.equal(await e.locator('.ebf').isChecked(),true);assert.equal(await realCopy(p),s.text);return s}
async function pair(b,f){const p=await open(b,file),q=await open(b,file);try{
 const keys=f.keys;for(const x of [p,q])await seed(x,keys);
 const e=await ordinary(p,f),m=await ordinary(q,f),before=await snapshot(p);const g=await quick(p,e,f.sideLabel),h=await manual(q,m,f);
 const a=await check(p,e,g,f.route,f.side),c=await check(q,m,h,f.route,f.side);
 assert.equal(a.text,c.text);assert.deepEqual(a.stats,c.stats);assert.equal(a.st.length,1);assert.deepEqual(a.st,c.st);assert.deepEqual(a.groups,c.groups);assert.equal(a.h,before.h+1,'single history snapshot');
 console.log('PASS parity',f.route,f.side);
 }finally{await p.close();await q.close()}}
async function reveal(p,g){await shown(p,g);await settle(p)}
async function edit(p,g,tech){
 await reveal(p,g);await g.locator('.bf-edit').click();await p.locator('#bfch [data-bfch-t='+tech+']').click();
 for(let i=0;i<2;i++){
  if(await p.locator('#bfch .dil13').isVisible())break;
  const form=p.locator('#bfch .wform');
  if(!await form.isVisible()){
   const choice=p.locator('#bfch .wiz-stent-line.selected11').first();
   if(await choice.count())await choice.click();else await p.locator('#bfch .woptions button').filter({hasText:'+ Новый стент'}).click();
  }
  if(await form.isVisible()){const size=form.locator('[name=size]');if(await size.count()&&!await size.inputValue())await size.fill(i?'2519':'3028');await form.locator('button[type=submit]').click()}
 }
 await p.locator('#bfch .dil13').waitFor();
 const kk=p.locator('#bfch [name=kk]');if(!await kk.isChecked())await kk.click();
 for(const [k,v] of [['k1','30'],['k2','25'],['k1p','16'],['k2p','18']])await p.locator('#bfch [name='+k+']').fill(v);
 await p.locator('#bfch .create11').click();if(await p.locator('#bfch .wiz-edit-message').isVisible())await p.locator('#bfch .create11').click();
 await p.locator('#bfch').waitFor({state:'detached'});await settle(p);
}

const base=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_item24_ui_offline.html');
async function tour(b,baseline=false,hit=false){
 const p=await open(b,baseline?base:file);try{await seed(p,['pm','dv']);const e=await ordinary(p);const g=await quick(p,e);await reveal(p,g);const before=await snapshot(p);
 await g.locator('[data-kt-tour=bif]').click();const iframe=p.frameLocator('#kt-host iframe');
 await iframe.locator('#kt-title').waitFor({timeout:15000});
 const titles=['Быстрое провизорное стентирование','Киссинг только по факту','Добавьте киссинг, если выполнен','Сверьте описание'];
 for(let i=0;i<4;i++){
  const title=await iframe.locator('#kt-title').textContent();assert.equal(title,titles[i]);
  const mark=iframe.locator('#kt-mark');assert.equal(await mark.isVisible(),true);
  if(!baseline){await p.keyboard.press('Tab');assert.equal(await iframe.locator('body').evaluate(()=>!!document.activeElement.closest('#kt-panel')),true);await p.keyboard.press('Shift+Tab');assert.equal(await iframe.locator('body').evaluate(()=>!!document.activeElement.closest('#kt-panel')),true)}
  if(i===0){assert.equal(await iframe.locator('label:has(>.ebf)').first().isVisible(),true);assert.equal(await iframe.locator('.ent .ebf').first().isChecked(),false);assert.equal(await iframe.locator('.ent .ebf').first().isDisabled(),false)}
  if(i===1){assert.equal(await iframe.locator('.bifb .kk').first().isChecked(),false);assert.equal(await iframe.locator('.bifb .kc').first().isVisible(),true)}
  if(i===2){assert.equal(await iframe.locator('.bifb .kk').first().isChecked(),true);assert.equal(await iframe.locator('.bifb .k1').first().inputValue(),'2,5')}
  await p.screenshot({path:out+'/tour-'+(baseline?'baseline':hit?'hit':'next')+'-'+(i+1)+'.png'});await iframe.locator(i===0&&hit?'#kt-hit':'#kt-next').click();await p.waitForTimeout(300);
  if(baseline){assert.equal(await iframe.locator('#kt-title').textContent(),titles[0]);assert.ok(errors.some(x=>x.includes('classList')||x.includes('null')),JSON.stringify(errors));console.log('BASELINE RED Chromium131 Next stays step1',errors);return}
 }
 await p.locator('#kt-host').waitFor({state:'detached'});assert.deepEqual(await snapshot(p),before);assert.equal(await g.locator('.kk').isChecked(),false);
 await g.locator('[data-kt-tour=bif]').click();await p.frameLocator('#kt-host iframe').locator('#kt-title').waitFor({timeout:15000});await p.frameLocator('#kt-host iframe').locator('#kt-close').click();await p.locator('#kt-host').waitFor({state:'detached'});assert.deepEqual(await snapshot(p),before);
 console.log('PASS actual tour 4 steps/reopen, unchanged owner state',hit?'highlight click':'Next');
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--disable-gpu']});try{console.log('Chromium',b.version());if(process.env.BASELINE){await tour(b,true);return}await tour(b);await tour(b,false,true);assert.deepEqual(errors,[])}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
