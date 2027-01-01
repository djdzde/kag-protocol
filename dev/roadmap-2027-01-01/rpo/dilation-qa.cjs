const a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {browser,fixture,lesion,sr,bg,implant,bap,outputs,native,issues}=require("./fixture.cjs");
const {group,shown}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const file=process.env.KAG,out=process.env.QA_OUT,tests=[];
const test=(name,fn,opts)=>tests.push({name,fn,opts});
const fill=async(l,v)=>{await l.fill(String(v));await l.press("Tab")};
const state=(p,k="pm")=>p.evaluate(k=>PostOcclusion.snapshot().find(x=>x.anchor.artery===k)??null,k);
const pci=async p=>(await outputs(p))[1];
const choose=s=>s.locator(".rpo-dilation-choice [data-rpo-action=dilation]:visible");
const source=async s=>{await s.locator(".rpo-toggle").click();await s.locator('[data-rpo-action="source"][data-value="dilation"]').click()};
const finding=(s,i=2)=>fill(s.locator('[data-rpo-segment="'+i+'"]'),83);
const clear=s=>s.locator('.rpo-draft [data-rpo-action="clear"]').click();
const undo=p=>p.locator("#undo").click();
const exactFinding="ПМЖВ в дистальной трети стенозирована до 83%.";
const obs=/ПМЖВ в дистальной трети стенозирована до 83%\./g;
const appearance=t=>a.equal((t.match(obs)||[]).length,1,t);
const absent=t=>a.doesNotMatch(t,/до 83%/);
const flow=/TIMI (?:I{1,3}|0)(?![I0])/g;
const phrases=t=>[...t.matchAll(/(?:Баллонным катетером \(БК\)|Двумя БК|Двумя баллонными катетерами \(БК\)|(?:Режущим )?(?:баллонным катетером \(БК\)|БК)) [\s\S]*?выполнена (?:предилатация|баллонная ангиопластика) [^.]+\./g)].map(x=>({text:x[0],start:x.index,end:x.index+x[0].length}));
function unchanged(old,now){a.deepEqual(now.filter((_,i)=>i!==1),old.filter((_,i)=>i!==1));a.deepEqual(now[1].match(flow),old[1].match(flow))}
function ordered(t,...chunks){let i=-1;for(const c of chunks){const j=t.indexOf(c,i+1);a(j>=0&&j>i,"Missing in order: "+c+"\n"+t);i=j}}
function notTreatment(t){for(const x of phrases(t))a.doesNotMatch(x.text,/дистальной|83%/,"source balloon must not retroactively treat RPO");}
async function guard(p){
 const now=await outputs(p);await p.evaluate(()=>setTab("out"));
 a(await p.locator('[data-c="o2"]').isDisabled());a.equal(await native(p,"o2"),"rpo-check");
 a.equal(await native(p,"o2","Cut"),"rpo-check");a.equal(await native(p,"o1"),now[0]);a.equal(await native(p,"o3"),now[2]);await p.evaluate(()=>setTab("in"));
}

async function kissSnapshot(p){
 return p.evaluate(()=>{
  if(!window.rpoQaKissTrace){
   const trace=window.rpoQaKissTrace=new Map(),orig=applySavedKissAuto;
   applySavedKissAuto=(card,source,plan)=>{trace.set(card.dataset.seq,source?JSON.parse(JSON.stringify(source)):null);return orig(card,source,plan)};
  }
  window.rpoQaKissTrace.clear();upd();
  return {trace:[...window.rpoQaKissTrace],cards:$$(".bifb").map(c=>({
   id:c.dataset.seq,auto:c.dataset.kissAuto||null,
   fields:$$(".k1,.k2,.k1p,.k2p,.ki1,.ki2,.ki1p,.ki2p",c).map(e=>[e.className,e.value,e.classList.contains("kiss-source-stale")])
  }))};
 });
}

