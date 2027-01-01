const a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {browser,fixture,lesion,sr,bg,ta,implant,bap,outputs,native,issues}=require("./fixture.cjs");
const file=process.env.KAG,out=process.env.QA_OUT,tests=[];
const rejected=process.env.REJECTED==="1";
const test=(name,fn,opts)=>tests.push({name,fn,opts});
const fill=async(l,v)=>{await l.fill(String(v));await l.press("Tab")};
const state=(p,k="pm")=>p.evaluate(k=>PostOcclusion.snapshot().find(x=>x.anchor.artery===k)??null,k);
const pci=async p=>(await outputs(p))[1];
const panel=s=>s.locator(".rpo-panel");
const toggle=s=>s.locator(".rpo-toggle");
const flag=(s,kind,value)=>s.locator('[data-rpo-action="'+kind+'"][data-value="'+value+'"]');
const segment=(s,i)=>s.locator('[data-rpo-segment="'+i+'"]');
const link=(s,i)=>s.locator('[data-rpo-link="'+i+'"]');
const chooseTA=s=>s.locator(".rpo-ta-choice button:visible");
const chooseBK=s=>s.locator(".rpo-dilation-choice button:visible");
const clear=s=>s.locator('.rpo-draft [data-rpo-action="clear"]').click();
const undo=p=>p.locator("#undo").click();
const names={pm:"ПМЖВ",ov:"ОВ",pka:"ПКА",dv:"ДВ",dv2:"ДВ-2",vtk:"ВТК",vtk2:"ВТК-2",zmzhv:"ЗМЖВ",zbv:"ЗБВ",tr:"ствол ЛКА"};
const flow=/TIMI (?:I{1,3}|0)(?![I0])/g;
const forbidden=/стенотического поражения не выявлено|без признаков рестеноза и тромбоза|стенозов нет/;
const oldFalse="визуализируется установленный ранее стент без признаков рестеноза и тромбоза";
const oldNeutral="визуализируется установленный ранее стент";
const micro="За зону окклюзии проведён микрокатетер, выполнено контрастирование дистального русла.";
const fail="После бужирования артерии баллонным катетером антеградный кровоток не получен.";
const one=(t,q)=>a.equal(t.split(q).length-1,1,t);
function order(t,...chunks){let i=-1;for(const c of chunks){const j=t.indexOf(c,i+1);a(j>=0&&j>i,"Missing in order: "+c+"\n"+t);i=j}}
function parity(old,now){a.deepEqual(old.filter((_,i)=>i!==1),now.filter((_,i)=>i!==1));a.deepEqual(now[1].match(flow),old[1].match(flow))}
function stableClinicalExceptObservation(old,now){parity(old,now);a.ok(!now[1].includes("undefined"));a.ok(!now[1].includes("NaN"));a.doesNotMatch(now[1],forbidden)}
async function guard(p){
 const now=await outputs(p);await p.evaluate(()=>setTab("out"));
 a(await p.locator('[data-c="o2"]').isDisabled());a.equal(await native(p,"o2"),"rpo-check");a.equal(await native(p,"o2","Cut"),"rpo-check");
 a.equal(await native(p,"o1"),now[0]);a.equal(await native(p,"o3"),now[2]);await p.evaluate(()=>setTab("in"));
}
async function exactClear(p,s,old,rendered){await clear(s);a.deepEqual(await outputs(p),old);await undo(p);a.deepEqual(await outputs(p),rendered)}
async function open(s){if(!await panel(s).isVisible())await toggle(s).click();a(await panel(s).isVisible())}
async function source(s,kind){await open(s);await flag(s,"source",kind).click()}
async function detail(s,kind){const f=flag(s,"details",kind);if(await f.getAttribute("aria-expanded")!=="true")await f.click();a(await s.locator('[data-rpo-detail="'+kind+'"]').isVisible())}
async function third(d,index){for(let i=0;i<3;i++){const c=d.locator(".es").nth(i);if(await c.isChecked()!==(i===index))await d.locator("label:has(>.es)").nth(i).click()}}
async function setup(p,{k="pm",oc=0,mode="+",percent=90,old=null,rs=null,type="a",to="",bare=false,balloon=false,ostium=false}={}){
 await lesion(p,{k,oc:Array.isArray(oc)?oc:[oc],old,rs,type,ostium});
 if(balloon){const d=await bap(p,k);await third(d,Array.isArray(oc)?oc[0]:oc)}
 if(k==="tr"&&!to)to="pm";
 const d=await implant(p,k,{to});if(k!=="tr")await third(d,Array.isArray(oc)?oc[0]:oc);
 if(bare||balloon){const f=d.locator(".eb");if(await f.isEnabled()&&await f.inputValue())await fill(f,"")}
 if(type==="a")await bg(p,k,mode,mode==="+"?percent:undefined);await p.evaluate(()=>setTab("in"));
 return {s:sr(p,k),d};
}
async function primary(p,k,grade){
 const s=sr(p,k);await s.locator(".thr2").selectOption("большое");
 await p.locator('#stline .mb[data-seq="v-ta-'+k+'"]').click();a(await p.locator("#evpop").isVisible());
 await p.locator('#evpop [data-ptat="'+grade+'"]').click();await p.keyboard.press("Escape");
}
const counts=p=>p.evaluate(()=>({events:SEM.ev.map(x=>[x.seq,x.t,x.k]),stents:SEM.st.length,ribbon:[...document.querySelectorAll("#stline .mb")].map(x=>x.dataset.seq)}));
const actualKagRow=p=>p.evaluate(()=>JSON.stringify(SEM.les));
const action=s=>v=>s.locator('[data-rpo-action="'+v+'"]');
const mor=(s,v)=>s.locator('[data-rpo-morph="'+v+'"]');
const fn=(s,k,i)=>s.locator('[data-rpo-action=finding][data-kind="'+k+'"][data-value="'+i+'"]');
const rest=(s,i)=>s.locator('[data-rpo-restenosis="'+i+'"]');
const art=(p,k)=>p.locator('.row[data-k="'+k+'"]:not(.grow)');
async function openArtery(r){await r.hover();const b=r.locator(".mo");if(await b.getAttribute("aria-expanded")!=="true")await b.click()}
async function markOldKag(r,site){await openArtery(r);if(!await r.locator(".stn").isChecked())await r.locator("label:has(>.stn)").click();for(let i=0;i<3;i++){const c=r.locator(".ss").nth(i);if(await c.isChecked()!==(i===site))await r.locator("label:has(>.ss)").nth(i).click()}}
async function removeOldKag(r){await openArtery(r);a(await r.locator(".stn").isChecked());await r.locator("label:has(>.stn)").click();a(!await r.locator(".stn").isChecked())}
async function reset(p,k){const b=p.locator("#rst");await b.click();a.match(await b.textContent(),/Точно сбросить/);await b.click();a.equal(await state(p,k),null);a.equal(await p.evaluate(()=>PostOcclusion.snapshot().length),0)}
async function hideChild(p,k){const b=p.locator('#adda [data-add="'+k+'"]');if(!await b.isVisible())await p.locator("#addt").click();await b.click();a(await p.evaluate(k=>!vis(k),k));}
async function terminal(p,k,{known=false,hide=[]}={}){
 const children=k==="pka"?["zbv","zmzhv"]:["pm","ov"];
 a(await p.evaluate(keys=>keys.every(vis),children));for(const child of hide)await hideChild(p,child);
 const r=art(p,k);if(known)await markOldKag(r,2);await openArtery(r);
 const expected=await p.evaluate(keys=>keys.filter(b=>vis(b)&&!row(b).hidden).join(","),children);
 await r.locator("label:has(>.occ)").click();await r.locator(".ot").selectOption("a");
 const c=r.locator(".oc").first();if(!await c.isChecked())await r.locator("label:has(>.oc)").first().click();
 a(await p.evaluate(keys=>keys.every(k=>!vis(k)),children));a.equal(await r.getAttribute("data-rpo-fork-before"),expected);
 const d=await implant(p,k,k==="tr"?{to:"pm"}:{});if(k!=="tr")await third(d,0);
 await bg(p,k,"+",90);await p.evaluate(()=>setTab("in"));return {s:sr(p,k),children,r,expected};
}
async function fork(s,child,code){await detail(s,"more");await action(s)("bif").click();await flag(s,"bif-site",2).click();await s.locator("[data-rpo-branch]").selectOption(child);await fill(mor(s,"medina"),code)}
async function addAnomaly(p,k="ov",origin="right-sinus"){
 await p.locator("#kag-anomaly-toggle").click();const ed=p.locator("#kag-anomaly-editor");
 await ed.locator('[name="artery"]').selectOption(k);await ed.locator('[name="origin"]').selectOption(origin);await ed.locator('[name="ostium"]').selectOption("separate");await ed.locator('[type="submit"]').click();await ed.waitFor({state:"hidden"});
}
async function blankGuard(p){const now=await outputs(p);await p.evaluate(()=>setTab("out"));a(!await p.locator('[data-c="o2"]').isDisabled());a.equal(await native(p,"o2"),now[1]);await p.evaluate(()=>setTab("in"));}
const medina111="1,1,1 по классификации Medina",medina011="0,1,1 по классификации Medina";
const occurrence=(t,x)=>t.split(x).length-1;
// P1-1: preserve an explicitly valid terminal Medina annotation when an
// identical ordinary percentage is deduplicated against old-stent restenosis.
for(const [k,known] of [["pka",false],["tr",true],["pka",true]])test("P1-1-"+k+"-"+(known?"known":"discovered")+"-stent-dedup-Medina",async p=>{
 const {s,children}=await terminal(p,k,{known}),old=await outputs(p),model=await actualKagRow(p);
 await open(s);await fill(segment(s,2),50);await fork(s,children.join("|"),"111");const before=await outputs(p);one(before[1],medina111);one(before[1],"до 50%");stableClinicalExceptObservation(old,before);
 await detail(s,"old");if(!known)await flag(s,"old",2).click();a(await rest(s,2).isEnabled());
 const beforeDedup=await outputs(p);await fill(rest(s,2),50);const after=await outputs(p),t=after[1];one(t,"до 50%");a.match(t,/рестеноз(?:ом)? до 50%/);a.equal(await actualKagRow(p),model);stableClinicalExceptObservation(old,after);
 if(rejected){a.doesNotMatch(t,/Medina/);await guard(p);return {old,before,beforeDedup,after,reproduced:true}}
 one(t,medina111);const sentence=t.split(/(?<=\.)\s+/).find(x=>/рестеноз(?:ом)? до 50%/.test(x));a(sentence?.includes(medina111),t);
 a.match(sentence,k==="pka"?/с вовлечением бифуркации ПКА \(ЗБВ и ЗМЖВ\)/:/с вовлечением устьев ПМЖВ и ОВ/);
 await guard(p);await undo(p);a.deepEqual(await outputs(p),beforeDedup);await detail(s,"old");await fill(rest(s,2),50);a.deepEqual(await outputs(p),after);
 await exactClear(p,s,old,after);await reset(p,k);return {old,before,beforeDedup,after};
});
// P1-2: a native intentionally hidden daughter pair is not evidence merely
// because an unrelated anomaly later creates an occlusion projection.
for(const hidden of [true,false])test("P1-2-PKA-"+(hidden?"both-hidden":"previously-visible")+"-unrelated-OV-anomaly",async p=>{
 const {s,children,r,expected}=await terminal(p,"pka",{hide:hidden?["zbv","zmzhv"]:[]});const beforeAnomaly=await outputs(p);if(hidden)a.equal(expected,"");else a.equal(expected,"zbv,zmzhv");
 await addAnomaly(p);const anomalyBase=await outputs(p);a.equal(await r.getAttribute("data-rpo-fork-before"),expected);
 await open(s);await detail(s,"more");
 const options=await s.locator("[data-rpo-branch] option").evaluateAll(xs=>xs.map(e=>({value:e.value,disabled:e.disabled,hidden:e.hidden})));
 if(hidden&&!rejected){a(!await action(s)("bif").isVisible());a(!options.some(e=>e.value===children.join("|")&&!e.disabled&&!e.hidden));a.deepEqual(await outputs(p),anomalyBase);await blankGuard(p);await undo(p);a.deepEqual(await outputs(p),beforeAnomaly);await reset(p,"pka");return {beforeAnomaly,anomalyBase,options}}
 a(await action(s)("bif").isVisible());await fork(s,children.join("|"),"011");const after=await outputs(p);one(after[1],medina011);stableClinicalExceptObservation(anomalyBase,after);
 if(hidden&&rejected){await guard(p);return {beforeAnomaly,anomalyBase,after,options,reproduced:true}}
 await guard(p);await exactClear(p,s,anomalyBase,after);await reset(p,"pka");return {beforeAnomaly,anomalyBase,after,options};
});
// P1-3: invalid zero cannot form an effective C–D link and evade same-site
// deduplication. Retain the single confirmed C restenosis and pending intent.
for(const k of ["pm","ov"])test("P1-3-"+k+"-known-C75-invalid-D0-link-no-duplicate",async p=>{
 const {s}=await setup(p,{k,old:[1],mode:"-",balloon:true}),old=await outputs(p),model=await actualKagRow(p);
 await source(s,"dilation");await detail(s,"old");await fill(rest(s,1),75);const single=await outputs(p);one(single[1],"рестеноз до 75%");one(single[1],"до 75%");
 await fill(segment(s,1),75);a.deepEqual(await outputs(p),single);await fill(segment(s,2),"0");a.deepEqual(await outputs(p),single);
 const before=await state(p,k);await link(s,1).locator("..").click();const after=await outputs(p),t=after[1];a.equal(await actualKagRow(p),model);stableClinicalExceptObservation(old,after);a.doesNotMatch(t,/до 0%|в средней и дистальной трет[иея]х?[^.]*стенозирован/);
 if(rejected){a.equal(occurrence(t,"до 75%"),2,t);await guard(p);return {old,single,after,before,reproduced:true}}
 a.deepEqual(after,single,"invalid link must not duplicate or extend validated measurement");a.match(await s.locator(".rpo-status").textContent(),/неполный/);await guard(p);await undo(p);a.deepEqual(await outputs(p),single);a.deepEqual(await state(p,k),before);
 await link(s,1).locator("..").click();a.deepEqual(await outputs(p),single);await exactClear(p,s,old,single);await reset(p,k);return {old,single,after,before};
});
// P1-4: after removing/recreating a physical old-stent KAG identity at the
// same location, no stale RPO assessment may revive except exact Undo.
for(const k of ["pm","ov"])test("P1-4-"+k+"-known-old-delete-recreate-explicit-clear-reenter",async p=>{
 const {s}=await setup(p,{k,old:[1],mode:"-",balloon:true}),old=await outputs(p);const r=art(p,k);
 await source(s,"dilation");await detail(s,"more");await fn(s,"unev",2).click();await detail(s,"old");await fill(rest(s,1),75);
 const initial=await outputs(p),initialState=await state(p,k);one(initial[1],"рестеноз до 75%");a.match(initial[1],/неровност[^.]*контур/);await guard(p);
 await removeOldKag(r);const gone=await outputs(p);a.doesNotMatch(gone[1],/рестеноз до 75%/);a.match(gone[1],/неровност[^.]*контур/);await guard(p);
 // The actual Undo operation is legitimate restoration of the very same state.
 await undo(p);a.deepEqual(await outputs(p),initial);a.deepEqual(await state(p,k),initialState);
 await removeOldKag(r);await markOldKag(r,1);const recreated=await outputs(p),recreatedState=await state(p,k);a.deepEqual(recreated.filter((_,i)=>i!==1),initial.filter((_,i)=>i!==1));
 if(rejected){a.deepEqual(recreated,initial);one(recreated[1],"рестеноз до 75%");await guard(p);return {old,initial,gone,recreated,initialState,recreatedState,reproduced:true}}
 a.doesNotMatch(recreated[1],/рестеноз до 75%/);a.match(recreated[1],/неровност[^.]*контур/);a(recreatedState.oldLost);a.equal(recreatedState.source.ref,initialState.source.ref);a(await rest(s,1).isDisabled());
 await detail(s,"old");const c=s.locator('.rpo-old-conflict [data-rpo-action="old-clear"]');a(await c.isVisible());a.equal((await c.textContent()).trim(),"Очистить сведения о стенте");const geometry=await c.evaluate(e=>{const x=e.getBoundingClientRect(),q=e.closest(".rpo-panel").getBoundingClientRect();return {left:x.left-q.left,right:q.right-x.right,top:x.top-q.top,bottom:q.bottom-x.bottom,w:x.width,h:x.height}});a(geometry.left>=-1&&geometry.right>=-1&&geometry.top>=-1&&geometry.bottom>=-1&&geometry.w>0&&geometry.h>0,JSON.stringify(geometry));if(k==="ov")await panel(s).screenshot({path:path.join(out,"P1-4-old-clear-150-dark.png")});await guard(p);await c.click();
 const cleared=await outputs(p),cs=await state(p,k);a.deepEqual(cleared,recreated,"only stale old assessment was cleared");a(!cs.oldLost);a.equal(cs.restenosis[1],"");a.equal(cs.source.ref,initialState.source.ref);a.deepEqual(cs.findings,initialState.findings);a(await rest(s,1).isEnabled());
 await fill(rest(s,1),75);a.deepEqual(await outputs(p),initial);one(await pci(p),"рестеноз до 75%");await guard(p);
 await undo(p);a.deepEqual(await outputs(p),cleared);await undo(p);a.deepEqual(await outputs(p),recreated);a((await state(p,k)).oldLost);await guard(p);await reset(p,k);
 return {old,initial,gone,recreated,cleared,initialState,recreatedState,geometry};
},k==="ov"?{zoom:1.5,theme:"dark",width:1366}:undefined);

