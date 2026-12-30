const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const {add}=require("../01-wires/qa.cjs");
const files={candidate:process.env.KAG,base:process.env.BASE},out=process.env.QA_OUT;
if(!files.candidate||!files.base||!out)throw Error("KAG BASE QA_OUT required");
fs.mkdirSync(out,{recursive:true});
const errors=[],requests=[],rows=[];
async function fixture(browser,fn,which="candidate",cfg={}){
 const {zoom=1,theme="light",...viewportCfg}=cfg;
 const c=await browser.newContext({viewport:{width:1632,height:1100},reducedMotion:"reduce",...viewportCfg}),p=await c.newPage();
 p.setDefaultTimeout(13000);p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",d=>d.accept());p.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
 try{
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(z=>localStorage.setItem("kagZoom",String(z)),zoom);
  await p.goto(pathToFileURL(path.resolve(files[which])).href);
  await (await c.newCDPSession(p)).send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
  await p.evaluate(theme=>{document.documentElement.dataset.theme=theme;window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();$("#stent").checked=true;upd()},theme);
  return await fn(p);
 }finally{await c.close()}
}
const pop=p=>p.locator("#evpop"),close=p=>pop(p).locator("[data-evx]").click(),chip=(p,id)=>p.locator('#stline .mb.ev[data-seq="v-'+id+'"]'),open=(p,id)=>chip(p,id).click(),grade=(p,v)=>pop(p).locator('[data-gptimi="'+v+'"]').click(),selected=(p,v)=>pop(p).locator('[data-gptimi="'+v+'"]').getAttribute("aria-pressed");
async function addEvent(p,type,vessel,order,fields={}){
 return p.evaluate(({type,vessel,order,fields})=>{const x=EVADD(type,vessel);if(order!=null)$(".evo",x.d).value=String(order);
  for(const [k,v] of Object.entries(fields))if(k==="nrof")x.d.dataset.nrof=v;else $("."+k,x.d).value=v;
  upd();return x.id},{type,vessel,order,fields});
}
async function stents(p,ops){
 const rows=[];
 for(const [k,num] of ops){const e=await add(p,k);rows.push([k,await e.getAttribute("data-seq"),num])}
 await p.evaluate(rows=>{for(const [k,seq,num] of rows)$(`.srow[data-k="${k}"] .ent[data-seq="${seq}"] .eord`).value=String(num);upd()},rows);
}
const read=(p,id="o2")=>p.locator("#"+id).inputValue();
const control=t=>[...t.matchAll(/На контрольной ангиограмме[^.]+\./g)].map(m=>m[0]);
const roman=["0","I","II","III"];
const check=(t,a,v)=>assert.match(t,new RegExp(a+" TIMI "+v+"[.,;]"),t);
async function nr(p,k,order,nk="n0",nrr="2",pap=true){return addEvent(p,"nr",k,order,{nrk:nk,nrr,d_pap:pap?"1":""})}
function flowPrefix(t){assert.match(t,/Интракоронарно введен папаверин с восстановлением кровотока до TIMI II\./);assert.match(t,/Начата внутривенная инфузия эптифибатида \(Интегрилин\) по схеме \(см\. запись анестезиолога\)\./);assert.doesNotMatch(t,/на фоне инфузии|эптифибатида[^.]*восстановлением/i);}
async function sample(p){
 await p.evaluate(()=>{const r=row("pm");$(".occ",r).checked=true;$(".ot",r).value="a";$$(".oc",r)[0].checked=true;$("#oks").checked=true;upd()});
 await stents(p,[["pm",10],["pm",20]]);
 const id=await nr(p,"pm",30);
 await open(p,id);await pop(p).locator("[data-nrgp]").click();
 await pop(p).waitFor();await close(p);
 return await p.evaluate(()=>window.EVL.find(x=>x.t==="gp"&&!x.prim).id);
}
async function gp(p,order,properties){return addEvent(p,"gp",null,order,properties)}
async function mode(p,s){await p.locator("#km-toggle").click();await p.locator('[data-kmode="'+s+'"]').click()}
async function nativeCopy(p,id){
 const q=await p.context().newPage();
 try{
  await q.goto("data:text/html,<textarea aria-label='buffer'></textarea>");
  const t=q.getByRole("textbox");await t.fill("independent");await t.selectText();await q.keyboard.press("Control+c");
  await p.bringToFront();await p.evaluate(()=>setTab("out"));
  const f=p.locator("#"+id);
  if(await f.isVisible()){await f.focus();await f.selectText()}
  else await p.evaluate(id=>{const e=$('[data-own-content='+id+']'),r=document.createRange(),s=getSelection();e.focus();r.selectNodeContents(e);s.removeAllRanges();s.addRange(r)},id);
  await p.keyboard.press("Control+c");await q.bringToFront();await t.fill("");await t.focus();await q.keyboard.press("Control+v");
  return await t.inputValue()
 }finally{await q.close();await p.bringToFront()}
}
async function group(b,name,fn,which,cfg){
 if(process.env.ONLY&&!new RegExp(process.env.ONLY,"i").test(name))return;
 try{await fixture(b,fn,which,cfg);rows.push({name,pass:true});console.log("PASS",name)}catch(e){rows.push({name,pass:false,error:String(e.stack||e)});console.error("FAIL",name,e)}
}
const btn=(p,id)=>p.locator('[data-c="'+id+'"]'),note=(p,id)=>p.locator("#occ-copy-"+id),text=read;
const notice=/IIb\/IIIa: уточните артерию/;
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
 const original=window.qaClipboardOriginal??=( {write:navigator.clipboard.writeText.bind(navigator.clipboard),exec:document.execCommand.bind(document)} );
 const real=original.write,realExec=original.exec;
 window.exportTest={writes:[],fallback:0};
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

