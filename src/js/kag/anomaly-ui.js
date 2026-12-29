// Popover draft is intentionally outside main/native undo. Only KAGAnatomy may commit it.
const KAG_ANOMALY_UI=(()=>{
 const menu=$("#kag-anomaly-editor"),form=$("form",menu),records=$(".kag-anomaly-records",menu),notice=$("#kag-anomaly-error");
 const trigger=()=>$("#kag-anomaly-toggle"),blank=()=>({artery:"",origin:"",ostium:"",course:"",heightMm:""});
 const companion={tr:"pka",pm:"pka",ov:"pka",pka:"tr"}, left=k=>k!=="pka";
 const catheterized=$(".kag-catheterized:not(.kag-single-branches)",menu),pills=$(".kag-catheterized-pills",catheterized);
 const singleBranches=$(".kag-single-branches",menu),singlePills=$(".kag-catheterized-pills",singleBranches);
 const rareOrigins={"rare-pm":"pm","rare-ov":"ov","rare-pka":"pka"};
 const toDraft=r=>r.origin==="rare-coronary"?{...r,origin:"rare-"+r.parent}:{...r};
 let draft=[],selected=new Set(),index=0;
 function toRecord(r){
  const item={artery:r.artery,origin:r.origin,ostium:r.ostium,course:r.course};
  if(r.ostium==="common")item.commonWith=companion[r.artery];
  if(r.origin==="coronary"){item.parent="pka";if(r.artery==="ov")item.segment="proximal"}
  if(Object.hasOwn(rareOrigins,r.origin)){item.origin="rare-coronary";item.parent=rareOrigins[r.origin]}
  if(r.artery==="single")item.branches=r.branches||[];
  return item;
 }
 function renderCatheterized(){
  const items=draft.filter(r=>r.artery&&r.origin).map(toRecord);
  const graph=KAGAnatomy.describe(items,{separate:separateOstia()});
  const options=graph.ok&&items.length?KAGAnatomy.ostia(graph):[];
  $(".kag-rare-note",menu).hidden=!graph.diagnosticOnly;
  catheterized.hidden=!options.length;
  pills.replaceChildren(...options.map(o=>{
   const b=document.createElement("button"),on=selected.has(o.key);
   b.type="button";b.className="sm"+(on?" on":"");b.dataset.catheterized=o.key;
   b.textContent=kagOstiumLabel(o);b.setAttribute("aria-pressed",String(on));
   return b;
  }));
 }
 const options=(select,list,value)=>{select.replaceChildren(...list.map(([id,label])=>new Option(label,id)));select.value=value};
 const hide=()=>{if(menu.matches(":popover-open"))menu.hidePopover()};
 function place(){
  if(!menu.matches(":popover-open"))return;
  const anchor=$("#dom").getBoundingClientRect(),box=menu.getBoundingClientRect(),edge=8;
  menu.style.left=Math.max(edge,Math.min(anchor.right-box.width,innerWidth-box.width-edge))+"px";
  menu.style.top=Math.max(edge,Math.min(anchor.bottom+7,innerHeight-box.height-edge))+"px";
 }
 function sync(){
  const active=KAGAnatomy.hasRecords(),b=trigger();
  b.classList.toggle("anomaly-saved",active);
  b.setAttribute("aria-expanded",String(menu.matches(":popover-open")));
  place();
 }
 function message(text="",field=null){
  notice.hidden=!text;notice.textContent=text;
  for(const el of form.elements)el.removeAttribute("aria-invalid");
  if(field){field.setAttribute("aria-invalid","true");field.focus()}
  else if(text)notice.focus({preventScroll:true});
  place();
 }
 function render(){
  renderCatheterized();
  records.hidden=!draft.length||draft.length===1&&!KAGAnatomy.hasRecords();
  records.replaceChildren(...draft.map((r,i)=>{
   const wrap=document.createElement("span"),edit=document.createElement("button"),remove=document.createElement("button");
   wrap.className="kag-anomaly-record";edit.type=remove.type="button";edit.className="sm"+(i===index?" on":"");remove.className="sm";
   const name=kagAnomalyName(r.artery)||"Новая аномалия";
   edit.textContent=name;edit.dataset.anomalyEdit=i;edit.setAttribute("aria-pressed",String(i===index));
   remove.textContent="×";remove.dataset.anomalyRemove=i;remove.setAttribute("aria-label","Удалить аномалию: "+name);
   wrap.append(edit,remove);return wrap;
  }));
  const r=draft[index],f=form.elements;
  $(".kag-anomaly-fields",menu).hidden=!r;
  singleBranches.hidden=r?.artery!=="single";
  singlePills.replaceChildren(...(r?.artery==="single"?Object.keys(KAG_ANOMALY_NAMES).map(k=>{
   const b=document.createElement("button"),on=(r.branches||[]).includes(k);
   b.type="button";b.className="sm"+(on?" on":"");b.dataset.singleBranch=k;
   b.textContent=kagAnomalyName(k);b.setAttribute("aria-pressed",String(on));
   return b;
  }):[]));
  $("[data-anomaly-add]",menu).disabled=draft.length>=4||draft.some(x=>x.artery==="single");
  if(!r)return place();
  options(f.artery,[["","Не указана"],...Object.keys(KAG_ANOMALY_NAMES).map(k=>[k,kagAnomalyName(k)]),["single",kagAnomalyName("single")]],r.artery);
  const a=r.artery,origins=[["","Не указано"]];
  if(a==="single")origins.push(["left-sinus","Левый синус Вальсальвы"],["right-sinus","Правый синус Вальсальвы"]);
  else if(a){
   origins.push(left(a)?["right-sinus","Правый синус Вальсальвы"]:["left-sinus","Левый синус Вальсальвы"]);
   if(a==="ov"||a==="pm")origins.push(["coronary",a==="ov"?"Проксимальный отдел ПКА":"ПКА"]);
   origins.push(["high-takeoff","Высокое отхождение"],["ascending-aorta","Восходящая аорта"],["pulmonary-trunk","Лёгочный ствол"]);
   if(a==="pka")origins.push(["rare-pm",kagAnomalyName("pm")],["rare-ov",kagAnomalyName("ov")]);
   if(a==="tr")origins.push(["rare-pka",kagAnomalyName("pka")]);
  }
  options(f.origin,origins,r.origin);f.origin.disabled=!a;
  const ostia=a!=="single"&&(r.origin.endsWith("-sinus")||r.origin==="ascending-aorta");
  options(f.ostium,ostia?[["","Не указано"],["separate","Отдельное"],...(r.origin.endsWith("-sinus")?[["common",a==="pka"?"Общее со стволом ЛКА":"Общее с ПКА"]]:[])]:[["","Не применимо"]],r.ostium);
  f.ostium.disabled=!ostia;f.ostium.closest("label").hidden=a==="single";
  options(f.course,[["","Не указан"],...Object.entries(KAG_ANOMALY_COURSES).map(([v,s])=>[v,s[0]])],r.course);f.course.disabled=!a;
  f.heightMm.closest("label").hidden=r.origin!=="ascending-aorta";f.heightMm.value=r.heightMm??"";
  place();
 }
 const errors={
  "duplicate-origin":"Для этой артерии уже задано отхождение.",
  "single-origin-conflict":"Единую коронарную артерию описывают отдельно, без других записей об отхождении или отметки «Отдельными устьями».",
  "single-branch-conflict":"Укажите только подтверждённые отхождения: ствол ЛКА либо его отдельные ветви.",
  "invalid-single-origin":"Укажите левый или правый синус Вальсальвы.",
  "descriptive-pci-conflict":"Этот вариант доступен только для описания КАГ и конфликтует с уже внесёнными данными ЧКВ.",
  "legacy-separate-conflict":"Конфликт с отметкой «Отдельными устьями» в карточке ствола ЛКА.",
  "common-ostium-conflict":"Общее устье не согласуется с указанным отхождением второй артерии.",
  "unresolved-lm-branches":"Обе ветви описаны отдельно; указанное отхождение ствола ЛКА нужно уточнить.",
  "invalid-height":"Укажите высоту положительным числом или оставьте поле пустым.",
  "case-draft-open":"Сначала завершите редактирование бифуркации.",
  "changed-access":"Меняется устье, выбранное для доступа ЧКВ.",
  "broken-route":"Меняется уже заданный сосудистый маршрут.",
  "unresolved-vessel":"Нельзя определить сосуд для уже заполненных данных.",
  "unresolved-implant-ostium":"Нельзя определить устье для уже добавленного стента."
 };
 function save(){
  const list=[];
  for(const [i,r] of draft.entries()){
   if(!r.artery&&!r.origin&&!r.course&&!r.ostium&&!r.heightMm)continue;
   if(!r.artery||!r.origin){index=i;render();message(!r.artery?"Выберите артерию.":"Укажите отхождение артерии.",form.elements[!r.artery?"artery":"origin"]);return}
   const item=toRecord(r);
   if(r.origin==="ascending-aorta"&&String(r.heightMm??"").trim()){
    const v=String(r.heightMm).trim();
    if(!/^\d+(?:[,.]\d+)?$/.test(v)||!Number.isFinite(Number(v.replace(",",".")))||Number(v.replace(",","."))<=0){
     index=i;render();message(errors["invalid-height"],form.elements.heightMm);return;
    }
    item.heightMm=Number(v.replace(",","."));
   }
   list.push(item);
  }
  const plan=KAGAnatomy.apply(list,()=>{hide();upd(1)},[...selected]);
  if(!plan.ok){
   const problem=(plan.errors||plan.conflicts)[0],name=kagAnomalyName(problem?.artery),prefix=name?name+": ":"";
   message(prefix+(errors[problem?.code]||"Эта комбинация пока не поддерживается.")+(plan.conflicts?.length?" Данные не изменены.":""));
   return;
  }
  hide();trigger().focus({preventScroll:true});

 }
 menu.addEventListener("beforetoggle",e=>{
  trigger().setAttribute("aria-expanded",String(e.newState==="open"));
  if(e.newState==="open"){
   draft=KAGAnatomy.snapshot().map(toDraft);selected=new Set(KAGAnatomy.catheterized());if(!draft.length)draft.push(blank());
   index=0;message();render();
  }else{draft=[];selected.clear();index=0}
 });
 menu.addEventListener("toggle",place);
 window.addEventListener("resize",place);
 window.addEventListener("scroll",e=>{if(!menu.contains(e.target))place()},true);
 menu.addEventListener("input",e=>{
  e.stopPropagation();
  if(e.target.name==="heightMm"&&draft[index]){draft[index].heightMm=e.target.value;message()}
 });
 menu.addEventListener("change",e=>{
  e.stopPropagation();
  const r=draft[index],key=e.target.name;if(!r||!["artery","origin","ostium","course"].includes(key))return;
  const v=e.target.value;if(r[key]===v)return;r[key]=v;
  if(key==="artery"){r.origin="";r.ostium="";r.course="";r.heightMm="";delete r.branches}
  if(key==="origin"){r.ostium="";r.heightMm=""}
  message();render();
 });
 menu.addEventListener("click",e=>{
  const target=e.target.closest("button");if(!target)return;
  if(target.dataset.catheterized){
   const key=target.dataset.catheterized,on=!selected.has(key);
   if(on)selected.add(key);else selected.delete(key);
   target.classList.toggle("on",on);target.setAttribute("aria-pressed",String(on));
  }else if(target.dataset.singleBranch){
   const r=draft[index],k=target.dataset.singleBranch;if(r?.artery!=="single")return;
   const values=new Set(r.branches||[]),on=!values.has(k);
   if(on)values.add(k);else values.delete(k);
   r.branches=[...values];target.classList.toggle("on",on);target.setAttribute("aria-pressed",String(on));message();
  }else if(target.hasAttribute("data-anomaly-add")){
   if(draft.length>=4||draft.some(x=>x.artery==="single"))return;
   if(draft[index]&&!draft[index].artery){form.elements.artery.focus();return}
   draft.push(blank());index=draft.length-1;message();render();form.elements.artery.focus();
  }else if(target.dataset.anomalyEdit!==undefined){
   index=Number(target.dataset.anomalyEdit);message();render();$("[data-anomaly-edit='"+index+"']",menu)?.focus();
  }else if(target.dataset.anomalyRemove!==undefined){
   const removed=Number(target.dataset.anomalyRemove);draft.splice(removed,1);
   index=Math.min(draft.length-1,index-(removed<index?1:0));message();render();
   ($("[data-anomaly-edit='"+index+"']",menu)||$("[data-anomaly-add]",menu)).focus();
  }else if(target.hasAttribute("data-anomaly-cancel")){
   hide();trigger().focus({preventScroll:true});
  }
 });
 form.addEventListener("submit",e=>{e.preventDefault();e.stopPropagation();save()});
 // Capture native shortcuts and the browser context-menu entries before OwnText
 // can populate clipboardData. The comparison renders the same output in
 // both columns, so its native selection inherits the original field's gate.
 const comparisonColumns=" :is(.manual-text-old,.manual-text-new)";
 const allOutputs=".out textarea:is(#o1,#o2,#o3,#o4,#o5,#o6),.out [data-own-content],.out [data-own-field],#manual-text-compare [data-manual-text-field]"+comparisonColumns;
 const pciOutput='.out textarea#o2,.out [data-own-content="o2"],.out [data-own-field="o2"],#manual-text-compare [data-manual-text-field="o2"]'+comparisonColumns;
 const blockNative=e=>{
  const selector=KAGAnatomy.hasRecords()?allOutputs:unresolvedActualAccessCopyBlocked("o2")?pciOutput:"";
  if(!selector)return;
  const target=e.target,field=target instanceof Element&&target.closest(selector),sel=document.getSelection();
  const ranges=sel&&!sel.isCollapsed&&Array.from({length:sel.rangeCount},(_,i)=>sel.getRangeAt(i));
  if(!field&&!(ranges&&ranges.some(r=>$$(selector).some(n=>r.intersectsNode(n)))))return;
  e.preventDefault();e.stopImmediatePropagation();
 };
 for(const name of ["copy","cut"])document.addEventListener(name,blockNative,true);
 return {sync,hide};
})();
