const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const { PNG } = require("pngjs");

const url = process.env.KAG_AUDIT_URL || "http://127.0.0.1:8766";
const speeds = [1, 1.2, 1.3, 1.5];
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser?.close(); });

async function run(spec, exercise, builds=["new"]) {
 for (const build of builds) {
  const page = await browser.newPage({ viewport: { width:1366, height:768 } });
  // Prevent fixture network access even if the embedded application's CSP changes.
  await page.route("**/*",route=>route.request().url().startsWith(url+"/")?route.continue():route.abort());
  try {
   await page.goto(url+"/"+build+"-fixture.html");
   await page.waitForFunction(()=>window.__stage1AuditTest);
   await page.evaluate(spec=>window.__stage1AuditTest.seed(spec),spec);
   await exercise(page,build);
  } finally { await page.close(); }
 }
}
const card=(p,k,i=0)=>p.locator('.srow[data-k="'+k+'"] .ent').nth(i);
const model=p=>p.evaluate(()=>window.__stage1AuditTest.snapshot());
const stable=s=>({outputs:s.outputs,statc:s.statc,statf:s.statf,count:s.count,bif:s.bif,miss:s.miss,warn:s.warn,ribbon:s.ribbon});
const readMetrics=p=>p.evaluate(async()=>{
 await window.__stage1AuditTest.afterFrames();
 return window.__stage1AuditTest.metrics();
});
const mesh=(c,name)=>c.locator(".stent-mini ."+name);
const opt=(loc)=>loc.evaluate(el=>[...el.options].filter(o=>!o.hidden&&!o.disabled&&o.value).map(o=>o.value));
function colorPresent(shot, rgb, tolerance=32) {
 const {data}=PNG.sync.read(shot);
 for(let i=0;i<data.length;i+=4)
  if(rgb.every((x,k)=>Math.abs(data[i+k]-x)<=tolerance))return true;
 return false;
}
async function dragBefore(page,source,target) {
 await target.scrollIntoViewIfNeeded();
 await source.scrollIntoViewIfNeeded();
 const a=await source.boundingBox(),b=await target.boundingBox();
 assert.ok(a&&b,"Both timeline blocks are visible");
 await page.mouse.move(a.x+a.width/2,a.y+a.height/2);
 await page.mouse.down();
 await page.mouse.move(a.x+a.width/2,a.y+a.height/2+6);
 await page.mouse.move(b.x+3,b.y+b.height/2,{steps:10});
 await page.mouse.up();
}
const chip=(p,id)=>p.locator('#stline .mb[data-seq="'+id+'"]');

test("RCA CTO: right → left → Undo without a silent branch substitution",async()=>{
 await run({occlusion:["pka",2],entries:[["pka","2"]]},async p=>{
  const c=card(p,"pka"),toggle=c.locator(".etx"),destination=c.locator(".exb"),dom=p.locator("#dom");
  const right=await dom.inputValue();
  await c.getByText("переход",{exact:true}).click();
  assert.equal(await toggle.isChecked(),true);
  assert.deepEqual(await opt(destination),["zbv","zmzhv"]);
  for(const k of ["zbv","zmzhv"]) {
   await destination.selectOption(k);
   const v=(await readMetrics(p))[0];
   assert.ok(v.visible);
   const y=Number(v.route.split(" ").at(-1));
   assert.ok(k==="zbv"?y<35:y>35);
  }
  await destination.selectOption("zbv");
  const before=stable(await model(p));
  assert.equal(before.count.length,1);
  assert.match(before.outputs.join(" "),/ЗБВ/);

  await dom.selectOption("л");
  assert.equal(await destination.inputValue(),"zbv","retain the original selection until reconciliation");
  assert.deepEqual(await opt(destination),[]);
  assert.equal(await toggle.isDisabled(),true);
  assert.equal(await toggle.isChecked(),true);
  assert.equal(await c.locator(".rca-route-notice").isVisible(),true);
  const pending=stable(await model(p));
  assert.equal(pending.count.length,0);
  assert.ok(!pending.statf.some(x=>x.startsWith("стент:")&&x.includes("ЗБВ")));
  assert.doesNotMatch(pending.outputs[1],/ЗБВ/);
  assert.equal((await readMetrics(p))[0].visible,false);
  assert.equal(await p.locator('[data-c="o2"]').isDisabled(),true);

  await p.locator("#undo").click();
  assert.equal(await dom.inputValue(),right);
  assert.equal(await destination.inputValue(),"zbv");
  assert.equal(await toggle.isChecked(),true);
  assert.equal(await c.locator(".rca-route-notice").isVisible(),false);
  assert.deepEqual(stable(await model(p)),before);
  await dom.selectOption("л");
  await c.locator("[data-rca-route-clear]").click();
  assert.equal(await toggle.isChecked(),false);
  assert.equal(await toggle.isDisabled(),true);
  assert.equal(await c.locator(".rca-route-notice").isVisible(),false);
  assert.equal((await model(p)).count.length,1);
  assert.equal((await readMetrics(p))[0].visible,true);
  await p.locator("#undo").click();
  assert.equal(await c.locator(".rca-route-notice").isVisible(),true);
 });
});

