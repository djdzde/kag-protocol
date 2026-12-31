const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),os=require("node:os"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const base=path.resolve(process.env.BASE),candidate=path.resolve(process.env.KAG),out=path.resolve(process.env.QA_OUT);
const types=["лучевой (табакерка)","лучевой (обычный)","лучевой (табакерка)","лучевой (обычный)","локтевой","локтевой","плечевой","плечевой","бедренный","бедренный"];
const right=new Set([0,1,4,6,8]),tag=i=>"доступ: "+types[i]+", "+(right.has(i)?"правый":"левый"),tags=new Set(types.map((_,i)=>tag(i)));
const password="qa-only",marker="PRIVATE_SYNTHETIC_15";
let h=2166136261;for(const c of password){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}
const ed=p=>p.locator("#kag-access-editor"),btn=(p,id)=>p.locator('[data-c='+id+']');
async function inputTab(p){await p.evaluate(()=>setTab("in"))}
async function primary(p,i){await inputTab(p);await p.locator("#acc").click();await p.locator('#accpop .aci[data-v="'+i+'"]').click()}
async function extra(p,i,edit=false){await inputTab(p);await p.locator("#kag-access-toggle").click();if(edit)await ed(p).locator("[data-kag-access-edit]").last().click();await ed(p).locator("[name=site]").click();await p.locator('#accpop .aci[data-v="'+i+'"]').click();await ed(p).locator("[name=size]").fill("7");await ed(p).locator('input[type=radio][value=sp]').check();await ed(p).locator("button[type=submit]").click();await ed(p).waitFor({state:"hidden"})}
async function pci(p){await inputTab(p);await p.evaluate(()=>{$("#stent").checked=true;row("pm").classList.remove("hid");$$(".v",row("pm"))[0].value="80";upd()});await p.locator('.row[data-k=pm] .pd[data-pd="0"]').click();const e=p.locator(".srow[data-k=pm] .ent").last();await e.locator(".ez").fill("3028");await e.locator(".ez").press("Tab")}
async function ev(p,site,exchange=false){await inputTab(p);const id=await p.evaluate(()=>{const e=EVADD("ac");upd();return e.id});await p.locator('#stline .mb.ev[data-seq="v-'+id+'"]').click();if(exchange)await p.locator('#evpop [data-nk=adx][data-nv=r]').click();await p.locator('#evpop select[data-nf="'+(exchange?"ara":"ada")+'"]').click();await p.locator('#accpop .aci[data-v="'+site+'"]').click();await p.locator('#evpop [data-nf="'+(exchange?"arf":"adf")+'"]').fill("8");await p.keyboard.press("Escape");return id}
async function paste(p){await p.evaluate(()=>{const t=document.createElement("textarea");t.id="qa-paste15";t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus()});await p.keyboard.press("Control+v");return p.evaluate(()=>{const t=$("#qa-paste15"),v=t.value;t.remove();return v})}
function mockHTML(file,personal){
 if(!personal)return file;const raw=fs.readFileSync(file,"utf8");assert(raw.includes("1bowf04"));const name=path.join(os.tmpdir(),"kag15-mock-"+process.pid+"-"+path.basename(file));fs.writeFileSync(name,raw.replaceAll("1bowf04",h.toString(36)));return name;
}
async function scenario(browser,file,personal,legacy){
 const expectedNew=file===candidate,loaded=mockHTML(file,personal),ctx=await browser.newContext({viewport:{width:1632,height:1100}}),p=await ctx.newPage(),errs=[],blocked=[],results=[];
 await ctx.addInitScript(({legacy})=>{
  window.__qaPosts=[];
  window.fetch=(url,opt={})=>{const u=String(url);if(opt.method==="POST"){let body;try{body=JSON.parse(opt.body)}catch(_){}if(body?.c)window.__qaPosts.push({route:("password"in body)?"personal":"common",body});return Promise.resolve({ok:true,json:async()=>({ok:true}),text:async()=>""})}
   return Promise.resolve({ok:true,json:async()=>u.endsWith("?a=cap")?(legacy?{snapshot:1}:{snapshot:1,caseMetrics:1,updateFailures:1}):{},text:async()=>""})};
  navigator.sendBeacon=()=>false;
 },{legacy});
 await p.route(/^https?:/,r=>{blocked.push(r.request().url());return r.abort()});p.on("pageerror",e=>errs.push(String(e)));p.on("dialog",d=>d.accept());console.log("START",path.basename(file),personal,legacy);await p.goto(pathToFileURL(loaded).href);const cdp=await ctx.newCDPSession(p);await cdp.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 await p.evaluate(()=>{window._ETR=0;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();upd()});
 if(personal)await p.evaluate(pw=>{$("#cntpw").value=pw;$("#cntpw").dispatchEvent(new Event("input",{bubbles:true}))},password);
 let session,rev=0,lastC;
 async function check(name,sites,{newCase=false,duplicate=false,copy=true}={}){
  const before=await p.evaluate(()=>__qaPosts.length),facts=await p.evaluate(()=>({c:STATC(),f:STATF(),texts:[1,2,3,4,5,6].map(i=>GEN["o"+i]),sites:ACL().map(a=>a.site)}));assert.deepEqual(facts.sites,sites,name);
  const want=expectedNew?[...new Set(sites.map(tag))].sort():[];assert.deepEqual(facts.c.filter(x=>tags.has(x)).sort(),want,name);
  if(!copy){results.push({name,sites,facts});return}
  await p.evaluate(()=>setTab("out"));const id=await p.evaluate(()=>on("st2")&&on("stent")?"o2":"o3");
  assert.equal(await btn(p,id).isDisabled(),false,name);const anticipated=await p.evaluate(id=>CNT_CAPTURE_COPY(id,true).c,id);const unchanged=!newCase&&JSON.stringify(anticipated)===JSON.stringify(lastC);await btn(p,id).click();await btn(p,id).filter({hasText:"Скопировано"}).waitFor();await p.waitForTimeout(300);
  if(duplicate)assert(unchanged,name);
  if(unchanged){assert.equal(await p.evaluate(()=>__qaPosts.length),before,name);if(!duplicate)results.push({name,sites,legacy:facts.c.filter(x=>!tags.has(x)),f:facts.f,texts:facts.texts,payload:anticipated.filter(x=>!tags.has(x)),sided:want});return}
  for(let i=0;i<30&&await p.evaluate(()=>__qaPosts.length)===before;i++)await p.waitForTimeout(100);
  const posts=await p.evaluate(()=>__qaPosts),last=posts.at(-1);assert.equal(posts.length,before+1,name);assert.equal(last.route,personal?"personal":"common");
  const {body}=last;assert.deepEqual(body.c.filter(x=>tags.has(x)),want,name);assert.equal(body.c.length,new Set(body.c).size,name);
  assert(!JSON.stringify(body).includes(marker));assert(!("text"in body)&&!("protocol"in body)&&!("patient"in body));assert.equal("syntaxScore"in body,!legacy);
  if(newCase){assert.notEqual(body.s,session);rev=0} else if(session)assert.equal(body.s,session);session=body.s;lastC=anticipated;assert(body.rev>rev,name+" monotone revision");if(newCase)assert.equal(body.rev,1,name);rev=body.rev;
  if(want.length)assert.deepEqual(body.c.slice(-want.length),want,name); // append-only order
  if(name==="primary-0"||name==="PCI replacement"||name==="reset")assert.equal(await paste(p),facts.texts[+id.slice(1)-1],name);
  results.push({name,sites,legacy:facts.c.filter(x=>!tags.has(x)),f:facts.f,texts:facts.texts,payload:body.c.filter(x=>!tags.has(x)),sided:want});console.log("STATE",name,personal,legacy,expectedNew);
 }
 try{
  if(legacy&&process.env.LEGACY_SHORT==="1"||!legacy&&process.env.CURRENT_SHORT==="1"){
   for(const i of [4,5,0]){await primary(p,i);await check("primary-"+i,[i]);}
   await extra(p,2);await check(legacy?"legacy both snuffbox":"combined both snuffbox",[0,2]);await check("same-copy",[0,2],{duplicate:true});
   if(!legacy){await pci(p);await ev(p,9);await check("combined PCI extra",[0,2,9]);await ev(p,9,true);await check("combined PCI exchange",[0,2,9]);}
   await inputTab(p);await p.evaluate(()=>RESET());await check("reset",await p.evaluate(()=>ACL().map(a=>a.site)),{newCase:true});
   assert.deepEqual(errs,[]);assert.deepEqual(blocked,[]);return results;
  }
  for(let i=0;i<10;i++){await primary(p,i);await check("primary-"+i,[i]);}
  await check("same-copy",[9],{duplicate:true});
  await extra(p,8);await check("bilateral-femoral",[9,8]);await extra(p,0);await check("mixed-snuffbox",[9,8,0]);await extra(p,2);await check("bilateral-snuffbox",[9,8,0,2]);await extra(p,1,true);await check("edit-additional",[9,8,0,1]);
  await inputTab(p);await p.locator("#kag-access-toggle").click();await ed(p).locator("[data-kag-access-remove]").last().click();await ed(p).locator('button[aria-label=Закрыть]').click();await check("delete-additional",[9,8,0]);await inputTab(p);await p.locator("#undo").click();await check("undo-additional",[9,8,0,1]);
  await pci(p);await check("PCI start",[9,8,0,1]);await ev(p,3);await check("PCI bilateral radial",[9,8,0,1,3]);await ev(p,3,true);await check("PCI replacement",[9,8,0,1,3]);
  await inputTab(p);await p.evaluate(()=>RESET());await check("reset",await p.evaluate(()=>ACL().map(a=>a.site)),{newCase:true});
  assert.deepEqual(errs,[]);assert.deepEqual(blocked,[]);return results;
 }finally{await ctx.close();if(personal)fs.unlinkSync(loaded)}
}
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 for(const [personal,legacy] of [[false,false],[true,false],[false,true],[true,true]]){
  const key=(personal?"personal":"common")+(legacy?"-legacy":"-current");if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(key))continue;const a=await scenario(b,base,personal,legacy),c=await scenario(b,candidate,personal,legacy);
  assert.deepEqual(c.map(({sided,...z})=>z),a.map(({sided,...z})=>z),key+" legacy categories and all 6 outputs");
  fs.writeFileSync(path.join(out,key+".json"),JSON.stringify({baseline:a,candidate:c},null,2));console.log("PASS",key,c.length,"states, exact old tags/order and all six protocol outputs, real copy, synthetic isolated payloads");
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
