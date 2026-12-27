const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('node:path');
process.env.KAG||=path.resolve(__dirname,'../../../test-builds/KAG_v4.38_batch4b_offline.html');
const {open,group,shown,state,realCopy,undo,zoom,errors,out}=require('../batch4a/qa.cjs');
const base=process.env.BASE;
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});
try {
 for(const [k,side,inv,expected] of [['tr','ov',false,['ствол ЛКА-ПМЖВ','ОВ']],['pka','zbv',false,['ПКА-ЗМЖВ','ЗБВ']],['ov','vtk2',true,['ОВ-ВТК-2','ОВ']],['ov','vtk',true,['ОВ-ВТК-1','ОВ']]]){
  const p=await open(b);if(k==='ov'&&side==='vtk')await p.evaluate(()=>{row('vtk2').classList.remove('hid');upd()});if(k==='tr'){await p.evaluate(()=>{for(const q of ['tr','pm','ov']){$$('.v',row(q))[0].value='80';row(q).classList.remove('hid')}upd()})}
  const c=await group(p,{k,side,inv,tech:'cul',kiss:async()=>{const r=p.locator('#bfch .kiss-wizard');assert.deepEqual(await r.locator('.kiss-role-0:visible,.kiss-role-1:visible').allTextContents(),expected)}});await shown(p,c);
  const fields=c.locator('.kiss-row[data-kiss-stage=final] .bk');const names=await fields.allTextContents();
  assert.deepEqual(names,expected);assert.ok(await c.locator('.kiss-add').isVisible());
  if(base){
   const old=await open(b,base);if(k==='ov'&&side==='vtk')await old.evaluate(()=>{row('vtk2').classList.remove('hid');upd()});if(k==='tr')await old.evaluate(()=>{for(const q of ['tr','pm','ov']){$$('.v',row(q))[0].value='80';row(q).classList.remove('hid')}upd()});
   await group(old,{k,side,inv,tech:'cul'});assert.equal((await state(old)).text,(await state(p)).text);await old.close();
  }
  await c.locator('.kiss-add').click();await c.locator('.ki1').fill('225');await c.locator('.ki1p').fill('10');await c.locator('.ki2').fill('20');await c.locator('.ki2p').fill('11');await c.locator('.ki2p').press('Tab');
  const s=await state(p);assert.equal((s.text.match(/выполнена «киссинг»-дилатация/g)||[]).length,2);
  assert.match(s.text,/2,25 мм \([^)]*давлением 10 атм\) и БК 2,0 мм \([^)]*давлением 11 атм\)/);assert.equal(s.text,await realCopy(p));assert.equal(s.errors,0);
  await p.close();console.log('PASS route and default parity',k,side,inv);
 }
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
