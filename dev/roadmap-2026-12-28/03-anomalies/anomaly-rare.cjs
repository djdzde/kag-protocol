const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const file=process.env.KAG,base=process.env.BASE,out=process.env.QA_OUT;
if(!file||!base||!out)throw Error("KAG, BASE, QA_OUT required");
fs.mkdirSync(out,{recursive:true});
const errors=[],requests=[],passes=[],failed=[],proof={};
const mode=(p,s)=>p.evaluate(s=>setTab(s),s),menu=p=>p.locator("#kag-anomaly-editor"),picker=p=>p.locator("#kag-anomaly-toggle");
const open=async p=>{await picker(p).click();await menu(p).waitFor()};
const form=async(p,x)=>{
 for(const [key,value] of Object.entries(x)){
  if(key==="branches"){for(const k of value)await menu(p).locator(`[data-single-branch=${k}]`).click();continue}
  await menu(p).locator(`[name=${key}]`).selectOption(value);
 }
};
const save=async p=>{
 await menu(p).locator("button[type=submit]").click();
 await menu(p).waitFor({state:"hidden",timeout:3500}).catch(async e=>{throw Error((await menu(p).getByRole("alert").textContent())||e.message)});
};
const record=async(p,x)=>{await open(p);await form(p,x);await save(p)};
const cancel=async p=>{await p.keyboard.press("Escape");await menu(p).waitFor({state:"hidden"})};
const reject=async(p,rx)=>{
 const before=await state(p);await menu(p).locator("[type=submit]").click();assert.match(await menu(p).getByRole("alert").innerText(),rx);assert.deepEqual(await state(p),before);await cancel(p)
};
const state=p=>p.evaluate(()=>({records:KAGAnatomy.snapshot(),h:HIST.length,revision:CASE_REV,
 entries:$$(".srow .ent").map(e=>[e.dataset.seq,$(".ez",e).value]),texts:[1,2,3,4,5,6].map(i=>GEN["o"+i])}));
