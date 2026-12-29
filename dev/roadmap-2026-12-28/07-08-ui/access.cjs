const assert=require("node:assert/strict"),path=require("node:path"),fs=require("fs"),{chromium}=require("playwright"),q=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const base=path.resolve(process.env.BASE),candidate=path.resolve(process.env.KAG),dir=path.resolve(process.env.QA_OUT);fs.mkdirSync(dir,{recursive:true});
const ed=p=>p.locator("#kag-access-editor"),plus=p=>p.locator("#kag-access-toggle"),site=p=>ed(p).locator("[name=site]"),size=p=>ed(p).locator("[name=size]");
async function show(p){await plus(p).click();await ed(p).waitFor()}
async function pick(p,v){await site(p).click();await p.locator('#accpop .aci[data-v="'+v+'"]').click()}
async function reason(p,v){const r=ed(p).locator('input[type=radio][value='+v+']');if(await r.count())await r.check();else await ed(p).locator("[name=reason]").selectOption(v)}
async function add(p,v,n,r,angio=false){await show(p);await pick(p,v);await size(p).fill(n);await reason(p,r);if(angio)await ed(p).locator('label:has([name=angio])').click();await ed(p).locator("button[type=submit]").click();await ed(p).waitFor({state:"hidden"})}
async function paste(p){await p.evaluate(()=>{const t=document.createElement("textarea");t.id="qa-paste";t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus()});await p.keyboard.press("Control+v");return p.evaluate(()=>{const t=$("#qa-paste"),v=t.value;t.remove();return v})}
async function copy(p,id){const b=p.locator('[data-c='+id+']');await b.click();await b.filter({hasText:"Скопировано"}).waitFor();return paste(p)}
async function snap(p,ids){const s=await p.evaluate(()=>({texts:[1,2,3,4,5,6].map(i=>GEN["o"+i]),records:kagAccesses(),c:STATC(),f:STATF()}));for(const id of ids)assert.equal(await copy(p,id),s.texts[+id.slice(1)-1]);return s}
async function stent(p){await p.evaluate(()=>{$("#stent").checked=true;row("pm").classList.remove("hid");$$(".v",row("pm"))[0].value="80";upd()});await p.locator('.row[data-k=pm] .pd[data-pd="0"]').click();const e=p.locator(".srow[data-k=pm] .ent").last();await e.locator(".ez").fill("3028");await e.locator(".ez").press("Tab")}
async function setup(b,f){const p=await q.open(b,f);await p.emulateMedia({reducedMotion:"reduce"});await p.evaluate(()=>{$("#stent").checked=false;$("#acc").value="0";$("#sz").value="6";upd()});return p}
async function scenarios(b,f){
 const p=await setup(b,f);try{const results=[];
 results.push(await snap(p,["o1","o3"]));await add(p,1,"7","sp");results.push(await snap(p,["o1","o3"]));await add(p,3,"8","oc");results.push(await snap(p,["o1","o3"]));await add(p,8,"6","an",true);results.push(await snap(p,["o1","o3"]));await stent(p);results.push(await snap(p,["o1","o2","o3"]));
 // Change last access 6->7->8; editor retains reason and AngioSeal correctly.
 await show(p);await ed(p).locator("[data-kag-access-edit]").last().click();await size(p).fill("7");await ed(p).locator("button[type=submit]").click();results.push(await snap(p,["o2"]));
 await show(p);await ed(p).locator("[data-kag-access-edit]").last().click();await size(p).fill("8");await ed(p).locator("button[type=submit]").click();results.push(await snap(p,["o2"]));
 // Switch existing femoral to radial; AngioSeal cannot leak.
 await show(p);await ed(p).locator("[data-kag-access-edit]").last().click();await pick(p,2);assert.equal(await ed(p).locator("[name=angio]").isChecked(),false);await ed(p).locator("button[type=submit]").click();results.push(await snap(p,["o2","o1"]));
 // Actual primary edits and duplicate protection.
 await p.locator("#acc").click();await p.locator('#accpop .aci[data-v="4"]').click();results.push(await snap(p,["o2","o1"]));
 // Exchange event installed through previous KAG access; refusal vs confirmation.
 const id=await p.evaluate(()=>{const e=EVADD("ac");upd();return e.id});await p.locator('#stline .mb.ev[data-seq="v-'+id+'"]').click();await p.locator('#evpop [data-nk=adx][data-nv=r]').click();await p.locator("#evpop select[data-nf=ara]").click();await p.locator('#accpop .aci[data-v="2"]').click();await p.locator('#evpop [data-nf=arf]').fill("9");await p.keyboard.press("Escape");results.push(await snap(p,["o2"]));
 await show(p);p.removeAllListeners("dialog");p.once("dialog",d=>d.dismiss());await ed(p).locator("[data-kag-access-remove]").last().click();assert.equal(await p.locator("#evts .evt[data-t=ac]").count(),1);assert.equal((await p.evaluate(()=>kagExtraAccesses())).length,3);p.on("dialog",d=>d.accept());await ed(p).locator("[data-kag-access-remove]").last().click();assert.equal(await p.locator("#evts .evt[data-t=ac]").count(),0);await ed(p).locator('button[aria-label=Закрыть]').click();results.push(await snap(p,["o2"]));await p.locator("#undo").click();assert.equal(await p.locator("#evts .evt[data-t=ac]").count(),1);results.push(await snap(p,["o2"]));
 return results
 }finally{await p.close()}}
