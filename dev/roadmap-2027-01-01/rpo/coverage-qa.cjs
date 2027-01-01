const a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {browser,fixture,lesion,sr,bg,ta,implant,bap,outputs,native,issues}=require("./fixture.cjs");
const {group,shown}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const file=process.env.KAG,out=process.env.QA_OUT,tests=[];
const baseline=process.env.COVERAGE_BASE==="1";const baseEvidence=process.env.COVERAGE_BASE_RESULTS?new Map(JSON.parse(fs.readFileSync(process.env.COVERAGE_BASE_RESULTS)).passed.map(x=>[x.name,x.detail])):new Map();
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
const art=(p,k)=>p.locator('.row[data-k="'+k+'"]:not(.grow)');
async function reset(p,k){const b=p.locator("#rst");await b.click();a.match(await b.textContent(),/Точно сбросить/);await b.click();a.equal(await state(p,k),null);a.equal(await p.evaluate(()=>PostOcclusion.snapshot().length),0)}
async function selectSite(d,ix){for(let i=0;i<3;i++){const c=d.locator(".es").nth(i);if(await c.isChecked()!==ix.includes(i))await d.locator("label:has(>.es)").nth(i).click()}a.deepEqual(await d.locator(".es").evaluateAll(xs=>xs.flatMap((e,i)=>e.checked?[i]:[])),ix)}
async function ordinary(p,k,ix,{pairs=[["20","12"]],bare=false}={}){const d=await implant(p,k,{pairs});await selectSite(d,ix);if(bare&&await d.locator(".eb").inputValue())await fill(d.locator(".eb"),"");return d}
async function standalone(p,k,ix,{cut=false,dia="25",pressure="12"}={}){const d=await bap(p,k);await selectSite(d,ix);if(cut)await d.locator("label:has(>.bap-cut)").click();await fill(d.locator(".eb"),dia);await fill(d.locator(".eq"),pressure);return d}
async function acute(p,k="pm",mode="+",percent=90){await lesion(p,{k,oc:[0]});await bg(p,k,mode,mode==="+"?percent:undefined);await p.evaluate(()=>setTab("in"));return sr(p,k)}
async function chooseSource(s,kind,index=0){await source(s,kind);const c=kind==="ta"?chooseTA(s):kind==="dilation"?chooseBK(s):null;if(c&&await c.count())await c.nth(index).click()}
const preList=t=>[...t.matchAll(/(?:Баллонным катетером \(БК\)|Двумя БК|Двумя баллонными катетерами \(БК\)|(?:Режущим )?(?:баллонным катетером \(БК\)|БК)) (?:(?:атм\.(?=\)))|[^.])*?выполнена (?:предилатация|баллонная ангиопластика) [^.]+\./g)].map(x=>({text:x[0],start:x.index,end:x.index+x[0].length}));
const count=(t,x)=>t.split(x).length-1;
const genTarget=x=>x.text.replace(/^.*?выполнена (?:предилатация|баллонная ангиопластика) /,"").replace(/ давлением .*$/,".");
const bgGood="После бужирования артерии баллонным катетером получен антеградный кровоток.";
const p90="На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%.";
const linked90="На ангиограмме ПМЖВ в проксимальной и средней трети на протяжении стенозирована с участком стеноза до 90%.";
const obsCD="На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%, в средней трети – до 75%, в дистальной трети – до 60%.";
const allEvents=p=>p.evaluate(()=>({les:JSON.stringify(SEM.les),events:SEM.ev.map(x=>[x.seq,x.t,x.k]),physical:SEM.st.map(e=>[e.sq,e.k]),ribbon:[...document.querySelectorAll("#stline .mb")].map(x=>x.dataset.seq)}));
async function sameClinical(p,old,rendered,events,imaging=false){stableClinicalExceptObservation(old,rendered);const now=await allEvents(p);if(imaging){a.deepEqual({...now,ribbon:now.ribbon.slice().sort()},{...events,ribbon:events.ribbon.slice().sort()})}else a.deepEqual(now,events)}
function exactNoRpo(name,old){const e=baseEvidence.get(name);if(e)a.deepEqual(old,e.old,"no-RPO exact accepted SHA baseline")}
function onePhase(t,x){a.equal(count(t,x),1,t)}
function targetAt(t,index,regex){const b=preList(t);a(b[index],t);a.match(b[index].text,regex);return b[index]}
function noTarget(t,regex){for(const x of preList(t))a.doesNotMatch(x.text,regex)}
function oldToNewTarget(old,regex,expect){const b=preList(old);a.equal(b.length,1,old);a.match(b[0].text,regex);return b[0].text.replace(/(выполнена (?:предилатация|баллонная ангиопластика) ).*?( давлением .*?\.)$/,"$1"+expect+"$2")}
async function compareGuard(p){await p.evaluate(()=>setTab("out"));const v=p.locator("#o2"),text=await v.inputValue();await v.fill(text+"\nСинтетическая ручная запись.");await v.press("Tab");await p.evaluate(()=>setTab("in"));await p.locator(".ent:not(.bap) .ez").first().fill("3528");await p.locator(".ent:not(.bap) .ez").first().press("Tab");await p.evaluate(()=>setTab("out"));await p.locator("#manual-text-show").click();const edit=p.locator('#manual-text-compare [data-manual-text-field="o2"]');await edit.waitFor();for(const kind of ["old","new","cross"]){const q=await p.context().newPage();try{await q.goto("data:text/html,<textarea aria-label='buffer'></textarea>");const b=q.getByRole("textbox");await b.fill("rpo-cross-check");await b.selectText();await q.keyboard.press("Control+c");await p.bringToFront();await edit.evaluate((root,kind)=>{const a=$(".manual-text-old",root),b=$(".manual-text-new",root),r=document.createRange(),s=getSelection();s.removeAllRanges();if(kind==="cross"){r.setStart(a,0);r.setEnd(b,b.childNodes.length)}else r.selectNodeContents(kind==="old"?a:b);s.addRange(r);if(!s.toString())throw Error("no selected text")},kind);await p.keyboard.press("Control+c");await q.bringToFront();await b.fill("");await b.focus();await q.keyboard.press("Control+v");a.equal(await b.inputValue(),"rpo-cross-check")}finally{await q.close();await p.bringToFront()}}await p.locator("#manual-text-update").click();await p.locator("#manual-text-review").waitFor({state:"hidden"});await p.evaluate(()=>setTab("in"));}
// §6.Г: all four physical target intersections, exact whole-text change
// solely in the observation and the actual later predilation phrase.
for(const [key,ix,expected] of [["P",[0],"стеноза проксимальной трети ПМЖВ"],["C",[1],"стеноза средней трети ПМЖВ"],["PC",[0,1],"стеноза проксимальной и средней трети ПМЖВ"],["D",[2],"в дистальной трети ПМЖВ"]])test("BG+-linked-P90-actual-BK-"+key,async p=>{
 await lesion(p,{k:"pm",oc:[0]});await ordinary(p,"pm",ix);await bg(p,"pm","+",90);await p.evaluate(()=>setTab("in"));const s=sr(p,"pm"),old=await outputs(p),events=await allEvents(p);exactNoRpo("BG+-linked-P90-actual-BK-"+key,old);
 await open(s);a.deepEqual(await outputs(p),old);await link(s,0).locator("..").click();const rendered=await outputs(p),t=rendered[1],pre=preList(t);onePhase(t,linked90);onePhase(t,bgGood);await sameClinical(p,old,rendered,events);a.equal(pre.length,1,t);
 if(!baseline){a(pre[0].text.includes("выполнена предилатация "+expected),t);const oldPre=preList(old[1])[0].text;const exp=old[1].replace(p90,linked90).replace(oldPre,oldToNewTarget(old[1],/предилатация/,expected));a.equal(t,exp,"whole PCI difference only observation and actual BK target");await guard(p);await exactClear(p,s,old,rendered);await reset(p,"pm")}
 return {old,rendered,events,pre:pre.map(x=>x.text),actual:ix,expected};
});
test("BG+-distinct-C75-D60-actual-BAP-C-and-stent-D",async p=>{
 await lesion(p,{k:"pm",oc:[0]});const b=await standalone(p,"pm",[1],{dia:"25",pressure:"12"});await ordinary(p,"pm",[2],{pairs:[["30","16"]]});await bg(p,"pm","+",90);await p.evaluate(()=>setTab("in"));const s=sr(p,"pm"),old=await outputs(p),events=await allEvents(p);exactNoRpo("BG+-distinct-C75-D60-actual-BAP-C-and-stent-D",old);
 await open(s);await fill(segment(s,1),75);await fill(segment(s,2),60);const rendered=await outputs(p),t=rendered[1];onePhase(t,obsCD);await sameClinical(p,old,rendered,events);const pre=preList(t);a.equal(pre.length,2,t);
 if(!baseline){targetAt(t,0,/баллонная ангиопластика средней трети ПМЖВ/);a.equal(pre[0].text,preList(old[1])[0].text,"native BAP named actual location unchanged");targetAt(t,1,/предилатация стеноза дистальной трети ПМЖВ/);a.doesNotMatch(pre[0].text,/дистальной|проксимальной/);a.doesNotMatch(pre[1].text,/средней|проксимальной/);order(t,obsCD,"баллонная ангиопластика","предилатация","имплантирован");await guard(p);await exactClear(p,s,old,rendered);await reset(p,"pm")}
 return {old,rendered,events,pre:pre.map(x=>x.text),bap:await b.getAttribute("data-seq").catch(()=>null)};
});
// Actual pre-imaging ordering uses the covered site and already-known RPO,
// never another distal finding or initial occlusion outside the BK coverage.
for(const mode of ["ivus","oct"])test("BG+-"+mode+"-C85-90-95-D95-outside-coverage",async p=>{
 await lesion(p,{k:"pm",oc:[0]});await ordinary(p,"pm",[1]);await bg(p,"pm","+",90);await p.locator("label:has(>#"+mode+")").click();await p.evaluate(()=>setTab("in"));const s=sr(p,"pm"),old=await outputs(p),events=await allEvents(p);exactNoRpo("BG+-"+mode+"-C85-90-95-D95-outside-coverage",old);await open(s);await fill(segment(s,1),85);await fill(segment(s,2),95);
 const res={},sequences={},iv=mode==="ivus"?"Выполнено внутрисосудистое":"Выполнена оптическая";
 for(const val of [85,90,95,"85-90","90-95"]){await fill(segment(s,1),val);const after=val===90||val===95||val==="85-90";const now=await outputs(p),t=now[1];res[val]=now;await sameClinical(p,old,now,events,true);sequences[val]=await p.evaluate(()=>stBlocks().map(x=>x.iv?"iv":x.pd?"pd":x.id));a(t.includes(iv)&&t.includes("предилатация"),t);if(!baseline){targetAt(t,0,/предилатация стеноза средней трети ПМЖВ/);a.equal(t.indexOf("предилатация")<t.indexOf(iv),after,t);a(sequences[val].includes("iv")&&sequences[val].includes("pd"),JSON.stringify(sequences[val]));a.equal(sequences[val].indexOf("pd")<sequences[val].indexOf("iv"),after,JSON.stringify(sequences[val]));a.doesNotMatch(preList(t)[0].text,/дистальной|проксимальной/);}}
 if(!baseline){await guard(p);await undo(p);a.deepEqual(await outputs(p),res["85-90"]);await fill(segment(s,1),"90-95");a.deepEqual(await outputs(p),res["90-95"]);await exactClear(p,s,old,res["90-95"]);await reset(p,"pm")}
 return {old,rendered:res["90-95"],res,events,sequences,order:Object.fromEntries(Object.entries(res).map(([v,x])=>[v,x[1].indexOf("предилатация")<x[1].indexOf(iv)]))};
});
// RPO-4 source identity is unchanged. The actual first application's target
// is not retroactively altered; only physically later preparation sees RPO.
for(const pressure of ["12","14"])test("BG--BK1-source-PC-BK2-"+(pressure==="12"?"identical":"different-pressure"),async p=>{
 await lesion(p,{k:"pm",oc:[0]});const d=await ordinary(p,"pm",[0,1],{pairs:[["20","12"],["20",pressure]]});await bg(p,"pm","-");if(pressure==="14")await p.locator("label:has(>#ivus)").click();await p.evaluate(()=>setTab("in"));const s=sr(p,"pm"),old=await outputs(p),events=await allEvents(p);
 await source(s,"dilation");a.deepEqual(await outputs(p),old);await fill(s.locator("[data-rpo-occluded]"),90);await fill(segment(s,1),pressure==="14"?95:85);await link(s,0).locator("..").click();const opts=chooseBK(s);a.equal(await opts.count(),2);const labels=await opts.allTextContents();a.match(labels[0],/1-й БК/);a.match(labels[1],/2-й БК/);await opts.first().click();
 const rendered=await outputs(p),t=rendered[1],plan=await state(p),pre=preList(t),observed="На ангиограмме ПМЖВ в проксимальной и средней трети на протяжении стенозирована с участками стеноза до "+(pressure==="14"?"90-95":"85-90")+"%.";a(plan.source.ref);onePhase(t,observed);a.equal(pre.length,2,t);a(pre[0].end<t.indexOf(observed)&&t.indexOf(observed)<pre[1].start,t);a.match(pre[0].text,/2,0 мм/);a.match(pre[0].text,/зоны окклюзии проксимальной трети ПМЖВ/);a.doesNotMatch(pre[0].text,/средней|стеноза /);a.match(pre[1].text,new RegExp(pressure+" атм"));await sameClinical(p,old,rendered,events);
 if(!baseline){a.match(pre[1].text,/предилатация стеноза проксимальной и средней трети ПМЖВ/);if(pressure==="14"){const iv="Выполнено внутрисосудистое";a(old[1].indexOf(iv)>=0&&old[1].indexOf(iv)<old[1].indexOf("предилатация"),old[1]);a(t.indexOf(iv)>=0&&t.indexOf(iv)<pre[0].start,t);a.equal(count(t,iv),1);}await guard(p);await exactClear(p,s,old,rendered);await reset(p,"pm")}
 return {old,rendered,events,labels,ref:plan.source.ref,pre:pre.map(x=>x.text)};
});
test("BG--source-BAP-P-following-BAP-C-and-bare-stent-D-delete-undo-pending",async p=>{
 await lesion(p,{k:"pm",oc:[0]});const first=await standalone(p,"pm",[0],{cut:true,dia:"20"}),sid=await first.getAttribute("data-seq");await standalone(p,"pm",[1],{dia:"25",pressure:"14"});await ordinary(p,"pm",[2],{bare:true});await bg(p,"pm","-");await p.evaluate(()=>setTab("in"));const s=sr(p,"pm"),old=await outputs(p),events=await allEvents(p);
 await chooseSource(s,"dilation");await fill(segment(s,1),85);await fill(segment(s,2),60);const rendered=await outputs(p),t=rendered[1],plan=await state(p),pre=preList(t),obs="На ангиограмме ПМЖВ в средней трети стенозирована до 85%, в дистальной трети – до 60%.";
 a(plan.source.ref);onePhase(t,obs);a.equal(pre.length,2,t);a(pre[0].end<t.indexOf(obs)&&t.indexOf(obs)<pre[1].start,t);a.match(pre[0].text,/Режущим .*баллонная ангиопластика проксимальной трети ПМЖВ/);a.doesNotMatch(pre[0].text,/средней|дистальной|стеноза /);a.doesNotMatch(t,/до 90%/);await sameClinical(p,old,rendered,events);
 if(!baseline){a.match(pre[1].text,/баллонная ангиопластика средней трети ПМЖВ/);a.equal(pre[1].text,preList(old[1])[1].text,"later BAP standard name/location unchanged");a.match(t,/имплантирован в дистальной трети ПМЖВ/);await guard(p);
  await p.locator('.ent[data-seq="'+sid+'"]').locator('[data-del]').click();const pending=await outputs(p);a.doesNotMatch(pending[1],/до 85%|до 60%/);noTarget(pending[1],/стеноза (?:средней|дистальной) трети ПМЖВ/);a.equal((await state(p)).source.ref,plan.source.ref);await guard(p);await undo(p);a.deepEqual(await outputs(p),rendered);await exactClear(p,s,old,rendered);await reset(p,"pm");return {old,rendered,pending,events,ref:plan.source.ref};}
 return {old,rendered,events,ref:plan.source.ref,pre:pre.map(x=>x.text)};
});
test("BG--TA-II-two-distal-sites-independent-other-artery",async p=>{
 await lesion(p,{k:"pm",oc:[0]});await ordinary(p,"pm",[1,2],{pairs:[["20","12"]]});await bg(p,"pm","-");await primary(p,"pm","2");
 await p.evaluate(()=>{const q=row("ov");$$(".v",q)[1].value="80";upd()});await ordinary(p,"ov",[1],{pairs:[["30","16"]]});await p.evaluate(()=>setTab("in"));const s=sr(p,"pm"),old=await outputs(p),events=await allEvents(p);
 await chooseSource(s,"ta");await fill(segment(s,1),75);await fill(segment(s,2),60);const rendered=await outputs(p),t=rendered[1],obs="ПМЖВ в средней трети стенозирована до 75%, в дистальной трети – до 60%.";onePhase(t,obs);a.equal((t.match(/После бужирования (?:артерии|ПМЖВ) баллонным катетером антеградный кровоток не получен\./g)||[]).length,1);a.equal((t.match(/мануальная тромбаспирация/g)||[]).length,1);a(t.indexOf("TIMI II")<t.indexOf(obs),t);a.doesNotMatch(t,/до 90%/);await sameClinical(p,old,rendered,events);
 if(!baseline){const pre=preList(t);a(pre.some(x=>/предилатация стенозов средней и дистальной трети ПМЖВ/.test(x.text)&&x.start>t.indexOf(obs)),t);a(pre.some(x=>/предилатация стеноза средней трети ОВ/.test(x.text)),t);a.equal(pre.filter(x=>/стеноза средней трети ОВ/.test(x.text)).length,1,t);await guard(p);await exactClear(p,s,old,rendered);await reset(p,"pm")}
 return {old,rendered,events,pre:preList(t).map(x=>x.text)};
});
async function anomaly(p,k){await p.locator("#kag-anomaly-toggle").click();const ed=p.locator("#kag-anomaly-editor");await ed.locator('[name="artery"]').selectOption(k);await ed.locator('[name="origin"]').selectOption("right-sinus");await ed.locator('[name="ostium"]').selectOption("separate");await ed.locator('[type="submit"]').click();await ed.waitFor({state:"hidden"})}
for(const [k,pos] of [["pm","wire"],["ov","ta"]])test("BG--micro-"+pos+"-"+k+"-only-later-physical-C",async p=>{
 await lesion(p,{k,oc:[0]});await ordinary(p,k,[1]);await bg(p,k,"-");if(pos==="ta")await primary(p,k,"0");await p.evaluate(()=>setTab("in"));const s=sr(p,k),old=await outputs(p),events=await allEvents(p);
 await source(s,"micro");await flag(s,"position",pos).click();if(pos==="ta"&&await chooseTA(s).count())await chooseTA(s).first().click();a(await s.locator("[data-rpo-occluded]").isDisabled());a(await link(s,0).isDisabled());await fill(segment(s,1),85);await fill(segment(s,2),"0");const rendered=await outputs(p),t=rendered[1],obs="На ангиограмме "+names[k]+" в средней трети стенозирована до 85%.";
 onePhase(t,micro);onePhase(t,obs);a.doesNotMatch(t,/до 90%|до 0%|коллатерал/);await sameClinical(p,old,rendered,events);
 if(pos==="wire")order(t,"проводник",micro,obs,fail,"имплантирован");else order(t,fail,"TIMI 0",micro,obs,"имплантирован");
 if(!baseline){const pre=preList(t);a.equal(pre.length,1,t);a.match(pre[0].text,new RegExp("предилатация стеноза средней трети "+names[k]));a(pre[0].start>t.indexOf(obs),t);a.doesNotMatch(pre[0].text,/дистальной|проксимальной/);await guard(p);
  if(k==="ov"){await anomaly(p,k);const changed=await outputs(p);a.doesNotMatch(changed[1],/до 85%/);noTarget(changed[1],/стеноза средней трети ОВ/);a((await state(p,k)).conflict);await guard(p);await undo(p);a.deepEqual(await outputs(p),rendered);await compareGuard(p);await reset(p,k);return {old,rendered,changed,events};}
  await exactClear(p,s,old,rendered);await reset(p,k);
 }
 return {old,rendered,events,pre:preList(t).map(x=>x.text)};
});

