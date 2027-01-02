// Each family fixes the two legal balloon paths. An isolated path can carry a third.
const KISS_PAIRS=[
 {key:"pm", artery:"pm", paths:[["pm","pm"],["pm","dv"]]},
 {key:"tr", artery:"tr", paths:[["tr","pm"],["tr","ov"]]},
 {key:"pka", artery:"pka", paths:[["pka","zmzhv"],["pka","zbv"]]},
 {key:"ov", artery:"ov", paths:[["ov","ov"],["ov","vtk"]]}
];
const kissFamilyAvailable=p=>p.paths.every(([from,to])=>from===to||anatomyTransitionCompatible(from,to))&&
 (!KAGAnatomy.hasRecords()||p.artery!=="pka"||!leftDominance());
const kissPathName=([parent,target],local=false)=>{
 const main=parent==="tr"?(local?"стволе ЛКА":"ствол ЛКА"):BNm(parent);
 return parent===target?main:main+"–"+BNm(target);
};
function kissLocalFamily(k){
 return KISS_PAIRS.find(p=>p.artery===k)||KISS_PAIRS.find(p=>p.paths.some(x=>x[1]===k));
}
function syncAnomalyKissBap(e){
 const b=$(".kiss-toggle",e);if(!b)return;
 const local=kissLocalFamily(e.closest(".srow").dataset.k);
 const blocked=KAGAnatomy.hasRecords()&&local&&!kissFamilyAvailable(local)&&!e.classList.contains("kiss");
 b.disabled=!!blocked;
 b.title=blocked?ANATOMY_FORK_NOTICE:"Переключить БАП / киссинг-дилатацию";
}
function kissFamily(k){
 const available=KISS_PAIRS.filter(kissFamilyAvailable);
 return available.find(p=>p.artery===k)||available.find(p=>p.paths.some(x=>x[1]===k))||available[0]||KISS_PAIRS[0];
}
function kissHeader(k){
 const pair=kissFamily(k);
 const labels={pm:BNm("pm")+" / "+BNm("dv"),tr:"Ствол ЛКА",pka:"Дистальная "+BNm("pka"),ov:BNm("ov")+" / "+BNm("vtk")};
 const options=KISS_PAIRS.map(p=>`<option value="${p.key}"${p===pair?" selected":""}${kissFamilyAvailable(p)?"":" hidden disabled"}>${labels[p.key]}`).join("");
 return `<div class="kiss-controls">
 <select class="kiss-pair" aria-label="Бифуркация">${options}</select>
 <button class="sm kiss-swap" type="button" title="Поменять основную и боковую ветви">⇅</button>
 <label class="c swc bap-cut-label"><input type="checkbox" class="bap-cut" role="switch"><span class="swt">Режущий БК</span></label>
 <button class="kiss-toggle" type="button" role="switch" aria-checked="false" title="Переключить БАП / киссинг-дилатацию">Киссинг</button>
 </div>`;
}
function kissBody(){
 return `<div class="kiss-body"><div class="kiss-grid"><span></span><span>Положение БК</span><span>Треть</span><span>Диаметр</span><span>Давление</span>
 ${[1,2].map(n=>`<div class="kiss-row"><b>${n===1?"Основная":"Боковая"}</b><span class="kiss-path${n}"></span><select class="ks${n}" aria-label="Треть для БК ${n}"><option value="0">прокс. треть<option value="1">средняя треть<option value="2">дист. треть</select><label class="kiss-value"><input class="kb${n}" inputmode="decimal" aria-label="Диаметр БК ${n}"><span>мм</span></label><label class="kiss-value"><input class="kp${n} atm" inputmode="decimal" aria-label="Давление БК ${n}"><span>атм</span></label></div>`).join("")}</div></div>`;
}
function kissInfo(e){
 const s=$(".kiss-pair",e);
 if(!s)return null;
 const pair=KISS_PAIRS.find(x=>x.key===s.value)||KISS_PAIRS[0];
 const paths=e.dataset.kissSwap==="1"?pair.paths.slice().reverse():pair.paths;
 return {pair,paths};
}
function kissPaint(e){
 const info=kissInfo(e),active=KAGAnatomy.hasRecords();
 const sel=$(".kiss-pair",e);
 for(const o of sel.options)o.disabled=o.hidden=active&&!kissFamilyAvailable(KISS_PAIRS.find(p=>p.key===o.value));
 const {paths}=info;
 paths.forEach((path,i)=>{
  syncUiProp($(".kiss-path"+(i+1),e),"textContent",kissPathName(path));
  syncUiProp($(".ks"+(i+1),e),"disabled",path[0]!==path[1]);
 });
}
function kissPrepare(e){
 if($(".kiss-toggle",e))return;
 $("[data-del]",e).insertAdjacentHTML("beforebegin",kissHeader(e.closest(".srow").dataset.k));
 e.insertAdjacentHTML("beforeend",kissBody());
}
function KISSUI(e,enabled){
 kissPrepare(e);
 const was=e.classList.contains("kiss");
 syncAnomalyKissBap(e);
 if(enabled&&!was&&$(".kiss-toggle",e).disabled)return;
 if(enabled&&!e.dataset.kissReady){
  const k=e.closest(".srow").dataset.k,pr=kissFamily(k);
  if(KAGAnatomy.hasRecords())$(".kiss-pair",e).value=pr.key;
  if(pr.paths[0][1]!==k&&pr.paths[1][1]===k)e.dataset.kissSwap="1";
  const third=$$(".es",e).findIndex(x=>x.checked);
  if(third>=0)$(".ks1",e).value=String(third);
  e.dataset.kissReady="1";
 }
 if(enabled&&!was){
  {const rm=typeof PRESSURES!="undefined"&&PRESSURES.get?PRESSURES.get("preDiameter"):"",eb=$(".eb",e);
   /* 4.24: киссинг-БАП — диаметры из запомненного БК предилатации; БК, введённый в БАП вручную, сохраняется для основной */
   $(".kb1",e).value=rm&&!eb.dataset.u&&!eb.hasAttribute("data-pressure-manual")?rm:eb.value;
   if(rm&&!$(".kb2",e).value.trim())$(".kb2",e).value=rm}
  $(".kp1",e).value=$(".eq",e).value;
 }else if(!enabled&&was){
  $(".eb",e).value=$(".kb1",e).value;
  $(".eq",e).value=$(".kp1",e).value;
 }
 e.classList.toggle("kiss",enabled);
 $(".kiss-toggle",e).setAttribute("aria-checked",String(enabled));
 if(enabled)kissPaint(e);
}
document.addEventListener("click",event=>{
 const b=event.target.closest(".kiss-toggle,.kiss-swap");
 if(!b)return;
 const e=b.closest(".ent");
 if(b.matches(".kiss-toggle"))KISSUI(e,!e.classList.contains("kiss"));
 else{
  e.dataset.kissSwap=e.dataset.kissSwap==="1"?"0":"1";
  for(const key of ["kb","kp","ks"]){
   const a=$("."+key+"1",e),b=$("."+key+"2",e),old=a.value;
   a.value=b.value;b.value=old;
  }
  kissPaint(e);
 }
 upd();
});
document.addEventListener("change",event=>{
 if(!event.target.matches(".kiss-pair"))return;
 const e=event.target.closest(".ent");
 e.dataset.kissSwap="0";kissPaint(e);
});

