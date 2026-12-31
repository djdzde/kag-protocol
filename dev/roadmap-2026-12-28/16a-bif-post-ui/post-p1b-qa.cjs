const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),Module=require("node:module"),crypto=require("node:crypto");
const {chromium}=require("playwright"),OLD=process.env.OLD16P1,KAG=process.env.KAG,BASE=process.env.BASE,OUT=process.env.QA_OUT;
assert(OLD&&KAG&&BASE&&OUT,"Set OLD16P1, OLD16, KAG, BASE, QA_OUT");
assert.equal(crypto.createHash("sha256").update(fs.readFileSync(OLD)).digest("hex"),"e09c3c5d64aacb9039eb71b2a50199ceb50831ffea5f7e69667599a265373b38");
const prev=require.resolve("./post-p1-qa.cjs"),s=fs.readFileSync(prev,"utf8"),boundary=s.indexOf('\ntest("P1-original');
assert(boundary>0);const m=new Module(prev,module);m.filename=prev;m.paths=module.paths;
m._compile(s.slice(0,boundary)+"\nmodule.exports={open,reset,seed,snapshot,enter,clipboard,undo,frame,getEnt,remove,errors,http,cases,panel,fld,value,second,nc,input,model,pending,inspect,realGroup,tuple,normalized,grab,markClipboard,group,shown,openEdit,finalDilation,apply,quick,localFill,diagnoseDiag,guard,postExportOracle,firstTuple,inspectLegacy};",prev);
const {open,reset,seed,snapshot,enter,clipboard,undo,frame,getEnt,remove,errors,http,cases,panel,fld,value,second,nc,input,model,pending,inspect,realGroup,tuple,normalized,grab,markClipboard,group,shown,openEdit,finalDilation,apply,quick,localFill,diagnoseDiag,guard,postExportOracle,firstTuple,inspectLegacy}=m.exports;
const tests=[],test=(n,f)=>tests.push([n,f]);
async function withPage(b,fn,file=KAG){const p=await open(b,file);p.setDefaultTimeout(45000);try{return await fn(p)}finally{await p.context().close()}}
const rawField=(p,id,c)=>getEnt(p,id).locator(".g-post:not(.bpost) ."+c);
async function localNc(p,id,i=1){await getEnt(p,id).locator(".g-post:not(.bpost) label:has(>.nc"+(i===2?"2":"")+")").click()}
async function setup(p,mode="auto",secondRow=false){
 await reset(p);await diagnoseDiag(p);const a=await enter(p,"pm","0");
 await localFill(p,a,"edb","35");await localFill(p,a,"edp","18-20");
 const b=await enter(p,"pm","1");assert.notEqual(a,b);
 assert.deepEqual([await rawField(p,b,"edb").inputValue(),await rawField(p,b,"edp").inputValue()],["3,5","18-20"]);
 if(["diameter","both","diameter-cleared"].includes(mode))await localFill(p,b,"edb",mode==="diameter-cleared"?"":"375");
 if(["pressure","both","pressure-cleared"].includes(mode))await localFill(p,b,"edp",mode==="pressure-cleared"?"":"16");
 if(mode==="NC")await localNc(p,b);
 if(secondRow)for(const id of [a,b]){
  await getEnt(p,id).locator(".g-post:not(.bpost) .pb2a").click();
  await localFill(p,id,"edb2",id===a?"375":"35");await localFill(p,id,"edp2",id===a?"20-22":"16-18");
 }
 const card=await quick(p,getEnt(p,b));return {a,b,card}
}
async function state(p,ids){
 return p.evaluate(ids=>ids.map(id=>{
  const e=$('.ent[data-seq="'+id+'"]'),x=bifPostPanel(e),legacy=postLegacyPanel(e),row=sl0().find(o=>o.sq===+id);
  const fields=["edb","edp","nc","edb2","edp2","nc2"];
  return {id,ordinary:fields.map(c=>{const f=$("."+c,legacy);return f.type==="checkbox"?f.checked:f.value}),
   oldProof:fields.map(c=>{const f=$("."+c,legacy);return [f.dataset.u||null,f.dataset.postLegacyFrom||null,f.getAttribute("data-pressure-manual"),legacyPostRetired(e,c),f.dataset.postLegacyLocal||null]}),
   oldSecond:$(".pb2on",legacy).checked,stage:x&&!x.hidden?bifPostData(e):null,own:[x?.dataset.postOwn1||null,x?.dataset.postOwn2||null],touched:x?.dataset.postTouched||null,
   rev:e.dataset.bifPostRev||null,floor:e.dataset.bifPostFresh??null,retired:e.dataset.bifPostRetiredFields||null,
   legacyDb:[row?.db??null,row?.dp??null,row?.nc??null,row?.db2??null,row?.dp2??null,row?.nc2??null]};
 }),ids)
}
const D=["edb","edp","nc"],actions=[["edb","4"],["edb",""],["edp","22"],["edp",""],["nc",null]];
async function action(p,id,c,v){if(c==="nc"||c==="nc2")await nc(p,id,c.endsWith("2")?2:1);else await input(p,id,c,v)}
function sameUntouched(before,after,exception,label){
 for(let j=0;j<before.length;j++)if(!exception.includes(j))assert.deepEqual(after[j],before[j],label+" component "+j);
}
function rejectChangedExcept(before,after,exceptions,label){
 sameUntouched(before.ordinary,after.ordinary,exceptions,label);
 // A valid recipient edit may affirm an untouched, proved companion.
 // Only the route-local proof marker may be added, never another value.
 for(let j=0;j<before.oldProof.length;j++)if(!exceptions.includes(j)){
  assert.deepEqual(after.oldProof[j].slice(0,4),before.oldProof[j].slice(0,4),label+" provenance "+j);
  if(after.oldProof[j][4]!==before.oldProof[j][4])assert(before.oldProof[j][1]&&!before.oldProof[j][4]&&after.oldProof[j][4],label+" only confirmed copied companion "+j);
 }
 assert.equal(after.oldSecond,before.oldSecond,label+" old second toggle")
}
async function nativeClinicalCopy(p,expected){
 const button=await clipboard(p,"button");assert.equal(button,await clipboard(p,"native"));
 if(expected)assert.match(button,expected);return button
}
const expectedPost=p=>new RegExp("БК(?: NC)? 3,75 мм выполнена оптимизация[^.]*давлением "+p+" атм");
test("P1b-Astra-mirror-1-old-repro-and-11B",async b=>{
 const broken=await withPage(b,async p=>{
  const{a,b}=await setup(p,"diameter");
  assert.equal(await value(p,b,"edp"),"18-20");await nc(p,a);
  assert.equal(await value(p,b,"edp"),"12-14");
  await input(p,a,"edb","");await getEnt(p,b).locator("label:has(>.ebf)").click();
  return nativeClinicalCopy(p,expectedPost("12-14"));
 },OLD);
 const baseline=await withPage(b,async p=>{
  const{a,b}=await setup(p,"diameter");
  await localNc(p,a);await localFill(p,a,"edb","");await getEnt(p,b).locator("label:has(>.ebf)").click();
  return nativeClinicalCopy(p,expectedPost("18-20"))
 },BASE);
 return {broken,baseline}
});
test("P1b-Astra-mirror-2-old-repro-and-11B",async b=>{
 const broken=await withPage(b,async p=>{
  const{a,b}=await setup(p,"pressure");assert.equal(await value(p,b,"edb"),"3,5");await nc(p,a);
  assert.equal(await value(p,b,"edb"),"");return {visible:await model(p,b),legacy:await inspectLegacy(p,b)}
 },OLD);
 const baseline=await withPage(b,async p=>{
  const{a,b}=await setup(p,"pressure");await localNc(p,a);
  assert.equal(await rawField(p,b,"edb").inputValue(),"3,5");assert.equal(await rawField(p,b,"edp").inputValue(),"16");
  await getEnt(p,b).locator("label:has(>.ebf)").click();
  const copy=await nativeClinicalCopy(p,/БК NC 3,5 мм \(давлением 16 атм\)/);return copy
 },BASE);
 return {broken,baseline}
});
test("P1b-Astra-mirror-1-fixed-native-copy-undo",b=>withPage(b,async p=>{
 const{a,b}=await setup(p,"diameter"),before=await state(p,[a,b]);
 await nc(p,a);await firstTuple(p,b,"3,75","18-20",true,null);
 const changed=await state(p,[a,b]);
 assert.deepEqual(changed[0].ordinary.slice(0,2),before[0].ordinary.slice(0,2));assert.deepEqual(changed[1].ordinary,before[1].ordinary);
 await undo(p);assert.deepEqual(await state(p,[a,b]),before);await nc(p,a);
 await input(p,a,"edb","");await firstTuple(p,b,"3,75","18-20",true,null);
 await getEnt(p,b).locator("label:has(>.ebf)").click();
 assert.deepEqual(await pending(p),[]);const copy=await nativeClinicalCopy(p,expectedPost("18-20"));assert.doesNotMatch(copy,expectedPost("12-14"));
 return {before,changed,after:await state(p,[a,b]),copy}
}));
test("P1b-Astra-mirror-2-fixed-untouched-diameter-undo",b=>withPage(b,async p=>{
 const{a,b}=await setup(p,"pressure"),before=await state(p,[a,b]);
 await nc(p,a);await firstTuple(p,b,"3,5","16",true,null);
 const changed=await state(p,[a,b]);assert.deepEqual(changed[1].ordinary,before[1].ordinary);
 await guard(p);await undo(p);assert.deepEqual(await state(p,[a,b]),before);
 // The same-artery prior diameter was confirmed by manual recipient pressure.
 // It stays independent, even when the former source diameter is cleared.
 await input(p,a,"edb","");await firstTuple(p,b,"3,5","16",true,null);
 await getEnt(p,b).locator("label:has(>.ebf)").click();assert.deepEqual(await pending(p),[]);
 const copy=await nativeClinicalCopy(p,/БК NC 3,5 мм выполнена оптимизация[^.]*давлением 16 атм/);
 return {before,changed,after:await state(p,[a,b]),copy}
}));
for(const mode of ["auto","diameter","pressure","both","NC","diameter-cleared","pressure-cleared"])test("P1b-component-crossproduct-"+mode,b=>withPage(b,async p=>{
 const{a,b}=await setup(p,mode),ids=[a,b],before=await state(p,[a,b]),records=[];
 for(const actor of [0,1])for(const [c,v] of actions){
  const n=D.indexOf(c),other=1-actor;await action(p,ids[actor],c,v);
  const after=await state(p,ids),label=mode+" "+actor+" "+c+" "+String(v);
  rejectChangedExcept(before[actor],after[actor],[n],label+" actor");
  const dependent=actor===0&&n<2&&before[1].oldProof[n][1]===a&&!before[1].oldProof[n][0]&&!before[1].oldProof[n][4];
  const own=after[actor].stage.first,priorOwn=before[actor].stage.first;
  const propagated=actor===0&&mode==="auto"&&!!own[0];
  rejectChangedExcept(before[other],after[other],dependent||propagated?[n]:[],label+" other");
  if(dependent)assert.equal(after[1].ordinary[n],"",label+" revoked actual old dependent");
  else if(propagated)assert.equal(after[1].ordinary[n],before[1].ordinary[n],label+" unaffected old non-dependent component");
  sameUntouched(priorOwn,own,[n],label+" actor stage");
  if(n===0)assert.equal(own[n],v==="4"?"4,0":v,label);
  if(n===1)assert.equal(own[n],v,label);
  if(n===2)assert.equal(own[n],!priorOwn[n],label);
  if(actor===1)assert.deepEqual(after[0].stage.first,before[0].stage.first,label+" source stable");
  else if(mode==="auto"&&own[0]){
   assert.deepEqual(after[1].stage.first,own,label+" complete new shared tuple");
  }else if(mode!=="auto"){
   const expected=[...before[1].stage.first];if(dependent)expected[n]="";
   assert.deepEqual(after[1].stage.first,expected,label+" independent recipient");
  }
  if((await pending(p)).length){const x=await postExportOracle(p);if(!x.v16c)assert.match(x.reason,/тестовой сборке/);else if(x.bad)assert(x.reason,label+" invalid");else assert.equal(x.reason,"",label+" complete export")}
  else if(actor===0&&c==="edb"&&v===""){const copy=await nativeClinicalCopy(p);assert.doesNotMatch(copy,/выполнена оптимизация/,label)}
  records.push({actor,c,v,after});
  if(JSON.stringify(after)!==JSON.stringify(before)){await undo(p);assert.deepEqual(await state(p,ids),before,label+" exact single Undo")}else assert.equal(c!=="nc"&&v==="",true,label+" legitimate no-op");
 }
 return {before,records,cases:records.length}
}));
test("P1b-manually-owned-new-recipient-protected-from-next-source-edit",b=>withPage(b,async p=>{
 const{a,b}=await setup(p,"auto");await nc(p,b);
 const prior=await model(p,b);assert.deepEqual(prior.first,["3,5","18-20",false]);
 await input(p,a,"edp","22");await input(p,a,"edb","4");
 // Explicit receiver affirms only the matching proven legacy companions.
 // This protects both the visible draft and the confirmed old fields.
 assert.deepEqual((await model(p,b)).first,prior.first);
 const raw=await state(p,[a,b]);assert.equal(raw[1].ordinary[0],"3,5");assert.equal(raw[1].ordinary[1],"18-20");
 await input(p,b,"edb","");assert.equal((await model(p,b)).first[1],"18-20");
 await guard(p);return {prior,raw,after:await state(p,[a,b])}
}));
test("P1b-cleared-stage-source-cannot-revive-disjoint-old-diameter",b=>withPage(b,async p=>{
 await reset(p);await diagnoseDiag(p);
 const ov=await enter(p,"ov","1");await localFill(p,ov,"edb","325");await localFill(p,ov,"edp","16");
 const a=await enter(p,"pm","0");await localFill(p,a,"edb","35");await localFill(p,a,"edp","18-20");
 const b=await enter(p,"pm","1");
 assert.deepEqual([await rawField(p,b,"edb").inputValue(),await rawField(p,b,"edp").inputValue()],["3,25","16"]);
 await quick(p,getEnt(p,b));await firstTuple(p,b,"3,5","18-20",true,a);
 const original=await state(p,[ov,a,b]);assert.equal(original[2].oldProof[0][1],ov);
 await input(p,a,"edb","");assert.equal(await value(p,b,"edb"),"");
 let cleared=await state(p,[ov,a,b]);assert.deepEqual(cleared[0],original[0]);assert.equal(cleared[2].ordinary[0],"");assert.equal(cleared[2].ordinary[1],"16");
 await getEnt(p,b).locator("label:has(>.ebf)").click();cleared=await state(p,[ov,a,b]);assert.equal(cleared[2].legacyDb[0],"");
 const copied=await nativeClinicalCopy(p);assert.equal((copied.match(/БК NC 3,25 мм/g)||[]).length,1);
 return {original,cleared,copied}
}));
test("P1b-pressure-edited-then-cleared-retired-copy-stays-blank",b=>withPage(b,async p=>{
 await reset(p);await diagnoseDiag(p);
 const ov=await enter(p,"ov","1");await localFill(p,ov,"edb","325");await localFill(p,ov,"edp","16");
 const a=await enter(p,"pm","0");await localFill(p,a,"edb","35");await localFill(p,a,"edp","18-20");
 const b=await enter(p,"pm","1");assert.deepEqual([await rawField(p,b,"edb").inputValue(),await rawField(p,b,"edp").inputValue()],["3,25","16"]);
 await quick(p,getEnt(p,b));await firstTuple(p,b,"3,5","18-20",true,a);
 const original=await state(p,[ov,a,b]);
 await input(p,a,"edp","22");await firstTuple(p,b,"3,5","22",true,a);
 await input(p,a,"edp","");await firstTuple(p,b,"3,5","",true,a);
 let cleared=await state(p,[ov,a,b]);assert.equal(cleared[2].ordinary[1],"");assert.equal(cleared[2].ordinary[0],"3,25");assert.deepEqual(cleared[0],original[0]);
 await input(p,a,"edb","");await getEnt(p,b).locator("label:has(>.ebf)").click();
 cleared=await state(p,[ov,a,b]);assert.equal(cleared[2].ordinary[0],"");assert.equal(cleared[2].ordinary[1],"");assert.deepEqual(cleared[0],original[0]);
 const copy=await nativeClinicalCopy(p);assert.equal((copy.match(/БК NC 3,25 мм/g)||[]).length,1);return {original,cleared,copy}
}));
test("P1b-existing-wizard-link-preserves-proven-manual-recipient",b=>withPage(b,async p=>{
 const{a,b}=await setup(p,"diameter");
 await getEnt(p,b).locator("label:has(>.ebf)").click();
 const ordinary=[await rawField(p,b,"edb").inputValue(),await rawField(p,b,"edp").inputValue()];
 assert.deepEqual(ordinary,["3,75","18-20"]);
 await p.locator('.srow[data-k=pm] [data-addbf=pm]').evaluate(e=>e.click());
 const side=p.locator('#bfch [data-bfch-s=dv]');if(await side.count())await side.click();
 await p.locator('#bfch [data-bfch-i="0"]').click();await p.locator('#bfch [data-bfch-t=T]').click();
 await p.locator('#bfch .wiz-stent-line[data-seq="'+b+'"]').click();
 const fresh=p.locator('#bfch .woptions button').filter({hasText:"+ Новый стент"});if(await fresh.isVisible())await fresh.click();
 await p.locator("#bfch [name=size]").fill("2519");await p.locator("#bfch .wform button[type=submit]").click();
 await finalDilation(p,{first:"20",pot:true});await apply(p);
 const initial=await state(p,[a,b]);await nc(p,a);await firstTuple(p,b,"3,75","18-20",true,null);
 await input(p,a,"edb","");await firstTuple(p,b,"3,75","18-20",true,null);
 const after=await state(p,[a,b]);assert.deepEqual(after[1].ordinary,initial[1].ordinary);
 await undo(p);await undo(p);assert.deepEqual(await state(p,[a,b]),initial);
 return {ordinary,initial,after}
}));
test("P1b-third-new-and-unrelated-old-field-provenance",b=>withPage(b,async p=>{
 const{a,b}=await setup(p,"auto");await nc(p,a);
 const c=await enter(p,"pm","2"),ov=await enter(p,"ov","1");
 await firstTuple(p,c,"3,5","18-20",false,a);
 assert.equal(await panel(p,ov).count(),0);
 let original=await state(p,[a,b,c,ov]);assert.deepEqual(original.map(x=>x.ordinary.slice(0,2)),Array(4).fill(["3,5","18-20"]));
 await input(p,a,"edb","");
 const cleared=await state(p,[a,b,c,ov]);assert(cleared.every(x=>x.ordinary[0]===""&&x.ordinary[1]==="18-20"));
 assert.deepEqual(await pending(p),[]);assert.doesNotMatch(await nativeClinicalCopy(p),/выполнена оптимизация/);
 await undo(p);assert.deepEqual(await state(p,[a,b,c,ov]),original);
 // A later actual pressure edit can retire only the old pressure copies;
 // the stage still propagates its complete new tuple inside the artery.
 await input(p,a,"edp","22");const next=await state(p,[a,b,c,ov]);
 assert(next.every(x=>x.ordinary[0]==="3,5"));assert(next.slice(1).every(x=>x.ordinary[1]===""));
 await firstTuple(p,b,"3,5","22",false,a);await firstTuple(p,c,"3,5","22",false,a);
 assert.equal(await panel(p,ov).count(),0);await guard(p);
 return {original,cleared,next}
}));
for(const actor of [0,1])test("P1b-second-row-component-crossproduct-"+actor,b=>withPage(b,async p=>{
 const{a,b}=await setup(p,"diameter",true),ids=[a,b],before=await state(p,ids),records=[];
 for(const [c,v] of [["edb2","4"],["edb2",""],["edp2","24"],["edp2",""],["nc2",null]]){
  const n=3+["edb2","edp2","nc2"].indexOf(c);await action(p,ids[actor],c,v);
  const after=await state(p,ids);rejectChangedExcept(before[actor],after[actor],[n],c+" second local");
  assert.deepEqual(after[1-actor],before[1-actor]);
  assert.deepEqual(after[actor].stage.first,before[actor].stage.first);
  sameUntouched(before[actor].stage.second,after[actor].stage.second,[n-3],c+" second tuple");
  await undo(p);assert.deepEqual(await state(p,ids),before,c+" one Undo");records.push({c,v,after});
 }
 await panel(p,ids[actor]).locator(".pb2x").click();
 const removed=await state(p,ids);assert.equal(removed[actor].stage.second,null);
 assert.equal(removed[actor].oldSecond,false);assert.equal(removed[actor].ordinary[3],"");
 assert.deepEqual(removed[actor].ordinary.slice(0,3),before[actor].ordinary.slice(0,3));
 assert.deepEqual(removed[1-actor],before[1-actor]);await undo(p);assert.deepEqual(await state(p,ids),before);
 return {before,records,removed}
}));
test("P1b-new-replacement-first-NC-pressure-then-diameter",b=>withPage(b,async p=>{
 const{c,ids:[main]}=await realGroup(p);await input(p,main,"edb","325");await input(p,main,"edp","18-20");
 await shown(p,c);await getEnt(p,main).locator(".dxin").click();await p.locator('#emenu button[data-m="br"]').click();
 const select=c.locator('[data-bf-pick="main"]');assert.equal(await select.inputValue(),"");
 await select.locator("..").locator("button").click();const r=await select.inputValue();
 const size=getEnt(p,r).locator(".ez");await size.fill("3028");await size.press("Tab");
 const peer=await enter(p,"pm","2");assert.equal(await value(p,r,"edb"),"");assert.equal(await value(p,peer,"edb"),"");
 await nc(p,r);assert.equal(await value(p,peer,"edb"),"");
 await input(p,r,"edp","20");assert.equal(await value(p,peer,"edb"),"");
 await input(p,r,"edb","35");await firstTuple(p,peer,"3,5","20",false,r);
 const before=await state(p,[r,peer]);await undo(p);assert.equal(await value(p,peer,"edb"),"");await input(p,r,"edb","35");await firstTuple(p,peer,"3,5","20",false,r);
 return {before,after:await state(p,[r,peer])}
}));
// P1C: a valid manual recipient update affirms its proved companion,
// independently of the source. 11B's former loss is not a clinical etalon.
const OLD16P1B=process.env.OLD16P1B;
const post35p16=/БК NC 3,5 мм выполнена оптимизация[^.]*давлением 16 атм/;
async function validCut(p,expected){
 await p.evaluate(()=>setTab("out"));const box=p.locator("#o2");await box.focus();await box.selectText();await p.keyboard.press("Control+x");
 const result=await grab(p);assert.equal(result,expected);return result
}
test("P1c-parent-full-mirror-and-11B-not-etalon",async b=>{
 assert(OLD16P1B);assert.equal(crypto.createHash("sha256").update(fs.readFileSync(OLD16P1B)).digest("hex"),"148357275e9102b8a95f9b93ba0107a5b02763d58e968844585dc74dcf030aed");
 const old=await withPage(b,async p=>{const{a,b}=await setup(p,"pressure");await nc(p,a);await input(p,a,"edb","");await getEnt(p,b).locator("label:has(>.ebf)").click();const copy=await nativeClinicalCopy(p);assert.doesNotMatch(copy,post35p16);return copy},OLD16P1B);
 const historical=await withPage(b,async p=>{const{a,b}=await setup(p,"pressure");await localNc(p,a);await localFill(p,a,"edb","");await getEnt(p,b).locator("label:has(>.ebf)").click();const copy=await nativeClinicalCopy(p);assert.doesNotMatch(copy,post35p16);return copy},BASE);
 const fixed=await withPage(b,async p=>{const{a,b}=await setup(p,"pressure");await nc(p,a);await input(p,a,"edb","");await firstTuple(p,b,"3,5","16",true,null);await getEnt(p,b).locator("label:has(>.ebf)").click();const copy=await nativeClinicalCopy(p,post35p16);await validCut(p,copy);return copy});
 return {old,historical,fixed};
});
for(const mode of ["diameter","pressure","NC","both"])test("P1c-ordinary-confirmed-"+mode,b=>withPage(b,async p=>{
 const{a,b}=await setup(p,mode);await getEnt(p,b).locator("label:has(>.ebf)").click();
 const before=(await state(p,[a,b]))[1];const [d,pressure,ncValue]=before.ordinary;
 assert(d&&pressure);assert(before.oldProof[0][0]||before.oldProof[0][4]);assert(before.oldProof[1][0]||before.oldProof[1][4]||before.oldProof[1][2]!==null);
 await localFill(p,a,"edp","22");await localFill(p,a,"edb","4");
 assert.deepEqual((await state(p,[a,b]))[1],before);
 await localFill(p,a,"edb","");await localFill(p,a,"edp","");assert.deepEqual((await state(p,[a,b]))[1],before);
 await quick(p,getEnt(p,b));await firstTuple(p,b,d,pressure,ncValue,null);
 const c=await enter(p,"pm","2");await firstTuple(p,c,d,pressure,ncValue,b);await guard(p);
 const own=(await state(p,[b]))[0];await getEnt(p,b).locator("label:has(>.ebf)").click();
 assert.deepEqual((await state(p,[b]))[0].ordinary,own.ordinary);assert.deepEqual(await pending(p),[]);
 const copy=await nativeClinicalCopy(p,new RegExp(d.replace(",","[,]" )+" мм[^.]*"+pressure));return {before,own,copy};
}));
test("P1c-disjoint-graft-or-branch-not-confirmed",b=>withPage(b,async p=>{
 await reset(p);await diagnoseDiag(p);const [ov,pm,graft,dv]=await seed(p,{graft:"pm",st:[["ov","1"],["pm","0"],["g_pm","1"],["dv","1"]]});
 await localFill(p,ov,"edb","325");await localFill(p,ov,"edp","18-20");
 await localFill(p,pm,"edp","16");await localNc(p,graft);await localNc(p,dv);
 const rows=await state(p,[ov,pm,graft,dv]);
 for(const row of rows.slice(1))assert(row.oldProof.slice(0,2).every(x=>!x[4]),"disjoint or graft must not become confirmed");
 await quick(p,getEnt(p,pm));await firstTuple(p,pm,"","16",true,null);
 assert.equal((await inspectLegacy(p,pm)).text,"");return {rows,converted:await state(p,[ov,pm,graft,dv])};
}));
test("P1c-source-delete-keeps-confirmed-recipient-and-Undo",b=>withPage(b,async p=>{
 const{a,b}=await setup(p,"pressure");await getEnt(p,b).locator("label:has(>.ebf)").click();
 const before=(await state(p,[b]))[0];assert(before.oldProof[0][4]);await remove(p,a);await frame(p);
 assert.equal(await getEnt(p,a).count(),0);assert.deepEqual((await state(p,[b]))[0].ordinary,before.ordinary);
 await undo(p);assert.equal(await getEnt(p,a).count(),1);assert.deepEqual((await state(p,[b]))[0],before);
 await remove(p,a);await quick(p,getEnt(p,b));await firstTuple(p,b,"3,5","16",true,null);
 const c=await enter(p,"pm","2");await firstTuple(p,c,"3,5","16",true,b);
 return {before,after:await state(p,[b,c])};
}));

(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:["--no-sandbox","--disable-gpu","--disable-dev-shm-usage","--disable-background-networking","--allow-file-access-from-files"]});
 const passed=[],failed=[],match=new RegExp(process.env.MATCH||".*");
 try{for(const[n,f] of tests.filter(([n])=>match.test(n)))try{
  const result=await f(b);fs.writeFileSync(path.join(OUT,n+".json"),JSON.stringify(result,null,2));passed.push(n);console.log("PASS",n)
 }catch(e){failed.push([n,String(e.stack||e)]);console.error("FAIL",n,e.message)}}finally{await b.close()}
 const result={sha256:crypto.createHash("sha256").update(fs.readFileSync(KAG)).digest("hex"),bytes:fs.statSync(KAG).size,passed,failed,errors,http};fs.writeFileSync(path.join(OUT,"result.json"),JSON.stringify(result,null,2));
 console.log("TOTAL",passed.length,"FAILED",failed.length,"JS",errors.length,"HTTP",http.length);
 assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
