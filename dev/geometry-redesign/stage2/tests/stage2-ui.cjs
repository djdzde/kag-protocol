const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const os=require("node:os");
const {pathToFileURL}=require("node:url");
const {chromium}=require("playwright");
const {readBase,root,BUILD_PATH}=require("../build.cjs");

const z=[1,1.2,1.3,1.5],base=readBase(),next=fs.readFileSync(path.join(root,BUILD_PATH),"utf8");
const fixture=fs.readFileSync(path.join(__dirname,"../../stage1/tests/fixture.js"),"utf8");
const fixtureSource=html=>html+"\n<script>"+fixture+"</script>";
let browser,dir;
test.before(async()=>{
 dir=fs.mkdtempSync(path.join(os.tmpdir(),"kag-stage2-"));
 fs.writeFileSync(path.join(dir,"base.html"),fixtureSource(base));
 fs.writeFileSync(path.join(dir,"new.html"),fixtureSource(next));
 browser=await chromium.launch();
});
test.after(async()=>{await browser?.close();if(dir)fs.rmSync(dir,{recursive:true,force:true})});
async function pageFor(rev="new"){
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 await page.route(/^https?:/,route=>route.abort());
 await page.goto(pathToFileURL(path.join(dir,rev+".html")).href);
 await page.waitForFunction(()=>window.__stage1AuditTest);
 return page;
}
const seed=(page,spec)=>page.evaluate(spec=>window.__stage1AuditTest.seed(spec),spec);
const zoom=(page,v)=>page.evaluate(v=>window.__stage1AuditTest.setZoom(v),v);
const stent=(page,k,i=0)=>page.locator('.srow[data-k="'+k+'"] .ent:not(.bap)').nth(i);
const saved=(page,k)=>page.locator('.bifb[data-src="'+k+'"]');
const output=page=>page.evaluate(()=>{
 const {outputs,statc,statf,count,bif,warn,miss,ribbon}=window.__stage1AuditTest.snapshot();
 return {outputs,statc,statf,count,bif,warn,miss,ribbon};
});
async function visibleSvg(svg,expected=null){
 assert.ok(await svg.isVisible());
 const g=await svg.evaluate(node=>{
  const r=node.getBoundingClientRect();
  const labels=[...node.querySelectorAll("text")].filter(t=>!t.closest(".sm-number"));
  const scale=node.getScreenCTM().a;
  return {width:r.width,height:r.height,labels:labels.map(t=>[t.textContent,+t.getAttribute("font-size")*scale]),
   active:node.querySelectorAll(".sm-active").length,
   inactive:node.querySelectorAll(".sm-ghost").length,
   paints:[...node.querySelectorAll(".sm-active > path:not(.sm-shared-contour)")].map(p=>p.getTotalLength())};
 });
 assert.ok(g.width>=100&&g.height>=43,g.width+" / "+g.height);
 assert.ok(g.labels.length>=2&&g.labels.every(([,height])=>height>=8),JSON.stringify(g.labels));
 if(expected!==null)assert.equal(g.active,expected);
 assert.ok(g.paints.length===0||g.paints.some(x=>x>14));
 return g;
}
async function savedSetup(page,k,bm,bs,tech,entries){
 await seed(page,{entries});
 return page.evaluate(({k,bm,bs,tech})=>{
  addBif(k,true);const b=[...document.querySelectorAll(".bifb[data-src="+k+"]")].at(-1);
  b.querySelector(".bm").value=bm;
  b.querySelector(".bs2").value=bs;
  b.querySelector(".bt").value=tech;
  upd();
  if(b.querySelector(".bt").value!==tech)return false;
  const host=TRM(bm)?TB(bm):bm;
  const cards=k=>[...document.querySelectorAll('.srow[data-k="'+k+'"] .ent:not(.bap)')];
  const main=cards(host)[0],side=cards(bs)[bs===host?1:0];
  if(!bfPickLink(b,"main",main)||tech!=="prov"&&!bfPickLink(b,"side",side))
   throw Error("Fixture could not link implants: "+[bm,bs,tech].join("/"));
  upd();return true;
 },{k,bm,bs,tech});
}
async function capture(what,locator){
 if(process.env.KAG_STAGE2_SHOTS){
  fs.mkdirSync(process.env.KAG_STAGE2_SHOTS,{recursive:true});
  await locator.screenshot({path:path.join(process.env.KAG_STAGE2_SHOTS,what+".jpg"),type:"jpeg",quality:65,animations:"disabled"});
 }
}
test("Technique selection renders every offered direction and technique at four zoom levels",async()=>{
 const p=await pageFor();let tiles=0;
 try{
  for(const [k,type] of [["tr"],["pka"],["pm"],["ov"],["ov","л"]]){
   await seed(p,{entries:[],dominance:type});
   for(const v of z){
    await zoom(p,v);
    await p.locator('#stadd [data-addbf="'+k+'"]').click();
    const modal=p.locator("#bfch");
    assert.ok(await modal.isVisible());
    // Add each built-in extra branch via its actual dialog control.
    for(let i=0;i<2&&await modal.locator("[data-bfch-add]").count();i++)
     await modal.locator("[data-bfch-add]").click();
    const branches=await modal.locator("[data-bfch-s]").evaluateAll(xs=>xs.map(x=>x.dataset.bfchS));
    for(const side of branches.length?branches:[null]){
     if(side)await modal.locator('[data-bfch-s="'+side+'"]').click();
     const dirs=await modal.locator("[data-bfch-i]").evaluateAll(xs=>xs.map(x=>x.dataset.bfchI));
     for(const inv of dirs){
      await modal.locator('[data-bfch-i="'+inv+'"]').click();
      const offered=modal.locator("button[data-bfch-t]");
      const techs=await offered.evaluateAll(xs=>xs.map(x=>x.dataset.bfchT));
      assert.ok(techs.includes("prov"));
      const shapes=await offered.locator("svg.stage2-scene").evaluateAll(xs=>xs.map(node=>{
       const b=node.getBoundingClientRect();
       return {tech:node.dataset.technique,w:b.width,h:b.height,implants:node.querySelectorAll(".sm-active").length,
        font:Math.min(...[...node.querySelectorAll("text:not(.sm-number text)")].map(t=>+t.getAttribute("font-size")*node.getScreenCTM().a)),
        scroll:node.closest(".bfc").getBoundingClientRect().width};
      }));
      assert.equal(shapes.length,techs.length);
      for(const s of shapes){
       assert.ok(s.w>=95&&s.h>=42&&s.font>=8,JSON.stringify({k,side,inv,v,...s}));
       assert.equal(s.implants,s.tech==="prov"?1:2);
      }
      tiles+=shapes.length;
     }
    }
    if(k==="tr"&&v===1.2)await capture("01-chooser-LM-120",modal.locator(".card"));
    await p.keyboard.press("Escape");
   }
  }
  console.log("Visible technique tiles inspected:",tiles);
 }finally{await p.close()}
});

