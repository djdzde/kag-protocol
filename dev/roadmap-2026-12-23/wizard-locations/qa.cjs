const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),{open,shown,realCopy,errors}=require("../batch4a/qa.cjs");
const {openEdit,apply,cancel,oldState,finalDilation,f}=require("../wizard-rebuild/matrix.cjs");
const file=path.resolve(__dirname,"../../../test-builds/KAG_v4.38_kissing_caption_offline.html"),out=path.join(__dirname,"evidence"),next=p=>p.locator("#bfch .wform button[type=submit]");
const pairs=[["tr","ov"],["pka","zbv"],["pm","dv"],["ov","vtk"],["pm","dv2"],["pm","dv3"],["ov","vtk2"],["ov","vtk3"]];
async function create(p,k,side,inv,tech){
 await p.evaluate(({k,side})=>{for(const q of [k,side]){row(q).classList.remove("hid");$$(".v",row(q))[0].value="80"}upd()},{k,side});
 await p.locator(".srow[data-k="+k+"] [data-addbf="+k+"]").evaluate(e=>e.click());
 await p.locator("#bfch").waitFor();if(await p.locator("#bfch [data-bfch-s="+side+"]").count())await p.locator("#bfch [data-bfch-s="+side+"]").click();
 await p.locator('#bfch [data-bfch-i="'+(inv?1:0)+'"]').click();
 await p.locator("#bfch [data-bfch-t="+tech+"]").click();
}
async function fresh(p,k,side,inv,edit,mandatory,manual){
 let results=[];
 for(const role of ["main","side"]){
  const hasEnd=await f(p,"end").count(),expectLoc=role==="side"?"0":k==="tr"?"o":k==="pka"?"2":"1";
  assert.equal(await f(p,"loc").inputValue(),expectLoc,role+" default");
  assert.equal(hasEnd,role==="main"&&(k==="tr"||k==="pka"||inv)?1:0);
  if(hasEnd)assert.equal(await f(p,"end").inputValue(),"0");
  assert.equal(await f(p,"size").inputValue(),"");assert.ok(await f(p,"model").inputValue());assert.ok(await f(p,"pressure").inputValue());
  results.push({role,loc:expectLoc,end:hasEnd?"0":null,label:await f(p,"loc").evaluate(e=>e.parentElement.firstChild.textContent.trim()),target:hasEnd?await f(p,"end").evaluate(e=>e.parentElement.firstChild.textContent.trim()):null});
  if(mandatory){await next(p).click();assert.ok(await f(p,"size").count());assert.equal(await f(p,"size").evaluate(e=>document.activeElement===e),true)}
  if(manual&&role==="main"){await f(p,"loc").selectOption("b0");if(hasEnd)await f(p,"end").selectOption("1");await f(p,"pressure").fill("14")}
  await f(p,"size").fill(role==="main"?"3028":"2519");await next(p).click();
 }
 if(manual){
  await p.locator("#bfch .steps11 button").first().click();assert.equal(await f(p,"loc").inputValue(),"b0");if(await f(p,"end").count())assert.equal(await f(p,"end").inputValue(),"1");assert.equal(await f(p,"pressure").inputValue(),"14");assert.equal(await f(p,"size").inputValue(),"3,0 × 28");await next(p).click();assert.equal(await f(p,"loc").inputValue(),"0");await next(p).click();
 }
 return results;
}
(async()=>{let b=await chromium.launch({executablePath:"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});let results=[];try{
 for(const [k,side] of pairs)for(const inv of [false,true]){
  const p=await open(b,file);try{await p.emulateMedia({reducedMotion:"reduce"});const tech="cul",manual=k==="pm"&&side==="dv"&&inv,mandatory=k==="tr"&&!inv;await create(p,k,side,inv,tech);
  const c0=await fresh(p,k,side,inv,false,mandatory,manual);await finalDilation(p,{first:"20",pot:true});await p.locator("#bfch .create11").click();await p.locator("#bfch").waitFor({state:"detached"});
  const c=p.locator(".bifb").last();await shown(p,c);const before=await oldState(p);assert.equal(before.e.length,2);
  await openEdit(p,c,tech,inv);const e0=await fresh(p,k,side,inv,true,mandatory,manual);assert.deepEqual(await oldState(p),before);await finalDilation(p,{first:"20",pot:true});await apply(p);const after=await oldState(p);assert.equal(after.e.length,2);assert.ok(after.e.every(e=>!before.e.some(x=>x[0]===e[0])));
  if(k==="tr"||manual)assert.equal(await realCopy(p),after.output[1]);
  await p.locator("#undo").click();assert.deepEqual(await oldState(p),before);results.push({k,side,inv,create:c0,edit:e0});fs.writeFileSync(out+"/matrix.json",JSON.stringify(results,null,2));console.log("PASS",k,side,inv,JSON.stringify(c0.map(x=>[x.loc,x.end])));
  }finally{await p.close()}
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}})().catch(e=>{console.error(e,errors);process.exit(1)});
