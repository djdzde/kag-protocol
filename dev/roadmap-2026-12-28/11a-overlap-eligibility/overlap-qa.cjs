const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),
 {pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const BASE=process.env.BASE,KAG=process.env.KAG,OUT=process.env.QA_OUT,FREEZE=process.env.FREEZE==="1";
if(!BASE||(!FREEZE&&!KAG)||!OUT)throw Error("BASE, KAG and QA_OUT required, or FREEZE=1 BASE QA_OUT");
fs.mkdirSync(OUT,{recursive:true});
const errors=[],http=[],passed=[],failed=[];
const cases={
 single:{st:[["pm","1"]],pairs:[],keep:true},
 proxMid:{st:[["pm","0"],["pm","1"]],pairs:[[0,1]],keep:true},
 midDist:{st:[["pka","1"],["pka","2"]],pairs:[[0,1]],keep:true},
 sameThird:{st:[["pm","1"],["pm","1"]],pairs:[[0,1]],keep:true},
 far:{st:[["pm","0"],["pm","2"]],pairs:[],keep:true},
 boundary:{st:[["pm","b0"],["pm","1"]],pairs:[[0,1]],keep:true},
 ostialMid:{st:[["pm","o"],["pm","1"]],pairs:[[0,1]],keep:true},
 explicitOstialSpan:{st:[["pm","2",{ost:true}],["pm","0"]],pairs:[[0,1]]},
 unrelated:{st:[["pm","0"],["pka","0"]],pairs:[],keep:true},
 leftSiblings:{st:[["pm","0"],["ov","0"]],pairs:[],keep:true},
 diagonalSiblings:{st:[["dv","0"],["dv2","0"]],pairs:[],keep:true},
 marginalSiblings:{st:[["vtk","0"],["vtk2","0"]],pairs:[],keep:true},
 bareStemAndBranch:{st:[["pm","1"],["dv","0"]],pairs:[],keep:true},
 transitForward:{st:[["pm","1",{to:"dv"}],["dv","1"]],pairs:[[0,1]],keep:true},
 transitReverse:{st:[["dv","1"],["pm","1",{to:"dv"}]],pairs:[[0,1]],keep:true},
 transitDistant:{st:[["pm","1",{to:"dv"}],["dv","2"]],pairs:[],keep:true},
 transitOtherBranch:{st:[["pm","1",{to:"dv"}],["dv2","0"]],pairs:[],keep:true},
 transitOtherOstium:{st:[["pm","1",{to:"dv2"}],["dv","0"]],pairs:[],keep:true},
 transitSideBoth:{st:[["ov","1",{to:"vtk",end:1}],["vtk","2"]],pairs:[[0,1]],keep:true},
 rcaZmForward:{st:[["pka","2",{to:"zmzhv"}],["zmzhv","1"]],pairs:[[0,1]],keep:true},
 rcaZmBackward:{st:[["zmzhv","1"],["pka","2",{to:"zmzhv"}]],pairs:[[0,1]],keep:true},
 rcaSibling:{st:[["pka","2",{to:"zmzhv"}],["zbv","0"]],pairs:[],keep:true},
 trToLad:{st:[["tr","o",{to:"pm"}],["pm","1"]],pairs:[[0,1]],keep:true},
 trToDifferent:{st:[["tr","o",{to:"pm"}],["ov","0"]],pairs:[],keep:true},
 three:{st:[["pm","0"],["pm","1"],["pm","2"]],pairs:[[0,1],[1,2]],keep:true},
 severalSameArtery:{st:[["pm","0"],["pm","1"],["pm","1"]],pairs:[[0,1],[0,2],[1,2]],keep:true},
 stableRank:{st:[["pm","1",{rank:30}],["pm","1",{rank:10}],["pm","1",{rank:20}]],pairs:[[0,1],[0,2],[1,2]],keep:true},
 earlierBapNotPartner:{st:[["pm","0"],["pm","1",{kind:"bap"}],["pm","1"]],pairs:[[0,2]]},
 failedNotPartner:{st:[["pm","0"],["pm","1",{kind:"bent"}],["pm","1"]],pairs:[[0,2]],keep:true},
 noOverlapCheckbox:{st:[["pm","0"],["pm","1",{off:true}]],pairs:[[0,1]],keep:true},
 onlyFirstChecked:{st:[["pm","1"],["pm","0",{off:true}]],pairs:[[0,1]],keep:true},
 newDraft:{st:[["pm","0"],["pm","1",{blank:true}]],pairs:[[0,1]],keep:true},
 graftVsNative:{graft:"pm",st:[["g_pm","1"],["pm","1"]],pairs:[],keep:true},
 sameGraft:{graft:"pm",st:[["g_pm","0"],["g_pm","1"]],pairs:[[0,1]],keep:true},
 graftAnastomosis:{graft:"pm",st:[["g_pm","2"],["g_pm","a"]],pairs:[[0,1]],keep:true},
 disjointGraftAnastomosis:{graft:"pm",st:[["g_pm","0"],["g_pm","a"]],pairs:[],keep:true},
 sequentialSame:{graft:"pm",seq:["dv","vtk"],st:[["g_pm","1",{section:"s0"}],["g_pm","1",{section:"s0"}]],pairs:[[0,1]],keep:true},
 sequentialDifferent:{graft:"pm",seq:["dv","vtk"],st:[["g_pm","1",{section:"s0"}],["g_pm","1",{section:"s1"}]],pairs:[]},
 sequentialSectionVsJunction:{graft:"pm",seq:["dv","vtk"],st:[["g_pm","1",{section:"s0"}],["g_pm","1",{section:"a0"}]],pairs:[]},
 separateOstia:{separate:true,st:[["pm","0"],["ov","0"]],pairs:[],keep:true},
 anomalyLcx:{anomaly:true,st:[["ov","1",{to:"vtk",end:1}],["vtk","2"],["pka","1"]],pairs:[[0,1]],keep:true},
};
for(const tech of ["prov","T","tt","rT","rtt","crush","dk","cul"]){
 const prov=tech==="prov", bif={src:"pm",bm:"pm",side:"dv",tech,m:[0],s:prov?[]:[1]};
 cases["bif_"+tech]={bifs:[bif],st:prov?[["pm","1"]]:[["pm","1"],["dv","o"]],pairs:[],keep:true};
 cases["bif_"+tech+"_external"]={bifs:[bif],st:prov?[["pm","1"],["pm","2"]]:[["pm","1"],["dv","o"],["dv","1"]],pairs:prov?[[0,1]]:[[1,2]],keep:true};
 if(!prov)cases["bif_"+tech+"_localOff"]={bifs:[bif],st:[["pm","1",{off:true}],["dv","o",{off:true}]],pairs:[],keep:true};
}
for(const tech of ["T","tt","rT","rtt","cul"]){
 const b={src:"pm",bm:"pm-dv",side:"pm",tech,m:[0],s:[1]};
 cases["inverse_"+tech]={bifs:[b],st:[["pm","0",{to:"dv"}],["pm","b1"]],pairs:[],keep:true};
}
cases.independentGroups={bifs:[
 {src:"pm",bm:"pm",side:"dv",tech:"T",m:[0],s:[1]},
 {src:"ov",bm:"ov",side:"vtk",tech:"cul",m:[2],s:[3]}],
 st:[["pm","1"],["dv","o"],["ov","1"],["vtk","o"],["pm","2"]],pairs:[[0,4]],keep:true};
cases.confirmedOstialT={bifs:[{src:"pm",bm:"pm",side:"dv",tech:"T",m:[0],s:[1],confirmed:[1]}],
 st:[["pm","0"],["pm","1",{to:"dv"}],["dv","1"]],pairs:[[1,2]],keep:true};
const select=(p,k)=>p.locator('.srow[data-k="'+k+'"]');
const frame=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
async function open(b,file){
 const ctx=await b.newContext({viewport:{width:1632,height:1100},reducedMotion:"reduce"});
 const p=await ctx.newPage();
 p.setDefaultTimeout(18000);
 p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",x=>x.accept());
 p.on("request",x=>{if(/^https?:/.test(x.url()))http.push(x.url())});
 await p.route(/^https?:/,x=>x.abort());await p.goto(pathToFileURL(path.resolve(file)).href,{waitUntil:"domcontentloaded"});
 await (await p.context().newCDPSession(p)).send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 return p
}
async function reset(p){await p.evaluate(()=>{window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();setTab("in");upd()})}
async function seed(p,c){
 if(c.anomaly){await p.locator("#kag-anomaly-toggle").click();const menu=p.locator("#kag-anomaly-editor");
  await menu.locator('[name="artery"]').selectOption("ov");
  await menu.locator('[name="origin"]').selectOption("right-sinus");
  await menu.locator('[name="ostium"]').selectOption("separate");
  await menu.locator('[type="submit"]').click();await menu.waitFor({state:"hidden"});
 }
 const ids=await p.evaluate(c=>{
  const reveal=k=>{const r=row(k);if(r){r.hidden=false;r.classList.remove("hid");}return r};
  if(c.separate){const f=$(".lm-separate",row("tr"));if(!f)throw Error("separate ostia control");f.checked=true}
  if(c.graft){confirmGraftTargets([c.graft]);const g=row("g_"+c.graft);$$(".v",g).forEach(f=>f.value="75");$(".va",g).value="75";
   for(const k of c.seq||[]){reveal(k);const r=SQADD(g);$(".sqk",r).value=k;$(".sqv",r).value="70";$(".sqav",r).value="70";SQSYNC(g,c.graft)}
  }
  for(const [k,,v] of c.st){const a=reveal(k);if(!a)throw Error(k+" missing row");if(v?.to)reveal(v.to);if(!k.startsWith("g_"))$$(".v",a).forEach((f,i)=>f.value=String(70+5*i))}
  $("#stent").checked=true;upd();
  const ents=c.st.map(([k,loc,v={}],i)=>{
    const sr=$('.srow[data-k="'+k+'"]');addSt(sr,loc);
    const e=$$(".ent",sr).at(-1);e.dataset.m="1";
    if(!v.blank)$(".ez",e).value=(i%2?"2,75 × 22":"3,0 × 28");
    if(v.rank!=null)$(".eord",e).value=String(v.rank);
    if(v.to){const tr=k==="tr";$(tr?".tr1":".etx",e).checked=true;$(tr?".trs":".exb",e).value=v.to;$(tr?".trt":".ext",e).value=String(v.end??0)}
    if(v.ost)$(".eo2",e).checked=true;
    if(v.off)$(".ov",e).checked=false;
    if(v.kind==="bap"){e.classList.add("bap");$(".eb",e).value="2,5";$(".eq",e).value="12"}
    if(v.kind==="bent"){e.classList.remove("ent");e.classList.add("bent")}
    return e;
  });
  upd();
  c.st.forEach(([, ,v],i)=>{if(v?.section){const sel=$(".esq",ents[i]);if(sel.hidden)throw Error("graft section hidden");sel.value=v.section}});
  for(const b of c.bifs||[]){
   addBif(b.src,true);const el=$$('.bifb[data-src="'+b.src+'"]').at(-1);
   $(".bm",el).value=b.bm;$(".bs2",el).value=b.side;$(".bt",el).value=b.tech;
   [1,2].forEach(i=>{$(".k"+i,el).value=i===1?"3,0":"2,5";$(".k"+i+"p",el).value="12"});$(".kk",el).checked=b.tech!=="prov";
   for(const [role,li] of [["main",b.m],["side",b.s]])for(const i of li){
    const e=ents[i];$(".ebf",e).checked=true;e.dataset.bfx=el.dataset.seq;e.dataset.bfPickRole=role;
    if(b.confirmed?.includes(i))e.dataset.bfSideConfirmed=bfSideGeometry(el,e,role).signature;
   }
   el.dataset.mem=b.m.concat(b.s).map(i=>ents[i].dataset.seq).join(",");
  }
  upd();return ents.map(e=>e.dataset.seq);
 },c);
 await frame(p);return ids
}
async function snapshot(p,ids){
 return p.evaluate(ids=>{
  const E=STENT_MINI.sceneEngine,M=E.dataModels(),graph=E.resolveOverlapGraph(M);
  const eMap=ids.map(id=>$('.srow :is(.ent,.bent)[data-seq="'+id+'"]'));
  const markup=svg=>svg?.outerHTML.replace(/kag-st-mini-\d+|kag-bif-\d+/g,"mini-id")??null;
  const pic=e=>{
   const s=e?.querySelector(".stent-mini"),m=s?.shadowRoot?.querySelector("svg");
   return {svg:markup(m),dash:m?.querySelectorAll(".sm-overlap").length??0,active:m?.querySelectorAll(".sm-active").length??0,
   state:[s?.style.visibility??null,e?.querySelector(".ov")?.checked??null,e?.querySelector(".ov")?.disabled??null,e?.querySelector(".ov")?.closest("label").classList.contains("ovh")??null]};
  };
  return {
   ids, models:M.map(x=>({id:String(x.id),k:x.k,target:x.target,sec:x.section,on:x.order,member:x.member.map(m=>m.id)})),
   out:["o1","o2","o3","o4","o5","o6"].map(id=>$("#"+id).value),
   src:window.SEM?.overlap??null,edges:graph.overlaps.map(([a,b])=>[String(a.id),String(b.id)]),
   cards:eMap.map(pic),bif:$$(".bifb").map(b=>({id:b.dataset.seq,mem:b.dataset.mem,tech:$(".bt",b).value,
    svg:[...b.querySelectorAll("*")].flatMap(c=>c.shadowRoot?[...c.shadowRoot.querySelectorAll("svg")].map(markup):[]).join("")})),
   errors:window.GENFB||0
  };
 },ids);
}
function sortedPairs(c,ids){return c.pairs.map(row=>row.map(i=>ids[i]).sort().join("/")).sort()}
function result(name,c,base,now){
 assert.equal(now.errors,0,name+": NO fallback");
 assert.deepEqual(now.cards.map(x=>x.state.slice(1)),base.cards.map(x=>x.state.slice(1)),name+": 11B checkbox state untouched");
 const want=sortedPairs(c,now.ids);
 assert.deepEqual(Object.entries(now.src.neighbors).flatMap(([a,peers])=>peers.filter(b=>a<b).map(b=>[a,b].join("/"))).sort(),want,name+": physical pair index");
 assert.deepEqual(now.edges,Object.entries(now.src.selected).map(([m,p])=>[p,m]).sort((a,b)=>now.models.findIndex(m=>m.id===a[1])-now.models.findIndex(m=>m.id===b[1])),name+": diagram uses actual selected text partners");
 assert(now.edges.every(e=>want.includes(e.slice().sort().join("/"))),name+": no foreign edge");
 if(c.keep)assert.deepEqual(now.out,base.out,name+": verify all six exact outputs");
 else assert.deepEqual(now.out.filter((_,i)=>i!==1),base.out.filter((_,i)=>i!==1),name+": 5 unrelated outputs");
}
const getEnt=(p,id)=>p.locator('.srow .ent[data-seq="'+id+'"]');
const diag=(p,k)=>p.locator('#arts .row[data-k="'+k+'"]');
async function enter(p,k,i="0"){
 const r=diag(p,k);await r.locator(".v").nth(+i).fill("75");await r.locator(".v").nth(+i).press("Tab");
 await r.locator('[data-pd="'+i+'"]').click();
 const e=select(p,k).locator(".ent").last();await e.locator(".ez").fill("3028");await e.locator(".ez").press("Tab");
 return e.getAttribute("data-seq");
}
async function clipboard(p,via){
 await p.evaluate(()=>setTab("out"));
 if(via==="button"){
  const b=p.locator('[data-c="o2"]');await b.click();await b.filter({hasText:"Скопировано"}).waitFor();
 }else{
  const a=p.locator("#o2");await a.focus();await a.selectText();await p.keyboard.press("Control+c");
 }
 const q=await p.context().newPage();
 try{
  await q.goto("data:text/html,<textarea aria-label='buffer'></textarea>");
  const x=q.getByRole("textbox");await x.focus();await q.keyboard.press("Control+v");return await x.inputValue();
 }finally{await q.close();await p.bringToFront();await p.evaluate(()=>setTab("in"))}
}
const overlapText=s=>s.out[1].match(/с образованием зоны перекрытия/g)?.length||0;
const read=async(p,ids)=>{await frame(p);return snapshot(p,ids)};
async function actualCrossover(b,file,where,zoom,candidate){
 const p=await open(b,file);
 try{
  await p.evaluate(z=>localStorage.setItem("kagZoom",String(z)),zoom);await p.reload();
  await reset(p);
  const a=await enter(p,"pm","1");
  const e=getEnt(p,a);await e.locator('label:has(>.etx)').click();await e.locator(".exb").selectOption("dv");
  const d=await enter(p,"dv","1"),ids=[a,d],now=await read(p,ids);
  assert.deepEqual(now.edges,[[a,d]]);assert.equal(overlapText(now),1);
  assert.equal(await clipboard(p,"button"),now.out[1]);
  assert.equal(await clipboard(p,"native"),now.out[1]);
  for(const id of ids){
   const f=getEnt(p,id);assert(await f.locator(".stent-mini").count());
   assert.equal(await f.locator(".stent-mini").evaluate(x=>getComputedStyle(x).visibility),"visible");
   await f.screenshot({path:path.join(OUT,where+"-"+zoom+"-"+id+".png"),animations:"disabled",timeout:18000});
  }
  await getEnt(p,d).locator('label:has(>.ov)').click();const off=await read(p,ids);
  assert.deepEqual(off.edges,[]);assert.equal(overlapText(off),0);
  if(candidate)assert.deepEqual(off.src.neighbors,{[a]:[d],[d]:[a]},"eligibility independent of the old switch");
  await p.locator("#undo").click();assert.deepEqual((await read(p,ids)).out,now.out,"one Undo for manual OFF");
  await getEnt(p,d).locator("[data-del]").click();const gone=await read(p,ids);
  assert.deepEqual(gone.edges,[]);if(candidate)assert.deepEqual(gone.src.neighbors,{[a]:[]});
  await p.locator("#undo").click();assert.deepEqual((await read(p,ids)).out,now.out,"one Undo for removal");
  await getEnt(p,d).locator(".dxin").click();await p.locator('#emenu button[data-m="br"]').click();
  const broken=await read(p,ids);assert.deepEqual(broken.edges,[]);
  if(candidate){assert.deepEqual(broken.src.neighbors,{[a]:[]});assert(!Object.hasOwn(broken.src.selected,d));}
  const newPart=await enter(p,"dv","1");assert.notEqual(newPart,d);
  const replace=await read(p,[a,newPart]);assert.deepEqual(replace.edges,[[a,newPart]]);
  const clear=p.locator("#clear-pci");await clear.click();await clear.click();
  const cleared=await read(p,[]);assert.deepEqual(cleared.edges,[]);
  if(candidate)assert.deepEqual(cleared.src.neighbors,{});
  await p.locator("#undo").click();const restored=await read(p,[a,newPart]);
  assert.deepEqual(restored.out,replace.out,"one Undo for PCI reset");
  assert.deepEqual(restored.edges,replace.edges);
  return {now,off,gone,broken,replace,cleared,restored}
 }finally{await p.context().close()}
}
async function actualWizard(b,file,candidate){
 const {group}=require("../01-wires/qa.cjs");
 const {openEdit,finalDilation}=require("../../roadmap-2026-12-23/wizard-rebuild/matrix.cjs");
 const p=await open(b,file);
 try{
  await reset(p);assert(await group(p,"pm","dv","T",false));
  const members=await p.locator('.bifb[data-src="pm"]').getAttribute("data-mem");
  assert.equal(members.split(",").length,2);
  const ext=await enter(p,"dv","1"),ids=members.split(",").concat(ext),on=await read(p,ids);
  assert(on.edges.some(q=>q.includes(ext)));assert(on.bif.length===1);
  if(candidate){assert.equal(on.src.neighbors[ext].length,1);assert(on.src.neighbors[ext].some(id=>id!==ext&&members.split(",").includes(id)))}
  const groupCard=p.locator('.bifb[data-src="pm"]').first();
  await openEdit(p,groupCard,"cul",false);
  for(const [size,segment] of [["3028","1"],["2519","0"]]){
   const f=n=>p.locator("#bfch [name="+n+"]");
   assert.equal(await f("size").inputValue(),"");
   await f("loc").selectOption(segment);await f("size").fill(size);
   await p.locator("#bfch .wform button[type=submit]").click();
  }
  await finalDilation(p,{first:"20",pot:true});
  const save=p.locator("#bfch .dil13 button.create11");await save.click();
  if(await p.locator("#bfch .wiz-edit-message").isVisible())await save.click();
  await p.locator("#bfch").waitFor({state:"detached"});
  const latest=(await groupCard.getAttribute("data-mem")).split(",");
  assert(latest.every(id=>!members.split(",").includes(id)));
  const edited=await read(p,latest.concat(ext));
  if(candidate)assert(latest.concat(ext).every(id=>Object.hasOwn(edited.src.neighbors,id)));
  assert(edited.edges.every(e=>e.every(id=>!members.split(",").includes(id))),"edited physical identities only");
  await p.locator("#undo").click();assert.deepEqual((await read(p,ids)).out,on.out,"Undo edit");
  return {on,edited}
 }finally{await p.context().close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",headless:true,
  args:["--no-sandbox","--disable-gpu","--disable-software-rasterizer","--disable-dev-shm-usage","--disable-background-networking","--allow-file-access-from-files"]});
 try{
  const match=process.env.MATCH?new RegExp(process.env.MATCH):/.*/;
  const entries=Object.entries(cases).filter(([n])=>match.test(n));
  const baselineFile=path.resolve(process.env.BASELINE_JSON||path.join(OUT,"frozen-baseline.json"));
  let old=FREEZE?{}:JSON.parse(fs.readFileSync(baselineFile,"utf8"));
  const file=FREEZE?BASE:KAG,p=await open(b,file);
  for(const [name,c] of entries){try{
    await reset(p);const ids=await seed(p,c);const snap=await snapshot(p,ids);
    if(FREEZE)old[name]=snap;
    else{
      assert(old[name],name+": frozen etalon");
      fs.writeFileSync(path.join(OUT,name+".json"),JSON.stringify({baseline:old[name],candidate:snap},null,2)+"\n");
      result(name,c,old[name],snap);
    }
    passed.push(name);console.log("PASS",name,"graph:",JSON.stringify(snap.edges));
  }catch(e){failed.push([name,String(e.stack||e)]);console.error("FAIL",name,e.message)}}
  await p.context().close();
  if(FREEZE)fs.writeFileSync(baselineFile,JSON.stringify(old,null,2)+"\n");
  if(process.env.REAL==="1")for(const [name,fn] of [
   ["real-crossover-110",(f,c)=>actualCrossover(b,f,c?"candidate":"base",1.10,c)],
   ["real-crossover-125",(f,c)=>actualCrossover(b,f,c?"candidate":"base",1.25,c)],
   ["real-wizard-replace-undo",(f,c)=>actualWizard(b,f,c)]
  ]){try{
   const a=await fn(BASE,false),v=await fn(KAG,true);
   if(a.now){
    assert.deepEqual(v.now.out,a.now.out,"all six initial actual text outputs exact");
    assert.deepEqual(v.replace.out,a.replace.out);
    assert.deepEqual(v.now.cards.map(x=>x.svg),a.now.cards.map(x=>x.svg),"selected visible mesh exact");
   }else assert.deepEqual(v.on.out,a.on.out,"initial real wizard text exact");
   fs.writeFileSync(path.join(OUT,name+".json"),JSON.stringify({baseline:a,candidate:v},null,2)+"\n");
   passed.push(name);console.log("PASS",name);
  }catch(e){failed.push([name,String(e.stack||e)]);console.error("FAIL",name,e.message)}}

 }finally{await b.close()}
 const summary={passed,failed,errors,http};
 fs.writeFileSync(path.join(OUT,FREEZE?"frozen-results.json":"result.json"),JSON.stringify(summary,null,2)+"\n");
 console.log("TOTAL",passed.length,"FAILED",failed.length);assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