async function failed(p,k="pm",oc=1){await lesion(p,{k,oc:[oc]});await bg(p,k,"-");return sr(p,k)}
async function bif(p,pressure="12"){
 const card=await group(p,{k:"pm",side:"dv",tech:"T",first:"20",p1:"12",second:["20",pressure]});
 await shown(p,card);const s=await failed(p);
 a.match(await card.locator(".bpb").inputValue(),/^2(?:[,.]?0)?$/);
 a.match(await card.locator(".bpb2").inputValue(),/^2(?:[,.]?0)?$/);
 return {s,card};
}
async function picker(s,count){const c=choose(s);a.equal(await c.count(),count,(await s.locator(".rpo-panel").textContent()));return c}
async function verifyClear(p,s,old,rendered){await clear(s);a.deepEqual(await outputs(p),old);await undo(p);a.deepEqual(await outputs(p),rendered)}
class BaselineCaptured extends Error{constructor(old){super("captured baseline before RPO");this.old=old}}
async function checkBaseline(p,s,old){if(process.env.CAPTURE_BASE==="1")throw new BaselineCaptured(old);await source(s);a.deepEqual(await outputs(p),old,"source-only must preserve legacy grouping");await finding(s)}
for(const [p2,selected] of [["12",0],["12",1],["14",0]])test("saved-bif-two-BKs-"+p2+"-after-"+(selected+1),async p=>{
 const {s}=await bif(p,p2),kissBefore=await kissSnapshot(p),old=await outputs(p);
 if(p2==="12")a.match(old[1],/Двумя (?:БК|баллонными катетерами)/);
 else a.match(old[1],/последовательно выполнена предилатация/);
 await checkBaseline(p,s,old);a.deepEqual(await outputs(p),old);
 const ch=await picker(s,2),labels=await ch.allTextContents();
 a.notEqual(labels[0],labels[1],"individually distinguishable source labels even for identical parameters");
 await s.locator(".rpo-panel").screenshot({path:path.join(out,"bif-"+p2+"-"+selected+".png")});
 await ch.nth(selected).click();
 const now=await outputs(p),t=now[1];appearance(t);unchanged(old,now);
 const b=phrases(t);if(selected===1&&b.length===1){
  a.match(b[0].text,/Двумя БК|Двумя баллонными катетерами/);a(b[0].end<t.indexOf(exactFinding),t);
 }else{
 a.equal(b.length,2,t);
 a.match(b[0].text,/2,0 мм/);a.match(b[0].text,/12 атм/);
 a.match(b[1].text,/2,0 мм/);a.match(b[1].text,new RegExp(p2+" атм"));
 if(selected===0)a(b[0].end<t.indexOf(exactFinding)&&t.indexOf(exactFinding)<b[1].start,t);
 else a(b[1].end<t.indexOf(exactFinding),t);
 }
 a(t.indexOf(exactFinding)<t.indexOf("имплантирован"),t);notTreatment(t);
 // Whole clinical output outside the split interval must match the pre-existing protocol.
 const original=phrases(old[1]);a.equal(original.length,1,old[1]);
 a.equal(t.slice(0,b[0].start),old[1].slice(0,original[0].start));
 const tail=selected===0?b[1].end:t.indexOf(exactFinding)+exactFinding.length;
 a.equal(t.slice(tail),old[1].slice(original[0].end));
 const ref=(await state(p)).source.ref;a(ref);await guard(p);await verifyClear(p,s,old,now);
 a.equal((await state(p)).source.ref,ref);
 a.deepEqual(await kissSnapshot(p),kissBefore);
 return {old,now,labels,ref,kissBefore};
});
test("ordinary-unequal-pair-anchor",async p=>{
 await third(await implant(p,"pm",{pairs:[["20","12"],["25","14"]]}),1);
 const s=await failed(p),old=await outputs(p);await checkBaseline(p,s,old);
 const ch=await picker(s,2);await ch.first().click();
 const now=await outputs(p),t=now[1],b=phrases(t);appearance(t);unchanged(old,now);
 a.equal(b.length,2,t);a(b[0].end<t.indexOf(exactFinding)&&t.indexOf(exactFinding)<b[1].start,t);
 a.match(b[0].text,/2,0 мм/);a.match(b[1].text,/2,5 мм/);notTreatment(t);
 return {old,now};
});
async function third(d,index){
 for(let i=0;i<3;i++){const c=d.locator(".es").nth(i);if(await c.isChecked()!== (i===index))await d.locator("label:has(>.es)").nth(i).click()}
}
async function bareImplant(p,k="pm"){const d=await implant(p,k);await third(d,1);const b=d.locator(".eb");if(await b.isEnabled()&&await b.inputValue())await fill(b,"");return d}
async function balloon(p,k="pm",cut=false,index=1){
 const d=await bap(p,k);await third(d,index);
 if(cut)await d.locator("label:has(>.bap-cut)").click();
 return p.locator('.ent[data-seq="'+await d.getAttribute("data-seq")+'"]');
}
test("single-ordinary-balloon-no-picker",async p=>{
 const d=await balloon(p);
 await bareImplant(p);const s=await failed(p),old=await outputs(p);
 await checkBaseline(p,s,old);const now=await outputs(p),t=now[1];
 await picker(s,0);a((await state(p)).source.ref);appearance(t);unchanged(old,now);
 ordered(t,"выполнена баллонная ангиопластика",exactFinding,"имплантирован");notTreatment(t);
 a.doesNotMatch(t,/до 90%/,"failed BG cannot inject a hidden default origin");
 const origin=s.locator("[data-rpo-occluded]");a.equal(await origin.inputValue(),"");
 await fill(origin,90);await s.locator('[data-rpo-link="1"]').locator("..").click();
 const linked=await outputs(p);
 a.match(linked[1],/ПМЖВ в средней и дистальной трети на протяжении стенозирована с участками стеноза до 83-90%\./);
 unchanged(old,linked);await guard(p);await verifyClear(p,s,old,linked);
 return {old,now,linked,seq:await d.getAttribute("data-seq")};
});
test("cutting-BAP-identical-neighbor-delete-recreate-undo",async p=>{
 const first=await balloon(p,"pm",true),seq1=await first.getAttribute("data-seq");
 const second=await balloon(p,"pm",true),seq2=await second.getAttribute("data-seq");
 const implantEntry=await bareImplant(p),implantSeq=await implantEntry.getAttribute("data-seq");const s=await failed(p),old=await outputs(p);
 await checkBaseline(p,s,old);let ch=await picker(s,2);await ch.last().click();
 const now=await outputs(p),t=now[1],ref=(await state(p)).source.ref;
 a.equal((t.match(/Режущим /g)||[]).length,2,t);appearance(t);unchanged(old,now);
 a(t.lastIndexOf("Режущим ")<t.indexOf(exactFinding),t);notTreatment(t);
 // Native delete/undo; a newly added same-parameter card is not the selected old occurrence.
 const sel=p.locator('.ent[data-seq="'+seq2+'"]');await sel.locator("[data-del]").click();
 absent(await pci(p));a.equal((await state(p)).source.ref,ref);
 await undo(p);a.deepEqual(await outputs(p),now);
 await sel.locator("[data-del]").click();
 const recreated=await balloon(p,"pm",true),seq3=await recreated.getAttribute("data-seq");a.notEqual(seq3,seq2);
 await p.evaluate(({seq3,implantSeq})=>stMove(entBy(seq3),entBy(implantSeq),false),{seq3,implantSeq});
 const pending=await outputs(p);
 absent(pending[1]);a.equal((await state(p)).source.ref,ref);await guard(p);
 const options=await picker(s,2);await options.last().click();appearance(await pci(p));
 a.notEqual((await state(p)).source.ref,ref);
 return {old,now,ref,seq1,seq2,seq3,pending,reselected:await outputs(p)};
});
test("BAP-site-change-reorder-undo",async p=>{
 const d=await balloon(p),seq=await d.getAttribute("data-seq"),other=await balloon(p,"pm",false,1),seq2=await other.getAttribute("data-seq");
 const st=await bareImplant(p);const stseq=await st.getAttribute("data-seq"),s=await failed(p);
 await source(s);await finding(s);let ch=choose(s);if(await ch.count())await ch.first().click();
 const initial=await outputs(p),ref=(await state(p)).source.ref;appearance(initial[1]);
 await third(d,0);absent(await pci(p));
 await undo(p);if((await pci(p))!==initial[1])await undo(p);a.deepEqual(await outputs(p),initial);
 await third(d,0);absent(await pci(p));
 await third(d,1);absent(await pci(p));a.equal((await state(p)).source.ref,ref);
 const restored=await picker(s,2);
 await restored.first().click();appearance(await pci(p));
 const reselected=(await state(p)).source.ref;
 await p.evaluate(({seq,seq2})=>stMove(entBy(seq),entBy(seq2),true),{seq,seq2});
 const reversed=await outputs(p);appearance(reversed[1]);a.equal((await state(p)).source.ref,reselected);
 await p.evaluate(({seq,stseq})=>stMove(entBy(seq),entBy(stseq),true),{seq,stseq});
 absent(await pci(p));a.equal((await state(p)).source.ref,reselected);
 await undo(p);a.deepEqual(await outputs(p),reversed);
 await p.evaluate(()=>RESET());a.equal(await state(p),null);absent(await pci(p));
 return {initial,reversed,ref};
});
test("post-only-and-kissing-excluded",async p=>{
 const st=await bareImplant(p);const s=await failed(p);
 await st.locator(".edb").fill("30");await st.locator(".edp").fill("18");await st.locator(".edp").press("Tab");
 const b=await balloon(p);
 await b.locator(".kiss-toggle").click();
 for(const [q,v] of [[".kb1","30"],[".kp1","12"],[".kb2","20"],[".kp2","14"]])await fill(b.locator(q),v);
 const before=await outputs(p);a.match(before[1],/выполнена «киссинг»-дилатация/);a.match(before[1],/постдилатац|оптимизац/i);
 await source(s);await finding(s);a.deepEqual(await outputs(p),before);absent(await pci(p));await picker(s,0);a.equal((await state(p)).source.ref,null);await guard(p);
 return {pending:await outputs(p)};
});

