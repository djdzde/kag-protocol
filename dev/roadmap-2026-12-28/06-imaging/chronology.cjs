const assert=require("node:assert/strict"),path=require("node:path"),{chromium}=require("playwright"),q=require("../../roadmap-2026-12-23/batch4a/qa.cjs"),Q=require("../04-provisional/qa.cjs");
const base=path.resolve(process.env.BASE),file=path.resolve(process.env.KAG);
async function run(b,f,les,mode){
 const p=await q.open(b,f);await p.emulateMedia({reducedMotion:"reduce"});try{
 const e=await Q.ordinary(p,"pm",["pm"],null,"3,0 × 28");
 await p.evaluate(les=>{const r=row("pm");$$( ".v",r).forEach((e,i)=>e.value=i===1&&les!=="CTO"?les:"");if(les==="CTO"){$(".occ",r).checked=true;$(".ot",r).value="c";$$( ".occd .oc",r).forEach((e,i)=>e.checked=i===1)}upd()},les);
 await e.locator(".eb").fill("20");await e.locator(".eb").press("Tab");await p.locator("label:has(>#"+mode+")").click();
 const value=()=>p.locator("#o2").inputValue(),before=await value(),order=before.indexOf("предилатация")<before.indexOf(mode==="ivus"?"Выполнено внутрисосудистое":"Выполнена оптическая");
 const sequence=await p.evaluate(()=>stBlocks().map(x=>x.iv?"iv":x.pd?"pd":x.id));let after=null;
 const pre=p.locator("#stline .ivpre"),pd=p.locator("#stline .pdk").first();
 if(les==="85"&&await pre.count()&&await pd.count()){
 await pre.scrollIntoViewIfNeeded();const a=await pre.boundingBox(),d=await pd.boundingBox();await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();await p.mouse.move(d.x+d.width*.8,d.y+d.height/2,{steps:10});await p.mouse.up();await p.waitForTimeout(100);
 after=await value();assert.notEqual(after,before);assert.equal(await p.evaluate(()=>$(".iv_pos",IVD("pm")).value),"after");
 }
 return {before,sequence,order,after}
 }finally{await p.close()}
}
async function side(b,f,branch,side,les,mode){
 const p=await q.open(b,f);await p.emulateMedia({reducedMotion:"reduce"});try{
 await p.locator("label:has(>#"+mode+")").click();
 await q.group(p,{k:branch,side,tech:"prov"});await p.evaluate(({side,les})=>{$$(".v",row(side))[0].value=les;upd()},{side,les});
 const pre=await p.evaluate(()=>IVL.filter(x=>x.ph==="pre").flatMap(x=>x.ks));
 const post=await p.evaluate(()=>IVL.filter(x=>x.ph==="post").map(x=>x.k));
 return {pre,post,text:await p.locator("#o2").inputValue()}
 }finally{await p.close()}}
(async()=>{let b=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 for(const les of process.env.ONLY==="manual"?["85"]:["85","90","95","CTO"]){const a=await run(b,base,les,"ivus"),z=await run(b,file,les,"ivus");assert.deepEqual(z,a);console.log("PASS chronology exact parity",les,a.sequence)}
 if(process.env.ONLY!=="manual")for(const x of [["pm","dv","","ivus"],["pm","dv","75","oct"],["tr","ov","","ivus"]]){const a=await side(b,base,...x),z=await side(b,file,...x);assert.deepEqual(z,a);console.log("PASS side exclusion",x,a.pre,a.post)}
 assert.deepEqual(q.errors,[])
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
