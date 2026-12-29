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
async function record(p,r){await picker(p).click();for(const k of ["artery","origin","ostium"])await menu(p).locator("[name="+k+"]").selectOption(r[k]);await menu(p).locator("button[type=submit]").click();await menu(p).waitFor({state:"hidden"})}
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
async function main(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
  await test(b,"reproduce parent unresolved exchange and actual clipboard",async p=>{
   await reproAccess(p);const t=await result(p);assert.match(t,/EBU 4,0 установлен в устье левой коронарной артерии \(ЛКА\)/);assert.equal(await realCopy(p),t);
  },base);
  await test(b,"reproduce parent future-implant claim",async p=>{
   await setupPasses(p,ov,["ov","pka","vtk"]);const t=await result(p);const c=controls(t)[0].text;assert.match(c,/ВТК|ветви тупого края/i);assert.match(c,/раскрытие стентов/);
  },base);
  await test(b,"unresolved exchange survives deletion, actual clipboard protection, explicit resolution, native Undo",async p=>{
   await reproAccess(p);
   assert.equal((await pending(p)).anomalies,0);assert.equal(await result(p),"");assert(await copy(p).isDisabled());
   assert.match(await p.locator("#occ-copy-o2").textContent(),/Укажите фактически катетеризированное устье/);
   assert(await evt(p).count(),1);
   await p.screenshot({path:path.join(out,"historical-unresolved.png")});
   await p.locator("#undo").click();assert.equal((await pending(p)).anomalies,1);assert(await copy(p).isDisabled());await remove(p);
   await ribbon(p).click();assert.equal(await pane(p).locator('[data-nk=ado].on').count(),0);assert.equal(await pane(p).locator('[data-nf=adc]').inputValue(),"");await close(p);
   // Non-empty manual text simulates the previously vulnerable raw source.
   await p.evaluate(()=>{setTab("out");const f=$("#o2");f.value="SYNTHETIC_OLD_PROTOCOL";f.dataset.d="1"});
   await nativeClip(p,"SYNTHETIC_SENTINEL");const field=p.locator("#o2");await field.focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+c");assert.equal(await nativeClip(p,"",true),"SYNTHETIC_SENTINEL");
   await field.focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+x");assert.equal(await nativeClip(p,"",true),"SYNTHETIC_SENTINEL");assert.equal(await result(p),"SYNTHETIC_OLD_PROTOCOL");
   await p.evaluate(()=>{copyOutput($("[data-c=o2]"),false);delete $("#o2").dataset.d;upd(1);setTab("in")});assert.equal(await nativeClip(p,"",true),"SYNTHETIC_SENTINEL");
   assert.equal(await result(p),"");await ribbon(p).click();await select(p,"R");await close(p);
   assert(!(await copy(p).isDisabled()));const t=await result(p);assert.match(t,/катетер 7F установлен в устье (?:ПКА|правой коронарной артерии)/i);assert.doesNotMatch(t,/EBU 4,0/);assert.equal(await realCopy(p),t);
   await p.locator("#undo").click();assert(await copy(p).isDisabled());assert.equal(await result(p),"");
  });
  await test(b,"unresolved ordinary additional event remains unselected when purpose changes; clearPCI and reset",async p=>{
   await reproAccess(p,false);await ribbon(p).click();await pane(p).locator('[data-nk=adm][data-nv=b]').click();assert.equal(await pane(p).locator('[data-nk=ado].on').count(),0);await close(p);
   assert(await copy(p).isDisabled());assert.equal(await result(p),"");
   await p.locator("#clear-pci").click();await p.locator("#clear-pci").click();assert.equal(await evt(p).count(),0);
   await p.locator("#undo").click();assert.equal(await evt(p).count(),1);assert(await copy(p).isDisabled());assert.equal(await result(p),"");
   await p.locator("#rst").click();await p.locator("#rst").click();assert.equal(await evt(p).count(),0);assert(!(await p.evaluate(()=>pendingActualOstium())));
  });
  await test(b,"combined output and delayed clipboard rejection cannot export a newly unresolved event",async p=>{
   await add(p,"pka");
   await p.evaluate(()=>{const f=$("#o2");f.value="SYNTHETIC_STALE_VALID";f.dataset.d="1"});
   await nativeClip(p,"SYNTHETIC_SENTINEL");
   await p.evaluate(()=>{
    window.__fallbackWrites=0;const api=navigator.clipboard,prior=document.execCommand.bind(document);
    api.writeText=()=>new Promise((resolve,reject)=>{window.__releaseCopy=reject});
    document.execCommand=(command,...args)=>{if(command==="copy"){window.__fallbackWrites++;return true}return prior(command,...args)};
    copyOutput($("[data-c=o2]"),false);
   });
   const keep=async()=>{const d=p.locator("#manual-text-review");if(await d.isVisible())await d.locator("#manual-text-keep").click()};
   await record(p,ov);await keep();await access(p,true);await keep();await close(p);await keep();await remove(p);await keep();
   assert(await copy(p).isDisabled());assert.equal(await result(p),"SYNTHETIC_STALE_VALID");
   await p.evaluate(()=>window.__releaseCopy(new Error("synthetic fallback")));await p.waitForTimeout(100);
   assert.equal(await p.evaluate(()=>window.__fallbackWrites),0);assert.equal(await nativeClip(p,"",true),"SYNTHETIC_SENTINEL");
   await p.evaluate(()=>{delete $("#o2").dataset.d;upd(1)});
   await p.locator("#km-toggle").click();await p.locator('[data-kmode="one"]').click();
   await p.evaluate(()=>setTab("out"));assert(await copy(p).isDisabled());assert.match(await result(p),/КОРОНАРОГРАФИЯ/);
   assert.doesNotMatch(await result(p),/замена интродьюсера|устье ЛКА/);
   await p.locator("#o2").focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+c");assert.equal(await nativeClip(p,"",true),"SYNTHETIC_SENTINEL");
  });
  await test(b,"LCx→RCA→VTK chronology",async p=>{
   await setupPasses(p,ov,["ov","pka","vtk"]);const t=await result(p);
   const rows=assertChronology(t,[/ОВ/,/ПКА/,/ВТК/]);assert.doesNotMatch(rows[0],/ВТК|ветви тупого края/i);
   assert.doesNotMatch(rows[1],/ОВ|ВТК/);assert.doesNotMatch(rows[2],/ОВ/);
   fs.writeFileSync(path.join(out,"control-LCX.txt"),rows.join("\n")+"\n");
  });
  await test(b,"RCA→LAD→ZBV chronology (mirrored route)",async p=>{
   await setupPasses(p,rca,["pka","pm","zbv"]);const t=await result(p);
   const rows=assertChronology(t,[/ПКА/,/ПМЖВ/,/ЗБВ/]);assert.doesNotMatch(rows[0],/ЗБВ|задней боковой ветви/i);
   assert.doesNotMatch(rows[1],/ЗБВ/);assert.doesNotMatch(rows[2],/ПКА/);
   fs.writeFileSync(path.join(out,"control-RCA.txt"),rows.join("\n")+"\n");
  });
  await test(b,"returned broken implant and preceding local complication: no premature result or false placement",async p=>{
   await setupPasses(p,ov,["ov","pka","vtk"]);
   await event(p,"nr","ov",15);
   const e=p.locator(".srow[data-k=vtk] .ent");await e.locator(".dxin").click();await p.locator("#emenu [data-m=br]").click();
   await p.evaluate(()=>{const x=$(".srow[data-k=vtk] .bent .eord");if(x)x.value="30";upd()});
   const t=await result(p),cs=controls(t);
   assert.match(t,/slow-flow/);assert.match(t,/повторное использование невозможно/);assert.doesNotMatch(t,/Без осложнений/);
   assert.match(cs[0].text,/раскрытие стента адекватное/);assert.doesNotMatch(cs[0].text,/ВТК|стентов/);
   assert.match(cs[1].text,/ПКА/);assert.doesNotMatch(cs[2].text,/раскрытие стент/);
   assert.equal(await p.locator(".bent").count(),1);
  });
  for(const mode of ["normal","short","legacy-separate"])await test(b,"ordinary six outputs and genuine native PCI copy parity: "+mode,async p=>{
   const prep=async q=>{
    if(mode==="short")await q.evaluate(()=>{$(".lm-short").checked=true;upd()});
    if(mode==="legacy-separate")await switchOstia(q);
    await add(q,"ov");await add(q,"pka");await access(q,true);await select(q,"R");await pane(q).locator("[data-nf=adc]").fill("JR 3,5");await close(q);
    const values=await readOutputs(q);assert(!(await copy(q).isDisabled()));assert.equal(await realCopy(q),values[1]);assert.deepEqual(await q.evaluate(()=>window.ERRS),[]);return values;
   };
   const expected=await fixture(b,prep,base);assert.deepEqual(await prep(p),expected);
  });
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);assert.deepEqual(failures,[]);
  console.log("Total",passes,"verified scenario groups; 0 JS errors, 0 HTTP");
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
