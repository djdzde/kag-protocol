const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const {add}=require("../01-wires/qa.cjs");
const files={candidate:process.env.KAG,base:process.env.BASE},out=process.env.QA_OUT;
if(!files.candidate||!files.base||!out)throw Error("KAG BASE QA_OUT required");
fs.mkdirSync(out,{recursive:true});
const errors=[],requests=[],rows=[];
async function fixture(browser,fn,which="candidate",cfg={}){
 const {zoom=1,theme="light",...viewportCfg}=cfg;
 const c=await browser.newContext({viewport:{width:1632,height:1100},reducedMotion:"reduce",...viewportCfg}),p=await c.newPage();
 p.setDefaultTimeout(13000);p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",d=>d.accept());p.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
 try{
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(z=>localStorage.setItem("kagZoom",String(z)),zoom);
  await p.goto(pathToFileURL(path.resolve(files[which])).href);
  await (await c.newCDPSession(p)).send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
  await p.evaluate(theme=>{document.documentElement.dataset.theme=theme;window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();$("#stent").checked=true;upd()},theme);
  return await fn(p);
 }finally{await c.close()}
}
const pop=p=>p.locator("#evpop"),close=p=>pop(p).locator("[data-evx]").click(),chip=(p,id)=>p.locator('#stline .mb.ev[data-seq="v-'+id+'"]'),open=(p,id)=>chip(p,id).click(),grade=(p,v)=>pop(p).locator('[data-gptimi="'+v+'"]').click(),selected=(p,v)=>pop(p).locator('[data-gptimi="'+v+'"]').getAttribute("aria-pressed");
async function addEvent(p,type,vessel,order,fields={}){
 return p.evaluate(({type,vessel,order,fields})=>{const x=EVADD(type,vessel);if(order!=null)$(".evo",x.d).value=String(order);
  for(const [k,v] of Object.entries(fields))if(k==="nrof")x.d.dataset.nrof=v;else $("."+k,x.d).value=v;
  upd();return x.id},{type,vessel,order,fields});
}
async function stents(p,ops){
 const rows=[];
 for(const [k,num] of ops){const e=await add(p,k);rows.push([k,await e.getAttribute("data-seq"),num])}
 await p.evaluate(rows=>{for(const [k,seq,num] of rows)$(`.srow[data-k="${k}"] .ent[data-seq="${seq}"] .eord`).value=String(num);upd()},rows);
}
const read=(p,id="o2")=>p.locator("#"+id).inputValue();
const control=t=>[...t.matchAll(/На контрольной ангиограмме[^.]+\./g)].map(m=>m[0]);
const roman=["0","I","II","III"];
const check=(t,a,v)=>assert.match(t,new RegExp(a+" TIMI "+v+"[.,;]"),t);
async function nr(p,k,order,nk="n0",nrr="2",pap=true){return addEvent(p,"nr",k,order,{nrk:nk,nrr,d_pap:pap?"1":""})}
function flowPrefix(t){assert.match(t,/Интракоронарно введен папаверин с восстановлением кровотока до TIMI II\./);assert.match(t,/Начата внутривенная инфузия эптифибатида \(Интегрилин\) по схеме \(см\. запись анестезиолога\)\./);assert.doesNotMatch(t,/на фоне инфузии|эптифибатида[^.]*восстановлением/i);}
async function sample(p){
 await p.evaluate(()=>{const r=row("pm");$(".occ",r).checked=true;$(".ot",r).value="a";$$(".oc",r)[0].checked=true;$("#oks").checked=true;upd()});
 await stents(p,[["pm",10],["pm",20]]);
 const id=await nr(p,"pm",30);
 await open(p,id);await pop(p).locator("[data-nrgp]").click();
 await pop(p).waitFor();await close(p);
 return await p.evaluate(()=>window.EVL.find(x=>x.t==="gp"&&!x.prim).id);
}
async function gp(p,order,properties){return addEvent(p,"gp",null,order,properties)}
async function mode(p,s){await p.locator("#km-toggle").click();await p.locator('[data-kmode="'+s+'"]').click()}
async function nativeCopy(p,id){
 const q=await p.context().newPage();
 try{
  await q.goto("data:text/html,<textarea aria-label='buffer'></textarea>");
  const t=q.getByRole("textbox");await t.fill("independent");await t.selectText();await q.keyboard.press("Control+c");
  await p.bringToFront();await p.evaluate(()=>setTab("out"));
  const f=p.locator("#"+id);
  if(await f.isVisible()){await f.focus();await f.selectText()}
  else await p.evaluate(id=>{const e=$('[data-own-content='+id+']'),r=document.createRange(),s=getSelection();e.focus();r.selectNodeContents(e);s.removeAllRanges();s.addRange(r)},id);
  await p.keyboard.press("Control+c");await q.bringToFront();await t.fill("");await t.focus();await q.keyboard.press("Control+v");
  return await t.inputValue()
 }finally{await q.close();await p.bringToFront()}
}
async function group(b,name,fn,which,cfg){
 if(process.env.ONLY&&!new RegExp(process.env.ONLY,"i").test(name))return;
 try{await fixture(b,fn,which,cfg);rows.push({name,pass:true});console.log("PASS",name)}catch(e){rows.push({name,pass:false,error:String(e.stack||e)});console.error("FAIL",name,e)}
}
async function main(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
  await group(b,"real LAD case: no-reflow card linked GP, grades 0/I/II/III, blank and undo",async p=>{
   const id=await sample(p),legacy=await read(p);
   flowPrefix(legacy);check(control(legacy).at(-1),"ПМЖВ","II");
   await open(p,id);assert.equal(await selected(p,""),"true");assert.equal(await pop(p).locator(".gp-timi-target").count(),0);
   await pop(p).screenshot({path:path.join(out,"GP-unset.png")});
   for(const v of [0,1,2,3]){
    await grade(p,String(v));assert.equal(await selected(p,String(v)),"true");const t=await read(p);flowPrefix(t);check(control(t).at(-1),"ПМЖВ",roman[v]);
    const oldNoReflow=await p.evaluate(()=>window.EVL.find(z=>z.t==="nr").fin);assert.equal(oldNoReflow,2);
   }
   await pop(p).screenshot({path:path.join(out,"GP-TIMI-III.png")});
   fs.writeFileSync(path.join(out,"synthetic-LAD.txt"),(await read(p))+"\n");
   await grade(p,"");assert.equal(await read(p),legacy);
   await close(p);await p.locator("#undo").click();check(control(await read(p)).at(-1),"ПМЖВ","III");
   await open(p,id);assert.equal(await selected(p,"3"),"true");await pop(p).locator("[data-evdel]").click();
   check(control(await read(p)).at(-1),"ПМЖВ","II");await p.locator("#undo").click();
   check(control(await read(p)).at(-1),"ПМЖВ","III");
   await p.locator("#clear-pci").click();await p.locator("#clear-pci").click();
   assert.equal(await p.locator("#evts .evt").count(),0);assert.equal(await read(p),"");
   await p.locator("#undo").click();check(control(await read(p)).at(-1),"ПМЖВ","III");
   await p.evaluate(()=>RESET());assert.equal(await p.locator("#evts .evt").count(),0);
  });
  await group(b,"standalone uncertain artery, no silent choice or propagation",async p=>{
   await stents(p,[["pm",10],["ov",20]]);
   await nr(p,"pm",30);await nr(p,"ov",31,"n1","0",false);
   const id=await gp(p,40);
   await open(p,id);assert.equal(await pop(p).locator(".gp-timi-target").count(),0);const legacy=await read(p);await grade(p,"3");
   const select=pop(p).locator(".gp-timi-target");
   assert.deepEqual(await select.locator("option").evaluateAll(els=>els.map(e=>e.value)),["","pm","ov"]);
   assert.equal(await read(p),legacy);await select.click();await p.locator('#accpop .aci[data-v="pm"]').click();let c=control(await read(p)).at(-1);
   check(c,"ПМЖВ","III");check(c,"ОВ","I");
   await select.click();await p.locator('#accpop .aci[data-v="ov"]').click();c=control(await read(p)).at(-1);check(c,"ПМЖВ","II");check(c,"ОВ","III");
   await grade(p,"");assert.equal(await pop(p).locator(".gp-timi-target").count(),0);assert.equal(await read(p),legacy);
  });
  await group(b,"later no-reflow supersedes GP, and recovery supersedes deterioration",async p=>{
   await stents(p,[["pm",10]]);const n=await nr(p,"pm",20);const g=await gp(p,30,{nrof:n});
   await open(p,g);await grade(p,"3");await close(p);
   await nr(p,"pm",40,"n1","0",false);check(control(await read(p)).at(-1),"ПМЖВ","I");
   await nr(p,"pm",50,"n1","3",false);check(control(await read(p)).at(-1),"ПМЖВ","III");
   flowPrefix(await read(p));
  });
  await group(b,"independent LAD/RCA and earlier re-entry control",async p=>{
   await stents(p,[["pm",10],["pka",30],["pm",50]]);
   const lead=await nr(p,"pm",15),g=await gp(p,55,{nrof:lead});
   await nr(p,"pka",35,"sf","0",false);await open(p,g);await grade(p,"3");const cs=control(await read(p));
   assert.equal(cs.length,3,cs.join("\n"));check(cs[0],"ПМЖВ","II");check(cs[1],"ПКА","II");check(cs[2],"ПМЖВ","III");
   await close(p);
   await p.evaluate(id=>{const f=window.EVBY[id];const d=$(".srow[data-k=pm] .ent");stMove(f,d,true);upd()},g);
   const after=control(await read(p));
   // It was moved ahead of its linked no-reflow. No new observation is inferred.
   assert(after.every(c=>!/ПМЖВ TIMI III/.test(c)),after.join("\n"));await open(p,g);assert.match(await pop(p).textContent(),/финальный TIMI не учтён/i);
  });
  for(const [parent,child,pa,ch] of [["pm","dv","ПМЖВ","ДВ"],["ov","vtk","ОВ","ВТК"],["pka","zbv","ПКА","ЗБВ"]]){
   await group(b,"direct parent/branch independent "+parent+"/"+child,async p=>{
    await stents(p,[[parent,10],[child,20]]);
    const n=await nr(p,parent,30);await nr(p,child,32,"n1","0",false);
    const g=await gp(p,35,{nrof:n});await open(p,g);await grade(p,"3");
    const c=control(await read(p)).at(-1);check(c,pa,"III");check(c,ch,"I");
   });
  }
  await group(b,"anomalous common ostium does not transfer observation",async p=>{
   await p.locator("#kag-anomaly-toggle").click();const m=p.locator("#kag-anomaly-editor");
   for(const [name,v] of Object.entries({artery:"ov",origin:"right-sinus",ostium:"common"}))await m.locator('[name="'+name+'"]').selectOption(v);
   await m.locator("button[type=submit]").click();await m.waitFor({state:"hidden"});
   await stents(p,[["ov",10],["pka",30]]);
   const a=await nr(p,"ov",15),g=await gp(p,20,{nrof:a});
   await nr(p,"pka",35,"n1","0",false);
   await open(p,g);await grade(p,"3");const cs=control(await read(p));
   check(cs[0],"ОВ","III");check(cs.at(-1),"ПКА","I");
  });
  await group(b,"DE + GP + aspiration: combined infusion once, later aspiration wins",async p=>{
   await stents(p,[["pm",10]]);const d=await addEvent(p,"de","pm",20,{dei:"b"}),g=await gp(p,30,{nrof:d});
   await addEvent(p,"ta","pm",40,{tat:"1"});
   await open(p,g);await grade(p,"3");const t=await read(p);
   assert.equal((t.match(/инфузия эптифибатида/gi)||[]).length,1,t);
   assert.match(t,/выполнена мануальная тромбаспирация.*TIMI I\./);check(control(t).at(-1),"ПМЖВ","I");
  });
  await group(b,"primary ACS capsule without manual position: clear, update, undo",async p=>{
   await stents(p,[["pm",10]]);
   await p.evaluate(()=>{const r=row("pm");$(".occ",r).checked=true;$(".ot",r).value="a";$$(".oc",r)[0].checked=true;$("#oks").checked=true;upd();const c=$(".srow[data-k=pm] .acs .gp");c.click();upd()});
   const id="gp-pm";await open(p,id);
   assert.equal(await selected(p,""),"true");
   await grade(p,"0");assert.equal(await pop(p).locator(".gp-timi-target").count(),0);check(control(await read(p)).at(-1),"ПМЖВ","0");
   await pop(p).locator("[data-evdel]").click();assert.equal(await p.locator(".srow[data-k=pm] .gptimi").inputValue(),"");await p.locator("#undo").click();
   check(control(await read(p)).at(-1),"ПМЖВ","0");
  });
  for(const m of ["dual","one","pci"])await group(b,"native clipboard mode "+m,async p=>{
   const id=await sample(p);await open(p,id);await grade(p,"3");await close(p);
   if(m!=="dual")await mode(p,m);
   const field="o2";
   const expected=await p.evaluate(id=>OwnText.copyValue(id),field);const copied=await nativeCopy(p,field);
   assert.equal(copied,expected);check(control(copied).at(-1),"ПМЖВ","III");flowPrefix(copied);
  });
  await group(b,"unobserved branch is not assigned the GP grade",async p=>{
   await stents(p,[["pm",10],["dv",20]]);
   const lead=await nr(p,"pm",30),g=await gp(p,35,{nrof:lead});
   await open(p,g);await grade(p,"0");
   const c=control(await read(p)).at(-1);check(c,"ПМЖВ","0");assert.doesNotMatch(c,/ДВ/);
  });
  await group(b,"saved OwnText and native clipboard survive TIMI and Undo",async p=>{
   const id=await sample(p);await open(p,id);await grade(p,"3");await close(p);
   await p.evaluate(()=>{OwnText.add("o2",OwnText.protocolEnd,"Синтетическое примечание для проверки.");upd()});
   const before=await nativeCopy(p,"o2");check(control(before).at(-1),"ПМЖВ","III");assert.match(before,/Синтетическое примечание/);
   await p.evaluate(()=>setTab("in"));await open(p,id);await grade(p,"1");await close(p);
   const after=await nativeCopy(p,"o2");check(control(after).at(-1),"ПМЖВ","I");assert.match(after,/Синтетическое примечание/);
   await p.locator("#undo").click();assert.equal(await nativeCopy(p,"o2"),before);
  });
  await group(b,"manual comparison preserves old text until explicitly updated",async p=>{
   const id=await sample(p);await open(p,id);await grade(p,"3");await close(p);
   await p.evaluate(()=>setTab("out"));const field=p.locator("#o2"),manual=(await field.inputValue())+"\nСинтетическая ручная запись.";
   await field.fill(manual);await field.press("Tab");
   await p.evaluate(()=>setTab("in"));await open(p,id);await grade(p,"1");
   await p.locator("#manual-text-review").waitFor();
   assert.equal(await read(p),manual);
   await p.locator("#manual-text-show").click();
   const local=p.locator('#manual-text-compare [data-manual-text-field=o2]');
   assert.match(await local.locator(".manual-text-old").textContent(),/ПМЖВ TIMI III/);
   assert.match(await local.locator(".manual-text-new").textContent(),/ПМЖВ TIMI I[.,;]/);
   await p.locator("#manual-text-update").click();
   const copied=await nativeCopy(p,"o2");check(control(copied).at(-1),"ПМЖВ","I");assert.doesNotMatch(copied,/Синтетическая ручная запись/);
  });
  for(const z of [1,1.1,1.25,1.5])for(const theme of ["light","dark"])await group(b,`layout ${Math.round(z*100)}% ${theme} real mouse`,async p=>{
   await stents(p,[["pm",10]]);const g=await gp(p,20);await open(p,g);
   const verify=()=>pop(p).evaluate(x=>{
    const r=x.getBoundingClientRect();return r.top>=0&&r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&[...x.querySelectorAll("[data-gptimi]")].every(b=>{
     const q=b.getBoundingClientRect();return document.elementFromPoint(q.x+q.width/2,q.y+q.height/2)===b
    })
   });
   assert(await verify());assert.equal(await selected(p,""),"true");
   await grade(p,"3");assert(await verify());assert.equal(await selected(p,"3"),"true");
   if(z===1.5)await pop(p).screenshot({path:path.join(out,"150-"+theme+".png")});
   await p.keyboard.press("Escape");assert.equal(await pop(p).count(),0);
  },"candidate",{zoom:z,theme,viewport:{width:1366,height:768}});
  await group(b,"exact six output parity with unset TIMI including warning",async p=>{
   await sample(p);
   const get=p=>p.evaluate(()=>Object.fromEntries(["o1","o2","o3","o4","o5","o6"].map(id=>[id,$("#"+id).value]).concat([["warn",WARN.map(x=>x.t)]])));
   const expected=await fixture(b,async p=>{await sample(p);return get(p)},"base");assert.deepEqual(await get(p),expected);
  });
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);assert(rows.every(r=>r.pass),JSON.stringify(rows.filter(r=>!r.pass)));
  console.log("Total",rows.length,"scenario groups; 0 JS errors, 0 HTTP");
 }finally{fs.writeFileSync(path.join(out,"groups.json"),JSON.stringify({rows,errors,requests},null,2)+"\n");await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
