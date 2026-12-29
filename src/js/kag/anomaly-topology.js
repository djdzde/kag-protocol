// Display/entry policy for the 03.1 physical graph. The native catalogs and
// clinical rules remain the baseline when no structured anomaly is recorded.
const ANATOMY_ROUTE_NOTICE="Выбранный сосудистый маршрут не соответствует указанной анатомии. Уточните вмешательство.";
const ANATOMY_FORK_NOTICE="Бифуркация недоступна: в указанной анатомии нет обеих ветвей этого перехода.";
const ANATOMY_OCCLUSION_NOTICE="Уточните путь к артерии вмешательства относительно окклюзии ПКА.";
const rcaTerminalKeys=["zbv","zbv2","zbv3","zmzhv"];
const legacyStemRows=["pm","dv","ov","vtk"];

function coronaryParent(k){
 if(KAGAnatomy.hasRecords())return KAGAnatomy.live().arteries?.[k]?.parent||"";
 return k==="pm"||k==="ov"?arteryAvailable("tr")?"tr":"":PAR[k]||"";
}
function anatomyTransitionCompatible(source,target){
 return !KAGAnatomy.hasRecords()||!!target&&coronaryParent(target)===source;
}
function anatomyForkCompatible(source,main,side){
 if(!KAGAnatomy.hasRecords())return true;
 const opts=BFO[source],mk=TRM(main)?TRK(main):main;
 if(source==="pka"&&leftDominance()||["pm","ov"].includes(source)&&mk!==source&&side!==source)return false;
 if(!opts||!opts.m.includes(main)||!opts.s.includes(side)||!mk||!side||mk===side)return false;
 return (!TRM(main)||TB(main)===source)&&[mk,side].every(k=>k===source||anatomyTransitionCompatible(source,k));
}
function anatomyDiagnosticForkCompatible(k){
 if(!KAGAnatomy.hasRecords()||!BFO[k])return true;
 return (k!=="pka"||!leftDominance())&&BFO[k].m.some(m=>BFO[k].s.some(s=>anatomyForkCompatible(k,m,s)));
}
function anatomyCreateFork(k){
 if(!arteryAvailable(k))return false;
 if(!KAGAnatomy.hasRecords())return true;
 return anatomyForkChoices(k).length>0;
}
function anatomyForkChoices(k){
 const opts=BFO[k];
 const eligible=key=>k==="pka"?rcaDestinationEligible(key):vis(key)||OZ(key);
 return opts?opts.m.flatMap(m=>eligible(TRM(m)?TRK(m):m)?opts.s
  .filter(s=>eligible(s)&&anatomyForkCompatible(k,m,s)).map(s=>[m,s]):[]):[];
}
function anatomyOldTransitionTarget(k,value){
 if(k==="tr")return {"ПМЖВ":"pm","ОВ":"ov"}[value]||"";
 return "";
}

// The position of an occlusion relative to a newly recorded branch takeoff
// is not derivable from anatomical basin or merely sharing the RCA ostium.
function anomalyOcclusionInputs(){
 const get=k=>{
  const r=row(k),on=c=>!!$(c,r)?.checked;
  return {active:on(".occ")&&$(".ot",r).value!=="k",ostial:on(".oost"),
   terminal:on(".oterm"),thirds:$$(".oc",r).flatMap((f,i)=>f.checked?[i]:[]),
   inStent:on(".ocs")||on(".ocx")};
 };
 return {tr:get("tr"),pka:get("pka")};
}
function anomalyOcclusionRelation(graph,k,inputs=anomalyOcclusionInputs()){
 const a=graph.arteries?.[k],result={blocked:[],uncertain:[]};
 if(!a?.path?.length)return result;
 for(const [i,parent] of a.path.slice(0,-1).entries()){
  const data=inputs[parent];
  if(!data?.active)continue;
  const branch=a.path[i+1];
  if(parent==="tr"||rcaTerminalKeys.includes(branch)){result.blocked.push(parent);continue}
  // The only non-native currently supported coronary parent is RCA.
  if(graph.arteries[branch]?.origin!=="coronary")continue;
  if(data.ostial){result.blocked.push(parent);continue}
  const knownProx=graph.records.some(r=>r.artery===branch&&r.segment==="proximal");
  if(knownProx&&!data.inStent&&(data.thirds.length?data.thirds.every(n=>n>0):data.terminal))continue;
  result.uncertain.push(parent);
 }
 return result;
}
const anomalyOccluded=k=>anomalyOcclusionRelation(KAGAnatomy.live(),k).blocked.length>0;
const leftDominance=()=>$("#dom").value==="л";
const splitSaved=v=>(v||"").split(",").filter(Boolean);
const hiddenByRightDominance=k=>leftDominance()&&rcaTerminalKeys.includes(k);