test("Mixed saved technique renders blue participants, pale neighbor and distinct technique marks",async()=>{
 const b=await pageFor("base"),p=await pageFor();
 try{
  for(const tech of ["prov","tt","rtt","T","rT","cul","crush","dk"]){
   const entries=[["pm","1"],["dv","o"],["pm","2",null,0,"3015",false]];
   assert.equal(await savedSetup(b,"pm","pm","dv",tech,entries),true);
   assert.equal(await savedSetup(p,"pm","pm","dv",tech,entries),true);
   // Link an explicitly overlapping external stent without modifying the bifurcation membership.
   for(const page of [b,p]){
    await page.evaluate(()=>{
     const host=document.querySelector('.srow[data-k="pm"]');
     const e=[...host.querySelectorAll(".ent")].findLast(e=>!e.querySelector(".ebf").checked);
     if(!e)throw new Error("Missing external stent");
     e.querySelector(".ov").checked=true;upd();
    });
   }
   assert.deepEqual(await output(p),await output(b),"Clinical parity: "+tech);
   const mini=saved(p,"pm").locator(".mini11 svg.stage2-scene");
   for(const v of z){
    await zoom(p,v);
    const g=await visibleSvg(mini);
    assert.ok(g.active>=1,"Missing real participants: "+tech);
    assert.ok(g.inactive>=1,"Missing external context: "+tech);
    const mark=mini.locator("[data-tech-mark]");
    if(["T","rT"].includes(tech))assert.equal(await mark.getAttribute("data-tech-mark"),"tap");
    if(["crush","dk"].includes(tech))assert.equal(await mark.getAttribute("data-tech-mark"),"crush");
    if(tech==="cul")assert.ok(await mini.locator(".sm-shared-contour").count());
   }
   if(tech==="cul")await capture("02-mixed-culotte-150",saved(p,"pm"));
  }
 }finally{await p.close();await b.close()}
});


