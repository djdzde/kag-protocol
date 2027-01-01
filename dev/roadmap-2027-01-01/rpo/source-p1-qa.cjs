const a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {browser,fixture,lesion,sr,bg,implant,outputs,native,issues}=require("./fixture.cjs");
const file=process.env.KAG,out=process.env.QA_OUT,tests=[];
const loc=(p,k)=>p.locator('.row[data-k="'+k+'"]:not(.grow)');
const control=(s,kind,value)=>s.locator('[data-rpo-action="'+kind+'"][data-value="'+value+'"]');
const segment=(s,i)=>s.locator("[data-rpo-segment='"+i+"']");
const pci=async p=>(await outputs(p))[1];
const state=(p,k)=>p.evaluate(k=>PostOcclusion.snapshot().find(x=>x.anchor.artery===k)??null,k);
const undo=p=>p.locator("#undo").click();
const fill=async(l,v)=>{await l.fill(String(v));await l.press("Tab")};
const ribbon=(p,k)=>p.locator('#stline .mb[data-seq="v-ta-'+k+'"]');
const info=(p,k)=>p.evaluate(k=>{
 const sr=$('.srow[data-k="'+k+'"]'),f=$(".ptat",sr),e=$(".tao",sr);
 return {grade:f.value,stale:f.dataset.rpoStale??null,uid:e.dataset.rpoTaUid,ix:EVL.find(z=>z.id==="ta-"+k)?.ix??null};
},k);
async function grade(p,k,g){
 await ribbon(p,k).click();await p.locator('#evpop [data-ptat="'+g+'"]').click();await p.keyboard.press("Escape");
}
async function phase(p,k,g="2"){
 await bg(p,k,"-");await sr(p,k).locator(".thr2").selectOption("большое");await grade(p,k,g);
}
async function source(s){
 await s.locator(".rpo-toggle").click();await control(s,"source","ta").click();
}
async function relocate(p,k,from,to){
 const r=loc(p,k),at=i=>r.locator("label:has(>.oc)").nth(i);
 a.equal(await r.locator(".oc").nth(from).isChecked(),true);
 await at(to).click(); // The real thirds selector is exclusive.
 const mask=await r.evaluate(e=>R0(e).oc);
 a.deepEqual(mask,[0,1,2].map(i=>i===to));
}
async function guarded(p){
 const current=await outputs(p);await p.evaluate(()=>setTab("out"));
 a(await p.locator('[data-c="o2"]').isDisabled());
 a.equal(await native(p,"o2"),"rpo-check");a.equal(await native(p,"o2","Cut"),"rpo-check");
 a.equal(await native(p,"o1"),current[0]);await p.evaluate(()=>setTab("in"));
}
for(const [k,name,g] of [["pm","ПМЖВ","2"],["ov","ОВ","2"],["ov","ОВ","1"]])tests.push(["P1-1-in-stent-"+k+"-TIMI-"+g,async p=>{
 await implant(p,k,{index:1});await lesion(p,{k,oc:[0],ostium:true,old:[1]});
 await loc(p,k).locator('label:has(>.ocs)').click();
 await phase(p,k,g);
 const s=sr(p,k),before=await outputs(p);
 await source(s);
 a.deepEqual(await outputs(p),before,"source-only must preserve legacy text");
 if(g==="1"){
  const b=s.locator(".rpo-ta-choice button");a.equal(await b.count(),1);
  // Before any finding is entered, a manual TIMI I source is already physical.
  a.match(await b.textContent(),/средней трети/);
  await b.click();
 }
 await fill(segment(s,2),83);
 const draft=await state(p,k),txt=await pci(p),ta="тромбаспирация из средней трети "+name;
 a.deepEqual(draft.anchor.occluded,[false,true,false]);
 a.equal(txt.split(ta).length-1,1,txt);
 a.doesNotMatch(txt,/тромбаспирация из проксимальной трети/);
 a.match(txt,new RegExp("TIMI "+(g==="1"?"I":"II")+"\\. "+name+" в дистальной трети стенозирована до 83%\\."));
 a.deepEqual(JSON.parse(draft.source.ref).slice(1),[k,[1]]);
 a.deepEqual((await info(p,k)).ix,[1]);
 const now=await outputs(p);a.deepEqual(now.filter((_,i)=>i!==1),before.filter((_,i)=>i!==1));
 await guarded(p);
 await s.locator('.rpo-draft [data-rpo-action="clear"]').click();a.deepEqual(await outputs(p),before);
 await undo(p);a.equal(await pci(p),txt);
 return {text:txt,ref:draft.source.ref,legacy:before[1]};
}]);
for(const [k,name] of [["pka","ПКА"],["ov","ОВ"]])tests.push(["P1-2-primary-grade-after-retarget-"+k,async p=>{
 await implant(p,k,{index:1});await lesion(p,{k,oc:[0]});await phase(p,k);
 const original=await info(p,k),s=sr(p,k);
 await relocate(p,k,0,1);
 a.equal(await state(p,k),null,"no RPO existed when location changed");
 await source(s);await fill(segment(s,2),81);
 const pending=await pci(p),unconfirmed=await info(p,k);
 a.doesNotMatch(pending,/до 81%/);
 a.equal(unconfirmed.grade,"2");a.equal(unconfirmed.stale,"2");a.notEqual(unconfirmed.uid,original.uid);
 a.equal((await state(p,k)).source.ref,null);
 a.match(await s.locator(".rpo-status").textContent(),/Подтвердите TIMI после тромбаспирации для текущей локализации/);
 await guarded(p);
 await grade(p,k,"2");
 const now=await pci(p),ref=(await state(p,k)).source.ref;
 a.match(now,new RegExp("TIMI II\\. "+name+" в дистальной трети стенозирована до 81%\\."));
 a.deepEqual(JSON.parse(ref).slice(1),[k,[1]]);
 a.equal((await info(p,k)).stale,null);
 await undo(p);
 a.equal(await pci(p),pending);a.equal((await state(p,k)).source.ref,null);
 a.equal((await info(p,k)).stale,"2");
 await grade(p,k,"");a.doesNotMatch(await pci(p),/до 81%/);
 await grade(p,k,"2");a.equal(await pci(p),now);
 return {pending,current:now,original,unconfirmed,ref};
}]);
tests.push(["P1-2-source-before-retarget-undo-no-silent-rebind",async p=>{
 const k="pm",s=sr(p,k);await implant(p,k);await lesion(p,{k,oc:[0]});await phase(p,k);
 await source(s);await fill(segment(s,1),87);
 const initial=await pci(p),first=(await state(p,k)).source.ref;
 a.match(initial,/до 87%/);
 await s.locator(".thr2").selectOption("умеренное");
 a.equal((await state(p,k)).source.ref,first);a.equal((await info(p,k)).stale,null);a.match(await pci(p),/до 87%/);
 const moderate=await pci(p);
 // One edit from P to C: restores both provenance and draft in a single Undo.
 await relocate(p,k,0,1);
 a.doesNotMatch(await pci(p),/до 87%/);a.equal((await state(p,k)).conflict,true);
 await undo(p);a.equal(await pci(p),moderate);a.equal((await state(p,k)).source.ref,first);
 await relocate(p,k,0,1);await relocate(p,k,1,0);
 a.doesNotMatch(await pci(p),/до 87%/);a.equal((await state(p,k)).source.ref,first);
 await grade(p,k,"2");a.doesNotMatch(await pci(p),/до 87%/);
 const chooser=s.locator(".rpo-ta-choice button");a.equal(await chooser.count(),1);await chooser.click();
 a.match(await pci(p),/до 87%/);a.notEqual((await state(p,k)).source.ref,first);
 return {text:await pci(p)};
}]);
tests.push(["P1-2-reconfirm-same-TIMI-before-draft-is-undoable",async p=>{
 const k="pka",s=sr(p,k);await implant(p,k,{index:1});await lesion(p,{k,oc:[0]});await phase(p,k);
 await relocate(p,k,0,1);
 const stale=await info(p,k);a.equal(stale.stale,"2");
 await grade(p,k,"2");a.equal((await info(p,k)).stale,null);
 await undo(p);a.deepEqual(await info(p,k),stale);a.equal(await state(p,k),null);
 await source(s);await fill(segment(s,2),81);a.doesNotMatch(await pci(p),/до 81%/);
 return {stale,text:await pci(p)};
}]);
(async()=>{
 a(file&&out);fs.mkdirSync(out,{recursive:true});
 const b=await browser(),selected=new RegExp(process.env.MATCH||".*"),passed=[],failed=[];
 try{
  for(const [name,fn] of tests){
   if(!selected.test(name))continue;
   const p=await fixture(b,file);
   try{passed.push({name,detail:await fn(p)});console.log("PASS",name)}
   catch(e){failed.push({name,error:String(e.stack||e)});console.error("FAIL",name,e.message);try{await p.screenshot({path:path.join(out,"FAIL-"+name+".png")})}catch{}}
   finally{await p.context().close()}
  }
 }finally{await b.close()}
 const bytes=fs.readFileSync(file),sha256=crypto.createHash("sha256").update(bytes).digest("hex");
 fs.writeFileSync(path.join(out,"result.json"),JSON.stringify({sha256,bytes:bytes.length,passed,failed,issues},null,2)+"\n");
 console.log("TOTAL",passed.length,failed.length,issues.js.length,issues.http.length,sha256);
 a.deepEqual(failed,[]);a.deepEqual(issues,{js:[],http:[]});
})().catch(e=>{console.error(e.message);process.exitCode=1});

