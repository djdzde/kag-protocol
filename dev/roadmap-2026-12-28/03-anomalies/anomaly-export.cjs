const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const file=process.env.KAG,base=process.env.BASE,out=process.env.QA_OUT;
if(!file||!base||!out)throw Error("KAG, BASE, QA_OUT required");
fs.mkdirSync(out,{recursive:true});
const errors=[],requests=[],rows=[];
const ids=["o1","o2","o3","o4","o5","o6"],proc=["o2","o4","o5","o6"];
const btn=(p,id)=>p.locator('[data-c="'+id+'"]'),note=(p,id)=>p.locator("#occ-copy-"+id),text=(p,id)=>p.locator("#"+id).inputValue();
const art=(p,k)=>p.locator('#arts .row[data-k='+k+']'),menu=p=>p.locator("#kag-anomaly-editor");
const newCase=async p=>{await p.evaluate(()=>{window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();upd()});await p.locator("#dom").waitFor()};
const edit=async(p,r,add=false)=>{
 await p.locator("#kag-anomaly-toggle").click();const m=menu(p);
 if(add)await m.locator("[data-anomaly-add]").click();
 for(const [k,v] of Object.entries(r)){
  if(k==="branches"){for(const key of v)await m.locator('[data-single-branch="'+key+'"]').click();continue}
  const control=m.locator('[name="'+k+'"]');
  if(v!==""||await control.isEnabled())await control.selectOption(v);
 }
 await m.locator("[type=submit]").click();
 await m.waitFor({state:"hidden",timeout:3500}).catch(async e=>{throw Error((await m.getByRole("alert").textContent())||e.message)});
};
const remove=async p=>{
 await p.locator("#kag-anomaly-toggle").click();
 await menu(p).locator("[data-anomaly-remove]").first().click();await menu(p).locator("[type=submit]").click();
 await menu(p).waitFor({state:"hidden"});
};
const mode=async(p,s)=>{await p.locator("#km-toggle").click();await p.locator('[data-kmode="'+s+'"]').click()};
const add=async(p,k,size="3028")=>{
 if(k.startsWith("g_")&&await p.locator("#stadd [data-stpop]").isVisible()){
  await p.locator("#stadd [data-stpop]").click();const popup=p.locator("#stadd .stpp");
  if(!await popup.locator(".apsw").isVisible())await popup.locator("[data-apsp]").click();
  await popup.locator('[data-adds="'+k+'"]').click();
 }else{
  const row=art(p,k),target=row.locator('[data-pd="1"]');await row.hover();if(!await target.isVisible())await row.locator(".sti").click();await target.click();
 }
 const e=p.locator('.srow[data-k='+k+'] .ent').last();
 if(size){await e.locator(".ez").fill(size);await e.locator(".ez").press("Tab")}
 return e;
};
const finding=async(p,k,value)=>{const f=art(p,k).locator(".v").nth(1);await f.fill(value);await f.press("Tab")};
const openDetails=async(p,k)=>{
 const r=art(p,k);await r.hover();if(!await r.evaluate(e=>e.classList.contains("open")))await r.locator(".mo").click();
};
const occ=async(p,k,ostial=false)=>{
 await openDetails(p,k);const r=art(p,k);await r.locator("label:has(>.occ)").click();
 if(ostial)await r.locator("label:has(>.oost)").click();
};
const ext="ОТДЕЛЬНЫЙ БУФЕР — проверка";
async function clipboard(b,p){
 const q=await p.context().newPage();
 await q.goto("data:text/html,<textarea aria-label='buffer'></textarea>");
 const t=q.getByRole("textbox");
 return {
  close:()=>q.close(),
  seed:async(s=ext)=>{await q.bringToFront();await t.fill(s);await t.selectText();await q.keyboard.press("Control+c");await p.bringToFront()},
  read:async()=>{await q.bringToFront();await t.fill("");await t.focus();await q.keyboard.press("Control+v");const s=await t.inputValue();await p.bringToFront();return s}
 };
}
const key=async(p,id,k="c")=>{await p.evaluate(()=>getSelection().removeAllRanges());const t=p.locator("#"+id);await t.focus();await t.selectText();await p.keyboard.press("Control+"+k)};
const hook=async(p,which)=>p.evaluate(which=>{
 const real=navigator.clipboard.writeText.bind(navigator.clipboard);
 window.exportTest={writes:[],fallback:0};const realExec=document.execCommand.bind(document);
 document.execCommand=(s,...a)=>{if(s==="copy")exportTest.fallback++;return realExec(s,...a)};
 navigator.clipboard.writeText=s=>{
  exportTest.writes.push(s);
  if(which==="fallback")return Promise.reject(Error("QA fallback"));
  if(which==="later")return new Promise((resolve,reject)=>exportTest.reject=()=>reject(Error("QA delayed")));
  return real(s);
 };
},which);
const denied=async(p,cb,id,re)=>{
 await cb.seed();assert(await btn(p,id).isDisabled(),id);assert.match(await note(p,id).textContent(),re);
 const before=await text(p,id);
 await p.evaluate(id=>copyOutput($('[data-c='+id+']'),true),id);assert.equal(await cb.read(),ext);
 if(await p.locator("#"+id).isVisible()&&!await p.locator("#manual-text-review").isVisible()){
  await key(p,id);assert.equal(await cb.read(),ext);
  await key(p,id,"x");assert.equal(await cb.read(),ext);assert.equal(await text(p,id),before);
 }
};
const allowed=async(p,cb,id,{fallback=false}={})=>{
 assert.equal(await btn(p,id).isDisabled(),false,id+" "+await note(p,id).textContent());
 const expected=await p.evaluate(id=>OwnText.copyValue(id),id);assert.ok(expected?.trim());
 await cb.seed();await btn(p,id).click();
 await p.waitForFunction(id=>$('[data-c='+id+']').classList.contains("cpd"),id);
 assert.equal(await cb.read(),expected);
 if(!fallback){
  await cb.seed();
  if(await p.locator("#"+id).isVisible())await key(p,id);
  else{
   await p.evaluate(id=>{const el=$('[data-own-content='+id+']'),r=document.createRange(),s=getSelection();el.focus();r.selectNodeContents(el);s.removeAllRanges();s.addRange(r)},id);
   await p.keyboard.press("Control+c");
  }
  assert.equal(await cb.read(),expected)
 }
 return expected;
};
const snap=async(p)=>p.evaluate(()=>Object.fromEntries(["o1","o2","o3","o4","o5","o6"].map(id=>[id,$("#"+id).value])));
const mark=async(p,field,kind)=>p.evaluate(([field,kind])=>{
 const root=$('#manual-text-compare [data-manual-text-field='+field+']'),a=$(".manual-text-old",root),b=$(".manual-text-new",root),r=document.createRange(),s=getSelection();s.removeAllRanges();
 if(kind==="cross"){r.setStart(a,0);r.setEnd(b,b.childNodes.length)}
 else {const x=(kind==="old"?a:b);r.selectNodeContents($("mark",x)||x)}
 s.addRange(r);if(!s.toString())throw Error("no selected text");return s.toString();
},[field,kind]);
const comparison=async p=>{
 const d=p.locator("#manual-text-review");
 await d.waitFor();await p.locator("#manual-text-show").click();
 await p.locator("#manual-text-compare").waitFor();
};
const common=(artery="ov",origin="right-sinus",ostium="separate")=>({artery,origin,ostium});
const rare={artery:"tr",origin:"pulmonary-trunk"};
async function launch(b,html){
 const ctx=await b.newContext({viewport:{width:1600,height:1000},reducedMotion:"reduce"});
 const p=await ctx.newPage();p.setDefaultTimeout(7500);p.on("pageerror",e=>errors.push(String(e)));
 p.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
 p.on("dialog",e=>e.accept());await p.route(/^https?:/,r=>r.abort());
 const dev=await ctx.newCDPSession(p);await dev.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 await p.goto(pathToFileURL(path.resolve(html)).href);await newCase(p);return p;
}
async function group(b,name,fn){
 if(process.env.ONLY&&!new RegExp(process.env.ONLY,"i").test(name))return;
 const p=await launch(b,file),cb=await clipboard(b,p);
 try{const detail=await fn(p,cb);rows.push({name,pass:true,detail});console.log("PASS",name)}
 catch(e){rows.push({name,pass:false,error:String(e.stack||e)});console.error("FAIL",name,e)}
 finally{await p.context().close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
 for(const [k,origin,ostium,target,entry] of [
  ["ov","right-sinus","separate","ov","устье ОВ"],["ov","right-sinus","common","ov","общее устье ПКА и ОВ"],
  ["ov","coronary","","ov","устье ПКА"],["pm","right-sinus","separate","pm","устье ПМЖВ"],
  ["pka","left-sinus","separate","pka","устье ПКА"],["pka","left-sinus","common","pka","общее устье ПКА и ствола ЛКА"],
  ["tr","right-sinus","separate","ov","устье ствола ЛКА"],["pm","coronary","","pm","устье ПКА"]
 ])await group(b,"supported actual route "+[k,origin,ostium].join(" "),async(p,cb)=>{
  await edit(p,common(k,origin,ostium));await finding(p,target,"75");
  const d=await allowed(p,cb,"o1");assert.match(d,/75%/);await allowed(p,cb,"o3");
  await add(p,target);const s=await allowed(p,cb,"o2");assert(s.includes(entry),s);
  for(const id of ["o4","o5","o6"])assert.equal(await btn(p,id).isDisabled(),false);
  assert(!s.includes("___"));return {entry};
 });
 await group(b,"three modes and independent combined validation",async(p,cb)=>{
  await edit(p,common());await finding(p,"ov","75");await add(p,"ov");
  for(const id of ids)await allowed(p,cb,id);
  await mode(p,"one");assert.match(await allowed(p,cb,"o2"),/КОРОНАРОГРАФИЯ\.[\s\S]+устье ОВ/);
  await occ(p,"pka");await denied(p,cb,"o2",/локализацию окклюзии/);
  await mode(p,"pci");assert.doesNotMatch(await allowed(p,cb,"o2"),/КОРОНАРОГРАФИЯ\./);
  await denied(p,cb,"o5",/локализацию окклюзии/);
  await mode(p,"dual");await denied(p,cb,"o1",/локализацию окклюзии/);await denied(p,cb,"o3",/локализацию окклюзии/);
  await allowed(p,cb,"o2");await p.locator("#undo").click();assert.equal(await btn(p,"o2").isDisabled(),false);
 });
 await group(b,"unsupported or unrelated unknown ostium, manual cannot unlock route",async(p,cb)=>{
  await edit(p,common("ov","right-sinus",""));await finding(p,"ov","75");await allowed(p,cb,"o3");
  await add(p,"ov");
  const kag=await allowed(p,cb,"o1"),concl=await allowed(p,cb,"o3");
  assert.doesNotMatch(kag+concl,/ТЛБАП|проводниковый катетер/i);
  await p.locator("#o2").fill("Синтетический неразрешённый текст.");await denied(p,cb,"o2",/устье/);
  for(const id of ["o4","o5","o6"])await denied(p,cb,id,/устье/);
  await newCase(p);await edit(p,common("ov","right-sinus",""));await finding(p,"pka","75");await add(p,"pka");
  assert.match(await allowed(p,cb,"o2"),/устье ПКА/);
 });
 await group(b,"ordinary drafted stent cannot acquire permission from manual text",async(p,cb)=>{
  await edit(p,common());await add(p,"ov","");const f=p.locator(".srow[data-k=ov] .ent .ez").last();await f.press("Tab");
  await denied(p,cb,"o2",/обязательные поля|маршрут/);await f.fill("3028");await f.press("Tab");await allowed(p,cb,"o2");
 });
 await group(b,"rare, mixed, findings, manual SYNTAX, combined, clear and undo",async(p,cb)=>{
  await edit(p,rare);await edit(p,common("pka","left-sinus","separate"),true);await finding(p,"ov","75");
  await p.locator("label:has(>#synon)").click();await denied(p,cb,"o3",/SYNTAX/);
  await p.locator("#syn").fill("23");await p.locator("#syn").press("Tab");
  assert.match(await allowed(p,cb,"o3"),/SYNTAX Score[^0-9]*23/);assert.equal(await p.locator("#synauto").isDisabled(),true);
  await add(p,"pka");
  const s=await allowed(p,cb,"o1");assert.doesNotMatch(s,/ТЛБАП|проводниковый катетер|ретроградн|коллатерал/i);
  assert.match(s,/лёгочного ствола/);
  await p.locator("#o2").fill("Произвольный ЧКВ.");
  for(const id of proc)await denied(p,cb,id,/редкой аномалии/);
  await p.locator('[data-rf="o2"]').click();
  await mode(p,"one");await denied(p,cb,"o2",/Два протокола/);
  await mode(p,"dual");await p.locator("#clear-pci").click();await p.locator("#clear-pci").click();
  assert.match(await allowed(p,cb,"o1"),/лёгочного ствола/);
  assert.equal(await p.evaluate(()=>KAGAnatomy.snapshot().length),2);
  await p.locator("#undo").click();await denied(p,cb,"o2",/редкой аномалии/);
 });
 await group(b,"single explicitly selected arteries, no phantom LM on actual export",async(p,cb)=>{
  await edit(p,{artery:"single",origin:"right-sinus",branches:["pm","ov","pka"]});
  await p.locator("#allnorm").click();
  assert.doesNotMatch(await allowed(p,cb,"o1"),/Ствол ЛКА:/);
  assert.match(await allowed(p,cb,"o3"),/Единая коронарная артерия/);
  assert.equal(await art(p,"tr").locator(".v").first().evaluate(e=>{e.focus();return document.activeElement===e}),false);await newCase(p);
  await edit(p,{artery:"single",origin:"left-sinus",branches:["tr","pka"]});await finding(p,"tr","80");
  assert.match(await allowed(p,cb,"o1"),/Ствол ЛКА:[^\n]*80%/);
 });
 await group(b,"manual review protects both columns and mixed selection",async(p,cb)=>{
  await edit(p,rare);await p.locator("#o1").fill("Ручной исходный текст КАГ.");
  await edit(p,{artery:"tr",origin:"pulmonary-trunk",course:"retroaortic"});
  await comparison(p);
  for(const k of ["old","new","cross"]){
   await cb.seed();await mark(p,"o1",k);await p.keyboard.press("Control+c");assert.equal(await cb.read(),ext);
   await mark(p,"o1",k);await p.keyboard.press("Control+x");assert.equal(await cb.read(),ext);
   await mark(p,"o1",k);await p.evaluate(()=>document.execCommand("copy"));assert.equal(await cb.read(),ext);
  }
  await p.screenshot({path:path.join(out,"manual-review.png"),animations:"disabled"});
  await p.locator("#manual-text-update").click();assert.match(await allowed(p,cb,"o1"),/предположительно/i);
  await p.locator("#o1").fill("Сверенная ручная запись.");
  assert.equal(await allowed(p,cb,"o1"),"Сверенная ручная запись.");
 });
 await group(b,"post-removal annotated manual result stays stale until reviewed",async(p,cb)=>{
  await edit(p,rare);await p.locator("#o1").fill("Ранее отредактированная аномалия.");
  await remove(p);await comparison(p);
  await cb.seed();await mark(p,"o1","cross");await p.keyboard.press("Control+c");assert.equal(await cb.read(),ext);
  await p.locator("#manual-text-update").click();
  assert.doesNotMatch(await allowed(p,cb,"o1"),/лёгочного ствола/);
 });
 await group(b,"real fallback and deferred fallback after case changes",async(p,cb)=>{
  await edit(p,common());await finding(p,"ov","80");await add(p,"ov");
  await hook(p,"fallback");await allowed(p,cb,"o2",{fallback:true});
  assert.equal(await p.evaluate(()=>exportTest.fallback),1);
  await hook(p,"later");await cb.seed();await btn(p,"o2").click();
  assert.equal(await p.evaluate(()=>exportTest.writes.length),1);
  await mode(p,"one");await occ(p,"pka");
  await p.evaluate(()=>exportTest.reject());await p.waitForTimeout(100);
  assert.equal(await cb.read(),ext);assert.equal(await p.evaluate(()=>exportTest.fallback),0);
 });
 await group(b,"actual RESET invalidates a deferred native fallback",async(p,cb)=>{
  await edit(p,common());await finding(p,"ov","80");await add(p,"ov");
  await hook(p,"later");await cb.seed();await btn(p,"o2").click();
  assert.equal(await p.evaluate(()=>exportTest.writes.length),1);
  await p.locator("#rst").click();await p.locator("#rst").click();
  await p.waitForFunction(()=>KAGAnatomy.snapshot().length===0&&!on("stent"));
  await p.evaluate(()=>exportTest.reject());await p.waitForTimeout(100);
  assert.equal(await cb.read(),ext);assert.equal(await p.evaluate(()=>exportTest.fallback),0);
 });
 await group(b,"rare OwnText plain copy and unresolved anchor guard",async(p,cb)=>{
  await edit(p,rare);
  assert(await p.evaluate(()=>OwnText.add("o1",GEN.o1.indexOf("отходит"),"Синтетическая вставка.")));
  const uid=await p.evaluate(()=>OwnText.add("o1",-1,"Синтетическая вставка без привязки."));
  await denied(p,cb,"o1",/привязку вставок/);
  assert(await p.evaluate(uid=>OwnText.remove(uid),uid));
  const s=await allowed(p,cb,"o1");assert.match(s,/Синтетическая вставка\./);
  assert(await p.locator('[data-own-content=o1]').count());
  await remove(p);
  assert(await p.evaluate(()=>OwnText.blocked("o1")));
  await cb.seed();await p.evaluate(()=>copyOutput($("[data-c=o1]"),true));assert.equal(await cb.read(),ext);
 });
 await group(b,"seven rare variants export factual text in actual clipboard",async(p,cb)=>{
  const variants=[
    ["tr","pulmonary-trunk","Ствол ЛКА"],["pm","pulmonary-trunk","ПМЖВ"],
    ["ov","pulmonary-trunk","ОВ"],["pka","pulmonary-trunk","ПКА"],
    ["pka","rare-pm","ПКА"],["pka","rare-ov","ПКА"],["tr","rare-pka","Ствол ЛКА"]
  ];
  for(const [artery,origin,name] of variants){
   await newCase(p);await edit(p,{artery,origin});
   const kag=await allowed(p,cb,"o1"),concl=await allowed(p,cb,"o3");
   assert(kag.includes(name+" отходит"));assert.match(concl,/Аномальное отхождение/);
   assert.doesNotMatch(kag+concl,/ретроградн|коллатерал|подтверждено|предположительно/i);
   assert(await btn(p,"o2").isDisabled());
  }
  return {variants:variants.length};
 });
 await group(b,"SCA 20 real bulk normal and explicit LM states",async(p,cb)=>{
  const patterns=[[],["tr"],["tr","pka"]];for(let m=1;m<8;m++)patterns.push(["pm","ov","pka"].filter((_,i)=>m&(1<<i)));
  for(const origin of ["left-sinus","right-sinus"])for(const branches of patterns){
   await newCase(p);await edit(p,{artery:"single",origin,branches});await p.locator("#allnorm").click();
   const explicit=branches.includes("tr"),s=await text(p,"o1");
   assert.equal(await art(p,"tr").locator(".nrm").isChecked(),explicit);
   assert.equal(/Ствол ЛКА: стенотического поражения не выявлено/.test(s),explicit);
   assert.equal(await btn(p,"o1").isDisabled(),false);assert(await btn(p,"o2").isDisabled());
  }
  return {cases:20};
 });
 await group(b,"previous unresolved actual access, blocked before and after anomaly removal",async(p,cb)=>{
  await edit(p,rare);await add(p,"ov");
  const x=await p.evaluate(()=>{const e=EVADD("ac");upd();return e.id});
  await p.locator('#stline .mb[data-seq="v-'+x+'"]').click();await p.locator("#evpop").waitFor();
  await p.locator("#evpop").press("Escape").catch(()=>{});await p.evaluate(()=>$("#evpop")?.remove());
  await denied(p,cb,"o2",/редкой аномалии/);
  await remove(p);assert.equal(await p.evaluate(()=>KAGAnatomy.snapshot().length),0);
  assert.doesNotMatch(await text(p,"o2"),/устье ЛКА|проводниковый катетер/i);
  for(const id of proc)await denied(p,cb,id,/фактически катетеризированное устье/);
  await p.locator("#undo").click();await denied(p,cb,"o2",/редкой аномалии/);
 });
 for(const [anomaly,k,parent] of [[common("tr","right-sinus","separate"),"ov","tr"],[common("pka","left-sinus","separate"),"zbv","pka"]])
 await group(b,"prior P1: native vs explicitly selected graft "+k,async(p,cb)=>{
  await edit(p,anomaly);await finding(p,k,"75");const native=await add(p,k);
  await p.locator("#addt").click();await p.locator("#addg").click();
  await p.locator('#graft-targets label:has(>[data-graft-target="'+k+'"])').click();
  await p.locator('#graft-targets button[value="apply"]').click();
  await finding(p,"g_"+k,"81");await occ(p,parent,true);
  await denied(p,cb,"o2",/относительно окклюзии/);
  assert.equal(await native.locator(".ez").inputValue(),"3,0 × 28");
  await native.locator("[data-del]").click();
  if(!await p.locator("#stent").isChecked())await p.locator("label:has(>#stent)").click();
  await add(p,"g_"+k);
  assert.match(await allowed(p,cb,"o2"),/устье [^.]*шунт/i);
 });
 await group(b,"two templates settings download, different HTML and clean browser context",async(p,cb)=>{
  await p.evaluate(()=>setTab("out"));
  const names=["QA первая","QA вторая"],notes=["Настройки перенесены.", "Вторая синтетическая вставка."];
  for(let i=0;i<2;i++){
   await p.locator('[data-own-add=o3]').click();const m=p.locator(".own-template-menu");
   if(await m.isVisible())await m.getByRole("menuitem",{name:"+ Новый текст"}).click();
   const d=p.locator(".own-note-dialog:not(.own-template-manager)");
   await d.locator("textarea").fill(notes[i]);
   await d.getByRole("button",{name:"Сохранить как шаблон",exact:true}).click();
   await d.locator(".own-template-name").fill(names[i]);await d.getByRole("button",{name:"Сохранить шаблон",exact:true}).click();
   await d.getByRole("button",{name:"Отмена",exact:true}).click();
  }
  await p.locator("#cfgm").click();const ready=p.waitForEvent("download");await p.locator("#cfgsave").click();
  const dl=await ready,download=fs.readFileSync(await dl.path());
  const copy=path.join(out,"renamed-offline.html");fs.copyFileSync(file,copy);
  const target=await launch(b,copy),cb2=await clipboard(b,target);
  try{
   assert.deepEqual(await target.evaluate(()=>OwnTemplates.read().items),[]);
   await target.locator("#cfgm").click();
   await target.locator("#cfgfile").setInputFiles({name:"settings.json",mimeType:"application/json",buffer:download});
   await target.waitForFunction(()=>OwnTemplates.read().items.length===2);
   assert.deepEqual(await target.evaluate(()=>OwnTemplates.read().items.map(x=>[x.name,x.text])),names.map((n,i)=>[n,notes[i]]));
   await target.keyboard.press("Escape");await target.evaluate(()=>setTab("out"));
   await target.locator('[data-own-add=o3]').click();
   await target.locator(".own-template-menu").getByRole("menuitem",{name:names[1],exact:true}).click();
   const content=target.locator('[data-own-content=o3]');await content.focus();await target.keyboard.press("ArrowRight");await target.keyboard.press("ArrowRight");await target.keyboard.press("Enter");
   await target.waitForFunction(()=>OwnText.list("o3").some(x=>x.status==="placed"));
   assert((await allowed(target,cb2,"o3")).includes(notes[1]));
  }finally{await target.context().close();fs.unlinkSync(copy)}
 });
 // Astra 03.6 P1-1: the saved manual comparison baseline must survive
 // reconstruction of textarea nodes on Undo (not just the live WeakMap).
 for(const [reverse,which] of [[false,"dual"],[true,"dual"],[false,"one"],[true,"pci"]])await group(b,`036 P1 Undo stale route ${reverse?"RCA to LCx":"LCx to RCA"} ${which}`,async(p,cb)=>{
  const a=common("ov","right-sinus","separate"),z=common("ov","coronary","");
  const old=reverse?z:a,fresh=reverse?a:z,oldEntry=reverse?/в устье ПКА/:/в устье ОВ/,newEntry=reverse?/в устье ОВ/:/в устье ПКА/;
  await edit(p,old);await finding(p,"ov","75");await add(p,"ov");if(which!=="dual")await mode(p,which);
  const original=await allowed(p,cb,"o2");assert.match(original,oldEntry);
  const manual=original+"\nСверенная синтетическая ручная запись.";
  await p.locator("#o2").fill(manual);await p.locator("#o2").press("Tab");assert.equal(await allowed(p,cb,"o2"),manual);
  await edit(p,fresh);await comparison(p);await p.locator("#manual-text-update").click();
  assert.match(await allowed(p,cb,"o2"),newEntry);
  await cb.seed();await p.locator("#undo").click();
  assert.match(await text(p,"o2"),oldEntry);assert.equal(await text(p,"o2"),manual);
  assert.match(await p.evaluate(()=>GEN.o2),newEntry);
  assert(await btn(p,"o2").isDisabled(),"restored wrong ostium must not copy");
  // Before the delayed dialog presents itself, try the native source itself.
  await p.evaluate(()=>{$("#o2").focus();$("#o2").select();document.execCommand("copy")});
  await p.keyboard.press("Control+c");await p.keyboard.press("Control+x");assert.equal(await cb.read(),ext);assert.equal(await text(p,"o2"),manual);
  await p.evaluate(()=>copyOutput($("[data-c=o2]"),true));assert.equal(await cb.read(),ext);
  await comparison(p);
  for(const k of ["old","new","cross"]){
   await cb.seed();await mark(p,"o2",k);await p.keyboard.press("Control+c");assert.equal(await cb.read(),ext);
   await mark(p,"o2",k);await p.keyboard.press("Control+x");assert.equal(await cb.read(),ext);
   await mark(p,"o2",k);await p.evaluate(()=>document.execCommand("copy"));assert.equal(await cb.read(),ext);
  }
  await p.keyboard.press("Escape");assert(await p.locator("#manual-text-review").isVisible());assert(await btn(p,"o2").isDisabled());
  await p.screenshot({path:path.join(out,`undo-${reverse?"RCA-LCx":"LCx-RCA"}-${which}.png`),animations:"disabled"});
  if(which==="dual"){
   // Undo the actual origin change too: the manual version now matches its
   // originally reviewed route and is not spuriously stale.
   await p.keyboard.press("Control+z");assert.match(await p.evaluate(()=>GEN.o2),oldEntry);
   assert.equal(await allowed(p,cb,"o2"),manual);
  }else{
   await p.locator("#manual-text-update").click();assert.match(await allowed(p,cb,"o2"),newEntry);
   await p.locator("#undo").click();assert(await btn(p,"o2").isDisabled());
   await comparison(p);await p.locator("#manual-text-update").click();assert.match(await allowed(p,cb,"o2"),newEntry);
  }
 });
 await group(b,"036 P1 manual route review persists unrelated edits and OwnText; stale fallback and Reset",async(p,cb)=>{
  const a=common("ov","right-sinus","separate"),z=common("ov","coronary","");
  await edit(p,a);await finding(p,"ov","75");await add(p,"ov");
  const manual=(await allowed(p,cb,"o2"))+"\nРучная синтетическая запись.";
  await p.locator("#o2").fill(manual);await p.locator("#o2").press("Tab");
  assert.equal(await allowed(p,cb,"o2"),manual);
  // An unrelated diagnosis does not turn a verified standalone procedure
  // into a stale manual text and its Undo still keeps its original baseline.
  await finding(p,"pka","45");assert.equal(await allowed(p,cb,"o2"),manual);
  await p.locator("#undo").click();assert.equal(await allowed(p,cb,"o2"),manual);
  await hook(p,"later");await cb.seed();await btn(p,"o2").click();assert.equal(await p.evaluate(()=>exportTest.writes.length),1);
  await edit(p,z);await comparison(p);await p.locator("#manual-text-update").click();await p.locator("#undo").click();
  assert(await btn(p,"o2").isDisabled());assert.equal(await text(p,"o2"),manual);
  await p.evaluate(()=>exportTest.reject());await p.waitForTimeout(100);assert.equal(await cb.read(),ext);assert.equal(await p.evaluate(()=>exportTest.fallback),0);
  await comparison(p);await p.locator("#manual-text-update").click();
  await hook(p,"fallback");const fresh=await allowed(p,cb,"o2",{fallback:true});assert.match(fresh,/в устье ПКА/);
  // A note on a generated field must survive regeneration with valid
  // anchoring. Existing manual/OwnText incompatibility is not relaxed.
  const uid=await p.evaluate(()=>OwnText.add("o2",OwnText.protocolEnd,"Отдельная синтетическая вставка."));assert(uid);
  const composed=await allowed(p,cb,"o2",{fallback:true});assert(composed.includes("Отдельная синтетическая вставка."));
  await edit(p,a);assert.match(await allowed(p,cb,"o2",{fallback:true}),/в устье ОВ/);
  await p.locator("#undo").click();assert.equal(await allowed(p,cb,"o2",{fallback:true}),composed);
  await p.locator('[data-own-content=o2] .own-source').first().dblclick();await p.locator("#o2").fill(fresh+"\nРучная запись.");await p.locator("#o2").press("Tab");
  assert(await btn(p,"o2").isDisabled());assert(await p.evaluate(()=>OwnText.blocked("o2")));
  await p.locator('[data-rf="o2"]').click();assert.equal(await allowed(p,cb,"o2",{fallback:true}),composed);
  await p.locator("#rst").click();await p.locator("#rst").click();
  assert.equal(await p.evaluate(()=>KAGAnatomy.snapshot().length),0);assert.equal(await p.evaluate(()=>OwnText.list("o2").length),0);assert.equal(await p.evaluate(()=>$("#o2").hasAttribute("data-anomaly-manual-baseline")),false);
 });
 await group(b,"036 P1 fractional manual SYNTAX rare diagnostic clipboard; invalid keeps conclusion blocked",async(p,cb)=>{
  await edit(p,rare);await p.locator("label:has(>#synon)").click();assert(await p.locator("#synauto").isDisabled());
  const syn=p.locator("#syn");
  for(const value of ["22,5","22.5","22","0"]){await syn.fill(value);await syn.press("Tab");
   const s=await allowed(p,cb,"o3");assert(s.includes(value),s);await allowed(p,cb,"o1");
  }
  for(const value of ["","-1","22,","22..5","22,5 баллов","3e2","1.2.3","Infinity","99999999999999999","9".repeat(310)]){
   await syn.fill(value);await syn.press("Tab");await denied(p,cb,"o3",/SYNTAX/);await allowed(p,cb,"o1");
  }
  await syn.fill("22,5");await syn.press("Tab");await add(p,"ov");await allowed(p,cb,"o3");
  for(const id of proc)await denied(p,cb,id,/редкой аномалии/);
 });
 await group(b,"036 P1 fractional manual and actual automatic 13,5 SYNTAX common PCI and epicrisis",async(p,cb)=>{
  await edit(p,common("pka","left-sinus","separate"));await finding(p,"pm","75");await add(p,"pm");
  await p.locator("label:has(>#synon)").click();const syn=p.locator("#syn");
  for(const value of ["22,5","22.5","22"]){
   await syn.fill(value);await syn.press("Tab");assert((await allowed(p,cb,"o3")).includes(value));await allowed(p,cb,"o2");await allowed(p,cb,"o5");
  }
  for(const value of ["","-1","22,5x","Infinity","99999999999999999"]){await syn.fill(value);await syn.press("Tab");await denied(p,cb,"o3",/SYNTAX/);await denied(p,cb,"o5",/SYNTAX/);await allowed(p,cb,"o2")}
  await openDetails(p,"ov");await art(p,"ov").locator("label:has(>.occ)").click();await art(p,"ov").locator("label:has(>.oc)").first().click();
  assert(!await p.locator("#synauto").isDisabled());await p.locator("#synauto").click();
  assert.equal(await syn.inputValue(),"13,5",await p.locator("#sysum").textContent());
  assert.match(await allowed(p,cb,"o3"),/SYNTAX Score[^0-9]*13,5/);await allowed(p,cb,"o2");await allowed(p,cb,"o5");
 });
 await group(b,"036 P1 ordinary manual Update and Undo unchanged versus predecessor",async(p,cb)=>{
  const old=await launch(b,base),oldClip=await clipboard(b,old);
  try{
   const answers=[];
   for(const [q,clip] of [[p,cb],[old,oldClip]]){
    await finding(q,"pm","75");const st=await add(q,"pm");
    const prior=await allowed(q,clip,"o2"),manual=prior+"\nОбычная синтетическая ручная запись.";
    await q.locator("#o2").fill(manual);await q.locator("#o2").press("Tab");assert.equal(await allowed(q,clip,"o2"),manual);
    await st.locator(".ez").fill("3528");await st.locator(".ez").press("Tab");await comparison(q);await q.locator("#manual-text-update").click();
    const changed=await allowed(q,clip,"o2");assert.notEqual(changed,prior);
    await q.locator("#undo").click();const undo=await allowed(q,clip,"o2");assert.equal(undo,manual);
    assert.equal(await q.evaluate(()=>$("#o2").hasAttribute("data-anomaly-manual-baseline")),false);
    answers.push({prior,changed,undo,generation:await snap(q)});
   }
   assert.deepEqual(answers[0],answers[1]);
  }finally{await old.context().close()}
 });
 await group(b,"ordinary six outputs and native buffer exact, four configurations",async(p,cb)=>{
  const old=await launch(b,base);
  const oldClip=await clipboard(b,old);
  try{
   for(const kind of ["kag","dual","one","pci"]){
    for(const q of [p,old]){
     await newCase(q);await finding(q,"pm","75");
     if(kind!=="kag"){await add(q,"pm");if(kind!=="dual")await mode(q,kind)}
    }
    assert.deepEqual(await snap(p),await snap(old));
    const i=kind==="kag"?"o1":"o2";
    await cb.seed();await key(p,i);const a=await cb.read();
    await oldClip.seed();await key(old,i);assert.equal(a,await oldClip.read());assert.equal(a,await text(p,i));
   }
  }finally{await old.context().close()}
  return {fields:24};
 });
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 }finally{
  await b.close();fs.writeFileSync(path.join(out,"export-results.json"),JSON.stringify({rows,errors,requests},null,2)+"\n");
 }
 console.log(rows.filter(x=>x.pass).length+"/"+rows.length);if(rows.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
