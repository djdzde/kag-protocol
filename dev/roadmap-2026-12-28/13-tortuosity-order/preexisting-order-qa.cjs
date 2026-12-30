const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const BASE=process.env.BASE,KAG=process.env.KAG,OUT=process.env.QA_OUT;if(!BASE||!KAG||!OUT)throw Error("BASE,KAG,QA_OUT required");fs.mkdirSync(OUT,{recursive:true});
const errors=[],requests=[],passed=[],failed=[];
const r=(p,k)=>p.locator('#arts .row[data-k="'+k+'"]');
const output=p=>p.evaluate(()=>Object.fromEntries(["o1","o2","o3","o4","o5","o6"].map(id=>[id,$("#"+id).value])));
async function sig(p,k){return p.evaluate(k=>{const x=row(k),o=R(x);return {v:o.v,lk:o.lk,tor:o.tor,tsg:o.tsg,tmd:o.tmd,stn:o.stn,ss:o.ss,sop:o.sop,rs:o.rs,rv:o.rv,ost:o.ost,occ:o.occ,oc:o.oc,ot:o.ot,phys:o.phys,fr:o.fr,mr:o.mr,les:LES(o),fallback:window.GENFB||0}},k)}
async function snapshot(p,k){const title=await p.evaluate(k=>k==="tr"?"Ствол ЛКА":ag(k).f,k),out=await output(p);const line=out.o1.split("\n").find(x=>x.startsWith(title+": "));assert.ok(line,title+" in KAG");return {out,line,model:await sig(p,k)}}
async function open(b,file){
 const p=await b.newPage();await p.setViewportSize({width:1632,height:1100});await p.emulateMedia({reducedMotion:"reduce"});p.setDefaultTimeout(20000);
 p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",x=>x.accept());p.on("request",x=>{if(/^https?:/.test(x.url()))requests.push(x.url())});
 await p.route(/^https?:/,x=>x.abort());await p.goto(pathToFileURL(path.resolve(file)).href,{waitUntil:"domcontentloaded"});
 await (await p.context().newCDPSession(p)).send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 return p
}
async function reset(p){await p.evaluate(()=>{window._ETR=1;window.HLON=0;RESET();delete $("#cl").dataset.t;defCol();setTab("in");upd()})}
async function seed(p,c){
 await p.evaluate(c=>{
  const k=c.k||"pka",x=row(k);x.hidden=false;x.classList.remove("hid");
  if(c.graft){confirmGraftTargets([k]);$$(".v",row("g_"+k))[0].value="65"}
  for(const [i,v] of Object.entries(c.v))$$(".v",x)[i].value=String(v);
  for(const i of c.lk||[])$$(".lk",x)[i].checked=true;
  $(".lng",x).checked=!!c.lk?.length;$(".ost",x).checked=!!c.ost;
  $(".tor",x).checked=true;$(".tmd",x).checked=!!c.mild;$$(".tsg",x).forEach((el,i)=>el.checked=c.tor.includes(i));
  $(".stn",x).checked=true;$$(".ss",x).forEach((el,i)=>el.checked=c.stent.includes(i));
  if(c.rest){$(".rs",x).checked=true;$(".rv",x).value="70"}
  if(c.oc!=null){$(".occ",x).checked=true;$(".ot",x).value="c";$$(".oc",x)[c.oc].checked=true}
  if(c.phys){$("#frk").checked=true;$(".fr",x).checked=true;$(".fv",x).value="0,75";if(c.phys==="local")$(".fv",x).dataset.physeg=String(+Object.keys(c.v).at(-1))}
  upd();
  $(".sop1",x).checked=c.pos==="p";$(".sop2",x).checked=c.pos==="d";upd();
 },c);
 const m=await sig(p,c.k||"pka");
 assert.equal(m.sop,c.pos==="none"?"":c.pos,"actual supported position");
 assert.equal(m.fallback,0);
}
const cases={
 "rca-CD-distal-numerical-before-stent":{v:{2:75},lk:[1],stent:[2],pos:"p",tor:[1],anchor:1,oldWrong:true},
 "rca-CD-distal-numerical-after-stent":{v:{2:75},lk:[1],stent:[2],pos:"d",tor:[1],anchor:1,oldWrong:true},
 "rca-PC-mid-numerical-before-stent":{v:{1:75},lk:[0],stent:[1],pos:"p",tor:[0],anchor:0,oldWrong:true},
 "rca-PC-mid-numerical-after-stent":{v:{1:75},lk:[0],stent:[1],pos:"d",tor:[0],anchor:0,oldWrong:true},
 "rca-PCD-distal-numerical-after-stent":{v:{2:75},lk:[0,1],stent:[2],pos:"d",tor:[1],anchor:0,oldWrong:true},
 "rca-PCD-distal-numerical-before-stent":{v:{2:75},lk:[0,1],stent:[2],pos:"p",tor:[0],anchor:0,oldWrong:true},
 "rca-CD-proximal-tor-earlier":{v:{2:75},lk:[1],stent:[2],pos:"p",tor:[0],anchor:1,unchanged:true},
 "rca-CD-disjoint-tor":{v:{2:75},lk:[1],stent:[2],pos:"p",tor:[0,2],anchor:1,unchanged:true},
 "rca-CD-whole-tor":{v:{2:75},lk:[1],stent:[2],pos:"p",tor:[0,1,2],anchor:1,unchanged:true},
 "rca-CD-middle-numerical":{v:{1:75},lk:[1],stent:[1],pos:"d",tor:[1],anchor:1,unchanged:true},
 "rca-CD-two-numerical":{v:{1:75,2:85},lk:[1],stent:[1,2],pos:"d",tor:[2],anchor:1,unchanged:true},
 "rca-CD-extended-old-stent":{v:{2:75},lk:[1],stent:[1,2],pos:"d",tor:[1],anchor:1,unchanged:true},
 "rca-PC-middle-stent-ostial":{v:{1:75},lk:[0],stent:[1],pos:"p",tor:[0],anchor:-1,ost:true,unchanged:true},
 "rca-CD-plus-independent-proximal":{v:{0:80,2:75},lk:[1],stent:[2],pos:"p",tor:[1],anchor:1,oldWrong:true,other:true},
 "rca-CD-phys-global":{v:{2:75},lk:[1],stent:[2],pos:"p",tor:[1],anchor:1,oldWrong:true,phys:"global"},
 "rca-CD-phys-local":{v:{2:75},lk:[1],stent:[2],pos:"d",tor:[1],anchor:1,oldWrong:true,phys:"local"},
 "rca-PC-chronic-distal":{v:{1:75,2:95},lk:[0],stent:[1],pos:"p",tor:[0],anchor:0,oldWrong:true,oc:2,lacks95:true},
 "rca-stent-interior-no-pos":{v:{1:75},lk:[0,1],stent:[0,1,2],pos:"none",tor:[2],rest:true,unchanged:true},
 "diagonal-CD":{k:"dv",v:{2:75},lk:[1],stent:[2],pos:"p",tor:[1],anchor:1,oldWrong:true,mild:true},
 "obtuse-marginal-PC":{k:"vtk",v:{1:75},lk:[0],stent:[1],pos:"d",tor:[0],anchor:0,oldWrong:true},
 "LM-CD":{k:"tr",v:{2:75},lk:[1],stent:[2],pos:"p",tor:[1],anchor:1,oldWrong:true},
 "native-LAD-with-graft":{k:"pm",v:{2:75},lk:[1],stent:[2],pos:"p",tor:[1],anchor:1,oldWrong:true,graft:true},
 "anomalous-LCx":{k:"ov",v:{2:75},lk:[1],stent:[2],pos:"p",tor:[1],anchor:1,oldWrong:true,anomaly:true}
};
function torParts(c){const k=c.k||"pka",a=k==="tr"?["проксимальном","среднем","дистальном"]:["проксимальной","средней","дистальной"],suffix=(c.mild?"":"выраженно ")+"извит"+(k==="tr"?"":"ая");
 if(c.tor.length===3)return [{start:-2,text:"на всём протяжении "+suffix}];
 const groups=[];for(const i of c.tor){const g=groups.at(-1);if(g&&g.at(-1)+1===i)g.push(i);else groups.push([i])}
 return groups.map(g=>({start:g[0],text:"в "+g.map(i=>a[i]).join(" и ")+" "+(k==="tr"?(g.length>1?"сегментах":"сегменте"):(g.length>1?"третях":"трети"))+" "+suffix}));
}
function strip(text,parts){for(const {text:x} of parts){assert.ok(text.includes(x),"expected tortuosity "+x);const after=", "+x,before=x+", ";if(text.includes(after))text=text.replace(after,"");else if(text.includes(before))text=text.replace(before,"");else throw Error("cannot detach isolated phrase "+x+" from "+text)}return text}
function order(snapshot,c){const line=snapshot.line,ill=line.indexOf("до 75%"),old=line.indexOf("визуализируется установленный ранее стент");
 // Cases with plural old stents or multiple stenoses still keep the compound pair.
 const st=old>=0?old:line.indexOf("визуализируются установленные ранее стенты"),s=ill>=0?ill:line.indexOf("стенозирован");
 assert.ok(s>=0&&st>=0,"both stenosis & old implant: "+line);
 if(c.pos==="p")assert.ok(s<st,"before-stent qualifier preserved: "+line);
 if(c.pos==="d")assert.ok(st<s||c.v[1]===75&&c.v[2]===85,"after-stent qualifier preserved: "+line);
 const a=Math.min(s,st),b=Math.max(s,st);
 for(const x of torParts(c)){const i=line.indexOf(x.text);assert.ok(i>=0,line);
  if(x.start<c.anchor)assert.ok(i<a,"tortuosity anatomically earlier: "+line);
  else assert.ok(i>b,"compound group first: "+line)}
 if(c.phys){const f=line.indexOf("ФРК 0,75");assert.ok(f>=0&&f<line.indexOf(torParts(c)[0].text),"phys attached to compound: "+line)}
 if(c.other)assert.ok(line.indexOf("до 80%")<s,line);
 if(c.lacks95)assert.ok(!line.includes("95%"),line);
}
function compare(name,c,a,b){assert.deepEqual(a.model,b.model,name+" model");
 for(const id of Object.keys(a.out).filter(x=>x!=="o1"))assert.equal(a.out[id],b.out[id],name+" unaffected "+id);
 const parts=torParts(c);assert.equal(strip(a.out.o1,parts),strip(b.out.o1,parts),name+" identical clinical phrasing without tortuosity");
 if(c.pos!=="none")order(b,c);
 if(c.oldWrong)assert.throws(()=>order(a,c),name+" parent failure reproduced");
 if(c.unchanged)assert.equal(a.out.o1,b.out.o1,name+" unchanged");
 fs.writeFileSync(path.join(OUT,name+".json"),JSON.stringify({baseline:a,candidate:b},null,2)+"\n");
 passed.push(name);console.log("PASS",name,b.line)
}
async function selectAnomaly(p){await p.locator("#kag-anomaly-toggle").click();const menu=p.locator("#kag-anomaly-editor");await menu.locator('[name="artery"]').selectOption("ov");await menu.locator('[name="origin"]').selectOption("right-sinus");await menu.locator('[name="ostium"]').selectOption("separate");await menu.locator('[type="submit"]').click();await menu.waitFor({state:"hidden"})}
async function copy(p,native){
 await p.evaluate(()=>setTab("out"));
 if(native){const o=p.locator("#o1");await o.focus();await o.selectText();await p.keyboard.press("Control+c")}
 else {const b=p.locator('[data-c=o1]');await b.click();await b.filter({hasText:"Скопировано"}).waitFor();}
 await p.evaluate(()=>{const t=document.createElement("textarea");t.id="item13p1-paste";t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus()});await p.keyboard.press("Control+v");
 return p.evaluate(()=>{const t=$("#item13p1-paste"),v=t.value;t.remove();return v})
}
async function real(p,all=false,side="p"){
 const x=r(p,"pka");await x.locator(".v").nth(2).fill("75");await x.locator(".v").nth(2).press("Tab");
 await x.locator("label:has(>.lk)").nth(1).click();if(all)await x.locator("label:has(>.lk)").nth(0).click();
 const det=x.locator(".det");if(!await x.locator(".mo").isVisible())throw Error("detail toggle missing");
 await x.locator(".mo").click();if(!await x.locator("label:has(>.tor)").isVisible())await x.locator(".mo").click();
 await x.locator("label:has(>.tor)").click();const td=x.locator(".tord");await td.waitFor();
 const ts=td.locator("label:has(>.tsg)");for(const i of [0,1,2])if(await ts.nth(i).locator(".tsg").isChecked()!==(i===1))await ts.nth(i).click();
 if(await td.locator(".tmd").isChecked())await td.locator(".tdeg").click();
 await x.locator("label:has(>.stn)").click();const st=x.locator("label:has(>.ss)");
 if(!await st.nth(2).locator(".ss").isChecked())await st.nth(2).click();for(const i of [0,1])if(await st.nth(i).locator(".ss").isChecked())await st.nth(i).click();
 const label=x.locator("label:has(>.sop"+(side==="p"?1:2)+")");await label.waitFor();if(await label.locator("input").isChecked())await label.click();
 const before=await snapshot(p,"pka");
 await label.click();const after=await snapshot(p,"pka");
 assert.equal(after.model.sop,side,"actual qualifier selected");
 assert.equal(await copy(p,false),after.out.o1,"real KAG button");assert.equal(await copy(p,true),after.out.o1,"native Ctrl+C");
 await p.evaluate(()=>setTab("in"));await p.locator("#undo").click();const undone=await snapshot(p,"pka");
 for(const id of Object.keys(before.out))assert.equal(undone.out[id],before.out[id],id+" one Undo");
 assert.deepEqual(undone.model,before.model,"Undo selection");
 return {before,after,undone}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",headless:true,args:["--no-sandbox","--disable-gpu","--disable-software-rasterizer","--disable-dev-shm-usage","--disable-background-networking","--allow-file-access-from-files"]});
 try{
  const match=process.env.MATCH?new RegExp(process.env.MATCH):/.*/;
  const keep=Object.entries(cases).filter(([n])=>match.test(n)),prior={};if(keep.length){
   const old=await open(b,BASE);
   for(const [n,c] of keep){try{await reset(old);if(c.anomaly)await selectAnomaly(old);await seed(old,c);prior[n]=await snapshot(old,c.k||"pka")}catch(e){failed.push([n,"parent: "+e.message]);console.error(n,e.message)}}
   await old.context().close();
   fs.writeFileSync(path.join(OUT,"parent-fixtures.json"),JSON.stringify(prior,null,2)+"\n");
   const now=await open(b,KAG);for(const [n,c] of keep){try{if(!prior[n])continue;await reset(now);if(c.anomaly)await selectAnomaly(now);await seed(now,c);const current=await snapshot(now,c.k||"pka");fs.writeFileSync(path.join(OUT,n+".json"),JSON.stringify({baseline:prior[n],candidate:current},null,2)+"\n");compare(n,c,prior[n],current)}catch(e){failed.push([n,e.message]);console.error(n,e.message)}}
   await now.context().close();
  }
  for(const [n,all,side] of [["real-CD-behind",false,"p"],["real-PCD-front",true,"d"]])if(match.test(n)){try{
   const a=await open(b,BASE);await reset(a);const old=await real(a,all,side);await a.context().close();
   const p=await open(b,KAG);await reset(p);const got=await real(p,all,side);await p.context().close();
   const c={k:"pka",v:{2:75},lk:all?[0,1]:[1],stent:[2],pos:side,tor:[1],anchor:all?0:1,oldWrong:true};
   fs.writeFileSync(path.join(OUT,n+"-full.json"),JSON.stringify({baseline:old,candidate:got},null,2)+"\n");compare(n,c,old.after,got.after)
  }catch(e){failed.push([n,e.message]);console.error(n,e.stack)}}
 }finally{await b.close()}
 const summary={passed,failed,errors,requests};fs.writeFileSync(path.join(OUT,"result.json"),JSON.stringify(summary,null,2)+"\n");console.log("TOTAL",passed.length,"FAILED",failed.length);assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
})().catch(e=>{console.error(e);process.exitCode=1});