async function compareGuard(p){
 await p.evaluate(()=>setTab("out"));
 const v=p.locator("#o2");const text=await v.inputValue();
 await v.fill(text+"\nСинтетическая ручная запись.");await v.press("Tab");
 await p.evaluate(()=>setTab("in"));
 const st=p.locator(".ent:not(.bap) .ez").first();await st.fill("3528");await st.press("Tab");
 await p.evaluate(()=>setTab("out"));await p.locator("#manual-text-show").click();
 const edit=p.locator('#manual-text-compare [data-manual-text-field="o2"]');await edit.waitFor();
 for(const kind of ["old","new","cross"]){
  const q=await p.context().newPage();
  try{
   await q.goto("data:text/html,<textarea aria-label='buffer'></textarea>");
   const t=q.getByRole("textbox");await t.fill("rpo-cross-check");await t.selectText();await q.keyboard.press("Control+c");
   await p.bringToFront();
   await edit.evaluate((root,kind)=>{
    const a=$(".manual-text-old",root),b=$(".manual-text-new",root),r=document.createRange(),s=getSelection();s.removeAllRanges();
    if(kind==="cross"){r.setStart(a,0);r.setEnd(b,b.childNodes.length)}
    else r.selectNodeContents(kind==="old"?a:b);
    s.addRange(r);if(!s.toString())throw Error("no selected text");
   },kind);
   await p.keyboard.press("Control+c");
   await q.bringToFront();await t.fill("");await t.focus();await q.keyboard.press("Control+v");a.equal(await t.inputValue(),"rpo-cross-check");
  }finally{await q.close();await p.bringToFront()}
 }
}
test("merged-neighbor-same-device-key-no-rebind",async p=>{
 const main=await implant(p,"pm",{pairs:[["20","12"]]});await third(main,1);
 const side=await implant(p,"ov",{pairs:[["20","12"]]});await third(side,1);
 const s=await failed(p),ov=await failed(p,"ov");
 const old=await outputs(p);
 await checkBaseline(p,s,old);await picker(s,0);
 const now=await outputs(p),ref=(await state(p)).source.ref;appearance(now[1]);a(ref);unchanged(old,now);
 await source(ov);await fill(ov.locator('[data-rpo-segment="2"]'),77);await picker(ov,0);
 const other=await outputs(p);a.match(other[1],/ОВ в дистальной трети стенозирована до 77%/);
 a.notEqual((await state(p,"ov")).source.ref,ref);
 a.equal((await state(p)).source.ref,ref);
 // Explicitly remove the assigned main BK; neither neighboring artery nor its equal BK becomes its source.
 await fill(main.locator(".eb"),"");absent(await pci(p));
 a.equal((await state(p)).source.ref,ref);a.match(await pci(p),/ОВ в дистальной трети стенозирована до 77%/);
 await undo(p);a.deepEqual(await outputs(p),other);await compareGuard(p);
 return {old,now,other,ref};
});


