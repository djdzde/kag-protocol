const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs");
const {chromium}=require("playwright");
const {open,realCopy,errors,expose,add,group,ready,settle,legacy,choose,switchOstia,recan,exchange,physiology,setEvent}=require("./qa.cjs");
const file=path.resolve(process.env.KAG),out=process.env.QA_OUT||"/tmp/kag-wire-mixed";
fs.mkdirSync(out,{recursive:true});
const dual=p=>p.locator("#wireDual"),panel=(p,b)=>p.locator('.wire-basin[data-basin="'+b+'"]');
const output=p=>p.locator("#o2").inputValue(),pref=(p,b)=>p.locator(b==="R"?"#wirePrefR":"#wirePref").inputValue();
async function state(p,b){
 return panel(p,b).evaluate(e=>{
  const sel=e.querySelector('button[aria-pressed=true]');
  return{n:+sel?.dataset.wire,minimum:+e.dataset.minimum,limit:+e.dataset.limit,fixed:e.hasAttribute("data-fixed"),buttons:[...e.querySelectorAll("button:not([hidden])")].map(x=>[+x.dataset.wire,x.disabled,x.classList.contains("wpale")])};
 });
}
async function count(p,b,n){
 const button=panel(p,b).locator('[data-wire="'+n+'"]');
 assert.ok(await button.isEnabled(),JSON.stringify(await state(p,b)));
 await button.click();await settle(p);
 assert.equal((await state(p,b)).n,n);assert.equal(await pref(p,b),String(n));
}
const copy=async p=>{const t=await output(p);assert.equal(await realCopy(p),t);return t};
const del=async(p,e)=>{await e.locator('[data-del="1"]').click();await settle(p)};
const parts=t=>{const i=t.search(/(?:Далее, )?проводниковый катетер[^.]*установлен в устье (?:ПКА|правой коронарной артерии \(ПКА\))/i);assert.ok(i>=0,t);return[t.slice(0,i),t.slice(i)]};
const failures=[];
async function run(b,name,fn){if(process.env.ONLY&&!name.includes(process.env.ONLY))return;const p=await open(b,file);await p.emulateMedia({reducedMotion:"reduce"});try{await fn(p);console.log("PASS",name)}catch(e){e.message=name+": "+e.message;failures.push(e);console.error("FAIL",name,e)}finally{await p.close()}}
async function sample(p){
 assert.ok(await group(p,"pm","dv","cul"));
 const left=await add(p,"ov");
 await expose(p,"zbv");
 const right=await add(p,"pka","zmzhv");
 await p.evaluate(()=>{$('#c2on').checked=true;$('#cat2').value='JR 4,0';upd();setTab("in")});await ready(p);
 return {left,right};
}
async function layout(p,b){
 const viewport=p.viewportSize();
 const card=p.locator(".card.gs:has(#cat)>.line").first();
 for(const width of [1632,1000])for(const theme of ["light","dark"])for(const z of [1,1.1,1.25,1.5]){
  await p.setViewportSize({width,height:1100});await p.evaluate(({theme,z})=>{document.documentElement.dataset.theme=theme;window.ZM=z;document.documentElement.style.setProperty("--zm",String(z));fit()},{theme,z});
  await card.scrollIntoViewIfNeeded();
  const l=await panel(p,"L").boundingBox(),r=await panel(p,"R").boundingBox(),c=await card.boundingBox();
  assert.ok(l.x>=c.x&&r.x+r.width<=c.x+c.width+1&&r.x>=l.x+l.width&&Math.abs(l.y-r.y)<1,JSON.stringify({l,r,c,width,theme,z}));
  if(width===1632)await card.screenshot({path:path.join(out,b+"-"+theme+"-"+z+".png"),animations:"disabled"});
 }
 await p.setViewportSize(viewport);await p.evaluate(()=>{window.ZM=1;document.documentElement.style.setProperty("--zm","1");fit()});
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||await require('@sparticuz/chromium').executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  await run(b,"approved 2/1 → 3/2, isolated text, layout, delete/Undo/RESET",async p=>{
   assert.equal(await dual(p).isVisible(),false);const {left,right}=await sample(p);
   assert.ok(await dual(p).isVisible());
   assert.deepEqual((await state(p,"L")).buttons,[[1,true,true],[2,false,false],[3,false,false]]);
   assert.deepEqual((await state(p,"R")).buttons,[[1,false,false],[2,false,false]]);
   assert.equal((await state(p,"L")).n,2);assert.equal((await state(p,"R")).n,1);
   const one=parts(await copy(p));assert.doesNotMatch(one[1],/второй проводник|третий проводник/i);
   await layout(p,"L2-R1");
   await count(p,"L",3);const two=parts(await copy(p));assert.match(two[0],/третий проводник/i);assert.equal(two[1],one[1]);
   await count(p,"R",2);const three=parts(await copy(p));assert.equal(three[0],two[0]);assert.match(three[1],/второй проводник/i);assert.doesNotMatch(three[1],/третий проводник/i);
   await layout(p,"L3-R2");
   await del(p,left);assert.equal((await state(p,"L")).limit,2);assert.equal((await state(p,"L")).n,2);assert.equal((await state(p,"R")).n,2);assert.equal(await pref(p,"L"),"3");
   await p.locator('#undo').click();await settle(p);assert.equal((await state(p,"L")).n,3);assert.equal((await state(p,"R")).n,2);assert.deepEqual(parts(await copy(p)),three);
   await del(p,right);assert.equal(await dual(p).isVisible(),false);assert.equal((await legacy(p)).n,3);
   await p.locator('#undo').click();await settle(p);assert.equal((await state(p,"R")).n,2);assert.equal((await state(p,"L")).n,3);
   await p.locator('#clear-pci').click();await p.locator('#clear-pci').click();await settle(p);assert.equal(await dual(p).isVisible(),false);assert.equal(await pref(p,"R"),"1");assert.equal(await pref(p,"L"),"1");
   await p.locator('#undo').click();await settle(p);assert.equal((await state(p,"L")).n,3);assert.equal((await state(p,"R")).n,2);
   await p.locator('#rst').click();await p.locator('#rst').click();await settle(p);assert.equal(await dual(p).isVisible(),false);assert.equal(await pref(p,"R"),"1");assert.equal(await pref(p,"L"),"1");
  });
  await run(b,"symmetric forced RCA 2 does not force LCA 2",async p=>{
   assert.ok(await group(p,"pka","zbv","cul"));await add(p,"pm","dv");await ready(p);
   assert.equal((await state(p,"L")).n,1);assert.equal((await state(p,"R")).n,2);
   assert.equal((await state(p,"R")).minimum,2);assert.equal((await state(p,"R")).limit,2);
   await count(p,"L",2);assert.equal((await state(p,"R")).n,2);await copy(p);
  });
  await run(b,"symmetric RCA eligibility 1→2→3 while LCA stays independent",async p=>{
   for(const k of ["zmzhv","zbv","zbv2"])await add(p,k);
   await add(p,"pm","dv");await ready(p);
   assert.equal((await state(p,"L")).n,1);assert.equal((await state(p,"R")).n,1);
   assert.equal((await state(p,"L")).limit,2);assert.equal((await state(p,"R")).limit,3);
   await count(p,"R",2);assert.equal((await state(p,"L")).n,1);
   await count(p,"R",3);assert.equal((await state(p,"L")).n,1);
   await count(p,"L",2);const t=await copy(p);assert.match(t,/третий проводник/i);
   assert.equal((await state(p,"L")).n,2);assert.equal((await state(p,"R")).n,3);
  });
  await run(b,"L and R both can use 3 independently",async p=>{
   for(const k of ["pm","ov","ima","zmzhv","zbv","zbv2"])await add(p,k);
   await ready(p);await count(p,"L",3);assert.equal((await state(p,"R")).n,1);await count(p,"R",3);
   const t=parts(await copy(p));assert.match(t[0],/третий проводник/i);assert.match(t[1],/третий проводник/i);
  });
  await run(b,"anatomical basins independent of two guide flag and separate left ostia",async p=>{
   await switchOstia(p);await add(p,"pm","dv");await add(p,"ov","vtk");await ready(p);
   assert.equal(await dual(p).isVisible(),false);
   await expose(p,"zbv");await add(p,"pka","zmzhv");await ready(p);assert.ok(await dual(p).isVisible());
   await p.evaluate(()=>{$("#c2on").checked=false;$("#c2on").dispatchEvent(new Event("change",{bubbles:true}))});
   await settle(p);assert.ok(await dual(p).isVisible());assert.match(await copy(p),/устье ОВ/);
  });
  await run(b,"L→R→L separate ostia, guide change, pressure wire and RotaWire",async p=>{
   await switchOstia(p);
   await add(p,"pm","dv");await expose(p,"zbv");await add(p,"pka","zmzhv");await add(p,"ov","vtk");
   await p.evaluate(()=>{for(const [k,n] of [["pm",10],["pka",20],["ov",30]])$(".srow[data-k="+k+"] .ent .eord").value=n;upd()});
   await physiology(p,"pka","fr");await setEvent(p,"ra","ov");await exchange(p,"LC",25);
   await ready(p);assert.ok(await dual(p).isVisible());await count(p,"L",2);assert.equal((await state(p,"R")).n,1);
   const t=await copy(p);assert.match(t,/устье ПМЖВ/);assert.match(t,/устье (?:ПКА|правой коронарной артерии \(ПКА\))/i);assert.match(t,/устье ОВ/);assert.match(t,/RotaWire/);assert.match(t,/измерения давления/);assert.match(t,/7F EBU 3,5/);
   assert.ok(t.indexOf("устье ПМЖВ")<t.search(/устье (?:ПКА|правой коронарной артерии \(ПКА\))/i)&&t.search(/устье (?:ПКА|правой коронарной артерии \(ПКА\))/i)<t.indexOf("устье ОВ"));
  });
  await run(b,"return R→L→R with an actual guidewire reset",async p=>{
   await switchOstia(p);await expose(p,"zbv");
   await add(p,"pka","zmzhv");await add(p,"pm","dv");await add(p,"zbv");
   await p.evaluate(()=>{for(const [k,n] of [["pka",10],["pm",20],["zbv",30]])$(".srow[data-k="+k+"] .ent .eord").value=n;upd()});
   await ready(p);assert.ok(await dual(p).isVisible());await count(p,"R",2);assert.equal((await state(p,"L")).n,1);
   const t=await copy(p),r=Array.from(t.matchAll(/устье (?:ПКА|правой коронарной артерии \(ПКА\))/gi)),l=t.indexOf("устье ПМЖВ");
   assert.equal(r.length,2,t);assert.ok(r[0].index<l&&l<r[1].index,t);
   assert.match(t.slice(r[1].index),/проводник 0,014" проведен/);assert.doesNotMatch(t.slice(r[1].index),/проводник 0,014" повторно проведен/);
  });
  await run(b,"graft and RCA CTO/aspiration preserve physical narration",async p=>{
   await p.evaluate(()=>{confirmGraftTargets(["pm"]);upd()});await add(p,"g_pm");await recan(p,"pka");await setEvent(p,"ta","pka");await ready(p);
   assert.ok(await dual(p).isVisible());const t=await copy(p);
   assert.match(t,/шунт|МКШ|ЛВГА/i);assert.match(t,/Попытки провести проводники/);assert.match(t,/тромбаспирац/i);
  });
  assert.deepEqual(errors,[]);assert.equal(failures.length,0);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