const mark=async(p,field,kind)=>p.evaluate(([field,kind])=>{
 const root=$('#manual-text-compare [data-manual-text-field='+field+']'),a=$(".manual-text-old",root),b=$(".manual-text-new",root),r=document.createRange(),s=getSelection();s.removeAllRanges();
 if(kind==="cross"){r.setStart(a,0);r.setEnd(b,b.childNodes.length)}
 else r.selectNodeContents(kind==="old"?a:b);
 s.addRange(r)
},[field,kind]);
async function naturalGp(p){
 await p.locator("#stline [data-stpop]").click();await p.locator('#stadd [data-addev="gp"]').click();await pop(p).waitFor();
 return pop(p).getAttribute("data-id")
}
async function pickTarget(p,k){
 const button=pop(p).locator('[data-gptarget="'+k+'"]');if(await button.count()){await button.click();return}const s=pop(p).locator(".gp-timi-target");await s.click();
 await p.locator('#accpop .aci[data-v="'+k+'"]').click();
}
const deleteStent=async(e)=>{await e.locator("[data-del]").click()};
const pin=async(p,id)=>p.evaluate(id=>{const x=window.EVL.find(e=>e.id===id);const s=x.prim?$(`.srow[data-k="${x.k}"] .acs`):x.d;return {target:$(".gptarget",s)?.value,route:$(".gproute",s)?.value,grade:$(".gptimi",s).value,plan:x.gpPlan}},id);
const pending=async(p,id="o2")=>p.evaluate(id=>ClinicalExport.reason(id),id);
const nativeDenied=async(p,cb,id,what="c")=>{
 await cb.seed();
 await p.evaluate(id=>{getSelection().removeAllRanges();const f=$("#"+id),own=$('[data-own-content='+id+']');
  if(f.getClientRects().length){f.focus();f.select()}else if(own){const r=document.createRange(),sel=getSelection();own.focus();r.selectNodeContents(own);sel.addRange(r)}
 },id);
 await p.keyboard.press("Control+"+what);assert.equal(await cb.read(),ext,id+" "+what);
};

