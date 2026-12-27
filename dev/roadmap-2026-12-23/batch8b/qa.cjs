const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),{open,group,shown,realCopy,errors}=require("../batch4a/qa.cjs");
const file=path.resolve(__dirname,"../../../test-builds/KAG_v4.38_batch8b_offline.html"),base=path.resolve(__dirname,"../../../test-builds/KAG_v4.38_batch8a_offline.html"),out=process.env.QA_OUT||path.join(__dirname,"screens");fs.mkdirSync(out,{recursive:true});
const pause=(p,t=250)=>p.waitForTimeout(t);
async function trace(p,selector,action,tag,kind="height"){
 const f=p.locator(selector);
 const start=await f.evaluate((e,k)=>e.getBoundingClientRect()[k],kind);
 await p.evaluate(({selector,kind})=>{const samples=[];window.trace8=samples;let s=performance.now();const collect=()=>{const el=document.querySelector(selector);if(el){const b=el.getBoundingClientRect();samples.push([Math.round(performance.now()-s),b[kind],b.top,window.scrollY,el.getAnimations().map(a=>Math.round(a.currentTime||0))])}if(performance.now()-s<650)requestAnimationFrame(()=>setTimeout(collect,0))};collect()},{selector,kind});
 await action();await pause(p,260);
 const data=await p.evaluate(()=>window.trace8),end=await f.evaluate((e,k)=>e.getBoundingClientRect()[k],kind);
 const values=data.map(x=>x[1]),mid=values.filter(x=>Math.abs(x-start)>0.8&&Math.abs(x-end)>0.8);
 fs.writeFileSync(out+"/"+tag+".json",JSON.stringify({start,end,data}));
 console.log(tag,{start,end,mid:mid.length,range:Math.max(...values)-Math.min(...values)});
 if(Math.abs(start-end)>2){assert.ok(mid.length>=2,tag+": no intermediate geometry");assert.ok(Math.max(...values)<=Math.max(start,end)+1&&Math.min(...values)>=Math.min(start,end)-1,tag+": overshoot");}
 return {start,end,data};
}
const r=(k)=>".row[data-k="+k+"]";
const text=p=>p.evaluate(()=>[1,2,3,4,5,6].map(i=>GEN["o"+i]));
const clickLabel=async(p,s)=>p.locator(s).locator("..").click();
async function add(p,k="pm"){await p.evaluate(k=>{row(k).classList.remove("hid");$$(".v",row(k))[0].value="80";upd()},k);await p.locator(".srow[data-k="+k+"] [data-addst]").first().evaluate(e=>e.click());const e=p.locator(".srow[data-k="+k+"] .ent").last();await e.locator(".ez").fill("3028");await e.locator(".ez").press("Tab");return e}
async function artery(b){
 const p=await open(b,file),q=await open(b,base);try{
 const sel=r("tr"),pm=r("pm");
 assert.ok(!await p.locator(sel+" .lm-anatomy").isVisible());
 await p.locator(sel).hover();
 await trace(p,sel,()=>p.locator(sel+" .mo").click(),"lm-open");
 assert.ok(await p.locator(sel+" .lm-anatomy").isVisible());
 await p.screenshot({path:out+"/lm-open.png"});
 await trace(p,sel,()=>p.locator(sel+" .mo").click(),"lm-close");
 assert.ok(!await p.locator(sel+" .lm-anatomy").isVisible());
 await p.locator(pm).hover();await p.locator(pm+" .mo").click();await pause(p);
 await trace(p,pm,()=>clickLabel(p,pm+" .stn"),"old-on");
 await trace(p,pm,()=>clickLabel(p,pm+" .rs"),"restenosis-on");
 await trace(p,pm,()=>clickLabel(p,pm+" .rs"),"restenosis-off");
 await trace(p,pm,()=>clickLabel(p,pm+" .stn"),"old-off");
 await p.locator(pm+" .mo").click();await pause(p);
 assert.deepEqual(await text(p),await text(q));
 await p.locator(pm).hover();await p.locator(pm+" .mo").click();await pause(p);
 await trace(p,pm,()=>clickLabel(p,pm+" .dia"),"diameter-on");await trace(p,pm,()=>clickLabel(p,pm+" .dia"),"diameter-off");
 // Actual physiology pullback toggle.
 await p.evaluate(()=>{$("#mrk").checked=true;upd()});
 await clickLabel(p,pm+" .mr");await pause(p);
 await trace(p,pm,()=>clickLabel(p,pm+" .mrd .phys-pb"),"pullback-on");
 await trace(p,pm,()=>clickLabel(p,pm+" .mrd .phys-pb"),"pullback-off");
 await p.locator("#undo").click();assert.ok(await p.locator(pm+" .mrd .phys-pb").isChecked());
 assert.equal(await p.locator(pm).evaluate(e=>e.getAnimations().length),0);
 await p.locator("#rst").click();await p.locator("#rst").click();assert.equal(await p.locator(pm).evaluate(e=>e.getAnimations().length),0);
 console.log("PASS artery, old stent, physiology, Undo/reset and text parity");
 }finally{await p.close();await q.close()}
}
async function ordinary(b){const p=await open(b,file),q=await open(b,base);try{
 const e=await add(p),old=await add(q),sel=".srow[data-k=pm] .ent";
 await trace(p,sel,()=>e.locator(".pre2a").click(),"pre2-on");
 await e.locator(".eb2").fill("25");await e.locator(".eb2").press("Tab");
 await trace(p,sel,()=>e.locator(".pre2x").click(),"pre2-off");
 await trace(p,sel,()=>e.locator(".pb2a").click(),"post2-on");
 await e.locator(".edb2").fill("35");await e.locator(".edb2").press("Tab");
 await trace(p,sel,()=>e.locator(".pb2x").click(),"post2-off");
 assert.equal(await e.locator(".pb2").isVisible(),false);
 await old.locator(".pre2a").click();await old.locator(".eb2").fill("25");await old.locator(".eb2").press("Tab");await old.locator(".pre2x").click();
 await old.locator(".pb2a").click();await old.locator(".edb2").fill("35");await old.locator(".edb2").press("Tab");await old.locator(".pb2x").click();assert.deepEqual(await text(p),await text(q));assert.equal(await realCopy(p),(await text(p))[1]);
 for(const theme of ["light","dark"])for(const z of [1,1.1,1.2,1.25,1.5]){
  await p.evaluate(({theme,z})=>{document.documentElement.dataset.theme=theme;document.documentElement.style.setProperty("--zm",String(z))},{theme,z});
  await e.locator(".pre2a").click();await pause(p);await e.screenshot({path:out+"/ordinary-"+theme+"-"+z+".png"});await e.locator(".pre2x").click();await pause(p);
 }
 await p.emulateMedia({reducedMotion:"reduce"});await e.locator(".pb2a").click();assert.equal(await e.evaluate(e=>e.getAnimations().length),0);await e.locator(".pb2x").click();assert.ok(!await e.locator(".pb2").isVisible());
 console.log("PASS ordinary BK, actual copy parity and reduced motion");
 }finally{await p.close();await q.close()}}