test("Saved ordinary and reversed bifurcation configurations retain their implant identities",async()=>{
 const p=await pageFor();let checked=0;
 try{
  for(const [k,bm,bs] of [["tr","tr-pm","ov"],["tr","tr-ov","pm"],["pka","pka-zbv","zmzhv"],["pka","pka-zmzhv","zbv"],["pm","pm-dv","pm"],["ov","ov-vtk","ov"]]){
   for(const tech of ["prov","tt","rtt","T","rT","cul","crush","dk"]){
    if(!await savedSetup(p,k,bm,bs,tech,[[k,k==="tr"?"o":"1"],[bs,bs===k?"2":"o"]]))continue;
    checked++;
    const svg=saved(p,k).locator(".mini11 svg.stage2-scene");
    for(const v of z){
     await zoom(p,v);
     await visibleSvg(svg,tech==="prov"?1:2);
     const ids=await svg.locator(".sm-number[data-bfgo]").evaluateAll(ns=>ns.map(n=>n.dataset.bfgo));
     assert.equal(new Set(ids).size,tech==="prov"?1:2);
    }
    if(["T","rT"].includes(tech)&&["tr","pka"].includes(k))
     assert.equal(await svg.locator("[data-tech-mark=tap]").count(),1);
   }
  }
  assert.ok(checked>=32,checked);
  console.log("Saved cross-technique configurations inspected:",checked);
 }finally{await p.close()}
});

test("Actual LM wizard and editor replace a template with the selected route and support Undo",async()=>{
 const p=await pageFor();
 try{
  await seed(p,{entries:[]});await zoom(p,1.3);
  await p.locator('#stadd [data-addbf="tr"]').click();
  await p.locator('#bfch [data-bfch-t="T"]').click();
  const modal=p.locator("#bfch"),map=modal.locator(".wmap svg.stage2-scene");
  await visibleSvg(map,2);
  const form=modal.locator(".wform");
  await form.locator('[name="size"]').fill("3015");
  const pathBefore=await map.locator('[data-mesh="main"] path').first().getAttribute("d");
  await form.locator('[name="end"]').selectOption("2");
  const pathAfter=await map.locator('[data-mesh="main"] path').first().getAttribute("d");
  assert.notEqual(pathBefore,pathAfter);
  await form.locator('[type="submit"]').click();
  await modal.locator('.wform [name="size"]').fill("2515");
  await modal.locator('.wform [type="submit"]').click();
  await visibleSvg(map,2);
  assert.ok(await map.locator('[data-phase="pre"]').count());
  await capture("03-wizard-LM-130",modal.locator(".card"));
  await modal.locator(".dil13 button.create11").click();
  assert.equal(await modal.count(),0);
  const mini=saved(p,"tr").locator(".mini11 svg.stage2-scene");
  await visibleSvg(mini,2);
  const before=await output(p);
  await saved(p,"tr").locator(".bf-edit").click();
  assert.ok(await modal.locator('button[data-bfch-t="T"] svg.stage2-scene [data-bfgo]').count()||
   await modal.locator('button[data-bfch-t="T"] svg.stage2-scene .sm-active').count()===2);
  await modal.locator('[data-bfch-t="T"]').click();
  // Preserve the actual linked implant in the editor and change the route's destination third.
  await modal.locator(".wiz-stent-line").first().click();
  await modal.locator('.wform [name="end"]').selectOption("0");
  await modal.locator('.wform [type="submit"]').click();
  await modal.locator(".wiz-stent-line").first().click();
  await modal.locator('.wform [type="submit"]').click();
  await modal.locator(".dil13 button.create11").click();
  assert.equal(await modal.count(),0);
  assert.notDeepEqual(await output(p),before);
  await p.locator("#undo").click();
  assert.deepEqual(await output(p),before);
  await visibleSvg(mini,2);
 }finally{await p.close()}
});

