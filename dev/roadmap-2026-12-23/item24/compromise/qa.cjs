const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright');
const {open,shown,realCopy,errors}=require('../../batch4a/qa.cjs');
const file=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_item24_compromise_offline.html'),out=process.env.QA_OUT||'/tmp/item24';fs.mkdirSync(out,{recursive:true});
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

const base=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_item24_offline.html');
const compromise=/На ангиограмме отмечается компрометация устья [^.!?]+\.\s*/g;
const norm=t=>t.replace(compromise,'');
async function setup(p,f,mode){await seed(p,f.keys);if(f.unaffected)await p.evaluate(k=>{$$('.v',row(k)).forEach(x=>x.value='');upd()},f.side);const e=await ordinary(p,f);const g=mode==='manual'?await manual(p,e,f):await quick(p,e,f.sideLabel);await shown(p,g);return g}
async function setK(p,g,on){const x=g.locator('.kk');if(await x.isChecked()!==on)await g.locator('.ksw').click();if(on){for(const [k,v] of [['k1','30'],['k2','25'],['k1p','16'],['k2p','18']]){const q=g.locator('.'+k);await q.fill(v);await q.press('Tab')}}await settle(p);assert.equal(await x.isChecked(),on)}
async function measurement(p,g,method,value){await p.evaluate(method=>{$('#frk').checked=method==='frk';$('#mrk').checked=method==='mrk';upd()},method);if(method){const i=g.locator('.bfv');await i.fill(value);await i.press('Tab');await settle(p)}assert.equal(await g.locator('.kk').isChecked(),false);assert.equal(await g.locator('.kk').getAttribute('data-m'),'1')}
async function texts(p,q,r,expectedComp,on,method,value){const a=await text(p),b=await text(q),c=await text(r);assert.equal(a,b,'quick vs master');if(expectedComp){if(on){assert.match(a,/На ангиограмме отмечается компрометация устья/);assert.equal(a,c,'K ON byte parity with baseline')}else{assert.doesNotMatch(a,/На ангиограмме отмечается компрометация устья/);assert.match(c,/На ангиограмме отмечается компрометация устья/);assert.equal(a,norm(c),'only auto compromise removed')}}else{assert.doesNotMatch(a,/На ангиограмме отмечается компрометация устья/);assert.equal(a,c,'unchanged transition/LM')}
 if(method){assert.match(a,/Проводник для измерения давления/);assert.ok(a.includes(value));const negative=value==='0,95';assert.ok(a.includes(negative?'гемодинамически незначимое поражение':'гемодинамически значимое поражение'));assert.equal(a.includes('дальнейшее вмешательство'),negative&&!on)}
 assert.equal(await realCopy(p),a);assert.equal(await realCopy(q),b);return a;
}
async function scenario(browser,f){const p=await open(browser,file),q=await open(browser,file),r=await open(browser,base);try{const gs=await Promise.all([setup(p,f,'quick'),setup(q,f,'manual'),setup(r,f,'quick')]);const cases=f.phys?[['frk','0,60'],['frk','0,95'],['mrk','0,60'],['mrk','0,95']]:[[null,'']];
 for(const [method,value] of cases){const pages=[p,q,r];for(let i=0;i<3;i++){await setK(pages[i],gs[i],false);await measurement(pages[i],gs[i],method,value)}const off=await texts(p,q,r,!f.target,false,method,value);
 for(let i=0;i<3;i++)await setK(pages[i],gs[i],true);await texts(p,q,r,!f.target,true,method,value);
 for(let i=0;i<3;i++)await setK(pages[i],gs[i],false);assert.equal(await text(p),off);console.log('PASS',f.route,f.side,f.unaffected?'unaffected':'affected',method,value,'OFF/ON/clipboard');
 }
 // Genuine edit reopen doesn't re-introduce phrase or K; cancel unchanged.
 const before=await text(p);await gs[0].locator('.bf-edit').click();await p.locator('#bfch [data-bfch=x]').first().click();await settle(p);assert.equal(await gs[0].locator('.kk').isChecked(),false);assert.equal(await text(p),before);await gs[0].locator('.ksw').click();await settle(p);await p.locator('#undo').click();await settle(p);assert.equal(await gs[0].locator('.kk').isChecked(),false);assert.equal(await text(p),before);assert.equal(await realCopy(p),before);
 }finally{await p.close();await q.close();await r.close()}}
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 if(process.env.NO_FR_ONLY){await scenario(browser,{src:'pm',keys:['pm','dv'],route:'pm',side:'dv',inv:false,unaffected:true});return}
 await scenario(browser,{src:'pm',keys:['pm','dv'],route:'pm',side:'dv',inv:false,unaffected:true});
 await scenario(browser,{src:'pm',keys:['pm','dv'],route:'pm',side:'dv',inv:false,unaffected:true,phys:true});
 await scenario(browser,{src:'pm',keys:['pm','dv'],route:'pm',side:'dv',inv:false});
 await scenario(browser,{src:'pm',target:'dv3',keys:['pm','dv','dv2','dv3'],route:'pm-dv3',side:'pm',inv:true});
 await scenario(browser,{src:'tr',target:'pm',keys:['tr','pm','ov'],route:'tr-pm',side:'ov',inv:false,site:'o'});
 await scenario(browser,{src:'tr',target:'ov',keys:['tr','pm','ov'],route:'tr-ov',side:'pm',inv:true,site:'o'});
 assert.deepEqual(errors,[]);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
