(()=>{let pop=null,sel=null,inp=null,lst=null,ix=0,its=[];const esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const close=()=>{if(pop){pop.remove();pop=null}sel=null;removeEventListener("scroll",onScr,true)},onScr=e=>{if(pop&&!pop.contains(e.target)){if(sel?.isConnected&&sel.getClientRects().length)position();else close()}};
const opts=()=>[...sel.options].filter(o=>!o.hidden&&(!o.disabled||o.title)&&o.value!=="");
const render=()=>{const f=inp.value.trim().toLowerCase(),cur=sel.selectedOptions[0]?sel.selectedOptions[0].textContent:"",all=opts();its=f&&inp.value!==cur?all.filter(o=>o.textContent.toLowerCase().includes(f)).sort((a,b)=>(b.textContent.toLowerCase().startsWith(f)?1:0)-(a.textContent.toLowerCase().startsWith(f)?1:0)):all;if(ix>=its.length||ix<0||its[ix]?.disabled)ix=its.findIndex(o=>!o.disabled);
lst.innerHTML=its.length?its.map((o,i)=>`<div class="ari${i==ix?" on":""}${o.value===sel.value?" cur":""}${o.disabled?" dis":""}" data-i="${i}"${o.disabled?' aria-disabled="true"':""}${o.title?' title="'+esc(o.title)+'"':""}>${esc(o.textContent)}</div>`).join(""):'<div class="arn">нет такой артерии</div>';const a=lst.querySelector(".ari.on");if(a){const r=a.getBoundingClientRect(),l=lst.getBoundingClientRect();if(r.top<l.top)lst.scrollTop+=r.top-l.top;else if(r.bottom>l.bottom)lst.scrollTop+=r.bottom-l.bottom}};
const pick=o=>{const e=sel;if(!o||o.disabled||!e)return;close();if(e.value!==o.value){e.value=o.value;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))}try{e.focus()}catch(_){ERR(_)}};
const position=()=>{const r=sel.getBoundingClientRect();
pop.style.minWidth=Math.max(150,r.width)+"px";
pop.style.left=Math.max(8,Math.min(r.left,innerWidth-pop.offsetWidth-8))+"px";
const below=innerHeight-r.bottom-12,above=r.top-12;
lst.style.maxHeight=Math.max(30,Math.min(220,Math.max(below,above)-44,Math.max(220,innerHeight*.34)-44))+"px";
pop.style.top=(pop.offsetHeight<=below||below>=above?r.bottom+4:Math.max(8,r.top-pop.offsetHeight-4))+"px";
};
const open=t=>{close();sel=t;pop=document.createElement("div");pop.id="arpop";pop.innerHTML='<input class="arq" aria-label="Поиск артерии" autocomplete="off" spellcheck="false" placeholder="артерия…"><div class="arl"></div>';document.body.append(pop);inp=pop.querySelector(".arq");lst=pop.querySelector(".arl");
inp.value=t.selectedOptions[0]?t.selectedOptions[0].textContent:"";ix=Math.max(0,opts().findIndex(o=>o.value===t.value));position();render();position();inp.focus({preventScroll:true});inp.select();addEventListener("scroll",onScr,true);
inp.addEventListener("input",()=>{ix=0;render()});inp.addEventListener("keydown",e=>{if(e.key=="ArrowDown"||e.key=="ArrowUp"){e.preventDefault();const step=e.key=="ArrowDown"?1:-1;for(let i=ix+step;i>=0&&i<its.length;i+=step){if(!its[i].disabled){ix=i;break}}render()}else if(e.key=="Enter"||e.key=="Tab"){if(its[ix]){e.preventDefault();pick(its[ix])}else close()}else if(e.key=="Escape"){e.preventDefault();const s_=sel;close();if(s_)s_.focus()}});
lst.addEventListener("mousedown",e=>{e.preventDefault();const d=e.target.closest(".ari");if(d)pick(its[+d.dataset.i])})};
document.addEventListener("mousedown",e=>{const t=e.target;if(pop&&pop.contains(t))return;if(t&&t.matches&&t.matches(ARTSEL)&&!t.closest('.bifb')&&e.button===0&&!t.disabled&&[...t.options].filter(o=>!o.hidden&&!o.disabled&&o.value!=="").length!=2){e.preventDefault();if(sel===t){close();return}open(t);return}if(pop)close()},true);
document.addEventListener("keydown",e=>{const t=e.target;if(!pop&&t&&t.matches&&t.matches(ARTSEL)&&(e.key=="Enter"||e.key==" "||e.key=="F2")){e.preventDefault();open(t)}},true)})();
document.addEventListener("mousedown",e=>{const t=e.target;if(!t||t.tagName!="SELECT"||e.button!==0||t.disabled||t.multiple||t.closest(".bifb,#kag-anomaly-editor")||t.matches("select[data-access-context],select[data-ls=stent]"))return;{const oa=[...t.options].filter(o=>!o.hidden),ot=oa.length==2&&oa.find(o=>o.index!==t.selectedIndex);if(ot&&ot.disabled&&!t.matches("[data-pzf]")){/* 4.24: второй вариант серый — не переключать, показать почему */e.preventDefault();t.focus();if(ot.title)try{$$(".oktoast.optdis").forEach(x=>x.remove());const m=document.createElement("div");m.className="oktoast optdis";m.textContent=ot.title;document.body.append(m);setTimeout(()=>m.remove(),3500)}catch(_){ERR(_)}return}}const op=[...t.options].filter(o=>!o.hidden&&!o.disabled);if(op.length!=2||t.matches("[data-pzf]"))return;e.preventDefault();t.focus();const nx=op.find(o=>o.value!==t.value||o.index!==t.selectedIndex)||op[0];t.selectedIndex=nx.index;t.dispatchEvent(new Event("input",{bubbles:true}));t.dispatchEvent(new Event("change",{bubbles:true}))},true);
document.addEventListener("focusout",e=>{const t=e.target;if(t.matches&&t.matches(".sg .v")&&/^\d{3,}$/.test(t.value.trim())){t.value=t.value.trim().slice(0,2);t.dispatchEvent(new Event("input",{bubbles:true}))}},true);
document.addEventListener("click",event=>{
 const button=event.target.closest?.("[data-dia-field]");
 if(!button)return;
 const field=$("."+button.dataset.diaField,button.closest(".diad"));
 if(field&&field.value!==button.dataset.diaValue)setV(field,button.dataset.diaValue);
});
function openGraftTargets(){
 if($("#graft-targets"))return;
 const dialog=document.createElement("dialog"),selected=new Set();
 dialog.id="graft-targets";dialog.className="kag-dialog";
 dialog.setAttribute("aria-labelledby","graft-targets-title");
 const rightLabel=LS.pz?.lvga?"Правая ВГА":"пМКШ",leftLabel=LS.pz?.lvga?"ЛВГА":"МКШ";
 let leftMammary=true;
 const oldRight=gRightTarget();
 dialog.innerHTML='<form method="dialog"><h3 id="graft-targets-title">К какой артерии</h3><input type="search" aria-label="Поиск артерии" placeholder="Поиск" autofocus><p role="status"></p><div class="graft-target-list"></div><label class="c swc graft-right-toggle"><input type="checkbox" role="switch" id="graft-right-toggle"><span class="swt"></span></label><div class="graft-right-field" hidden><span class="l">Одна артерия для правого шунта</span><div class="graft-right-options" role="group" aria-label="Артерия для правого шунта"></div></div><p class="graft-dialog-actions"><button class="sm" value="cancel">Отмена</button> <button class="sm" value="apply" title="Добавить выбранные шунты" aria-label="Добавить выбранные шунты"><span class="graft-apply-label">ОК</span></button></p></form>';
 const form=$("form",dialog),search=$("input[type=search]",form),status=$("[role=status]",form),list=$(".graft-target-list",form),right=$("#graft-right-toggle",form),field=$(".graft-right-field",form),rightList=$(".graft-right-options",form),apply=$("button[value=apply]",form);
 $(".graft-right-toggle .swt",form).textContent=rightLabel;
 right.disabled=!!oldRight;
 if(oldRight){right.closest("label").title="Правый маммарный шунт уже добавлен к "+BNm(oldRight);right.closest("label").classList.add("disabled")}
 const available=A.filter(a=>a.k!=="tr"&&!row(a.k)?.querySelector(".cabg")?.checked);
 let rightKey="";
 const count=()=>{const left=selected.has("pm")&&leftMammary;status.textContent="Выбрано АКШ: "+(selected.size-(left?1:0))+(left?"; "+leftLabel+" к "+BNm("pm"):"")+(right.checked?(rightKey?"; "+rightLabel+" к "+BNm(rightKey):"; выберите одну артерию для правого шунта"):"");apply.disabled=(!selected.size&&!rightKey)||(right.checked&&!rightKey)};
 function drawRight(){
  field.hidden=!right.checked;
  rightList.replaceChildren();
  if(!right.checked)return;
  for(const artery of available){
   const b=document.createElement("button");b.type="button";b.className="sm graft-right-option";b.dataset.graftRightChoice=artery.k;b.textContent=BNm(artery.k);
   b.setAttribute("aria-pressed",String(rightKey===artery.k));b.title="Правый маммарный шунт к "+BNm(artery.k);b.setAttribute("aria-label",b.title);b.disabled=selected.has(artery.k);if(b.disabled)b.title="Уже выбрана для другого шунта";
   b.addEventListener("click",()=>{rightKey=rightKey===artery.k?"":artery.k;draw();drawRight();const active=rightList.querySelector('[data-graft-right-choice="'+artery.k+'"]');active?.focus({preventScroll:true});count()});
   rightList.append(b);
  }
 }
 function draw(){
  const query=search.value.trim().toLocaleLowerCase("ru");
  list.replaceChildren();
  for(const artery of available){
   if(![BNm(artery.k),artery.f].some(name=>String(name||"").toLocaleLowerCase("ru").includes(query)))continue;
   const label=document.createElement("label"),box=document.createElement("input");
   label.className="graft-target-option";box.type="checkbox";box.dataset.graftTarget=artery.k;box.checked=selected.has(artery.k);box.disabled=rightKey===artery.k;
   if(box.disabled)label.title="Выбрана для правого шунта";
   let toggle=null;
   box.addEventListener("change",()=>{if(box.checked)selected.add(artery.k);else selected.delete(artery.k);if(toggle)toggle.disabled=!box.checked||box.disabled;drawRight();count()});
   label.append(box,document.createTextNode(" "+BNm(artery.k)));
   if(artery.k==="pm"){
    const line=document.createElement("div"),switchLabel=document.createElement("label"),name=document.createElement("span");
    line.className="graft-target-pm";switchLabel.className="c swc graft-left-toggle";name.className="swt";name.textContent=leftLabel;
    switchLabel.title="Маммарный шунт к "+BNm("pm")+"; выключите для АКШ";
    toggle=document.createElement("input");toggle.type="checkbox";toggle.id="graft-left-toggle";toggle.setAttribute("role","switch");toggle.setAttribute("aria-label",leftLabel+" к "+BNm("pm"));toggle.checked=leftMammary;toggle.disabled=!box.checked||box.disabled;
    toggle.addEventListener("change",()=>{leftMammary=toggle.checked;count()});switchLabel.append(toggle,name);line.append(label,switchLabel);list.append(line);
   }else list.append(label);
  }
  count();
 }
 right.addEventListener("change",()=>{if(!right.checked)rightKey="";draw();drawRight();count()});
 search.addEventListener("input",draw);
 search.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();if(!apply.disabled)dialog.close("apply")}});
 dialog.addEventListener("click",event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom){if(!apply.disabled)dialog.close("apply");else dialog.close("cancel")}});
 dialog.addEventListener("close",()=>{const commit=dialog.returnValue==="apply"&&!apply.disabled;dialog.remove();if(!commit)return;Disclosure.graft(()=>confirmGraftTargets(selected,rightKey,leftMammary))}, {once:true});
 draw();document.body.append(dialog);dialog.showModal();
}
function confirmGraftTargets(selected,rightKey="",leftMammary=true){
 if(rightKey&&(!A.some(a=>a.k===rightKey&&a.k!=="tr")||gRightTarget()||$(".cabg",row(rightKey))?.checked))return;
 let first=null;
 const keys=[...selected].filter(k=>k!==rightKey);
 if(rightKey)keys.push(rightKey);
 for(const key of keys){
  const r=row(key),graft=r&&$(".cabg",r);
  if(!graft||graft.checked)continue;
  if(!ohid(key))r.classList.remove("hid");
  const previous=$(`.grow[data-k=g_${key}]`);
  if(previous){$$(".sqr",previous).forEach(segment=>segment.remove());clrG(previous);}
  delete graft.dataset.auto;graft.checked=true;
  const type=$(".gtp",r);
  if(key===rightKey){$("#gRightTarget").value=key;if(type)type.value="МКШ"}
  else if(type)type.value=key==="pm"&&leftMammary?"МКШ":"АКШ";
  first??=key;
 }
 if(first==null)return;
 $("#addpop").hidden=true;upd();$(`.grow[data-k=g_${first}] .v`)?.focus();
}

