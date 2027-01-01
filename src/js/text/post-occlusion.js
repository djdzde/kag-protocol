/* RPO-2: a measured origin is one observation even when its location
   covers two segments. Nothing is written back to LES or SEM.les. */
const rpoStenosisPercent=raw=>{
 const v=rpoMeasuredOrigin(raw);
 return v?num(v):null;
};
function rpoBgGroups(d,bg,rawOrigin){
 if(d?.anchor.mode!=="success"||!["+","t"].includes(bg))return null;
 return rpoStenosisGroups(d,bg==="+"?rawOrigin:"",d.originPercent!=="");
}
function rpoSourceGroups(d,kind){
 if(d?.anchor.mode!=="failed"||!["ta","micro","dilation"].includes(kind))return null;
 const origin=kind!=="micro";
 return rpoStenosisGroups(d,origin?d.originPercent:"",!origin&&d.originPercent!=="",origin);
}
function rpoStenosisGroups(d,rawOrigin,unhandledOrigin,newOrigin=false){
 if(!rpoHasFindings(d)||d.conflict)return null;
 const mask=d.anchor.occluded,end=mask.lastIndexOf(true);
 if(end<0||end>1)return null;
 const originValue=rpoMeasuredOrigin(rawOrigin),origin=originValue?num(originValue):null;
 const old=rpoOldObservations(d,end);
 const distal=d.percent.map((v,i)=>i>end?rpoStenosisPercent(v):null);
 // Compute factual links before deduplication. A recorded zero/invalid
 // value cannot bridge a group, and an invalid checked connector cannot
 // turn an identical same-site restenosis into a second observation.
 const lk=d.links.map((v,i)=>!!v&&i>=end&&(i>end||origin!==null)&&
  ![i,i+1].some(j=>j>end&&d.percent[j]!==""&&distal[j]===null));
 // A truly linked or differently measured lesion remains separate.
 const duplicate=distal.map((v,i)=>v!==null&&old.measured[i]===v&&!lk[i-1]&&!lk[i]);
 for(let i=0;i<3;i++)if(duplicate[i])distal[i]=null;
 const usedLinks=new Set(),groups=[],coveredGroups=[];
 for(const ix of lkG({lk})){
  const originHere=origin!==null&&ix.includes(end);
  const local=ix.filter(i=>distal[i]!==null);
  const values=(originHere?[origin]:[]).concat(local.map(i=>distal[i]));
  if(!values.length)continue;
  ix.slice(0,-1).forEach(i=>usedLinks.add(i));
  const thirds=originHere?[...new Set(mask.flatMap((v,i)=>v?[i]:[]).concat(ix))].sort():ix;
  groups.push({thirds,values,multiple:!!d.multiple&&thirds.length>1,suffix:""});
  // Keep the actual measurement's coordinate(s) separately from the
  // written connected extent. A linked blank is an observed extension,
  // not another independently measured percentage.
  coveredGroups.push({thirds:[...thirds],measurements:[
   ...(originHere?[{sites:mask.flatMap((v,i)=>v?[i]:[]),value:origin}]:[]),
   ...local.map(i=>({sites:[i],value:distal[i]}))
  ]});
 }
 // An active, valid observation can have no renderable stenosis at all.
 // Keep its empty/partial plan distinct from no RPO; the latter alone may
 // use historical BG text, including its legacy default percentage.
 const morphology=rpoMorphology(d,end,groups,old,duplicate);
 const partial=!!String(rawOrigin??"").trim()&&!originValue||
  d.links.some((v,i)=>v&&!usedLinks.has(i))||
  d.percent.some((v,i)=>v!==""&&distal[i]===null&&!duplicate[i])||
  !!d.multiple&&!groups.some(g=>g.multiple)||unhandledOrigin||morphology.partial;
 // Distinguish the existing measured BG origin from added observations.
 const contributes=distal.some(v=>v!==null)||usedLinks.size>0||newOrigin&&origin!==null||morphology.contributes;
 return {groups,partial,contributes,morphology:morphology.contributes,records:morphology.records,medinaIssue:morphology.medinaIssue,
  coverage:{groups:coveredGroups,restenosis:[...old.measured],oldImplants:[...old.implants]}};
}
// RPO-6: factual, typed coordinate observations for the PCI renderer only.
// They have no clinical time until the actual emitted source activates this
// view. The grade of one explicitly linked measurement may inform the
// existing imaging threshold for its unmeasured linked extent; with more
// than one separate measurement, prefer the actually measured local grade
// and do not invent a grade for the unmeasured interval.
function rpoTreatmentView(plan){
 if(!plan?.contributes||!plan.coverage)return null;
 const sites=[null,null,null];
 for(const [g,{thirds,measurements}] of plan.coverage.groups.entries()){
  for(const i of thirds){
   const local=measurements.find(m=>m.sites.includes(i));
   const grade=local?local.value:measurements.length===1?measurements[0].value:null;
   sites[i]={kind:"stenosis",group:"rpo:"+g,grade};
  }
 }
 for(const [i,grade] of plan.coverage.restenosis.entries())if(grade!==null){
  // Two independent observed lesions in one third remain two diagnoses.
  // Third-level treatment coordinates cannot prove which lesion was covered.
  sites[i]=sites[i]?{kind:"ambiguous",group:null,grade:null}:{kind:"rs",group:"rpo:rs:"+i,grade,oldImplant:plan.coverage.oldImplants[i]};
 }
 return sites.some(Boolean)?sites:null;
}
// Preserve the native numeric comparator, including encoded ranges.
const rpoImagingSevere=f=>!!f&&f.grade!==null&&f.grade>=90&&f.grade<=95;
function rpoBgStenosisText(k,name,groups,continuation=false){
 if(!groups.length)return "";
 const verb="стенозирован"+AGR(k,"","а");
 let seen=false;
 return (continuation?"":"На ангиограмме "+name+" ")+groups.map(({thirds,values,multiple,suffix=""})=>{
  const long=thirds.length>1,where=sp(thirds,k);
  const site=continuation&&!seen?(continuation==="ta"?name+" "+where:cap(where)+" "+name):where;
  const q=RNGF(values.length>1?rngE(values):values[0])+"%";
  const detail=long?" на протяжении "+verb+(multiple?" с множественными участками стеноза до ":values.length>1?
   " с участками стеноза до ":" с участком стеноза до ")+q:
   (seen?" – до ":" "+verb+" до ")+q;
  seen=true;
  return site+detail+suffix;
 }).join(", ")+".";
}
// Morphological observations are a second, strictly distal view. Keep
// native grammar helpers, but never call art()/dlT(), which consult or
// populate the initial KAG and its conclusion. Records only render in the
// already established successful observation slot.
const rpoGroups=ix=>ix.reduce((a,i)=>{const g=a.at(-1);if(g&&g.at(-1)+1===i)g.push(i);else a.push([i]);return a},[]);
const rpoMask=(a,end)=>[0,1,2].filter(i=>i>end&&a?.[i]);
const rpoSameSites=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i));
const rpoGenitive=k=>k==="tr"?"ствола ЛКА":BNm(k);
const rpoDiameterValue=raw=>{const s=String(raw??"").trim().replace(".",",");return /^\d{1,3}(?:,\d{1,2})?$/.test(s)&&+s.replace(",",".")>0?s:""};
function rpoOldObservations(d,end){
 const k=d.anchor.artery,known=rpoKnownOld(k),entered=d.old.some(Boolean)||d.restenosis.some(Boolean),records=[],measured=[null,null,null],implants=[null,null,null];
 let partial=!!d.oldSingle&&!d.old.some(Boolean);
 if(!entered)return {records,partial,measured,implants};
 if(d.oldLost||d.oldAnchor!==known.signature)return {records,partial:true,measured,implants};
 const discovered=rpoMask(d.old,end).filter(i=>!known.mask[i]);
 for(let i=0;i<3;i++){
  const v=rpoStenosisPercent(d.restenosis[i]);
  if(d.old[i]&&(i<=end||known.mask[i]))partial=true;
  if(d.restenosis[i]){
   if(i>end&&(known.mask[i]||discovered.includes(i))&&v!==null)measured[i]=v;
   else partial=true;
  }
 }
 const genitive=rpoGenitive(k),where=ix=>sp(ix,k)+" "+genitive,rest=v=>v!==null?" с рестенозом до "+RNGF(v)+"%":"";
 const add=(ix,text)=>records.push({start:ix[0],priority:1,thirds:ix,body:()=>text});
 const o=R(row(k)),knownMeasured=rpoMask(known.mask,end).filter(i=>measured[i]!==null);
 // Known stent existence/location has already been documented in KAG.
 // Describe only the actual newly entered assessment, never its creation.
 const byEqual=ix=>ix.reduce((a,i)=>{const g=a.at(-1);if(g&&g.at(-1)+1===i&&measured[g[0]]===measured[i])g.push(i);else a.push([i]);return a},[]);
 // The diagnostic grouping by measured grade is not implant identity.
 // Multiple implants remain distinct even if their adjacent percentages are
 // equal. A known initial implant and a separate newly discovered implant
 // never share an identity. Only the explicit contiguous single-stent
 // controls authorize one multi-third implant.
 const knownPlural=oldStentPlural(o),oneDiscovered=d.oldSingle&&discovered.length>1&&rpoGroups(discovered).length===1;
 for(const i of knownMeasured)implants[i]=knownPlural?"known:"+i:"known:one";
 for(const i of discovered)if(measured[i]!==null)implants[i]=oneDiscovered?"discovered:one":"discovered:"+i;
 const knownGroups=knownPlural?knownMeasured.map(i=>[i]):byEqual(knownMeasured);
 for(const ix of knownGroups)add(ix,"в установленном ранее стенте "+where(ix)+" выявлен рестеноз до "+RNGF(measured[ix[0]])+"%");
 if(discovered.length){
  if(oneDiscovered){
   const first=measured[discovered[0]],allSame=discovered.every(i=>measured[i]===first);
   let text=where(discovered)+" визуализируется установленный ранее стент";
   if(allSame)text+=rest(first);
   else{
    const assessed=byEqual(discovered.filter(i=>measured[i]!==null));
    if(assessed.length)text+="; "+assessed.map((ix,j)=>sp(ix,k)+(j?" – до ":" выявлен рестеноз до ")+RNGF(measured[ix[0]])+"%").join(", ");
   }
   add(discovered,text);
  }else{
   if(d.oldSingle)partial=true;
   for(const ix of byEqual(discovered))add(ix,where(ix)+(ix.length===1?" визуализируется установленный ранее стент":" визуализируются установленные ранее стенты")+rest(measured[ix[0]]));
  }
 }
 return {records,partial,measured,implants};
}
function rpoMorphology(d,end,groups,old,duplicate){
 const k=d.anchor.artery,records=[...old.records];let partial=old.partial,attached=false,medinaIssue="";
 const mask=a=>{if(a?.some((v,i)=>v&&i<=end))partial=true;return rpoMask(a,end)};
 const genitive=rpoGenitive(k),gender=AGR(k,"","а"),loc=ix=>sp(ix,k),where=ix=>loc(ix)+" "+genitive;
 const add=(ix,priority,body)=>{if(ix.length)records.push({start:ix[0],priority,body})};
 const suffix=(g,t,order=2)=>{(g.morphSuffix??=[]).push({text:t,order});attached=true};
 const diam=mask(d.diamSites),tort=mask(d.tortSites);
 if(d.diam||diam.length){
  const val={small:"менее 2 мм",about:"около 2 мм"}[d.diam];
  if(!diam.length||!val||!ag(k)?.d)partial=true;
  else for(const ix of rpoGroups(diam)){
   const g=groups.find(g=>rpoSameSites(g.thirds,ix));
   if(g)suffix(g," (диаметр артерии "+val+")",3);
   else add(ix,2,()=>"диаметр "+genitive+" "+loc(ix)+" "+val);
  }
 }
 if(d.tort||tort.length){
  if(!tort.length||!["moderate","marked"].includes(d.tort))partial=true;
  else for(const ix of rpoGroups(tort)){
   const site=k!=="tr"&&ix.length>1?"в "+j(ix.map(i=>N1[i]))+" третях":loc(ix);
   add(ix,5,name=>name+" "+site+" "+(d.tort==="marked"?"выраженно ":"")+"извит"+AGR(k,"","ая"));
  }
 }
 for(const ix of rpoGroups(mask(d.findings.unev)))add(ix,4,()=>where(ix)+" отмечается неровность контуров");
 const ane=mask(d.findings.ane),ect=mask(d.findings.ect),aneMm=rpoDiameterValue(d.aneDiameter),ectMm=rpoDiameterValue(d.ectDiameter);
 if(d.aneDiameter&&!aneMm||d.ectDiameter&&!ectMm||!ane.length&&(d.aneDiameter||d.aneShape||d.aneThrombus)||!ect.length&&d.ectDiameter)partial=true;
 if(ane.length){
  const kind={sac:"мешотчатая",fus:"веретенообразная"}[d.aneShape];
  if(d.aneShape&&!kind)partial=true;
  for(const ix of rpoGroups(ane))add(ix,3,name=>name+" "+loc(ix)+" аневризматически расширен"+gender+(aneMm?" до "+aneMm+" мм":"")+
   (kind||d.aneThrombus?" ("+(kind?kind+" аневризма":"аневризма")+(d.aneThrombus?" с пристеночным тромбом":"")+")":""));
 }
 if(ect.length)for(const ix of rpoGroups(ect))add(ix,3,name=>name+" "+loc(ix)+" эктазирован"+gender+(ectMm?" до "+ectMm+" мм":""));
 const thrombus=mask(d.findings.thrombus),grade=/^[1-4]$/.test(d.ttg)?" (TTG "+d.ttg+")":"",thValues=d.thrombusPercent.map(rpoStenosisPercent);
 if(d.ttg&&(!grade||!thrombus.length)||d.thrombusPercent.some((v,i)=>v&&(!thrombus.includes(i)||thValues[i]===null)))partial=true;
 // An explicit aneurysmal mural thrombus need not be stated twice at
 // the same site. Additional independently entered data remain pending if
 // their relationship to that thrombus is not established.
 const mural=thrombus.filter(i=>{
  if(!d.aneThrombus||!ane.includes(i))return true;
  if(d.ttg||d.thrombusPercent[i])partial=true;return false;
 });
 const thGroups=mural.reduce((a,i)=>{const g=a.at(-1);if(g&&g.at(-1)+1===i&&thValues[g[0]]===thValues[i])g.push(i);else a.push([i]);return a},[]);
 for(const ix of thGroups){
  const v=thValues[ix[0]],g=groups.find(g=>rpoSameSites(g.thirds,ix));
  const narrowing=v!==null?", суживающего просвет артерии до "+RNGF(v)+"%":"";
  if(g)suffix(g," с признаками пристеночного тромбоза"+grade+(v!==null&&!g.values.includes(v)?narrowing:""));
  else add(ix,3,()=>where(ix)+" визуализируется пристеночный тромбоз"+grade+(v!==null?", суживающий просвет артерии до "+RNGF(v)+"%":""));
 }
 // An explicit actual bifurcation belongs to a measured visible stenosis
 // group (or an explicitly entered no-parent-stenosis Medina at a terminal
 // fork). This annotates the observation only, never creates a child lesion,
 // a KAG bifurcation or a treatment path.
 if(d.bif.active){
  const b=d.bif,i=/^[0-2]$/.test(b.site)?+b.site:-1,branch=!b.lost&&rpoForkOptions(k).find(v=>v.value===b.branch&&v.signature===b.signature);
  const validSite=i>end&&i<3&&(!["tr","pka"].includes(k)||i===2),code=medinaDigits({bif:true,md:!!b.code,m:b.code});
  const g=validSite&&groups.find(g=>g.thirds.includes(i)),noParent=!!code&&["tr","pka"].includes(k)&&code[0]==="0"&&code.slice(1).includes("1");
  // An exact deduplicated local stenosis still has one factual assessment:
  // its retained restenosis record. Attach Medina to that very record,
  // not a resurrected generic percentage or a new implied lesion.
  const oldRecord=validSite&&duplicate[i]&&old.records.find(r=>r.thirds.includes(i)),measuredRecord=g||oldRecord;
  // Do not infer the two bifurcation-relative main segments from P/C/D;
  // an explicit >=50% lesion at the selected site with all main bits zero
  // is nonetheless an unambiguous conflict. Preserve the actual measured
  // stenosis and leave the incompatible code pending.
  const terminal=["tr","pka"].includes(k),local=rpoStenosisPercent(d.percent[i]),mainZero=code&&(terminal?code[0]==="0":code.slice(0,2)==="00");
  // Only for the actual terminal LM/RCA main site: a recorded local <50%
  // (or a linked measured group with no local reading and all values <50%)
  // cannot support first bit 1. Keep the measured stenosis, not the code.
  // LAD/LCx bifurcation-relative bits are NOT mapped onto arbitrary thirds.
  const relevant=local!==null?local:g?Math.max(...g.values):null,
   low=terminal&&code&&code[0]==="1"&&relevant!==null&&relevant<50,
   high=mainZero&&local!==null&&local>=50;
  if(low||high)medinaIssue=low?"medina-low":"medina-high";
  if(!branch||!validSite||b.code&&(!code||code==="000")||low||high||!measuredRecord&&!noParent)partial=true;
  else if(measuredRecord){
   const bs=branch.value.split("|"),names=bs.map(q=>AN(q));let text="";
   if(k==="tr"){
    const involved=code?names.filter((_,idx)=>code[idx+1]==="1"):names;
    if(involved.length)text=involved.length===1?" с вовлечением устья "+involved[0]:" с вовлечением устьев "+j(involved);
   }else if(k==="pka")text=(code&&code.slice(1)==="00"?" в области бифуркации ПКА (":" с вовлечением бифуркации ПКА (")+j(names)+")";
   else text=code&&code[2]==="0"?" в области отхождения "+names[0]:" с вовлечением устья "+names[0];
   if(measuredRecord.thirds.length>1&&text)text+=" ("+loc([i])+")";
   if(code)text+=" ("+code.split("").join(",")+" по классификации Medina)";
   if(text){
    if(g)suffix(g,text,1);
    else{const body=oldRecord.body;oldRecord.body=name=>body(name)+text;attached=true}
   }
  }else add([i],3,()=>"бифуркация "+genitive+" ("+code.split("").join(",")+" по классификации Medina)");
 }
 for(const g of groups)if(g.morphSuffix)g.suffix=g.morphSuffix.sort((a,b)=>a.order-b.order).map(x=>x.text).join("");
 return {records,partial,contributes:attached||records.length>0,medinaIssue};
}
// Preserve all exact historical numeric-only sentences. When morphology
// intervenes, order actual observations anatomically and keep a single
// angiographic lead-in for the chosen clinical stage.
function rpoObservationText(k,name,plan,continuation=false){
 if(!plan.records.length)return rpoBgStenosisText(k,name,plan.groups,continuation);
 const records=plan.groups.map(g=>({start:g.thirds[0],priority:0,group:g})).concat(plan.records).sort((a,b)=>a.start-b.start||a.priority-b.priority);
 let result=[],batch=[],mode=continuation;
 const flush=()=>{if(batch.length){result.push(rpoBgStenosisText(k,name,batch,mode));batch=[];mode="ta"}};
 for(const rec of records){
  if(rec.group){batch.push(rec.group);continue}
  flush();const body=rec.body(name),lead=!result.length&&!mode?"На ангиограмме ":"";
  result.push(lead+(lead?body:cap(body))+".");mode="ta";
 }
 flush();return result.join(" ");
}
// sh() supplies the same physical artery identity and abbreviation state
// as legacy BG, but expanded labels there are genitive (e.g. «ствола»).
function rpoBgNominative(k,legacyName){
 const short=k==="tr"?"ствол ЛКА":BNm(k);
 if(!legacyName.endsWith(")"))return short;
 const first=k==="tr"?"ствол левой коронарной артерии":k==="pka"?
  "правая коронарная артерия":AFN(k,"и",AN(k)!==short?1:0);
 return first+" ("+(k==="tr"?"ЛКА":short)+")";
}

const rpoMicrocatheterText="За зону окклюзии проведён микрокатетер, выполнено контрастирование дистального русла.";