test("LAD П/С + Д: clicks preserve both ends, Russian text and statistics",async()=>{
 let baseline;
 await run({entries:[["pm","0"]]},async (p,build)=>{
  const c=card(p,"pm"),distal=c.locator(".es").nth(2),boundary=c.locator(".egb").first();
  await boundary.click();
  if(await c.locator(".es").first().isChecked())await c.locator("label:has(>.es)").first().click();
  assert.equal(await boundary.isChecked(),true);
  await c.locator("label:has(>.es)").nth(2).click();
  assert.equal(await c.locator(".egb").first().isChecked(),true);
  assert.equal(await distal.isChecked(),true);
  const metrics=(await readMetrics(p))[0];
  const s=stable(await model(p));
  if(build==="base"){baseline=s;return}
  assert.deepEqual(s,baseline);
  const svg=c.locator(".stent-mini svg");
  const stops=await svg.locator('path[stroke="#829caf"]').evaluateAll(paths=>paths.map(p=>Number(p.getAttribute("d").match(/^M([^\s]+)/)[1])));
  assert.ok(metrics.visible&&metrics.activeBox[0]<stops[0]);
  assert.ok(metrics.activeBox[0]+metrics.activeBox[2]>stops[1]);
  await p.locator("#undo").click();
  assert.equal(await distal.isChecked(),false);
  assert.equal(await c.locator(".egb").first().isChecked(),true);
 },["base","new"]);
});

for(const spec of [
 {name:"LAD ostial П + LAD П",entries:[["pm","o"],["pm","0"]]},
 {name:"LCx С → OM П + OM ostial П",entries:[["ov","1","vtk",0],["vtk","o"]]},
]) test(spec.name+": anchored contextual contour and overlap marker",async()=>{
 let baseline;
 const entries=spec.entries;
 await run({entries},async (p,build)=>{
  const s=stable(await model(p));
  if(build==="base"){baseline=s;return}
  assert.deepEqual(s,baseline);
  for(const zoom of speeds) {
   await p.evaluate(z=>window.__stage1AuditTest.setZoom(z),zoom);
   const [a,b]=await readMetrics(p);
   for(const [i,[k]] of entries.entries()){
    const c=card(p,k,i&&entries[0][0]===k?1:0);
    const mini=c.locator(".stent-mini");
    assert.equal(await mini.isVisible(),true);
    assert.equal(await mesh(c,"sm-active").count(),1);
    assert.equal(await mesh(c,"sm-ghost").count(),1);
    const contour=mesh(c,"sm-context-contour"),marker=mesh(c,"sm-overlap");
    assert.ok(await contour.evaluate(e=>e.getTotalLength()>0&&parseFloat(getComputedStyle(e).strokeWidth)>10.2));
    assert.ok(await marker.evaluate(e=>e.getTotalLength()>0&&getComputedStyle(e).strokeDasharray!=="none"));
    assert.deepEqual((i?b:a).labels.filter(x=>x.startsWith("×")),[]);
    assert.ok(colorPresent(await mini.screenshot({animations:"disabled"}),[120,150,173],20),"Context color in Chromium pixels");
   }
  }
 },["base","new"]);
});

for(const manual of [false,true]) test((manual?"Manual":"Automatic")+" dissection after a real ribbon drag and Undo",async()=>{
 let reference;
 await run({entries:[["pm","0|1"],["pm","1|2"]]},async (p,build)=>{
  const first=card(p,"pm"),second=card(p,"pm",1);
  const a=await first.getAttribute("data-seq"),b=await second.getAttribute("data-seq");
  await second.locator(".dxin").click();
  await p.locator('#emenu button[data-m="dx"]').click();
  const dx=p.locator('.dxc[data-ent="'+b+'"]'),location=dx.locator(".dxloc");
  const edge="edge:"+a+":dist:pm";
  assert.ok((await opt(location)).includes(edge));
  assert.match(await location.locator('option[value="auto"]').textContent(),/авто/);
  if(manual)await location.selectOption(edge);
  const before=stable(await model(p));
  await dragBefore(p,chip(p,b),chip(p,a));
  const order=await p.locator("#stline>.mb.one").evaluateAll(els=>els.map(e=>e.dataset.seq));
  assert.ok(order.indexOf(b)>=0&&order.indexOf(b)<order.indexOf(a),"Pointer drag reordered actual timeline");
  const moved=stable(await model(p));
  assert.ok(!(await opt(location)).includes(edge));
  assert.equal(await location.inputValue(),manual?"none":"auto");
  assert.equal(await dx.locator(".dxloc-warning").isVisible(),manual);
  await p.locator("#undo").click();
  assert.equal(await location.inputValue(),manual?edge:"auto");
  assert.deepEqual(stable(await model(p)),before);
  if(build==="base")reference={before,moved};else assert.deepEqual({before,moved},reference);
 },["base","new"]);
});
