const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),{open,group,shown,realCopy,errors}=require("../batch4a/qa.cjs");
const {openEdit,apply,cancel,oldState,finalDilation,f}=require("../wizard-rebuild/matrix.cjs");
const file=path.resolve(__dirname,"../../../test-builds/KAG_v4.38_bif_rebuild_defaults_offline.html"),out=process.env.QA_OUT||"/tmp/kag-defaults";
fs.mkdirSync(out,{recursive:true});
const next=p=>p.locator("#bfch .wform button[type=submit]");
const lab=async(p,n)=>p.locator('#bfch .wform label:has(> select[name="'+n+'"])').evaluate(e=>e.firstChild.textContent.trim());
async function inspect(p,{k,side,tech,inv},labels,custom=false){
 const defaultModel=await p.evaluate(()=>lst("stent")[0]),defaultPressure=await p.evaluate(()=>PRESSURES.get("implant")||"12");
 assert.equal(await f(p,"model").inputValue(),defaultModel);
 assert.equal(await f(p,"pressure").inputValue(),defaultPressure);
 assert.equal(await f(p,"size").inputValue(),"");assert.equal(await f(p,"loc").inputValue(),"");
 assert.equal(await p.locator("#bfch .wiz-rebuild-options,#bfch [name=guide],#bfch [name=support]").count(),0);
 const l=await lab(p,"loc"),hasEnd=await f(p,"end").count(),e=hasEnd?await lab(p,"end"):null;
 if(e){assert.ok(l.startsWith("Начало в "));assert.ok(e.startsWith("Конец в "));assert.equal(await f(p,"end").inputValue(),"")}
 labels.push({loc:l,end:e});
 await f(p,"loc").selectOption(k==="tr"||labels.length===2&&!inv?"o":"1");
 if(hasEnd)await f(p,"end").selectOption("0");
 // Size is still mandatory despite the model/pressure defaults.
 await next(p).click();assert.equal(await f(p,"size").count(),1);
 await f(p,"size").fill(labels.length===1?"3028":"2519");
 if(custom){await f(p,"model").selectOption("Metafor");await f(p,"pressure").fill("16")}
 await next(p).click()
}
async function test(browser,x){
 const p=await open(browser,file);try{
 const c=await group(p,x);await shown(p,c);const a=await oldState(p);
 await openEdit(p,c,x.tech,x.inv);const labels=[];await inspect(p,x,labels);await inspect(p,x,labels);
 if(x.tech==="cul"){const side=await p.evaluate(()=>BNm($(".bs2",$(".bifb")).value));assert.equal(labels[1].loc,"Конец в "+side)}
 else assert.equal(labels[1].loc,"Сегмент");
 assert.deepEqual(await oldState(p),a);
 if(x.k==="tr"&&x.inv&&x.tech==="cul"){
  await p.locator("#bfch .steps11 button").nth(1).click();
  await p.locator("#bfch .card").screenshot({path:out+"/culotte-side-inverse.png"});
  await next(p).click();
 }
 await apply(p);const b=await oldState(p);assert.ok(b.e.every(e=>!a.e.some(t=>t[0]===e[0])));
 assert.deepEqual(b.output,a.output);await p.locator("#undo").click();assert.deepEqual(await oldState(p),a);
 return {...x,labels};
 }finally{await p.close()}
}
async function custom(browser){
 const p=await open(browser,file);try{
 await p.evaluate(()=>{LS.stent=["Эверест","R-olimus","Metafor","Shunmei"];localStorage.setItem("kagL",JSON.stringify(LS));localStorage.setItem("kag.pressures.v1",JSON.stringify({implant:["18","18"]}));});
 await p.reload();await p.evaluate(()=>{window._ETR=false;window.HLON=0;RESET();$("#stent").checked=true;upd()});
 const x={k:"tr",side:"ov",tech:"cul",inv:true};const c=await group(p,x);await shown(p,c);
 // Distinct old device values must never leak to a fresh draft.
 await p.evaluate(()=>{$$(".srow .ent").forEach(e=>{$(".en",e).value="Shunmei";$(".epp",e).value="20"});upd()});
 assert.equal(await p.evaluate(()=>PRESSURES.get("implant")),"18");
 const a=await oldState(p);await openEdit(p,c,"cul",true);const labels=[];
 await inspect(p,x,labels,true);await inspect(p,x,labels,false);
 await p.locator("#bfch .steps11 button").first().click();
 assert.equal(await f(p,"model").inputValue(),"Metafor");assert.equal(await f(p,"pressure").inputValue(),"16");
 await next(p).click();assert.equal(await f(p,"model").inputValue(),"Эверест");assert.equal(await f(p,"pressure").inputValue(),"18");await next(p).click();
 assert.deepEqual(await oldState(p),a);
 await cancel(p);assert.deepEqual(await oldState(p),a);
 await openEdit(p,c,"cul",true);await inspect(p,x,[],true);
 // Catalog editor can rename the selected default in the second draft.
 await p.locator("#bfch [data-ed=stent]").click();await p.locator("#mls input").first().fill("Эверест-новый");await p.locator("#mok").click();
 assert.equal(await f(p,"model").inputValue(),"Эверест-новый");
 await cancel(p);assert.deepEqual(await oldState(p),a);
 await openEdit(p,c,"cul",true);const l=[];await inspect(p,x,l,true);await inspect(p,x,l,false);
 await apply(p);const b=await oldState(p);
 assert.ok(b.e.some(e=>e[3]==="main"&&e[5]==="16"&&e[6]==="Metafor"));assert.ok(b.e.some(e=>e[3]==="side"&&e[5]==="18"&&e[6]==="Эверест"));
 const cp=await realCopy(p);assert.equal(cp,b.output[1]);fs.writeFileSync(out+"/actual-copy.txt",cp);
 await p.locator("#undo").click();assert.deepEqual(await oldState(p),a);
 console.log("PASS customized defaults, manual overrides, Back, staged rename Cancel and real copy");
 }finally{await p.close()}
}
async function errorsFocus(browser){
 const p=await open(browser,file);try{
 const original={k:"tr",side:"ov",tech:"cul",inv:false};
 const c=await group(p,{...original,second:["25","12"]});await shown(p,c);const a=await oldState(p);
 await openEdit(p,c,"cul",true);const x={...original,inv:true},labels=[];await inspect(p,x,labels);await inspect(p,x,labels);
 assert.equal(await f(p,"pb").inputValue(),"");assert.equal(await f(p,"pp").inputValue(),"12");
 const values={bpb:"20",bpq:"12",bpb2:"25",bpq2:"12",k1:"30",k1p:"12",k2:"30",k2p:"12",ki1:"30",ki1p:"12",ki2:"30",ki2p:"12",pb:"325",pp:"12"};
 if(!await f(p,"bpre2on").isChecked())await p.locator("#bfch .bpre2-add").click();
 if(!await f(p,"ksep").isChecked())await p.locator("#bfch .kiss-add").click();
 for(const [k,v] of Object.entries(values))await f(p,k).fill(v);
 for(const [i,name] of ["pp","bpq","bpb2","bpq2","ki1","ki1p","ki2p","k1","k1p","k2p","pb"].entries()){
  if(name==="pb")await f(p,name).fill("invalid");else await f(p,name).fill("");
  await p.setViewportSize({width:1024,height:i%2?700:650});await p.evaluate(z=>document.documentElement.style.setProperty("--zm",z),i%2?"1.25":"1.5");
  await p.locator("#bfch .create11").click();
  assert.ok(await f(p,name).evaluate(e=>e===document.activeElement&&e.getAttribute("aria-invalid")==="true"),name);
  assert.ok(await f(p,name).evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1}),name+" visible");
  assert.ok(await p.locator("#bfch .wiz-edit-message").evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1}),name+" message visible");
  const msg=await p.locator("#bfch .wiz-edit-message").textContent();console.log("FOCUS",name,msg);
  if(name==="pp"){assert.equal(msg,"Укажите давление ПОТ.");await p.locator("#bfch .card").screenshot({path:out+"/missing-pot-pressure.png"})}
  assert.deepEqual(await oldState(p),a);
  await f(p,name).fill(values[name]);
 }
 assert.equal(await p.locator(".wiz-rebuild-note").evaluate(e=>getComputedStyle(e).backgroundColor),"rgba(0, 0, 0, 0)");
 await f(p,"pb").fill("");await f(p,"pp").fill("12");
 await apply(p);let state=await oldState(p);assert.doesNotMatch(state.output[1],/проксимальная оптимизация/);
 await p.locator("#undo").click();assert.deepEqual(await oldState(p),a);
 console.log("PASS owner inversion POT default, first invalid focused all stages, no POT from pressure alone");
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 const passed=[],failed=[],jobs=[];
 if(process.env.ERROR_ONLY){try{await errorsFocus(browser)}finally{await browser.close()}return}
 for(const [k,sides] of Object.entries({tr:["ov"],pm:["dv","dv2","dv3"],ov:["vtk","vtk2","vtk3"],pka:["zbv"]}))
 for(const side of sides)for(const inv of [false,true])for(const tech of (side.endsWith("2")||side.endsWith("3")?["cul"]:["cul","T"])){
  if(inv&&["pm","ov"].includes(k)&&["crush","dk"].includes(tech))continue;jobs.push({k,side,tech,inv})
 }
 try{
 await Promise.all(Array.from({length:6},async()=>{while(jobs.length){const x=jobs.shift();try{passed.push(await test(browser,x));console.log("PASS",x)}catch(e){failed.push({x,error:e.message});console.log("FAIL",x,e.message.slice(0,200))}}}));
 await custom(browser);await errorsFocus(browser);fs.writeFileSync(out+"/matrix.json",JSON.stringify({passed,failed,errors},null,2));assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
