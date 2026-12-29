// Real Chromium acceptance for the isolated descriptive anomaly UI.
// KAG and BASE name the 03.2 candidate and its two-parent baseline; QA_OUT is separate.
const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const file=process.env.KAG,base=process.env.BASE,out=process.env.QA_OUT;
if(!file||!base||!out)throw Error("KAG, BASE and QA_OUT are required");
fs.mkdirSync(out,{recursive:true});
const browserPromise=chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
const fields=["o1","o2","o3","o4","o5","o6"],errors=[],network=[];
const setMode=(p,mode)=>p.evaluate(m=>setTab(m),mode);
const get=(p,id)=>p.locator("#"+id).inputValue();
const changes=p=>p.evaluate(()=>({records:KAGAnatomy.snapshot(),history:HIST.length,revision:CASE_REV}));
const toggle=p=>p.locator("#kag-anomaly-toggle");
const menu=p=>p.locator("#kag-anomaly-editor");
const open=async p=>{await toggle(p).click();await menu(p).waitFor()};
const field=(p,k)=>menu(p).locator("[name="+k+"]");
const pick=(p,k,v)=>field(p,k).selectOption(v);
const save=async p=>{await menu(p).locator("[type=submit]").click();await menu(p).waitFor({state:"hidden"})};
const reject=async(p,re)=>{await menu(p).locator("[type=submit]").click();assert.match(await menu(p).getByRole("alert").innerText(),re);assert(await menu(p).isVisible())};
const form=async(p,r)=>{
 await pick(p,"artery",r.artery);await pick(p,"origin",r.origin);
 if(r.ostium)await pick(p,"ostium",r.ostium);if(r.course)await pick(p,"course",r.course);
 if(r.heightMm)await field(p,"heightMm").fill(r.heightMm);
};
const fixture=async(b,f)=>{
 const c=await b.newContext({viewport:{width:1920,height:1080},reducedMotion:"reduce"});
 const p=await c.newPage();p.setDefaultTimeout(7500);
 p.on("pageerror",e=>errors.push(String(e)));p.on("request",r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 p.on("dialog",e=>e.accept());await p.route(/^https?:/,r=>r.abort());
 const dev=await c.newCDPSession(p);await dev.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 p.reset=async()=>{await p.goto(pathToFileURL(path.resolve(f)).href);await p.evaluate(()=>{
  window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;
  RESET();delete $("#cl").dataset.t;defCol();upd();
 });await p.locator("#dom").waitFor();};
 await p.reset();return p;
};
const rv={artery:"ov",origin:"right-sinus",ostium:"separate"};
const ov="ОВ отходит отдельным устьем от правого синуса Вальсальвы.";
const concl="Аномальное отхождение ОВ от правого синуса Вальсальвы отдельным устьем.";
async function clipboardInput(p,value){
 await p.evaluate(v=>{const t=document.createElement("textarea");t.id="synthetic-paste-target";t.value=v;t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus();t.select()},value);
 await p.keyboard.press(value?"Control+c":"Control+v");
 return p.evaluate(()=>{const t=$("#synthetic-paste-target"),value=t.value;t.remove();return value});
}
const nativeClip=p=>clipboardInput(p,"");
const pasteSentinel=p=>clipboardInput(p,"SYNTHETIC_CLIPBOARD_UNCHANGED");
const outputs=p=>p.evaluate(ids=>Object.fromEntries(ids.map(id=>[id,document.getElementById(id).value])),fields);
async function run(){
 const b=await browserPromise;
 try{
  const p=await fixture(b,file),prior=await fixture(b,base);
  for(const s of [prior,p])await s.evaluate(()=>{
   row("ov").classList.remove("hid");$$( ".v",row("ov"))[1].value="75";
   row("pka").classList.remove("hid");$$( ".v",row("pka"))[2].value="70";upd();
  });
  const a=await outputs(p),old=await outputs(prior);assert.deepEqual(a,old);
  for(const s of [prior,p]){
   await setMode(s,"out");await s.locator("[data-c=o1]").click();await s.locator("[data-c=o1]").filter({hasText:"Скопировано"}).waitFor();assert.equal(await nativeClip(s),a.o1);
  }
  await prior.context().close();await setMode(p,"in");
  assert.equal(await toggle(p).getAttribute("title"),"Аномалии коронарных артерий");
  const initial=await changes(p);await open(p);
  assert.equal(await toggle(p).getAttribute("aria-expanded"),"true");
  assert(!await menu(p).getByText(/КТ|подтвержден|источник/i).count());
  await form(p,rv);assert.equal(await field(p,"course").inputValue(),"");assert(!await menu(p).getByRole("alert").isVisible());
  await p.keyboard.press("Escape");await menu(p).waitFor({state:"hidden"});assert.deepEqual(await changes(p),initial);
  await open(p);await form(p,rv);await save(p);
  assert((await toggle(p).getAttribute("class")).includes("anomaly-saved"));
  assert.equal((await changes(p)).history,initial.history+1);assert.equal((await changes(p)).records[0].course,"");
  const q=await outputs(p);assert(q.o1.includes(ov));assert(q.o3.includes(concl));
  assert(q.o1.indexOf("Тип коронарного кровоснабжения:")<q.o1.indexOf(ov));
  assert(q.o1.indexOf(ov)<q.o1.indexOf("ЛЕВАЯ КОРОНАРНАЯ СИСТЕМА:"));
  assert.match(q.o1,/75%/);assert.match(q.o1,/70%/);assert.match(q.o3,/75%/);assert.match(q.o3,/70%/);
  assert(!q.o1.includes("Выполнена селективная"));assert(!q.o1.includes("Предположительно"));assert(!q.o3.includes("предположительно"));
  assert.deepEqual(await p.evaluate(ids=>ids.map(id=>$("[data-c="+id+"]").disabled),fields),fields.map(()=>true));
  assert.match(await p.locator("#occ-copy-o1").textContent(),/Предпросмотр.*копирование недоступно/);
  await setMode(p,"out");await pasteSentinel(p);await p.locator("#o1").focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+c");assert.equal(await nativeClip(p),"SYNTHETIC_CLIPBOARD_UNCHANGED");
  await p.locator("#o1").focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+x");assert.equal(await nativeClip(p),"SYNTHETIC_CLIPBOARD_UNCHANGED");assert.equal(await get(p,"o1"),q.o1);
  await p.evaluate(()=>{let writes=0;const api=navigator.clipboard,w=api.writeText.bind(api),e=document.execCommand.bind(document);api.writeText=(...args)=>{writes++;return w(...args)};document.execCommand=(...args)=>{writes++;return e(...args)};for(const b of $$("[data-c]"))copyOutput(b,true);window.__copyWrites=writes});
  assert.equal(await p.evaluate(()=>window.__copyWrites),0);
  const own=await p.evaluate(()=>{
   const x=GEN.o1.indexOf("отходит отдельным устьем");return OwnText.add("o1",x,"Примечание для теста.");
  });assert(own);
  const ownBefore=await p.evaluate(()=>OwnText.list("o1"));assert.equal(ownBefore[0].anchor.key,"anomaly:ov");assert.equal(ownBefore[0].status,"placed");
  await p.evaluate(()=>window.OwnTextUI?.queue());
  const text=p.locator("[data-own-content=o1]");await text.waitFor();await text.focus();await p.evaluate(()=>{const s=getSelection(),r=new Range();r.selectNodeContents($("[data-own-content=o1]"));s.removeAllRanges();s.addRange(r)});await p.keyboard.press("Control+c");assert.equal(await nativeClip(p),"SYNTHETIC_CLIPBOARD_UNCHANGED");
  await p.evaluate(()=>getSelection().removeAllRanges());await setMode(p,"in");const hist0=(await changes(p)).history;await open(p);await pick(p,"course","retroaortic");await save(p);assert.equal((await changes(p)).history,hist0+1);
  const k=await outputs(p);
  assert(k.o1.includes(ov+" Предположительно, ход ОВ ретроаортальный."));
  assert(k.o3.includes(concl.slice(0,-1)+", предположительно с ретроаортальным ходом."));
  assert.equal((await p.evaluate(()=>OwnText.list("o1")))[0].status,"placed");
  await open(p);await menu(p).locator("[data-anomaly-add]").click();await form(p,{artery:"pka",origin:"left-sinus"});await save(p);
  assert((await get(p,"o1")).includes("ПКА отходит от левого синуса Вальсальвы."));assert((await get(p,"o3")).includes("Аномальное отхождение ПКА от левого синуса Вальсальвы."));
  await open(p);await menu(p).locator("[data-anomaly-edit='0']").click();assert.equal(await field(p,"course").inputValue(),"retroaortic");
  await menu(p).locator("[data-anomaly-remove='1']").click();const beforeRemove=(await changes(p)).history;await save(p);assert.equal((await changes(p)).records.length,1);assert.equal((await changes(p)).history,beforeRemove+1);
  await p.locator("#undo").click();assert.equal((await changes(p)).records.length,2);
  await open(p);await menu(p).locator("[data-anomaly-add]").click();await form(p,{artery:"pka",origin:"high-takeoff"});const unchanged=await changes(p);
  await reject(p,/уже задано отхождение/);assert.deepEqual(await changes(p),unchanged);
  await menu(p).getByRole("button",{name:"Отмена",exact:true}).click();
  await p.locator("label:has(> #stent)").click();await p.locator("#clear-pci").click();await p.locator("#clear-pci").click();assert(!(await p.locator("#stent").isChecked()));assert.equal((await changes(p)).records.length,2);
  await p.locator("#rst").click();await p.locator("#rst").click();assert.equal((await changes(p)).records.length,0);
  console.log("PASS real controls: save, course optional, notes/anchors, repeated rows, add/edit/delete/Undo/RESET, duplicate rejected atomically, raw/structured/native Copy/Cut blocked, all six baseline outputs and native copy match");
  const examples=[
   [{artery:"ov",origin:"coronary"},"ОВ отходит от проксимального отдела ПКА.","Аномальное отхождение ОВ от проксимального отдела ПКА."],
   [{artery:"ov",origin:"right-sinus",ostium:"common"},"ОВ и ПКА отходят общим устьем от правого синуса Вальсальвы.","Аномальное отхождение ОВ общим устьем с ПКА от правого синуса Вальсальвы."],
   [{artery:"pka",origin:"left-sinus",ostium:"common"},"ПКА и ствол ЛКА отходят общим устьем от левого синуса Вальсальвы.","Аномальное отхождение ПКА общим устьем со стволом ЛКА от левого синуса Вальсальвы."],
   [{artery:"pm",origin:"right-sinus",ostium:"separate"},"ПМЖВ отходит отдельным устьем от правого синуса Вальсальвы.","Аномальное отхождение ПМЖВ от правого синуса Вальсальвы отдельным устьем."],
   [{artery:"tr",origin:"right-sinus"},"Ствол ЛКА отходит от правого синуса Вальсальвы.","Аномальное отхождение ствола ЛКА от правого синуса Вальсальвы."],
   [{artery:"pm",origin:"coronary"},"ПМЖВ отходит от ПКА.","Аномальное отхождение ПМЖВ от ПКА."],
   [{artery:"pka",origin:"high-takeoff"},"Отмечается высокое отхождение ПКА.","Высокое отхождение ПКА."],
   [{artery:"pka",origin:"ascending-aorta",heightMm:"8,5"},"ПКА отходит от восходящей аорты на 8,5 мм выше синотубулярного соединения.","Аномальное отхождение ПКА от восходящей аорты на 8,5 мм выше синотубулярного соединения."]
  ];
  for(const [record,protocol,result] of examples){
   await p.reset();await open(p);await form(p,record);await save(p);
   assert((await get(p,"o1")).includes(protocol),protocol);assert((await get(p,"o3")).includes(result),result);
  }
  await p.reset();await p.evaluate(()=>{ANSET({ov:1,pm:2});upd()});await open(p);await form(p,{...rv,course:"retroaortic"});
  assert.equal(await field(p,"artery").locator(":checked").textContent(),"ОА");await save(p);
  assert((await get(p,"o1")).includes("ОА отходит отдельным устьем от правого синуса Вальсальвы. Предположительно, ход ОА ретроаортальный."));
  assert((await get(p,"o3")).includes("Аномальное отхождение ОА от правого синуса Вальсальвы отдельным устьем"));
  await p.reset();await open(p);await form(p,{artery:"pka",origin:"ascending-aorta",heightMm:"0"});
  await reject(p,/положительным числом/);await field(p,"heightMm").fill("");await save(p);
  assert((await get(p,"o1")).includes("ПКА отходит от восходящей аорты."));assert(!(await get(p,"o1")).includes("синотубулярного"));
  for(const [code,adj,inst] of [["interarterial","межартериальный","межартериальным"],["prepulmonic","препульмональный","препульмональным"],["transseptal","транссептальный","транссептальным"]]){
   await p.reset();await open(p);await form(p,{...rv,course:code});await save(p);
   assert((await get(p,"o1")).includes("Предположительно, ход ОВ "+adj+"."));assert((await get(p,"o3")).includes("предположительно с "+inst+" ходом."));
  }
  await p.reset();await open(p);await form(p,rv);await menu(p).locator("[data-anomaly-add]").click();await form(p,{artery:"pm",origin:"coronary"});await save(p);
  assert(!(await get(p,"o1")).includes("Ствол ЛКА:"));assert(!/поражения не выявлено/i.test(await get(p,"o1")));assert(!(await get(p,"o1")).includes("ПМЖВ и ОВ отходят от аорты отдельными устьями."));
  await p.reset();await p.evaluate(()=>{$(".lm-separate",row("tr")).checked=true;upd()});
  const nativeSeparate=await get(p,"o1");assert(nativeSeparate.includes("ПМЖВ и ОВ отходят от аорты отдельными устьями."));
  await open(p);await form(p,rv);const st=await changes(p);await reject(p,/Отдельными устьями/);assert.deepEqual(await changes(p),st);
  await p.reset();await open(p);await form(p,rv);await save(p);await open(p);await menu(p).locator("[data-anomaly-remove='0']").click();await save(p);
  assert.equal((await changes(p)).records.length,0);assert(!(await p.locator("[data-c=o1]").isDisabled()));
  await p.locator("#undo").click();assert.equal((await changes(p)).records.length,1);assert(await p.locator("[data-c=o1]").isDisabled());
  console.log("PASS approved origin text families, four tentative courses, no inferred measurement/ostium, unresolved LM, native separate-ostia conflict");
  await p.reset();await setMode(p,"out");await p.locator("[data-c=o1]").click();await p.locator("[data-c=o1]").filter({hasText:"Скопировано"}).waitFor();
  await setMode(p,"in");await open(p);await form(p,rv);await save(p);assert(!(await p.locator("[data-c=o1]").getAttribute("class")).includes("cpd"));
  await setMode(p,"out");await p.locator("#o1").fill("Локальная правка синтетического протокола.");
  await setMode(p,"in");await open(p);await pick(p,"course","retroaortic");await save(p);
  assert.equal(await get(p,"o1"),"Локальная правка синтетического протокола.");assert(await p.locator("[data-c=o1]").isDisabled());
  await p.reset();await open(p);await form(p,rv);await save(p);
  await p.locator("#km-toggle").click();await p.locator("[data-kmode=one]").click();assert(await p.locator("#st2").isChecked());
  await setMode(p,"out");assert(await p.locator("[data-c=o2]").isDisabled());
  console.log("PASS manual textarea lock and baseline stale-copy indication cleared on staged blocking, including shared combined Copy gate");
  await p.reset();
  for(const [w,h] of [[1920,1080],[1366,768]])for(const z of [1,1.1,1.25,1.5])for(const theme of ["light","dark"]){
   await p.setViewportSize({width:w,height:h});
   await p.evaluate(({w,z,theme})=>{const d=document.documentElement;d.dataset.theme=theme;window.ZM=z;
    d.style.setProperty("--zm",String(z));d.style.setProperty("--pi",Math.max(16,Math.floor((w-1600*z)/2))+"px");fit();},{w,z,theme});
   const name=[w,z,theme].join("-");
   if((w===1920&&z===1&&theme==="light")||w===1366&&z===1.5)await p.screenshot({path:path.join(out,"collapsed-"+name+".png")});
   await open(p);await form(p,rv);
   const geometry=await menu(p).evaluate(x=>{
    const f=x.getBoundingClientRect(),d=$("#dom").getBoundingClientRect();return {left:f.left,right:f.right,top:f.top,bottom:f.bottom,w:innerWidth,h:innerHeight,originRight:d.right,originBottom:d.bottom,scroll:x.scrollWidth,client:x.clientWidth};
   });
   assert(geometry.left>=7.5&&geometry.top>=7.5&&geometry.right<=w-7.5&&geometry.bottom<=h-7.5,name+JSON.stringify(geometry));
   assert(geometry.scroll<=geometry.client+1,name+" horizontal overflow");
   await p.screenshot({path:path.join(out,"expanded-"+name+".png")});await p.keyboard.press("Escape");await menu(p).waitFor({state:"hidden"});
   console.log("PASS Chromium geometry",name,JSON.stringify(geometry));
  }
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);console.log("PASS zero page errors and zero external HTTP requests");
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
