const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),{open,shown,group,realCopy,setNumber,zoom,errors}=require("../batch4a/qa.cjs");
const {openEdit,fillEdit,finalDilation,apply,cancel,oldState,f,save,msg,file,out}=require("./matrix.cjs");
const member=(p,role)=>p.locator('.ent:not(.bap)[data-bf-pick-role="'+role+'"]').first();
const cardId=(p,id)=>p.locator('.srow :is(.ent,.bent)[data-seq="'+id+'"]');
const before=async(p)=>{await p.evaluate(()=>{document.activeElement?.blur();snap()});return oldState(p)};
let activeCase="",copyIndex=0;
const copy=async p=>{const t=await p.locator("#o2").inputValue(),cp=await realCopy(p);assert.equal(cp,t);
 if(process.env.COPY_EVIDENCE)fs.writeFileSync(out+"/clipboard-"+activeCase+"-"+(++copyIndex)+".txt",cp);return cp};
async function menu(p,e,name){await e.locator(".dxin").click();await p.locator("[data-m="+name+"]").click()}
async function fail(p,role,repeat=false){
 const e=member(p,role),id=await e.getAttribute("data-seq");await menu(p,e,"br");
 const broken=cardId(p,id);assert.ok(await broken.evaluate(x=>x.matches(".bent")));
 if(repeat){await broken.locator(".repeat-toggle").click();await broken.locator(".rdb").fill("25");await broken.locator(".rdp").fill("14");await broken.locator(".rdp").press("Tab")}
 return id;
}
async function twoGroups(p){
 const a=await group(p,{k:"tr",side:"ov",tech:"cul",first:"25",second:["225","14"]});
 await p.evaluate(()=>{const s=$('.srow[data-k=pm]');addSt(s,"1");const e=$$(".ent",s).at(-1);$(".ez",e).value="3018";$(".eord",e).value="1";$(".bord",$('.bifb[data-src=tr]')).value="2";upd()});
 await group(p,{k:"ov",side:"vtk",tech:"T",first:"225"});
 await p.evaluate(()=>{const x=EVADD("ra","pm");$(".evo",x.d).value="1.5";upd()});
 return a;
}
async function independent(p){
 const c=await twoGroups(p);
 const a=await before(p),gid=a.c.find(r=>r[1]==="tr-pm")[0];
 const other=a.e.filter(r=>r[2]!==gid),old=a.e.filter(r=>r[2]===gid).map(r=>r[0]);
 const events=()=>p.evaluate(()=>$$(".evt").map(e=>[e.dataset.seq,e.dataset.t,$(".evo",e).value,$(".evk",e).value]));
 const ev=await events();
 await openEdit(p,c,"cul",true);await fillEdit(p,{k:"tr",tech:"cul",inv:true});
 assert.equal(await f(p,"k1").inputValue(),"2,5");assert.equal(await f(p,"k1p").inputValue(),"18");assert.equal(await f(p,"k2").inputValue(),"3,0");
 assert.equal(await f(p,"bpb2").inputValue(),"2,25");
 await finalDilation(p,{pot:true});
 const preview=await p.locator("#bfch .wmap .sm-number").evaluateAll(es=>es.map(e=>[e.dataset.forDevice,e.dataset.number]));
 assert.equal(preview.some(([id])=>old.includes(id)),false);
 assert.equal(new Set(preview.map(([,n])=>n)).size,preview.length);
 await apply(p);const b=await oldState(p);
 assert.equal(b.h,a.h+1);assert.deepEqual(await events(),ev);
 assert.deepEqual(b.e.filter(r=>r[2]!==gid),other);
 for(const [id,n] of preview.filter(([id])=>id&&id!=="plan-main"&&id!=="plan-side"))assert.equal(+n,+b.e.find(e=>e[0]===id)[9]+1);
 assert.equal(b.c.find(x=>x[0]===gid)[4],"2");
 assert.match(await copy(p),/ротаблац|ротацион/i);
 await p.locator("#undo").click();assert.deepEqual(await oldState(p),a);
}
async function drafts(p){
 const c=await group(p,{k:"pm",side:"dv",tech:"T"});
 const a=await before(p);
 await shown(p,c);await c.locator(".bf-edit").click();
 await p.locator('#bfch [data-bfch-add="dv2"]').click();assert.deepEqual(await oldState(p),a);
 await p.locator("#bfch [data-bfch-t=T]").click();
 await p.locator('#bfch [data-ed=stent]').click();
 await p.locator('#madd').click();await p.locator('#mls input').last().fill("Тест Каталог");await p.locator('#mok').click();
 assert.ok(await f(p,"model").locator('option').filter({hasText:"Тест Каталог"}).count());
 assert.deepEqual(await oldState(p),a);
 await cancel(p);assert.deepEqual(await oldState(p),a);
 await c.locator(".bf-edit").click();await p.locator('#bfch [data-bfch-add="dv2"]').click();
 await p.locator("#bfch [data-bfch-t=T]").click();await fillEdit(p,{k:"pm",tech:"T"});await finalDilation(p,{first:"25",pot:true});
 await apply(p);const b=await oldState(p);
 assert.ok(!b.hidden.includes("dv2"));assert.ok(b.hidden.includes("dv3"));
 assert.ok(b.e.some(e=>e[1]==="dv2"));assert.ok(!b.e.some(e=>e[1]==="dv"));
 await p.locator("#undo").click();assert.deepEqual(await oldState(p),a);
}
async function broken(p){
 const c=await group(p,{k:"pka",side:"zbv",tech:"cul",first:"25",second:["225","14"]});await shown(p,c);
 const ids=[await fail(p,"side"),await fail(p,"main",true)];
 const a=await before(p);
 await openEdit(p,c,"cul",false);await fillEdit(p,{k:"pka",tech:"cul"});await apply(p);
 let b=await oldState(p);assert.deepEqual(b.e.filter(e=>ids.includes(e[0])).map(e=>e[0]).sort(),ids.sort());
 assert.equal((b.output[1].match(/его повторное использование невозможно/g)||[]).length,2,b.output[1]);
 assert.equal((b.output[1].match(/выполнена повторная предилатация/g)||[]).length,1,b.output[1]);
 assert.equal((b.output[1].match(/имплантирован /g)||[]).length,2,b.output[1]);
 assert.equal(await copy(p),b.output[1]);await p.locator("#undo").click();assert.deepEqual(await oldState(p),a);
 await openEdit(p,c,"T",true);await fillEdit(p,{k:"pka",tech:"T",inv:true});
 await finalDilation(p,{first:"25",pot:true});await apply(p);b=await oldState(p);
 assert.equal(b.e.filter(e=>ids.includes(e[0])&&JSON.parse(e[8]).historical).length,2);
 assert.equal((b.output[1].match(/его повторное использование невозможно/g)||[]).length,2,b.output[1]);
 await openEdit(p,c,"cul",false);await fillEdit(p,{k:"pka",tech:"cul"});await finalDilation(p,{first:"25",pot:true});await apply(p);
 b=await oldState(p);assert.equal(b.e.filter(e=>ids.includes(e[0])&&JSON.parse(e[8]).historical).length,2);
 assert.equal((b.output[1].match(/его повторное использование невозможно/g)||[]).length,2);
}
async function dissection(p){
 const c=await group(p,{k:"pm",side:"dv",tech:"T"});await shown(p,c);
 await menu(p,member(p,"side"),"dx");assert.equal(await p.locator(".srow .dxc").count(),1);
 const a=await before(p);
 await openEdit(p,c,"T",true);await fillEdit(p,{k:"pm",tech:"T",inv:true});await finalDilation(p,{first:"25",pot:true});
 await save(p).click();assert.match(await msg(p).textContent(),/Диссекция/);assert.deepEqual(await oldState(p),a);await cancel(p);
 await openEdit(p,c,"T",false);await fillEdit(p,{k:"pm",tech:"T"});await apply(p);
 const b=await oldState(p);assert.notEqual(b.d[0][0],a.d[0][0]);assert.equal(b.d[0][0],b.e.find(e=>e[3]==="side")[0]);
 assert.equal(b.output[1],a.output[1]);await p.locator("#undo").click();assert.deepEqual(await oldState(p),a);
}
async function rollback(p){
 const c=await group(p,{k:"tr",side:"ov",tech:"cul"});
 const a=await before(p);
 // Simulate failure only in the actual second link after detached preflight passed.
 await p.evaluate(()=>{window.originalBfPickLink=bfPickLink;bfPickLink=(b,r,e,...rest)=>!GMV&&r==="side"?false:originalBfPickLink(b,r,e,...rest)});
 await openEdit(p,c,"cul",false);await fillEdit(p,{k:"tr",tech:"cul"});
 await save(p).click();assert.match(await msg(p).textContent(),/Не удалось связать новый стент/);
 assert.deepEqual(await oldState(p),a);await p.evaluate(()=>{bfPickLink=originalBfPickLink});
 await apply(p);await p.locator("#undo").click();assert.deepEqual(await oldState(p),a);
 await openEdit(p,c,"cul",false);await p.evaluate(()=>clearPci());
 assert.equal(await p.locator("#bfch,.bifb,.ent").count(),0);
 await p.locator("#undo").click();assert.deepEqual((await oldState(p)).output,a.output);
 await openEdit(p,c,"cul",false);await p.evaluate(()=>RESET());assert.equal(await p.locator("#bfch,.bifb,.ent").count(),0);
}
async function prior(p){
 await p.evaluate(()=>{row("dv").classList.remove("hid");$(".stn",row("pm")).checked=true;$$(".ss",row("pm"))[0].checked=true;$$(".v",row("dv"))[0].value="75";upd()});
 await p.locator('#arts .row[data-k=dv] label:has(>.fst)').click();
 await p.locator('.srow[data-k=dv] [data-addst]').first().evaluate(e=>e.click());
 const e=p.locator('.srow[data-k=dv] .ent').last();await e.locator(".ez").fill("2519");await e.locator(".ez").press("Tab");
 await p.locator('[data-addbfp=dv]').evaluate(e=>e.click());
 const c=p.locator(".bifb");assert.ok(await c.locator(".bprv").isChecked());
 const a=await before(p);await openEdit(p,c,"T");await fillEdit(p,{k:"pm",tech:"T",one:true});await finalDilation(p);await apply(p);
 const b=await oldState(p);assert.equal(b.e.length,1);assert.equal(b.e[0][3],"side");assert.notEqual(b.e[0][0],a.e[0][0]);assert.equal((b.output[1].match(/имплантирован /g)||[]).length,1,b.output[1]);
}
async function visual(p){
 const c=await group(p,{k:"tr",side:"ov",tech:"T"});
 await shown(p,c);await openEdit(p,c,"T");
 for(const z of [1,1.2,1.5]){
  await p.locator("#bfch .wfoot [data-bfch=x]").click();
  await p.setViewportSize({width:1632,height:900});await zoom(p,z);await openEdit(p,c,"T");
  await p.locator("#bfch .card").screenshot({path:out+"/edit-"+Math.round(z*100)+".png"});
  const rect=await p.locator("#bfch .card").boundingBox();assert.ok(rect.y>=0&&rect.y+rect.height<=901);
  assert.ok(await p.locator("#bfch .wfoot [data-bfch=x]").isVisible());
 }
 await cancel(p);const req=[];
 p.on("request",r=>{if(/^https?:/.test(r.url()))req.push(r.url())});
 assert.match(await p.locator("meta[http-equiv=Content-Security-Policy]").getAttribute("content"),/connect-src 'none'; form-action 'none'/);
 await p.reload();assert.deepEqual(req,[]);
}
async function cell(p){
 const c=await group(p,{k:"tr",side:"ov",tech:"T",first:"225"});await shown(p,c);
 const gid=await c.getAttribute("data-seq");
 await setNumber(p,gid,"d","275");await setNumber(p,gid,"p","16");
 const a=await before(p);assert.ok(a.c[0][8]);
 await openEdit(p,c,"T",false);await fillEdit(p,{k:"tr",tech:"T"});await apply(p);
 const b=await oldState(p);assert.deepEqual(a.output,b.output);
 const old=JSON.parse(a.c[0][8]),cur=JSON.parse(b.c[0][8]);
 assert.deepEqual([old.d,old.p],[cur.d,cur.p]);assert.notEqual(old.key,cur.key);
 await p.locator("#undo").click();assert.deepEqual(await oldState(p),a);
 await shown(p,c);await c.locator(".pb").fill("3,75");await c.locator(".pb").press("Tab");
 assert.deepEqual((await oldState(p)).e,a.e);
 await p.locator("#undo").click();assert.deepEqual(await oldState(p),a);
 await openEdit(p,c,"T",true);await fillEdit(p,{k:"tr",tech:"T",inv:true});await finalDilation(p,{first:"225",pot:true});
 await apply(p);assert.equal((await oldState(p)).c[0][8],null);
}
async function focus(p){
 await p.setViewportSize({width:1024,height:700});
 await p.evaluate(()=>{document.documentElement.style.setProperty("--zm","1.5");row("pm").classList.remove("hid");$$(".v",row("pm"))[0].value="80";$("#stent").checked=true;upd()});
 await p.locator(".row[data-k=pm]").hover();await p.locator(".row[data-k=pm] .pd[data-pd='0']").click();
 const e=p.locator(".srow[data-k=pm] .ent").last(),size=e.locator(".ez");
 assert.ok(await size.evaluate(x=>document.activeElement===x));
 await p.keyboard.type("3");await p.waitForTimeout(475);await p.keyboard.type("528");await p.keyboard.press("Tab");
 assert.equal(await size.inputValue(),"3,5 × 28");assert.ok(await e.locator(".epp").evaluate(x=>document.activeElement===x));
 const outTab=p.locator("#tabs [data-tab=out]");if(await outTab.isVisible())await outTab.click();
 assert.match(await copy(p),/3,5×28|3,5 × 28/);
}
async function invalid(p){
 const c=await group(p,{k:"tr",side:"ov",tech:"T"});
 await shown(p,c);const origin=await before(p);
 await c.locator(".bpq").fill("14");await c.locator(".bpq").press("Tab");const a=await before(p);
 await openEdit(p,c,"T",false);await fillEdit(p,{k:"tr",tech:"T"});
 await f(p,"bpq").fill("нет");await save(p).click();assert.match(await msg(p).textContent(),/Проверьте давление предилатации/);
 assert.deepEqual(await oldState(p),a);await cancel(p);
 await p.locator("#undo").click();assert.equal(await p.locator("#bfch").count(),0);
 assert.deepEqual(await oldState(p),origin);
}
async function explicitCrossovers(p){
 const {setup}=require("../batch8-p1/labels.cjs");
 const c=await setup(p,true),a=await before(p);
 assert.equal(a.e.filter(e=>e[1]==="tr").length,2);
 await openEdit(p,c,"cul",false);await fillEdit(p,{k:"tr",tech:"cul"});
 await finalDilation(p,{first:"25",pot:true});await apply(p);
 const b=await oldState(p);assert.equal(b.e.length,2);
 assert.ok(b.e.every(e=>!a.e.some(x=>x[0]===e[0])));
 const label=p.locator(".ent .ea");assert.match(await label.allTextContents().then(x=>x.join(" | ")),/ствол ЛКА-ПМЖВ/i);
 assert.match(await copy(p),/culotte-стентирование/);
 await p.locator("#undo").click();assert.deepEqual(await oldState(p),a);
}
async function countChanges(p){
 const c=await group(p,{k:"pm",side:"dv",tech:"prov",first:"225"});await shown(p,c);
 const kiss=c.locator(".kk");
 if(await kiss.isChecked())await kiss.locator("..").click();
 else{await kiss.locator("..").click();await kiss.locator("..").click()}
 const a=await before(p);assert.equal(a.c[0][6],false);assert.equal(a.e.length,1);
 await openEdit(p,c,"T",false);await fillEdit(p,{k:"pm",tech:"T"});assert.equal(await f(p,"kk").isChecked(),false);
 await finalDilation(p,{first:"225"});await apply(p);const b=await oldState(p);
 assert.equal(b.e.length,2);assert.equal(b.c[0][6],false);assert.ok(b.e.every(e=>e[0]!==a.e[0][0]));
 await openEdit(p,c,"prov",false);await fillEdit(p,{k:"pm",tech:"prov"});await finalDilation(p,{first:"225"});
 await apply(p);const d=await oldState(p);assert.equal(d.e.length,1);assert.equal(d.c[0][6],false);
 assert.ok(!b.e.some(e=>e[0]===d.e[0][0]));
 await p.locator("#undo").click();assert.deepEqual(await oldState(p),b);
 await p.locator("#undo").click();assert.deepEqual(await oldState(p),a);
}
async function numbered(p){
 const c=await group(p,{k:"ov",side:"vtk2",tech:"cul",inv:true});
 const a=await before(p);
 await shown(p,c);await c.locator(".bf-edit").click();await p.locator('#bfch [data-bfch-add="vtk3"]').click();await p.locator('#bfch [data-bfch-i="1"]').click();
 assert.equal(await p.locator("#bfch [data-bfch-t=dk]").count(),0);
 await p.locator("#bfch [data-bfch-t=cul]").click();await fillEdit(p,{k:"ov",tech:"cul",inv:true});
 await finalDilation(p,{first:"225",pot:true});assert.deepEqual(await oldState(p),a);
 await apply(p);const b=await oldState(p);
 assert.equal(b.c[0][1],"ov-vtk3");assert.ok(!b.hidden.includes("vtk3"));
 assert.match(await copy(p),/ВТК[-‑ ]?3/);
 await p.locator("#undo").click();assert.deepEqual(await oldState(p),a);
}
const cases={independent,drafts,broken,dissection,rollback,prior,visual,cell,focus,invalid,explicitCrossovers,countChanges,numbered};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]});
 const passed=[],failed=[],jobs=Object.entries(cases).filter(([k])=>!process.env.ONLY||process.env.ONLY.split(",").includes(k));
 try{
  // Clipboard readers share Chromium's real clipboard, so run those in order.
  for(const [name,fn] of jobs){activeCase=name;const p=await open(b,file);try{await fn(p);passed.push(name);console.log("PASS",name)}catch(e){try{await p.screenshot({path:out+"/fail-"+name+".png"})}catch(_){};failed.push([name,e.stack]);console.log("FAIL",name,e.stack.slice(0,2000))}finally{await p.close()}}
  fs.writeFileSync(out+"/dependencies.json",JSON.stringify({passed,failed,errors},null,2));assert.deepEqual(errors,[]);assert.equal(failed.length,0);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