test("Ribbon drag renumbers the same bifurcation implants and Undo restores numbers",async()=>{
 const p=await pageFor();
 try{
  const entries=[["pm","1"],["dv","o"],["pm","2",null,0,"3015",false]];
  assert.equal(await savedSetup(p,"pm","pm","dv","cul",entries),true);
  const mini=saved(p,"pm").locator(".mini11 svg.stage2-scene");
  await visibleSvg(mini,2);
  const numbered=()=>mini.locator(".sm-number[data-bfgo]").evaluateAll(ns=>ns.map(n=>[n.dataset.bfgo,n.textContent]));
  const before=await numbered();
  const group=p.locator("#stline>.mb[data-bf]"),ordinary=p.locator("#stline>.mb.one").last();
  await group.scrollIntoViewIfNeeded();
  await ordinary.scrollIntoViewIfNeeded();
  const a=await ordinary.boundingBox(),b=await group.boundingBox();
  assert.ok(a&&b);
  await p.mouse.move(a.x+a.width/2,a.y+a.height/2);
  await p.mouse.down();
  await p.mouse.move(a.x+a.width/2,a.y+a.height/2+6);
  await p.mouse.move(b.x+3,b.y+b.height/2,{steps:10});
  await p.mouse.up();
  const after=await numbered();
  assert.deepEqual(after.map(x=>x[0]),before.map(x=>x[0]));
  assert.notDeepEqual(after,before);
  await p.locator("#undo").click();
  assert.deepEqual(await numbered(),before);
 }finally{await p.close()}
});

test("LM chooser anchors each stent number to its own mesh in both directions",async()=>{
 const p=await pageFor();
 try{
  await seed(p,{entries:[]});
  for(const v of z){
   await zoom(p,v);
   await p.locator('#stadd [data-addbf="tr"]').click();
   const modal=p.locator("#bfch");
   const directions=modal.locator("[data-bfch-i]");
   assert.equal(await directions.count(),2);
   const mainHeights=[];
   for(let dir=0;dir<2;dir++){
    await directions.nth(dir).click();
    const figures=await modal.locator("button[data-bfch-t] svg.stage2-scene").evaluateAll(nodes=>nodes.map(node=>{
     const stem=node.querySelector('[data-artery-axis="tr"]');
     const badges=[...node.querySelectorAll(".sm-number")].map(badge=>{
      const mesh=[...node.querySelectorAll(".sm-active")].find(p=>p.dataset.devices===badge.dataset.forDevice);
      const path=mesh.querySelector("path[stroke-width='10.2']");
      const end=path.getPointAtLength(path.getTotalLength());
      const leader=badge.querySelector(".sm-number-leader").getPointAtLength(0);
      const meshPattern=mesh.querySelector('rect[mask]').getAttribute('fill').slice(5,-1);
      const circle=badge.querySelector("circle");
      return {number:+badge.textContent,meshNumber:+mesh.dataset.number,role:mesh.dataset.mesh,
       x:+circle.getAttribute("cx"),y:+circle.getAttribute("cy"),tip:end.y,anchor:Math.hypot(end.x-leader.x,end.y-leader.y),
       ink:path.getAttribute('stroke'),fill:mesh.querySelector('path[stroke-width="8.5"]').getAttribute('stroke'),
       patternInk:node.querySelector('[id="'+meshPattern+'"]').firstElementChild.getAttribute('stroke'),
       sameInk:circle.getAttribute("fill")===path.getAttribute("stroke"),textSize:badge.querySelector("text").getBoundingClientRect().height};
     });
     return {tech:node.dataset.technique,stem:stem.getTotalLength(),badges};
    }));
    assert.equal(figures.length,8);
    for(const {tech,stem,badges} of figures){
     assert.ok(Math.abs(stem-174*.56/2)<.01,stem);
     assert.deepEqual(badges.map(b=>b.number),tech==="prov"?[1]:[1,2],tech);
     assert.equal(badges[0].role,["rT","rtt","crush","dk"].includes(tech)?"side":"main",tech);
     assert.ok(badges.every(b=>b.number===b.meshNumber&&b.anchor<.02&&b.sameInk&&b.textSize>=8),JSON.stringify({tech,v,dir,badges}));
     assert.deepEqual(badges.map(b=>[b.ink,b.patternInk,b.fill]),tech==="prov"?
      [["#145a98","#145a98","#d4e9fb"]]:[["#145a98","#145a98","#d4e9fb"],["#a64b00","#a64b00","#ffe0a6"]],tech);
     if(badges.length===2)assert.ok(Math.hypot(badges[0].x-badges[1].x,badges[0].y-badges[1].y)>=15,tech);
    }
    mainHeights.push(figures.find(f=>f.tech==="T").badges.find(b=>b.role==="main").tip);
    if(v===1)await capture("LM-blue-amber-"+(dir+1)+"-100",modal.locator(".card"));
   }
   assert.notEqual(...mainHeights);
   await p.keyboard.press("Escape");
  }
 }finally{await p.close()}
});

