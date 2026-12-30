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
async function main(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
  await group(b,"reproduce both P1s on exact audited parent",async p=>{
   const e=await add(p,"pm");const g=await naturalGp(p);await grade(p,"1");await close(p);
   await add(p,"ov");await deleteStent(e);
   const falseRebind=await read(p);check(control(falseRebind).at(-1),"ОВ","I");
   fs.writeFileSync(path.join(out,"parent-P1-1.txt"),falseRebind);
   await p.evaluate(()=>{RESET();$("#stent").checked=true;upd()});
   await add(p,"pm");await add(p,"ov");await naturalGp(p);await grade(p,"0");await close(p);
   const falseCopy=await nativeCopy(p,"o2");assert.match(falseCopy,/ЛКА TIMI III|бассейне ПМЖВ и ОВ TIMI III/);
   assert.equal(await btn(p,"o2").isDisabled(),false);
   fs.writeFileSync(path.join(out,"parent-P1-2.txt"),falseCopy);
  },"base");
  for(const [a,z] of [["pm","ov"],["ov","pm"],["pm","dv"],["pka","zbv"]])await group(b,`pinned target ${a} to ${z}: add/delete/undo/re-add/reselect`,async p=>{
   const e=await add(p,a);const id=await naturalGp(p);await grade(p,"1");await close(p);
   let state=await pin(p,id);assert.equal(state.target,a);assert.ok(state.route);assert.equal(state.plan.target,a);
   await add(p,z);state=await pin(p,id);assert.equal(state.plan.target,a);
   // Remove only the originally observed vessel. The alternative cannot take
   // over the measured result, even if it is now the sole candidate.
   await deleteStent(e);state=await pin(p,id);assert.equal(state.target,"");assert.equal(state.plan.target,null);
   assert.match(await pending(p),notice);assert.equal(await btn(p,"o2").isDisabled(),true);
   await p.locator("#undo").click();state=await pin(p,id);assert.equal(state.target,a);assert.equal(state.plan.target,a);assert.equal(await pending(p),"");
   await deleteStent(p.locator('.srow[data-k='+a+'] .ent').first());
   await add(p,a);state=await pin(p,id);assert.equal(state.target,"");assert.equal(state.plan.target,null);
   await open(p,id);await grade(p,"2");assert.match(await pending(p),notice);
   await pickTarget(p,z);state=await pin(p,id);assert.equal(state.plan.target,z);assert.equal(state.grade,"2");assert.equal(await pending(p),"");
   await grade(p,"");assert.equal(await btn(p,"o2").isDisabled(),false);await close(p);
  });
  await group(b,"unresolved even if choices narrow without explicit target and native deny all PCI modes",async p=>{
   const x=await add(p,"pm"),y=await add(p,"ov");const id=await naturalGp(p);
   await grade(p,"0");await close(p);
   for(const id_ of ["o2","o4","o5","o6"])assert.match(await pending(p,id_),notice);
   const cb=await clipboard(b,p);
   try{
    await p.evaluate(()=>setTab("out"));
    // KAG fields that explicitly mention PCI are protected; truly independent
    // diagnostic fields remain available in the separate mode.
    for(const id_ of ["o1","o3"])assert.match(await pending(p,id_),notice);
    await p.evaluate(()=>{LS.pz={...(LS.pz||{}),intro:0,cz:0};upd()});
    for(const id_ of ["o1","o3"]){assert.equal(await pending(p,id_),"");await allowed(p,cb,id_)}
    for(const m of ["dual","one","pci"]){
     if(m!=="dual")await mode(p,m);
     await p.evaluate(()=>setTab("out"));
     for(const id_ of ["o2","o4","o5","o6"]){
      assert.equal(await btn(p,id_).isDisabled(),true);
      assert.match(await note(p,id_).textContent(),notice);
      await cb.seed();await p.evaluate(id=>copyOutput($('[data-c='+id+']'),true),id_);assert.equal(await cb.read(),ext);
      if(await p.locator("#"+id_).isVisible()){const before=await read(p,id_);await nativeDenied(p,cb,id_);await nativeDenied(p,cb,id_,"x");assert.equal(await read(p,id_),before)}
     }
    }
    await p.evaluate(()=>setTab("in"));await mode(p,"dual");await deleteStent(y);let state=await pin(p,id);
    assert.deepEqual(state.plan.choices,["pm"]);assert.equal(state.plan.target,null);assert.match(await pending(p),notice);
    await open(p,id);await pickTarget(p,"pm");await close(p);assert.equal(await pending(p),"");
    check(control(await read(p)).at(-1),"ПМЖВ","0");
    await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2");
    await p.locator("#undo").click();assert.match(await pending(p),notice);
    await p.evaluate(()=>setTab("in"));await open(p,id);await grade(p,"");await close(p);
    assert.equal(await pending(p),"");await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2");
   }finally{await cb.close()}
  });
  await group(b,"linked target change and out-of-order cannot follow a different artery",async p=>{
   await stents(p,[["pm",10],["ov",20]]);
   const lead=await nr(p,"pm",30),id=await gp(p,35,{nrof:lead});
   await open(p,id);await grade(p,"1");await close(p);assert.equal((await pin(p,id)).target,"pm");
   await open(p,lead);
   const choice=pop(p).locator('[data-nf="evk"]');
   if(await choice.count())await choice.selectOption("ov");
   else {const s=pop(p).locator(".evks");await s.selectOption("ov")}
   await close(p);
   assert.equal((await pin(p,id)).plan.target,null);assert.match(await pending(p),notice);
   await open(p,id);await pickTarget(p,"ov");await close(p);assert.equal((await pin(p,id)).target,"ov");
   await p.evaluate(id=>{const x=window.EVL.find(e=>e.id===id);$(".evo",x.d).value="5";upd()},id);
   assert.equal((await pin(p,id)).plan.target,null);assert.match(await pending(p),notice);
   await p.locator("#undo").click();assert.equal((await pin(p,id)).target,"ov");assert.equal(await pending(p),"");
  });
  await group(b,"last implant deletion never silently restores a prior pin; clearPCI reset and Undo",async p=>{
   const a=await add(p,"pm"),id=await naturalGp(p);await grade(p,"2");await close(p);await deleteStent(a);
   assert.equal(await p.locator("#evts .evt[data-t=gp] .gptarget").inputValue(),"");
   assert.match(await pending(p),notice);
   // The existing application automatically switches PCI off after the last
   // implant is removed. Re-enable PCI before adding a new implant.
   await p.evaluate(()=>{if(!$("#stent").checked)$("#stent").click()});
   await add(p,"pm");const st=await pin(p,id);assert.equal(st.plan.target,null);assert.match(await pending(p),notice);
   await p.locator("#clear-pci").click();await p.locator("#clear-pci").click();assert.equal(await p.locator("#evts .evt").count(),0);
   await p.locator("#undo").click();assert.match(await pending(p),notice);await p.evaluate(()=>RESET());assert.equal(await p.locator("#evts .evt").count(),0);
  });
  await group(b,"pending export cannot use deferred or fallback clipboard after target loss",async p=>{
   const a=await add(p,"pm");const id=await naturalGp(p);await grade(p,"1");await close(p);const cb=await clipboard(b,p);
   try{
    await p.evaluate(()=>setTab("out"));await cb.seed();await hook(p,"later");await btn(p,"o2").click();
    assert.equal(await p.evaluate(()=>exportTest.writes.length),1);
    await p.evaluate(()=>setTab("in"));await add(p,"ov");await deleteStent(a);
    assert.match(await pending(p),notice);await p.evaluate(()=>exportTest.reject());await p.waitForTimeout(100);
    assert.equal(await p.evaluate(()=>exportTest.fallback),0);assert.equal(await cb.read(),ext);
    await hook(p,"fallback");await p.evaluate(()=>copyOutput($('[data-c="o2"]'),true));
    assert.deepEqual(await p.evaluate(()=>[exportTest.writes.length,exportTest.fallback]),[0,0]);
    await open(p,id);await pickTarget(p,"ov");await close(p);
    await p.evaluate(()=>setTab("out"));await allowed(p,cb,"o2",{fallback:true});
    assert.equal(await p.evaluate(()=>exportTest.fallback),1);
   }finally{await cb.close()}
  });
  await group(b,"manual comparison and OwnText selection cannot bypass unresolved native clipboard",async p=>{
   const a=await add(p,"pm");await add(p,"ov");const id=await naturalGp(p);await grade(p,"1");await pickTarget(p,"pm");await close(p);
   await p.evaluate(()=>setTab("out"));
   const field=p.locator("#o2");await field.fill((await read(p))+"\nСинтетическое примечание.");await field.press("Tab");
   const cb=await clipboard(b,p);
   try{
    await p.evaluate(()=>setTab("in"));await deleteStent(a);
    await p.locator("#manual-text-review").waitFor();await p.locator("#manual-text-show").click();
    for(const kind of ["old","new","cross"])for(const cmd of ["c","x"]){await cb.seed();await mark(p,"o2",kind);await p.keyboard.press("Control+"+cmd);assert.equal(await cb.read(),ext,kind+" "+cmd)}
    await p.locator("#manual-text-update").click();
    await p.evaluate(()=>{setTab("out");OwnText.add("o2",OwnText.protocolEnd,"Синтетический блок.");upd()});
    // Native selection includes the composed OwnText view.
    await nativeDenied(p,cb,"o2");await nativeDenied(p,cb,"o2","x");
    await p.evaluate(()=>setTab("in"));await open(p,id);await pickTarget(p,"ov");await close(p);
    await p.evaluate(()=>setTab("out"));const actual=await p.evaluate(()=>OwnText.copyValue("o2"));assert.match(actual,/Синтетический блок/);
    await allowed(p,cb,"o2");
   }finally{await cb.close()}
  });
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);assert(rows.every(r=>r.pass),JSON.stringify(rows.filter(r=>!r.pass)));
  console.log("Total",rows.length,"scenario groups; 0 JS errors, 0 HTTP");
 }finally{fs.writeFileSync(path.join(out,"groups.json"),JSON.stringify({rows,errors,requests},null,2)+"\n");await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