let accessGuideEditor=null;
function restoreAccessGuideEditor(){
 const id=accessGuideEditor;
 accessGuideEditor=null;
 if(id)EVPOP(id);
}
function copyOutput(button,trusted){
 const id=button.dataset.c,field=$("#"+id);
 if(!field||ClinicalExport.reason(id))return;
 if(id==="o2")finishCellEdit();
 if(ClinicalExport.reason(id))return;
 const raw=field.value,text=OwnText.copyValue(id),generated=GEN[id],ownEvidence=OwnText.copyEvidence(id);if(text===null)return;
 const request=copyRequests.get(id)||{started:0,confirmed:0};
 copyRequests.set(id,request);
 const generation=ClinicalExport.generation(),revision=ClinicalExport.guarded()?CASE_REV:null;
 const eligible=()=>generation===ClinicalExport.generation()&&(revision===null||revision===CASE_REV)&&!ClinicalExport.reason(id);
 const attempt=++request.started,session=window.CNT_CAPTURE_COPY?.(id,true);
 const kissing=text.trim()?QuickKissing.capture(field,trusted):null;
 const confirmed=()=>{
  if(!eligible()||copyRequests.get(id)!==request||attempt<=request.confirmed)return;
  request.confirmed=attempt;
  OwnText.rememberCopy(id,ownEvidence);confirmOutputCopy(id,field,text,generated);if(attempt===request.started){QuickKissing.confirm(kissing);window.CNT_OWN_COPY?.(session)}
  if(button.isConnected&&OwnText.copyValue(id)===text){
   button.dataset.o=button.dataset.o||button.textContent;
   button.textContent="Скопировано ✓";
   button.classList.add("cpd");
   button._cv=text;
  }
 };
 const current=()=>eligible()&&copyRequests.get(id)===request&&request.started===attempt&&field.isConnected&&field.value===raw&&OwnText.copyValue(id)===text;
 const fallback=()=>{
  // A pending automatic K may produce the same text as K OFF; validate again before writing.
  if(!current())return;
  const active=document.activeElement;
  let copied=false;
  let holder=null;
  try{
   // Native fallback must export the same composed value, even if an old
   // browser cannot supply writable ClipboardEvent.clipboardData.
   const target=holder=document.createElement("textarea");
   if(holder){holder.value=text;holder.readOnly=true;holder.style.cssText="position:fixed;left:0;top:0;opacity:0;pointer-events:none";holder.setAttribute("aria-hidden","true");document.body.append(holder);holder.focus()}
   target.select();
   copied=current()&&target.selectionStart===0&&target.selectionEnd===text.length&&document.execCommand("copy")===true;
  }catch(e){ERR(e)}
  finally{holder?.remove();if(active&&active!==field)active.focus()}
  if(copied)confirmed();
 };
 field.select();
 if(!current())return;
 try{navigator.clipboard.writeText(text).then(confirmed,fallback)}catch(_){fallback()}
}

