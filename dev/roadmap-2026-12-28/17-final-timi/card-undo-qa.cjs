const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const {add}=require("../01-wires/qa.cjs");
const files={candidate:process.env.KAG,base:process.env.BASE},out=process.env.QA_OUT;
if(!files.candidate||!files.base||!out)throw Error("KAG BASE QA_OUT required");
fs.mkdirSync(out,{recursive:true});
const errors=[],requests=[],rows=[];
async function fixture(browser,fn,which="candidate",cfg={}){
 const {zoom=1,theme="light",...viewportCfg}=cfg;
 const c=await browser.newContext({viewport:{width:1632,height:1100},reducedMotion:"reduce",...viewportCfg}),p=await c.newPage();
 p.setDefaultTimeout(30000);p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",d=>d.accept());p.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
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

const setAcute=async(p,k)=>p.evaluate(k=>{const r=row(k);$(".occ",r).checked=true;$(".ot",r).value="a";$$(".oc",r)[0].checked=true;$("#oks").checked=true;upd()},k);
async function setup(p,m,k,type,order){
 await graftCase(p,m,k);await toggleGraft(p,k);
 const graft=p.locator('.srow[data-k='+k+'] .ent').last();
 if(type==="primary")await setAcute(p,k);
 let native=null;
 if(order!=="single"){
  // The other route treats another artery, not the same child. This makes
  // the primary GP's documented child route unique without guessing.
  native=await add(p,m);
  if(order==="native-first")await p.evaluate(([a,b])=>{stMove(entBy(a),entBy(b),false);upd()},[await native.getAttribute("data-seq"),await graft.getAttribute("data-seq")]);
 }
 const lead=await naturalFlow(p,k,type==="linked-DE+TA"?"de":"nr");await close(p);await moveEvent(p,lead,graft);
 let asp=null;
 if(type==="linked-DE+TA"){asp=await linkAspiration(p,lead);await moveEvent(p,asp,lead)}
 return {graft,native,lead,asp};
}
async function create(p,k,type,s){
 let id;
 if(type==="primary"){id=await primaryGp(p,k);await moveEvent(p,id,s.lead)}
 else if(type==="standalone"){id=await naturalStandalone(p);await close(p);await moveEvent(p,id,s.lead)}
 else{await open(p,s.lead);id=await linkGp(p,s.lead);await moveEvent(p,id,s.lead);if(s.asp)await moveEvent(p,s.asp,id)}
 return id;
}
async function removeGp(p,k,type,id,lead){
 if(type==="primary"){await p.evaluate(k=>$(".srow[data-k="+k+"] .acs .gp").click(),k)}
 else if(type==="standalone"){await open(p,id);await pop(p).locator("[data-evdel]").click()}
 else{await open(p,lead);await pop(p).locator("[data-nrgp]").click();await close(p)}
}
function stageAssert(t,m,k,order,type,grade_=null){
 const cs=control(t),n=order==="single"?1:2;assert.equal(cs.length,n,t);
 const i=order==="native-first"?1:0,c=cs[i],g=m==="pm"?"МКШ к ПМЖВ":"АКШ к ОВ",l=k==="dv"?"ДВ":"ВТК";
 if(grade_===null){assert.match(c,new RegExp(g));if(type!=="linked-DE+TA")check(c,g,"II")}
 else check(c,l,type==="linked-DE+TA"?"II":roman[+grade_]);
 const s=type==="linked-DE+TA"?"тромбаспирация":"папаверин";assert(t.indexOf(s)>=0&&t.indexOf(s)<t.indexOf(c),t);
 return cs;
}

const snapshot=async(p,k)=>p.evaluate(k=>{const d=$(`.srow[data-k="${k}"] .acs`);return {h:HIST.length,sig:HIST.at(-1).sig,checked:$(".gp",d).checked,fields:Object.fromEntries(["gpd","gpo","gpplace","gptimi","gptarget","gproute"].map(f=>[f,$("."+f,d).value])),timeline:(window.EVL||[]).map(x=>[x.id,x.el?.value]),outputs:["o1","o2","o3","o4","o5","o6"].map(id=>$("#"+id).value)}},k);
const restored=(before,after)=>assert.deepEqual(after,before);
async function actualRemove(p,k,id,method){
 if(method==="card"){await open(p,id);const button=pop(p).locator("[data-evdel]");assert.match(await button.textContent(),/убрать/i);return button.click()}
 const label=p.locator(`.srow[data-k="${k}"] .gpw`);assert.equal(await label.isVisible(),true);assert(await label.locator(".gp").isChecked());await label.click();
}
async function actualCopy(b,p){const cb=await clipboard(b,p);try{await p.evaluate(()=>setTab("out"));return await allowed(p,cb,"o2")}finally{await cb.close();await p.evaluate(()=>setTab("in"))}}
async function main(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
 for(const [m,k] of [["pm","dv"],["ov","vtk"]])for(const g of process.env.PARENT_REPRO?["0"]:["0",""])for(const method of process.env.PARENT_REPRO?["card"]:["card","checkbox"])await group(b,`${m}/${k} ${method} TIMI ${g||"blank"}`,async p=>{
  const s=await setup(p,m,k,"primary","single"),prior=await read(p),id=await create(p,k,"primary",s);if(g!==""){await selectGrade(p,{id},g);await explicitSelect(p,{id},k)}
  const before=await snapshot(p,k),graded=await read(p);assert(before.h<38);assert.equal(before.checked,true);assert(before.fields.gpo);assert.equal(before.fields.gptimi,g);assert.equal(await pending(p),"");stageAssert(graded,m,k,"single","primary",g===""?null:g);assert.match(graded,/инфузия эптифибатида/i);
  assert.equal(await actualCopy(b,p),graded);
  // Use the real saved-card X and the actual checkbox label, not a
  // synthetic change or direct state mutation at the deletion boundary.
  await actualRemove(p,k,id,method);const deleted=await snapshot(p,k),deletedText=await read(p);assert.equal(deleted.checked,false);assert.equal(deleted.fields.gptimi,"");assert.equal(deleted.fields.gptarget,"");assert.equal(deleted.fields.gproute,"");assert.equal(await chip(p,id).count(),0);assert.doesNotMatch(deletedText,/инфузия эптифибатида/i);assert.equal(deletedText,prior);assert.equal(await actualCopy(b,p),deletedText);
  if(method==="card")assert.equal(deleted.fields.gpo,"");else assert.equal(deleted.fields.gpo,before.fields.gpo);
  assert.equal(deleted.fields.gpplace,before.fields.gpplace);assert.equal(deleted.fields.gpd,before.fields.gpd);
  assert.equal(deleted.h-before.h,process.env.PARENT_REPRO?2:1,JSON.stringify({before:before.h,after:deleted.h}));
  await p.locator("#undo").click();const undo1=await snapshot(p,k),undoText=await read(p);assert.equal(await actualCopy(b,p),undoText);
  if(process.env.PARENT_REPRO){assert.equal(undo1.checked,false);assert.equal(await chip(p,id).count(),0);assert.equal(undoText,prior);await p.locator("#undo").click();restored(before,await snapshot(p,k));assert.equal(await actualCopy(b,p),graded)}
  else{restored(before,undo1);assert.equal(await chip(p,id).count(),1);assert.equal(undoText,graded);await open(p,id);assert.equal(await selected(p,g),"true");await close(p)}
  fs.writeFileSync(path.join(out,`${m}-${method}-${g||"blank"}.json`),JSON.stringify({before:{h:before.h,fields:before.fields,timeline:before.timeline},deleted:{h:deleted.h,fields:deleted.fields,timeline:deleted.timeline},undo1:{h:undo1.h,fields:undo1.fields,checked:undo1.checked,timeline:undo1.timeline}},null,2));
  for(const [n,t] of [["before",graded],["delete",deletedText],["undo1",undoText]])fs.writeFileSync(path.join(out,`${m}-${method}-${g||"blank"}-${n}.txt`),t);
 });
 if(!process.env.PARENT_REPRO){
 for(const [m,k] of [["pm","dv"],["ov","vtk"]])await group(b,`pending card deletion and Undo ${m}/${k}`,async p=>{
  await competing(p,m,k);const id=await primaryGp(p,k);await selectGrade(p,{id},"0");assert.match(await pending(p),notice);const before=await snapshot(p,k),cb=await clipboard(b,p);
  try{await p.evaluate(()=>setTab("out"));await denied(p,cb,"o2",notice);await nativeDenied(p,cb,"o2","x");await p.evaluate(()=>setTab("in"));await actualRemove(p,k,id,"card");const deleted=await snapshot(p,k);assert.equal(deleted.h,before.h+1);assert.equal(await pending(p),"");await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2");await p.evaluate(()=>setTab("in"));await p.locator("#undo").click();restored(before,await snapshot(p,k));assert.match(await pending(p),notice);await p.evaluate(()=>setTab("out"));await denied(p,cb,"o2",notice);await nativeDenied(p,cb,"o2","x")}finally{await cb.close()}
 });
 await group(b,"unrelated NR ribbon card X and Undo",async p=>{
  await stents(p,[["pm",10]]);const id=await naturalFlow(p,"pm");await close(p);const before=await snapshot(p,"pm");assert.match(await read(p),/папаверин/);await open(p,id);await pop(p).locator("[data-evdel]").click();const after=await snapshot(p,"pm");assert.equal(after.h,before.h+1);assert.equal(await chip(p,id).count(),0);assert.doesNotMatch(await actualCopy(b,p),/папаверин/);await p.locator("#undo").click();restored(before,await snapshot(p,"pm"));assert.equal(await chip(p,id).count(),1);assert.match(await actualCopy(b,p),/папаверин/);
 });
 }
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);assert(rows.every(r=>r.pass),JSON.stringify(rows.filter(r=>!r.pass)));console.log("Total",rows.length,"groups; 0 JS errors, 0 HTTP");
 }finally{fs.writeFileSync(path.join(out,"groups.json"),JSON.stringify({rows,errors,requests},null,2)+"\n");await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