test("Ordinary LAD overlap uses the same compact LM axis as its bifurcation card",async()=>{
 const p=await pageFor(),ref=await pageFor("base");
 try{
  const entries=[["tr","o","pm",0],["ov","o"],["pm","1"]];
  const setup=page=>savedSetup(page,"tr","tr-pm","ov","cul",entries);
  assert.equal(await setup(p),true);
  assert.equal(await setup(ref),true);
  assert.deepEqual(await output(p),await output(ref));
  const card=stent(p,"pm"),before=stent(ref,"pm").locator(".stent-mini svg");
  const ordinary=card.locator(".stent-mini svg");
  const bif=saved(p,"tr").locator(".mini11 svg.stage2-scene");
  const axis=svg=>svg.locator('g>path[stroke="#aabfce"]').first().evaluate(path=>path.getTotalLength());
  for(const v of z){
   await zoom(p,v);
   assert.ok(await ordinary.isVisible());
   assert.equal(await ordinary.locator(".sm-active").count(),1);
   assert.ok(await ordinary.locator(".sm-ghost").count()>=1);
   assert.ok(Math.abs((await axis(ordinary))-(await axis(bif)))<.02);
   assert.ok(Math.abs((await axis(ordinary))*2-(await axis(before)))<.02);
   if(v===1)await capture("LM-ordinary-LAD-overlap-100",card);
  }
  assert.deepEqual(await output(p),await output(ref));
 }finally{await p.close();await ref.close()}
});

