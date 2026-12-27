const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),{open,group,shown,mode,realCopy,setNumber,errors}=require("../batch4a/qa.cjs"),{openEdit,apply,f}=require("../wizard-rebuild/matrix.cjs");
const files=path.resolve(__dirname,"../../../test-builds"),file=files+"/KAG_v4.38_batch9a_offline.html",base=files+"/KAG_v4.38_wizard_header_offline.html",out=path.join(__dirname,"evidence"),ids=["o1","o2","o3","o4","o5","o6"];
const state=p=>p.evaluate(ids=>Object.fromEntries(ids.map(id=>[id,{generated:GEN[id],raw:$("#"+id).value,lock:!!$("#"+id).dataset.d}])),ids);
const note=(p,id,key,text,pattern)=>p.evaluate(({id,key,text,pattern})=>{
 const fragments=OwnText.fragments(id),f=fragments.find(x=>x.key.startsWith(key)&&(!pattern||GEN[id].slice(x.from,x.to).includes(pattern)));if(!f)throw Error("no fragment "+key+" "+id+" "+pattern);
 const snippet=GEN[id].slice(f.from,f.to),n=pattern?snippet.indexOf(pattern)+pattern.length:snippet.search(/\s/);const offset=f.from+(n>0?n:snippet.length);
 const uid=OwnText.add(id,offset,text),item=OwnText.list(id).find(x=>x.id===uid);if(item.status!=="placed")throw Error("initial note not placed: "+JSON.stringify(item));return uid;
 },{id,key,text,pattern});