// A restored but unobserved lesion must not alter later procedural text.
// A selected cap without a valid actual TA remains pending, no hidden origin.
test("BG--no-source-or-TA0-pending-does-not-inform-BK",async p=>{
 await lesion(p,{k:"pm",oc:[0]});await ordinary(p,"pm",[1]);await bg(p,"pm","-");await primary(p,"pm","0");await p.evaluate(()=>setTab("in"));const s=sr(p,"pm"),old=await outputs(p),events=await allEvents(p);
 await open(s);await fill(segment(s,1),85);a.deepEqual(await outputs(p),old);await source(s,"ta");const render=await outputs(p);a.deepEqual(render,old);a.equal(await chooseTA(s).count(),0);a.doesNotMatch(render[1],/до 85%|до 90%/);await sameClinical(p,old,render,events);
 if(!baseline){await guard(p);await clear(s);a.deepEqual(await outputs(p),old);await undo(p);a.deepEqual(await outputs(p),old);await reset(p,"pm")}
 return {old,rendered:render,events};
});
test("BG+-discovered-old-C75-later-compatible-stent-restenosis",async p=>{
 await lesion(p,{k:"pm",oc:[0]});await ordinary(p,"pm",[1]);await bg(p,"pm","+",90);await p.evaluate(()=>setTab("in"));const s=sr(p,"pm"),old=await outputs(p),events=await allEvents(p);
 await open(s);await detail(s,"old");await flag(s,"old",1).click();await fill(s.locator('[data-rpo-restenosis="1"]'),75);const rendered=await outputs(p),t=rendered[1];onePhase(t,"рестенозом до 75%");await sameClinical(p,old,rendered,events);
 if(!baseline){const pre=preList(t);a.equal(pre.length,1,t);a.match(pre[0].text,/предилатация рестеноза в стенте средней трети ПМЖВ/);a.match(t,/имплантирован[^.]*в ранее установленный стент/);await guard(p);await exactClear(p,s,old,rendered);await reset(p,"pm")}
 return {old,rendered,events,pre:preList(t).map(x=>x.text)};
});
// Actual protected side does not become a target of the main-only BK. A
// real subsequent standalone side BAP retains native standard location.
test("BG+-Provisional-protected-side-actual-BAP-C",async p=>{
 const card=await group(p,{k:"pm",side:"dv",tech:"prov",first:"20",p1:"12"});await shown(p,card);
 await lesion(p,{k:"dv",oc:[0]});await bg(p,"dv","+",88);await primary(p,"dv","2");await standalone(p,"dv",[1],{dia:"25",pressure:"14"});await p.evaluate(()=>setTab("in"));const s=sr(p,"dv"),old=await outputs(p),events=await allEvents(p),stents=await counts(p);
 await open(s);await fill(segment(s,1),76);const rendered=await outputs(p),t=rendered[1],obs="ДВ в проксимальной трети стенозирована до 88%, в средней трети – до 76%.";onePhase(t,obs);a.equal((t.match(/После бужирования/g)||[]).length,1);a.equal((t.match(/мануальная тромбаспирация/g)||[]).length,1);await sameClinical(p,old,rendered,events);a.deepEqual(await counts(p),stents);
 if(!baseline){const pre=preList(t);a(pre.some(x=>/баллонная ангиопластика средней трети ДВ/.test(x.text)),t);a(pre.filter(x=>/предилатация/.test(x.text)).every(x=>!/стеноза средней трети ДВ/.test(x.text)),t);a(pre.find(x=>/баллонная ангиопластика/.test(x.text)).start>t.indexOf(obs),t);a.equal(pre.find(x=>/баллонная ангиопластика/.test(x.text)).text,preList(old[1]).find(x=>/баллонная ангиопластика/.test(x.text)).text);await guard(p);await exactClear(p,s,old,rendered);await reset(p,"dv")}
 return {old,rendered,events,pre:preList(t).map(x=>x.text),stents};
});
function phaseSentences(t){return (t.match(/[^.]*?(?:выполнена «киссинг»-дилатация|выполнена проксимальная оптимизация|выполнена оптимизация|выполнено сминание|дилатация ячейки|рекроссинг[^.]*?)[^.]*\./g)||[]).map(x=>x.trim().replace(/Баллонным катетером \(БК\)/g,"БК"))}
// Real saved inverted T case with both post balloons populated; compare all
// unaffected 16C phase sentences and their actual implantation→optimization→K→POT order.
test("BG+-inverted-TAP-physical-PM-C-16C-final-phases",async p=>{
 const milestones={},copyChecks={};const copyCheck=async name=>{const six=await outputs(p);await p.evaluate(()=>setTab("out"));const states=await p.evaluate(()=>["o1","o2","o3"].map(id=>({id,button:!!document.querySelector(`[data-c="${id}"]`)?.disabled,reason:ClinicalExport.reason(id,{native:true})})));for(const c of states){c.native=await native(p,c.id);a.equal(c.native,c.reason?"rpo-check":six[Number(c.id.slice(1))-1],`${name} ${c.id} native copy vs actual reason`)}copyChecks[name]={six,states};console.log("INVERTED-COPY",name,JSON.stringify(states.map(({id,button,reason,native})=>({id,button,reason,bytes:native.length}))));await p.evaluate(()=>setTab("in"))};const mark=async name=>{milestones[name]=await p.evaluate(()=>({GENFB:window.GENFB||0,ERRN:window.ERRN||0,ERRS:[...(window.ERRS||[])]}));console.log("INVERTED-MILESTONE",name,JSON.stringify(milestones[name]))};await mark("initial");
 const card=await group(p,{k:"pm",side:"dv",tech:"T",inv:true,first:"20",p1:"12"});await shown(p,card);await mark("group-created");await copyCheck("ordinary-inverse-no-rpo");await lesion(p,{k:"pm",oc:[0]});await bg(p,"pm","+",90);await p.evaluate(()=>setTab("in"));await mark("bg-plus");
 const ents=p.locator('.srow[data-k="pm"] .ent:not(.bap)');a.equal(await ents.count(),2,"Actual inverted group has both physical cards in PM: transition main PM→DV and second PM");const ent=ents.first(),other=ents.last();
 const actual=await p.evaluate(()=>$$('.ent:not(.bap)').map(e=>({k:e.closest('.srow').dataset.k,seq:e.dataset.seq,es:$$('.es',e).flatMap((f,i)=>f.checked?[i]:[]),egb:$$('.egb',e).flatMap((f,i)=>f.checked?[i]:[]),transition:$('.etx',e)?.checked??false,branch:$('.ext',e)?.value??null})));
 for(const [e,d] of [[ent,"35"],[other,"275"]]){const pane=e.locator('.bpost');await pane.waitFor({state:"visible"});await fill(pane.locator(".bpst-edb"),d);await fill(pane.locator(".bpst-edp"),18)}await mark("post-balloons");await copyCheck("acute-post-balloons-no-rpo");
 const s=sr(p,"pm"),old=await outputs(p),events=await allEvents(p);await open(s);await link(s,0).locator("..").click();const rendered=await outputs(p),t=rendered[1];await mark("active-rpo");await copyCheck("active-rpo");onePhase(t,linked90);await sameClinical(p,old,rendered,events);a(phaseSentences(t).some(x=>/выполнена оптимизация/.test(x)),t);
 if(!baseline){const pre=preList(t);a(pre.some(x=>/предилатация стенозов средней трети ПМЖВ и проксимальной трети ДВ/.test(x.text)),JSON.stringify(actual)+"\n"+t);a.deepEqual(phaseSentences(t),phaseSentences(old[1]));const phases=phaseSentences(t);if(phases.some(x=>/выполнена оптимизация/.test(x))){const opt=phases.find(x=>/выполнена оптимизация/.test(x));a(t.lastIndexOf("имплантирован")<t.indexOf(opt),t);const k=phases.findLast(x=>/киссинг/.test(x)),pot=phases.find(x=>/проксимальная оптимизация/.test(x));if(k)a(t.indexOf(opt)<t.indexOf(k));if(k&&pot)a(t.indexOf(k)<t.indexOf(pot))}}await guard(p);await mark("guard");await exactClear(p,s,old,rendered);await mark("clear-undo");await reset(p,"pm");await mark("reset");
 return {old,rendered,events,actual,milestones,copyChecks,phases:phaseSentences(t),pre:preList(t).map(x=>x.text)};
});
// One matched actual case with a literal OwnText note on the same clinical
// episode. The note can describe the finding, but only structured RPO can
// change later generated BK target semantics. This is a demonstration only.
test("matched-BG+-C75-RPO-vs-own-text-subsequent-BK",async p=>{
 const seed=async q=>{await lesion(q,{k:"pm",oc:[0]});await ordinary(q,"pm",[1]);await bg(q,"pm","+",90);await q.evaluate(()=>setTab("in"));return sr(q,"pm")};
 const s=await seed(p),old=await outputs(p),events=await allEvents(p);await open(s);await fill(segment(s,1),75);const structured=await outputs(p);onePhase(structured[1],"На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%, в средней трети – до 75%.");await sameClinical(p,old,structured,events);
 const q=await fixture(p.context().browser(),file);try{await seed(q);a.deepEqual(await outputs(q),old);await q.evaluate(()=>setTab("out"));await q.locator('[data-own-add=o2]').click();const dialog=q.locator('.own-note-dialog');const note="ПМЖВ в средней трети стенозирована до 75%.";await dialog.locator("textarea").fill(note);await dialog.getByRole("button",{name:"Разместить"}).click();const c=q.locator('[data-own-content=o2]');await c.waitFor();const at=old[1].indexOf(p90)+p90.length;a(at>=p90.length);const xy=await c.evaluate((content,at)=>{const span=[...content.querySelectorAll(".own-source")].find(e=>!e.hasAttribute("data-own-numeric")&&+e.dataset.ownBase<=at-1&&+e.dataset.ownBase+e.textContent.length>=at);if(!span)throw Error("native observation sentence boundary not found");span.scrollIntoView({block:"center"});const n=span.firstChild,r=document.createRange(),offset=at-1-+span.dataset.ownBase;r.setStart(n,offset);r.setEnd(n,offset+1);const b=r.getBoundingClientRect();return [Math.max(b.left+.2,b.right-.15),b.top+b.height/2]},at);await q.mouse.click(...xy);await q.waitForFunction(()=>OwnText.list('o2').some(x=>x.status==='placed'));const anchor=await q.evaluate(()=>OwnText.list('o2')[0]);a(anchor.offset>=at-1&&anchor.offset<=old[1].indexOf("Баллонным катетером (БК)"),JSON.stringify(anchor));const manual=await q.evaluate(()=>OwnText.copyValue('o2'));a(manual.includes(note));a.deepEqual(await outputs(q),old,"literal note never edits actual structured generated outputs");a.equal(await native(q,"o2"),manual);a.match(manual,/предилатация в средней трети ПМЖВ/);
  if(!baseline){a.match(structured[1],/предилатация стеноза средней трети ПМЖВ/);await guard(p);await exactClear(p,s,old,structured);await reset(p,"pm")}
  return {old,rendered:structured,manual,note,anchor,events};
 }finally{await q.context().close()}
});