async function auditWizard(page,artery,tech){
 await page.locator('[data-addbf="'+artery+'"]:visible').first().click();
 const modal=page.locator("#bfch");
 await modal.locator('[data-bfch-t="'+tech+'"]').click();
 return modal;
}
const auditSubmit=modal=>modal.locator('.wform [type="submit"]').click();
const auditMesh=(map,role)=>map.locator('.sm-active[data-mesh="'+role+'"]');
const auditRoute=(map,role)=>auditMesh(map,role).locator('path[stroke-width="10.2"]:not(.sm-hit)').getAttribute("d");
async function auditMeshClick(page,mesh){
 const outline=mesh.locator('path[stroke-width="10.2"]:not(.sm-hit)');
 await outline.scrollIntoViewIfNeeded();
 const point=await outline.evaluate(path=>{
  const p=path.getPointAtLength(path.getTotalLength()*.88).matrixTransform(path.getScreenCTM());
  return {x:p.x,y:p.y};
 });
 await page.mouse.click(point.x,point.y);
}
async function auditBadgeClick(page,circle){
 await circle.scrollIntoViewIfNeeded();
 const point=await circle.evaluate(node=>{
  const p=new DOMPoint(node.cx.baseVal.value,node.cy.baseVal.value).matrixTransform(node.getScreenCTM());
  return {x:p.x,y:p.y};
 });
 await page.mouse.click(point.x,point.y);
}
test("Astra P1 hit targets follow the LM TAP mesh and badges at 120%",async()=>{
 const p=await pageFor();
 try{
  await seed(p,{entries:[]});await zoom(p,1.2);
  const modal=await auditWizard(p,"tr","T"),map=modal.locator(".wmap svg");
  await modal.locator('.wform [name="size"]').fill("3015");await auditSubmit(modal);
  await modal.locator('.wform [name="size"]').fill("2515");await auditSubmit(modal);
  await auditMeshClick(p,auditMesh(map,"main"));
  assert.equal(await modal.locator(".wmap").getAttribute("data-active"),"main");
  await auditBadgeClick(p,map.locator('.sm-number[data-mesh="side"] circle'));
  assert.equal(await modal.locator(".wmap").getAttribute("data-active"),"side");
  await auditSubmit(modal);
  await auditMeshClick(p,auditMesh(map,"side"));
  assert.equal(await modal.locator(".wmap").getAttribute("data-active"),"side");
  await auditSubmit(modal);
  await modal.locator(".dil13 button.create11").click();
  const savedSvg=saved(p,"tr").locator(".mini11 svg");
  const main=stent(p,"tr"),side=stent(p,"ov");
  await auditMeshClick(p,auditMesh(savedSvg,"main"));
  assert.match(await main.getAttribute("class"),/\bhl2\b/);
  assert.doesNotMatch(await side.getAttribute("class"),/\bhl2\b/);
  const sideId=await side.getAttribute("data-seq");
  await auditBadgeClick(p,savedSvg.locator('.sm-number[data-bfgo="'+sideId+'"] circle'));
  assert.match(await side.getAttribute("class"),/\bhl2\b/);
 }finally{await p.close()}
});

test("Astra P1 confirmed TAP draft is ostial immediately and culotte still crosses",async()=>{
 const p=await pageFor(),ref=await pageFor("base");
 try{
  async function pick(page,tech){
   await seed(page,{entries:[["pm","1"],["pm","1","dv",0]]});
   const modal=await auditWizard(page,"pm",tech);
   await modal.locator(".wiz-stent-line").first().click();
   await modal.locator(".wiz-stent-line").first().click();
   return {modal,map:modal.locator(".wmap svg")};
  }
  for(const tech of ["T","cul"]){
   const {modal,map}=await pick(p,tech);
   const baseline=await pick(ref,tech);
   if(tech==="T"){
    const unconfirmed=await auditRoute(map,"side");
    await modal.locator(".wiz-side-confirm .create11").click();
    await baseline.modal.locator(".wiz-side-confirm .create11").click();
    const confirmed=await auditRoute(map,"side");
    assert.notEqual(confirmed,unconfirmed);
    const ostium=await map.locator('[data-artery-axis="dv"]').evaluate(path=>path.getPointAtLength(0).x);
    await modal.locator(".steps11 button").nth(1).click();
    await modal.locator(".wiz-stent-line").first().click();
    assert.equal(await modal.locator(".wiz-side-confirm").count(),0);
    assert.equal(await auditRoute(map,"side"),confirmed);
    assert.ok(Math.abs(+confirmed.match(/^M([\d.]+)/)[1]-ostium)<.02);
   }else{
    const crossing=await auditRoute(map,"side");
    const ostium=await map.locator('[data-artery-axis="dv"]').evaluate(path=>path.getPointAtLength(0).x);
    assert.ok(+crossing.match(/^M([\d.]+)/)[1]<ostium);
   }
   const draft=await auditRoute(map,"side");
   await modal.locator(".dil13 button.create11").click();
   await baseline.modal.locator(".dil13 button.create11").click();
   assert.equal(await auditRoute(saved(p,"pm").locator(".mini11 svg"),"side"),draft);
   assert.deepEqual(await output(p),await output(ref));
   await p.locator("#undo").click();
   await ref.locator("#undo").click();
   assert.deepEqual(await output(p),await output(ref));
   assert.equal(await p.locator('.srow[data-k="pm"] .ent.inbif').count(),0);
  }
 }finally{await p.close();await ref.close()}
});

