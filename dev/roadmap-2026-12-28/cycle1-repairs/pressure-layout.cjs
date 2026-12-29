const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright");
const q=require("../05-kissing/matrix.cjs"),{ordinary}=require("../04-provisional/qa.cjs");
const {shown}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const base=path.resolve(process.env.BASE),candidate=path.resolve(process.env.KAG),out=path.resolve(process.env.QA_OUT);
fs.mkdirSync(out,{recursive:true});
const options={first:["16–18","18-20","12"],keys:[1,1.1,1.25,1.5],widths:[[1920,1080],[1366,768]],themes:["light","dark"]};
const values=["16-18","18-20","12"];
const F=q.F;
async function enter(e,value){await e.fill(value);await e.press("Tab")}
async function open(b,file){
 const p=await q.open(b,file);p.setDefaultTimeout(20000);
 await p.emulateMedia({reducedMotion:"reduce"});p._requests=[];
 p.on("request",r=>{if(/^https?:/.test(r.url()))p._requests.push(r.url())});
 return p;
}
async function ordinarySimple(p){
 const c=await ordinary(p,"pka",["pka"],null,"2,5 × 38");
 await enter(c.locator(".edb"),"30");
 for(const [name,value] of [["eq","16–18"],["epp","18-20"],["edp","12"]])await enter(c.locator("."+name),value);
 return c;
}
async function ordinaryFixture(p){
 const c=await ordinary(p,"pka",["pka"],null,"2,5 × 38");
 await c.locator(".pre2a").click();await enter(c.locator(".eb2"),"225");
 await c.locator(".pb2a").click();await enter(c.locator(".edb"),"30");await enter(c.locator(".edb2"),"275");
 for(const [i,name] of ["eq","eq2","epp","edp","edp2"].entries())await enter(c.locator("."+name),options.first[i%3]);
 return c;
}
async function wizard(p){
 await q.start(p,{k:"pm",side:"dv",inv:false,tech:"cul"});
 await p.locator("#bfch .bpre2-add").click();await enter(F(p,"bpb2"),"225");
 await p.locator("#bfch .kiss-add").click();
 await enter(F(p,"pb"),"35");
 await q.fillMany(p,[["bpq","16-18"],["bpq2","18-20"],["ki1p","12"],["ki2p","16-18"],["k1p","18-20"],["k2p","12"],["pp","16-18"]]);
 return p.locator("#bfch .card");
}
async function savedFixture(p){
 if(!await p.locator("#bfch .dil13").count())await wizard(p);
 await p.locator("#bfch .create11").click();
 await p.locator("#bfch").waitFor({state:"detached"});
 const c=p.locator(".bifb").last();await shown(p,c);return c;
}
async function bapFixtures(p){
 const c=await ordinary(p,"ov",["ov","vtk"],null,"2,5 × 18");
 await c.locator(".dxin").click();
 await p.locator("#emenu [data-m=ba]").click();
 return c;
}
async function bapKiss(p,c){
 await c.locator(".kiss-toggle").click();await c.locator(".kiss-pair").selectOption("ov");
 for(const [i,name] of ["kb1","kb2","kp1","kp2"].entries())await enter(c.locator("."+name),["25","20","16–18","18-20"][i]);
 return c;
}
async function repeat(p){
 const e=p.locator('.ent[data-bf-pick-role=main]').first(),id=await e.getAttribute("data-seq");
 await e.locator(".dxin").click();await p.locator('[data-m=br]').click();
 const c=p.locator('.bent[data-seq="'+id+'"]');
 await c.locator(".repeat-toggle").click();
 await enter(c.locator(".rdp"),"18–20");return c;
}
async function layout(p,{w,h,z,theme}){
 await p.setViewportSize({width:w,height:h});
 await p.evaluate(async({w,z,theme})=>{
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const d=document.documentElement;d.dataset.theme=theme;window.ZM=z;
  d.style.setProperty("--zm",String(z));d.style.setProperty("--pi",Math.max(16,Math.floor((w-1600*z)/2))+"px");
  fit();await document.fonts.ready;
 },{w,z,theme});assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue("--zm").trim()),String(z));
}
async function measure(scope,sel){
 const result=await scope.evaluate((root,{sel,values})=>{
  const rendered=e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&getComputedStyle(e).visibility==="visible";
  const coord=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]};
  const bounds=coord(root),width=Math.round((bounds[2]-bounds[0])*100)/100;
  const inside=(a,b)=>a[0]>=b[0]-1&&a[2]<=b[2]+1;
  const ov=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>1;
  const fields=[...root.querySelectorAll(sel)].filter(rendered).map(e=>{
   const style=getComputedStyle(e),u=e.parentElement;
   const unit=u.querySelector(":scope>i, :scope>span"); const inset=u.classList.contains("u");
   const eBound=coord(e),uBound=unit?coord(unit):null;
   const candidateRow=e.closest(".brw,.in,.kiss-row,.ball11,.repeat-fields");
   const row=candidateRow&&getComputedStyle(candidateRow).display!=="contents"?candidateRow:e.closest(".kiss-grid")||u;
   const rBound=coord(row);
   // Measure rendered text using the same browser font, letter spacing, and numeric variants.
   const probe=document.createElement("span");probe.style.cssText="position:absolute;visibility:hidden;white-space:pre";
   for(const k of ["fontFamily","fontSize","fontWeight","fontStyle","fontVariantNumeric","fontStretch","letterSpacing","fontFeatureSettings","fontKerning"])probe.style[k]=style[k];
   document.body.append(probe);
   const pWidth=v=>{probe.textContent=v;return probe.getBoundingClientRect().width};
   const cssWidth=e.offsetWidth,scale=(eBound[2]-eBound[0])/cssWidth;
   const max=Math.max(...values.map(pWidth))*scale/(probe.currentCSSZoom||1);probe.remove();
   const available=(e.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight))*scale;
   const start=eBound[0]+(parseFloat(style.borderLeftWidth)+parseFloat(style.paddingLeft))*scale;
   const end=style.textAlign==="center"?start+(available+max)/2:style.textAlign==="right"?start+available:start+max;
   return {id:e.name||e.className,value:e.value,width:cssWidth,font:style.fontSize,height:e.offsetHeight,text:Math.round(max*100)/100,available:Math.round(available*100)/100,
    fits:max<=available+.5,unit:unit?.textContent.trim()||null,unitOK:!unit||uBound[0]>=end-1&&inside(uBound,inset?eBound:rBound),
    within:inside(eBound,bounds)&&inside(eBound,rBound),neighborOverlap:[...row.querySelectorAll("input:not([type=checkbox]),select,button")].filter(x=>x!==e&&rendered(x)).some(x=>ov(eBound,coord(x)))};
  });
  const wizardUnits=[...root.querySelectorAll(".dil13 .title13>span:last-child")].filter(rendered)
   .map(e=>({label:e.textContent.trim(),within:inside(coord(e),bounds)}));
  const diameter=[...root.querySelectorAll(".er2 .u>input:is(.eb,.eb2,.edb,.edb2,.rdb,.ez),.bb4 input:not(.atm):not([type=checkbox]),.dil13 .ball11>input:nth-child(2),.kiss-body .kiss-value>input:not(.atm)")].filter(rendered).map(e=>[e.name||e.className,e.offsetWidth,e.offsetHeight,getComputedStyle(e).fontSize]);
  const diagram=[...root.querySelectorAll(".mini11 svg,.broken-mesh svg,.wmap svg")].filter(rendered).map(e=>[e.getBoundingClientRect().width,e.getBoundingClientRect().height].map(n=>Math.round(n*100)/100));
  const groupBounds=[...root.querySelectorAll(".bb4>.bc,.er2>.eg")].filter(rendered).map(coord);
  const groups=groupBounds.map((box,i)=>({within:inside(box,bounds),width:box[2]-box[0],overlaps:groupBounds.some((other,j)=>i!==j&&ov(box,other))}));
  const bb4=root.querySelector(".bb4"),stageBounds=bb4&&[...bb4.querySelectorAll(":scope>.bc")].filter(rendered).map(coord);
  const stagePad=bb4?parseFloat(getComputedStyle(bb4).paddingBottom)*(bb4.currentCSSZoom||1):0;
  const stageBlank=stageBounds?.length?coord(bb4)[3]-Math.max(...stageBounds.map(r=>r[3]))-stagePad:0;
  const {scrollWidth,clientWidth}=document.documentElement;
  return {width,fields,groups,diagram,wizardUnits,diameter,stageBlank,horizontalOverflow:scrollWidth-clientWidth};
 },{sel,values});
 assert(result.fields.length>0,sel);
 return result;
}
const plan=[
 [["ordinary-simple",ordinarySimple,".er2 input.atm",3]],
 [["ordinary",ordinaryFixture,".er2 input.atm",5]],
 [["wizard",wizard,".dil13 .ball11>input:last-child",7],
  ["saved",savedFixture,".bb4 input.atm",7],
  ["repeat",repeat,".repeat-fields input.atm",1]],
 [["bap",bapFixtures,".g-pre input.atm",1],["bap-kiss",bapKiss,".kiss-body input.atm",2]]
];
async function sweep(b,file,label){
 const result={},clinical={};for(const group of plan){
  if(process.env.MATCH&&!group.some(([kind])=>new RegExp(process.env.MATCH).test(kind)))continue;
  const p=await open(b,file);let c;
  try{
   for(const [kind,setup,sel,count] of group){
    await layout(p,{w:1920,h:1080,z:1,theme:"light"});
    c=await setup(p,c);await c.waitFor();
    if(process.env.MATCH&&!new RegExp(process.env.MATCH).test(kind))continue;
    for(const [w,h] of options.widths)for(const z of options.keys)for(const theme of options.themes){
     if(process.env.PROBE==="1"&&!(w===1366&&z===1.5&&theme==="light"))continue;
     await layout(p,{w,h,z,theme});
     const key=[kind,w,z,theme].join("-"),m=await measure(c,sel);
     assert.equal(m.fields.length,count,JSON.stringify({key,m}));
     if(kind==="wizard")assert.deepEqual(m.wizardUnits,[0,1,2].map(()=>({label:"атм",within:true})));
     result[key]=m;
     const bad=m.fields.filter(e=>!e.fits||!e.within||!e.unitOK||e.neighborOverlap);
     console.log(label,key,"fields",m.fields.length,"bad",bad.map(e=>e.id+":"+e.available+"/"+e.text).join(",")||"-", JSON.stringify(bad));
     if(process.env.PROBE==="1"||(!process.env.NO_SHOTS&&([1.25,1.5].includes(z))&&(theme==="light"||w===1366))){
      const box=(kind==="saved"&&w===1366&&z===1.5)?c.locator(".bb4"):c;
      await box.evaluate(e=>e.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"}));
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      await box.screenshot({path:path.join(out,label+"-"+key+".png"),animations:"disabled"});
     }
    }
    if(process.env.PROBE!=="1"&&["ordinary-simple","ordinary","saved","bap-kiss"].includes(kind)){
     await layout(p,{w:1920,h:1080,z:1,theme:"light"});
     const raw=await p.evaluate(()=>({...GEN}));await p.evaluate(()=>setTab("out"));
     const copy=await q.realCopy(p);assert.equal(copy,raw.o2,kind);
     clinical[kind]={raw,copy};console.log(label,"PASS actual PCI clipboard",kind);
     await p.evaluate(()=>setTab("in"));
    }
   }
   assert.deepEqual(p._requests,[],"offline browser requested HTTP");
  }finally{await p.close()}
 }
 fs.writeFileSync(path.join(out,label+"-geometry.json"),JSON.stringify(result,null,2));
 return {result,clinical};
}
async function clinical(b,file){
 const results=[];
 for(const [kind,setup] of [["ordinary",ordinaryFixture],["saved",savedFixture],["bap-kiss",async p=>bapKiss(p,await bapFixtures(p))]]){
  const p=await open(b,file);
  try{
   await setup(p);const raw=await p.evaluate(()=>({...GEN}));await p.evaluate(()=>setTab("out"));
   const copy=await q.realCopy(p);assert.equal(copy,raw.o2,kind);
   assert.deepEqual(p._requests,[]);results.push({kind,raw,copy});console.log("PASS actual PCI clipboard",kind);
  }finally{await p.close()}
 }
 return results;
}
async function implantDevice(b,file,label){
 const p=await open(b,file),results={};
 try{
  await p.evaluate(()=>{for(const k of ["pm","dv"]){row(k).classList.remove("hid");$$(".v",row(k))[0].value="80"}upd()});
  await p.locator('#stadd [data-addbf=pm]').click();
  const branch=p.locator('#bfch [data-bfch-s=dv]');
  if(await branch.isVisible())await branch.click();
  await p.locator('#bfch [data-bfch-i="0"]').click();
  await p.locator("#bfch [data-bfch-t=cul]").click();
  const add=p.locator("#bfch .woptions button").filter({hasText:"+ Новый стент"});
  if(await add.isVisible())await add.click();
  const wbody=p.locator("#bfch .wbody"),pressure=F(p,"pressure");
  await enter(pressure,"16–18");
  for(const [w,h] of options.widths)for(const z of options.keys)for(const theme of options.themes){
   await layout(p,{w,h,z,theme});
   const key=[w,z,theme].join("-"),m=await measure(wbody,'input[name="pressure"]');
   assert.equal(await pressure.locator("..").textContent(),"Давление, атм");
   for(const e of m.fields)assert(e.fits&&e.within&&!e.neighborOverlap);
   results[key]=m;console.log(label,"PASS wizard implantation",key);
   if(w===1366&&z===1.5)await wbody.screenshot({path:path.join(out,label+"-wizard-implant-"+key+".png"),animations:"disabled"});
  }
  assert.deepEqual(p._requests,[]);
  fs.writeFileSync(path.join(out,label+"-wizard-implant.json"),JSON.stringify(results,null,2));
  return results;
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
  if(process.env.ONLY==="implant"){
   const expected=await implantDevice(b,base,"before"),actual=await implantDevice(b,candidate,"after");
   assert.deepEqual(actual,expected,"unchanged fully visible wizard implantation pressure");
   console.log("PASS exact wizard implantation layout parity in",Object.keys(actual).length,"configurations");
  }else if(process.env.ONLY==="clinical"){
   const expected=await clinical(b,base),actual=await clinical(b,candidate);assert.deepEqual(actual,expected);
   console.log("PASS exact generated outputs and real clipboard vs parent in",actual.length,"pressure scenarios");
  }else{
   const beforeRun=await sweep(b,base,"before"),afterRun=await sweep(b,candidate,"after"),before=beforeRun.result,after=afterRun.result,bad=[];
   assert.deepEqual(afterRun.clinical,beforeRun.clinical,"exact generated texts and real clipboard vs parent");
   if(Object.keys(afterRun.clinical).length)console.log("PASS exact generated outputs and real clipboard vs parent in",Object.keys(afterRun.clinical).length,"pressure scenarios");
   for(const [key,a] of Object.entries(after)){
    const o=before[key];
    assert.deepEqual(a.diagram,o.diagram,"diagram geometry "+key);
    assert.deepEqual(a.diameter,o.diameter,"diameter and stent size controls "+key);
    assert.deepEqual(a.fields.map(({id,value,font,height})=>({id,value,font,height})),o.fields.map(({id,value,font,height})=>({id,value,font,height})),key+" values/fonts/heights");
    for(const [i,f] of a.fields.entries()){
     assert(f.width>=o.fields[i].width,key+" field narrowed "+f.id);
     if(!f.fits||!f.within||!f.unitOK||f.neighborOverlap)bad.push([key,f]);
    }
    if(!a.groups.every(x=>x.within&&!x.overlaps))bad.push([key,a.groups]);
    assert(a.horizontalOverflow<=Math.max(1,o.horizontalOverflow),key+" new horizontal overflow "+a.horizontalOverflow);
    assert(a.stageBlank<=14*parseFloat(key.split("-").at(-2))+2,key+" excessive blank space below stages "+a.stageBlank);
   }
   assert.deepEqual(bad,[]);assert.equal(Object.values(before).filter(x=>x.fields.some(e=>!e.fits)).length>0,true,"reproduce overflow");
   console.log("PASS",Object.keys(after).length,"actual card/wizard configurations, clipping/unit and no overlap; unchanged measured diameter and size inputs, diagram sizes and font/height");
  }
  assert.deepEqual(q.errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
