const a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {browser,fixture,lesion,sr,bg,implant,bap,outputs,native,issues}=require("./fixture.cjs");
const {group,shown}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const file=process.env.KAG,out=process.env.QA_OUT,tests=[];
const rejected=process.env.EXPECT_REJECTED==="1";
const test=(name,fn)=>tests.push({name,fn});
const fill=async(l,v)=>{await l.fill(String(v));await l.press("Tab")};
const state=(p,k)=>p.evaluate(k=>PostOcclusion.snapshot().find(x=>x.anchor.artery===k)??null,k);
const pci=async p=>(await outputs(p))[1];
const choose=s=>s.locator(".rpo-dilation-choice [data-rpo-action=dilation]:visible");
const source=async s=>{if(!await s.locator(".rpo-panel").isVisible())await s.locator(".rpo-toggle").click();await s.locator('[data-rpo-action="source"][data-value="dilation"]').click()};
const finding=(s,i=2,v=83)=>fill(s.locator('[data-rpo-segment="'+i+'"]'),v);
const clear=s=>s.locator('.rpo-draft [data-rpo-action="clear"]').click();
const undo=p=>p.locator("#undo").click();
const names={pm:"ПМЖВ",ov:"ОВ",pka:"ПКА",dv:"ДВ",vtk:"ВТК"};
const clause=(k,v=83,loc="дистальной")=>names[k]+" в "+loc+" трети стенозирована до "+v+"%.";
const blank=(t,v=83)=>a.doesNotMatch(t,new RegExp("до "+v+"%"));
const one=(t,q)=>a.equal(t.split(q).length-1,1,t);
const flow=/TIMI (?:I{1,3}|0)(?![I0])/g;
function parity(old,now){a.deepEqual(old.filter((_,i)=>i!==1),now.filter((_,i)=>i!==1));a.deepEqual(now[1].match(flow),old[1].match(flow))}
function order(t,...chunks){let i=-1;for(const c of chunks){const j=t.indexOf(c,i+1);a(j>=0&&j>i,"Missing in order: "+c+"\n"+t);i=j}}
const failedBG=k=>"После бужирования "+names[k]+" баллонным катетером антеградный кровоток не получен.";
async function guard(p){
 const now=await outputs(p);await p.evaluate(()=>setTab("out"));
 a(await p.locator('[data-c="o2"]').isDisabled());a.equal(await native(p,"o2"),"rpo-check");a.equal(await native(p,"o2","Cut"),"rpo-check");
 a.equal(await native(p,"o1"),now[0]);a.equal(await native(p,"o3"),now[2]);await p.evaluate(()=>setTab("in"));
}
async function picker(s,n){const c=choose(s);a.equal(await c.count(),n,await s.locator(".rpo-panel").textContent());return c}
async function third(d,index){
 for(let i=0;i<3;i++){const c=d.locator(".es").nth(i);if(await c.isChecked()!==(i===index))await d.locator("label:has(>.es)").nth(i).click()}
 const v=await d.locator(".es").evaluateAll(xs=>xs.map(x=>x.checked));a.deepEqual(v,[0,1,2].map(x=>x===index));
}
async function pin(p,d){return p.locator('.ent[data-seq="'+await d.getAttribute("data-seq")+'"]')}
async function setFailed(p,k,oc){await lesion(p,{k,oc:[oc]});await bg(p,k,"-");return sr(p,k)}
async function bare(p,k,index){
 const d=await implant(p,k);await third(d,index);const b=d.locator(".eb");if(await b.inputValue())await fill(b,"");return pin(p,d)
}
async function exactClear(p,s,old,rendered){await clear(s);a.deepEqual(await outputs(p),old);await undo(p);a.deepEqual(await outputs(p),rendered)}
for(const [k,kind] of [["ov","cutting-BAP"],["pka","two-pre-BK"]])test("P1-1-empty-localization-"+k+"-"+kind,async p=>{
 const s=await setFailed(p,k,0);
 let device;
 if(kind==="cutting-BAP"){
  device=await bap(p,k);await third(device,1);await device.locator("label:has(>.bap-cut)").click();device=await pin(p,device);
 }else{
  device=await implant(p,k,{pairs:[["20","12"],["25","14"]]});await third(device,1);device=await pin(p,device);
 }
 const oldC=await outputs(p);
 await source(s);a.deepEqual(await outputs(p),oldC);await finding(s);a.deepEqual(await outputs(p),oldC);
 await picker(s,0);a.equal((await state(p,k)).source.ref,null);
 // Real checkbox click removes the last selected third, not a fixture mutation.
 await device.locator("label:has(>.es)").nth(1).click();
 const raw=await device.locator(".es").evaluateAll(xs=>xs.map(x=>x.checked));a.deepEqual(raw,[false,false,false]);
 const legacyModel=await device.evaluate(e=>{const x=sl().find(r=>r.el===e);return {ix:x?.ix,sq:x?.sq}});a.deepEqual(legacyModel.ix,[0]);
 if(rejected){
  if(kind==="two-pre-BK"){const q=await picker(s,2);await q.first().click()}
  const wrong=await outputs(p),d=await state(p,k);one(wrong[1],clause(k));a(d.source.ref);await guard(p);await clear(s);const legacyEmpty=await outputs(p);blank(legacyEmpty[1]);parity(legacyEmpty,wrong);await undo(p);a.deepEqual(await outputs(p),wrong);
  return {expectedRejected:true,oldC,legacyEmpty,wrong,raw,legacyModel,draft:d};
 }
 const empty=await outputs(p);blank(empty[1]);await picker(s,0);a.equal((await state(p,k)).source.ref,null);await guard(p);
 // Empty location legacy fallback remains exactly as it was without RPO; no new observation.
 await clear(s);a.deepEqual(await outputs(p),empty);await undo(p);a.deepEqual(await outputs(p),empty);
 // Explicit proximal selection is real, unlike default [0].
 await device.locator("label:has(>.es)").nth(0).click();
 a.deepEqual(await device.locator(".es").evaluateAll(xs=>xs.map(x=>x.checked)),[true,false,false]);
 if(kind==="two-pre-BK"){const q=await picker(s,2);await q.first().click()}
 else await picker(s,0);
 const explicit=await outputs(p),ref=(await state(p,k)).source.ref;one(explicit[1],clause(k));a(ref);parity(empty,explicit);
 await device.locator("label:has(>.es)").nth(0).click();blank(await pci(p));a.equal((await state(p,k)).source.ref,ref);
 await undo(p);a.deepEqual(await outputs(p),explicit);
 await device.locator("label:has(>.es)").nth(0).click();blank(await pci(p));
 await device.locator("label:has(>.es)").nth(0).click();blank(await pci(p));a.equal((await state(p,k)).source.ref,ref);
 const q=await picker(s,kind==="two-pre-BK"?2:1);await q.first().click();one(await pci(p),clause(k));await guard(p);
 const beforeClear=await outputs(p);await clear(s);const legacy=await outputs(p);blank(legacy[1]);await undo(p);a.deepEqual(await outputs(p),beforeClear);
 return {oldC,empty,explicit,legacy,raw,legacyModel,ref};
});
async function lateGroup(p,k,side,both=false){
 const earlier=await bare(p,side,2);const seq=await earlier.getAttribute("data-seq");
 const card=await group(p,{k,side,tech:"T",first:"20",p1:"12"});await shown(p,card);
 const s=await setFailed(p,k,1),ss=both?await setFailed(p,side,0):null;
 const old=await outputs(p),t=old[1],ix=t.indexOf("выполнена предилатация"),bgAt=t.indexOf(failedBG(k));
 a(ix>=0&&bgAt>ix,"expected actual late BG following predilation: "+t);
 a(t.indexOf("имплантирован",ix)<bgAt,"prior separate side implant should follow prep before main BG: "+t);
 if(both){a(t.indexOf(failedBG(side))>=0&&t.indexOf(failedBG(side))<ix,"other branch must have actual earlier negative BG: "+t)}
 return {s,ss,old,seq,groupId:await card.getAttribute("data-seq")};
}
for(const [k,side] of [["pm","dv"],["ov","vtk"]])test("P1-2-late-BG-"+k+"-"+side,async p=>{
 const {s,old,seq,groupId}=await lateGroup(p,k,side);
 await source(s);a.deepEqual(await outputs(p),old);await finding(s,2,77);
 if(rejected){
  const q=choose(s);if(await q.count()===1)await q.click();
  const wrong=await outputs(p),d=await state(p,k);one(wrong[1],clause(k,77));order(wrong[1],"выполнена предилатация",clause(k,77),"имплантирован",failedBG(k));
  parity(old,wrong);a(d.source.ref);return {expectedRejected:true,old,wrong,seq,groupId,draft:d};
 }
 const pending=await outputs(p);a.deepEqual(pending,old);await picker(s,0);a.equal((await state(p,k)).source.ref,null);
 await guard(p);await exactClear(p,s,old,pending);return {old,pending,seq,groupId};
});
test("P1-2-shared-prep-only-side-prior-BG",async p=>{
 const k="pm",side="dv",{s,ss,old,seq,groupId}=await lateGroup(p,k,side,true);
 await source(s);await finding(s,2,77);a.deepEqual(await outputs(p),old);await picker(s,0);
 await source(ss);a.deepEqual(await outputs(p),old);await finding(ss,1,71);await picker(ss,0);
 const now=await outputs(p),q=clause(side,71,"средней");
 blank(now[1],77);one(now[1],q);order(now[1],failedBG(side),"выполнена предилатация",q,failedBG(k));
 parity(old,now);a((await state(p,side)).source.ref);a.equal((await state(p,k)).source.ref,null);await guard(p);
 await clear(ss);a.deepEqual(await outputs(p),old);await undo(p);a.deepEqual(await outputs(p),now);
 return {old,now,seq,groupId,main:await state(p,k),side:await state(p,side)};
});
test("P1-2-positive-shared-BG-before-prep",async p=>{
 const k="pm",side="dv";await group(p,{k,side,tech:"T",first:"20",p1:"12"});
 const s=await setFailed(p,k,1),ss=await setFailed(p,side,0),old=await outputs(p),t=old[1];
 a(t.indexOf(failedBG(k))>=0&&t.indexOf(failedBG(side))>=0);
 a(t.indexOf(failedBG(k))<t.indexOf("выполнена предилатация")&&t.indexOf(failedBG(side))<t.indexOf("выполнена предилатация"));
 await source(s);a.deepEqual(await outputs(p),old);await finding(s,2,77);await picker(s,0);
 const first=await outputs(p);one(first[1],clause(k,77));
 await source(ss);a.deepEqual(await outputs(p),first);await finding(ss,1,71);await picker(ss,0);
 const both=await outputs(p),ref1=(await state(p,k)).source.ref,ref2=(await state(p,side)).source.ref;
 one(both[1],clause(k,77));one(both[1],clause(side,71,"средней"));a.notEqual(ref1,ref2);a.equal(JSON.parse(ref1)[1],JSON.parse(ref2)[1]);
 parity(old,both);await guard(p);await clear(ss);a.deepEqual(await outputs(p),first);await undo(p);a.deepEqual(await outputs(p),both);
 return {old,first,both,ref1,ref2};
});

