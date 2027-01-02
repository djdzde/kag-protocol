const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const file=process.env.KAG,base=process.env.BASE,out=process.env.QA_OUT;
if(!file||!base||!out)throw Error("KAG, BASE, QA_OUT required");
fs.mkdirSync(out,{recursive:true});
const errors=[],requests=[],rows=[];
const ids=["o1","o2","o3","o4","o5","o6"],proc=["o2","o4","o5","o6"];
const btn=(p,id)=>p.locator('[data-c="'+id+'"]'),note=(p,id)=>p.locator("#occ-copy-"+id),text=(p,id)=>p.locator("#"+id).inputValue();
const art=(p,k)=>p.locator('#arts .row[data-k='+k+']'),menu=p=>p.locator("#kag-anomaly-editor");
const newCase=async p=>{await p.evaluate(()=>{window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();upd()});await p.locator("#dom").waitFor()};
const edit=async(p,r,add=false)=>{
 await p.locator("#kag-anomaly-toggle").click();const m=menu(p);
 if(add)await m.locator("[data-anomaly-add]").click();
 for(const [k,v] of Object.entries(r)){
  if(k==="branches"){for(const key of v)await m.locator('[data-single-branch="'+key+'"]').click();continue}
  const control=m.locator('[name="'+k+'"]');
  if(v!==""||await control.isEnabled())await control.selectOption(v);
 }
 await m.locator("[type=submit]").click();
 await m.waitFor({state:"hidden",timeout:3500}).catch(async e=>{throw Error((await m.getByRole("alert").textContent())||e.message)});
};
const remove=async p=>{
 await p.locator("#kag-anomaly-toggle").click();
 await menu(p).locator("[data-anomaly-remove]").first().click();await menu(p).locator("[type=submit]").click();
 await menu(p).waitFor({state:"hidden"});
};
const mode=async(p,s)=>{await p.locator("#km-toggle").click();await p.locator('[data-kmode="'+s+'"]').click()};
const add=async(p,k,size="3028")=>{
 if(k.startsWith("g_")&&await p.locator("#stadd [data-stpop]").isVisible()){
  await p.locator("#stadd [data-stpop]").click();const popup=p.locator("#stadd .stpp");
  if(!await popup.locator(".apsw").isVisible())await popup.locator("[data-apsp]").click();
  await popup.locator('[data-adds="'+k+'"]').click();
 }else{
  const row=art(p,k),target=row.locator('[data-pd="1"]');await row.hover();if(!await target.isVisible())await row.locator(".sti").click();await target.click();
 }
 const e=p.locator('.srow[data-k='+k+'] .ent').last();
 if(size){await e.locator(".ez").fill(size);await e.locator(".ez").press("Tab")}
 return e;
};
const finding=async(p,k,value)=>{const f=art(p,k).locator(".v").nth(1);await f.fill(value);await f.press("Tab")};
const openDetails=async(p,k)=>{
 const r=art(p,k);await r.hover();if(!await r.evaluate(e=>e.classList.contains("open")))await r.locator(".mo").click();
};
const occ=async(p,k,ostial=false)=>{
 await openDetails(p,k);const r=art(p,k);await r.locator("label:has(>.occ)").click();
 if(ostial)await r.locator("label:has(>.oost)").click();
};
const ext="ОТДЕЛЬНЫЙ БУФЕР — проверка";
async function clipboard(b,p){
 const q=await p.context().newPage();
 await q.goto("data:text/html,<textarea aria-label='buffer'></textarea>");
 const t=q.getByRole("textbox");
 return {
  close:()=>q.close(),
  seed:async(s=ext)=>{await q.bringToFront();await t.fill(s);await t.selectText();await q.keyboard.press("Control+c");await p.bringToFront()},
  read:async()=>{await q.bringToFront();await t.fill("");await t.focus();await q.keyboard.press("Control+v");const s=await t.inputValue();await p.bringToFront();return s}
 };
}
const key=async(p,id,k="c")=>{await p.evaluate(()=>getSelection().removeAllRanges());const t=p.locator("#"+id);await t.focus();await t.selectText();await p.keyboard.press("Control+"+k)};
const hook=async(p,which)=>p.evaluate(which=>{
 const real=navigator.clipboard.writeText.bind(navigator.clipboard);
 window.exportTest={writes:[],fallback:0};const realExec=document.execCommand.bind(document);
 document.execCommand=(s,...a)=>{if(s==="copy")exportTest.fallback++;return realExec(s,...a)};
 navigator.clipboard.writeText=s=>{
  exportTest.writes.push(s);
  if(which==="fallback")return Promise.reject(Error("QA fallback"));
  if(which==="later")return new Promise((resolve,reject)=>exportTest.reject=()=>reject(Error("QA delayed")));
  return real(s);
 };
},which);
const denied=async(p,cb,id,re)=>{
 await cb.seed();assert(await btn(p,id).isDisabled(),id);assert.match(await note(p,id).textContent(),re);
 const before=await text(p,id);
 await p.evaluate(id=>copyOutput($('[data-c='+id+']'),true),id);assert.equal(await cb.read(),ext);
 if(await p.locator("#"+id).isVisible()&&!await p.locator("#manual-text-review").isVisible()){
  await key(p,id);assert.equal(await cb.read(),ext);
  await key(p,id,"x");assert.equal(await cb.read(),ext);assert.equal(await text(p,id),before);
 }
};
const allowed=async(p,cb,id,{fallback=false}={})=>{
 assert.equal(await btn(p,id).isDisabled(),false,id+" "+await note(p,id).textContent());
 const expected=await p.evaluate(id=>OwnText.copyValue(id),id);assert.ok(expected?.trim());
 await cb.seed();await btn(p,id).click();
 await p.waitForFunction(id=>$('[data-c='+id+']').classList.contains("cpd"),id);
 assert.equal(await cb.read(),expected);
 if(!fallback){
  await cb.seed();
  if(await p.locator("#"+id).isVisible())await key(p,id);
  else{
   await p.evaluate(id=>{const el=$('[data-own-content='+id+']'),r=document.createRange(),s=getSelection();el.focus();r.selectNodeContents(el);s.removeAllRanges();s.addRange(r)},id);
   await p.keyboard.press("Control+c");
  }
  assert.equal(await cb.read(),expected)
 }
 return expected;
};
const snap=async(p)=>p.evaluate(()=>Object.fromEntries(["o1","o2","o3","o4","o5","o6"].map(id=>[id,$("#"+id).value])));
const mark=async(p,field,kind)=>p.evaluate(([field,kind])=>{
 const root=$('#manual-text-compare [data-manual-text-field='+field+']'),a=$(".manual-text-old",root),b=$(".manual-text-new",root),r=document.createRange(),s=getSelection();s.removeAllRanges();
 if(kind==="cross"){r.setStart(a,0);r.setEnd(b,b.childNodes.length)}
 else {const x=(kind==="old"?a:b);r.selectNodeContents($("mark",x)||x)}
 s.addRange(r);if(!s.toString())throw Error("no selected text");return s.toString();
},[field,kind]);
const comparison=async p=>{
 const d=p.locator("#manual-text-review");
 await d.waitFor();await p.locator("#manual-text-show").click();
 await p.locator("#manual-text-compare").waitFor();
};
const common=(artery="ov",origin="right-sinus",ostium="separate")=>({artery,origin,ostium});
const rare={artery:"tr",origin:"pulmonary-trunk"};
async function launch(b,html){
 const ctx=await b.newContext({viewport:{width:1600,height:1000},reducedMotion:"reduce"});
 const p=await ctx.newPage();p.setDefaultTimeout(45000);p.on("pageerror",e=>errors.push(String(e)));
 p.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
 p.on("dialog",e=>e.accept());await p.route(/^https?:/,r=>r.abort());
 const dev=await ctx.newCDPSession(p);await dev.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
 await p.goto(pathToFileURL(path.resolve(html)).href);await newCase(p);return p;
}
async function group(b,name,fn){
 if(process.env.ONLY&&!new RegExp(process.env.ONLY,"i").test(name))return;
 const p=await launch(b,file),cb=await clipboard(b,p);
 try{const detail=await fn(p,cb);rows.push({name,pass:true,detail});console.log("PASS",name)}
 catch(e){rows.push({name,pass:false,error:String(e.stack||e)});console.error("FAIL",name,e)}
 finally{await p.context().close()}
}
const six=p=>p.evaluate(()=>[1,2,3,4,5,6].map(i=>$("#o"+i).value));
const capture=p=>p.evaluate(()=>({six:[1,2,3,4,5,6].map(i=>$("#o"+i).value),graph:KAGAnatomy.live(),visible:A.filter(a=>vis(a.k)).map(a=>a.k),guards:[1,2,3,4,5,6].map(i=>ClinicalExport.reason("o"+i)),hidden:{GENFB:window.GENFB||0,ERRN:window.ERRN||0,ERRS:[...(window.ERRS||[])]}}));
const normlines=t=>t.split("\n").filter(x=>x.includes(":" )&&x.includes("стенотического поражения не выявлено"));
const beforeRecord=async(p,recs)=>{const init=await capture(p);for(let i=0;i<recs.length;i++)await edit(p,recs[i],i>0);return {init,after:await capture(p)}};
const cases=[
 {name:'OV-from-proximal-RCA',recs:[{artery:'ov',origin:'coronary'}],normal:true},
 {name:'LAD-from-RCA-mirror',recs:[{artery:'pm',origin:'coronary'}],normal:true},
 {name:'OV-right-sinus-separate',recs:[common()],normal:true},
 {name:'RCA-left-sinus-separate',recs:[common('pka','left-sinus')],normal:true},
 {name:'OV-right-common',recs:[common('ov','right-sinus','common')],normal:true},
 {name:'two-detached-left-no-phantom-LM',recs:[common('pm','right-sinus'),common()],normal:true,noLm:true},
 {name:'OV-origin-unknown-ostium',recs:[common('ov','right-sinus','')],normal:false,unknown:true},
 {name:'OV-from-RCA-plus-PKA-stenosis',recs:[{artery:'ov',origin:'coronary'}],normal:false,lesion:'pka'},
 {name:'OV-from-RCA-plus-PCI',recs:[{artery:'ov',origin:'coronary'}],normal:false,lesion:'ov',pci:true},
 {name:'rare-LM-pulmonary',recs:[rare],rare:true},
 {name:'rare-RCA-pulmonary',recs:[{artery:'pka',origin:'pulmonary-trunk'}],rare:true},
 {name:'rare-LM-from-PKA',recs:[{artery:'tr',origin:'rare-pka'}],rare:true},
 {name:'rare-OV-pulmonary-plus-independent-explicit-stenosis',recs:[{artery:'ov',origin:'pulmonary-trunk'}],rare:true,lesion:'pka'},
 {name:'SCA-empty',recs:[{artery:'single',origin:'right-sinus',branches:[]}],rare:true},
 {name:'SCA-PM-OV-PKA-no-phantom-LM',recs:[{artery:'single',origin:'left-sinus',branches:['pm','ov','pka']}],rare:true},
 {name:'SCA-explicit-LM-PKA',recs:[{artery:'single',origin:'right-sinus',branches:['tr','pka']}],rare:true},
];
const nativeCut=async(p,cb,id)=>{await p.evaluate(()=>setTab('out'));const want=await p.evaluate(id=>OwnText.copyValue(id),id);await cb.seed();await key(p,id,'x');assert.equal(await cb.read(),want);return want};
async function sample(p,c){if(c.lesion)await finding(p,c.lesion,'75');const init=await capture(p);for(let i=0;i<c.recs.length;i++)await edit(p,c.recs[i],i>0);if(c.pci){await p.locator('label:has(>#stent)').click();await add(p,'ov')}return {init,after:await capture(p)}}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});try{for(const c of cases){if(process.env.ONLY&&!new RegExp(process.env.ONLY,'i').test(c.name))continue;await group(b,c.name,async(p,cb)=>{const bp=await launch(b,base);let old;try{old=await sample(bp,c)}finally{await bp.context().close()}const now=await sample(p,c);assert.deepEqual(now.init,old.init);assert.deepEqual(now.after.graph,old.after.graph);assert.deepEqual(now.after.visible,old.after.visible);assert.deepEqual(now.after.guards,old.after.guards);assert.deepEqual(now.after.hidden,{GENFB:0,ERRN:0,ERRS:[]});for(const i of [1,3,4,5])assert.equal(now.after.six[i],old.after.six[i],c.name+' unchanged procedure '+i);if(c.rare)assert.deepEqual(now.after.six,old.after.six);else{const expected=normlines(now.init.six[0]).filter(x=>!c.noLm||!x.startsWith('Ствол ЛКА:')).filter(x=>!c.unknown||!x.includes('(ОВ)')&&!x.includes('(ВТК)'));for(const line of expected)assert(now.after.six[0].includes(line),line);assert(normlines(now.after.six[0]).length>=expected.length);if(c.normal)assert.match(now.after.six[2],/Стенотического поражения коронарных артерий не выявлено/);else assert.doesNotMatch(now.after.six[2],/Стенотического поражения коронарных артерий не выявлено/);if(c.noLm)assert.doesNotMatch(now.after.six[0],/Ствол ЛКА:/);if(c.unknown)assert.doesNotMatch(now.after.six[0],/Огибающая ветвь.*стенотического поражения не выявлено|Ветвь тупого края.*стенотического поражения не выявлено/);if(c.lesion)assert.match(now.after.six[0],/75%/)}let copied={};if(['OV-from-proximal-RCA','OV-right-sinus-separate','OV-from-RCA-plus-PCI','rare-LM-pulmonary','SCA-empty'].includes(c.name)){await p.evaluate(()=>setTab('out'));for(const id of ['o1','o3'])if(!(await btn(p,id).isDisabled()))copied[id]=await allowed(p,cb,id);if(c.pci)copied.o2=await allowed(p,cb,'o2');if(c.name==='OV-from-proximal-RCA')copied.cut=await nativeCut(p,cb,'o1');}if(!c.pci&&!copied.cut){await p.evaluate(()=>setTab('in'));await p.locator('#undo').click();if(c.recs.length>1)await p.locator('#undo').click();assert.deepEqual(await six(p),now.init.six)}return {old,now,copied}});fs.writeFileSync(path.join(out,'progress.json'),JSON.stringify(rows,null,2))}assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({rows,errors,requests},null,2));assert(rows.every(x=>x.pass));console.log('TOTAL',rows.length,'0 JS/HTTP')}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