const art=(p,k)=>p.locator('#arts .row[data-k='+k+']');
async function openDetails(p,k){
 const r=art(p,k);await r.hover();if(!await r.evaluate(e=>e.classList.contains("open")))await r.locator(".mo").click();
}
async function setMotherGraft(p,m){
 await p.locator("#addt").click();await p.locator("#addg").click();
 await p.locator('#graft-targets label:has(>[data-graft-target="'+m+'"])').click();
 await p.locator('#graft-targets button[value="apply"]').click();
 await openDetails(p,m);
 const r=art(p,m);await r.locator("label:has(>.occ)").click();
 await r.locator("label:has(>.oc)").last().click();
 await p.evaluate(()=>upd());
}
async function graftCase(p,m,k){
 await setMotherGraft(p,m);await add(p,k);
 const f=art(p,k).locator(".gfd");assert(await f.count());
 if(!await f.isVisible())await openDetails(p,k);
 return f;
}
async function toggleGraft(p,k){
 const r=art(p,k);await r.hover();
 let l=r.locator("label:has(>.gfd)");
 if(!await l.isVisible())await openDetails(p,k);
 await l.click();
}
async function actualRoute(p,k){return p.evaluate(k=>({via:RVG(k),gfd:gfdOn(k),graft:hasG(MOM[k]),k}),k)}

async function competing(p,m,k){
 await graftCase(p,m,k);await toggleGraft(p,k);
 const graft=p.locator('.srow[data-k='+k+'] .ent').last();
 const native=await add(p,m,k);
 return {graft,native};
}
async function naturalFlow(p,k,type="nr",place=null){
 if(place){
  const seq=await place.getAttribute("data-seq");
  const chip=p.locator('#stline .mb[data-seq="'+seq+'"]');
  await chip.locator("[data-ins]").click();
 }else await p.locator("#stline [data-stpop]").click();
 await p.locator('#stadd [data-addev="'+type+'"]').click();await pop(p).waitFor();
 const id=await pop(p).getAttribute("data-id");
 await pop(p).locator(".evks").selectOption(k);
 if(type==="nr"){
  await pop(p).locator('[data-nk="nrk"][data-nv="n0"]').click();
  await pop(p).locator('label:has(>[data-nf="d_pap"])').click();
  await pop(p).locator('[data-nk="nrr"][data-nv="2"]').click();
 }
 return id;
}
async function linkGp(p,source){
 if(await pop(p).getAttribute("data-id")!==source){await close(p);await open(p,source)}
 await pop(p).locator("[data-nrgp]").click();
 await p.waitForTimeout(100);await close(p);
 return p.evaluate(()=>window.EVL.find(x=>x.t==="gp"&&!x.prim).id)
}
async function chronology(p){return p.evaluate(()=>({stents:$$(".srow .ent").map(e=>({k:e.closest(".srow").dataset.k,via:RVG(e.closest(".srow").dataset.k),o:$(".eord",e).value,to:$(".etx",e)?.checked?$(".exb",e).value:""})),events:window.EVL.map(e=>({id:e.id,k:e.k,t:e.t,o:e.el.value,placement:GpTimiPlaceField(e)?.value,linked:e.d?.dataset.nrof,source:e.d?$(".timisource",e.d)?.value:null,plan:e.gpPlan}))}))}

