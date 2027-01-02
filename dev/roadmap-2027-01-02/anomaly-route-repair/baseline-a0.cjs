const assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), crypto=require("node:crypto");
const {pathToFileURL}=require("node:url"), {chromium}=require("playwright");
const file=process.env.KAG, out=process.env.QA_OUT, id=["o1","o2","o3","o4","o5","o6"];
if(!file||!out)throw Error("KAG and QA_OUT are required");
const hash=x=>crypto.createHash("sha256").update(x).digest("hex");
assert.equal(hash(fs.readFileSync(file)),"c95dda96fa199e21a3fa05425af1f9ead0e876d13bd9b50f105865e969fc5f5e");
fs.mkdirSync(out,{recursive:true});
const captures=[], failures=[], network=[], jsErrors=[];
const show=p=>p.locator("#kag-anomaly-toggle").click(), ed=p=>p.locator("#kag-anomaly-editor");
const newEditor=async(p)=>{await show(p);await ed(p).waitFor({state:"visible"});return ed(p)};
const select=async(m,k,v)=>{const a=m.locator("[name="+k+"]");assert(await a.isEnabled(),k);await a.selectOption(v)};
const options=(m,k)=>m.locator("[name="+k+"]").evaluate(e=>Array.from(e.options,o=>({value:o.value,label:o.text})));
const opts=m=>m.locator("[data-catheterized]").allTextContents();
const submit=async(m,{conflict=false}={})=>{
 await m.locator("button[type=submit]").click();
 if(conflict){const alert=m.getByRole("alert");await alert.waitFor({state:"visible",timeout:2500});return await alert.innerText();}
 await m.waitFor({state:"hidden",timeout:2500}).catch(async e=>{throw Error((await m.getByRole("alert").textContent())||e.message)});
};
async function setRecord(p,record,{add=false,selectCat=false,conflict=false}={}){
 const m=await newEditor(p);
 if(add)await m.locator("button[data-anomaly-add]").click();
 await select(m,"artery",record.a);await select(m,"origin",record.origin);
 if(record.o!==undefined&&record.o!=="")await select(m,"ostium",record.o);
 if(record.course)await select(m,"course",record.course);
 if(record.height)await m.locator("[name=heightMm]").fill(record.height);
 for(const a of record.branches||[])await m.locator("[data-single-branch='"+a+"']").click();
 const controls={origin:await options(m,"origin"),ostium:await options(m,"ostium"),catheterized:await opts(m),course:await options(m,"course")};
 if(selectCat){
  const pill=m.getByRole("button",{name:"Ствол ЛКА",exact:true});
  await pill.click();assert.equal(await pill.getAttribute("aria-pressed"),"true");
 }
 controls.alert=await submit(m,{conflict});return controls;
}
const row=(p,k)=>p.locator("#arts .row[data-k='"+k+"']");
const finding=async(p,k,value="75")=>{const f=row(p,k).locator(".v").nth(1);await f.fill(value);await f.press("Tab")};
const enablePCI=async p=>{const b=p.locator("#stent");if(!(await b.isChecked())){const l=p.locator("label:has(>#stent)");if(!await l.isVisible())return false;await l.click();}return await b.isChecked()};
const addStent=async(p,k)=>{
 if(!await enablePCI(p))return false;
 const r=row(p,k), target=r.locator('[data-pd="1"]');if(!await r.isVisible())return false;
 await r.hover();if(!await target.isVisible()){const s=r.locator(".sti");if(!await s.isVisible())return false;await s.click();}
 if(!await target.isVisible())return false;
 await target.click();
 const e=p.locator(".srow[data-k='"+k+"'] .ent").last();await e.locator(".ez").fill("3028");await e.locator(".ez").press("Tab");return true;
};
const undo=async p=>{const b=p.locator("#undo");assert(await b.isEnabled());await b.click()};
const snapshot=p=>p.evaluate((id)=>{
 const six=Object.fromEntries(id.map(k=>[k,document.getElementById(k).value]));
 const guards=Object.fromEntries(id.map(k=>[k,{reason:ClinicalExport.reason(k)||"",disabled:document.querySelector('[data-c="'+k+'"]').disabled}]));
 const copy=Object.fromEntries(id.map(k=>[k,OwnText.copyValue(k)]));
 const g=KAGAnatomy.live(), roots=Object.fromEntries(Object.entries(g.arteries||{}).map(([k,a])=>[k,{status:a.status,root:a.root,ostium:a.ostium,path:a.path}]));
 return {six,guards,copy,records:g.records,roots,diagnosticOnly:g.diagnosticOnly,hidden:{GENFB:window.GENFB||0,ERRN:window.ERRN||0},rowVis:[...document.querySelectorAll("#arts .row")].filter(x=>x.offsetWidth>0).map(x=>x.dataset.k),guide:document.getElementById("cat").value};
},id);
const same=(a,b)=>{assert.deepEqual(a.six,b.six);assert.deepEqual(a.guards,b.guards);assert.deepEqual(a.records,b.records)};
const clips=async(p,target,state,cut=true)=>{
 const q=await p.context().newPage();
 try{
  await q.goto("data:text/html,<textarea aria-label='buffer'></textarea>");
  const t=q.getByRole("textbox");const marker="A0 контрольный буфер";
  async function seed(){await q.bringToFront();await t.fill(marker);await t.selectText();await q.keyboard.press("Control+c");await p.bringToFront()}
  async function read(){await q.bringToFront();await t.fill("");await t.focus();await q.keyboard.press("Control+v");const s=await t.inputValue();await p.bringToFront();return s}
  const b=p.locator("[data-c="+target+"]"), field=p.locator("#"+target), out={};
  if(await b.isVisible()&&!await b.isDisabled()){await seed();await b.click();await p.waitForFunction(k=>document.querySelector('[data-c="'+k+'"]').classList.contains("cpd"),target);out.button=await read();assert.equal(out.button,state.copy[target]);}
  for(const key of (cut?["c","x"]:["c"])){
   if(!await field.isVisible())continue;
   await seed();await field.focus();await field.selectText();await p.keyboard.press("Control+"+key);out[key]=await read();
   assert.equal(out[key],state.guards[target].reason?marker:(state.copy[target]||marker),"native "+key+" "+target);
  }
  return out;
 }finally{await q.close()}
};
const R=(a,origin,o,more={})=>({a,origin,o,...more});
const matrix=[
 ["ordinary",[],"ov"],
 ["owner-ov-right-true-blank",[R("ov","right-sinus")],"ov"],
 ["ov-right-separate-vtk",[R("ov","right-sinus","separate")],"vtk"],
 ["ov-from-rca-vtk",[R("ov","coronary")],"vtk"],
 ["lad-right-common-dv",[R("pm","right-sinus","common")],"dv"],
 ["rca-left-separate-zbv",[R("pka","left-sinus","separate")],"zbv"],
 ["ov-separate-course-guide",[R("ov","right-sinus","separate",{course:"retroaortic"})],"ov"],
 ["owner-ov-right-blank",[R("ov","right-sinus")],"ov"],
 ["ov-right-separate",[R("ov","right-sinus","separate")],"ov"],
 ["ov-right-common",[R("ov","right-sinus","common")],"ov"],
 ["ov-from-proximal-rca",[R("ov","coronary")],"ov"],
 ["lad-right-separate",[R("pm","right-sinus","separate")],"pm"],
 ["lad-right-common",[R("pm","right-sinus","common")],"pm"],
 ["lad-from-rca",[R("pm","coronary")],"pm"],
 ["rca-left-separate",[R("pka","left-sinus","separate")],"pka"],
 ["rca-left-common",[R("pka","left-sinus","common")],"pka"],
 ["lm-right-separate",[R("tr","right-sinus","separate")],"pm"],
 ["lm-right-common",[R("tr","right-sinus","common")],"ov"],
 ["ov-ascending-separate",[R("ov","ascending-aorta","separate",{height:"12"})],"ov"],
 ["ov-ascending-blank",[R("ov","ascending-aorta",undefined,{height:"12"})],"ov"],
 ["ov-high-unknown",[R("ov","high-takeoff")],"ov"],
 ["independent-lad-ov",[R("pm","right-sinus","separate"),R("ov","right-sinus","separate")],"ov"],
 ["ov-pulmonary",[R("ov","pulmonary-trunk")],"ov"],
 ["rca-from-lad",[R("pka","rare-pm")],"pka"],
 ["rca-from-ov",[R("pka","rare-ov")],"pka"],
 ["lm-from-rca",[R("tr","rare-pka")],"pm"],
 ["sca-right-confirmed",[R("single","right-sinus",undefined,{branches:["tr","pka"]})],"ov"],
 ["sca-left-separate-branches",[R("single","left-sinus",undefined,{branches:["pm","ov","pka"]})],"ov"]
];
async function context(b){
 const c=await b.newContext({viewport:{width:1600,height:1000},reducedMotion:"reduce"});
 const p=await c.newPage();p.setDefaultTimeout(7500);p.on("pageerror",e=>jsErrors.push(e.message));
 p.on("request",r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 p.on("dialog",d=>d.accept());await c.route(/^https?:/,r=>r.abort());
 const dev=await c.newCDPSession(p);await dev.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 await p.goto(pathToFileURL(path.resolve(file)).href);await p.locator("#dom").waitFor();
 return [c,p];
}
const focused=new Set(["ordinary","owner-ov-right-true-blank","ov-right-separate-vtk","ov-from-rca-vtk","lad-right-common-dv","rca-left-separate-zbv","ov-separate-course-guide","owner-ov-right-blank","ov-right-separate","ov-right-common","ov-from-proximal-rca","lad-right-separate","rca-left-separate","lm-right-separate","ov-ascending-separate","ov-pulmonary","ov-high-unknown","independent-lad-ov"]);
async function one(b,name,recs,target){
 const [c,p]=await context(b);
 try{
  const fresh=await snapshot(p), picks=[];
  for(const [i,r] of recs.entries())picks.push(await setRecord(p,r,{add:i>0,selectCat:name==="owner-ov-right-blank"}));
  const normal=await snapshot(p);if(["owner-ov-right-blank","ov-right-separate"].includes(name))await p.screenshot({path:path.join(out,name+"-normal.png")});
  if(recs.length&&focused.has(name)){
   await undo(p);const undone=await snapshot(p);
   if(recs.length===1)same(undone,fresh);
   await setRecord(p,recs.at(-1),{add:recs.length>1,selectCat:name==="owner-ov-right-blank"});
   same(await snapshot(p),normal);
  }
  const visible=await row(p,target).isVisible();
  if(visible)await finding(p,target);
  const stenosis=await snapshot(p);
  const added=visible&&await addStent(p,target);
  const pci=await snapshot(p);
  let manual=null;
  if(name==="ov-separate-course-guide"){
   assert.match(normal.six.o1,/Предположительно, ход ОВ ретроаортальный\./);
   assert.equal(pci.guide,"");
   const g=p.locator("#cat");await g.fill("AL 1");await g.press("Tab");
   manual=await snapshot(p);assert.match(manual.six.o2,/катетер 6F AL 1 установлен в устье ОВ/);
  }
  if(name.startsWith("owner-ov-right-")){
   assert.deepEqual(picks[0].catheterized,["Ствол ЛКА","ПКА"]);
   assert.doesNotMatch(normal.six.o1,/(?:Огибающая ветвь \(ОВ\)|Ветвь тупого края \(ВТК\)):/);
   const v=stenosis.six.o1;assert(v.indexOf("Огибающая ветвь (ОВ):")>v.indexOf("ЛЕВАЯ КОРОНАРНАЯ СИСТЕМА:"));assert(v.indexOf("Огибающая ветвь (ОВ):")<v.indexOf("ПРАВАЯ КОРОНАРНАЯ АРТЕРИЯ"));
   assert(added);assert.match(pci.guards.o2.reason,/Уточните устье артерии вмешательства/);
   await p.screenshot({path:path.join(out,name+"-pci.png")});
  }else if(["ov-right-separate","ov-right-common","ov-from-proximal-rca"].includes(name)){
   assert.match(normal.six.o1,/Огибающая ветвь \(ОВ\): стенотического поражения не выявлено\./);
   assert.match(normal.six.o1,/Ветвь тупого края \(ВТК\): стенотического поражения не выявлено\./);
   assert(normal.six.o1.indexOf("Огибающая ветвь (ОВ):")<normal.six.o1.indexOf("ПРАВАЯ КОРОНАРНАЯ АРТЕРИЯ"));
   const entry={"ov-right-separate":/установлен в устье ОВ/,"ov-right-common":/установлен в общее устье ПКА и ОВ/,"ov-from-proximal-rca":/установлен в устье ПКА/}[name];
   assert(added);assert.equal(pci.guards.o2.reason,"");assert.match(pci.six.o2,entry);
  }
  const native={};
  if(focused.has(name)){
   native.kag=await clips(p,"o1",pci,false);
   if(added)native.pci=await clips(p,"o2",manual||pci);
  }
  for(const stage of [fresh,normal,stenosis,pci])assert.deepEqual(stage.hidden,{GENFB:0,ERRN:0});
  return {name,recs,target,picks,visible,added,fresh,normal,stenosis,pci,manual,native};
 }finally{await c.close()}
}
async function lifecycle(b){
 const [c,p]=await context(b);
 try{
  const f=await snapshot(p);
  await setRecord(p,R("ov","right-sinus","separate"));const sep=await snapshot(p);
  await finding(p,"vtk","60");const child=await snapshot(p);assert.match(child.six.o1,/Ветвь тупого края \(ВТК\):[^\n]*60%/);
  const m=await newEditor(p);await select(m,"ostium","common");await submit(m);const common=await snapshot(p);
  assert.match(common.six.o1,/ОВ и ПКА отходят общим устьем/);
  await undo(p);same(await snapshot(p),child);
  const mm=await newEditor(p);await mm.locator("[data-anomaly-remove]").first().click();await submit(mm);const removed=await snapshot(p);
  assert.equal(removed.records.length,0);await undo(p);same(await snapshot(p),child);
  const cancel=await newEditor(p);await select(cancel,"ostium","common");await p.keyboard.press("Escape");await cancel.waitFor({state:"hidden"});same(await snapshot(p),child);
  return {f,sep,child,common,removed,restored:true,cancel:true};
 }finally{await c.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:["--no-sandbox","--disable-dev-shm-usage","--disable-background-networking"]});
 let life=null;
 const save=()=>fs.writeFileSync(path.join(out,"a0-baseline.json"),JSON.stringify({sha256:hash(fs.readFileSync(file)),browser:b.version(),captures,failures,network,jsErrors,lifecycle:life},null,2)+"\n");
 try{
  for(const [name,recs,target] of matrix){
   if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))continue;
   try{captures.push(await one(b,name,recs,target));console.log("PASS",name);}
   catch(e){failures.push({name,error:String(e.stack||e)});console.error("FAIL",name,e.message)}
   save();
  }
  if(!process.env.ONLY||/lifecycle/.test(process.env.ONLY)){
   try{life=await lifecycle(b);console.log("PASS lifecycle")}
   catch(e){failures.push({name:"lifecycle",error:String(e.stack||e)});console.error("FAIL lifecycle",e.message)}
  }
  save();assert.deepEqual(jsErrors,[]);assert.deepEqual(network,[]);assert.deepEqual(failures,[]);console.log("TOTAL",captures.length,"+ lifecycle",!!life,b.version());
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
