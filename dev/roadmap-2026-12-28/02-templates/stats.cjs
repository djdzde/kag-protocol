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
async function scenario(browser,personal,legacy=false){
 const ctx=await browser.newContext({viewport:{width:1632,height:1100}}),p=await ctx.newPage(),posts=[],errors=[],unexpected=[];
 await ctx.addInitScript(legacy=>{const fetch0=window.fetch;window.fetch=(url,opt)=>String(url).startsWith("https://qa.invalid/")&&String(url).endsWith("?a=cap")?Promise.resolve({ok:true,json:async()=>legacy?({snapshot:1}):({caseMetrics:1,updateFailures:1})}):fetch0(url,opt)},legacy);
 await p.route(/^https?:/,async route=>{const r=route.request(),u=new URL(r.url());if(u.hostname!=="qa.invalid"){unexpected.push(u.hostname);return route.abort()}if(r.method()==="POST"){const body=r.postDataJSON();if(body.c)posts.push({path:u.pathname,body})}
  return route.fulfill({headers:{"access-control-allow-origin":"*"},contentType:"application/json",body:JSON.stringify(u.searchParams.get("a")==="cap"?(legacy?{snapshot:1}:{caseMetrics:1,updateFailures:1}):{ok:true})})});
 p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",d=>d.accept());await p.goto(pathToFileURL(tmp).href);
 const cdp=await p.context().newCDPSession(p);await cdp.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 await p.evaluate(()=>{window._ETR=0;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();upd()});
 if(personal)await p.evaluate(pw=>{$("#cntpw").value=pw;$("#cntpw").dispatchEvent(new Event("input",{bubbles:true}))},password);
 const tag="Создан шаблон",key="kag.ownTemplates.v1",secret="QA_TEMPLATE_<&>_PRIVATE",name="QA_PRIVATE_NAME";
 const get=async n=>{for(let i=0;i<30&&posts.length<n;i++)await p.waitForTimeout(100);assert.equal(posts.length,n,JSON.stringify(posts));const {path,body}=posts.at(-1);assert.equal(path,personal?"/personal":"/common");assert(!JSON.stringify(body).includes(secret)&&!JSON.stringify(body).includes(name));assert(!("ownTemplates" in body));return body};
 const save=async(n,t,ok=true)=>{await p.evaluate(()=>setTab("out"));await p.locator("[data-own-add=o3]").click();const menu=p.locator(".own-template-menu");if(await menu.isVisible())await menu.getByRole("menuitem",{name:"+ Новый текст"}).click();const d=p.locator(".own-note-dialog");await d.locator("textarea").fill(t);await d.getByRole("button",{name:"Сохранить как шаблон",exact:true}).click();await d.locator(".own-template-name").fill(n);await d.getByRole("button",{name:"Сохранить шаблон",exact:true}).click();assert.equal((await d.locator(".own-template-msg").textContent())==="Шаблон сохранён.",ok);await d.getByRole("button",{name:"Отмена",exact:true}).click()};
 try{
  await ordinary(p,"pm",["pm"],null,"3,0 × 28");await copy(p,"o3");let c=await get(1);assert(!c.c.includes(tag));let session=c.s;
  await save(name,secret);assert.equal(posts.length,1);await copy(p,"o3");c=await get(2);assert.equal(c.s,session);assert(c.c.includes(tag),JSON.stringify(posts));assert(!c.c.includes("Свой текст"));assert.equal(c.c.filter(x=>x===tag).length,1);
  if(legacy){assert(!("syntaxScore" in c));console.log("PASS",personal?"personal":"common","generic category preserved on legacy capability");return}
  await save(name.toLowerCase(),secret,false);await save(name+"2",secret);await copy(p,"o3");assert.equal(posts.length,2);
  await p.evaluate(()=>RESET());await copy(p,"o3");c=await get(3);assert.notEqual(c.s,session);assert(!c.c.includes(tag));
  await p.locator("[data-own-add=o1]").click();await p.locator(".own-template-menu").getByRole("menuitem",{name,exact:true}).click();const field=p.locator("[data-own-content=o1]");await field.focus();await p.keyboard.press("ArrowRight");await p.keyboard.press("Enter");await copy(p,"o1");c=await get(4);assert(!c.c.includes(tag));assert(c.c.includes("Свой текст"));
  // Edit, rename, reorder, import and failed save aren't explicit successful new creation.
  await p.evaluate(({key,name,secret})=>{const a=OwnTemplates.read().items;OwnTemplates.save(name+" rename",secret,a[0].id);OwnTemplates.move(a[0].id,1);OwnTemplates.importFile({v:1,items:[{id:"import",name:"Imported",text:secret}]});const old=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===key)throw Error("quota");old.call(this,k,v)}},{key,name,secret});await save("Failure",secret,false);await copy(p,"o3");assert.equal(posts.length,4);
  assert.deepEqual(errors,[]);assert(!unexpected.includes("script.google.com"));console.log("PASS",personal?"personal":"common","successful new template tagged on confirmed session only, dedup, RESET, insert/edit/rename/reorder/import/failure ignored; no private content/name");
 }finally{await ctx.close()}
}
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});try{for(const personal of [false,true])for(const legacy of [false,true])await scenario(browser,personal,legacy)}finally{await browser.close();fs.rmSync(path.dirname(tmp),{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exit(1)});
