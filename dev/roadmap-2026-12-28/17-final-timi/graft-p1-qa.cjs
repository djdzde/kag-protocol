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
async function main(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
 for(const [m,k,g] of [["pm","dv","1"],["ov","vtk","0"]])await group(b,`parent reproduction ${m}/${k}`,async p=>{
  await graftCase(p,m,k);assert.equal((await actualRoute(p,k)).via,null);
  const id=await naturalGp(p);await grade(p,g);await close(p);
  const nativePin=(await pin(p,id)).route;
  assert.ok(nativePin);assert.equal(await pending(p),"");
  await toggleGraft(p,k);assert.equal((await actualRoute(p,k)).via,m);
  const changed=await pin(p,id);
  assert.equal(changed.route,nativePin);assert.equal(changed.plan.target,k);assert.equal(await pending(p),"");
  const t=await nativeCopy(p,"o2");assert.match(t,m==="pm"?/МКШ|маммарно-коронарного шунта/i:/АКШ|аортокоронарного шунта/i);
  assert.match(t,new RegExp("TIMI "+roman[+g]));
  fs.writeFileSync(path.join(out,`parent-${k}.txt`),t);
 },"base");

 for(const [m,k,g,label,shunt] of [["pm","dv","1","ДВ","МКШ"],["ov","vtk","0","ВТК","АКШ"]])await group(b,`actual ${m}/${k}: route both directions, copy/cut, Undo, reselection`,async p=>{
  await graftCase(p,m,k);
  const id=await naturalGp(p);await grade(p,g);await close(p);
  const pinNative=await pin(p,id);assert.ok(pinNative.route);assert.equal(pinNative.plan.target,k);
  assert.equal(await pending(p),"");
  let t=await read(p);check(control(t).at(-1),label,roman[+g]);
  const cb=await clipboard(b,p);
  try{
   await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2");
   await p.evaluate(()=>setTab("in"));await toggleGraft(p,k);assert.equal((await actualRoute(p,k)).via,m);
   let state=await pin(p,id);assert.equal(state.target,"");assert.equal(state.grade,g);assert.equal(state.plan.target,null);
   assert.match(await pending(p),notice);
   await p.evaluate(()=>setTab("out"));await denied(p,cb,"o2",notice);await nativeDenied(p,cb,"o2");await nativeDenied(p,cb,"o2","x");
   await p.evaluate(()=>setTab("in"));await p.locator("#undo").click();assert.equal((await actualRoute(p,k)).via,null);
   assert.equal((await pin(p,id)).route,pinNative.route);assert.equal(await pending(p),"");
   await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2");
   await p.evaluate(()=>setTab("in"));await toggleGraft(p,k);await open(p,id);await pickTarget(p,k);await close(p);
   const pinGraft=await pin(p,id);
   assert.equal(pinGraft.plan.system,"G"+m);assert.notEqual(pinGraft.route,pinNative.route);assert.equal(pinGraft.grade,g);
   assert.equal(await pending(p),"");
   t=await read(p);assert.match(t,new RegExp("по шунту"));assert.match(t,new RegExp(shunt));
   const cs=control(t);assert.equal(cs.length,1,t);check(cs[0],label,roman[+g]);
   fs.writeFileSync(path.join(out,`candidate-${k}-graft.txt`),t);
   await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2");
   await p.evaluate(()=>setTab("in"));await toggleGraft(p,k);state=await pin(p,id);assert.equal(state.target,"");assert.equal(state.grade,g);assert.match(await pending(p),notice);
   await p.evaluate(()=>setTab("out"));await denied(p,cb,"o2",notice);await nativeDenied(p,cb,"o2","x");
   await p.evaluate(()=>setTab("in"));await p.locator("#undo").click();assert.equal((await pin(p,id)).route,pinGraft.route);assert.equal(await pending(p),"");
   await toggleGraft(p,k);await open(p,id);await pickTarget(p,k);await close(p);
   assert.equal((await pin(p,id)).route,pinNative.route);assert.equal(await pending(p),"");
   t=await read(p);check(control(t).at(-1),label,roman[+g]);
   await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2");
   await p.evaluate(()=>setTab("in"));await toggleGraft(p,k);await open(p,id);await grade(p,"");await close(p);assert.equal(await pending(p),"");
   await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2");
  }finally{await cb.close()}
 });
 await group(b,"new graft selection follows actual graft stage, no propagation to independently treated native vessel",async p=>{
  await graftCase(p,"pm","dv");await toggleGraft(p,"dv");
  const id=await naturalGp(p);await grade(p,"1");await close(p);const original=await pin(p,id);
  assert.equal(original.plan.system,"Gpm");assert.equal(await pending(p),"");
  await add(p,"ov");
  const state=await pin(p,id);assert.equal(state.route,original.route);assert.equal(state.plan.target,"dv");
  const t=await read(p),cs=control(t);assert(cs.some(c=>/ДВ TIMI I/.test(c)),t);
  assert(cs.some(c=>/ОВ TIMI III/.test(c)),t);assert(!cs.some(c=>/ОВ TIMI I[.,;]/.test(c)),t);
  fs.writeFileSync(path.join(out,"candidate-independent-graft.txt"),t);
  await nativeCopy(p,"o2").then(c=>assert.equal(c.trim(),t.trim()));
 });
 await group(b,"linked no-reflow on graft and later result remain one actual control",async p=>{
  await graftCase(p,"pm","dv");await toggleGraft(p,"dv");await p.evaluate(()=>{const e=$(".srow[data-k=dv] .ent");$(".eord",e).value="10";upd()});
  const lead=await nr(p,"dv",20),id=await gp(p,30,{nrof:lead});
  await open(p,id);await grade(p,"3");await close(p);
  assert.equal((await pin(p,id)).plan.system,"Gpm");const txt=await read(p);
  assert.match(txt,/Интракоронарно введен папаверин с восстановлением кровотока до TIMI II/);
  const controls=control(txt);assert.equal(controls.length,1,txt);check(controls[0],"ДВ","III");
  assert.equal(await pending(p),"");
  await nr(p,"dv",40,"n1","1",false);
  check(control(await read(p)).at(-1),"ДВ","I");
 });
 await group(b,"ordinary graft using explicit shunt row and pin identity changes with conduit",async p=>{
  await setMotherGraft(p,"pm");await add(p,"g_pm");
  const id=await naturalGp(p);await grade(p,"0");await close(p);
  const s=await pin(p,id);assert.equal(s.plan.system,"Gpm");assert.equal(await pending(p),"");
  assert.match((await read(p)),/На контрольной ангиограмме[^.]*TIMI 0[.,;]/);
  const sel=art(p,"pm").locator(".gtp");assert(await sel.count());
  await sel.selectOption("АКШ");
  const newer=await pin(p,id);assert.equal(newer.grade,"0");assert.equal(newer.target,"");assert.match(await pending(p),notice);
  await p.locator("#undo").click();assert.equal((await pin(p,id)).route,s.route);
 });
 async function anomaly(p){
  await p.locator("#kag-anomaly-toggle").click();const menu=p.locator("#kag-anomaly-editor");
  for(const [name,v] of Object.entries({artery:"pka",origin:"left-sinus",ostium:"separate"}))await menu.locator('[name="'+name+'"]').selectOption(v);
  await menu.locator("button[type=submit]").click();await menu.waitFor({state:"hidden"});
 }
 await group(b,"anomaly present plus actual graft route: reversible route change and GP result",async p=>{
  await anomaly(p);await graftCase(p,"pm","dv");await toggleGraft(p,"dv");
  // Select a real guide at the actual graft ostium for the anomaly export authority.
  await p.evaluate(()=>{const cat=$("#cat");cat.value="IMA";cat.dataset.t="1";upd()});
  const id=await naturalGp(p);await grade(p,"1");await close(p);const state=await pin(p,id);
  assert.equal(state.plan.system,"Gpm");assert.ok(state.route);const t=await read(p);
  check(control(t).at(-1),"ДВ","I");
  const cb=await clipboard(b,p);
  try{
   assert.equal(await pending(p),"");
   await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2");
   await p.evaluate(()=>setTab("in"));await toggleGraft(p,"dv");assert.equal((await pin(p,id)).target,"");assert.match(await pending(p),notice);
   await p.evaluate(()=>setTab("out"));await denied(p,cb,"o2",notice);await nativeDenied(p,cb,"o2");
   await p.evaluate(()=>setTab("in"));await p.locator("#undo").click();assert.equal((await pin(p,id)).route,state.route);check(control(await read(p)).at(-1),"ДВ","I");
   await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2");
  }finally{await cb.close()}
 });
 await group(b,"graft route blank remains byte-identical across all clinical outputs",async p=>{
  const sample=async p=>{await graftCase(p,"pm","dv");const id=await naturalGp(p);await close(p);await toggleGraft(p,"dv");return p.evaluate(()=>Object.fromEntries(["o1","o2","o3","o4","o5","o6"].map(id=>[id,$("#"+id).value]).concat([["warn",WARN.map(x=>x.t)]])))};
  const expected=await fixture(b,sample,"base");assert.deepEqual(await sample(p),expected);
 });

 await group(b,"two actual paths to one branch cannot silently retain or reassign a pin",async p=>{
  await graftCase(p,"pm","dv");await toggleGraft(p,"dv");
  const id=await naturalGp(p);await grade(p,"1");await close(p);assert.equal((await pin(p,id)).plan.system,"Gpm");
  const e=await add(p,"pm","dv");
  assert.equal(await e.locator(".etx").isChecked(),true);
  assert.equal(await e.locator(".exb").inputValue(),"dv");
  const state=await pin(p,id);
  assert.equal(state.grade,"1");assert.equal(state.target,"");assert.equal(state.plan.target,null);
  assert(!state.plan.choices.includes("dv"));
  assert.match(await pending(p),notice);
  await deleteStent(e);
  const after=await pin(p,id);assert.deepEqual(after.plan.choices,["dv"]);assert.equal(after.target,"");assert.match(await pending(p),notice);
  await open(p,id);await pickTarget(p,"dv");await close(p);assert.equal((await pin(p,id)).plan.system,"Gpm");assert.equal(await pending(p),"");
 });
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);assert(rows.every(r=>r.pass),JSON.stringify(rows.filter(r=>!r.pass)));
  console.log("Total",rows.length,"scenario groups; 0 JS errors, 0 HTTP");
 }finally{fs.writeFileSync(path.join(out,"groups.json"),JSON.stringify({rows,errors,requests},null,2)+"\n");await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
