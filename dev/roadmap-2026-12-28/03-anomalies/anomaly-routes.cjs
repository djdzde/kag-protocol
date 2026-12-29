const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{pathToFileURL}=require("node:url");
const {chromium}=require("playwright");
const {realCopy,errors,add,group,ready,recan,physiology,setEvent,switchOstia}=require("../01-wires/qa.cjs");
const candidate=process.env.KAG,base=process.env.BASE,out=process.env.QA_OUT;
if(!candidate||!base||!out)throw Error("KAG BASE QA_OUT required");
fs.mkdirSync(out,{recursive:true});
const rca={artery:"pka",origin:"left-sinus",ostium:"separate"},lm={artery:"tr",origin:"right-sinus",ostium:"separate"},ov={artery:"ov",origin:"right-sinus",ostium:"separate"},pm={artery:"pm",origin:"right-sinus",ostium:"separate"},ovR={artery:"ov",origin:"coronary"},pmR={artery:"pm",origin:"coronary"},ovCommon={...ov,ostium:"common"};
const menu=p=>p.locator("#kag-anomaly-editor"),picker=p=>p.locator("#kag-anomaly-toggle"),pills=p=>menu(p).locator("[data-catheterized]");
const pick=(p,key,val)=>menu(p).locator("[name="+key+"]").selectOption(val);
const pane=p=>p.locator("#evpop");
const result=(p,id="o2")=>p.locator("#"+id).inputValue();
const outputs=p=>p.evaluate(()=>[1,2,3,4,5,6].map(i=>$("#o"+i).value));
const route=p=>p.evaluate(()=>({error:window.anomalyRouteIssue,js:window.ERRS,ostia:KAGAnatomy.catheterized(),history:HIST.length,revision:CASE_REV}));
const positions=(text,re)=>[...text.matchAll(re)].map(m=>m.index);
const guides=text=>[...text.matchAll(/катетер [^.]*?установлен (в (?:общее )?устье [^.,]+)/ig)].map(m=>m[1]);
const clipBlocked=p=>p.evaluate(()=>$$(".btn[data-c]").filter(e=>/^o[1-6]$/.test(e.dataset.c)).every(e=>e.disabled));
const state=p=>p.evaluate(()=>({records:KAGAnatomy.snapshot(),selected:KAGAnatomy.catheterized(),hist:JSON.stringify(HIST),seq:SEQ,ev:$$(".evt .ado").map(e=>e.value)}));
const network=[],failures=[];
async function fixture(browser,fn,file=candidate){
 const context=await browser.newContext({viewport:{width:1632,height:1100},reducedMotion:"reduce"});
 const p=await context.newPage();p.setDefaultTimeout(20000);
 p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",d=>d.accept());
 p.on("request",r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 try{
  await p.route(/^https?:/,r=>r.abort());
  await p.goto(pathToFileURL(path.resolve(file)).href,{timeout:45000});
  const cdp=await context.newCDPSession(p);
  await cdp.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
  await p.evaluate(()=>{window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();$("#stent").checked=true;upd()});
  return await fn(p);
 }finally{await context.close()}
}
async function form(p,r){
 await pick(p,"artery",r.artery);await pick(p,"origin",r.origin);
 if(r.ostium)await pick(p,"ostium",r.ostium);if(r.course)await pick(p,"course",r.course);
}
async function save(p){
 await menu(p).locator("button[type=submit]").click();
 await menu(p).waitFor({state:"hidden",timeout:2000}).catch(async e=>{throw Error((await menu(p).locator("#kag-anomaly-error").textContent())||e.message)});
}
async function record(p,...records){
 await picker(p).click();
 for(let i=0;i<records.length;i++){
  if(i)await menu(p).locator("[data-anomaly-add]").click();
  await form(p,records[i]);
 }
 await save(p);
}
async function guide(p,id,value){
 const e=p.locator("#"+id);await e.fill(value);await e.press("Tab");
}
async function ord(p,scalar){
 const e=p.locator(".srow .ent .eord");
 assert.equal(await e.count(),scalar.length);
 await e.evaluateAll((els,ns)=>{els.forEach((v,i)=>v.value=String(ns[i]));upd()},scalar);
}
async function event(p,t,target,key){
 await setEvent(p,t,target);
 if(key!=null)await p.evaluate(n=>{$$("#evts .evt .evo").at(-1).value=String(n);upd()},key);
}
async function clickAccess(p,exchange){
 await p.locator("#stline [data-stpop]").click();
 await p.locator(".stpp:visible [data-addev=ac]").click();
 await pane(p).waitFor();if(exchange)await pane(p).locator("[data-nk=adx][data-nv=r]").click();
}
async function saveAccess(p,name,model){
 const q=pane(p).locator("[data-nk=ado]").filter({hasText:new RegExp("^"+name+"$")});
 await q.click();
 if(model){await pane(p).locator("[data-nf=adc]").fill(model);await pane(p).locator("[data-nf=adc]").press("Tab")}
 await pane(p).locator("[data-evx]").click();
}
async function check(p,name){
 const r=await route(p);assert.deepEqual(r.js,[],name);
 assert(await clipBlocked(p),name);return r;
}
let passes=0;
async function test(browser,name,fn){
 if(process.env.ONLY&&!new RegExp(process.env.ONLY,"i").test(name))return;
 try{await fixture(browser,fn);console.log("PASS",++passes,name)}catch(e){failures.push({name,error:String(e.stack||e)});console.error("FAIL",name,e)}
}
async function main(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
  for(const [name,opts,target,entry,label] of [
   ["LCx from RCA",[ovR],"ov","в устье ПКА","ОВ"],
   ["separate LCx right sinus",[ov],"ov","в устье ОВ","ОВ"],
   ["common LCx/RCA",[ovCommon],"ov","в общее устье ПКА и ОВ","ОВ"],
   ["RCA left sinus",[rca],"pka","в устье ПКА","ПКА"],
   ["LM right sinus, LAD target",[lm],"pm","в устье ствола ЛКА","ПМЖВ"],
   ["LAD from RCA",[pmR],"pm","в устье ПКА","ПМЖВ"],
   ["LAD directly from right sinus",[pm],"pm","в устье ПМЖВ","ПМЖВ"],
   ["LCx from relocated RCA",[rca,ovR],"vtk","в устье ПКА","ВТК"]
  ])await test(b,name,async p=>{
   await record(p,...opts);await add(p,target);
   let text=await result(p);
   assert.match(text,/катетер 6F установлен/);assert.doesNotMatch(text,/EBU|JR 4,0|AL1/);
   await guide(p,"cat","AL3");text=await result(p);
   assert.deepEqual(guides(text),[entry],text);
   assert.ok(text.includes("катетер 6F AL3 установлен "+entry),text);
   assert.ok(text.includes('проводник 0,014" проведен в дистальный отдел')&&text.slice(text.indexOf("дистальный отдел")).slice(0,100).includes(label),text);
   assert.doesNotMatch(text,/второй проводник|третий проводник/);assert.equal((await check(p,name)).error,"");
  });
  await test(b,"KAG ostia: blank, parent not child, shared only once, real selection/Undo and RESET",async p=>{
   await p.locator("label:has(> #stent)").click();
   await picker(p).click();assert.equal(await pills(p).count(),0);
   await form(p,ovR);assert.deepEqual(await pills(p).allTextContents(),["Ствол ЛКА","ПКА"]);assert.equal(await pills(p).locator("[aria-pressed=true]").count(),0);
   await save(p);assert.match(await result(p,"o1"),/Выполнена коронарография\./);assert.doesNotMatch(await result(p,"o1"),/катетеризация/);
   const before=await route(p);
   await picker(p).click();await menu(p).getByRole("button",{name:"ПКА",exact:true}).click();
   await p.keyboard.press("Escape");assert.deepEqual(await route(p),before);
   await picker(p).click();await menu(p).getByRole("button",{name:"ПКА",exact:true}).click();await save(p);
   assert.equal((await route(p)).history,before.history+1);assert.match(await result(p,"o1"),/селективная катетеризация устья ПКА/);
   assert.doesNotMatch(await result(p,"o1"),/катетеризация[^.]*ОВ|последовательная/);
   await p.locator("#undo").click();assert.deepEqual((await route(p)).ostia,[]);
   await picker(p).click();await form(p,ovCommon);
   assert.deepEqual(await pills(p).allTextContents(),["Ствол ЛКА","Общее устье ПКА и ОВ"]);
   await menu(p).getByRole("button",{name:"Общее устье ПКА и ОВ",exact:true}).click();await save(p);
   assert.match(await result(p,"o1"),/катетеризация общего устья ПКА и ОВ/);
   assert.equal((await route(p)).ostia.length,1);
   await p.locator("label:has(> #stent)").click();await add(p,"ov");await p.locator("#clear-pci").click();await p.locator("#clear-pci").click();
   assert.equal((await route(p)).ostia.length,1);
   await picker(p).click();await pick(p,"ostium","separate");assert.equal(await pills(p).locator("[aria-pressed=true]").count(),0);
   await save(p);assert.deepEqual((await route(p)).ostia,[]);await p.locator("#undo").click();assert.equal((await route(p)).ostia.length,1);
   await p.locator("#rst").click();await p.locator("#rst").click();assert.deepEqual((await route(p)).ostia,[]);
  });
  await test(b,"KAG actual compact pills, independent same-sinus and personalized titles, 8 layouts",async p=>{
   await p.locator("label:has(> #stent)").click();
   await p.evaluate(()=>{ANSET({ov:1});upd()});await record(p,ov);
   for(const width of [1366,1920])for(const zoom of [1,1.5])for(const theme of ["light","dark"]){
    await p.setViewportSize({width,height:width===1366?768:1080});
    await p.evaluate(({theme,zoom})=>{document.documentElement.dataset.theme=theme;window.ZM=zoom;document.documentElement.style.setProperty("--zm",String(zoom));fit()},{theme,zoom});
    await picker(p).click();
    assert.deepEqual(await pills(p).allTextContents(),["Ствол ЛКА","ОА","ПКА"]);
    const z=await menu(p).boundingBox();assert.ok(z.x>=0&&z.y>=0&&z.x+z.width<=width+1&&z.y+z.height<=(width===1366?768:1080)+1,JSON.stringify(z));
    await menu(p).getByRole("group",{name:"Катетеризированные устья:"}).getByRole("button",{name:"ОА",exact:true}).click();
    if(width===1366)await p.screenshot({path:path.join(out,`ostia-${zoom}-${theme}.png`)});
    await p.keyboard.press("Escape");await menu(p).waitFor({state:"hidden"});
   }
   await picker(p).click();await menu(p).getByRole("group",{name:"Катетеризированные устья:"}).getByRole("button",{name:"ОА",exact:true}).click();
   await menu(p).getByRole("button",{name:"ПКА",exact:true}).click();await save(p);
   assert.match(await result(p,"o1"),/катетеризация устья ОА и устья ПКА/);
  });
  for(const [label,opts] of [["from RCA",ovR],["shared",ovCommon]])await test(b,"same physical ostium preserved across basins: "+label,async p=>{
   await record(p,opts);await add(p,"ov");await add(p,"pka");await add(p,"vtk");
   await ord(p,[10,30,20]);await ready(p);await guide(p,"cat","AL3");
   const t=await result(p);assert.equal(guides(t).length,1,t);
   assert.doesNotMatch(t,/третий проводник|второй проводник/);assert.match(t,/ОВ/);assert.match(t,/ВТК/);assert.match(t,/ПКА/);
   assert(await p.locator("#wireDual").isVisible());assert(!(await p.locator("#c2lb").isVisible()));
   assert.equal(await p.locator("#wirePref").inputValue(),"1");assert.equal(await p.locator("#wirePrefR").inputValue(),"1");
   assert.equal((await check(p,label)).error,"");
  });
  await test(b,"different ostia in same sinus: OВ→ПКА→ОВ, actual guide reuse, no spurious repeated wire",async p=>{
   await record(p,ov);await add(p,"ov");await add(p,"vtk");await add(p,"pka");await ord(p,[10,30,20]);await ready(p);
   await guide(p,"cat","AL3");await guide(p,"cat2","JR 3,5");
   const t=await result(p);assert.deepEqual(guides(t),["в устье ОВ","в устье ПКА","в устье ОВ"],t);
   assert.deepEqual(positions(t,/AL3/g).length,2);assert.equal(positions(t,/JR 3,5/g).length,1);
   assert.doesNotMatch(t,/повторно проведен в дистальный отдел/);assert.equal((await check(p,"return")).error,"");
  });
  await test(b,"chosen legitimate three wires in RCA retained; anomalous L vessel not a third",async p=>{
   await record(p,ovR);for(const k of ["zmzhv","zbv","zbv2","ov"])await add(p,k);
   await ord(p,[50,40,43,41]);await ready(p);const left=p.locator('.wire-basin[data-basin=L]'),right=p.locator('.wire-basin[data-basin=R]');
   assert.equal(await left.getAttribute("data-limit"),"2");assert.equal(await right.getAttribute("data-limit"),"3");
   await right.locator('[data-wire="3"]').click();await ready(p);
   const t=await result(p);assert.equal(positions(t,/третий проводник/g).length,1);assert.equal(guides(t).length,1,t);
   assert.equal(await p.locator("#wirePref").inputValue(),"1");
   assert.equal(await p.locator("#wirePrefR").inputValue(),"3");assert.equal((await check(p,"three")).error,"");
  });
  await test(b,"FFR and RotaWire via actual RCA entry and same-entry transitions",async p=>{
   await record(p,ovR);await add(p,"ov");await add(p,"pka");await ord(p,[10,30]);
   await physiology(p,"ov","fr");await event(p,"ra","ov",5);await guide(p,"cat","AL3");
   const t=await result(p);assert.deepEqual(guides(t),["в устье ПКА"],t);
   assert.match(t,/(измерения давления|проводник для измерения давления)/i);assert.match(t,/RotaWire/);
   assert.match(t,/RotaWire[^.]*дистальный отдел[^.]*ОВ/);assert.equal((await check(p,"FFR")).error,"");
  });
  await test(b,"LM standalone / RotaWire use remaining attached branch, no detached target",async p=>{
   await record(p,pm);await add(p,"tr");await p.locator(".srow[data-k=tr] .ent .tr1").evaluate(e=>{if(e.checked)e.click()});await event(p,"ra","tr",1);
   const t=await result(p);assert.deepEqual(guides(t),["в устье ствола ЛКА"],t);
   assert.match(t,/RotaWire[^.]*дистальный отдел[^.]*ОВ/);assert.doesNotMatch(t,/дистальный отдел[^.]*ПМЖВ/);assert.equal((await check(p,"stem rotor")).error,"");
  });
  await test(b,"sheath exchange: explicit independent ostium, manual guide, no re-catheterization",async p=>{
   await record(p,ov);await add(p,"pka");await add(p,"ov");await ord(p,[30,10]);
   await clickAccess(p,true);
   assert.match(await pane(p).innerText(),/Укажите фактически катетеризированное устье/);
   assert.equal((await route(p)).error,"Укажите фактически катетеризированное устье в событии доступа ЧКВ.");
   assert.equal(await result(p),"");await saveAccess(p,"ОВ","EBU 3,5");
   await p.evaluate(()=>{$("#evts .evt[data-t=ac] .evo").value="20";upd()});
   const t=await result(p);assert.deepEqual(guides(t),["в устье ПКА","в устье ОВ"],t);
   assert.match(t,/замена интродьюсера[^.]+на 7F\. Проводниковый катетер 7F EBU 3,5 установлен в устье ОВ/i);
   assert.equal((await check(p,"exchange")).error,"");
   const before=await state(p);await picker(p).click();await pick(p,"ostium","common");await menu(p).locator("button[type=submit]").click();
   assert.match(await menu(p).locator("#kag-anomaly-error").innerText(),/Меняется устье, выбранное для доступа ЧКВ/);
   assert.deepEqual(await state(p),before);
  });
  await test(b,"additional access: common ostium and explicit model, no disjoint duplicate",async p=>{
   await record(p,ovCommon);await add(p,"ov");await add(p,"pka");await ord(p,[10,30]);await clickAccess(p,false);
   await saveAccess(p,"Общее устье ПКА и ОВ","AL1");await p.evaluate(()=>{$("#evts .evt[data-t=ac] .evo").value="1";upd()});
   const t=await result(p);assert.deepEqual(guides(t),["в общее устье ПКА и ОВ"],t);
   assert.match(t,/Проводниковый катетер 6F AL1 установлен в общее устье ПКА и ОВ/);assert.equal((await check(p,"access common")).error,"");
  });
  await test(b,"bilateral access: explicitly observed graft collaterals, no automatic assertion",async p=>{
   await record(p,rca);
   await p.evaluate(()=>{confirmGraftTargets(["pm"]);upd()});
   await add(p,"g_pm");await recan(p,"pka");
   await clickAccess(p,false);
   await pane(p).locator('[data-nk="adm"][data-nv="b"]').click();
   await pane(p).locator('[data-nk="ado"][data-nv="Gpm"]').click();
   const coll=pane(p).locator('[data-nf="adl"]');
   assert(!await coll.isChecked());
   await pane(p).locator("[data-evx]").click();
   assert.doesNotMatch(await result(p),/Дистальное русло ПКА заполняется по коллатералям из/);
   await p.locator('#stline .mb.ev[data-seq^="v-x"]').first().click();
   await pane(p).locator('label:has([data-nf="adl"])').click();
   await pane(p).locator("[data-evx]").click();
   const t=await result(p);assert.match(t,/Дистальное русло (?:ПКА|правой коронарной артерии \(ПКА\)) заполняется по коллатералям из .*?(?:МКШ|шунта)/i);
   assert.match(t,/в устье .*?(?:МКШ|шунта)/i);assert.equal((await check(p,"bilateral graft")).error,"");
  });
  await test(b,"unknown ostium and independent but incompatible crossover do not invent PCI text",async p=>{
   await record(p,{...ov,ostium:""});await add(p,"ov");assert.equal(await result(p),"");assert.match((await check(p,"unresolved")).error,/Уточните устье/);
   await picker(p).click();await pick(p,"ostium","separate");await save(p);assert.deepEqual(guides(await result(p)),["в устье ОВ"]);
   await add(p,"tr","ov");assert.equal(await result(p),"");assert.match((await check(p,"invalid crossover")).error,/сосудистый маршрут/);
  });
  await test(b,"CTO attempt and repeat aspiration are retained on physical anomalous LCx",async p=>{
   await record(p,ovR);await recan(p,"ov");await event(p,"ta","ov");await guide(p,"cat","AL3");
   const t=await result(p);assert.deepEqual(guides(t),["в устье ПКА"],t);assert.match(t,/Попытки провести проводники/);assert.match(t,/тромбаспирац/i);
   assert.equal((await check(p,"CTO")).error,"");
  });
  await test(b,"sequential control route isolates local ordinary bifurcation with detached unrelated branch",async p=>{
   await record(p,ovR);assert(await group(p,"pm","dv","cul"));await add(p,"ov");
   const t=await result(p);assert.deepEqual(guides(t),["в устье ствола ЛКА","в устье ПКА"],t);
   assert.match(t,/второй проводник/);assert.doesNotMatch(t,/третий проводник/);
   assert.equal((await check(p,"local bif")).error,"");
  });
  for(const mode of ["normal","short","legacy-separate"])await test(b,"ordinary six populated outputs / actual native PCI clipboard: "+mode,async p=>{
   async function prepare(q){
    if(mode==="short")await q.evaluate(()=>{$(".lm-short").checked=true;upd()});
    if(mode==="legacy-separate")await switchOstia(q);
    await add(q,"ov");await add(q,"pka");await guide(q,"cat","AL3");await physiology(q,"ov","fr");
    await event(q,"ra","ov");await ready(q);
    assert.deepEqual(await q.evaluate(()=>window.ERRS),[]);
    const z=await outputs(q);assert.ok(z[1].length>300);assert.equal(await realCopy(q),z[1]);return z;
   }
   const expected=await fixture(b,prepare,base);
   assert.deepEqual(await prepare(p),expected);
  });
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  assert.equal(failures.length,0,failures.map(x=>x.name).join("; "));
  console.log("Total",passes,"verified scenario groups; 0 JS errors, 0 HTTP");
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
