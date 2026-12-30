const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const {group,realCopy}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const files={old:process.env.BASE,new:process.env.KAG},dest=process.env.QA_OUT;
if(!files.old||!files.new||!dest)throw Error("BASE, KAG, QA_OUT required");
fs.mkdirSync(dest,{recursive:true});
const errors=[],requests=[],passed=[],failed=[];
const r=(p,k)=>p.locator('#arts .row[data-k="'+k+'"]');
const e=(p,k)=>p.locator('.srow[data-k="'+k+'"] .ent').last();
const reset=p=>p.evaluate(()=>{
 window._ETR=1;window.HLON=0;
 Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;
 RESET();delete $("#cl").dataset.t;defCol();$("#stent").checked=true;setTab("in");upd();
 const trace=window.qaKissTrace||=(new Map());
 trace.clear();
 if(!window.qaKissInstalled){window.qaKissInstalled=true;const original=applySavedKissAuto;applySavedKissAuto=(card,source,plan)=>{
  trace.set(card.dataset.seq,source?JSON.parse(JSON.stringify(source)):null);return original(card,source,plan);
 }}
});
async function open(b,key){
 const c=await b.newContext({viewport:{width:1632,height:1100},reducedMotion:"reduce"}),p=await c.newPage();
 p.setDefaultTimeout(45000);
 p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",x=>x.accept());p.on("request",x=>{if(/^https?:/.test(x.url()))requests.push(x.url())});
 await p.route(/^https?:/,x=>x.abort());
 await p.goto(pathToFileURL(path.resolve(files[key])).href,{waitUntil:"domcontentloaded"});
 await (await c.newCDPSession(p)).send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 return p;
}
async function result(p,k){
 return p.evaluate(k=>({
  out:Object.fromEntries(["o1","o2","o3","o4","o5","o6"].map(id=>[id,$("#"+id).value])),
  model:k&&(()=>{const o=R(row(k));return {v:o.v,lk:o.lk,les:LES(o)}})(),
  implants:sl().filter(x=>!x.fail).map(({k,ix,b,b2,p,q,xt,xb,tr1,tb,tt,ean,sqx})=>({k,ix,b,b2,p,q,xt,xb,tr1,tb,tt,ean,sqx})),
  kiss:[...window.qaKissTrace],
  iv:(window.IVL||[]).map(x=>[x.k,x.ks,x.ph]),
  fallback:window.GENFB||0
 }),k);
}
const prep=t=>Array.from(t.matchAll(/выполнена предилатация [^.\n]+/gi),m=>m[0]);
const prepOnly=t=>t.replace(/выполнена предилатация [^.\n]+/gi,"<selected predilatation sites>");
function sameOutsideLocation(a,b,name,mask=prepOnly){
 assert.deepEqual(b.model,a.model,name+" LES and selected KAG inputs");
 assert.deepEqual(b.implants,a.implants,name+" physical coverage/balloon values");
 assert.deepEqual(b.kiss,a.kiss,name+" exact structured kissing source");
 assert.deepEqual(b.iv,a.iv,name+" imaging/ribbon source");
 assert.equal(a.fallback,0,name+" base no fallback");assert.equal(b.fallback,0,name+" candidate no fallback");
 for(const id of Object.keys(a.out))assert.equal(id==="o1"||id==="o3"?b.out[id]:mask(b.out[id]),id==="o1"||id==="o3"?a.out[id]:mask(a.out[id]),name+" outside selected predilatation wording: "+id);
}
function report(name,a,b){
 fs.writeFileSync(path.join(dest,name+".json"),JSON.stringify({baseline:a,candidate:b},null,2)+"\n");
 console.log("PASS",name,JSON.stringify(prep(b.out.o2)));passed.push(name);
}
const marked=(t,q)=>assert.ok(prep(t).some(s=>s.includes(q)),t);
async function addReal(p,k,where,pre="25"){
 const row=r(p,k),target=row.locator('[data-pd="'+where+'"]');await row.hover();
 if(!await target.isVisible())await row.locator(".sti").click();
 await target.click();
 const st=e(p,k);await st.locator(".ez").fill("3028");await st.locator(".ez").press("Tab");
 await st.locator(".eb").fill(pre);await st.locator(".eb").press("Tab");
 return st;
}
async function original(p){
 const row=r(p,"pka");await row.locator(".v").nth(1).fill("75");await row.locator(".v").nth(1).press("Tab");
 const link=row.locator("label:has(>.lk)").nth(1);await link.click();
 const st=await addReal(p,"pka","1");
 if(!await st.locator(".es").nth(2).isChecked())await st.locator("label:has(>.es)").nth(2).click();
 const got=await result(p,"pka");
 assert.deepEqual(got.implants.map(x=>x.ix),[[1,2]]);
 assert.deepEqual(got.model.les,[1]);assert.deepEqual(got.model.lk,[false,true]);
 assert.match(got.out.o1,/\(ПКА\): в средней и дистальной трети на протяжении стенозирована с участком стеноза до 75%/);
 return {got,link};
}
async function nativeCopy(p){
 await p.evaluate(()=>setTab("out"));const o=p.locator("#o2");await o.focus();await o.selectText();await p.keyboard.press("Control+c");
 await p.evaluate(()=>{const t=document.createElement("textarea");t.id="item10-paste";t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus()});
 await p.keyboard.press("Control+v");
 return p.evaluate(()=>{const t=$("#item10-paste"),v=t.value;t.remove();return v});
}
async function spec(p,c){
 await p.evaluate(c=>{
  const val=(e,v)=>{e.value=v};
  const open=k=>{const r=row(k);r.hidden=false;r.classList.remove("hid");return r};
  if(c.graft)confirmGraftTargets([c.graft]);
  const r=open(c.k);
  for(const [i,v] of Object.entries(c.v||{}))$$( ".v",r)[i].value=String(v);
  for(const i of c.links||[])$$( ".lk",r)[i].checked=true;
  $(".lng",r).checked=(c.links||[]).length>0&&!c.inactive;
  if(c.oc!=null){
   $(".occ",r).checked=true;$(".ot",r).value=c.acute?"a":"c";for(const i of Array.isArray(c.oc)?c.oc:[c.oc])$$( ".oc",r)[i].checked=true;
   if(c.acute)$("#oks").checked=true;
  }
  if(c.stentOc){$(".stn",r).checked=true;$(".ocs",r).checked=true;for(const i of c.stentOc)$$( ".ss",r)[i].checked=true}
  if(c.rest||c.restIx){$(".stn",r).checked=true;$(".rs",r).checked=true;for(const i of c.restIx||[1])$$( ".ss",r)[i].checked=true;$(".rv",r).value="75"}
  if(c.thr!=null){$("#oks").checked=true;$(".thr",r).checked=true;$$( ".tv",r)[c.thr].value="75"}
  if(c.ths){$("#oks").checked=true;$(".thr",r).checked=true;$(".stn",r).checked=true;$(".ths",r).checked=true;for(const i of c.ths)$$( ".ss",r)[i].checked=true}
  if(c.iv)$("#"+c.iv).checked=true;
  if(c.va!=null)$(".va",r).value=String(c.va);
  if(c.seq){for(const [k,sv,av,oc] of c.seq){const x=SQADD(r);$(".sqk",x).value=k;$(".sqv",x).value=sv??"";$(".sqav",x).value=av??"";$(".sqo",x).checked=!!oc;SQSYNC(r,c.graft)}}
  if(c.xt){
   const b=open(c.xt[0]);for(const [i,v] of Object.entries(c.xt[2]||{}))$$( ".v",b)[i].value=String(v);
   for(const i of c.xt[3]||[])$$( ".lk",b)[i].checked=true;
   $(".lng",b).checked=(c.xt[3]||[]).length>0;
  }
  upd();
  for(const x of (c.cards||[{ix:c.ix,boundary:c.boundary,b:c.b,b2:c.b2}])){
   const d=$( '.srow[data-k="'+c.k+'"]');addSt(d,c.an||x.an?"a":x.boundary!=null?"b"+x.boundary:String(x.ix[0]));
   const s=$$( ".ent",d).at(-1);for(const [i,q] of $$( ".es",s).entries())q.checked=x.boundary==null&&x.ix.includes(i);
   val($(".ez",s),"3028");$(".ez",s).blur();
   if(c.k==="tr"&&!c.xt)$(".tr1",s).checked=false;
   if(c.xt){$(".etx",s).checked=true;$(".exb",s).value=c.xt[0];$(".ext",s).value=String(c.xt[1])}
   val($(".eb",s),x.b??"2,5");val($(".eq",s),x.p??"12");$(".eb",s).dataset.u="1";$(".eq",s).dataset.u="1";
   if(x.b2){$(".pre2on",s).checked=true;val($(".eb2",s),x.b2);val($(".eq2",s),"14")}
   upd();
   if(x.sqx){$(".esq",s).value=x.sqx;upd()}
  }
 },c);
 return result(p,c.k);
}
async function anomaly(p,disjoint=false){
 await p.locator("#kag-anomaly-toggle").click();const menu=p.locator("#kag-anomaly-editor");
 await menu.locator('[name="artery"]').selectOption("ov");
 await menu.locator('[name="origin"]').selectOption("right-sinus");
 await menu.locator('[name="ostium"]').selectOption("separate");
 await menu.locator('[type="submit"]').click();await menu.waitFor({state:"hidden"});
 return spec(p,{k:"ov",v:{1:75},links:[1],ix:disjoint?[0]:[1,2]});
}
const cases={
 "rca-boundary-pc":{k:"pka",v:{0:75},links:[0],boundary:0,expected:"стеноза проксимальной и средней трети ПКА"},
 "rca-middle-only":{k:"pka",v:{1:75},links:[1],ix:[1],equals:true,expected:"стеноза средней трети ПКА"},
 "rca-distal-only":{k:"pka",v:{1:75},links:[1],ix:[2],equals:true,expected:"стеноза дистальной трети ПКА"},
 "rca-cover-continuation-without-other-third":{k:"pka",v:{0:75},links:[0],ix:[1,2],expected:"стеноза средней трети ПКА"},
 "rca-reverse-anchor":{k:"pka",v:{2:75},links:[1],ix:[1,2],expected:"стеноза средней и дистальной трети ПКА"},
 "rca-two-links-partial":{k:"pka",v:{0:75},links:[0,1],ix:[1,2],expected:"стеноза средней и дистальной трети ПКА",equals:true},
 "rca-two-links-all":{k:"pka",v:{1:75},links:[0,1],ix:[0,1,2],expected:"пораженных сегментов ПКА"},
 "rca-middle-focal":{k:"pka",v:{1:75},ix:[1,2],equals:true,expected:"стеноза средней трети ПКА"},
 "rca-inactive-link":{k:"pka",v:{1:75},links:[1],inactive:true,ix:[1,2],equals:true,expected:"стеноза средней трети ПКА"},
 "rca-two-distinct-foci":{k:"pka",v:{0:60,2:90},ix:[0,2],equals:true,expected:"стенозов проксимальной и дистальной трети ПКА"},
 "rca-no-anchor":{k:"pka",v:{},links:[1],ix:[1,2],expected:"в средней и дистальной третях ПКА",neutral:true},
 "rca-zero-not-anchor":{k:"pka",v:{1:0},links:[1],ix:[1,2],expected:"в средней и дистальной третях ПКА",neutral:true},
 "rca-disjoint":{k:"pka",v:{1:75},links:[1],ix:[0],expected:"в проксимальной трети ПКА",neutral:true},
 "rca-no-anchor-all":{k:"pka",v:{},links:[0,1],ix:[0,1,2],expected:"в проксимальной, средней и дистальной третях ПКА",neutral:true},
 "diagonal-disjoint":{k:"dv",v:{0:75},links:[0],ix:[2],expected:"в дистальной трети",neutral:true},
 "graft-disjoint":{k:"g_pm",graft:"pm",v:{1:75},links:[1],ix:[0],expected:"в проксимальной трети МКШ",neutral:true},
 "no-anchor-two-balloons":{k:"pka",v:{},ix:[1,2],b2:"3,0",paired:true,neutral:true,expected:"в средней и дистальной третях ПКА"},
 "mixed-disjoint-balloons":{k:"pka",v:{1:75},links:[1],cards:[{ix:[0],b:"2,0"},{ix:[1,2],b:"2,5"}],expected:"стеноза средней и дистальной трети ПКА",mixed:true},
  "rca-no-balloon":{k:"pka",v:{1:75},links:[1],ix:[1,2],b:"",equals:true,noPrep:true},
 "left-main":{k:"tr",v:{1:75},links:[1],ix:[1,2],expected:"стеноза среднего и дистального сегментов"},
 "lad-linked":{k:"pm",v:{1:85},links:[1],ix:[1,2],expected:"стеноза средней и дистальной трети",iv:"ivus",ivFirst:true},
 "lad-90-first-balloon":{k:"pm",v:{1:90},links:[1],ix:[1,2],expected:"стеноза средней и дистальной трети",iv:"ivus",ivFirst:false},
 "lcx-linked":{k:"ov",v:{1:75},links:[1],ix:[1,2],expected:"стеноза средней и дистальной трети"},
 "diagonal-linked":{k:"dv",v:{0:75},links:[0],ix:[0,1],expected:"стеноза проксимальной и средней трети"},
 "obtuse-marginal-linked":{k:"vtk",v:{0:75},links:[0],ix:[0,1],expected:"стеноза проксимальной и средней трети"},
 "pda-linked":{k:"zmzhv",v:{0:75},links:[0],ix:[0,1],expected:"стеноза проксимальной и средней трети"},
 "posterolateral-linked":{k:"zbv",v:{0:75},links:[0],ix:[0,1],expected:"стеноза проксимальной и средней трети"},
 "graft-focal":{k:"g_pm",graft:"pm",v:{1:75},ix:[1,2],equals:true},
 "graft-anastomosis-empty":{k:"g_pm",graft:"pm",v:{},an:true,ix:[0],equals:true,noPrep:true},
 "graft-anastomosis-confirmed":{k:"g_pm",graft:"pm",v:{},an:true,va:75,ix:[0],equals:true,expected:"стеноза анастомоза МКШ"},
 "graft-anastomosis-disjoint":{k:"g_pm",graft:"pm",v:{},va:75,ix:[0],neutral:true,expected:"в проксимальной трети МКШ"},
 "graft-linked":{k:"g_pm",graft:"pm",v:{1:75},links:[1],ix:[1,2],expected:"стеноза средней и дистальной трети МКШ"},
 "chronic-occlusion":{k:"pka",v:{1:75},links:[1],ix:[1,2],oc:2,expected:"реканализированного участка дистальной трети ПКА и стеноза средней трети ПКА"},
 "after-recanalization-zero":{k:"pka",v:{2:0},oc:1,cards:[{ix:[1],b:"2,0"},{ix:[2],b:"2,5"}],expected:"в дистальном сегменте ПКА",afterRecan:true},
 "acute-occlusion":{k:"pka",v:{1:75},links:[1],ix:[1,2],oc:2,acute:true,expected:"стеноза средней трети ПКА и зоны окклюзии дистальной трети ПКА"},
 "restenosis":{k:"pka",v:{1:75},links:[1],ix:[1,2],rest:true,equals:true,expected:"рестеноза в стенте"},
 "thrombus-without-stenosis":{k:"pka",v:{},links:[1],ix:[1,2],thr:1,equals:true},
 "same-balloon-overlap":{k:"pka",v:{1:75},links:[1],cards:[{ix:[1]},{boundary:1}],expected:"стеноза средней и дистальной трети"},
 "two-balloon-same-site":{k:"pka",v:{1:75},links:[1],ix:[1,2],b2:"3,0",paired:true,expected:"стеноза средней и дистальной трети"},
 "two-balloon-overlap":{k:"pka",v:{1:75},links:[1],cards:[{ix:[1],b2:"3,0"},{boundary:1}],separate:true,expected:"стеноза средней и дистальной трети"},
 "crossover-no-false-side":{k:"pm",v:{1:75},links:[1],ix:[1,2],xt:["dv",0,{},[0]],expected:"стеноза средней и дистальной трети",noSide:true}
};
async function run(name,fn){if(process.env.MATCH&&!new RegExp(process.env.MATCH).test(name))return;
 try{await fn()}catch(err){console.error("FAIL",name,err.stack);failed.push({name,error:String(err.stack)})}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]});
 try{
  const a=await open(b,"old"),z=await open(b,"new");
  const pair=async setup=>{await reset(a);const old=await setup(a);await reset(z);return [old,await setup(z)]};
  await run("original-real-clipboard-undo",async()=>{
   const [old,nu]=await pair(original),x=old.got,y=nu.got;
   const want="Баллонным катетером (БК) 2,5 мм выполнена предилатация стеноза средней и дистальной трети ПКА давлением 12 атм.";
   const bad=want.replace("средней и дистальной","средней");
   assert.ok(x.out.o2.includes(want),x.out.o2);
   assert.ok(y.out.o2.includes(want),y.out.o2);sameOutsideLocation(x,y,"original");
   await z.evaluate(()=>setTab("out"));assert.equal(await realCopy(z),y.out.o2);assert.equal(await nativeCopy(z),y.out.o2);
   await z.evaluate(()=>setTab("in"));await nu.link.click();assert.ok((await result(z,"pka")).out.o2.includes(bad));
   await z.locator("#undo").click();assert.deepEqual((await result(z,"pka")).out,y.out);
   assert.equal(await nativeCopy(z),y.out.o2);report("original-real-clipboard-undo",x,y);
  });
  await run("P1-real-disjoint-clear-copy-undo",async()=>{
   const scenario=async(p)=>{
    const row=r(p,"pka");await row.locator(".v").nth(1).fill("75");await row.locator(".v").nth(1).press("Tab");
    await row.locator("label:has(>.lk)").nth(1).click();
    const st=await addReal(p,"pka","0");
    const disjoint=await result(p,"pka");assert.deepEqual(disjoint.implants[0].ix,[0]);
    await st.locator("label:has(>.es)").nth(1).click();
    await st.locator("label:has(>.es)").nth(0).click();
    await st.locator("label:has(>.es)").nth(2).click();
    const filled=await result(p,"pka");assert.deepEqual(filled.implants[0].ix,[1,2]);
    await row.locator(".v").nth(1).fill("");await row.locator(".v").nth(1).press("Tab");
    const cleared=await result(p,"pka");assert.deepEqual(cleared.model.les,[]);
    await p.evaluate(()=>setTab("out"));assert.equal(await realCopy(p),cleared.out.o2);assert.equal(await nativeCopy(p),cleared.out.o2);
    await p.evaluate(()=>setTab("in"));await p.locator("#undo").click();
    assert.deepEqual((await result(p,"pka")).out,filled.out);
    return {disjoint,filled,cleared};
   };
   const [x,y]=await pair(scenario);
   marked(x.disjoint.out.o2,"стеноза проксимальной трети ПКА");marked(x.cleared.out.o2,"стеноза средней и дистальной трети ПКА");
   marked(y.disjoint.out.o2,"в проксимальной трети ПКА");marked(y.cleared.out.o2,"в средней и дистальной третях ПКА");
   assert.match(y.cleared.out.o1,/стенотического поражения не выявлено/);
   assert.ok([...prep(y.disjoint.out.o2),...prep(y.cleared.out.o2)].every(t=>!/стеноз|пораженных/.test(t)));
   sameOutsideLocation(x.disjoint,y.disjoint,"disjoint");sameOutsideLocation(x.cleared,y.cleared,"cleared");assert.deepEqual(x.filled,y.filled);
   report("P1-real-disjoint-clear-copy-undo",x.cleared,y.cleared);
  });
  for(const [name,c] of Object.entries(cases))await run(name,async()=>{
   const [x,y]=await pair(p=>spec(p,c));
   let mask=prepOnly;
   if(c.separate){
    const first="Баллонным катетером (БК) 2,5 мм ",z2="БК 3,0 мм ";
    const same=first+"(давлением 12 атм.) и "+z2+"(давлением 14 атм.) последовательно выполнена предилатация стеноза средней трети ПКА.";
    const split=first+"выполнена предилатация стеноза средней и дистальной трети ПКА давлением 12 атм. "+z2+"выполнена предилатация стеноза средней трети ПКА давлением 14 атм.";
    assert.ok(x.out.o2.includes(split),x.out.o2);assert.ok(y.out.o2.includes(split),y.out.o2);
    mask=t=>t.replace(same,"<predilatation stage>").replace(split,"<predilatation stage>");
   }
   if(c.paired)for(const d of [x,y])assert.ok(d.out.o2.includes("2,5 мм (давлением 12 атм.) и БК 3,0 мм (давлением 14 атм.) последовательно выполнена предилатация"),d.out.o2);
   sameOutsideLocation(x,y,name,mask);
   if(c.equals)assert.deepEqual(y.out,x.out,name+" byte parity across six outputs");
   if(c.expected)marked(y.out.o2,c.expected);
   if(c.neutral){assert.ok(prep(x.out.o2).some(t=>/стеноз|пораженных/.test(t)),x.out.o2);assert.ok(prep(y.out.o2).every(t=>!/стеноз|пораженных/.test(t)),y.out.o2)}
   if(c.afterRecan){assert.ok(prep(y.out.o2).some(t=>t.includes("реканализированного участка")));assert.ok(prep(y.out.o2).every(t=>!t.includes("стеноза дистальной")));}
   if(c.mixed){marked(y.out.o2,"в проксимальной трети ПКА");assert.equal(prep(y.out.o2).length,2)}

   if(c.noPrep)assert.equal(prep(y.out.o2).length,0,y.out.o2);
   if(c.noSide)assert.ok(prep(y.out.o2).every(t=>!/(ДВ|диагональной)/.test(t)),y.out.o2);
   if(c.iv){
    const pre=y.out.o2.indexOf("предилатация"),img=y.out.o2.indexOf("Выполнено внутрисосудистое");
    assert.ok(pre>=0&&img>=0,y.out.o2);assert.equal(img<pre,c.ivFirst,y.out.o2);
   }
   report(name,x,y);
  });
  for(const type of ["acute","rs"])await run("P3-real-"+type+"-copy-undo",async()=>{
   const scenario=async p=>{
    await p.evaluate(type=>{
     const r=row("pka");
     if(type==="acute"){$("#oks").checked=true;$(".occ",r).checked=true;$(".ot",r).value="a";$$(".oc",r)[2].checked=true}
     else{$(".stn",r).checked=true;$(".rs",r).checked=true;$$(".ss",r)[1].checked=true;$(".rv",r).value="75"}
     upd();
    },type);
    const row=r(p,"pka"),prox=row.locator(".v").nth(0);
    await prox.fill("75");await prox.press("Tab");
    await addReal(p,"pka","0");await addReal(p,"pka",type==="acute"?"2":"1");
    const filled=await result(p,"pka");assert.equal(filled.implants.length,2);
    await p.evaluate(()=>setTab("out"));assert.equal(await realCopy(p),filled.out.o2);assert.equal(await nativeCopy(p),filled.out.o2);
    await p.evaluate(()=>setTab("in"));await prox.fill("");await prox.press("Tab");
    const clear=await result(p,"pka");await p.locator("#undo").click();
    assert.deepEqual((await result(p,"pka")).out,filled.out);
    return {filled,clear};
   };
   const [x,y]=await pair(scenario),loc=type==="acute"?"зоны окклюзии дистальной трети ПКА":"рестеноза в стенте средней трети ПКА";
   marked(y.filled.out.o2,"стеноза проксимальной трети ПКА");marked(y.filled.out.o2,loc);
   marked(y.clear.out.o2,loc);marked(y.clear.out.o2,"предилатация в проксимальной трети ПКА");
   assert.equal(prep(y.filled.out.o2).length,1);assert.equal(prep(y.clear.out.o2).length,1);
   assert.ok(!prep(x.filled.out.o2).some(t=>t.includes("стеноза проксимальной трети ПКА")&&t.includes(loc)),x.filled.out.o2);
   sameOutsideLocation(x.filled,y.filled,"P3 real "+type);
   report("P3-real-"+type+"-copy-undo",x.filled,y.filled);
  });
  await run("P3-anomaly-mixed-type",async()=>{
   const scenario=async p=>{
    await p.locator("#kag-anomaly-toggle").click();const menu=p.locator("#kag-anomaly-editor");
    await menu.locator('[name="artery"]').selectOption("ov");
    await menu.locator('[name="origin"]').selectOption("right-sinus");
    await menu.locator('[name="ostium"]').selectOption("separate");
    await menu.locator('[type="submit"]').click();await menu.waitFor({state:"hidden"});
    return spec(p,{k:"ov",v:{0:75},restIx:[1],cards:[{ix:[0]},{ix:[1]}]});
   };
   const [x,y]=await pair(scenario);marked(y.out.o2,"стеноза проксимальной трети ОВ");marked(y.out.o2,"рестеноза в стенте средней трети ОВ");
   assert.equal(prep(y.out.o2).length,1);sameOutsideLocation(x,y,"P3 anomaly");
   await z.evaluate(()=>setTab("out"));assert.equal(await realCopy(z),y.out.o2);assert.equal(await nativeCopy(z),y.out.o2);
   report("P3-anomaly-mixed-type",x,y);
  });
  // Acute and chronic occlusion cannot coexist in one artery row (one
  // occlusion-kind selector). Test their supported cross-branch representation.
  await run("P3-bif-chronic-acute",async()=>{
   const scenario=async p=>{
    await group(p,{k:"pm",side:"dv",tech:"T",first:"25"});
    await p.evaluate(()=>{
     const m=row("pm"),b=row("dv");
     for(const q of [m,b]){$$(".v",q).forEach(x=>x.value="");$(".occ",q).checked=true;$$(".oc",q).forEach(x=>x.checked=false)}
     $(".ot",m).value="c";$$(".oc",m)[1].checked=true;
     $(".ot",b).value="a";$$(".oc",b)[0].checked=true;$("#oks").checked=true;
     const main=$('.srow[data-k=pm] .ent'),side=$('.srow[data-k=dv] .ent');
     $$(".es",main).forEach((x,i)=>x.checked=i===1);main.dataset.m="1";
     $$(".es",side).forEach((x,i)=>x.checked=i===0);side.dataset.m="1";
     upd();
    });
    return result(p,"pm");
   };
   const [x,y]=await pair(scenario);
   marked(y.out.o2,"реканализированного участка средней трети");marked(y.out.o2,"зоны окклюзии проксимальной трети ДВ");
   sameOutsideLocation(x,y,"P3 cross-branch acute/CTO");report("P3-bif-chronic-acute",x,y);
  });
  await run("P3-special-acute-in-old-stent",async()=>{
   const c={k:"pka",v:{0:75},oc:1,acute:true,stentOc:[1],cards:[{ix:[0]},{ix:[1]}]};
   const [x,y]=await pair(p=>spec(p,c));
   const known=await z.evaluate(()=>{const o=R(row("pka"));return [o.occ,o.ocs,o.ss]});
   assert.deepEqual(known,[true,true,[false,true,false]]);
   marked(y.out.o2,"стеноза проксимальной трети ПКА");marked(y.out.o2,"зоны окклюзии средней трети ПКА");
   assert.equal(prep(y.out.o2).length,1);sameOutsideLocation(x,y,"acute old stent");
   report("P3-special-acute-in-old-stent",x,y);
  });
  await run("P3-special-hidden-branch-no-invented-lesion",async()=>{
   const c={k:"pka",v:{},oc:2,acute:true,ix:[2],xt:["zmzhv",0,{},[]]};
   const [x,y]=await pair(p=>spec(p,c));
   assert.ok(y.implants.some(v=>v.xt&&v.xb==="zmzhv"),JSON.stringify(y.implants));
   marked(y.out.o2,"зоны окклюзии дистальной трети ПКА");
   assert.ok(prep(y.out.o2).every(t=>!/стеноза.*ЗМЖВ/.test(t)));
   sameOutsideLocation(x,y,"hidden branch");report("P3-special-hidden-branch-no-invented-lesion",x,y);
  });
  // P4 fixture: the chronic implant covers both CTO and a separately
  // confirmed adjacent lesion. Adding another BK must not remove it.
  for(const type of ["stenosis","rs"])await run("P4-real-"+type+"-add-clear-undo",async()=>{
   const scenario=async p=>{
    const f={k:"pka",v:{0:80,...(type==="stenosis"?{1:75}:{})},oc:2,ix:[1,2],...(type==="rs"?{restIx:[1]}:{})};
    const initial=await spec(p,f),second=await addReal(p,"pka","0");
    const filled=await result(p,"pka");
    assert.equal(filled.implants.length,2);
    await p.evaluate(()=>setTab("out"));assert.equal(await realCopy(p),filled.out.o2);assert.equal(await nativeCopy(p),filled.out.o2);
    await p.evaluate(()=>setTab("in"));
    await second.locator(".eb").fill("");await second.locator(".eb").press("Tab");
    const cleared=await result(p,"pka");
    await p.locator("#undo").click();assert.deepEqual((await result(p,"pka")).out,filled.out);
    return {initial,filled,cleared};
   };
   const [x,y]=await pair(scenario),loc=type==="rs"?"рестеноза в стенте средней трети ПКА":"стеноза средней трети ПКА";
   for(const a of [x.initial,y.initial,x.cleared,y.cleared,y.filled])marked(a.out.o2,loc);
   assert.ok(!prep(x.filled.out.o2).some(t=>t.includes(loc)),x.filled.out.o2);
   marked(y.filled.out.o2,"реканализированного участка дистальной трети ПКА");
   marked(y.filled.out.o2,"стеноза проксимальной трети ПКА");
   assert.equal(prep(y.filled.out.o2).length,2);
   assert.ok(y.filled.out.o2.indexOf("реканализированного участка")<y.filled.out.o2.indexOf("стеноза проксимальной трети ПКА"));
   sameOutsideLocation(x.filled,y.filled,"P4 real "+type);
   report("P4-real-"+type+"-add-clear-undo",x.filled,y.filled);
  });
  const phaseCases=[
   ["one", {v:{0:80,1:75},oc:2,ix:[1,2]},["реканализированного участка дистальной трети ПКА","стеноза средней трети ПКА"],1,1],
   ["same-bk", {v:{0:80,1:75},oc:2,cards:[{ix:[1,2]},{ix:[0]}]},["реканализированного участка дистальной трети ПКА","стеноза средней трети ПКА","стеноза проксимальной трети ПКА"],2,1,true],
   ["reverse-order", {v:{0:80,1:75},oc:2,cards:[{ix:[0]},{ix:[1,2]}]},["реканализированного участка дистальной трети ПКА","стеноза средней трети ПКА","стеноза проксимальной трети ПКА"],2,1,true],
   ["other-diameter", {v:{0:80,1:75},oc:2,cards:[{ix:[1,2]},{ix:[0],b:"3,0"}]},["реканализированного участка дистальной трети ПКА","стеноза средней трети ПКА","стеноза проксимальной трети ПКА"],2,1,true],
   ["other-pressure", {v:{0:80,1:75},oc:2,cards:[{ix:[1,2]},{ix:[0],p:"14"}]},["реканализированного участка дистальной трети ПКА","стеноза средней трети ПКА","стеноза проксимальной трети ПКА"],2,1,true],
   ["three-cards", {v:{0:80,1:75},oc:2,cards:[{ix:[1,2]},{ix:[2]},{ix:[0]}]},["реканализированного участка дистальной трети ПКА","стеноза средней трети ПКА","стеноза проксимальной трети ПКА"],2,1,true],
   ["rs", {v:{0:80},restIx:[1],oc:2,cards:[{ix:[1,2]},{ix:[0]}]},["реканализированного участка дистальной трети ПКА","рестеноза в стенте средней трети ПКА","стеноза проксимальной трети ПКА"],2,1,true],
   ["rs-reverse", {v:{0:80},restIx:[1],oc:2,cards:[{ix:[0],b:"3,0"},{ix:[1,2]}]},["реканализированного участка дистальной трети ПКА","рестеноза в стенте средней трети ПКА","стеноза проксимальной трети ПКА"],2,1,true],
   ["linked", {v:{0:80},links:[0],oc:2,cards:[{ix:[1,2]},{ix:[0]}]},["реканализированного участка дистальной трети ПКА","стеноза средней трети ПКА","стеноза проксимальной трети ПКА"],2,1,true],
   ["neutral", {v:{0:80},oc:2,cards:[{ix:[1,2]},{ix:[0]}]},["реканализированного участка дистальной трети ПКА","стеноза проксимальной трети ПКА"],2,0],
   ["overlap-same", {v:{0:80,1:75},oc:2,cards:[{ix:[1,2]},{ix:[0,1]}]},["реканализированного участка дистальной трети ПКА","стенозов проксимальной и средней трети ПКА"],2,0],
   ["overlap-different", {v:{0:80,1:75},oc:2,cards:[{ix:[1,2]},{ix:[0,1],b:"3,0"}]},["реканализированного участка дистальной трети ПКА","стеноза средней трети ПКА","стенозов проксимальной и средней трети ПКА"],2,1,true],
   ["overlap-pressure", {v:{0:80,1:75},oc:2,cards:[{ix:[1,2]},{ix:[0,1],p:"14"}]},["реканализированного участка дистальной трети ПКА","стеноза средней трети ПКА","стенозов проксимальной и средней трети ПКА"],2,1,true],
   ["second-bk-on-cto", {v:{0:80,1:75},oc:2,cards:[{ix:[1,2],b2:"3,0"},{ix:[0]}]},["реканализированного участка дистальной трети ПКА","стеноза средней трети ПКА","стеноза проксимальной трети ПКА"],2,1,true],
   ["same-secondary-later", {v:{0:80,1:75},oc:2,cards:[{ix:[1,2],b2:"3,0"},{ix:[0,1],b:"3,0",p:"14"}]},["реканализированного участка дистальной трети ПКА","стеноза средней трети ПКА","стенозов проксимальной и средней трети ПКА"],3,1,true],
   ["acute-control", {v:{0:80,1:75},oc:2,acute:true,cards:[{ix:[1,2]},{ix:[0]}]},["стенозов проксимальной и средней трети ПКА","зоны окклюзии дистальной трети ПКА"],1,0],
   ["branch", {k:"dv",v:{0:80,1:75},oc:2,cards:[{ix:[1,2]},{ix:[0]}]},["реканализированного участка дистальной трети ДВ","стеноза средней трети ДВ","стеноза проксимальной трети ДВ"],2,null,true],
   ["graft-control", {k:"g_pm",graft:"pm",v:{0:80,1:75},oc:2,cards:[{ix:[1,2]},{ix:[0]}]},["стеноза проксимальной и средней трети МКШ","зоны окклюзии дистальной трети МКШ"],1,null],
  ];
  for(const [name,fixture,phrases,count,cCount,oldWrong] of phaseCases)await run("P4-"+name,async()=>{
   const c={k:"pka",...fixture};
   const [x,y]=await pair(p=>spec(p,c));
   for(const phrase of phrases)marked(y.out.o2,phrase);
   assert.equal(prep(y.out.o2).length,count,y.out.o2);
   if(cCount!=null)assert.equal(prep(y.out.o2).filter(t=>t.includes(name.startsWith("rs")?"рестеноза в стенте средней трети ПКА":"стеноза средней трети ПКА")).length,cCount,y.out.o2);
   if(oldWrong)assert.ok(phrases.some(q=>!prep(x.out.o2).some(t=>t.includes(q))),x.out.o2);
   if(!oldWrong)assert.deepEqual(x.out,y.out);
   if(name==="same-secondary-later"){
    // The two actual BК in the CTO phase previously shared a label and
    // were paired; differing actual targets now require separate clauses.
    // Compare all other text, and independently assert both device values.
    const expected=[
     /2,5 мм выполнена предилатация реканализированного участка дистальной трети ПКА и стеноза средней трети ПКА давлением 12 атм/,
     /БК 3,0 мм выполнена предилатация реканализированного участка дистальной трети ПКА давлением 14 атм/,
     /БК 3,0 мм выполнена предилатация стенозов проксимальной и средней трети ПКА давлением 14 атм/
    ];for(const q of expected)assert.match(y.out.o2,q);
    const mask=t=>prepOnly(t)
     .replace(/2,5 мм \(давлением 12 атм\.\) и БК 3,0 мм \(давлением 14 атм\.\) последовательно <selected predilatation sites>\./g,"<two actual device steps>.")
     .replace(/2,5 мм <selected predilatation sites>\. БК 3,0 мм <selected predilatation sites>\./g,"<two actual device steps>.");
    sameOutsideLocation(x,y,name,mask);
   }else sameOutsideLocation(x,y,name);
   report("P4-"+name,x,y);
  });
  await run("P4-anomaly",async()=>{
   const scenario=async p=>{
    await p.locator("#kag-anomaly-toggle").click();const menu=p.locator("#kag-anomaly-editor");
    await menu.locator('[name="artery"]').selectOption("ov");
    await menu.locator('[name="origin"]').selectOption("right-sinus");
    await menu.locator('[name="ostium"]').selectOption("separate");
    await menu.locator('[type="submit"]').click();await menu.waitFor({state:"hidden"});
    return spec(p,{k:"ov",v:{0:80,1:75},oc:2,cards:[{ix:[1,2]},{ix:[0]}]});
   };
   const [x,y]=await pair(scenario);
   marked(y.out.o2,"реканализированного участка дистальной трети ОВ");marked(y.out.o2,"стеноза средней трети ОВ");marked(y.out.o2,"стеноза проксимальной трети ОВ");
   sameOutsideLocation(x,y,"P4 anomaly");
   await z.evaluate(()=>setTab("out"));assert.equal(await realCopy(z),y.out.o2);assert.equal(await nativeCopy(z),y.out.o2);
   report("P4-anomaly",x,y);
  });
  await run("P4-bif-CTO-plus-external-source-parity",async()=>{
   const scenario=async p=>{
    await group(p,{k:"pm",side:"dv",tech:"T",first:"25",second:["30","14"]});
    await p.evaluate(()=>{
     const m=row("pm");$$(".v",m).forEach((x,i)=>x.value=i===0?"80":i===1?"75":"");
     $(".occ",m).checked=true;$(".ot",m).value="c";$$(".oc",m).forEach((x,i)=>x.checked=i===2);
     const main=$('.srow[data-k=pm] .ent');$$(".es",main).forEach((x,i)=>x.checked=i===1||i===2);main.dataset.m="1";upd();
    });
    const extra=await addReal(p,"pm","0");
    await extra.locator(".eq").fill("12");await extra.locator(".eq").press("Tab");
    return result(p,"pm");
   };
   const [x,y]=await pair(scenario);
   marked(y.out.o2,"реканализированного участка дистальной трети");marked(y.out.o2,"стеноза средней трети");marked(y.out.o2,"стенозов проксимальной трети ПМЖВ и проксимальной трети ДВ");
   assert.equal(y.implants.length,3);assert.ok(y.kiss.some(([,v])=>v?.pre?.length),"structured kissing sources required");
   sameOutsideLocation(x,y,"P4 bifurcation/external CTO");report("P4-bif-CTO-plus-external-source-parity",x,y);
  });
  // P3 independent clinical type matrix. The old comparator fa0fcd47
  // is used for these cases; prior cases use their original comparators.
  const matrix=[
   ["s-acute", {v:{0:75},oc:2,acute:true,cards:[{ix:[0]},{ix:[2]}]},["стеноза проксимальной трети ПКА","зоны окклюзии дистальной трети ПКА"],1,true],
   ["acute-s-order", {v:{0:75},oc:2,acute:true,cards:[{ix:[2]},{ix:[0]}]},["стеноза проксимальной трети ПКА","зоны окклюзии дистальной трети ПКА"],1,true],
   ["s-rs", {v:{0:75},restIx:[1],cards:[{ix:[0]},{ix:[1]}]},["стеноза проксимальной трети ПКА","рестеноза в стенте средней трети ПКА"],1,true],
   ["rs-s", {v:{2:75},restIx:[0],cards:[{ix:[2]},{ix:[0]}]},["стеноза дистальной трети ПКА","рестеноза в стенте проксимальной трети ПКА"],1,true],
   ["rs-acute", {restIx:[0],oc:2,acute:true,cards:[{ix:[0]},{ix:[2]}]},["рестеноза в стенте проксимальной трети ПКА","зоны окклюзии дистальной трети ПКА"],1,true],
   ["acute-rs-order", {restIx:[0],oc:2,acute:true,cards:[{ix:[2]},{ix:[0]}]},["рестеноза в стенте проксимальной трети ПКА","зоны окклюзии дистальной трети ПКА"],1,true],
   ["s-neutral", {v:{0:75},cards:[{ix:[0]},{ix:[1]}]},["стеноза проксимальной трети ПКА","предилатация в средней трети ПКА"],1],
   ["rs-neutral", {restIx:[1],cards:[{ix:[1]},{ix:[2]}]},["рестеноза в стенте средней трети ПКА","предилатация в дистальной трети ПКА"],1],
   ["neutral-rs-order", {restIx:[1],cards:[{ix:[2]},{ix:[1]}]},["рестеноза в стенте средней трети ПКА","предилатация в дистальной трети ПКА"],1],
   ["acute-neutral", {oc:1,acute:true,cards:[{ix:[1]},{ix:[0]}]},["зоны окклюзии средней трети ПКА","предилатация в проксимальной трети ПКА"],1],
   ["neutral-acute-order", {oc:1,acute:true,cards:[{ix:[0]},{ix:[1]}]},["зоны окклюзии средней трети ПКА","предилатация в проксимальной трети ПКА"],1],
   ["s-rs-acute", {v:{0:75},restIx:[1],oc:2,acute:true,cards:[{ix:[0]},{ix:[1]},{ix:[2]}]},["стеноза проксимальной трети ПКА","рестеноза в стенте средней трети ПКА","зоны окклюзии дистальной трети ПКА"],1,true],
   ["acute-rs-neutral", {restIx:[1],oc:2,acute:true,cards:[{ix:[0]},{ix:[1]},{ix:[2]}]},["рестеноза в стенте средней трети ПКА","зоны окклюзии дистальной трети ПКА","предилатация в проксимальной трети ПКА"],1],
   ["s-acute-diff-dia", {v:{0:75},oc:2,acute:true,cards:[{ix:[0],b:"2,0"},{ix:[2]}]},["стеноза проксимальной трети ПКА","зоны окклюзии дистальной трети ПКА"],2],
   ["s-rs-diff-pressure", {v:{0:75},restIx:[1],cards:[{ix:[0],p:"14"},{ix:[1]}]},["стеноза проксимальной трети ПКА","рестеноза в стенте средней трети ПКА"],2],
   ["s-acute-one-card", {v:{1:75},oc:2,acute:true,ix:[1,2]},["стеноза средней трети ПКА","зоны окклюзии дистальной трети ПКА"],1,true],
   ["s-rs-one-card", {v:{0:75},restIx:[1],ix:[0,1]},["стеноза проксимальной трети ПКА","рестеноза в стенте средней трети ПКА"],1,true],
   ["s-linked-acute", {v:{0:75},links:[0],oc:2,acute:true,cards:[{ix:[0,1]},{ix:[2]}]},["стеноза проксимальной и средней трети ПКА","зоны окклюзии дистальной трети ПКА"],1,true],
   ["s-linked-rs", {v:{0:75},links:[0],restIx:[2],cards:[{ix:[0,1]},{ix:[2]}]},["стеноза проксимальной и средней трети ПКА","рестеноза в стенте дистальной трети ПКА"],1,true],
   ["all-acute", {oc:[1,2],acute:true,cards:[{ix:[1]},{ix:[2]}]},["зоны окклюзии средней и дистальной трети ПКА"],1],
   ["all-rs", {restIx:[0,1,2],cards:[{ix:[0]},{ix:[1]},{ix:[2]}]},["рестеноза в стенте проксимальной, средней и дистальной трети ПКА"],1],
   ["all-s", {v:{0:75,1:80},cards:[{ix:[0]},{ix:[1]}]},["стенозов проксимальной и средней трети ПКА"],1],
   ["all-neutral", {v:{},cards:[{ix:[0]},{ix:[1]}]},["в проксимальной и средней третях ПКА"],1],
   ["chronic-s", {v:{0:75},oc:2,cards:[{ix:[0]},{ix:[2]}]},["реканализированного участка дистальной трети ПКА","стеноза проксимальной трети ПКА"],2],
   ["chronic-rs", {restIx:[0],oc:2,cards:[{ix:[0]},{ix:[2]}]},["реканализированного участка дистальной трети ПКА","рестеноза в стенте проксимальной трети ПКА"],2],
   ["chronic-neutral", {oc:2,cards:[{ix:[0]},{ix:[2]}]},["реканализированного участка дистальной трети ПКА","в проксимальном сегменте ПКА"],2],
   ["chronic-s-one-card", {v:{1:75},oc:2,ix:[1,2]},["реканализированного участка дистальной трети ПКА","стеноза средней трети ПКА"],1],
   ["s-thrombus-with-narrowing", {v:{0:75},thr:1,cards:[{ix:[0]},{ix:[1]}]},["стенозов проксимальной и средней трети ПКА"],1],
   ["s-thrombus-in-stent", {v:{0:75},ths:[1],cards:[{ix:[0]},{ix:[1]}]},["стеноза проксимальной трети ПКА","участка тромбоза в ранее установленном стенте средней трети ПКА"],1],
   ["branch-s-rs", {k:"dv",v:{0:75},restIx:[1],cards:[{ix:[0]},{ix:[1]}]},["стеноза проксимальной трети ДВ","рестеноза в стенте средней трети ДВ"],1],
   ["graft-s-oc", {k:"g_pm",graft:"pm",v:{0:75},oc:1,acute:true,cards:[{ix:[0]},{ix:[1]}]},["стеноза проксимальной трети МКШ","зоны окклюзии средней трети МКШ"],1],
   ["graft-rs-anast", {k:"g_pm",graft:"pm",restIx:[0],v:{0:75},va:80,cards:[{ix:[0]},{ix:[0],an:true}]},["рестеноза в стенте проксимальной трети МКШ","стеноза анастомоза МКШ"],1],
   ["seq-oc-anast", {k:"g_pm",graft:"pm",seq:[["dv",null,75,true]],cards:[{ix:[0],sqx:"s0"},{ix:[0],sqx:"a0"}]},["зоны окклюзии межанастомозного сегмента","стеноза анастомоза с"],1]
  ];
  for(const [name,fixture,phrases,count,oldWrong] of matrix)await run("P3-"+name,async()=>{
   const c={k:"pka",...fixture};
   const [x,y]=await pair(p=>spec(p,c));
   for(const phrase of phrases)marked(y.out.o2,phrase);
   assert.equal(prep(y.out.o2).length,count,y.out.o2);
   let remaining=prep(y.out.o2).join(" ");
   for(const phrase of phrases)remaining=remaining.replace(phrase,"");
   assert.doesNotMatch(remaining,/стеноз|окклюзи|рестеноз|тромбоз|реканализированного участка/,y.out.o2);
   if(oldWrong)assert.ok(phrases.some(q=>!prep(x.out.o2).some(t=>t.includes(q))),x.out.o2);
   assert.deepEqual(x.implants,y.implants);
   sameOutsideLocation(x,y,name);
   report("P3-"+name,x,y);
  });
  await run("P2-item17-TIMI-parity",async()=>{
   const scenario=async p=>{
    await spec(p,{k:"pm",v:{1:75},oc:0,acute:true,cards:[{ix:[0],b:""},{ix:[1],b:""}]});
    const id=await p.evaluate(()=>{
     const x=EVADD("nr","pm");$(".evo",x.d).value="30";$(".nrk",x.d).value="n0";$(".nrr",x.d).value="2";$(".d_pap",x.d).value="1";upd();return x.id;
    });
    await p.locator('#stline .mb.ev[data-seq="v-'+id+'"]').click();
    await p.locator("#evpop [data-nrgp]").click();
    await p.locator("#evpop [data-evx]").click();
    const gp=await p.evaluate(()=>EVL.find(x=>x.t==="gp"&&!x.prim).id);
    await p.locator('#stline .mb.ev[data-seq="v-'+gp+'"]').click();
    await p.locator('#evpop [data-gptimi="3"]').click();await p.locator("#evpop [data-evx]").click();
    const got=await result(p,"pm");assert.match(got.out.o2,/папаверин с восстановлением кровотока до TIMI II/);
    assert.match(got.out.o2,/На контрольной ангиограмме[^.]+TIMI III/);
    await p.evaluate(()=>setTab("out"));assert.equal(await realCopy(p),got.out.o2);assert.equal(await nativeCopy(p),got.out.o2);
    return got;
   };
   const [x,y]=await pair(scenario);assert.deepEqual(x,y);report("P2-item17-TIMI-parity",x,y);
  });
  await run("P2-anomaly-mixed-same-bk-real-picker",async()=>{
   const scenario=async p=>{
    await p.locator("#kag-anomaly-toggle").click();const menu=p.locator("#kag-anomaly-editor");
    await menu.locator('[name="artery"]').selectOption("ov");
    await menu.locator('[name="origin"]').selectOption("right-sinus");
    await menu.locator('[name="ostium"]').selectOption("separate");
    await menu.locator('[type="submit"]').click();await menu.waitFor({state:"hidden"});
    return spec(p,{k:"ov",v:{1:75},cards:[{ix:[0]},{ix:[1]}]});
   };
   const [x,y]=await pair(scenario);
   marked(y.out.o2,"стеноза средней трети ОВ");marked(y.out.o2,"предилатация в проксимальной трети ОВ");
   assert.equal(prep(y.out.o2).length,1);assert.match(y.out.o1,/правого синуса Вальсальвы/);
   sameOutsideLocation(x,y,"anomaly mixed");await z.evaluate(()=>setTab("out"));assert.equal(await realCopy(z),y.out.o2);assert.equal(await nativeCopy(z),y.out.o2);
   report("P2-anomaly-mixed-same-bk-real-picker",x,y);
  });
  await run("P2-real-graft-edit-copy-undo",async()=>{
   const scenario=async p=>{
    await p.evaluate(()=>{confirmGraftTargets(["pm"]);upd()});
    const row=r(p,"g_pm"),prox=row.locator(".v").nth(0),an=row.locator(".va");
    await prox.fill("75");await prox.press("Tab");await an.fill("80");await an.press("Tab");
    await addReal(p,"g_pm","0");await addReal(p,"g_pm","a");
    const filled=await result(p,"g_pm");
    assert.equal(filled.implants.length,2);
    assert.ok(filled.implants.some(x=>x.ean)&&filled.implants.some(x=>!x.ean&&x.ix.includes(0)));
    marked(filled.out.o2,"стеноза проксимальной трети и анастомоза МКШ");
    await prox.fill("");await prox.press("Tab");
    const mixed=await result(p,"g_pm");
    await p.evaluate(()=>setTab("out"));assert.equal(await realCopy(p),mixed.out.o2);assert.equal(await nativeCopy(p),mixed.out.o2);
    await p.evaluate(()=>setTab("in"));await p.locator("#undo").click();
    assert.deepEqual((await result(p,"g_pm")).out,filled.out);
    return {mixed,filled};
   };
   const [x,y]=await pair(scenario);
   marked(x.mixed.out.o2,"стеноза проксимальной трети и анастомоза МКШ");
   marked(y.mixed.out.o2,"стеноза анастомоза МКШ");marked(y.mixed.out.o2,"предилатация в проксимальной трети МКШ");
   sameOutsideLocation(x.mixed,y.mixed,"real edit");assert.deepEqual(x.filled,y.filled);
   report("P2-real-graft-edit-copy-undo",x.mixed,y.mixed);
  });
  // P2: each explicitly treated zone has independent lesion evidence even
  // when the same size and pressure create a single BK application.
  const mixedCases=[
   ["graft-anast-only", {k:"g_pm",graft:"pm",v:{},va:75,cards:[{ix:[0]},{ix:[0],an:true}]}, ["стеноза анастомоза МКШ","предилатация в проксимальной трети МКШ"], true],
   ["graft-prox-only", {k:"g_pm",graft:"pm",v:{0:75},cards:[{ix:[0]},{ix:[0],an:true}]}, ["стеноза проксимальной трети МКШ","предилатация в области анастомоза МКШ"], true],
   ["graft-both", {k:"g_pm",graft:"pm",v:{0:75},va:80,cards:[{ix:[0]},{ix:[0],an:true}]}, ["стеноза проксимальной трети и анастомоза МКШ"], false],
   ["graft-neither", {k:"g_pm",graft:"pm",v:{1:75},cards:[{ix:[0]},{ix:[0],an:true}]}, ["в проксимальной трети и в области анастомоза МКШ"], false],
   ["graft-diff-bk", {k:"g_pm",graft:"pm",v:{},va:75,cards:[{ix:[0],b:"2,0"},{ix:[0],an:true}]}, ["в проксимальной трети МКШ","стеноза анастомоза МКШ"], false,2],
   ["graft-diff-pressure", {k:"g_pm",graft:"pm",v:{0:75},cards:[{ix:[0],p:"14"},{ix:[0],an:true}]}, ["стеноза проксимальной трети МКШ","в области анастомоза МКШ"], false,2],
   ["seq-segment-only", {k:"g_pm",graft:"pm",seq:[["dv",75,null]],cards:[{ix:[0],sqx:"s0"},{ix:[0],sqx:"a0"}]}, ["стеноза межанастомозного сегмента","предилатация в области анастомоза с"], true],
   ["seq-anast-only", {k:"g_pm",graft:"pm",seq:[["dv",null,75]],cards:[{ix:[0],sqx:"s0"},{ix:[0],sqx:"a0"}]}, ["стеноза анастомоза с","предилатация в межанастомозном сегменте"], true],
   ["seq-both", {k:"g_pm",graft:"pm",seq:[["dv",75,80]],cards:[{ix:[0],sqx:"s0"},{ix:[0],sqx:"a0"}]}, ["стеноза межанастомозного сегмента","и анастомоза с"], false],
   ["seq-neither", {k:"g_pm",graft:"pm",v:{1:75},seq:[["dv",null,null]],cards:[{ix:[0],sqx:"s0"},{ix:[0],sqx:"a0"}]}, ["в межанастомозном сегменте","в области анастомоза с"], false],
   ["seq-plain-both", {k:"g_pm",graft:"pm",v:{0:75},seq:[["dv",80,null]],cards:[{ix:[0]},{ix:[0],sqx:"s0"}]}, ["стеноза проксимальной трети","стеноза межанастомозного сегмента"], false],
   ["seq-plain-none", {k:"g_pm",graft:"pm",v:{1:75},seq:[["dv",null,null]],cards:[{ix:[0]},{ix:[0],sqx:"s0"}]}, ["в проксимальной трети","в межанастомозном сегменте"], false],
   ["seq-plain-mixed", {k:"g_pm",graft:"pm",v:{0:75},seq:[["dv",null,null]],cards:[{ix:[0]},{ix:[0],sqx:"s0"}]}, ["стеноза проксимальной трети","предилатация в межанастомозном сегменте"], true],
   ["native-mixed", {k:"pka",v:{0:75},cards:[{ix:[0]},{ix:[1]}]}, ["стеноза проксимальной трети ПКА","предилатация в средней трети ПКА"], true],
   ["native-reverse", {k:"pka",v:{1:75},cards:[{ix:[0]},{ix:[1]}]}, ["стеноза средней трети ПКА","предилатация в проксимальной трети ПКА"], true],
   ["native-full", {k:"pka",v:{0:75,1:80},cards:[{ix:[0]},{ix:[1]}]}, ["стенозов проксимальной и средней трети ПКА"], false],
   ["native-linked", {k:"pka",v:{0:75},links:[0],cards:[{ix:[0]},{ix:[1]}]}, ["стеноза проксимальной и средней трети ПКА"], false],
   ["native-none", {k:"pka",v:{2:75},cards:[{ix:[0]},{ix:[1]}]}, ["в проксимальной и средней третях ПКА"], false],
   ["native-three", {k:"pka",v:{1:75},cards:[{ix:[0]},{ix:[1]},{ix:[2]}]}, ["стеноза средней трети ПКА","предилатация в проксимальной и дистальной третях ПКА"], true],
   ["branch-mixed", {k:"dv",v:{0:75},cards:[{ix:[0]},{ix:[1]}]}, ["стеноза проксимальной трети","предилатация в средней трети"], true]
  ];
  for(const [name,c,phrases,mixed,count=1] of mixedCases)await run("P2-"+name,async()=>{
   const [x,y]=await pair(p=>spec(p,c));
   const words=prep(y.out.o2);
   for(const phrase of phrases)marked(y.out.o2,phrase);
   assert.equal(words.length,count,y.out.o2);
   if(mixed){assert.ok(words[0].includes(" и предилатация в "),y.out.o2);assert.ok(!prep(x.out.o2).some(t=>t.includes(" и предилатация в ")),x.out.o2)}
   assert.equal(y.implants.length,c.cards.length);
   sameOutsideLocation(x,y,name);
   if(name==="graft-anast-only"||name==="graft-prox-only"||name==="seq-anast-only"||name==="seq-segment-only"){
    await a.evaluate(()=>setTab("out"));assert.equal(await realCopy(a),x.out.o2);assert.equal(await nativeCopy(a),x.out.o2);
    await z.evaluate(()=>setTab("out"));assert.equal(await realCopy(z),y.out.o2);assert.equal(await nativeCopy(z),y.out.o2);
   }
   report("P2-"+name,x,y);
  });
  await run("anomalous-lcx-real-picker",async()=>{
   const [x,y]=await pair(anomaly);sameOutsideLocation(x,y,"anomaly");marked(y.out.o2,"стеноза средней и дистальной трети");
   assert.match(y.out.o1,/правого синуса Вальсальвы/);
   assert.equal(await nativeCopy(z),y.out.o2,"anomaly actual export");
   report("anomalous-lcx-real-picker",x,y);
  });
  await run("anomalous-lcx-disjoint-real-copy",async()=>{
   const [x,y]=await pair(p=>anomaly(p,true));sameOutsideLocation(x,y,"anomalous disjoint");
   marked(x.out.o2,"стеноза проксимальной трети");marked(y.out.o2,"в проксимальной трети");assert.ok(prep(y.out.o2).every(t=>!/стеноз|пораженных/.test(t)));
   assert.match(y.out.o1,/правого синуса Вальсальвы/);assert.equal(await nativeCopy(z),y.out.o2);report("anomalous-lcx-disjoint-real-copy",x,y);
  });
  await run("bifurcation-structured-kissing-parity",async()=>{
   const [x,y]=await pair(async p=>{
    await group(p,{k:"pm",side:"dv",tech:"T",second:["25","14"]});
    await p.evaluate(()=>{
     window.qaKissTrace.clear();
     const q=row("dv");$(".lng",q).checked=true;$$( ".lk",q)[0].checked=true;
     const side=$('.srow[data-k=dv] .ent'),main=$('.srow[data-k=pm] .ent');
     if(side){$$( ".es",side)[0].checked=true;$$( ".es",side)[1].checked=true;side.dataset.m="1"}
     if(main){const q=row("pm");$$( ".v",q)[0].value="";$$( ".v",q)[1].value="80";$(".lng",q).checked=true;$$( ".lk",q)[1].checked=true;$$( ".es",main)[1].checked=true;$$( ".es",main)[2].checked=true;main.dataset.m="1"}
     upd();
    });
    return result(p,"pm");
   });
   assert.ok(x.kiss.some(([,s])=>s?.pre?.length),"expected known structured pre source");
   sameOutsideLocation(x,y,"bifurcation");assert.ok(y.out.o2.includes("киссинг"),y.out.o2);
   report("bifurcation-structured-kissing-parity",x,y);
  });
 }finally{await b.close()}
 const summary={passed,failed,errors,requests};
 fs.writeFileSync(path.join(dest,"summary.json"),JSON.stringify(summary,null,2)+"\n");
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);assert.deepEqual(failed,[]);
})().catch(err=>{console.error(err);process.exitCode=1});