// The ordinary and 16A panels have identical controls, but the latter has
// separate case-local fields. Stage 16B owns the clinical consumption.
function stentPostPanel(draft=false){
 const name=c=>draft?"bpst-"+c:c;
 return `<div class="eg g-post${draft?" bpost":""}"><span class="cap">Постдилатация<button class="pb2a" type="button" tabindex="-1" title="добавить второй баллон постдилатации">+</button></span><div class="in">${dc(name("nc"),"NC","checked")}<span class="u"><input class="${name("edb")}" placeholder="–" title="баллон постдилатации, мм"><i>мм</i></span><span class="u"><input class="${name("edp")} atm"${draft?' tabindex="-1"':""} value="12-14" title="давление постдилатации, атм"><i>атм</i></span><input type="checkbox" class="${draft?"bpst-on":"pb2on"}" hidden></div><div class="in pb2">${dc(name("nc2"),"NC","checked")}<span class="u"><input class="${name("edb2")}" placeholder="–" title="второй баллон постдилатации, мм"><i>мм</i></span><span class="u"><input class="${name("edp2")} atm"${draft?' tabindex="-1"':""} value="12-14" title="давление второго баллона, атм"><i>атм</i></span><button class="sm pb2x roadmap-cross" type="button" tabindex="-1" title="убрать второй баллон"></button></div></div>`;
}

function addSt(s,loc){if(!arteryAvailable(s.dataset.k))return;const d=document.createElement("div");d.className="ent";d.dataset.seq=++SEQ;
d.innerHTML=`<div class="eh"><span class="enum"></span><b class="ea"></b><span class="el_"></span><span class="es_"></span><div class="eg g-loc"><div class="in"><span class="seg3">${dc("eo2","устье",s.dataset.k=="tr"?"checked":"")}${dc("es","П")}<input type="checkbox" class="egb sm2" tabindex="-1" title="граница П/С">${dc("es","С")}<input type="checkbox" class="egb sm2" tabindex="-1" title="граница С/Д">${dc("es","Д")}</span>${dc("ebf","Provisional")}<select class="ebs" hidden tabindex="-1" title="к какой бифуркации относится стент"></select>${s.dataset.k.startsWith("g_")?dc("ean","анастомоз")+'<select class="esq" tabindex="-1" hidden title="участок секвенциального шунта"></select>':""}${s.dataset.k=="tr"?dc("tr1","переход","checked")+'<select class="trs" tabindex="-1" title="в какую ветвь переходит стент"><option value="pm">'+AN("pm")+'<option value="ov">'+AN("ov")+'</select><select class="trt" tabindex="-1" title="в какую треть ветви"><option value="0">П<option value="1">С<option value="2">Д</select>':""}${XB[s.dataset.k]?`${dc("etx","переход")}<select class="exb" tabindex="-1" hidden>${XB[s.dataset.k].map(k=>`<option value="${k}">${ag(k).n}`).join("")}</select><select class="ext" tabindex="-1" hidden title="в какую треть"><option value="0">П<option value="1">С<option value="2">Д</select>`:""}</div></div>
<div class="eg g-ord"><div class="in">${dc("ov","нахлёст",'role="switch" disabled data-overlap-neighbors=""')}<input class="eord" placeholder="№" title="порядок установки" style="width:40px"><input class="epo" hidden></div></div><span class="fl1"></span><button class="sm" data-del="1" tabindex="-1" title="удалить стент">✕</button></div>
<div class="er2"><div class="eg g-pre"><span class="cap"><span class="pretitle">Предилатация</span><button class="pre2a" type="button" aria-label="Добавить второй БК предилатации" title="Добавить второй БК предилатации">+</button><label class="preSupport" hidden title="При поддержке баллонного катетера"><input type="checkbox" class="wireSupport" aria-label="При поддержке баллонного катетера"><span aria-hidden="true">✓</span></label></span><div class="in"><input type="checkbox" class="pre2on" hidden><span class="u"><input class="eb" value="2,0" title="баллон предилатации, мм"><i>мм</i></span><span class="u"><input class="eq atm" value="12" title="давление предилатации, атм"><i>атм</i></span>${dc("bapz","в заключение")}</div><div class="in pre2"><span class="u"><input class="eb2" placeholder="–" title="второй баллон предилатации, мм"><i>мм</i></span><span class="u"><input class="eq2 atm" value="12" title="давление второго баллона предилатации, атм"><i>атм</i></span><button type="button" class="sm pre2x roadmap-cross" aria-label="Убрать второй БК предилатации" title="Убрать второй БК предилатации"></button></div></div>
<div class="eg g-st"><span class="cap">Стент</span><div class="in">${stentSelector()}<span class="u"><input class="ez" placeholder="3015" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><i>мм</i></span><span class="u"><input class="epp atm" value="12" title="давление имплантации, атм"><i>атм</i></span></div></div>
${stentPostPanel()}</div>`;$(".stl",s).append(d);if($(".bifb:not([data-bf-pick])",s)&&!$$(".stl .ebf",s).some(x=>x.checked))$(".ebf",d).checked=true;
if(loc){$$(".es,.egb",d).forEach(c=>c.checked=false);const q=c=>$(c,d);if(q(".eo2"))q(".eo2").checked=loc=="o"||s.dataset.k=="tr";if(q(".ean"))q(".ean").checked=loc=="a";
if(loc=="o"||loc=="0")$$(".es",d)[0].checked=true;else if(loc=="1"||loc=="2")$$(".es",d)[+loc].checked=true;else if(loc[0]=="b")$$(".egb",d)[+loc[1]].checked=true;d.dataset.m=1}
else{const o=R(row(s.dataset.k)),ls=LES(o),rs=$$(".ent",s);
if(rs.length==1)ls.forEach(i=>$$(".es",d)[i].checked=true);if(s.dataset.k.startsWith("g_")&&!isNaN(o.va)&&!ls.length)$(".ean",d).checked=true;
else if(ls.length>=2&&!rs.some(x=>x.dataset.m)){rs.forEach((x,n)=>{$$(".es,.egb",x).forEach(c=>c.checked=false);const g=ls[ls.length-1-n];if(g!=null)$$(".es",x)[g].checked=true})}}
if(s.dataset.k==="tr"&&KAGAnatomy.hasRecords()){
 const branches=lmWireTargets();
 if(branches.length)$(".trs",d).value=branches[0];
 else $(".tr1",d).checked=false;
}
PRESSURES.apply(d);BAL.forEach(c=>{const m=sysEnts(d).find(x=>x!==d&&!("cutPre" in x.dataset&&["eb","eq"].includes(c))&&legacyPostEligible(x,c)&&$("."+c,x).dataset.u);if(m)balloonCopy(d,c,m,kissSourceValue($("."+c,m)))});bifFill(blkOf(s.dataset.k))}

/* 3.8: «✎ изменить список…» в списке стентов; размер «3028» → «3,0 × 28» после ввода */
["pointerdown","focusin"].forEach(ev=>document.addEventListener(ev,e=>{const t=e.target;if(t&&t.matches&&t.matches("select.en")&&t.value!=="__ed")t.dataset.pv=t.value},true));
["input","change"].forEach(ev=>document.addEventListener(ev,e=>{const t=e.target;if(!(t&&t.matches&&t.matches("select.en"))||t.value!=="__ed")return;e.stopImmediatePropagation();if(ev=="input")return;t.value=t.dataset.pv||(t.options[0]||{}).value||"";{const b=t.closest(".ent,.bent,.wiz-model-line");const ed=b&&b.querySelector("[data-ed=stent]");if(ed)setTimeout(()=>ed.click(),0)}},true));
document.addEventListener("focusout",e=>{const t=e.target;if(t&&t.matches&&t.matches("input.bfv,input.fv,input.mv,input.fcv,input.phys-extra,input.phys-pbv,input.phys-pbd")&&window.frv){const v=t.value.trim(),n=frv(v);if(v&&n!==v){t.value=n;t.dispatchEvent(new Event("input",{bubbles:true}))}}},true);
// Dimensions and predilatation may look valid halfway through a shorthand
// edit (352 is already a legal size). Keep the previous committed source
// until focusout, even if another field causes a render while typing.
const kissSourceInputs=".srow .ent:not(.bap):not(.recan) input:is(.ez,.eb,.eb2,.eq,.eq2),"+
 ".srow .ent .bpost input:is(.bpst-edb,.bpst-edp,.bpst-edb2,.bpst-edp2),"+
 ".srow .bifb input:is(.bpb,.bpb2,.bpq,.bpq2),#bfch .dil13 input:is([name=bpb],[name=bpb2],[name=bpq],[name=bpq2])";
