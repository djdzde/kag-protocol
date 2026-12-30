const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const BASE=process.env.BASE,KAG=process.env.KAG,OUT=process.env.QA_OUT,FREEZE=process.env.FREEZE==="1";
if(!BASE||!OUT||!FREEZE&&!KAG)throw Error("BASE, KAG, QA_OUT required (FREEZE=1 freezes BASE alone)");
fs.mkdirSync(OUT,{recursive:true});
const errors=[],requests=[],passed=[],failed=[],baseline={};
const row=(p,k)=>p.locator('#arts .row[data-k="'+k+'"]');
const get=p=>p.evaluate(()=>Object.fromEntries(["o1","o2","o3","o4","o5","o6"].map(id=>[id,$("#"+id).value])));
const getSig=(p,k)=>p.evaluate(k=>{const r=row(k),o=R(r);return {v:o.v,lk:o.lk,tor:o.tor,tsg:o.tsg,tmd:o.tmd,tzc:o.tzc,occ:o.occ,oc:o.oc,ot:o.ot,rs:o.rs,ss:o.ss,les:LES(o),fallback:window.GENFB||0}},k);
async function open(b,file){
 const p=await b.newPage();
 const ctx=p.context();
 console.log("page open",file);
 await p.setViewportSize({width:1632,height:1100});await p.emulateMedia({reducedMotion:"reduce"});
 p.setDefaultTimeout(15000);
 p.on("pageerror",e=>errors.push(String(e)));
 p.on("dialog",d=>d.accept());p.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
 await p.route(/^https?:/,r=>r.abort());
 await p.goto(pathToFileURL(path.resolve(file)).href,{waitUntil:"domcontentloaded",timeout:15000});
 await (await ctx.newCDPSession(p)).send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 return p;
}