const graph=p=>p.evaluate(()=>({only:KAGAnatomy.descriptiveOnly(),records:KAGAnatomy.snapshot(),ostia:KAGAnatomy.ostia(),tr:KAGAnatomy.live().arteries.tr,keys:Object.fromEntries(["tr","pm","ov","pka"].map(k=>[k,procedureEntry(procedureSystem(k))]))}));
const text=(p,i)=>p.locator("#o"+i).inputValue();
const outputs=p=>p.evaluate(()=>[1,2,3,4,5,6].map(i=>$("#o"+i).value));
const shot=(p,name)=>p.screenshot({path:path.join(out,name+".png"),animations:"disabled"});
async function nativeClip(p,value="",paste=false){
 await p.bringToFront();
 await p.evaluate(v=>{getSelection()?.removeAllRanges();const t=document.createElement("textarea");t.id="synthetic-rare-clip";t.value=v;t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus();t.select()},value);
 await p.keyboard.press(paste?"Control+v":"Control+c");
 return p.evaluate(()=>{const t=document.getElementById("synthetic-rare-clip"),v=t.value;t.remove();return v});
}
async function fixture(browser,html){
 const ctx=await browser.newContext({viewport:{width:1600,height:1000},reducedMotion:"reduce"});
 const p=await ctx.newPage();p.setDefaultTimeout(7500);
 p.on("pageerror",e=>errors.push(String(e)));p.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
 p.on("dialog",e=>e.accept());await p.route(/^https?:/,r=>r.abort());
 const dev=await ctx.newCDPSession(p);await dev.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 p.reset=async()=>{await p.goto(pathToFileURL(path.resolve(html)).href);await p.evaluate(()=>{
  window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;
  RESET();delete $("#cl").dataset.t;defCol();upd();
 });await p.locator("#dom").waitFor();};
 await p.reset();return p;
}
async function group(name,fn){if(process.env.ONLY&&!new RegExp(process.env.ONLY,"i").test(name))return;
 try{await fn();passes.push(name);console.log("PASS",name)}catch(e){failed.push([name,String(e)]);console.error("FAIL",name,e)}
}
const rare={artery:"tr",origin:"pulmonary-trunk"},single={artery:"single",origin:"right-sinus"},common={artery:"ov",origin:"right-sinus",ostium:"separate"};
const cases=[
 ["tr","pulmonary-trunk","Ствол ЛКА","ствола ЛКА","лёгочного ствола"],
 ["pm","pulmonary-trunk","ПМЖВ","ПМЖВ","лёгочного ствола"],
 ["ov","pulmonary-trunk","ОВ","ОВ","лёгочного ствола"],
 ["pka","pulmonary-trunk","ПКА","ПКА","лёгочного ствола"],
 ["pka","rare-pm","ПКА","ПКА","ПМЖВ"],
 ["pka","rare-ov","ПКА","ПКА","ОВ"],
 ["tr","rare-pka","Ствол ЛКА","ствола ЛКА","ПКА"]
];
const clinicalNegative=/Предположительно|предположительно|ретроградн|коллатерал|сброс крови|агенез|стенотического поражения[^.]*не выявлено|Выполнена селективная катетеризация/i;
const sent="SYNTHETIC_CLIPBOARD_UNCHANGED";
const stageGuard=p=>p.evaluate(()=>[1,2,3,4,5,6].every(i=>$('[data-c=o'+i+']').disabled));
const seedClipboard=async p=>{
 for(let i=0;i<3;i++){await nativeClip(p,sent);if(await nativeClip(p,"",true)===sent)return;await p.waitForTimeout(100)}
 assert.fail("Could not initialize external clipboard sentinel");
};
const checkNative=async(p,sel)=>{
 await seedClipboard(p);const field=p.locator(sel);await field.focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+c");assert.equal(await nativeClip(p,"",true),sent);
 await field.focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+x");assert.equal(await nativeClip(p,"",true),sent);
};
const addStent=async(p,k)=>{
 // Exercise the product's actual card activation/placement, not fictitious sequence state.
 const row=p.locator('#arts .row[data-k='+k+']'),target=row.locator('[data-pd="1"]');await row.hover();if(!await target.isVisible())await row.locator(".sti").click();
 await target.click();
 const e=p.locator('.srow[data-k='+k+'] .ent').last();await e.locator(".ez").fill("3028");await e.locator(".ez").press("Tab");return e;
};
const zoom=async(p,w,h,z,theme)=>{
 await p.setViewportSize({width:w,height:h});
 await p.evaluate(({w,z,theme})=>{const d=document.documentElement;d.dataset.theme=theme;window.ZM=z;
  d.style.setProperty("--zm",String(z));d.style.setProperty("--pi",Math.max(16,Math.floor((w-1600*z)/2))+"px");fit();},{w,z,theme});
};
const assertNoRequest=()=>{assert.deepEqual(errors,[]);assert.deepEqual(requests,[])};
function futureEligibility({field,mode="separate",rare,diagnosticComplete=true,validatedPCI=false,otherGuard=false}){
 // Review fixture only. No application import, no gate plumbing, no writes.
 if(otherGuard)return false;
 const diagnostic=field==="o1"||field==="o3";
 if(diagnostic)return diagnosticComplete;
 if(rare)return false;
 if(field==="o2"&&mode==="combined"&&!diagnosticComplete)return false;
 return validatedPCI;
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 const p=await fixture(b,file);
 try{
 for(const [k,origin,n,g,from] of cases){
  await group("rare exact "+k+"/"+origin,async()=>{
   await p.reset();await open(p);await form(p,{artery:k,origin});assert(await menu(p).locator(".kag-rare-note").isVisible());
   assert.equal(await menu(p).locator("[name=course]").inputValue(),"");assert(await menu(p).locator("[name=ostium]").isDisabled());
   await save(p);const o=await outputs(p),a=await graph(p);
   assert(o[0].includes(n+" отходит от "+from+"."));assert(o[2].includes("Аномальное отхождение "+g+" от "+from+"."));
   assert.doesNotMatch(o[0]+o[2],clinicalNegative);assert(a.only);assert.equal(a.keys[k],"");assert(await stageGuard(p));
   assert(await p.locator("#synauto").isDisabled());
   const orig=a.records[0];await open(p);assert.equal(await menu(p).locator("[name=origin]").inputValue(),origin);
   await form(p,{course:"prepulmonic"});await save(p);assert((await text(p,1)).includes("Предположительно, ход "+g+" препульмональный."));assert((await text(p,3)).includes(", предположительно с препульмональным ходом."));
   assert.deepEqual((await graph(p)).records[0],{...orig,course:"prepulmonic"});proof[k+"/"+origin]=o.slice(0,3);
  });
 }
 await group("single factual branches, empty branches and independent history",async()=>{
  for(const [origin,branches,needle] of [["right-sinus",[],"от правого синуса Вальсальвы."],["left-sinus",["pm","ov","pka"],"от левого синуса Вальсальвы, формируя ПМЖВ, ОВ и ПКА."],["right-sinus",["tr","pka"],"от правого синуса Вальсальвы, формируя ствол ЛКА и ПКА."]]){
   await p.reset();const init=await state(p);await open(p);await form(p,{...single,origin,branches});
   assert(await menu(p).locator("[name=ostium]").isHidden());assert(await menu(p).locator("[data-anomaly-add]").isDisabled());
   assert(await menu(p).locator(".kag-catheterized:not(.kag-single-branches,.kag-rare-note)").isHidden());
   await save(p);const a=await graph(p),v=await text(p,1),c=await text(p,3);
   assert(v.includes("Единая коронарная артерия отходит "+needle));assert.match(c,/Единая коронарная артерия с отхождением от (левого|правого) синуса Вальсальвы/);
   assert.deepEqual(a.records[0].branches,branches);assert.deepEqual(a.ostia,[]);assert.equal(a.tr.ostium,null);
   assert(!v.includes("Ствол ЛКА:"));assert.doesNotMatch(v+c,clinicalNegative);assert.equal((await state(p)).h,init.h+1);
   await p.locator("#undo").click();assert.deepEqual((await state(p)).records,[]);assert.deepEqual((await state(p)).texts,init.texts);
   proof["single-"+origin+branches.join("")]=[v,c];
  }
 });
 await group("incompatible single/cyclic/legacy/implant/access edits are atomic",async()=>{
  await p.reset();await open(p);await form(p,{...single,branches:["tr","pm"]});await reject(p,/подтверждённые отхождения/);
  await p.reset();await open(p);await form(p,common);await menu(p).locator("[data-anomaly-add]").click();await form(p,single);await reject(p,/описывают отдельно/);
  await p.reset();await open(p);await form(p,{artery:"tr",origin:"rare-pka"});await menu(p).locator("[data-anomaly-add]").click();await form(p,{artery:"pka",origin:"rare-ov"});await reject(p,/не поддерживается/);
  await p.reset();await p.evaluate(()=>{$(".lm-separate",row("tr")).checked=true;upd()});
  await open(p);await form(p,single);await reject(p,/Отдельными устьями/);
  await p.reset();await addStent(p,"pm");await open(p);await form(p,rare);await reject(p,/конфликтует.*Данные не изменены/);
  await p.reset();await p.evaluate(()=>{$("#stent").checked=true;upd();EVADD("ac");upd()});
  assert(await p.locator("#evts .evt[data-t=ac]").count());
  await open(p);await form(p,rare);await reject(p,/конфликтует.*Данные не изменены/);
 });
 await group("rare lesion retained, stable OwnText anchor, lifecycle and manual SYNTAX",async()=>{
  await p.reset();const lesion=p.locator('#arts .row[data-k=pm] .v').nth(1);await lesion.fill("75");await lesion.press("Tab");
  await record(p,{artery:"pm",origin:"pulmonary-trunk"});
  assert.match(await text(p,1),/75%/);assert.match(await text(p,3),/75%/);
  assert(await p.locator("#synauto").isDisabled());assert.equal(await p.locator("#syn").inputValue(),"");
  await p.locator("label:has(>#synon)").click();const syn=p.locator("#syn");await syn.fill("23");await syn.press("Tab");assert.equal(await syn.inputValue(),"23");assert.match(await text(p,3),/SYNTAX Score[^0-9]*23/);
  assert(await p.evaluate(()=>OwnText.add("o1",GEN.o1.indexOf("отходит"),"Синтетическое примечание.")));
  const before=await p.evaluate(()=>OwnText.list("o1"));assert.equal(before[0].anchor.key,"anomaly:pm");
  await open(p);await form(p,{course:"transseptal"});await cancel(p);assert.equal((await graph(p)).records[0].course,"");
  await open(p);await form(p,{course:"transseptal"});await save(p);
  assert.equal((await p.evaluate(()=>OwnText.list("o1")))[0].status,"placed");
  await p.locator("#undo").click();assert.equal((await graph(p)).records[0].course,"");
  await p.locator("label:has(> #stent)").click();await p.locator("#clear-pci").click();await p.locator("#clear-pci").click();assert.equal((await graph(p)).records.length,1);
  await open(p);await menu(p).locator('[data-anomaly-remove="0"]').click();await save(p);assert.equal((await graph(p)).records.length,0);assert.match(await text(p,1),/75%/);
  await p.locator("#undo").click();assert((await graph(p)).only);assert.match(await text(p,1),/75%/);
  await p.locator("#rst").click();await p.locator("#rst").click();assert.equal((await graph(p)).records.length,0);assert(!(await p.locator("#synauto").isDisabled()));
 });
 await group("rare plus supported common facts, actual ostium not guessed",async()=>{
  await p.reset();await open(p);await form(p,{artery:"pka",origin:"rare-pm"});await menu(p).locator("[data-anomaly-add]").click();await form(p,common);
  const keys=await menu(p).locator("[data-catheterized]").evaluateAll(es=>es.map(e=>e.dataset.catheterized));
  assert(keys.some(x=>x.endsWith(":separate:ov")));assert(!keys.some(x=>x.endsWith(":native:pka")));
  await menu(p).locator("[data-catheterized$=':separate:ov']").click();await save(p);
  const v=await text(p,1);
  assert.match(v,/Выполнена селективная катетеризация устья ОВ/);assert.match(v,/ПКА отходит от ПМЖВ/);assert.match(v,/ОВ отходит отдельным устьем/);
  assert.doesNotMatch(v,/катетеризация[^.]*устья ПКА/);
 });
 await group("rare PCI/combined block and actual native Copy/Cut including manual/OwnText",async()=>{
  await p.reset();await record(p,rare);await addStent(p,"ov");
  assert(await stageGuard(p));assert.equal(await text(p,2),"");assert.equal(await text(p,4),"");assert.equal(await text(p,5),"");assert.equal(await text(p,6),"");
  assert.match(await p.locator("#occ-copy-o2").textContent(),/Автоматическое описание ЧКВ недоступно/);
  await p.locator("#km-toggle").click();await p.locator("[data-kmode=one]").click();assert(await p.locator("#st2").isChecked());
  assert.equal(await text(p,2),await text(p,1));assert(await stageGuard(p));
  await mode(p,"out");await checkNative(p,"#o2");
  await p.locator("#o2").fill("Ручной текст синтетического ЧКВ.");await checkNative(p,"#o2");assert.equal(await text(p,2),"Ручной текст синтетического ЧКВ.");

  await mode(p,"in");await p.locator("#km-toggle").click();await p.locator("[data-kmode=dual]").click();await mode(p,"out");
  assert(await p.evaluate(()=>OwnText.add("o1",GEN.o1.indexOf("отходит"),"Синтетическая заметка.")));
  const own=p.locator("[data-own-content=o1]");await own.waitFor();
  // With OwnText enabled the app handles built-in copy targets separately; seed from a clean page.
  const clip=await p.context().newPage();
  await clip.goto("about:blank");await seedClipboard(clip);await p.bringToFront();
  const selectOwn=async()=>{await own.focus();await p.evaluate(()=>{const sel=getSelection(),r=new Range();r.selectNodeContents($("[data-own-content=o1]"));sel.removeAllRanges();sel.addRange(r)})};
  const ownBefore=await own.textContent();await selectOwn();await p.keyboard.press("Control+c");assert.equal(await nativeClip(clip,"",true),sent);
  await p.bringToFront();await selectOwn();await p.keyboard.press("Control+x");assert.equal(await nativeClip(clip,"",true),sent);assert.equal(await own.textContent(),ownBefore);
  await clip.close();await p.bringToFront();await p.evaluate(()=>getSelection().removeAllRanges());
  await p.evaluate(()=>{let writes=0;const api=navigator.clipboard,w=api.writeText.bind(api),e=document.execCommand.bind(document);api.writeText=(...args)=>{writes++;return w(...args)};document.execCommand=(...args)=>{writes++;return e(...args)};for(const b of $$("[data-c]"))copyOutput(b,true);window.__copyWrites=writes});
  assert.equal(await p.evaluate(()=>window.__copyWrites),0);
 });
 await group("rare preserves event editor and unresolved access through removal",async()=>{
  await p.reset();await record(p,rare);await addStent(p,"ov");
  const x=await p.evaluate(()=>{const e=EVADD("ac");upd();return e.id});
  const pill=p.locator('#stline .mb[data-seq="v-'+x+'"]');await pill.click();await p.locator("#evpop").waitFor();
  assert.match(await p.locator("#evpop").textContent(),/доступ|интродьюсер/i);
  assert.equal(await text(p,2),"");await p.keyboard.press("Escape");await p.evaluate(()=>$("#evpop")?.remove());
  await open(p);await menu(p).locator('[data-anomaly-remove="0"]').click();await save(p);
  assert.equal((await graph(p)).records.length,0);assert(await p.locator("[data-c=o2]").isDisabled());
  assert.doesNotMatch(await text(p,2),/проводниковый катетер|устье ЛКА/i);
  await p.locator("#undo").click();assert((await graph(p)).only);assert.equal(await text(p,2),"");
 });
 await group("deferred copy fallback cannot export newly active rare case",async()=>{
  await p.reset();await mode(p,"out");
  await p.evaluate(()=>{const api=navigator.clipboard;api.writeText=()=>new Promise((res,rej)=>{window.rejectCopy=rej});$("#o1").focus();copyOutput($("[data-c=o1]"),true)});
  assert.equal(await p.evaluate(()=>typeof window.rejectCopy),"function");
  await mode(p,"in");await record(p,single);
  await p.evaluate(()=>{let writes=0;document.execCommand=()=>{writes++;return true};window.execWrites=()=>writes;window.rejectCopy(new Error("synthetic blocked async API"))});
  await p.waitForTimeout(100);assert.equal(await p.evaluate(()=>window.execWrites()),0);
 });
 await group("035 P1-1 single coronary bulk normal and explicit LM matrix",async()=>{
  const stem=p.locator('#arts .row[data-k=tr]'),lm=stem.locator(".v").first();
  const patterns=[[],["tr"],["tr","pka"]];
  for(let m=1;m<8;m++)patterns.push(["pm","ov","pka"].filter((_,i)=>m&(1<<i)));
  for(const origin of ["left-sinus","right-sinus"])for(const branches of patterns){
   await p.reset();await record(p,{...single,origin,branches});
   const explicit=branches.includes("tr"),before=await graph(p);
   assert.equal(before.tr.status,explicit?"mapped":"unresolved",origin+":"+branches);
   assert.equal(before.tr.ostium,null);
   assert.equal(await stem.locator(".anomaly-lm-notice").count(),Number(!explicit));
   await p.locator("#allnorm").click();
   assert.equal(await stem.locator(".nrm").isChecked(),explicit);
   assert.equal(/Ствол ЛКА: стенотического поражения не выявлено/.test(await text(p,1)),explicit);
   assert.equal(await lm.evaluate(e=>{e.focus();return document.activeElement===e}),explicit);
   if(!explicit)assert.doesNotMatch((await text(p,1))+(await text(p,3)),/ствол[а]? ЛКА/i);
   assert(await stageGuard(p));
  }
  proof.singleBulkNormalCases=patterns.length*2;
 });
 await group("035 P1-1 incompatible prior LM findings atomic, explicit LM edit and lifecycle",async()=>{
  const stem=p.locator('#arts .row[data-k=tr]'),lm=stem.locator(".v").first();
  const noLM={...single,branches:["pm","ov","pka"]};
  const err=/Нельзя определить сосуд.*Данные не изменены/i;
  await p.reset();await lm.fill("85");await lm.press("Tab");
  const existing=await state(p);assert.match(existing.texts[0],/Ствол ЛКА:[^.]*85%/);assert.match(existing.texts[2],/85%/);
  await open(p);await form(p,noLM);await reject(p,err);
  assert.deepEqual(await state(p),existing);assert.equal(await lm.inputValue(),"85");
  await record(p,{...single,branches:["tr","pka"]});
  assert.equal((await graph(p)).tr.status,"mapped");assert.equal(await lm.inputValue(),"85");
  assert.match(await text(p,1),/Ствол ЛКА:[^.]*85%/);assert.match(await text(p,3),/85%/);
  await open(p);for(const k of ["tr","pm","ov"])await menu(p).locator(`[data-single-branch=${k}]`).click();
  await reject(p,err);assert.equal(await lm.inputValue(),"85");

  await p.reset();await record(p,noLM);
  const mid=p.locator('#arts .row[data-k=pm] .v').nth(1);await mid.fill("85");await mid.press("Tab");
  assert.match(await text(p,1),/ПМЖВ[^.]*85%/);assert.match(await text(p,3),/85%/);assert.doesNotMatch(await text(p,1),/Ствол ЛКА/);
  await open(p);await menu(p).locator('[data-anomaly-remove="0"]').click();await save(p);
  assert.equal(await stem.locator(".anomaly-lm-notice").count(),0);
  assert.equal(await lm.evaluate(e=>{e.focus();return document.activeElement===e}),true);
  await p.locator("#undo").click();assert.equal((await graph(p)).tr.status,"unresolved");
  assert(await stem.locator(".anomaly-lm-notice").isVisible());assert.match(await text(p,1),/ПМЖВ[^.]*85%/);
  await p.locator("#rst").click();await p.locator("#rst").click();assert.equal((await graph(p)).tr.status,"mapped");
  assert.equal(await stem.locator(".anomaly-lm-notice").count(),0);assert.equal(await lm.inputValue(),"");
 });
 await group("035 P1-2 actual comparison Copy/Cut and fallbacks in both columns, normal allowed",async()=>{
  const clip=await p.context().newPage();
  await clip.goto("about:blank");
  const dialog=p.locator("#manual-text-review");
  const kind=new Map([["old","Синтетическое примечание для проверки."],["new","Предположительно"]]);
  const select=async(side,nested=false)=>{
   const node=dialog.locator(".manual-text-"+side+(nested?" mark":"")).first();
   await p.bringToFront();
   await node.evaluate(e=>{const sel=getSelection(),r=new Range();r.selectNodeContents(e);sel.removeAllRanges();sel.addRange(r)});
   return p.evaluate(()=>getSelection().toString());
  };
  const makeComparison=async(active)=>{
   await p.reset();if(active)await record(p,rare);
   await mode(p,"out");
   const field=p.locator("#o1");await field.fill((await field.inputValue())+" "+kind.get("old"));
   await mode(p,"in");
   if(active){await open(p);await form(p,{course:"prepulmonic"});await save(p)}
   else{const lesion=p.locator('#arts .row[data-k=pm] .v').nth(1);await lesion.fill("85");await lesion.press("Tab")}
   await dialog.waitFor();await dialog.locator("#manual-text-show").click();
   await dialog.locator(".manual-text-old").waitFor();
  };
  try{
   await makeComparison(true);
   assert(await stageGuard(p));
   await seedClipboard(clip);
   for(const side of kind.keys()){
    const pre=dialog.locator(".manual-text-"+side),before=await pre.textContent();
    assert((await select(side)).includes(kind.get(side)));
    await p.keyboard.press("Control+c");assert.equal(await nativeClip(clip,"",true),sent,side+" native copy");
    assert((await select(side,true)).trim().length>0);
    await p.keyboard.press("Control+x");assert.equal(await nativeClip(clip,"",true),sent,side+" nested native cut");
    assert.equal(await pre.textContent(),before);
    await select(side,true);await p.evaluate(()=>document.execCommand("copy"));
    assert.equal(await nativeClip(clip,"",true),sent,side+" browser fallback");
   }
   await p.bringToFront();
   const span=await p.evaluate(()=>{const a=$(".manual-text-old"),b=$(".manual-text-new"),r=new Range(),s=getSelection();r.setStart(a,0);r.setEnd(b,b.childNodes.length);s.removeAllRanges();s.addRange(r);return s.toString()});
   assert(span.includes(kind.get("old"))&&span.includes(kind.get("new")));
   await p.keyboard.press("Control+c");assert.equal(await nativeClip(clip,"",true),sent,"cross-column range");
   await p.bringToFront();await p.evaluate(()=>getSelection().removeAllRanges());
   await shot(p,"rare-manual-comparison-blocked");
   await dialog.locator("#manual-text-keep").click();
   assert((await text(p,1)).includes(kind.get("old")));
   await makeComparison(false);
   for(const side of kind.keys()){
    const selected=await select(side);assert(selected.trim().length>10);
    await p.keyboard.press("Control+c");
    assert.equal(await nativeClip(clip,"",true),selected.replace(/\r\n/g,"\n"),side+" ordinary native copy");
   }
  }finally{await clip.close();await p.bringToFront()}
 });
 await group("ordinary and accepted common 6-output byte parity, real clipboard",async()=>{
  const prior=await fixture(b,base);
  try{
   for(const kind of ["ordinary","common-separate","common-origin","common-ostium"]){
    for(const s of [p,prior]){
     await s.reset();const field=s.locator('#arts .row[data-k=ov] .v').nth(1);
     await field.fill("85");await field.press("Tab");
     if(kind!=="ordinary")await record(s,kind==="common-origin"?{artery:"ov",origin:"coronary"}:kind==="common-ostium"?{...common,ostium:"common"}:common);
     if(kind==="ordinary")await addStent(s,"ov");
    }
    assert.deepEqual(await outputs(p),await outputs(prior),kind);
    if(kind==="ordinary"){await mode(p,"out");await p.locator("[data-c=o2]").click();await p.locator("[data-c=o2]").filter({hasText:"Скопировано"}).waitFor();assert.equal(await nativeClip(p,"",true),await text(p,2))}
   }
  }finally{await prior.context().close()}
 });
 for(const [w,h] of [[1600,1000],[1366,768]])for(const z of [1,1.1,1.25,1.5])for(const theme of ["light","dark"]){
  const name=[w,z,theme].join("-");
  await group("layout "+name,async()=>{
   await p.reset();await zoom(p,w,h,z,theme);
   await open(p);await form(p,{...single,branches:["tr","pka"]});
   const box=await menu(p).evaluate(x=>{const r=x.getBoundingClientRect();return [r.left,r.right,r.top,r.bottom,innerWidth,innerHeight,x.scrollWidth,x.clientWidth]});
   assert(box[0]>=7.5&&box[2]>=7.5&&box[1]<=box[4]-7.5&&box[3]<=box[5]-7.5&&box[6]<=box[7]+1,JSON.stringify(box));
   if(z===1||z===1.5)await shot(p,"rare-"+name);
   await menu(p).locator("[type=submit]").scrollIntoViewIfNeeded();assert(await menu(p).locator("[type=submit]").isVisible());await save(p);assert((await graph(p)).only);
  });
 }
 for(const [w,h,z,theme] of [[1600,1000,1,"light"],[1366,768,1.25,"dark"],[1366,768,1.5,"light"]]){
  await group("help search/links "+z+"/"+theme,async()=>{
   await p.reset();await zoom(p,w,h,z,theme);await p.locator("#cfgm").click();await p.locator("#howb").click();await p.locator("#clh").waitFor();
   const input=p.locator(".hw-find input"),hit=p.locator(".hw-hit");
   for(const [term,rx] of [
    ["аномалии.",/Аномалии коронарных/],["LCx",/Отдельное и общее/],["Valsalva",/Отдельное и общее/],
    ["межартериальный",/Ход/],["transseptal",/Ход/],["SCA",/Единая коронарная/],["ALCAPA",/Единая коронарная/],["ARCAPA",/Единая коронарная/],["легочного ствола",/Единая коронарная/]
   ]){
    await input.fill(term);assert.notEqual(await p.locator(".hw-count").textContent(),"0",term);await input.press("Enter");await hit.waitFor();assert.match(await hit.textContent(),rx,term);
   }
   await input.fill("аномалии");await input.press("Enter");assert.match(await hit.textContent(),/Аномалии коронарных/);
   await p.locator(".hw-next").click();const other=await hit.textContent();assert.notEqual(other,"Аномалии коронарных артерий");
   await p.locator(".hw-prev").click();assert.equal(await hit.getAttribute("id"),"hw-anomaly");
   await shot(p,"help-"+z+"-"+theme);
   await p.locator('.htoc [data-hw=occ]').click();await p.locator('#hw-occ [href="#hw-anomaly"]').click();
   const dist=await p.locator("#hw-anomaly").evaluate(el=>{const r=el.getBoundingClientRect(),h=$("#clh").getBoundingClientRect();return r.top>=h.top&&r.top<h.bottom});assert(dist);
   assert(!/статистик/i.test(await p.locator("#hw-anomaly").evaluate(e=>{let s=e.textContent;for(let x=e.nextElementSibling;x;x=x.nextElementSibling)s+=x.textContent;return s})));
   await p.locator(".hw-clear").click();assert.equal(await input.inputValue(),"");await p.locator("#clx").click();assert(await p.locator("#clw").isHidden());
  });
 }
 await group("actual start tour anomaly highlight, close and replay",async()=>{
  await p.reset();await zoom(p,1600,1000,1.25,"dark");const before=await state(p);
  await p.locator("#kt-start").click();const f=p.frameLocator("#kt-host iframe");await f.locator("#kt-title").waitFor({timeout:15000});
  const titles=["Введите процент стеноза","Добавьте стент в нужную треть","Заполните карточку стента","Проверьте и скопируйте текст","Свой текст","Аномалии коронарных артерий","Персонализация и инструкция","Контакты и обратная связь"];
  for(const [i,title] of titles.entries()){
   assert.equal(await f.locator("#kt-title").textContent(),title);if(i===5){
    await f.locator("#kt-mark").waitFor();await p.waitForTimeout(200);const a=await f.locator("#kt-mark").boundingBox(),d=await f.locator("#kag-anomaly-toggle").boundingBox();
    assert(a&&d&&a.x<d.x+d.width&&a.x+a.width>d.x&&a.y<d.y+d.height&&a.y+a.height>d.y);
    await shot(p,"tour-anomaly");
   }
   await f.locator("#kt-next").click();
  }
  await p.locator("#kt-host").waitFor({state:"detached"});assert.deepEqual(await state(p),before);
  await p.locator("#kt-start").click();await f.locator("#kt-title").waitFor();await f.locator("#kt-close").click();await p.locator("#kt-host").waitFor({state:"detached"});assert.deepEqual(await state(p),before);
 });
 await group("actual inverted bifurcation tour",async()=>{
  await p.reset();await zoom(p,1600,1000,1,"light");const f=p.frameLocator("#kt-host iframe");
  await addStent(p,"pm");const card=p.locator('.srow[data-k=pm] .ent').last();await card.locator("label:has(>.ebf)").click();const bf=p.locator(".bifb").last();await bf.waitFor();const beforeB=await state(p);
  if(await bf.evaluate(e=>e.classList.contains("fold14")))await bf.locator(".foldButton14").click();
  const expanded=await state(p);await bf.locator("[data-kt-tour=bif]").click();await p.locator("#kt-host").waitFor();await f.locator("#kt-title").waitFor({timeout:30000});
  const titles=["Быстрое провизорное стентирование","Киссинг только по факту","Добавьте киссинг, если выполнен","Выберите именно нужную ветвь","Заполните новый стент","Второй баллон предилатации","Отдельный промежуточный киссинг","Редактирование карточки","Сверьте описание"];
  for(let i=0;i<titles.length;i++){
   await f.locator("#kt-title").getByText(titles[i],{exact:true}).or(f.locator("#kt-title").filter({hasText:titles[i]})).first().waitFor({timeout:20000});
   await f.locator("#kt-mark").waitFor();await p.waitForTimeout(100);
   if(i===3){assert.equal(await f.locator("#kt-title").textContent(),titles[i]);assert.match(await f.locator("#kt-body").textContent(),/поддерживаемые реальные развилки/);await f.locator('#bfch [data-bfch-t=cul]').waitFor();await shot(p,"tour-bif-anatomy")}
   console.log("TOUR bif",i+1,await f.locator("#kt-title").textContent());
   await f.locator("#kt-next").click({timeout:25000});
  }
  await p.locator("#kt-host").waitFor({state:"detached"});assert.deepEqual(await state(p),expanded);assert.deepEqual(expanded.entries,beforeB.entries);
 });
 await group("synthetic 03.6 eligibility policy is fail closed",async()=>{
  for(const x of ["o1","o3"])assert(futureEligibility({field:x,rare:true}));
  for(const field of ["o2","o4","o5","o6"])for(const mode of ["separate","combined","without-kag"])
   assert(!futureEligibility({field,mode,rare:true,validatedPCI:true}));
  assert(!futureEligibility({field:"o1",rare:true,diagnosticComplete:false}));
  assert(!futureEligibility({field:"o1",rare:true,otherGuard:true}));
  assert(!futureEligibility({field:"o2",rare:false,validatedPCI:false}));
  assert(!futureEligibility({field:"o2",mode:"combined",validatedPCI:true,diagnosticComplete:false}));
  assert(futureEligibility({field:"o2",mode:"combined",validatedPCI:true}));
  await p.reset();await record(p,rare);assert(await stageGuard(p),"synthetic policy must NOT enable any export in 03.5");
 });
 assertNoRequest();
 }finally{fs.writeFileSync(path.join(out,"summary.json"),JSON.stringify({passes,failed,errors,requests,proof},null,2));await b.close()}
 console.log("TOTAL",passes.length,"PASS",failed.length,"FAIL",errors.length,"JS",requests.length,"HTTP");
 assert.deepEqual(failed,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