const record=(p,uid)=>p.evaluate(uid=>OwnText.list().find(x=>x.id===uid),uid);
const copyValue=(p,id)=>p.evaluate(id=>OwnText.copyValue(id),id);
async function paste(p){await p.evaluate(()=>{const t=document.createElement("textarea");t.id="own-test-paste";t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus()});await p.keyboard.press("Control+v");return p.evaluate(()=>{const t=$("#own-test-paste"),v=t.value;t.remove();return v})}
async function sentinel(p){await p.evaluate(()=>{const t=document.createElement("textarea");t.id="own-test-sentinel";t.value="Sentinel untouched";t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus();t.select()});await p.keyboard.press("Control+c");await p.evaluate(()=>$("#own-test-sentinel").remove())}
async function copy(p,id){const b=p.locator("[data-c="+id+"]");await b.click();await b.filter({hasText:"Скопировано"}).waitFor();return paste(p)}
async function blocked(p,id){await sentinel(p);await p.locator("[data-c="+id+"]").click();await p.waitForTimeout(100);assert.equal(await paste(p),"Sentinel untouched");assert.equal(await copyValue(p,id),null)}
async function setup(p,x){await p.emulateMedia({reducedMotion:"reduce"});const c=await group(p,x);await shown(p,c);return c}
(async()=>{let b=await chromium.launch({executablePath:"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 if(!process.env.EVENTS_ONLY){const p=await open(b,file),q=await open(b,base);try{const x={k:"tr",side:"ov",tech:"cul"};const c=await setup(p,x);await setup(q,x);const original=await state(p);assert.deepEqual(original,await state(q));assert.equal(await p.locator("button:has-text('Свой текст')").count(),0);
 await p.bringToFront();const notes={};
 for(const id of ids){const key=id==="o1"?"artery:tr":id==="o2"?"implant:":id==="o3"?"artery:tr":"aggregate:"+id;
  notes[id]=await note(p,id,key,"[Проверочная вставка "+id+" <&>]");
  assert.deepEqual(await state(p),original);
  const v=await copyValue(p,id);assert.ok(v.includes("[Проверочная вставка "+id+" <&>]"));assert.equal(await copy(p,id),v);assert.ok(!ids.filter(x=>x!==id).some(x=>v.includes("вставка "+x+" ")));
 }
 console.log("PASS actual six copies, literal custom text, unchanged GEN/raw/manual locks and exact baseline");
 fs.writeFileSync(out+"/actual-six.json",JSON.stringify(await p.evaluate(()=>Object.fromEntries(["o1","o2","o3","o4","o5","o6"].map(id=>[id,OwnText.copyValue(id)]))),null,2));
 await p.locator("#o2").focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+c");assert.equal(await paste(p),await copyValue(p,"o2"));
 await p.evaluate(uid=>OwnText.edit(uid,"[Заменённая вставка]"),notes.o3);assert.ok(await p.evaluate(()=>WARN.some(x=>x.copied&&x.e.id==="o3")));assert.equal(await copy(p,"o3"),await copyValue(p,"o3"));assert.ok(!(await p.evaluate(()=>WARN.some(x=>x.copied&&x.e.id==="o3"))));console.log("PASS Ctrl+C, own revision stale-copy warning and recopy");
 // Raw manual edit must not merge a generated-anchor note silently.
 await p.locator("#o2").fill(original.o2.raw+" Ручное исправление.");await p.locator("#o1").focus();assert.ok((await state(p)).o2.lock);assert.equal((await record(p,notes.o2)).status,"manual");await blocked(p,"o2");assert.ok(await copy(p,"o1"));await p.locator("[data-rf=o2]").click();assert.equal((await record(p,notes.o2)).status,"placed");console.log("PASS true manual lock isolated, unresolved copy blocked, regenerate restores anchor");
 // Numeric stenosis update: actual native form input, same artery and context.
 const tr=p.locator(".row[data-k=tr] .v").first();await tr.fill("90");await tr.press("Tab");assert.equal((await record(p,notes.o1)).status,"placed");assert.equal((await record(p,notes.o3)).status,"placed");assert.ok((await copyValue(p,"o1")).includes("90%"));
 await mode(p,"one");for(const id of ["o4","o5","o6"])assert.equal((await record(p,notes[id])).status,"placed",id+" unaffected field");assert.equal((await record(p,notes.o2)).status,"placed");assert.equal((await record(p,notes.o1)).status,"placed");assert.ok(!(await copyValue(p,"o2")).includes("вставка o1"));const combined=await note(p,"o2","combined:artery:tr","[Только объединённый КАГ]");
 await mode(p,"dual");assert.equal((await record(p,combined)).status,"unplaced");await blocked(p,"o2");await mode(p,"one");assert.equal((await record(p,combined)).status,"placed");await p.evaluate(uid=>OwnText.remove(uid),combined);await mode(p,"dual");
 console.log("PASS numeric artery edit and explicit field isolation over mode merge/split");
 // Old physical implant note cannot jump to a recreated equivalent.
 const oldRecord=await record(p,notes.o2);await openEdit(p,c,"cul",false);for(let i=0;i<2;i++){await f(p,"size").fill(i?"2519":"3028");await p.locator("#bfch .wform button[type=submit]").click()}
 assert.deepEqual(await record(p,notes.o2),oldRecord);await apply(p);assert.equal((await record(p,notes.o2)).status,"unplaced");assert.equal((await record(p,notes.o2)).text,oldRecord.text);await blocked(p,"o2");await p.locator("#undo").click();assert.equal((await record(p,notes.o2)).status,"placed");
 await p.locator("#clear-pci").click();await p.locator("#clear-pci").click();assert.equal((await record(p,notes.o2)).status,"unplaced");assert.equal((await record(p,notes.o1)).status,"placed");assert.ok((await copyValue(p,"o1")).includes("вставка o1"));await p.locator("#undo").click();assert.equal((await record(p,notes.o2)).status,"placed");
 await p.locator("#rst").click();await p.locator("#rst").click();assert.equal(await p.evaluate(()=>OwnText.list().length),0);
 console.log("PASS atomic rebuild invalidates old physical identity, lossless note, Undo; clearPCI preserves KAG, retains unresolved PCI; RESET");
 }finally{await p.close();await q.close()}}
 const r=await open(b,file);try{const c=await setup(r,{k:"pm",side:"dv",tech:"T"});const tok=await r.evaluate(()=>window.pciCellTokens.ranges.find(x=>x.kind==="d"));assert.ok(tok);const n=await r.evaluate(({from})=>{const f=OwnText.fragments("o2").find(x=>x.from<=from&&from<x.to);return OwnText.add("o2",from,"[Числовая поправка]")},{from:tok.from});assert.equal((await record(r,n)).status,"placed");
 await setNumber(r,tok.seq,"d","275");assert.equal((await record(r,n)).status,"placed");assert.equal((await state(r)).o2.lock,false);assert.ok((await copy(r,"o2")).includes("2,75"));assert.ok((await copyValue(r,"o2")).includes("[Числовая поправка]"));console.log("PASS actual structured cell token edit preserves anchor and no manual lock");
 // Create two actual same-type events via the ribbon, not a text fixture.
 for(let i=0;i<2;i++){await r.locator("[data-stpop]:visible").first().click();await r.locator('[data-addev="ca"]:visible').first().click();await r.locator("#evpop").waitFor();await r.locator("#evpop [data-evx]").click()}
 const events=await r.evaluate(()=>OwnText.fragments("o2").filter(x=>x.key.startsWith("event:")&&GEN.o2.slice(x.from,x.to).includes("сердечной деятельности")));
 assert.ok(events.length>=2,JSON.stringify(events));
 const eventNote=await note(r,"o2",events[0].key,"[Только первое событие]","сердечной деятельности");
 const evId=events[0].key.match(/^event:\["([^"]+)"/)[1];await r.locator('#stline .mb.ev[data-seq="v-'+evId+'"]').click();await r.locator("#evpop [data-evdel]").click();assert.equal((await record(r,eventNote)).status,"unplaced");assert.equal((await record(r,eventNote)).text,"[Только первое событие]");await blocked(r,"o2");await r.locator("#undo").click();assert.equal((await record(r,eventNote)).status,"placed");console.log("PASS repeated actual events, delete one does not migrate note to the other, Undo");
 }finally{await r.close()}
 const z=await open(b,file);try{
 const result=await z.evaluate(()=>{const id="o1",s="Одинаковые слова вокруг места.";GEN[id]=s;$("#"+id).value=s;OwnText.publish({o1:[{key:"fixture",from:0,to:s.length}]},"fixture");const uid=OwnText.add(id,11,"Синтетический текст");const first=OwnText.list(id)[0];GEN[id]=s+" "+s;$("#"+id).value=GEN[id];OwnText.publish({o1:[{key:"fixture",from:0,to:s.length},{key:"fixture",from:s.length+1,to:2*s.length+1}]},"fixture");return {first,second:OwnText.list(id)[0],blocked:OwnText.blocked(id)}});
 assert.equal(result.first.status,"placed");assert.equal(result.second.status,"ambiguous");assert.equal(result.second.text,"Синтетический текст");assert.ok(result.blocked);console.log("PASS pure synthetic duplicate-context ambiguity, no ordinal fallback");
 }finally{await z.close()}
 assert.deepEqual(errors,[]);
 }finally{await b.close()}})().catch(e=>{console.error(e,errors);process.exit(1)});
