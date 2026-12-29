const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const base=path.resolve(process.env.BASE||"KAG_4.40_C1_09_pressure_test_final.html");
const candidate=path.resolve(process.env.KAG||"anomaly-031/KAG_4.40_03.1_Anatomy_offline_TEST.html");
const anatomy=path.resolve(process.env.ANATOMY||path.join(__dirname,"../../../src/js/kag/anatomy.js"));
const fromSinus=(artery,ostium="",course="")=>({artery,origin:artery==="pka"?"left-sinus":"right-sinus",ostium,course});
const fromRca=artery=>({artery,origin:"coronary",parent:"pka",segment:artery==="ov"?"proximal":""});
const shared=(artery,k)=>({...fromSinus(artery,"common"),commonWith:k});
const fixtures={v:fromSinus("ov","separate"),vt:fromSinus("ov","separate","retroaortic"),p:fromRca("pm"),r:fromSinus("pka","separate"),o:fromRca("ov")};
let pure=0,live=0;
function runPure(){
 const L=["tr","pm","ov","dv","dv2","dv3","ima","vtk","vtk2","vtk3","zbvo","zmo"],R=["pka","zbv","zbv2","zbv3","zmzhv"];
 const PAR={dv:"pm",dv2:"pm",dv3:"pm",vtk:"ov",vtk2:"ov",vtk3:"ov",zbvo:"ov",zmo:"ov",zbv:"pka",zbv2:"pka",zbv3:"pka",zmzhv:"pka"};
 const ctx=vm.createContext({PAR,A:[...L.map(k=>({k,sys:"L"})),...R.map(k=>({k,sys:"R"}))]});
 vm.runInContext(fs.readFileSync(anatomy,"utf8")+"\nglobalThis.describe=KAGAnatomy.describe;",ctx);
 const get=(r,opt)=>JSON.parse(JSON.stringify(ctx.describe(r,opt)));
 const pass=(name,fn)=>{fn();console.log("PASS model",++pure,name)};
 const good=(rows,opt)=>{const a=get(rows,opt);assert.equal(a.ok,true,JSON.stringify(a));return a.arteries};
 const bad=(rows,code,opt)=>{const a=get(rows,opt);assert.equal(a.ok,false,JSON.stringify(a));assert.equal(a.errors[0].code,code,JSON.stringify(a))};
 pass("normal identity, paths and conventional ostia",()=>{const a=good([]);assert.deepEqual(a.dv3.path,["tr","pm","dv3"]);assert.deepEqual(a.vtk3.path,["tr","ov","vtk3"]);assert.deepEqual(a.ima.path,["tr","ima"]);assert.deepEqual(a.zbv3.path,["pka","zbv3"]);assert.equal(a.zmo.nativeSystem,"L");assert.equal(a.pm.ostium.site,"left-sinus");assert.equal(a.pka.ostium.type,"native")});
 pass("legacy independent LM daughters; no active tr or ima",()=>{const a=good([],{separate:true});assert.equal(a.tr.status,"not-applicable");assert.equal(a.ima.status,"not-applicable");assert.notEqual(a.pm.ostium.id,a.ov.ostium.id);assert.equal(a.dv2.root,"pm")});
 for(const k of ["ov","pm","pka","tr"]){
  const companion=k==="pka"?"tr":"pka";
  pass(k+" distinct ostium in same sinus",()=>{const a=good([fromSinus(k,"separate")]);assert.notEqual(a[k].ostium.id,a[companion].ostium.id);assert.equal(a[k].parent,null);assert.equal(a[k].root,k);assert.equal(a[k].course,"");assert.equal(a[k].ostium.site,a[companion].ostium.site)});
  pass(k+" common non-branching ostium",()=>{const a=good([shared(k,companion)]);assert.equal(a[k].parent,null);assert.equal(a[companion].parent,null);assert.deepEqual(a[k].ostium,a[companion].ostium);assert.equal(a[k].ostium.type,"common");assert.equal(a[k].root,k)});
  pass(k+" unspecified ostium never guessed",()=>{const a=good([fromSinus(k)]);assert.equal(a[k].ostium,null);assert.equal(a[k].root,k);assert.notEqual(a[companion].ostium,null)});
 }
 for(const k of ["ov","pm"]){
  pass(k+" from RCA inherits actual proximal root, not coronary identity",()=>{const a=good([fromRca(k)]);assert.equal(a[k].nativeSystem,"L");assert.equal(a[k].parent,"pka");assert.equal(a[k].root,"pka");assert.deepEqual(a[k].ostium,a.pka.ostium);assert.equal(a[k].course,"");assert.equal(a[k==="ov"?"vtk":"dv"].root,"pka")});
 }
 pass("combined RCA left and LCx from RCA",()=>{const a=good([fixtures.r,fixtures.o]);assert.equal(a.vtk.ostium.site,"left-sinus");assert.equal(a.vtk.root,"pka");assert.equal(a.pm.root,"tr");assert.equal(a.zbv.parent,"pka")});
 pass("both left daughters independently detached without inferred absent LM",()=>{const a=good([fixtures.v,fixtures.p]);assert.equal(a.tr.status,"unresolved");assert.equal(a.tr.ostium,null);assert.equal(a.ima.status,"unresolved");assert.equal(a.ov.parent,null);assert.equal(a.pm.parent,"pka")});
 pass("transposed LM retains its real children",()=>{const a=good([fromSinus("tr","separate")]);assert.equal(a.vtk.root,"tr");assert.equal(a.pm.ostium.site,"right-sinus");assert.notEqual(a.pm.ostium.id,a.pka.ostium.id)});
 pass("high without site and ascending only with explicit dimensions",()=>{const a=good([{artery:"pka",origin:"high-takeoff"},{artery:"ov",origin:"ascending-aorta",ostium:"separate",heightMm:12}]);assert.equal(a.pka.ostium,null);assert.equal(a.ov.ostium.site,"ascending-aorta");assert.equal(a.ov.course,"");assert.equal(get([{artery:"ov",origin:"ascending-aorta"}]).records[0].heightMm,null)});
 pass("explicit optional course stays only on selected artery",()=>{for(const course of ["retroaortic","interarterial","prepulmonic","transseptal"]){const a=good([fromSinus("ov","separate",course)]);assert.equal(a.ov.course,course);assert.equal(a.vtk.course,"");assert.equal(a.pka.course,"")}});
 pass("duplicate and cardinality rejected",()=>{bad([fixtures.v,fixtures.vt],"duplicate-origin");bad(Array(5).fill(fixtures.v),"invalid-records")});
 pass("self parent and share reject",()=>{bad([{artery:"pka",origin:"coronary",parent:"pka"}],"self-reference");bad([shared("ov","ov")],"self-reference")});
 pass("both explicit and native-parent cycles rejected",()=>{bad([fixtures.o,{artery:"pka",origin:"coronary",parent:"ov"}],"cyclic-origin");bad([{artery:"tr",origin:"coronary",parent:"pm"}],"cyclic-origin")});
 pass("ancestor malformed, exotic origins or source metadata never accepted",()=>{bad([null],"invalid-record");bad([Object.create(fixtures.v)],"invalid-record");bad({},"invalid-records");bad([{...fixtures.v,confirmation:"CCTA"}],"invalid-record");bad([{...fixtures.v,course:"undocumented"}],"unsupported-course");bad([{artery:"ov",origin:"pulmonary"}],"unsupported-origin");bad([{artery:"pka",origin:"coronary",parent:"pm"}],"deferred-coronary-route");bad([{...fixtures.o,segment:""}],"deferred-coronary-route");bad([{...fixtures.v,heightMm:8}],"invalid-height");bad([{artery:"tr",origin:"ascending-aorta",heightMm:-1}],"invalid-height")});
 pass("moved companion, triple shared or contradictory ostium rejected",()=>{bad([shared("ov","pka"),fixtures.r],"common-ostium-conflict");bad([shared("ov","pka"),shared("pm","pka")],"common-ostium-conflict");bad([{...fixtures.o,ostium:"common",commonWith:"pka"}],"incompatible-ostium");bad([shared("ov","tr")],"incompatible-ostium")});
 pass("legacy can coexist with independent RCA, cannot coexist with tr/daughter override",()=>{good([fixtures.r],{separate:true});bad([fixtures.v],"legacy-separate-conflict",{separate:true});bad([shared("pka","tr")],"legacy-separate-conflict",{separate:true});bad([fixtures.v,fixtures.p,fromSinus("tr","separate")],"unresolved-lm-branches")});
}
async function browserRun(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 const pages=[],errors=[],requests=[];
 const open=async(file)=>{
  const p=await browser.newPage({viewport:{width:1632,height:1100},reducedMotion:"reduce"});pages.push(p);
  p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",d=>d.accept());
  p.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  await p.route(/^https?:/,r=>r.abort());
  await p.goto(pathToFileURL(file).href);
  const cdp=await p.context().newCDPSession(p);
  await cdp.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
  await p.evaluate(()=>{window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();upd()});
  return p;
 };
 const outputs=p=>p.evaluate(()=>["o1","o2","o3","o4","o5","o6"].map(id=>document.getElementById(id).value));
 const placements=p=>p.evaluate(()=>KAGAnatomy.snapshot());
 const pState=p=>p.evaluate(()=>({history:HIST.length,revision:CASE_REV,seq:SEQ,cards:$$(".srow .ent,.srow .bent,.bifb").map(c=>c.dataset.seq),current:KAGAnatomy.snapshot()}));
 const insert=(p,r)=>p.evaluate(r=>KAGAnatomy.apply(r),r);
 const reset=async p=>{await p.locator("#rst").click();await p.locator("#rst").click()};
 const undo=p=>p.locator("#undo").click();
 const seed=(p,{key="ov",to=""}={})=>p.evaluate(({key,to})=>{
  for(const k of [key,to].filter(Boolean)){const r=row(k);r.hidden=false;r.classList.remove("hid");$$(".v",r)[0].value="80"}
  $("#stent").checked=true;upd();const sr=$(".srow[data-k="+key+"]");addSt(sr);
  const e=$$(".ent",sr).at(-1);e.dataset.m="1";$(".ez",e).value="2,5 × 18";$(".en",e).value=lst("stent")[0];$(".epp",e).value="12";
  if(to){const sw=$(key==="tr"?".tr1":".etx",e),f=$(key==="tr"?".trs":".exb",e);sw.checked=true;f.value=to;}
  upd();return e.dataset.seq;
 },{key,to});
 const copy=async (p,id)=>{
  const b=p.locator("[data-c="+id+"]");await b.click();await b.filter({hasText:"Скопировано"}).waitFor();
  await p.evaluate(()=>{const t=document.createElement("textarea");t.id="anatomy-test-paste";t.style.cssText="position:fixed;left:2px;top:2px;z-index:9999";document.body.append(t);t.focus()});
  await p.keyboard.press("Control+v");
  return p.evaluate(()=>{const t=$("#anatomy-test-paste"),s=t.value;t.remove();return s});
 };
 const test=async(name,fn)=>{await fn();console.log("PASS chromium",++live,name)};
 try{
  const a=await open(base),p=await open(candidate);
  await test("clean offline launch, no exposed anatomy interface, six text outputs identical",async()=>{
   assert.deepEqual(await outputs(p),await outputs(a));
   assert.deepEqual(await placements(p),[]);
   const doc=await p.evaluate(()=>({csp:document.querySelector("meta[http-equiv=Content-Security-Policy]").content,anomalyNodes:document.querySelectorAll("main [id*=anomal],main [class*=anomal]").length}));
   assert.equal(doc.csp,"connect-src 'none'; form-action 'none'");assert.equal(doc.anomalyNodes,0);
  });
  await test("actual correct native KAG and PCI Copy; ordinary anatomy parity",async()=>{
   for(const page of [a,p])await seed(page);
   assert.deepEqual(await outputs(p),await outputs(a));
   for(const id of ["o1","o2"]){
    const pre=await copy(a,id),post=await copy(p,id);
    assert.ok(pre.trim().length>20);assert.equal(post,pre);assert.equal(post,await p.locator("#"+id).inputValue());
   }
  });
  await test("apply, replace, Undo with no outputs/stent identity changed",async()=>{
   const before=await pState(p),text=await outputs(p);
   const one=await insert(p,[fixtures.v]);assert.equal(one.ok,true,JSON.stringify(one));assert.equal(one.affected.some(x=>x.kind==="implant"&&x.id===before.cards[0]),true);
   assert.equal((await pState(p)).history,before.history+1);assert.deepEqual((await pState(p)).cards,before.cards);assert.deepEqual(await outputs(p),text);
   assert.equal((await insert(p,[fixtures.vt])).ok,true);
   assert.equal((await placements(p))[0].course,"retroaortic");await undo(p);
   assert.equal((await placements(p))[0].course,"");
   await undo(p);assert.deepEqual(await placements(p),[]);assert.deepEqual((await pState(p)).cards,before.cards);
  });
  await test("no-op, reject invalid, snapshot immune to result/caller mutation",async()=>{
   const first=await insert(p,[fixtures.v]);assert.equal(first.ok,true);
   const before=await pState(p);
   assert.equal((await insert(p,[fixtures.v])).changes,false);assert.deepEqual(await pState(p),before);
   const malformed=await insert(p,[fixtures.v,{...fixtures.v,source:"CCTA"}]);assert.equal(malformed.ok,false);assert.deepEqual(await pState(p),before);
   const isolation=await p.evaluate(()=>{const copy=KAGAnatomy.snapshot();copy[0].course="interarterial";const d=KAGAnatomy.live();d.records[0].course="prepulmonic";try{KAGAnatomy.restore([])}catch(e){return KAGAnatomy.snapshot()[0].course==="";}return false});
   assert.equal(isolation,true);
  });
  await test("remove and native Undo",async()=>{
   assert.equal((await insert(p,[])).ok,true);assert.deepEqual(await placements(p),[]);
   await undo(p);assert.equal((await placements(p))[0].artery,"ov");
  });
  await test("native clear PCI preserves anatomy, Undo restores original implant",async()=>{
   const before=await pState(p);
   await p.locator("#clear-pci").click();await p.locator("#clear-pci").click();
   assert.deepEqual(await placements(p),before.current);assert.deepEqual((await pState(p)).cards,[]);
   await undo(p);assert.deepEqual(await placements(p),before.current);assert.deepEqual((await pState(p)).cards,before.cards);
  });
  await test("native RESET clears history and anatomy case data, no settings mutation",async()=>{
   const keys=(p)=>p.evaluate(()=>({keys:Object.keys(localStorage).sort(),ls:JSON.stringify(LS)}));
   const previous=await keys(p);
   await reset(p);assert.deepEqual(await placements(p),[]);
   const s=await pState(p);assert.equal(s.history,1);assert.equal(s.seq,0);assert.deepEqual(await keys(p),previous);
  });
  await test("existing crossing invalidation is atomic",async()=>{
   const id=await seed(p,{key:"tr",to:"ov"});
   const old=await pState(p),text=await outputs(p);const invalid=await insert(p,[fixtures.v]);
   assert.equal(invalid.ok,false,JSON.stringify(invalid));assert.ok(invalid.conflicts.some(x=>x.kind==="crossover"&&x.id===id&&x.code==="broken-route"));
   assert.deepEqual(await pState(p),old);assert.deepEqual(await outputs(p),text);
  });
  await test("existing bifurcation invalidation preserves physical implants",async()=>{
   await reset(p);
   const ids=await p.evaluate(()=>{
    for(const k of ["tr","pm","ov"]){row(k).classList.remove("hid");$$(".v",row(k))[0].value="80"}$("#stent").checked=true;upd();
    $(".srow[data-k=tr] [data-addbf=tr]").click();
    $('#bfch [data-bfch-i="0"]').click();$("#bfch [data-bfch-t=cul]").click();
    function value(name,v){const e=$("#bfch [name="+name+"]");if(!e)return;e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))}
    for(const role of ["main","side"]){$$("#bfch .woptions button").find(e=>e.textContent.includes("+ Новый стент"))?.click();value("loc","o");value("end","0");value("size",role==="main"?"3028":"2519");$("#bfch .wform").requestSubmit()}
    for(const [k,v] of [["bpb","25"],["bpq","12"],["k1","32"],["k2","25"],["k1p","12"],["k2p","12"]])value(k,v);
    $('#bfch .create11').click();
    return {bf:$$(".bifb").at(-1)?.dataset.seq,n:$$(".ent").length};
   });
   assert.equal(ids.n,2,JSON.stringify(ids));assert.ok(ids.bf);await p.locator("#bfch").waitFor({state:"detached"});
   const before=await pState(p),r=await insert(p,[fixtures.v]);assert.equal(r.ok,false,JSON.stringify(r));
   assert.ok(r.conflicts.some(x=>x.kind==="bifurcation"&&x.id===ids.bf&&x.from==="tr"&&x.artery==="ov"));
   assert.deepEqual(await pState(p),before);
  });
  await test("explicit access and ambiguous implant ostium blocked with unchanged history",async()=>{
   await reset(p);await seed(p,{key:"pka"});
   const id=await p.evaluate(()=>{EVADD("ac");const e=$$("#evts .evt[data-t=ac]").at(-1);$(".ado",e).value="R";$(".adom",e).value="1";upd();return e.dataset.seq});
   const before=await pState(p);
   let r=await insert(p,[fixtures.r]);assert.equal(r.ok,false);assert.ok(r.conflicts.some(x=>x.code==="changed-access"&&x.id===id));assert.deepEqual(await pState(p),before);
   r=await insert(p,[fromSinus("pka")]);assert.equal(r.ok,false);assert.ok(r.conflicts.some(x=>x.code==="unresolved-implant-ostium"));assert.deepEqual(await pState(p),before);
  });
  await test("legacy separate unchanged, reverse incompatibility refused",async()=>{
   await reset(p);
   const toggle=()=>p.evaluate(()=>{const x=$(".lm-separate");x.checked=!x.checked;x.dispatchEvent(new Event("change",{bubbles:true}));return separateOstia()});
   assert.equal(await toggle(),true);
   assert.equal((await insert(p,[fixtures.v])).errors[0].code,"legacy-separate-conflict");
   assert.equal((await insert(p,[fixtures.r])).ok,true);
   assert.equal(await toggle(),false);
   assert.equal((await insert(p,[fixtures.v])).ok,true);
   const before=await pState(p);assert.equal(await toggle(),false);assert.deepEqual(await pState(p),before);
  });
  await test("occlusion ancestry is explicit and native artery state remains untouched",async()=>{
   await reset(p);
   await p.evaluate(()=>{const x=$(".occ",row("tr"));x.checked=true;x.dispatchEvent(new Event("change",{bubbles:true}));upd()});
   const read=p=>p.evaluate(()=>({dom:$("#dom").value,oc:$$(".row .occ").map(x=>x.checked),rows:$$(".row:not(.grow)").map(x=>[x.dataset.k,x.hidden,x.classList.contains("hid")]),native:JSON.stringify([A,PAR])}));
   const before=await read(p);
   const change=await insert(p,[fixtures.v]);assert.equal(change.ok,true,JSON.stringify(change));
   assert.ok(change.occlusionChanges.some(x=>x.artery==="vtk"&&x.from.includes("tr")&&!x.to.length));
   assert.equal(change.occlusionChanges.some(x=>x.artery==="pm"),false);assert.deepEqual(await read(p),before);
  });
  await test("two anomaly records commit as one Undo action",async()=>{
   await reset(p);const before=await pState(p);
   const v=await insert(p,[fixtures.v,fixtures.p]);assert.equal(v.ok,true,JSON.stringify(v));
   assert.deepEqual((await placements(p)).map(r=>r.artery),["ov","pm"]);assert.equal((await pState(p)).history,before.history+1);
   await undo(p);assert.deepEqual(await placements(p),[]);
  });
  await test("open wizard cannot create a competing case snapshot",async()=>{
   await reset(p);
   await p.evaluate(()=>{for(const k of ["pm","dv"]){row(k).classList.remove("hid");$$(".v",row(k))[0].value="80"}$("#stent").checked=true;upd();$(".srow[data-k=pm] [data-addbf=pm]").click()});
   await p.locator("#bfch").waitFor();const before=await pState(p);
   const r=await insert(p,[fixtures.v]);assert.equal(r.ok,false);assert.equal(r.errors[0].code,"case-draft-open");assert.deepEqual(await pState(p),before);
  });
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log("PASS totals",JSON.stringify({pure,chromium:live,network:requests.length,pageErrors:errors.length}));
 }finally{await browser.close()}
}
runPure();browserRun().catch(e=>{console.error(e);process.exitCode=1});
