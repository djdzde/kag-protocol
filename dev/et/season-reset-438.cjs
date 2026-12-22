const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const dateScript=ymd=>{const Native=Date;let value=new Native(ymd+'T12:00:00').getTime();window.setTestDate=t=>{value=new Native(t+'T12:00:00').getTime()};window.Date=class extends Native{constructor(...a){super(...(a.length?a:[value]))}static now(){return value}}};
const ui=p=>p.evaluate(()=>({header:document.querySelectorAll('.topc > #seasonVis').length,edges:document.querySelectorAll('#seasonEdges').length,season:document.documentElement.classList.contains('kag-winter'),visible:!!document.querySelector('#seasonVis')&&getComputedStyle(document.querySelector('#seasonVis')).display!=='none',canvas:!!document.querySelector('#kagWinterFireworks')}));
const clinical=p=>p.evaluate(()=>({texts:['o1','o2','o3','o4','o5','o6'].map(id=>document.getElementById(id).value),stat:STATC(),ribbon:[...document.querySelectorAll('#stline .mb')].map(e=>e.textContent)}));
const decoration=(s,on)=>{assert.equal(s.header,+on);assert.equal(s.edges,+on);assert.equal(s.season,on);assert.equal(s.visible,on)};
async function reset(p){await p.locator('#rst').click();await p.locator('#rst').click();await p.waitForTimeout(100)}
async function modify(p){await p.evaluate(()=>{window._ETR=1;delete $('#cl').dataset.t;defCol();$('#stent').checked=true;$$('.v',row('pm'))[1].value='90';upd();addSt($('.srow[data-k=pm]'),'1');$('.ez',$('.srow[data-k=pm]')).value='3018';upd()});await p.waitForTimeout(100)}
(async()=>{const browser=await chromium.launch();try{
 async function page(filename,date,motion='reduce'){const p=await browser.newPage({viewport:{width:1366,height:900},timezoneId:'Europe/Moscow',reducedMotion:motion}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.addInitScript(dateScript,date);await p.goto(pathToFileURL(path.resolve(filename)).href);await p.waitForTimeout(100);return {p,errors}}
 const old=await page(process.env.BASELINE||'baseline.html','2026-12-22');decoration(await ui(old.p),true);await reset(old.p);const broken=await ui(old.p);assert.equal(broken.header,0);assert.equal(broken.edges,1);console.log('PASS reproduced 4.37 reset disappearance',broken);await old.p.close();
 for(const date of ['2026-12-22','2027-01-10','2027-01-11']){
   const base=await page(process.env.BASELINE||'baseline.html',date),next=await page(process.env.KAG||'KAG v4.38.html',date);const on=date!=='2027-01-11';decoration(await ui(next.p),on);
   await modify(base.p);await modify(next.p);assert.deepEqual(await clinical(next.p),await clinical(base.p));
   // Real Undo and full reset buttons use the same event handlers as clinicians.
   await base.p.locator('#undo').click();await next.p.locator('#undo').click();await next.p.waitForTimeout(100);decoration(await ui(next.p),on);assert.deepEqual(await clinical(next.p),await clinical(base.p));
   await reset(base.p);await reset(next.p);decoration(await ui(next.p),on);assert.deepEqual(await clinical(next.p),await clinical(base.p));
   await modify(next.p);await next.p.locator('#undo').click();await next.p.waitForTimeout(100);decoration(await ui(next.p),on);
   if(date==='2027-01-10'){
     await modify(next.p);const before=await clinical(next.p);await next.p.evaluate(()=>{setTestDate('2027-01-11');document.dispatchEvent(new Event('visibilitychange'))});decoration(await ui(next.p),false);assert.deepEqual(await clinical(next.p),before);
     await next.p.locator('#undo').click();await next.p.waitForTimeout(100);decoration(await ui(next.p),false);
     await reset(next.p);decoration(await ui(next.p),false);console.log('PASS expiry, no resurrection via Undo/reset');
   }
   assert.deepEqual(next.errors,[]);assert.deepEqual(base.errors,[]);console.log('PASS reset/undo and clinical parity',date);await base.p.close();await next.p.close();
 }
 const fire=await page(process.env.KAG||'KAG v4.38.html','2026-12-31','no-preference');
 await fire.p.locator('#kagWinterFireworks').waitFor({state:'attached'});
 const canvas=await fire.p.locator('#kagWinterFireworks').elementHandle();
 await reset(fire.p);
 decoration(await ui(fire.p),true);
 assert(await canvas.evaluate(e=>e.isConnected),'reset must not restart fireworks');
 await fire.p.locator('#kagWinterFireworks').waitFor({state:'detached',timeout:8500});
 await reset(fire.p);assert.equal((await ui(fire.p)).canvas,false);decoration(await ui(fire.p),true);
 assert.deepEqual(fire.errors,[]);await fire.p.close();console.log('PASS reset during and after fireworks; no replay');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
