const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const {add,realCopy}=require("../01-wires/qa.cjs");
const {f,finalDilation,apply,openEdit}=require("../../roadmap-2026-12-23/wizard-rebuild/matrix.cjs");
const file=process.env.KAG,base=process.env.BASE,out=process.env.QA_OUT;
if(!file||!base||!out)throw Error("KAG BASE QA_OUT required");
fs.mkdirSync(out,{recursive:true});
const errors=[],requests=[],failures=[],passes=[],proof={};
const separate=artery=>({artery,origin:artery==="pka"?"left-sinus":"right-sinus",ostium:"separate"});
const coronary=artery=>({artery,origin:"coronary"}),common=artery=>({...separate(artery),ostium:"common"});
const view=p=>p.locator("#kag-anomaly-editor"),picker=p=>p.locator("#kag-anomaly-toggle"),arts=(p,k)=>p.locator('#arts .row[data-k='+k+']'),st=(p,k)=>p.locator('.srow[data-k='+k+']'),card=(p,k)=>p.locator('.bifb[data-src='+k+']').last(),dialog=p=>p.locator("#bfch");
const v=(p,k,i=0)=>arts(p,k).locator(".v").nth(i),text=(p,i=2)=>p.locator("#o"+i).inputValue();
const clickFlag=(p,k,flag)=>arts(p,k).locator("label:has(>."+flag+")").click();
const rowShown=(p,k)=>arts(p,k).evaluate(e=>!e.hidden&&!e.classList.contains("hid"));
const bifBtn=(p,k)=>st(p,k).locator("[data-addbf]");
const axes=el=>el.locator("[data-artery-axis]").evaluateAll(es=>es.map(e=>e.dataset.arteryAxis).sort());
async function nativeClip(p,value="",paste=false){
 await p.evaluate(v=>{const t=document.createElement("textarea");t.id="synthetic-topology-clip";t.value=v;t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus();t.select()},value);
 await p.keyboard.press(paste?"Control+v":"Control+c");
 return p.evaluate(()=>{const t=$("#synthetic-topology-clip"),v=t.value;t.remove();return v});
}
const outputs=p=>p.evaluate(()=>[1,2,3,4,5,6].map(i=>$("#o"+i).value));
const allGuarded=p=>p.evaluate(()=>[1,2,3,4,5,6].every(i=>$('[data-c=o'+i+']').disabled));
const state=p=>p.evaluate(()=>({records:KAGAnatomy.snapshot(),hist:JSON.stringify(HIST),seq:SEQ,rev:CASE_REV,
 entries:$$(".srow .ent,.srow .bent").map(e=>[e.dataset.seq,e.closest(".srow").dataset.k,e.dataset.bfx||"",$(".ez",e).value]),
 groups:$$(".bifb").map(b=>[b.dataset.seq,b.dataset.src,$(".bm",b).value,$(".bs2",b).value,$(".bt",b).value]),
 rows:A.map(({k})=>[k,row(k).classList.contains("hid"),row(k).dataset.anomalyOccluded||null,$$(".v",row(k)).map(x=>x.value)]),
 text:[1,2,3,4,5,6].map(i=>$("#o"+i).value)}));
