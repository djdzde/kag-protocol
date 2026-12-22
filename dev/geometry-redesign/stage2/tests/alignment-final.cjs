const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const file=process.env.KAG_AUDIT_BUILD||path.resolve(__dirname,'../../../..','test-builds/KAG_v4.36_final_aligned_offline.html');
(async()=>{
 const b=await chromium.launch();
 try{
  for(const z of [1,1.2,1.3,1.5]){
   const p=await b.newPage({viewport:{width:Math.round(1366/z),height:Math.round(900/z)}});
   const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/^https?:/,r=>r.abort());
   await p.goto(pathToFileURL(file).href);
   await p.evaluate(async()=>{window._ETR=1;const H=ETR.H;await H.on('stent');await H.v('pm',0,'85');await H.v('dv',0,'80');await H.pd('pm',1);await H.pd('dv',1);await H.bif('pm');await H.bs(0,'bt','tt');await H.f('ez',['3018','2515']);upd()});
   const card=p.locator('.bifb').first(),fold=card.locator('.foldButton14'),del=card.locator('.bxd');
   await card.evaluate(e=>e.scrollIntoView({block:'center'}));
   const s=()=>p.evaluate(()=>({out:['o1','o2','o3','o4','o5','o6'].map(id=>document.getElementById(id).value),stat:STATC(),order:[...document.querySelectorAll('#stline .mb')].map(e=>e.textContent)}));
   await p.keyboard.press('Escape');await p.mouse.move(1,1);await p.waitForTimeout(300);const before=await s();
   const align=()=>card.evaluate(e=>{
    const a=['.kt-help','.bt','.bxd','.foldButton14'].map(c=>{const n=e.querySelector(c),r=n.getBoundingClientRect();return {c,v:r.top+r.height/2,hit:n.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}});
    return {delta:Math.max(...a.map(v=>v.v))-Math.min(...a.map(v=>v.v)),a};
   });
   const a=await align();assert(a.delta<=.25,JSON.stringify(a));assert(a.a.every(x=>x.hit),JSON.stringify(a));
   await fold.click();await p.waitForTimeout(120);if(!await card.evaluate(e=>e.classList.contains('fold14')))await fold.click();assert(await card.evaluate(e=>e.classList.contains('fold14')));
   await fold.click();await p.waitForTimeout(120);assert.equal(await card.evaluate(e=>e.classList.contains('fold14')),false);
   assert.deepEqual(await s(),before);assert((await align()).delta<=.25);
   await del.click();if(await card.count()){const d=card.locator('.bxd');if(await d.count())await d.click()}
   assert.equal(await card.count(),0,'delete did not remove card');await p.locator('#undo').click();assert.equal(await card.count(),1);
   assert.deepEqual(await s(),before);assert((await align()).delta<=.25);assert.deepEqual(err,[]);console.log('PASS alignment fold delete Undo',z);await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