// Real ostial start with a C-selected implant covers the actual P-C path.
// P90 is the severe actual covered coordinate; C85 does not hide it.
test("BG+-explicit-ostial-C-route-P90-C85-imaging",async p=>{
 await lesion(p,{k:"pm",oc:[0]});const d=await ordinary(p,"pm",[1]);await d.locator("label:has(>.eo2)").click();a(await d.locator(".eo2").isChecked());const physical=await d.locator(".es").evaluateAll(xs=>xs.flatMap((e,i)=>e.checked?[i]:[]));a(physical.includes(1),JSON.stringify(physical));
 await bg(p,"pm","+",90);await p.locator("label:has(>#ivus)").click();await p.evaluate(()=>setTab("in"));const s=sr(p,"pm"),old=await outputs(p),events=await allEvents(p);await open(s);await fill(segment(s,1),85);await link(s,0).locator("..").click();const rendered=await outputs(p),t=rendered[1],obs="На ангиограмме ПМЖВ в проксимальной и средней трети на протяжении стенозирована с участками стеноза до 85-90%.";onePhase(t,obs);await sameClinical(p,old,rendered,events,true);a(await d.locator(".eo2").isChecked());a.deepEqual(await d.locator(".es").evaluateAll(xs=>xs.flatMap((e,i)=>e.checked?[i]:[])),physical);
 if(!baseline){const pre=targetAt(t,0,/предилатация стеноза проксимальной и средней трети ПМЖВ/);a(pre.start>t.indexOf(obs),t);a(t.indexOf("предилатация")<t.indexOf("Выполнено внутрисосудистое"),t);await guard(p);await exactClear(p,s,old,rendered);await reset(p,"pm")}
 return {old,rendered,physical,events};
});
test("BG+-native-capsule-C-add-after-RPO-keeps-actual-user-site",async p=>{
 await lesion(p,{k:"pm",oc:[0]});const first=await ordinary(p,"pm",[0],{bare:true}),firstId=await first.getAttribute("data-seq");await bg(p,"pm","+",90);await p.evaluate(()=>setTab("in"));const s=sr(p,"pm"),old=await outputs(p);await open(s);await fill(segment(s,1),75);const before=await outputs(p);onePhase(before[1],"На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%, в средней трети – до 75%.");
 const r=art(p,"pm"),target=r.locator('[data-pd="1"]');await r.hover();if(!await target.isVisible())await r.locator(".sti").click();await target.click();const d=s.locator('.ent:not(.bap)').last();await fill(d.locator(".ez"),"3528");const actual=await d.locator(".es").evaluateAll(xs=>xs.flatMap((f,i)=>f.checked?[i]:[]));a.deepEqual(actual,[1]);a(!await d.locator(".eo2").isChecked());a.notEqual(firstId,await d.getAttribute("data-seq"));const rendered=await outputs(p);onePhase(rendered[1],"На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%, в средней трети – до 75%.");a.match(rendered[1],/3,5 × 28 мм имплантирован в средней трети ПМЖВ/);a.deepEqual(await d.locator(".es").evaluateAll(xs=>xs.flatMap((f,i)=>f.checked?[i]:[])),actual);
 if(!baseline){await guard(p);await reset(p,"pm")}
 return {old,before,rendered,actual};
});

