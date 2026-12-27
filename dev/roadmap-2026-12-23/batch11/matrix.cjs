const assert=require("node:assert/strict"),{chromium}=require("playwright"),fs=require("fs"),{open,shown,realCopy,errors,zoom}=require("../batch4a/qa.cjs"),{openEdit,apply,cancel,finalDilation,f,oldState}=require("../wizard-rebuild/matrix.cjs");
const file=process.env.KAG;
const family=process.env.FAMILY||"pm",sideSet={tr:["ov"],pka:["zbv"],pm:["dv","dv2","dv3"],ov:["vtk","vtk2","vtk3"]};
const panels=(p,tech)=>p.locator("#bfch [data-bfch-t="+tech+"]");
async function setup(p,k,side,inv){await p.evaluate(({k,side})=>{for(const t of [k,side]){row(t).classList.remove("hid");$$(".v",row(t))[0].value="80"}upd()},{k,side});await p.locator(".srow[data-k="+k+"] [data-addbf="+k+"]").evaluate(e=>e.click());const s=p.locator("#bfch [data-bfch-s="+side+"]");if(await s.count())await s.click();await p.locator('#bfch [data-bfch-i="'+(inv?1:0)+'"]').click()}
const roleCount=t=>t==="prov"?1:2;
async function forms(p,k,t){
 const labels=[];
 for(let i=0;i<roleCount(t);i++){
  const heading=await p.locator("#bfch .wbody h3").textContent(),loc=f(p,"loc"),end=f(p,"end"),cross=await end.count()>0;
  const label=await (cross?end:loc).evaluate(e=>e.parentElement.firstChild.textContent.trim());
  const dest=heading.replace(/^Стент · /,"").match(/(?:ПМЖВ|ОВ|ЗБВ|ЗМЖВ|ДВ(?:-[23])?|ВТК(?:-[23])?)$/)?.[0];
  const expected=cross||t==="cul"?"Конец в "+dest:"Сегмент";
  assert.equal(label,expected,{heading,expected});
  assert.equal(await loc.inputValue(),i===1?"0":k==="tr"?"o":k==="pka"?"2":"1");
  if(cross){assert.equal(await end.inputValue(),"0");assert.match(await loc.evaluate(e=>e.parentElement.firstChild.textContent.trim()),/^Начало в /)}
  assert.equal(await f(p,"size").inputValue(),"");assert.equal(await f(p,"model").inputValue(),await p.evaluate(()=>lst("stent")[0]));assert.equal(await f(p,"pressure").inputValue(),"12");
  assert.equal(await p.locator("#bfch [name=preSize],#bfch [name=prePressure]").count(),0);
  labels.push({heading,label,start:await loc.inputValue(),end:cross?await end.inputValue():null});
  await f(p,"size").fill(i===0?"3028":"2519");await p.locator("#bfch .wform button[type=submit]").click();
 }
 await p.locator("#bfch .dil13").waitFor();
 return labels;
}
const saved=p=>p.evaluate(()=>({badges:$$(".bifb .mini11 .sm-number").map(x=>[x.dataset.forDevice,x.dataset.number]),devices:$$(".ent").map(e=>[e.dataset.seq,$(".enum",e).textContent,$(".ea",e).textContent,e.dataset.bfx,e.dataset.bfPickRole,bfFailureLocation(e)]),groups:$$(".bifb").map(b=>[b.dataset.seq,$(".bm",b).value,$(".bs2",b).value,$(".bt",b).value]),errors:BIFCHK(),text:GEN.o2}));
async function verify(p,c){const x=await saved(p);assert.deepEqual(x.errors,[]);assert.ok(x.badges.length);for(const [id,n] of x.badges)assert.equal(n,x.devices.find(e=>e[0]===id)?.[1]);await shown(p,c);assert.ok(await c.locator(".mini11 svg").count());assert.equal(await realCopy(p),x.text);return x}
(async()=>{let b=await chromium.launch({executablePath:"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});let results=[],fails=[];try{
for(const side of process.env.SIDE?[process.env.SIDE]:sideSet[family])for(const inv of process.env.INV===undefined?[false,true]:[process.env.INV==="1"]){
 const probe=await open(b,file);await setup(probe,family,side,inv);const techs=await probe.locator("#bfch [data-bfch-t]").evaluateAll(es=>es.map(e=>e.dataset.bfchT));await probe.close();
 for(const tech of techs){if(process.env.TECH_ONLY&&tech!==process.env.TECH_ONLY)continue;const p=await open(b,file);p.setDefaultTimeout(20000);try{
 await p.emulateMedia({reducedMotion:"reduce"});await setup(p,family,side,inv);
 if(process.env.SHORT||process.env.CANCEL_FIRST){await panels(p,tech).click();await cancel(p);assert.equal(await p.locator(".bifb").count(),0);assert.equal(await p.locator(".ent").count(),0);await setup(p,family,side,inv)}
 await panels(p,tech).click();const create=await forms(p,family,tech);await finalDilation(p,{first:"20",pot:true});await apply(p);const c=p.locator(".bifb").last();const initial=await verify(p,c),before=await oldState(p);
 await openEdit(p,c,tech,inv);const edit=await forms(p,family,tech);await finalDilation(p,{first:"20",pot:true});await cancel(p);assert.deepEqual(await oldState(p),before);
 if(process.env.SHORT){
  await p.locator("#undo").click();assert.equal(await p.locator(".bifb").count(),0);assert.equal(await p.locator(".ent").count(),0);
  results.push({family,side,inv,tech,create,edit,initial:initial.devices,badges:initial.badges});console.log("PASS R2",family,side,inv,tech);continue;
 }
 await openEdit(p,c,tech,inv);await forms(p,family,tech);await finalDilation(p,{first:"25",pot:true});await apply(p);
 const changed=await verify(p,c);assert.notEqual(changed.text,initial.text);assert.ok(changed.devices.every(e=>!initial.devices.some(q=>q[0]===e[0])));
 await p.locator("#undo").click();assert.deepEqual(await saved(p),initial);
 results.push({family,side,inv,tech,create,edit,initial:initial.devices,badges:initial.badges});console.log("PASS",family,side,inv,tech);
 }catch(e){fails.push({family,side,inv,tech,error:String(e)});console.log("FAIL",family,side,inv,tech,String(e).slice(0,350))}finally{await p.close();fs.writeFileSync(process.env.MATRIX_JSON,JSON.stringify({results,fails,errors},null,2))}}
}
 }finally{await b.close()}console.log("TOTAL",family,results.length,fails.length,errors.length);assert.deepEqual(fails,[]);assert.deepEqual(errors,[]);
})().catch(e=>{console.error(e);process.exit(1)});