async function reset(p){await p.evaluate(()=>{
 window._ETR=1;window.HLON=0;
 RESET();delete $("#cl").dataset.t;defCol();
 setTab("in");upd();
})}
async function seed(p,c){
 await p.evaluate(c=>{
  const k=c.k||"pka",r=row(k);r.hidden=false;r.classList.remove("hid");
  if(c.mark&&c.mark!==k){const v=row(c.mark);v.hidden=false;v.classList.remove("hid");$$(".v",v)[0].value="65"}
  for(const [i,v] of Object.entries(c.v||{}))$$(".v",r)[i].value=String(v);
  for(const i of c.lk||[])$$(".lk",r)[i].checked=true;
  $(".lng",r).checked=!!c.lk?.length;$(".ost",r).checked=!!c.ost;
  if(c.tor){$(".tor",r).checked=true;$(".tmd",r).checked=!c.marked;$(".tzc",r).checked=!!c.tzc;$$(".tsg",r).forEach((el,i)=>el.checked=c.tor.includes(i))}
  if(c.norm)$(".nrm",r).checked=true;
  if(c.oc!=null){$(".occ",r).checked=true;$$(".oc",r)[c.oc].checked=true;$(".ot",r).value=c.acute?"a":"c";if(c.acute){$("#oks").checked=true;$(".post",r).value="n"}}
  if(c.rest!=null){$(".stn",r).checked=true;$$(".ss",r)[c.rest].checked=true;$(".rs",r).checked=true;$(".rv",r).value="75"}
  if(c.phys){$("#frk").checked=true;$(".fr",r).checked=true;$(".fv",r).value="0,75";if(c.phys==="local")$(".fv",r).dataset.physeg="0"}
  if(c.dia){$(".dia",r).checked=true;$(".darea",r).value=c.dia;}
  if(c.ocDraft){$(".occ",r).checked=true;}
  if(c.graft){confirmGraftTargets([c.graft]);const g=row("g_"+c.graft);$$(".v",g)[1].value="65"}
  if(c.pci){$("#stent").checked=true;upd();
    const st=$('.srow[data-k="'+k+'"]');addSt(st,String(c.pci[0]));
    const e=$$(".ent",st).at(-1);$$(".es",e).forEach((x,i)=>x.checked=c.pci.includes(i));$(".ez",e).value="3028";$(".eb",e).value="2,5";$(".eq",e).value="12";
  }
  upd();
 },c);
}
const p="в проксимальной трети",s="в средней трети",d="в дистальной трети",pc="в проксимальной и средней третях",cd="в средней и дистальной третях";
const sten=(x,v)=>x+" стенозирована до "+v+"%";
const tor=(x,marked=false)=>x+(marked?" выраженно извитая":" извитая");
const cases={
 "approved-proximal-stenosis-distal-tortuosity":{v:{0:75},tor:[2],exact:sten(p,75)+", "+tor(d)+"."},
 "approved-middle-stenosis-middle-distal-tortuosity":{v:{1:95},tor:[1,2],exact:sten(s,95)+", "+tor(cd)+"."},
 "approved-whole-tortuosity-first":{v:{1:95},tor:[0,1,2],exact:"на всём протяжении извитая, "+sten(s,95)+"."},
 "skip-stenosis":{v:{0:75},unchanged:true},
 "normal":{unchanged:true},
 "tor-alone":{tor:[2],exact:tor(d)+", стенотического поражения не выявлено."},
 "tor-alone-normal-toggle":{tor:[0],norm:true,exact:tor(p)+", стенотического поражения не выявлено."},
 "tor-empty-selections-as-whole":{v:{0:75},tor:[],marked:true,exact:"на всём протяжении выраженно извитая, "+sten(p,75)+"."},
 "global-severity-and-conclusion":{v:{0:75},tor:[0,1,2],marked:true,tzc:true,exact:"на всём протяжении выраженно извитая, "+sten(p,75)+"."},
 "disjoint-without-disease":{tor:[0,2],exact:tor(p)+", "+tor(d)+", стенотического поражения не выявлено."},
 "disjoint-both-sides":{v:{1:75},tor:[0,2],marked:true,tzc:true,exact:tor(p,true)+", "+sten(s,75)+", "+tor(d,true)+"."},
 "proximal-tortuosity-before-apart-stenosis":{v:{1:75,2:90},tor:[0],contains:[tor(p),sten(s,75),"в дистальной трети – до 90%"]},
 "mixed-stenosis-between-disjoint":{v:{0:75,1:85,2:95},tor:[0,2],contains:[sten(p,75),tor(p),sten(s,85),"в дистальной трети – до 95%",tor(d)]},
 "tortuosity-between-separate-stenoses":{v:{0:75,2:85},tor:[1],exact:sten(p,75)+", "+tor(s)+", "+sten(d,85)+"."},
 "genuinely-linked-prox-mid":{v:{1:75},lk:[0],tor:[0],contains:["в проксимальной и средней трети на протяжении стенозирована с участком стеноза до 75%",tor(p)]},
 "genuinely-linked-mid-dist":{v:{1:75},lk:[1],tor:[0,1],contains:[tor(pc),"в средней и дистальной трети на протяжении стенозирована с участком стеноза до 75%"]},
 "genuinely-linked-mid-dist-same-start":{v:{2:75},lk:[1],tor:[1,2],contains:["в средней и дистальной трети на протяжении стенозирована с участком стеноза до 75%",tor(cd)]},
 "ostial-start-before-p":{v:{0:75},ost:true,tor:[0],contains:["от устья "+sten(p,75),tor(p)]},
 "stem-masculine":{k:"tr",v:{1:75},tor:[1,2],marked:true,contains:["в среднем сегменте стенозирован до 75%","в среднем и дистальном сегментах выраженно извит"]},
 "global-phys-stays-with-stenosis":{v:{0:75},tor:[2],phys:"global",contains:[sten(p,75),"ФРК 0,75",tor(d)]},
 "local-phys-stays-with-stenosis":{v:{0:75},tor:[2],phys:"local",contains:[sten(p,75),"ФРК 0,75",tor(d)]},
 "dia-with-trailing-tortuosity-and-phys":{v:{0:75},tor:[2],phys:"global",dia:"all",contains:["диаметр артерии менее 2 мм",sten(p,75),"ФРК 0,75",tor(d)]},
 "draft-remains-incomplete":{tor:[2],ocDraft:true,contains:[tor(d),"локализация не указана"],lacks:["ПРАВАЯ КОРОНАРНАЯ АРТЕРИЯ (ПКА): стенотического поражения не выявлено"]},
 "diagonal":{k:"dv",v:{1:75},tor:[2],contains:[sten(s,75),tor(d)]},
 "vtc":{k:"vtk",v:{0:70},tor:[1,2],marked:true,contains:[sten(p,70),tor(cd,true)]},
 "right-terminal-branch":{k:"zmzhv",v:{1:80},tor:[0,2],contains:[tor(p),sten(s,80),tor(d)]},
 "graft-paired-native":{k:"pm",graft:"pm",v:{0:70},tor:[2],contains:[sten(p,70),tor(d),"в средней трети стенозирован до 65%"]},
 "chronic-occluded":{v:{0:75,2:95},tor:[1],oc:1,contains:[sten(p,75),"в средней трети окклюзирована",tor(s)],lacks:["95%"]},
 "acute-occluded":{v:{0:75,2:95},tor:[1],oc:1,acute:true,contains:[sten(p,75),"в средней трети окклюзирована","острая окклюзия",tor(s)],lacks:["95%"]},
 "restenosis-independent":{v:{0:75},rest:1,tor:[2],contains:[sten(p,75),"в средней трети визуализируется установленный ранее стент с рестенозом до 75%",tor(d)]},
 "native-other-artery":{v:{0:75},tor:[2],mark:"pm",exact:sten(p,75)+", "+tor(d)+"."},
 "item10-link-PCI":{v:{1:75},lk:[1],tor:[2],pci:[1,2],contains:["в средней и дистальной трети на протяжении стенозирована с участком стеноза до 75%",tor(d)],pciText:"предилатация стеноза средней и дистальной трети ПКА"},
 "CTO-PCI":{v:{0:75},tor:[2],oc:2,pci:[2],contains:[sten(p,75),"в дистальной трети окклюзирована",tor(d)]}
};
for(let i=0;i<3;i++)for(let q=0;q<3;q++){
 const loc=[p,s,d];cases["single-location-grid-"+i+q]={v:{[i]:75},tor:[q],exact:(i<=q?[sten(loc[i],75),tor(loc[q])]:[tor(loc[q]),sten(loc[i],75)]).join(", ")+"."};
}
const rca=o=>o.o1.split("\n").find(x=>x.startsWith("ПРАВАЯ КОРОНАРНАЯ АРТЕРИЯ (ПКА): "));
const withoutArtery=(str,k)=>{
 if(!k||k==="pka")return str.split("\n").filter(x=>!x.startsWith("ПРАВАЯ КОРОНАРНАЯ АРТЕРИЯ (ПКА): ")).join("\n");
 return str;
};
function ordered(t,arr){let start=0;for(const x of arr){const i=t.indexOf(x,start);assert.ok(i>=0,"Ordered term is missing: "+x+"\n"+t);start=i+x.length}}
function diffText(o,n,c){
 for(const id of Object.keys(o))if(id!=="o1"||c.unchanged)assert.equal(n[id],o[id],id+" unaffected");
 if(c.exact)assert.equal(rca(n), "ПРАВАЯ КОРОНАРНАЯ АРТЕРИЯ (ПКА): "+c.exact);
 if(c.contains)ordered(n.o1,c.contains);
 if(c.lacks)for(const m of c.lacks)assert.ok(!n.o1.includes(m),m+" hidden");
 if(c.pciText)assert.ok(n.o2.includes(c.pciText),n.o2);
 if((c.k||"pka")==="pka")assert.equal(withoutArtery(n.o1,c.k),withoutArtery(o.o1,c.k),"all other KAG lines untouched");
}
async function paste(p){
 await p.evaluate(()=>{const t=document.createElement("textarea");t.id="item13-paste";t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus()});
 await p.keyboard.press("Control+v");
 return p.evaluate(()=>{const t=$("#item13-paste"),v=t.value;t.remove();return v});
}
async function copy(p,native){
 await p.evaluate(()=>setTab("out"));
 if(native){const o=p.locator("#o1");await o.focus();await o.selectText();await p.keyboard.press("Control+c")}
 else {const b=p.locator('[data-c=o1]');await b.click();await b.filter({hasText:"Скопировано"}).waitFor();}
 return paste(p);
}
async function real(p){
 const r=row(p,"pka");
 await r.locator(".v").nth(0).fill("75");await r.locator(".v").nth(0).press("Tab");
 await r.locator(".mo").click();
 await r.locator("label:has(>.tor)").click();
 const det=r.locator(".tord");await det.waitFor();
 const tg=det.locator("label:has(>.tsg)");
 for(const i of [0,1,2])if(await tg.nth(i).locator(".tsg").isChecked()!==(i===2))await tg.nth(i).click();
 const degree=det.locator(".tdeg");
 if(await degree.locator(".tmd").isChecked())await degree.click();
 await degree.click();
 const result=await get(p);
 assert.equal(await copy(p,false),result.o1);assert.equal(await copy(p,true),result.o1);
 await p.evaluate(()=>setTab("in"));await p.locator("#undo").click();
 const undo=await get(p),sig=await getSig(p,"pka");
 assert.deepEqual(sig.tsg,[false,false,true]);
 assert.notEqual(undo.o1,result.o1);
 return {result,undo,sig};
}
async function anomaly(p){
 await p.locator("#kag-anomaly-toggle").click();const menu=p.locator("#kag-anomaly-editor");
 await menu.locator('[name="artery"]').selectOption("ov");
 await menu.locator('[name="origin"]').selectOption("right-sinus");
 await menu.locator('[name="ostium"]').selectOption("separate");
 await menu.locator('[type="submit"]').click();await menu.waitFor({state:"hidden"});
 await seed(p,{k:"ov",v:{0:75},tor:[2]});
 const result=await get(p);
 assert.equal(await copy(p,true),result.o1);
 return result;
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",headless:true,args:["--no-sandbox","--disable-gpu","--disable-software-rasterizer","--disable-dev-shm-usage","--disable-background-networking","--allow-file-access-from-files"]});
 try {
  const match=process.env.MATCH?new RegExp(process.env.MATCH):/.*/;
  const old=FREEZE?await open(b,BASE):null,now=FREEZE?null:await open(b,KAG);
  const priorData=FREEZE?null:JSON.parse(fs.readFileSync(path.join(OUT,"frozen.json"),"utf8"));
  for(const [name,c] of Object.entries(cases)){
   if(!match.test(name))continue;
   try{if(FREEZE){
    console.log("FREEZE",name);await reset(old);await seed(old,c);const o=await get(old);baseline[name]={o,signature:await getSig(old,c.k||"pka")};
    fs.writeFileSync(path.join(OUT,"frozen.json"),JSON.stringify(baseline,null,2)+"\n");
   }else{
    const prior=priorData[name];
    await reset(now);await seed(now,c);const n=await get(now),sig=await getSig(now,c.k||"pka");
    fs.writeFileSync(path.join(OUT,name+".json"),JSON.stringify({baseline:prior,candidate:{o:n,signature:sig}},null,2)+"\n");
    assert.deepEqual(sig,prior.signature,name+" input/LES parity");
    diffText(prior.o,n,c);
    passed.push(name);console.log("PASS",name);
   }}catch(e){failed.push([name,String(e)]);console.error("FAIL",name,e.message)}
  }
  if(match.test("real-RCA-copy-undo"))try{
   const pg=await open(b,FREEZE?BASE:KAG);await reset(pg);const r=await real(pg);
   if(FREEZE){
    assert.match(rca(r.result),/извита в дистальной трети, в проксимальной трети стенозирована до 75/);baseline.real=r;
   }else {
    const f=JSON.parse(fs.readFileSync(path.join(OUT,"frozen.json"),"utf8")).real;
    assert.equal(rca(r.result),"ПРАВАЯ КОРОНАРНАЯ АРТЕРИЯ (ПКА): "+sten(p,75)+", "+tor(d)+".");
    assert.equal(rca(r.undo),"ПРАВАЯ КОРОНАРНАЯ АРТЕРИЯ (ПКА): "+sten(p,75)+", "+tor(d,true)+".");
    for(const id of Object.keys(r.result).filter(x=>x!=="o1")){assert.equal(r.result[id],f.result[id]);assert.equal(r.undo[id],f.undo[id])}
    assert.deepEqual(r.sig,f.sig);
    fs.writeFileSync(path.join(OUT,"real-RCA-copy-undo.json"),JSON.stringify({baseline:f,candidate:r},null,2)+"\n");
    passed.push("real-RCA-copy-undo");console.log("PASS real-RCA-copy-undo");
   }
   await pg.context().close();
  }catch(e){failed.push(["real-RCA-copy-undo",String(e)]);console.error(e)}
  if(match.test("real-anomalous-LCx"))try{
   const pg=await open(b,FREEZE?BASE:KAG);await reset(pg);const n=await anomaly(pg);
   if(FREEZE)baseline.anomaly=n;
   else {
    const f=JSON.parse(fs.readFileSync(path.join(OUT,"frozen.json"),"utf8")).anomaly;
    ordered(n.o1,["ОВ отходит отдельным устьем от правого синуса Вальсальвы",sten(p,75),tor(d)]);
    for(const id of Object.keys(n).filter(x=>x!=="o1"))assert.equal(n[id],f[id]);
    fs.writeFileSync(path.join(OUT,"real-anomalous-LCx.json"),JSON.stringify({baseline:f,candidate:n},null,2)+"\n");
    passed.push("real-anomalous-LCx");console.log("PASS real-anomalous-LCx");
   }
   await pg.context().close();
  }catch(e){failed.push(["real-anomalous-LCx",String(e)]);console.error(e)}
  assert.deepEqual(errors,[],"uncaught errors");assert.deepEqual(requests,[],"HTTP requests");
  if(FREEZE){fs.writeFileSync(path.join(OUT,"frozen.json"),JSON.stringify(baseline,null,2)+"\n");console.log("Frozen",Object.keys(baseline).length)}
  else{fs.writeFileSync(path.join(OUT,"result.json"),JSON.stringify({passed,failed,errors,requests},null,2)+"\n");console.log("PASS total",passed.length)}
  assert.deepEqual(failed,[],"failed cases");
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});