// A newly discovered C old stent only proves the C coordinate. An actual
// new implant crossing C+D cannot assert it is wholly within that old stent.
test("BG+-old-C75-new-C-D-no-whole-implant-old-qualifier",async p=>{
 await lesion(p,{k:"pm",oc:[0]});const d=await ordinary(p,"pm",[1,2]);await bg(p,"pm","+",90);await p.evaluate(()=>setTab("in"));const s=sr(p,"pm"),old=await outputs(p),events=await allEvents(p);await open(s);await detail(s,"old");await flag(s,"old",1).click();await fill(s.locator('[data-rpo-restenosis="1"]'),75);const rendered=await outputs(p),t=rendered[1];onePhase(t,"рестенозом до 75%");await sameClinical(p,old,rendered,events);a.deepEqual(await d.locator(".es").evaluateAll(xs=>xs.flatMap((f,i)=>f.checked?[i]:[])),[1,2]);
 if(!baseline){const pre=targetAt(t,0,/предилатация рестеноза в стенте средней трети ПМЖВ/);a.doesNotMatch(pre.text,/дистальной|проксимальной/);a.doesNotMatch(t,/имплантирован[^.]*в ранее установленный стент/);a.match(t,/имплантирован в средней-дистальной трети ПМЖВ/);await guard(p);await exactClear(p,s,old,rendered);await reset(p,"pm")}
 return {old,rendered,events,pre:preList(t).map(x=>x.text)};
});
test("BG+-distinct-C75-stenosis-C95-restenosis-ambiguous-local-no-delay",async p=>{
 await lesion(p,{k:"pm",oc:[0]});await ordinary(p,"pm",[1]);await bg(p,"pm","+",90);await p.locator("label:has(>#ivus)").click();await p.evaluate(()=>setTab("in"));const s=sr(p,"pm"),old=await outputs(p),events=await allEvents(p);await open(s);await fill(segment(s,1),75);await detail(s,"old");await flag(s,"old",1).click();await fill(s.locator('[data-rpo-restenosis="1"]'),95);const rendered=await outputs(p),t=rendered[1];onePhase(t,"до 75%");onePhase(t,"рестенозом до 95%");await sameClinical(p,old,rendered,events,true);
 if(!baseline){a.deepEqual(preList(t).map(x=>x.text),preList(old[1]).map(x=>x.text),"ambiguous distinct sub-third diagnoses may not reclassify actual target");a.doesNotMatch(t,/имплантирован[^.]*в ранее установленный стент/);a(t.indexOf("Выполнено внутрисосудистое")<t.indexOf("предилатация"),t);a(await p.evaluate(()=>{const q=stBlocks().map(x=>x.iv?"iv":x.pd?"pd":x.id);return q.indexOf("iv")>=0&&q.indexOf("pd")>q.indexOf("iv")}));await guard(p);await exactClear(p,s,old,rendered);await reset(p,"pm")}
 return {old,rendered,events,pre:preList(t).map(x=>x.text)};
});