// Exact combined Astra scenario: independent ordinary C75 + old-stent C75,
// invalid D0 link, then actual deletion/recreation of the KAG old identity.
test("P1-4-pm-combined-C75-D0-link-old-identity-recreate",async p=>{
 const k="pm",{s}=await setup(p,{k,old:[1],mode:"-",balloon:true}),old=await outputs(p),r=art(p,k);
 await source(s,"dilation");await detail(s,"old");await fill(rest(s,1),75);await fill(segment(s,1),75);await fill(segment(s,2),"0");await link(s,1).locator("..").click();
 const initial=await outputs(p),is=await state(p,k);one(initial[1],"рестеноз до 75%");a.equal(occurrence(initial[1],"до 75%"),rejected?2:1,initial[1]);
 await removeOldKag(r);const gone=await outputs(p);a.doesNotMatch(gone[1],/рестеноз до 75%/);one(gone[1],"до 75%");a.match(gone[1],/в средней трети (?:стенозирована |– )до 75%/);await guard(p);
 await undo(p);a.deepEqual(await outputs(p),initial);a.deepEqual(await state(p,k),is);
 await removeOldKag(r);await markOldKag(r,1);const recreated=await outputs(p),rs=await state(p,k);
 if(rejected){a.deepEqual(recreated,initial);one(recreated[1],"рестеноз до 75%");a.equal(occurrence(recreated[1],"до 75%"),2);await guard(p);return {old,initial,gone,recreated,reproduced:true}}
 a(rs.oldLost);a.doesNotMatch(recreated[1],/рестеноз до 75%/);one(recreated[1],"до 75%");a.match(recreated[1],/в средней трети (?:стенозирована |– )до 75%/);a.equal(rs.source.ref,is.source.ref);a.deepEqual(rs.percent,is.percent);a.deepEqual(rs.links,is.links);
 await detail(s,"old");const c=s.locator('.rpo-old-conflict [data-rpo-action="old-clear"]');a(await c.isVisible());await guard(p);await c.click();a.deepEqual(await outputs(p),recreated);a(await rest(s,1).isEnabled());
 await fill(rest(s,1),75);a.deepEqual(await outputs(p),initial);one(await pci(p),"до 75%");await guard(p);await reset(p,k);return {old,initial,gone,recreated,is,rs};
});
test("P1-3-valid-distinct-linked-C75-D80-remains-separate",async p=>{
 const k="pm",{s}=await setup(p,{k,old:[1],mode:"-",balloon:true}),old=await outputs(p),model=await actualKagRow(p);
 await source(s,"dilation");await detail(s,"old");await fill(rest(s,1),75);await fill(segment(s,1),75);await fill(segment(s,2),80);await link(s,1).locator("..").click();const after=await outputs(p);
 one(after[1],"рестеноз до 75%");a.match(after[1],/в средней и дистальной трет[иея]х?[^.]*на протяжении стенозирована с участками стеноза до 75-80%/);stableClinicalExceptObservation(old,after);a.equal(await actualKagRow(p),model);await guard(p);
 await undo(p);a.doesNotMatch(await pci(p),/на протяжении стенозирована с участками стеноза до 75-80%/);await link(s,1).locator("..").click();a.deepEqual(await outputs(p),after);await exactClear(p,s,old,after);await reset(p,k);return {old,after};
});