test("two-applied-bif-groups-same-parameters-independent",async p=>{
 const main=await group(p,{k:"pm",side:"dv",tech:"T",first:"20",p1:"12"});
 const other=await group(p,{k:"ov",side:"vtk",tech:"T",first:"20",p1:"12"});
 await shown(p,main);await shown(p,other);
 const s=await failed(p),ov=await failed(p,"ov"),kissBefore=await kissSnapshot(p),old=await outputs(p);
 a(kissBefore.trace.some(([,v])=>v?.pre?.length),"expected actual structured side predilation source");
 await checkBaseline(p,s,old);await picker(s,0);
 const ref=(await state(p)).source.ref;a(ref);appearance(await pci(p));
 await source(ov);await fill(ov.locator('[data-rpo-segment="2"]'),77);await picker(ov,0);
 const both=await outputs(p),otherRef=(await state(p,"ov")).source.ref;
 a(otherRef);a.notEqual(ref,otherRef);
 appearance(both[1]);a.match(both[1],/ОВ в дистальной трети стенозирована до 77%/);unchanged(old,both);
 a.deepEqual(await kissSnapshot(p),kissBefore);
 await fill(main.locator(".bpb"),"");
 absent(await pci(p));a.equal((await state(p)).source.ref,ref);
 a.equal((await state(p,"ov")).source.ref,otherRef);
 a.match(await pci(p),/ОВ в дистальной трети стенозирована до 77%/);
 await undo(p);a.deepEqual(await outputs(p),both);
 return {old,both,ref,otherRef,kissBefore};
});


