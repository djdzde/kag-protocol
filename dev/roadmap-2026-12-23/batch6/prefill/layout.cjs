const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright');
const {open,group,shown,errors}=require('../../batch4a/qa.cjs');
const file=process.env.KAG||path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_batch6_prefill_offline.html'),out=process.env.QA_OUT||'/tmp/batch6-layout';fs.mkdirSync(out,{recursive:true});
const settle=p=>p.waitForTimeout(140);
async function shots(p,g,tag){
 for(const z of [1,1.1,1.25,1.5]){
  await p.evaluate(z=>{document.documentElement.style.zoom=z;fit()},z);await settle(p);
  const a=await g.evaluate(e=>{const h=e.querySelector('.bhd'),r=h.getBoundingClientRect(),get=q=>{const x=h.querySelector(q),b=x.getBoundingClientRect();return [Math.round(b.x-r.x),Math.round(b.y-r.y),Math.round(b.width),Math.round(b.height),getComputedStyle(x).visibility]};return {h:Math.round(r.height),w:Math.round(r.width),overflow:h.scrollWidth-h.clientWidth,diagram:get('.mini11'),branches:get('.bfg'),edit:get('.bf-edit'),warn:get('.bifKissMissing')}});
  console.log(tag,z,JSON.stringify(a));if(!process.env.BEFORE){assert.ok(a.overflow<=1,JSON.stringify(a));assert.ok(a.diagram[2]>=120*z,JSON.stringify(a));assert.ok(a.edit[1]+a.edit[3]<=a.h,JSON.stringify(a));}
  await g.evaluate(e=>e.scrollIntoView({block:"center"}));await settle(p);
  await g.screenshot({path:out+'/'+tag+'-'+z+'.png',animations:'disabled'});
 }
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 for(const tech of (process.env.BEFORE||process.env.QUICK?['T','cul']:['T','tt','cul','rT','rtt','crush','dk','prov'])){
  const p=await open(b,file);try{const g=await group(p,{k:'pm',side:'dv',tech,inv:tech==='rT',second:['275','16']});await shown(p,g);await settle(p);await shots(p,g,tech+'-full');
  const add=g.locator('.kiss-add');if(!process.env.BEFORE&&await add.isVisible()){await add.click();for(const [k,v] of [['ki1','225'],['ki1p','10'],['ki2','375'],['ki2p','11']]){await g.locator('.'+k).fill(v);await g.locator('.'+k).press('Tab')}await shots(p,g,tech+'-intermediate');}
  if(tech==='T'&&!process.env.BEFORE){await g.locator('.k1').fill('');await g.locator('.k1').press('Tab');await shots(p,g,'T-warning');await g.locator('.k1').fill('30');await g.locator('.k1').press('Tab');}
  if(tech==='T'){await p.locator('.ent[data-bf-pick-role=side]').first().locator('.dxin').click();await p.locator('[data-m=br]').click();await settle(p);await shots(p,g,'T-missing');}
  }finally{await p.close()}
 }
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
