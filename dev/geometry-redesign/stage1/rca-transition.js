/* Stage 1: a hidden diagnostic row and an ineligible RCA destination are distinct. */
const RCA_TRANSITION_NOTICE="ПКА: уточните переход стента. Выбранная ветвь недоступна при текущей анатомии.";
function rcaDestinationEligible(k){
 return XB.pka.includes(k)&&$("#dom").value!=="л"&&!!row(k)&&(vis(k)||OZ(k));
}
function unresolvedRcaTransition(e){
 return e?.closest(".srow")?.dataset.k==="pka"&&e.matches(".ent:not(.bap):not(.recan)")&&
  $(".etx",e)?.checked&&!rcaDestinationEligible($(".exb",e)?.value);
}
function unresolvedRcaCards(){
 return on("stent")?$$(".srow[data-k=pka]:not(.hid) .ent").filter(unresolvedRcaTransition):[];
}
function rcaExportPending(){
 return unresolvedRcaCards().length>0;
}
function rcaCopyBlocked(id,pending=rcaExportPending()){
 if(!pending)return false;
 return id==="o1"?on("st2"):/^o[2-6]$/.test(id);
}
function syncRcaTransition(e,toggle,branch,third){
 const eligible=[...branch.options].filter(o=>rcaDestinationEligible(o.value));
 const pending=unresolvedRcaTransition(e);
 for(const o of branch.options)syncUiProp(o,"hidden",!eligible.includes(o));
 syncUiProp(toggle,"disabled",!eligible.length);
 syncUiProp(toggle,"title",eligible.length?"":"Нет доступной ветви для перехода из ПКА");
 syncUiProp(branch,"disabled",!eligible.length);
 syncUiProp(third,"disabled",pending);
 let notice=$(".rca-route-notice",e);
 if(pending&&!notice){
  notice=document.createElement("div");
  notice.className="rca-route-notice";
  notice.setAttribute("role","status");
  notice.innerHTML='<span></span> <button class="sm" type="button" data-rca-route-clear>Снять переход</button>';
  e.append(notice);
 }
 if(notice){
  notice.hidden=!pending;
  const previous=branch.selectedOptions[0]?.textContent;
  $("span",notice).textContent=RCA_TRANSITION_NOTICE+(previous?" Выбрано: "+previous+".":"");
 }
}
document.addEventListener("click",event=>{
 const clear=event.target.closest?.("[data-rca-route-clear]");
 if(!clear)return;
 const e=clear.closest(".ent");
 if(!unresolvedRcaTransition(e))return;
 $(".etx",e).checked=false;
 upd();
});
