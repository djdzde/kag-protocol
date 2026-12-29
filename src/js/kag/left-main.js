function separateOstia(){return !!$(".lm-separate")?.checked}
function arteryAvailable(k){return k!=="tr"&&k!=="ima"||!separateOstia()&&!row("tr")?.querySelector(".anomaly-lm-notice")}
function lmRoute(k){return k==="tr"||TB(k)==="tr"}
function lmBifurcation(b){
 return b.dataset.src==="tr"||lmRoute($(".bm",b).value)||$(".bs2",b).value==="tr";
}

// Only the existing artery Details toggle exposes the anatomical options.
function syncLeftMainMenu(r=row("tr"),repairDetails=false){
 const anatomy=$(".lm-anatomy",r),open=r.classList.contains("open");
 anatomy.hidden=!open;
 if(repairDetails){
  const details=$(".det",r);
  details.classList.toggle("e0",![...details.children].some(c=>!c.hidden&&!c.matches('input[type="hidden"]')&&getComputedStyle(c).display!=="none"));
  $(".mo",r).setAttribute("aria-expanded",String(open));
 }
}
function syncLeftMain(){
 const disabled=separateOstia(),r=row("tr");
 // The 03.1 model rejects detaching both branches if a stem finding exists.
 // Protect the reverse UI order too: no new finding can be entered into an
 // unresolved stem (or its unresolved intermediate branch). Never erase data.
 const unresolved=KAGAnatomy.hasRecords()&&KAGAnatomy.live().arteries?.tr?.status==="unresolved";
 row("ima").hidden=disabled||unresolved;
 const add=$("[data-add=ima]");if(add)add.hidden=disabled||unresolved;
 r.classList.toggle("lm-unavailable",disabled||unresolved);
 for(const child of $(".h",r).children)child.toggleAttribute("inert",unresolved||disabled&&!child.matches(".mo"));
 for(const child of $(".det",r).children)child.toggleAttribute("inert",unresolved||disabled&&!child.matches(".lm-anatomy"));
 let notice=$(".anomaly-lm-notice",r);
 if(unresolved&&!notice){
  notice=document.createElement("p");notice.className="anomaly-lm-notice";notice.setAttribute("role","status");
  notice.textContent="Ствол ЛКА не определён. Уточните отхождение ветвей в разделе «Аномалии коронарных артерий».";
  r.append(notice);
 }else if(!unresolved&&notice)notice.remove();
 syncLeftMainMenu(r);
}

document.addEventListener("change",e=>{
 const flag=e.target;
 if(!flag.matches(".lm-short,.lm-separate"))return;
 e.stopImmediatePropagation();
 const r=row("tr");
 // The default path is unchanged. An internal 03.1 case must not be made
 // inconsistent by applying a mutually exclusive legacy toggle.
 if(KAGAnatomy.hasRecords()){
  const isSeparate=flag.matches(".lm-separate");
  const previous=isSeparate?!flag.checked:separateOstia(),next=isSeparate?flag.checked:flag.checked?false:previous;
  if(previous!==next&&!KAGAnatomy.checkSeparate(next,previous).ok){flag.checked=!flag.checked;return}
 }
 if(flag.matches(".lm-short")){
  if(flag.checked)$(".lm-separate",r).checked=false;
 }else if(flag.checked){
  const bifurcations=$$(".bifb").filter(lmBifurcation);
  const dependent=$$(".ent .ebf:checked").map(input=>input.closest(".ent")).filter(implant=>bifurcations.includes(bfOfE(implant)));
  const records=$$(".srow:is([data-k=tr],[data-k=ima]) :is(.ent,.bent,.dxc,.gzc),#ivd .ivk:is([data-k=tr],[data-k=ima]),#evts .evt:has(.evk)").filter(node=>
   !node.matches(".evt")||["tr","ima"].includes($(".evk",node).value));
  const findings=$$("input:not(.lm-short,.lm-separate,.sost,.str,.dzc,.tsg,.atp,.etp,.ezc)",r).some(input=>
   input.type==="checkbox"?input.checked&&!input.defaultChecked:input.value!==input.defaultValue&&input.value.trim()!=="");
  const intermediate=row("ima"),hasIntermediate=!intermediate.classList.contains("hid");
  const intermediateNotice=hasIntermediate?" Промежуточная ветвь с неуказанным устьем также будет удалена.":"";
  if((findings||records.length||bifurcations.length||hasIntermediate)&&!window.confirm(
   "Раздельные устья исключают ствол ЛКА. Удалить находки, измерения, вмешательства и связанные бифуркации ствола? Одно действие «Отменить» восстановит данные."+intermediateNotice)){
   flag.checked=false;
   return;
  }
  for(const implant of dependent)bfPickClear(implant);
  for(const node of [...records,...bifurcations])node.remove();
  for(const k of (r.dataset.hk||"").split(",").filter(Boolean))row(k)?.classList.remove("hid");
  delete r.dataset.hk;
  for(const k of ["pm","ov"])row(k).classList.remove("hid");
  $("#ivsplit").value=JSON.stringify(IVCLUSTERS().map(group=>group.filter(k=>k!=="tr"&&k!=="ima")).filter(group=>group.length));
  r.innerHTML=rowHTML(ag("tr"),false);
  $(".sost",r).checked=$(".str",r).checked=true;
  $(".gsrc",r).value="pm";
  if(hasIntermediate){intermediate.innerHTML=rowHTML(ag("ima"),false);intermediate.classList.remove("open");intermediate.classList.add("hid")}
  $(".lm-separate",r).checked=true;
  relist();
  syncLeftMainMenu(r,true);
  $(".lm-separate",r).focus();
 }
 if(KAGAnatomy.hasRecords())KAGAnatomy.pruneCatheterized();
 upd();
},true);