// Own only the hides introduced by the anomaly projection. Saved row data,
// manually hidden optional branches and native Undo snapshots are not reset.
function syncAnomalyOcclusions(){
 const editor=$("#arts"),active=KAGAnatomy.hasRecords(),projected=editor.dataset.anomalyOcclusion==="1";
 if(!active&&!projected)return null;
 const restored=new Set();
 const tr=row("tr"),pka=row("pka");
 const reveal=k=>{if(!hiddenByRightDominance(k))row(k)?.classList.remove("hid")};
 if(active&&!projected){
  for(const k of [...splitSaved(tr.dataset.hk),...splitSaved(pka.dataset.hk)]){
   reveal(k);restored.add(k);
  }
  delete tr.dataset.hk;delete pka.dataset.hk;
  editor.dataset.anomalyOcclusion="1";
 }
 const graph=active?KAGAnatomy.live():null,inputs=active?anomalyOcclusionInputs():null;
 for(const {k} of A){
  const r=row(k),owned=r.dataset.anomalyOccluded==="1",blocked=active&&anomalyOcclusionRelation(graph,k,inputs).blocked.length>0;
  if(!blocked&&owned){
   delete r.dataset.anomalyOccluded;reveal(k);restored.add(k);
  }
  // An old diagnostic graft marker need not still describe the live route.
  if(blocked&&!(r.dataset.rv&&RVG(k))&&(owned||!r.classList.contains("hid"))){
   r.dataset.anomalyOccluded="1";r.classList.add("hid");
  }
 }
 if(!active){
  delete editor.dataset.anomalyOcclusion;
  if(pka.dataset.anomalyRightRows){const saved=splitSaved(pka.dataset.anomalyRightRows).filter(k=>/[23]$/.test(k));if(saved.length)pka.dataset.hk0=saved.join(",")}
  delete pka.dataset.anomalyRightRows;
  if($(".occ",tr).checked){
   const keys=A.filter(a=>a.sys==="L"&&a.k!=="tr"&&!row(a.k).classList.contains("hid")).map(a=>a.k);
   tr.dataset.hk=keys.join(",");
   for(const k of keys)row(k).classList.add("hid");
  }
  if($(".occ",pka).checked){
   pka.dataset.hk=rcaTerminalKeys.filter(k=>!row(k).classList.contains("hid")).join(",")||"zbv,zmzhv";
   for(const k of rcaTerminalKeys)row(k).classList.add("hid");
  }
 }
 return restored;
}
// The restoration owner is independent of diagnostic type. Also preserve
// new findings entered in a row temporarily revealed by its graft.
function anomalyDiagnosticEntered(r){
 return $$(".v",r).some(x=>x.value.trim()!=="")||
  $$(".occ,.stn,.unev,.nrm,.ost,.lng,.bif,.bt,.dia,.tor,.ane,.ect,.wk,.thr,.timi,.fr,.mr,.brg,.fst,.mlt,.gdi,.gdm,.gstr",r).some(x=>x.checked)||
  !!fistulaRecords(r).length;
}
function syncAnomalyDominance(){
 const pka=row("pka"),left=leftDominance();
 const zmo=row("zmo");zmo.classList.toggle("hid",!left);
 if(!left)delete zmo.dataset.anomalyOccluded;
 if(left){
  if(!Object.hasOwn(pka.dataset,"anomalyRightRows"))pka.dataset.anomalyRightRows=rcaTerminalKeys
   .filter(k=>!row(k).classList.contains("hid")||row(k).dataset.anomalyOccluded==="1").join(",");
  for(const k of rcaTerminalKeys)row(k).classList.add("hid");
 }else{
  const previous=splitSaved(pka.dataset.anomalyRightRows??pka.dataset.hk0);
  delete pka.dataset.anomalyRightRows;
  for(const k of rcaTerminalKeys){
   const r=row(k);
   r.classList.toggle("hid",!["zbv","zmzhv"].includes(k)&&!previous.includes(k));
  }
 }
}
function syncAnomalyForkControls(){
 const active=KAGAnatomy.hasRecords();
 for(const e of $$(".ent.bap:has(.kiss-toggle)"))syncAnomalyKissBap(e);
 for(const button of $$("[data-add]")){
  const r=row(button.dataset.add),blocked=active&&r?.dataset.anomalyOccluded==="1"&&!r.dataset.rv;
  if(blocked){button.disabled=true;button.title="Ветвь дистальнее указанной окклюзии.";button.dataset.anatomyDisabled="1"}
  else if(button.dataset.anatomyDisabled){button.disabled=false;delete button.dataset.anatomyDisabled}
 }
 for(const button of $$("[data-addbf]")){
  const blocked=active&&!anatomyCreateFork(button.dataset.addbf);
  if(blocked){button.disabled=true;button.title=ANATOMY_FORK_NOTICE;button.dataset.anatomyDisabled="1"}
  else if(button.dataset.anatomyDisabled){button.disabled=false;button.removeAttribute("title");delete button.dataset.anatomyDisabled}
 }
 for(const source of ["tr","pka"]){
  const r=row(source),flag=$(".bif",r),blocked=active&&(!anatomyDiagnosticForkCompatible(source)||source==="pka"&&leftDominance());
  if(blocked&&!flag.checked){flag.disabled=true;flag.title=ANATOMY_FORK_NOTICE;flag.dataset.anatomyDisabled="1"}
  else if(flag.dataset.anatomyDisabled){flag.disabled=false;flag.removeAttribute("title");delete flag.dataset.anatomyDisabled}
 }
}
function syncAnomalyStemTransitions(){
 for(const e of $$(".srow[data-k=tr] .ent")){
  const active=KAGAnatomy.hasRecords(),toggle=$(".tr1",e),target=$(".trs",e);
  if(!toggle||!target)continue;
  if(!active){
   if(toggle.dataset.anatomyTransition){
    toggle.disabled=target.disabled=false;toggle.removeAttribute("title");
    for(const o of target.options)o.disabled=o.hidden=false;
    delete toggle.dataset.anatomyTransition;
   }
   continue;
  }
  toggle.dataset.anatomyTransition="1";
  for(const o of target.options)o.disabled=o.hidden=!anatomyTransitionCompatible("tr",o.value);
  const first=[...target.options].find(o=>!o.hidden);
  if(!toggle.checked&&first&&target.selectedOptions[0]?.hidden)target.value=first.value;
  toggle.disabled=target.disabled=!first;
  toggle.title=first?"":ANATOMY_ROUTE_NOTICE;
 }
 const r=row("tr"),old=$(".str",r),branch=$(".strb",r);
 if(!KAGAnatomy.hasRecords()){
  if(old.dataset.anatomyTransition){for(const o of branch.options)o.disabled=o.hidden=false;delete old.dataset.anatomyTransition}
 }else{
  old.dataset.anatomyTransition="1";
  for(const o of branch.options)o.disabled=o.hidden=!anatomyTransitionCompatible("tr",anatomyOldTransitionTarget("tr",o.value));
  // The native row checks the transition by default before any old stent
  // has been recorded. Correct only this idle default, not a saved route.
  const first=[...branch.options].find(o=>!o.hidden);
  if(first&&!$(".stn",r).checked&&branch.selectedOptions[0]?.hidden)branch.value=first.value;
 }
}
