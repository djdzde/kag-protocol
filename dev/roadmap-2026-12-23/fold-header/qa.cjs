const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),{open,group,shown,realCopy,errors}=require("../batch4a/qa.cjs"),{oldState,cancel}=require("../wizard-rebuild/matrix.cjs");
const file=path.resolve(__dirname,"../../../test-builds/KAG_v4.38_wizard_header_offline.html"),out=path.join(__dirname,"evidence"),pause=p=>p.waitForTimeout(300);
async function foldState(c,v){assert.equal(await c.evaluate(e=>e.classList.contains("fold14")),v);assert.equal(await c.locator(".foldButton14").getAttribute("aria-expanded"),String(!v))}
async function background(p,c,side){const pos=await c.locator(".bhd").evaluate((h,side)=>{const r=h.getBoundingClientRect();let best=null;for(let y=r.top+4;y<r.bottom-4;y+=4)for(let x=r.left+4;x<r.right-4;x+=4)if(document.elementFromPoint(x,y)===h&&(!best||(side==="left"?x<best.x:x>best.x)))best={x,y};return best},side);assert.ok(pos,"empty header "+side);await p.mouse.click(pos.x,pos.y)}
(async()=>{let b=await chromium.launch({executablePath:"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});try{const p=await open(b,file);await p.emulateMedia({reducedMotion:"reduce"});const c=await group(p,{k:"tr",side:"ov",tech:"cul"});await shown(p,c);await c.evaluate(e=>e.scrollIntoView({block:"center"}));await pause(p);await foldState(c,false);const base=await oldState(p);
 const header=c.locator(".bhd");
 for(const theme of ["light","dark"]){
  await p.evaluate(t=>document.documentElement.dataset.theme=t,theme);await p.emulateMedia({reducedMotion:"no-preference"});await p.mouse.move(20,120);await pause(p);const normal=await header.evaluate(e=>getComputedStyle(e).backgroundColor);
  const border=await header.evaluate(e=>getComputedStyle(e).borderBottom);
  await header.screenshot({path:out+"/"+theme+"-normal.png"});
  const pos=await header.evaluate(h=>{const r=h.getBoundingClientRect();return{x:r.x+6,y:r.y+6}});await p.mouse.move(pos.x,pos.y);await pause(p);const hover=await header.evaluate(e=>getComputedStyle(e).backgroundColor);
  assert.notEqual(normal,hover);assert.equal(await header.evaluate(e=>getComputedStyle(e).cursor),"pointer");assert.equal(await header.evaluate(e=>getComputedStyle(e).borderBottom),border);
  if(theme==="light"){assert.equal(normal,"rgb(234, 240, 246)");assert.equal(hover,"rgb(220, 231, 241)")}
  await header.screenshot({path:out+"/"+theme+"-hover.png"});
  await background(p,c,"left");await pause(p);await foldState(c,true);
  await background(p,c,"right");await pause(p);await foldState(c,false);
  await c.locator(".bt0").click();await pause(p);await foldState(c,true);
  await c.locator(".foldButton14").click();await pause(p);await foldState(c,false);
  await c.locator(".foldButton14").focus();await p.keyboard.press("Enter");await pause(p);await foldState(c,true);
  await c.locator(".foldButton14").focus();await p.keyboard.press("Space");await pause(p);await foldState(c,false);
  // Diagram, select and Edit retain their own behavior (no fold).
  await c.locator(".mini11").click();await pause(p);await foldState(c,false);
  await c.locator(".bt").click();await p.keyboard.press("Escape");await foldState(c,false);
  await c.locator(".bf-edit").click();assert.ok(await p.locator("#bfch").count());await cancel(p);await foldState(c,false);
  assert.deepEqual(await oldState(p),base);
  console.log("PASS",theme,normal,hover,"empty left/right,title,arrow,keyboard,diagram,select,Edit");
 }
 assert.equal(await realCopy(p),base.output[1]);await c.locator(".kt-help").click();await pause(p);await foldState(c,false);
 // Close tour through existing UI; any displayed help must not fold the card.
 await p.keyboard.press("Escape");await p.evaluate(()=>{window.KT?.close?.()});
 assert.deepEqual(errors,[]);console.log("PASS actual copy, help independent, no HISTORY/clinical changes on fold");
 }finally{await b.close()}})().catch(e=>{console.error(e,errors);process.exit(1)});
