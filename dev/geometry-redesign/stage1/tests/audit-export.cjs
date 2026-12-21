const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const { BUILD_PATH, root } = require("../build.cjs");

const modes = [["dual","Два протокола","o3"],["one","Один протокол","o2"],["pci","Только ЧКВ","o2"]];
const ids = ["o1","o2","o3","o4","o5","o6"];
let browser,fixture,directory;
function replaceOnce(source,pattern,replacement){
 assert.equal(source.split(pattern).length,2,"Fixture hook must occur once");
 return source.replace(pattern,()=>replacement);
}
test.before(async()=>{
 const baseline=fs.readFileSync(process.env.KAG_AUDIT_BUILD || path.join(root,BUILD_PATH),"utf8");
 let html=replaceOnce(baseline,
  'if(KAG_TOUR_DEMO||KAG_PREVIEW_BUILD||!CNT_URL||location.protocol!=="file:")return;',
  'if(KAG_TOUR_DEMO||!CNT_URL||location.protocol!=="file:")return;');
 html=replaceOnce(html,'let personalPassword="";',
  'let personalPassword=""; window.enableMockPersonalStats=()=>{unl=true;personalPassword="fixture-only"};');
 html=html.replace(/const (CNT_URL|PERSONAL_URL)="[^"]+";/g,
  (_,key)=>'const '+key+'="https://kag-fixture.invalid/'+key+'";');
 assert.ok(html.includes('https://kag-fixture.invalid/CNT_URL')&&html.includes('https://kag-fixture.invalid/PERSONAL_URL'));
 directory=fs.mkdtempSync(path.join(os.tmpdir(),"kag-export-"));
 fixture=path.join(directory,"test.html");
 const helpers=fs.readFileSync(path.join(__dirname,"fixture.js"),"utf8");
 fs.writeFileSync(fixture,html+"\n<script>"+helpers+"</script>");
 browser=await chromium.launch();
});
test.after(async()=>{
 await browser?.close();
 if(directory)fs.rmSync(directory,{recursive:true,force:true});
});

async function start(page,mode,channel){
 await page.route(/^https?:/,route=>route.abort());
 await page.addInitScript(()=>{
  window.exportCalls={clipboard:[],reports:[],openings:0};
  window.holdReport=false;
  window.releaseReport=null;
  Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>window.exportCalls.clipboard.push(text)}});
  document.execCommand=(command)=>{
   if(command==="copy")window.exportCalls.clipboard.push(document.activeElement?.value??"");
   return true;
  };
  window.fetch=(url,options)=>{
   if(!String(url).startsWith("https://kag-fixture.invalid/")){
    return Promise.reject(Error("External requests are blocked by the test fixture"));
   }
   const data=JSON.parse(options.body),channel=String(url).endsWith("/PERSONAL_URL")?"personal":"common";
   if(!data.c){window.exportCalls.openings++;return Promise.resolve(new Response('{"ok":true}'))}
   window.exportCalls.reports.push({channel,categories:data.c});
   const ok=()=>new Response('{"ok":true}');
   if(window.holdReport){
    window.holdReport=false;
    return new Promise(resolve=>{window.releaseReport=()=>resolve(ok())});
   }
   return Promise.resolve(ok());
  };
 });
 await page.goto(pathToFileURL(fixture).href);
 await page.waitForFunction(()=>window.__stage1AuditTest);
 await page.evaluate(({channel})=>{
  localStorage.removeItem("kagCntAdminOff");
  if(channel==="personal")window.enableMockPersonalStats();
  window.__stage1AuditTest.seed({occlusion:["pka",2],entries:[["pka","2"]]});
 },{channel});
 if(mode!=="dual"){
  await page.locator("#km-toggle").click();
  await page.locator('[data-kmode="'+mode+'"]').click();
 }
 const c=page.locator('.srow[data-k="pka"] .ent');
 await c.getByText("переход",{exact:true}).click();
 await c.locator(".exb").selectOption("zbv");
 return c;
}
const calls=page=>page.evaluate(()=>window.exportCalls);
const settle=page=>page.evaluate(()=>window.__stage1AuditTest.afterFrames());
async function mouseClick(page,locator){
 await locator.scrollIntoViewIfNeeded();
 const box=await locator.boundingBox();
 assert.ok(box);
 await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
}
async function forceHandler(locator){
 await locator.evaluate(element=>{
  const disabled=element.disabled;
  element.disabled=false;
  element.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}));
  element.disabled=disabled;
 });
}