const kissSourceEdits=new WeakMap();
const kissSourceEditing=input=>kissSourceEdits.has(input);
const kissSourcePending=input=>!!kissSourceEdits.get(input)?.pending;
function kissSourceValue(input){
 const edit=kissSourceEdits.get(input);
 return edit?.pending?edit.value:(input?.value??"");
}
document.addEventListener("focusin",e=>{
 const t=e.target;if(t.matches?.(kissSourceInputs))kissSourceEdits.set(t,{value:t.value,pending:false});
},true);
document.addEventListener("input",e=>{
 const edit=kissSourceEdits.get(e.target);if(edit&&e.isTrusted)edit.pending=true;
},true);
/* 4.25: «25» → 2,5, «225» → 2,25, «3» → 3,0, «2.5» → 2,5. */
document.addEventListener("focusout",e=>{
 const t=e.target,edit=kissSourceEdits.get(t);if(!t.matches)return;
 let value=t.value;
 if(t.matches("input.ez")&&/^\d{3,5}$/.test(value.trim()))value=zs(value);
 else if(t.matches("input.eb,input.eb2,input.edb,input.edb2,input.bpst-edb,input.bpst-edb2,input.rdb,input.bpb,input.bpb2,input.k1,input.k2,input.ki1,input.ki2,input.pb,input.kb1,input.kb2,#bfch .dil13 input:is([name=bpb],[name=bpb2])")&&/^\d{1,3}$|^\d+\.\d+$/.test(value.trim()))value=d1(value);
 kissSourceEdits.delete(t);
 if(!edit?.pending&&t.value===value)return;
 t.value=value;
 if(edit?.pending){PRESSURES.edit(t,e);const w=t.closest?.(".bpost");if(w)touchBifPost(w,bpstFields.flat().find(c=>t.classList.contains("bpst-"+c)))}
 // The normal input path also propagates ordinary predilatation to its
 // recipients. Replay only the final value; take one normalized history step.
 t.dispatchEvent(new Event("input",{bubbles:true}));
 if(edit?.pending&&t.closest("main"))snap();
},true);
const BAL=["eb","eq","edb","edp"],sysEnts=en=>{const sy=ag(en.closest(".srow").dataset.k).sys;return $$(".srow").filter(r=>ag(r.dataset.k).sys==sy).flatMap(r=>$$(".ent:not(.bap)",r)).sort((a,b)=>a.dataset.seq-b.dataset.seq)};
relist();$("#qhp").innerHTML='<p class="kt-quicklead"><b>Например:</b> 80 в поле «С» напротив ПМЖВ → стеноз средней трети ПМЖВ 80%.</p>'+QHT(0);
const d1=s=>{s=String(s).trim().replace(".",",");return/^\d$/.test(s)?s+",0":/^\d{2}$/.test(s)?s[0]+","+s[1]:/^\d{3}$/.test(s)?s[0]+","+s.slice(1):s};
function legacyPostName(c){return c==="edb"||c==="edp"}
function retiredPostFields(e){return (e.dataset.bifPostRetiredFields||"").split(",").filter(Boolean)}
function legacyPostRetired(e,c){return retiredPostFields(e).includes(c)}
function setLegacyPostRetired(e,c,on){
 const fields=new Set(retiredPostFields(e));if(on)fields.add(c);else fields.delete(c);
 if(fields.size)e.dataset.bifPostRetiredFields=[...fields].sort().join(",");else delete e.dataset.bifPostRetiredFields;
 bpstFields.forEach((names,i)=>{const key="bifPostRetired"+(i+1);if(names.some(n=>fields.has(n)))e.dataset[key]="1";else delete e.dataset[key]});
}
function legacyPostEligible(e,c){return !legacyPostName(c)||legacyPostValueActive(e,c)&&(!legacyPostRetired(e,c)||!bifPostPanel(e)||bifPostPanel(e).hidden)}
function balloonCopy(entry,c,source,value){
 const f=$("."+c,entry);
 if(legacyPostName(c)&&!legacyPostValueActive(entry,c)){
  // Only an unowned old auto copy can reach here. A new donor edit
  // invalidates its dormant historical value, not the current route.
  retireLegacyPostField(entry,c,false,true);return;
 }
 f.value=value;
 if(legacyPostName(c)){f.dataset.postValueRoute=postValueRoute(entry);delete f.dataset.postValueDormant;delete f.dataset.postLegacyLocal;f.dataset.postLegacyFrom=source.dataset.seq;f.dataset.postLegacyDonorRoute=postValueRoute(source);setLegacyPostRetired(entry,c,false)}
}
function balloonRecipients(entry,field,write=false){
 if(entry.classList.contains("bap")||!BAL.includes(field))return [];
 const isPre=["eb","eq"].includes(field);
 if(isPre&&"cutPre" in entry.dataset||!legacyPostEligible(entry,field))return [];
 const all=sysEnts(entry),entries=all.filter(x=>(!isPre||!("cutPre" in x.dataset))&&legacyPostEligible(x,field)),selector="."+field;
 const leader=entries.find(x=>$(selector,x).dataset.u);
 if(leader&&leader!==entry)return [];
 const recipients=entries.filter(x=>x!==entry&&!$(selector,x).dataset.u&&(!legacyPostName(field)||!legacyPostOwned(x,field)));
 // For an auto-only historical dependent, a donor edit while it is
 // suspended must revoke the stale old value. Never do this to ownership.
 if(write&&legacyPostName(field))recipients.push(...all.filter(x=>x!==entry&&!legacyPostValueActive(x,field)&&!legacyPostOwned(x,field)&&$(selector,x).dataset.postLegacyFrom===entry.dataset.seq));
 return recipients;
}
// A standalone cutting balloon replaces the automatic ordinary predilatation
// only where the actual selected segments are fully covered in the same artery.
// Preserve the user's prior values for toggling off, changing location and Undo.
function cutPreSites(e){
 const a=new Set($$(".es",e).map((x,i)=>x.checked?i:-1).filter(i=>i>=0));
 $$(".egb",e).forEach((x,i)=>{if(x.checked){a.add(i);a.add(i+1)}});
 if(!a.size)a.add(0);
 if($(".eo2",e)?.checked)a.add("ost");
 if($(".ean",e)?.checked)a.add("an");
 return a;
}
// An explicit local edit (including the second ordinary balloon) is not
// the common default inherited from another card or from personalization.
function manualPre(e){
 return [".eb",".eq"].some(q=>$(q,e)?.dataset.u||$(q,e)?.hasAttribute("data-pressure-manual"))
  ||!!($(".pre2on",e)?.checked&&kissSourceValue($(".eb2",e)).trim());
}
function cutPreEntries(row){
 return $$(".ent.bap:not(.kiss):not(.recan)",row).filter(e=>$(".bap-cut",e)?.checked);
}
function cutCovers(c,e){
 const sites=cutPreSites(c);return [...cutPreSites(e)].every(i=>sites.has(i));
}
function pdCutTargets(pd){
 return pd.L.map(x=>x.el).filter(e=>e?.isConnected&&!e.classList.contains("bap")
  &&!($(".ebf",e)?.checked&&bfOfE(e))&&manualPre(e)&&$(".eb",e)?.value.trim()
  &&!cutPreEntries(e.closest(".srow")).some(c=>cutCovers(c,e)));
}
// The special insertion is an explicit clinical order, not a cosmetic
// move of an automatically placed pre-dilatation tile.
function pdCutLinked(pd){
 return pd.L.some(x=>{const e=x.el;if(!manualPre(e))return false;
  return cutPreEntries(e.closest(".srow")).some(c=>c.dataset.cutAfter===e.dataset.seq&&cutCovers(c,e));
 });
}
function syncCutPredilatation(){
 for(const row of $$(".srow")){
  const entries=$$(".ent",row);
  const cuts=cutPreEntries(row);
  for(const entry of entries){
   // A group-owned bifurcation BК is not a standalone stent field.
   const explicit=manualPre(entry);
   const covered=!entry.classList.contains("bap")&&!entry.classList.contains("recan")&&!($(".ebf",entry)?.checked&&bfOfE(entry))&&!explicit&&cuts.some(c=>cutCovers(c,entry));
   const was="cutPre" in entry.dataset;
   if(covered&&!was)entry.dataset.cutPre="1";
   if(!covered&&!was)continue;
   for(const name of ["eb","eq","eb2","eq2"]){
    const f=$("."+name,entry);
    if(!f)continue;
    if(covered){
     if(!was)f.dataset.cutPrevious=f.value;
     f.value="";f.readOnly=name==="eb2"||name==="eq2";
    }else{
     // If the physician writes into the empty card while a cutting balloon
     // exists, retain that edit, not the suppressed automatic value. A size
     // alone may reuse the prior default pressure; pressure alone must not
     // silently resurrect an automatic diameter.
     if(!explicit)f.value=f.dataset.cutPrevious??f.value;
     else if(name==="eq"&&!f.dataset.u&&!f.hasAttribute("data-pressure-manual")&&$(".eb",entry).value.trim())f.value=f.dataset.cutPrevious??f.value;
     delete f.dataset.cutPrevious;f.readOnly=false;
    }
   }
   const second=$(".pre2on",entry),plus=$(".pre2a",entry);
   if(covered){if(!was)entry.dataset.cutSecond=String(second.checked);second.checked=false;plus.disabled=true;plus.title="Режущий БК уже указан для этой трети";}
   else{second.checked=entry.dataset.cutSecond==="true";delete entry.dataset.cutSecond;delete entry.dataset.cutPre;plus.disabled=false;plus.title="Добавить второй БК предилатации";}
  }
 }
}
// Paint both ends of the same actual propagation rule, not just the
// card that happens to have opened a second balloon.
function syncBalloonScope(){
 const describe=e=>{const number=$(".enum",e)?.textContent.trim();return BNm(e.closest(".srow").dataset.k)+(number?" № "+number:"")};
 $$(".srow .ent").forEach(entry=>{
  const bap=entry.classList.contains("bap"),peers=bap?[]:sysEnts(entry);
  for(const [second,fields,localFields] of [
   [".pre2on",["eb","eq"],["eb2","eq2"]],
   [".pb2on",["edb","edp"],["edb2","edp2"]]
  ]){
   const pre=second===".pre2on",show=!bap&&(pre||peers.some(x=>$(second,x)?.checked));
   for(const name of [...fields,...localFields]){
    const input=$("."+name,entry);
    if(!input)continue;
    const wrapper=input.closest(".u"),first=fields.includes(name);
    const recipients=show&&first?balloonRecipients(entry,name):[];
    const leader=show&&first?peers.find(x=>!(pre&&"cutPre" in x.dataset)&&legacyPostEligible(x,name)&&$("."+name,x)?.dataset.u):null;
    const from=leader&&leader!==entry&&balloonRecipients(leader,name).includes(entry)?leader:null;
    const blocked=pre&&"cutPre" in entry.dataset;
    const shared=!blocked&&(recipients.length>0||!!from);
    const label=blocked?"Предилатация указана режущим БК; можно вручную добавить обычный БК":from?"Общий БК: автоматически из "+describe(from):recipients.length?"Общий БК: "+recipients.map(describe).join(", "):"Только этот стент";
    wrapper?.classList.toggle("balloon-shared",shared);
    if(blocked||show){input.setAttribute("aria-description",label);if(wrapper)wrapper.title=label}
    else{input.removeAttribute("aria-description");if(wrapper)wrapper.removeAttribute("title")}
   }
  }
 });
}
// Saved post fields are clinical only when the actual generator pass has
// consumed every active row and verified the current procedure.
const BIF_POST_NOTICE="Уточните параметры постдилатации и локализацию стентов перед копированием ЧКВ.";
const bpstFields=[["edb","edp","nc"],["edb2","edp2","nc2"]];
// A fresh replacement must not receive the old BK, but may receive a
// new explicit edit after its own creation. Revisions and barriers live
// on physical cards and are restored by native case Undo, not global storage.
function bifPostEpoch(){
 return Math.max(0,...$$(".srow .ent,.srow .bent").map(e=>Number(e.dataset.bifPostRev)||0),
  ...$$(".srow .ent[data-bif-post-fresh]").map(e=>Number(e.dataset.bifPostFresh)||0));
}
function notePostRevision(e){if(e)e.dataset.bifPostRev=String(bifPostEpoch()+1)}
function postDefault(i){return ["",PRESSURES.get(i?"post2":"post")||"12-14",true]}
function postLegacyPanel(e){return $(".g-post:not(.bpost)",e)}
function eraseLegacyPostProvenance(f){
 delete f.dataset.u;delete f.dataset.postLegacyFrom;delete f.dataset.postLegacyDonorRoute;delete f.dataset.postLegacyLocal;delete f.dataset.postValueRoute;delete f.dataset.postValueDormant;f.removeAttribute("data-pressure-manual");
}
// Retire only the component the clinician actually edited. The ordinary
// generator's BAL sharing is per-field: an NC toggle cannot retire
// anyone's old diameter or pressure. A changed/cleared diameter must
// never leak through the hidden legacy field; a revoked actual pressure
// copy is blank, not a fresh 12–14 default. Other components stay intact.
function retireLegacyPostField(e,c,dependents=true,cleared=false){
 const p=postLegacyPanel(e),f=p&&$("."+c,p);if(!f)return;
 if(dependents&&legacyPostName(c)&&(f.dataset.u||f.hasAttribute("data-pressure-manual"))){
  const sq=e.dataset.seq;
  for(const other of $$(".srow .ent:not(.bap) ."+c+"[data-post-legacy-from]")){
   if(other.dataset.postLegacyFrom!==sq||legacyPostOwned(other.closest(".ent"),c))continue;
   retireLegacyPostField(other.closest(".ent"),c,false,true);
  }
 }
 if(c==="edb"||c==="edb2"||cleared&&f.type!=="checkbox")f.value="";
 // A nonempty draft pressure and a draft NC choice are not rendered by
 // 16A. Retain the former hidden value, without provenance, instead of
 // rewriting any other old clinical field or teaching BAL a new source.
 eraseLegacyPostProvenance(f);
 setLegacyPostRetired(e,c,true);
}
function resetLegacyPostRow(e,i){
 const p=postLegacyPanel(e);if(!p)return;
 const defaults=postDefault(i);
 bpstFields[i].forEach((c,j)=>{
  const f=$("."+c,p);syncUiProp(f,j===2?"checked":"value",defaults[j]);
  eraseLegacyPostProvenance(f);setLegacyPostRetired(e,c,true);
 });
 if(i===1)$(".pb2on",p).checked=false;
}
function freshBifPost(e){
 e.dataset.bifPostFresh=String(bifPostEpoch());
 resetLegacyPostRow(e,0);resetLegacyPostRow(e,1);
}
function touchedPostFields(w){return (w.dataset.postTouched||"").split(",").filter(Boolean)}
function touchBifPost(w,c){
 const e=w.closest(".ent");if(!e)return;
 const i=bpstFields[1].includes(c)?1:0;
 const t=$(".bpst-"+c,w);if(!t||!bpstFields[i].includes(c))return;
 claimPostValue(t,postValueRoute(e));
 for(const n of bpstFields[i]){const f=$(".bpst-"+n,w);if(!f.dataset.postValueRoute)f.dataset.postValueRoute=postValueRoute(e)}
 w.dataset["postOwn"+(i+1)]="1";
 w.dataset.postTouched=[...new Set([...touchedPostFields(w),c])].sort().join(",");
 if(i===0){delete e.dataset.bifPostFresh;notePostRevision(e);confirmLegacyPostCompanions(e,c,w)}
 retireLegacyPostField(e,c,true,t.type!=="checkbox"&&!t.value.trim());
}
// A closed row still has per-component physical provenance. A route
// change suspends an old D, P or NC independently. Reopening must never
// discard a new current-route component merely because a different
// component is still bound to the old route (including dormant NC OFF
// whose current visible value is the ordinary NC ON default).
function bindSecondRoute(p,draft,key){
 for(const c of bpstFields[1]){const f=$("."+(draft?"bpst-":"")+c,p);if(!postFieldRoute(f))f.dataset.postValueRoute=key}
}
function reconcileSecondRoute(e,p,draft,key){
 const defaults=postDefault(1),discarded=new Set();
 for(const [j,c] of bpstFields[1].entries()){
  const f=$("."+(draft?"bpst-":"")+c,p),route=postFieldRoute(f);
  if(!route||route===key){syncPostField(f,key);continue}
  // Only this incompatible component is replaced with the ordinary
  // fresh default. An explicit current-route clear is also ownership;
  // it must not be changed into a default by a sibling's stale route.
  syncUiProp(f,j===2?"checked":"value",defaults[j]);eraseLegacyPostProvenance(f);
  if(!draft)setLegacyPostRetired(e,c,true);
  discarded.add(c);
 }
 if(draft&&discarded.size){
  const touched=touchedPostFields(p).filter(c=>!discarded.has(c));
  if(touched.length)p.dataset.postTouched=touched.join(",");else delete p.dataset.postTouched;
 }
}
function toggleLegacySecond(p,checked){
 const e=p.closest(".ent");if(!e)return;const key=postValueRoute(e);
 // The ordinary row resets incompatible values on explicit close/open,
 // but preserves the independently entered current-route components.
 reconcileSecondRoute(e,p,false,key);
 if(!checked)bindSecondRoute(p,false,key);
}
function toggleStageSecond(w,checked){
 const e=w.closest(".ent");if(!e)return;const key=postValueRoute(e);
 w.dataset.postOwn2="1";
 if(checked)reconcileSecondRoute(e,w,true,key);
 else{
  // Closing retains each component's own route until the next open.
  // The hidden legacy fallback is disabled, not the current draft.
  bindSecondRoute(w,true,key);resetLegacyPostRow(e,1);
 }
}
function noteLegacyPost(t){
 const e=t.closest(".ent"),p=t.closest(".g-post:not(.bpost)");
 if(!e||!p||p.hidden)return;
 const c=bpstFields.flat().find(n=>t.classList.contains(n));if(!c)return;
 if(bpstFields[0].includes(c)){delete e.dataset.bifPostFresh;notePostRevision(e)}
 setLegacyPostRetired(e,c,false);
 delete t.dataset.postLegacyFrom;delete t.dataset.postLegacyDonorRoute;delete t.dataset.postLegacyLocal;claimPostValue(t,postValueRoute(e));
 const i=bpstFields[1].includes(c)?1:0;for(const n of bpstFields[i]){const f=$("."+n,p);if(!f.dataset.postValueRoute)f.dataset.postValueRoute=postValueRoute(e)}
 if(bpstFields[0].includes(c))confirmLegacyPostCompanions(e,c);
}
function bifPostPanel(e){return $(".bpost",e)}
function bifPostGroup(e){
 if(!$(".ebf",e)?.checked)return null;
 const b=bfOfE(e);
 return b&&!b.hasAttribute("data-bf-create-draft")&&(!e.dataset.bfx||b.dataset.seq===e.dataset.bfx)?b:null;
}
function bifPostRoute(e,b){
 let k=e.closest(".srow").dataset.k;
 if(!wizardStentSize($(".ez",e).value)||unresolvedRcaTransition(e)||!arteryAvailable(k))return "";
 if(b){
  if(quickPendingMember(e)||!anatomyForkCompatible(b.dataset.src,$(".bm",b).value,$(".bs2",b).value))return "";
  const role=e.dataset.bfPickRole,roles=["main","side"].filter(r=>bfPickInfo(b,r,e,false).exact);
  if(role?!roles.includes(role):roles.length!==1)return "";
 }
 const transition=$(k==="tr"?".tr1":".etx",e)?.checked;
 if(transition){
  // A true crossing has two areas, but this field doesn't choose one.
  // The explicitly confirmed ostial T is a single-artery clinical implant.
  const g=b&&bfSideClin(b,e);
  if(g?.tech!=="T")return "";
  k=g.side;
 }
 const graft=k.startsWith("g_")?k.slice(2):RVG(k),section=$(".esq",e);
 return JSON.stringify([k,graft||"",section&&!section.hidden?section.value:""]);
}
// Identity is the physical route of the card, independent of temporary
// donor eligibility (which additionally requires a valid size and fork).
// A true crossing has its own identity but never a same-artery donor key.
function postValueRoute(e,b=bifPostGroup(e)){
 const key=bifPostRoute(e,b);if(key)return key;
 const k=e.closest(".srow").dataset.k,main=k==="tr",transition=$(main?".tr1":".etx",e)?.checked;
 const graft=k.startsWith("g_")?k.slice(2):RVG(k),section=$(".esq",e),segment=section&&!section.hidden?section.value:"";
 if(!transition&&arteryAvailable(k)&&!unresolvedRcaTransition(e))return JSON.stringify([k,graft||"",segment]);
 return JSON.stringify(["route",k,transition?($(main?".trs":".exb",e)?.value||""):"",graft||"",segment]);
}
function postFieldRoute(f){return f?.dataset.postValueRoute||f?.dataset.postLegacyLocal||""}
function postFieldActive(f,key){const route=postFieldRoute(f);return !route||route===key&&!f.hasAttribute("data-post-value-dormant")}
function legacyPostValueActive(e,c){const f=$("."+c,postLegacyPanel(e));return !postFieldRoute(f)||postFieldActive(f,postValueRoute(e))}
// Ownership belongs to the physical card, not to the current eligible
// route. A dormant affirmative copy cannot be erased by the old donor.
function legacyPostOwned(e,c){const f=$("."+c,postLegacyPanel(e));return !legacyPostRetired(e,c)&&!!(f?.dataset.u||f?.hasAttribute("data-pressure-manual")||f?.dataset.postLegacyLocal)}
function claimPostValue(f,key){delete f.dataset.postValueDormant;f.dataset.postValueRoute=key}
function syncPostField(f,key){
 if(!f)return;
 const route=postFieldRoute(f);if(!route)return;
 const dormant=f.hasAttribute("data-post-value-dormant"),isNC=f.type==="checkbox",prop=isNC?"checked":"value";
 if(route!==key){
  if(!dormant)f.dataset.postValueDormant=JSON.stringify(f[prop]);
  syncUiProp(f,prop,isNC?true:"");
 }else if(dormant){syncUiProp(f,prop,JSON.parse(f.dataset.postValueDormant));delete f.dataset.postValueDormant}
}
// A legacy automatically copied field is a dependent reference, not
// independent ownership. It may be revived only if the exact physical
// donor still exists and proves that same current field and route.
function legacyAutoDonor(e,c,f,live){
 const found=live.get(f.dataset.postLegacyFrom),source=found?.e;
 if(!source||source===e||ag(source.closest(".srow").dataset.k).sys!==ag(e.closest(".srow").dataset.k).sys)return null;
 const old=$("."+c,postLegacyPanel(source));
 if(!old||!old.dataset.u&&!old.hasAttribute("data-pressure-manual")||legacyPostRetired(source,c))return null;
 return {source,old,route:found.route};
}
function legacyRestoreRouteAvailable(source){
 const k=source.closest(".srow").dataset.k,main=k==="tr",transition=$(main?".tr1":".etx",source)?.checked;
 if(!arteryAvailable(k)||unresolvedRcaTransition(source)||!wizardStentSize(kissSourceValue($(".ez",source))))return false;
 const b=bifPostGroup(source);
 if(b&&(!anatomyForkCompatible(b.dataset.src,$(".bm",b).value,$(".bs2",b).value)||quickPendingMember(source)))return false;
 if(!transition)return true;
 const target=$(main?".trs":".exb",source)?.value;
 return !!target&&arteryAvailable(target)&&anatomyTransitionCompatible(k,target);
}
function syncLegacyAutoCopy(e,c,key,f,live){
 const donor=legacyAutoDonor(e,c,f,live),returning=postFieldRoute(f)===key;
 // A missing physical implant or a retired/manual ownership revocation
 // invalidates even a currently dormant dependent. Undo restores both
 // original cards and their snapshot, not an inferred replacement.
 if(!donor){retireLegacyPostField(e,c,false,true);return}
 const active=legacyPostEligible(donor.source,c),route=f.dataset.postLegacyDonorRoute;
 if(active){
  if(returning&&f.hasAttribute("data-post-value-dormant")&&!legacyRestoreRouteAvailable(donor.source)){retireLegacyPostField(e,c,false,true);return}
  const norm=c==="edb"?PRESSURES.normDia:PRESSURES.normalize;
  const value=f.hasAttribute("data-post-value-dormant")?JSON.parse(f.dataset.postValueDormant):f.value;
  const current=kissSourceValue(donor.old);
  const equal=value.trim()===""&&current.trim()===""||!!norm(value)&&norm(value)===norm(current);
  if(!route||route!==donor.route||!equal){retireLegacyPostField(e,c,false,true);return}
 }else if(returning){retireLegacyPostField(e,c,false,true);return}
 syncPostField(f,key);
}
function syncPostRoutes(cards){
 const live=new Map(cards.map(x=>[x.e.dataset.seq,x]));
 // Restore/suspend the owners first regardless of ribbon/DOM order, so
 // a receiver never tests a donor whose own pending restore is later.
 for(const {e,route,w} of cards){const p=postLegacyPanel(e);
  for(const c of bpstFields.flat()){
   const f=$("."+c,p);
   if(!legacyPostName(c)||!f.dataset.postLegacyFrom||legacyPostOwned(e,c))syncPostField(f,route);
   if(w)syncPostField($(".bpst-"+c,w),route);
  }
 }
 // Validate dependents before exposing their old raw values to sl0,
 // the draft importer or any export path, including a removed donor.
 for(const {e,route} of cards){for(const c of ["edb","edp"]){const f=$("."+c,postLegacyPanel(e));if(f.dataset.postLegacyFrom&&!legacyPostOwned(e,c))syncLegacyAutoCopy(e,c,route,f,live)}}
}
// A manually affirmed recipient is independent only where its earlier
// companion actually came from the same confirmed physical artery. Keep
// that affirmative proof locally, not as a new legacy basin-wide donor.
function legacyPostLocal(e,c,key){
 const f=$("."+c,postLegacyPanel(e)),local=f?.dataset.postLegacyLocal;
 if(!local||legacyPostRetired(e,c)||!legacyPostValueActive(e,c))return false;
 if(key===undefined)key=bifPostRoute(e,bifPostGroup(e));
 return !!key&&local===key;
}
function legacyPostDirect(e,c,key){
 const f=$("."+c,postLegacyPanel(e));
 return legacyPostValueActive(e,c)&&!legacyPostRetired(e,c)&&!!(f?.dataset.u||f?.hasAttribute("data-pressure-manual")||legacyPostLocal(e,c,key));
}
function legacyPostProof(e,c,key){
 if(legacyPostRetired(e,c)||!legacyPostValueActive(e,c))return false;
 if(legacyPostDirect(e,c,key))return true;
 const f=$("."+c,postLegacyPanel(e)),origin=f?.dataset.postLegacyFrom;
 const source=origin&&$(".srow:not(.hid) .ent:not(.bap):not(.recan)[data-seq=\""+origin+"\"]");
 if(!key||!source||f.dataset.postLegacyDonorRoute!==postValueRoute(source)||bifPostRoute(source,bifPostGroup(source))!==key||!legacyPostDirect(source,c,key))return false;
 const old=$("."+c,postLegacyPanel(source));
 const norm=c==="edb"?PRESSURES.normDia:PRESSURES.normalize,value=norm(f.value);
 return !!value&&value===norm(old.value);
}
function confirmLegacyPostCompanions(e,edited,w=null,key=bifPostRoute(e,bifPostGroup(e))){
 if(!key)return;
 const p=postLegacyPanel(e),norms={edb:PRESSURES.normDia,edp:PRESSURES.normalize};
 const current=c=>w?$(".bpst-"+c,w).value:$("."+c,p).value;
 // A clear or incomplete/invalid row is not confirmation of a companion.
 if(!norms.edb(current("edb"))||!norms.edp(current("edp")))return;
 for(const c of ["edb","edp"]){
  if(c===edited||legacyPostDirect(e,c,key))continue;
  const f=$("."+c,p);
  if(legacyPostProof(e,c,key)&&norms[c](f.value)===norms[c](current(c))){f.dataset.postLegacyLocal=key;f.dataset.postValueRoute=key}
 }
}
function bifPostTuple(e,i,draft,committed=false){
 const [d,p,n]=bpstFields[i],pre=draft?".bpst-":".";
 const read=c=>{const f=$(pre+c,e);return committed?kissSourceValue(f):f?.value??""};
 return [read(d),read(p),!!$(pre+n,e)?.checked];
}
function bifPostData(e){
 const w=bifPostPanel(e);
 if(!w||w.hidden||e.classList.contains("bent")||e.classList.contains("bap"))return null;
 return {first:bifPostTuple(w,0,true),second:$(".bpst-on",w).checked?bifPostTuple(w,1,true):null,
  inheritedFrom:w.dataset.postFrom||null};
}
function bifPostLegacySize(e,i){
 const p=postLegacyPanel(e);if(!p)return "";
 const d=bpstFields[i][0],old=i===1&&!$(".pb2on",p)?.checked||!legacyPostValueActive(e,d)?"":kissSourceValue($("."+d,p));
 const w=bifPostPanel(e);if(!w||w.hidden)return old;
 const draft=i===1&&!$(".bpst-on",w)?.checked?"":kissSourceValue($(".bpst-"+bpstFields[i][0],w));
 const a=PRESSURES.normDia(old),b=PRESSURES.normDia(draft);
 const oldTuple=bifPostTuple(p,i,false,true),draftTuple=bifPostTuple(w,i,true,true);
 const pressure=v=>PRESSURES.normalize(v)||String(v).trim();
 // 16A still does not generate new BK text. Retained old fallback
 // values are only eligible for its preview when the entire tuple
 // agrees with the visible, active stage row. Export is independently
 // blocked while any new diameter is nonempty.
 return a&&a===b&&pressure(oldTuple[1])===pressure(draftTuple[1])&&oldTuple[2]===draftTuple[2]?old:"";
}
function bifPostPending(){
 if(!on("stent"))return [];
 // This is an independent proof obligation from the live input surface,
 // including rows the model renderer may have rejected.
 return [...document.querySelectorAll("main .srow:not(.hid) .bpost:not([hidden])")].flatMap(w=>{
  const e=w.closest(".ent");
  const x=e&&bifPostData(e);
  return x&&(x.first[0].trim()||x.second?.[0].trim())?[[e.dataset.seq,x]]:[];
 });
}
function bifPostHistory(){
 const rows=$$(".srow .ent:not(.bap),.srow .bent");
 return JSON.stringify(rows.map(e=>{
  const w=bifPostPanel(e),p=postLegacyPanel(e);
  return [e.dataset.seq,e.dataset.bifPostFresh??null,e.dataset.bifPostRev||"",e.dataset.bifPostRetired1||"",e.dataset.bifPostRetired2||"",e.dataset.bifPostRetiredFields||"",
   w?.dataset.postTouched||"",w?.dataset.postOwn1||"",w?.dataset.postOwn2||"",w?.dataset.postFrom||"",...w?bpstFields.flat().map(n=>{const f=$(".bpst-"+n,w);return [f?.dataset.postValueRoute||"",f?.dataset.postValueDormant??null]}):[],
   ...p?bpstFields.flat().map(n=>{const f=$("."+n,p);return [f?.dataset.u||"",f?.dataset.postLegacyFrom||"",f?.dataset.postLegacyDonorRoute||"",f?.getAttribute("data-pressure-manual")??null,f?.dataset.postLegacyLocal||"",f?.dataset.postValueRoute||"",f?.dataset.postValueDormant??null]}):[]];
 }));
}
function syncBifPost(){
 if(!on("stent"))return;
 const ents=$$(".srow:not(.hid) .ent:not(.bap):not(.recan)");
 const cards=ents.map(e=>{const b=bifPostGroup(e);return {e,b,key:bifPostRoute(e,b),route:postValueRoute(e,b),w:bifPostPanel(e)}});syncPostRoutes(cards);
 const scopes=new Set(cards.filter(x=>x.b&&x.key).map(x=>x.key));
 const groups=new Map();
 for(const x of cards){
  const legacy=postLegacyPanel(x.e);
  const scope=!!x.key&&scopes.has(x.key);
  const show=!!x.b||scope||!!(x.w&&(x.w.dataset.postOwn1||x.w.dataset.postOwn2));
  if(!show&&!x.w)continue;
  if(!x.w){legacy.insertAdjacentHTML("afterend",stentPostPanel(true));x.w=bifPostPanel(x.e)}
  legacy.hidden=show;x.w.hidden=!show;
  if(!show){delete x.w.dataset.postFrom;continue}
  const w=x.w,explicit=c=>legacyPostDirect(x.e,c,x.key);
  const proved=c=>legacyPostProof(x.e,c,x.key);
  x.saved=[0,1].map(postDefault);
  // A previously ordinary implant may itself become the saved member.
  // Import a direct or provably same-artery prior legacy choice. A
  // manual pressure/NC on an old recipient is not proof of its diameter:
  // retain that diameter only if its recorded live physical source agrees.
  const fresh=x.e.hasAttribute("data-bif-post-fresh");
  x.legacyOwn=!fresh&&bpstFields[0].some(explicit);
  if(x.legacyOwn){
   if(!w.dataset.postOwn1)confirmLegacyPostCompanions(x.e,null,null,x.key);
   x.saved[0]=bifPostTuple(legacy,0,false);
   if(!proved("edb"))x.saved[0][0]="";
   if(!proved("edp"))x.saved[0][1]=legacyPostRetired(x.e,"edp")&&!x.saved[0][1].trim()?"":postDefault(0)[1];
  }
  const oldSecond=!fresh&&$(".pb2on",legacy).checked;
  if(oldSecond)x.saved[1]=bifPostTuple(legacy,1,false);
  x.own=!!w.dataset.postOwn1||x.legacyOwn;
  if(scope){
   if(!groups.has(x.key))groups.set(x.key,[]);
   groups.get(x.key).push(x);
  }
  if(!w.dataset.postOwn2)$(".bpst-on",w).checked=!!oldSecond;
 }
 const raw=(x,i)=>x.w.dataset["postOwn"+(i+1)]?bifPostTuple(x.w,i,true,true):x.saved[i];
 const write=(w,i,values)=>{
  bpstFields[i].forEach((f,j)=>{const a=$(".bpst-"+f,w);syncUiProp(a,j===2?"checked":"value",values[j])});
 };
 // A fresh recipient ignores choices committed before it was created.
 // It is not excluded from the group: an actual newer edit is eligible,
 // and its own explicit first-row edit removes the barrier entirely.
 const canReceive=(receiver,source)=>!receiver.e.hasAttribute("data-bif-post-fresh")||
   Number(source.e.dataset.bifPostRev||0)>Number(receiver.e.dataset.bifPostFresh);
 const validSource=r=>r.own&&PRESSURES.normDia(raw(r,0)[0]);
 const from=(x,items)=>items.slice().sort((a,b)=>a.e.dataset.seq-b.e.dataset.seq).find(r=>validSource(r)&&canReceive(x,r));
 for(const x of cards){
  const w=x.w;if(!w||w.hidden)continue;
  const peers=groups.get(x.key)||[],items=peers.includes(x)?peers:[];
  // A deliberately cleared new source may cease being eligible before
  // this loop reaches its former recipient. Revoke that recipient's old
  // diameter too, even if its pre-stage legacy fallback came from a
  // different old BAL source. Otherwise it would reappear on unlink.
  const prior=w.dataset.postFrom&&cards.find(r=>r.e.dataset.seq===w.dataset.postFrom);
  if(!x.own&&!legacyPostOwned(x.e,"edb")&&prior&&prior.key===x.key&&prior.w&&touchedPostFields(prior.w).includes("edb")&&!raw(prior,0)[0].trim()){
   const old=$(".edb",postLegacyPanel(x.e));
   if(!legacyPostRetired(x.e,"edb")||old.value.trim())retireLegacyPostField(x.e,"edb",false,true);
  }
  const leader=from(x,items),source=!x.own&&leader&&leader!==x?leader:null;
  if(source){
   const [d,p,nc]=raw(source,0);
   // Only the source components that were actually edited may retire
   // the receiver's stale matching legacy components. Untouched old
   // values, especially pressure and NC, retain their own provenance.
   for(const c of touchedPostFields(source.w).filter(n=>bpstFields[0].includes(n))){
    if(legacyPostOwned(x.e,c))continue;
    const clear=c==="edp"&&!p.trim();
    if(!legacyPostRetired(x.e,c)||clear&&$("."+c,postLegacyPanel(x.e)).value.trim())retireLegacyPostField(x.e,c,false,clear);
   }
   write(w,0,[PRESSURES.normDia(d),PRESSURES.normalize(p)||p,nc]);
   w.dataset.postFrom=source.e.dataset.seq;
  }else{
   if(!w.dataset.postOwn1)write(w,0,x.saved[0]);
   delete w.dataset.postFrom;
  }
  if(!w.dataset.postOwn2)write(w,1,x.saved[1]);
  const share=!!source||items.some(r=>{const target=from(r,items);return r!==x&&!r.own&&canReceive(r,x)&&(target===x||!target&&!leader)});
  const hint=source?"Общий БК: автоматически из той же артерии":share?"Общий БК: та же артерия":"Только этот стент";
  for(const name of bpstFields[0]){
   const f=$(".bpst-"+name,w),outer=f.closest(".u,.dc");
   outer.classList.toggle("balloon-shared",share);
   syncUiProp(outer,"title",hint);f.setAttribute("aria-description",hint);
  }
 }
 for(const w of $$(".bent .bpost,.recan .bpost,.bap .bpost")){
  const legacy=postLegacyPanel(w.closest(".ent,.bent"));
  legacy.hidden=false;w.remove();
 }
}
for(const ev of ["input","change"])document.addEventListener(ev,e=>{
 const t=e.target,w=t.closest?.(".bpost");
 if(e.isTrusted&&ev==="input"&&t.hasAttribute?.("data-post-value-dormant")&&(w||t.closest?.(".ent .g-post:not(.bpost)"))){
  const ent=t.closest(".ent");if(ent){claimPostValue(t,postValueRoute(ent));delete t.dataset.postLegacyLocal;delete t.dataset.postLegacyFrom;delete t.dataset.postLegacyDonorRoute}
 }
 if(w&&t.matches("input")&&!t.matches(".bpst-on")){
  const second=bpstFields[1].some(c=>t.classList.contains("bpst-"+c));
  w.dataset["postOwn"+(second?2:1)]="1";
  if(e.isTrusted&&t.type==="checkbox"&&ev==="change")touchBifPost(w,bpstFields.flat().find(c=>t.classList.contains("bpst-"+c)));
 }else if(e.isTrusted&&t.matches?.(".ent .g-post:not(.bpost) .nc,.ent .g-post:not(.bpost) .edb,.ent .g-post:not(.bpost) .edp,.ent .g-post:not(.bpost) .nc2,.ent .g-post:not(.bpost) .edb2,.ent .g-post:not(.bpost) .edp2")&&ev==="change"){
  if(t.matches(".nc"))t.dataset.u="1";
  noteLegacyPost(t);
 }
},true);
document.addEventListener("click",e=>{
 const t=e.target;if(t.matches?.(".bpost .u input")&&t.selectionStart===t.selectionEnd)t.select();
});

