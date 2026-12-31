const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),Module=require("node:module"),crypto=require("node:crypto");
const {chromium}=require("playwright");
const BASE=process.env.BASE,KAG=process.env.KAG,OUT=process.env.QA_OUT, exact="a70125b1b8ead51094028c833ff1c057132c27a3330cfcc2ab6cea960528fe31";
assert(BASE&&KAG&&OUT,"Set BASE, KAG, QA_OUT");assert.equal(crypto.createHash("sha256").update(fs.readFileSync(BASE)).digest("hex"),exact);
fs.mkdirSync(OUT,{recursive:true});
const prior=require.resolve("../11b-overlap-toggle/overlap-toggle-qa.cjs"), file=fs.readFileSync(prior,"utf8"), boundary=file.indexOf("\n(async()=>{");
assert(boundary>0);
process.env.BASELINE_JSON ||= "unused-library-helpers";
const local=new Module(prior,module);local.filename=prior;local.paths=module.paths;
local._compile(file.slice(0,boundary)+"\nmodule.exports={open,reset,seed,snapshot,enter,clipboard,undo,frame,getEnt,remove,errors,http,cases};",prior);
const {open,reset,seed,snapshot,enter,clipboard,undo,frame,getEnt,remove,errors,http,cases}=local.exports;
const {group}=require("../01-wires/qa.cjs"),{shown}=require("../../roadmap-2026-12-23/batch4a/qa.cjs"),{openEdit,finalDilation,apply}=require("../../roadmap-2026-12-23/wizard-rebuild/matrix.cjs");
const tests=[];
const test=(name,fn)=>tests.push([name,fn]);
const panel=(p,id)=>getEnt(p,id).locator(".bpost");
const fld=(p,id,c)=>panel(p,id).locator(".bpst-"+c);
const value=(p,id,c)=>fld(p,id,c).inputValue();
const second=(p,id)=>panel(p,id).locator(".pb2a").click();
const nc=(p,id,n=1)=>panel(p,id).locator("label:has(>.bpst-nc"+(n===2?"2":"")+")").click();
async function input(p,id,c,v){const f=fld(p,id,c);await f.fill(v);await f.press("Tab");await frame(p)}
async function model(p,id){return p.evaluate(id=>sl0().find(o=>String(o.sq)===String(id))?.bifPost??null,id)}
async function pending(p){return p.evaluate(()=>bifPostPending())}
async function inspect(p,id){return getEnt(p,id).evaluate(e=>{const w=bifPostPanel(e),b=bifPostGroup(e);return {shown:!!w&&!w.hidden,route:bifPostRoute(e,b),role:e.dataset.bfPickRole,from:w?.dataset.postFrom||null,share:w?.querySelectorAll(".balloon-shared").length||0,own:[w?.dataset.postOwn1||null,w?.dataset.postOwn2||null],fresh:e.hasAttribute("data-bif-post-fresh"),legacy:[$(".edb",e).value,$(".edp",e).value,$(".nc",e).checked,$(".pb2on",e).checked]}})}
async function realGroup(p,k="pm",side="dv",tech="T",inv=false){
 await reset(p);assert(await group(p,k,side,tech,inv));const c=p.locator('.bifb[data-src="'+k+'"]').last();
 const ids=(await c.getAttribute("data-mem")).split(",");assert(ids.every(Boolean));return {c,ids};
}
const tuple=(x,d,p,nc)=>{assert(x);assert.deepEqual(x.first,[d,p,nc])};
const normalized=s=>s.replace(/[-−–—]/g,"–");
async function withPage(b,fn,theme,zoom){const p=await open(b,KAG,theme,zoom);try{return await fn(p)}finally{await p.context().close()}}
async function grab(p,out){const q=await p.context().newPage();try{await q.goto("data:text/html,<textarea aria-label='buffer'></textarea>");const x=q.getByRole("textbox");await x.focus();await q.keyboard.press("Control+v");return await x.inputValue()}finally{await q.close();await p.bringToFront()}}
async function markClipboard(p,marker){
 const q=await p.context().newPage();
 try{await q.goto("data:text/html,"+encodeURIComponent('<textarea aria-label="source">'+marker+'</textarea>'));await q.bringToFront();
  const x=q.getByRole("textbox");await x.focus();await x.selectText();await q.keyboard.press("Control+c");
 }finally{await q.close();await p.bringToFront()}
 assert.equal(await grab(p),marker,"native seed must be in the actual clipboard");
}

