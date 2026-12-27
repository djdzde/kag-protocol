const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),{open,group,shown,realCopy,errors}=require("../batch4a/qa.cjs");
const files=path.resolve(__dirname,"../../../test-builds"),file=files+"/KAG_v4.38_kissing_fade_offline.html",base=files+"/KAG_v4.38_bif_rebuild_defaults_offline.html",out=path.join(__dirname,"evidence");
const pause=(p,t=450)=>p.waitForTimeout(t);
const snap=p=>p.evaluate(()=>({texts:[1,2,3,4,5,6].map(i=>GEN["o"+i]),vals:flds().map(e=>e.type==="checkbox"?e.checked:e.value),warnings:WARN.map(x=>x.t)}));
async function start(p,tech,zoom){await p.emulateMedia({reducedMotion:"reduce"});const c=await group(p,{k:"tr",side:"ov",tech});await shown(p,c);await p.evaluate(z=>{document.documentElement.style.setProperty("--zm",String(z));fit()},zoom);await pause(p);await p.emulateMedia({reducedMotion:"no-preference"});return c}
async function record(p,c,action,name){
 await p.mouse.move(20,120);await c.evaluate(e=>e.scrollIntoView({block:"center"}));await pause(p,250);
 const frame=()=>{const r=e=>e.getBoundingClientRect();let c=$(".bifb"),k=$(".kc",c),g=$$("[data-kiss-motion-ghost]");return {height:r(c).height,heading:r($(".bh3",k)).top,top:r(c).top,pot:r($(".pb",c)).top,ghost:g.map(x=>[+getComputedStyle(x).opacity,r(x).height,getComputedStyle(x).maskSize]),live:[...k.querySelectorAll(".kiss-reveal>div,:scope>.kiss-row,.kno")].map(x=>[x.className,+getComputedStyle(x).opacity,getComputedStyle(x).visibility,r(x).height])}}
 await p.evaluate(()=>{window.frames=[];let st=performance.now();const rec=()=>{let c=$(".bifb"),k=$(".kc",c);if(!c)return;const r=e=>e.getBoundingClientRect(),g=$$("[data-kiss-motion-ghost]");frames.push({t:performance.now()-st,height:r(c).height,heading:r($(".bh3",k)).top,top:r(c).top,pot:r($(".pb",c)).top,ghost:g.map(x=>[+getComputedStyle(x).opacity,r(x).height,getComputedStyle(x).maskSize]),live:[...k.querySelectorAll(".kiss-reveal>div,:scope>.kiss-row,.kno")].map(x=>[x.className,+getComputedStyle(x).opacity,getComputedStyle(x).visibility,r(x).height])});if(performance.now()-st<3500)requestAnimationFrame(rec)};rec()});
 const before=await p.evaluate(frame);await action();
 // Freeze actual browser WAAPI animations around midpoint so screenshot
 // reflects live implementation, not image compositing.
 await p.evaluate(()=>new Promise(resolve=>{let st=performance.now();const poll=()=>{const a=document.getAnimations().filter(x=>x.effect?.getTiming().duration===300);if(a.length&&a.some(x=>x.currentTime>70)){for(const x of a){x.pause();x.currentTime=125}resolve()}else if(performance.now()-st>800)resolve();else requestAnimationFrame(poll)};poll()}));
 await p.screenshot({path:out+"/"+name+"-mid.png"});
 await p.evaluate(()=>document.getAnimations().filter(x=>x.effect?.getTiming().duration===300).forEach(x=>x.play()));await pause(p);
 const after=await p.evaluate(frame),frames=await p.evaluate(()=>window.frames);
 fs.writeFileSync(out+"/"+name+".json",JSON.stringify({before,after,frames}));
 assert.ok(frames.some(f=>f.ghost.some(g=>g[0]>.05&&g[0]<.95)||f.live.some(x=>x[1]>.05&&x[1]<.65&&x[2]==="visible"&&x[3]>0)),name+" fade absent");
 assert.equal(after.ghost.length,0,name+" ghost remained");
 if(Math.abs(before.height-after.height)>4)assert.ok(frames.filter(f=>Math.abs(f.height-before.height)>1&&Math.abs(f.height-after.height)>1).length>=2,name+" geometry jumps");
 assert.ok(frames.filter(f=>f.ghost.length||f.live.some(x=>x[1]>.05&&x[1]<.65&&x[3]>0&&x[2]==="visible")).every(f=>Math.abs(f.top-before.top)<2),name+" top jumps during animation");
 assert.equal(await p.evaluate(()=>HIST.some(h=>h.html.includes("data-kiss-motion-ghost"))),false);
 console.log("PASS",name,before.height,after.height,frames.length);
}
(async()=>{let b=await chromium.launch({executablePath:"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 for(const [tech,zoom] of [["dk",1.25],["T",1.5]]){
 const p=await open(b,file),q=await open(b,base);try{const c=await start(p,tech,zoom),d=await start(q,tech,zoom);const initial=await snap(p);assert.deepEqual(initial,await snap(q));
 const toggle=async x=>{const box=await x.locator(".ksw").evaluate(e=>{const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});await x.page().mouse.move(20,120);await x.page().waitForTimeout(100);await x.page().mouse.click(box.x,box.y)};
 if(tech==="dk"){
  await record(p,c,()=>c.locator(".kiss-add").click(),"dk-inter-open");await d.locator(".kiss-add").click();await pause(q);assert.deepEqual(await snap(p),await snap(q));
  await record(p,c,()=>c.locator(".kiss-remove").click(),"dk-inter-close");await d.locator(".kiss-remove").click();await pause(q);assert.deepEqual(await snap(p),await snap(q));
 }
 await record(p,c,()=>toggle(c),tech+"-main-close");await d.locator(".kk").evaluate(e=>e.click());await pause(q);assert.deepEqual(await snap(p),await snap(q));
 await record(p,c,()=>toggle(c),tech+"-main-open");await d.locator(".kk").evaluate(e=>e.click());await pause(q);assert.deepEqual(await snap(p),await snap(q));assert.equal(await realCopy(p),(await snap(p)).texts[1]);
 // Rapid reversal through trusted pointer clicks, while previous effect runs.
 await toggle(c);await p.waitForTimeout(35);await toggle(c);await pause(p);assert.equal(await c.locator(".kk").isChecked(),true);assert.equal(await p.locator("[data-kiss-motion-ghost]").count(),0);
 await p.emulateMedia({reducedMotion:"reduce"});await toggle(c);assert.equal(await p.locator("[data-kiss-motion-ghost]").count(),0);assert.equal(await p.evaluate(()=>document.getAnimations().filter(x=>x.effect?.getTiming().duration===300).length),0);
 await p.locator("#undo").click();assert.ok(await c.locator(".kk").isChecked());await p.locator("#rst").click();await p.locator("#rst").click();assert.equal(await p.locator(".bifb").count(),0);console.log("PASS rapid, reduced, Undo/reset/copy",tech,zoom);
 }finally{await p.close();await q.close()}}
 assert.deepEqual(errors,[]);
 }finally{await b.close()}})().catch(e=>{console.error(e,errors);process.exit(1)});
