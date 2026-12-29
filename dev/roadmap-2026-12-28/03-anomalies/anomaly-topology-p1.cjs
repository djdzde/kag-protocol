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

async function graft(p,k){
 await p.locator("#addt").click();await p.locator("#addg").click();
 await p.locator('#graft-targets label:has(>[data-graft-target="'+k+'"])').click();
 if(k==="pm"&&await p.locator("#graft-left-toggle").isChecked())await p.locator('label:has(>#graft-left-toggle)').click();
 await p.locator('#graft-targets button[value="apply"]').click();
 await arts(p,"g_"+k).waitFor();
}
async function enterFinding(p,k,type){
 await details(p,k);
 if(type==="ane"){
  await clickFlag(p,k,"ane");await arts(p,k).locator("label:has(>.asg)").nth(1).click();
  const x=arts(p,k).locator(".adm");await x.fill("7");await x.press("Tab");
  return [/аневризм[^.]*7\s*мм/i, /аневризм/i];
 }
 if(type==="ect"){
  await clickFlag(p,k,"ect");
  const x=arts(p,k).locator(".edm");await x.fill("5");await x.press("Tab");
  return [/эктази[^.]*5\s*мм/i,/эктази/i];
 }
 if(type==="tor"){
  await clickFlag(p,k,"tor");await clickFlag(p,k,"tzc");return [/извит/i,/извит/i];
 }
 if(type==="dia"){await clickFlag(p,k,"dia");return [/диаметр[^.]*2\s*мм/i,null]}
 await seed(p,k,1,"83");return [/83%/,/83%/];
}
async function assertFinding(p,e){assert.match(await text(p,1),e[0]);if(e[1])assert.match(await text(p,3),e[1]);else assert.doesNotMatch(await text(p,3),/диаметр[^.]*2\s*мм/i)}
async function copyKag(p,fields=[1,3]){
 await p.evaluate(()=>setTab("out"));
 for(const n of fields){
  const button=p.locator("[data-c=o"+n+"]"),field=p.locator("#o"+n),expected=await field.inputValue();
  assert(await button.isEnabled());
  await button.click();await button.filter({hasText:"Скопировано"}).waitFor();
  assert.equal(await nativeClip(p,"",true),expected,"button "+n);
  await nativeClip(p,"synthetic-copy-sentinel");
  await field.focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+c");
  assert.equal(await nativeClip(p,"",true),expected,"Ctrl+C "+n);
 }
 await p.evaluate(()=>setTab("in"));
}
async function restoreScenario(p,{k,side,anomaly,parent,withGraft=true,type="ane",removeWhileBlocked=false,repro=false}){
 await record(p,anomaly);const expected=await enterFinding(p,k,type);await assertFinding(p,expected);
 assert(await rowShown(p,k));assert(await rowShown(p,side));
 if(withGraft)await graft(p,k);
 await setOcc(p,parent,"oost");
 if(withGraft)assert.equal(await arts(p,k).getAttribute("data-rv"),k);
 else{assert(!await rowShown(p,k));assert(!await rowShown(p,side))}
 if(removeWhileBlocked)await remove(p);
 else await clickFlag(p,parent,"occ");
 if(repro){
  assert(!await rowShown(p,k));assert(!await rowShown(p,side));
  assert.equal(await arts(p,k).locator(".adm").inputValue(),"7");
  assert.doesNotMatch(await text(p,1),expected[0]);assert.doesNotMatch(await text(p,3),expected[1]);
  await remove(p);assert.doesNotMatch(await text(p,1),expected[0]);
  await copyKag(p);
  saveText("predecessor-missing-finding",await text(p,1));return;
 }
 assert(await rowShown(p,k));assert(await rowShown(p,side));await assertFinding(p,expected);
 const raw=p.locator('#arts .row[data-k='+k+']');
 if(type==="ane")assert.equal(await raw.locator(".adm").inputValue(),"7");
 if(type==="ect")assert.equal(await raw.locator(".edm").inputValue(),"5");
 if(!removeWhileBlocked)await remove(p);
 await assertFinding(p,expected);await copyKag(p);
 if(type==="ane"){
  await p.locator("#undo").click();assert.equal((await state(p)).records.length,1);
  if(!removeWhileBlocked){assert(await rowShown(p,k));assert(await rowShown(p,side));await assertFinding(p,expected)}
  else{assert(await arts(p,k).locator(".ane").isChecked())}
  await p.locator("#rst").click();await p.locator("#rst").click();
  assert.equal((await state(p)).records.length,0);assert(!(await raw.locator(".ane").isChecked()));assert.equal(await raw.locator(".adm").inputValue(),"");
 }
}
async function nativeOrGraft(p,{k,parent,anomaly,repro=false}){
 await record(p,anomaly);await seed(p,k,0,"79");
 const native=await makeStent(p,k);
 await graft(p,k);await seed(p,"g_"+k,1,"81");await setOcc(p,parent,"oost");
 assert.equal(await arts(p,k).getAttribute("data-rv"),k);assert(await rowShown(p,k));
 const witness=await text(p);
 if(repro){
  assert.match(witness,/устье [^.]*шунт/i);assert.match(witness,/проводник[^.]*по шунту/i);
  assert.match(witness,/имплантирован/);saveText("old-fabricated-"+k,witness);return;
 }
 assert.equal(await native.locator(".ez").inputValue(),"3,0 × 28");
 assert.equal(witness,"");const warning=await p.locator("#occ-copy-o2").innerText();
 assert.match(warning,parent==="tr"?/относительно окклюзии ствола ЛКА/:/относительно окклюзии ПКА/);
 assert(await allGuarded(p));
 await native.locator("[data-del]").click();
 if(!await p.locator("#stent").isChecked())await p.locator("label:has(>#stent)").click();
 await p.locator("#stadd [data-stpop]").waitFor();
 await makeStent(p,"g_"+k);
 const actual=await text(p);
 assert.match(actual,/устье [^.]*шунт/i);assert.match(actual,/имплантирован/);assert(await allGuarded(p));
 saveText("explicit-graft-"+k,actual);
}
async function main(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
  const c={k:"ov",side:"vtk",parent:"pka",anomaly:coronary("ov")};
  const l={k:"pm",side:"dv",parent:"pka",anomaly:coronary("pm")};
  const r={k:"zbv",side:"zmzhv",parent:"pka",anomaly:separate("pka")};
  const lm={k:"ov",side:"vtk",parent:"tr",anomaly:separate("tr")};
  if(process.env.REPRO==="1"){
   await test(b,"P1.1 rejected predecessor loses real aneurysm and visible rows",p=>restoreScenario(p,{...c,repro:true}),{file});
   for(const cfg of [lm,r])await test(b,"P1.2 rejected predecessor infers "+cfg.k+" via graft",p=>nativeOrGraft(p,{...cfg,repro:true}),{file});
  }else{
   await test(b,"restoration LCx aneurysm with graft and native KAG copy after removal",p=>restoreScenario(p,c));
   await test(b,"restoration LAD aneurysm mirror with graft",p=>restoreScenario(p,l));
   await test(b,"restoration LCx aneurysm without graft",p=>restoreScenario(p,{...c,withGraft:false}));
   await test(b,"restoration RCA terminal ostium mirror and ectasia with graft",p=>restoreScenario(p,{...r,type:"ect"}));
   await test(b,"restoration migrated LM and LCx tortuosity with graft",p=>restoreScenario(p,{...lm,type:"tor"}));
   await test(b,"restoration LCx diameter with graft",p=>restoreScenario(p,{...c,type:"dia"}));
   await test(b,"restoration LCx stenosis with graft",p=>restoreScenario(p,{...c,type:"sten"}));
   await test(b,"restoration LCx remove anomaly while RCA ostial occlusion remains",p=>restoreScenario(p,{...c,removeWhileBlocked:true}));
   await test(b,"restoration independent LCx, actual LM occlusion still keeps true dependent LAD hidden",async p=>{
    await record(p,separate("ov"));const expected=await enterFinding(p,"ov","ane");await graft(p,"ov");
    await setOcc(p,"tr","oost");assert(await rowShown(p,"ov"));assert(await rowShown(p,"vtk"));
    assert(!await rowShown(p,"pm"));assert(!await rowShown(p,"dv"));await assertFinding(p,expected);
    await clickFlag(p,"tr","occ");assert(await rowShown(p,"pm"));assert(await rowShown(p,"dv"));
    await remove(p);await assertFinding(p,expected);await copyKag(p);
   });
   await test(b,"restoration optional numbered branch remains hidden and independent occlusion not revealed",async p=>{
    await record(p,coronary("ov"));const expected=await enterFinding(p,"ov","ane");await graft(p,"ov");
    assert(!await rowShown(p,"vtk2"));await setOcc(p,"pka","oost");await setOcc(p,"tr","oost");
    assert(!await rowShown(p,"pm"));await clickFlag(p,"pka","occ");
    assert(await rowShown(p,"ov"));assert(await rowShown(p,"vtk"));assert(!await rowShown(p,"vtk2"));
    assert(!await rowShown(p,"pm"));await assertFinding(p,expected);
    await clickFlag(p,"tr","occ");assert(await rowShown(p,"pm"));
   });
   await test(b,"restoration switching from legacy occlusion plus graft to independent anomalous branch preserves empty daughter",async p=>{
    const expected=await enterFinding(p,"ov","ane");await graft(p,"ov");await setOcc(p,"tr","oost");
    assert(await arts(p,"ov").getAttribute("data-rv"));assert(await rowShown(p,"ov"));assert(await rowShown(p,"vtk"));
    await record(p,separate("ov"));assert(await rowShown(p,"ov"));assert(await rowShown(p,"vtk"));
    assert(!await rowShown(p,"pm"));assert(!await rowShown(p,"dv"));await assertFinding(p,expected);
    await clickFlag(p,"tr","occ");await remove(p);await copyKag(p);
   });
   await test(b,"restoration graft deletion while culprit occlusion remains does not unhide dependent rows",async p=>{
    await record(p,coronary("ov"));const expected=await enterFinding(p,"ov","ane");await graft(p,"ov");await seed(p,"g_ov",1,"81");
    await setOcc(p,"pka","oost");assert(await rowShown(p,"ov"));
    await arts(p,"g_ov").locator(".gdel").click();
    assert(!await rowShown(p,"ov"));assert(!await rowShown(p,"vtk"));
    assert(await arts(p,"ov").locator(".ane").isChecked());assert.equal(await arts(p,"ov").locator(".adm").inputValue(),"7");
    await clickFlag(p,"pka","occ");assert(await rowShown(p,"ov"));assert(await rowShown(p,"vtk"));await assertFinding(p,expected);
    await remove(p);await copyKag(p);
   });
   for(const cfg of [lm,{...lm,k:"pm"},r,c])
    await test(b,"native vs explicit graft "+cfg.parent+" -> "+cfg.k,p=>nativeOrGraft(p,cfg));
   for(const k of ["ov","pm"])await test(b,"native independent "+k+" stays allowed when LM occluded and graft present",async p=>{
    await record(p,separate(k));await seed(p,k);await makeStent(p,k);
    await graft(p,k);await seed(p,"g_"+k,1,"81");await setOcc(p,"tr","oost");
    assert(await rowShown(p,k));const t=await text(p);assert.match(t,new RegExp("устье "+(k==="ov"?"ОВ":"ПМЖВ")));assert.doesNotMatch(t,/устье [^.]*шунт/i);
    assert(await allGuarded(p));
   });
   await test(b,"native parent-first intervention with downstream native implant and no graft keeps prior output",async p=>{
    let before;const sample=async p=>{
     await record(p,separate("pka"));await seed(p,"pka",0,"85");await makeStent(p,"pka");
     await seed(p,"zbv",0,"80");await add(p,"zbv");
     await setOcc(p,"pka","oost");
     const t=await text(p);assert.match(t,/имплантирован/);assert.match(t,/ЗБВ/);assert(await allGuarded(p));
     return await outputs(p);
    };
    await fixture(b,async p=>{before=await sample(p)},{file:base});
    assert.deepEqual(await sample(p),before);
   });
   await test(b,"native parent intervention without automatically inferred graft remains supported",async p=>{
    let before;const sample=async p=>{
     await record(p,separate("pka"));await setOcc(p,"pka","oost");
     const e=await makeStent(p,"pka");assert.equal(await e.locator(".ez").inputValue(),"3,0 × 28");assert.match(await text(p),/устье ПКА|устье правой коронарной артерии/);
     return await outputs(p);
    };
    await fixture(b,async p=>{before=await sample(p)},{file:base});
    assert.deepEqual(await sample(p),before);
   });
  }
  fs.writeFileSync(path.join(out,"p1-results.json"),JSON.stringify({passes,failures,requests,errors},null,2)+"\n");
  assert.deepEqual(failures,[]);assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log("Total",passes.length,"targeted groups; 0 JS errors, 0 HTTP");
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