function wizardStentSize(value){
 const input=String(value??"").trim();
 if(!/^\d{3,5}$|^\d+[.,]?\d*\s*[xхXХ*×]\s*\d+$/.test(input))return "";
 const size=zs(input),parts=size.split(" × ");
 return parts.length===2&&parts.every(x=>Number(x.replace(",","."))>0)?size:"";
}
const zs=s=>{s=String(s).trim();const m=s.match(/^(\d+[.,]?\d*)\s*[xхXХ*×]\s*(\d+)$/);if(m)return d1(m[1])+" × "+m[2];s=s.replace(/\D/g,"");return s.length==3?s[0]+",0 × "+s.slice(1):s.length==4?s[0]+","+s[1]+" × "+s.slice(2):s.length==5?s[0]+","+s.slice(1,3)+" × "+s.slice(3):d1(s)};
const zo=s=>zs(s);
const num=s=>{const m=/^\s*(\d{1,2})\s*[-–]\s*(\d{1,3})\s*$/.exec(String(s));if(m){const a=+m[1],b=+m[2];return a<b?+(b+".00001"+String(a).padStart(2,"0")+"1"):b}return parseFloat(String(s).replace(",","."))},RNGF=t=>String(t).replace(/(\d+)\.00001(\d\d)1(?!\d)/g,(m,h,l)=>`${+l}-${h}`),rngE=vs=>{let lo=Infinity,hi=-Infinity;vs.forEach(v=>{const m=/\.00001(\d\d)1$/.exec(String(v)),h=Math.floor(v),l=m?+m[1]:v;if(l<lo)lo=l;if(h>hi)hi=h});return lo<hi?+(hi+".00001"+String(lo).padStart(2,"0")+"1"):hi},cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const j=a=>a.length>1?a.slice(0,-1).join(", ")+" и "+a[a.length-1]:a[0]||"",atm=p=>p?` давлением ${p} атм.`:".";
const frv=v=>{v=String(v).trim().replace(".",",");if(v=="1")return"1,00";if(/^0?\d{2}$/.test(v))return"0,"+v.slice(-2);if(/^[2-9]$/.test(v))return"0,"+v+"0";if(/^0,\d$/.test(v))return v+"0";if(/^,\d+$/.test(v))return"0"+v;return v};window.frv=frv;
const fr=(l,v,th)=>{const q=frv(v),n=num(q);return isNaN(n)?"":` (${l} ${q} – гемодинамически ${n>th?"незначимое":"значимое"} поражение)`};
const SA=[["проксимальную","среднюю","дистальную"],["проксимальный","средний","дистальный"]];
const SBK={pm:["dv","dv2","dv3"],ov:["vtk","vtk2","vtk3"]},SBL={get pm(){return[1,2,3].map(i=>AN("dv",i))},get ov(){return[1,2,3].map(i=>AN("vtk",i))}},SBM=k=>vis(SBK[k][1])||vis(SBK[k][2]),SBN=(k,o)=>{const n=SBL[k].filter((x,i)=>o.sb[i]);return n.length?n:[SBL[k][0]]};
function sbAuto(k){const ks=SBK[k].filter(vis),c=ks.filter(x=>!$(".dia",row(x)).checked);if(!c.length)return 0;const sc=x=>{const r=row(x),v=num($$(".v",r)[0].value);return $(".ost",r).checked&&!isNaN(v)?v:-1};let b=c[0];c.forEach(x=>{if(sc(x)>sc(b))b=x});return SBK[k].indexOf(b)}
function sp(ix,k,gr){const tr=k=="tr";if(gr&&ix.length>1)return"на границе "+j(ix.map(i=>(tr?N3:N1)[i]))+SEGW(k,ix,"р");
return"в "+j(ix.map(i=>(tr?N2:N1)[i]))+SEGW(k,ix,"п")}
function TSPL(e,A){const P=x=>x.tr1?[x.k,x.tb]:x.xt&&x.xb?[x.k,x.xb]:[x.k],p=P(e);return p.length>1&&A.some(x=>x!==e&&P(x).some(k=>p.includes(k))&&P(x).join()!=p.join())}
const XB={pm:["dv","dv2","dv3"],ov:["vtk","vtk2","vtk3","zbvo","zmo"],pka:["zbv","zmzhv"]},BNm=k=>k=="dv"&&(vis("dv2")||vis("dv3"))?AN("dv",1):k=="vtk"&&(vis("vtk2")||vis("vtk3"))?AN("vtk",1):k=="zbv"&&(vis("zbv2")||vis("zbv3"))?AN("zbv",1):ag(k).n,shB=k=>{const t=sh(k);return t.replace(/\(([^)]*)\)$/,(m,a)=>"("+BNm(k)+")").replace(new RegExp("^("+[AN("dv"),AN("vtk"),AN("zbv")].join("|")+")$"),BNm(k))};
const spS=(ix,k,gr)=>{const tr=k=="tr";if(gr&&ix.length>1)return sp(ix,k,gr);return"в "+ix.map(i=>(tr?N2:N1)[i]).join("-")+(tr?" сегменте":" трети")},spaS=(ix,k)=>{const tr=k=="tr";return ix.map(i=>SA[tr?1:0][i]).join("-")+(tr?" сегмент":" треть")};
let SF="L";const RK={tr:0,pm:1,ov:1,ima:1,dv:2,dv2:2,dv3:2,vtk:2,vtk2:2,vtk3:2,zbvo:2,zmo:2,pka:0,zbv:1,zbv2:1,zbv3:1,zmzhv:1},hscore=e=>{const k=e.k,G=k.startsWith("g_"),i=A.findIndex(q=>q.k==(G?k.slice(2):k));return(G?1e6:0)+i*1000+(G?e.sq||0:Math.min(...(e.ix&&e.ix.length?e.ix:[0]))*10)},oscore=e=>e.k.startsWith("g_")?5000+e.sq:(ag(e.k).sys==SF?0:1000)+(e.tr1?0:(RK[e.k]||0))*100+Math.min(...e.ix)*10+(["ov","vtk","vtk2","vtk3","zbvo","zmo","zmzhv"].includes(e.k)?1:0);