async function seed(p,k,i=0,grade="75"){await v(p,k,i).fill(grade);await v(p,k,i).press("Tab")}
async function form(p,r){
 for(const [name,value] of [["artery",r.artery],["origin",r.origin],["ostium",r.ostium],["course",r.course]])if(value)await view(p).locator("[name="+name+"]").selectOption(value);
}
async function save(p){
 await view(p).locator("button[type=submit]").click();
 await view(p).waitFor({state:"hidden",timeout:3500}).catch(async e=>{throw Error((await view(p).getByRole("alert").textContent())||e.message)});
}
async function record(p,...rs){
 await picker(p).click();
 for(const [i,r] of rs.entries()){if(i)await view(p).locator("[data-anomaly-add]").click();await form(p,r)}
 await save(p);
}
async function remove(p,i=0){await picker(p).click();await view(p).locator('[data-anomaly-remove="'+i+'"]').click();await save(p)}
async function attempt(p,r){
 const before=await state(p);await picker(p).click();await form(p,r);await view(p).locator("button[type=submit]").click();
 assert.match(await view(p).getByRole("alert").innerText(),/сосудистый маршрут.*Данные не изменены/);
 assert.deepEqual(await state(p),before);await p.keyboard.press("Escape");
}
async function details(p,k){if(!await arts(p,k).evaluate(e=>e.classList.contains("open"))){await arts(p,k).hover();await arts(p,k).locator(".mo").click()}}
async function openPicker(p){
 const button=p.locator("#stadd [data-stpop]"),popup=p.locator("#stadd .stpp");
 if(!await popup.isVisible()){
  if(await button.isVisible())await button.click();
  else{const add=p.locator("#stline .mb [data-ins]").last();await add.hover();await add.click()}
 }
 if(!await popup.locator(".apsw").isVisible())await popup.locator("[data-apsp]").click();
 return popup;
}
async function makeStent(p,k,loc="1"){
 const s=st(p,k),n=await s.locator(".ent").count();
 if(await p.locator("#stadd [data-stpop]").isVisible()){
  const popup=await openPicker(p);await popup.locator('[data-adds="'+k+'"]').click();
 }else{
  const diag=arts(p,k);await diag.hover();
  if(!await diag.evaluate(e=>e.classList.contains("stopen")))await diag.locator(".sti").click();
  await diag.locator('.pd[data-pd="'+loc+'"]').click();
 }
 const e=s.locator(".ent").nth(n);
 await e.locator(".ez").fill("3028");await e.locator(".ez").press("Tab");
 if(loc==="o"&&!await e.locator(".eo2").isChecked())await e.locator("label:has(>.eo2)").click();
 return e;
}
async function openWizard(p,k,side,inv,tech){
 const fast=p.locator('#stadd .startBif [data-addbf="'+k+'"]');
 if(await fast.isVisible())await fast.click();
 else{const popup=await openPicker(p);await popup.locator('[data-addbf="'+k+'"]').click()}
 await dialog(p).waitFor();
 const chip=dialog(p).locator("[data-bfch-s="+side+"]");if(await chip.count())await chip.click();
 await dialog(p).locator('[data-bfch-i="'+(inv?1:0)+'"]').click();
 const choice=dialog(p).locator("[data-bfch-t="+tech+"]");await choice.waitFor();return choice;
}
async function createGroup(p,{k,side,inv=false,tech="cul",shot}){
 const choice=await openWizard(p,k,side,inv,tech);
 if(shot)await choice.screenshot({path:path.join(out,shot+"-chooser.png"),animations:"disabled"});
 await choice.click();
 await fillNew(p,{k,tech,inv});
 await finalDilation(p,{first:"20",pot:true,inter:tech==="dk"});await apply(p);
 const c=card(p,k);await c.waitFor();
 return c;
}
async function fillNew(p,{k,tech,inv,edit=false}){
 for(const role of tech==="prov"?["main"]:["main","side"]){
  const fresh=dialog(p).locator(".woptions button").filter({hasText:"+ Новый стент"});
  if(await fresh.isVisible())await fresh.click();
  if(edit)assert.equal(await f(p,"size").inputValue(),"","stent dimensions reset by native edit");
  const loc=f(p,"loc");if(await loc.count())await loc.selectOption(k==="tr"||role==="side"&&!inv?"o":"1");
  if(await f(p,"end").count())await f(p,"end").selectOption("0");
  await f(p,"size").fill(role==="main"?"3028":"2519");
  await dialog(p).locator(".wform button[type=submit]").click();
 }
}
async function setOcc(p,k,field){
 await details(p,k);
 if(!await arts(p,k).locator(".occ").isChecked())await clickFlag(p,k,"occ");
 if(field==="prox"||field==="mid"||field==="dist")await arts(p,k).locator("label:has(>.oc)").nth({prox:0,mid:1,dist:2}[field]).click();
 else if(field)await clickFlag(p,k,field);
}
async function toggleSyn(p){await p.locator("label:has(>#synon)").click();await p.locator("#syn").waitFor();await p.locator("#synh").click()}
async function fillSyn(p,s){const e=p.locator("#syn");await e.fill(s);await e.press("Tab")}
async function fixture(b,fn,opt={}){
 const ctx=await b.newContext({viewport:{width:opt.zoom?1366:1632,height:opt.zoom?870:1100},colorScheme:opt.dark?"dark":"light",reducedMotion:"reduce"});
 if(opt.zoom)await ctx.addInitScript(z=>{try{localStorage.setItem("kagZoom",String(z))}catch(_){}},opt.zoom);
 const p=await ctx.newPage();p.setDefaultTimeout(10000);
 p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",e=>e.accept());
 p.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
 try{
  await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(path.resolve(opt.file||file)).href,{timeout:45000});
  const cdp=await ctx.newCDPSession(p);await cdp.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
  await p.evaluate(()=>{window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;
   RESET();delete $("#cl").dataset.t;defCol();$("#stent").checked=true;upd();setTab("in")});
  await p.locator("#dom").waitFor();
  await fn(p);
  assert.deepEqual(await p.evaluate(()=>({e:ERRS,f:window.GENFB||0})),{e:[],f:0});
 }finally{await ctx.close()}
}
async function test(b,name,fn,opt={}){
 if(process.env.ONLY&&!new RegExp(process.env.ONLY,"i").test(name))return;
 try{await fixture(b,fn,opt);passes.push(name);console.log("PASS",passes.length,name)}
 catch(e){failures.push({name,error:String(e.stack||e)});console.error("FAIL",name,e)}
}
function saveText(name,value){fs.writeFileSync(path.join(out,name+".txt"),value+"\n")}
async function main(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
  await test(b,"LCx separate: LM diagnosis and fork disabled; real LM→LAD only; no fabricated branch",async p=>{
   await record(p,separate("ov"));assert(await bifBtn(p,"tr").isDisabled());assert(await bifBtn(p,"ov").isEnabled());
   await details(p,"tr");assert(await arts(p,"tr").locator(".bif").isDisabled());
   await seed(p,"tr",2,"85");
   const e=await makeStent(p,"tr"),branches=e.locator(".trs");
   assert.equal(await branches.inputValue(),"pm");
   assert.deepEqual(await branches.locator("option:not([hidden]):not(:disabled)").evaluateAll(es=>es.map(e=>e.value)),["pm"]);
   assert(await e.locator(".ebf").isDisabled());
   assert.match(await text(p),/устье ствола ЛКА/);assert.doesNotMatch(await text(p),/проводник[^.]*ОГИБАЮЩ|проводник[^.]*ОВ\b/i);
   assert(await allGuarded(p));await st(p,"tr").locator(".stent-mini").waitFor({state:"attached"});
   assert(!(await axes(e.locator(".stent-mini"))).includes("ov"));
   await remove(p);assert(await bifBtn(p,"tr").isEnabled());assert.equal(await branches.inputValue(),"pm");
   await p.locator("#undo").click();assert(await bifBtn(p,"tr").isDisabled());assert.equal(await branches.inputValue(),"pm");
  });
  await test(b,"LAD separate or from RCA: plain LM implant defaults to actual LCx; old LM crossover does not guess LAD",async p=>{
   await record(p,coronary("pm"));await seed(p,"tr",2,"80");
   assert(await bifBtn(p,"tr").isDisabled());
   await clickFlag(p,"tr","stn");assert.equal(await arts(p,"tr").locator(".strb").inputValue(),"ОВ");
   assert.match(await text(p,1),/с переходом в ОВ/);assert.doesNotMatch(await text(p,1),/с переходом в ПМЖВ/);
   const e=await makeStent(p,"tr");assert.equal(await e.locator(".trs").inputValue(),"ov");
   await e.locator(".stent-mini").waitFor({state:"attached"});
   assert(!(await axes(e.locator(".stent-mini"))).includes("pm"));
   assert.match(await text(p),/устье ствола ЛКА/);
  });
  await test(b,"common ostium is not a junction; no phantom LM on ostial LCx or RCA scene",async p=>{
   await record(p,common("ov"));await seed(p,"ov");const e=await makeStent(p,"ov","o");
   assert(await bifBtn(p,"tr").isDisabled());assert(await bifBtn(p,"pka").isEnabled());
   assert.match(await text(p),/в общее устье ПКА и ОВ/);
   await e.locator(".stent-mini").waitFor({state:"visible"});assert.deepEqual(await axes(e.locator(".stent-mini")),["ov"]);
   await e.locator(".stent-mini").screenshot({path:path.join(out,"common-ov-standalone.png")});
   assert(!await e.locator(".stent-mini").getAttribute("data-slot-conflict"));
  },{zoom:1.25});
  await test(b,"LCx via RCA: only supported local diagram, exact guide/catheter and independent native wire identity",async p=>{
   await record(p,coronary("ov"));await seed(p,"ov");const e=await makeStent(p,"ov","o");
   await e.locator(".stent-mini").waitFor({state:"visible"});assert.deepEqual(await axes(e.locator(".stent-mini")),["ov"]);
   assert(await bifBtn(p,"tr").isDisabled());assert(await bifBtn(p,"pka").isEnabled());
   assert.match(await text(p),/устье ПКА/);assert.match(await text(p),/проводник[^.]+дистальный отдел[^.]+ОВ/);
   const r=await makeStent(p,"pka");assert.deepEqual(await r.locator(".exb option").evaluateAll(es=>es.map(e=>e.value)),["zbv","zmzhv"]);
   await e.locator(".stent-mini").screenshot({path:path.join(out,"ov-from-rca-standalone.png")});
  },{zoom:1.5,dark:true});
  await test(b,"existing LM crossover rejected atomically when its target would detach",async p=>{
   await seed(p,"tr");await seed(p,"ov");
   const e=await makeStent(p,"tr");await e.locator(".trs").selectOption("ov");
   await attempt(p,separate("ov"));assert.equal(await e.locator(".trs").inputValue(),"ov");
  });
  await test(b,"existing LM diagnostic Medina and old stent crossover rejected atomically",async p=>{
   await seed(p,"tr");await details(p,"tr");await clickFlag(p,"tr","bif");
   await clickFlag(p,"tr","md");const m=arts(p,"tr").locator(".bifd .m");await m.fill("110");await m.press("Tab");
   assert.match(await text(p,1),/Medina/);await attempt(p,separate("ov"));
   await clickFlag(p,"tr","bif");await clickFlag(p,"tr","stn");await arts(p,"tr").locator(".strb").selectOption("ОВ");await attempt(p,separate("ov"));
  });
  await test(b,"existing complete LM bifurcation prevents detaching either selected daughter without deleting stents",async p=>{
   await seed(p,"pm");await seed(p,"ov");await createGroup(p,{k:"tr",side:"ov",tech:"cul"});
   assert.equal((await state(p)).entries.length,2);
   await attempt(p,separate("ov"));await attempt(p,separate("pm"));
   assert.equal((await state(p)).entries.length,2);
  });
  const matrix=[
   ["ov-separate",separate("ov"),"ov","vtk",false,"cul",1.25,false],
   ["ov-from-rca",coronary("ov"),"ov","vtk",true,"cul",1.5,true],
   ["lad-separate",separate("pm"),"pm","dv",false,"tt",1.5,false],
   ["lad-from-rca",coronary("pm"),"pm","dv",true,"rtt",1.25,true],
   ["lm-right",separate("tr"),"tr","ov",false,"tt",1.25,false],
   ["lm-right-inv",separate("tr"),"tr","ov",true,"cul",1.5,true],
   ["rca-left",separate("pka"),"pka","zbv",false,"dk",1.5,false],
   ["rca-left-inv",separate("pka"),"pka","zbv",true,"cul",1.25,true]
  ];
  for(const [name,rec,k,side,inv,tech,zoom,dark] of matrix)await test(b,"create/edit local fork "+name,async p=>{
   await record(p,rec);await seed(p,k);await seed(p,side);
   const c=await createGroup(p,{k,side,inv,tech,shot:name});
   if(await c.evaluate(e=>e.classList.contains("fold14")))await c.locator(".foldButton14").click();
   const needed=k==="tr"?["ov","pm","tr"]:k==="pka"?["pka","zbv","zmzhv"]:[k,side].sort();
   const svg=c.locator("svg:has([data-artery-axis])").first();await svg.waitFor();assert.deepEqual(await axes(svg),needed);
   assert(await svg.locator('[data-mesh="main"]').count());assert(await svg.locator('[data-mesh="side"]').count());
   const cfg=await c.evaluate(e=>[e.dataset.src,$(".bm",e).value,$(".bs2",e).value,$(".bt",e).value]);
   assert.equal(cfg[1],k==="tr"?"tr-"+(inv?"ov":"pm"):k==="pka"?"pka-"+(inv?"zbv":"zmzhv"):inv?k+"-"+side:k);
   assert.equal(cfg[2],k==="tr"?inv?"pm":"ov":k==="pka"?inv?"zmzhv":"zbv":inv?k:side);
   assert(await allGuarded(p));const proc=await text(p);assert.match(proc,/имплантирован/);assert.ok(proc.length>400);saveText(name,proc);
   await c.screenshot({path:path.join(out,name+"-saved.png"),animations:"disabled"});
   const stable=await state(p);
   await openEdit(p,c,tech,inv);await p.keyboard.press("Escape");assert.deepEqual(await state(p),stable);
   if(name==="ov-from-rca"||name==="lm-right"||name==="rca-left-inv"){
    await openEdit(p,c,"cul",!inv);await fillNew(p,{k,tech:"cul",inv:!inv,edit:true});await finalDilation(p,{first:"25",pot:true});await apply(p);
    assert.deepEqual(await axes(c.locator("svg:has([data-artery-axis])").first()),needed);
    const changed=await state(p);
    assert.equal(changed.groups[0][0],stable.groups[0][0]);
    assert.notEqual(changed.groups[0][2],stable.groups[0][2]);
    assert.equal(changed.entries.length,2);await p.locator("#undo").click();
    assert.deepEqual((await state(p)).entries,stable.entries);
    assert.deepEqual((await state(p)).groups,stable.groups);
   }
   proof[name]={zoom,dark,cfg,axes:needed};
  },{zoom,dark});
  await test(b,"Quick Provisional in detached branch remains local and can be undone",async p=>{
   await record(p,separate("ov"));await seed(p,"ov");await seed(p,"vtk",0,"60");
   const e=await makeStent(p,"ov");
   assert(await e.locator(".ebf").isEnabled());await e.locator("label:has(>.ebf)").click();
   const c=card(p,"ov");await c.waitFor();assert.equal(await c.locator(".bm").inputValue(),"ov");assert.equal(await c.locator(".bs2").inputValue(),"vtk");
   assert(!await card(p,"tr").count());await p.locator("#undo").click();assert(!await c.count());assert.equal(await e.locator(".ez").inputValue(),"3,0 × 28");
  });
  for(const [anomaly,dependent,other] of [[separate("ov"),"pm","ov"],[coronary("pm"),"ov","pm"]])
   for(const first of [true,false])await test(b,"LM occlusion, independent "+other+", "+(first?"occlusion first":"anomaly first"),async p=>{
    await seed(p,"pm",0,"71");await seed(p,"ov",0,"76");
    if(first){await setOcc(p,"tr","oost");assert(!await rowShown(p,other));await record(p,anomaly)}
    else{await record(p,anomaly);await setOcc(p,"tr","oost")}
    assert(await rowShown(p,other));assert(!await rowShown(p,dependent));
    assert(await rowShown(p,other==="ov"?"vtk":"dv"));assert(!await rowShown(p,dependent==="ov"?"vtk":"dv"));
    assert.equal(await v(p,dependent).inputValue(),dependent==="pm"?"71":"76");
    assert.match(await text(p,1),new RegExp("до "+(other==="pm"?71:76)+"%"));
    assert.doesNotMatch(await text(p,1),new RegExp("до "+(other==="pm"?76:71)+"%"));
    assert.match(await text(p,3),new RegExp("до "+(other==="pm"?71:76)+"%"));
    await remove(p);assert(!await rowShown(p,other));await p.locator("#undo").click();assert(await rowShown(p,other));
    await clickFlag(p,"tr","occ");assert(await rowShown(p,dependent));assert(await rowShown(p,other));
    assert.equal(await v(p,dependent).inputValue(),dependent==="pm"?"71":"76");
    await p.locator("#rst").click();await p.locator("#rst").click();
    assert.equal((await state(p)).records.length,0);assert(await rowShown(p,"ov"));assert(await rowShown(p,"pm"));
   });
  await test(b,"anomalous LCx from proximal RCA: distal occlusion preserved; proximal uncertainty fail closed; ostial suppresses real descendants",async p=>{
   await record(p,coronary("ov"));await seed(p,"ov",0,"79");const prior=await makeStent(p,"ov");
   await setOcc(p,"pka","dist");assert(await rowShown(p,"ov"));assert(await rowShown(p,"vtk"));assert(!await rowShown(p,"zmzhv"));
   assert.match(await text(p),/устье ПКА/);assert.match(await text(p,1),/79%/);
   await setOcc(p,"pka","prox");assert(await rowShown(p,"ov"));assert.equal(await text(p),"");
   assert.match(await p.locator("#occ-copy-o2").innerText(),/относительно окклюзии ПКА/);
   await setOcc(p,"pka","oost");assert(!await rowShown(p,"ov"));assert(!await rowShown(p,"vtk"));assert(await rowShown(p,"pm"));
   assert.equal(await text(p),"");assert.equal(await prior.locator(".ez").inputValue(),"3,0 × 28");
   await clickFlag(p,"pka","occ");assert(await rowShown(p,"ov"));assert.match(await text(p),/устье ПКА/);
  });
  await test(b,"existing bypass is not proof of native access; explicit bypass PCI keeps its real route",async p=>{
   await record(p,coronary("ov"));await seed(p,"ov",0,"79");
   const native=await makeStent(p,"ov");
   await p.locator("#addt").click();await p.locator("#addg").click();
   await p.locator('#graft-targets label:has(>[data-graft-target="ov"])').click();
   await p.locator('#graft-targets button[value="apply"]').click();
   await arts(p,"g_ov").waitFor();
   await seed(p,"g_ov",1,"81");await setOcc(p,"pka","oost");
   assert.equal(await arts(p,"ov").getAttribute("data-rv"),"ov");
   assert(await rowShown(p,"ov"));
   if(process.env.EXPECT_BYPASS_REPRO==="1"){
    const inferred=await text(p);
    assert.match(inferred,/устье [^.]*шунт/i);assert.match(inferred,/проводник[^.]*по шунту/);assert.match(inferred,/имплантирован/);
    saveText("predecessor-inferred-graft",inferred);return;
   }
   assert.equal(await native.locator(".ez").inputValue(),"3,0 × 28");
   assert.equal(await text(p),"");
   assert.match(await p.locator("#occ-copy-o2").innerText(),/относительно окклюзии ПКА/);
   await native.locator("[data-del]").click();
   if(!await p.locator("#stent").isChecked())await p.locator("label:has(>#stent)").click();
   await p.locator("#stadd [data-stpop]").waitFor();
   await makeStent(p,"g_ov");
   assert.match(await text(p),/устье [^.]*шунт/i);
   assert.doesNotMatch(await text(p),/устье ПКА/);
   assert.match(await text(p),/имплантирован/);assert(await allGuarded(p));
  });
  await test(b,"anomalous LAD via RCA: unknown origin segment not inferred from nonostial RCA occlusion",async p=>{
   await setOcc(p,"pka","mid");await record(p,coronary("pm"));assert(await rowShown(p,"pm"));const e=await makeStent(p,"pm");
   assert.equal(await text(p),"");assert.match(await p.locator("#occ-copy-o2").innerText(),/относительно окклюзии ПКА/);
   await clickFlag(p,"pka","occ");assert.match(await text(p),/устье ПКА/);assert.equal(await e.locator(".ez").inputValue(),"3,0 × 28");
  });
  await test(b,"RCA occlusion native daughters only; common ostium LCx remains independent",async p=>{
   await setOcc(p,"pka","oost");await record(p,common("ov"));assert(await rowShown(p,"ov"));assert(await rowShown(p,"vtk"));assert(!await rowShown(p,"zbv"));
   await seed(p,"ov",0,"77");await makeStent(p,"ov");assert.match(await text(p),/в общее устье ПКА и ОВ/);
   await clickFlag(p,"pka","occ");assert(await rowShown(p,"zbv"));assert(await rowShown(p,"ov"));
  });
  await test(b,"numbered RCA branch visibility, dominance and independent wire limits retained",async p=>{
   await record(p,separate("pka"));await details(p,"zbv");
   await p.locator('[data-branch-add][data-add="zbv2"]:visible').first().click();assert(await rowShown(p,"zbv2"));
   await seed(p,"zbv2",0,"76");await p.locator("#dom").selectOption("л");assert(!await rowShown(p,"zbv2"));
   await p.locator("#dom").selectOption("п");assert(await rowShown(p,"zbv2"));assert.equal(await v(p,"zbv2").inputValue(),"76");
   for(const k of ["zmzhv","zbv","zbv2","pm"])await add(p,k);
   await p.evaluate(()=>{window._ETR=0;WIRESCHED()});
   await p.locator('#wireDual').waitFor();
   const r=p.locator('.wire-basin[data-basin="R"]'),l=p.locator('.wire-basin[data-basin="L"]');
   assert.equal(await r.getAttribute("data-limit"),"3");const initial=await l.locator('[aria-pressed=true]').getAttribute("data-wire");
   await r.locator('[data-wire="3"]').click();await p.waitForTimeout(380);
   assert.equal(await r.locator('[aria-pressed=true]').getAttribute("data-wire"),"3");
   assert.equal(await l.locator('[aria-pressed=true]').getAttribute("data-wire"),initial);
   assert(await allGuarded(p));
  });
  await test(b,"balloon-only kissing offers the actual local pair, not the disconnected LM pair",async p=>{
   await record(p,separate("ov"));await seed(p,"tr",2,"75");
   let popup=await openPicker(p);await popup.locator('[data-addbap="tr"]').click();
   const a=st(p,"tr").locator(".ent.bap");assert(await a.locator(".kiss-toggle").isDisabled());
   await a.locator("[data-del]").click();await seed(p,"ov");
   if(!await p.locator("#stent").isChecked())await p.locator("label:has(>#stent)").click();
   await p.locator("#stadd [data-stpop]").waitFor();
   popup=await openPicker(p);await popup.locator('[data-addbap="ov"]').click();
   const b=st(p,"ov").locator(".ent.bap");const toggle=b.locator(".kiss-toggle");
   assert(await toggle.isEnabled());await toggle.click();
   assert.equal(await b.locator(".kiss-pair").inputValue(),"ov");
   assert(await b.locator('.kiss-pair option[value=tr]').isDisabled());
   assert.match(await b.locator(".kiss-path2").innerText(),/ОВ–ВТК/);assert(await allGuarded(p));
  });
  await test(b,"SYNTAX compatible migrated roots: same lesion points and native segments, no anomaly points",async p=>{
   await seed(p,"pm",1,"80");await seed(p,"pka",1,"81");await toggleSyn(p);
   const before=await p.locator("#syn").inputValue();assert(+(before.replace(",","."))>0);
   const segs=await p.locator("#synl [data-segs]").evaluateAll(es=>es.map(e=>e.dataset.segs));
   await record(p,separate("pka"),separate("tr"));assert.equal(await p.locator("#syn").inputValue(),before);
   assert.deepEqual(await p.locator("#synl [data-segs]").evaluateAll(es=>es.map(e=>e.dataset.segs)),segs);
   assert(await p.locator("#synauto").isEnabled());assert(await p.locator(".syn-map").isVisible());
  });
  await test(b,"SYNTAX unsupported topology: stale automatic and diagram hidden; manual persists in output and Undo",async p=>{
   await seed(p,"ov",0,"85");await toggleSyn(p);const auto=await p.locator("#syn").inputValue();assert(auto);
   await record(p,coronary("ov"));assert.equal(await p.locator("#syn").inputValue(),"");assert(!await p.locator(".syn-map").isVisible());
   assert.match(await p.locator("#synl").innerText(),/пересчёт|расчёт недоступен/);
   assert(await p.locator("#synauto").isDisabled());assert.doesNotMatch(await text(p,3),/SYNTAX Score\s*\d/i);
   await fillSyn(p,"17,5");assert.equal(await p.locator("#syn").inputValue(),"17,5");assert.match(await text(p,3),/SYNTAX Score[^\d]*17,5/i);
   await p.locator("#synp").screenshot({path:path.join(out,"syntax-manual.png")});
   await remove(p);assert(await p.locator("#synauto").isEnabled());assert.equal(await p.locator("#syn").inputValue(),"17,5");
   await p.locator("#undo").click();assert.equal(await p.locator("#syn").inputValue(),"17,5");assert(await p.locator("#synauto").isDisabled());
   await remove(p);await p.locator("#synauto").click();assert.equal(await p.locator("#syn").inputValue(),auto);
  });
  await test(b,"SYNTAX shared or unresolved root cannot silently calculate ostial points",async p=>{
   await seed(p,"pka",0,"75");await toggleSyn(p);
   await record(p,common("pka"));assert.equal(await p.locator("#syn").inputValue(),"");assert(await p.locator("#synauto").isDisabled());
   await remove(p);await record(p,{artery:"pka",origin:"left-sinus"});assert.equal(await p.locator("#syn").inputValue(),"");assert(await p.locator("#synauto").isDisabled());
  });
  await test(b,"legacy anatomy normal, short, separate: 18 exact outputs and real clipboard",async()=> {
   for(const mode of ["normal","short","separate"]){
    const sample=async p=>{
     if(mode!=="normal"){await details(p,"tr");await clickFlag(p,"tr","lm-"+mode)}
     await seed(p,"pm",0,"75");await seed(p,"pka",1,"83");await add(p,"pm");await add(p,"pka");
     await toggleSyn(p);await p.evaluate(()=>setTab("out"));
     const out=await outputs(p),copy=await realCopy(p);assert.equal(copy,out[1]);return {out,copy};
    };
    let before,after;await fixture(b,async p=>{before=await sample(p)},{file:base});await fixture(b,async p=>{after=await sample(p)});
    assert.deepEqual(after,before,mode);
   }
  });
  await test(b,"native copy/cut block persists when anomaly active, including combined and clearPCI",async p=>{
   await record(p,coronary("ov"));await seed(p,"ov");await makeStent(p,"ov");
   assert(await allGuarded(p));await p.evaluate(()=>setTab("out"));
   await nativeClip(p,"witness-no-clinical-copy");
   const field=p.locator("#o2");await field.click();const content=await field.inputValue();
   for(const shortcut of ["Control+c","Control+x"]){
    await field.press("Control+a");await field.press(shortcut);
    assert.equal(await field.inputValue(),content);
    assert.equal(await nativeClip(p,"",true),"witness-no-clinical-copy");
   }
   await p.evaluate(()=>{$("#st2").checked=true;upd()});assert(await allGuarded(p));
   await p.evaluate(()=>setTab("in"));await p.locator("#clear-pci").click();await p.locator("#clear-pci").click();
   assert.equal((await state(p)).records.length,1);assert(await allGuarded(p));
  });
  fs.writeFileSync(path.join(out,"matrix-03.4"+(process.env.ONLY?"-"+process.env.ONLY.replace(/\W/g,"_"):"")+".json"),JSON.stringify({passes,proof,failures,requests,errors},null,2)+"\n");
  assert.deepEqual(failures,[]);assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log("Total",passes.length,"targeted scenario groups; 0 JS errors, 0 HTTP");
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
