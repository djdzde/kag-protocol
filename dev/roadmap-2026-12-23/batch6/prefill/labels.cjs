const assert=require('node:assert/strict'),path=require('node:path'),{chromium}=require('playwright');
const {open,group,shown,errors}=require('../../batch4a/qa.cjs');
const file=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_batch6_prefill_offline.html');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 for(const inv of [false,true]){
  const p=await open(b,file);try{
   await p.evaluate(()=>{for(const k of ['pka','zbv','zmzhv']){row(k).classList.remove('hid');$$('.v',row(k))[0].value='80'}upd()});
   const c=await group(p,{k:'pka',side:'zbv',tech:'T',inv});await shown(p,c);await p.waitForTimeout(140);
   const main=c.locator('[data-bf-pick=main]'),id=await main.inputValue(),option=main.locator('option[value="'+id+'"]');
   const route=inv?/ПКА \(С\) → ЗБВ \(П\)/:/ПКА \(С\) → ЗМЖВ \(П\)/;
   assert.match(await option.textContent(),route);
   for(const z of [1.25,1.5]){
    await p.evaluate(z=>{document.documentElement.style.zoom=z;fit()},z);
    await main.focus();assert.match(await option.getAttribute('label'),route);
    await main.blur();assert.match(await option.getAttribute('label'),/^№ \d+$/);
   }
   await c.locator('.bf-edit').click();await p.locator('#bfch [data-bfch-t=T]').click();
   const choice=p.locator('#bfch .wiz-stent-line[data-seq="'+id+'"]');
   assert.match(await choice.textContent(),route);assert.match(await choice.textContent(),/№ \d+/);
   console.log('PASS',inv,route,await choice.textContent());
  }finally{await p.close()}
 }
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