async function naturalStandalone(p,place=null){
 if(!place)return naturalGp(p);
 const seq=await place.getAttribute("data-seq");await p.locator('#stline .mb[data-seq="'+seq+'"] [data-ins]').click();
 await p.locator('#stadd [data-addev="gp"]').click();await pop(p).waitFor();return pop(p).getAttribute("data-id")
}
async function linkAspiration(p,lead){
 await open(p,lead);await pop(p).locator("[data-deta]").click();await p.waitForTimeout(100);await close(p);
 const id=await p.evaluate(()=>window.EVL.find(x=>x.t==="ta"&&!x.prim).id);
 await open(p,id);await pop(p).locator('[data-nk="tat"][data-nv="2"]').click();await close(p);return id;
}
async function primaryGp(p,k){
 await p.evaluate(k=>{const r=row(k);$(".occ",r).checked=true;$(".ot",r).value="a";$$(".oc",r)[0].checked=true;$("#oks").checked=true;upd();const c=$(`.srow[data-k=${k}] .acs .gp`);c.click();upd()},k);
 return "gp-"+k;
}
async function moveEvent(p,id,dst,after=true){
 const anchor=typeof dst==="string"?dst:await dst.getAttribute("data-seq");
 await p.evaluate(({id,anchor,event,after})=>{const a=EVBY[id],b=event?EVBY[anchor]:entBy(anchor);stMove(a,b,after);upd()},{id,anchor,event:typeof dst==="string",after});
}
async function sourceCase(p,m,k,type,steps,place=null){
 let id,lead=null,asp=null;
 if(type==="standalone"){
  id=await naturalStandalone(p,place);await close(p);
 }else if(type==="primary"){
  id=await primaryGp(p,k);if(place)await moveEvent(p,id,place);
 }else{
  lead=await naturalFlow(p,k,type==="linked-NR"?"nr":"de",place);id=await linkGp(p,lead);
  if(type==="linked-DE+TA")asp=await linkAspiration(p,lead);
 }
 return {id,lead,asp,type}
}
async function placeSource(p,c,anchor){
 if(c.lead){
  await moveEvent(p,c.lead,anchor);
  await moveEvent(p,c.id,c.lead);
  if(c.asp)await moveEvent(p,c.asp,c.id);
 }else await moveEvent(p,c.id,anchor);
}
async function selectGrade(p,c,grade_){
 await open(p,c.id);await grade(p,grade_);await close(p);
}
async function explicitSelect(p,c,k){
 await open(p,c.id);
 if(!(await pin(p,c.id)).target)await pickTarget(p,k);
 await close(p);
}
function expectTwo(t,label,grade_,selected){
 const cs=control(t);assert.equal(cs.length,2,t);
 // The actual earlier route's report is not rewritten by the later one.
 check(cs[selected],label,roman[+grade_]);
 assert.doesNotMatch(cs[1-selected],new RegExp(label+" TIMI "+roman[+grade_]+"[.,;]"),t);
}
async function main(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
 for(const [m,k,label,grade_] of [["pm","dv","ДВ","1"],["ov","vtk","ВТК","0"]])await group(b,`parent linked NR competing ${m}/${k}`,async p=>{
  await competing(p,m,k);
  const lead=await naturalFlow(p,k);
  console.log("before link",JSON.stringify(await chronology(p)));
  const id=await linkGp(p,lead);
  console.log("after link",JSON.stringify(await chronology(p)));
  await open(p,id);await grade(p,grade_);await close(p);
  assert.equal((await pin(p,id)).plan.system,"G"+m);
  assert.equal(await pending(p),"");
  const t=await nativeCopy(p,"o2");assert.match(t,/папаверин с восстановлением кровотока до TIMI II/);
  const cs=control(t);assert(cs.length>=2,t);check(cs.at(-1),label,roman[+grade_]);
  fs.writeFileSync(path.join(out,`parent-linked-${k}.txt`),t);
  fs.writeFileSync(path.join(out,`parent-chronology-${k}.json`),JSON.stringify(await chronology(p),null,2));
 },"base");

 for(const [m,k,g] of [["pm","dv","1"],["ov","vtk","0"]])await group(b,`corrected linked NR competing ${m}/${k}`,async p=>{
  await competing(p,m,k);const lead=await naturalFlow(p,k);const id=await linkGp(p,lead);
  assert.equal(await p.evaluate(id=>window.EVL.find(x=>x.id===id).d.querySelector(".timiplace").value,lead),"auto");
  await open(p,id);await grade(p,g);await close(p);
  const state=await pin(p,id);assert.equal(state.grade,g);assert.equal(state.target,"");assert.equal(state.plan.target,null);
  assert.match(await pending(p),notice);
  const cb=await clipboard(b,p);try{await p.evaluate(()=>setTab("out"));await denied(p,cb,"o2",notice);await nativeDenied(p,cb,"o2");await nativeDenied(p,cb,"o2","x")}finally{await cb.close()}
  fs.writeFileSync(path.join(out,`corrected-blocked-${k}.json`),JSON.stringify(await chronology(p),null,2));
 });

 // Matrix: every source type, both mirrored grafts, unplaced ambiguity,
 // then explicitly resolve native and graft paths in the same case.
 for(const [m,k,label,grade_] of [["pm","dv","ДВ","1"],["ov","vtk","ВТК","0"]])
 for(const type of ["standalone","linked-NR","linked-DE+TA","primary"])await group(b,`source matrix ${m}/${k} ${type}`,async p=>{
  const steps=await competing(p,m,k);const c=await sourceCase(p,m,k,type,steps);
  await selectGrade(p,c,grade_);
  let st=await pin(p,c.id);assert.equal(st.grade,grade_);assert.equal(st.target,"");assert.equal(st.plan.target,null);
  assert(!st.plan.choices.includes(k));assert.match(await pending(p),notice);
  const cb=await clipboard(b,p);
  try{
   await p.evaluate(()=>setTab("out"));await denied(p,cb,"o2",notice);await nativeDenied(p,cb,"o2","x");
   if(type==="linked-NR"&&m==="pm"){
    await mode(p,"one");await denied(p,cb,"o2",notice);await nativeDenied(p,cb,"o2","x");
    await mode(p,"dual");
   }
   await p.evaluate(()=>setTab("in"));
   // Operator explicitly places the actual source after the native crossover.
   await placeSource(p,c,steps.native);
   st=await pin(p,c.id);
   assert(st.plan.choices.includes(k),JSON.stringify(await chronology(p)));
   assert.equal(st.target,"");assert.match(await pending(p),notice);
   await explicitSelect(p,c,k);st=await pin(p,c.id);
   assert.equal(st.plan.system,"L",JSON.stringify(await chronology(p)));
   assert.equal(await pending(p),"");
   const native=await read(p);
   expectTwo(native,label,type==="linked-DE+TA"?"2":grade_,1);
   if(type==="linked-NR")assert.match(native,/папаверин с восстановлением кровотока до TIMI II/);
   if(type==="linked-DE+TA"){assert.match(native,/тромбаспирация/);assert.equal((native.match(/инфузия эптифибатида/gi)||[]).length,1)}
   fs.writeFileSync(path.join(out,`${m}-${type}-native.txt`),native);
   await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2");
   await p.evaluate(()=>setTab("in"));
   // Move the source to the other actual implant. Between its two paths the
   // user-selected physical anchor is stronger than an auto-generated rank.
   await placeSource(p,c,steps.graft);
   st=await pin(p,c.id);assert.equal(st.grade,grade_);assert.equal(st.target,"");
   assert.match(await pending(p),notice);
   assert(st.plan.choices.includes(k),JSON.stringify(await chronology(p)));
   await explicitSelect(p,c,k);st=await pin(p,c.id);
   assert.equal(st.plan.system,"G"+m,JSON.stringify(await chronology(p)));assert.equal(await pending(p),"");
   const graft=await read(p);expectTwo(graft,label,type==="linked-DE+TA"?"2":grade_,0);
   if(type==="linked-NR")assert.match(graft,/папаверин с восстановлением кровотока до TIMI II/);
   if(type==="linked-DE+TA")assert.equal((graft.match(/инфузия эптифибатида/gi)||[]).length,1);
   fs.writeFileSync(path.join(out,`${m}-${type}-graft.txt`),graft);
   fs.writeFileSync(path.join(out,`${m}-${type}-chronology.json`),JSON.stringify(await chronology(p),null,2));
   await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2");
   await p.evaluate(()=>setTab("in"));
   // Grade clearing is always an explicit opt-out, not an automatic remap.
   await open(p,c.id);await grade(p,"");await close(p);assert.equal(await pending(p),"");
  }finally{await cb.close()}
 });
 for(const [m,k,label] of [["pm","dv","ДВ"],["ov","vtk","ВТК"]])await group(b,`same graft path dedup ${m}/${k}`,async p=>{
  await graftCase(p,m,k);await toggleGraft(p,k);await add(p,k);
  const lead=await naturalFlow(p,k),id=await linkGp(p,lead);await open(p,id);await grade(p,"1");await close(p);
  const st=await pin(p,id);assert.equal(st.target,k);assert.equal(st.plan.system,"G"+m);assert.equal(await pending(p),"");
  const t=await read(p);assert.equal(control(t).length,1,t);check(control(t)[0],label,"I");
 });
 await group(b,"linked grade pending after competing path inserted; deferred fallback and deletion/re-add Undo",async p=>{
  await graftCase(p,"pm","dv");await toggleGraft(p,"dv");
  const lead=await naturalFlow(p,"dv"),id=await linkGp(p,lead);await open(p,id);await grade(p,"1");await close(p);
  const old=await pin(p,id);assert.equal(old.plan.system,"Gpm");
  const cb=await clipboard(b,p);try{
   await p.evaluate(()=>setTab("out"));await cb.seed();await hook(p,"later");await btn(p,"o2").click();
   assert.equal(await p.evaluate(()=>exportTest.writes.length),1);
   await p.evaluate(()=>setTab("in"));const h=await p.evaluate(()=>HIST.length);const native=await add(p,"pm","dv");
   assert.equal((await pin(p,id)).target,"");assert.match(await pending(p),notice);
   await p.evaluate(()=>exportTest.reject());await p.waitForTimeout(100);assert.equal(await p.evaluate(()=>exportTest.fallback),0);assert.equal(await cb.read(),ext);
   while(await p.evaluate(()=>HIST.length)>h)await p.locator("#undo").click();
   assert.equal((await pin(p,id)).route,old.route);assert.equal(await pending(p),"");
   const conflict=await add(p,"pm","dv");assert.equal((await pin(p,id)).target,"");await deleteStent(conflict);
   assert.equal((await pin(p,id)).target,"");assert.match(await pending(p),notice);await explicitSelect(p,{id},"dv");assert.equal(await pending(p),"");
   await p.evaluate(()=>setTab("out"));await hook(p,"fallback");await allowed(p,cb,"o2",{fallback:true});
  }finally{await cb.close()}
 });
 await group(b,"source linked activation/deactivation and Undo preserve pending and blank authority",async p=>{
  await competing(p,"pm","dv");const lead=await naturalFlow(p,"dv"),id=await linkGp(p,lead);
  await selectGrade(p,{id},"1");assert.match(await pending(p),notice);
  await open(p,lead);await pop(p).locator("[data-nrgp]").click();await close(p);assert.equal(await pending(p),"");
  await p.locator("#undo").click();assert.match(await pending(p),notice);assert.equal((await pin(p,id)).grade,"1");
  await open(p,id);await grade(p,"");await close(p);assert.equal(await pending(p),"");
 });
 await group(b,"primary activation/deactivation clears explicit pending grade; Undo restores it",async p=>{
  await competing(p,"ov","vtk");const id=await primaryGp(p,"vtk");await selectGrade(p,{id},"0");assert.match(await pending(p),notice);
  await p.evaluate(()=>$(".srow[data-k=vtk] .acs .gp").click());assert.equal(await pending(p),"");
  await p.locator("#undo").click();assert.match(await pending(p),notice);assert.equal((await pin(p,id)).grade,"0");
 });
 await group(b,"linked source and its GP blank preserve every output and warning in competing graft case",async p=>{
  const sample=async p=>{await competing(p,"pm","dv");const n=await naturalFlow(p,"dv","de"),g=await linkGp(p,n);await linkAspiration(p,n);return p.evaluate(()=>Object.fromEntries(["o1","o2","o3","o4","o5","o6"].map(id=>[id,$("#"+id).value]).concat([["warn",WARN.map(x=>x.t)]])))};
  const expected=await fixture(b,sample,"base");assert.deepEqual(await sample(p),expected);
 });

 for(const [m,k,label] of [["pm","dv","ДВ"],["ov","vtk","ВТК"]])await group(b,`two documented no-reflow results independently staged ${m}/${k}`,async p=>{
  const steps=await competing(p,m,k);
  const prior=await naturalFlow(p,k,"nr");await close(p);await moveEvent(p,prior,steps.graft);
  const later=await naturalFlow(p,k,"nr");await close(p);await moveEvent(p,later,steps.native);await open(p,later);const id=await linkGp(p,later);
  await selectGrade(p,{id},"3");await explicitSelect(p,{id},k);
  assert.equal((await pin(p,id)).plan.system,"L",JSON.stringify(await chronology(p)));
  assert.equal(await pending(p),"");
  const t=await read(p),cs=control(t);assert.equal(cs.length,2,t);
  check(cs[0],m==="pm"?"МКШ к ПМЖВ":"АКШ к ОВ","II");check(cs[1],label,"III");
  assert.match(t,/папаверин с восстановлением кровотока до TIMI II/);
  const cb=await clipboard(b,p);try{await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2")}finally{await cb.close()}
  fs.writeFileSync(path.join(out,`two-staged-${k}.txt`),t);
 });

 await group(b,"equal-order competing paths cannot become a linked source route by sort order",async p=>{
  await competing(p,"pm","dv");
  await p.evaluate(()=>{$$(".srow .ent").forEach(e=>$(".eord",e).value="10");upd()});
  const lead=await nr(p,"dv",11),id=await gp(p,12,{nrof:lead});
  await selectGrade(p,{id},"1");const state=await pin(p,id);assert.equal(state.target,"");assert.match(await pending(p),notice);
 });
 await group(b,"anomalous origin with competing native/graft linked source: actual native path only after placement",async p=>{
  await p.locator("#kag-anomaly-toggle").click();const menu=p.locator("#kag-anomaly-editor");
  for(const [name,v] of Object.entries({artery:"pka",origin:"left-sinus",ostium:"separate"}))await menu.locator('[name="'+name+'"]').selectOption(v);
  await menu.locator("button[type=submit]").click();await menu.waitFor({state:"hidden"});
  const steps=await competing(p,"pm","dv");
  const lead=await naturalFlow(p,"dv"),id=await linkGp(p,lead);
  await selectGrade(p,{id},"1");assert.equal((await pin(p,id)).target,"");assert.match(await pending(p),notice);
  await placeSource(p,{id,lead},steps.native);await explicitSelect(p,{id},"dv");
  const p_=await pin(p,id);assert.match(p_.plan.system,/^A:L:/);assert.equal(p_.plan.target,"dv");
  const t=await read(p),cs=control(t);assert.equal(cs.length,2,t);check(cs[1],"ДВ","I");
  fs.writeFileSync(path.join(out,"anomalous-competing-native.txt"),t);
  await p.evaluate(()=>{const a=$("#cat"),b=$("#cat2");a.value="IMA";a.dataset.t="1";b.value="EBU 3,5";b.dataset.t="1";$("#c2on").checked=true;upd()});
  const cb=await clipboard(b,p);try{await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2")}finally{await cb.close()}
 });

 for(const [ttg,acute] of [[4,false],[5,true]])await group(b,`initial ribbon GP keeps massive thrombosis TTG ${ttg}`,async p=>{
  const sample=async p=>{
   const e=await add(p,"pm");
   await p.evaluate(({ttg,acute})=>{const r=row("pm");$("#oks").checked=true;
    if(acute){$(".occ",r).checked=true;$(".ot",r).value="a";$$(".oc",r)[0].checked=true}
    else{$(".thr",r).checked=true;$(".ttg",r).value=String(ttg);$$(".tv",r)[0].value="90"}
    upd()
   },{ttg,acute});
   const id=await naturalGp(p);await close(p);await moveEvent(p,id,e,false);
   return {id,text:await read(p)}
  };
  const expected=`В связи с ангиографическими признаками массивного тромбоза ПМЖВ (TTG ${ttg}) начата внутривенная инфузия эптифибатида (Интегрилин) по схеме (см. запись анестезиолога).`;
  const base=await fixture(b,sample,"base"),actual=await sample(p);
  assert.equal(actual.text,base.text);assert(actual.text.includes(expected),actual.text);
  await selectGrade(p,{id:actual.id},"3");await explicitSelect(p,{id:actual.id},"pm");
  assert.equal(await pending(p),"");const gradeText=await read(p);assert(gradeText.includes(expected),gradeText);
  const c=await nativeCopy(p,"o2");assert(c.includes(expected),c);
  fs.writeFileSync(path.join(out,`initial-GP-TTG-${ttg}.txt`),c);
 });
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);assert(rows.every(r=>r.pass),JSON.stringify(rows.filter(r=>!r.pass)));
  console.log("Total",rows.length,"scenario groups; 0 JS errors, 0 HTTP");
 }finally{fs.writeFileSync(path.join(out,"groups.json"),JSON.stringify({rows,errors,requests},null,2)+"\n");await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