function clearPci(){
 window.BFCHX?.();Disclosure.settle();
 snap();
 PostOcclusion.clear();
 // Undo restores PCI. Only clipboard attempts still pending are invalidated.
 copyRequests.delete("o5");
 $("#evpop")?.remove();
 $$(".draft14,.srow .ent,.srow .bent,.srow .bifb,.srow .dxc,#dtray .dxc,#evts .evt").forEach(element=>element.remove());
 $$("#ivd .ivk").forEach(record=>record.remove());
 const checks=["stent","st2","nkg","c2on","w2","w3","ivus","oct"];
 for(const id of checks){
  const field=$("#"+id);
  field.checked=false;
  delete field.dataset.auto;
  delete field.dataset.off;
 }
 for(const row of $$(".srow[data-nobfp],.srow[data-nobf]")){delete row.dataset.nobfp;delete row.dataset.nobf}
 $("#wirePref").value=$("#wirePrefR").value="1";
 $("#ivsplit").value="";
 $("#cat2").value=$("#cat2").defaultValue;
 delete $("#cat2").dataset.t;
 for(const field of $$(".srow .acs input,.srow .acs select,#hep2")){
  if(field.type==="checkbox")field.checked=field.defaultChecked;
  else if(field.tagName==="SELECT")field.value=[...field.options].find(x=>x.defaultSelected)?.value??field.options[0]?.value??"";
  else field.value=field.type==="hidden"?"":field.defaultValue;
 }
 delete $("#hep2").dataset.ok;
 for(const field of $$("#arts .ford"))field.value="";
 for(const id of ["o2","o3","o4","o5","o6"]){
  const field=$("#"+id);
  if(field)delete field.dataset.d;
 }
 upd();
}
let pciClearTimer;
function disarmPciClear(){
 const b=$("#clear-pci");if(!b)return;
 clearTimeout(pciClearTimer);delete b.dataset.arm;b.textContent="Сброс ЧКВ";b.classList.remove("dng");
}
function requestPciClear(){
 const b=$("#clear-pci");if(!b||!on("stent"))return;
 if(!b.dataset.arm){
  b.dataset.arm="1";b.textContent="Точно сбросить ЧКВ?";b.classList.add("dng");
  pciClearTimer=setTimeout(disarmPciClear,3500);return;
 }
 disarmPciClear();
 const edited=["o2","o3","o4","o5","o6"].some(id=>$("#"+id)?.dataset.d);
 if(edited&&!window.confirm("Очистить ЧКВ и пересобрать связанные тексты? КАГ сохранится. Ручные правки можно вернуть через «Отменить»."))return;
 clearPci();
}
document.addEventListener("click",event=>{if(event.target.closest?.("#clear-pci"))requestPciClear()});
function rememberRecHours(field, original){
  const rows=window.RECK?.[field.id==="o2"?1:0];
  if(!original||!rows?.some(Boolean)) return false;
  const before=original.split("\n"), after=field.value.split("\n");
  const first=before.length-rows.length;
  if(after.length!==before.length||!before[first]?.startsWith("РЕКОМЕНДОВАНО: ")) return false;
  const changed=new Map();
  for(let i=0;i<before.length;i++){
    if(before[i]===after[i]) continue;
    const group=rows[i-first];
    if(!group) return false;
    const old=before[i].match(/^(.* через )(\d*)( ч[.;])$/);
    const next=after[i].match(/^(.* через )(\d{0,3})( ч[.;])$/);
    if(!old||!next||old[1]!==next[1]||old[3]!==next[3]) return false;
    for(const {k,d} of group){
      if(changed.has(k)&&changed.get(k).h!==next[2]) return false;
      changed.set(k,{d,h:next[2]});
    }
  }
  if(!changed.size) return false;
  storeRecHours(changed);
  const cursor=field.selectionStart;
  upd(1);
  PZRECS.refreshHours();
  try{field.setSelectionRange(cursor,cursor)}catch(_){ERR(_)}
  return true;
}
function storeRecHours(changed){
  const saved={...LS._bh};
  for(const [k,{d,h}] of changed){
    if(h===""){BH[k]="";continue}
    delete BH[k];
    if(h===d) delete saved[k];
    else saved[k]=h;
  }
  if(Object.keys(saved).length) LS._bh=saved;
  else delete LS._bh;
  try{if(window.PERSIST)PERSIST()}catch(_){ERR(_)}
}
document.addEventListener("input",e=>{const t=e.target;if(t.matches("textarea[id^=o]")){
  const wasManual=!!t.dataset.d;
  if(!wasManual&&!rememberRecHours(t,GEN[t.id]))t.dataset.d=1;
  manualTextReview.edited(t,wasManual);
  warnMark();
  if(ClinicalExport.guarded()||t.dataset.anomalyManual){syncClinicalCopy();fit()}
  return;
}if(t.id=="dep"||t.id=="cat"||t.id=="cat2"||t.id=="syn")t.dataset.t=1;if(t.dataset.sid)(SYNS[t.dataset.sid]=SYNS[t.dataset.sid]||{})[t.dataset.sk]=t.type=="checkbox"?t.checked:t.value;if(t.classList.contains("cl1"))$("#cl").dataset.t=1;
if(!kissSourcePending(t)&&t.matches(".eb,.eq,.edb,.edp")){const en=t.closest(".ent"),c=t.classList[0];t.dataset.u=1;if(legacyPostName(c)){delete t.dataset.postLegacyFrom;delete t.dataset.postLegacyDonorRoute;}balloonRecipients(en,c,true).forEach(x=>balloonCopy(x,c,en,t.value))}
if(t.matches("#arts .sg .v")&&t.value.trim()){const r=t.closest(".row"),c=r&&$(".ost",r);if(c?.dataset.medinaAuto)delete c.dataset.medinaAuto}
if(t.matches(".bifd input.m")){const r=t.closest(".row"),k=r.dataset.k,dg=t.value.replace(/\D/g,"");if(/^[01]{3}$/.test(dg)&&anatomyDiagnosticForkCompatible(k)){const so=(x,d)=>{const r_=row(x),c=r_&&$(".ost",r_);if(!c||r_.hidden||r_.classList.contains("hid"))return;if(d=="1")c.checked=true;else if(!$$(".v",r_)[0].value.trim())c.checked=false};if(k=="tr"){so("pm",dg[1]);so("ov",dg[2]);const bs=$(".bs",r);if(bs&&(dg[1]=="1"||dg[2]=="1")){bs.value=dg[1]=="1"&&dg[2]=="1"?"ПМЖВ и ОВ":dg[1]=="1"?"ПМЖВ":"ОВ"}}else if(k==="pka"){if(dg[1]===dg[2])(SIDE[k]||[]).forEach(x=>{const c=$(".ost",row(x));if(!c)return;if(dg[2]==="1"){if(!c.checked)c.dataset.medinaAuto="1";so(x,"1")}else if(c.dataset.medinaAuto)so(x,"0");if(!c.checked)delete c.dataset.medinaAuto})
 else (SIDE[k]||[]).forEach(x=>{const rr=row(x),c=rr&&$(".ost",rr);if(!c?.dataset.medinaAuto)return;if(!$$(".v",rr)[0].value.trim())c.checked=false;delete c.dataset.medinaAuto})}else{const o=R0(r),keys=(k==="pm"||k==="ov")?SBK[k].filter((x,i)=>o.sb[i]||(!o.sb.some(Boolean)&&!i)):(SIDE[k]||[]);keys.forEach(x=>so(x,dg[2]))}}}
if(!(t.type=="checkbox"||t.tagName=="SELECT")){
 const manualOrdinary=!kissSourcePending(t)&&t.matches(".eb")&&t.value.trim()&&t.closest(".ent:not(.bap)");
 const editRow=t.matches("#arts .sg .v")?t.closest(".row"):null;
 modelEditRow=editRow;
 try{upd(1);
  // Cutting-first input may have been added after the stent on the ribbon.
  // When ordinary predilatation is actually entered, both belong before it.
  if(manualOrdinary&&manualPre(manualOrdinary)&&!($(".ebf",manualOrdinary)?.checked&&bfOfE(manualOrdinary))){
   const cuts=cutPreEntries(manualOrdinary.closest(".srow")).filter(c=>cutCovers(c,manualOrdinary));
   if(cuts.length){const prior=QK;QK=1;try{for(const c of cuts){const bl=stBlocks(),i=bl.findIndex(x=>x.L.includes(manualOrdinary)),j=bl.findIndex(x=>x.L.includes(c));if(i>=0&&j>i)stMove(c,manualOrdinary,false)}}finally{QK=prior}}
  }
 }finally{modelEditRow=null}
}
if(t.matches(".sg .v")&&/^\d\d$/.test(t.value)){flash(t);clearTimeout(t._adv);t._adv=setTimeout(()=>{if(document.activeElement!==t||!/^\d\d$/.test(t.value))return;const vs=$$(".v,.va",t.closest(".row")),n=vs[vs.indexOf(t)+1];if(n){KB=true;n.focus()}},700)}});
const FM={".brg":".brv",".fr":".fv",".mr":".mv",".md":".m",".rs":".rv",".thr":".tv",".ost":".v",".cabg":".gtp",".ocs":".ocsg",".ocx":".ocxg",".timi":".tms"};
document.addEventListener("change",e=>{const t=e.target;if(kissSourcePending(t))return;
// A manual output edit is not a constructor change. Preserve the button's
// location while it receives the click that commits the textarea edit.
if(t.matches(".out textarea[id^=o]")&&(ClinicalExport.guarded()||t.dataset.anomalyManual)){snap();return}
if(t.dataset.sid)(SYNS[t.dataset.sid]=SYNS[t.dataset.sid]||{})[t.dataset.sk]=t.type=="checkbox"?t.checked:t.value;
if(t.id==="w2"){WIRECHOICE(t,t.checked?2:1);$("#w3").checked=false;}
if(t.id=="oks"){depDef();defCol()}
if((t.id=="ivus"||t.id=="oct")&&t.checked)$("#stent").checked=true;
if(t.id=="stent"&&!t.checked){$("#ivus").checked=false;$("#oct").checked=false}
if(t.classList.contains("cl1"))$("#cl").dataset.t=1;
if(t.matches(".bm")){const b=t.closest(".bifb"),sv=sideFor(b.dataset.src,t.value),sel=$(".bs2",b);if([...sel.options].some(o=>o.value==sv&&vis(o.value)))sel.value=sv}
if(t.matches(".bt,.bm,.bs2,.bprv"))bifFill(t.closest(".bifb"));
if(t.matches(".es,.egb"))t.closest(".ent").dataset.m=1;
if(t.matches(".ot"))$(".post",t.closest(".row")).value=t.value=="a"?"n":"s";if(t.matches(".ot")&&t.value=="k"){const r=t.closest(".row"),own=r.dataset.k,cl=$(".col",r),gs=$(".gsrc",r);if(gs){const ex=A.find(a=>a.k!=own&&a.k!="tr"&&row(a.k)&&$(".cabg",row(a.k))&&$(".cabg",row(a.k)).checked);if(cl.value!="g"||!gs.value)gs.value=ex?ex.k:own}cl.value="g";cl.dispatchEvent(new Event("change",{bubbles:true}))}
if(t.matches(".occ")&&!t.checked){const r=t.closest(".row");$$(".oc,.oost,.oterm,.ocs,.ocx",r).forEach(x=>x.checked=false)}
if(t.matches(".stn")&&!t.checked){const r=t.closest(".row");$$(".ss,.rs,.ocs,.ocx",r).forEach(x=>x.checked=false)}
if(t.matches(".occ,.cabg")&&t.checked&&!t.closest(".grow")){const r=t.closest(".row"),k=r.dataset.k,g=$(`.grow[data-k=g_${k}]`),cb_=$(".cabg",r);if($(".occ",r).checked&&cb_&&cb_.checked&&!(g&&$(".occ",g).checked)){$(".col",r).value="g";$(".gsrc",r).value=k}}
if(t.matches(".occ")&&t.closest(".grow")){const k=t.closest(".grow").dataset.k.slice(2);if(t.checked)$$(".row:not(.grow)").forEach(r=>{if($(".col",r).value=="g"&&$(".gsrc",r).value==k)$(".col",r).value="b"});else{const r=row(k);if($(".occ",r).checked&&$(".cabg",r).checked){$(".col",r).value="g";$(".gsrc",r).value=k}}}
if(t.matches(".col,.gsrc")){const r=t.closest(".row");if($(".col",r).value=="g"&&$(".gsrc",r).value){const c=$(".cabg",row($(".gsrc",r).value));if(c&&!c.checked){c.checked=true;c.dataset.auto=1}}$$(".row:not(.grow) .cabg").forEach(c=>{if(!c.dataset.auto)return;const kk=c.closest(".row").dataset.k,g=$(`.grow[data-k=g_${kk}]`);const used=$$(".row:not(.grow)").some(x=>$(".col",x)&&$(".col",x).value=="g"&&$(".gsrc",x).value==kk&&$(".occ",x).checked);if(!used&&c.checked){c.checked=false;if(g)clrG(g)}if(!c.checked)delete c.dataset.auto})}
if(t.matches(".cabg")){delete t.dataset.auto;if(!t.checked){const kk=t.closest(".row").dataset.k;$$(".row:not(.grow)").forEach(x=>{if($(".col",x)&&$(".col",x).value=="g"&&$(".gsrc",x).value==kk)$(".col",x).value="b"})}}if(t.matches(".oc,.oost,.oterm")){
 const group=t.closest(".occd");
 if(group){
   if(!t.checked&&e.isTrusted)t.checked=true;
   if(t.checked)for(const other of group.querySelectorAll(".oc,.oost,.oterm"))if(other!==t)other.checked=false;
 }
}if(t.matches(".sop1,.sop2")&&t.checked){const o_=$(t.matches(".sop1")?".sop2":".sop1",t.closest(".row"));if(o_)o_.checked=false}
if(!KAGAnatomy.hasRecords()&&t.matches(".occ")&&!t.closest(".grow")&&t.closest(".row").dataset.k=="tr"){const tr=row("tr"),L=A.filter(a=>a.sys=="L"&&a.k!="tr").map(a=>a.k),hasG=k=>{const c=$(".cabg",row(k));return!!c&&c.checked};
if(t.checked){const vis_=L.filter(k=>!row(k).classList.contains("hid"));tr.dataset.hk=vis_.join(",");vis_.forEach(k=>row(k).classList.add("hid"))}else{(tr.dataset.hk?tr.dataset.hk.split(","):["pm","dv","ov","vtk"]).forEach(k=>row(k).classList.remove("hid"));tr.dataset.hk=""}}
if(t.id=="dom"&&KAGAnatomy.hasRecords())syncAnomalyDominance();
if(t.id=="dom"&&!KAGAnatomy.hasRecords()){
 const left=t.value=="л",tr=row("tr"),trOc=$(".occ",tr).checked;
 row("zmo").classList.toggle("hid",!left||trOc);
 if(trOc){
  const visibleBeforeOcclusion=new Set((tr.dataset.hk||"pm,dv,ov,vtk").split(","));
  if(left)visibleBeforeOcclusion.add("zmo");else visibleBeforeOcclusion.delete("zmo");
  tr.dataset.hk=[...visibleBeforeOcclusion].join(",");
 }
}
if(!KAGAnatomy.hasRecords()&&(t.id=="dom"||(t.matches(".occ")&&!t.closest(".grow")&&t.closest(".row").dataset.k=="pka"))){const h=$("#dom").value=="л"||$(".occ",row("pka")).checked;if(h&&$(".occ",row("pka")).checked&&!row("pka").dataset.hk)row("pka").dataset.hk=["zbv","zbv2","zbv3","zmzhv"].filter(z=>!row(z).classList.contains("hid")).join(",")||"zbv,zmzhv";if(!$(".occ",row("pka")).checked)row("pka").dataset.hk="";["zbv","zmzhv"].forEach(z=>row(z).classList.toggle("hid",h));if(!h)["zbv2","zbv3"].forEach(z=>{if((row("pka").dataset.hk0||"").split(",").includes(z))row(z).classList.remove("hid")});if(h)["zbv2","zbv3"].forEach(z=>row(z).classList.add("hid"))}
if(t.matches(".sb1,.sb2,.sb3"))t.closest(".sbw").dataset.m=1;
if(t.matches(".lk")){const r=t.closest(".row");$(".lng",r).checked=$$(".lk",r).some(x=>x.checked)}
if(t.matches(".occ")&&t.checked&&on("oks")&&$("#oksT").value=="s"){const r=t.closest(".row");$(".ot",r).value="a";$(".post",r).value="n"}
if(t.matches(".ocs")&&t.checked&&on("oks")){const r=t.closest(".row"),k=r.dataset.k,sr=$(`.srow[data-k=${k}]`);if($(".ot",r).value=="a"&&sr&&!$(".ent",sr)){const sg=Math.max(0,$$(".ss",r).findIndex(x=>x.checked));$("#stent").checked=true;addSt(sr,String(sg));AFOC=()=>$(".ez",$$(".ent",sr).pop())}}
if(t.matches(".ost"))delete t.dataset.medinaAuto;
if(t.matches(".bif")&&t.checked){const k=t.closest(".row").dataset.k;(anatomyDiagnosticForkCompatible(k)?SIDE[k]||[]:[]).forEach(x=>{const c=$(".ost",row(x));if(c){if(k==="pka"&&!c.checked)c.dataset.medinaAuto="1";c.checked=true}})}
if(t.matches(".sg .v")&&!QK&&isQ(qnorm(t.value))){quick(t,qnorm(t.value));return}
upd();if(AFOC){const f=AFOC();AFOC=null;if(f){f.focus();f.select();return}}if(QK)return;if(t.matches(".sg .v,.sg .va")&&t.value.trim())flash(t);
for(const q in FM)if(t.matches(q)&&t.checked&&t.closest(".row")){const f=$(FM[q],t.closest(".row"));if(f&&!f.hidden){f.focus();break}}
if(t.matches(".cabg")&&t.checked){const g=$(`.grow[data-k=g_${t.closest(".row").dataset.k}] .v`);if(g&&!(t.closest(".row").dataset.k=="pm"))g.focus()}});
let KB=false;document.addEventListener("keydown",()=>{KB=true},true);document.addEventListener("pointerdown",()=>{KB=false},true);
document.addEventListener("focusin",e=>{const t=e.target;if(t.matches("input[list]:not([data-nf=adc])")){t.dataset.v=t.value;t.value=""}else if(KB&&t.matches("input[inputmode=numeric]"))setTimeout(()=>{if(document.activeElement===t)t.select()},0)});
document.addEventListener("focusout",e=>{const t=e.target;if(t.matches("input[list]:not([data-nf=adc])")&&!t.value)t.value=t.dataset.v||""});
document.addEventListener("mouseover",e=>{const t=e.target;if(!bfScrolling()&&t.matches("input.ez,input.eb,input.eb2,input.edb,input.k1,input.k2,input.ki1,input.ki2,input.pb,input.bpb,input.bpb2,input.kb1,input.kb2")){t.focus();t.select()}
const sl=t.closest&&t.closest(".sl[data-segs]"),pth=t.closest&&t.closest("#synp .sg_");$$("#synp .sg_.hl,.sl.hl").forEach(x=>x.classList.remove("hl"));
if(sl){const g=sl.dataset.segs.split(",");$$("#synp .sg_").forEach(x=>x.classList.toggle("hl",g.includes(x.dataset.s)))}else if(pth){pth.classList.add("hl");$$(".sl[data-segs]").forEach(x=>x.classList.toggle("hl",x.dataset.segs.split(",").includes(pth.dataset.s)))}});
document.addEventListener("click",e=>{const t=e.target;
if(t.dataset.add){const k=t.dataset.add,r=row(k),h=!r.classList.contains("hid");if(t.dataset.anatomyDisabled)return;if(h&&t.hasAttribute("data-branch-add"))return;const ab_=$("#addt"),y0_=ab_.getBoundingClientRect().top;r.classList.toggle("hid",h);if(h){({tr:A.filter(a=>a.sys=="L"&&a.k!="tr").map(a=>a.k),pm:["dv","dv2","dv3"],ov:["vtk","vtk2","vtk3","zbvo","zmo"],pka:["zbv","zbv2","zbv3","zmzhv"]}[k]||[]).filter(x=>!KAGAnatomy.hasRecords()||KAGAnatomy.live().arteries[x]?.path.includes(k)).forEach(x=>{delete row(x).dataset.anomalyOccluded;row(x).classList.add("hid")})}else if(k=="tr")["pm","dv","ov","vtk"].filter(x=>!KAGAnatomy.hasRecords()||KAGAnatomy.live().arteries[x]?.path.includes(k)).forEach(x=>row(x).classList.remove("hid"));else if(k=="pka"){if($("#dom").value!="л")["zbv","zmzhv"].forEach(x=>row(x).classList.remove("hid"))}else if(k=="dv3")row("dv2").classList.remove("hid");else if(k=="vtk3")row("vtk2").classList.remove("hid");else if(k=="zbv3")row("zbv2").classList.remove("hid");upd();try{const dy=ab_.getBoundingClientRect().top-y0_;if(Math.abs(dy)>0.5){const se=document.scrollingElement||document.documentElement;se.scrollTop+=dy}if(!h){r.classList.remove("hl2");void r.offsetWidth;r.classList.add("hl2");setTimeout(()=>r.classList.remove("hl2"),1500)}}catch(_){ERR(_)}}
if(t.matches(".gdel")){const g=t.closest(".grow"),kk=g.dataset.k.slice(2),c=$(".cabg",row(kk));if(c){c.checked=false;delete c.dataset.auto}clrG(g);$$(".row:not(.grow)").forEach(x=>{if($(".col",x)&&$(".col",x).value=="g"&&$(".gsrc",x).value==kk)$(".col",x).value="b"});upd()}
if(t.id=="addg"){openGraftTargets();return}
if(t.id=="qr")t.classList.toggle("big");else $("#qr").classList.remove("big");
if(t.id=="addt")$("#addpop").hidden=!$("#addpop").hidden;else if((!t.closest("#addpop")||t.matches("#addpop,#addpop .apl,#addpop .apl>.l"))&&!t.matches("[data-add]"))$("#addpop").hidden=true;else if(t.matches("#addpop [data-add]")&&!(e.ctrlKey||e.metaKey)){$("#addpop").hidden=true;const r_=row(t.dataset.add);if(r_&&!r_.classList.contains("hid"))try{r_.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){ERR(_)}}
if(t.id=="qhb"){const p=$("#qhp");p.hidden=!p.hidden;t.setAttribute("aria-expanded",String(!p.hidden))}
if(t.id=="undo")undo();
if(t.id=="miss"&&MISS[0])window.BFFOCUSMISS?.(MISS[0]);
if(t.dataset.tab)setTab(t.dataset.tab);
if(t.closest("#synh")&&t.id!="synauto"){const w=$("#synp .synw");w.hidden=!w.hidden;$("#synar").textContent=w.hidden?"▸":"▾"}
if(t.id=="synauto"&&!t.disabled){delete $("#syn").dataset.t;upd()}
if(t.matches(".pd")){const r=t.closest(".row"),sr=$(`.srow[data-k=${r.dataset.k}]`),ex=sr&&$$(".ent:not(.bap)",sr).find(e=>entKey(e)==t.dataset.pd);if(sr){if(!on("stent"))$("#stent").checked=true;if(!ex){addSt(sr,t.dataset.pd);upd()}const z=ex||$$(".ent",sr).pop(),f=z&&$(".ez",z);if(z&&!ex)bfRevealMember(z,{highlight:false,nearest:true});else if(f){f.focus();f.select()}}}
if(t.dataset.mv){stStep(entBy(t.closest(".mb").dataset.seq),+t.dataset.mv)}
if(t.dataset.pdcut){
 const pd=(window.PDL||[]).find(x=>String(x.L[0].sq)===t.dataset.pdcut),targets=pd?pdCutTargets(pd):[];
 if(targets.length===1){addCutAfterPre(targets[0]);return}
 if(targets.length>1){
  const pp=$("#stadd .stpp");if(!pp)return;
  pp.querySelector(".pd-cut-options")?.remove();
  const line=document.createElement("div");line.className="apl pd-cut-options";
  const label=document.createElement("span");label.className="l";label.textContent="Режущий БК:";line.append(label);
  targets.forEach(e=>{const b=document.createElement("button");b.className="sm bapb";b.dataset.cutafter=e.dataset.seq;b.textContent=BNm(e.closest(".srow").dataset.k)+" "+locS(e);line.append(b)});
  pp.prepend(line);pp.classList.add("pd-cut-picker");pp.hidden=false;window.INSAFT=null;
  requestAnimationFrame(()=>pp.scrollIntoView({block:"nearest",behavior:"smooth"}));
 }return
}
if(t.dataset.cutafter){
 const target=entBy(t.dataset.cutafter),pp=t.closest(".stpp");if(pp){pp.hidden=true;pp.classList.remove("pd-cut-picker");pp.querySelector(".pd-cut-options")?.remove()}
 if(target&&pdCutTargets({L:[{el:target}]}).includes(target))addCutAfterPre(target);
 return
}
if(t.dataset.pdx){const g=(window.PDL||[]).find(x=>String(x.L[0].sq)==t.dataset.pdx);if(g){g.L.forEach(e=>{const b=$(".eb",e.el);if(b){b.value="";b.dispatchEvent(new Event("input",{bubbles:true}))}const q=$(".epo",e.el);if(q)q.value=""});upd()}return}
if(t.dataset.pdreset){
 const pinned=new Set((window.PDL||[]).filter(pdCutLinked).flatMap(pd=>pd.L.map(e=>$(".epo",e.el))));
 $$(".srow .ent .epo").forEach(q=>{if(!pinned.has(q))q.value=""});upd();return
}
if(t.dataset.xs){const m=t.closest(".mb"),tg=m.dataset.bf?$("[data-delbf]",$(`.bifb[data-seq="${m.dataset.bf}"]`)):$("[data-del]",entBy(m.dataset.seq));if(tg)tg.click();return}
{const mc=t.closest&&t.closest("#stline .mc,#stline .mbt");if(mc&&!t.dataset.mv){const id=mc.dataset.seq||"b"+mc.closest(".mb").dataset.bf,now=Date.now();if(LC.id===id&&now-LC.t<500){LC.id="";goEnt(mc.dataset.seq?entBy(mc.dataset.seq):$(`.bifb[data-seq="${mc.closest(".mb").dataset.bf}"]`))}else{LC.id=id;LC.t=now}}}
if(t.dataset.addev){const p_=t.closest(".stpp");if(p_)p_.hidden=true;const x=EVADD(t.dataset.addev);upd();if(window.INSAFT){const a_=(window.EVBY||{})[x.id];if(a_)stMove(a_,window.INSAFT,true);window.INSAFT=null}setTimeout(()=>EVPOP(x.id),0);return}
{const ep=t.closest&&t.closest("#stline .mb.ev");if(ep&&!t.dataset.mv&&!t.dataset.ins){EVPOP(ep.dataset.seq.slice(2));return}}
{const ip=t.closest&&t.closest("#stline .ivch");if(ip){IVPOP(ip.dataset.ivk,ip.dataset.ivph);return}}
if(t.dataset.wire){if(WIRECHOICE(t,Number(t.dataset.wire)))upd();return}
if(t.dataset.addkiss){
 const pop=t.closest(".stpp");if(pop)pop.hidden=true;
 const sr=$(`.srow[data-k=${t.dataset.addkiss}]:not(.hid)`)||KISS_PAIRS.map(x=>$(`.srow[data-k=${x.artery}]:not(.hid)`)).find(Boolean);
 if(!sr)return;
 addSt(sr);const card=$$(".ent",sr).pop();
 BAPT(card,true);KISSUI(card,true);upd();
 if(window.INSAFT){stMove(card,window.INSAFT,true);window.INSAFT=null}
 $(".kb1",card).focus();return;
}
if(t.hasAttribute("data-addrecan")){pickRecanAttempt(t.closest(".srow"));return}
if(t.dataset.addbap){const s_=$(`.srow[data-k=${t.dataset.addbap}]`);addSt(s_);const z=$$(".ent",s_).pop();if(z&&window.BAPT)BAPT(z,true);else upd();if(z&&window.INSAFT){stMove(z,window.INSAFT,true);window.INSAFT=null}const f=z&&$(".eb",z);if(f){f.focus();f.select()}return}
if(t.dataset.addst||t.dataset.adds){const s_=t.dataset.adds?$(`.srow[data-k=${t.dataset.adds}]`):t.closest(".srow");addSt(s_);upd();const z=$$(".ent",s_).pop();if(z&&window.INSAFT&&t.dataset.adds){stMove(z,window.INSAFT,true);window.INSAFT=null}if(z)bfRevealMember(z,{highlight:false,nearest:true})}
if(t.dataset.del){t.closest(".ent,.bent").remove();upd()}
if(t.dataset.addbf&&anatomyCreateFork(t.dataset.addbf)){const createState=window.BFCREATECAPTURE?.();const pre_=$$(`.srow[data-k=${t.dataset.addbf}] .ebf`).map(x=>[x,x.checked]);const pending=addBif(t.dataset.addbf,true);if(!pending)return;pending.dataset.bfNoAutomain=pending.dataset.bfNoAutoside="1";pending.dataset.bfCreateDraft="1";pending._createState=createState;upd();const b_=$$(`.bifb[data-src=${t.dataset.addbf}]`).pop();if(b_&&window.BFCH){b_._pre=pre_;BFCH(b_)}}
if(t.dataset.addbfp){bfBlink(bifPrev(t.dataset.addbfp))}
if(t.dataset.delbf){bfDissolve(t.closest(".bifb"))}
if(t.dataset.ed){cur=t.dataset.ed;stentCatalogTrigger=cur==="stent"?(t.getClientRects().length?t:t.closest(".g-st,.wiz-model-line")?.querySelector("select[data-ls=stent]")):null;$("#mod").classList.toggle("stent-editor",cur==="stent");$("#merror").hidden=true;$("#merror").textContent="";const access=t.closest("#evpop");accessGuideEditor=cur==="cat"?access?.dataset.id:null;if(accessGuideEditor)access.remove();{const ip=$("#evpop.ivpop");window._IVED=ip&&ip.dataset.iv||null;if(ip)ip.remove()}$("#mtt").textContent=cur=="stent"?"Список стентов":cur=="dep"?"Отделения для перевода":cur=="ivm"?"Катетеры ВСУЗИ":cur=="ocm"?"Катетеры ОКТ":"Список гайдов";$("#mhint").innerHTML=cur=="dep"?'<i class="dd g on"></i> — по умолчанию при плановом вмешательстве, <i class="dd r on"></i> — при ОКС (реаниматолог этого отделения указывается в эпикризе). Перетащите строку за ⠿, чтобы поменять порядок.':cur=="ivm"||cur=="ocm"?"Модель выбирается в карточке «до» и пишется в протоколе: «… (катетер OptiCross HD) …». Перетащите строку за ⠿, чтобы поменять порядок.":"Первое название подставляется по умолчанию. Перетащите строку за ⠿, чтобы поменять порядок.";$("#mls").innerHTML="";(cur==="stent"&&stentCatalogTrigger?.closest("#bfch")?.stentCatalog?.list?.()||lst(cur)).forEach(x=>{const d=mlAdd(x);if(cur==="stent")d.dataset.original=x;if(cur=="dep"){if(x==depP())$(".dd.g",d).classList.add("on");if(x==depO())$(".dd.r",d).classList.add("on")}});$("#mod").hidden=false;if(cur==="stent")$("#mls input")?.focus({preventScroll:true})}
if(t.matches&&t.matches(".mi .dd")){const c=t.classList.contains("g")?"g":"r";$$("#mls .dd."+c).forEach(x=>x.classList.toggle("on",x===t))}
if(t.id=="madd"){mlAdd("").querySelector("input").focus()}
if(t.matches(".mi .mx")){t.closest(".mi").remove()}
if(t.id=="mno"){closeListEditor();restoreAccessGuideEditor();if(window._IVED&&window.IVPOP){const [k_,ph_]=window._IVED.split("|");window._IVED=null;IVPOP(k_,ph_)}}
if(t.id=="mok"){if(cur==="stent"){const result=saveStentCatalog();if(!result)return;if(result==="draft"){closeListEditor();return}}if(cur=="dep"){const gv=$$("#mls .mi").find(m=>$(".dd.g.on",m)),rv=$$("#mls .mi").find(m=>$(".dd.r.on",m));if(gv&&$("input",gv).value.trim())LS._depP=$("input",gv).value.trim();else delete LS._depP;if(rv&&$("input",rv).value.trim())LS._depO=$("input",rv).value.trim();else delete LS._depO}if(cur!=="stent")LS[cur]=[...new Set($$("#mls input").map(x=>x.value.trim()).filter(Boolean))];try{localStorage.setItem("kagL",JSON.stringify(LS))}catch(_){ERR(_)}if(DBL)DBL.set({L:JSON.stringify(LS)}).catch(()=>{});
if(cur!=="stent")relist();closeListEditor();restoreAccessGuideEditor();if(cur=="dep")depDef();if(window._IVED&&window.IVPOP){const [k_,ph_]=window._IVED.split("|");window._IVED=null;IVPOP(k_,ph_)}upd()}
if(t.dataset.rf){delete $("#"+t.dataset.rf).dataset.d;upd()}
if(t.id=="rst"){disarmPciClear();if(t.dataset.arm){$$(".draft14").forEach(box=>box.remove());if(window.RESET)RESET();else location.reload();if(window.SXARM)SXARM();try{if(window.VERCHK)VERCHK(1)}catch(_){ERR(_)}}else{t.dataset.arm=1;t.textContent="Точно сбросить?";t.classList.add("dng");setTimeout(()=>{delete t.dataset.arm;t.textContent="Сброс";t.classList.remove("dng")},3500)}}

if(t.id=="cfgm")$("#cfgdd").hidden=!$("#cfgdd").hidden;else if(!t.closest("#cfgdd"))$("#cfgdd").hidden=true;
if(t.matches(".mo")){const r=t.closest(".row");t.setAttribute("aria-expanded",String(r.classList.toggle("open")));if(r.dataset.k==="tr"&&!r.classList.contains("grow"))syncLeftMainMenu(r,true)}
if(t.id=="allnorm"){$$("#arts .row").forEach(r=>{if(!r.classList.contains("hid")&&!r.hidden&&!r.dataset.st&&!$(".anomaly-lm-notice",r))$(".nrm",r).checked=true});upd()}
if(t.dataset.c){if(t.disabled||rcaCopyBlocked(t.dataset.c)||OwnText.blocked(t.dataset.c))return;copyOutput(t,e.isTrusted);
const x=$("#"+t.dataset.c);
const bs=$$(".out .btn[data-c]").filter(b=>getComputedStyle(b.closest(".card")).display!="none"),n=bs[bs.indexOf(t)+1];if(n){n.focus();try{n.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){ERR(_)}}else{try{x.setSelectionRange(0,0)}catch(_){ERR(_)}t.focus()}}});
document.addEventListener("keydown",e=>{const t=e.target;if(!(t.matches&&t.matches(".sg .v"))||!(e.key==" "||e.key=="Enter"||e.key=="Tab")||e.shiftKey)return;const code=qnorm(t.value);
if(isQ(code)){e.preventDefault();const f=quick(t,code),vs=$$(".v,.va",t.closest(".row")),el=f?f():vs[vs.indexOf(t)+1];if(el&&!el.hidden){KB=true;el.focus();if(el.select)el.select()}}
else if(e.key!="Tab"){e.preventDefault();const vs=$$(".v,.va",t.closest(".row")),n=vs[vs.indexOf(t)+1];if(n){KB=true;n.focus()}else t.blur()}});
document.addEventListener("keydown",e=>{if(e.key!="Tab"||e.shiftKey||e.defaultPrevented)return;const t=e.target;if(!t.matches||!t.matches(".sg .v,.fv,.mv"))return;if(t.closest(".phys-slot")?.nextElementSibling?.matches(".phys-slot"))return;const r=t.closest(".row");if(!r||r.classList.contains("grow"))return;
const vsx=$$(".v",r),hasS=vsx.some(x=>{const n=num(x.value);return !isNaN(n)&&n>0&&n<100});const seq=[];if(on("frk")&&hasS&&$(".fv",r))seq.push(["fr","fv"]);if(on("mrk")&&hasS&&$(".mv",r))seq.push(["mr","mv"]);
let i;if(t.matches(".v")){if(vsx.indexOf(t)!=vsx.length-1||isQ(qnorm(t.value)))return;i=0}else{i=seq.findIndex(x=>t.matches("."+x[1]))+1;if(i==0)return}
e.preventDefault();if(i<seq.length){const [cb,fv]=seq[i],c=$("."+cb,r);if(c&&!c.checked){setC(c,true);c.dataset.au=1;upd()}const f=$("."+fv,r);if(f){KB=true;f.focus();if(f.select)f.select()}return}
let n=r.nextElementSibling;while(n&&!(n.classList.contains("row")&&!n.classList.contains("hid")&&!n.hidden&&$(".v",n)))n=n.nextElementSibling;if(n){KB=true;$(".v",n).focus()}else t.blur()});
document.addEventListener("focusout",e=>{
 const group=e.target.closest?.(".phys-values");
 if(!group||group.contains(e.relatedTarget))return;
 const control=$(group.closest(".frd")?".fr":".mr",group.closest(".row"));
 if(!control?.dataset.au||!control.checked)return;
 setTimeout(()=>{
  if(!group.isConnected||group.contains(document.activeElement)||$$("input",group).some(x=>x.value.trim()))return;
  delete control.dataset.au;setC(control,false);upd();
 },0);
});
document.addEventListener("input",e=>{
 const t=e.target,group=t.closest?.(".phys-values");
 if(group&&t.matches("input")&&t.value.trim()){
  const control=$(group.closest(".frd")?".fr":".mr",group.closest(".row"));
  if(control)delete control.dataset.au;
 }
});
document.addEventListener("keydown",e=>{const t=e.target;if(!(t.matches&&t.matches(".sg .v"))||!(e.key=="Delete"||e.key=="Backspace")||t.value!=="")return;const r=t.closest(".row"),i=$$(".v",r).indexOf(t),oc=$$(".oc",r),ss=$$(".ss",r);
if(!(oc[i]&&oc[i].checked&&$(".occ",r).checked)&&!(ss[i]&&ss[i].checked&&$(".stn",r).checked))return;e.preventDefault();QK=1;
try{if(oc[i]&&oc[i].checked&&$(".occ",r).checked){setC(oc[i],false);if(!oc.some(x=>x.checked)&&!$(".oost",r).checked)setC($(".occ",r),false)}
if(ss[i]&&ss[i].checked&&$(".stn",r).checked){setC(ss[i],false);if(!ss.some(x=>x.checked))setC($(".stn",r),false)}}finally{QK=0}upd();flash(t)});
["input","change"].forEach(ev=>document.addEventListener(ev,e=>{const t=e.target;if(!(t.matches&&t.matches(".fv,.mv,.phys-extra,.phys-pbv,.phys-pbd")))return;const d=t.value.trim();if(/^\d{3}$/.test(d))t.value=d[0]+","+d.slice(1);else if(ev=="change"&&/^\d{2}$/.test(d))t.value="0,"+d},true));
let DRG=null;const LC={id:"",t:0},dropT=e=>e.target.closest&&e.target.closest("#stline .mb");
document.addEventListener("dragstart",e=>{const h=e.target.closest&&e.target.closest("#stline .mb");if(!h)return;DRG=h;h.classList.add("drg");try{e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain","stent")}catch(_){ERR(_)}});
document.addEventListener("dragover",e=>{if(!DRG)return;const t=dropT(e);if(!t)return;e.preventDefault();const r=t.getBoundingClientRect(),af=e.clientX>r.left+r.width/2;$$(".dpa,.dpb").forEach(x=>x.classList.remove("dpa","dpb"));if(t!==DRG)t.classList.add(af?"dpa":"dpb")});
document.addEventListener("drop",e=>{if(!DRG)return;const t=dropT(e);if(t){e.preventDefault();const af=t.classList.contains("dpa"),a=entBy(DRG.dataset.seq),b=entBy(t.dataset.seq);DRG=null;$$(".dpa,.dpb,.drg").forEach(x=>x.classList.remove("dpa","dpb","drg"));if(a&&b)stMove(a,b,af)}});
document.addEventListener("dragend",()=>{$$(".dpa,.dpb,.drg").forEach(x=>x.classList.remove("dpa","dpb","drg"));DRG=null});
{let SD=null;const ln=()=>$("#stline");
const previewAnimations=new WeakMap();
const lflip=(mut,skip,smooth=false)=>{
 const L=ln(),ok=stAnimOk(L);
 const first=ok?new Map([...L.children].map(el=>[el,el.getBoundingClientRect()])):null;
 mut();
 if(!ok)return;
 for(const el of L.children){
  if(el===skip||!first.has(el))continue;
  if(smooth)previewAnimations.get(el)?.cancel();
  const from=first.get(el),to=el.getBoundingClientRect(),zoom=window.ZM||1;
  const dx=(from.left-to.left)/zoom,dy=(from.top-to.top)/zoom;
  if(Math.abs(dx)<1&&Math.abs(dy)<1)continue;
  const animation=el.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:"none"}],
   {duration:smooth?280:200,easing:SEASE});
  if(smooth)previewAnimations.set(el,animation);
 }
};
const place=e=>{const lr=ln().getBoundingClientRect(),el=SD.el,Z_=window.ZM||1;el.style.transform=`translate(${(e.clientX-SD.ox-lr.left)/Z_-el.offsetLeft}px,${(e.clientY-SD.oy-lr.top)/Z_-el.offsetTop}px) scale(1.04)`};
const ivPDMatch=(iv,pd)=>iv&&pd&&iv.anchors.every(([,ids])=>pd.L.some(x=>ids.includes(x.sq)));
const ivPDAt=el=>(window.PDL||[]).find(x=>"p-"+x.L[0].sq===el.dataset.seq);
const ivHit=(x,y,r)=>x>=r.left-10&&x<=r.right+10&&y>=r.top-8&&y<=r.bottom+8;
function moveIVAtPD(iv,pd,after){
 const sq=pd.L[0].sq,explicit=pd.L.some(x=>($(".epo",x.el)?.value||"")!=="");
 const wasAfter=+iv.el.value>pd.so;
 $("#evpop.ivpop")?.remove();
 iv.ks.forEach(k=>{
  const field=$(".iv_pos",IVD(k,1));
  if(explicit){
   const previous=/^(?:before|after):(\d+):([01])$/.exec(field.value);
   const samePD=previous&&+previous[1]===sq;
   const original=samePD?previous[2]==="1":wasAfter;
   field.value=samePD&&after===original?"":(after?"after":"before")+":"+sq+":"+Number(original);
  }else field.value=field.value&&after===iv.defaultAfter?"":after?"after":"before";
 });
 ln().dataset.h="";
 upd();
}
document.addEventListener("pointerdown",e=>{
 if(e.button!==0||!e.target.closest)return;
 const el=e.target.closest("#stline .mb");if(!el)return;
 const isIV=el.classList.contains("ivpre");
 if(isIV?!el.classList.contains("ivmovable"):(e.pointerType==="touch"||e.target.closest("button")))return;
 const blocks=[...el.parentNode.children],i0=blocks.indexOf(el),r=el.getBoundingClientRect();
 const pd=el.classList.contains("pdk")?ivPDAt(el):null;
 const timeline=isIV||pd?stBlocks():[];
 const ivAt=block=>timeline.find(b=>b.iv&&"i-"+b.iv.k===block.dataset.seq)?.iv;
 const iv=isIV?ivAt(el):null;
 const targets=iv?blocks.flatMap(block=>{
  if(!block.classList.contains("pdk"))return [];
  const pd=ivPDAt(block);
  return ivPDMatch(iv,pd)?[{block,iv,pd,rect:block.getBoundingClientRect()}]:[];
 }):pd?blocks.flatMap(block=>{
  if(!block.classList.contains("ivpre"))return [];
  const iv=ivAt(block);
  return ivPDMatch(iv,pd)?[{block,iv,pd,rect:block.getBoundingClientRect()}]:[];
 }):[];
 if(isIV&&!targets.length)return;
 SD={el,sx:e.clientX,sy:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top,on:false,id:e.pointerId,i0,lk:null,iv,targets,
  width:r.width,height:r.height,originalNext:el.nextElementSibling,origin:ln().getBoundingClientRect()};
});
function previewIV(d,reference){
 const L=ln();
 if(d.el.nextElementSibling!==reference)lflip(()=>L.insertBefore(d.el,reference),d.el,true);
}
function restoreIV(d){
 const next=d.originalNext;
 previewIV(d,next?.parentNode===ln()?next:null);
}
document.addEventListener("pointermove",e=>{if(!SD||e.pointerId!==SD.id)return;if(!SD.el.isConnected){SD=null;return}
if(!SD.on){if(Math.hypot(e.clientX-SD.sx,e.clientY-SD.sy)<4)return;SD.on=true;SD.el.classList.add("drag");try{SD.el.setPointerCapture(SD.id)}catch(_){ERR(_)}}
e.preventDefault();
 const previousDrop=SD.ivDrop;
 SD.ivDrop=null;
 if(SD.targets.length){
  // Use the pre-drag geometry so moving a neighbor does not move the threshold.
  const layout=ln().getBoundingClientRect();
  const x=e.clientX-layout.left+SD.origin.left+(SD.iv?0:SD.width/2-SD.ox);
  const y=e.clientY-layout.top+SD.origin.top+(SD.iv?0:SD.height/2-SD.oy);
  for(const target of SD.targets){
   const r=target.rect;
   const hit=ivHit(x,y,r),offset=x-(r.left+r.width/2);
   const right=SD.iv&&previousDrop?.block===target.block&&Math.abs(offset)<6
    ?previousDrop.after:offset>=0;
   target.block.classList.toggle("dpa",hit&&right);
   target.block.classList.toggle("dpb",hit&&!right);
   if(hit&&!SD.ivDrop)SD.ivDrop={...target,right,after:SD.iv?right:!right};
  }
  if(SD.ivDrop){
   const {block,right}=SD.ivDrop;
   const reference=right?block.nextElementSibling:block;
   if(reference!==SD.el)previewIV(SD,reference);
   place(e);
   return;
  }
  if(SD.iv||previousDrop)restoreIV(SD);
  if(SD.iv){place(e);return;}
 }
const Z_=window.ZM||1,L=ln(),lr=L.getBoundingClientRect(),px=(e.clientX-lr.left)/Z_,py=(e.clientY-lr.top)/Z_,S=[...L.children].filter(x=>x!==SD.el).map(x=>({x,l:x.offsetLeft,t:x.offsetTop,w:x.offsetWidth,h:x.offsetHeight}));
const rows=[];S.forEach((s,i)=>{const r=rows[rows.length-1];if(!r||s.l<=S[i-1].l)rows.push({b:s.t+s.h,it:[s]});else{r.b=Math.max(r.b,s.t+s.h);r.it.push(s)}});
let idx=0;for(let ri=0;ri<rows.length;ri++){const r=rows[ri];if(py>r.b+4&&ri<rows.length-1){idx+=r.it.length;continue}r.it.forEach(s=>{if(s.l+s.w/2<px)idx++});break}
const cur=[...L.children].indexOf(SD.el);
if(idx!==cur&&!(SD.lk&&(performance.now()-SD.lk.t<220||Math.hypot(e.clientX-SD.lk.x,e.clientY-SD.lk.y)<14))){SD.lk={t:performance.now(),x:e.clientX,y:e.clientY};lflip(()=>L.insertBefore(SD.el,S[idx]?S[idx].x:null),SD.el)}
place(e)});
const end=e=>{if(!SD||(e&&e.pointerId!==SD.id))return;const d=SD;SD=null;if(!d.on)return;const el=d.el,L=ln();el.classList.remove("drag");
const once=ev=>{ev.stopPropagation();ev.preventDefault()};document.addEventListener("click",once,{capture:true,once:true});setTimeout(()=>document.removeEventListener("click",once,true),0);
d.targets.forEach(x=>x.block.classList.remove("dpa","dpb"));
if(d.iv&&!d.ivDrop||d.ivDrop&&e?.type==="pointercancel"){
 restoreIV(d);
 const transform=el.style.transform;
 el.style.transform="";
 if(stAnimOk(L))el.animate([{transform},{transform:"none"}],{duration:280,easing:SEASE});
 return;
}
if(d.ivDrop){
 el.style.transform="";
 const {iv,pd,after}=d.ivDrop;
 moveIVAtPD(iv,pd,after);
 return;
}
const children=[...L.children],i1=children.indexOf(el);
const a=entBy(el.dataset.seq);
let pv=el.previousElementSibling,nx=el.nextElementSibling;
while(pv?.classList.contains("ivpre"))pv=pv.previousElementSibling;
while(nx?.classList.contains("ivpre"))nx=nx.nextElementSibling;
if(i1!==d.i0&&a&&(pv||nx)){L.dataset.h="";const b=entBy((pv||nx).dataset.seq);if(b&&stMove(a,b,!!pv)!==false)return;el.style.transform="";stRows();return}
const tr=el.style.transform;el.style.transform="";if(stAnimOk(L))el.animate([{transform:tr},{transform:"none"}],{duration:200,easing:SEASE})};
document.addEventListener("pointerup",end);document.addEventListener("pointercancel",end)}
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&(e.key=="z"||e.key=="я"||e.code=="KeyZ")&&!e.target.matches("input:not([type=checkbox]),textarea")){e.preventDefault();undo()}});

