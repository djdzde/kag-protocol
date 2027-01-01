const a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {browser,fixture,lesion,sr,bg,ta,implant,bap,outputs,native,issues}=require("./fixture.cjs");
const {group,shown}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const file=process.env.KAG,out=process.env.QA_OUT,tests=[];
const capture=process.env.CAPTURE_BASE==="1",baseFile=process.env.MORPH_BASE_RESULTS;
const baseline=baseFile?new Map(JSON.parse(fs.readFileSync(baseFile)).passed.map(x=>[x.name,x.detail.old])):new Map();
const test=(name,fn,opts)=>tests.push({name,fn,opts});
const fill=async(l,v)=>{await l.fill(String(v));await l.press("Tab")};
const state=(p,k="pm")=>p.evaluate(k=>PostOcclusion.snapshot().find(x=>x.anchor.artery===k)??null,k);
const pci=async p=>(await outputs(p))[1];
const panel=s=>s.locator(".rpo-panel");
const toggle=s=>s.locator(".rpo-toggle");
const flag=(s,kind,value)=>s.locator('[data-rpo-action="'+kind+'"][data-value="'+value+'"]');
const segment=(s,i)=>s.locator('[data-rpo-segment="'+i+'"]');
const link=(s,i)=>s.locator('[data-rpo-link="'+i+'"]');
const chooseTA=s=>s.locator(".rpo-ta-choice button:visible");
const chooseBK=s=>s.locator(".rpo-dilation-choice button:visible");
const clear=s=>s.locator('.rpo-draft [data-rpo-action="clear"]').click();
const undo=p=>p.locator("#undo").click();
const names={pm:"ПМЖВ",ov:"ОВ",pka:"ПКА",dv:"ДВ",dv2:"ДВ-2",vtk:"ВТК",vtk2:"ВТК-2",zmzhv:"ЗМЖВ",zbv:"ЗБВ",tr:"ствол ЛКА"};
const flow=/TIMI (?:I{1,3}|0)(?![I0])/g;
const forbidden=/стенотического поражения не выявлено|без признаков рестеноза и тромбоза|стенозов нет/;
const oldFalse="визуализируется установленный ранее стент без признаков рестеноза и тромбоза";
const oldNeutral="визуализируется установленный ранее стент";
const micro="За зону окклюзии проведён микрокатетер, выполнено контрастирование дистального русла.";
const fail="После бужирования артерии баллонным катетером антеградный кровоток не получен.";
const one=(t,q)=>a.equal(t.split(q).length-1,1,t);
function order(t,...chunks){let i=-1;for(const c of chunks){const j=t.indexOf(c,i+1);a(j>=0&&j>i,"Missing in order: "+c+"\n"+t);i=j}}
function parity(old,now){a.deepEqual(old.filter((_,i)=>i!==1),now.filter((_,i)=>i!==1));a.deepEqual(now[1].match(flow),old[1].match(flow))}
function stableClinicalExceptObservation(old,now){parity(old,now);a.ok(!now[1].includes("undefined"));a.ok(!now[1].includes("NaN"));a.doesNotMatch(now[1],forbidden)}
async function guard(p){
 const now=await outputs(p);await p.evaluate(()=>setTab("out"));
 a(await p.locator('[data-c="o2"]').isDisabled());a.equal(await native(p,"o2"),"rpo-check");a.equal(await native(p,"o2","Cut"),"rpo-check");
 a.equal(await native(p,"o1"),now[0]);a.equal(await native(p,"o3"),now[2]);await p.evaluate(()=>setTab("in"));
}
async function exactClear(p,s,old,rendered){await clear(s);a.deepEqual(await outputs(p),old);await undo(p);a.deepEqual(await outputs(p),rendered)}
async function open(s){if(!await panel(s).isVisible())await toggle(s).click();a(await panel(s).isVisible())}
async function source(s,kind){await open(s);await flag(s,"source",kind).click()}
async function detail(s,kind){const f=flag(s,"details",kind);if(await f.getAttribute("aria-expanded")!=="true")await f.click();a(await s.locator('[data-rpo-detail="'+kind+'"]').isVisible())}
async function third(d,index){for(let i=0;i<3;i++){const c=d.locator(".es").nth(i);if(await c.isChecked()!==(i===index))await d.locator("label:has(>.es)").nth(i).click()}}
async function setup(p,{k="pm",oc=0,mode="+",percent=90,old=null,rs=null,type="a",to="",bare=false,balloon=false,ostium=false}={}){
 await lesion(p,{k,oc:Array.isArray(oc)?oc:[oc],old,rs,type,ostium});
 if(balloon){const d=await bap(p,k);await third(d,Array.isArray(oc)?oc[0]:oc)}
 if(k==="tr"&&!to)to="pm";
 const d=await implant(p,k,{to});if(k!=="tr")await third(d,Array.isArray(oc)?oc[0]:oc);
 if(bare||balloon){const f=d.locator(".eb");if(await f.isEnabled()&&await f.inputValue())await fill(f,"")}
 if(type==="a")await bg(p,k,mode,mode==="+"?percent:undefined);await p.evaluate(()=>setTab("in"));
 return {s:sr(p,k),d};
}
async function primary(p,k,grade){
 const s=sr(p,k);await s.locator(".thr2").selectOption("большое");
 await p.locator('#stline .mb[data-seq="v-ta-'+k+'"]').click();a(await p.locator("#evpop").isVisible());
 await p.locator('#evpop [data-ptat="'+grade+'"]').click();await p.keyboard.press("Escape");
}
const counts=p=>p.evaluate(()=>({events:SEM.ev.map(x=>[x.seq,x.t,x.k]),stents:SEM.st.length,ribbon:[...document.querySelectorAll("#stline .mb")].map(x=>x.dataset.seq)}));
const actualKagRow=p=>p.evaluate(()=>JSON.stringify(SEM.les));
async function compareGuard(p){
 await p.evaluate(()=>setTab("out"));const v=p.locator("#o2");const text=await v.inputValue();
 await v.fill(text+"\nСинтетическая ручная запись.");await v.press("Tab");
 await p.evaluate(()=>setTab("in"));const st=p.locator(".ent:not(.bap) .ez").first();await st.fill("3528");await st.press("Tab");
 await p.evaluate(()=>setTab("out"));await p.locator("#manual-text-show").click();
 const edit=p.locator('#manual-text-compare [data-manual-text-field="o2"]');await edit.waitFor();
 for(const kind of ["old","new","cross"]){
  const q=await p.context().newPage();
  try{
   await q.goto("data:text/html,<textarea aria-label='buffer'></textarea>");
   const t=q.getByRole("textbox");await t.fill("rpo-cross-check");await t.selectText();await q.keyboard.press("Control+c");
   await p.bringToFront();
   await edit.evaluate((root,kind)=>{const a=$(".manual-text-old",root),b=$(".manual-text-new",root),r=document.createRange(),s=getSelection();s.removeAllRanges();
    if(kind==="cross"){r.setStart(a,0);r.setEnd(b,b.childNodes.length)}else r.selectNodeContents(kind==="old"?a:b);s.addRange(r);if(!s.toString())throw Error("no selected text");},kind);
   await p.keyboard.press("Control+c");await q.bringToFront();await t.fill("");await t.focus();await q.keyboard.press("Control+v");a.equal(await t.inputValue(),"rpo-cross-check");
  }finally{await q.close();await p.bringToFront()}
 }
}
const neutralCases=[
 ["neutral-acute-distal-known-no-RPO",{k:"pm",oc:0,old:[1]},true],
 ["neutral-acute-distal-explicit-rest",{k:"pm",oc:0,old:[1],rs:75},false],
 ["neutral-acute-proximal-known",{k:"pm",oc:1,old:[0]},false],
 ["neutral-chronic-distal-known",{k:"pm",oc:0,old:[1],type:"c"},false],
 ["neutral-acute-distal-OV-mirror",{k:"ov",oc:0,old:[2]},true],
 ["neutral-acute-in-stent-preserved",{k:"pm",oc:1,old:[1],inStent:true},false]
];
for(const [name,opts,change] of neutralCases)test(name,async p=>{
 const {s}=await setup(p,opts);
 if(opts.inStent){const r=p.locator('.row[data-k="'+opts.k+'"]:not(.grow)');await r.locator("label:has(>.ocs)").click()}
 const old=await outputs(p);
 if(capture){if(change)a.match(old[0],new RegExp(oldFalse));return {old,setupOnly:true}}
 const base=baseline.get(name);a(base,"exact accepted baseline fixture required: "+name);
 // Only removal of clinically unsupported negative old-stent assessment;
 // never add a new observation, modify user KAG data or broaden the delta.
 const expected=change?base.map(x=>x.replace(oldFalse,oldNeutral).replace(", стент без признаков рестеноза и тромбоза","")):base;
 a.deepEqual(old,expected,name+" neutral-only whole-field parity");
 if(change){a(base[0].includes(oldFalse));a(old[0].includes(oldNeutral));a(!old[0].includes(oldFalse))}
 if(await toggle(s).isVisible()){await open(s);a.deepEqual(await outputs(p),old);await toggle(s).click();a.deepEqual(await outputs(p),old)}
 return {old,base,expected,changed:old.map((x,i)=>x===base[i]?null:i+1).filter(Boolean)};
});

