const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{pathToFileURL}=require("node:url");
const {chromium}=require("playwright");
const {realCopy,errors,add,ready,recan,setEvent,physiology,switchOstia}=require("../01-wires/qa.cjs");
const candidate=process.env.KAG,base=process.env.BASE,out=process.env.QA_OUT;
if(!candidate||!base||!out)throw Error("KAG BASE QA_OUT required");
fs.mkdirSync(out,{recursive:true});
const ov={artery:"ov",origin:"right-sinus",ostium:"separate"},rca={artery:"pka",origin:"left-sinus",ostium:"separate"};
const menu=p=>p.locator("#kag-anomaly-editor"),picker=p=>p.locator("#kag-anomaly-toggle"),pane=p=>p.locator("#evpop");
const result=p=>p.locator("#o2").inputValue(),copy=p=>p.locator("[data-c=o2]"),evt=p=>p.locator("#evts .evt[data-t=ac]"),ribbon=p=>p.locator('#stline .mb.ev[data-seq^="v-x"]').first();
const network=[],failures=[];
async function fixture(browser,fn,file=candidate){
 const context=await browser.newContext({viewport:{width:1632,height:1100},reducedMotion:"reduce"}),p=await context.newPage();p.setDefaultTimeout(20000);
 p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",d=>d.accept());p.on("request",r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 try{
  await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(path.resolve(file)).href,{timeout:45000});
  const cdp=await context.newCDPSession(p);await cdp.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
  await p.evaluate(()=>{window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();$("#stent").checked=true;upd()});
  return await fn(p);
 }finally{await context.close()}
}
async function record(p,r){await picker(p).click();for(const k of ["artery","origin","ostium"])if(r[k]!=null)await menu(p).locator("[name="+k+"]").selectOption(r[k]);await menu(p).locator("button[type=submit]").click();await menu(p).waitFor({state:"hidden"})}
async function remove(p){await picker(p).click();await menu(p).locator("[data-anomaly-remove]").first().click();await menu(p).locator("button[type=submit]").click();await menu(p).waitFor({state:"hidden"})}
async function access(p,exchange=true){
 await p.locator("#stline [data-stpop]").click();await p.locator(".stpp:visible [data-addev=ac]").click();await pane(p).waitFor();if(exchange)await pane(p).locator("[data-nk=adx][data-nv=r]").click();
}
const close=p=>pane(p).locator("[data-evx]").click();
const select=(p,key)=>pane(p).locator('[data-nk="ado"][data-nv="'+key+'"]').click();
const pending=p=>p.evaluate(()=>({anomalies:KAGAnatomy.snapshot().length,raw:$("#evts .evt[data-t=ac] .ado")?.value||"",error:window.anomalyRouteIssue,js:window.ERRS}));
async function order(p,orders){await p.evaluate(m=>{for(const [k,n] of Object.entries(m))$(".srow[data-k="+k+"] .ent .eord").value=String(n);upd()},orders)}
async function event(p,t,k,n){await setEvent(p,t,k);await p.evaluate(n=>{$$("#evts .evt .evo").at(-1).value=String(n);upd()},n)}
async function nativeClip(p,text="",paste=false){
 await p.evaluate(v=>{const t=document.createElement("textarea");t.id="synthetic-native-clip";t.value=v;t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus();t.select()},text);
 await p.keyboard.press(paste?"Control+v":"Control+c");
 return p.evaluate(()=>{const t=$("#synthetic-native-clip"),value=t.value;t.remove();return value});
}
async function reproAccess(p,exchange=true){
 await record(p,ov);await add(p,"pka");await access(p,exchange);await close(p);await remove(p);
}
const readOutputs=p=>p.evaluate(()=>[1,2,3,4,5,6].map(i=>$("#o"+i).value));
const controls=text=>[...text.matchAll(/На контрольной ангиограмме[^.]+\.(?: Позиционирование и раскрытие стент[а-я]* адекватное\.)?/g)].map(m=>({text:m[0],at:m.index}));
const placements=text=>[...text.matchAll(/(?:проводниковый|Проводниковый) катетер [^.]*?установлен в (?:общее )?устье [^.,]+/g)].map(m=>({text:m[0],at:m.index}));
async function setupPasses(p,recordData,ks){
 await record(p,recordData);
 for(const k of ks)await add(p,k);
 await order(p,Object.fromEntries(ks.map((k,i)=>[k,(i+1)*10])));
}
function assertChronology(text,labels){
 const [first,second,third]=controls(text),g=placements(text);
 assert.equal(g.length,3,text);assert.equal(controls(text).length,3,text);
 assert.ok(g[0].at<first.at&&first.at<g[1].at&&g[1].at<second.at&&second.at<g[2].at&&g[2].at<third.at,text);
 for(let i=0;i<3;i++){const c=[first,second,third][i];assert.match(c.text,labels[i]);assert.match(c.text,/Позиционирование и раскрытие стента адекватное\./);assert.doesNotMatch(c.text,/раскрытие стентов/)}
 return [first.text,second.text,third.text];
}
let passes=0;
async function test(b,name,fn,file=candidate){
 if(process.env.ONLY&&!new RegExp(process.env.ONLY,"i").test(name))return;
 try{await fixture(b,fn,file);console.log("PASS",++passes,name)}catch(e){failures.push(name);console.error("FAIL",name,e)}
}

