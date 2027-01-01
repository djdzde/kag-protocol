const a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {browser,fixture,lesion,sr,bg,ta,implant,bap,outputs,native,issues}=require("./fixture.cjs");
const KAG=process.env.KAG,OUT=process.env.QA_OUT,tests=[];
a(KAG&&OUT,"Set KAG and QA_OUT");
const test=(name,run)=>tests.push({name,run});
const line="После бужирования артерии баллонным катетером получен антеградный кровоток.";
const p90="На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%.";
const pC90="На ангиограмме ПМЖВ в проксимальной и средней трети на протяжении стенозирована с участком стеноза до 90%.";
const pre="предилатаци",impl="имплантирован";
const toggle=s=>s.locator(".rpo-toggle");
const panel=s=>s.locator(".rpo-panel");
const sign=(s,i)=>s.locator(`[data-rpo-segment="${i}"]`);
const choose=(s,t,v)=>s.locator(`[data-rpo-action="${t}"][data-value="${v}"]`);
const change=async(f,v)=>{await f.fill(String(v));await f.press("Tab")};
const link=(s,i)=>panel(s).locator(`label:has([data-rpo-link="${i}"])`).click();
const status=s=>s.locator(".rpo-status");
const read=p=>p.evaluate(()=>({draft:SEM.rpoDraft||[],les:SEM.les,events:SEM.ev.map(x=>[x.seq,x.t,x.k]),fallback:window.GENFB||0}));
function phase(text,sentence){
 const before=text.indexOf(line),at=text.indexOf(sentence);
 a(before>=0&&at===before+line.length+1,text);
 a.equal(text.split(sentence).length,2,text);
 return [before,at];
}
function exactChange(before,after,old,next){
 a(before[1].includes(old),before[1]);a.equal(before[1].split(old).length,2);
 a.deepEqual(after,before.map((x,i)=>i===1?x.replace(old,next):x));
}
async function shot(p,n){
 const viewport=p.viewportSize();
 await p.setViewportSize({width:viewport.width,height:1100});
 await p.evaluate(()=>setTab("out"));
 const card=p.locator(".card:has(#o2)").last();
 await card.scrollIntoViewIfNeeded();
 await card.screenshot({path:path.join(OUT,n+".png")});
 await p.setViewportSize(viewport);
 await p.evaluate(()=>setTab("in"));
}
async function setup(p,{k="pm",oc=[0],ostium=false,old=null,bgValue="+",percent=90,to="",index=oc[0],pairs=[]}={}){
 await lesion(p,{k,oc,ostium,old});
 if(k==="tr"&&!to)to="pm";
 await implant(p,k,{to,index:k==="tr"?undefined:index,pairs});
 await bg(p,k,bgValue,bgValue==="+"?percent:undefined);
 await p.evaluate(()=>setTab("in"));
 const s=sr(p,k);await toggle(s).click();await panel(s).waitFor();
 return s;
}
test("owner-exact-lad-variations",async p=>{
 const s=await setup(p,{pairs:[["2,5","12"]]});
 const before=await outputs(p),old=await read(p);
 phase(before[1],p90);
 const modes=[];
 async function expect(name,next){
  const after=await outputs(p);
  exactChange(before,after,p90,next);
  const [b]=phase(after[1],next);
  a(b<after[1].indexOf(pre)&&b<after[1].indexOf(impl),after[1]);
  a.deepEqual((await read(p)).les,old.les);
  a.deepEqual((await read(p)).events,old.events);
  a.match(await status(s).textContent(),/Стенозы добавлены/);
  modes.push({name,text:after[1]});
 }
 await link(s,0);
 await expect("P-C one",pC90);
 await shot(p,"RPO-2_PMJV-linked");
 await change(sign(s,2),60);
 await expect("P-C + D",pC90.slice(0,-1)+", в дистальной трети – до 60%.");
 await change(sign(s,1),75);
 await expect("P-C range + D","На ангиограмме ПМЖВ в проксимальной и средней трети на протяжении стенозирована с участками стеноза до 75-90%, в дистальной трети – до 60%.");
 await change(sign(s,2),"");
 await expect("P-C range","На ангиограмме ПМЖВ в проксимальной и средней трети на протяжении стенозирована с участками стеноза до 75-90%.");
 await link(s,0);
 await expect("two independent","На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%, в средней трети – до 75%.");
 await change(sign(s,2),60);
 await expect("three independent","На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%, в средней трети – до 75%, в дистальной трети – до 60%.");
 await link(s,1);
 await expect("P and C-D","На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%, в средней и дистальной трети на протяжении стенозирована с участками стеноза до 60-75%.");
 await link(s,0);
 await expect("P-C-D","На ангиограмме ПМЖВ в проксимальной, средней и дистальной трети на протяжении стенозирована с участками стеноза до 60-90%.");
 await toggle(s).click();
 const closed=await outputs(p);
 a.equal(closed[1],modes.at(-1).text);a.equal(await panel(s).isVisible(),false);
 await toggle(s).click();
 await s.locator(".rpo-draft [data-rpo-action=clear]").click();
 a.deepEqual(await outputs(p),before);a.equal(await p.evaluate(()=>ClinicalExport.reason("o2")),"");
 await p.locator("#undo").click();a.equal((await outputs(p))[1],modes.at(-1).text);
 return modes;
});
test("shared-origin-percent-once-P-C",async p=>{
 const s=await setup(p,{oc:[0,1]});const base=await outputs(p);
 a.equal(await sign(s,0).inputValue(),"90");a.equal(await sign(s,1).inputValue(),"90");
 await link(s,1);
 const one=(await outputs(p))[1],expected="На ангиограмме ПМЖВ в проксимальной, средней и дистальной трети на протяжении стенозирована с участком стеноза до 90%.";
 phase(one,expected);
 await change(sign(s,2),60);
 const two=(await outputs(p))[1];
 phase(two,expected.replace("участком стеноза до 90%","участками стеноза до 60-90%"));
 await bg(p,"pm","+",60);
 const equal=(await outputs(p))[1];
 phase(equal,expected.replace("участком стеноза до 90%","участками стеноза до 60%"));
 a.equal((await read(p)).draft[0].percent.filter(Boolean).length,1);
 return {baseline:base[1],one,two,equal};
});
test("middle-origin-linked-distal",async p=>{
 const s=await setup(p,{oc:[1],percent:85});
 a(await sign(s,0).isDisabled());a(await s.locator('[data-rpo-link="0"]').isDisabled());
 await change(sign(s,2),64);await link(s,1);
 const text=(await outputs(p))[1];
 phase(text,"На ангиограмме ПМЖВ в средней и дистальной трети на протяжении стенозирована с участками стеноза до 64-85%.");
 return {text};
});
test("ostial-and-in-stent-effective-origin",async p=>{
 const s=await setup(p,{oc:[],ostium:true,old:[1]});
 await link(s,0);
 phase((await outputs(p))[1],pC90);
 await s.locator(".rpo-draft [data-rpo-action=clear]").click();
 await p.evaluate(()=>{const r=row("pm");$(".oost",r).checked=true;$(".ocs",r).checked=true;$(".ocsg",r).value="e";upd()});
 if(!await panel(s).isVisible())await toggle(s).click();
 const before=(await outputs(p))[0];
 await change(sign(s,2),71);
 const [d]=(await read(p)).draft;
 a.deepEqual(d.anchor.occluded,[false,true,false]);a.equal(d.anchor.fromOstium,false);
 const text=(await outputs(p))[1];
 phase(text,"На ангиограмме ПМЖВ в средней трети стенозирована до 90%, в дистальной трети – до 71%.");
 a.equal((await outputs(p))[0],before);
 return {text};
});
test("TTG4-kept-and-distal-only",async p=>{
 const s=await setup(p);await bg(p,"pm","t");
 const b=await outputs(p),clause="На ангиограмме ПМЖВ в проксимальной трети визуализируются признаки массивного тромбоза артерии (TTG 4).";
 phase(b[1],clause);
 a.equal(await sign(s,0).inputValue(),"");
 a(await s.locator('[data-rpo-link="0"]').isDisabled());
 await change(sign(s,1),71);
 await change(sign(s,2),64);
 await link(s,1);
 const appended=clause+" В средней и дистальной трети ПМЖВ на протяжении стенозирована с участками стеноза до 64-71%.";
 const after=await outputs(p);exactChange(b,after,clause,appended);phase(after[1],appended);
 a.doesNotMatch(after[1],/90%|TTG 4\)\. На ангиограмме/);
 await shot(p,"RPO-2_PMJV-TTG4");
 return {text:after[1]};
});
test("TTG4-owner-etalon-PKA-single-distal",async p=>{
 const s=await setup(p,{k:"pka",bgValue:"t"});
 const before=await outputs(p);
 const clause="На ангиограмме ПКА в проксимальной трети визуализируются признаки массивного тромбоза артерии (TTG 4).";
 phase(before[1],clause);
 a.equal(await sign(s,0).inputValue(),"");
 a(await s.locator('[data-rpo-link="0"]').isDisabled());
 await change(sign(s,1),85);
 const expected=clause+" В средней трети ПКА стенозирована до 85%.";
 const after=await outputs(p);
 exactChange(before,after,clause,expected);phase(after[1],expected);
 a.doesNotMatch(after[1],/90%|TTG 4\)\. На ангиограмме/);
 await shot(p,"RPO-2_PKA-TTG4");
 return {text:after[1]};
});
test("no-default-origin-when-observation-rendered-and-no-false-zero",async p=>{
 const s=await setup(p);
 await change(s.locator(".bp"),"");
 a.equal(await s.locator(".bp").inputValue(),"");
 await change(sign(s,1),74);
 phase((await outputs(p))[1],"На ангиограмме ПМЖВ в средней трети стенозирована до 74%.");
 a.doesNotMatch((await outputs(p))[1],/90%/);
 await change(sign(s,2),"0");
 a.match(await status(s).textContent(),/Предпросмотр ЧКВ неполный/);
 a.doesNotMatch((await outputs(p))[1],/дистальной трети [^.]*(?<!\d)0%/);
 const kept=(await outputs(p))[1];
 await change(sign(s,2),"abc");
 a.equal(await sign(s,2).inputValue(),"");
 a.equal((await outputs(p))[1],kept);
 return {text:kept};
});
test("existing-BG-range-and-unusable-origin-marked-partial",async p=>{
 const s=await setup(p,{percent:"85–93"});
 a.equal(await sign(s,0).inputValue(),"85-93");
 await link(s,0);
 const one=(await outputs(p))[1];
 phase(one,"На ангиограмме ПМЖВ в проксимальной и средней трети на протяжении стенозирована с участком стеноза до 85-93%.");
 await change(sign(s,1),75);
 const two=(await outputs(p))[1];
 phase(two,"На ангиограмме ПМЖВ в проксимальной и средней трети на протяжении стенозирована с участками стеноза до 75-93%.");
 await change(s.locator(".bp"),"не измерен");
 a.equal(await sign(s,0).inputValue(),"");
 a(await s.locator('[data-rpo-link="0"]').isDisabled());
 const incomplete=(await outputs(p))[1];
 phase(incomplete,"На ангиограмме ПМЖВ в средней трети стенозирована до 75%.");
 a.match(await status(s).textContent(),/Предпросмотр ЧКВ неполный/);
 a.doesNotMatch(incomplete,/не измерен%|90%/);
 return {one,two,incomplete};
});
test("unrendered-mixed-plus-guard-all-modes",async p=>{
 const s=await setup(p),before=await outputs(p);
 await choose(s,"details","more").click();
 await s.locator('[data-kind="ane"][data-value="2"]').click();
 // The old morphology-only/pending assertions are superseded in RPO-5;
 // the existing source, numeric clause and all six field/copy guards stay.
 const morphology="ПМЖВ в дистальной трети аневризматически расширена.";
 exactChange(before,await outputs(p),p90,p90+" "+morphology);
 a.equal((await status(s).textContent()).trim(),"Находки добавлены в предпросмотр ЧКВ. Копирование недоступно.");
 await change(sign(s,1),73);
 const after=await outputs(p);
 exactChange(before,after,p90,"На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%, в средней трети – до 73%. "+morphology);
 a.equal((await status(s).textContent()).trim(),"Находки добавлены в предпросмотр ЧКВ. Копирование недоступно.");
 await toggle(s).click();
 for(const [combined,pciOnly] of [[false,false],[true,false],[true,true]]){
  await p.evaluate(([c,n])=>{$("#st2").checked=c;$("#nkg").checked=n;upd();setTab("out")},[combined,pciOnly]);
  a(await p.locator('[data-c="o2"]').isDisabled());
  a.match(await p.locator("#occ-copy-o2").textContent(),/предпросмотр.*Копирование ЧКВ недоступно/);
  a.equal(await native(p,"o2"),"rpo-check");
  a.equal(await native(p,"o2","Cut"),"rpo-check");
  if(!combined){
   a.equal(await native(p,"o1"),before[0]);
   a.equal(await native(p,"o3"),before[2]);
  }
 }
 return {text:after[1]};
});
for(const kind of ["ta","dilation","micro"])test("negative-"+kind,async p=>{
 const s=await setup(p,{bgValue:"-"}),before=await outputs(p);
 a.match(before[1],/антеградный кровоток не получен/);
 if(kind==="ta")await ta(p,"pm",2,3);
 if(kind==="dilation")await bap(p,"pm");
 const updated=await outputs(p);
 await choose(s,"source",kind).click();await change(sign(s,1),78);
 if(kind!=="micro")await change(s.locator("[data-rpo-occluded]"),83);
 a.deepEqual(await outputs(p),updated);
 a.match(await status(s).textContent(),/пока не включены/);
 a.doesNotMatch((await outputs(p))[1],/до (78|83|90)%/);
 return {text:updated[1]};
});
test("BG-source-change-invalidates-draft-and-terminal-hidden",async p=>{
 const s=await setup(p);
 await change(sign(s,1),72);
 const yes=(await outputs(p))[1];a.match(yes,/до 72%/);
 await bg(p,"pm","-");
 const no=(await outputs(p))[1];
 a.doesNotMatch(no,/до 72%/);a.match(no,/не получен/);
 a(await s.locator(".rpo-conflict").isVisible());
 await p.locator("#undo").click();
 a.equal((await outputs(p))[1],yes);
 await s.locator(".rpo-draft [data-rpo-action=clear]").click();
 for(const [oc,terminal] of [[[2],false],[[1,2],false],[[0,1,2],false],[[0],true]]){
  await lesion(p,{oc,terminal});a.equal(await toggle(s).isVisible(),false);a.equal((await read(p)).draft.length,0);
 }
 return {yes,no};
});
for(const [k,name] of [["pka","ПКА"],["ov","ОВ"],["dv","ДВ"],["dv2","ДВ-2"],["dv3","ДВ-3"],["vtk","ВТК"],["vtk2","ВТК-2"],["vtk3","ВТК-3"],["zbv","ЗБВ"],["zbv2","ЗБВ-2"],["zbv3","ЗБВ-3"],["zmzhv","ЗМЖВ"],["tr","ствол ЛКА"]]){
 test("actual-vessel-"+k,async p=>{
  const s=await setup(p,{k,oc:[1]});
  const b=await outputs(p);
  await change(sign(s,2),79);
  const after=await outputs(p),draft=(await read(p)).draft[0],text=after[1];
  a.equal(draft.anchor.artery,k);a.equal(draft.anchor.route.at(-1),k);
  a.equal(text.split(line).length,2,text);
  const clause=text.slice(text.indexOf(line)+line.length+1).split(".")[0];
  a(clause.includes(name),clause);
  a(clause.includes(k==="tr"?"в среднем сегменте стенозирован до 90%, в дистальном сегменте – до 79%":"в средней трети стенозирована до 90%, в дистальной трети – до 79%"),clause);
  a.deepEqual(after.filter((_,i)=>i!==1),b.filter((_,i)=>i!==1));
  return {text,anchor:draft.anchor};
 });
}
test("two-BG-physical-keys-in-same-basin",async p=>{
 const pm=await setup(p),ov=await setup(p,{k:"ov",oc:[1],percent:84});
 const before=await outputs(p),old=await read(p);
 await change(sign(pm,2),63);await change(sign(ov,2),77);
 const text=(await outputs(p))[1],pmText="ПМЖВ в проксимальной трети стенозирована до 90%, в дистальной трети – до 63%.";
 a.equal(text.split(line).length,3,text);a(text.includes(pmText),text);
 a.match(text,/На ангиограмме [^.]*ОВ[\s\S]{0,80}в средней трети стенозирована до 84%, в дистальной трети – до 77%\./);
 a.equal(text.split("до 63%").length,2);a.equal(text.split("до 77%").length,2);
 a.deepEqual((await read(p)).events,old.events);
 a.deepEqual((await outputs(p)).filter((_,i)=>i!==1),before.filter((_,i)=>i!==1));
 return {text};
});
const {group}=require("../../roadmap-2026-12-28/01-wires/qa.cjs");
test("actual-Provisional-protected-BG-and-primary-TA-once",async p=>{
 a(await group(p,"pm","dv","prov"));await lesion(p,{k:"dv",oc:[0]});
 await bg(p,"dv","+",88);await p.evaluate(()=>setTab("in"));const s=sr(p,"dv");
 await toggle(s).click();await change(sign(s,1),76);
 const text=(await outputs(p))[1],bgAt=text.indexOf(line),stentAt=text.indexOf(impl);
 a(bgAt>=0&&bgAt<stentAt,text);a.match(text,/На ангиограмме [^.]*ДВ[\s\S]{0,30}в проксимальной трети стенозирована до 88%, в средней трети – до 76%\./);
 a.equal(text.split(line).length,2);a.doesNotMatch(text,/тромбаспирация/);
 a.match(await status(s).textContent(),/Стенозы добавлены/);
 const plan=await p.evaluate(()=>({events:SEM.ev.length,stents:SEM.st.length,bg:EVTXT["bg-dv"]}));
 a.deepEqual([plan.events,plan.stents],[0,1]);a.match(plan.bg,/до 76%/);
 await s.locator(".thr2").selectOption("большое");
 const withTa=(await outputs(p))[1];
 a.equal(withTa.split(line).length,2,withTa);
 a.equal(withTa.split("до 76%").length,2,withTa);
 const at=withTa.indexOf("мануальная тромбаспирация");
 a(at>withTa.indexOf("до 76%")&&at<withTa.indexOf(impl),withTa);
 return {text,withTa};
});
test("independent-BG-different-basin-no-phantom-control",async p=>{
 const s=await setup(p);
 // Keep PCI active when removing the fixture's temporary LAD implant.
 // Deleting the only device first would hide all subsequent PCI inputs.
 await lesion(p,{k:"pka",oc:[0]});await implant(p,"pka");
 await p.evaluate(()=>{const e=$(".srow[data-k=pm] .ent");e.remove();upd();setTab("in")});
 if(!await panel(s).isVisible())await toggle(s).click();
 await change(sign(s,1),75);
 const text=(await outputs(p))[1];
 phase(text,"На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%, в средней трети – до 75%.");
 a.match(await p.evaluate(()=>EVTXT["bg-pm"]),/до 75%/);
 a.equal(text.split(impl).length,2);
 a.doesNotMatch(text,/в бассейне [^.]*ПМЖВ[^.]*TIMI III/);
 a.equal((await read(p)).events.length,0);
 return {text};
});
test("changed-anomalous-ostium-does-not-inherit-RPO",async p=>{
 const s=await setup(p,{k:"ov"});await change(sign(s,1),74);
 const initial=(await outputs(p))[1];a.match(initial,/до 74%/);
 await p.locator("#kag-anomaly-toggle").click();
 const editor=p.locator("#kag-anomaly-editor");
 await editor.locator('[name="artery"]').selectOption("ov");
 await editor.locator('[name="origin"]').selectOption("right-sinus");
 await editor.locator('[name="ostium"]').selectOption("separate");
 await editor.locator('[type="submit"]').click();await editor.waitFor({state:"hidden"});
 const after=await outputs(p);
 const [d]=(await read(p)).draft;
 a.equal(d.conflict,true);a(await s.locator(".rpo-conflict").isVisible());
 a.doesNotMatch(after[1],/до 74%/);a.doesNotMatch(after[0],/до 74%/);
 a.match(await p.evaluate(()=>ClinicalExport.reason("o2")),/черновике/);
 await p.locator("#undo").click();
 a.equal((await outputs(p))[1],initial);
 return {initial,after:after[1]};
});
(async()=>{
 fs.mkdirSync(OUT,{recursive:true});
 const b=await browser(),passed=[],failed=[],pattern=new RegExp(process.env.MATCH||".*");
 const bytes=fs.readFileSync(KAG),save=()=>fs.writeFileSync(path.join(OUT,"result.json"),JSON.stringify({sha256:crypto.createHash("sha256").update(bytes).digest("hex"),bytes:bytes.length,passed,failed,issues},null,2));
 try{
  for(const {name,run} of tests.filter(({name})=>pattern.test(name))){
   let p;
   try{p=await fixture(b,KAG);p.setDefaultTimeout(45000);const evidence=await run(p);
    a.equal((await read(p)).fallback,0);
    fs.writeFileSync(path.join(OUT,name+".json"),JSON.stringify(evidence,null,2));passed.push(name);console.log("PASS",name);
   }catch(e){failed.push([name,String(e.stack||e)]);console.error("FAIL",name,e.stack||e.message)}
   finally{await p?.context().close();save()}
  }
 }finally{await b.close();save()}
 console.log("TOTAL",passed.length,"FAILED",failed.length,"JS",issues.js.length,"HTTP",issues.http.length);
 a.deepEqual(failed,[]);a.deepEqual(issues,{js:[],http:[]});
})().catch(e=>{console.error(e);process.exitCode=1});
