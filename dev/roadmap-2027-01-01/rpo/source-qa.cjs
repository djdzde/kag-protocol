const a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {browser,fixture,lesion,sr,bg,ta,implant,recan,bap,outputs,native,issues}=require("./fixture.cjs");
const {group}=require("../../roadmap-2026-12-28/01-wires/qa.cjs");
const file=process.env.KAG,out=process.env.QA_OUT,tests=[];
const test=(n,f)=>tests.push([n,f]),view=s=>s.locator(".rpo-panel");
const toggle=s=>s.locator(".rpo-toggle");
const flag=(s,kind,v)=>s.locator('[data-rpo-action="'+kind+'"][data-value="'+v+'"]');
const segment=(s,i)=>s.locator("[data-rpo-segment='"+i+"']");
const link=(s,i)=>s.locator("[data-rpo-link='"+i+"']");
const choose=s=>s.locator(".rpo-ta-choice button");
const notice=s=>s.locator(".rpo-status");
const clear=s=>s.locator(".rpo-draft [data-rpo-action=clear]").click();
const fill=async(l,v)=>{await l.fill(String(v));await l.press("Tab")};
const state=(p,k="pm")=>p.evaluate(k=>PostOcclusion.snapshot().find(x=>x.anchor.artery===k)??null,k);
const pci=async p=>(await outputs(p))[1];
const counts=p=>p.evaluate(()=>({events:SEM.ev.map(x=>[x.seq,x.t,x.k]),stents:SEM.st.length,ribbon:[...document.querySelectorAll("#stline .mb")].map(x=>x.dataset.seq)}));
const fail="После бужирования артерии баллонным катетером антеградный кровоток не получен.";
const micro="За зону окклюзии проведён микрокатетер, выполнено контрастирование дистального русла.";
const TA=/мануальная тромбаспирация/gi,impl="имплантирован";
const flow=/TIMI (?:I{1,3}|0)(?![I0])/g;
const n=(s,t)=>s.split(t).length-1;
function order(s,...items){
 let i=-1;
 for(const v of items){const j=s.indexOf(v,i+1);a(j>i,"Missing in order … "+v+" …\n"+s);i=j}
}
const noNewFacts=s=>a.doesNotMatch(s,/до (85|90|74|77)%|За зону окклюзии проведён микрокатетер/);
function parity(old,now){a.deepEqual(now.filter((_,i)=>i!==1),old.filter((_,i)=>i!==1));a.deepEqual(now[1].match(flow),old[1].match(flow))}
async function setup(p,k="pm",oc=[0],options={}){
 await lesion(p,{k,oc,...options});const card=options.noStent?null:await implant(p,k,{index:oc[0]});
 if(options.recan)await recan(p,k);
 await bg(p,k,"-");const s=sr(p,k);a(await toggle(s).isVisible());await toggle(s).click();
 return {s,card};
}
async function primary(p,k,grade){
 const s=sr(p,k);await s.locator(".thr2").selectOption("большое");
 // Use the ordinary event card's public control, not a draft/test TIMI field.
 await openEv(p,"ta-"+k);
 await p.locator('#evpop [data-ptat="'+grade+'"]').click();
 await p.keyboard.press("Escape");
}
async function openEv(p,id){
 const ribbon=p.locator('#stline .mb[data-seq="v-'+id+'"]');
 await ribbon.click();a(await p.locator("#evpop").isVisible());
}
async function del(p,id){await openEv(p,id);await p.locator("#evpop [data-evdel]").click()}
async function select(s,kind){await flag(s,"source",kind).click()}
async function shot(s,name){if(out)await view(s).screenshot({path:path.join(out,name+".png")})}
test("primary-TA-II-exact-and-copy",async p=>{
 const {s}=await setup(p);await primary(p,"pm","2");
 const old=await outputs(p),oldCounts=await counts(p);
 await select(s,"ta");a.equal(await p.evaluate(()=>PostOcclusion.pending()),false);
 await fill(segment(s,1),85);
 const now=await outputs(p),t=now[1];
 const text="Выполнена мануальная тромбаспирация из проксимальной трети ПМЖВ, получено большое количество тромботических масс. На ангиограмме антеградный кровоток TIMI II. ПМЖВ в средней трети стенозирована до 85%.";
 order(t,fail,text,impl);a.equal(n(t,text),1);a.equal(n(t,fail),1);
 parity(old,now);a.deepEqual(await counts(p),oldCounts);
 a.equal(await choose(s).count(),0);
 a.match((await state(p)).source.ref,/"p[0-9]+","pm",\[0\]/);
 a.match(await notice(s).textContent(),/Стенозы добавлены/);
 await shot(s,"RPO-3-primary-TA-II");
 a.equal(await native(p,"o2"),"rpo-check");a.equal(await native(p,"o2","Cut"),"rpo-check");
 a.equal(await native(p,"o1"),now[0]);
 return {text:t};
});
test("TA-linked-explicit-origin-and-origin-alone",async p=>{
 const {s}=await setup(p);await primary(p,"pm","3");await select(s,"ta");
 await fill(s.locator("[data-rpo-occluded]"),90);
 a.match(await pci(p),/TIMI III\. ПМЖВ в проксимальной трети стенозирована до 90%\./);
 await fill(segment(s,1),75);await link(s,0).locator("..").click();
 const t=await pci(p);
 a.match(t,/TIMI III\. ПМЖВ в проксимальной и средней трети на протяжении стенозирована с участками стеноза до 75-90%\./);
 a.equal(n(t,"до 75-90%"),1);
 await fill(s.locator("[data-rpo-occluded]"),"0");a.doesNotMatch(await pci(p),/90%/);a.match(await pci(p),/до 75%/);
 return {text:t};
});
test("standalone-TA-before-implicit-BG-order-kept",async p=>{
 const {s}=await setup(p);const id=await ta(p,"pm",2,1);const before=await outputs(p);
 order(before[1],"тромбаспирация",fail,impl);
 await select(s,"ta");await fill(segment(s,1),85);
 const t=await pci(p);
 order(t,"тромбаспирация","TIMI II. ПМЖВ в средней трети стенозирована до 85%.",fail,impl);
 a.equal(n(t,fail),1);a.equal((t.match(TA)||[]).length,1);
 a.equal(JSON.parse((await state(p)).source.ref)[0],id);parity(before,await outputs(p));
 return {text:t};
});
test("two-TAs-manual-point-and-stable-reorder",async p=>{
 const {s,card}=await setup(p);const id1=await ta(p,"pm",2,1),id2=await ta(p,"pm",3,2);
 await select(s,"ta");await fill(segment(s,1),85);
 noNewFacts(await pci(p));a.match(await notice(s).textContent(),/конкретную тромбаспирацию/i);
 a.equal(await choose(s).count(),2);await shot(s,"RPO-3-two-eligible-TAs");
 await choose(s).filter({hasText:"TIMI III"}).click();
 const before=await state(p),t=await pci(p);a.equal(JSON.parse(before.source.ref)[0],id2);
 order(t,"TIMI II. Выполнена повторная","TIMI III. ПМЖВ в средней трети стенозирована до 85%.",fail);
 const seq=await card.getAttribute("data-seq");
 await p.evaluate(({id,other})=>stMove(EVBY[id],EVBY[other],false),{id:id2,other:id1});
 const after=await pci(p);
 order(after,"TIMI III. ПМЖВ в средней трети стенозирована до 85%.","TIMI II.",fail);
 a.equal((await state(p)).source.ref,before.source.ref);
 await p.evaluate(({id,seq})=>stMove(EVBY[id],entBy(seq),true),{id:id2,seq});
 noNewFacts(await pci(p));a.match(await notice(s).textContent(),/больше не подходит/);
 a.equal(await p.evaluate(()=>PostOcclusion.pending()),true);
 await p.locator("#undo").click();a.equal(await pci(p),after);
 return {text:t,reordered:after};
});
test("delete-and-recreate-standalone-no-rebind",async p=>{
 const {s}=await setup(p);const id=await ta(p,"pm",2,1);await select(s,"ta");await fill(segment(s,1),85);
 const before=await state(p),t=await pci(p);a.match(t,/до 85%/);
 await del(p,id);noNewFacts(await pci(p));a.equal((await state(p)).source.ref,before.source.ref);
 await p.locator("#undo").click();a.equal(await pci(p),t);
 await del(p,id);const id2=await ta(p,"pm",2,1);a.notEqual(id,id2);
 noNewFacts(await pci(p));a.equal((await state(p)).source.ref,before.source.ref);
 a.equal(await choose(s).count(),1);await choose(s).first().click();
 a.equal(JSON.parse((await state(p)).source.ref)[0],id2);a.match(await pci(p),/до 85%/);
 return {text:t};
});
test("primary-deletion-and-undo-not-recycled",async p=>{
 const {s}=await setup(p);await primary(p,"pm","2");await select(s,"ta");await fill(segment(s,1),85);
 const before=(await state(p)).source.ref,t=await pci(p);a.match(t,/до 85%/);
 await del(p,"ta-pm");noNewFacts(await pci(p));
 await p.locator("#undo").click();a.equal(await pci(p),t);a.equal((await state(p)).source.ref,before);
 await del(p,"ta-pm");await primary(p,"pm","2");noNewFacts(await pci(p));
 a.equal((await state(p)).source.ref,before);
 await choose(s).first().click();a.notEqual((await state(p)).source.ref,before);a.match(await pci(p),/до 85%/);
 return {text:t};
});
for(const grade of ["","0","1"]){test("TA-grade-"+(grade||"blank"),async p=>{
 const {s}=await setup(p);await primary(p,"pm",grade);const before=await outputs(p);
 await select(s,"ta");await fill(segment(s,1),85);noNewFacts(await pci(p));
 a.equal((await state(p)).source.ref,null);a.equal(await choose(s).count(),grade==="1"?1:0);
 await p.evaluate(()=>setTab("out"));a.equal(await native(p,"o2"),"rpo-check");await p.evaluate(()=>setTab("in"));
 if(grade==="1"){
  await choose(s).first().click();
  a.equal((await state(p)).source.low,true);
  order(await pci(p),fail,"TIMI I. ПМЖВ в средней трети стенозирована до 85%.",impl);
 }else a.match(await notice(s).textContent(),/Нет подходящей/);
 parity(before,await outputs(p));return {text:await pci(p)};
})}
for(const pos of ["wire","bg"]){test("micro-after-"+pos,async p=>{
 const {s}=await setup(p);const old=await outputs(p),oldCounts=await counts(p);
 await select(s,"micro");a.equal(await flag(s,"position","bg").getAttribute("aria-pressed"),"true");
 a.equal(await flag(s,"position","ta").isVisible(),false);
 if(pos==="wire")await flag(s,"position","wire").click();
 await fill(segment(s,1),85);
 a(await segment(s,0).isDisabled());a(await link(s,0).isDisabled());
 const t=await pci(p),exact=micro+" На ангиограмме ПМЖВ в средней трети стенозирована до 85%.";
 if(pos==="wire")order(t,'проводник 0,014',exact,fail,impl);else order(t,fail,exact,impl);
 a.equal(n(t,micro),1);a.doesNotMatch(t,/через который|коллатерал/);
 parity(old,await outputs(p));a.deepEqual(await counts(p),oldCounts);
 if(pos==="bg")await shot(s,"RPO-3-micro-BG");
 return {text:t};
})}
test("micro-after-zero-TA-linked-distal",async p=>{
 const {s}=await setup(p);await primary(p,"pm","0");
 const old=await outputs(p),oldCounts=await counts(p);
 await select(s,"micro");await flag(s,"position","ta").click();
 await fill(segment(s,1),85);await fill(segment(s,2),70);await link(s,1).locator("..").click();
 const t=await pci(p);
 const exact=micro+" На ангиограмме ПМЖВ в средней и дистальной трети на протяжении стенозирована с участками стеноза до 70-85%.";
 order(t,fail,"антеградный кровоток не получен (TIMI 0).",exact,impl);
 a.equal(n(t,micro),1);a.equal((t.match(TA)||[]).length,1);
 parity(old,await outputs(p));a.deepEqual(await counts(p),oldCounts);
 await shot(s,"RPO-3-micro-after-TA0");
 return {text:t};
});
test("micro-two-TAs-and-deleted-anchor",async p=>{
 const {s}=await setup(p);const id1=await ta(p,"pm",0,1),id2=await ta(p,"pm","",2);
 await select(s,"micro");await flag(s,"position","ta").click();await fill(segment(s,1),85);
 noNewFacts(await pci(p));a.equal(await choose(s).count(),2);
 await choose(s).filter({hasText:"TIMI 0"}).click();
 const txt=await pci(p);order(txt,"TIMI 0).",micro,"повторная мануальная тромбаспирация",fail,impl);
 a.equal(JSON.parse((await state(p)).source.ref)[0],id1);
 await del(p,id1);noNewFacts(await pci(p));a.equal((await state(p)).source.position,"ta");
 a.match(await notice(s).textContent(),/больше не подходит/);
 await choose(s).first().click();a.equal(JSON.parse((await state(p)).source.ref)[0],id2);
 order(await pci(p),"тромбаспирация",micro,fail,impl);
 return {text:txt};
});
test("retargeted-TA-grade-requires-explicit-reconfirmation",async p=>{
 const {s}=await setup(p);const {s:ov}=await setup(p,"ov",[1]);const id=await ta(p,"pm",2,1);
 await select(s,"ta");await fill(segment(s,1),85);
 a.match(await pci(p),/ПМЖВ в средней трети стенозирована до 85%/);
 await openEv(p,id);await p.locator("#evpop .evks").selectOption("ov");
 await p.keyboard.press("Escape");noNewFacts(await pci(p));
 await select(ov,"ta");await fill(segment(ov,2),77);noNewFacts(await pci(p));
 a.match(await notice(ov).textContent(),/Нет подходящей/);
 await openEv(p,id);await p.locator('#evpop [data-nk=tat][data-nv="2"]').click();await p.keyboard.press("Escape");
 const t=await pci(p);a.match(t,/TIMI II\. ОВ в дистальной трети стенозирована до 77%\./);a.doesNotMatch(t,/до 85%/);
 await p.locator("#undo").click();noNewFacts(await pci(p));
 a.equal((await state(p,"ov")).percent[2],"77");
 return {text:t};
});
test("different-artery-TA-same-basin-cannot-anchor",async p=>{
 const {s}=await setup(p);await lesion(p,{k:"ov"});await implant(p,"ov");
 await ta(p,"ov",3,1);await select(s,"ta");await fill(segment(s,1),85);
 noNewFacts(await pci(p));a.match(await pci(p),/TIMI III/);
 a.equal(await choose(s).count(),0);a.equal((await state(p)).source.ref,null);
 a.match(await notice(s).textContent(),/Нет подходящей/);
 return {text:await pci(p)};
});
test("two-real-arterial-drafts-track-own-TA",async p=>{
 const {s}=await setup(p);const {s:ov}=await setup(p,"ov",[1]);
 await primary(p,"pm","2");await primary(p,"ov","3");
 await select(s,"ta");await fill(segment(s,1),85);
 await select(ov,"ta");await fill(segment(ov,2),77);
 const t=await pci(p);
 a.match(t,/TIMI II\. ПМЖВ в средней трети стенозирована до 85%\./);
 a.match(t,/TIMI III\. ОВ в дистальной трети стенозирована до 77%\./);
 a.equal((t.match(/После бужирования [^.]+? баллонным катетером антеградный кровоток не получен\./g)||[]).length,2);a.equal((t.match(TA)||[]).length,2);
 a.notEqual((await state(p)).source.ref,(await state(p,"ov")).source.ref);
 return {text:t};
});
test("protected-side-primary-without-side-stent",async p=>{
 a(await group(p,"pm","dv","prov"));
 await lesion(p,{k:"dv",oc:[0]});await bg(p,"dv","-");const s=sr(p,"dv");
 await toggle(s).click();await primary(p,"dv","2");await select(s,"ta");await fill(segment(s,1),85);
 const t=await pci(p),sideBg=fail.replace("артерии","ДВ");
 order(t,sideBg,"TIMI II. ДВ в средней трети стенозирована до 85%.",impl);
 a.equal(n(t,sideBg),1);a.equal((t.match(TA)||[]).length,1);
 a.equal((await counts(p)).stents,1);
 return {text:t};
});
test("legacy-TA-but-no-actual-BG-stays-pending",async p=>{
 const {s}=await setup(p,"pm",[0],{noStent:true,recan:true});await ta(p,"pm",2,1);
 const before=await outputs(p);
 a.doesNotMatch(before[1],/После бужирования/);
 await select(s,"ta");await fill(segment(s,1),85);
 a.deepEqual(await outputs(p),before);a.match(await notice(s).textContent(),/Нет подходящей/);
 a.equal(await native(p,"o2"),"rpo-check");
 return {text:before[1]};
});
test("dilation-no-scope-and-source-zero-guard",async p=>{
 const {s}=await setup(p);await bap(p,"pm");const old=await outputs(p);
 // RPO-3's pending-only dilation expectation still tests RPO-3 itself.
 // RPO-4 activates dilation and has its own focused source/chronology matrix;
 // the independent zero guard remains exactly the same.
 if(process.env.RPO_STAGE!=="4"){
  await select(s,"dilation");await fill(s.locator("[data-rpo-occluded]"),78);await fill(segment(s,1),85);
  a.deepEqual(await outputs(p),old);a.match(await notice(s).textContent(),/пока не включены/);
  await clear(s);
 }
 await select(s,"micro");await fill(segment(s,1),0);
 a.deepEqual(await outputs(p),old);a.equal(await native(p,"o2","Cut"),"rpo-check");
 return {text:old[1]};
});
test("PCI-clear-native-undo-and-reset",async p=>{
 const {s}=await setup(p);await primary(p,"pm","2");await select(s,"ta");await fill(segment(s,1),85);
 const t=await pci(p);a.match(t,/до 85%/);
 await p.evaluate(()=>clearPci());
 a.equal(await state(p),null);a.equal(await p.evaluate(()=>PostOcclusion.pending()),false);
 await p.locator("#undo").click();a.equal(await pci(p),t);
 a.equal(await native(p,"o2"),"rpo-check");
 await p.evaluate(()=>RESET());a.equal(await state(p),null);a.doesNotMatch(await pci(p),/до 85%/);
 return {text:t};
});
for(const [zoom,theme,width] of [[1,"light",1366],[1.25,"dark",1366],[1.5,"light",1050]]){
 test("geometry-TA-"+zoom+"-"+theme,async(p)=>{
  const {s}=await setup(p);await ta(p,"pm",2,1);await ta(p,"pm",3,2);
  await select(s,"ta");await fill(segment(s,1),85);
  const x=await view(s).evaluate(e=>{
   const a=e.closest(".acs").getBoundingClientRect(),r=e.getBoundingClientRect();
   const rects=[...e.querySelectorAll(".rpo-ta-choice button")].map(x=>x.getBoundingClientRect());
   return {left:r.left-a.left,right:a.right-r.right,buttons:rects.every(x=>x.width>0&&x.left>=r.left&&x.right<=r.right+1),viewport:r.right<=innerWidth+1};
  });
  a(x.left>5&&x.right>5&&x.buttons&&x.viewport,JSON.stringify(x));
  await shot(s,"RPO-3-geometry-"+zoom+"-"+theme);
  await choose(s).last().click();a.match(await pci(p),/до 85%/);
  const ref=(await state(p)).source.ref;await toggle(s).click();a.equal(await view(s).isVisible(),false);
  await toggle(s).click();a.equal((await state(p)).source.ref,ref);
  return x;
 },{zoom,theme,width});
 tests.at(-1)[2]={zoom,theme,width};
}
(async()=>{
 a(file&&out);fs.mkdirSync(out,{recursive:true});
 const b=await browser(),selected=new RegExp(process.env.MATCH||".*"),passed=[],failed=[];
 try{
  for(const [name,fn,opts] of tests){
   if(!selected.test(name))continue;
   const p=await fixture(b,file,opts);
   try{const detail=await fn(p);passed.push({name,detail});console.log("PASS",name)}
   catch(e){failed.push({name,error:String(e.stack||e)});console.error("FAIL",name,e.message);try{await p.screenshot({path:path.join(out,"FAIL-"+name+".png")})}catch{}}
   finally{await p.context().close()}
  }
 }finally{await b.close()}
 const bytes=fs.readFileSync(file),sha256=crypto.createHash("sha256").update(bytes).digest("hex");
 fs.writeFileSync(path.join(out,"result.json"),JSON.stringify({sha256,bytes:bytes.length,passed,failed,issues},null,2)+"\n");
 console.log("TOTAL",passed.length,failed.length,issues.js.length,issues.http.length,sha256);
 a.deepEqual(failed,[]);a.deepEqual(issues,{js:[],http:[]});
})().catch(e=>{console.error(e);process.exitCode=1});
