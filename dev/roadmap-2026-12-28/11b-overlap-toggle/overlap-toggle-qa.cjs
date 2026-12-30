const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),
 {pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const KAG=process.env.KAG,OUT=process.env.QA_OUT,FROZEN=process.env.BASELINE_JSON;
if(!KAG||!OUT||!FROZEN)throw Error("KAG, QA_OUT and BASELINE_JSON required");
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
async function open(b,file,theme="light",zoom=1){
 const ctx=await b.newContext({viewport:{width:1632,height:1100},reducedMotion:"reduce",colorScheme:theme});
 const p=await ctx.newPage();
 p.setDefaultTimeout(13000);
 await p.addInitScript(z=>{try{localStorage.setItem("kagZoom",String(z))}catch{}},zoom);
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
  upd();
  for(const [i,[,,v]] of c.st.entries())if(v?.off&&!$(".ov",ents[i]).disabled)$(".ov",ents[i]).checked=false;
  if(c.st.some(x=>x[2]?.off))upd();return ents.map(e=>e.dataset.seq);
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
   state:[s?.style.visibility??null,e?.querySelector(".ov")?.checked??null,e?.querySelector(".ov")?.disabled??null,e?.querySelector(".ov")?.dataset.overlapNeighbors??null]};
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
function toggleState(s,id,on,peers){
 const [,checked,disabled,stored]=s.cards[s.ids.indexOf(id)].state;
 const expected=[...peers].sort((a,b)=>+a-+b);
 assert.equal(checked,on,id+": checked");
 assert.equal(disabled,!peers.length,id+": native disabled state");
 assert.equal(stored,expected.join(","),id+": persisted physical peers");
 assert.deepEqual(s.src.neighbors[id]??[],expected,id+": graph peers");
}
function result(name,c,base,now){
 assert.equal(now.errors,0,name+": NO fallback");
 const want=sortedPairs(c,now.ids);
 assert.deepEqual(Object.entries(now.src.neighbors).flatMap(([a,peers])=>peers.filter(b=>a<b).map(b=>[a,b].join("/"))).sort(),want,name+": physical pair index");
 assert.deepEqual(now.edges,base.edges,name+": accepted selected graph");
 assert.deepEqual(now.out,base.out,name+": all six outputs equal accepted 11A");
 assert.deepEqual(now.cards.map(x=>x.svg),base.cards.map(x=>x.svg),name+": accepted SVG");
 assert.deepEqual(now.bif,base.bif,name+": intrinsic technique unchanged");
 for(const [i,id] of now.ids.entries()){
  const peers=now.src.neighbors[id]??[];
  toggleState(now,id,!!peers.length&&!c.st[i][2]?.off,peers);
 }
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
const ov=(p,id)=>getEnt(p,id).locator(".ov");
const label=(p,id)=>getEnt(p,id).locator('label:has(>.ov)');
const remove=(p,id)=>getEnt(p,id).locator("[data-del]").click();
const undo=p=>p.locator("#undo").click();
const screenshot=(p,id,name)=>getEnt(p,id).screenshot({path:path.join(OUT,name+".png"),animations:"disabled",timeout:13000});
async function step(p,id,dir){
 const chip=p.locator('#stline > .mb[data-seq="'+id+'"]');
 await chip.hover();await chip.locator('[data-mv="'+dir+'"]').click();
}

async function disabledInteraction(p,id,theme,zoom,pic){
 const l=label(p,id);
 await l.scrollIntoViewIfNeeded();
 const v=await l.evaluate(e=>{const f=e.querySelector("input"),r=e.getBoundingClientRect(),c=getComputedStyle(e);
   return {disabled:f.disabled,role:f.getAttribute("role"),name:e.textContent,tip:e.title,opacity:c.opacity,vis:c.visibility,w:r.width,h:r.height,
           relative:getComputedStyle(document.documentElement).colorScheme,zoom:window.ZM};});
 assert(v.w>10&&v.h>5);assert.equal(v.vis,"visible");assert.equal(v.opacity,"0.48");
 assert.equal(v.role,"switch");assert.equal(v.name,"нахлёст");assert.equal(v.relative,theme);
 assert(v.tip.includes("Нет подходящего"));assert.equal(v.zoom,zoom,"manual page zoom");
 const before=await p.evaluate(()=>HIST.length);
 await l.click({force:true});
 assert.equal(await ov(p,id).evaluate(f=>{f.focus();return document.activeElement===f}),false);
 await p.keyboard.press("Space");
 assert.equal(await ov(p,id).isChecked(),false);
 assert.equal(await p.evaluate(()=>HIST.length),before);
 if(pic)await screenshot(p,id,"real-"+theme+"-"+Math.round(zoom*100)+"-disabled");
}
async function ordinary(b,theme,zoom,full){
 const p=await open(b,KAG,theme,zoom);const evidence={theme,zoom};
 try{
  await reset(p);
  const a=await enter(p,"pm","0");
  const single=await read(p,[a]);toggleState(single,a,false,[]);
  await disabledInteraction(p,a,theme,zoom,true);
  const b1=await enter(p,"pm","1");
  let ids=[a,b1],now=await read(p,ids);
  toggleState(now,a,true,[b1]);toggleState(now,b1,true,[a]);assert.equal(overlapText(now),1);
  assert.deepEqual(now.edges,[[a,b1]]);
  assert.equal(await label(p,b1).evaluate(e=>getComputedStyle(e).opacity),"1");
  await screenshot(p,b1,"real-"+theme+"-"+Math.round(zoom*100)+"-on");
  if(full)for(const mode of ["button","native"])assert.equal(await clipboard(p,mode),now.out[1]);
  if(zoom===1.25){
   await ov(p,b1).evaluate(f=>f.focus());await p.keyboard.press("Space");
  }else await label(p,b1).click();
  let off=await read(p,ids);toggleState(off,b1,false,[a]);assert.equal(overlapText(off),0);
  assert.deepEqual(off.edges,[]);
  await screenshot(p,b1,"real-"+theme+"-"+Math.round(zoom*100)+"-off");
  if(full){
   for(const mode of ["button","native"])assert.equal(await clipboard(p,mode),off.out[1]);
   await undo(p);assert.deepEqual((await read(p,ids)).out,now.out,"one Undo for manual OFF");
   await label(p,b1).click();
   await getEnt(p,b1).locator(".epp").fill("14");await getEnt(p,b1).locator(".epp").press("Tab");
   await getEnt(p,b1).locator(".ez").fill("3526");await getEnt(p,b1).locator(".ez").press("Tab");
   toggleState(await read(p,ids),b1,false,[a]);
   // Actual order may change which card describes an overlap; OFF remains
   // attached to the original physical card and does not become a pair veto.
   await step(p,b1,-1);
   const reversed=await read(p,ids);
   toggleState(reversed,a,true,[b1]);toggleState(reversed,b1,false,[a]);
   assert.deepEqual(reversed.edges,[[b1,a]]);assert.equal(overlapText(reversed),1);
   await step(p,b1,1);
   assert.deepEqual((await read(p,ids)).edges,[]);
   const c=await enter(p,"pm","2");
   ids=[a,b1,c];const three=await read(p,ids);
   toggleState(three,b1,false,[a,c]);toggleState(three,c,true,[b1]);
   assert(three.edges.some(([prev,cur])=>prev===b1&&cur===c));
   await remove(p,c);ids=[a,b1];toggleState(await read(p,ids),b1,false,[a]);
   const before=await read(p,ids);
   await remove(p,a);const after=await read(p,[b1]);toggleState(after,b1,false,[]);
   await undo(p);const restored=await read(p,ids);
   assert.deepEqual(restored.out,before.out);toggleState(restored,b1,false,[a]);
   await remove(p,a);const fresh=await enter(p,"pm","0");assert.notEqual(fresh,a);
   toggleState(await read(p,[b1,fresh]),b1,true,[fresh]);toggleState(await read(p,[b1,fresh]),fresh,true,[b1]);
   Object.assign(evidence,{reversed,three,before,after,restored,fresh:[b1,fresh]});
  }
  Object.assign(evidence,{single,now,off});
  return evidence;
 }finally{await p.context().close()}
}
async function crossover(b,reverse){
 const p=await open(b,KAG,"dark",1.25);
 try{
  await reset(p);
  let a,d;
  if(reverse)d=await enter(p,"dv","1");
  a=await enter(p,"pm","1");
  await getEnt(p,a).locator('label:has(>.etx)').click();await getEnt(p,a).locator(".exb").selectOption("dv");
  if(!reverse)d=await enter(p,"dv","1");
  const ids=[a,d],later=reverse?a:d,first=reverse?d:a;
  const before=await read(p,ids);assert.deepEqual(before.edges,[[first,later]]);
  await label(p,later).click();const off=await read(p,ids);toggleState(off,later,false,[first]);assert.deepEqual(off.edges,[]);
  await getEnt(p,a).locator('label:has(>.etx)').click();const split=await read(p,ids);toggleState(split,d,false,[]);toggleState(split,a,false,[]);assert.deepEqual(split.edges,[]);
  await undo(p);const restored=await read(p,ids);toggleState(restored,later,false,[first]);assert.deepEqual(restored.out,off.out);
  await getEnt(p,a).locator('label:has(>.etx)').click();
  await getEnt(p,a).locator('label:has(>.etx)').click();
  const again=await read(p,ids);toggleState(again,later,true,[first]);assert.deepEqual(again.edges,[[first,later]]);
  for(const mode of ["button","native"])assert.equal(await clipboard(p,mode),again.out[1]);
  const clear=p.locator("#clear-pci");await clear.click();await clear.click();assert.deepEqual((await read(p,[])).src.neighbors,{});
  await undo(p);assert.deepEqual((await read(p,ids)).out,again.out,"Undo PCI clear");
  return {before,off,split,restored,again};
 }finally{await p.context().close()}
}
async function replace(b){
 const p=await open(b,KAG,"light",1.10);
 try{
  await reset(p);const a=await enter(p,"pm","0"),c=await enter(p,"pm","1");
  await getEnt(p,c).locator(".dxin").click();await p.locator('#emenu button[data-m="br"]').click();
  const broken=await read(p,[a,c]);toggleState(broken,a,false,[]);assert.deepEqual(broken.edges,[]);
  const fresh=await enter(p,"pm","1");assert.notEqual(fresh,c);
  let s=await read(p,[a,c,fresh]);toggleState(s,a,true,[fresh]);toggleState(s,fresh,true,[a]);assert.deepEqual(s.edges,[[a,fresh]]);
  await p.locator("#rst").click();await p.locator("#rst").click();
  const cleared=await read(p,[]);assert.deepEqual(cleared.src.neighbors,{});
  const replacement=await enter(p,"pm","1");s=await read(p,[replacement]);toggleState(s,replacement,false,[]);
  return {broken,cleared,s};
 }finally{await p.context().close()}
}
async function wizard(b){
 const {group}=require("../01-wires/qa.cjs");
 const {openEdit,finalDilation}=require("../../roadmap-2026-12-23/wizard-rebuild/matrix.cjs");
 const p=await open(b,KAG,"dark",1.5);
 try{
  await reset(p);assert(await group(p,"pm","dv","T",false));
  const card=p.locator('.bifb[data-src="pm"]').first(),members=(await card.getAttribute("data-mem")).split(",");
  assert.equal(members.length,2);
  const initial=await read(p,members);for(const id of members)toggleState(initial,id,false,[]);
  const ext=await enter(p,"dv","1"),ids=members.concat(ext),on=await read(p,ids);
  const [partner]=on.src.neighbors[ext];assert(members.includes(partner));toggleState(on,ext,true,[partner]);toggleState(on,partner,true,[ext]);
  assert(on.edges.some(q=>q.includes(ext)));assert(on.bif.length===1);
  await label(p,partner).click();const bifOff=await read(p,ids);
  toggleState(bifOff,partner,false,[ext]);toggleState(bifOff,ext,true,[partner]);
  assert.deepEqual(bifOff.edges,on.edges,"later external card chooses overlap, not the earlier bif card");
  assert.deepEqual(bifOff.bif,on.bif,"member switch cannot change intrinsic bifurcation");
  await undo(p);toggleState(await read(p,ids),partner,true,[ext]);
  await label(p,ext).click();const off=await read(p,ids);toggleState(off,ext,false,[partner]);assert.deepEqual(off.edges,[]);
  await openEdit(p,card,"cul",false);
  for(const [size,seg] of [["3028","1"],["2519","0"]]){
   const f=n=>p.locator("#bfch [name="+n+"]");await f("loc").selectOption(seg);await f("size").fill(size);
   await p.locator("#bfch .wform button[type=submit]").click();
  }
  await finalDilation(p,{first:"20",pot:true});
  const save=p.locator("#bfch .dil13 button.create11");await save.click();
  if(await p.locator("#bfch .wiz-edit-message").isVisible())await save.click();
  await p.locator("#bfch").waitFor({state:"detached"});
  const latest=(await card.getAttribute("data-mem")).split(",");
  assert(latest.every(id=>!members.includes(id)));
  const edited=await read(p,latest.concat(ext));
  assert(edited.src.neighbors[ext].length>0);
  toggleState(edited,ext,true,edited.src.neighbors[ext]);
  assert(edited.edges.every(e=>e.every(id=>!members.includes(id))));
  await undo(p);const restored=await read(p,ids);
  toggleState(restored,ext,false,[partner]);assert.deepEqual(restored.out,off.out,"Undo edit restores exact OFF");
  return {initial,on,bifOff,off,edited,restored};
 }finally{await p.context().close()}
}
async function inverseExternal(b,tech){
 const fixture={...cases["inverse_"+tech],st:[...cases["inverse_"+tech].st,["dv","1"],["pm","2"]]};
 const one=async file=>{const p=await open(b,file,"dark",1.25);
  try{await reset(p);return await read(p,await seed(p,fixture))}finally{await p.context().close()}};
 const base=await one(process.env.BASE),now=await one(KAG);
 assert.deepEqual(now.src,base.src);assert.deepEqual(now.edges,base.edges);assert.deepEqual(now.out,base.out);
 assert.deepEqual(now.cards.map(x=>x.svg),base.cards.map(x=>x.svg));
 assert.deepEqual(now.bif,base.bif);
 assert(now.src.neighbors[now.ids[2]].length+now.src.neighbors[now.ids[3]].length>0,"at least one real external connection");
 for(const id of now.ids){const near=now.src.neighbors[id]??[];toggleState(now,id,!!near.length,near)}
 return {base,now};
}
async function invalidRca(b){
 const p=await open(b,KAG,"light",1.25);
 try{
  await reset(p);const a=await enter(p,"pka","2");
  await getEnt(p,a).locator('label:has(>.etx)').click();await getEnt(p,a).locator(".exb").selectOption("zmzhv");
  const d=await enter(p,"zmzhv","1"),ids=[a,d];
  const before=await read(p,ids);assert.deepEqual(before.edges,[[a,d]]);
  await p.locator("#dom").selectOption("л");
  const blocked=await read(p,ids);toggleState(blocked,a,false,[]);toggleState(blocked,d,false,[]);
  assert.deepEqual(blocked.edges,[]);
  assert.equal(await p.locator('[data-c="o2"]').isDisabled(),true);
  await undo(p);const restored=await read(p,ids);
  toggleState(restored,a,true,[d]);toggleState(restored,d,true,[a]);assert.deepEqual(restored.out,before.out);
  return {before,blocked,restored};
 }finally{await p.context().close()}
}
const parityCases={
 "13-proximal":[{0:75},[2],"в проксимальной трети стенозирована до 75%, в дистальной трети извитая."],
 "13-middle":[{1:95},[1,2],"в средней трети стенозирована до 95%, в средней и дистальной третях извитая."],
 "13-whole":[{1:95},[0,1,2],"на всём протяжении извитая, в средней трети стенозирована до 95%."],
 "10-linked":["linked",false,"предилатация стеноза средней и дистальной трети ПКА"],
 "10-CTO":["linked",true,"реканализированного участка дистальной трети ПКА и стеноза средней трети ПКА"]
};
async function parity(b,name,[v,t,phrase]){
 if(!process.env.BASE)throw Error("BASE required for parity cases");
 const scenario=async file=>{
  const p=await open(b,file);
  try{
   await reset(p);
   await p.evaluate(({v,t})=>{
    const r=row("pka");
    if(v!=="linked"){
     for(const [i,n] of Object.entries(v))$$(".v",r)[i].value=String(n);
     $(".tor",r).checked=true;$(".tmd",r).checked=true;$$(".tsg",r).forEach((x,i)=>x.checked=t.includes(i));
    }else{
     $$(".v",r)[1].value="75";
     if(t){$(".occ",r).checked=true;$$(".oc",r)[2].checked=true;$(".ot",r).value="c";$$(".v",r)[0].value="80"}
     else{$(".lng",r).checked=true;$$(".lk",r)[1].checked=true}
     $("#stent").checked=true;upd();
     const sr=$('.srow[data-k=pka]');addSt(sr,"1");
     const s=$$(".ent",sr).at(-1);$$(".es",s)[2].checked=true;$(".ez",s).value="3028";$(".eb",s).value="2,5";$(".eq",s).value="12";
     if(t){addSt(sr,"0");const other=$$(".ent",sr).at(-1);$(".ez",other).value="2519";$(".eb",other).value="2,5";$(".eq",other).value="12"}
    }
    upd();
   },{v,t});
   const r=(await read(p,[])).out;
   assert(r[v==="linked"?1:0].includes(phrase),name+" exact phrase");
   return r;
  }finally{await p.context().close()}
 };
 const [reference,result]=[await scenario(process.env.BASE),await scenario(KAG)];
 assert.deepEqual(result,reference,name+" all six outputs");
 return {reference,result};
}
async function legacy(b){
 const p=await open(b,KAG);
 try{
  await reset(p);const ids=await seed(p,cases.proxMid),[a,m]=ids;
  await p.evaluate(id=>{const f=$('.ent[data-seq="'+id+'"] .ov');delete f.dataset.overlapNeighbors;f.checked=false;upd()},m);
  const migrated=await read(p,ids);toggleState(migrated,m,false,[a]);assert.deepEqual(migrated.edges,[]);
  await p.evaluate(()=>{const f=$("#stent");f.checked=false;f.dispatchEvent(new Event("change",{bubbles:true}));});
  assert.equal(await ov(p,m).isChecked(),false);
  await p.evaluate(()=>{const f=$("#stent");f.checked=true;f.dispatchEvent(new Event("change",{bubbles:true}));});
  const resumed=await read(p,ids);toggleState(resumed,m,false,[a]);assert.deepEqual(resumed.out,migrated.out);
  return {migrated,resumed};
 }finally{await p.context().close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",headless:true,
  args:["--no-sandbox","--disable-gpu","--disable-software-rasterizer","--disable-dev-shm-usage","--disable-background-networking","--allow-file-access-from-files"]});
 const match=process.env.MATCH?new RegExp(process.env.MATCH):/.*/;
 const test=async(name,fn)=>{if(!match.test(name))return;try{const e=await fn();if(e)fs.writeFileSync(path.join(OUT,name+".json"),JSON.stringify(e,null,2)+"\n");passed.push(name);console.log("PASS",name)}catch(e){failed.push([name,String(e.stack||e)]);console.error("FAIL",name,e.message)}};
 try{
  const frozen=JSON.parse(fs.readFileSync(FROZEN,"utf8")),p=await open(b,KAG);
  for(const [name,c] of Object.entries(cases))await test("matrix-"+name,async()=>{
   await reset(p);const ids=await seed(p,c),now=await snapshot(p,ids),base=frozen[name];
   assert(base,name+" missing frozen case");result(name,c,base,now);return {accepted:base,candidate:now};
  });
  await p.context().close();
  for(const theme of ["light","dark"])for(const z of [1,1.10,1.25,1.50])
   await test("ui-"+theme+"-"+Math.round(z*100),()=>ordinary(b,theme,z,z===1&&theme==="light"||z===1.5&&theme==="dark"));
  await test("ui-crossover-forward",()=>crossover(b,false));
  await test("ui-crossover-reverse",()=>crossover(b,true));
  await test("ui-broken-reset",()=>replace(b));
  await test("ui-wizard-replacement",()=>wizard(b));
  await test("ui-rca-invalid-route",()=>invalidRca(b));
  for(const t of ["T","tt","rT","rtt","cul"])await test("inverse-external-"+t,()=>inverseExternal(b,t));
  for(const [name,args] of Object.entries(parityCases))await test("parity-"+name,()=>parity(b,name,args));
  await test("legacy-preservation",()=>legacy(b));
 }finally{await b.close()}
 const summary={passed,failed,errors,http};
 fs.writeFileSync(path.join(OUT,"result.json"),JSON.stringify(summary,null,2)+"\n");
 console.log("TOTAL",passed.length,"FAILED",failed.length);assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