test("Astra P1 reverse TAP, reverse T, crush and DK drafts use saved protocol order",async()=>{
 const p=await pageFor(),ref=await pageFor("base");
 try{
  async function pick(page,tech){
   await seed(page,{entries:[["tr","o","pm",0],["ov","o"]]});
   const modal=await auditWizard(page,"tr",tech);
   await modal.locator(".wiz-stent-line").first().click();await auditSubmit(modal);
   await modal.locator(".wiz-stent-line").first().click();
   return modal;
  }
  const numbers=svg=>svg.locator(".sm-active").evaluateAll(gs=>Object.fromEntries(gs.map(g=>[g.dataset.mesh,+g.dataset.number])));
  for(const tech of ["rT","rtt","crush","dk"]){
   const modal=await pick(p,tech),baseline=await pick(ref,tech);
   const draft=await numbers(modal.locator(".wmap svg"));
   assert.deepEqual(draft,{main:2,side:1},tech);
   await modal.locator(".dil13 button.create11").click();
   await baseline.locator(".dil13 button.create11").click();
   assert.deepEqual(await numbers(saved(p,"tr").locator(".mini11 svg")),draft,tech);
   assert.deepEqual(await output(p),await output(ref),tech);
  }
 }finally{await p.close();await ref.close()}
});

test("Astra P1 culotte and adjacent ordinary LAD show the same short overlap marker",async()=>{
 const p=await pageFor(),ref=await pageFor("base");
 try{
  const entries=[["pm","1"],["dv","o"],["pm","2"]];
  for(const page of [p,ref])assert.equal(await savedSetup(page,"pm","pm","dv","cul",entries),true);
  assert.deepEqual(await output(p),await output(ref));
  const bif=saved(p,"pm").locator(".mini11 svg"),ordinary=stent(p,"pm",1).locator(".stent-mini svg");
  const marker=svg=>svg.locator(".sm-overlap").first().evaluate(path=>{
   const mid=path.getPointAtLength(path.getTotalLength()/4);
   return {span:path.getTotalLength()/2,x:mid.x};
  });
  const shapes=svg=>svg.locator(".sm-active,.sm-ghost").evaluateAll(gs=>gs.map(g=>[g.dataset.mesh,g.dataset.devices,g.querySelector('path[stroke-width="10.2"]').getAttribute("d")]));
  assert.ok(await bif.locator(".sm-overlap").count(),JSON.stringify(await shapes(bif)));
  assert.ok(await ordinary.locator(".sm-overlap").count(),JSON.stringify(await shapes(ordinary)));
  const a=await marker(bif),b=await marker(ordinary);
  assert.ok(a.span>0&&a.span<=4.05&&Math.abs(a.span-b.span)<.05,JSON.stringify({a,b}));

  const mainEnd=await auditMesh(bif,"main").locator('path[stroke-width="10.2"]:not(.sm-hit)').evaluate(path=>path.getPointAtLength(path.getTotalLength()).x);
  const externalStart=await bif.locator('.sm-ghost path[stroke-width="10.2"]:not(.sm-hit)').first().evaluate(path=>path.getPointAtLength(0).x);
  assert.ok(mainEnd<a.x&&a.x<externalStart,JSON.stringify({a,b,mainEnd,externalStart,bif:await shapes(bif),ordinary:await shapes(ordinary)}));
  const ordinaryEnd=await ordinary.locator('.sm-ghost path[stroke-width="10.2"]').first().evaluate(path=>path.getPointAtLength(path.getTotalLength()).x);
  const ordinaryStart=await ordinary.locator('.sm-active path[stroke-width="10.2"]').evaluate(path=>path.getPointAtLength(0).x);
  assert.ok(ordinaryEnd<b.x&&b.x<ordinaryStart,JSON.stringify({b,ordinaryStart,ordinaryEnd}));
 }finally{await p.close();await ref.close()}
});

