/* Case-scoped observations for the internal PCI preview. Never write into
   LES, KAG findings, device ownership or the procedural ribbon. */
// The existing BG field accepts one percentage or a range. Mirror only
// an actual recorded value; never import its legacy rendering fallback.
const rpoMeasuredOrigin=raw=>{
 const m=/^(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?$/.exec(String(raw??"").trim());
 if(!m||Number(m[1])===0||m[2]&&Number(m[2])<Number(m[1]))return "";
 return m[2]?m[1]+"-"+m[2]:m[1];
};
// Keep the preview and draft/clipboard guard on the same definition of
// an observation. Explicit "0" and not-yet-supported findings are entered
// data; merely revealing a panel or choosing a source is not.
const rpoHasFindings=d=>!!(d&&(d.percent.some(Boolean)||d.links.some(Boolean)||d.originPercent!==""||d.diam!==""||d.tort!==""||d.old.some(Boolean)||Object.values(d.findings??{}).some(v=>v.some(Boolean))||
 d.multiple||d.diamSites?.some(Boolean)||d.tortSites?.some(Boolean)||d.restenosis?.some(Boolean)||d.oldSingle||
 d.aneDiameter||d.ectDiameter||d.aneShape||d.aneThrombus||d.ttg||d.thrombusPercent?.some(Boolean)||d.bif?.active));
// Only explicitly recorded old implant thirds count; the native renderer's
// absent-location fallback is not a recorded implant. Keep its known physical
// record separate from newly discovered RPO implants and their evaluations.
function rpoKnownOld(k){
 const r=row(k),o=r&&R0(r);if(!o?.stn)return {mask:[false,false,false],signature:""};
 return {mask:o.ss.slice(0,3),signature:JSON.stringify([k,o.ss,o.singleStent,!!o.sost,!!o.str,o.str?o.strb:null])};
}
function rpoForkRoute(g,k,b){
 const a=g.arteries[b],p=g.arteries[k];
 return a?.status==="mapped"&&a.parent===k&&a.ostium&&p?.ostium&&
  KAGAnatomy.ostiumKey(a.ostium)===KAGAnatomy.ostiumKey(p.ostium)&&anatomyTransitionCompatible(k,b);
}
function rpoForkOptions(k){
 if(!["tr","pm","ov","pka"].includes(k)||k==="pka"&&leftDominance()||!anatomyDiagnosticForkCompatible(k))return [];
 const g=KAGAnatomy.live();
 // The terminal parent snapshot is authoritative even when explicitly
 // empty. A later anomaly projection can reveal the legacy hk fallback
 // and claim ownership of a hide: that cannot add an omitted daughter.
 // Always keep the actual current route/ostium checks below.
 const before=row(k)?.dataset.rpoForkBefore,terminal=["tr","pka"].includes(k);
 const observedBranch=b=>terminal?
  before!==undefined?before.split(",").includes(b)&&(vis(b)||OZ(b)):vis(b)&&!row(b)?.hidden:
  vis(b)||OZ(b)&&KAGAnatomy.hasRecords()&&row(b)?.dataset.anomalyOccluded==="1";
 const eligible=b=>observedBranch(b)&&rpoForkRoute(g,k,b);
 const keys=k==="tr"?["pm","ov"]:k==="pka"?["zbv","zmzhv"]:SBK[k];
 const sets=k==="tr"||k==="pka"?(keys.every(eligible)?[keys]:[]):keys.filter(eligible).map(b=>[b]);
 return sets.map(bs=>({value:bs.join("|"),label:bs.map(BNm).join(" / "),signature:JSON.stringify(bs.map(b=>[b,g.arteries[b].path,KAGAnatomy.ostiumKey(g.arteries[b].ostium)]))}));
}
// The old native ostial/terminal controls may retain stale values after
// switching to an in-stent occlusion. Its marked implant segments are the
// effective site, both for mirrors and for text.
function rpoEffectiveSite(o){
 const inStent=o.ocs||o.ocx,fromOstium=!inStent&&o.oost;
 const mask=(inStent?o.ss:o.oc).slice(0,3);
 if(fromOstium)mask[0]=true;
 return {inStent,fromOstium,mask,terminal:!inStent&&o.oterm};
}
// A primary TA on an acute occlusion uses the same physical thirds as
// the RPO panel. Hidden native thirds do not locate an in-stent procedure.
function rpoPrimaryTaIx(o){
 if(!o?.occ||o.ot!=="a")return null;
 const ix=rpoEffectiveSite(o).mask.flatMap((v,i)=>v?[i]:[]);
 return ix.length?ix:null;
}
// Record the site even before RPO is opened. BG result and aspiration
// amount can change without altering the physical operation's identity.
function rpoPrimaryTaSite(k){
 const r=row(k),o=r&&R0(r);
 if(!o)return "";
 const {inStent,fromOstium,mask,terminal}=rpoEffectiveSite(o),a=KAGAnatomy.live().arteries[k];
 const disease=o.occ?[o.ot,mask,fromOstium,terminal,inStent?(o.ocs?o.ocsg:o.ocxg):null]:
  [o.th,o.ths,o.tv.map(v=>v!=null),o.ths?o.ss:null,LES(o)];
 return JSON.stringify([a?.path??null,a?.ostium?KAGAnatomy.ostiumKey(a.ostium):null,disease]);
}
// Source references name a physical event and its effective vessel/site,
// never a displayed ordinal, text fragment, or an inferred final TIMI.
function rpoTaRef(x,primaryEpoch){
 const id=x.prim?primaryEpoch:x.id;
 return id?JSON.stringify([id,x.k,x.ix]):null;
}
function rpoSourcePlan(d,trace){
 const source=d.source,a=trace?.bg&&trace.wire?trace.ta:[],kind=source.kind;
 const choices=kind==="dilation"?(trace?.bg&&trace.wire?trace.dilation??[]:[]):kind==="ta"?a.filter(e=>["1","2","3"].includes(e.grade)):kind==="micro"&&source.position==="ta"?a:[];
 const candidate=source.lost?null:source.ref?choices.find(e=>e.ref===source.ref):
  choices.length===1&&(kind==="dilation"||kind==="micro"||["2","3"].includes(choices[0].grade))?choices[0]:null;
 const needsChoice=kind==="ta"&&candidate&&(candidate.grade==="1"&&!source.low||
  choices.length>1&&!source.manual)||kind==="dilation"&&candidate&&choices.length>1&&!source.manual;
 const picked=needsChoice?null:candidate;
 const positionOK=trace?.bg&&trace.wire;
 const slot=kind==="ta"||kind==="dilation"?picked:kind==="micro"&&positionOK?
  source.position==="ta"?picked:source.position==="wire"?trace.wire:trace.bg:null;
 return {choices,picked,slot,auto:!source.ref&&!!picked,wire:!!positionOK,bg:!!positionOK,ta:a.length>0,
  reconfirm:kind==="ta"&&a.some(e=>e.stale&&(!source.ref||e.ref===source.ref))};
}
// Capture existing physical terminal daughters before the ordinary change
// handler hides them. The case-local DOM snapshot participates in Undo/reset.
// A deliberately hidden daughter and the legacy fallback list are not evidence.
document.addEventListener("change",e=>{
 const t=e.target;if(!t.matches?.(".row:not(.grow) .occ"))return;
 const r=t.closest(".row"),k=r.dataset.k,children=k==="tr"?["pm","ov"]:k==="pka"?["zbv","zmzhv"]:null;
 if(!children)return;
 if(!t.checked){delete r.dataset.rpoForkBefore;return}
 // Snapshot before either the native or anomaly-driven hide; do not
 // substitute projection ownership for what was actually visible.
 const g=KAGAnatomy.live();
 r.dataset.rpoForkBefore=children.filter(b=>vis(b)&&!row(b).hidden&&rpoForkRoute(g,k,b)).join(",");
},true);
const PostOcclusion=(()=>{
 const title="Русло за окклюзией";
 let preview=new Map(),sources=new Map(),taEpoch=0;
 const third=["П","С","Д"],thirdName=["проксимальная треть","средняя треть","дистальная треть"];
 const sourceTypes=[["ta","После ТА"],["dilation","После дилатации"],["micro","Микрокатетер"]];
 const sourcePositions=[["wire","После проводника"],["bg","После бужирования"],["ta","После ТА"]];
 const pills=(label,kind,values)=>'<span class="diameter-capsule" role="group" aria-label="'+label+'">'+
  values.map(([v,t])=>'<button type="button" class="sm" data-rpo-action="'+kind+'" data-value="'+v+'" aria-pressed="false">'+t+'</button>').join("")+'</span>';
 const thirds=()=>third.map((t,i)=>[i,t]);
 const mini=(label,kind,values)=>'<div class="rpo-detail" data-rpo-detail="'+kind+'" hidden><b>'+label+'</b>'+pills("Локализация: "+label,kind+"-site",thirds())+pills(label,kind,values)+'</div>';
 const morphInput=(key,label,extra="")=>'<label class="rpo-measure">'+label+' <input class="nofl" data-rpo-morph="'+key+'" '+extra+' autocomplete="off" placeholder="—"></label>';
 const oldFields='<div class="rpo-detail" data-rpo-detail="old" hidden><b>Ранее установленный стент</b>'+pills("Локализация старого стента","old",thirds())+
  '<span class="rpo-known-note" hidden>Отмечен в КАГ</span>'+pills("Количество новых находок","old-single",[["1","Один стент"]])+
  '<div class="rpo-restenosis-row"><span>Рестеноз, %</span>'+third.map((t,i)=>'<label>'+t+' <input class="nofl" data-rpo-restenosis="'+i+'" inputmode="decimal" maxlength="9" placeholder="—" autocomplete="off" aria-label="Рестеноз, '+thirdName[i]+' (%)"></label>').join("")+'</div><div class="rpo-old-conflict" hidden><small>Изменились сведения о старом стенте в КАГ. Прежняя оценка не перенесена.</small> <button type="button" class="sm" data-rpo-action="old-clear">Очистить сведения о стенте</button></div></div>';
 const bifFields='<div class="rpo-detail rpo-bif-field"><b>Бифуркация</b>'+pills("Бифуркационное поражение","bif",[["1","Бифуркация"]])+
  '<span class="rpo-bif-extra" hidden>'+pills("Локализация бифуркации","bif-site",thirds())+'<select class="nofl" data-rpo-branch aria-label="Ветвь бифуркации"><option value="">Ветвь</option></select>'+morphInput("medina","Medina",'inputmode="numeric" maxlength="3"')+'</span></div>';
 const segments=third.map((t,i)=>'<input class="rpo-segment nofl" data-rpo-segment="'+i+'" inputmode="decimal" placeholder="'+t+'" maxlength="9" autocomplete="off" aria-label="Стеноз, '+thirdName[i]+' (%)">'+
   (i<2?'<label class="c lkw" title="На протяжении"><input type="checkbox" class="nofl" data-rpo-link="'+i+'" aria-label="На протяжении: '+t+'–'+third[i+1]+'">↔</label>':"")).join("");
 const minor=([k,label])=>'<button type="button" class="c" data-rpo-action="details" data-value="'+k+'" aria-expanded="false">'+label+'</button>';
 const controls=[["diam","Диаметр"],["tort","Извитость"],["old","Ранее уст. стент"],["more","+"]];
 const choices=(list)=>list.map(([i,s])=>'<button type="button" data-rpo-action="'+(list===sourceTypes?"source":"position")+'" data-value="'+i+'" aria-pressed="false">'+s+'</button>').join("");
 const more=[["ane","Аневризма"],["ect","Эктазия"],["thrombus","Пристеночный тромбоз"],["unev","Неровность контуров"]];
 const moreFields=more.map(([k,label])=>'<div class="rpo-detail"><b>'+label+'</b><span class="diameter-capsule" role="group" aria-label="'+label+'">'+
  third.map((t,i)=>'<button type="button" class="sm" data-rpo-action="finding" data-kind="'+k+'" data-value="'+i+'" aria-pressed="false">'+t+'</button>').join("")+'</span>'+
  (k==="ane"?'<span class="rpo-morph-extra" data-rpo-dependent="ane">'+pills("Форма аневризмы","ane-shape",[["sac","Мешотчатая"],["fus","Веретенообразная"]])+morphInput("aneDiameter","До, мм",'inputmode="decimal" maxlength="6"')+pills("Тромб в аневризме","ane-thrombus",[["1","Тромб"]])+'</span>':
   k==="ect"?'<span class="rpo-morph-extra" data-rpo-dependent="ect">'+morphInput("ectDiameter","До, мм",'inputmode="decimal" maxlength="6"')+'</span>':
   k==="thrombus"?'<span class="rpo-morph-extra" data-rpo-dependent="thrombus"><label>TTG <select class="nofl" data-rpo-morph="ttg"><option value="">—</option>'+[1,2,3,4].map(v=>'<option>'+v+'</option>').join("")+'</select></label><span>Сужение, %</span>'+third.map((t,i)=>'<label>'+t+' <input class="nofl" data-rpo-thrombus-percent="'+i+'" inputmode="decimal" maxlength="9" placeholder="—" autocomplete="off" aria-label="Сужение тромбом, '+thirdName[i]+' (%)"></label>').join("")+'</span>':"")+'</div>').join("");
 const zoneField='<span class="rpo-occluded" hidden><label>Стеноз до, % <input class="nofl" data-rpo-occluded inputmode="decimal" maxlength="9" autocomplete="off" placeholder="—" title="Стеноз в зоне окклюзии, %"></label></span>';
 const button='<button type="button" class="sm rpo-toggle" aria-label="'+title+'" aria-expanded="false" title="'+title+'" data-rpo-action="toggle" hidden><span aria-hidden="true"></span></button>';
 const panel=k=>'<div class="rpo-wrap" data-rpo-artery="'+k+'"><input class="rpo-state" type="hidden"><div class="rpo-conflict" role="status" hidden><span>Изменилась локализация или способ наблюдения. Данные не перенесены.</span><button type="button" class="sm" data-rpo-action="clear">Очистить черновик</button></div><section class="rpo-panel" id="rpo-'+k+'" aria-label="'+title+'" hidden>'+
  '<div class="rpo-source" hidden><span>Русло визуализировано</span><span class="diameter-capsule" role="group" aria-label="Источник наблюдения">'+choices(sourceTypes)+'</span></div>'+
  '<div class="rpo-position" hidden><span>Порядок манипуляции</span><span class="diameter-capsule" role="group" aria-label="Когда введён микрокатетер">'+choices(sourcePositions)+'</span></div>'+
  '<div class="rpo-ta-choice" hidden><span>Тромбаспирация</span><span class="diameter-capsule" role="group" aria-label="Выбор тромбаспирации"></span></div>'+
  '<div class="rpo-dilation-choice" hidden><span>Дилатация</span><span class="diameter-capsule" role="group" aria-label="Выбор БК дилатации"></span></div>'+
  '<b class="rpo-heading"></b>'+
  '<div class="rpo-observed"><span class="sgw rpo-capsule"><span class="sg"><span class="l rpo-ostium" title="Исходная локализация, только для чтения">устье</span>'+segments+'</span></span><span class="rpo-tools">'+controls.map(minor).join("")+'<button type="button" class="c rpo-multiple" data-rpo-action="multiple" data-value="1" aria-pressed="false" title="Множественные участки стеноза">мн</button></span></div>'+
  mini("Диаметр","diam",[["small","менее 2 мм"],["about","около 2 мм"]])+
  mini("Извитость","tort",[["","Нет отметки"],["moderate","Умеренная"],["marked","Выраженная"]])+
  oldFields+
  '<div data-rpo-detail="more" class="rpo-extra" hidden>'+moreFields+bifFields+'</div>'+
  '<div class="rpo-draft" role="status" hidden><span class="rpo-status"></span><button type="button" class="sm" data-rpo-action="clear">Очистить черновик</button></div></section></div>';
 const spans=rpoHasFindings;
 const entered=d=>!!(d&&(spans(d)||d.source.kind));
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const emptySites=()=>[false,false,false],emptyValues=()=>["","",""];
 const fresh=anchor=>({v:1,anchor,source:{kind:"",ref:null,position:""},percent:emptyValues(),links:[false,false],originPercent:"",diam:"",tort:"",diamSites:emptySites(),tortSites:emptySites(),multiple:false,old:emptySites(),oldSingle:false,oldAnchor:null,restenosis:emptyValues(),aneDiameter:"",ectDiameter:"",aneShape:"",aneThrombus:false,ttg:"",thrombusPercent:emptyValues(),bif:{active:false,site:"",branch:"",signature:"",code:""},findings:Object.fromEntries(more.map(([k])=>[k,emptySites()]))});
 function read(wrap){const raw=$(".rpo-state",wrap).value;if(!raw)return null;try{const stored=JSON.parse(raw);if(stored?.v!==1)return null;const def=fresh(stored.anchor),d={...def,...stored,findings:{...def.findings,...stored.findings},bif:{...def.bif,...stored.bif}};return entered(d)?d:null}catch(_){return null}}
 function write(wrap,d){$(".rpo-state",wrap).value=entered(d)?JSON.stringify(d):""}
 function mount(sr){
  const k=sr.dataset.k;if(k.startsWith("g_"))return;
  const w=$(".bgw",sr);if(!w||$(".rpo-wrap",sr))return;
  w.insertAdjacentHTML("beforeend",zoneField+button);$(".rpo-toggle",w).setAttribute("aria-controls","rpo-"+k);
  $(".acs",sr).insertAdjacentHTML("beforeend",panel(k));
 }
 function state(k){
  const r=row(k),s=$('.srow[data-k="'+k+'"]'),acs=s&&$(".acs",s);
  if(!r||!s||!acs||s.classList.contains("hid")||r.classList.contains("hid")||r.hidden||acs.hidden||!on("stent")||!on("oks"))return null;
  const o=R0(r),graph=KAGAnatomy.live(),a=graph.arteries[k];
  if(!o.occ||o.ot!=="a"||!arteryAvailable(k)||a?.status!=="mapped"||!a.ostium)return null;
  const {inStent,fromOstium,mask,terminal}=rpoEffectiveSite(o);
  if(terminal)return null;
  const bg=$(".bug",acs).value;
  if(mask.length!==3||mask[2]||!mask.some(Boolean)||!["+","t","-"].includes(bg))return null;
  // Changed location/ostial topology/source mode cannot silently inherit a draft.
  // Keep the baseline BG percent as a single reference, never copy into draft JSON.
  return {anchor:{artery:k,route:[...a.path],ostium:KAGAnatomy.ostiumKey(a.ostium),occluded:mask,fromOstium,
    inStent:inStent?(o.ocs?o.ocsg:o.ocxg):null,mode:bg==="-"?"failed":"success"},
    bg,percent:bg==="+"?rpoMeasuredOrigin($(".bp",acs).value):""};
 }
 const spanEnd=s=>s.anchor.occluded.lastIndexOf(true);
 // A boundary link is an extension of a measured origin, not a second
 // measurement. Once that origin becomes unavailable, remove the link from
 // the case model (not just the DOM checkbox). Undo restores its old snap.
 function normalize(d,s){
  if(!d)return d;
  const sameAnchor=!!s&&same(d.anchor,s.anchor);
  const end=d.anchor.occluded.lastIndexOf(true);
  const hasOrigin=sameAnchor&&(s.bg!=="-"?!!s.percent:
    ["ta","dilation"].includes(d.source.kind)&&!!d.originPercent);
  if(end>=0&&end<d.links.length&&!hasOrigin)d.links[end]=false;
  for(let i=0;i<end&&i<d.links.length;i++)d.links[i]=false;
  if(sameAnchor&&d.bif.active&&d.bif.branch&&!d.bif.lost&&!rpoForkOptions(d.anchor.artery).some(b=>b.value===d.bif.branch&&b.signature===d.bif.signature))d.bif.lost=true;
  // A deleted/changed known implant is not the same occurrence when a
  // similar record is recreated. Latch invalidation in the case draft
  // across a return to the same signature, including an anchor conflict.
  // Undo restores the previous serialized draft; only explicit clearing
  // of these old-stent observations enables a new assessment.
  if((d.old.some(Boolean)||d.restenosis.some(Boolean))&&d.oldAnchor!==rpoKnownOld(d.anchor.artery).signature)d.oldLost=true;
  if(!sameAnchor&&!spans(d))return null;
  return entered(d)?d:null;
 }
 const checkedAttr=(e,name,b)=>e.setAttribute(name,String(!!b));
 function sourceControls(section,d,facts){
  const dilation=d?.source.kind==="dilation",chooser=$(dilation?".rpo-dilation-choice":".rpo-ta-choice",section),group=$(".diameter-capsule",chooser);
  $(dilation?".rpo-ta-choice":".rpo-dilation-choice",section).hidden=true;
  const c=facts?.choices??[],picked=facts?.picked;
  const show=!!d&&(c.length>1||c.length===1&&!picked);
  chooser.hidden=!show;
  if(!show)return;
  const sig=JSON.stringify(c.map(e=>[e.ref,e.grade,e.rank,e.site,e.label,e.ref===picked?.ref]));
  if(group.dataset.rpoKey===sig)return;
  group.dataset.rpoKey=sig;
  group.replaceChildren(...c.map(e=>{
   const b=document.createElement("button"),grade=["0","I","II","III"][Number(e.grade)];
   b.type="button";b.dataset.rpoAction=dilation?"dilation":"ta";b.dataset.value=e.ref;
   b.textContent=dilation?e.label:"ТА № "+e.rank+" · "+e.site+(e.grade&&grade?" · TIMI "+grade:"");
   b.setAttribute("aria-pressed",String(e.ref===picked?.ref));return b;
  }));
 }
 function update(wrap,s,d){
  const sr=wrap.closest(".srow"),toggle=$(".rpo-toggle",sr),section=$(".rpo-panel",wrap),conflict=$(".rpo-conflict",wrap);
  const matches=!!(s&&(!d||same(s.anchor,d.anchor))),canOpen=matches&&!toggle.hidden;
  const isOpen=canOpen&&wrap.dataset.open==="1";
  section.hidden=!isOpen;conflict.hidden=!d||matches;checkedAttr(toggle,"aria-expanded",isOpen);
  const name=ag(wrap.dataset.rpoArtery)?.n??wrap.dataset.rpoArtery;$(".rpo-heading",section).textContent=title+" · "+name;
  $(".rpo-occluded",sr).hidden=!isOpen||s?.bg!=="-";
  if(!matches)return;
  const end=spanEnd(s),failed=s.bg==="-",kind=failed&&d?d.source.kind:"",micro=kind==="micro";
  const explicitOrigin=failed&&!!kind&&!micro;
  const originPercent=failed?d?.originPercent??"":s.percent;
  $(".rpo-source",section).hidden=!failed;
  $(".rpo-position",section).hidden=!micro;
  const zone=$("[data-rpo-occluded]",sr);
  zone.disabled=!explicitOrigin;
  if(zone!==document.activeElement)zone.value=explicitOrigin?originPercent:"";
  for(const e of $$("[data-rpo-action=source]",section)){
   checkedAttr(e,"aria-pressed",e.dataset.value===kind);e.disabled=spans(d)&&!!kind&&e.dataset.value!==kind;
   if(e.disabled)e.title="Чтобы сменить источник, сначала очистите наблюдение";else e.removeAttribute("title");
  }
  const facts=sources.get(sr.dataset.k);
  for(const e of $$("[data-rpo-action=position]",section)){
   const v=e.dataset.value;
   e.hidden=!!facts&&!facts[v]&&d?.source.position!==v;
   e.disabled=e.hidden||!!facts&&!facts[v];
   checkedAttr(e,"aria-pressed",v===d?.source.position);
  }
  sourceControls(section,failed?d:null,facts);
  $(".rpo-ostium",section).dataset.occluded=s.anchor.fromOstium?"1":"0";
  for(const e of $$("[data-rpo-segment]",section)){
   const i=+e.dataset.rpoSegment,blocked=i<=end,mirror=!failed&&s.anchor.occluded[i];
   e.readOnly=mirror;e.disabled=blocked&&!mirror;
   e.tabIndex=blocked?-1:0;
   if(e!==document.activeElement)e.value=mirror?s.percent:blocked?"":d?.percent[i]??"";
   e.title=mirror?"По полю «стеноз до, %» после бужирования":blocked?"Этот сегмент нельзя редактировать":"Стеноз, "+thirdName[i]+" (%)";
   e.dataset.sev=mirror?"oc":rpoMeasuredOrigin(e.value)?num(e.value)>=70?"hi":num(e.value)>=50?"mid":"":"";
  }
  for(const e of $$("[data-rpo-link]",section)){
   const i=+e.dataset.rpoLink;
   e.disabled=i<end||(i===end&&(micro||!originPercent));
   e.checked=!e.disabled&&!!d?.links[i];
  }
  for(const e of $$("[data-rpo-action=details]",section)){
   const open=wrap.dataset.detail===e.dataset.value;
   checkedAttr(e,"aria-expanded",open);
   $('[data-rpo-detail="'+e.dataset.value+'"]',section).hidden=!open;
  }
  const k=wrap.dataset.rpoArtery,known=rpoKnownOld(k),oldConflict=!!d&&(d.old.some(Boolean)||d.restenosis.some(Boolean))&&(d.oldLost||d.oldAnchor!==known.signature);
  $("[data-rpo-action=details][data-value=diam]",section).hidden=!ag(k)?.d;
  if(!ag(k)?.d)$('[data-rpo-detail="diam"]',section).hidden=true;
  for(const key of ["diam","tort"]){
   for(const e of $$("[data-rpo-action="+key+"]",section))checkedAttr(e,"aria-pressed",!!d&&d[key]===e.dataset.value);
   for(const e of $$("[data-rpo-action="+key+"-site]",section)){const i=+e.dataset.value;e.disabled=i<=end;checkedAttr(e,"aria-pressed",!e.disabled&&!!d?.[key+"Sites"][i])}
  }
  for(const e of $$("[data-rpo-action=old]",section)){
   const i=+e.dataset.value;e.dataset.rpoKnown=known.mask[i]?"1":"0";e.disabled=i<=end||known.mask[i]||oldConflict;
   checkedAttr(e,"aria-pressed",!!known.mask[i]||!!d?.old[i]);e.title=known.mask[i]?"Ранее указан в КАГ":i<=end?"Этот сегмент не визуализирован":"Впервые выявленный стент";
  }
  $(".rpo-known-note",section).hidden=!known.mask.some(Boolean);
  $(".rpo-old-conflict",section).hidden=!oldConflict;
  const one=$("[data-rpo-action=old-single]",section);one.hidden=!(d?.old[1]&&(d.old[0]||d.old[2]));checkedAttr(one,"aria-pressed",!!d?.oldSingle);one.disabled=oldConflict;
  for(const e of $$("[data-rpo-restenosis]",section)){const i=+e.dataset.rpoRestenosis;e.disabled=i<=end||oldConflict||!(known.mask[i]||d?.old[i]);if(e!==document.activeElement)e.value=d?.restenosis[i]??""}
  for(const e of $$("[data-rpo-action=finding]",section)){
   const i=+e.dataset.value;e.disabled=i<=end;checkedAttr(e,"aria-pressed",!e.disabled&&!!d?.findings?.[e.dataset.kind]?.[i]);
  }
  for(const e of $$("[data-rpo-dependent]",section))e.hidden=!d?.findings[e.dataset.rpoDependent].some(Boolean);
  for(const e of $$("[data-rpo-thrombus-percent]",section)){const i=+e.dataset.rpoThrombusPercent;e.disabled=i<=end||!d?.findings.thrombus[i];if(e!==document.activeElement)e.value=d?.thrombusPercent[i]??""}
  for(const e of $$("[data-rpo-action=ane-shape]",section))checkedAttr(e,"aria-pressed",d?.aneShape===e.dataset.value);
  checkedAttr($("[data-rpo-action=ane-thrombus]",section),"aria-pressed",!!d?.aneThrombus);
  const many=$("[data-rpo-action=multiple]",section);many.hidden=!d?.links.some(Boolean)&&!d?.multiple;checkedAttr(many,"aria-pressed",!!d?.multiple);
  // Only actual mapped native children, not every name in the catalog.
  const branches=rpoForkOptions(k),fork=$(".rpo-bif-field",section),bif=d?.bif;
  fork.hidden=!branches.length&&!bif?.active;$(".rpo-bif-extra",fork).hidden=!bif?.active;
  const bt=$("[data-rpo-action=bif]",fork);bt.disabled=!branches.length&&!bif?.active;checkedAttr(bt,"aria-pressed",!!bif?.active);
  for(const e of $$("[data-rpo-action=bif-site]",fork)){const i=+e.dataset.value;e.disabled=i<=end||(["tr","pka"].includes(k)&&i!==2);checkedAttr(e,"aria-pressed",!e.disabled&&bif?.site===e.dataset.value)}
  const select=$("[data-rpo-branch]",fork),sig=JSON.stringify(branches.map(b=>[b.value,b.label]));
  if(select.dataset.rpoKey!==sig){select.dataset.rpoKey=sig;select.replaceChildren(new Option("Ветвь",""),...branches.map(b=>new Option(b.label,b.value)))}
  select.value=bif?.lost?"":bif?.branch??"";select.disabled=!branches.length;
  for(const e of $$("[data-rpo-morph]",section)){const key=e.dataset.rpoMorph;if(e!==document.activeElement)e.value=key==="medina"?bif?.code??"":d?.[key]??""}
  $(".rpo-draft",section).hidden=!d;
  const need=failed&&!kind&&spans(d);
  $(".rpo-draft",section).dataset.needsSource=String(need);
  status(section,wrap.dataset.rpoArtery,d,need);
 }
 // The status text is informative only. ClinicalExport independently
 // requires the proof of the actual emitted observation for every draft.
 function sourceProblem(k,d,need,facts=sources.get(k)){
  const name=ag(k)?.n??k,kind=d?.source.kind;
  const source="[data-rpo-action=source]:not(:disabled)";
  const issue=(message,selector=source,extra={})=>({k,message,selector,...extra});
  if(need||d?.anchor.mode==="failed"&&!kind&&spans(d))return issue("Укажите этап визуализации русла "+name+".");
  if(d?.anchor.mode!=="failed"||!kind||facts?.slot)return null;
  if(kind==="ta"||kind==="micro"&&d.source.position==="ta"){
   const choices=facts?.choices??[],selector=".rpo-ta-choice button:not(:disabled)";
   if(d.source.ref&&!choices.some(x=>x.ref===d.source.ref))return issue("Выбранная тромбаспирация "+name+" больше не подходит. Укажите другой этап визуализации.",choices.length?selector:source);
   if(choices.length)return issue("Укажите конкретную тромбаспирацию "+name+".",selector);
   if(facts?.reconfirm)return issue("Подтвердите TIMI после тромбаспирации для текущей локализации "+name+".",source,{event:"ta-"+k});
   const ta=(window.EVL||[]).filter(x=>x.t==="ta"&&x.k===k),event=ta.length===1?ta[0].id:null;
   return issue(kind==="ta"?"Нет подходящей тромбаспирации с указанным TIMI I–III: "+name+".":"Нет подходящей тромбаспирации на этом этапе: "+name+".",source,{event});
  }
  if(kind==="dilation"){
   const choices=facts?.choices??[],selector=choices.length?".rpo-dilation-choice button:not(:disabled)":source;
   return issue(d.source.ref&&(d.source.lost||!choices.some(x=>x.ref===d.source.ref))?
    "Выбранный БК больше не соответствует локализации окклюзии "+name+" или этапу вмешательства. Укажите другой БК.":
    choices.length?"Укажите конкретный БК дилатации "+name+".":"Нет подходящего БК после отрицательного бужирования и до имплантации стента: "+name+".",selector);
  }
  if(kind==="micro")return issue("Этот этап введения микрокатетера пока не подтверждён: "+name+".",".rpo-position button:not(:disabled)");
  return issue("Укажите этап визуализации русла "+name+".");
 }
 // Select the actual field responsible for a partial observation. This
 // diagnosis of the error is only navigation; it is NOT used to grant
 // export. Accepted clinical validation/formatting stays in the renderer.
 function observationProblem(d,shown){
  const k=d.anchor.artery,name=ag(k)?.n??k,s=state(k),end=d.anchor.occluded.lastIndexOf(true);
  const issue=(message,selector,detail="")=>({k,message:name+": "+message,selector,detail});
  const first=(a,fn)=>a.findIndex(fn),pct=(v)=>rpoMeasuredOrigin(v);
  if(s?.bg==="+"&&$( '.srow[data-k="'+k+'"] .bp')?.value.trim()&&!s.percent)return issue("уточните процент стеноза после бужирования.",".bp");
  if(d.originPercent&&!pct(d.originPercent))return issue("уточните процент стеноза в зоне окклюзии.","[data-rpo-occluded]");
  let i=first(d.percent,(v,j)=>v&&(!pct(v)||j<=end));
  if(i>=0)return issue("уточните процент стеноза: "+thirdName[i]+".",'[data-rpo-segment="'+i+'"]' );
  const old=rpoKnownOld(k);
  if((d.old.some(Boolean)||d.restenosis.some(Boolean))&&(d.oldLost||d.oldAnchor!==old.signature))return issue("проверьте сведения о ранее установленном стенте. Прежняя оценка не перенесена.",".rpo-old-conflict button","old");
  i=first(d.restenosis,(v,j)=>v&&(!pct(v)||j<=end||!old.mask[j]&&!d.old[j]));
  if(i>=0)return issue("уточните рестеноз: "+thirdName[i]+".",'[data-rpo-restenosis="'+i+'"], [data-rpo-action=old][data-value="'+i+'"]' ,"old");
  if(d.oldSingle&&!d.old.some(Boolean)||d.oldSingle&&rpoGroups(rpoMask(d.old,end)).length!==1)return issue("уточните локализацию ранее установленного стента.","[data-rpo-action=old-single], [data-rpo-action=old]:not(:disabled)","old");
  for(const key of ["diam","tort"]){
   const sites=d[key+"Sites"],label=key==="diam"?"диаметр":"извитость";
   if(d[key]&&!sites.some((v,j)=>v&&j>end)||sites.some((v,j)=>v&&j<=end))return issue("укажите локализацию: "+label+".","[data-rpo-action="+key+"-site]:not(:disabled)",key);
   if(!d[key]&&sites.some(Boolean))return issue("укажите "+label+".","[data-rpo-action="+key+"]:not(:disabled)",key);
  }
  if(d.aneDiameter&&!rpoDiameterValue(d.aneDiameter))return issue("уточните диаметр аневризмы.","[data-rpo-morph=aneDiameter]","more");
  if(d.ectDiameter&&!rpoDiameterValue(d.ectDiameter))return issue("уточните диаметр эктазии.","[data-rpo-morph=ectDiameter]","more");
  i=first(d.thrombusPercent,(v,j)=>v&&(!pct(v)||!d.findings.thrombus[j]||j<=end));
  if(i>=0)return issue("уточните сужение тромбом: "+thirdName[i]+".",'[data-rpo-thrombus-percent="'+i+'"], [data-rpo-action=finding][data-kind=thrombus][data-value="'+i+'"]' ,"more");
  if(d.ttg&&(!/^[1-4]$/.test(d.ttg)||!d.findings.thrombus.some(Boolean)))return issue("уточните пристеночный тромбоз и TTG.","[data-rpo-morph=ttg], [data-rpo-action=finding][data-kind=thrombus]:not(:disabled)","more");
  if(d.aneThrombus&&d.findings.ane.some((v,j)=>v&&d.findings.thrombus[j]&&(d.ttg||d.thrombusPercent[j])))return issue("уточните, относится ли оценка тромбоза к аневризме.","[data-rpo-morph=ttg], [data-rpo-action=ane-thrombus]","more");
  if(d.bif.active){
   if(shown==="medina-low")return issue("первый бит Medina 1 требует стеноза не менее 50%. Измеренный стеноз сохранён, код не учтён.","[data-rpo-morph=medina]","more");
   if(shown==="medina-high")return issue("нулевые главные биты Medina не соответствуют указанному стенозу ≥50%. Измеренный стеноз сохранён, код не учтён.","[data-rpo-morph=medina]","more");
   const q=d.bif,site=/^[0-2]$/.test(q.site)?+q.site:-1;
   if(site<=end||(["tr","pka"].includes(k)&&site!==2))return issue("укажите локализацию бифуркации.","[data-rpo-action=bif-site]:not(:disabled)","more");
   if(q.lost||!rpoForkOptions(k).some(x=>x.value===q.branch&&x.signature===q.signature))return issue("уточните ветвь бифуркации.","[data-rpo-branch], [data-rpo-action=bif]","more");
   if(q.code&&(!/^[01]{3}$/.test(q.code)||q.code==="000"))return issue("уточните код Medina.","[data-rpo-morph=medina]","more");
   if(!d.percent[site]&&!d.restenosis[site]&&shown==="partial")return issue("укажите измеренный стеноз бифуркации.",'[data-rpo-segment="'+site+'"]' );
  }
  for(const ix of lkG({lk:d.links})){
   const linked=ix.length>1,measured=ix.some(j=>j>end&&pct(d.percent[j])||j===end&&(s?.percent||pct(d.originPercent)));
   if(linked&&!measured){const site=ix.find(j=>j>end);return issue("укажите измеренный стеноз на отмеченном протяжении.",'[data-rpo-segment="'+site+'"]' )}
  }
  if(d.multiple&&shown==="partial")return issue("уточните множественные участки стеноза.","[data-rpo-action=multiple]");
  if(d.originPercent&&d.source.kind==="micro")return issue("уточните способ наблюдения исходной зоны окклюзии.","[data-rpo-action=source][aria-pressed=true]");
  return issue("проверьте неучтённые находки русла за окклюзией.","[data-rpo-segment]:not(:disabled):not([readonly]), [data-rpo-action=details]");
 }
 function manualNegativeIssue(k,id,{i,grade}){
  const label=id==="o1"?"КАГ":id==="o3"?"заключения":"объединённого протокола";
  return {k,manualField:id,manualOnly:true,diagnosticFields:[id],message:"Ручной текст "+label+" сохранён с прежней оценкой стента без рестеноза: "+BNm(k)+", "+thirdName[i]+". В ЧКВ выявлен рестеноз до "+RNGF(grade)+"%. Соберите текст заново."};
 }
 function issueFor(d,verified,contradiction=null){
  const k=d.anchor.artery,name=ag(k)?.n??k;
  if(verified&&contradiction?.sites.length){
   const {i,grade}=contradiction.sites[0];
   return {k,message:"Проверьте описание ранее установленного стента: "+BNm(k)+", "+thirdName[i]+". В КАГ указано отсутствие рестеноза, в ЧКВ выявлен рестеноз до "+RNGF(grade)+"%.",selector:".rs",diagnostic:true,diagnosticFields:contradiction.fields};
  }
  if(d.conflict)return {k,message:"Изменилась локализация или способ наблюдения: "+name+". Уточните данные РПО.",selector:".rpo-conflict button",conflict:true};
  if(verified)return null;
  const source=sourceProblem(k,d,false);
  if(source)return source;
  const shown=preview.get(k);
  if(["partial","medina-low","medina-high"].includes(shown)||!shown)return observationProblem(d,shown);
  return {k,message:"Не подтверждено включение РПО "+name+" в текущий протокол ЧКВ. Проверьте этап наблюдения.",selector:d.anchor.mode==="failed"?"[data-rpo-action=source][aria-pressed=true]":".bp, [data-rpo-segment]:not(:disabled):not([readonly])"};
 }
 function status(section,k,d,need){
  const shown=preview.get(k),source=sourceProblem(k,d,need);
  const value=!spans(d)?"Источник выбран. Находки не заполнены.":(source?.message|| (shown==="stenosis"?
   "Стенозы добавлены в описание ЧКВ.":shown==="morphology"?
   "Находки добавлены в описание ЧКВ.":shown==="medina-low"?
   "Предпросмотр ЧКВ неполный: первый бит Medina 1 требует стеноза не менее 50%. Измеренный стеноз сохранён, код не учтён. Копирование недоступно.":shown==="medina-high"?
   "Предпросмотр ЧКВ неполный: нулевые главные биты Medina не соответствуют указанному стенозу ≥50%. Измеренный стеноз сохранён, код не учтён. Копирование недоступно.":shown==="partial"?
   "Предпросмотр ЧКВ неполный: показаны подтверждённые находки, остальные отметки не учтены. Копирование недоступно.":
   "Данные РПО пока не включены в предпросмотр ЧКВ."));
  const pane=$(".rpo-draft",section);
  pane.dataset.needsSource=String(need||!!source&&spans(d));
  const e=$(".rpo-status",section);if(e.textContent!==value)e.textContent=value;
 }
 function reveal(problem){
  if(!problem)return false;
  if(problem.manualField){
   if(TAB!=="out")setTab("out");
   const target=$('[data-rf="'+problem.manualField+'"]');
   if(!target||!target.getClientRects().length)return false;
   target.scrollIntoView({block:"center"});target.focus({preventScroll:true});
   target.classList.add("wfl");setTimeout(()=>target.classList.remove("wfl"),1600);return true;
  }
  const k=problem.k,sr=$('.srow[data-k="'+k+'"]'),wrap=sr&&$(".rpo-wrap",sr),d=wrap&&read(wrap),s=state(k);
  if(TAB==="out")setTab("in");
  const visible=e=>e&&e.getClientRects().length&&!e.disabled;
  const choose=(root,sel)=>root&&sel?$$(sel,root).find(visible):null;
  let target=null;
  if(problem.diagnostic){
   const r=row(k);
   if(r&&!r.hidden&&!r.classList.contains("hid")){
    target=choose(r,problem.selector);
    if(!target&&$(".mo",r)){$(".mo",r).click();target=choose(r,problem.selector)}
   }
  }else if(wrap&&s&&d&&same(s.anchor,d.anchor)&&!problem.conflict){
   wrap.dataset.open="1";
   if(problem.detail)wrap.dataset.detail=problem.detail;
   update(wrap,s,d);
   target=choose(sr,problem.selector)||choose(sr,".rpo-toggle");
  }else if(wrap)target=choose(wrap,".rpo-conflict button");
  if(!target){
   const r=row(k);
   if(!on("stent"))target=$("#stent");
   else if(!on("oks"))target=$("#oks");
   else if(r&&!r.hidden&&!r.classList.contains("hid")){
    const oc=$(".occ",r);
    if(!visible(oc) && $(".mo",r))$(".mo",r).click();
    target=visible(oc)?oc:choose(r,".mo, .oc, .v");
   }else if(KAGAnatomy.hasRecords())target=$("#kag-anomaly-toggle");
   else target=choose(sr,".bug, .rpo-toggle")||$("#stent");
  }
  if(problem.event&&typeof EVPOP==="function"&&(window.EVL||[]).some(e=>e.id===problem.event)){
   const pill=$('#stline .mb.ev[data-seq="v-'+problem.event+'"]');
   if(visible(pill)){pill.scrollIntoView({block:"center"});EVPOP(problem.event);target=choose($("#evpop"),"[data-ptat].on, [data-nk=tat].on, [data-ptat='2'], [data-nk=tat][data-nv='2']")||target}
  }
  if(!visible(target))return false;
  const focus=target.matches("input[data-rpo-link]")?target.closest("label"):target;
  focus?.scrollIntoView({block:"center"});
  target.focus({preventScroll:true});
  focus?.classList.add("wfl");setTimeout(()=>focus?.classList.remove("wfl"),1600);
  return true;
 }
 function showPreview(applied,observed){
  preview=applied;sources=observed;
  for(const w of $$(".rpo-wrap")){
   const k=w.dataset.rpoArtery,s=state(k),d=read(w),facts=sources.get(k);
   // Save an automatic choice once; a later similar TA never inherits it.
   // This is applied only on the real generation path, before Undo snapshots.
   if(d?.source.kind==="dilation"&&d.source.ref&&!d.source.lost&&!facts?.choices.some(e=>e.ref===d.source.ref)){
    d.source.lost=true;write(w,d);
   }
   if(s&&d&&same(s.anchor,d.anchor)&&facts?.auto&&spans(d)){
    d.source.ref=facts.picked.ref;d.source.manual=false;write(w,d);
   }
   update(w,s,d);
  }
 }
 function sync(){
  for(const k of ["tr","pka"]){const r=row(k);if(r&&!$(".occ",r)?.checked)delete r.dataset.rpoForkBefore}
  for(const sr of $$(".srow:not(.gsr)")){
   const s=state(sr.dataset.k),p=$(".tao",sr);
   if(p){
    const grade=$(".ptat",sr);
    if($(".thr2",sr)?.value){
     const site=rpoPrimaryTaSite(sr.dataset.k),old=p.dataset.rpoTaSite;
     if(!p.dataset.rpoTaUid||old!==site){
      // A retained grade belongs to the old site. Give the relocated TA
      // its own identity, and require an explicit grade even when the
      // clinician only opens RPO after the relocation.
      if(old!==undefined&&grade?.value)grade.dataset.rpoStale=grade.value;
      p.dataset.rpoTaUid="p"+(++taEpoch);p.dataset.rpoTaSite=site;
     }
    }else if(p.dataset.rpoTaUid){
     // The legacy event UI retains its grade when a primary TA is deleted.
     // It is not a measurement of a newly created TA until reconfirmed.
     if(grade?.value)grade.dataset.rpoStale=grade.value;
     delete p.dataset.rpoTaUid;delete p.dataset.rpoTaSite;
    }
    if(grade&&!grade.value&&grade.dataset.rpoStale)delete grade.dataset.rpoStale;
   }
   let wrap=$(".rpo-wrap",sr);
   // Ordinary cases do not acquire any new controls/history fields. An
   // already mounted case is retained if its original location later hides.
   if(!wrap&&s){mount(sr);wrap=$(".rpo-wrap",sr)}
   if(!wrap)continue;
   const prior=read(wrap),d=normalize(prior,s),toggle=$(".rpo-toggle",sr);
   if(prior)write(wrap,d);
   const blocked=!!d&&(!s||!same(s.anchor,d.anchor));
   toggle.hidden=!s||blocked;
   // If a conflict occurs when the row is otherwise hidden, show the generic
   // export note as usual; the original observation is not reallocated.
   update(wrap,s,d);
  }
 }
 function toggleState(wrap,key,v,finding){
  let d=read(wrap),s=state(wrap.dataset.rpoArtery);
  if(key==="clear"){write(wrap,null);delete wrap.dataset.detail;upd();return}
  if(!s||d&&!same(s.anchor,d.anchor))return;
  if(key==="toggle"){wrap.dataset.open=wrap.dataset.open==="1"?"0":"1";update(wrap,s,d);return}
  if(key==="details"){wrap.dataset.detail=wrap.dataset.detail===v?"":v;update(wrap,s,d);return}
  if(key==="old-clear"){
   if(!d||!(d.oldLost||d.oldAnchor!==rpoKnownOld(wrap.dataset.rpoArtery).signature))return;
   d.old=emptySites();d.restenosis=emptyValues();d.oldSingle=false;d.oldAnchor=null;delete d.oldLost;
   write(wrap,d);upd();return;
  }
  d??=fresh(s.anchor);
  if(key==="source"&&s.bg==="-"){
   if(d.source.kind===v&&!spans(d))d.source={kind:"",position:"",ref:null};
   else if(d.source.kind!==v){
    // Changing source while observations exist must be explicit clearing,
    // never silently carry a measurement to a different moment.
    if(d.source.kind&&spans(d))return;
    d.source={kind:v,ref:null,position:v==="micro"?"bg":""};
   }
  }else if(key==="position"&&d.source.kind==="micro"){
   if(d.source.position===v)return;
   d.source={kind:"micro",position:v,ref:null};
  }else if(key==="ta"){
   const choice=sources.get(wrap.dataset.rpoArtery)?.choices.find(x=>x.ref===v);
   if(!choice||d.source.kind!=="ta"&&!(d.source.kind==="micro"&&d.source.position==="ta"))return;
   d.source.ref=v;d.source.manual=true;d.source.low=choice.grade==="1";
  }else if(key==="dilation"){
   const choice=sources.get(wrap.dataset.rpoArtery)?.choices.find(x=>x.ref===v);
   if(!choice||d.source.kind!=="dilation")return;
   d.source.ref=v;d.source.manual=true;delete d.source.lost;
  }else if(key==="old"){
   d.oldAnchor=rpoKnownOld(wrap.dataset.rpoArtery).signature;
   d.old[+v]=!d.old[+v];if(!d.old[+v])d.restenosis[+v]="";if(!(d.old[1]&&(d.old[0]||d.old[2])))d.oldSingle=false;
  }else if(key==="old-single")d.oldSingle=!d.oldSingle;
  else if(key==="finding"&&d.findings[finding]){
   d.findings[finding][+v]=!d.findings[finding][+v];
   if(finding==="thrombus"&&!d.findings.thrombus[+v])d.thrombusPercent[+v]="";
   if(!d.findings[finding].some(Boolean)){
    if(finding==="ane"){d.aneDiameter="";d.aneShape="";d.aneThrombus=false}
    if(finding==="ect")d.ectDiameter="";
    if(finding==="thrombus")d.ttg="";
   }
  }else if(key==="diam"||key==="tort"){
   d[key]=d[key]===v?"":v;const sites=d[key+"Sites"];
   if(!d[key])sites.fill(false);else if(spanEnd(s)===1&&!sites.some(Boolean))sites[2]=true;
  }else if(key==="diam-site"||key==="tort-site"){const sites=d[key.split("-")[0]+"Sites"];sites[+v]=!sites[+v]}
  else if(key==="multiple")d.multiple=!d.multiple;
  else if(key==="ane-shape")d.aneShape=d.aneShape===v?"":v;
  else if(key==="ane-thrombus")d.aneThrombus=!d.aneThrombus;
  else if(key==="bif"){
   const active=!d.bif.active;d.bif={active,site:"",branch:"",signature:"",code:""};
  }else if(key==="bif-site")d.bif.site=d.bif.site===v?"":v;
  write(wrap,d);upd();
 }
 document.addEventListener("click",e=>{
  const b=e.target.closest?.("[data-rpo-action]");if(!b||b.disabled)return;
  const wrap=$(".rpo-wrap",b.closest(".srow"));if(!wrap)return;
  e.preventDefault();
  toggleState(wrap,b.dataset.rpoAction,b.dataset.value,b.dataset.kind);
 },true);
 function change(e){
  const f=e.target;if(!f.matches?.("[data-rpo-segment],[data-rpo-link],[data-rpo-occluded],[data-rpo-restenosis],[data-rpo-morph],[data-rpo-thrombus-percent],[data-rpo-branch]")||f.disabled||f.readOnly)return;
  const wrap=$(".rpo-wrap",f.closest(".srow")),s=state(wrap.dataset.rpoArtery);if(!s)return;
  const prior=read(wrap);if(prior&&!same(prior.anchor,s.anchor))return;
  const d=prior??fresh(s.anchor);
  if(f.hasAttribute("data-rpo-link"))d.links[+f.dataset.rpoLink]=f.checked;
  else if(f.hasAttribute("data-rpo-branch")){
   const choice=rpoForkOptions(wrap.dataset.rpoArtery).find(b=>b.value===f.value);
   d.bif.branch=choice?.value??"";d.bif.signature=choice?.signature??"";delete d.bif.lost;
  }else if(f.hasAttribute("data-rpo-morph")){
   const key=f.dataset.rpoMorph,v=f.value.trim();if(key==="medina")d.bif.code=v;else d[key]=v;
  }else{
   // Preserve invalid or incomplete inputs as pending instead of silently
   // converting a malformed range into a measured percentage.
   const v=f.value.trim().replace(/–/g,"-");
   if(f.hasAttribute("data-rpo-occluded"))d.originPercent=v
   else if(f.hasAttribute("data-rpo-restenosis")){d.oldAnchor=rpoKnownOld(wrap.dataset.rpoArtery).signature;d.restenosis[+f.dataset.rpoRestenosis]=v}
   else if(f.hasAttribute("data-rpo-thrombus-percent"))d.thrombusPercent[+f.dataset.rpoThrombusPercent]=v;
   else d.percent[+f.dataset.rpoSegment]=v;
  }
  write(wrap,d);
  // Update the shared clipboard guard even while the input has focus.
  e.stopImmediatePropagation();
  upd(e.type==="input"?1:undefined);
 }
 for(const evt of ["input","change"])document.addEventListener(evt,change,true);
 // The clinician replaces complete numeric values on click/keyboard focus.
 // Do not select the read-only mirror or any ordinary artery input.
 for(const evt of ["click","focusin"])document.addEventListener(evt,e=>{
  const f=e.target;if(f.matches?.("input[data-rpo-segment],input[data-rpo-occluded],input[data-rpo-restenosis],input[data-rpo-thrombus-percent],input[data-rpo-morph]")&&!f.disabled&&!f.readOnly)f.select();
 });
 function snapshot(){
  return $$(".rpo-wrap").flatMap(w=>{
   const d=read(w);if(!d)return [];
   const s=state(w.dataset.rpoArtery);
   return [{...d,conflict:!s||!same(s.anchor,d.anchor)}];
  });
 }
 function clear(){for(const w of $$(".rpo-wrap")){write(w,null);delete w.dataset.open;delete w.dataset.detail}}
 // Reconfirming an unchanged TIMI value can change source provenance
 // without changing ordinary field values. Preserve that step in Undo too.
 function historySignature(){
  if(!$(".ptat[data-rpo-stale]")&&!$$(".rpo-state").some(e=>e.value!==""))return "";
  return JSON.stringify($$(".tao,.ptat,#evts .evt[data-t=ta] .tat").map(
   e=>[e.dataset.rpoTaUid||"",e.dataset.rpoStale||""]));
 }
 function exportScope(){
  return snapshot().filter(spans).map(d=>{
   const k=d.anchor.artery,sr=$('.srow[data-k="'+k+'"]'),site=state(k);
   const fields=sr?[".bug",".bp",".thr2",".tao",".ptat",".ptae"].map(q=>{const e=$(q,sr);return [q,e?.value??null,e?.dataset.rpoTaUid||"",e?.dataset.rpoStale||""]}):[];
   return {d,site,fields,old:rpoKnownOld(k).signature,fork:rpoForkOptions(k).map(x=>[x.value,x.signature]),primary:rpoPrimaryTaSite(k)};
  });
 }
 return {sync,snapshot,clear,showPreview,historySignature,issueFor,manualNegativeIssue,reveal,exportScope,hasDraft:()=>$$(".rpo-state").some(e=>e.value!==""),
  pending:()=>$$(".rpo-wrap").some(w=>spans(read(w))),
  notice:"В черновике РПО доступен только предпросмотр. Копирование ЧКВ недоступно. КАГ можно скопировать отдельно."};
})();
