const fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const {add}=require("../../roadmap-2026-12-28/01-wires/qa.cjs");
const issues={js:[],http:[]};
async function browser(){return chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:["--no-sandbox","--disable-gpu","--disable-dev-shm-usage","--disable-background-networking"]})}
async function fixture(b,file,{zoom=1,theme="light",width=1366,height=768,motion="reduce"}={}){
 const c=await b.newContext({viewport:{width,height},reducedMotion:motion});
 const p=await c.newPage();
 p.setDefaultTimeout(Number(process.env.QA_TIMEOUT_MS)||7500);
 p.on("pageerror",e=>issues.js.push(String(e)));
 p.on("request",r=>{if(/^https?:/.test(r.url()))issues.http.push(r.url())});
 p.on("dialog",d=>d.accept());
 await p.route(/^https?:/,r=>r.abort());
 await p.addInitScript(z=>localStorage.setItem("kagZoom",String(z)),zoom);
 await p.goto(pathToFileURL(path.resolve(file)).href,{timeout:45000});
 await (await c.newCDPSession(p)).send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 await p.evaluate(theme=>{
  document.documentElement.dataset.theme=theme;window._ETR=1;window.HLON=0;
  Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;
  RESET();delete $("#cl").dataset.t;defCol();
  $("#stent").checked=true;$("#oks").checked=true;upd();
 },theme);
 return p;
}
async function lesion(p,{k="pm",oc=[0],ostium=false,terminal=false,type="a",old=null,rs=null}={}){
 await p.evaluate(({k,oc,ostium,terminal,type,old,rs})=>{
  const r=row(k);r.hidden=false;r.classList.remove("hid");
  $(".occ",r).checked=true;$(".ot",r).value=type;
  $$(".oc",r).forEach((f,i)=>f.checked=oc.includes(i));
  $(".oost",r).checked=!!ostium;
  if($(".oterm",r))$(".oterm",r).checked=!!terminal;
  if(old){$(".stn",r).checked=true;$$(".ss",r).forEach((f,i)=>f.checked=old.includes(i));}
  if(rs!=null){$(".rs",r).checked=true;$(".rv",r).value=String(rs)}
  $("#oks").checked=true;upd();
 },{k,oc,ostium,terminal,type,old,rs});
}
const sr=(p,k)=>p.locator('.srow[data-k="'+k+'"]');
async function bg(p,k,value,percent){
 await sr(p,k).locator(".bug").selectOption(value);
 if(percent==null)return;
 const e=sr(p,k).locator(".bp");await e.fill(String(percent));await e.press("Tab");
}
async function ta(p,k,grade,order){
 return p.evaluate(({k,grade,order})=>{
  const e=EVADD("ta",k);$(".evo",e.d).value=String(order);
  $(".tat",e.d).value=String(grade);upd();return e.id;
 },{k,grade,order});
}
async function implant(p,k,{to="",index,pairs=[]}={}){
 const e=await add(p,k,to||undefined);
 if(index!=null)await e.evaluate((d,i)=>{$(".es",d).value=String(i);upd()},index);
 if(pairs.length){
  await e.locator(".eb").fill(pairs[0][0]);await e.locator(".eq").fill(pairs[0][1]);await e.locator(".eq").press("Tab");
 }
 if(pairs.length>1){
  await e.locator(".pre2a").click();await e.locator(".eb2").fill(pairs[1][0]);
  await e.locator(".eq2").fill(pairs[1][1]);await e.locator(".eq2").press("Tab");
 }
 return e;
}
async function recan(p,k){
 await sr(p,k).locator("[data-addrecan]").click();
 const d=sr(p,k).locator(".ent.recan");
 await d.waitFor({state:"visible"});return d;
}
async function bap(p,k){
 const b=p.locator('[data-addbap="'+k+'"]').first();
 await b.evaluate(n=>n.click());
 const d=sr(p,k).locator(".ent.bap").last();
 await d.locator(".eb").fill("2,5");await d.locator(".eq").fill("12");await d.locator(".eq").press("Tab");
 return d;
}
const outputs=p=>p.evaluate(()=>[1,2,3,4,5,6].map(i=>$("#o"+i).value));
async function native(p,id,action="Copy"){
 const q=await p.context().newPage();
 try{
  await q.goto("data:text/html,<textarea aria-label='buffer'></textarea>");
  const t=q.getByRole("textbox");await t.fill("rpo-check");await t.selectText();await q.keyboard.press("Control+c");
  await p.bringToFront();await p.evaluate(()=>setTab("out"));
  const f=p.locator("#"+id);
  if(await f.isVisible()){await f.focus();await f.selectText()}
  else await p.evaluate(id=>{const e=$("[data-own-content="+id+"]"),r=document.createRange(),s=getSelection();e.focus();r.selectNodeContents(e);s.removeAllRanges();s.addRange(r)},id);
  await p.keyboard.press(action==="Cut"?"Control+x":"Control+c");
  await q.bringToFront();await t.fill("");await t.focus();await q.keyboard.press("Control+v");
  return await t.inputValue()
 }finally{await q.close();await p.bringToFront()}
}
module.exports={browser,fixture,lesion,sr,bg,ta,implant,recan,bap,outputs,native,issues};
