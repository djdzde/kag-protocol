const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const {shown,realCopy,mode}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const file=pathToFileURL(path.resolve(process.env.KAG||"test-builds/KAG_v4.38_integrated_r5_offline.html")).href;
const red=process.env.EXPECT_R3==="1",storage="kag.quickKissing.v1",copy=(p,id="o2")=>p.locator("[data-c="+id+"]"),store=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),storage),pref=p=>p.evaluate(()=>QuickKissing.preferred()),write=p=>p.evaluate(()=>setTab("out"));
const PM={main:"pm",keys:["pm","dv"]},OV={main:"ov",keys:["ov","vtk"]};
const errors=[],requests=[];
async function prep(p){await p.evaluate(()=>{window._ETR=1;window.HLON=0;RESET();delete $("#cl").dataset.t;defCol();window._ETR=0;upd()})}
async function quick(p,{main,keys}=PM){
 await p.evaluate(()=>setTab("in"));
 const seq=await p.evaluate(({main,keys})=>{
  for(const k of keys){row(k).classList.remove("hid");$$(".v",row(k))[0].value="80"}$("#stent").checked=true;upd();
  const sr=$(".srow[data-k="+main+"]");addSt(sr);const e=$$(".ent",sr).at(-1);e.dataset.m="1";$(".ez",e).value="3,0×28";$(".en",e).value=lst("stent")[0];$(".epp",e).value="12";
  $$(".es",e).forEach((x,i)=>x.checked=i===1);upd();return e.dataset.seq;
 },{main,keys});
 const e=p.locator('.ent[data-seq="'+seq+'"]');await e.locator("label:has(>.ebf)").click();
 const b=p.locator(".bifb[data-quick-provisional][data-src="+main+"]").last();
 await b.waitFor();await shown(p,b);return b;
}
async function setK(b,on,fill=on){
 if((await b.locator(".kk").isChecked())!==on)await b.locator(".ksw").click();
 if(fill)for(const [k,v] of [["k1","3,0"],["k1p","16"],["k2","2,5"],["k2p","18"]]){const e=b.locator("."+k);await e.fill(v);await e.press("Tab")}
}
async function training(p){
 for(const route of [PM,OV]){await prep(p);let g=await quick(p,route);await setK(g,true);await write(p);const raw=await p.locator("#o2").inputValue();assert.equal(await realCopy(p),raw);}
 const s=await store(p);assert.equal(s.votes.length,2);assert.notEqual(s.votes[0][0],s.votes[1][0]);assert.equal(await pref(p),true);await prep(p);const g=await quick(p);assert.equal(await g.locator(".kk").isChecked(),true);assert.deepEqual(await g.locator(".k1,.k2,.k1p,.k2p").evaluateAll(a=>a.map(x=>x.value)),["3,0","12","2,0","12"]);await g.locator(".k1").fill("");await g.locator(".k1").press("Tab");await write(p);assert.equal(await copy(p).isDisabled(),true);return g;
}
async function add(p,id){
 await p.locator("[data-own-add="+id+"]").click();const d=p.locator(".own-note-dialog");await d.locator("textarea").fill("[QA "+id+"]");await d.getByRole("button",{name:"Разместить"}).click();
 const c=p.locator("[data-own-content="+id+"]");await c.waitFor();await c.focus();await p.keyboard.press("ArrowRight");await p.keyboard.press("ArrowRight");await p.keyboard.press("Enter");
 await p.waitForFunction(id=>OwnText.list(id)[0]?.status==="placed",id);return c;
}
async function seed(p){
 await p.evaluate(()=>{const t=document.createElement("textarea");t.id="seedQA";t.style.cssText="position:fixed;top:0;left:0;z-index:9999";t.value="clipboard-sentinel-qa";document.body.append(t);t.focus();t.select()});
 await p.keyboard.press("Control+c");await p.evaluate(()=>$("#seedQA").remove());
}
async function paste(p){
 await p.evaluate(()=>{const t=document.createElement("textarea");t.id="pasteQA";t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus()});await p.keyboard.press("Control+v");return p.evaluate(()=>{const t=$("#pasteQA"),x=t.value;t.remove();return x});
}
async function full(p,c,key="c"){await c.focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+"+key);return paste(p)}
async function partial(p,c){await c.focus();await c.evaluate(e=>{const n=e.querySelector(".own-note-text").firstChild,r=document.createRange();r.setStart(n,1);r.setEnd(n,3);const s=getSelection();s.removeAllRanges();s.addRange(r)});await p.keyboard.press("Control+c");return paste(p)}
const expected=(p,id)=>p.evaluate(id=>OwnText.copyValue(id),id);
const baseline=(p,id)=>p.evaluate(id=>copiedTexts.get(id)||null,id);
const sentinel="clipboard-sentinel-qa";
async function open(b){
 const p=await b.newPage({viewport:{width:1632,height:1100},reducedMotion:"reduce"});await p.route(/^https?:/,r=>r.abort());p.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});p.on("pageerror",e=>errors.push(String(e)));p.setDefaultTimeout(10000);await p.addInitScript(()=>{window.qaCsp=[];document.addEventListener("securitypolicyviolation",e=>qaCsp.push(e.violatedDirective))});await p.goto(file);const cdp=await p.context().newCDPSession(p);await cdp.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});return p;
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
  const p=await open(b);const g=await training(p),votes=await store(p),c=await add(p,"o2"),text=await expected(p,"o2");
  assert.match(text,/\[QA o2\]/);assert.ok(await copy(p).isDisabled());
  await seed(p);const actual=await full(p,c);
  if(red){assert.equal(actual,text);console.log("REPRO R3: disabled Copy but real Ctrl+A/Ctrl+C followed by paste exports full PCI with Own Text");assert.deepEqual(errors,[]);assert.equal(requests.length,0);return}
  assert.equal(actual,sentinel);assert.deepEqual(await store(p),votes);assert.equal(await p.evaluate(()=>OwnText.used()),false);
  await seed(p);assert.equal(await partial(p,c),sentinel,"partial selection same quick-K guard as raw textarea");
  await seed(p);assert.equal(await full(p,c,"x"),sentinel);assert.equal(await expected(p,"o2"),text);
  console.log("PASS exact R3 bypass closed: full/partial merged native Copy and Cut; no clipboard change, learning or usage.");
  // All affected visible fields; unaffected diagnostic protocol remains copyable.
  for(const id of ["o3","o4","o5","o6"]){
   if(!(await p.locator("[data-own-add="+id+"]").isVisible()))continue;
   const el=await add(p,id);assert.equal(await copy(p,id).isDisabled(),true);assert.equal(await baseline(p,id),null);await seed(p);assert.equal(await full(p,el),sentinel,id);assert.equal(await baseline(p,id),null,id);
   console.log("PASS affected "+id+" merged native copy blocked; no stale-copy baseline.");
  }
  const kag=await add(p,"o1");assert.equal(await copy(p,"o1").isDisabled(),false);await seed(p);assert.equal(await full(p,kag),await expected(p,"o1"));assert.equal(await partial(p,kag),"QA");
  console.log("PASS standalone KAG full and partial copy unaffected.");
  // Switch into combined mode; new note in that visible field plus the same pending quick K.
  await mode(p,"one");await write(p);
  assert.equal(await copy(p,"o2").isDisabled(),true);assert.equal(await copy(p,"o1").isDisabled(),true);
  // One-protocol mode presents the combined text in o2; o1/o3 are hidden.
  // Place a fresh note there, so rejection is due only to the quick-K guard.
  await p.evaluate(()=>{for(const r of OwnText.list("o2"))OwnText.remove(r.id);OwnTextUI.queue()});await p.waitForFunction(()=>OwnText.list("o2").length===0);
  const combo=await add(p,"o2");assert.equal(await p.evaluate(()=>OwnText.blocked("o2")),false);await seed(p);assert.equal(await full(p,combo),sentinel);
  await mode(p,"dual");await write(p);
  console.log("PASS combined KAG+PCI merged copy blocked.");
  // Remove only synthetic fixture notes whose anchors may change on mode switches;
  // insert a fresh early PCI note before verifying K toggle and actual copy.
  await p.evaluate(()=>{for(const r of OwnText.list())OwnText.remove(r.id);OwnTextUI.queue()});
  await p.evaluate(()=>setTab("in"));await setK(g,false,false);await write(p);await add(p,"o2");
  const offC=p.locator("[data-own-content=o2]");assert.equal(await copy(p).isDisabled(),false);assert.equal(await p.evaluate(()=>OwnText.blocked("o2")),false);assert.equal(await full(p,offC),await expected(p,"o2"));assert.equal(await partial(p,offC),"QA");
  assert.deepEqual(await store(p),votes);
  console.log("PASS K OFF restores full/partial native copies; no vote from native export.");
  // Simulate delayed Clipboard API rejection before fallback. Start valid OFF and make auto K
  // incomplete again, with byte-identical generated and composed text; old fallback would copy.
  await p.evaluate(()=>{Object.defineProperty(navigator.clipboard,"writeText",{configurable:true,value:t=>new Promise((resolve,reject)=>window.qaPending={resolve,reject,t})})});
  await seed(p);await copy(p).click();await p.waitForFunction(()=>window.qaPending);
  const delayed=await p.evaluate(()=>qaPending.t);
  await p.evaluate(()=>setTab("in"));await setK(g,true,false);await write(p);
  assert.equal(await copy(p).isDisabled(),true);assert.equal(await expected(p,"o2"),delayed,"controlled fallback race must preserve raw/composed value");
  await p.evaluate(()=>qaPending.reject(Error("synthetic API rejection")));await p.waitForTimeout(100);assert.equal(await paste(p),sentinel);assert.deepEqual(await store(p),votes);
  await p.evaluate(()=>{delete navigator.clipboard.writeText;delete window.qaPending});
  console.log("PASS late native fallback independently rechecks quick-K guard when raw/composed clipboard text is unchanged.");
  // Raw textarea has the same guard while own note editing is active.
  await seed(p);await offC.hover();await p.locator("[data-own-field=o2] .own-source-tools button").click();
  assert.equal(await full(p,p.locator("#o2")),sentinel);
  // Reset the editing view, fill all four true values, and verify exact real export plus learning.
  await p.evaluate(()=>setTab("in"));await setK(g,true);await write(p);
  if(await p.evaluate(()=>OwnText.blocked("o2")))throw Error("QA note anchor unexpectedly lost after completing K");
  assert.equal(await copy(p).isDisabled(),false);assert.match(await expected(p,"o2"),/«киссинг»-дилатация/);
  const completed=p.locator("[data-own-content=o2]");await completed.waitFor();
  assert.equal(await full(p,completed),await expected(p,"o2"));assert.deepEqual(await store(p),votes);
  const button=copy(p);await button.click();await button.filter({hasText:"Скопировано"}).waitFor();assert.equal(await paste(p),await expected(p,"o2"));assert.notDeepEqual(await store(p),votes);assert.equal(await pref(p),true);assert.ok(await p.evaluate(()=>OwnText.used()));
  console.log("PASS four valid values restore real button and merged native clipboard parity; trusted button learns and own text retained.");
  // A genuinely valid delayed rejection still uses the real native fallback.
  await seed(p);await p.evaluate(()=>{Object.defineProperty(navigator.clipboard,"writeText",{configurable:true,value:t=>Promise.reject(Error("synthetic API rejection"))})});
  await button.click();await p.waitForTimeout(100);assert.equal(await paste(p),await expected(p,"o2"));
  await p.evaluate(()=>{delete navigator.clipboard.writeText});
  console.log("PASS valid button fallback still exports the actual composed value.");
  // Successful valid full copy sets stale baseline; editing own text warns, full native copy reconciles.
  const epi=await add(p,"o5");assert.equal(await full(p,epi),await expected(p,"o5"));assert.equal((await baseline(p,"o5")).stale,false);
  await epi.locator(".own-block").hover();await epi.locator(".own-block").getByRole("button",{name:"Редактировать свой текст"}).click();
  await p.locator(".own-note-dialog textarea").fill("[QA edited]");await p.locator(".own-note-dialog").getByRole("button",{name:"Сохранить"}).click();
  await p.waitForFunction(()=>copiedTexts.get("o5")?.stale===true);assert.ok(await p.evaluate(()=>WARN.some(x=>x.copied&&x.e.id==="o5")));
  assert.equal(await full(p,epi),await expected(p,"o5"));assert.equal((await baseline(p,"o5")).stale,false);
  console.log("PASS valid merged full copies retain actual stale-copy baseline and reconciliation.");
  assert.deepEqual(errors,[]);assert.equal(requests.length,0);assert.ok(await p.evaluate(()=>qaCsp.length>0));console.log("PASS strict CSP, zero HTTP requests and page errors.");
 }finally{await b.close()}
})().catch(e=>{console.error(e,errors);process.exit(1)});
