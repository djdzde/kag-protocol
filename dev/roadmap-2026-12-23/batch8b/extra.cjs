const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),{open,group,realCopy,errors}=require("../batch4a/qa.cjs");
const file=path.resolve(__dirname,"../../../test-builds/KAG_v4.38_batch8b_offline.html"),out=process.env.QA_OUT||path.join(__dirname,"screens");fs.mkdirSync(out,{recursive:true});
const pause=(p,t=250)=>p.waitForTimeout(t);
async function log(p){await p.evaluate(()=>{window.discLog=[];const a=Element.prototype.animate;Element.prototype.animate=function(k,o){discLog.push({id:this.id||this.className,frames:k,at:performance.now(),duration:o.duration});return a.call(this,k,o)}})}
const logs=p=>p.evaluate(()=>discLog);
async function zoom(p,theme,z){await p.evaluate(({theme,z})=>{document.documentElement.dataset.theme=theme;document.documentElement.style.setProperty("--zm",String(z))},{theme,z})}
async function access(p){
 await log(p);
 await p.locator("#kag-access-toggle").click();
 const ed=p.locator("#kag-access-editor"),sel=ed.locator("[name=site]");
 async function pick(v){await sel.click();await p.locator('#accpop .aci[data-v="'+v+'"]').click();await pause(p)}
 const other=await sel.evaluate(e=>[...e.options].find(o=>!o.disabled&&AC[+o.value][2]!=="f").value);
 const fem=await sel.evaluate(e=>[...e.options].find(o=>!o.disabled&&AC[+o.value][2]==="f").value);
 await pick(fem);assert.ok(await ed.locator("[name=angio]").isVisible());await p.screenshot({path:out+"/kag-femoral.png"});await pick(other);assert.ok(!await ed.locator("[name=angio]").isVisible());await p.screenshot({path:out+"/kag-nonfemoral.png"});
 // Compare final top-layer geometry and real keyboard selection at each zoom.
 for(const theme of ["light","dark"])for(const z of [1,1.1,1.2,1.25,1.5]){
  await zoom(p,theme,z);await sel.focus();await p.keyboard.press("Space");await p.locator("#accpop").waitFor();await p.keyboard.press("End");await p.keyboard.press("Enter");await pause(p);const b=await ed.boundingBox(),v=p.viewportSize();assert.ok(b.y>=-1&&b.y+b.height<=v.height+2,JSON.stringify({b,v,z}));await p.screenshot({path:out+"/access-"+theme+"-"+z+".png"});
 }
 // AngioSeal occupies an existing two-column cell, no vertical change.
 // Actual access-record removal changes popup height and must animate.
 await pick(other);await ed.locator("[name=reason]").selectOption("oc");await ed.locator("button[type=submit]").click();
 await p.locator("#kag-access-toggle").click();await ed.locator("[data-kag-access-remove]").click();await pause(p);
 assert.ok((await logs(p)).some(x=>x.id==="kag-access-editor"),"no actual access-record animation");
 await ed.locator("button[aria-label=Закрыть]").click();
 await p.setViewportSize({width:1632,height:1100});await zoom(p,"light",1);
 const id=await p.evaluate(()=>{$("#stent").checked=true;row("pm").classList.remove("hid");$$(".v",row("pm"))[0].value="80";addSt($(".srow[data-k=pm]"),"0");$(".srow[data-k=pm] .ent .ez").value="3,0 × 28";upd();const x=EVADD("ac");upd();return x.id});await p.locator('#stline .mb.ev[data-seq="v-'+id+'"]').click();
 const ev=p.locator("#evpop");await ev.locator("[data-nk=adx][data-nv=r]").click();await pause(p);assert.ok(await ev.locator("select[data-nf=ara]").isVisible());await ev.locator('[data-nk=adx][data-nv=""]').click();await pause(p);assert.ok(await ev.locator("select[data-nf=ada]").isVisible());assert.ok((await logs(p)).some(x=>x.id==="evpop"),"no PCI conditional animation");
 await p.keyboard.press("Escape");console.log("PASS KAG/PCI additional access, keyboard, viewport, shared selector");
}
async function branch(p){
 await log(p);await p.setViewportSize({width:1632,height:1100});const r=p.locator(".row[data-k=ima]");
 assert.ok(!await r.isVisible());await p.locator("#addt").click();await p.locator("#addpop [data-add=ima]").click();await pause(p,400);assert.ok(await r.isVisible());await r.hover();await r.locator(".rx[data-add=ima]").click();await pause(p,400);assert.ok(!await r.isVisible());assert.ok((await logs(p)).some(x=>x.duration===200));assert.equal(await r.evaluate(e=>e.getAnimations().length),0);
 await p.locator("#undo").click();assert.ok(await r.isVisible());console.log("PASS actual optional artery add/close, final zero blank and Undo");
}
async function graft(p){
 await p.setViewportSize({width:1632,height:1100});await zoom(p,"light",1);await log(p);
 await p.locator("#addt").click();await p.locator("#addg").click();
 const d=p.locator("#graft-targets");await d.waitFor();const before=await d.locator("form").boundingBox();await d.locator("#graft-right-toggle").locator("..").click();await pause(p);assert.ok(await d.locator(".graft-right-field").isVisible());assert.ok((await logs(p)).some(x=>x.duration===200));
 await d.locator("#graft-right-toggle").locator("..").click();await pause(p);assert.ok(!await d.locator(".graft-right-field").isVisible());await d.locator("[data-graft-target=pm]").check();await d.locator("button[value=apply]").click();await d.waitFor({state:"detached"});await pause(p);
 const g=p.locator(".grow[data-k=g_pm]");assert.ok(await g.isVisible());await g.hover();await g.locator(".mo").click();await pause(p);await g.locator(".gdm").locator("..").click();await pause(p);assert.ok(await g.locator(".gmod").isVisible());await g.locator(".gdm").locator("..").click();await pause(p);assert.ok(!await g.locator(".gmod").isVisible());
 const sq=g.locator(".sqadd");if(await sq.isVisible()){await sq.click();await pause(p);assert.ok(await g.locator(".sqd").isVisible());await g.locator(".sqx").first().click();await pause(p);assert.ok(!await g.locator(".sqd").isVisible())}
 await g.screenshot({path:out+"/graft.png"});await g.locator(".gdel").click();await pause(p);assert.ok(!await g.isVisible());await p.locator("#undo").click();assert.ok(await g.isVisible());
 console.log("PASS graft add/right reveal, detailed degeneration, sequential disclosure and removal Undo");
}
async function rapid(p){
 await log(p);const r=p.locator(".row[data-k=tr]"),button=r.locator(".mo");await r.hover();const coord=await button.boundingBox();
 const start=(await r.boundingBox()).height;await p.mouse.click(coord.x+coord.width/2,coord.y+coord.height/2);await p.waitForTimeout(70);
 const mid=(await r.boundingBox()).height;await p.mouse.click(coord.x+coord.width/2,coord.y+coord.height/2);await pause(p);
 assert.ok(Math.abs((await r.boundingBox()).height-start)<1);const entries=(await logs(p)).filter(x=>String(x.id).includes("row"));assert.ok(entries.length>=2);const a=entries.at(-2),b=entries.at(-1),v=parseFloat(b.frames[0].height);assert.ok(v>start&&v<parseFloat(a.frames[1].height),JSON.stringify({start,mid,a,b}));fs.writeFileSync(out+"/rapid-reverse.json",JSON.stringify({start,mid,a,b}));assert.equal(await r.evaluate(x=>x.getAnimations().length),0);
 await p.emulateMedia({reducedMotion:"reduce"});await button.click();assert.equal(await r.evaluate(x=>x.getAnimations().length),0);assert.ok(await r.locator(".lm-anatomy").isVisible());await button.click();await p.emulateMedia({reducedMotion:"no-preference"});
 console.log("PASS rapid actual pointer reverse from current geometry and reduced-motion");
}
async function wizard(p){await p.setViewportSize({width:683,height:467});await zoom(p,"dark",1);await group(p,{tech:"cul",kiss:async()=>{const w=p.locator("#bfch .dil13");await w.locator(".bpre2-add").click();await pause(p);await w.locator(".kiss-add").click();await pause(p);assert.ok(await w.locator(".create11").isVisible());assert.ok(await w.locator("[name=pb]").isVisible());await w.locator(".kiss-remove").click();await pause(p);await w.locator(".bpre2-remove").click();await pause(p);await w.locator(".create11").scrollIntoViewIfNeeded();await p.screenshot({path:out+"/wizard-683x467.png"});}});console.log("PASS accepted wizard POT/Create at 150% small viewport")}
(async()=>{let b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-gpu"]});try{for(const run of (process.env.ONLY?[{rapid,graft,branch,access,wizard}[process.env.ONLY]]:[rapid,graft,branch,access,wizard])){const p=await open(b,file);try{await p.setViewportSize({width:1024,height:700});await run(p)}finally{await p.close()}}assert.deepEqual(errors,[])}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
