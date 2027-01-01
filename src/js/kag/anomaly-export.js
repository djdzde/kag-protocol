// The visible Copy controls and native clipboard events use this same
// decision. A clinical preview or manually filled field is not route proof.
const ClinicalExport=(()=>{
 const ids=["o1","o2","o3","o4","o5","o6"];
 const diagnostic=id=>id==="o1"||id==="o3";
 const field=id=>$("#"+id);
 const diagnosisMode=()=>on("stent")&&on("st2")?(on("nkg")?"pci":"combined"):"separate";
 const scope=()=>{const post=bifPostPending(),rpo=PostOcclusion.pending()?PostOcclusion.exportScope():null;
  // Only for the new clinical pathway: include physical ownership, actual
  // route/role, selected overlap and the inputs which determine stage order.
  const route=post.length||rpo?$$("main .srow:not(.hid) .ent,main .srow:not(.hid) .bifb,#evts .evt").map(e=>[e.dataset.seq,e.closest(".srow")?.dataset.k,e.dataset.bfPickRole||"",e.dataset.bfSideConfirmed||"",...$$("input,select",e).map(f=>f.type==="checkbox"?f.checked:f.value)]):[];
  return JSON.stringify([KAGAnatomy.snapshot(),KAGAnatomy.catheterized(),pendingActualOstium(),diagnosisMode(),on("stent"),GpTimiInputs().map(x=>[x.id,x.grade]),post,route,rpo])};
 const anatomyGuarded=()=>KAGAnatomy.hasRecords()||pendingActualOstium();
 const retainedObservation=id=>field(id)?.dataset.d&&field(id)?.dataset.rpoManualObservation;
 const guarded=()=>anatomyGuarded()||GpTimiInputs().length>0||bifPostPending().length>0||PostOcclusion.pending()||!!retainedObservation("o2");
 let proof=null,staged=null,displayedRpo=[],displayedNegativeClaims={o1:[],o3:[],o2:[]},generation=0,signature=null,legacy={occ:[],pciOnly:false,combined:false};
 function start(){staged=null;proof=null}
 function stage(data,occ,pciOnly,combined){
  staged=data&&{...data,scope:scope()};
  legacy={occ,pciOnly,combined};
 }
 function finish(success){
  // The actual displayed observation can be retained in a manually edited
  // PCI text even if a later render is unverified. This records provenance,
  // not export permission (only the successful current proof permits it).
  displayedRpo=(staged?.rpo||[]).filter(e=>["stenosis","morphology","partial","medina-low","medina-high"].includes(e.status)).map(e=>e.identity).sort();
  displayedNegativeClaims=staged?.manualNegativeClaims||{o1:[],o3:[],o2:[]};
  proof=success?staged:null;staged=null;
  const next=guarded()?JSON.stringify([scope(),proof,ids.map(id=>GEN[id])]):null;
  // Incidental redraws such as focus changes are not a new export revision.
  if(next!==signature){signature=next;generation++}
 }
 function occNotice(names){
  return names?.length?names.join(", ")+": укажите локализацию окклюзии или снимите отметку.":"";
 }
 function historical(id,native){
  if(unresolvedActualAccessCopyBlocked(id))return ANOMALY_ACCESS_NOTICE;
  if(!native&&rcaCopyBlocked(id))return RCA_TRANSITION_NOTICE;
  if(!native&&on("stent")&&id==="o2"&&$$("#evts .evt[data-t=ac]").some(unresolvedAccessOstium))return accessOstiumNotice();
  if(quickProvisionalRouteBlocked(id))return QUICK_ROUTE_NOTICE;
  if(quickProvisionalSizeBlocked(id))return QUICK_SIZE_NOTICE;
  if(quickKissCopyBlocked(id))return QUICK_KISS_NOTICE;
  if(!native&&!legacy.pciOnly&&(diagnostic(id)||id==="o2"&&legacy.combined))return occNotice(legacy.occ);
  return "";
 }
 const incomplete="Заполните отмеченные обязательные поля, чтобы скопировать протокол.";
 const unverified="Текст не проверен для текущей анатомии. Уточните данные в конструкторе.";
 const review="Сверьте ручной текст с текущими данными конструктора.";
 const own="Уточните привязку вставок «Свой текст» в этом поле.";
 const onlyDiagnostic="Переключите режим на «Два протокола», чтобы скопировать отдельно КАГ или заключение.";
 const missingDiag=e=>e?.closest?.("#arts .row")||e===field("dom")||e?.querySelector?.("#frk,#mrk");
 // A retained draft remains guarded even when resolved. The new permission
 // is conditional on the actual successful final generator pass, current
 // physical source/site identity, and every meaningful observation.
 function rpoIssues(){
  if(!PostOcclusion.pending())return [];
  const verified=!!(proof?.valid&&proof.procedure&&!proof.routeIssue&&proof.scope===scope());
  return PostOcclusion.snapshot().filter(rpoHasFindings).flatMap(d=>{
   const e=proof?.rpo?.find(x=>x.k===d.anchor.artery),kind=d.anchor.mode==="success"?"bg":d.source.kind;
   const emitted=verified&&!d.conflict&&!!(e&&["stenosis","morphology","partial","medina-low","medina-high"].includes(e.status)&&
    e.anchor===JSON.stringify(d.anchor)&&e.kind===kind&&
    (kind==="bg"||e.position===(d.source.position||"")&&e.ref===(d.source.ref??null)));
   const complete=emitted&&e.complete&&["stenosis","morphology"].includes(e.status),problems=[];
   // A separately incomplete observation cannot undo an already actually
   // emitted contradiction of the documented same known implant.
   const direct=emitted&&e.contradiction?PostOcclusion.issueFor(d,true,e.contradiction):null;
   if(direct)problems.push(direct);
   if(emitted&&e.knownAssessment){
    for(const id of ["o1","o3","o2"]){
     if(direct?.diagnosticFields.includes(id)||id==="o2"&&direct)continue;
     // Hidden separate diagnostics already obey their existing mode guard.
     if(id!=="o2"&&diagnosisMode()!=="separate")continue;
     const retained=retainedNegativeClaims(id).find(n=>n.k===e.k&&n.signature===e.knownAssessment.signature);
     const hit=retained&&e.knownAssessment.sites.find(({i})=>retained.mask[i]);
     if(hit)problems.push(PostOcclusion.manualNegativeIssue(e.k,id,hit));
    }
   }
   const incomplete=PostOcclusion.issueFor(d,complete);
   if(incomplete)problems.push(incomplete);
   return problems;
  });
 }
 // Only the actual PCI text receives observation provenance. An ordinary
 // manual field, or manual text authored before any emitted RPO, has none.
 function manualObservationProvenance(id){return id==="o2"&&displayedRpo.length?JSON.stringify(displayedRpo):""}
 function retainedObservationIssue(id){
  const marked=retainedObservation(id);if(!marked)return null;
  let wanted=[];try{wanted=JSON.parse(marked)}catch(_){}
  const verified=!!(PostOcclusion.pending()&&proof?.valid&&proof.procedure&&!proof.routeIssue&&proof.scope===scope());
  const actual=verified?proof.rpo?.filter(e=>e.complete&&["stenosis","morphology"].includes(e.status)).map(e=>e.identity)||[]:[];
  if(Array.isArray(wanted)&&wanted.length&&wanted.every(x=>actual.includes(x)))return null;
  // "Keep" after clearing the whole draft is not clinical source proof.
  // The old manual output must be regenerated or its own valid source
  // restored (including Undo), never silently rebound to a replacement.
  return {manualField:id,message:"Ручной текст ЧКВ сохранён для прежнего наблюдения РПО. Восстановите РПО или соберите текст заново."};
 }
 // This is the generated field's actual typed negative old-implant
 // assertion, not a judgment about arbitrary text the clinician typed.
 function manualNegativeProvenance(id){const claims=displayedNegativeClaims[id];return ["o1","o3","o2"].includes(id)&&claims?.length?JSON.stringify(claims):""}
 function retainedNegativeClaims(id){
  const f=field(id);if(!["o1","o3","o2"].includes(id)||!f?.dataset.d||!f.dataset.rpoManualNegative)return [];
  try{const claims=JSON.parse(f.dataset.rpoManualNegative);return Array.isArray(claims)?claims:[]}catch(_){return []}
 }
 function generatedDiagnosticDependent(id){
  if(!diagnostic(id))return false;
  // References are evidence of the last generated text, even if a later
  // preference or route has changed. Only an absent generator proof needs
  // the conservative live preference fallback.
  return proof?proof.pciReferences.includes(id):on("stent")&&(id==="o1"?PZ("intro"):PZ("cz"));
 }
 function rpoDependent(id,mode=diagnosisMode()){
  if(!PostOcclusion.pending())return false;
  if(!diagnostic(id)||mode!=="separate")return true;
  // Keeping an older manually edited diagnostic text does not remove its
  // actual prior PCI reference when the generated preference is toggled off.
  if(field(id)?.dataset.d&&field(id)?.dataset.rpoManualDependent)return true;
  if(rpoIssues().some(x=>x.diagnosticFields?.includes(id)))return true;
  // A diagnostic field containing a reference to the intervention is not
  // independent. With stale or missing proof conservatively use the live
  // preferences; actual generated references take precedence on a proof.
  if(!on("stent"))return false;
  if(proof&&proof.scope===scope())return proof.pciReferences.includes(id);
  return id==="o1"?PZ("intro"):PZ("cz");
 }
 function rpoWarning(id,message){
  const retained=retainedObservationIssue(id);if(retained?.message===message)return retained;
  if(!rpoDependent(id))return null;
  return rpoIssues().find(x=>x.message===message)||null;
 }
 function reason(id,{native=false}={}){
  if(!ids.includes(id))return unverified;
  const f=field(id),isDiag=diagnostic(id),mode=diagnosisMode(),combined=id==="o2"&&mode==="combined",postRows=bifPostPending(),postActive=postRows.length>0,postReference=postActive&&(!isDiag||mode!=="separate"||proof?.pciReferences?.includes(id)),protect=anatomyGuarded()||postReference;
  const rpoReference=rpoDependent(id,mode);
  const needsReview=!!f?.dataset.anomalyManual&&f.classList.contains("manual-text-conflict");
  const pendingGp=GpTimiInputs().length&&(!proof||proof.scope!==scope()||!proof.gpPending||proof.gpPending.length);
  if(pendingGp&&(!isDiag||mode!=="separate"||proof?.pciReferences.includes(id)))return GP_TIMI_NOTICE;
  if(postReference){
   const expected=postRows.flatMap(([sq,data])=>[data.first,data.second].flatMap((r,i)=>r?.[0]?.trim()?[JSON.stringify([String(sq),i,r])]:[]));
   if(!proof||proof.scope!==scope()||!proof.postPending||proof.postPending.length||!proof.postApplied||expected.some(x=>!proof.postApplied.includes(x)))return BIF_POST_NOTICE;
  }
  if(rpoReference){
   const problems=rpoIssues().filter(x=>!x.manualOnly||x.diagnosticFields?.includes(id)),issue=problems.find(x=>x.diagnosticFields?.includes(id))||problems[0];if(issue)return issue.message;
   // Re-use previously existing restrictions. RPO itself does not impose
   // new global completeness rules on ordinary interventions. In the
   // guarded RPO path the same earlier button rules also protect native
   // clipboard actions, rather than permitting an alternate path.
   if(isDiag&&mode!=="separate")return onlyDiagnostic;
   const earlier=historical(id,false);if(earlier)return earlier;
   if(OwnText.blocked(id))return own;
   if(!f?.value.trim())return "В этом поле нет текста для копирования.";
  }
  const retained=retainedObservationIssue(id);if(retained)return retained.message;
  if(!protect)return needsReview?review:historical(id,native);
  if(!proof||proof.scope!==scope()||!proof.valid)return unverified;
  if(isDiag&&mode!=="separate")return onlyDiagnostic;
  if(!isDiag&&proof.rare)return KAG_RARE_PCI_NOTICE+(mode!=="separate"?" "+onlyDiagnostic:" Скопируйте КАГ или заключение отдельно.");
  const requiresRoute=!isDiag||proof.pciReferences.includes(id);
  if(requiresRoute){
   if(pendingActualOstium())return ANOMALY_ACCESS_NOTICE;
   if(proof.routeIssue)return proof.routeIssue;
   const earlier=historical(id,false);if(earlier)return earlier;
   // Required device/balloon/event fields and missing PCI work cannot be
   // bypassed with a manual text, even when the preview appears complete.
   if(!proof.procedure||!on("stent"))return "Не подтверждён маршрут ЧКВ. Уточните устье и данные вмешательства.";
   if(MISS.some(e=>!missingDiag(e)))return incomplete;
  }
  if(isDiag||combined||id==="o5"){
   const occ=occNotice(proof.occ);if(occ)return occ;
   if(proof.findings||MISS.some(missingDiag))return "Уточните отмеченные находки в КАГ перед копированием.";
   if((id==="o3"||id==="o5")&&proof.missingSyntax)return "Укажите балл SYNTAX или снимите отметку SYNTAX.";
  }
  if(!GEN[id]?.trim()||/_{3,}/.test(GEN[id]))return incomplete;
  if(!f?.value.trim())return "В этом поле нет текста для копирования.";
  if(OwnText.blocked(id))return own;
  return needsReview?review:"";
 }

 // Include comparison markup (including marked spans) and all ranges of
 // a cross-column or cross-field selection. Do not copy any blocked part.
 const columns="#manual-text-compare [data-manual-text-field] :is(.manual-text-old,.manual-text-new)";
 const sources=".out textarea:is(#o1,#o2,#o3,#o4,#o5,#o6),.out [data-own-content],.out [data-own-field],"+columns;
 const idOf=node=>node.id&&ids.includes(node.id)?node.id:node.dataset.ownContent||node.dataset.ownField||node.closest("[data-manual-text-field]")?.dataset.manualTextField;
 function guardSelection(event){
  // The numeric-cell clipboard handler used to finish the edit after this
  // capture listener. In the active RPO path commit it BEFORE assessing
  // current proof and checking selected ranges; the later listener is then
  // a no-op. No ordinary non-RPO ordering is changed.
  if(PostOcclusion.pending()&&["copy","cut"].includes(event.type))finishRpoCellCopy(event);
  const strict=guarded()||ids.some(id=>field(id)?.dataset.anomalyManual);
  if(!strict)return;
  const near=event.target instanceof Element?event.target.closest(sources):null;
  const selection=document.getSelection(),ranges=selection&&!selection.isCollapsed?Array.from({length:selection.rangeCount},(_,i)=>selection.getRangeAt(i)):[];
  const involved=new Set(near?[idOf(near)]:[]);
  if(ranges.length)for(const node of $$(sources))if(ranges.some(r=>r.intersectsNode(node)))involved.add(idOf(node));
  if(![...involved].some(id=>ids.includes(id)&&reason(id,{native:true})))return;
  event.preventDefault();event.stopImmediatePropagation();
 }
 for(const evt of ["copy","cut","dragstart"])document.addEventListener(evt,guardSelection,true);
 return {ids,start,stage,finish,reason,rpoIssues,rpoWarning,generatedDiagnosticDependent,manualObservationProvenance,retainedObservationIssue,manualNegativeProvenance,generation:()=>generation,guarded};
})();