const LEFT_OSTIA={LP:"pm",LC:"ov"};
const isLeftOstium=key=>Object.hasOwn(LEFT_OSTIA,key);
const anomalyProcedureKey=k=>typeof k==="string"&&k.startsWith("A:");
const legacyProcedureName=key=>isLeftOstium(key)?AN(LEFT_OSTIA[key]):tgn(key);
function procedureSystem(k){
 const system=ag(k)?.sys;
 if(KAGAnatomy.hasRecords()&&system&&!system.startsWith("G")){
  const a=KAGAnatomy.live().arteries?.[k];
  // The target basin remains the anatomical basin; the root only partitions
  // procedure groups. Physical catheter identity is resolved separately.
  return "A:"+system+":"+(a?.root||k);
 }
 if(!separateOstia()||system!=="L")return system;
 const origin=PAR[k]||k;
 return origin==="pm"?"LP":origin==="ov"?"LC":"L";
}
// An access created while anatomy is anomalous needs explicit ostium identity.
const UNRESOLVED_ACTUAL_OSTIUM="__actual_ostium_unselected";
const recordedActualAccess=event=>event?.dataset.t==="ac"&&event.dataset.actualOstium==="1";
function accessOstium(key){
 if(key===UNRESOLVED_ACTUAL_OSTIUM)return "";
 if(KAGAnatomy.hasRecords())return KAGAnatomy.accessKey(key,KAGAnatomy.live());
 if(key?.startsWith("O:")){
  const native=KAGAnatomy.ostia().find(o=>o.key===key)?.arteries[0];
  return {tr:"L",pka:"R",pm:"LP",ov:"LC"}[native]||"";
 }
 if(separateOstia())return key||"L";
 return isLeftOstium(key)?"L":key||"L";
}
function procedureEntry(key){
 if(!KAGAnatomy.hasRecords())return key||"";
 if(!key||key.startsWith("G"))return key||"";
 const graph=KAGAnatomy.live();
 if(anomalyProcedureKey(key))return KAGAnatomy.ostiumKey(graph.arteries?.[key.split(":")[2]]?.ostium);
 return KAGAnatomy.accessKey(key,graph);
}
function procedureSystemName(key){
 if(anomalyProcedureKey(key))return kagOstiumName(key.split(":")[2]);
 if(key?.startsWith("O:")){
  const o=KAGAnatomy.ostia().find(x=>x.key===key);
  return o?kagOstiumNames(o):"";
 }
 return legacyProcedureName(key);
}
function procedurePlacement(key){
 const entry=procedureEntry(key);
 if(KAGAnatomy.hasRecords()&&!entry)return "";
 if(entry.startsWith("O:")){
  const o=KAGAnatomy.ostia().find(x=>x.key===entry);
  return o?kagOstiumPlacement(o):"";
 }
 return "в устье "+legacyProcedureName(key);
}
function lmWireTargets(){return ["pm","ov"].filter(k=>!KAGAnatomy.hasRecords()||KAGAnatomy.live().arteries?.[k]?.parent==="tr")}
function anomalyCollateralTarget(key){
 const entry=procedureEntry(key);
 if(!entry)return null;
 const matches=$$("#arts .row").filter(r=>{
  if(r.hidden||r.classList.contains("hid")||!R(r).occ)return false;
  const k=r.dataset.k,g=RVG(k),route=g?"G"+g:procedureSystem(k),target=procedureEntry(route);
  return !!target&&entry!==target;
 });
 return matches.length===1?matches[0]:null;
}
function unresolvedAccessOstium(event){
 if(event?.dataset.t!=="ac")return false;
 const raw=$(".ado",event).value,k=accessOstium(raw);
 if(raw===UNRESOLVED_ACTUAL_OSTIUM||recordedActualAccess(event)&&!k)return true;
 return KAGAnatomy.hasRecords()?!k:separateOstia()&&k==="L";
}
const OSTIUM_NOTICE="Выберите устье ПМЖВ или ОВ в событии доступа ЧКВ";
const ANOMALY_ACCESS_NOTICE="Укажите фактически катетеризированное устье в событии доступа ЧКВ.";
const pendingActualOstium=()=>on("stent")&&$$("#evts .evt[data-t=ac]").some(e=>(recordedActualAccess(e)||$(".ado",e).value===UNRESOLVED_ACTUAL_OSTIUM)&&unresolvedAccessOstium(e));
const unresolvedActualAccessCopyBlocked=id=>id==="o2"&&pendingActualOstium();
const accessOstiumNotice=event=>KAGAnatomy.hasRecords()||recordedActualAccess(event)||pendingActualOstium()?ANOMALY_ACCESS_NOTICE:OSTIUM_NOTICE;
