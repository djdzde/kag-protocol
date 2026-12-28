const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),os=require("node:os"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const {ordinary,quick}=require("../04-provisional/qa.cjs");
const file=path.resolve(process.env.KAG),baseline=process.env.REPRO==="1",marker="SYNTHETIC_OWN_TEXT_NEVER_EXPORT",password="qa-only";
let h=2166136261;for(const c of password){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}
const raw=fs.readFileSync(file,"utf8")
 .replace(/<meta http-equiv="Content-Security-Policy"[^>]+>/,'')
 .replace(/const CNT_URL="[^"]+"/,'const CNT_URL="https://qa.invalid/common"')
 .replace(/const PERSONAL_URL="[^"]+"/,'const PERSONAL_URL="https://qa.invalid/personal"')
 .replace(/\bGU="[^"]+"/,'GU="https://qa.invalid/update"')
 .replace(/\bGU2="[^"]+"/,'GU2="https://qa.invalid/idea"')
 .replace(/const GHR="[^"]+"/,'const GHR="https://qa.invalid/raw/"')
 .replace(/GHJ="[^"]+"/,'GHJ="https://qa.invalid/cdn/"')
 .replace(/https:\/\/script\.google\.com\/macros\/s\/[^"']+/g,"https://qa.invalid/other")
 .replaceAll("1bowf04",h.toString(36));
assert(raw.includes("https://qa.invalid/common")&&raw.includes("https://qa.invalid/personal"));assert(!raw.includes("https://script.google.com/"));
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),"kag04-p1-")),"mock.html");fs.writeFileSync(tmp,raw);
const btn=(p,id)=>p.locator('[data-c='+id+']');
const groupTags=x=>x.filter(s=>/^бифуркац|^киссинг$|^ПОТ$|^ФРК\/МРК боковой ветви$/.test(s));
const checkCount=(x,n)=>assert(x.includes("стентов: "+n),JSON.stringify(x));
async function paste(p){await p.evaluate(()=>{const t=document.createElement("textarea");t.id="qa-paste";t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus()});await p.keyboard.press("Control+v");return p.evaluate(()=>{const t=$("#qa-paste"),v=t.value;t.remove();return v})}
async function copy(p,id){await p.evaluate(()=>setTab("out"));assert.equal(await btn(p,id).isDisabled(),false);await btn(p,id).click();await btn(p,id).filter({hasText:"Скопировано"}).waitFor();await p.waitForTimeout(300);const actual=await paste(p);assert.ok(actual.length>20);return actual}
async function nativeBlocked(p){await p.evaluate(()=>{const t=document.createElement("textarea");t.id="qa-sentinel";t.style.cssText="position:fixed;top:0;left:0;z-index:9999";t.value="sentinel-04";document.body.append(t);t.focus();t.select()});await p.keyboard.press("Control+c");await p.evaluate(()=>setTab("out"));assert.equal(await btn(p,"o2").isDisabled(),true);await p.locator("#o2").focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+c");assert.equal(await paste(p),"sentinel-04");await p.evaluate(()=>{$("#qa-sentinel").remove();setTab("in")})}
async function scenario(browser,personal,learned){
 const ctx=await browser.newContext({viewport:{width:1632,height:1100}}),p=await ctx.newPage(),posts=[],errors=[],unexpected=[];
 await p.route(/^https?:/,async route=>{const r=route.request(),u=new URL(r.url());if(u.hostname!=="qa.invalid"){unexpected.push(u.hostname);return route.abort()}if(r.method()==="POST"){const body=r.postDataJSON();if(body.c)posts.push({path:u.pathname,body})}
  return route.fulfill({headers:{"access-control-allow-origin":"*"},contentType:"application/json",body:JSON.stringify(u.searchParams.get("a")==="cap"?{caseMetrics:1,updateFailures:1}:{ok:true})})});
 p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",d=>d.accept());await p.goto(pathToFileURL(tmp).href);
 const cdp=await p.context().newCDPSession(p);await cdp.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 await p.evaluate(()=>{window._ETR=0;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();upd()});
 if(personal)await p.evaluate(pw=>{$("#cntpw").value=pw;$("#cntpw").dispatchEvent(new Event("input",{bubbles:true}))},password);
 const get=async n=>{for(let i=0;i<30&&posts.length<n;i++)await p.waitForTimeout(100);assert.equal(posts.length,n,JSON.stringify(posts));const {path,body}=posts.at(-1);assert.equal(path,personal?"/personal":"/common");assert.equal(body.rev,n);if(personal)assert.equal(body.password,password);else assert(!("password" in body));assert(!JSON.stringify(body).includes(marker));return body.c};
 try{
  await ordinary(p,"pka",["pka"],null,"3,0 × 28");await copy(p,"o3");let c=await get(1);checkCount(c,1);assert(c.includes("стент: ПКА"));assert.deepEqual(groupTags(c),[]);
  // Astra repro: another physical implant, empty size and explicit numbered OM crossover.
  await p.evaluate(v=>{setTab("in");localStorage.setItem("kag.quickKissing.v1",JSON.stringify({base:v,votes:[]}))},learned);
  const e=await ordinary(p,"ov",["ov","vtk","vtk2","vtk3"],"vtk3"),b=await quick(p,e);
  assert.equal(await b.locator(".kk").isChecked(),learned);assert.equal(await e.locator(".ez").inputValue(),"");
  if(learned)assert.deepEqual(await b.locator(".k1,.k2,.k1p,.k2p").evaluateAll(a=>a.map(x=>x.value)),["","12","2,0","12"]);
  if(!baseline){await e.evaluate(x=>{GZT(x,true);FCT(x,true);$(".fcv",x).value="0,95";upd()});}
  await nativeBlocked(p);
  const uid=await p.evaluate(t=>{const f=OwnText.fragments("o1").find(x=>x.key==="artery:pka");return OwnText.add("o1",f.from+GEN.o1.slice(f.from,f.to).indexOf(" "),t)},marker);
  assert.ok(uid);assert((await copy(p,"o1")).includes(marker));c=await get(2);checkCount(c,1);assert(c.includes("стент: ПКА"));assert(c.includes("Свой текст"));
  if(baseline){assert(groupTags(c).some(x=>x==="бифуркация"));assert.equal(c.includes("киссинг"),learned);console.log("REPRO",personal?"personal":"common",learned?"ON":"OFF","rev2 false group",JSON.stringify(groupTags(c)))}
  else{assert.deepEqual(groupTags(c),[]);assert(!c.some(x=>x.startsWith("стент: ОВ")||x.startsWith("стент: ВТК")));assert(!c.includes("гайд-экстензор"));assert(!c.includes("контроль ФРК/МРК после стента"));console.log("PASS",personal?"personal":"common",learned?"ON":"OFF","draft rev2 KAG allowed, RCA retained, no false group/K/implant")}
  // Complete implant, then fill learned K if necessary. A pending learned K is not a performed step.
  await p.evaluate(()=>setTab("in"));await e.locator(".ez").fill("3028");await e.locator(".ez").press("Tab");
  if(learned){
   if(!baseline){assert.deepEqual(await b.locator(".k1,.k2").evaluateAll(a=>a.map(x=>x.value)),["3,0","2,0"]);await b.locator(".k1").fill("");await b.locator(".k1").press("Tab");const pending=await p.evaluate(()=>STATC(STCOUNT().length));assert(!pending.includes("киссинг"));await nativeBlocked(p)}
   await b.evaluate(x=>{for(const k of ["k1","k2"])$("."+k,x).value="2,5";upd()});
  }
  await copy(p,"o3");c=await get(3);checkCount(c,2);assert(c.includes("бифуркация"));assert.equal(c.includes("киссинг"),learned);if(!baseline){assert(c.includes("гайд-экстензор"));assert(c.includes("контроль ФРК/МРК после стента"))}
  console.log("PASS",personal?"personal":"common",learned?"ON":"OFF","completed group and physical implant counted");
  let n=3;
  // Hide selected OM3 and preserve selected route; invalid stent must not contribute.
  await p.evaluate(()=>{setTab("in");row("vtk3").classList.add("hid");upd()});assert.equal(await b.locator(".bm").inputValue(),"ov-vtk3");await nativeBlocked(p);
  await p.evaluate(uid=>OwnText.remove(uid),uid);await copy(p,"o1");c=await get(++n);
  if(baseline){checkCount(c,2);assert(groupTags(c).includes("бифуркация"));console.log("REPRO",personal?"personal":"common","hidden branch still counts invalid stent",JSON.stringify(groupTags(c)))}
  else{checkCount(c,1);assert(c.includes("стент: ПКА"));assert.deepEqual(groupTags(c),[]);assert(!c.some(x=>x.startsWith("стент: ОВ")||x.startsWith("стент: ВТК")));assert(!c.includes("гайд-экстензор"));assert(!c.includes("контроль ФРК/МРК после стента"));console.log("PASS",personal?"personal":"common",learned?"ON":"OFF","unavailable route excludes only affected group/member")}
  if(baseline)return;
  // Restore exact route and completed stent, verify both native/ordinary export.
  await p.evaluate(()=>{setTab("in");row("vtk3").classList.remove("hid");upd()});await copy(p,"o3");c=await get(++n);checkCount(c,2);assert(c.includes("бифуркация"));assert.equal(c.includes("киссинг"),learned);
  await p.evaluate(()=>setTab("out"));assert.equal(await btn(p,"o2").isDisabled(),false);const pci=await copy(p,"o2");assert.match(pci,/имплантирован/);
  if(!personal&&!learned){
   // An independent valid bifurcation must survive omission of the invalid one.
   await p.evaluate(()=>{setTab("in");localStorage.setItem("kag.quickKissing.v1",JSON.stringify({base:false,votes:[]}))});
   const other=await ordinary(p,"pm",["pm","dv"],null,"3,0 × 28");
   await other.locator("label:has(>.ebf)").click();
   assert.equal(await p.locator(".bifb").count(),2);assert.equal(await other.locator(".ebf").isChecked(),true);
   await p.evaluate(()=>{row("vtk3").classList.add("hid");upd()});await nativeBlocked(p);
   await p.evaluate(t=>{const f=OwnText.fragments("o1").find(x=>x.key==="artery:pka");OwnText.add("o1",f.from+GEN.o1.slice(f.from,f.to).indexOf(" "),t)},marker);
   assert((await copy(p,"o1")).includes(marker));c=await get(++n);checkCount(c,2);
   assert(c.includes("стент: ПКА")&&c.includes("стент: ПМЖВ"));assert(groupTags(c).some(x=>x.includes("ПМЖВ")));assert(!groupTags(c).some(x=>x.includes("ОВ")));
   assert(!c.includes("гайд-экстензор")&&!c.includes("контроль ФРК/МРК после стента"));
   console.log("PASS common valid independent group and ordinary stent preserved alongside invalid group");
  }
  assert.deepEqual(errors,[]);assert(!unexpected.includes("script.google.com"));
  console.log("PASS",personal?"personal":"common",learned?"ON":"OFF","restored route and actual PCI native clipboard, structured-only synthetic payloads");
 }finally{await ctx.close()}
}
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});try{for(const personal of baseline?[false]:[false,true])for(const learned of baseline?[true]:[false,true])await scenario(browser,personal,learned)}finally{await browser.close();fs.rmSync(path.dirname(tmp),{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exit(1)});