test("saved-BK2-delete-recreate-not-silent-rebind",async p=>{
 const {s,card}=await bif(p,"14"),old=await outputs(p);
 await source(s);await finding(s);const cs=await picker(s,2);await cs.last().click();
 const now=await outputs(p),ref=(await state(p)).source.ref;appearance(now[1]);a(ref);
 await card.locator(".bf-edit").click();await p.locator("#bfch").waitFor();await p.keyboard.press("Escape");await p.locator("#bfch").waitFor({state:"detached"});
 a.deepEqual(await outputs(p),now);a.equal((await state(p)).source.ref,ref);
 await card.locator(".bpre2-remove").click();absent(await pci(p));
 await undo(p);a.deepEqual(await outputs(p),now);
 await card.locator(".bpre2-remove").click();await card.locator(".bpre2-add").click();
 await fill(card.locator(".bpb2"),"20");await fill(card.locator(".bpq2"),"14");
 absent(await pci(p));a.equal((await state(p)).source.ref,ref);await guard(p);
 const latest=await picker(s,2);await latest.last().click();appearance(await pci(p));
 return {old,now,reselected:await outputs(p),ref};
});


for(const selected of [0,1])test("ordinary-identical-BK1-BK2-after-"+(selected+1),async p=>{
 const st=await implant(p,"pm",{pairs:[["20","12"],["20","12"]]});await third(st,1);
 const s=await failed(p),old=await outputs(p);
 await checkBaseline(p,s,old);a.deepEqual(await outputs(p),old);
 const ch=await picker(s,2);await ch.nth(selected).click();
 const now=await outputs(p),t=now[1],b=phrases(t);appearance(t);unchanged(old,now);notTreatment(t);
 if(selected===0){
  a.equal(b.length,2,t);
  a(b[0].end<t.indexOf(exactFinding)&&t.indexOf(exactFinding)<b[1].start,t);
 }else{
  if(b.length===1)a.match(b[0].text,/Двумя БК|Двумя баллонными катетерами|и БК/,"both distinct applications must precede selected BK2");
  else a.equal(b.length,2,t);
  a(b.at(-1).end<t.indexOf(exactFinding),t);
 }
 await verifyClear(p,s,old,now);
 return {old,now};
});


test("Papyrus-closes-preimplant-dilation-source",async p=>{
 const d=await balloon(p),seq=await d.getAttribute("data-seq");await bareImplant(p);
 const s=await failed(p);await source(s);await finding(s);await picker(s,0);
 const ref=(await state(p)).source.ref;appearance(await pci(p));
 const id=await p.evaluate(()=>{const e=EVADD("pf","pm");$(".pfi",e.d).value="1";$(".t_pap",e.d).value="1";$(".v_papz",e.d).value="3020";$(".v_papp",e.d).value="14";upd();return e.id});
 const after=await outputs(p);a.match(after[1],/Papyrus/);appearance(after[1]);
 await p.evaluate(({id,seq})=>stMove(EVBY[id],entBy(seq),false),{id,seq});
 const pending=await outputs(p);ordered(pending[1],"Papyrus","баллонная ангиопластика");absent(pending[1]);
 a.equal((await state(p)).source.ref,ref);await guard(p);
 await undo(p);a.deepEqual(await outputs(p),after);
 return {after,pending,ref};
});