const action=s=>v=>s.locator('[data-rpo-action="'+v+'"]');
const mor=(s,v)=>s.locator('[data-rpo-morph="'+v+'"]');
const fn=(s,k,i)=>s.locator('[data-rpo-action=finding][data-kind="'+k+'"][data-value="'+i+'"]');
const rest=(s,i)=>s.locator('[data-rpo-restenosis="'+i+'"]');
async function inputMorph(s,key,v){
 const f=mor(s,key),tag=await f.evaluate(e=>e.tagName);
 if(tag==="SELECT")await f.selectOption(String(v));else await fill(f,v);
}
async function localFeature(s,key,value,site){
 await detail(s,key);await flag(s,key,value).click();
 const enabled=s.locator('[data-rpo-action="'+key+'-site"]:not(:disabled)');if(await enabled.count()>1)a.equal(await enabled.evaluateAll(xs=>xs.filter(x=>x.getAttribute("aria-pressed")==="true").length),0,"no implicit location among multiple visible thirds");
 const b=flag(s,key+"-site",site);
 if(await b.getAttribute("aria-pressed")!=="true")await b.click();
 a.equal(await b.getAttribute("aria-pressed"),"true");
}
async function more(s,key,site){await detail(s,"more");await fn(s,key,site).click()}
async function oldMark(s,site){await detail(s,"old");await flag(s,"old",site).click()}
function p90(t){a.match(t,/На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%/)}
test("BG+-diameter-tortuosity-contour-linked-range-and-multiple",async p=>{
 const {s}=await setup(p),old=await outputs(p),lesBefore=await actualKagRow(p);
 await open(s);a.deepEqual(await outputs(p),old);
 a.equal(await segment(s,0).getAttribute("readonly"),"");a.equal(await segment(s,0).inputValue(),"90");
 await localFeature(s,"diam","small",1);a(await flag(s,"diam-site",0).isDisabled());
 await localFeature(s,"tort","marked",2);a(await flag(s,"tort-site",0).isDisabled());
 await more(s,"unev",1);a(await fn(s,"unev",0).isDisabled());
 const morphology=await outputs(p),mt=morphology[1];stableClinicalExceptObservation(old,morphology);
 a.match(mt,/диаметр[^.]*менее 2 мм/i);a.match(mt,/в дистальной трети[^.]*выраженно извитая|выраженно извитая[^.]*в дистальной трети/);
 a.match(mt,/неровност[^.]*контур/);a.match(mt,/ПМЖВ в проксимальной трети стенозирована до 90%/);
 await fill(segment(s,1),"75-90");await fill(segment(s,2),60);await link(s,1).locator("..").click();
 const mul=action(s)("multiple");a(await mul.isVisible());await mul.click();
 const now=await outputs(p),t=now[1];
 a.match(t,/на протяжении стенозирована с множественными участками стеноза до 60-90%/);
 a.doesNotMatch(t,/стенозов нет|до 0%/);stableClinicalExceptObservation(old,now);a.equal(await actualKagRow(p),lesBefore);
 await guard(p);await exactClear(p,s,old,now);
 return {old,morphology,now,draft:await state(p)};
});
test("BG+-TTG4-aneurysm-ectasia-thrombus-combined-source",async p=>{
 const {s}=await setup(p,{mode:"t"}),old=await outputs(p),lesBefore=await actualKagRow(p);
 await open(s);a.deepEqual(await outputs(p),old);
 await more(s,"ane",2);
 a(await fn(s,"ane",0).isDisabled());
 const lone=await outputs(p);
 a.match(lone[1],/ПМЖВ в дистальной трети аневризматически расширена\./);
 a.doesNotMatch(lone[1],/мешотчатая|веретенообразная|аневризматически расширена до/);
 stableClinicalExceptObservation(old,lone);
 await inputMorph(s,"aneDiameter","6");await flag(s,"ane-shape","sac").click();await action(s)("ane-thrombus").click();
 await more(s,"ect",1);a.match(await pci(p),/в средней трети эктазирована\./);await inputMorph(s,"ectDiameter","4");
 await more(s,"thrombus",1);a.match(await pci(p),/визуализируется пристеночный тромбоз\./);await inputMorph(s,"ttg","3");await fill(s.locator('[data-rpo-thrombus-percent="1"]'),65);
 const now=await outputs(p),t=now[1];stableClinicalExceptObservation(old,now);
 a.match(t,/аневризматически расширена до 6 мм \(мешотчатая аневризма с пристеночным тромбом\)/);
 a.match(t,/эктазирована до 4 мм/);
 a.match(t,/пристеночный тромбоз \(TTG 3\), суживающий просвет артерии до 65%/);
 a.equal((t.match(/TTG 4/g)||[]).length,(old[1].match(/TTG 4/g)||[]).length);
 a.equal(await actualKagRow(p),lesBefore);
 await guard(p);await exactClear(p,s,old,now);
 return {old,lone,now,draft:await state(p)};
});
test("BG+-aneurysm-morphology-only-middle-occlusion-and-geometry",async p=>{
 const {s}=await setup(p,{oc:1}),old=await outputs(p);
 await open(s);await more(s,"ane",2);
 const now=await outputs(p);a.match(now[1],/ПМЖВ в дистальной трети аневризматически расширена\./);
 a.doesNotMatch(now[1],/мешотчатая|веретенообразная|аневризматически расширена до/);
 for(const k of ["ane","ect","thrombus","unev"])for(const i of [0,1])a(await fn(s,k,i).isDisabled(),k+i);
 stableClinicalExceptObservation(old,now);await panel(s).screenshot({path:path.join(out,"RPO-5-morphology-150-dark.png")});
 const g=await panel(s).evaluate(e=>{const b=e.getBoundingClientRect(),ar=e.closest(".acs").getBoundingClientRect();const controls=[...e.querySelectorAll("button,input,select")].filter(x=>x.offsetWidth>0).map(x=>x.getBoundingClientRect());return {left:b.left-ar.left,right:ar.right-b.right,contained:controls.every(x=>x.left>=b.left-1&&x.right<=b.right+1),viewport:b.right<=innerWidth+1}});
 a(g.left>0&&g.right>0&&g.contained&&g.viewport,JSON.stringify(g));
 await inputMorph(s,"aneDiameter","0");a.doesNotMatch(await pci(p),/аневризматически расширена до 0 мм/);await inputMorph(s,"aneDiameter","");a.deepEqual(await outputs(p),now);
 await guard(p);await exactClear(p,s,old,now);return {old,now,g};
},{zoom:1.5,theme:"dark",width:1366});
test("old-stent-new-discovery-exact-Astra-4-11",async p=>{
 const {s}=await setup(p,{mode:"-",balloon:true}),old=await outputs(p),model=await actualKagRow(p);
 await source(s,"dilation");a.deepEqual(await outputs(p),old);await oldMark(s,1);
 const alone=await outputs(p);a.match(alone[1],/На ангиограмме в средней трети ПМЖВ визуализируется установленный ранее стент\./);
 a.doesNotMatch(alone[1],/без признаков рестеноза|рестенозом до/);
 await fill(rest(s,1),80);
 const now=await outputs(p),target="На ангиограмме в средней трети ПМЖВ визуализируется установленный ранее стент с рестенозом до 80%.";
 one(now[1],target);a.doesNotMatch(now[1],/в средней трети стенозирована до 80%/);
 stableClinicalExceptObservation(old,now);a.equal(await actualKagRow(p),model);
 await guard(p);await exactClear(p,s,old,now);
 return {old,alone,now,draft:await state(p)};
});
test("old-stent-known-and-new-disjoint-Astra-4-12",async p=>{
 const {s}=await setup(p,{old:[1],mode:"-",balloon:true}),old=await outputs(p),model=await actualKagRow(p);
 a.match(old[0],new RegExp(oldNeutral));a(!old[0].includes(oldFalse));
 await source(s,"dilation");await detail(s,"old");a.deepEqual(await outputs(p),old);
 const known=flag(s,"old",1);a(await known.isDisabled());a.equal(await known.getAttribute("data-rpo-known"),"1");a(await rest(s,1).isEnabled());
 await fill(rest(s,1),75);
 const only=await outputs(p),etalon="На ангиограмме в установленном ранее стенте в средней трети ПМЖВ выявлен рестеноз до 75%.";
 one(only[1],etalon);a.doesNotMatch(only[1],/визуализируется установленный ранее стент/);
 stableClinicalExceptObservation(old,only);
 await oldMark(s,2);await fill(rest(s,2),80);
 const both=await outputs(p);a.match(both[1],/в установленном ранее стенте в средней трети ПМЖВ выявлен рестеноз до 75%/);
 a.match(both[1],/в дистальной трети ПМЖВ визуализируется установленный ранее стент с рестенозом до 80%/i);
 a.equal((both[1].match(/визуализируется установленный ранее стент/g)||[]).length,1);
 a.equal(await actualKagRow(p),model);stableClinicalExceptObservation(old,both);
 await fill(segment(s,1),75);a.deepEqual(await outputs(p),both,"same measured restenosis+plain stenosis appears once");
 await fill(segment(s,1),"");a.deepEqual(await outputs(p),both);
 await fill(rest(s,1),"0");a.doesNotMatch(await pci(p),/рестеноз до 0%|без признаков рестеноза/);await fill(rest(s,1),75);a.deepEqual(await outputs(p),both);
 await oldMark(s,2);a.doesNotMatch(await pci(p),/до 80%/);await undo(p);a.deepEqual(await outputs(p),both);
 const row=p.locator('.row[data-k="pm"]:not(.grow)');await row.locator("label:has(>.ss)").nth(2).click();
 a(await s.locator(".rpo-old-conflict").isVisible());a.doesNotMatch(await pci(p),/рестеноз(?:ом)? до (75|80)%/);await guard(p);
 await undo(p);a.deepEqual(await outputs(p),both);
 await guard(p);await exactClear(p,s,old,both);
 return {old,only,both,draft:await state(p)};
});
test("old-stents-multiple-vs-single-adjacent",async p=>{
 const {s}=await setup(p),old=await outputs(p);await open(s);await oldMark(s,1);await oldMark(s,2);
 const plural=await outputs(p);a.match(plural[1],/визуализируются установленные ранее стенты/);
 const single=action(s)("old-single");a(await single.isVisible());await single.click();
 const now=await outputs(p);a.match(now[1],/в средней и дистальной трет[иея]х? ПМЖВ визуализируется установленный ранее стент/i);
 a.doesNotMatch(now[1],/без признаков рестеноза/);stableClinicalExceptObservation(old,now);
 await undo(p);a.deepEqual(await outputs(p),plural);await single.click();a.deepEqual(await outputs(p),now);
 await guard(p);await exactClear(p,s,old,now);return {old,plural,now};
});
for(const [k,g] of [["pm","2"],["pka","3"]])test("TA-"+g+"-morphology-auto-"+k,async p=>{
 const {s}=await setup(p,{k,mode:"-"});await primary(p,k,g);
 const old=await outputs(p),model=await actualKagRow(p),cnt=await counts(p);
 await source(s,"ta");a.deepEqual(await outputs(p),old);await detail(s,"more");await fn(s,"ect",2).click();await inputMorph(s,"ectDiameter","4");
 const now=await outputs(p),t=now[1];a.equal(await chooseTA(s).count(),0);a((await state(p,k)).source.ref);
 order(t,"тромбаспирация","TIMI "+(g==="2"?"II":"III"),"эктазирован","имплантирован");
 a.match(t,new RegExp(names[k]+"[^.]*в дистальной трети[^.]*эктазирован[а]? до 4 мм|в дистальной трети[^.]*"+names[k]+"[^.]*эктазирован[а]? до 4 мм"));
 a.equal(await actualKagRow(p),model);a.deepEqual(await counts(p),cnt);stableClinicalExceptObservation(old,now);
 await guard(p);await exactClear(p,s,old,now);return {old,now,draft:await state(p,k)};
});
test("TA-no-source-zero-I-explicit-and-morphology-pending",async p=>{
 const {s}=await setup(p,{mode:"-"}),before=await outputs(p);
 await open(s);await more(s,"ane",2);a.deepEqual(await outputs(p),before);await guard(p);
 await source(s,"ta");a.deepEqual(await outputs(p),before);a.equal(await chooseTA(s).count(),0);
 await primary(p,"pm","0");a.doesNotMatch(await pci(p),/аневризматически/);a.equal((await state(p)).source.ref,null);await guard(p);
 await primary(p,"pm","1");a.doesNotMatch(await pci(p),/аневризматически/);
 const q=chooseTA(s);a.equal(await q.count(),1);await q.click();
 const now=await outputs(p);order(now[1],"TIMI I","аневризматически расширена","имплантирован");a((await state(p)).source.ref);
 await undo(p);a.doesNotMatch(await pci(p),/аневризматически/);await guard(p);return {before,now,pending:await outputs(p)};
});
for(const [k,oc,pos] of [["pm",1,"bg"],["ov",0,"wire"]])test("micro-"+pos+"-restricted-morphology-"+k,async p=>{
 const {s}=await setup(p,{k,oc,mode:"-"}),old=await outputs(p),cnt=await counts(p);
 await source(s,"micro");await flag(s,"position",pos).click();a.deepEqual(await outputs(p),old);
 a(await s.locator("[data-rpo-occluded]").isDisabled());a(await link(s,oc).isDisabled());
 for(let i=0;i<=oc;i++)a(await segment(s,i).isDisabled());
 await detail(s,"diam");await flag(s,"diam","about").click();
 if(oc===1){a.equal(await flag(s,"diam-site",2).getAttribute("aria-pressed"),"true","only actual distal third permitted auto")}
 else await flag(s,"diam-site",1).click();
 for(let i=0;i<=oc;i++)a(await flag(s,"diam-site",i).isDisabled());
 await more(s,"unev",2);
 const now=await outputs(p),t=now[1];one(t,micro);a.match(t,/диаметр[^.]*около 2 мм/i);a.match(t,/неровност[^.]*контур/);
 if(pos==="bg")order(t,fail,micro,"около 2 мм","имплантирован");else order(t,"проводник",micro,"около 2 мм",fail,"имплантирован");
 a.doesNotMatch(t,/коллатерал/);stableClinicalExceptObservation(old,now);a.deepEqual(await counts(p),cnt);
 await guard(p);await exactClear(p,s,old,now);return {old,now,draft:await state(p,k)};
});
test("dilation-real-BAP-source-morphology-no-retrospective-treatment",async p=>{
 const {s}=await setup(p,{mode:"-",balloon:true}),old=await outputs(p),cnt=await counts(p);
 await source(s,"dilation");a.deepEqual(await outputs(p),old);await more(s,"ect",2);await inputMorph(s,"ectDiameter","4");
 const now=await outputs(p),t=now[1];
 order(t,fail,"выполнена баллонная ангиопластика проксимальной трети ПМЖВ","эктазирована до 4 мм","имплантирован");
 a.match(t,/ПМЖВ в дистальной трети эктазирована до 4 мм/);
 a.doesNotMatch(t,/баллонная ангиопластика дистальной трети/);
 a.equal(await chooseBK(s).count(),0);a((await state(p)).source.ref);stableClinicalExceptObservation(old,now);a.deepEqual(await counts(p),cnt);
 const ref=(await state(p)).source.ref;await p.locator('.srow[data-k=pm] .ent.bap [data-del]').click();
 a.doesNotMatch(await pci(p),/эктазирована/);a.equal((await state(p)).source.ref,ref);await guard(p);
 await undo(p);a.deepEqual(await outputs(p),now);
 const origin=s.locator("[data-rpo-occluded]");await fill(origin,"75-90");await fill(segment(s,1),60);await link(s,0).locator("..").click();
 const extended=await outputs(p);a.match(extended[1],/в проксимальной и средней трети на протяжении стенозирована с участками стеноза до 60-90%/);
 order(extended[1],fail,"выполнена баллонная ангиопластика проксимальной трети ПМЖВ","с участками стеноза до 60-90%","имплантирован");stableClinicalExceptObservation(old,extended);
 await exactClear(p,s,old,extended);return {old,now,extended,ref};
});
test("numbered-branch-Medina-valid-and-route-safe",async p=>{
 // Add the actual second diagonal branch before the proximal occlusion hides artery Details.
 const dv=p.locator('.row[data-k="dv"]:not(.grow)');const mo=dv.locator(".mo");await dv.hover();if(await mo.getAttribute("aria-expanded")!=="true")await mo.click();
 const add=dv.locator('[data-add="dv2"][data-branch-add]');await add.click();
 a(await p.evaluate(()=>vis("dv2")&&!!KAGAnatomy.live().arteries.dv2),"actual DV2 visible in anatomy");
 const {s}=await setup(p,{k:"pm",oc:0});
 a(await p.evaluate(()=>vis("dv2")&&!!KAGAnatomy.live().arteries.dv2),"actual DV2 retained after parent occlusion");
 const old=await outputs(p);await open(s);await fill(segment(s,1),75);await more(s,"unev",1);
 const bif=action(s)("bif");await bif.click();await flag(s,"bif-site","1").click();
 const branch=s.locator("[data-rpo-branch]");const options=await branch.locator("option").evaluateAll(xs=>xs.map(x=>[x.value,x.textContent,x.disabled,x.hidden]));
 a(options.some(([v,,d,h])=>v==="dv2"&&!d&&!h),JSON.stringify(options));
 await branch.selectOption("dv2");a.doesNotMatch(await pci(p),/Medina/,"missing code is not an implicit diagnosis");await inputMorph(s,"medina","111");
 const now=await outputs(p),t=now[1];
 a.match(t,/Medina/);a.match(t,/1,1,1/);a.match(t,/ДВ-?2|второй диагональн/);stableClinicalExceptObservation(old,now);
 // A measured C=75% cannot coexist with an explicit side-only 0,0,1 code at that same location.
 await inputMorph(s,"medina","001");const contradictory=await outputs(p);a.match(contradictory[1],/в средней трети (?:стенозирована |– )до 75%/);a.doesNotMatch(contradictory[1],/0,0,1/);await guard(p);
 await inputMorph(s,"medina","000");a.doesNotMatch(await pci(p),/0,0,0/);await inputMorph(s,"medina","111");a.deepEqual(await outputs(p),now);
 await guard(p);await exactClear(p,s,old,now);return {old,now,contradictory,options,draft:await state(p)};
});
async function nativeAcutePka(p){
 const row=p.locator('.row[data-k="pka"]:not(.grow)');const expected=await p.evaluate(()=>["zbv","zmzhv"].filter(k=>vis(k)&&!row(k).hidden).join(","));
 await row.hover();await row.locator(".mo").click();
 await row.locator("label:has(>.occ)").click();await row.locator(".ot").selectOption("a");
 const x=row.locator(".oc").first();if(!await x.isChecked())await row.locator("label:has(>.oc)").first().click();
 a(await p.evaluate(()=>!vis("zbv")&&!vis("zmzhv")),"native PKA acute occlusion hides downstream child rows");
 a.equal(await row.getAttribute("data-rpo-fork-before"),expected,"native capture exactly previous actual visible daughters");
 const d=await implant(p,"pka");await third(d,0);await bg(p,"pka","+",90);await p.evaluate(()=>setTab("in"));return sr(p,"pka");
}
test("terminal-PKA-Medina-side-only-no-phantom-parent",async p=>{
 a(await p.evaluate(()=>vis("zbv")&&vis("zmzhv")&&!leftDominance()),"mapped native bifurcation fixture before real occlusion click");
 const s=await nativeAcutePka(p),old=await outputs(p),model=await actualKagRow(p);
 await open(s);await detail(s,"more");await action(s)("bif").click();await flag(s,"bif-site",2).click();
 const branch=s.locator("[data-rpo-branch]");await branch.selectOption("zbv|zmzhv");await inputMorph(s,"medina","011");
 const now=await outputs(p);a.match(now[1],/Бифуркация ПКА \(0,1,1 по классификации Medina\)\./);a.doesNotMatch(now[1],/в дистальной трети (?:стенозирован[а]?|– до \d)/);a.equal(await actualKagRow(p),model);stableClinicalExceptObservation(old,now);
 await fill(segment(s,2),80);const contradictory=await outputs(p);a.match(contradictory[1],/в дистальной трети (?:стенозирована |– )до 80%/);a.doesNotMatch(contradictory[1],/0,1,1/);await guard(p);
 await fill(segment(s,2),"");a.deepEqual(await outputs(p),now);
 await guard(p);await exactClear(p,s,old,now);return {old,now,contradictory};
});
test("terminal-PKA-child-hidden-before-occlusion-not-inferred",async p=>{
 a(await p.evaluate(()=>vis("zbv")&&vis("zmzhv")));
 await p.locator("#addt").click();await p.locator('#adda [data-add="zbv"]').click();
 a(await p.evaluate(()=>!vis("zbv")&&vis("zmzhv")));
 const s=await nativeAcutePka(p),old=await outputs(p);await open(s);await detail(s,"more");
 a(!await action(s)("bif").isVisible(),"do not infer unknown/hidden child fork");a.deepEqual(await outputs(p),old);return {old};
});
test("route-conflict-numbered-morphology-clear-undo-reset-manual-compare",async p=>{
 const k="ov",{s}=await setup(p,{k}),old=await outputs(p);
 await open(s);await more(s,"ane",2);const initial=await outputs(p);a.match(initial[1],/аневризматически расширена/);
 await toggle(s).click();a.deepEqual(await outputs(p),initial);await open(s);
 await p.locator("#kag-anomaly-toggle").click();const editor=p.locator("#kag-anomaly-editor");
 await editor.locator('[name="artery"]').selectOption("ov");
 await editor.locator('[name="origin"]').selectOption("right-sinus");await editor.locator('[name="ostium"]').selectOption("separate");
 await editor.locator('[type="submit"]').click();await editor.waitFor({state:"hidden"});
 const conflict=await outputs(p);a((await state(p,k)).conflict);a(await s.locator(".rpo-conflict").isVisible());a.doesNotMatch(conflict[1],/аневризматически расширена/);
 await guard(p);await undo(p);a.deepEqual(await outputs(p),initial);
 await compareGuard(p);await p.evaluate(()=>RESET());a.equal(await state(p,k),null);
 return {old,initial,conflict};
});


