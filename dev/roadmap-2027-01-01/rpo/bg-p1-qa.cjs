const a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {browser,fixture,lesion,sr,bg,implant,outputs,native,issues}=require("./fixture.cjs");
const KAG=process.env.KAG,OUT=process.env.QA_OUT,old=process.env.EXPECT_P1==="1",tests=[];
a(KAG&&OUT,"Set KAG and QA_OUT");
const sha=crypto.createHash("sha256").update(fs.readFileSync(KAG)).digest("hex");
if(old)a.equal(sha,"b1aabc62e8d1421b0f3307c911b1677652ef11a1d5a2ee2f0c876173106654e6");
const test=(name,fn)=>tests.push([name,fn]);
const line="После бужирования артерии баллонным катетером получен антеградный кровоток.";
const p90="На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%.";
const pct=(k,site,v)=>"На ангиограмме "+k+" в "+site+" трети стенозирована до "+v+"%.";
const ttg=site=>"На ангиограмме ПМЖВ в "+site+" трети визуализируются признаки массивного тромбоза артерии (TTG 4).";
const text=p=>outputs(p).then(o=>o[1]);
const seg=(s,i)=>s.locator('[data-rpo-segment="'+i+'"]');
const panel=s=>s.locator(".rpo-panel");
const toggle=s=>s.locator(".rpo-toggle");
const link=(s,i)=>s.locator('[data-rpo-link="'+i+'"]');
const change=async(f,v)=>{await f.fill(String(v));await f.press("Tab")};
const draft=p=>p.evaluate(()=>PostOcclusion.snapshot()),pending=p=>p.evaluate(()=>PostOcclusion.pending());
const status=s=>s.locator(".rpo-status");
const loc=(p,k)=>p.locator('.row[data-k="'+k+'"]:not(.grow)');
const clear=s=>s.locator('.rpo-draft [data-rpo-action="clear"]').click();
const assertPhase=(t,s)=>a(t.includes(line+" "+s),t);
function afterBG(t){const i=t.indexOf(line);a(i>=0,t);return t.slice(i+line.length+1)}
function noResidual(t){a(!afterBG(t).startsWith("На ангиограмме"),t);a.doesNotMatch(t,/стенозирован[а-я]* до (90|0)%/)}
async function setup(p,{k="pm",oc=[0],ostium=false,stent=false,mode="+",percent=90,oldMask=[1]}={}){
 await implant(p,k);
 await lesion(p,{k,oc,ostium,old:stent?oldMask:null});
 if(stent)await loc(p,k).locator('label:has(>.ocs)').click();
 await bg(p,k,mode,mode==="+"?percent:undefined);
 await p.evaluate(()=>setTab("in"));
 const s=sr(p,k);await toggle(s).click();await panel(s).waitFor();
 return s;
}
async function noncopy(p){
 a(await pending(p));a.match(await p.evaluate(()=>ClinicalExport.reason("o2")),/черновике/);
 const o=await outputs(p);
 await p.evaluate(()=>setTab("out"));
 a(await p.locator('[data-c="o2"]').isDisabled());
 a.equal(await native(p,"o2"),"rpo-check");a.equal(await native(p,"o2","Cut"),"rpo-check");
 a.equal(await native(p,"o1"),o[0]);a.equal(await native(p,"o3"),o[2]);
 await p.evaluate(()=>setTab("in"));
}
test("Astra-P1-A-clear-last-positive",async p=>{
 const s=await setup(p,{percent:90});
 await change(s.locator(".bp"),"");
 const blank=await outputs(p);a.match(blank[1],/стенозирована до 90%/); // no findings: historical text
 await change(seg(s,1),74);await change(seg(s,2),0);
 const valid=await outputs(p);assertPhase(valid[1],pct("ПМЖВ","средней",74));
 await change(seg(s,1),"");
 const zero=await outputs(p),d=(await draft(p))[0];
 a.deepEqual(d.percent,["","","0"]);a(await pending(p));
 if(old)assertPhase(zero[1],p90);
 else{noResidual(zero[1]);a.match(await status(s).textContent(),/не включены.*предпросмотр/);await noncopy(p)}
 a.deepEqual(zero.filter((_,i)=>i!==1),blank.filter((_,i)=>i!==1));
 await p.locator("#undo").click();a.equal((await outputs(p))[1],valid[1]);
 if(!old){await change(seg(s,1),"");await change(seg(s,2),"");a.equal(await pending(p),false);a.deepEqual(await outputs(p),blank)}
 return {blank:blank[1],valid:valid[1],zero:zero[1],mask:d.anchor.occluded};
});
for(const [mode,expected,wrong] of [["t",ttg("средней"),ttg("проксимальной")],["+",pct("ПМЖВ","средней",88),pct("ПМЖВ","проксимальной",88)]]){
 test("Astra-P1-B-in-stent-"+(mode==="t"?"TTG4":"positive"),async p=>{
  const s=await setup(p,{stent:true,ostium:true,mode,percent:88});
  a.equal(await seg(s,0).isDisabled(),true);
  const blank=await outputs(p);
  assertPhase(blank[1],wrong); // approved no-RPO legacy
  await change(seg(s,2),67);
  const valid=await text(p),d=(await draft(p))[0];
  a.deepEqual(d.anchor.occluded,[false,true,false]);a.equal(d.anchor.fromOstium,false);
  if(mode==="t")assertPhase(valid,expected+" В дистальной трети ПМЖВ стенозирована до 67%.");
  else assertPhase(valid,"На ангиограмме ПМЖВ в средней трети стенозирована до 88%, в дистальной трети – до 67%.");
  await change(seg(s,2),0);
  const zero=await text(p);a.deepEqual((await draft(p))[0].anchor.occluded,[false,true,false]);a(await pending(p));
  assertPhase(zero,old?wrong:expected);a.doesNotMatch(zero,/стенозирован[а-я]* до 0%/);
  if(!old){
   a.doesNotMatch(afterBG(zero).split(".")[0],/проксимальной/);
   a.match(await status(s).textContent(),/пока не включены/);
   await noncopy(p);
  }
  await p.locator("#undo").click();a.equal(await text(p),valid);
  if(!old){await change(seg(s,2),"");a.deepEqual(await outputs(p),blank);a.equal(await pending(p),false)}
  return {withoutRPO:blank[1],valid,zero,mask:d.anchor.occluded};
 });
}
if(!old){
 for(const [k,site,oc] of [["pm","проксимальной",[0]],["pm","средней",[1]],["pka","средней",[1]],["dv2","средней",[1]]]){
  test("native-zero-origin-"+k+"-"+oc[0],async p=>{
   const s=await setup(p,{k,oc,percent:87});
   let base=await outputs(p);await change(seg(s,2),0);
   const zero=await text(p),name=await p.evaluate(k=>BNm(k),k);
   assertPhase(zero,pct(name,site,87));a.doesNotMatch(zero,/до 0%/);
   await change(s.locator(".bp"),"85–93");
   assertPhase(await text(p),pct(name,site,"85-93"));
   await change(s.locator(".bp"),"не измерен");noResidual(await text(p));a(await pending(p));
   await change(s.locator(".bp"),"");noResidual(await text(p));a(await pending(p));
   await change(seg(s,2),"");a.equal(await pending(p),false);
   return {zero,name};
  });
 }
 test("zero-origin-and-unmeasured-connector-remain-drafts",async p=>{
  const s=await setup(p,{percent:0});
  a.equal(await seg(s,0).inputValue(),"");
  await change(seg(s,2),0);noResidual(await text(p));a(await pending(p));
  await change(s.locator(".bp"),89);assertPhase(await text(p),pct("ПМЖВ","проксимальной",89));
  await change(s.locator(".bp"),0);noResidual(await text(p));a(await pending(p));
  await clear(s);
  await change(s.locator(".bp"),"");
  a(await link(s,1).isEnabled());
  await panel(s).locator('label:has([data-rpo-link="1"])').click();
  a(await pending(p));noResidual(await text(p));a.match(await status(s).textContent(),/не включены/);
  const c=await text(p);
  await change(seg(s,2),72);
  assertPhase(await text(p),"На ангиограмме ПМЖВ в средней и дистальной трети на протяжении стенозирована с участком стеноза до 72%.");
  await change(seg(s,2),"");a.equal(await text(p),c);a(await pending(p));
  return {unmeasured:c};
 });
 test("morphology-only-no-false-90-and-clear",async p=>{
  const s=await setup(p,{oc:[1],percent:90});await change(s.locator(".bp"),"");
  const base=await outputs(p);
  await s.locator('[data-rpo-action="details"][data-value="more"]').click();
  await s.locator('[data-kind="ane"][data-value="2"]').click();
  // RPO-5 now renders selected, actually observed distal morphology.
  // Keep the old source/phase, no-fabricated-90, clear and copy checks.
  const mor=await text(p),morph="На ангиограмме ПМЖВ в дистальной трети аневризматически расширена.";
  assertPhase(mor,morph);a.doesNotMatch(mor,/стенозирован[а-я]* до (90|0)%/);a(await pending(p));
  a.equal((await status(s).textContent()).trim(),"Находки добавлены в предпросмотр ЧКВ. Копирование недоступно.");
  await bg(p,"pm","+",86);const with86=await text(p);assertPhase(with86,pct("ПМЖВ","средней",86));a.match(with86,/ПМЖВ в дистальной трети аневризматически расширена\./);
  await bg(p,"pm","t");const withTTG=await text(p);assertPhase(withTTG,ttg("средней"));a(withTTG.includes(ttg("средней")+" ПМЖВ в дистальной трети аневризматически расширена."),withTTG);
  a.doesNotMatch(await text(p),/90%/);await toggle(s).click();await noncopy(p);await toggle(s).click();
  await bg(p,"pm","+",90);await change(s.locator(".bp"),"");await clear(s);
  a.deepEqual(await outputs(p),base);
  return {mor};
 });
 test("retained-conflict-does-not-use-old-site-or-default",async p=>{
  const s=await setup(p,{ostium:true,percent:90});await change(s.locator(".bp"),"");
  await change(seg(s,1),74);
  const valid=await text(p);assertPhase(valid,pct("ПМЖВ","средней",74));
  await p.evaluate(()=>{const r=row("pm");$(".oost",r).checked=false;$$(".oc",r).forEach((e,i)=>e.checked=i===1);upd()});
  const after=await text(p);a((await draft(p))[0].conflict);
  a(await s.locator(".rpo-conflict").isVisible());noResidual(after);a.doesNotMatch(after,/до 74%/);
  await p.locator("#undo").click();a.equal(await text(p),valid);
  return {valid,after};
 });
 for(const mode of ["-","t"])test("zero-and-sources-"+mode,async p=>{
  const s=await setup(p,{mode,oc:[1]});const base=await outputs(p);
  if(mode==="-")await s.locator('[data-rpo-action="source"][data-value="micro"]').click();
  await change(seg(s,2),0);
  a(await pending(p));a.deepEqual(await outputs(p),base);
  a.match(await status(s).textContent(),/не включены/);
  await noncopy(p);return {text:base[1]};
 });
}
(async()=>{
 fs.mkdirSync(OUT,{recursive:true});
 const b=await browser(),passed=[],failed=[],pattern=new RegExp(process.env.MATCH||".*");
 const save=()=>fs.writeFileSync(path.join(OUT,"result.json"),JSON.stringify({sha256:sha,bytes:fs.statSync(KAG).size,expectedRejected:old,passed,failed,issues},null,2));
 try{for(const[name,fn]of tests.filter(([n])=>pattern.test(n))){let p;try{
  p=await fixture(b,KAG);p.setDefaultTimeout(45000);const result=await fn(p);
  a.equal(await p.evaluate(()=>window.GENFB||0),0);
  fs.writeFileSync(path.join(OUT,name+".json"),JSON.stringify(result,null,2));passed.push(name);console.log("PASS",name);
 }catch(e){failed.push([name,String(e.stack||e)]);console.error("FAIL",name,e.stack||e)}finally{await p?.context().close();save()}}}finally{await b.close();save()}
 console.log("TOTAL",passed.length,"FAILED",failed.length,"JS",issues.js.length,"HTTP",issues.http.length);
 a.deepEqual(failed,[]);a.deepEqual(issues,{js:[],http:[]});
})().catch(e=>{console.error(e);process.exitCode=1});
