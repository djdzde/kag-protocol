const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('node:path');
process.env.KAG||=path.resolve(__dirname,'../../../test-builds/KAG_v4.38_batch4b_offline.html');
const {open,group,shown,state,realCopy,undo,zoom,errors,out}=require('../batch4a/qa.cjs');
const K=['k1','k1p','k2','k2p'],I=['ki1','ki1p','ki2','ki2p'];
const initial=['3,0','16','2,5','18'],independent=['2,25','10','2,0','11'];
const get=(r,fields)=>Promise.all(fields.map(f=>r.locator('input[name='+f+'],input.'+f).inputValue()));
const set=async(r,fields,values)=>{for(const [i,f] of fields.entries())await r.locator('input[name='+f+'],input.'+f).fill(values[i]);await r.locator('input[name='+fields.at(-1)+'],input.'+fields.at(-1)).press('Tab')};
const dims=c=>c.evaluate(el=>{const box=x=>{const r=x.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};const b=el.querySelector('.bpre');return {card:box(el),header:box(el.querySelector('.bhd')),pre:box(b),pot:box(el.querySelector('.bb4 .bc:last-child')),reveal:box(el.querySelector('.kiss-reveal')),flag:b.querySelector('.bpre2on').checked,preRemove:getComputedStyle(b.querySelector('.bpre2-remove')).display,hideMatch:b.matches(':not(:has(.bpre2on:checked))')}});
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});
try {
 const p=await open(b);await zoom(p,1.5);
 const c=await group(p,{tech:'cul'});await shown(p,c);
 const old=await dims(c);await c.locator('.kiss-add').click();await p.waitForTimeout(260);
 const after=await dims(c);console.log('layout',old,after);
 assert.ok(after.card[3]>old.card[3]);assert.equal(after.header[3],old.header[3]);
 assert.ok(Math.abs(after.pot[0]-old.pot[0])<1);assert.ok(Math.abs((after.pot[1]-after.card[1])-(old.pot[1]-old.card[1]))<1);
 assert.ok(await c.locator('.ki1').evaluate(e=>e.getBoundingClientRect().top<e.closest('.kc').querySelector('.k1').getBoundingClientRect().top));
 await set(c,I,independent);
 await c.locator('.bf-edit').click();
 await p.locator('#bfch [data-bfch-i="1"]').click();
 await p.locator('#bfch [data-bfch-t=cul]').click();
 for(let i=0;i<2;i++){
  const fresh=p.locator('#bfch .woptions button').filter({hasText:'+ Новый стент'});if(await fresh.count())await fresh.click();
  const loc=p.locator('#bfch [name=loc]');if(await loc.count())await loc.selectOption('1');
  const end=p.locator('#bfch [name=end]');if(await end.count())await end.selectOption('0');
  await p.locator('#bfch [name=size]').fill(i?'2519':'3028');
  await p.locator('#bfch .wform button[type=submit]').click();
 }
 const w=p.locator('#bfch .kiss-wizard');
 assert.deepEqual(await get(w,K),['2,5','18','3,0','16']);assert.deepEqual(await get(w,I),['2,0','11','2,25','10']);
 await p.locator('#bfch .create11').click();if(await p.locator('#bfch .wiz-edit-message').isVisible())await p.locator('#bfch .create11').click();
 await p.locator('#bfch').waitFor({state:'detached'});
 assert.deepEqual(await get(c,K),['2,5','18','3,0','16']);assert.deepEqual(await get(c,I),['2,0','11','2,25','10']);
 const s=await state(p);assert.equal(s.text,await realCopy(p));assert.equal(s.errors,0);
 await undo(p);assert.deepEqual(await get(c,K),initial);assert.deepEqual(await get(c,I),independent);
 // Rapid succession on real controls; final state must remain coherent.
 for(let i=0;i<3;i++){await c.locator('.kiss-remove').click();await c.locator('.kiss-add').click();}
 assert.deepEqual(await get(c,I),initial);
 await p.waitForTimeout(240);
 await p.evaluate(()=>document.documentElement.dataset.theme='dark');
 await c.screenshot({path:out+'/card-dark-150.png',animations:'disabled'});
 await p.close();console.log('PASS actual inversion and Undo preserve each branch across both stages; rapid toggles and dark theme');
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
