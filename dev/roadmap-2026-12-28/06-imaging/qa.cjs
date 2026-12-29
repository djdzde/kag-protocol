const assert=require("node:assert/strict"),path=require("node:path"),fs=require("fs"),{chromium}=require("playwright");
const q=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const base=path.resolve(process.env.BASE),candidate=path.resolve(process.env.KAG),dir=path.resolve(process.env.QA_OUT||"/tmp/kag06");
fs.mkdirSync(dir,{recursive:true});
const D=p=>p.locator("#iv-post-dia"),P=p=>p.locator("#evpop"),F=(p,n)=>P(p).locator("[data-f="+n+"]"),text=p=>p.locator("#o2").inputValue(),close=p=>P(p).locator("[data-evx]").click();
const clickStudy=async(p,k,ph)=>{await p.locator('#stline .ivch[data-ivk="'+k+'"][data-ivph="'+ph+'"]').first().click();await P(p).waitFor()};
async function set(p,n,v){await F(p,n).fill(v);await F(p,n).press("Tab")}
async function implant(p,k,les="80"){
 const row=p.locator('#arts .row[data-k='+k+']');
 await row.locator(".v").nth(1).fill(les);await row.locator(".v").nth(1).press("Tab");
 await row.locator(".pd[data-pd='1']").click();
 const e=p.locator('.srow[data-k='+k+'] .ent').last();
 await e.locator(".ez").fill("3028");await e.locator(".ez").press("Tab");return e;
}
async function toggle(p,mod){await p.locator("label:has(>#"+mod+")").click()}
async function setup(b,file,mod,les="80"){const p=await q.open(b,file);await p.emulateMedia({reducedMotion:"reduce"});await implant(p,"pm",les);await toggle(p,mod);return p}
async function baseline(b,mod){
 const p=await setup(b,base,mod);try{
 const g=[await text(p)];await clickStudy(p,"pm","post");await set(p,"msa","8,5");g.push(await text(p));await close(p);
 await clickStudy(p,"pm","pre");await set(p,"rpa","10");await set(p,"rda","10");await close(p);g.push(await text(p));
 await clickStudy(p,"pm","post");await set(p,"msa","7");g.push(await text(p));await close(p);
 return g;
 }finally{await p.close()}
}
async function scenario(b,mod,g){
 const p=await setup(b,candidate,mod);try{
 assert.equal(await text(p),g[0]);await clickStudy(p,"pm","post");assert.equal(await D(p).inputValue(),"");assert.equal(await P(p).locator(".ivres").isVisible(),false);
 const dia=D(p);const st0=await p.evaluate(()=>[STATC(),STATF()]);await set(p,"dia","35");assert.equal(await dia.inputValue(),"3,5");assert.equal(await text(p),g[0].replace("достаточное раскрытие","достаточное раскрытие (диаметр 3,5 мм)"));assert.deepEqual(await p.evaluate(()=>[STATC(),STATF()]),st0);assert.equal(await P(p).locator(".ivres").isVisible(),false);
 await dia.click();assert.deepEqual(await dia.evaluate(e=>[e.selectionStart,e.selectionEnd]),[0,3]);await p.keyboard.type("3537");await dia.press("Tab");assert.equal(await dia.inputValue(),"3,5–3,7");await dia.click();assert.deepEqual(await dia.evaluate(e=>[e.selectionStart,e.selectionEnd]),[0,7]);await set(p,"msa","8,5");assert.equal(await text(p),g[1].replace("MSA 8,5 мм²","MSA 8,5 мм², диаметр 3,5–3,7 мм"));await close(p);
 await clickStudy(p,"pm","pre");assert.equal(await D(p).count(),0);await set(p,"rpa","10");await set(p,"rda","10");await close(p);assert.equal(await text(p),g[2].replace("85%","85%, диаметр 3,5–3,7 мм"));
 await clickStudy(p,"pm","post");assert.equal(await dia.inputValue(),"3,5–3,7");const good=await P(p).locator(".ivres").textContent();assert.match(good,/85%/);await set(p,"msa","7");assert.equal(await text(p),g[3].replace("70%","70%, диаметр 3,5–3,7 мм"));assert.ok(await P(p).locator(".ivres.bad").isVisible());await set(p,"msa","3");assert.doesNotMatch(await text(p),/достаточное раскрытие/);
 await set(p,"msa","");assert.match(await text(p),/достаточное раскрытие \(диаметр 3,5–3,7 мм\)/);assert.equal(await P(p).locator(".ivres").isVisible(),false);
 for(const [raw,want] of [["3.5-3.7","3,5–3,7"],["3,5 — 3,7","3,5–3,7"],["3.75","3,75"],["3","3,0"]]){await set(p,"dia",raw);assert.equal(await dia.inputValue(),want);assert.match(await text(p),new RegExp("диаметр "+want+" мм"))}
 for(const raw of ["3 5","353","3735","0,0","3.5-","3,5abc","3,5-3,7-4,0"]){await set(p,"dia",raw);assert.equal(await dia.getAttribute("aria-invalid"),"true");assert.doesNotMatch(await text(p),/\(диаметр/);await close(p);await clickStudy(p,"pm","post");assert.equal(await dia.inputValue(),raw)}
 await set(p,"dia","3537");await close(p);assert.equal(await q.realCopy(p),await text(p));await clickStudy(p,"pm","post");await set(p,"dia","");await close(p);assert.doesNotMatch(await text(p),/\(диаметр/);await p.locator("#undo").click();await clickStudy(p,"pm","post");assert.equal(await dia.inputValue(),"3,5–3,7");await close(p);
 const other=mod==="ivus"?"oct":"ivus";await toggle(p,mod);assert.doesNotMatch(await text(p),/С целью оценки результатов стентирования/);await toggle(p,other);await clickStudy(p,"pm","post");assert.match(await P(p).locator(".evh").textContent(),other==="ivus"?/ВСУЗИ/:/ОКТ/);assert.equal(await dia.inputValue(),"3,5–3,7");await close(p);
 await p.locator("#clear-pci").click();await p.locator("#clear-pci").click();assert.equal(await p.locator("#ivd .ivk").count(),0);await p.locator("#undo").click();await clickStudy(p,"pm","post");assert.equal(await dia.inputValue(),"3,5–3,7");await close(p);
 await p.evaluate(()=>RESET());await implant(p,"pm");await toggle(p,mod);await clickStudy(p,"pm","post");assert.equal(await dia.inputValue(),"");await close(p);
 console.log("PASS",mod,"golden empty, MSA/expansion, low expansion/MSA, dia only, normalization, selection, invalid, copy, undo, switch, reset, stats");
 }finally{await p.close()}
}
async function multi(b){const p=await setup(b,candidate,"ivus");try{
 await implant(p,"ov");await clickStudy(p,"pm","post");await set(p,"msa","8,5");await close(p);await clickStudy(p,"ov","post");await set(p,"dia","3537");await close(p);
 const t=await text(p);assert.match(t,/ВСУЗИ ПМЖВ, визуализируется достаточное раскрытие \(MSA 8,5 мм²\)/);assert.match(t,/ВСУЗИ ОВ, визуализируется достаточное раскрытие \(диаметр 3,5–3,7 мм\)/);
 await clickStudy(p,"pm","post");assert.equal(await D(p).inputValue(),"");await set(p,"dia","32");await close(p);assert.match(await text(p),/ПМЖВ, визуализируется достаточное раскрытие \(MSA 8,5 мм², диаметр 3,2 мм\)/);
 console.log("PASS multi-artery independent measurements");
 await p.evaluate(()=>{RESET();$("#stent").checked=true;upd()});await toggle(p,"ivus");await q.group(p,{k:"pm",side:"dv",tech:"cul"});await clickStudy(p,"pm","post");await set(p,"msa","8,5");await close(p);await clickStudy(p,"dv","post");await set(p,"dia","3537");await close(p);
 assert.match(await text(p),/ПМЖВ: MSA 8,5 мм²; ДВ: диаметр 3,5–3,7 мм/);console.log("PASS grouped bifurcation MSA plus side dia-only");
 }finally{await p.close()}}
async function layout(b){const p=await setup(b,candidate,"ivus");try{
 for(const theme of ["light","dark"])for(const z of [1,1.1,1.25,1.5]){
 await p.evaluate(({theme,z})=>{document.documentElement.dataset.theme=theme;window.ZM=z;document.documentElement.style.setProperty("--zm",String(z));fit()},{theme,z});
 await clickStudy(p,"pm","post");await set(p,"msa","8,5");await set(p,"dia","3537");
 const box=await P(p).boundingBox(),field=await D(p).boundingBox();assert(box.x>=0&&box.y>=0&&box.x+box.width<=1632&&box.y+box.height<=1100);assert(field.width>=100);
 await D(p).hover();await p.locator("#tip.iv-dia-tip").waitFor();const tip=p.locator("#tip"),tb=await tip.boundingBox();assert(tb.x>=0&&tb.y>=0&&tb.x+tb.width<=1632&&tb.y+tb.height<=1100);assert(tb.x+tb.width<=box.x||tb.x>=box.x+box.width||tb.y+tb.height<=box.y||tb.y>=box.y+box.height,JSON.stringify({box,tb}));
 await p.screenshot({path:path.join(dir,"layout-"+theme+"-"+z+".png"),animations:"disabled"});await p.keyboard.press("Escape");console.log("PASS visual",theme,z)
 }
 await clickStudy(p,"pm","post");await D(p).hover();await p.locator("#tip.iv-dia-tip").waitFor();await p.locator('[data-tipoff=ivPostDiameter]').click();assert.ok(await P(p).isVisible());assert.ok(!await p.locator("#tip").isVisible());await D(p).hover();await p.waitForTimeout(500);assert.ok(!await p.locator("#tip").isVisible());await close(p);await p.locator("#tipsb").click();await clickStudy(p,"pm","post");await D(p).hover();await p.locator("#tip.iv-dia-tip").waitFor();console.log("PASS hide/restore help, popup unaffected");
 }finally{await p.close()}}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{if(process.env.ONLY!=="multi-layout")for(const mod of ["ivus","oct"]){const g=await baseline(b,mod);assert.deepEqual(g,JSON.parse(fs.readFileSync(path.join(__dirname,"base-golden-"+mod+".json"))));fs.writeFileSync(path.join(dir,"golden-"+mod+".json"),JSON.stringify(g,null,2));await scenario(b,mod,g)}await multi(b);await layout(b);assert.deepEqual(q.errors,[])}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