test("BG+-invalid-zero-range-and-no-phantom-normal",async p=>{
 const {s}=await setup(p),old=await outputs(p);
 await open(s);await fill(segment(s,1),"0");
 a.doesNotMatch(await pci(p),/до 0%|стенотического поражения не выявлено/);
 await fill(segment(s,1),"0-0");a.doesNotMatch(await pci(p),/до 0(?:-0)?%|стенотического поражения не выявлено/);
 await fill(segment(s,1),"75-90");const now=await outputs(p);
 a.match(now[1],/в средней трети (?:стенозирована )?(?:– )?до 75-90%/);stableClinicalExceptObservation(old,now);
 await guard(p);await exactClear(p,s,old,now);
 await p.evaluate(()=>RESET());a.equal(await state(p),null);return {old,now};
});

test("terminal-PKA-Medina-left-dominance-conflict-undo",async p=>{
 a(await p.evaluate(()=>vis("zbv")&&vis("zmzhv")&&!leftDominance()));
 const s=await nativeAcutePka(p),old=await outputs(p);await open(s);await detail(s,"more");await action(s)("bif").click();await flag(s,"bif-site",2).click();
 await s.locator("[data-rpo-branch]").selectOption("zbv|zmzhv");await inputMorph(s,"medina","011");
 const now=await outputs(p),before=await state(p,"pka");a.match(now[1],/Бифуркация ПКА \(0,1,1 по классификации Medina\)\./);
 await p.locator("#dom").selectOption("л");a(await p.evaluate(()=>leftDominance()));
 const blocked=await outputs(p);a.doesNotMatch(blocked[1],/0,1,1 по классификации Medina/);await guard(p);
 await undo(p);a.deepEqual(await outputs(p),now);a.deepEqual(await state(p,"pka"),before);await exactClear(p,s,old,now);
 return {old,now,blocked};
});
for(const k of ["pka","tr"])test("terminal-"+k+"-Medina-main-bit-threshold-49-50",async p=>{
 let s;
 if(k==="pka")s=await nativeAcutePka(p);
 else{
  const artery=p.locator('.row[data-k="tr"]:not(.grow)');a(await p.evaluate(()=>vis("tr")&&vis("pm")&&vis("ov")));
  await artery.hover();await artery.locator(".mo").click();await artery.locator("label:has(>.occ)").click();await artery.locator(".ot").selectOption("a");
  a.equal(await artery.getAttribute("data-rpo-fork-before"),"pm,ov");const c=artery.locator(".oc").first();if(!await c.isChecked())await artery.locator("label:has(>.oc)").first().click();
  await implant(p,k,{to:"pm"});await bg(p,k,"+",90);await p.evaluate(()=>setTab("in"));s=sr(p,k);
 }
 const old=await outputs(p);await open(s);await fill(segment(s,2),49);await detail(s,"more");await action(s)("bif").click();await flag(s,"bif-site",2).click();
 await s.locator("[data-rpo-branch]").selectOption(k==="pka"?"zbv|zmzhv":"pm|ov");await inputMorph(s,"medina","111");
 const below=await outputs(p);a.match(below[1],k==="tr"?/в дистальном сегменте (?:стенозирован |– )до 49%/:/в дистальной трети (?:стенозирована |– )до 49%/);a.doesNotMatch(below[1],/1,1,1 по классификации Medina|стенозов нет/);a.equal(await s.locator(".rpo-status").textContent(),"Предпросмотр ЧКВ неполный: первый бит Medina 1 требует стеноза не менее 50%. Измеренный стеноз сохранён, код не учтён. Копирование недоступно.");stableClinicalExceptObservation(old,below);await guard(p);
 await fill(segment(s,2),50);const boundary=await outputs(p);a.match(boundary[1],/до 50%/);a.match(boundary[1],/1,1,1 по классификации Medina/);a.doesNotMatch(boundary[1],/до 49%/);stableClinicalExceptObservation(old,boundary);
 await guard(p);await undo(p);a.deepEqual(await outputs(p),below,"exact Undo restores contradictory 49% without Medina");await fill(segment(s,2),50);a.deepEqual(await outputs(p),boundary);
 await exactClear(p,s,old,boundary);return {old,below,boundary};
});
// Separate exact follow-up: child origin changes without moving the parent
// occlusion; the observed bifurcation may not be rebound silently.
test("LM-child-route-change-fork-signature-undo",async p=>{
 const k="tr",artery=p.locator('.row[data-k="tr"]:not(.grow)');
 a(await p.evaluate(()=>vis("tr")&&vis("pm")&&vis("ov")));
 await artery.hover();await artery.locator(".mo").click();
 await artery.locator("label:has(>.occ)").click();await artery.locator(".ot").selectOption("a");a.equal(await artery.getAttribute("data-rpo-fork-before"),"pm,ov");
 const c=artery.locator(".oc").first();if(!await c.isChecked())await artery.locator("label:has(>.oc)").first().click();
 const d=await implant(p,k,{to:"pm"});await bg(p,k,"+",90);await p.evaluate(()=>setTab("in"));
 const s=sr(p,k),old=await outputs(p);await open(s);await detail(s,"more");await action(s)("bif").click();await flag(s,"bif-site",2).click();
 await s.locator("[data-rpo-branch]").selectOption("pm|ov");await inputMorph(s,"medina","011");
 const original=await state(p,k),now=await outputs(p);a.match(now[1],/Бифуркация ствола ЛКА \(0,1,1 по классификации Medina\)\./i);stableClinicalExceptObservation(old,now);
 await p.locator("#kag-anomaly-toggle").click();const editor=p.locator("#kag-anomaly-editor");
 await editor.locator('[name="artery"]').selectOption("ov");await editor.locator('[name="origin"]').selectOption("right-sinus");await editor.locator('[name="ostium"]').selectOption("separate");await editor.locator('[type="submit"]').click();await editor.waitFor({state:"hidden"});
 const changed=await state(p,k),conflict=await outputs(p);a.deepEqual(changed.anchor,original.anchor,"parent remains original physical occlusion");a.doesNotMatch(conflict[1],/0,1,1 по классификации Medina/);a(changed.bif.lost||changed.conflict||!await action(s)("bif").isVisible(),"branch route not silently rebound");await guard(p);
 await undo(p);a.deepEqual(await outputs(p),now);a.deepEqual(await state(p,k),original);await exactClear(p,s,old,now);
 return {old,now,conflict,original,changed};
});

(async()=>{
 a(file&&out);fs.mkdirSync(out,{recursive:true});
 const b=await browser(),selected=new RegExp(process.env.MATCH||".*"),passed=[],failed=[];
 try{
 for(const {name,fn,opts} of tests){if(!selected.test(name))continue;const p=await fixture(b,file,opts);
  try{const detail=await fn(p);passed.push({name,detail});console.log(capture?"BASELINE":"PASS",name)}
  catch(e){failed.push({name,error:String(e.stack||e)});console.error("FAIL",name,e.message);try{await p.screenshot({path:path.join(out,"FAIL-"+name+".png")})}catch{}}
  finally{await p.context().close()}
 }
 }finally{await b.close()}
 const bytes=fs.readFileSync(file),sha256=crypto.createHash("sha256").update(bytes).digest("hex");
 fs.writeFileSync(path.join(out,"result.json"),JSON.stringify({sha256,bytes:bytes.length,capture,passed,failed,issues},null,2)+"\n");
 console.log("TOTAL",passed.length,failed.length,issues.js.length,issues.http.length,sha256);
 a.deepEqual(failed,[]);a.deepEqual(issues,{js:[],http:[]});
})().catch(e=>{console.error(e.message);process.exitCode=1});
