// Targeted, native-browser regression for Astra 03.1 P1: PCI sheath exchange target.
const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const file=path.resolve(process.env.KAG||"anomaly-031/p1/KAG_4.40_03.1_P1_offline_TEST.html");
const fs=require("node:fs");
const fixtures={
 rUnknown:{artery:"pka",origin:"left-sinus"},
 rKnown:{artery:"pka",origin:"left-sinus",ostium:"separate"},
 lKnown:{artery:"tr",origin:"right-sinus",ostium:"separate"},
 v:{artery:"ov",origin:"right-sinus",ostium:"separate"},
 p:{artery:"pm",origin:"coronary",parent:"pka"}
};
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 const errors=[],network=[];
 const page=await browser.newPage({viewport:{width:1632,height:1100},reducedMotion:"reduce"});
 page.on("pageerror",e=>errors.push(String(e)));
 page.on("request",r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 page.on("dialog",d=>d.accept());await page.route(/^https?:/,r=>r.abort());
 const apply=records=>page.evaluate(r=>KAGAnatomy.apply(r),records);
 const read=()=>page.evaluate(()=>{
  const e=$("#evts .evt[data-t=ac]");
  return {
   sequence:SEQ,revision:CASE_REV,history:HIST.length,historyBytes:JSON.stringify(HIST),
   records:KAGAnatomy.snapshot(),
   cards:$$(".srow .ent,.srow .bent,.bifb").map(c=>c.dataset.seq),
   outputs:["o1","o2","o3","o4","o5","o6"].map(id=>document.getElementById(id).value),
   event:{id:e.dataset.seq,kind:e.dataset.t,order:e.dataset.so||"",fields:$$("input",e).map(i=>[i.className,i.value]),valid:pciAccessPlan().exchanges.has(e.dataset.seq)},
   target:KAGAnatomy.live().arteries[$(".ado",e).value==="R"?"pka":"tr"].ostium
  };
 });
 const init=async({stent,target,guide,initial=[]})=>{
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(()=>{window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();upd()});
  if(initial.length){const value=await apply(initial);assert.equal(value.ok,true,JSON.stringify(value))}
  await page.evaluate(k=>{
   const r=row(k);r.hidden=false;r.classList.remove("hid");$$(".v",r)[0].value="80";
   $("#stent").checked=true;upd();const sr=$(".srow[data-k="+k+"]");addSt(sr);
   const e=$$(".ent",sr).at(-1);e.dataset.m="1";$(".ez",e).value="2,5 × 18";$(".en",e).value=lst("stent")[0];$(".epp",e).value="12";upd();
  },stent);
  // Real controls used by the clinician: event ribbon, mode, basin, guide.
  await page.locator("#stline [data-stpop]").click();
  await page.locator(".stpp:visible [data-addev=ac]").click();
  await page.locator("#evpop [data-nk=adx][data-nv=r]").click();
  await page.locator("#evpop [data-nk=ado][data-nv="+target+"]").click();
  await page.locator("#evpop [data-nf=adc]").fill(guide);
  await page.locator("#evpop [data-nf=adc]").press("Tab");
  await page.locator("#evpop [data-evx]").click();
  const state=await read(),fields=Object.fromEntries(state.event.fields);
  assert.equal(fields.adx,"r");assert.equal(fields.ado,target);assert.equal(fields.adom,"1");
  assert.equal(fields.adc,guide);assert.equal(state.event.valid,true);
  assert.equal(state.cards.length,1);assert.ok(state.target);
  return state;
 };
 const reject=async(config,records,code,artery)=>{
  const before=await init(config),res=await apply(records),after=await read();
  // Only print non-patient synthetic test details. Baseline probe uses the same logic.
  console.log("REJECT scenario",config.stent,config.target,code,JSON.stringify({ok:res.ok,from:before.history,to:after.history,conflicts:res.conflicts??[],guide:Object.fromEntries(after.event.fields).adc,newOstium:after.target}));
  return {before,res,after,code,artery};
 };
 const checkReject=({before,res,after,code,artery})=>{
  assert.equal(res.ok,false,JSON.stringify(res));
  assert.ok(res.conflicts.some(x=>x.kind==="access"&&x.id===before.event.id&&x.code===code&&x.artery===artery),JSON.stringify(res.conflicts));
  assert.deepEqual(after,before);
 };
 const checkValid=async(config,records)=>{
  const before=await init(config),res=await apply(records),after=await read();
  assert.equal(res.ok,true,JSON.stringify(res));assert.equal(after.history,before.history+1);assert.equal(after.sequence,before.sequence);
  assert.deepEqual(after.cards,before.cards);assert.deepEqual(after.event,before.event);
  assert.deepEqual(after.target,before.target);assert.deepEqual(after.outputs,before.outputs);
  await page.locator("#undo").click();const undo=await read();assert.equal(undo.history,before.history);
  for(const key of ["sequence","records","cards","event","target","outputs"])assert.deepEqual(undo[key],before[key],key);
  console.log("PASS valid exchange; known ostium retained, guide and physical implant unchanged, native Undo",config.stent,config.target);
 };
 try{
  const right={stent:"pm",target:"R",guide:"JR 4,0"};
  const left={stent:"pka",target:"L",guide:"EBU 3,5"};
  // Both of Astra's original repros independently execute even if one fails.
  const cases=[
   await reject(right,[fixtures.rUnknown],"changed-access","pka"),
   await reject(left,[fixtures.v,fixtures.p],"unresolved-vessel","tr")
  ];
  for(const c of cases)checkReject(c);
  console.log("PASS both original mirrored rejections, exact full native HIST/input/output equality");
  // A changed but known ostium is protected just like ordinary additional access.
  checkReject(await reject(right,[fixtures.rKnown],"changed-access","pka"));
  checkReject(await reject(left,[fixtures.lKnown],"changed-access","tr"));
  console.log("PASS known but changed ostium is rejected symmetrically");
  // The target stays resolvable despite an unrelated anatomy change.
  await checkValid(right,[fixtures.v]);
  await checkValid(left,[fixtures.v]);
  // Explicit pre-existing known ostia remain valid across course-only edits.
  await checkValid({...right,initial:[fixtures.rKnown]},[{...fixtures.rKnown,course:"interarterial"}]);
  await checkValid({...left,initial:[fixtures.lKnown]},[{...fixtures.lKnown,course:"prepulmonic"}]);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log("PASS targeted totals",JSON.stringify({rejections:4,valid:4,network:network.length,pageErrors:errors.length}));
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
