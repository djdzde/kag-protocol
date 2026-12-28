const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const {shown,realCopy}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const file=pathToFileURL(path.resolve(process.env.KAG||"test-builds/KAG_v4.38_integrated_r5_offline.html")).href;
const storage="kag.quickKissing.v1",copy=p=>p.locator("[data-c=o2]"),store=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),storage),pref=p=>p.evaluate(()=>QuickKissing.preferred()),write=p=>p.evaluate(()=>setTab("out"));
const PM={main:"pm",keys:["pm","dv"]},OV={main:"ov",keys:["ov","vtk"]},RCA={main:"pka",keys:["pka","zbv","zmzhv"],target:"zmzhv"},invOv={main:"ov",keys:["ov","vtk","vtk2"],target:"vtk2"};
async function prep(p){await p.evaluate(()=>{window._ETR=1;window.HLON=0;RESET();delete $("#cl").dataset.t;defCol();window._ETR=0;upd()})}
async function ordinary(p,{main,keys,target}){
 const seq=await p.evaluate(({main,keys,target})=>{
  for(const k of keys){row(k).classList.remove("hid");$$(".v",row(k))[0].value="80"}$("#stent").checked=true;upd();
  const sr=$(".srow[data-k="+main+"]");addSt(sr);const e=$$(".ent",sr).at(-1);e.dataset.m="1";$(".ez",e).value="3,0×28";$(".en",e).value=lst("stent")[0];$(".epp",e).value="12";
  $$(".es",e).forEach((x,i)=>x.checked=i===(main==="pka"?2:1));
  if(target){$(".etx",e).checked=true;$(".exb",e).value=target;$(".ext",e).value="0"}upd();return e.dataset.seq;
 },{main,keys,target});
 return p.locator('.ent[data-seq="'+seq+'"]');
}
async function quick(p,route=PM){
 await p.evaluate(()=>setTab("in"));
 const e=await ordinary(p,route);await e.locator("label:has(>.ebf)").click();
 const b=p.locator(".bifb[data-quick-provisional][data-src="+route.main+"]").last();
 await b.waitFor();await shown(p,b);return b;
}
const isK=b=>b.locator(".kk").isChecked();
async function setK(b,on){
 if((await isK(b))!==on)await b.locator(".ksw").click();
 if(on)for(const [k,v] of [["k1","3,0"],["k1p","16"],["k2","2,5"],["k2p","18"]]){
  const el=b.locator("."+k);await el.fill(v);await el.press("Tab");
 }
}
const values=b=>b.locator(".k1,.k2,.k1p,.k2p").evaluateAll(a=>a.map(x=>x.value));
async function captured(p){
 await write(p);
 const before=await p.locator("#o2").inputValue(),native=await realCopy(p);
 assert.equal(native,before,"actual clipboard parity");
 return store(p);
}
async function step(p,route,on){const b=await quick(p,route);await setK(b,on);return captured(p)}
async function delay(p){
 await p.evaluate(()=>{
  window.qaOld={write:navigator.clipboard.writeText.bind(navigator.clipboard),exec:document.execCommand.bind(document)};
  Object.defineProperty(navigator.clipboard,"writeText",{configurable:true,value:t=>new Promise((resolve,reject)=>window.qaPending={resolve,reject,t})});
 });
}
async function undelay(p){await p.evaluate(()=>{delete navigator.clipboard.writeText;delete document.execCommand;delete window.qaPending})}
async function startDelayed(p){await write(p);await copy(p).click();await p.waitForFunction(()=>window.qaPending)}
async function native(p,id="o2"){
 await write(p);await p.locator("#"+id).focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+c");
}
const errors=[],requests=[];
async function open(b,blockStorage=false){
 const p=await b.newPage({viewport:{width:1632,height:1100}});
 await p.route(/^https?:/,r=>r.abort());p.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
 p.on("pageerror",e=>errors.push(String(e)));p.setDefaultTimeout(7500);
 await p.addInitScript(()=>{window.qaCsp=[];document.addEventListener("securitypolicyviolation",e=>qaCsp.push(e.violatedDirective))});
 if(blockStorage)await p.addInitScript(()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="kag.quickKissing.v1")throw Error("synthetic: storage disabled");return set.call(this,k,v)}});
 await p.goto(file);
 const cdp=await p.context().newCDPSession(p);
 await cdp.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 await prep(p);return p;
}
async function main(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
  const p=await open(b);let g=await quick(p);assert.equal(await isK(g),false);
  await setK(g,true);await native(p);assert.equal(await store(p),null);
  await write(p);await copy(p).evaluate(x=>x.click());assert.equal(await store(p),null);
  const a=await captured(p);assert.equal(a.votes.length,1);assert.equal(a.votes[0][1],true);assert.equal(await pref(p),false);
  assert.deepEqual(await captured(p),a);
  await prep(p);const ab=await step(p,OV,true);assert.equal(ab.votes.length,2);assert.notEqual(ab.votes[1][0],a.votes[0][0]);assert.equal(await pref(p),true);
  await p.evaluate(()=>setTab("in"));g=p.locator(".bifb[data-src=ov]");await setK(g,false);const rec=await captured(p);
  assert.deepEqual(rec.votes,[[a.votes[0][0],true],[ab.votes[1][0],false]]);assert.equal(await pref(p),false);
  await p.evaluate(()=>setTab("in"));await setK(g,true);await captured(p);assert.equal(await pref(p),true);
  console.log("PASS OFF initially, native and synthetic copies ignored, successful distinct actual button copies; recopy replaces vote and recalculates default");
  await prep(p);g=await quick(p,RCA);assert.equal(await isK(g),true);assert.deepEqual(await values(g),["3,0","12","2,0","12"]);
  assert.match(await p.locator("#o2").inputValue(),/«киссинг»-дилатация/);await g.locator(".k1").fill("");await g.locator(".k1").press("Tab");
  await write(p);assert.equal(await copy(p).isDisabled(),true);assert.match(await p.locator("#occ-copy-o2").textContent(),/Укажите диаметры/);
  assert.doesNotMatch(await p.locator("#o2").inputValue(),/«киссинг»-дилатация|компрометация устья/);
  await p.evaluate(()=>{const t=document.createElement("textarea");t.id="seed";t.value="qa-seed";document.body.append(t);t.select()});
  await p.keyboard.press("Control+c");await native(p);
  await p.locator("#seed").fill("");await p.locator("#seed").focus();await p.keyboard.press("Control+v");
  assert.equal(await p.locator("#seed").inputValue(),"qa-seed");
  await p.locator("#seed").evaluate(x=>x.remove());assert.deepEqual(await store(p),ab);
  await p.evaluate(()=>setTab("in"));await setK(g,true);
  await g.locator(".k2p").fill("0");await g.locator(".k2p").press("Tab");await write(p);assert.equal(await copy(p).isDisabled(),true);
  await p.evaluate(()=>setTab("in"));await setK(g,true);assert.match(await p.locator("#o2").inputValue(),/«киссинг»-дилатация/);
  await captured(p);console.log("PASS RCA auto-ON diameters 3,0/2,0, pressure defaults 12/12, intentional clear; invalid/empty K prevents invented text and actual clipboard incl native; valid ordinary text/clipboard restored");
  await prep(p);g=await quick(p,invOv);assert.equal(await isK(g),true);assert.deepEqual(await values(g),["3,0","12","2,0","12"]);
  await setK(g,false);await captured(p);assert.equal(await pref(p),true);
  await prep(p);g=await quick(p);assert.equal(await isK(g),true);await setK(g,false);await captured(p);assert.equal(await pref(p),false);
  await p.reload();assert.equal(await pref(p),false);g=await quick(p);assert.equal(await isK(g),false);
  console.log("PASS anatomical routes (LAD, LCx, RCA, inverted numbered OM); two OFF turn default off; reload preserves");
  await setK(g,true);const g2=await quick(p,OV);assert.equal(await isK(g2),false);
  const old=await store(p);await captured(p);assert.deepEqual(await store(p),old);
  await p.evaluate(()=>setTab("in"));await setK(g2,true);
  await write(p);await p.locator("[data-c=o5]").click();assert.deepEqual(await store(p),old);
  console.log("PASS conflicting quick groups and non-PCI Copy ignored; non-copy experiments ignored");
  await delay(p);
  await p.evaluate(()=>document.execCommand=()=>false);await startDelayed(p);await p.evaluate(()=>qaPending.reject(Error("synthetic failed copy")));await p.waitForTimeout(120);assert.deepEqual(await store(p),old);
  await startDelayed(p);await prep(p);await p.evaluate(()=>qaPending.resolve());await p.waitForTimeout(120);assert.deepEqual(await store(p),old);
  g=await quick(p);await setK(g,true);await startDelayed(p);await p.evaluate(()=>{setTab("in");undo()});await p.evaluate(()=>qaPending.resolve());await p.waitForTimeout(120);assert.deepEqual(await store(p),old);
  await prep(p);g=await quick(p);await setK(g,true);await startDelayed(p);await p.evaluate(()=>clearPci());await p.evaluate(()=>qaPending.resolve());await p.waitForTimeout(120);assert.deepEqual(await store(p),old);
  await p.evaluate(()=>undo());await undelay(p);const after=await captured(p);assert.notDeepEqual(after,old);assert.equal(after.votes[1][1],true);
  console.log("PASS rejected native+fallback, clipboard confirmation after reset/Undo/clearPCI ignored; explicit copy after Undo votes");
  await prep(p);await step(p,OV,true);assert.equal(await pref(p),true);await prep(p);
  await p.evaluate(()=>setTab("in"));const e=await ordinary(p,PM),id=await e.getAttribute("data-seq");
  await p.locator(".srow[data-k=pm] [data-addbf=pm]").evaluate(x=>x.click());
  await p.locator("#bfch [data-bfch-t=prov]").click();
  await p.locator('#bfch .wiz-stent-line[data-seq="'+id+'"]').click();
  if(await p.locator("#bfch .wform").isVisible())await p.locator("#bfch .wform button[type=submit]").click();
  const manual=p.locator("#bfch [name=kk]");assert.equal(await manual.isChecked(),true);assert.equal(await p.locator("#bfch [name=k1p]").inputValue(),"12");
  await manual.click();await p.locator("#bfch .create11").click();await p.locator("#bfch").waitFor({state:"detached"});
  assert.equal(await p.locator(".bifb[data-quick-provisional]").count(),0);const keep=await store(p);assert.deepEqual(await captured(p),keep);
  console.log("PASS manual wizard defaults, fields, export unchanged; manual provisional not a vote");
  await p.evaluate(()=>setTab("in"));
  await shown(p,p.locator(".bifb").first());
  const tourTrigger=p.locator(".bifb [data-kt-tour=bif]").first();await tourTrigger.click();
  const tour=p.frameLocator("#kt-host iframe");
  await tour.locator("#kt-title").waitFor({timeout:15000});
  const demo=await tour.locator("body").evaluate(()=>({mode:KAG_TOUR_DEMO,pref:QuickKissing.preferred(),sample:QuickKissing.capture($("#o2"),true)}));
  assert.deepEqual(demo,{mode:true,pref:false,sample:null});
  await tour.locator("#kt-close").click();assert.deepEqual(await store(p),keep);
  console.log("PASS actual bifurcation guide cannot read or train learned preference");
  assert.ok(await p.evaluate(()=>qaCsp.length>0),"production CSP blocked external scripts/network");assert.equal(requests.length,0);
  assert.deepEqual(errors,[]);await p.close();
  const s=await open(b,true);await step(s,PM,true);await prep(s);await step(s,OV,true);assert.equal(await pref(s),true);assert.equal(await store(s),null);
  await s.reload();assert.equal(await pref(s),false);await s.close();
  console.log("PASS denied storage graceful in-session, fresh load OFF; strict CSP zero HTTP/page errors");
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exit(1)});
