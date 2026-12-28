const assert=require("node:assert/strict"),path=require("node:path"),{chromium}=require("playwright"),q=require("./matrix.cjs");
const {ordinary,quick}=require("../04-provisional/qa.cjs"),{shown}=require("../../roadmap-2026-12-23/batch4a/qa.cjs"),{openEdit,apply}=require("../../roadmap-2026-12-23/wizard-rebuild/matrix.cjs");
const file=path.resolve(process.env.KAG),F=q.F;
const fill=async(e,v)=>{await e.fill(v);await e.press("Tab")};
const vals=b=>b.evaluate(x=>["k1","k2","ki1","ki2"].map(k=>$("."+k,x).value));
const read=p=>p.evaluate(()=>({h:HIST.length,groups:$$( ".bifb").map(b=>[b.dataset.seq,kissRoute(b),b.dataset.kissAuto,...KDIAM.map(f=>$("."+f,b).value)]),devices:$$( ".ent:not(.bap)").map(e=>[e.dataset.seq,e.dataset.bfx,e.dataset.bfPickRole,$(".ez",e).value]),text:GEN.o2}));
async function split(p,x,second="275"){
 await q.start(p,x);await fill(F(p,"bpb"),"20");await p.locator("#bfch .bpre2-add").click();await fill(F(p,"bpb2"),second);for(const f of ["k1p","k2p"])if(!(await F(p,f).inputValue()).trim())await fill(F(p,f),"12");await p.locator("#bfch .kiss-add").click();return p.locator("#bfch .dil13");
}
async function run(b,name,fn){if(process.env.MATCH&&!new RegExp(process.env.MATCH).test(name))return;const p=await q.open(b,file);await p.emulateMedia({reducedMotion:"reduce"});try{await fn(p);console.log("PASS",name)}catch(e){console.error("FAIL",name,e);throw e}finally{await p.close()}}
async function editInvert(p,c){
 await openEdit(p,c,"cul",true);
 for(const size of ["2519","3028"]){await F(p,"size").fill(size);await p.locator("#bfch .wform button[type=submit]").click()}
}
async function broken(p,e){await e.locator(".dxin").click();await p.locator('[data-m=br]').click();await p.waitForTimeout(140)}
async function replacement(p,c,role,size){const sel=c.locator('[data-bf-pick='+role+']');assert.equal(await sel.inputValue(),"");await sel.locator("..").locator("button").click();await p.waitForTimeout(140);const id=await sel.inputValue();assert(id&&id!=="__new");const e=p.locator('.ent[data-seq="'+id+'"]');assert.equal(await e.locator(".ez").inputValue(),"");await fill(e.locator(".ez"),size);return e}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 await run(b,"Edit inversion preserves anatomical stage values/manual provenance; Cancel and one Undo",async p=>{
  await split(p,{k:"pm",side:"dv",inv:false,tech:"cul"});await fill(F(p,"k1"),"325");await q.finish(p);
  const c=p.locator(".bifb");await shown(p,c);assert.deepEqual(await vals(c),["3,25","2,5","3,0","2,75"]);
  const before=await read(p);
  await editInvert(p,c);assert.deepEqual(await p.evaluate(()=>["k1","k2","ki1","ki2"].map(f=>$("#bfch [name="+f+"]").value)),["2,5","3,25","2,75","3,0"]);
  assert.equal(await F(p,"k1").evaluate(x=>x.classList.contains("kiss-source-stale")),true);assert.equal(await F(p,"k2").evaluate(x=>x.classList.contains("kiss-source-stale")),false);
  await p.keyboard.press("Escape");assert.deepEqual(await read(p),before);await editInvert(p,c);await apply(p);
  const after=await read(p);assert.equal(after.h,before.h+1);assert.deepEqual(await vals(c),["2,5","3,25","2,75","3,0"]);assert.equal(JSON.parse(after.groups[0][2]).k2.mode,"manual");assert(after.devices.every(e=>!before.devices.some(x=>x[0]===e[0])));
  await p.locator("#undo").click();assert.deepEqual(await read(p),before);
 });
 await run(b,"broken physical source never replaces accepted suggestion; actual replacement recheck",async p=>{
  await q.start(p,{k:"pm",side:"dv",inv:false,tech:"T"});await q.finish(p);const c=p.locator(".bifb");await shown(p,c);
  const main=p.locator('.ent[data-bf-pick-role=main]'),id=await main.getAttribute("data-seq");assert.equal(await c.locator(".k1").inputValue(),"3,0");
  await broken(p,main);assert.equal(await p.locator('.bent[data-seq="'+id+'"]').count(),1);assert.equal(await c.locator(".k1").inputValue(),"3,0");
  const repl=await replacement(p,c,"main","3528");assert.notEqual(await repl.getAttribute("data-seq"),id);assert.equal(await c.locator(".k1").inputValue(),"3,0");assert.equal(await c.locator(".k1").evaluate(x=>x.classList.contains("kiss-source-stale")),true);
  await fill(c.locator(".k1"),"35");assert.equal(await c.locator(".k1").inputValue(),"3,5");assert.equal(await c.locator(".k1").evaluate(x=>x.classList.contains("kiss-source-stale")),false);
  await p.evaluate(()=>setTab("out"));assert.equal(await q.realCopy(p),await p.locator("#o2").inputValue());
 });
 await run(b,"source appears after broken blank quick member only from new physical stent",async p=>{
  await p.evaluate(()=>{window._ETR=0;localStorage.setItem("kag.quickKissing.v1",JSON.stringify({base:true,votes:[]}))});
  const e=await ordinary(p,"pm",["pm","dv"],null),c=await quick(p,e),id=await e.getAttribute("data-seq");
  assert.equal(await c.locator(".k1").inputValue(),"");await broken(p,e);assert.equal(await c.locator(".k1").inputValue(),"");assert.equal(await p.locator('.bent[data-seq="'+id+'"]').count(),1);
  const repl=await replacement(p,c,"main","3528"),rid=await repl.getAttribute("data-seq");assert.equal(await c.locator(".k1").inputValue(),"3,5");
  const auto=await c.evaluate(x=>JSON.parse(x.dataset.kissAuto));assert.match(auto.k1.source,new RegExp('"'+rid+'"'));assert(!auto.k1.source.includes('"'+id+'"'));
 });
 await run(b,"two groups and operation reordering keep physical source; pre-source change prompts recheck",async p=>{
  await split(p,{k:"pm",side:"dv",inv:false,tech:"cul"});await q.finish(p);const c1=p.locator('.bifb[data-src=pm]');await shown(p,c1);
  const initial=await c1.evaluate(x=>JSON.parse(x.dataset.kissAuto));
  await split(p,{k:"ov",side:"vtk2",inv:false,tech:"cul"},"35");await q.finish(p);const c2=p.locator('.bifb[data-src=ov]');await shown(p,c2);
  assert.deepEqual(await vals(c1),["3,0","2,5","3,0","2,75"]);assert.deepEqual(await vals(c2),["3,0","2,5","3,0","3,5"]);
  await p.evaluate(()=>{const a=$('.srow[data-k=pm] .ent'),b=$('.srow[data-k=ov] .ent');stMove(a,b,true)});
  assert.deepEqual(await c1.evaluate(x=>JSON.parse(x.dataset.kissAuto)),initial);assert.equal(await c1.locator(".ki2").evaluate(x=>x.classList.contains("kiss-source-stale")),false);
  await fill(c1.locator(".bpb2"),"30");assert.equal(await c1.locator(".ki2").inputValue(),"2,75");assert.equal(await c1.locator(".ki2").evaluate(x=>x.classList.contains("kiss-source-stale")),true);assert.equal(await c2.locator(".ki2").evaluate(x=>x.classList.contains("kiss-source-stale")),false);
 });
 await run(b,"prior implanted main has no measured stent diameter; no guessed main source",async p=>{
  await p.evaluate(()=>{row("dv").classList.remove("hid");$(".stn",row("pm")).checked=true;$$(".ss",row("pm"))[0].checked=true;$$(".v",row("dv"))[0].value="75";upd()});
  await p.locator('#arts .row[data-k=dv] label:has(>.fst)').click();await p.locator('.srow[data-k=dv] [data-addst]').first().evaluate(e=>e.click());
  const e=p.locator('.srow[data-k=dv] .ent').last();await fill(e.locator(".ez"),"2519");await p.locator('[data-addbfp=dv]').evaluate(e=>e.click());
  const c=p.locator(".bifb");await shown(p,c);assert.ok(await c.locator(".bprv").isChecked());assert.equal(await c.locator(".k1").inputValue(),"");assert.equal(await c.locator(".k2").inputValue(),"2,5");
  assert.ok(await c.locator(".k1").evaluate(x=>x.classList.contains("req")));
 });
 assert.deepEqual(q.errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
