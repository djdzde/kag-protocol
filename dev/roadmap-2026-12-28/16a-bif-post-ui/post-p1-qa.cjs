const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),Module=require("node:module"),crypto=require("node:crypto");
const {chromium}=require("playwright"),OLD=process.env.OLD16,KAG=process.env.KAG,BASE=process.env.BASE,OUT=process.env.QA_OUT;
assert(OLD&&KAG&&BASE&&OUT,"Set OLD16, KAG, BASE, QA_OUT");assert.equal(crypto.createHash("sha256").update(fs.readFileSync(OLD)).digest("hex"),"64c0ab9635ac1e1f724e316dc17b633ce63bef48286327b75c630105abc30a78");
const original=require.resolve("./post-ui-qa.cjs"),s=fs.readFileSync(original,"utf8"),boundary=s.indexOf("\nfor(const theme ");
assert(boundary>0);const m=new Module(original,module);m.filename=original;m.paths=module.paths;
m._compile(s.slice(0,boundary)+"\nmodule.exports={open,reset,seed,snapshot,enter,clipboard,undo,frame,getEnt,remove,errors,http,cases,panel,fld,value,second,nc,input,model,pending,inspect,realGroup,tuple,normalized,withPage,grab,markClipboard,group,shown,openEdit,finalDilation,apply};",original);
const {open,reset,seed,snapshot,enter,clipboard,undo,frame,getEnt,remove,errors,http,cases,panel,fld,value,second,nc,input,model,pending,inspect,realGroup,tuple,normalized,grab,markClipboard,group,shown,openEdit,finalDilation,apply}=m.exports;
const {quick}=require("../04-provisional/qa.cjs"),tests=[],test=(n,f)=>tests.push([n,f]);
async function withPage(b,fn,file=KAG){const p=await open(b,file);p.setDefaultTimeout(45000);try{return await fn(p)}finally{await p.context().close()}}
async function localFill(p,id,c,v){const f=getEnt(p,id).locator(".g-post:not(.bpost) ."+c);await f.fill(v);await f.press("Tab");await frame(p)}
async function diagnoseDiag(p){await p.evaluate(()=>{const a=row("dv");a.hidden=false;a.classList.remove("hid");upd()})}
async function stageSeed(p){await reset(p);await diagnoseDiag(p);const a=await enter(p,"pm","0");await localFill(p,a,"edb","35");const b=await enter(p,"pm","1");assert.notEqual(a,b);assert.equal(await getEnt(p,b).locator(".edb").inputValue(),"3,5");return{a,b}}
const postRe=/БК (?:NC )?3,5 мм выполнена оптимизация/;
async function inspectLegacy(p,id){return getEnt(p,id).evaluate(e=>{
 const w=bifPostPanel(e);
 return {ordinary:[$(".edb",e).value,$(".edp",e).value,$(".nc",e).checked,$(".pb2on",e).checked,$(".edb2",e).value],
   owners:[$(".edb",e).dataset.u||null,$(".edb",e).dataset.postLegacyFrom||null,$(".edp",e).dataset.postLegacyFrom||null],
   draft:w&&!w.hidden?bifPostData(e):null,rev:e.dataset.bifPostRev||null,floor:e.dataset.bifPostFresh??null,retired:e.dataset.bifPostRetired1||null,
   text:sl0().find(x=>x.sq===+e.dataset.seq)?.db??null};
})}
async function firstTuple(p,id,d,press,noncompliant,source){
 const x=await model(p,id);assert(x,id+" no post state");
 assert.equal(x.first[0],d);if(press!=null)assert.equal(normalized(x.first[1]),normalized(press));if(noncompliant!=null)assert.equal(x.first[2],noncompliant);
 if(source!==undefined)assert.equal(x.inheritedFrom,source);
 return x
}
// 16C removes only the old unconditional preview block. Keep previous
// state assertions, real clipboard checks, and fail-closed invalid cases.
async function postExportOracle(p){
 return p.evaluate(()=>{
  const v16c=!BIF_POST_NOTICE.includes("тестовой сборке"),active=bifPostPending(),reason=ClinicalExport.reason("o2",{native:true}),text=GEN.o2||"";
  const bad=MISS.some(e=>!(e?.closest?.("#arts .row")||e===$("#dom")||e?.querySelector?.("#frk,#mrk")))||/_{3,}/.test(text)||!!window.anomalyRouteIssue||active.some(([sq,data])=>{
   const e=$('.ent[data-seq="'+sq+'"]'),b=e&&bifPostGroup(e),shape=b&&bfSideGeometry(b,e,e.dataset.bfPickRole);
   return !e||quickPendingMember(e)||!wizardStentSize($(".ez",e).value)||unresolvedRcaTransition(e)||shape&&!bfSideClin(b,e)||[data.first,data.second].some(r=>r?.[0]?.trim()&&(!PRESSURES.normDia(r[0])||r[1]?.trim()&&!PRESSURES.normalize(r[1])));
  });
  return {v16c,active,reason,bad,text};
 });
}
async function guard(p){
 assert((await pending(p)).length>0);
 const proof=await postExportOracle(p);
 const reason=await p.evaluate(()=>Object.fromEntries(ClinicalExport.ids.map(id=>[id,ClinicalExport.reason(id,{native:true})])));
 if(!proof.v16c)assert.match(reason.o2,/тестовой сборке/);
 else if(proof.bad)assert(reason.o2,"incomplete/invalid new post must block");
 else{
  assert.equal(reason.o2,"","complete active post must export");
  const post=proof.text.match(/(?:Баллонным катетером \(БК\)|БК)[^.]*выполнена оптимизация[^.]*\./g)||[];
  for(const [,d] of proof.active)for(const r of [d.first,d.second])if(r?.[0]?.trim())assert(post.some(x=>x.includes(r[0]+" мм")),"actual used diameter absent: "+r[0]);
 }
 const independent=await p.evaluate(()=>{LS.pz={...(LS.pz||{}),intro:0,cz:0};upd(1);setTab("out");return ClinicalExport.reason("o1",{native:true})});
 assert.equal(independent,"","independent KAG must actually be copyable");
 const diag=p.locator("#o1"),diagButton=p.locator('[data-c="o1"]'),diagText=await diag.inputValue();
 await diagButton.click();await diagButton.filter({hasText:"Скопировано"}).waitFor();assert.equal(await grab(p),diagText);
 await diag.focus();await diag.selectText();await p.keyboard.press("Control+c");assert.equal(await grab(p),diagText);
 await p.evaluate(()=>{delete LS.pz.intro;delete LS.pz.cz;upd(1);setTab("out")});
 const before=await p.locator("#o2").inputValue();
 if(!proof.v16c||proof.bad){
  assert(await p.locator('[data-c="o2"]').isDisabled());
  for(const event of ["Control+c","Control+x"]){
   const marker="P1 actual clipboard "+event;await markClipboard(p,marker);
   const a=p.locator("#o2");await a.focus();await a.selectText();await p.keyboard.press(event);
   assert.equal(await grab(p),marker);assert.equal(await a.inputValue(),before)
  }
 }else{
  assert.equal(await clipboard(p,"button"),before);assert.equal(await clipboard(p,"native"),before);
 }
 await p.evaluate(()=>setTab("in"));
 return reason;
}
async function validCopy(p){const a=await clipboard(p,"button"),b=await clipboard(p,"native");assert.equal(a,b);assert.doesNotMatch(a,postRe);return a}
test("P1-original-stale-copy-97d8-repro-and-11B-etalon",async b=>{
 const old=await withPage(b,async p=>{
  const {a,b}=await stageSeed(p);await quick(p,getEnt(p,b));await input(p,a,"edb","");
  assert.equal(await value(p,a,"edb"),"");assert.equal(await value(p,b,"edb"),"");assert.deepEqual(await pending(p),[]);
  assert.match(await clipboard(p,"button"),postRe);assert.match(await clipboard(p,"native"),postRe);
  return {a:await inspectLegacy(p,a),b:await inspectLegacy(p,b),copy:await clipboard(p,"button")}
 },OLD);
 const base=await withPage(b,async p=>{
  const {a,b}=await stageSeed(p);await quick(p,getEnt(p,b));await localFill(p,a,"edb","");
  const button=await clipboard(p,"button");assert.doesNotMatch(button,postRe);assert.equal(await clipboard(p,"native"),button);return button;
 },BASE);
 return {old,base}
});
test("P1-source-clear-native-copy-undo",b=>withPage(b,async p=>{
 const {a,b}=await stageSeed(p);
 assert.match(await clipboard(p,"button"),postRe);
 const card=await quick(p,getEnt(p,b));assert(await panel(p,a).isVisible());assert(await panel(p,b).isVisible());
 await firstTuple(p,a,"3,5","12-14",true);await firstTuple(p,b,"3,5","12-14",true,a);
 const original=await Promise.all([inspectLegacy(p,a),inspectLegacy(p,b)]),reason=await guard(p);
 await input(p,a,"edb","");assert.equal(await value(p,a,"edb"),"");assert.equal(await value(p,b,"edb"),"");assert.deepEqual(await pending(p),[]);
 const cleared=await Promise.all([inspectLegacy(p,a),inspectLegacy(p,b)]);
 assert(cleared.every(x=>x.ordinary[0]===""&&x.text===""));
 const copy=await validCopy(p);
 await undo(p);assert.deepEqual(await Promise.all([inspectLegacy(p,a),inspectLegacy(p,b)]),original);assert((await pending(p)).length);
 await input(p,a,"edb","");await getEnt(p,b).locator("label:has(>.ebf)").click();
 assert.equal(await card.count(),0);assert.equal(await getEnt(p,b).locator(".edb").inputValue(),"");assert.deepEqual(await pending(p),[]);await validCopy(p);
 return {original,cleared,reason,copy}
}));
test("P1-existing-first-and-second-conversion-reversible",b=>withPage(b,async p=>{
 await reset(p);await diagnoseDiag(p);const a=await enter(p,"pm","1");
 await localFill(p,a,"edb","35");await localFill(p,a,"edp","18-20");
 await getEnt(p,a).locator(".g-post:not(.bpost) label:has(>.nc)").click();
 await getEnt(p,a).locator(".g-post:not(.bpost) .pb2a").click();await localFill(p,a,"edb2","375");await localFill(p,a,"edp2","20-22");
 const former=await inspectLegacy(p,a),previous=await clipboard(p,"button");
 await quick(p,getEnt(p,a));assert.equal(await value(p,a,"edb"),"3,5");
 await firstTuple(p,a,"3,5","18-20",false);
 assert.deepEqual((await model(p,a)).second,["3,75","20-22",true]);
 assert.deepEqual((await inspectLegacy(p,a)).ordinary,former.ordinary);
 await getEnt(p,a).locator("label:has(>.ebf)").click();
 assert(!await panel(p,a).isVisible());assert.deepEqual((await inspectLegacy(p,a)).ordinary,former.ordinary);assert.equal(await clipboard(p,"button"),previous);
 await quick(p,getEnt(p,a));await panel(p,a).locator(".pb2x").click();
 assert.equal((await model(p,a)).second,null);assert.equal((await inspectLegacy(p,a)).ordinary[4],"");
 await input(p,a,"edb","");assert.deepEqual(await pending(p),[]);assert.doesNotMatch(await clipboard(p,"button"),/оптимизация/);
 await undo(p);await undo(p);assert.deepEqual((await model(p,a)).second,["3,75","20-22",true]);await firstTuple(p,a,"3,5","18-20",false);
 return {former,previous,after:await inspectLegacy(p,a)}
}));
test("P1-recipient-explicit-clear-and-independent-old-source",b=>withPage(b,async p=>{
 const {a,b}=await stageSeed(p);
 const unrelated=await enter(p,"ov","1");await localFill(p,unrelated,"edb","3");
 const exact=await inspectLegacy(p,unrelated);
 await quick(p,getEnt(p,b));await firstTuple(p,b,"3,5","12-14",true,a);
 await input(p,b,"edb","");assert.equal(await value(p,b,"edb"),"");assert.equal((await inspectLegacy(p,b)).ordinary[0],"");
 await firstTuple(p,a,"3,5","12-14",true);assert((await pending(p)).length>0);
 await input(p,a,"edb","325");assert.equal(await value(p,b,"edb"),"");assert.equal((await inspectLegacy(p,b)).text,"");
 assert.deepEqual(await inspectLegacy(p,unrelated),exact);
 await input(p,a,"edb","");assert.deepEqual(await pending(p),[]);
 assert.deepEqual(await inspectLegacy(p,unrelated),exact);
 assert.match(await clipboard(p,"button"),/3,0 мм выполнена оптимизация/);
 return {source:await inspectLegacy(p,a),receiver:await inspectLegacy(p,b),unrelated:exact}
}));
test("P1-unrelated-old-auto-fallback-never-enters-active-draft-text",b=>withPage(b,async p=>{
 await reset(p);await diagnoseDiag(p);
 const ov=await enter(p,"ov","1");await localFill(p,ov,"edb","35");
 const pm=await enter(p,"pm","1");
 assert.equal(await getEnt(p,pm).locator(".edb").inputValue(),"3,5");
 const ordinary=await inspectLegacy(p,pm);
 assert.equal(ordinary.owners[1],ov);assert.equal(ordinary.text,"3,5");
 await quick(p,getEnt(p,pm));const converted=await inspectLegacy(p,pm);
 assert.equal(converted.draft.first[0],"");assert.equal(converted.text,"");
 assert.deepEqual(await pending(p),[]);assert.equal((await inspectLegacy(p,ov)).text,"3,5");
 const copy=await clipboard(p,"button");assert.equal(await clipboard(p,"native"),copy);
 await getEnt(p,pm).locator("label:has(>.ebf)").click();assert(!await panel(p,pm).isVisible());
 // No explicit change to the original ordinary implant was made. Its
 // legacy fallback should be restored only as an ordinary value, not as
 // a newly asserted BK for the bifurcation or a disjoint branch.
 assert.deepEqual((await inspectLegacy(p,pm)).ordinary,ordinary.ordinary);
 assert.equal((await inspectLegacy(p,pm)).text,"3,5");
 return {ordinary,converted,after:await inspectLegacy(p,pm),copy}
}));
test("P1-proven-local-legacy-recipient-keeps-diameter-and-own-pressure",b=>withPage(b,async p=>{
 const {a,b}=await stageSeed(p);
 await localFill(p,a,"edp","18-20");
 await localFill(p,b,"edp","16");await getEnt(p,b).locator(".g-post:not(.bpost) label:has(>.nc)").click();
 const prior=await inspectLegacy(p,b);assert.equal(prior.owners[1],a);
 assert.deepEqual(prior.ordinary.slice(0,3),["3,5","16",false]);
 await quick(p,getEnt(p,b));await firstTuple(p,b,"3,5","16",false,null);
 await firstTuple(p,a,"3,5","18-20",true,null);
 await getEnt(p,b).locator("label:has(>.ebf)").click();assert.deepEqual((await inspectLegacy(p,b)).ordinary,prior.ordinary);
 return {prior,ordinary:await inspectLegacy(p,b)}
}));
test("P1-manual-pressure-is-not-proof-of-disjoint-legacy-diameter",b=>withPage(b,async p=>{
 await reset(p);await diagnoseDiag(p);
 const ov=await enter(p,"ov","1");await localFill(p,ov,"edb","35");
 const pm=await enter(p,"pm","1");await localFill(p,pm,"edp","16");
 assert.equal((await inspectLegacy(p,pm)).owners[1],ov);
 await quick(p,getEnt(p,pm));await firstTuple(p,pm,"","16",true,null);
 assert.equal((await inspectLegacy(p,pm)).text,"");assert.deepEqual(await pending(p),[]);
 return {recipient:await inspectLegacy(p,pm),source:await inspectLegacy(p,ov)}
}));
test("P1-wizard-link-existing-ordinary-keeps-local-post-data",b=>withPage(b,async p=>{
 await reset(p);await diagnoseDiag(p);const st=await enter(p,"pm","1");
 await localFill(p,st,"edb","35");await localFill(p,st,"edp","18-20");await getEnt(p,st).locator(".g-post:not(.bpost) label:has(>.nc)").click();
 await getEnt(p,st).locator(".g-post:not(.bpost) .pb2a").click();await localFill(p,st,"edb2","375");await localFill(p,st,"edp2","20-22");
 const prior=await inspectLegacy(p,st);
 await p.locator('.srow[data-k=pm] [data-addbf=pm]').evaluate(e=>e.click());
 const side=p.locator('#bfch [data-bfch-s=dv]');if(await side.count())await side.click();
 await p.locator('#bfch [data-bfch-i="0"]').click();await p.locator('#bfch [data-bfch-t=T]').click();
 assert.equal(await p.locator("#bfch .bpost,#bfch .g-post").count(),0);
 await p.locator('#bfch .wiz-stent-line[data-seq="'+st+'"]').click();
 const fresh=p.locator('#bfch .woptions button').filter({hasText:"+ Новый стент"});if(await fresh.isVisible())await fresh.click();
 await p.locator("#bfch [name=size]").fill("2519");await p.locator("#bfch .wform button[type=submit]").click();
 await finalDilation(p,{first:"20",pot:true});await apply(p);
 const c=p.locator('.bifb[data-src="pm"]').last(),ids=(await c.getAttribute("data-mem")).split(",");
 assert(ids.includes(st));const other=ids.find(x=>x!==st);
 await firstTuple(p,st,"3,5","18-20",false);
 assert.deepEqual((await model(p,st)).second,["3,75","20-22",true]);assert.deepEqual((await inspectLegacy(p,st)).ordinary,prior.ordinary);
 assert.equal(await value(p,other,"edb"),"");assert.equal((await model(p,other)).second,null);
 await panel(p,st).locator(".pb2x").click();await input(p,st,"edb","");assert.deepEqual(await pending(p),[]);
 const copy=await clipboard(p,"button");assert.doesNotMatch(copy,/выполнена оптимизация|3,75 мм выполнена/);assert.match(copy,/проксимальная оптимизация \(ПОТ\)/);
 return {prior,after:await inspectLegacy(p,st),other:await inspectLegacy(p,other)}
}));
async function replaceMain(p,c,old){
 await shown(p,c);await getEnt(p,old).locator(".dxin").click();await p.locator('#emenu button[data-m="br"]').click();
 const select=c.locator('[data-bf-pick="main"]');assert.equal(await select.inputValue(),"");
 await select.locator("..").locator("button").click();const id=await select.inputValue();
 assert(id&&id!==old);assert.equal(await value(p,id,"edb"),"");assert((await inspect(p,id)).fresh);
 const size=getEnt(p,id).locator(".ez");await size.fill("3028");await size.press("Tab");
 return id
}
async function editCul(p,c){
 await openEdit(p,c,"cul",false);
 for(const [size,seg] of [["3028","1"],["2519","0"]]){
  await p.locator("#bfch [name=loc]").selectOption(seg);await p.locator("#bfch [name=size]").fill(size);await p.locator("#bfch .wform button[type=submit]").click();
 }
 await finalDilation(p,{first:"20",pot:true});await apply(p);return (await c.getAttribute("data-mem")).split(",")
}
async function fillNewMain(p,id,peer){await input(p,id,"edb","35");await input(p,id,"edp","18-20");await nc(p,id);return firstTuple(p,peer,"3,5","18-20",false,id)}
test("P1-fresh-old-97d8-permanent-exclusion-repro",b=>withPage(b,async p=>{
 const {c,ids:[main]}=await realGroup(p);const r=await replaceMain(p,c,main),peer=await enter(p,"pm","2");
 await input(p,r,"edb","35");await input(p,r,"edp","18-20");await nc(p,r);
 assert.equal(await value(p,peer,"edb"),"");assert((await inspect(p,r)).fresh);
 return {source:await inspectLegacy(p,r),peer:await inspectLegacy(p,peer)}
},OLD));
test("P1-fresh-replacement-can-source-next-peer",b=>withPage(b,async p=>{
 const {c,ids:[main,side]}=await realGroup(p);await input(p,main,"edb","325");
 const r=await replaceMain(p,c,main),peer=await enter(p,"pm","2");
 assert.equal(await value(p,peer,"edb"),"");assert.equal(await value(p,r,"edb"),"");
 await fillNewMain(p,r,peer);assert.equal((await inspect(p,r)).fresh,false);
 assert.equal(await value(p,side,"edb"),"");await guard(p);
 await undo(p);await firstTuple(p,peer,"3,5","18-20",true,r);
 await undo(p);await firstTuple(p,peer,"3,5","12-14",true,r);
 await undo(p);assert.equal(await value(p,r,"edb"),"");assert.equal(await value(p,peer,"edb"),"");assert((await inspect(p,r)).fresh);
 await fillNewMain(p,r,peer);
 return {source:await inspectLegacy(p,r),peer:await inspectLegacy(p,peer)}
}));
test("P1-fresh-wizard-can-source-after-culotte",b=>withPage(b,async p=>{
 const {c,ids:[main,side]}=await realGroup(p);
 await input(p,main,"edb","325");await input(p,side,"edb","25");
 const original=await pending(p),latest=await editCul(p,c),newMain=latest[0],newSide=latest[1];
 assert(latest.every(id=>![main,side].includes(id)));assert.equal(await value(p,newMain,"edb"),"");assert.equal(await value(p,newSide,"edb"),"");
 const peer=await enter(p,"pm","2");await fillNewMain(p,newMain,peer);assert.equal(await value(p,newSide,"edb"),"");
 return {original,source:await inspectLegacy(p,newMain),peer:await inspectLegacy(p,peer)}
}));
test("P1-fresh-receiver-ignores-old-but-accepts-next-explicit-source",b=>withPage(b,async p=>{
 const {c,ids:[main]}=await realGroup(p);const external=await enter(p,"pm","2");
 await input(p,external,"edb","325");await firstTuple(p,main,"3,25","12-14",true,external);
 const r=await replaceMain(p,c,main);
 assert.equal(await value(p,r,"edb"),"");assert((await inspect(p,r)).fresh);
 const before=await inspectLegacy(p,r);
 await input(p,external,"edb","35");await input(p,external,"edp","18-20");await nc(p,external);
 await firstTuple(p,r,"3,5","18-20",false,external);
 await input(p,r,"edb","");await input(p,external,"edb","375");assert.equal(await value(p,r,"edb"),"");
 assert.equal((await inspect(p,r)).fresh,false);
 return {before,after:await inspectLegacy(p,r),source:await inspectLegacy(p,external)}
}));
test("P1-multiple-sources-disjoint-routes",b=>withPage(b,async p=>{
 await reset(p);const [main,side,p0,p2,d2,ov,graft]=await seed(p,{graft:"pm",bifs:cases.bif_T.bifs,st:[["pm","1"],["dv","o"],["pm","0"],["pm","2"],["dv2","1"],["ov","1"],["g_pm","1"]]});
 await input(p,main,"edb","35");await input(p,p0,"edb","325");
 assert.equal(await value(p,p0,"edb"),"3,25");await firstTuple(p,p2,"3,5","12-14",true,main);
 await input(p,main,"edb","");await firstTuple(p,p2,"3,25","12-14",true,p0);
 await firstTuple(p,side,"","12-14",true,null);
 for(const id of [d2,ov,graft])assert.equal(await panel(p,id).count(),0);
 return {source:await inspectLegacy(p,p0),receiver:await inspectLegacy(p,p2)}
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