async function layout(b,f){const p=await setup(b,f);try{
 const before=await p.locator("#acc").evaluate(e=>getComputedStyle(e).color);
 for(const width of [1920,1366,1000])for(const theme of ["light","dark"])for(const z of [1,1.1,1.25,1.5]){
 if(width===1000&&!(theme==="dark"&&z===1.5))continue;
 await p.setViewportSize({width,height:width===1920?1080:768});await p.evaluate(z=>localStorage.setItem("kagZoom",String(z)),z);await p.reload();await p.evaluate(theme=>{window._ETR=1;window.HLON=0;RESET();$("#stent").checked=false;$("#acc").value="0";$("#sz").value="6";upd();document.documentElement.dataset.theme=theme;fit()},theme);assert.equal(await p.evaluate(()=>window.ZM),z);assert.equal(await p.locator("#zmr").innerText(),Math.round(z*100)+"%");await plus(p).scrollIntoViewIfNeeded();await show(p);
 assert.equal(await ed(p).locator('[name=reason]:checked').count(),0);
 await ed(p).locator('label:has([name=reason][value=oc])').click();assert.equal(await ed(p).locator('[name=reason]:checked').count(),1);await pick(p,3);
 const a=await ed(p).boundingBox(),v=p.viewportSize();assert(a.x>=0&&a.y>=0&&a.x+a.width<=v.width+1&&a.y+a.height<=v.height+1,JSON.stringify({a,v,z}));await p.screenshot({path:dir+"/access-"+width+"-"+theme+"-"+z+".png"});
 await site(p).click();const list=p.locator("#accpop"),r=await list.boundingBox();assert(r.x>=0&&r.y>=0&&r.x+r.width<=v.width+2&&r.y+r.height<=v.height+2,JSON.stringify({r,v,z}));assert.equal(await list.locator('.aci[data-v="'+await p.locator("#acc").inputValue()+'"]').getAttribute("aria-disabled"),"true");await p.keyboard.press("Escape");await ed(p).locator('button[aria-label=Закрыть]').click();console.log("PASS visual access",width,theme,z)
 }
 await p.setViewportSize({width:1632,height:1100});await p.evaluate(()=>{document.documentElement.dataset.theme="light";document.documentElement.style.setProperty("--zm","1");window.ZM=1;fit()});
 await show(p);await ed(p).locator("button[type=submit]").click();assert(await ed(p).isVisible());assert.equal((await p.evaluate(()=>kagExtraAccesses())).length,0);await reason(p,"sp");await size(p).fill("abc");await ed(p).locator("button[type=submit]").click();assert(await ed(p).isVisible());await size(p).fill("7");await pick(p,1);await ed(p).locator("button[type=submit]").click();
 assert(await plus(p).getAttribute("data-active")!==null);assert.notEqual(await p.locator("#acc").evaluate(e=>getComputedStyle(e).color),before);assert(await p.locator("#acc").isEnabled());assert(await p.locator("#sz").isEnabled());
 await show(p);await ed(p).locator("[data-kag-access-remove]").click();assert.equal(await plus(p).getAttribute("data-active"),null);await ed(p).locator('button[aria-label=Закрыть]').click();await p.locator("#undo").click();assert(await plus(p).getAttribute("data-active")!==null);await p.evaluate(()=>RESET());assert.equal(await plus(p).getAttribute("data-active"),null);
 console.log("PASS required reason/size, duplicate disabled, primary and plus state, last removal/Undo/reset")
 }finally{await p.close()}}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 if(process.env.ONLY==="visual")await layout(b,candidate);else{const g=await scenarios(b,base);fs.writeFileSync(dir+"/golden.json",JSON.stringify(g,null,2));const c=await scenarios(b,candidate);assert.deepEqual(c,g);console.log("PASS exact six generated fields, native clipboard, STATC/STATF and access state in",g.length,"baseline snapshots")}
 assert.deepEqual(q.errors,[])
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
