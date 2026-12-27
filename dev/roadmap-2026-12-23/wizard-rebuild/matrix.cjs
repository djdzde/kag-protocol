const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),{open,shown,group,realCopy,errors}=require("../batch4a/qa.cjs");
const file=path.resolve(__dirname,"../../../test-builds/KAG_v4.38_bif_rebuild_defaults_offline.html");
const out=process.env.QA_OUT||"/tmp/kag-wizard-rebuild";
fs.mkdirSync(out,{recursive:true});
const f=(p,n)=>p.locator("#bfch [name="+n+"]");
const techs=["prov","tt","T","rtt","rT","cul","crush","dk"];
const family={tr:"ov",pm:"dv",ov:"vtk",pka:"zbv"};
const oldState=p=>p.evaluate(()=>({
  seq:SEQ,h:HIST.length,c:$$(".bifb").map(b=>[b.dataset.seq,$(".bm",b).value,$(".bs2",b).value,$(".bt",b).value,$(".bord",b).value,$(".bpb",b).value,$(".kk",b).checked,b.dataset.mem,b.dataset.cellBalloon||null]),
  e:$$(".srow .ent,.srow .bent").map(e=>[e.dataset.seq,e.closest(".srow").dataset.k,e.dataset.bfx||null,e.dataset.bfPickRole||null,$(".ez",e).value,$(".epp",e).value,$(".en",e).value,$(".eord",e).value,e.dataset.bfBreak||null,e.dataset.on||null]),
  hidden:$$(".row.hid").map(e=>e.dataset.k),d:$$(".srow .dxc").map(e=>[e.dataset.ent,e.dataset.dxLocation||null]),
  output:["o1","o2","o3","o4","o5","o6"].map(id=>$("#"+id).value),
  catalog:JSON.stringify(LS.stent),storage:localStorage.getItem("kagL")
}));
const next=(p)=>p.locator("#bfch .wform button[type=submit]");
const save=(p)=>p.locator("#bfch .dil13 button.create11");
const msg=(p)=>p.locator("#bfch .wiz-edit-message");
async function openEdit(p,c,tech,inv){
 await shown(p,c);await c.locator(".bf-edit").click();
 if(inv!==undefined)await p.locator('#bfch [data-bfch-i="'+(inv?1:0)+'"]').click();
 const candidate=p.locator("#bfch [data-bfch-t="+tech+"]");
 assert.equal(await candidate.count(),1,"technique not offered");
 await candidate.click();
}
async function fillEdit(p,{k,tech,inv=false,one=false,sizeMain="3028",sizeSide="2519",pressure="12",location}){
 for(const role of tech==="prov"?["main"]:one?["side"]:["main","side"]){
  const count=await p.locator("#bfch .wiz-stent-line").count();assert.equal(count,0);
  for(const name of ["size","loc"])assert.equal(await f(p,name).inputValue(),"",name+" should be fresh");
  assert.equal(await f(p,"model").inputValue(),await p.evaluate(()=>lst("stent")[0]));
  assert.equal(await f(p,"pressure").inputValue(),await p.evaluate(()=>PRESSURES.get("implant")||"12"));
  await f(p,"loc").selectOption(location||(k==="tr"||role==="side"&&!inv?"o":"1"));
  if(await f(p,"end").count()){assert.equal(await f(p,"end").inputValue(),"");await f(p,"end").selectOption("0")}
  await f(p,"model").selectOption("R-olimus");
  await f(p,"size").fill(role==="main"?sizeMain:sizeSide);
  await f(p,"pressure").fill(pressure);
  await next(p).click();
 }
}
async function finalDilation(p,{first,final=true,inter=false,pot=false}={}){
 if(first){await f(p,"bpb").fill(first);await f(p,"bpq").fill("12")}
 if(final){
  for(const [k,v] of [["k1","30"],["k2","25"],["k1p","16"],["k2p","18"]])if(await f(p,k).isVisible()&&await f(p,k).isEnabled())await f(p,k).fill(v);
 }
 if(inter&&await p.locator("#bfch .kiss-add").isVisible()){
  await p.locator("#bfch .kiss-add").click();
  for(const [k,v] of [["ki1","275"],["ki2","225"],["ki1p","14"],["ki2p","16"]])await f(p,k).fill(v);
 }
 if(pot){await f(p,"pb").fill("35");await f(p,"pp").fill("20")}
}
async function apply(p){
 // Use the real click; an unexpected second-click dialog or a rejected save fails.
 await save(p).click();
 if(await msg(p).isVisible())throw Error(await msg(p).textContent());
 await p.locator("#bfch").waitFor({state:"detached"});
}
async function cancel(p){await p.keyboard.press("Escape");await p.locator("#bfch").waitFor({state:"detached"})}
async function scenario(browser,k,tech,inv,newInv=inv){
 const p=await open(browser,file);
 try{
  const c=await group(p,{k,side:family[k],tech,inv,first:"25",p1:"12"});
  await shown(p,c);const a=await oldState(p),oldIds=a.e.map(e=>e[0]);
  await openEdit(p,c,tech,newInv);
  if(k==="tr"&&tech==="cul"&&!inv&&!newInv){
   await p.locator("#bfch .card").screenshot({path:out+"/fresh-form.png"});
   await next(p).click();assert.equal(await f(p,"size").count(),1);
   await cancel(p);assert.deepEqual(await oldState(p),a);
   await openEdit(p,c,tech,newInv);
  }
  await fillEdit(p,{k,tech,inv:newInv});
  if(newInv!==inv){await finalDilation(p,{first:"25",pot:true})}
  const bad=await p.locator("#bfch .wmap .sm-number").evaluateAll(es=>es.map(e=>e.dataset.number).filter(Boolean));
  assert.equal(new Set(bad).size,bad.length);
  assert.deepEqual(await oldState(p),a,"wizard may not modify case before Apply");
  if(k==="tr"&&tech==="cul"&&!inv&&!newInv){
   await p.locator("#bfch .card").screenshot({path:out+"/before-apply.png"});
  }
  await apply(p);const after=await oldState(p);
  assert.equal(after.h,a.h+1);assert.equal(after.c[0][0],a.c[0][0]);
  assert.equal(after.e.length,a.e.length);assert.equal(after.e.every(e=>!oldIds.includes(e[0])),true);
  assert.equal(after.e.every(e=>e[2]===a.c[0][0]),true);
  assert.equal(new Set(after.e.map(e=>e[9])).size,after.e.length);
  if(newInv===inv)assert.deepEqual(after.output,a.output);
  if(k==="tr"&&tech==="cul"&&!inv&&!newInv){
   assert.equal(await realCopy(p),after.output[1]);await c.screenshot({path:out+"/saved.png"});
  }
  await p.locator("#undo").click();assert.deepEqual(await oldState(p),a);
  return {k,tech,inv,newInv,numbering:after.e.map(e=>[e[0],e[3],(+e[9])+1]),commit:"one Undo"};
 }catch(e){try{e.message+=" // "+await p.locator("#bfch").textContent({timeout:400})}catch(_){}throw e}finally{await p.close()}
}
async function main(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-gpu","--disable-dev-shm-usage"]});
 const passed=[],failed=[],jobs=[];
 for(const k of process.env.FAMILY?[process.env.FAMILY]:Object.keys(family))
  for(const inv of [false,true])for(const tech of techs)
   if((!process.env.TECH||process.env.TECH===tech)&&!(["pm","ov"].includes(k)&&inv&&["crush","dk"].includes(tech))){
    jobs.push([k,tech,inv,inv]);
    if(process.env.INVERT&&(!(k==="pm"||k==="ov")||!["crush","dk"].includes(tech)))jobs.push([k,tech,inv,!inv]);
   }
 try{
  await Promise.all(Array.from({length:Number(process.env.WORKERS||"3")},async()=>{
   while(jobs.length){
    const args=jobs.shift();
    try{const r=await scenario(b,...args);passed.push(r);console.log("PASS",...args)}catch(e){failed.push({args,error:e.message});console.log("FAIL",...args,e.message.slice(0,320))}
   }
  }));
  fs.writeFileSync(out+"/matrix-"+(process.env.FAMILY||"all")+"-"+(process.env.TECH||"all")+".json",JSON.stringify({passed,failed,errors},null,2));
  console.log("TOTAL",passed.length,failed.length,errors);assert.deepEqual(errors,[]);assert.equal(failed.length,0);
 }finally{await b.close()}
}
module.exports={openEdit,fillEdit,finalDilation,apply,cancel,oldState,f,save,msg,file,out};
if(require.main===module)main().catch(e=>{console.error(e);process.exit(1)});
