const a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {browser,fixture,lesion,sr,bg,ta,implant,bap,outputs,native,issues}=require("./fixture.cjs");
const {group,shown}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const file=process.env.KAG,out=process.env.QA_OUT,tests=[];
const baseline=process.env.COVERAGE_REJECTED==="1";const baseEvidence=process.env.COVERAGE_BASE_RESULTS?new Map(JSON.parse(fs.readFileSync(process.env.COVERAGE_BASE_RESULTS)).passed.map(x=>[x.name,x.detail])):new Map();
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

const rpoFacts=(s,i)=>s.locator('[data-rpo-restenosis="'+i+'"]');
const oldButton=(s,i)=>flag(s,"old",i);
const singleButton=s=>flag(s,"old-single","1");
const physical=d=>d.evaluate(e=>({seq:e.dataset.seq,thirds:[...e.querySelectorAll('.es')].flatMap((f,i)=>f.checked?[i]:[]),ostium:!!e.querySelector('.eo2')?.checked,transition:!!e.querySelector('.etx')?.checked}));
const chronology=(t,mode)=>({target:preList(t).map(x=>x.text),preBeforeImaging:t.indexOf('предилатация')<t.indexOf(mode==='ivus'?'Выполнено внутрисосудистое':'Выполнена оптическая'),hasImaging:t.includes(mode==='ivus'?'Выполнено внутрисосудистое':'Выполнена оптическая')});
const implantPhrase=t=>{const m=t.match(/(?:Стент с лекарственным покрытием|СЛП)[^.]*?имплантирован[^.]+\./);a(m,t);return m[0]};
const singularOld=t=>/имплантирован[^.]*в ранее установленный стент/.test(t);
const knownCopy=async(p)=>{const vals=await outputs(p);await p.evaluate(()=>setTab('out'));const states=await p.evaluate(()=>['o1','o2','o3'].map(id=>({id,reason:ClinicalExport.reason(id,{native:true}),disabled:!!document.querySelector(`[data-c="${id}"]`)?.disabled})));for(const c of states){c.native=await native(p,c.id);a.equal(c.native,c.reason?'rpo-check':vals[Number(c.id.slice(1))-1])}await p.evaluate(()=>setTab('in'));return states};
function noOtherFieldDelta(a0,b0){a.deepEqual(a0.filter((_,i)=>i!==1),b0.filter((_,i)=>i!==1))}
// P1-1 exact reported LCx and LAD mirror. Two independent newly observed
// stents are not an identity proof for one full C+D implant, even with equal %.
for(const k of ['ov','pm'])test('P1-1-distinct-old-C-D-equal-rest75-'+k,async p=>{
 await lesion(p,{k,oc:[0]});const d=await ordinary(p,k,[1,2]);await bg(p,k,'+',90);await p.evaluate(()=>setTab('in'));const s=sr(p,k),old=await outputs(p),events=await allEvents(p),coords=await physical(d),rawCopy=await knownCopy(p);
 await open(s);await detail(s,'old');for(const i of [1,2]){await oldButton(s,i).click();await fill(rpoFacts(s,i),75)};const multiple=await outputs(p),m=await state(p,k),t=multiple[1];a.equal(m.oldSingle,false);a.deepEqual(m.old,[false,true,true]);a.deepEqual(m.restenosis.slice(1).map(String),['75','75']);a.match(t,/визуализируются установленные ранее стенты с рестенозом до 75%/);a.equal(count(t,'рестенозом до 75%'),1);a.equal(preList(t).length,1);a.match(preList(t)[0].text,/предилатация рестеноз/);await sameClinical(p,old,multiple,events);a.deepEqual(await physical(d),coords);a.equal(singularOld(t),baseline,t);
 if(!baseline){a.match(implantPhrase(t),new RegExp('имплантирован в средней-дистальной трети '+names[k]));a.match(preList(t)[0].text,new RegExp('рестеноза в стенте средней трети '+names[k]+' и рестеноза в стенте дистальной трети '+names[k]))}
 await fill(rpoFacts(s,2),95);const unequal=await outputs(p),unequalText=unequal[1];a.match(unequalText,/рестенозом до 75%/);a.match(unequalText,/рестенозом до 95%/);a.equal(singularOld(unequalText),baseline,unequalText);if(!baseline)a.match(preList(unequalText)[0].text,new RegExp('рестеноза в стенте средней трети '+names[k]+' и рестеноза в стенте дистальной трети '+names[k]));await undo(p);a.deepEqual(await outputs(p),multiple);
 await guard(p);const multiCopy=await knownCopy(p);await singleButton(s).click();const single=await outputs(p),u=await state(p,k);a.equal(u.oldSingle,true);a.match(single[1],/визуализируется установленный ранее стент с рестенозом до 75%/);a(singularOld(single[1]),single[1]);if(!baseline){a.equal(count(preList(single[1])[0].text,"рестеноза в стенте"),1);a.match(preList(single[1])[0].text,/средней и дистальной трет/)}await sameClinical(p,old,single,events);a.deepEqual(await physical(d),coords);a.deepEqual(m.source,u.source);await guard(p);
 await undo(p);a.deepEqual(await outputs(p),multiple);a.equal((await state(p,k)).oldSingle,false);await singleButton(s).click();a.deepEqual(await outputs(p),single);await exactClear(p,s,old,single);await reset(p,k);
 return {old,multiple,unequal,single,events,coords,rawCopy,multiCopy,draftMultiple:m,draftSingle:u,implantMultiple:implantPhrase(t),implantSingle:implantPhrase(single[1]),prep:preList(t).map(x=>x.text)};
});
// Controls: C-only actually inside one old C; partial C+D with only C old;
// disjoint D implant; mixed known C + discovered D (not one physical identity).
for(const [kind,k,ix,known,discovered,want] of [
 ['one-full-C','pm',[1],null,[1],true],['partial-C-D','ov',[1,2],null,[1],false],['disjoint-D','pm',[2],null,[1],false],['known-C-discovered-D','ov',[1,2],[1],[2],false]
])test('P1-1-control-'+kind,async p=>{
 await lesion(p,{k,oc:[0],old:known});const d=await ordinary(p,k,ix);await bg(p,k,'+',90);await p.evaluate(()=>setTab('in'));const s=sr(p,k),old=await outputs(p),events=await allEvents(p),coords=await physical(d);await open(s);await detail(s,'old');for(const i of discovered)await oldButton(s,i).click();for(const i of [...(known||[]),...discovered])await fill(rpoFacts(s,i),75);const rendered=await outputs(p),t=rendered[1],draft=await state(p,k);a.match(t,/рестеноз(?:ом)? до 75%/);a.equal(singularOld(t),baseline&&known?true:want,t);await sameClinical(p,old,rendered,events);a.deepEqual(await physical(d),coords);if(known){a.match(t,/в установленном ранее стенте/i);a.match(t,/визуализируется установленный ранее стент/);a(!await singleButton(s).isVisible(),"known and newly discovered do not share new identity")}if(kind==='disjoint-D')a.doesNotMatch(preList(t)[0].text,/рестеноза/);await guard(p);await exactClear(p,s,old,rendered);await reset(p,k);return {old,rendered,events,coords,draft,implant:implantPhrase(t),prep:preList(t).map(x=>x.text)};
});
// Known single contiguous identity was already established in native KAG.
// A new measured C rest does not invent D disease, but identifies the full C+D implant.
for(const k of ['pm','ov'])test('P1-1-control-known-single-CD-only-C-measured-'+k,async p=>{
 await lesion(p,{k,oc:[0],old:[1,2]});const r=art(p,k),single=r.locator('label.old-stent-single');if(!await single.isVisible())await r.locator('.mo').click();await single.click();a(await r.locator('.ssingle').isChecked());const d=await ordinary(p,k,[1,2]);await bg(p,k,'+',90);await p.evaluate(()=>setTab('in'));const s=sr(p,k),old=await outputs(p),events=await allEvents(p),coords=await physical(d);await open(s);await detail(s,'old');await fill(rpoFacts(s,1),75);const rendered=await outputs(p),t=rendered[1],draft=await state(p,k);a.match(t,/выявлен рестеноз до 75%/);a.equal(singularOld(t),!baseline,t);a.equal(preList(t).length,1);a.match(preList(t)[0].text,new RegExp('предилатация рестеноза в стенте средней трети '+names[k]));a.doesNotMatch(preList(t)[0].text,/дистальной|проксимальной/);a.equal(String(draft.restenosis[2]),'');await sameClinical(p,old,rendered,events);a.deepEqual(await physical(d),coords);await guard(p);await exactClear(p,s,old,rendered);await reset(p,k);return {old,rendered,events,coords,draft,implant:implantPhrase(t),prep:preList(t).map(x=>x.text)};
});
// P1-2 exact native ostial through route from origin up to distal endpoint.
// D-only checkbox is the distal endpoint (not a gap). C95 is real covered
// critical lesion; old P75 and D70 must not mask the severe middle segment.
for(const [k,mode] of [['pm','ivus'],['pka','oct']])test('P1-2-ostium-D-C95-'+k+'-'+mode,async p=>{
 await lesion(p,{k,oc:[0]});const d=await ordinary(p,k,[2]);await d.locator('label:has(>.eo2)').click();const coords=await physical(d);a.deepEqual(coords.thirds,[2]);a.equal(coords.ostium,true);await bg(p,k,'+',75);await p.locator('label:has(#'+mode+')').click();await p.evaluate(()=>setTab('in'));const s=sr(p,k),old=await outputs(p),events=await allEvents(p),rawCopy=await knownCopy(p);await open(s);await fill(segment(s,1),95);await fill(segment(s,2),70);await link(s,0).locator('..').click();await link(s,1).locator('..').click();const actual=await outputs(p),t=actual[1],draft=await state(p,k),ord=chronology(t,mode);a.match(t,/на протяжении стенозирована с участками стеноза до 70-95%/);a.equal(ord.hasImaging,true);a.equal(ord.preBeforeImaging,!baseline,t);a.equal(ord.target.length,1);a.equal(/средн/.test(ord.target[0]),!baseline,t);await sameClinical(p,old,actual,events,true);a.deepEqual(await physical(d),coords);await guard(p);const copy=await knownCopy(p);
 // Native extra middle check is not a new route (same ostium and D endpoint).
 await d.locator('label:has(>.es)').nth(1).click();const toggled=await outputs(p),coords2=await physical(d),ord2=chronology(toggled[1],mode);a.deepEqual(coords2.thirds,[1,2]);a.equal(coords2.ostium,true);a(ord2.preBeforeImaging,toggled[1]);a.match(ord2.target[0],/средн/);a.deepEqual(draft.source,(await state(p,k)).source);await sameClinical(p,actual,toggled,events,true);if(!baseline){a.deepEqual(ord.target,ord2.target);a.equal(ord.preBeforeImaging,ord2.preBeforeImaging)}await undo(p);a.deepEqual(await physical(d),coords);a.deepEqual(await outputs(p),actual);await exactClear(p,s,old,actual);await reset(p,k);return {old,rendered:actual,toggled,events,coords,coords2,draft,ord,ord2,rawCopy,copy};
});
// Same measurements but not a recorded ostial route. Disjoint explicit P/D
// and shorter ostial P/C endpoints must not synthesize C/D coverage.
for(const [kind,k,ix,ost,mid,dist,expectedAfter] of [
 ['disjoint-P-D-no-ostium','pm',[0,2],false,95,70,false],['P-only-no-ostium','pka',[0],false,95,70,false],['ostium-C-D95-outside','pm',[1],true,85,95,false]
])test('P1-2-control-'+kind,async p=>{
 await lesion(p,{k,oc:[0]});const d=await ordinary(p,k,ix);if(ost)await d.locator('label:has(>.eo2)').click();const coords=await physical(d);await bg(p,k,'+',75);await p.locator('label:has(#ivus)').click();await p.evaluate(()=>setTab('in'));const s=sr(p,k),old=await outputs(p),events=await allEvents(p);await open(s);await fill(segment(s,1),mid);await fill(segment(s,2),dist);await link(s,0).locator('..').click();await link(s,1).locator('..').click();const rendered=await outputs(p),t=rendered[1],ord=chronology(t,'ivus');a.equal(ord.hasImaging,true);a.equal(ord.preBeforeImaging,expectedAfter,t);a.equal(ord.target.length,1);if(!ost)a.doesNotMatch(ord.target[0],/средн/);if(!ix.includes(2))a.doesNotMatch(ord.target[0],/дистальн/);a.deepEqual(await physical(d),coords);await sameClinical(p,old,rendered,events,true);await guard(p);await exactClear(p,s,old,rendered);await reset(p,k);return {old,rendered,events,coords,ord};
});
// Exact actual source stage remains untouched by downstream newly observed C95,
// including the fuller explicit ostial route used for later source eligibility.
test('P1-2-control-ostial-D-source-stage-no-backward-imaging',async p=>{
 await lesion(p,{k:'pm',oc:[0]});const d=await ordinary(p,'pm',[2],{pairs:[['20','12'],['20','14']]});await d.locator('label:has(>.eo2)').click();const coordsD=await physical(d);await bg(p,'pm','-');await p.locator('label:has(#ivus)').click();await p.evaluate(()=>setTab('in'));const s=sr(p,'pm'),oldD=await outputs(p);
 const draftSelection=async()=>{await source(s,'dilation');await fill(s.locator('[data-rpo-occluded]'),75);await fill(segment(s,1),95);await fill(segment(s,2),70);await link(s,0).locator('..').click();await link(s,1).locator('..').click()};await draftSelection();a.equal(await chooseBK(s).count(),0,'accepted source engine requires actual native source site, not inferred route');const pending=await outputs(p),pendingDraft=await state(p,'pm');a.deepEqual(pending,oldD);a.match(await panel(s).innerText(),/Нет подходящего БК после отрицательного бужирования/);await guard(p);await clear(s);a.deepEqual(await outputs(p),oldD);
 // The clinician explicitly checks P as well. This establishes recorded source
 // eligibility without changing the continuous ostial physical path to D.
 await d.locator('label:has(>.es)').nth(0).click();const coords=await physical(d);a.deepEqual(coords.thirds,[0,2]);a.equal(coords.ostium,true);const old=await outputs(p),events=await allEvents(p);await draftSelection();const options=chooseBK(s);a.equal(await options.count(),2);await options.first().click();const rendered=await outputs(p),t=rendered[1],pre=preList(t),draft=await state(p,'pm');a.equal(pre.length,2,t);a.match(pre[0].text,/давлением 12 атм/);a.match(pre[1].text,/давлением 14 атм/);a(pre[0].end<t.indexOf('на протяжении стенозирована')&&pre[1].start>t.indexOf('на протяжении стенозирована'),t);a.doesNotMatch(pre[0].text,/предилатация стеноза/);a.equal(t.indexOf('Выполнено внутрисосудистое')<pre[0].start,old[1].indexOf('Выполнено внутрисосудистое')<old[1].indexOf('предилатация'),t);if(!baseline)a.match(pre[1].text,/средн/);a.deepEqual(await physical(d),coords);await sameClinical(p,old,rendered,events);await guard(p);await exactClear(p,s,old,rendered);await reset(p,'pm');return {oldD,pending,pendingDraft,old,rendered,events,coordsD,coords,draft,pre};
});