test("RCA-dark-150-two-balloon-picker-geometry",async p=>{
 const first=await balloon(p,"pka",false,1),two=await balloon(p,"pka",false,1);
 await fill(two.locator(".eb"),"30");await bareImplant(p,"pka");
 const s=await failed(p,"pka"),old=await outputs(p);
 await checkBaseline(p,s,old);a.deepEqual(await outputs(p),old);
 const ch=await picker(s,2);
 const labels=await ch.allTextContents();a(labels[0].includes("ПКА")&&labels[1].includes("ПКА"));
 const g=await s.locator(".rpo-panel").evaluate(e=>{
  const box=e.getBoundingClientRect(),ar=e.closest(".acs").getBoundingClientRect();
  const buttons=[...e.querySelectorAll(".rpo-dilation-choice button")].map(x=>x.getBoundingClientRect());
  return {left:box.left-ar.left,right:ar.right-box.right,viewport:box.left>=0&&box.right<=innerWidth+1,visible:buttons.every(x=>x.width>0&&x.left>=box.left&&x.right<=box.right+1)};
 });
 a(g.left>0&&g.right>0&&g.viewport&&g.visible,JSON.stringify(g));
 await s.locator(".rpo-panel").screenshot({path:path.join(out,"RPO-4-PKA-150-dark.png")});
 await ch.last().click();
 const now=await outputs(p);a.match(now[1],/ПКА в дистальной трети стенозирована до 83%/);unchanged(old,now);
 await guard(p);await verifyClear(p,s,old,now);return {old,now,labels,g};
},{zoom:1.5,theme:"dark",width:1366});
test("saved-bif-side-DV-source-actual",async p=>{
 await group(p,{k:"pm",side:"dv",tech:"T",first:"20",p1:"12"});
 const s=await failed(p,"dv",0),kissBefore=await kissSnapshot(p),old=await outputs(p);
 a(kissBefore.trace.some(([,v])=>v?.pre?.length),"expected actual DV pre-kissing source");
 await source(s);a.deepEqual(await outputs(p),old);
 await fill(s.locator('[data-rpo-segment="1"]'),83);await picker(s,0);
 const now=await outputs(p),t=now[1];
 a.match(t,/ДВ в средней трети стенозирована до 83%/);
 a.doesNotMatch(t,/ПМЖВ в средней трети стенозирована до 83%/);
 ordered(t,"выполнена предилатация","ДВ в средней трети стенозирована до 83%.","имплантирован");
 unchanged(old,now);a.deepEqual(await kissSnapshot(p),kissBefore);await verifyClear(p,s,old,now);
 return {old,now,kissBefore,ref:(await state(p,"dv")).source.ref};
});


test("BAP-conflict-occlusion-return-no-silent-rebind",async p=>{
 const d=await balloon(p);await bareImplant(p);
 const s=await failed(p);await source(s);await finding(s);await picker(s,0);
 const ref=(await state(p)).source.ref,initial=await outputs(p);appearance(initial[1]);
 const row=p.locator('.row[data-k="pm"]:not(.grow)'),at=i=>row.locator("label:has(>.oc)").nth(i);
 await at(0).click();a((await state(p)).conflict);absent(await pci(p));
 await undo(p);a.deepEqual(await outputs(p),initial);
 await at(0).click();a((await state(p)).conflict);await third(d,0);await third(d,1);
 await at(1).click();a.equal((await state(p)).conflict,false);absent(await pci(p));a.equal((await state(p)).source.ref,ref);
 if(!await s.locator(".rpo-panel").isVisible())await s.locator(".rpo-toggle").click();
 const opts=await picker(s,1);await opts.click();appearance(await pci(p));
 return {initial,reselected:await outputs(p),ref};
});


test("in-stent-OV-actual-C-with-stale-ostial-mark",async p=>{
 const d=await balloon(p,"ov",false,1);await bareImplant(p,"ov");
 await lesion(p,{k:"ov",oc:[0],ostium:true,old:[1]});
 await p.locator('.row[data-k="ov"]:not(.grow) label:has(>.ocs)').click();
 await bg(p,"ov","-");const s=sr(p,"ov"),old=await outputs(p);
 await source(s);a.deepEqual(await outputs(p),old);await finding(s);await picker(s,0);
 const draft=await state(p,"ov"),now=await outputs(p);
 a.deepEqual(draft.anchor.occluded,[false,true,false]);a(draft.source.ref);
 a.match(now[1],/баллонная ангиопластика средней трети ОВ/);
 a.match(now[1],/ОВ в дистальной трети стенозирована до 83%/);
 a.doesNotMatch(now[1],/баллонная ангиопластика (?:устья и )?проксимальной трети ОВ/);
 unchanged(old,now);await guard(p);await verifyClear(p,s,old,now);
 return {old,now,anchor:draft.anchor,ref:draft.source.ref,seq:await d.getAttribute("data-seq")};
});


