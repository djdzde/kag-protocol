const assert=require("node:assert/strict"),{chromium}=require("playwright"),fs=require("fs"),path=require("path");
const {open,group,shown,realCopy,errors}=require("../batch4a/qa.cjs");
const R4=path.resolve("test-builds/KAG_v4.38_integrated_r4_offline.html");
const R5=path.resolve(process.env.KAG||"test-builds/KAG_v4.38_integrated_r5_offline.html");
const sentence="Далее вмешательство продолжено на фоне работы аппарата для автоматического непрямого массажа сердца LUCAS.";
const dk="Для техники DK-crush необходимо выполнить киссинг.";
const tip="В выбранных сегментах установлен один стент, а не несколько.";
const pairs=[["k1","30"],["k1p","16"],["k2","25"],["k2p","18"]];
const dirs=path.join(__dirname,"../batch11/results");
const fixtures=fs.readdirSync(dirs).filter(n=>/^r3-full-.*\.json$/.test(n)).flatMap(n=>JSON.parse(fs.readFileSync(path.join(dirs,n))).results);
const cases=fixtures.map(({family:k,side,inv,tech})=>({k,side,inv,tech}));
const F=(p,k)=>p.locator("#bfch [name="+k+"]");
const start=async(p,x)=>{
 await p.evaluate(({k,side,inv,tech})=>{
  for(const q of [k,side]){row(q).classList.remove("hid");$$(".v",row(q))[0].value="80"}upd();
  $(".srow[data-k="+k+"] [data-addbf="+k+"]").click();
  $("#bfch [data-bfch-s="+side+"]")?.click();
  $('#bfch [data-bfch-i="'+(inv?1:0)+'"]').click();
  $("#bfch [data-bfch-t="+tech+"]").click();
  function value(name,v){const e=$("#bfch [name="+name+"]");if(!e)return;e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))}
  for(const role of tech==="prov"?["main"]:["main","side"]){
   $$("#bfch .woptions button").find(e=>e.textContent.includes("+ Новый стент"))?.click();
   value("loc",k==="tr"||role==="side"&&!inv?"o":"1");value("end","0");value("size",role==="main"?"3028":"2519");
   $("#bfch .wform").requestSubmit();
  }
 },x);
 await p.locator("#bfch .dil13").waitFor();
};
async function fillMany(p,values){
 await p.evaluate(values=>{for(const [n,v] of values){const el=$("#bfch [name="+n+"]");el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}))}},values)
}
async function finish(p){await p.locator("#bfch .create11").evaluate(e=>e.click());await p.locator("#bfch").waitFor({state:"detached"})}
const diagnostics=(p)=>p.evaluate(()=>({miss:MISS.map(e=>[e.closest(".bifb")?.dataset.seq,e.className]),count:HIST.length,caseRev:CASE_REV,text:GEN.o2}));
const issues=c=>c.evaluate(el=>savedKissIssues(el).targets.map(e=>e.classList[0]));
async function matrix(b){
 assert.equal(cases.length,116);const checked=[];let next=0;
 const jobs=Array.from({length:4},async()=>{
  const base=await open(b,R4),p=await open(b,R5);
  for(const x of [base,p])await x.emulateMedia({reducedMotion:"reduce"});
  try{
   for(let i;(i=next++)<cases.length;){
    const x=cases[i];
    try{
     for(const q of [base,p]){
      await q.evaluate(()=>{RESET();$("#stent").checked=true;upd()});
      await start(q,x);
      await fillMany(q,pairs);
      await finish(q);
     }
     const c=p.locator(".bifb"),r4=await base.locator("#o2").inputValue(),r5=await p.locator("#o2").inputValue();
     assert.equal(r5,r4,"filled clinical wording parity");assert.deepEqual(await issues(c),[]);
     await c.evaluate(el=>{
      $(".kk",el).checked=false;$(".kk",el).dataset.m="1";
      for(const field of KFINAL)$("."+field,el).value="";
      upd();
     });
     const need=x.tech==="dk"?["kk"]:x.tech==="crush"?["k1"]:[];
     assert.deepEqual(await issues(c),need,"OFF minimal requirement");
     assert.equal(await c.evaluate(el=>MISS.filter(e=>el.contains(e)).length),need.length);
     assert.doesNotMatch(await p.locator("#o2").inputValue(),/выполнена «киссинг»/);
     await c.evaluate(el=>{$(".kk",el).checked=true;upd()});
     assert.deepEqual(await issues(c),["k1","k1p","k2","k2p"]);
     assert.equal(await c.evaluate(el=>MISS.filter(e=>el.contains(e)).length),4);
     checked.push(x);console.log("PASS matrix",i+1,JSON.stringify(x));
    }catch(error){throw new Error(JSON.stringify(x)+": "+error.stack)}
   }
  }finally{await base.close();await p.close()}
 });
 const settled=await Promise.allSettled(jobs);for(const q of settled)if(q.status==="rejected")console.error(q.reason);
 assert.equal(checked.length,116);assert.deepEqual(errors,[]);
 console.log("PASS 116/116 real saved cards, OFF and ON required fields plus exact R4 completed PCI text");
}
async function navigation(b){
 const p=await open(b,R5);await p.emulateMedia({reducedMotion:"reduce"});
 try{
  const c1=await group(p,{k:"pm",side:"dv",tech:"T"});await shown(p,c1);
  // No hidden-field warnings in optional TAP; two saved groups isolate navigation.
  await c1.locator(".ksw").click();await c1.locator(".foldButton14").click();assert.deepEqual(await issues(c1),[]);
  const c2=await group(p,{k:"pka",side:"zbv",tech:"dk",inv:true});await shown(p,c2);
  await c2.locator(".ksw").click();await c2.locator(".foldButton14").click();
  const pre=await diagnostics(p);assert.equal(pre.miss.length,1);assert.match(await c2.locator(".bifKissMissing").innerText(),/DK-crush/);
  await p.evaluate(()=>setTab("out"));await p.locator("#miss").click();
  assert.ok(await c2.locator(".kk").evaluate(e=>document.activeElement===e));
  assert.equal(await c1.evaluate(e=>e.classList.contains("fold14")),true);
  assert.match(await c2.locator(".kiss-required-note").innerText(),/DK-crush/);
  assert.deepEqual(await diagnostics(p),pre,"navigation cannot mutate export/HIST/case revision");
  assert.doesNotMatch(pre.text,/выполнена «киссинг»/);
  await p.screenshot({path:path.join(__dirname,"dk-off-focus.png"),animations:"disabled"});
  await c2.locator(".ksw").click();await c2.locator(".kiss-add").click();await c2.locator(".ki1").fill("");
  await c2.locator(".k2").fill("");await c2.locator(".foldButton14").click();
  await p.locator("#miss").click();assert.ok(await c2.locator(".ki1").evaluate(e=>document.activeElement===e));
  assert.deepEqual(await issues(c2),["ki1","k2"]);await c2.locator(".ki1").fill("27");
  await c2.locator(".foldButton14").click();await c2.locator(".bifKissMissing").click();
  assert.ok(await c2.locator(".k2").evaluate(e=>document.activeElement===e));
  await c2.locator(".k2").fill("25");assert.deepEqual(await issues(c2),[]);
  await p.evaluate(()=>setTab("out"));assert.equal(await realCopy(p),await p.locator("#o2").inputValue());
  console.log("PASS two collapsed groups, OUT→IN global and card-local navigation, toggle then intermediate/final focus, no mutation, native Copy");
  await p.evaluate(()=>{setTab("in");RESET();$("#stent").checked=true;upd()});
  const c=await group(p,{k:"tr",side:"ov",tech:"crush",inv:false});await shown(p,c);
  await c.locator(".ksw").click();assert.equal(await c.locator(".k1").isVisible(),true);assert.equal(await c.locator(".k1p").isVisible(),false);assert.equal(await c.locator(".k2").isVisible(),false);
  assert.match(await c.locator(".kc1[data-kiss-stage=final] .bk").innerText(),/БК для сминания/);
  await c.locator(".k1").fill("");await c.locator(".foldButton14").click();await p.locator("#miss").click();
  assert.ok(await c.locator(".k1").evaluate(e=>document.activeElement===e));
  await c.locator(".k1").fill("32");let t=await p.locator("#o2").inputValue();assert.match(t,/3,2 мм выполнено сминание/);assert.doesNotMatch(t,/выполнена «киссинг»/);
  await p.screenshot({path:path.join(__dirname,"crush-off.png"),animations:"disabled"});
  await p.locator("#undo").click();assert.deepEqual(await issues(c),["k1"]);
  await p.evaluate(()=>{RESET();$("#stent").checked=true;upd()});
  await start(p,{k:"tr",side:"ov",tech:"dk",inv:false});
  await F(p,"kk").uncheck();await p.locator("#bfch .create11").click();
  assert.equal(await p.locator("#bfch .wiz-edit-message").innerText(),dk);
  assert.ok(await F(p,"kk").evaluate(e=>document.activeElement===e));
  await F(p,"kk").check();await p.locator("#bfch .create11").click();
  assert.ok(await F(p,"k1").evaluate(e=>document.activeElement===e));
  await fillMany(p,pairs);await finish(p);
  assert.equal(await p.locator(".bifb").count(),1);
  console.log("PASS Crush OFF standalone diameter only with unchanged output and Undo; DK-crush Create draft stops/focuses until K complete");
 }finally{await p.close()}
}
async function events(b){
 const p=await open(b,R5);
 await p.setViewportSize({width:2000,height:1300});
 const pop=p.locator("#evpop"),lucas=pop.locator("label:has(>input[data-nf=calucas])");
 // CSS zoom in headless mode multiplies the popup's pre-existing viewport
 // anchors. Keep the fixture popup in-frame without modifying production positioning.
 const inFrame=()=>pop.evaluate(e=>{const z=+(document.documentElement.style.zoom||"1"),r=e.getBoundingClientRect();if(r.right>innerWidth||r.bottom>innerHeight){e.style.left=Math.max(8,Math.min(r.x,innerWidth-r.width-8))/z+"px";e.style.top=Math.max(8,Math.min(r.y,innerHeight-r.height-8))/z+"px"}});
 const switchClick=async(label)=>{await inFrame();await label.locator(":scope > input + span").click();await inFrame()};
 const verify=async(label)=>{
  const x=await label.evaluate(l=>[...l.querySelectorAll("span")].map(e=>[e.previousElementSibling?.tagName,getComputedStyle(e,"::after").content]));
  assert.equal(x.filter(v=>v[1]==='""').length,1);assert.ok(x.filter(v=>v[0]!=="INPUT").every(v=>v[1]==="none"||v[1]==="normal"));
 };
 try{
  await p.evaluate(()=>{for(const k of ["pm","pka"]){$$(".v",row(k))[0].value="75";row(k).classList.remove("hid")}upd();addSt($(".srow[data-k=pm]"),"0");$(".srow[data-k=pm] .ent .ez").value="3020";upd()});
  const id=await p.evaluate(()=>{const event=EVADD("ca");upd();EVPOP(event.id);return event.id});
  for(const theme of ["light","dark"])for(const z of [1,1.25,1.5]){
   await p.evaluate(t=>{document.documentElement.dataset.theme=t},theme);
   if(await pop.isVisible()){await inFrame();await pop.locator("[data-evx]").click();}
   await p.evaluate(z=>{document.documentElement.style.zoom=z;document.documentElement.style.setProperty("--zm","1");fit();SEGPAINT()},z);await p.locator('#stline .mb.ev[data-seq="v-'+id+'"]').click();
   assert.ok(!(await lucas.locator("input").isChecked()));await verify(lucas);
   await switchClick(lucas);await verify(lucas);await verify(pop.locator("label:has(>input[data-nf=cas])"));
   assert.ok((await p.locator("#o2").inputValue()).includes(sentence));assert.equal(await lucas.locator(".capt").count(),1);
   await pop.screenshot({path:path.join(__dirname,"lucas-"+theme+"-"+z+".png"),animations:"disabled"});
   await switchClick(lucas);await verify(lucas);assert.ok(!(await p.locator("#o2").inputValue()).includes(sentence));
  }
  await p.evaluate(()=>{document.documentElement.style.zoom="1";fit();SEGPAINT()});
  await switchClick(lucas);await pop.locator("[data-evx]").click();await p.locator("#undo").click();
  await p.locator('#stline .mb.ev[data-seq="v-'+id+'"]').click();assert.equal(await lucas.locator("input").isChecked(),false);await verify(lucas);
  await pop.locator("[data-evx]").click();
  await p.evaluate(()=>{const r=row("pka");$(".occ",r).checked=true;$$(".oc",r)[0].checked=true;upd();
   const event=EVADD("ac");$(".ada",event.d).value="8";$(".adm",event.d).value="b";$(".ado",event.d).value="L";upd();EVPOP(event.id)});
  for(const field of ["ads","adl"]){
   const label=pop.locator("label:has(>input[data-nf="+field+"])");
   await label.waitFor();await verify(label);const was=await label.locator("input").isChecked();await switchClick(label);await verify(label);
   assert.equal(await label.locator("input").isChecked(),!was);
  }
  await pop.locator("[data-evx]").click();
  const row=p.locator('#arts .row[data-k="pm"]');
  await row.locator("label:has(>.stn)").click();
  for(const f of await row.locator(".ss").all().then(a=>a.slice(0,2)))await f.locator("..").click();
  const title=row.locator(".old-stent-single");assert.equal(await title.getAttribute("title"),tip);assert.equal(await title.isVisible(),true);await title.click();
  await verify(title);assert.equal(await title.locator("input").isChecked(),true);
  console.log("PASS LUCAS/sinus 100/125/150×light/dark; capFix after actual toggle; Undo/reopen; whole one-stent tooltip");
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{const task=process.argv[2];if(task==="matrix")await matrix(b);else if(task==="events")await events(b);else await navigation(b);assert.deepEqual(errors,[])}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