async function flow(p,k,n,outcome,phenomenon="sf"){
 await event(p,"nr",k,n);
 const id=await p.locator('#evts .evt[data-t=nr]').last().getAttribute('data-seq');
 await p.locator('#stline .mb.ev[data-seq="v-x'+id+'"]').click();
 await pane(p).locator('[data-nk=nrk][data-nv="'+phenomenon+'"]').click();
 await pane(p).locator('[data-nk=nrr][data-nv="'+outcome+'"]').click();
 await close(p);
}
function stageFlows(text,expected){const actual=controls(text).map(x=>x.text);assert.equal(actual.length,expected.length,text);expected.forEach(([label,grade],i)=>{assert.match(actual[i],label);assert.match(actual[i],new RegExp('TIMI '+grade+'(?:[,\\.]|$)'),text)});return actual}
async function main(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
  const pairs=[{name:"LCx",data:ov,ks:["ov","pka","vtk"],labels:[/ОВ/,/ПКА/,/ВТК/]},{name:"RCA",data:rca,ks:["pka","pm","zbv"],labels:[/ПКА/,/ПМЖВ/,/ЗБВ/]}];
  for(const {name,data,ks,labels} of pairs){
   await test(b,"parent reproduces stale TIMI II after explicit III: "+name,async p=>{
    await setupPasses(p,data,ks);await flow(p,ks[0],15,"0");await flow(p,ks[2],35,"3");const text=await result(p);
    assert.match(text,/Кровоток восстановился до TIMI III/);const actual=stageFlows(text,[[labels[0],"II"],[labels[1],"III"],[labels[2],"II"]]);
    fs.writeFileSync(path.join(out,'parent-'+name+'.txt'),text+'\n');
   },base);
   await test(b,"restoration on return produces correct per-stage control: "+name,async p=>{
    await setupPasses(p,data,ks);await flow(p,ks[0],15,"0");await flow(p,ks[2],35,"3");const text=await result(p);
    const actual=stageFlows(text,[[labels[0],"II"],[labels[1],"III"],[labels[2],"III"]]);
    assertChronology(text,labels);assert.match(text,/Кровоток восстановился до TIMI III/);
    assert.doesNotMatch(text,/Без осложнений/);assert(await copy(p).isDisabled());
    assert.ok(text.indexOf('Кровоток восстановился до TIMI III')<controls(text)[2].at);
    fs.writeFileSync(path.join(out,'fixed-'+name+'.txt'),text+'\n');
    await p.screenshot({path:path.join(out,'fixed-'+name+'.png')});
   });
   await test(b,"unresolved flow persists in downstream segment, no effect: "+name,async p=>{
    await setupPasses(p,data,ks);await flow(p,ks[0],15,"0","n1");
    const t=await result(p);stageFlows(t,[[labels[0],"I"],[labels[1],"III"],[labels[2],"I"]]);
    await flow(p,ks[2],35,"0","n0");const next=await result(p);stageFlows(next,[[labels[0],"I"],[labels[1],"III"],[labels[2],"0"]]);
    assert.doesNotMatch(next,/Без осложнений/);assert(await copy(p).isDisabled());
   });
   await test(b,"reversal after recovery, last explicit result wins: "+name,async p=>{
    await setupPasses(p,data,ks);await flow(p,ks[0],15,"3");await flow(p,ks[2],35,"2","n1");await flow(p,ks[2],36,"0","n0");const t=await result(p);
    stageFlows(t,[[labels[0],"III"],[labels[1],"III"],[labels[2],"0"]]);assert.match(t,/Кровоток восстановился до TIMI II/);assert.match(t,/На ангиограмме повторно отмечается феномен no-reflow/);assert.doesNotMatch(t,/Без осложнений/);
   });
  }
  await test(b,"sibling isolation in same actual ostium and native route",async p=>{
   await setupPasses(p,rca,["pm","pka","ov"]);await flow(p,"pm",15,"0","n0");const t=await result(p);stageFlows(t,[[/ПМЖВ/,"0"],[/ПКА/,"III"],[/ОВ/,"III"]]);
  });
  await test(b,"same-artery return updates the earlier low value only after observed restoration",async p=>{
   await record(p,ov);await add(p,"ov");await add(p,"pka");await add(p,"ov");await p.evaluate(()=>{const a=$$(".srow[data-k=ov] .ent .eord");a[0].value="10";a[1].value="30";$(".srow[data-k=pka] .ent .eord").value="20";upd()});
   await flow(p,"ov",15,"0","n0");await flow(p,"ov",35,"3","n0");const text=await result(p);stageFlows(text,[[/ОВ/,"0"],[/ПКА/,"III"],[/ОВ/,"III"]]);assertChronology(text,[/ОВ/,/ПКА/,/ОВ/]);assert.match(text,/На ангиограмме повторно отмечается феномен no-reflow/);assert.match(text,/Кровоток восстановился до TIMI III/);
  });
  await test(b,"parent result is not erased by explicit recovery limited to its distal branch",async p=>{
   await record(p,ov);await add(p,"ov");await add(p,"pka");await add(p,"vtk");await add(p,"pka");await add(p,"ov");await p.evaluate(()=>{for(const [k,ns] of Object.entries({ov:[10,50],pka:[20,40],vtk:[30]}))$$(".srow[data-k="+k+"] .ent .eord").forEach((e,i)=>e.value=String(ns[i]));upd()});
   await flow(p,"ov",15,"0","n1");await flow(p,"vtk",35,"3");const text=await result(p);stageFlows(text,[[/ОВ/,"I"],[/ПКА/,"III"],[/ВТК/,"III"],[/ПКА/,"III"],[/ОВ/,"I"]]);fs.writeFileSync(path.join(out,'parent-persistent.txt'),text+'\n');
  });
  await test(b,"mixed grades in one completed native route are expressed separately",async p=>{
   await setupPasses(p,rca,["pm","ov"]);await flow(p,"pm",15,"0","n1");await flow(p,"ov",25,"3");const t=await result(p),cs=controls(t);assert.equal(cs.length,1,t);assert.match(cs[0].text,/ПМЖВ TIMI I; в бассейне ОВ TIMI III/);assert.match(cs[0].text,/раскрытие стентов адекватное/);fs.writeFileSync(path.join(out,'mixed.txt'),t+'\n');
  });
  await test(b,"common ostium does not transfer native basin TIMI to another branch",async p=>{
   await setupPasses(p,{...ov,ostium:"common"},["ov","pka"]);await flow(p,"ov",15,"0","n1");const t=await result(p);stageFlows(t,[[/ОВ/,"I"],[/ПКА/,"III"]]);assert.equal(placements(t).length,1,t);assert.match(t,/общее устье ПКА и ОВ/);
  });
  await test(b,"failed implant does not imply restoration or placement, no native export",async p=>{
   await setupPasses(p,ov,["ov","pka","vtk"]);await flow(p,"ov",15,"0");
   const e=p.locator('.srow[data-k=vtk] .ent');await e.locator('.dxin').click();await p.locator('#emenu [data-m=br]').click();await p.evaluate(()=>{const e=$('.srow[data-k=vtk] .bent .eord');if(e)e.value='30';upd()});
   const t=await result(p);stageFlows(t,[[/ОВ/,"II"],[/ПКА/,"III"],[/ВТК/,"II"]]);assert.doesNotMatch(controls(t)[2].text,/Позиционирование и раскрытие стент/);assert.match(t,/повторное использование невозможно/);assert(await copy(p).isDisabled());
   await nativeClip(p,"SYNTHETIC_SENTINEL");await p.evaluate(()=>setTab('out'));await p.locator('#o2').focus();await p.keyboard.press('Control+a');await p.keyboard.press('Control+c');assert.equal(await nativeClip(p,'',true),'SYNTHETIC_SENTINEL');
  });
  await test(b,"prior P1 combined output and delayed clipboard rejection, with settled real manual review",async p=>{
   await add(p,"pka");
   await p.evaluate(()=>{const f=$("#o2");f.value="SYNTHETIC_STALE_VALID";f.dataset.d="1"});
   await nativeClip(p,"SYNTHETIC_SENTINEL");
   await p.evaluate(()=>{
    window.__fallbackWrites=0;const api=navigator.clipboard,prior=document.execCommand.bind(document);
    api.writeText=()=>new Promise((resolve,reject)=>{window.__releaseCopy=reject});
    document.execCommand=(command,...args)=>{if(command==="copy"){window.__fallbackWrites++;return true}return prior(command,...args)};
    copyOutput($("[data-c=o2]"),false);
   });
   // manualTextReview intentionally waits 500 ms before opening its modal.
   // A check immediately after upd races that modal; accept the actual Keep
   // action after each individual mutation, including the addition itself.
   const keep=async()=>{await p.waitForTimeout(700);const d=p.locator("#manual-text-review");if(await d.isVisible()){await d.locator("#manual-text-keep").click();await d.waitFor({state:"hidden"})}};
   await record(p,ov);await keep();await access(p,false);await keep();
   if(!(await pane(p).isVisible()))await ribbon(p).click();await pane(p).locator("[data-nk=adx][data-nv=r]").click();await keep();
   if(await pane(p).isVisible())await close(p);await keep();await remove(p);await keep();
   assert(await copy(p).isDisabled());assert.equal(await result(p),"SYNTHETIC_STALE_VALID");
   await p.evaluate(()=>window.__releaseCopy(new Error("synthetic fallback")));await p.waitForTimeout(100);
   assert.equal(await p.evaluate(()=>window.__fallbackWrites),0);assert.equal(await nativeClip(p,"",true),"SYNTHETIC_SENTINEL");
   await p.evaluate(()=>{delete $("#o2").dataset.d;upd(1)});await p.locator("#km-toggle").click();await p.locator('[data-kmode="one"]').click();
   await p.evaluate(()=>setTab("out"));assert(await copy(p).isDisabled());assert.match(await result(p),/КОРОНАРОГРАФИЯ/);assert.doesNotMatch(await result(p),/замена интродьюсера|устье ЛКА/);
   await p.locator("#o2").focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+c");assert.equal(await nativeClip(p,"",true),"SYNTHETIC_SENTINEL");
  });
  for(const mode of ["normal","short","legacy-separate"])await test(b,"ordinary six outputs and genuine native PCI clip parity with slow-flow: "+mode,async p=>{
   const prep=async q=>{
    if(mode==="short")await q.evaluate(()=>{$('.lm-short').checked=true;upd()});if(mode==="legacy-separate")await switchOstia(q);
    await add(q,"ov");await add(q,"pka");await order(q,{ov:10,pka:20});await flow(q,"ov",15,"0");await flow(q,"ov",16,"3");
    const values=await readOutputs(q);assert(!(await copy(q).isDisabled()));assert.equal(await realCopy(q),values[1]);assert.deepEqual(await q.evaluate(()=>window.ERRS),[]);return values;
   };assert.deepEqual(await prep(p),await fixture(b,prep,base));
  });
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);assert.deepEqual(failures,[]);console.log('Total',passes,'verified scenario groups; 0 JS errors, 0 HTTP');
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
