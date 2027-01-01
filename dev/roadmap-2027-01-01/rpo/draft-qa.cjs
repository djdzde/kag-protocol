const a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {browser,fixture,lesion,sr,bg,ta,implant,outputs,native,issues}=require("./fixture.cjs");
const file=process.env.KAG,out=process.env.QA_OUT,tests=[];
const rendered=["2","3"].includes(process.env.RPO_STAGE),sources=process.env.RPO_STAGE==="3";
const test=(n,f,cfg)=>tests.push([n,f,cfg]),selected=(s,k,v)=>s.locator('[data-rpo-action="'+k+'"][data-value="'+v+'"]');
const segment=(s,i)=>s.locator('[data-rpo-segment="'+i+'"]'),link=(s,i)=>s.locator('[data-rpo-link="'+i+'"]');
const view=s=>s.locator(".rpo-panel"),toggle=s=>s.locator(".rpo-toggle");
const snapshot=p=>p.evaluate(()=>PostOcclusion.snapshot());
const sw=async (p,k)=>{
 const s=sr(p,k);await toggle(s).click();await view(s).waitFor();return s;
};
async function init(p,o){
 const k=o.k??"pm";
 await implant(p,k);
 await lesion(p,o);await bg(p,k,o.bg??"+",o.bg==="-"||o.bg==="t"?null:90);
 return sr(p,k);
}
async function field(e,v){await e.fill(v);await e.press("Tab")}
async function shot(s,n){if(out)await s.screenshot({path:path.join(out,n+".png")})}
async function geo(s,p,z){
 const dims=await s.evaluate((r)=>{
  const panel=$(".rpo-panel",r),sg=$(".sg",panel),v=$("[data-rpo-segment]",panel),old=$(".sg .v",row(r.dataset.k)),t=$(".rpo-toggle",r);
  const a=panel.getBoundingClientRect(),b=sg.getBoundingClientRect(),g=t.getBoundingClientRect(),vBox=v.getBoundingClientRect();
  const paint=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
  const rgb=color=>{paint.clearRect(0,0,1,1);paint.fillStyle=color.trim();paint.fillRect(0,0,1,1);return [...paint.getImageData(0,0,1,1).data].slice(0,3)};
  const root=getComputedStyle(v),pale=rgb(root.backgroundColor),fg=rgb(root.color),neutral=rgb(root.getPropertyValue("--soft")),severe=rgb(root.getPropertyValue("--hi"));
  const dist=(x,y)=>Math.hypot(...x.map((v,i)=>v-y[i])),luma=a=>a.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0),ls=[luma(pale),luma(fg)].sort((a,b)=>a-b);
  return {outer:a.width,right:a.right,inner:b.width,seg:vBox.width,old:old.getBoundingClientRect().width,client:document.documentElement.clientWidth,zoom:Number(getComputedStyle(document.documentElement).getPropertyValue("--zm")),inside:g.right>a.left,background:getComputedStyle(sg).backgroundColor,baseline:getComputedStyle(old.closest(".sg")).backgroundColor,mirrorRatio:dist(pale,neutral)/dist(severe,neutral),mirrorContrast:(ls[1]+.05)/(ls[0]+.05)}
 });
 a.equal(dims.zoom,z);a.equal(dims.seg,dims.old);a.equal(dims.background,dims.baseline);
 a(dims.mirrorRatio<.2,JSON.stringify(dims));a(dims.mirrorContrast>=4.5,JSON.stringify(dims));a(dims.right<=dims.client+2,JSON.stringify(dims));a(dims.inner<dims.outer,JSON.stringify(dims));a(dims.inside);
 await segment(s,2).scrollIntoViewIfNeeded();
 a(await segment(s,2).evaluate(e=>{const b=e.getBoundingClientRect();return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===e}));
 return dims;
}
for(const theme of ["light","dark"])for(const zoom of [1,1.1,1.25,1.5]){
 test("layout-"+theme+"-"+zoom,async p=>{
  const s=await init(p,{k:theme==="dark"?"pka":"pm",oc:[0]});
  a.equal(await view(s).isVisible(),false);const h0=(await s.boundingBox()).height;
  await toggle(s).focus();await toggle(s).press("Enter");await view(s).waitFor();
  a.equal(await toggle(s).getAttribute("aria-expanded"),"true");
  a.equal(await segment(s,0).getAttribute("readonly"),"");
  a.equal(await segment(s,0).inputValue(),"90");
  a(await segment(s,2).isEnabled());a(await link(s,0).isEnabled());
  const dims=await geo(s,p,zoom);
  a((await s.boundingBox()).height>h0);
  if(zoom===1)await shot(s,"rpo-success-"+theme);
  await toggle(s).click();a.equal(await toggle(s).getAttribute("aria-expanded"),"false");a.equal(await view(s).isVisible(),false);
  a.equal((await s.boundingBox()).height,h0);
  return dims;
 },{zoom,theme});
}
test("success-shared-mirror-and-boundaries",async p=>{
 const s=await init(p,{oc:[0,1]});const base=await outputs(p),num=await p.locator("#stline .mb").count();
 await toggle(s).click();
 for(let i=0;i<2;i++){a.equal(await segment(s,i).inputValue(),"90");a(await segment(s,i).evaluate(e=>e.readOnly));}
 a(await link(s,0).isDisabled());a(await link(s,1).isEnabled());
 a(await segment(s,2).isEnabled());a.equal(await segment(s,2).inputValue(),"");
 await field(segment(s,2),"60");await view(s).locator('label:has([data-rpo-link="1"])').click();
 const [d]=await snapshot(p);a.deepEqual(d.percent,["","","60"]);a.deepEqual(d.links,[false,true]);
 await bg(p,"pm","+",86);
 a.equal(await segment(s,0).inputValue(),"86");a.equal(await segment(s,1).inputValue(),"86");
 a.deepEqual((await snapshot(p))[0].percent,["","","60"]);
 await bg(p,"pm","+",90);
 if(rendered){
  const after=await outputs(p);a.match(after[1],/с участками стеноза до 60-90%/);
  a.deepEqual(after.filter((_,i)=>i!==1),base.filter((_,i)=>i!==1));
 }else a.deepEqual(await outputs(p),base);
 a.equal(await p.locator("#stline .mb").count(),num);
 a.equal(await view(s).locator(".row,.v,.lk,.stn,.occ").count(),0);
 await shot(s,"rpo-multi-segment");
});
test("failed-sources-no-hidden-90-or-events-and-micro",async p=>{
 const s=await init(p,{bg:"-"}),before=await outputs(p),ev=await p.locator("#stline .mb").count();
 await toggle(s).click();
 a.deepEqual(await s.locator("[data-rpo-action=source]").allTextContents(),["После ТА","После дилатации","Микрокатетер"]);
 a(await segment(s,1).isEnabled());a.equal(await segment(s,0).inputValue(),"");
 a(await s.locator("[data-rpo-occluded]").isDisabled());
 await shot(s,"rpo-failed-sources");
 await field(segment(s,1),"75");
 a.match(await s.locator(".rpo-status").textContent(),/Укажите этап визуализации/);
 a(await p.evaluate(()=>PostOcclusion.pending()));
 await selected(s,"source","ta").click();a.equal(await segment(s,1).inputValue(),"75");
 a(await link(s,0).isDisabled());a.equal(await s.locator("[data-rpo-occluded]").inputValue(),"");
 await field(s.locator("[data-rpo-occluded]"),"78");a(await link(s,0).isEnabled());
 a.equal((await snapshot(p))[0].source.ref,null);
 a(await selected(s,"source","micro").isDisabled());
 await s.locator(".rpo-draft [data-rpo-action=clear]").click();
 await selected(s,"source","micro").click();
 a.equal(await selected(s,"position","bg").getAttribute("aria-pressed"),"true");
 a.equal(await selected(s,"position","ta").isVisible(),false);
 await ta(p,"pm",2,3);
 a(await selected(s,"position","ta").isVisible());await selected(s,"position","ta").click();
 const withTa=await outputs(p);
 await field(segment(s,1),"75");
 a(await segment(s,0).isDisabled());a(await link(s,0).isDisabled());
 a(await link(s,1).isEnabled());
 a(await s.locator("[data-rpo-occluded]").isDisabled());
 a.equal((await snapshot(p))[0].source.position,"ta");
 if(sources){
  const after=await outputs(p);
  a.match(after[1],/TIMI II\. За зону окклюзии проведён микрокатетер, выполнено контрастирование дистального русла\. На ангиограмме ПМЖВ в средней трети стенозирована до 75%\./);
  a.deepEqual(after.filter((_,i)=>i!==1),withTa.filter((_,i)=>i!==1));
 }else a.deepEqual(await outputs(p),withTa);
 a.equal(await p.locator("#stline .mb").count(),ev+1);
 a.match(before[1],/антеградный кровоток не получен/);
 await shot(s,"rpo-microcatheter");
});
test("distal-and-terminal-no-rpo-cta",async p=>{
 const s=await init(p,{});
 for(const o of [{oc:[2]},{oc:[1,2]},{oc:[0,1,2]},{oc:[0],terminal:true},{oc:[0],type:"c"},{oc:[],type:"a"}]){
  await lesion(p,o);a.equal(await toggle(s).isVisible(),false,JSON.stringify(o));
  a.equal(await view(s).isVisible(),false,JSON.stringify(o));a.deepEqual(await snapshot(p),[]);
 }
 await lesion(p,{oc:[],ostium:true});a(await toggle(s).isVisible());
 await toggle(s).click();a.equal(await s.locator(".rpo-ostium").getAttribute("data-occluded"),"1");
 a.equal(await segment(s,0).inputValue(),"90");
});
for(const k of ["dv","vtk","zbv","zmzhv"]){
 test("branch-"+k,async p=>{
  const s=await init(p,{k,oc:[1]});await toggle(s).click();
  a(await segment(s,0).isDisabled());
  a.equal(await segment(s,1).inputValue(),"90");
  a(await segment(s,2).isEnabled());a(await link(s,0).isDisabled());
  await field(segment(s,2),"70");
  const [d]=await snapshot(p);a.equal(d.anchor.artery,k);a.equal(d.anchor.route.at(-1),k);
  a.deepEqual(d.percent,["","","70"]);a.equal(d.conflict,false);
 });
}
test("history-guard-and-no-clinical-reassignment",async p=>{
 const s=await init(p,{}),base=await outputs(p);await toggle(s).click();
 a.deepEqual(await outputs(p),base);
 a.equal(await native(p,"o2"),base[1]);
 await p.evaluate(()=>setTab("in"));
 await field(segment(s,1),"72");
 await toggle(s).click();a.equal(await view(s).isVisible(),false);
 await toggle(s).click();
 a.equal(await segment(s,1).inputValue(),"72");
 if(rendered){
  const after=await outputs(p);a.match(after[1],/в средней трети – до 72%/);
  a.deepEqual(after.filter((_,i)=>i!==1),base.filter((_,i)=>i!==1));
 }else a.deepEqual(await outputs(p),base);
 a.match(await p.evaluate(()=>ClinicalExport.reason("o2")),/Черновик|черновике/);
 a.equal(await p.evaluate(()=>ClinicalExport.reason("o1")),"");
 await p.evaluate(()=>setTab("out"));
 a(await p.locator('[data-c="o2"]').isDisabled());
 a.equal(await native(p,"o2"),"rpo-check");
 a.equal(await native(p,"o2","Cut"),"rpo-check");
 a.equal(await native(p,"o1"),base[0]);
 a.equal(await native(p,"o3"),base[2]);
 await p.evaluate(()=>{setTab("in");$("#st2").checked=true;upd()});
 a.match(await p.evaluate(()=>ClinicalExport.reason("o2")),/черновике/);
 await p.evaluate(()=>{$("#st2").checked=false;upd()});
 await lesion(p,{oc:[1,2]});
 a.equal(await toggle(s).isVisible(),false);
 a(await s.locator(".rpo-conflict").isVisible());
 a.equal((await snapshot(p))[0].conflict,true);
 await p.locator("#undo").click();
 a.equal((await snapshot(p))[0].conflict,false);
 a.equal(await segment(s,1).inputValue(),"72");
 await p.locator("#clear-pci").click();await p.locator("#clear-pci").click();
 a.deepEqual(await snapshot(p),[]);
 await p.locator("#undo").click();
 a.deepEqual((await snapshot(p))[0].percent,["","72",""]);
 await p.evaluate(()=>RESET());a.deepEqual(await snapshot(p),[]);
});
test("TTG4-no-hidden-BG-percent",async p=>{
 const s=await init(p,{bg:"t"});await toggle(s).click();
 a.equal(await segment(s,0).inputValue(),"");a(await link(s,0).isDisabled());a(await segment(s,1).isEnabled());
 a.match((await outputs(p))[1],/TTG 4/);
});
test("morphology-isolated-and-source-only-empty",async p=>{
 const s=await init(p,{bg:"-"}),before=await outputs(p);await toggle(s).click();
 await selected(s,"source","dilation").click();a.equal(await p.evaluate(()=>PostOcclusion.pending()),false);
 await selected(s,"details","more").click();
 const ane=view(s).locator('[data-rpo-action=finding][data-kind=ane]');
 a(await ane.nth(0).isDisabled());await ane.nth(1).click();
 a.deepEqual((await snapshot(p))[0].findings.ane,[false,true,false]);
 a(await p.evaluate(()=>PostOcclusion.pending()));a.deepEqual(await outputs(p),before);
 a.equal(await view(s).getByText(/Кальциноз|Фистула|^Норма$/).count(),0);
 await s.locator(".rpo-draft [data-rpo-action=clear]").click();a.deepEqual(await snapshot(p),[]);
});
test("manual-comparison-clipboard-cross-selection",async p=>{
 const s=await init(p,{});await toggle(s).click();await field(segment(s,1),"75");
 await p.evaluate(()=>setTab("out"));
 const v=p.locator("#o2");const text=await v.inputValue();
 a(await v.isVisible());
 await v.fill(text+"\\nСинтетическая ручная запись.");
 await v.press("Tab");
 a.equal(await native(p,"o2"),"rpo-check");
 await p.evaluate(()=>setTab("in"));
 const st=s.locator(".ent .ez").first();await st.fill("3528");await st.press("Tab");
 await p.evaluate(()=>setTab("out"));
 await p.locator("#manual-text-show").click();
 const edit=p.locator('#manual-text-compare [data-manual-text-field="o2"]');
 await edit.waitFor();
 for(const kind of ["old","new","cross"]){
  const q=await p.context().newPage();
  try{
   await q.goto("data:text/html,<textarea aria-label='buffer'></textarea>");
   const t=q.getByRole("textbox");await t.fill("rpo-cross-check");await t.selectText();await q.keyboard.press("Control+c");
   await p.bringToFront();
   await edit.evaluate((root,kind)=>{
    const a=$(".manual-text-old",root),b=$(".manual-text-new",root),r=document.createRange(),s=getSelection();s.removeAllRanges();
    if(kind==="cross"){r.setStart(a,0);r.setEnd(b,b.childNodes.length)}
    else r.selectNodeContents(kind==="old"?a:b);
    s.addRange(r);if(!s.toString())throw Error("no selected text");
   },kind);
   await p.keyboard.press("Control+c");
   await q.bringToFront();await t.fill("");await t.focus();await q.keyboard.press("Control+v");a.equal(await t.inputValue(),"rpo-cross-check");
  }finally{await q.close();await p.bringToFront()}
 }
});
test("motion-reuses-disclosure",async p=>{
 const s=await init(p,{});
 // Record the real Web Animations calls before either trusted click. A
 // post-click one-frame sample can miss a fully completed 200ms transition.
 await s.evaluate(e=>{e.rpoMotion=[];const original=e.animate;e.animate=function(k,o){e.rpoMotion.push({expanded:e.querySelector(".rpo-toggle").getAttribute("aria-expanded"),keyframes:k,options:o});return original.call(e,k,o)}});
 await toggle(s).click();await p.waitForTimeout(300);
 a.equal(await s.evaluate(e=>e.getAnimations().length),0);
 await toggle(s).click();await p.waitForTimeout(300);
 a.equal(await s.evaluate(e=>e.getAnimations().length),0);
 const motion=await s.evaluate(e=>e.rpoMotion),direction=x=>parseFloat(x.keyframes[1].height)-parseFloat(x.keyframes[0].height);
 a(motion.some(x=>x.expanded==="true"&&direction(x)>0&&x.options.duration===200));
 a(motion.some(x=>x.expanded==="false"&&direction(x)<0&&x.options.duration===200));
 return {motion};
},{motion:"no-preference"});
async function run(){
 const b=await browser(),results=[];
 if(out)fs.mkdirSync(out,{recursive:true});
 try{
  for(const [name,fn,cfg] of tests){
   if(process.env.MATCH&&!new RegExp(process.env.MATCH).test(name))continue;
   const p=await fixture(b,file,cfg);
   try{const detail=await fn(p);results.push({name,pass:true,detail});console.log("PASS",name);}
   catch(e){results.push({name,pass:false,error:String(e.stack||e)});console.error("FAIL",name,e);}
   finally{await p.context().close();}
  }
 }finally{await b.close()}
 const sha256=crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
 const data={sha256,bytes:fs.statSync(file).size,results,issues};
 if(out)fs.writeFileSync(path.join(out,"draft-qa-results.json"),JSON.stringify(data,null,2)+"\n");
 console.log("TOTAL",results.filter(x=>x.pass).length,"/",results.length,"JS",issues.js.length,"HTTP",issues.http.length);
 a.deepEqual(issues,{js:[],http:[]});
 a(results.every(x=>x.pass));
}
run().catch(e=>{console.error(e);process.exitCode=1});