depDef();defCol();upd();

$$('link[rel="icon"],link[rel="apple-touch-icon"]').forEach(l=>{if(l.parentNode!==document.head)document.head.append(l)});
// шрифт IBM Plex Sans встроен в файл (css/fonts.css) — загрузка с Google больше не нужна
let DBL=null;(async()=>{try{const c=window.claude;if(!c||!c.use)return;const[db,u]=await Promise.all([c.use("db"),c.use("user")]);if(!db||!u)return;const id=await u.id();if(!id)return;const ref=db.collection("data/users/"+id).doc("lists"),sn=await ref.get();DBL=ref;const d=sn.exists&&sn.data();if(d&&typeof d.L=="string"){const o=JSON.parse(d.L);if(o&&typeof o=="object"){LS=o;try{localStorage.setItem("kagL",d.L)}catch(_){ERR(_)}ANSET(LS.pz&&LS.pz.an||{});relist();upd();if(window.TIPSYNC)TIPSYNC();if(window.ORDSYNC)ORDSYNC()}}else if(Object.keys(LS).length)ref.set({L:JSON.stringify(LS)}).catch(()=>{})}catch(_){ERR(_)}})();

/* Давление баллона/стента: «1820» → «18-20», «18 20» / «18/20» / «18–20» → «18-20» (при уходе из поля).
   Только явный диапазон: две части, первая меньше второй, вторая не больше 40 атм. */