(async()=>{
 a(file&&out);fs.mkdirSync(out,{recursive:true});
 const b=await browser(),selected=new RegExp(process.env.MATCH||".*"),passed=[],failed=[];
 try{
 for(const {name,fn,opts} of tests){if(!selected.test(name))continue;const p=await fixture(b,file,opts);
  try{const detail=await fn(p);passed.push({name,detail});console.log(rejected?(detail.reproduced?"REPRO":"CONTROL"):"PASS",name)}
  catch(e){failed.push({name,error:String(e.stack||e)});console.error("FAIL",name,e.message);try{await p.screenshot({path:path.join(out,"FAIL-"+name+".png")})}catch{}}
  finally{await p.context().close()}
 }
 }finally{await b.close()}
 const bytes=fs.readFileSync(file),sha256=crypto.createHash("sha256").update(bytes).digest("hex");
 fs.writeFileSync(path.join(out,"result.json"),JSON.stringify({sha256,bytes:bytes.length,rejected,passed,failed,issues},null,2)+"\n");
 console.log("TOTAL",passed.length,failed.length,issues.js.length,issues.http.length,sha256);
 a.deepEqual(failed,[]);a.deepEqual(issues,{js:[],http:[]});
})().catch(e=>{console.error(e.message);process.exitCode=1});
