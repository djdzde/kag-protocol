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
async function scenario(browser,personal){
 const ctx=await browser.newContext({viewport:{width:1632,height:1100}}),p=await ctx.newPage(),posts=[],errors=[],unexpected=[];
 await p.route(/^https?:/,async route=>{const r=route.request(),u=new URL(r.url());if(u.hostname!=="qa.invalid"){unexpected.push(u.hostname);return route.abort()}if(r.method()==="POST"){const body=r.postDataJSON();if(body.c)posts.push({path:u.pathname,body})}
  return route.fulfill({headers:{"access-control-allow-origin":"*"},contentType:"application/json",body:JSON.stringify(u.searchParams.get("a")==="cap"?{caseMetrics:1,updateFailures:1}:{ok:true})})});
 p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",d=>d.accept());await p.goto(pathToFileURL(tmp).href);
 const cdp=await p.context().newCDPSession(p);await cdp.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 await p.evaluate(()=>{window._ETR=0;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();upd()});
 if(personal)await p.evaluate(pw=>{$("#cntpw").value=pw;$("#cntpw").dispatchEvent(new Event("input",{bubbles:true}))},password);
 try{
  await ordinary(p,"pm",["pm"],null,"3,0 × 28");await p.locator("label:has(>#ivus)").click();await p.locator('#stline .ivch[data-ivph=post][data-ivk=pm]').click();
  const field=p.locator("#iv-post-dia");await field.fill("3839");await field.press("Tab");await p.locator("#evpop [data-evx]").click();
  await copy(p,"o3");const pci=await copy(p,"o2");assert.match(pci,/диаметр 3,8–3,9 мм/);
  for(let i=0;i<30&&!posts.length;i++)await p.waitForTimeout(100);
  assert(posts.length>0);for(const {path,body} of posts){assert.equal(path,personal?"/personal":"/common");assert(!JSON.stringify(body).includes("3,8")&&!JSON.stringify(body).includes("3,9")&&!JSON.stringify(body).includes("диаметр"));assert(!JSON.stringify(body).includes(pci))}
  assert.deepEqual(errors,[]);assert(!unexpected.includes("script.google.com"));
  // Manual protocol lock: keep text, update generated value independently.
  const orig=await p.locator("#o2").inputValue();await p.locator("#o2").fill(orig+"\nQA ручная правка");
  assert.equal(await p.locator("#o2").getAttribute("data-d"),"1");await p.evaluate(()=>setTab("in"));
  await p.locator('#stline .ivch[data-ivph=post][data-ivk=pm]').click();await field.fill("3436");await field.press("Tab");
  // The accepted 02 baseline brings up the existing manual-text review;
  // choose the already-established preserve option before closing the IVUS card.
  if(await p.locator("#manual-text-review").isVisible()){assert.equal(await p.locator("#kag-large-modal-shade").count(),0);await p.locator("#manual-text-keep").click()}
  await p.locator("#evpop [data-evx]").click();
  assert.match(await p.evaluate(()=>GEN.o2),/диаметр 3,4–3,6 мм/);assert.match(await p.locator("#o2").inputValue(),/диаметр 3,8–3,9 мм/);assert.match(await p.locator("#o2").inputValue(),/QA ручная правка/);
  console.log("PASS",personal?"personal":"common","actual native copy; request excludes diameter and patient/protocol text; manual lock preserved");
 }finally{await ctx.close()}
}
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});try{for(const personal of [false,true])await scenario(browser,personal)}finally{await browser.close();fs.rmSync(path.dirname(tmp),{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exit(1)});