const ATMN=v=>{const s=String(v).trim(),m=s.match(/^(\d{1,2})(?:\s*[-–—\/ ]\s*|)(\d{2})$/);if(!m)return s===String(v)?v:s;const a=+m[1],b=+m[2];if(!m[0].match(/\D/)&&s.length<3)return v;return a>=4&&a<b&&b<=40?a+"-"+b:v};
document.addEventListener("change",e=>{const t=e.target;if(!t||!t.matches||!t.matches("input.atm"))return;const v=ATMN(t.value);if(v===t.value)return;t.value=v;if(t.hasAttribute("data-pressure-manual"))t.setAttribute("data-pressure-manual",v);t.dispatchEvent(new Event("input",{bubbles:true}))},true);

/* 4.27: «2 этап» выключен — «без описания КАГ» тоже выключается (до общего обработчика, чтобы отмена была одним шагом) */
document.addEventListener("change",e=>{const t=e.target;if(!t)return;if(t.id=="st2"&&!t.checked){const n=$("#nkg");if(n)n.checked=false}/* 4.28: «без описания КАГ» доступна сразу и включает «2 этап» */if(t.id=="nkg"&&t.checked){const s=$("#st2");if(s)s.checked=true}/* 4.28: «2 этап» включает стентирование; выключили стентирование — выключаются «2 этап» и «без описания КАГ» */if((t.id=="st2"||t.id=="nkg")&&t.checked){const s=$("#stent");if(s)s.checked=true}if(t.id=="stent"&&!t.checked){for(const id of ["#st2","#nkg"]){const x=$(id);if(x)x.checked=false}}},true);