for(const [mode,label,target] of modes)for(const channel of ["common","personal"]){
 test(mode+" / "+channel+": actual copies, reconciliation and Undo",async()=>{
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  try{
   const c=await start(page,mode,channel);
   const buttonFor=id=>page.locator('.btn[data-c="'+id+'"]');
   await page.locator("#dom").selectOption("л");
   assert.equal(await c.locator(".rca-route-notice").isVisible(),true);
   for(const id of ids){
    const button=buttonFor(id),allowed=id==="o1"&&mode==="dual";
    assert.equal(await button.isDisabled(),!allowed,id);
    if(await button.isVisible())await mouseClick(page,button);
    if(!allowed)await forceHandler(button);
   }
   await settle(page);
   assert.equal((await calls(page)).clipboard.length,mode==="dual"?1:0);
   assert.deepEqual((await calls(page)).reports,[]);

   await c.locator("[data-rca-route-clear]").click();
   assert.equal(await buttonFor(target).isDisabled(),false);
   await mouseClick(page,buttonFor(target));
   await page.waitForFunction(()=>window.exportCalls.reports.length===1);
   assert.equal((await calls(page)).clipboard.length,mode==="dual"?2:1);
   assert.equal((await calls(page)).reports[0].channel,channel);
   assert.ok((await calls(page)).reports[0].categories.includes("Режим: "+label));

   await page.locator("#undo").click();
   assert.equal(await c.locator(".rca-route-notice").isVisible(),true);
   assert.equal(await buttonFor(target).isDisabled(),true);
   await forceHandler(buttonFor(target));
   await settle(page);
   assert.equal((await calls(page)).reports.length,1);
   assert.equal((await calls(page)).clipboard.length,mode==="dual"?2:1);

   await page.locator("#undo").click();
   assert.equal(await c.locator(".exb").inputValue(),"zbv");
   assert.equal(await c.locator(".rca-route-notice").isVisible(),false);
   assert.equal(await buttonFor(target).isDisabled(),false);
   await mouseClick(page,buttonFor(target));
   await page.waitForFunction(()=>window.exportCalls.reports.length===2);
   assert.equal((await calls(page)).clipboard.length,mode==="dual"?3:2);
   assert.ok((await calls(page)).reports.every(r=>r.channel===channel));
  }finally{await page.close()}
 });
}

for(const channel of ["common","personal"]){
 test("queued "+channel+" snapshot is stopped before fetch if the route becomes unresolved",async()=>{
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  try{
   const c=await start(page,"dual",channel);
   const button=page.locator('.btn[data-c="o3"]');
   await page.evaluate(()=>{window.holdReport=true});
   await mouseClick(page,button);
   await page.waitForFunction(()=>window.releaseReport!==null);
   await c.locator(".exb").selectOption("zmzhv");
   await mouseClick(page,button);
   assert.equal((await calls(page)).clipboard.length,2);
   assert.equal((await calls(page)).reports.length,1);
   await page.locator("#dom").selectOption("л");
   await page.evaluate(()=>window.releaseReport());
   await settle(page);
   assert.equal((await calls(page)).reports.length,1);
   await page.locator("#undo").click();
   await mouseClick(page,button);
   await page.waitForFunction(()=>window.exportCalls.reports.length===2);
   assert.ok((await calls(page)).reports.every(r=>r.channel===channel));
  }finally{await page.close()}
 });
}
