/* Mouse, keyboard and hit-testing via the built offline HTML, not native selectOption. */
const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const {BASE,KAG,QA_OUT,CHROMIUM="/tmp/chromium"}=process.env;
if(!BASE||!KAG||!QA_OUT)throw Error("Set BASE, KAG and QA_OUT");
fs.mkdirSync(QA_OUT,{recursive:true});
const editor=p=>p.locator("#kag-anomaly-editor"),list=p=>p.locator("#accpop"),field=(p,name)=>editor(p).locator(`select[name=${name}]`);
const toggle=p=>p.locator("#kag-anomaly-toggle"),row=(p,v)=>list(p).locator(`.aci[data-v="${v}"]`);
const snapshot=p=>p.evaluate(()=>({records:KAGAnatomy.snapshot(),revision:CASE_REV,history:HIST.length,outputs:Array.from({length:6},(_,i)=>document.getElementById("o"+(i+1)).value)}));
const errors=[],network=[];
async function fixture(browser,html,viewport={width:1366,height:768},zoom=1,theme="light"){
 const context=await browser.newContext({viewport,reducedMotion:"reduce"});
 const p=await context.newPage();p.setDefaultTimeout(4000);
 p.on("pageerror",e=>errors.push(String(e)));
 p.on("request",r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 await p.route(/^https?:/,r=>r.abort());
 await p.addInitScript(z=>{localStorage.setItem("kagZoom",String(z));},zoom);
 await p.goto(pathToFileURL(path.resolve(html)).href);
 await p.evaluate(theme=>{
  window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;
  RESET();delete document.querySelector("#cl").dataset.t;defCol();upd();
  document.documentElement.dataset.theme=theme;
 },theme);
 assert.equal(await p.evaluate(()=>window.ZM),zoom);
 return p;
}
async function open(p){
 // At phone widths the pre-existing sticky toolbar can occupy the trigger's
 // hit area. Enter opens the real popover there; all picker choices still use the mouse.
 if(p.viewportSize().width<500){await toggle(p).focus();await p.keyboard.press("Enter");}
 else await toggle(p).click();
 await editor(p).waitFor();
}
async function visibleList(p,k){
 const s=field(p,k);await s.click();
 await list(p).waitFor();
 const geo=await list(p).evaluate(x=>{
  const r=x.getBoundingClientRect();
  return {top:r.top,right:r.right,bottom:r.bottom,left:r.left,viewport:[document.documentElement.clientWidth,innerHeight],client:x.clientWidth,scroll:x.scrollWidth,topLayer:x.matches(":popover-open"),nested:x.parentElement.id==="kag-anomaly-editor"};
 });
 assert(geo.topLayer&&geo.nested,`${k}: drop-down is not a nested top-layer popover`);
 assert(geo.top>=0&&geo.left>=0&&geo.right<=geo.viewport[0]+1&&geo.bottom<=geo.viewport[1]+1,`${k}: off screen ${JSON.stringify(geo)}`);
 assert(geo.scroll<=geo.client+1,`${k}: horizontal clipping ${JSON.stringify(geo)}`);
 assert.equal(await s.getAttribute("aria-expanded"),"true");
}
async function hit(p,v){
 const target=row(p,v);await target.scrollIntoViewIfNeeded();
 const b=await target.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
 const hit=await p.evaluate(({x,y,v})=>document.elementFromPoint(x,y)?.closest("#accpop .aci")?.dataset.v==v,{x,y,v});
 assert(hit,`option "${v}" obscured at (${x},${y})`);
 return {x,y};
}
async function pick(p,k,v){
 await visibleList(p,k);const {x,y}=await hit(p,v);
 await p.mouse.click(x,y);
 assert.equal(await field(p,k).inputValue(),v);assert.equal(await field(p,k).getAttribute("aria-expanded"),"false");
 assert.equal(await list(p).count(),0);assert(await editor(p).isVisible());
}
async function cancel(p){await editor(p).getByRole("button",{name:"Отмена",exact:true}).click();await editor(p).waitFor({state:"hidden"});assert.equal(await list(p).count(),0);}
async function save(p){await editor(p).locator("[type=submit]").click();await editor(p).waitFor({state:"hidden"});assert.equal(await list(p).count(),0);}
async function run(){
 const browser=await chromium.launch({executablePath:CHROMIUM,args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
  const base=await fixture(browser,BASE);
  const original=await snapshot(base);
  await open(base);await field(base,"artery").click();await list(base).waitFor();
  const repro=await row(base,"").evaluate(x=>{
   const r=x.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
   return {hitEditor:!!at?.closest("#kag-anomaly-editor"),hitRow:x.contains(at),label:at?.className,left:r.left,top:r.top};
  });
  assert(repro.hitEditor&&!repro.hitRow,JSON.stringify(repro));
  await base.screenshot({path:path.join(QA_OUT,"baseline-artery-obscured.png")});
  await base.keyboard.press("Escape");
  console.log("PASS exact base reproduces blocked artery choice under editor");

  let matrix=0;
  if(!process.env.SKIP_MATRIX)for(const [width,height] of [[1366,768],[768,520],[390,340]])for(const zoom of [1,1.1,1.25,1.5])for(const theme of ["light","dark"]){
   const p=await fixture(browser,KAG,{width,height},zoom,theme);await open(p);
   for(const name of ["origin","ostium","course"])assert(await field(p,name).isDisabled(),name);
   const disabled=await field(p,"origin").boundingBox();await p.mouse.click(disabled.x+disabled.width/2,disabled.y+disabled.height/2);
   assert.equal(await list(p).count(),0);
   await visibleList(p,"artery");
   for(const v of ["","tr","pm","ov","pka","single"])await hit(p,v);
   if(zoom===1.5&&((width===1366&&theme==="light")||width===390))await p.screenshot({path:path.join(QA_OUT,`artery-${width}-${theme}.png`)});
   let q=await hit(p,"ov");await p.mouse.click(q.x,q.y);
   assert.equal(await field(p,"artery").inputValue(),"ov");
   await pick(p,"origin","right-sinus");await pick(p,"ostium","separate");await pick(p,"course","retroaortic");
   if(zoom===1.5&&width===390){await visibleList(p,"course");await p.screenshot({path:path.join(QA_OUT,`course-${width}-${theme}.png`)});await p.keyboard.press("Escape");}
   await cancel(p);assert.deepEqual(await snapshot(p),original);
   await p.context().close();matrix++;console.log("PASS",width,height,zoom,theme);
  }
  if(!process.env.SKIP_MATRIX)console.log(`PASS ${matrix}/24 screen × app scale × theme configurations, all four selectors via real mouse`);

  const p=await fixture(browser,KAG);await open(p);
  assert.equal(await field(p,"artery").inputValue(),"");
  await field(p,"artery").focus();await p.keyboard.press("Space");
  await list(p).waitFor();await p.keyboard.press("ArrowDown");await p.keyboard.press("ArrowDown");await p.keyboard.press("Enter");
  assert.notEqual(await field(p,"artery").inputValue(),"");assert.equal(await list(p).count(),0);
  assert.equal(await p.evaluate(()=>document.activeElement.name),"artery");
  await field(p,"origin").focus();await p.keyboard.press("Alt+ArrowDown");await list(p).waitFor();
  await p.keyboard.press("Escape");assert(await editor(p).isVisible());assert.equal(await list(p).count(),0);
  assert.equal(await p.evaluate(()=>document.activeElement.name),"origin");
  await p.keyboard.press("Escape");await editor(p).waitFor({state:"hidden"});assert.deepEqual(await snapshot(p),original);
  await open(p);await visibleList(p,"artery");await p.keyboard.press("Tab");assert.equal(await list(p).count(),0);assert(await editor(p).isVisible());
  await visibleList(p,"artery");await p.mouse.click(10,innerSafe(await p.viewportSize()));await editor(p).waitFor({state:"hidden"});assert.equal(await list(p).count(),0);
  await open(p);await visibleList(p,"artery");await editor(p).evaluate(x=>x.hidePopover());assert.equal(await list(p).count(),0);
  assert.deepEqual(await snapshot(p),original);
  console.log("PASS keyboard selection/focus, Escape (list then editor), Tab, outside and programmatic close");

  await open(p);await pick(p,"artery","ov");await pick(p,"origin","right-sinus");await pick(p,"ostium","separate");
  await pick(p,"course","retroaortic");await save(p);
  for(const [k,v] of Object.entries({artery:"ov",origin:"right-sinus",ostium:"separate",course:"retroaortic"}))await field(base,k).selectOption(v);
  await save(base);assert.deepEqual(await snapshot(p),await snapshot(base));
  await p.locator("#undo").click();await base.locator("#undo").click();assert.deepEqual(await snapshot(p),await snapshot(base));
  assert.deepEqual((await snapshot(p)).records,[]);
  await open(p);await pick(p,"artery","single");assert(!await field(p,"ostium").isVisible());
  await pick(p,"origin","right-sinus");await editor(p).locator("[data-single-branch=tr]").click();
  assert(await editor(p).locator("[data-anomaly-add]").isDisabled());await pick(p,"course","prepulmonic");await save(p);
  assert.equal((await snapshot(p)).records[0].artery,"single");
  await p.locator("#undo").click();
  await open(p);await pick(p,"artery","pka");await pick(p,"origin","ascending-aorta");
  await editor(p).locator("[name=heightMm]").fill("8,5");await pick(p,"ostium","separate");
  await editor(p).locator("[data-anomaly-add]").click();await pick(p,"artery","ov");await pick(p,"origin","right-sinus");await pick(p,"ostium","common");
  await editor(p).locator("[data-anomaly-edit='0']").click();assert.equal(await editor(p).locator("[name=heightMm]").inputValue(),"8,5");
  await pick(p,"origin","rare-ov");assert(await field(p,"ostium").isDisabled());
  assert.equal(await field(p,"ostium").inputValue(),"");assert(!await editor(p).locator("[name=heightMm]").isVisible());
  await cancel(p);
  console.log("PASS dependent values, rare/single artery, multiple drafts, save/undo, byte-identical six clinical output values");

  // Position changes and scrollable editor: an open list follows a visible select and closes if it scrolls out.
  const small=await fixture(browser,KAG,{width:460,height:260},1.5);await open(small);
  await pick(small,"artery","pka");await pick(small,"origin","ascending-aorta");await pick(small,"ostium","separate");
  for(const a of ["ov","tr","pm"]){await editor(small).locator("[data-anomaly-add]").click();await pick(small,"artery",a);await pick(small,"origin","right-sinus");}
  await editor(small).locator("[data-anomaly-edit='0']").click();await visibleList(small,"artery");
  assert(await editor(small).evaluate(x=>x.scrollHeight>x.clientHeight),"small variant must scroll");
  await editor(small).evaluate(x=>x.scrollTop=x.scrollHeight);
  await small.waitForFunction(()=>!document.querySelector("#accpop")||(()=>{
   const x=document.querySelector("#accpop").getBoundingClientRect();return x.top>=0&&x.bottom<=innerHeight+1;
  })());
  if(await list(small).count())await small.keyboard.press("Escape");
  await visibleList(small,"origin");await small.setViewportSize({width:490,height:290});
  await list(small).waitFor({state:"detached"});
  await cancel(small);
  console.log("PASS scrolling multi-record editor and closing on viewport resize");

  for(const s of [base,p]){
   for(const id of ["dom","acc"]){
    await s.locator("#"+id).click();await list(s).waitFor();
    assert.equal(await list(s).evaluate(x=>x.parentElement.tagName),"BODY");
    await s.keyboard.press("Escape");assert.equal(await list(s).count(),0);
   }
   await s.locator("#kag-access-toggle").click();
   const access=s.locator("#kag-access-editor");await access.waitFor();
   await access.locator("select[data-access-context]").first().click();await list(s).waitFor();
   assert(await list(s).evaluate(x=>x.parentElement.id==="kag-access-editor"&&x.matches(":popover-open")));
   await s.keyboard.press("Escape");await s.keyboard.press("Escape");
  }
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log("PASS ordinary access/dominance lists unchanged, existing KAG access top-layer picker preserved, zero JS errors or HTTP requests");
 }finally{await browser.close()}
}
const innerSafe=s=>s.height-10;
run().catch(e=>{console.error(e);process.exitCode=1;});
