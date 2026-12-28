const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),q=require("./matrix.cjs");
const {shown}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const file=path.resolve(process.env.KAG),dir=process.env.QA_OUT||"/tmp/kag05-visual";fs.mkdirSync(dir,{recursive:true});
async function layout(p,scope,label){
 for(const theme of ["light","dark"])for(const z of [1,1.1,1.25,1.5]){
  await p.evaluate(({theme,z})=>{document.documentElement.dataset.theme=theme;window.ZM=z;document.documentElement.style.setProperty("--zm",String(z));fit()},{theme,z});
  await scope.scrollIntoViewIfNeeded();
  const box=await scope.boundingBox();assert(box&&box.width>0&&box.height>0);
  const fields=scope.locator('input:is(.k1,.k2,.ki1,.ki2,[name=k1],[name=k2],[name=ki1],[name=ki2])');
  for(const field of await fields.all()){const r=await field.boundingBox();assert(r&&r.width>0&&r.x>=box.x-1&&r.x+r.width<=box.x+box.width+1,JSON.stringify({theme,z,box,r}))}
  await scope.screenshot({path:path.join(dir,label+"-"+theme+"-"+z+".png"),animations:"disabled"});
  console.log("PASS visual",label,theme,z);
 }
 await p.evaluate(()=>{window.ZM=1;document.documentElement.style.setProperty("--zm","1");fit()});
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 const p=await q.open(b,file);await p.emulateMedia({reducedMotion:"reduce"});await q.start(p,{k:"pm",side:"dv",inv:false,tech:"cul"});
 await q.F(p,"bpb").fill("20");await p.locator("#bfch .bpre2-add").click();await q.F(p,"bpb2").fill("275");await p.locator("#bfch .kiss-add").click();
 await layout(p,p.locator("#bfch .dil13"),"wizard");
 await q.finish(p);const c=p.locator(".bifb");await shown(p,c);await layout(p,c,"saved");
 await p.locator('.ent[data-bf-pick-role=main] .ez').fill("3528");await p.locator('.ent[data-bf-pick-role=main] .ez').press("Tab");assert.ok(await c.locator(".k1").evaluate(x=>x.classList.contains("kiss-source-stale")));await c.screenshot({path:dir+"/source-change.png",animations:"disabled"});
 await p.close();assert.deepEqual(q.errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
