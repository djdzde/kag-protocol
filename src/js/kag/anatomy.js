// Case-local coronary topology and observed diagnostic access. No shared catalogs are mutated.
const KAGAnatomy=(()=>{
 const allowedFields=new Set(["artery","origin","ostium","commonWith","parent","segment","course","heightMm","branches"]);
 const main=new Set(["tr","pm","ov","pka"]);
 const courses=new Set(["","retroaortic","interarterial","prepulmonic","transseptal"]);
 const sinus={tr:"right-sinus",pm:"right-sinus",ov:"right-sinus",pka:"left-sinus"};
 const companion={tr:"pka",pm:"pka",ov:"pka",pka:"tr"};
 const isDescriptive=r=>r.artery==="single"||r.origin==="pulmonary-trunk"||r.origin==="rare-coronary";
 const copy=records=>records.map(r=>r.branches?{...r,branches:r.branches.slice()}:{...r});
 const branchOrder=["tr","pm","ov","pka"];
 let current=[], catheterized=[], cached=null;
 function describe(records,{separate=false}={}){
  const failed=(code,artery=null)=>({ok:false,errors:[{code,artery}]});
  if(!Array.isArray(records)||records.length>main.size)return failed("invalid-records");
  const normalized=[],by=new Map();
  for(const entry of records){
   if(!entry||typeof entry!=="object"||Array.isArray(entry)||!Object.hasOwn(entry,"artery")||!Object.hasOwn(entry,"origin")||Reflect.ownKeys(entry).some(k=>!allowedFields.has(k)))return failed("invalid-record");
   const {artery,origin,ostium="",commonWith="",parent="",segment="",course="",heightMm=null}={...entry};
   if(!main.has(artery)&&artery!=="single")return failed("unsupported-artery");
   if(by.has(artery))return failed("duplicate-origin",artery);
   if([origin,ostium,commonWith,parent,segment,course].some(x=>typeof x!=="string"))return failed("invalid-record",artery);
   if(!courses.has(course))return failed("unsupported-course",artery);
   if(parent===artery||commonWith===artery)return failed("self-reference",artery);
   const item={artery,origin,ostium,commonWith,parent,segment,course,heightMm};
   if(artery==="single"){
    const b=Object.hasOwn(entry,"branches")?entry.branches:[];
    if(!Array.isArray(b)||b.length>4||b.some(k=>!main.has(k))||new Set(b).size!==b.length||
      b.includes("tr")&&(b.includes("pm")||b.includes("ov")))return failed("single-branch-conflict",artery);
    item.branches=branchOrder.filter(k=>b.includes(k));
   }else if(Object.hasOwn(entry,"branches"))return failed("invalid-record",artery);
   normalized.push(item);by.set(artery,item);
  }
  const single=by.get("single"),diagnosticOnly=normalized.some(isDescriptive);
  if(single&&(separate||normalized.length!==1))return failed("single-origin-conflict","single");
  // Check reported facts for cycles even when an unusual route is not
  // exposed to the procedural model.
  const link=k=>{const r=by.get(k);return r?["coronary","rare-coronary"].includes(r.origin)?r.parent:null:!separate&&(k==="pm"||k==="ov")?"tr":null};
  for(const k of main){
   const seen=new Set();
   for(let p=k;p;p=link(p)){if(seen.has(p))return failed("cyclic-origin",k);seen.add(p)}
  }

  for(const r of normalized){
   const {artery,origin,ostium,commonWith,parent,segment,heightMm}=r;
   if(separate&&(artery==="tr"||artery==="pm"||artery==="ov"||commonWith==="tr"))return failed("legacy-separate-conflict",artery);
   if(artery==="single"){
    if(!["left-sinus","right-sinus"].includes(origin)||ostium||commonWith||parent||segment||heightMm!==null)
     return failed("invalid-single-origin",artery);
   }else if(origin==="pulmonary-trunk"){
    if(ostium||commonWith||parent||segment||heightMm!==null)return failed("incompatible-ostium",artery);
   }else if(origin==="rare-coronary"){
    if(!((artery==="pka"&&["pm","ov"].includes(parent))||(artery==="tr"&&parent==="pka"))||ostium||commonWith||segment||heightMm!==null)
     return failed("deferred-coronary-route",artery);
   }else if(origin==="coronary"){
    if(!((artery==="ov"&&parent==="pka"&&segment==="proximal")||(artery==="pm"&&parent==="pka"&&segment==="")))return failed("deferred-coronary-route",artery);
    if(ostium||commonWith)return failed("incompatible-ostium",artery);
   }else if(parent||segment)return failed("incompatible-parent",artery);
   else if(origin===sinus[artery]){
    if(!["","separate","common"].includes(ostium)||(ostium==="common"?commonWith!==companion[artery]:!!commonWith))return failed("incompatible-ostium",artery);
   }else if(origin==="ascending-aorta"){
    if(commonWith||!["","separate"].includes(ostium))return failed("incompatible-ostium",artery);
   }else if(origin==="high-takeoff"){
    if(commonWith||ostium)return failed("incompatible-ostium",artery);
   }else return failed("unsupported-origin",artery);
   if(heightMm!==null&&(origin!=="ascending-aorta"||!Number.isFinite(heightMm)||heightMm<=0))return failed("invalid-height",artery);
  }

  // A single coronary origin does not establish a residual LM unless the
  // operator explicitly records it. Use the same unresolved-vessel guard
  // as for two independent left branches, including pre-existing findings.
  const lmUnresolved=single?!single.branches.includes("tr"):!separate&&link("pm")!=="tr"&&link("ov")!=="tr";
  if(lmUnresolved&&by.has("tr"))return failed("unresolved-lm-branches","tr");
  const blocked=k=>((k==="tr"||k==="ima")&&(separate||lmUnresolved));
  const roots=new Map();
  const nativeSite=single?{}:{tr:"left-sinus",pka:"right-sinus",...(separate?{pm:"left-sinus",ov:"left-sinus"}:{})};
  const ostiumFor=(arteries,site,type)=>({id:type+":"+arteries.join("+"),type,site,arteries});
  for(const [k,site] of Object.entries(nativeSite))if(!by.has(k)&&!blocked(k))roots.set(k,ostiumFor([k],site,separate&&(k==="pm"||k==="ov")?"separate":"native"));
  for(const r of normalized)if(r.ostium==="separate")roots.set(r.artery,ostiumFor([r.artery],r.origin,"separate"));
  const shared=new Set();
  for(const r of normalized.filter(r=>r.ostium==="common")){
   const k=r.commonWith;
   // Sharing requires that the counterpart remains independently compatible.
   // No third member or implicit move to another sinus may be invented.
   if(blocked(k)||shared.has(k)||!roots.has(k)||roots.get(k).site!==r.origin||by.has(k))return failed("common-ostium-conflict",r.artery);
   const entry=ostiumFor([r.artery,k].sort(),r.origin,"common");
   roots.set(r.artery,entry);roots.set(k,entry);shared.add(k);
  }
  const parents={...PAR,pm:"tr",ov:"tr",ima:"tr"};
  const arteries={};
  for(const a of A){
   const k=a.k,r=by.get(k),status=blocked(k)?separate?"not-applicable":"unresolved":"mapped";
   // An identified rare origin is descriptive, not a modeled PCI access.
   // In the single-origin case only recorded branches belong in its text;
   // do not fabricate any of the usual proximal relationships in the graph.
   const parent=single||status!=="mapped"?null:r?r.origin==="coronary"?r.parent:null:separate&&(k==="pm"||k==="ov")?null:parents[k]??null;
   arteries[k]={artery:k,nativeSystem:a.sys,status,parent,root:null,ostium:null,path:[],origin:r?.origin??null,course:r?.course??""};
  }
  for(const a of Object.values(arteries)){
   if(a.status!=="mapped")continue;
   for(let n=a;n;n=arteries[n.parent])a.path.unshift(n.artery);
   a.root=a.path[0];
   const ostium=roots.get(a.root);
   if(ostium)a.ostium={...ostium,arteries:[...ostium.arteries]};
  }
  return {ok:true,records:normalized,arteries,diagnosticOnly};
 }
 function live(){
  const separate=separateOstia();
  if(!cached||cached.records!==current||cached.separate!==separate)
   cached={records:current,separate,graph:describe(current,{separate})};
  return cached.graph;
 }
 // Site is part of the key: a recorded catheterization cannot follow an
 // ostium to another sinus, nor survive a change from common to separate.
 const ostiumKey=o=>o?"O:"+o.site+":"+o.id:"";
 function ostia(graph=live()){
  const byKey=new Map();
  for(const a of Object.values(graph.arteries||{})){
   const o=a.ostium,key=ostiumKey(o);
   if(key&&!byKey.has(key))byKey.set(key,{...o,key,arteries:[...o.arteries]});
  }
  return [...byKey.values()];
 }
 const keptOstia=(keys,graph)=>graph.records?.length?ostia(graph).map(o=>o.key).filter(k=>keys.includes(k)):[];
 function accessKey(key,graph){
  if(typeof key!=="string"||!key)return "";
  if(key.startsWith("O:"))return ostia(graph).find(o=>o.key===key)?.key||"";
  if(key.startsWith("G"))return /^G[a-z0-9_]+$/.test(key)?key:"";
  return ostiumKey(graph.arteries?.[entryKeys[key]]?.ostium);
 }
 const asNative=k=>typeof k==="string"&&k.startsWith("g_")?k.slice(2):k;
 const entryKeys={L:"tr",R:"pka",LP:"pm",LC:"ov"};
 const edge=(graph,from,to)=>graph.arteries[from]?.status==="mapped"&&graph.arteries[to]?.parent===from;
 function dependencies(){
  const result=[];
  const item=(kind,id,artery,from=null)=>{artery=asNative(artery);if(artery)result.push({kind,id:String(id||""),artery,from})};
  const transition=(kind,id,from,to)=>{if(from&&to&&from!==to)item(kind,id,to,from)};
  for(const card of $$(".srow :is(.ent,.bent)")){
   const k=card.closest(".srow").dataset.k,id=card.dataset.seq;
   item(card.matches(".bent")?"failed-implant":"implant",id,k);
   if(card.matches(".bap,.recan")){
    if(card.matches(".kiss")){
     const pair=kissInfo(card)?.pair;
     if(pair)for(const [from,to] of pair.paths)transition("balloon-kissing",id,from,to);
    }
    continue;
   }
   if(k==="tr"&&$(".tr1",card)?.checked)transition("crossover",id,k,$(".trs",card)?.value);
   else if($(".etx",card)?.checked)transition("crossover",id,k,$(".exb",card)?.value);
   // A historical failed attempt can still describe a real saved route.
   if(card.dataset.bfBreak){
    let failure;try{failure=JSON.parse(card.dataset.bfBreak)}catch(_){continue}
    const m=failure?.bm;
    if(typeof m==="string"&&TRM(m))transition("failed-bifurcation",id,TB(m),TRK(m));
    if(typeof m==="string"&&failure?.bs)transition("failed-bifurcation",id,TB(m),failure.bs);
   }
  }
  for(const b of $$(".bifb")){
   const root=b.dataset.src,id=b.dataset.seq,m=$(".bm",b)?.value,side=$(".bs2",b)?.value;
   item("bifurcation",id,root);
   if(TRM(m))transition("bifurcation",id,TB(m),TRK(m));
   else transition("bifurcation",id,root,m);
   transition("bifurcation",id,root,side);
  }
  for(const d of $$("#ivd .ivk,#dtray .dxc,.srow .dxc")){
   const k=d.dataset.k||d.closest(".srow")?.dataset.k;
   item("measurement-or-finding",d.dataset.seq||d.dataset.ent,k);
  }
  for(const d of $$("#evts .evt")){
   const id=d.dataset.seq;
   const k=$(".evk",d)?.value;
   item("event",id,k);
   if(d.dataset.t==="ra"&&k==="tr")transition("rotawire",id,"tr",$(".rwb",d)?.value);
   if(d.dataset.t==="ac"){
    const k=entryKeys[$(".ado",d)?.value];
    if(k)item("access",id,k);
    const val=$(".ado",d)?.value;
    if(val?.startsWith("O:"))result.push({kind:"explicit-ostium",id:String(id||""),artery:null,ostium:val});
   }
  }
  // The diagnostic LM bifurcation implies that both daughters exist at
  // this junction. A saved old stent only asserts its selected transition.
  const stem=row("tr");
  if(!separateOstia()&&$(".bif",stem)?.checked)
   for(const k of ["pm","ov"])transition("diagnostic-bifurcation","tr","tr",k);
  // A declared native RCA fork can likewise not acquire fabricated
  // daughters in a single-origin descriptive-only state.
  if($(".bif",row("pka"))?.checked)
   for(const k of ["zbv","zmzhv"])transition("diagnostic-bifurcation","pka","pka",k);
  if($(".stn",stem)?.checked&&$(".str",stem)?.checked)
   transition("old-stent-crossover","tr","tr",anatomyOldTransitionTarget("tr",$(".strb",stem).value));
  // Protect existing findings, including hidden ones. Ignore the same default
  // control toggles as the native separate-ostia conflict check.
  for(const k of ["tr","ima"]){
   const r=row(k);
   if(r&&($$("input:not(.lm-separate,.sost,.str,.dzc,.tsg,.atp,.etp,.ezc,[type=hidden])",r).some(x=>
    x.type==="checkbox"?x.checked&&!x.defaultChecked:x.value!==x.defaultValue&&x.value.trim()!=="")||
    k==="ima"&&!r.hidden&&!r.classList.contains("hid")))item("finding",k,k);
  }
  return result;
 }
 function impact(before,after,refs){
  const conflicts=[],affected=[],seen=new Set();
  for(const dep of refs){
   const {kind,id,artery,from}=dep,a=before.arteries[artery],b=after.arteries[artery];
   if(kind==="explicit-ostium"){
    if(!accessKey(dep.ostium,after))conflicts.push({code:"changed-access",kind,id,artery:null});
    continue;
   }
   if(!a||!b)continue;
   const why=from&&edge(before,from,artery)&&!edge(after,from,artery)?"broken-route":
    a.status==="mapped"&&b.status!=="mapped"?"unresolved-vessel":
    kind==="access"&&a.ostium&&JSON.stringify(a.ostium)!==JSON.stringify(b.ostium)?"changed-access":
    (kind==="implant"||kind==="failed-implant")&&a.ostium&&!b.ostium?"unresolved-implant-ostium":null;
   const target=why?conflicts:affected,key=JSON.stringify([why,dep]);
   const changed=JSON.stringify([a.path,a.ostium])!==JSON.stringify([b.path,b.ostium]);
   if((why||changed)&&!seen.has(key)){seen.add(key);target.push({code:why||"changed-topology",kind,id,artery,...(from?{from}:{})})}
  }
  return {conflicts,affected};
 }
 function assess(records){
  const next=describe(records,{separate:separateOstia()});
  if(!next.ok)return next;
  const before=live();
  if(!before.ok)return before;
  const changes=JSON.stringify(next.records)!==JSON.stringify(current);
  if(!changes)return {...next,changes,conflicts:[],affected:[],occlusionChanges:[]};
  const refs=dependencies(),{conflicts,affected}=impact(before,next,refs);
  if(next.diagnosticOnly&&!before.diagnosticOnly){
   const dep=refs.find(d=>!["diagnostic-bifurcation","finding","old-stent-crossover"].includes(d.kind));
   // An access event with no selected ostium still represents a PCI step.
   if(dep||$("#evts .evt"))conflicts.unshift({code:"descriptive-pci-conflict",kind:dep?.kind||"event",id:dep?.id||"",artery:dep?.artery||null});
  }
  const occlusion=anomalyOcclusionInputs();
  const dependency=(state,k)=>anomalyOcclusionRelation(state,k,occlusion).blocked;
  const occlusionChanges=Object.keys(next.arteries).flatMap(k=>{
   const from=dependency(before,k),to=dependency(next,k);
   return JSON.stringify(from)===JSON.stringify(to)?[]:[{artery:k,from,to}];
  });
  return {...next,ok:!conflicts.length,changes,conflicts,affected,occlusionChanges};
 }
 function apply(records,project,selected=catheterized){
  const plan=assess(records);
  if(!plan.ok)return plan;
  const next=keptOstia(selected,plan);
  if(!plan.changes&&JSON.stringify(next)===JSON.stringify(catheterized))return plan;
  if(UNDOING||$("#bfch")||$(".draft14,.bifb[data-bf-create-draft]"))return {ok:false,errors:[{code:"case-draft-open",artery:null}]};
  snap();
  current=copy(plan.records);catheterized=next;
  // 03.2 writes its generated preview before the final native snapshot so
  // a later operation cannot create a redundant output-only Undo step.
  try{project?.()}finally{snap()}
  return plan;
 }
 // Only native case restoration may bypass conflict assessment. The document
 // and the data come from the same historical snapshot.
 function restore(records,selected=[]){
  if(!UNDOING)throw Error("Anatomy restore requires native case restoration");
  const result=describe(records??[],{separate:separateOstia()});
  if(!result.ok)throw Error("Invalid anatomy in native case history");
  current=copy(result.records);catheterized=keptOstia(selected,result);
 }
 function checkSeparate(separate,previous=separateOstia()){
  const next=describe(current,{separate});
  if(!next.ok)return next;
  const before=previous===separateOstia()?live():describe(current,{separate:previous});
  if(!before.ok)return before;
  const changes=impact(before,next,dependencies());
  return {...next,ok:!changes.conflicts.length,...changes};
 }
 function pruneCatheterized(){catheterized=keptOstia(catheterized,live())}
 return Object.freeze({describe,live,assess,apply,restore,checkSeparate,ostia,ostiumKey,accessKey,pruneCatheterized,
  snapshot:()=>copy(current),hasRecords:()=>current.length>0,descriptiveOnly:()=>live().diagnosticOnly===true,catheterized:()=>catheterized.slice()});
})();
