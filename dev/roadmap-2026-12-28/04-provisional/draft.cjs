const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright");
const {open,realCopy,errors,ordinary,quick,state}=require("./qa.cjs");
const {shown}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const file=path.resolve(process.env.KAG),out=process.env.QA_OUT||"/tmp/qa04";fs.mkdirSync(out,{recursive:true});
const copy=(p,id="o2")=>p.locator('[data-c='+id+']');
const text=p=>p.locator('#o2').inputValue(),settle=p=>p.waitForTimeout(300);
const input=(e,key)=>e.locator("."+key);
async function fill(e,v){await input(e,"ez").fill(v);await input(e,"ez").press("Tab")}
async function actual(p){await p.evaluate(()=>setTab("out"));const t=await text(p);assert.equal(await realCopy(p),t);return t}
async function blocked(p,e){
 assert.equal(await e.locator(".ez").evaluate(x=>x.classList.contains("req")),true);
 assert.equal(await copy(p).isDisabled(),true);
 assert.match(await p.locator("#occ-copy-o2").textContent(),/размер стента/);
 assert.equal(await p.evaluate(()=>STCOUNT().length),0);
 assert.doesNotMatch(await text(p),/имплантирован|установлен стент|позиционирование и раскрытие стент/i);
 await p.evaluate(()=>{const t=document.createElement("textarea");t.id="seedQA";t.style.cssText="position:fixed;top:0;left:0;z-index:9999";t.value="qa-sentinel";document.body.append(t);t.focus();t.select()});
 await p.keyboard.press("Control+c");await p.evaluate(()=>setTab("out"));await p.locator("#o2").focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+c");
 await p.locator("#seedQA").fill("");await p.locator("#seedQA").focus();await p.keyboard.press("Control+v");assert.equal(await p.locator("#seedQA").inputValue(),"qa-sentinel");await p.evaluate(()=>{$("#seedQA").remove();setTab("in")});
}
async function run(b,name,fn){if(process.env.MATCH&&!new RegExp(process.env.MATCH).test(name))return;const p=await open(b,file);await p.emulateMedia({reducedMotion:"reduce"});try{await fn(p);console.log("PASS",name)}catch(e){console.error("FAIL",name,e);throw e}finally{await p.close()}}
const tests=[["tr",["tr","pm","ov"],null,"pm"],["pm",["pm","dv"],null,"dv"],["ov",["ov","vtk"],null,"vtk"],["pka",["pka","zbv","zmzhv"],null,"zbv"],["pm",["pm","dv","dv2","dv3"],"dv3","dv3"],["ov",["ov","vtk","vtk2","vtk3"],"vtk2","vtk2"],["pka",["pka","zbv","zmzhv"],"zmzhv","zmzhv"]];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
 for(const [main,keys,selected,dest] of tests)await run(b,main+":"+dest+" empty then fill",async p=>{
  const e=await ordinary(p,main,keys,selected);
  // A remembered ordinary route is allowed to be selected before the toggle is on.
  await e.evaluate((x,main)=>{const a=$(main==="tr"?".tr1":".etx",x);a.checked=false;upd()},main);
  const old=await e.evaluate((x,main)=>({loc:$$(".es,.egb,.eo2",x).map(z=>z.checked),target:$(main==="tr"?".trs":".exb",x).value}),main);
  assert.equal(old.target,dest);assert.ok(await e.locator(".ebf").isEnabled());
  const before=await p.evaluate(()=>HIST.length);const card=await quick(p,e);
  assert.equal(await p.locator("#bfQuickChoice").count(),0);
  assert.equal(await input(card,"bt").inputValue(),"prov");assert.equal(await input(card,"kk").isChecked(),false);
  if(["tr","pka"].includes(main)){assert.equal(await input(card,"bm").inputValue(),main+"-"+dest)}
  else{assert.equal(await input(card,"bm").inputValue(),main);assert.equal(await input(card,"bs2").inputValue(),dest)}
  assert.equal(await p.evaluate(()=>HIST.length),before+1);
  assert.deepEqual(await e.evaluate(x=>$$(".es,.egb,.eo2",x).map(z=>z.checked)),old.loc);
  await blocked(p,e);assert.equal(await input(e,"ez").inputValue(),"");
  if(main==="pka"&&dest==="zbv"){await e.locator(".g-st").screenshot({path:out+"/blank-size.png"});await p.locator(".bifb").screenshot({path:out+"/draft-card.png"})}
  await fill(e,"25");await blocked(p,e);await fill(e,"0×28");await blocked(p,e);
  await fill(e,"3028");await settle(p);assert.equal(await copy(p).isDisabled(),false);assert.equal(await p.evaluate(()=>STCOUNT().length),1);
  const t=await actual(p);assert.match(t,/имплантирован/);assert.doesNotMatch(t,/компрометация устья/);
  await p.evaluate(()=>setTab("in"));await fill(e,"");await blocked(p,e);
  await e.locator("label:has(>.ebf)").click();assert.equal(await p.locator(".bifb").count(),0);
  assert.equal(await e.evaluate((x,main)=>$(main==="tr"?".tr1":".etx",x).checked,main),false);
  assert.equal(await e.evaluate((x,main)=>$(main==="tr"?".trs":".exb",x).value,main),old.target);
 });
 await run(b,"direct numbered, explicitly chosen transition stays inverted",async p=>{
  const e=await ordinary(p,"pm",["pm","dv","dv2","dv3"],"dv2");const b=await quick(p,e);
  assert.equal(await input(b,"bm").inputValue(),"pm-dv2");assert.equal(await input(b,"bs2").inputValue(),"pm");await blocked(p,e);
  await p.locator("#undo").click();assert.equal(await p.locator(".bifb").count(),0);assert.equal(await input(e,"exb").inputValue(),"dv2");assert.equal(await input(e,"etx").isChecked(),true);
 });
 await run(b,"learned ON draft keeps diameters empty, guard size then K",async p=>{
  await p.evaluate(()=>localStorage.setItem("kag.quickKissing.v1",JSON.stringify({base:true,votes:[]})));
  const e=await ordinary(p,"pm",["pm","dv"],null),card=await quick(p,e);await shown(p,card);
  assert.equal(await input(card,"kk").isChecked(),true);assert.deepEqual(await card.locator(".k1,.k2,.k1p,.k2p").evaluateAll(a=>a.map(x=>x.value)),["","12","","12"]);
  await blocked(p,e);await fill(e,"3028");assert.equal(await copy(p).isDisabled(),true);assert.match(await p.locator("#occ-copy-o2").textContent(),/диаметры/);assert.doesNotMatch(await text(p),/«киссинг»-дилатация|компрометация устья/);
  await card.locator(".ksw").click();assert.equal(await copy(p).isDisabled(),false);await actual(p);
 });
 await run(b,"occupied default and foreign implants",async p=>{
  const old=await ordinary(p,"pm",["pm","dv"],null,"3,0 × 28");await quick(p,old);
  const second=await ordinary(p,"pm",["pm","dv"],null);assert.equal(await second.locator(".ebf").isEnabled(),false);assert.equal(await second.locator(".ebf").isChecked(),false);
  const s=await ordinary(p,"ov",["ov","vtk"],null);await quick(p,s);
  const unrelated=await ordinary(p,"ov",["ov","vtk"],null,"3,0 × 28");
  await s.locator('[data-del="1"]').click();await settle(p);assert.equal(await unrelated.locator(".ebf").isChecked(),false);assert.equal(await old.locator(".ebf").isChecked(),true);
 });
 await run(b,"unavailable selected branch blocks export; edit cancel retains draft",async p=>{
  const e=await ordinary(p,"pm",["pm","dv","dv2"],"dv2");const card=await quick(p,e);await fill(e,"3028");
  await p.evaluate(()=>{row("dv2").classList.add("hid");upd()});
  assert.equal(await input(card,"bm").inputValue(),"pm-dv2");assert.equal(await input(e,"exb").inputValue(),"dv2");
  assert.equal(await copy(p).isDisabled(),true);assert.match(await p.locator("#occ-copy-o2").textContent(),/Ветвь Provisional/);
  assert.doesNotMatch(await text(p),/имплантирован/);
  await p.locator("#undo").click();assert.equal(await copy(p).isDisabled(),false);
  await fill(e,"");const before=await state(p);await card.locator(".bf-edit").click();assert.ok(await p.locator("#bfch").isVisible());await p.keyboard.press("Escape");assert.deepEqual(await state(p),before);await blocked(p,e);
 });
 await run(b,"LCx additional branches and ordinal selection",async p=>{
  for(const [target,dom] of [["zbvo","п"],["zmo","л"]]){
   await p.evaluate(dom=>{RESET();$("#dom").value=dom;$("#dom").dispatchEvent(new Event("change",{bubbles:true}));upd()},dom);
   const e=await ordinary(p,"ov",["ov","vtk",target],target);await e.evaluate(x=>{$(".etx",x).checked=false;upd()});
   const card=await quick(p,e);assert.equal(await input(card,"bs2").inputValue(),target);await blocked(p,e);
  }
 });
 await run(b,"normal wizard strict and cancel",async p=>{
  await p.evaluate(()=>{for(const k of ["pm","dv"]){row(k).classList.remove("hid");$$(".v",row(k))[0].value="75"}$("#stent").checked=true;upd()});
  await p.locator('.srow[data-k=pm] [data-addbf=pm]').evaluate(x=>x.click());await p.locator('#bfch [data-bfch-t=prov]').click();
  assert.equal(await p.locator('#bfch [name=size]').inputValue(),"");await p.locator('#bfch .wform button[type=submit]').click();
  assert.equal(await p.locator('#bfch .wform').isVisible(),true);await p.keyboard.press("Escape");assert.equal(await p.locator(".bifb").count(),0);
 });
 await run(b,"left dominance and separate ostia never invent branch",async p=>{
  const e=await ordinary(p,"pka",["pka","zbv","zmzhv"],null);await p.evaluate(()=>{$("#dom").value="л";upd()});assert.equal(await e.locator(".ebf").isEnabled(),false);
  await p.evaluate(()=>{RESET();$("#stent").checked=true;$(".lm-separate").checked=true;$(".lm-separate").dispatchEvent(new Event("change",{bubbles:true}));upd()});
  assert.equal(await p.evaluate(()=>arteryAvailable("tr")),false);assert.equal(await p.locator(".srow[data-k=tr] .ent").count(),0);
 });
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