// §4.7: independent actual owners, same device parameters. A P-only first
// application creates the observation boundary; a later C-only application
// can see C85, and cannot inherit the first source identity.
test("BG--independent-ordinary-P-BK-source-later-C-same-packet",async p=>{
 await lesion(p,{k:"pm",oc:[0]});const first=await ordinary(p,"pm",[0],{pairs:[["20","12"]]}),seq1=await first.getAttribute("data-seq");const next=await ordinary(p,"pm",[1],{pairs:[["20","12"]]}),seq2=await next.getAttribute("data-seq");a.notEqual(seq1,seq2);await bg(p,"pm","-");await p.evaluate(()=>setTab("in"));const s=sr(p,"pm"),old=await outputs(p),events=await allEvents(p),legacy=preList(old[1]);a(legacy.length===1||legacy.length===2,old[1]);
 await source(s,"dilation");a.deepEqual(await outputs(p),old);await fill(segment(s,1),85);a.equal(await chooseBK(s).count(),0,"only P physical application reaches occlusion; later C cannot become source");const rendered=await outputs(p),t=rendered[1],src=await state(p),pre=preList(t),obs="На ангиограмме ПМЖВ в средней трети стенозирована до 85%.";a(src.source.ref);onePhase(t,obs);a.equal(pre.length,2,t);a(pre[0].end<t.indexOf(obs)&&t.indexOf(obs)<pre[1].start,t);a.match(pre[0].text,/2,0 мм выполнена предилатация зоны окклюзии проксимальной трети ПМЖВ давлением 12 атм/);a.doesNotMatch(pre[0].text,/средней|дистальной|стеноза /);await sameClinical(p,old,rendered,events);
 if(!baseline){a.match(pre[1].text,/2,0 мм выполнена предилатация стеноза средней трети ПМЖВ давлением 12 атм/);a.doesNotMatch(pre[1].text,/проксимальной|дистальной/);await guard(p);await exactClear(p,s,old,rendered);await p.locator('.ent[data-seq="'+seq1+'"] [data-del]').click();const pending=await outputs(p);a.doesNotMatch(pending[1],/до 85%/);noTarget(pending[1],/стеноза средней трети ПМЖВ/);a.equal((await state(p)).source.ref,src.source.ref);await guard(p);await undo(p);a.deepEqual(await outputs(p),rendered);await reset(p,"pm");return {old,rendered,pending,events,legacy:legacy.map(x=>x.text),seq1,seq2,source:src.source.ref};}
 return {old,rendered,events,legacy:legacy.map(x=>x.text),seq1,seq2,source:src.source.ref};
});

