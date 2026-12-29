// Real browser recheck for the two Astra 03.2 P1 findings.
const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const file=process.env.KAG,base=process.env.BASE,out=process.env.QA_OUT;
if(!file||!base||!out)throw Error("KAG BASE QA_OUT required");
fs.mkdirSync(out,{recursive:true});
const errors=[],network=[],fields=["o1","o2","o3","o4","o5","o6"];
async function page(b,file){
 const context=await b.newContext({viewport:{width:1920,height:1080},reducedMotion:"reduce"}),p=await context.newPage();
 p.setDefaultTimeout(7500);p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",e=>e.accept());
 p.on("request",r=>{if(/^https?:/.test(r.url()))network.push(r.url())});await p.route(/^https?:/,r=>r.abort());
 const dev=await context.newCDPSession(p);await dev.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 p.reset=async()=>{await p.goto(pathToFileURL(path.resolve(file)).href);await p.evaluate(()=>{
  window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;
  RESET();delete $("#cl").dataset.t;defCol();upd();
 });await p.locator("#dom").waitFor();};await p.reset();return p;
}
const m=p=>p.locator("#kag-anomaly-editor"),tr=p=>p.locator('#arts .row[data-k=tr]'),v=p=>tr(p).locator(".v").first();
const open=p=>p.locator("#kag-anomaly-toggle").click(),field=(p,k)=>m(p).locator("[name="+k+"]");
const pick=(p,k,a)=>field(p,k).selectOption(a);
async function form(p,r){await pick(p,"artery",r.artery);await pick(p,"origin",r.origin);if(r.ostium)await pick(p,"ostium",r.ostium)}
const add=p=>m(p).locator("[data-anomaly-add]").click();
const save=async p=>{await m(p).locator("[type=submit]").click();await m(p).waitFor({state:"hidden"})};
const reject=async p=>{await m(p).locator("[type=submit]").click();assert.match(await m(p).getByRole("alert").innerText(),/сосуд|ствол/i);assert(await m(p).isVisible())};
const ov={artery:"ov",origin:"right-sinus",ostium:"separate"},pm={artery:"pm",origin:"coronary"},rca={artery:"pka",origin:"left-sinus",ostium:"separate"};
const state=p=>p.evaluate(()=>({records:KAGAnatomy.snapshot(),hist:HIST.length,revision:CASE_REV,history:JSON.stringify(HIST),values:[...row("tr").querySelectorAll(".v")].map(e=>e.value),outputs:[...Array(6)].map((_,i)=>$("#o"+(i+1)).value)}));
const val=(p,id)=>p.locator("#"+id).inputValue();
async function putFinding(p,text){await v(p).fill(text);await v(p).press("Tab")}
async function short(p){
 if(!(await tr(p).locator(".lm-short").isVisible())){await tr(p).hover();await tr(p).locator(".mo").click()}
 await tr(p).locator("label:has(>.lm-short)").click();
 assert(await tr(p).locator(".lm-short").isChecked());
}
async function separate(p){
 if(!(await tr(p).locator(".lm-separate").isVisible())){await tr(p).hover();await tr(p).locator(".mo").click()}
 await tr(p).locator("label:has(>.lm-separate)").click();
 assert(await tr(p).locator(".lm-separate").isChecked());
}
async function two(p){await open(p);await form(p,ov);await add(p);await form(p,pm);await save(p)}
async function rcaSave(p){await open(p);await form(p,rca);await save(p)}
async function actualCopy(p){
 await p.evaluate(()=>setTab("out"));const button=p.locator("[data-c=o1]");await button.click();await button.filter({hasText:"Скопировано"}).waitFor();
 await p.evaluate(()=>{const t=document.createElement("textarea");t.id="synthetic-paste";t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus()});
 await p.keyboard.press("Control+v");const text=await p.evaluate(()=>{const t=$("#synthetic-paste"),value=t.value;t.remove();return value});
 await p.evaluate(()=>setTab("in"));return text;
}
async function run(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
  const p=await page(b,file),prior=await page(b,base);
  for(const mode of ["normal","short","separate"]){
   await p.reset();await prior.reset();
   for(const t of [p,prior]){if(mode==="short")await short(t);if(mode==="separate")await separate(t)}
   const a=await state(p),o=await state(prior);assert.deepEqual(a.outputs,o.outputs,mode);
   assert.equal(await actualCopy(prior),o.outputs[0]);assert.equal(await actualCopy(p),a.outputs[0]);
   assert(!await tr(p).locator(".anomaly-lm-notice").count());
   console.log("PASS legacy 6 outputs and native clipboard byte parity",mode);
  }
  await prior.context().close();await p.reset();await two(p);
  assert(await tr(p).locator(".anomaly-lm-notice").isVisible());
  assert(await p.evaluate(()=>!arteryAvailable("tr")&&!arteryAvailable("ima")));
  assert(await p.locator(".srow[data-k=tr]").evaluate(x=>x.classList.contains("hid")));
  assert(await v(p).evaluate(x=>!!x.closest("[inert]")));
  assert(await tr(p).locator(".lm-short").evaluate(x=>!!x.closest("[inert]")));
  const before=await state(p),point=await v(p).boundingBox();
  await p.mouse.click(point.x+point.width/2,point.y+point.height/2);await p.keyboard.type("85");
  assert(!(await v(p).evaluate(x=>x===document.activeElement)));assert.equal(await v(p).inputValue(),"");
  assert.deepEqual(await state(p),before);assert(!(await val(p,"o1")).includes("Ствол ЛКА:"));assert(await p.locator("[data-c=o1]").isDisabled());
  await p.screenshot({path:path.join(out,"unresolved-stem.png")});await p.locator("#allnorm").click();assert(!(await tr(p).locator(".nrm").isChecked()));assert(await p.locator("#arts .row[data-k=pm] .nrm").isChecked());console.log("PASS anomaly first: actual pointer/keyboard cannot enter 85 or change hidden history; notice and preview guard visible");
  await open(p);await m(p).locator("[data-anomaly-remove='1']").click();await save(p);
  assert(await p.evaluate(()=>arteryAvailable("tr")&&arteryAvailable("ima")));
  assert(!(await v(p).evaluate(x=>!!x.closest("[inert]"))));assert(!await tr(p).locator(".anomaly-lm-notice").count());
  await putFinding(p,"85");assert.match(await val(p,"o1"),/85%/);assert.match(await val(p,"o3"),/85%/);
  await p.locator("#undo").click();assert.equal(await v(p).inputValue(),"");
  await p.locator("#undo").click();assert.equal((await state(p)).records.length,2);assert(await v(p).evaluate(x=>!!x.closest("[inert]")));
  console.log("PASS resolution allows real LM input; Undo restores unresolved inert state");
  await p.reset();await putFinding(p,"85");const first=await state(p);await open(p);await form(p,ov);await add(p);await form(p,pm);await reject(p);assert.deepEqual(await state(p),first);
  await p.keyboard.press("Escape");assert.match(await val(p,"o1"),/85%/);assert.match(await val(p,"o3"),/85%/);console.log("PASS stenosis first: two departures rejected atomically; entered finding retained");
  await p.reset();await short(p);let beforeShort=await state(p);await rcaSave(p);
  assert(await tr(p).locator(".lm-short").isChecked());assert.match(await val(p,"o1"),/Ствол ЛКА: короткий\./);
  assert(!/Ствол ЛКА: короткий, стенотического поражения не выявлено/.test(await val(p,"o1")));
  assert(await p.locator("[data-c=o1]").isDisabled());await p.screenshot({path:path.join(out,"known-short-stem.png")});
  await p.locator("#undo").click();assert.deepEqual((await state(p)).outputs,beforeShort.outputs);assert(await tr(p).locator(".lm-short").isChecked());
  await p.reset();await rcaSave(p);await short(p);assert.match(await val(p,"o1"),/Ствол ЛКА: короткий\./);
  await putFinding(p,"85");assert.match(await val(p,"o1"),/Ствол ЛКА: короткий, [^\n]*85%/);assert.match(await val(p,"o3"),/85%/);
  await p.reset();await short(p);const defined=await state(p);await open(p);await form(p,ov);await add(p);await form(p,pm);await reject(p);assert.deepEqual(await state(p),defined);
  await p.keyboard.press("Escape");console.log("PASS both short/anomaly orders, explicit short+stenosis, short survives Undo, detachment rejected when short already marked");
  await p.reset();await rcaSave(p);const pmRow=p.locator('#arts .row[data-k=pm]');await pmRow.hover();
  await pmRow.locator('label:has(>.unev)').click();assert.match(await val(p,"o1"),/неровность контуров/);
  assert(await p.locator("[data-c=o1]").isDisabled());
  console.log("PASS independent descriptive finding retained; staged export stays blocked");
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);console.log("PASS 0 page errors, 0 HTTP");
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
