/* Local quick Provisional preference. No protocol text or device data is persisted. */
const QuickKissing=(()=>{
 const key="kag.quickKissing.v1";
 let memory={base:false,votes:[]},caseId=null,voted=false,volatile=false;
 const active=()=>!KAG_TOUR_DEMO&&!window._ETR;
 const read=()=>{
  if(volatile)return memory;
  try{
   const raw=localStorage.getItem(key);
   if(raw===null)return memory;
   const o=JSON.parse(raw);
   if(typeof o?.base==="boolean"&&Array.isArray(o.votes)&&o.votes.length<=2&&
      o.votes.every(v=>Array.isArray(v)&&v.length===2&&/^[a-f0-9]{32}$/.test(v[0])&&typeof v[1]==="boolean")&&
      new Set(o.votes.map(v=>v[0])).size===o.votes.length)return o;
  }catch(_){}
  return memory;
 };
 const result=({base,votes})=>votes.length===2&&votes[0][1]===votes[1][1]?votes[0][1]:base;
 const preferred=()=>active()&&result(read());
 const reset=()=>{caseId=null;voted=false};
 function capture(field,trusted){
  if(!trusted||field.id!=="o2"||field.dataset.d||!active()||!on("stent")||MISS.length||quickProvisionalSizeBlocked(field.id))return null;
  const groups=$$(".srow:not(.hid) .bifb[data-quick-provisional]").filter(b=>$(".bt",b).value==="prov"&&(!separateOstia()||!lmBifurcation(b)));
  if(!groups.length)return null;
  const implants=$$(".srow:not(.hid) .ent:not(.bap):not(.recan)");
  if(groups.some(b=>!implants.some(e=>$(".ebf",e)?.checked&&bfOfE(e)===b&&
      wizardStentSize(kissSourceValue($(".ez",e)))&&$(".en",e).value&&PRESSURES.normalize($(".epp",e).value))))return null;
  const enabled=$(".kk",groups[0]).checked;
  if(groups.some(b=>$(".kk",b).checked!==enabled||quickKissMissing(b).length))return null;
  if(!caseId){
   try{caseId=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,"0")).join("")}
   catch(_){return null}
  }
  return {id:caseId,rev:CASE_REV,enabled};
 }
 function confirm(sample){
  if(!sample||!active()||sample.id!==caseId||sample.rev!==CASE_REV||quickProvisionalSizeBlocked("o2"))return;
  const old=read(),votes=old.votes.map(v=>v.slice()),i=votes.findIndex(v=>v[0]===caseId);
  let base=old.base;
  if(i>=0)votes[i][1]=sample.enabled;
  else{
   // A concurrent tab may have aged this case out. A recopy is still not a new vote.
   if(voted)return;
   if(votes.length===2){base=result(old);votes.shift()}
   votes.push([caseId,sample.enabled]);
  }
  voted=true;memory={base,votes};
  try{localStorage.setItem(key,JSON.stringify(memory))}catch(_){volatile=true}
 }
 return {preferred,reset,capture,confirm};
})();
function quickKissMissing(b){
 if(!$(".kk",b).checked)return [];
 return KFINAL.map((f,i)=>[$("."+f,b),i%2?PRESSURES.normalize:PRESSURES.normDia])
  .filter(([input,normal])=>!normal(input.value)).map(([input])=>input);
}
function quickKissPending(b){
 return quickProvisionalGroup(b)&&quickKissMissing(b).length>0;
}
function quickKissCopyBlocked(id){
 if(!on("stent")||!(id==="o1"?on("st2"):/^o[2-6]$/.test(id)))return false;
 return $$(".srow:not(.hid) .bifb[data-quick-provisional]").some(b=>
  (!separateOstia()||!lmBifurcation(b))&&quickKissPending(b));
}
const QUICK_KISS_NOTICE="Укажите диаметры и давление для киссинга или выключите его.";

// Saved quick Provisional may exist before its physical implant has a valid
// size. Keep the card editable, but never narrate/export it as completed.
function quickProvisionalGroup(b){
 return b?.dataset.quickProvisional==="1"&&$(".bt",b).value==="prov";
}
function quickMemberGroup(e){
 if(!e?.dataset.bfx||!$(".ebf",e)?.checked||e.classList.contains("bap"))return null;
 const b=bfOfE(e);
 return b?.dataset.seq===e.dataset.bfx&&quickProvisionalGroup(b)?b:null;
}
function quickDraftMember(e){
 return !!quickMemberGroup(e)&&!wizardStentSize(kissSourceValue($(".ez",e)));
}
function quickProvisionalMembers(b){
 return $$(".srow:not(.hid) .ent").filter(e=>e.dataset.bfx===b.dataset.seq&&quickMemberGroup(e)===b);
}
function quickProvisionalIncomplete(b){
 return quickProvisionalGroup(b)&&quickProvisionalMembers(b).some(quickDraftMember);
}
function quickProvisionalSizeBlocked(id){
 if(!on("stent")||!(id==="o1"?on("st2"):/^o[2-6]$/.test(id)))return false;
 return $$(".srow:not(.hid) .bifb[data-quick-provisional]").some(b=>
  (!separateOstia()||!lmBifurcation(b))&&quickProvisionalMembers(b).some(e=>{const f=$(".ez",e);return kissSourcePending(f)||!wizardStentSize(kissSourceValue(f))}));
}
function quickProvisionalRouteInvalid(b){
 if(!quickProvisionalGroup(b))return false;
 const main=$(".bm",b).value,side=$(".bs2",b).value,source=b.dataset.src;
 const has=k=>!!k&&arteryAvailable(k)&&(source==="pka"?rcaDestinationEligible(k):vis(k)||ohid(k));
 return !anatomyForkCompatible(source,main,side)||!has(TRM(main)?TRK(main):main)||!has(side);
}
function quickPendingMember(e){
 return quickDraftMember(e)||!!e?.dataset.bfx&&$(".ebf",e)?.checked&&
  bfOfE(e)?.dataset.seq===e.dataset.bfx&&quickProvisionalRouteInvalid(bfOfE(e));
}
function quickProvisionalRouteBlocked(id){
 if(!on("stent")||!(id==="o1"?on("st2"):/^o[2-6]$/.test(id)))return false;
 return $$(".srow:not(.hid) .bifb[data-quick-provisional]").some(quickProvisionalRouteInvalid);
}
function quickProvisionalCopyBlocked(id){return quickProvisionalRouteBlocked(id)||quickProvisionalSizeBlocked(id)||quickKissCopyBlocked(id)}
const QUICK_ROUTE_NOTICE="Ветвь Provisional недоступна. Уточните бифуркацию через «Изменить» или снимите Provisional.";
const QUICK_SIZE_NOTICE="Укажите размер стента бифуркации или снимите Provisional.";