(async()=>{
 a(file&&out);fs.mkdirSync(out,{recursive:true});
 const b=await browser(),selected=new RegExp(process.env.MATCH||".*"),passed=[],failed=[];
 try{
 const counters=p=>p.evaluate(()=>({GENFB:window.GENFB||0,ERRN:window.ERRN||0,ERRS:[...(window.ERRS||[])]}));
 for(const {name,fn,opts} of tests){if(!selected.test(name))continue;const p=await fixture(b,file,opts);const hiddenBefore=await counters(p);
  try{const detail=await fn(p),hiddenAfter=await counters(p);detail.hiddenErrors={before:hiddenBefore,after:hiddenAfter,delta:{GENFB:hiddenAfter.GENFB-hiddenBefore.GENFB,ERRN:hiddenAfter.ERRN-hiddenBefore.ERRN}};passed.push({name,detail});console.log(baseline?"BASELINE":"PASS",name);if(hiddenAfter.GENFB||hiddenAfter.ERRN)console.log("HIDDEN-COUNTERS",name,JSON.stringify(detail.hiddenErrors))}
  catch(e){const hiddenAfter=await counters(p).catch(()=>null);failed.push({name,error:String(e.stack||e),hiddenBefore,hiddenAfter});console.error("FAIL",name,e.message);try{await p.screenshot({path:path.join(out,"FAIL-"+name+".png")})}catch{}}
  finally{await p.context().close()}
 }
 }finally{await b.close()}
 const bytes=fs.readFileSync(file),sha256=crypto.createHash("sha256").update(bytes).digest("hex");
 fs.writeFileSync(path.join(out,"result.json"),JSON.stringify({sha256,bytes:bytes.length,baseline,passed,failed,issues},null,2)+"\n");
 console.log("TOTAL",passed.length,failed.length,issues.js.length,issues.http.length,sha256);
 a.deepEqual(failed,[]);a.deepEqual(issues,{js:[],http:[]});
})().catch(e=>{console.error(e.message);process.exitCode=1});
