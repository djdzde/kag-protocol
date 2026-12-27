const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),{open,group,shown,realCopy,errors}=require("../batch4a/qa.cjs");
const files=path.resolve(__dirname,"../../../test-builds"),file=files+"/KAG_v4.38_kissing_caption_offline.html",base=files+"/KAG_v4.38_kissing_fade_offline.html",out=path.join(__dirname,"evidence");
const pause=(p,t=450)=>p.waitForTimeout(t);
const snap=p=>p.evaluate(()=>({texts:[1,2,3,4,5,6].map(i=>GEN["o"+i]),vals:flds().map(e=>e.type==="checkbox"?e.checked:e.value),warnings:WARN.map(x=>x.t)}));
async function start(p){await p.emulateMedia({reducedMotion:"reduce"});const c=await group(p,{k:"tr",side:"ov",tech:"dk"});await shown(p,c);await p.evaluate(()=>{document.documentElement.style.setProperty("--zm","1.25");fit()});await pause(p);await p.emulateMedia({reducedMotion:"no-preference"});return c}
async function toggle(p,c){await p.mouse.move(20,120);await p.waitForTimeout(100);const pt=await c.locator(".ksw").evaluate(e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});assert.ok(await p.evaluate(({x,y})=>!!document.elementFromPoint(x,y)?.closest(".ksw"),pt),"switch hit target");await p.mouse.click(pt.x,pt.y)}
async function record(p,c,name,action,compare=false){
 await p.mouse.move(20,120);await c.evaluate(e=>e.scrollIntoView({block:"center"}));await pause(p,250);
 const cdp=await p.context().newCDPSession(p),video=[];cdp.on("Page.screencastFrame",x=>{video.push({t:x.metadata.timestamp,data:x.data});cdp.send("Page.screencastFrameAck",{sessionId:x.sessionId}).catch(()=>{})});
 await cdp.send("Page.startScreencast",{format:"jpeg",quality:75,maxWidth:1200,maxHeight:900,everyNthFrame:1});
 await p.evaluate(()=>{window.frames=[];let st=performance.now();const rec=()=>{let b=$(".bifb"),k=$(".kc",b);if(!b)return;const r=e=>e.getBoundingClientRect(),op=e=>+getComputedStyle(e).opacity,vis=e=>!!r(e).height&&getComputedStyle(e).visibility==="visible",g=$$("[data-kiss-motion-ghost]"),no=$(".kno",k),row=$(".kiss-row[data-kiss-stage=final]",k),h=$(".bh3",k),bb=$(".bb4",b);let cap=vis(no)?op(no):0,branch=vis(row)?op(row):0;
 for(const x of g){if(r(x).height<26)cap=Math.max(cap,.7*op(x));else branch=Math.max(branch,op(x))}
 frames.push({t:performance.now()-st,cap,branch,checked:$(".kk",k).checked,height:r(b).height,top:r(b).top,heading:r(h).top-r(bb).top,toggle:r($(".ksw",k)).top-r(h).top,pot:r($(".pb",b)).top-r(h).top,ghost:g.map(x=>[r(x).height,op(x),getComputedStyle(x).maskImage])});if(performance.now()-st<2500)requestAnimationFrame(rec)};rec()});
 await action();await pause(p,600);await cdp.send("Page.stopScreencast");await cdp.detach();
 const frames=await p.evaluate(()=>window.frames);
 const peak=Math.max(...frames.map(x=>Math.min(x.cap/.7,x.branch)));
 fs.writeFileSync(out+"/"+name+".json",JSON.stringify({peak,frames,videoTimestamps:video.map(x=>x.t)}));
 const dir=out+"/"+name;fs.mkdirSync(dir,{recursive:true});video.forEach((v,i)=>fs.writeFileSync(dir+"/"+String(i).padStart(3,"0")+".jpg",Buffer.from(v.data,"base64")));
 const moving=frames.filter(x=>x.ghost.length||x.cap>0&&x.cap<.69&&x.branch>0&&x.branch<.99);
 assert.ok(moving.length>2,name+" no actual motion");
 if(compare){
  assert.ok(peak<.46,name+" both captions too legible concurrently: "+peak);
  assert.ok(frames.some(x=>x.cap>.01&&x.cap<.65),name+" lacks neutral caption fade");
  assert.ok(frames.some(x=>x.branch>.01&&x.branch<.94),name+" lacks branch fade");
  assert.ok(moving.every(x=>Math.abs(x.top-frames[0].top)<2 && Math.abs(x.heading-frames[0].heading)<2&&Math.abs(x.toggle-frames[0].toggle)<2),name+" heading/toggle jump");
 }
 assert.equal(await p.locator("[data-kiss-motion-ghost]").count(),0);
 assert.equal(await p.evaluate(()=>HIST.some(h=>h.html.includes("data-kiss-motion-ghost"))),false);
 console.log("PASS",name,"opacity overlap",peak.toFixed(3),"frames",frames.length,"actual video frames",video.length);
}
(async()=>{let b=await chromium.launch({executablePath:"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 const q=await open(b,base),p=await open(b,file);try{const d=await start(q),c=await start(p);
 // Empty final diameters, standard pressure, warning on.
 for(const x of [d,c]){await x.locator(".k1").fill("");await x.locator(".k2").fill("");await x.locator(".k2").press("Tab")}
 await pause(p);await pause(q);assert.deepEqual(await snap(p),await snap(q));
 await q.bringToFront();await record(q,d,"baseline-empty-close",()=>toggle(q,d));await record(q,d,"baseline-empty-open",()=>toggle(q,d));
 await p.bringToFront();await record(p,c,"candidate-empty-close",()=>toggle(p,c),true);await record(p,c,"candidate-empty-open",()=>toggle(p,c),true);assert.deepEqual(await snap(p),await snap(q));
 for(const x of [c,d]){await x.locator(".k1").fill("30");await x.locator(".k2").fill("25");await x.locator(".k2").press("Tab")}
 await pause(p);await pause(q);const before=await snap(p);assert.deepEqual(before,await snap(q));
 await p.bringToFront();await record(p,c,"candidate-filled-close",()=>toggle(p,c),true);await d.locator(".kk").evaluate(e=>e.click());await pause(q);assert.deepEqual(await snap(p),await snap(q));
 await record(p,c,"candidate-filled-open",()=>toggle(p,c),true);await d.locator(".kk").evaluate(e=>e.click());await pause(q);assert.deepEqual(await snap(p),before);assert.deepEqual(await snap(p),await snap(q));assert.equal(await realCopy(p),before.texts[1]);
 await record(p,c,"candidate-rapid-reverse",async()=>{await toggle(p,c);await p.waitForTimeout(20);await toggle(p,c)});assert.ok(await c.locator(".kk").isChecked());assert.deepEqual(await snap(p),before);
 await c.locator(".kiss-add").click();await pause(p);await d.locator(".kiss-add").evaluate(e=>e.click());await pause(q);assert.deepEqual(await snap(p),await snap(q));await c.locator(".kiss-remove").click();await pause(p);await d.locator(".kiss-remove").evaluate(e=>e.click());await pause(q);assert.deepEqual(await snap(p),await snap(q));
 await p.emulateMedia({reducedMotion:"reduce"});await p.mouse.move(20,120);await c.evaluate(e=>e.scrollIntoView({block:"center"}));await pause(p,500);await toggle(p,c);assert.equal(await p.locator("[data-kiss-motion-ghost]").count(),0);assert.equal(await p.evaluate(()=>document.getAnimations().filter(x=>x.effect?.getTiming().duration===300).length),0);
 await p.locator("#undo").click();assert.ok(await c.locator(".kk").isChecked());await p.locator("#rst").click();await p.locator("#rst").click();assert.equal(await p.locator(".bifb").count(),0);
 assert.deepEqual(errors,[]);console.log("PASS intermediate unchanged, current warnings and 6 outputs parity, real clipboard, rapid/reduced/Undo/reset");
 }finally{await p.close();await q.close()}
 }finally{await b.close()}})().catch(e=>{console.error(e,errors);process.exit(1)});
