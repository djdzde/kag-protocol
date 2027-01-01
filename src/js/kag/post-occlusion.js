/* Post-occlusion observations are case-scoped drafts. From RPO-2, only
   stenoses after a verified successful BG enter the internal preview. Never write into LES,
   existing angiography controls, device ownership or the procedural ribbon. */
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
const rpoHasFindings=d=>d?d.percent.some(Boolean)||d.links.some(Boolean)||d.originPercent!==""||d.diam!==""||d.tort!==""||d.old.some(Boolean)||Object.values(d.findings??{}).some(v=>v.some(Boolean)):false;
// The old native ostial/terminal controls may retain stale values after
// switching to an in-stent occlusion. Its marked implant segments are the
// effective site, both for mirrors and for text.
function rpoEffectiveSite(o){
 const inStent=o.ocs||o.ocx,fromOstium=!inStent&&o.oost;
 const mask=(inStent?o.ss:o.oc).slice(0,3);
 if(fromOstium)mask[0]=true;
 return {inStent,fromOstium,mask,terminal:!inStent&&o.oterm};
}
const PostOcclusion=(()=>{
 const title="Русло за окклюзией";
 let preview=new Map();
 const third=["П","С","Д"],thirdName=["проксимальная треть","средняя треть","дистальная треть"];
 const sourceTypes=[["ta","После ТА"],["dilation","После дилатации"],["micro","Микрокатетер"]];
 const sourcePositions=[["wire","После проводника"],["bg","После бужирования"],["ta","После ТА"]];
 const mini=(label,kind,values)=>'<div class="rpo-detail" data-rpo-detail="'+kind+'" hidden><b>'+label+'</b><span class="diameter-capsule" role="group" aria-label="'+label+'">'+
  values.map(([v,t])=>'<button type="button" class="sm" data-rpo-action="'+kind+'" data-value="'+v+'" aria-pressed="false">'+t+'</button>').join("")+'</span></div>';
 const segments=third.map((t,i)=>'<input class="rpo-segment nofl" data-rpo-segment="'+i+'" inputmode="numeric" placeholder="'+t+'" maxlength="2" autocomplete="off" aria-label="Стеноз, '+thirdName[i]+' (%)">'+
   (i<2?'<label class="c lkw" title="На протяжении"><input type="checkbox" class="nofl" data-rpo-link="'+i+'" aria-label="На протяжении: '+t+'–'+third[i+1]+'">↔</label>':"")).join("");
 const minor=([k,label])=>'<button type="button" class="c" data-rpo-action="details" data-value="'+k+'" aria-expanded="false">'+label+'</button>';
 const controls=[["diam","Диаметр"],["tort","Извитость"],["old","Ранее уст. стент"],["more","+"]];
 const choices=(list)=>list.map(([i,s])=>'<button type="button" data-rpo-action="'+(list===sourceTypes?"source":"position")+'" data-value="'+i+'" aria-pressed="false">'+s+'</button>').join("");
 const more=[["ane","Аневризма"],["ect","Эктазия"],["thrombus","Пристеночный тромбоз"]];
 const moreFields=more.map(([k,label])=>'<div class="rpo-detail"><b>'+label+'</b><span class="diameter-capsule" role="group" aria-label="'+label+'">'+
  third.map((t,i)=>'<button type="button" class="sm" data-rpo-action="finding" data-kind="'+k+'" data-value="'+i+'" aria-pressed="false">'+t+'</button>').join("")+'</span></div>').join("");
 const zoneField='<span class="rpo-occluded" hidden><label>Стеноз до, % <input class="nofl" data-rpo-occluded inputmode="numeric" maxlength="2" autocomplete="off" placeholder="—" title="Стеноз в зоне окклюзии, %"></label></span>';
 const button='<button type="button" class="sm rpo-toggle" aria-label="'+title+'" aria-expanded="false" title="'+title+'" data-rpo-action="toggle" hidden><span aria-hidden="true"></span></button>';
 const panel=k=>'<div class="rpo-wrap" data-rpo-artery="'+k+'"><input class="rpo-state" type="hidden"><div class="rpo-conflict" role="status" hidden><span>Изменилась локализация или способ наблюдения. Данные не перенесены.</span><button type="button" class="sm" data-rpo-action="clear">Очистить черновик</button></div><section class="rpo-panel" id="rpo-'+k+'" aria-label="'+title+'" hidden>'+
  '<div class="rpo-source" hidden><span>Русло визуализировано</span><span class="diameter-capsule" role="group" aria-label="Источник наблюдения">'+choices(sourceTypes)+'</span></div>'+
  '<div class="rpo-position" hidden><span>Порядок манипуляции</span><span class="diameter-capsule" role="group" aria-label="Когда введён микрокатетер">'+choices(sourcePositions)+'</span></div>'+
  '<b class="rpo-heading"></b>'+
  '<div class="rpo-observed"><span class="sgw rpo-capsule"><span class="sg"><span class="l rpo-ostium" title="Исходная локализация, только для чтения">устье</span>'+segments+'</span></span><span class="rpo-tools">'+controls.map(minor).join("")+'</span></div>'+
  mini("Диаметр","diam",[["small","менее 2 мм"],["about","около 2 мм"]])+
  mini("Извитость","tort",[["","Нет отметки"],["moderate","Умеренная"],["marked","Выраженная"]])+
  mini("Ранее установленный стент","old",third.map((t,i)=>[i,t]))+
  '<div data-rpo-detail="more" class="rpo-extra" hidden>'+moreFields+'</div>'+
  '<div class="rpo-draft" role="status" hidden><span class="rpo-status"></span><button type="button" class="sm" data-rpo-action="clear">Очистить черновик</button></div></section></div>';
 const spans=rpoHasFindings;
 const entered=d=>!!(d&&(spans(d)||d.source.kind));
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const fresh=anchor=>({v:1,anchor,source:{kind:"",ref:null,position:""},percent:["","",""],links:[false,false],originPercent:"",diam:"",tort:"",old:[false,false,false],findings:Object.fromEntries(more.map(([k])=>[k,[false,false,false]]))});
 function read(wrap){const raw=$(".rpo-state",wrap).value;if(!raw)return null;try{const d=JSON.parse(raw);return d?.v===1&&entered(d)?d:null}catch(_){return null}}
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
  if(!sameAnchor&&!spans(d))return null;
  return entered(d)?d:null;
 }
 const checkedAttr=(e,name,b)=>e.setAttribute(name,String(!!b));
 function hasTa(sr){
  const k=sr.dataset.k;
  return !!$(".thr2",sr)?.value||$$("#evts .evt[data-t=ta]").some(e=>$(".evk",e)?.value===k);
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
  for(const e of $$("[data-rpo-action=position]",section)){
   e.hidden=e.dataset.value==="ta"&&!hasTa(sr)&&d?.source.position!=="ta";
   e.disabled=e.hidden;
   checkedAttr(e,"aria-pressed",e.dataset.value===d?.source.position);
  }
  $(".rpo-ostium",section).dataset.occluded=s.anchor.fromOstium?"1":"0";
  for(const e of $$("[data-rpo-segment]",section)){
   const i=+e.dataset.rpoSegment,blocked=i<=end,mirror=!failed&&s.anchor.occluded[i];
   e.readOnly=mirror;e.disabled=blocked&&!mirror;
   e.tabIndex=blocked?-1:0;
   if(e!==document.activeElement)e.value=mirror?s.percent:blocked?"":d?.percent[i]??"";
   e.title=mirror?"По полю «стеноз до, %» после бужирования":blocked?"Этот сегмент нельзя редактировать":"Стеноз, "+thirdName[i]+" (%)";
   e.dataset.sev=mirror?"oc":e.value!==""?+e.value>=70?"hi":+e.value>=50?"mid":"":"";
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
  for(const e of $$("[data-rpo-action=diam],[data-rpo-action=tort],[data-rpo-action=old]",section)){
   const key=e.dataset.rpoAction,v=e.dataset.value,i=+v;
   e.disabled=key==="old"&&i<=end;
   checkedAttr(e,"aria-pressed",key==="old"?!!d?.old[i]:d?.[key]===v);
  }
  for(const e of $$("[data-rpo-action=finding]",section)){
   const i=+e.dataset.value;e.disabled=i<=end;checkedAttr(e,"aria-pressed",!!d?.findings?.[e.dataset.kind]?.[i]);
  }
  $(".rpo-draft",section).hidden=!d;
  const need=failed&&!kind&&spans(d);
  $(".rpo-draft",section).dataset.needsSource=String(need);
  status(section,wrap.dataset.rpoArtery,d,need);
 }
 function status(section,k,d,need){
  const name=ag(k)?.n??k,shown=preview.get(k);
  const value=need?"Укажите этап визуализации русла "+name+".":!spans(d)?
   "Источник выбран. Находки не заполнены.":shown==="stenosis"?
   "Стенозы добавлены в предпросмотр ЧКВ. Копирование недоступно.":shown==="partial"?
   "Предпросмотр ЧКВ неполный: показаны измеренные стенозы, остальные отметки не учтены. Копирование недоступно.":
   "Данные РПО пока не включены в предпросмотр ЧКВ.";
  const e=$(".rpo-status",section);if(e.textContent!==value)e.textContent=value;
 }
 function showPreview(applied){
  preview=applied;
  for(const w of $$(".rpo-wrap")){
   const section=$(".rpo-panel",w),notice=$(".rpo-draft",section);
   status(section,w.dataset.rpoArtery,read(w),notice.dataset.needsSource==="true");
  }
 }
 function sync(){
  for(const sr of $$(".srow:not(.gsr)")){
   const s=state(sr.dataset.k);let wrap=$(".rpo-wrap",sr);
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
  d??=fresh(s.anchor);
  if(key==="source"&&s.bg==="-"){
   if(d.source.kind===v&&!spans(d))d.source={kind:"",position:"",ref:null};
   else if(d.source.kind!==v){
    // Changing source while observations exist must be explicit clearing,
    // never silently carry a measurement to a different moment.
    if(d.source.kind&&spans(d))return;
    d.source={kind:v,ref:null,position:v==="micro"?"bg":""};
   }
  }else if(key==="position"&&d.source.kind==="micro")d.source={kind:"micro",position:v,ref:null};
  else if(key==="old")d.old[+v]=!d.old[+v];
  else if(key==="finding"&&d.findings[finding])d.findings[finding][+v]=!d.findings[finding][+v];
  else if(key==="diam"||key==="tort")d[key]=d[key]===v?"":v;
  write(wrap,d);upd();
 }
 document.addEventListener("click",e=>{
  const b=e.target.closest?.("[data-rpo-action]");if(!b||b.disabled)return;
  const wrap=$(".rpo-wrap",b.closest(".srow"));if(!wrap)return;
  e.preventDefault();
  toggleState(wrap,b.dataset.rpoAction,b.dataset.value,b.dataset.kind);
 },true);
 function change(e){
  const f=e.target;if(!f.matches?.("[data-rpo-segment],[data-rpo-link],[data-rpo-occluded]")||f.disabled||f.readOnly)return;
  const wrap=$(".rpo-wrap",f.closest(".srow")),s=state(wrap.dataset.rpoArtery);if(!s)return;
  const prior=read(wrap);if(prior&&!same(prior.anchor,s.anchor))return;
  const d=prior??fresh(s.anchor);
  if(f.hasAttribute("data-rpo-link"))d.links[+f.dataset.rpoLink]=f.checked;
  else{
   const v=f.value=f.value.replace(/[^0-9]/g,"").slice(0,2);
   if(f.hasAttribute("data-rpo-occluded"))d.originPercent=v;
   else d.percent[+f.dataset.rpoSegment]=v;
  }
  write(wrap,d);
  // Update the shared clipboard guard even while the input has focus.
  e.stopImmediatePropagation();
  upd(e.type==="input"?1:undefined);
 }
 for(const evt of ["input","change"])document.addEventListener(evt,change,true);
 function snapshot(){
  return $$(".rpo-wrap").flatMap(w=>{
   const d=read(w);if(!d)return [];
   const s=state(w.dataset.rpoArtery);
   return [{...d,conflict:!s||!same(s.anchor,d.anchor)}];
  });
 }
 function clear(){for(const w of $$(".rpo-wrap")){write(w,null);delete w.dataset.open;delete w.dataset.detail}}
 return {sync,snapshot,clear,showPreview,hasDraft:()=>$$(".rpo-state").some(e=>e.value!==""),
  pending:()=>$$(".rpo-wrap").some(w=>spans(read(w))),
  notice:"В черновике РПО доступен только предпросмотр стенозов после успешного бужирования. Копирование ЧКВ недоступно. КАГ можно скопировать отдельно."};
})();