(async()=>{
 a(file&&out);fs.mkdirSync(out,{recursive:true});
 const b=await browser(),selected=new RegExp(process.env.MATCH||".*"),passed=[],failed=[];
 try{
 const counters=p=>p.evaluate(()=>({GENFB:window.GENFB||0,ERRN:window.ERRN||0,ERRS:[...(window.ERRS||[])]}));
 for(const {name,fn,opts} of tests){if(!selected.test(name))continue;const p=await fixture(b,file,opts);const hiddenBefore=await counters(p);
  try{const detail=await fn(p),hiddenAfter=await counters(p);detail.hiddenErrors={before:hiddenBefore,after:hiddenAfter,delta:{GENFB:hiddenAfter.GENFB-hiddenBefore.GENFB,ERRN:hiddenAfter.ERRN-hiddenBefore.ERRN}};passed.push({name,detail});console.log(baseline?"REPRO/CONTROL":"PASS",name);if(hiddenAfter.GENFB||hiddenAfter.ERRN)console.log("HIDDEN-COUNTERS",name,JSON.stringify(detail.hiddenErrors))}
  catch(e){const hiddenAfter=await counters(p).catch(()=>null);failed.push({name,error:String(e.stack||e),hiddenBefore,hiddenAfter});console.error("FAIL",name,e.message);try{await p.screenshot({path:path.join(out,"FAIL-"+name+".png")})}catch{}}
  finally{await p.context().close()}
 }
 }finally{await b.close()}
 const bytes=fs.readFileSync(file),sha256=crypto.createHash("sha256").update(bytes).digest("hex");
 fs.writeFileSync(path.join(out,"result.json"),JSON.stringify({sha256,bytes:bytes.length,rejected:baseline,passed,failed,issues},null,2)+"\n");
 console.log("TOTAL",passed.length,failed.length,issues.js.length,issues.http.length,sha256);
 a.deepEqual(failed,[]);a.deepEqual(issues,{js:[],http:[]});
})().catch(e=>{console.error(e.message);process.exitCode=1});