test("same-artery-merged-predilation-anchor",async p=>{
 const main=await implant(p,"pm",{pairs:[["20","12"]]});await third(main,1);const seq1=await main.getAttribute("data-seq");
 const other=await implant(p,"pm",{pairs:[["20","12"]]});await third(other,1);const seq2=await other.getAttribute("data-seq");
 a.notEqual(seq1,seq2);
 const s=await failed(p),old=await outputs(p);
 const before=phrases(old[1]);a.equal(before.length,1,"legacy same-key merged precondition: "+old[1]);
 a.match(before[0].text,/2,0 мм/);
 await checkBaseline(p,s,old);a.deepEqual(await outputs(p),old);
 const ch=await picker(s,2),refs=await ch.evaluateAll(xs=>xs.map(x=>x.dataset.value));
 a.notEqual(refs[0],refs[1]);await ch.first().click();
 const now=await outputs(p),t=now[1],b=phrases(t);appearance(t);unchanged(old,now);
 a.equal(b.length,2,t);a(b[0].end<t.indexOf(exactFinding)&&t.indexOf(exactFinding)<b[1].start,t);
 a.equal(t.slice(0,b[0].start),old[1].slice(0,before[0].start));
 a.equal(t.slice(b[1].end),old[1].slice(before[0].end));
 notTreatment(t);await verifyClear(p,s,old,now);
 const ref=(await state(p)).source.ref;
 await p.locator('.ent[data-seq="'+seq1+'"] [data-del]').click();absent(await pci(p));
 a.equal((await state(p)).source.ref,ref);await guard(p);
 await undo(p);a.deepEqual(await outputs(p),now);
 return {old,now,refs,seq1,seq2};
});


test("shared-bif-one-BK-two-RPO-same-packet",async p=>{
 await group(p,{k:"pm",side:"dv",tech:"T",first:"20",p1:"12"});
 const pm=await failed(p),dv=await failed(p,"dv",0),kissBefore=await kissSnapshot(p),old=await outputs(p);
 const before=phrases(old[1]);a.equal(before.length,1,"one actual group prep before observation");
 a(before[0].text.includes("ПМЖВ")&&before[0].text.includes("ДВ"),old[1]);
 await checkBaseline(p,pm,old);await picker(pm,0);
 const first=await outputs(p);appearance(first[1]);const ref1=(await state(p)).source.ref;
 await source(dv);a.deepEqual(await outputs(p),first);
 await fill(dv.locator('[data-rpo-segment="1"]'),77);await picker(dv,0);
 const now=await outputs(p),t=now[1],ref2=(await state(p,"dv")).source.ref;appearance(t);
 a.match(t,/ДВ в средней трети стенозирована до 77%/);a.notEqual(ref1,ref2);
 a.equal(JSON.parse(ref1)[1],JSON.parse(ref2)[1],"same actual shared BK application, artery-specific refs");
 const b=phrases(t);a.equal(b.length,1,t);a.equal(b[0].text,before[0].text);
 a(b[0].end<t.indexOf(exactFinding)&&b[0].end<t.indexOf("ДВ в средней трети стенозирована до 77%"),t);
 a(t.indexOf("имплантирован")>t.indexOf(exactFinding)&&t.indexOf("имплантирован")>t.indexOf("ДВ в средней трети стенозирована до 77%"),t);
 unchanged(old,now);a.deepEqual(await kissSnapshot(p),kissBefore);
 await clear(dv);a.deepEqual(await outputs(p),first);await undo(p);a.deepEqual(await outputs(p),now);
 return {old,first,now,ref1,ref2,kissBefore};
});