test("Astra global wizard numbering follows protocol with preceding and trailing external implants",async()=>{
 const p=await pageFor();
 p.on("console",msg=>{if(msg.text().includes("Bifurcation numbering preview"))console.log(msg.text())});
 try{
  const badges=svg=>svg.locator(".sm-active").evaluateAll(gs=>Object.fromEntries(gs.map(g=>[
   g.dataset.mesh,{number:+g.dataset.number,id:g.dataset.devices,ink:g.querySelector('path[stroke-width="10.2"]').getAttribute("stroke")}
  ])));
  for(const [mainExisting,sideExisting,preceding,trailing] of [
   [true,true,1,false],[true,false,2,true],[false,true,1,false],[false,false,2,false]
  ]){
   const label=JSON.stringify({mainExisting,sideExisting,preceding,trailing});
   const entries=[...Array.from({length:preceding},()=>["pm","2",null,0,"2717",false]),
    ...(mainExisting?[["tr","o","pm",0,"3028",false]]:[]),
    ...(sideExisting?[["ov","o",null,0,"2519",false]]:[]),
    ...(trailing?[["pm","1",null,0,"3218",false]]:[])];
   await seed(p,{entries});
   const ordinals=await stent(p,"pm").locator(".enum").first().textContent();
   assert.equal(ordinals,"1",label);
   const mainId=mainExisting?await stent(p,"tr").getAttribute("data-seq"):null;
   const sideId=sideExisting?await stent(p,"ov").getAttribute("data-seq"):null;
   if(!mainExisting){
    // With no LM implant the row action is hidden. Enter through the same
    // delegated action to exercise creation of a new main implant.
    await p.locator('.srow[data-k="tr"] [data-addbf="tr"]').evaluate(button=>button.click());
   }else await p.locator('[data-addbf="tr"]:visible').first().click();
   const modal=p.locator("#bfch");
   await modal.locator('[data-bfch-t="rT"]').click();
   const map=modal.locator(".wmap svg");
   const before=await output(p);
   if(mainExisting)await modal.locator('.wiz-stent-line[data-seq="'+mainId+'"]').click();
   else await modal.locator('.wform [name="size"]').fill("3028");
   await auditSubmit(modal);
   if(sideExisting)await modal.locator('.wiz-stent-line[data-seq="'+sideId+'"]').click();
   else{await modal.locator('.wform [name="size"]').fill("2519");await auditSubmit(modal)}
   const draft=await badges(map);
   const offset=preceding+(trailing&&!mainExisting&&!sideExisting?1:0);
   assert.equal(draft.side.number,offset+1,label);
   assert.equal(draft.main.number,offset+2,label);
   assert.equal(draft.side.ink,"#145a98",label);
   assert.equal(draft.main.ink,"#a64b00",label);
   if(mainExisting)assert.equal(draft.main.id,mainId,label);
   if(sideExisting)assert.equal(draft.side.id,sideId,label);
   const {warn:afterWarnings,...after}=await output(p);
   const {warn:beforeWarnings,...prior}=before;
   assert.deepEqual(after,prior,label+" preview changed live protocol");
   await modal.locator(".dil13 button.create11").click();
   const actual=await badges(saved(p,"tr").locator(".mini11 svg"));
   for(const role of ["main","side"]){
    assert.equal(actual[role].number,draft[role].number,label);
    assert.equal(actual[role].ink,draft[role].ink,label);
    if(!draft[role].id.startsWith("plan-"))assert.equal(actual[role].id,draft[role].id,label);
   }
   const protocol=await p.locator("#o2").inputValue();
   const sidePos=protocol.indexOf("2,5 × 19"),mainPos=protocol.indexOf("3,0 × 28");
   assert.ok(sidePos>=0&&mainPos>sidePos,label+" saved protocol order");
  }
 }finally{await p.close()}
});