async function bif(b){const p=await open(b,file);try{const c=await group(p,{tech:"cul"});await pause(p);const sel=".bifb[data-src=pm]";
 if(await c.evaluate(e=>e.classList.contains("fold14")))await trace(p,sel,()=>c.locator(".foldButton14").click(),"bif-open");
 await trace(p,sel,()=>c.locator(".foldButton14").click(),"bif-close");
 await trace(p,sel,()=>c.locator(".foldButton14").click(),"bif-reopen");
 await trace(p,sel+" .bpre2-reveal",()=>c.locator(".bpre2-add").click(),"bif-pre2-on");await trace(p,sel+" .bpre2-reveal",()=>c.locator(".bpre2-remove").click(),"bif-pre2-off");
 await trace(p,sel+" .kiss-reveal",()=>c.locator(".kiss-add").click(),"intermediate-on");await trace(p,sel+" .kiss-reveal",()=>c.locator(".kiss-remove").click(),"intermediate-off");
 await c.screenshot({path:out+"/bif-expanded.png"});
 console.log("PASS bif fold and retained grid reveals");
 }finally{await p.close()}}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-gpu"]});try{for(const run of (process.env.ONLY?[{artery,ordinary,bif}[process.env.ONLY]]:[artery,ordinary,bif]))await run(b);assert.deepEqual(errors,[])}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