for(const index of [1,0])test("broken-donor-P-replacement-"+(index===1?"C":"P"),async p=>{
 const donor=await implant(p,"pm",{pairs:[["20","12"]]});await third(donor,0);
 const oldId=await donor.getAttribute("data-seq");
 await donor.locator(".dxin").click();await p.locator('#emenu [data-m="br"]').click();
 a(await p.locator('.bent[data-seq="'+oldId+'"]').isVisible());
 const e=await implant(p,"pm");await third(e,index);
 const id=await e.getAttribute("data-seq");if(await e.locator(".eb").inputValue())await fill(e.locator(".eb"),"");
 const s=await failed(p,"pm",index);
 const evidence=await p.evaluate(id=>sl().filter(x=>String(x.sq)===id).map(x=>({sq:x.sq,ix:x.ix,b:x.b,brk:x.brk?.map(z=>({sq:z.sq,ix:z.ix,b:z.b,q:z.q}))})),id);
 a.equal(evidence.length,1);a.deepEqual(evidence[0].ix,[index]);a(evidence[0].brk.some(z=>String(z.sq)===oldId&&z.ix.includes(0)&&z.b),"actual donor P must be attached to recipient "+JSON.stringify(evidence));
 const old=await outputs(p);await source(s);a.deepEqual(await outputs(p),old);await finding(s);
 if(index===1&&process.env.EXPECT_BROKEN_REPRO==="1"){
  // Diagnostic against the prior candidate: prove reproduction and preserve full source/recipient evidence.
  const q=choose(s);if(await q.count()===1)await q.click();
  const wrong=await outputs(p),draft=await state(p);appearance(wrong[1]);a(draft.source.ref);
  return {expectedRejected:true,old,wrong,evidence,draft};
 }else if(index===1){
  await picker(s,0);a.equal((await state(p)).source.ref,null);absent(await pci(p));a.deepEqual(await outputs(p),old);await guard(p);
 }else{
  await picker(s,0);a((await state(p)).source.ref);appearance(await pci(p));await guard(p);
 }
 return {old,now:await outputs(p),evidence,source:(await state(p)).source};
});


test("saved-bif-broken-donor-C-replacement-P-no-source",async p=>{
 const card=await group(p,{k:"pm",side:"dv",tech:"T",first:"20",p1:"12"});await shown(p,card);
 const donor=p.locator('.ent[data-bf-pick-role="main"]').first(),oldId=await donor.getAttribute("data-seq");await donor.locator(".dxin").click();await p.locator('#emenu [data-m="br"]').click();
 a(await p.locator('.bent[data-seq="'+oldId+'"]').isVisible());
 const select=card.locator('[data-bf-pick="main"]');a.equal(await select.inputValue(),"");
 await select.locator("..").locator("button").click();
 const id=await select.inputValue();a(id&&id!==oldId);
 const e=p.locator('.ent[data-seq="'+id+'"]');await fill(e.locator(".ez"),"3028");await third(e,0);
 const s=await failed(p,"pm",0);
 const evidence=await p.evaluate(id=>sl().filter(x=>String(x.sq)===id).map(x=>({sq:x.sq,ix:x.ix,b:x.b,brk:x.brk?.map(z=>({sq:z.sq,ix:z.ix,b:z.b,location:z.bfFailure?.location,group:z.bfFailure?.group}))})),id);
 a.equal(evidence.length,1);a.deepEqual(evidence[0].ix,[0]);
 a(evidence[0].brk.some(z=>String(z.sq)===oldId&&z.ix.includes(1)&&z.b&&z.location),"actual frozen saved-group donor C evidence "+JSON.stringify(evidence));
 const old=await outputs(p);await source(s);a.deepEqual(await outputs(p),old);await finding(s);
 absent(await pci(p));await picker(s,0);a.equal((await state(p)).source.ref,null);a.deepEqual(await outputs(p),old);await guard(p);
 return {old,evidence,source:(await state(p)).source};
});

(async()=>{
 a(file&&out);fs.mkdirSync(out,{recursive:true});
 const b=await browser(),selected=new RegExp(process.env.MATCH||".*"),passed=[],failed=[];
 try{
 for(const {name,fn,opts} of tests){if(!selected.test(name))continue;const p=await fixture(b,file,opts);
  try{const detail=await fn(p);passed.push({name,detail});console.log("PASS",name)}
  catch(e){if(e instanceof BaselineCaptured){passed.push({name,detail:{old:e.old,setupOnly:true}});console.log("BASELINE",name)}else{failed.push({name,error:String(e.stack||e)});console.error("FAIL",name,e.message);try{await p.screenshot({path:path.join(out,"FAIL-"+name+".png")})}catch{}}}
  finally{await p.context().close()}
 }
 }finally{await b.close()}
 const bytes=fs.readFileSync(file),sha256=crypto.createHash("sha256").update(bytes).digest("hex");
 fs.writeFileSync(path.join(out,"result.json"),JSON.stringify({sha256,bytes:bytes.length,passed,failed,issues},null,2)+"\n");
 console.log("TOTAL",passed.length,failed.length,issues.js.length,issues.http.length,sha256);
 a.deepEqual(failed,[]);a.deepEqual(issues,{js:[],http:[]});
})().catch(e=>{console.error(e.message);process.exitCode=1});