// Insert an independent cutting balloon right after the selected ordinary
// predilatation. Copy only the anatomical site, not the ordinary balloon data.
function addCutAfterPre(target){
 const sr=target.closest(".srow");let card,ok=false;const oldQ=QK;
 const prior=$$(".eord,.epo,.bord,.ford,.evo,.tao,.gpo").map(f=>[f,f.value]);
 QK=1;
 try{
  addSt(sr,entKey(target));card=$$(".ent",sr).pop();
  for(const name of ["es","egb","eo2","ean"]){
   const from=$$("."+name,target);$$("."+name,card).forEach((el,i)=>el.checked=!!from[i]?.checked);
  }
  for(const name of ["tr1","etx","ebf","pre2on"]){const f=$("."+name,card);if(f)f.checked=false}
  BAPT(card,true);card.dataset.cutAfter=target.dataset.seq;$(".bap-cut",card).checked=true;upd(1);
  const pd=(window.PDL||[]).find(g=>g.L.some(e=>e.el===target));
  if(pd){const anchor=$(".epo",pd.L[0].el);stMove(card,anchor,true,true);
   const blocks=stBlocks(),i=blocks.findIndex(b=>b.pd?.L.some(e=>e.el===target)),j=blocks.findIndex(b=>b.L.includes(card)),k=blocks.findIndex(b=>!b.pd&&b.L.includes(target));
   ok=i>=0&&j===i+1&&j<k;
  }
  if(!ok){card.remove();prior.forEach(([f,v])=>f.value=v);upd(1)}
 }finally{QK=oldQ}
 upd();if(ok){const f=$(".eb",card);f.focus();f.select()}
 return ok;
}
