const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),fs=require('fs');
const out=process.env.REPORT||'/tmp/kag-winter-test';fs.mkdirSync(out,{recursive:true});
const url=pathToFileURL(process.env.KAG).href;
const dateScript=ymd=>{window.fireworkTime={};new MutationObserver(rs=>{for(const r of rs){for(const n of r.addedNodes)if(n.id==='kagWinterFireworks')window.fireworkTime.start=performance.now();for(const n of r.removedNodes)if(n.id==='kagWinterFireworks')window.fireworkTime.end=performance.now()}}).observe(document,{subtree:true,childList:true});const Native=Date;let value=new Native(ymd+'T12:00:00').getTime();window.setTestDate=t=>{value=new Native(t+'T12:00:00').getTime()};window.Date=class extends Native{constructor(...a){super(...(a.length?a:[value]))}static now(){return value}}};
const state=p=>p.evaluate(()=>({decor:!!document.getElementById('seasonVis'),edges:!!document.getElementById('seasonEdges'),season:document.documentElement.classList.contains('kag-winter'),canvas:!!document.getElementById('kagWinterFireworks'),pointer:getComputedStyle(document.getElementById('kagWinterFireworks')||document.body).pointerEvents,header:getComputedStyle(document.querySelector('.topc')).backgroundColor}));
const outText=p=>p.evaluate(()=>['o1','o2','o3','o4','o5','o6'].map(id=>document.getElementById(id).value));
(async()=>{const b=await chromium.launch();try{
 async function page(date,reduce='no-preference',vp={width:1366,height:900}){const p=await b.newPage({viewport:vp,timezoneId:'Europe/Moscow',reducedMotion:reduce}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.addInitScript(dateScript,date);await p.goto(url);return {p,errors}}
 for(const [date,winter] of [['2026-11-30',false],['2026-12-01',true],['2026-12-30',true],['2027-01-02',true],['2027-01-10',true],['2027-01-11',false],['2027-07-01',false]]){
  const {p,errors}=await page(date);await p.waitForTimeout(100);const s=await state(p);assert.equal(s.decor,winter);assert.equal(s.edges,winter);assert.equal(s.season,winter);assert.equal(s.canvas,false);assert.deepEqual(errors,[]);console.log('PASS date',date,s);if(date==='2027-01-10'){const t=await outText(p);await p.evaluate(()=>{window.setTestDate('2027-01-11');document.dispatchEvent(new Event('visibilitychange'))});const d=await state(p);assert(!d.decor&&!d.season&&!d.edges);assert.deepEqual(await outText(p),t);console.log('PASS open across Jan 11',d)}await p.close();
 }
 for(const date of ['2026-12-31','2027-01-01']){
  const {p,errors}=await page(date);await p.locator('#kagWinterFireworks').waitFor({state:'attached'});const start=Date.now(),s=await state(p);assert(s.canvas&&s.pointer==='none');
  const text=await outText(p);await p.waitForTimeout(1650);
  assert((await state(p)).canvas);assert.deepEqual(await outText(p),text);
  const el=await p.locator('#zmp').evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))});assert(el,'canvas intercepts control');
  await p.screenshot({path:out+'/fireworks-'+date+'-early.png'});
  await p.waitForTimeout(1500);assert((await state(p)).canvas);
  await p.screenshot({path:out+'/fireworks-'+date+'-late.png'});
  await p.locator('#kagWinterFireworks').waitFor({state:'detached',timeout:4500});const duration=await p.evaluate(()=>Math.round(fireworkTime.end-fireworkTime.start));assert(duration>=5200&&duration<=7200,'unexpected duration '+duration);assert.deepEqual(await outText(p),text);
  assert.equal(await p.evaluate(()=>localStorage.getItem('kagWinterFireworks.seen.'+new Date().getFullYear()+'.'+(new Date().getMonth()+1)+'.'+new Date().getDate())),'1');
  await p.reload();await p.waitForTimeout(400);assert(!(await state(p)).canvas,'replayed same day');assert.deepEqual(errors,[]);console.log('PASS fireworks',date,duration,'ms / no repeat');await p.close();
 }
 const reduced=await page('2026-12-31','reduce');await reduced.p.waitForTimeout(300);assert(!(await state(reduced.p)).canvas);assert((await state(reduced.p)).decor);assert.deepEqual(reduced.errors,[]);await reduced.p.close();console.log('PASS reduced motion');
 const mobile=await page('2026-12-31','no-preference',{width:430,height:932});await mobile.p.locator('#kagWinterFireworks').waitFor({state:'attached'});await mobile.p.waitForTimeout(1550);await mobile.p.screenshot({path:out+'/mobile.png'});await mobile.p.emulateMedia({reducedMotion:'reduce'});await mobile.p.locator('#kagWinterFireworks').waitFor({state:'detached'});assert.deepEqual(mobile.errors,[]);await mobile.p.close();console.log('PASS mobile + live reduced motion stop');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