test("P1-1-empty-localization-saved-bif-main",async p=>{
 const k="pm",side="dv";const card=await group(p,{k,side,tech:"T",first:"20",p1:"12"});await shown(p,card);
 const d=await pin(p,p.locator('.ent[data-bf-pick-role="main"]').first()),s=await setFailed(p,k,0);
 a.deepEqual(await d.locator(".es").evaluateAll(xs=>xs.map(x=>x.checked)),[false,true,false]);
 const oldC=await outputs(p);await source(s);a.deepEqual(await outputs(p),oldC);await finding(s);a.deepEqual(await outputs(p),oldC);await picker(s,0);
 // Exercise real saved member controls; no draft simulation or hand-set geometry.
 await d.locator("label:has(>.es)").nth(1).click();
 const raw=await d.evaluate(e=>({es:$$(".es",e).map(x=>x.checked),egb:$$(".egb",e).map(x=>x.checked)}));
 a(raw.es.every(x=>!x)&&raw.egb.every(x=>!x),"saved group automatically reselected location: "+JSON.stringify(raw));
 const legacyModel=await d.evaluate(e=>{const x=sl().find(r=>r.el===e);return {ix:x?.ix,sq:x?.sq,bf:x?.bf}});a.deepEqual(legacyModel.ix,[0]);a(legacyModel.bf);
 if(rejected){
  const q=choose(s);if(await q.count()===1)await q.click();
  const wrong=await outputs(p),draft=await state(p,k);one(wrong[1],clause(k));a(draft.source.ref);
  await clear(s);const legacyEmpty=await outputs(p);blank(legacyEmpty[1]);await undo(p);a.deepEqual(await outputs(p),wrong);
  return {expectedRejected:true,oldC,legacyEmpty,wrong,raw,legacyModel,draft};
 }
 const empty=await outputs(p);blank(empty[1]);await picker(s,0);a.equal((await state(p,k)).source.ref,null);await guard(p);
 await clear(s);a.deepEqual(await outputs(p),empty);await undo(p);a.deepEqual(await outputs(p),empty);
 await d.locator("label:has(>.es)").nth(0).click();a.deepEqual(await d.locator(".es").evaluateAll(xs=>xs.map(x=>x.checked)),[true,false,false]);
 await picker(s,0);const now=await outputs(p),ref=(await state(p,k)).source.ref;one(now[1],clause(k));a(ref);parity(empty,now);
 await d.locator("label:has(>.es)").nth(0).click();blank(await pci(p));a.equal((await state(p,k)).source.ref,ref);
 await undo(p);a.deepEqual(await outputs(p),now);
 return {oldC,empty,now,raw,legacyModel,ref};
});

(async()=>{
 a(file&&out);fs.mkdirSync(out,{recursive:true});
 const b=await browser(),selected=new RegExp(process.env.MATCH||".*"),passed=[],failed=[];
 try{
 for(const {name,fn} of tests){if(!selected.test(name))continue;const p=await fixture(b,file);
  try{const detail=await fn(p);passed.push({name,detail});console.log(rejected?"REPRO":"PASS",name)}
  catch(e){failed.push({name,error:String(e.stack||e)});console.error("FAIL",name,e.message);try{await p.screenshot({path:path.join(out,"FAIL-"+name+".png")})}catch{}}
  finally{await p.context().close()}
 }
 }finally{await b.close()}
 const bytes=fs.readFileSync(file),sha256=crypto.createHash("sha256").update(bytes).digest("hex");
 fs.writeFileSync(path.join(out,"result.json"),JSON.stringify({sha256,bytes:bytes.length,expectedRejected:rejected,passed,failed,issues},null,2)+"\n");
 console.log("TOTAL",passed.length,failed.length,issues.js.length,issues.http.length,sha256);
 a.deepEqual(failed,[]);a.deepEqual(issues,{js:[],http:[]});
})().catch(e=>{console.error(e.message);process.exitCode=1});