for(const theme of ["light","dark"])for(const zoom of [1,1.10,1.25,1.50])test("card-"+theme+"-"+Math.round(zoom*100),b=>withPage(b,async p=>{
 const {ids}=await realGroup(p),[main,side]=ids;assert.equal(ids.length,2);
 for(const id of ids){
  const w=panel(p,id);assert(await w.isVisible());assert.equal(await w.locator(".cap").textContent(),"Постдилатация+");
  assert(!await w.locator(".pb2").isVisible());assert.equal(await value(p,id,"edb"),"");assert(await fld(p,id,"nc").isChecked());
  assert.equal(await getEnt(p,id).locator(".g-post:visible").count(),1);
  const c=await w.boundingBox(),f=await fld(p,id,"edp").boundingBox();assert(c&&f&&f.x+f.width<=c.x+c.width+1,"pressure fits block");
  await input(p,id,"edb","275");assert.equal(await value(p,id,"edb"),"2,75");
  await fld(p,id,"edb").click();assert.deepEqual(await fld(p,id,"edb").evaluate(e=>[e.selectionStart,e.selectionEnd]),[0,4]);
  await second(p,id);assert(await w.locator(".pb2").isVisible());
  await fld(p,id,"edb").focus();await p.keyboard.press("Tab");assert(await fld(p,id,"edb2").evaluate(e=>e===document.activeElement));
  await p.keyboard.press("Shift+Tab");assert(await fld(p,id,"edb").evaluate(e=>e===document.activeElement));
  assert.equal(await fld(p,id,"edp2").evaluate(f=>f.tabIndex),-1);
  await input(p,id,"edb2","375");await input(p,id,"edp2","18-20");await nc(p,id,2);
  const x=await model(p,id);assert.equal(x.second[0],"3,75");assert.equal(normalized(x.second[1]),"18–20");assert.equal(x.second[2],false);
  assert.equal((await inspect(p,id)).legacy[3],false,"legacy second balloon not flipped");
 }
 if(zoom===1||zoom===1.5){const card=getEnt(p,main);await card.evaluate(e=>window.scrollBy(0,e.getBoundingClientRect().top-($(".topc").getBoundingClientRect().bottom+12)));await frame(p);await card.screenshot({path:path.join(OUT,theme+"-"+Math.round(zoom*100)+".png"),animations:"disabled"})}
 for(const id of ids){await panel(p,id).locator(".pb2x").click();assert(!await panel(p,id).locator(".pb2").isVisible());assert.equal((await model(p,id)).second,null)}
 return {main:await inspect(p,main),side:await inspect(p,side)};
},theme,zoom));
test("same-artery-tuple-manual-clear-and-second-local",b=>withPage(b,async p=>{
 const {ids:[main,side]}=await realGroup(p),near=await enter(p,"pm","2");assert.notEqual(near,main);
 assert(await panel(p,near).isVisible());assert.equal((await inspect(p,main)).share,3,JSON.stringify({main:await inspect(p,main),near:await inspect(p,near)}));
 const f=fld(p,main,"edb");await f.fill("3");assert.equal(await value(p,near,"edb"),"","unguessed while typing");
 await f.fill("35");await f.press("Tab");await input(p,main,"edp","18-20");await nc(p,main);
 const before=await model(p,near);assert.equal(before.first[0],"3,5");assert.equal(normalized(before.first[1]),"18–20");assert.equal(before.first[2],false);assert.equal(String(before.inheritedFrom),String(main));assert.equal((await inspect(p,near)).share,3);
 tuple(await model(p,side),"","12-14",true);assert.equal((await model(p,near)).second,null);
 await second(p,main);await input(p,main,"edb2","375");assert.equal((await model(p,near)).second,null);
 await input(p,near,"edb","");assert.equal(await value(p,near,"edb"),"");assert.equal((await inspect(p,near)).from,null);
 await input(p,main,"edb","325");assert.equal(await value(p,near,"edb"),"");assert.equal((await inspect(p,near)).share,0);
 await undo(p);assert.equal(await value(p,main,"edb"),"3,5");assert.equal(await value(p,near,"edb"),"");
 await undo(p);assert.equal(await value(p,near,"edb"),"3,5");assert.equal((await inspect(p,near)).from,String(main));
 return {before,after:await model(p,near)};
}));
test("ordinary-card-first-source-does-not-change-legacy",b=>withPage(b,async p=>{
 const {ids:[main]}=await realGroup(p),near=await enter(p,"pm","2");assert.notEqual(near,main);
 await input(p,near,"edb","35");await input(p,near,"edp","20");await nc(p,near);
 tuple(await model(p,main),"3,5","20",false);
 assert.deepEqual((await inspect(p,near)).legacy,["","12-14",true,false]);
 return {first:await model(p,main),second:await model(p,near)};
}));
test("legacy-basin-default-cannot-seed-new-artery",b=>withPage(b,async p=>{
 await reset(p);const [main,,peer,other]=await seed(p,{...cases.bif_T_external,st:[["pm","1"],["dv","o"],["pm","2"],["ov","1"]]});
 // Existing field values from old basin-wide BAL are copied without dataset.u.
 await p.evaluate(([peer,other])=>{const e=i=>$('.ent[data-seq="'+i+'"]'),q=(i,k)=>$(k,e(i));
  q(other,".edb").dataset.u="1";q(other,".edb").value="3,0";q(other,".edp").value="25";q(other,".edp").dataset.u="1";
  q(peer,".edb").value="3,0";q(peer,".edp").value="25";upd();
 },[peer,other]);
 tuple(await model(p,peer),"","12-14",true);tuple(await model(p,main),"","12-14",true);
 await p.evaluate(peer=>{const e=$('.ent[data-seq="'+peer+'"]');$(".edb",e).dataset.u="1";$(".edb",e).value="3,5";upd()},peer);
 tuple(await model(p,peer),"3,5","12-14",true);tuple(await model(p,main),"3,5","12-14",true);
 assert.deepEqual((await inspect(p,peer)).legacy,["3,5","25",true,false]);
 return {source:await model(p,peer),member:await model(p,main)};
}));
test("scope-diagonals-anomaly-graft-independent-groups",b=>withPage(b,async p=>{
 const c={anomaly:true,graft:"pm",bifs:cases.independentGroups.bifs,st:[...cases.independentGroups.st,["dv","1"],["dv2","1"],["g_pm","1"],["pka","1"],["ov","2"]]};
 await reset(p);const [main,side,ov,vtk,extra,diagonal,other,graft,rca,extraOv]=await seed(p,c);
 await input(p,side,"edb","275");await input(p,main,"edb","35");await input(p,ov,"edb","325");
 assert.equal(await value(p,extra,"edb"),"3,5");assert.equal(await value(p,diagonal,"edb"),"2,75");assert.equal(await value(p,extraOv,"edb"),"3,25");
 for(const id of [other,graft,rca])assert.equal(await panel(p,id).count(),0);
 assert.equal(await value(p,vtk,"edb"),"");
 return Object.fromEntries(await Promise.all([main,side,ov,vtk,extra,diagonal,other,graft,rca,extraOv].map(async id=>[id,await inspect(p,id)])));
}));
test("inversion-and-ostial-confirmation",b=>withPage(b,async p=>{
 await reset(p);let x=cases.inverse_T,[cross,side,dv,pm]=await seed(p,{...x,st:[...x.st,["dv","1"],["pm","2"]]});
 assert(await panel(p,cross).isVisible());assert.equal((await inspect(p,cross)).route,"");
 await input(p,cross,"edb","35");await input(p,side,"edb","325");assert.equal(await panel(p,dv).count(),0);assert.equal(await value(p,pm,"edb"),"3,25");
 await reset(p);[,side,dv]=await seed(p,cases.confirmedOstialT);await input(p,side,"edb","275");assert.equal(await value(p,dv,"edb"),"2,75");
 return {side:await inspect(p,side),peer:await inspect(p,dv)};
}));
test("copy-guard-with-real-clipboard-and-blank-parity",async b=>{
 const old=await open(b,BASE),p=await open(b,KAG);
 try{
  const c=cases.bif_T_external;await reset(old);const olds=await seed(old,c);await reset(p);const ids=await seed(p,c),[main]=ids;
  const before=await snapshot(p,ids),reference=await snapshot(old,olds);
  assert.deepEqual(before,reference,"six outputs, paths, diagrams and no model fallback");
  assert.equal(await clipboard(p,"button"),await clipboard(old,"button"));assert.equal(await clipboard(p,"native"),before.out[1]);
  await input(p,main,"edb","35");assert.equal((await pending(p)).length,1);const staged=await snapshot(p,ids);assert.match(staged.out[1],/3,5 мм[^.]*выполнена оптимизация/);assert.notEqual(staged.out[1],before.out[1]);
  await p.evaluate(()=>setTab("out"));
  const reason=await p.evaluate(()=>Object.fromEntries(ClinicalExport.ids.map(id=>[id,ClinicalExport.reason(id,{native:true})])));
  for(const id of ["o2","o4","o5","o6"])assert.match(reason[id],/тестовой сборке/);
  assert.match(reason.o1,/тестовой сборке/,"default KAG heading references PCI");
  const diag=await p.evaluate(()=>{LS.pz={...(LS.pz||{}),intro:0,cz:0};upd();return ClinicalExport.reason("o1",{native:true})});
  assert.doesNotMatch(diag,/постдилатация/);
  await p.evaluate(()=>{delete LS.pz.intro;delete LS.pz.cz;upd()});
  for(const event of ["Control+c","Control+x"]){
   await markClipboard(p,"16A sentinEL");
   const o=p.locator("#o2");await o.focus();await o.selectText();await p.keyboard.press(event);
   assert.equal(await grab(p),"16A sentinEL");assert.equal(await o.inputValue(),staged.out[1]);
  }
  assert(await p.locator('[data-c="o2"]').isDisabled()||await p.locator('[data-c="o2"]').getAttribute("aria-disabled")==="true");
  await p.evaluate(()=>setTab("in"));await input(p,main,"edb","");assert.deepEqual(await pending(p),[]);assert.equal(await clipboard(p,"button"),before.out[1]);
  return {reason};
 }finally{await old.context().close();await p.context().close()}
});
test("wizard-no-post-edit-new-identities-undo-pci-reset",b=>withPage(b,async p=>{
 const {c,ids:[main,side]}=await realGroup(p);await input(p,main,"edb","35");await input(p,side,"edb","275");
 const oldPeers=await pending(p);
 await openEdit(p,c,"cul",false);assert.equal(await p.locator("#bfch .bpost,#bfch [class*=bpst-],#bfch .g-post").count(),0);for(const [size,seg] of [["3028","1"],["2519","0"]]){
  await p.locator("#bfch [name=loc]").selectOption(seg);await p.locator("#bfch [name=size]").fill(size);await p.locator("#bfch .wform button[type=submit]").click();
 }
 await finalDilation(p,{first:"20",pot:true});await apply(p);
 const latest=(await c.getAttribute("data-mem")).split(",");assert(latest.every(k=>![main,side].includes(k)));
 for(const id of latest){assert.equal(await value(p,id,"edb"),"");assert((await inspect(p,id)).fresh)}
 await undo(p);assert.deepEqual(await pending(p),oldPeers);
 const clear=p.locator("#clear-pci");await clear.click();await clear.click();assert.equal(await p.locator(".bpost").count(),0);assert.deepEqual(await pending(p),[]);
 await undo(p);assert.deepEqual(await pending(p),oldPeers);
 await p.locator("#rst").click();await p.locator("#rst").click();assert.equal(await p.locator(".bpost").count(),0);assert.deepEqual(await pending(p),[]);
 return {latest,previous:oldPeers};
}));
test("broken-member-and-fresh-replacement",b=>withPage(b,async p=>{
 const {c,ids:[main,side]}=await realGroup(p);await shown(p,c);
 await input(p,main,"edb","35");await getEnt(p,main).locator(".dxin").click();await p.locator('#emenu button[data-m="br"]').click();
 const broken=p.locator('.bent[data-seq="'+main+'"]');assert(await broken.isVisible());assert.equal(await broken.locator(".bpost").count(),0);assert.deepEqual(await pending(p),[]);
 const select=c.locator('[data-bf-pick="main"]');assert.equal(await select.inputValue(),"");
 const plus=select.locator("..").locator("button");assert(await plus.isVisible());await plus.click();
 const latest=await select.inputValue();assert(latest&&latest!==main);assert.equal(await value(p,latest,"edb"),"");assert((await inspect(p,latest)).fresh);
 await undo(p);await undo(p);assert.equal(await value(p,main,"edb"),"3,5");
 return {latest,restored:await model(p,main)};
}));
test("quick-provisional-keeps-kissing-pot-and-route",b=>withPage(b,async p=>{
 const {ordinary,quick}=require("../04-provisional/qa.cjs");await reset(p);
 const e=await ordinary(p,"pm",["pm","dv"],null,"3,0 × 28"),id=await e.getAttribute("data-seq");
 const card=await quick(p,e);assert(await panel(p,id).isVisible());assert.equal(await p.locator("#bfch").count(),0);
 const original=await card.evaluate(c=>[".kk",".k1",".k2",".k1p",".k2p",".pb",".pp"].map(sel=>{const f=$(sel,c);return [sel,f?.type==="checkbox"?f.checked:f?.value??null]}));
 await input(p,id,"edb","35");await second(p,id);await input(p,id,"edb2","375");
 const after=await card.evaluate(c=>[".kk",".k1",".k2",".k1p",".k2p",".pb",".pp"].map(sel=>{const f=$(sel,c);return [sel,f?.type==="checkbox"?f.checked:f?.value??null]}));
 assert.deepEqual(after,original);assert.equal((await pending(p)).length,1);return {original,after};
},"dark",1.25));
test("actual-second-balloon-animation",b=>withPage(b,async p=>{
 const {ids:[main]}=await realGroup(p);await p.emulateMedia({reducedMotion:"no-preference"});
 await p.evaluate(id=>{const play=Element.prototype.animate;window.postMotion=[];
  Element.prototype.animate=function(frames,timing){const out=play.call(this,frames,timing);
   if(this.closest('.ent[data-seq="'+id+'"]')||this.matches('.srow:has(.ent[data-seq="'+id+'"])'))window.postMotion.push({duration:out.effect.getTiming().duration,target:this.className});return out;
  }},main);
 const sample=()=>p.evaluate(()=>window.postMotion.splice(0));
 await second(p,main);await p.waitForFunction(()=>window.postMotion.length>0);const open=await sample();assert(open.some(x=>x.duration===200));
 await p.waitForTimeout(300);const rest=await sample();assert.deepEqual(rest,[]);
 await panel(p,main).locator(".pb2x").click();await p.waitForFunction(()=>window.postMotion.length>0);const close=await sample();assert(close.some(x=>x.duration===200));
 return {open,rest,close};
}));
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",headless:true,args:["--no-sandbox","--disable-gpu","--disable-dev-shm-usage","--disable-background-networking","--allow-file-access-from-files"]});
 const passed=[],failed=[],match=new RegExp(process.env.MATCH||".*");
 try{for(const [name,fn] of tests.filter(([n])=>match.test(n)))try{
  const result=await fn(b);if(result)fs.writeFileSync(path.join(OUT,name+".json"),JSON.stringify(result,null,2));passed.push(name);console.log("PASS",name);
 }catch(e){failed.push([name,String(e.stack||e)]);console.error("FAIL",name,e.message)}}finally{await b.close()}
 const result={sha256:crypto.createHash("sha256").update(fs.readFileSync(KAG)).digest("hex"),bytes:fs.statSync(KAG).size,passed,failed,errors,http};fs.writeFileSync(path.join(OUT,"result.json"),JSON.stringify(result,null,2));
 console.log("TOTAL",passed.length,"FAILED",failed.length,"JS",errors.length,"HTTP",http.length);
 assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
