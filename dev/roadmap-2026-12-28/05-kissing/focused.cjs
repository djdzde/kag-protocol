const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),q=require("./matrix.cjs");
const {ordinary,quick}=require("../04-provisional/qa.cjs");
const {shown}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const file=path.resolve(process.env.KAG),out=process.env.QA_OUT||"/tmp/qa05";fs.mkdirSync(out,{recursive:true});
const F=q.F,vals=(b,fs)=>b.evaluate((x,fs)=>fs.map(k=>$("."+k,x).value),fs);
const tuple=p=>p.evaluate(()=>["k1","k2","ki1","ki2"].map(f=>$("#bfch [name="+f+"]").value));
const fill=async(e,v)=>{await e.fill(v);await e.press("Tab")};
const state=b=>b.evaluate(x=>JSON.parse(x.dataset.kissAuto||"{}"));
const choose=async(p,x)=>{await q.start(p,x);return p.locator("#bfch .dil13")};
const cases={direct:{k:"pm",side:"dv",inv:false,tech:"cul"},reverse:{k:"ov",side:"vtk2",inv:true,tech:"cul"},prov:{k:"pm",side:"dv",inv:false,tech:"prov"},crush:{k:"pm",side:"dv",inv:false,tech:"crush"},dk:{k:"pka",side:"zbv",inv:false,tech:"dk"}};
async function run(b,name,fn){if(process.env.MATCH&&!new RegExp(process.env.MATCH).test(name))return;const p=await q.open(b,file);await p.emulateMedia({reducedMotion:"reduce"});try{await fn(p);console.log("PASS",name)}catch(e){console.error("FAIL",name,e);throw e}finally{await p.close()}}
async function makeSplit(p,x){
 await choose(p,x);await fill(F(p,"bpb"),"20");await p.locator("#bfch .bpre2-add").click();await fill(F(p,"bpb2"),"275");
 assert.deepEqual((await tuple(p)).slice(0,2),["3,0","2,5"]);await p.locator("#bfch .kiss-add").click();
 assert.deepEqual(await tuple(p),["3,0","2,5","3,0","2,75"]);
 assert.deepEqual(await p.locator("#bfch [name$=p]").evaluateAll(a=>a.filter(x=>/^ki?[12]p$/.test(x.name)).map(x=>x.value)),["12","12","12","12"]);
 return p.locator("#bfch .dil13");
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 await run(b,"direct actual group preTarget max 2,75; independent stages, click/Tab",async p=>{
  await makeSplit(p,cases.direct);
  await F(p,"ki2").click();assert.deepEqual(await F(p,"ki2").evaluate(x=>[x.selectionStart,x.selectionEnd]),[0,4]);await p.keyboard.type("25");await p.keyboard.press("Tab");assert.equal(await F(p,"ki2").inputValue(),"2,5");assert.equal(await p.evaluate(()=>document.activeElement.name),"k1");await p.keyboard.press("Shift+Tab");assert.equal(await p.evaluate(()=>document.activeElement.name),"ki2");
  await F(p,"ki2").fill("");await F(p,"ki2").press("Tab");assert.equal(await F(p,"ki2").inputValue(),"");await p.locator("#bfch .create11").click();assert.ok(await p.locator("#bfch").count());assert.equal(await F(p,"ki2").getAttribute("aria-invalid"),"true");
  await fill(F(p,"ki2"),"275");await q.finish(p);
  const c=p.locator(".bifb");await shown(p,c);assert.deepEqual(await vals(c,["k1","k2","ki1","ki2"]),["3,0","2,5","3,0","2,75"]);assert.match(await p.locator("#o2").inputValue(),/2,75 мм/);
  const st=await state(c);assert.equal(st.ki2.mode,"manual");assert.equal(st.k1.mode,"auto");
  await c.locator(".k1").click();assert.deepEqual(await c.locator(".k1").evaluate(x=>[x.selectionStart,x.selectionEnd]),[0,3]);await p.keyboard.press("Tab");assert.equal(await p.evaluate(()=>document.activeElement.classList.contains("k2")),true);await p.keyboard.press("Shift+Tab");assert.equal(await p.evaluate(()=>document.activeElement.classList.contains("k1")),true);
  await p.evaluate(()=>setTab("out"));assert.equal(await q.realCopy(p),await p.locator("#o2").inputValue());
 });
 await run(b,"Provisional group pre does not cover side: fallback 2,0, K OFF not inferred",async p=>{
  await choose(p,cases.prov);assert.deepEqual((await tuple(p)).slice(0,2),["3,0","2,0"]);await fill(F(p,"bpb"),"275");assert.equal(await F(p,"k2").inputValue(),"2,0");assert.equal(await F(p,"k2").evaluate(x=>x.classList.contains("kiss-source-stale")),false);
  await F(p,"kk").click();await q.finish(p);const c=p.locator(".bifb");assert.equal(await c.locator(".kk").isChecked(),false);assert.doesNotMatch(await p.locator("#o2").inputValue(),/компрометация устья|выполнена «киссинг»/);
 });
 await run(b,"source change retains old auto value; manual clear / Undo and independent field",async p=>{
  await makeSplit(p,cases.direct);await q.finish(p);const c=p.locator(".bifb");await shown(p,c);
  const main=p.locator('.ent[data-bf-pick-role=main]');await fill(main.locator(".ez"),"3528");assert.equal(await c.locator(".k1").inputValue(),"3,0");
  assert.equal(await c.locator(".k1").evaluate(x=>x.classList.contains("kiss-source-stale")),true);assert.match(await c.locator(".k1").getAttribute("title"),/Источник изменился/);assert.equal(await c.locator(".k2").evaluate(x=>x.classList.contains("kiss-source-stale")),false);
  await fill(c.locator(".k1"),"35");assert.equal(await c.locator(".k1").inputValue(),"3,5");assert.equal((await state(c)).k1.mode,"manual");
  await c.locator(".k1").fill("");await c.locator(".k1").press("Tab");assert.equal(await c.locator(".k1").inputValue(),"");assert.equal((await state(c)).k1.mode,"manual");assert.ok(await c.locator(".k1").evaluate(x=>x.classList.contains("req")));
  await p.locator("#undo").click();assert.equal(await c.locator(".k1").inputValue(),"3,5");assert.equal((await state(c)).k1.mode,"manual");
  await c.locator(".bf-edit").click();await p.keyboard.press("Escape");assert.equal(await c.locator(".k1").inputValue(),"3,5");assert.equal((await state(c)).k1.mode,"manual");
 });
 await run(b,"learned quick blank main fills later; expanded and two pulses only K; real guarded clear",async p=>{
  await p.emulateMedia({reducedMotion:"no-preference"});await p.evaluate(()=>{window._ETR=0;localStorage.setItem("kag.quickKissing.v1",JSON.stringify({base:true,votes:[]}));window.flashQA=[];const a=Element.prototype.animate;Element.prototype.animate=function(frames,options){if(Array.isArray(frames)&&frames.some(f=>f.boxShadow!=null))flashQA.push({target:this.className,iterations:options.iterations});return a.call(this,frames,options)}});
  const e=await ordinary(p,"pm",["pm","dv"],null),c=await quick(p,e);assert.equal(await c.evaluate(x=>x.classList.contains("fold14")),false);assert.deepEqual(await vals(c,["k1","k1p","k2","k2p"]),["","12","2,0","12"]);
  const flashes=await p.evaluate(()=>flashQA);assert.equal(flashes.length,1);assert.match(flashes[0].target,/\bkc\b/);assert.equal(flashes[0].iterations,2);
  assert.equal(await p.locator('[data-c=o2]').isDisabled(),true);await fill(e.locator(".ez"),"3028");assert.deepEqual(await vals(c,["k1","k1p","k2","k2p"]),["3,0","12","2,0","12"]);assert.equal(await p.locator('[data-c=o2]').isDisabled(),false);assert.match(await p.locator("#o2").inputValue(),/выполнена «киссинг»/);
  await c.locator(".k1").fill("");await c.locator(".k1").press("Tab");assert.equal(await c.locator(".k1").inputValue(),"");assert.equal(await p.locator('[data-c=o2]').isDisabled(),true);
  await p.locator("#undo").click();assert.equal(await c.locator(".k1").inputValue(),"3,0");assert.equal(await p.locator('[data-c=o2]').isDisabled(),false);await c.locator(".ksw").click();assert.doesNotMatch(await p.locator("#o2").inputValue(),/выполнена «киссинг»|компрометация устья/);
  await p.evaluate(()=>{RESET();localStorage.setItem("kag.quickKissing.v1",JSON.stringify({base:false,votes:[]}));flashQA=[]});const e2=await ordinary(p,"pm",["pm","dv"],null,"3028"),c2=await quick(p,e2);assert.equal(await c2.locator(".kk").isChecked(),false);
  const off=await p.evaluate(()=>flashQA);assert.equal(off.length,1);assert.match(off[0].target,/\bbifb\b/);assert.equal(off[0].iterations,1);
 });
 await run(b,"ordinary Crush OFF requires separate smearing BK, DK OFF requires K",async p=>{
  await choose(p,cases.crush);await F(p,"kk").click();assert.equal(await F(p,"k1").inputValue(),"");await p.locator("#bfch .create11").click();assert.equal(await F(p,"k1").getAttribute("aria-invalid"),"true");await fill(F(p,"k1"),"25");await q.finish(p);assert.doesNotMatch(await p.locator("#o2").inputValue(),/выполнена «киссинг»/);
  await p.evaluate(()=>RESET());await choose(p,cases.dk);await F(p,"kk").click();await p.locator("#bfch .create11").click();assert.match(await p.locator("#wiz-edit-message").textContent(),/DK-crush/);await p.keyboard.press("Escape");
 });
 await run(b,"ambiguous or invalid source never guesses main; side fallback 2,0; physical identity",async p=>{
  const result=await p.evaluate(()=>{const route=["pm","dv"],one={main:[{id:"1",z:"3028"}],side:[{id:"2",z:"2519"}],pre:[{branch:"ov",d:"9,0",source:"foreign"},{branch:"dv",d:"2,0",source:"a"},{branch:"dv",d:"2,75",source:"b"}]},bad={main:[{id:"1",z:"3028"},{id:"3",z:"3528"}],side:[{id:"2",z:"25"}],pre:[]};return [kissAutoProposal(one,"cul","k1",route).d,kissAutoProposal(one,"cul","k2",route).d,kissAutoProposal(one,"cul","ki2",route).d,kissAutoProposal(bad,"cul","k1",route),kissAutoProposal(bad,"cul","k2",route).d]});
  assert.deepEqual(result,["3,0","2,5","2,75",null,"2,0"]);
 });
 assert.deepEqual(q.errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
