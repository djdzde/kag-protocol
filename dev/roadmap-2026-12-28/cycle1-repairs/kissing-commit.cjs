const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright");
const q=require("../05-kissing/matrix.cjs"),{ordinary,quick}=require("../04-provisional/qa.cjs");
const {shown}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const file=path.resolve(process.env.KAG),out=process.env.QA_OUT||"/tmp/kag-kiss-commit";
const repro=process.env.REPRO==="1";
fs.mkdirSync(out,{recursive:true});
const F=q.F, btn=(p,id)=>p.locator('[data-c='+id+']');
const field=(p,name)=>F(p,name);
const fill=async(e,text)=>{await e.fill(text);await e.press("Tab")};
const state=async p=>p.evaluate(()=>({stents:STCOUNT().length,stats:STATF(),cats:STATC(STCOUNT().length),raw:GEN.o2||"",history:HIST.length,revision:CASE_REV}));
const sourceState=async b=>b.evaluate(x=>[...x.querySelectorAll(".k1,.k2,.ki1,.ki2")].map(e=>[e.value,e.classList.contains("kiss-source-stale")]));
const knownText=(v,s)=>assert.match(v,new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")));
const setLearned=(p,enabled)=>p.evaluate(enabled=>{window._ETR=0;localStorage.setItem("kag.quickKissing.v1",JSON.stringify({base:enabled,votes:[]}))},enabled);
const makeQuick=async(p,on=true,k="pm",size="")=>{
 await setLearned(p,on);
 const [s,t]=k==="pm"?["dv",null]:["vtk2","vtk2"];
 const e=await ordinary(p,k,k==="pm"?["pm","dv"]:["ov","vtk","vtk2"],t,size),b=await quick(p,e);
 await shown(p,b);
 return {e,b,z:e.locator(".ez")};
};
async function run(browser,name,exec){
 if(process.env.MATCH&&!new RegExp(process.env.MATCH).test(name))return;
 const p=await q.open(browser,file);
 await p.emulateMedia({reducedMotion:"reduce"});
 try{await exec(p);console.log("PASS",name)}catch(e){console.error("FAIL",name,e);throw e}finally{await p.close()}
}
async function serial(p,z,chars,assertDraft){
 await z.click();await p.keyboard.press("Control+a");
 for(let i=0;i<chars.length;i++){await p.keyboard.type(chars[i]);await assertDraft(chars.slice(0,i+1))}
}
async function assertPending(p,b,before){
 assert.equal(await b.locator(".k1").inputValue(),"");assert.equal(await b.locator(".k1").evaluate(x=>x.classList.contains("kiss-source-stale")),false);
 for(const id of ["o2","o4","o5","o6"])assert.equal(await btn(p,id).isDisabled(),true,id);
 assert.equal(await btn(p,"o1").isDisabled(),false,"standalone KAG remains available");
 const pending=await state(p);assert.deepEqual(pending,before,"draft must not alter generated PCI, history or collected case facts");
 assert.equal(await p.evaluate(()=>QuickKissing.capture($("#o2"),true)),null);
}
async function prep(p,c,x,select){
 const before=c?await sourceState(c):await p.evaluate(()=>[$("#bfch [name=ki2]").value,$("#bfch [name=ki2]").classList.contains("kiss-source-stale")]);
 const target=c?c.locator("."+select):field(p,select);
 let stages=0;
 await serial(p,target,x,async(raw)=>{
  stages++;
  if(c){const now=await sourceState(c);assert.deepEqual(now,before,"saved prep cannot alter proposal while typing "+raw)}
  else{const now=await p.evaluate(()=>[$("#bfch [name=ki2]").value,$("#bfch [name=ki2]").classList.contains("kiss-source-stale")]);assert.deepEqual(now,before,"wizard prep cannot alter proposal while typing "+raw)}
 });
 await target.press("Tab");
 const k=c?c.locator(".ki2"):field(p,"ki2");
 assert.equal(await k.inputValue(),"2,75");assert.equal(await k.evaluate(e=>e.classList.contains("kiss-source-stale")),true);
 assert.equal(stages,x.length);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
 if(repro){
  await run(browser,"baseline reproduces focused 352 capture, early Copy and stale 3528",async p=>{
   const {b,z}=await makeQuick(p),seen=[];
   await serial(p,z,"3528",async raw=>seen.push([raw,await b.locator(".k1").inputValue(),await btn(p,"o2").isDisabled(),await b.locator(".k1").evaluate(x=>x.classList.contains("kiss-source-stale"))]));
   assert.deepEqual(seen,[["3","",true,false],["35","",true,false],["352","3,0",false,false],["3528","3,0",false,true]]);
   await z.press("Tab");assert.equal(await b.locator(".k1").inputValue(),"3,0");assert.equal(await b.locator(".k1").evaluate(x=>x.classList.contains("kiss-source-stale")),true);
   console.log(JSON.stringify(seen));
  });return;
 }
 for(const [text,formatted,d,k,exit] of [["3528","3,5 × 28","3,5","pm","tab"],["3028","3,0 × 28","3,0","pm","click"],["27518","2,75 × 18","2,75","ov","tab"]]){
  await run(browser,`quick learned ON serial ${text}, ${exit}, ${k}, one commit, real clipboard`,async p=>{
   const {e,b,z}=await makeQuick(p,true,k),before=await state(p);
   assert.equal(before.stents,0);assert(!before.cats.includes("бифуркация")&&!before.cats.includes("киссинг"));
   await serial(p,z,text,()=>assertPending(p,b,before));
   if(text==="3528")await p.screenshot({path:path.join(out,"draft-3528.png"),animations:"disabled"});
   if(exit==="tab")await z.press("Tab");else await e.locator(".epp").click();
   assert.equal(await z.inputValue(),formatted);assert.equal(await b.locator(".k1").inputValue(),d);
   assert.equal(await b.locator(".k1").evaluate(x=>x.classList.contains("kiss-source-stale")),false);
   assert.equal(await b.locator(".k1p").inputValue(),"12");assert.equal(await b.locator(".k2p").inputValue(),"12");
   assert.equal(await btn(p,"o2").isDisabled(),false);
   const completed=await state(p);assert.equal(completed.stents,1);assert.equal(completed.history,before.history+1);assert.equal(completed.revision,before.revision+1);
   knownText(completed.raw,formatted);assert.match(completed.raw,/выполнена «киссинг»/);
   if(text==="3528")await b.screenshot({path:path.join(out,"committed-3528.png"),animations:"disabled"});
   await p.evaluate(()=>setTab("out"));assert.equal(await q.realCopy(p),completed.raw);
  });
 }
 await run(browser,"normalized clipboard paste waits for explicit focusout",async p=>{
  const {b,z}=await makeQuick(p),before=await state(p);
  await p.evaluate(()=>{const t=document.createElement("textarea");t.id="seedPasteQA";t.style.cssText="position:fixed;left:1px;top:1px;z-index:9999";t.value="3,5 × 28";document.body.append(t);t.focus();t.select()});
  await p.keyboard.press("Control+c");await z.click();await p.keyboard.press("Control+v");
  await p.evaluate(()=>$("#seedPasteQA").remove());
  assert.equal(await z.inputValue(),"3,5 × 28");await assertPending(p,b,before);await z.press("Tab");
  assert.equal(await b.locator(".k1").inputValue(),"3,5");assert.equal(await btn(p,"o2").isDisabled(),false);
 });
 await run(browser,"existing source reedit retains previous text/metrics, stale only after commit; Undo/clear/manual",async p=>{
  const {b,z}=await makeQuick(p,true,"pm","3,0 × 28"),old=await state(p);
  assert.equal(await b.locator(".k1").inputValue(),"3,0");
  await serial(p,z,"3528",async()=>{
   assert.equal(await btn(p,"o2").isDisabled(),true);assert.deepEqual(await state(p),old);
   assert.equal(await b.locator(".k1").evaluate(x=>x.classList.contains("kiss-source-stale")),false);
  });
  await z.press("Tab");assert.equal(await b.locator(".k1").inputValue(),"3,0");
  assert.equal(await b.locator(".k1").evaluate(x=>x.classList.contains("kiss-source-stale")),true);
  assert.equal(await btn(p,"o2").isDisabled(),false);
  await p.locator("#undo").click();assert.equal(await z.inputValue(),"3,0 × 28");
  assert.equal(await b.locator(".k1").evaluate(x=>x.classList.contains("kiss-source-stale")),false);
  await fill(b.locator(".k1"),"425");await serial(p,z,"3528",async()=>assert.equal(await b.locator(".k1").inputValue(),"4,25"));
  await z.press("Tab");assert.equal(await b.locator(".k1").inputValue(),"4,25");assert.equal(await b.locator(".k1").evaluate(x=>x.classList.contains("kiss-source-stale")),false);
  await fill(b.locator(".k1"),"");await serial(p,z,"27518",async()=>assert.equal(await b.locator(".k1").inputValue(),""));
  await z.press("Tab");assert.equal(await b.locator(".k1").inputValue(),"");assert.equal(await btn(p,"o2").isDisabled(),true);
  await fill(z,"");assert.equal((await state(p)).stents,0);assert.doesNotMatch((await state(p)).raw,/имплантирован/);
  await p.locator("#undo").click();assert.equal(await z.inputValue(),"2,75 × 18");assert.equal(await b.locator(".k1").inputValue(),"");
 });
 await run(browser,"learned OFF remains OFF; incomplete size stays blocked then publishes only committed implant",async p=>{
  const {b,z}=await makeQuick(p,false),before=await state(p);
  await serial(p,z,"3528",()=>assertPending(p,b,before));await z.press("Tab");
  assert.equal(await b.locator(".kk").isChecked(),false);assert.equal(await b.locator(".k1").inputValue(),"");assert.equal(await btn(p,"o2").isDisabled(),false);
  assert.doesNotMatch((await state(p)).raw,/выполнена «киссинг»|компрометация устья/);
 });
 for(const select of ["bpb","bpb2"])for(const saved of [false,true])await run(browser,`${saved?"saved":"wizard"} ${select} changes intermediate K source only after commit`,async p=>{
  await q.start(p,{k:"pm",side:"dv",inv:false,tech:"cul"});await fill(field(p,"bpb"),"20");
  await p.locator("#bfch .bpre2-add").click();await fill(field(p,"bpb2"),"275");
  await p.locator("#bfch .kiss-add").click();assert.equal(await field(p,"ki2").inputValue(),"2,75");
  const c=saved?p.locator(".bifb"):null;
  if(saved){await q.finish(p);await shown(p,c);assert.equal(await c.locator(".ki2").inputValue(),"2,75")}
  await prep(p,c,select==="bpb"?"35":"40",select);
 });
 assert.deepEqual(q.errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
