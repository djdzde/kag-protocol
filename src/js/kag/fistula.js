const fistulaDrainage={
 ra:"правое предсердие",la:"левое предсердие",rv:"правый желудочек",lv:"левый желудочек",
 pt:"лёгочный ствол",pa:"ветвь лёгочной артерии",cs:"коронарный синус"
};
const fistulaCourse={straight:"прямолинейная",tortuous:"извитая",severe:"резко извитая"};
const fistulaRendered=new WeakMap();
function fistulaRecords(r){
 const raw=$(".fistula-state",r)?.value;
 if(!raw)return [];
 try{const items=JSON.parse(raw);return Array.isArray(items)?items.filter(item=>item&&typeof item.id==="string"):[]}
 catch(_){return []}
}
function fistulaSource(key,segment){
 const artery=key==="tr"?"ствола ЛКА":(AN(key)||BNm(key));
 return segment!==""&&["0","1","2"].includes(segment)
  ?key==="tr"?N3[+segment]+" сегмента "+artery:N1[+segment]+" трети "+artery
  :artery;
}
function fistulaWording(key,item){
 const sources=[fistulaSource(key,item.segment),...(ag(item.extra)&&item.extra!==key?[fistulaSource(item.extra,"")]:[])];
 const plural=item.count==="multiple",course=fistulaCourse[item.course]||"";
 const diameter=String(item.diameter||"").trim().replace(",",".");
 const measure=/^\d+(?:\.\d+)?$/.test(diameter)&&+diameter>0?" диаметром до "+String(+diameter).replace(".",",")+" мм":"";
 const drainage=item.drainage==="other"?String(item.other||"").trim():fistulaDrainage[item.drainage];
 const modifier=plural?course.replace(/ая$/,"ые"):course;
 const subject=(modifier?modifier+" ":"")+(plural?"фистулы":"фистула");
 const sentences=["От "+j(sources)+(plural?" отходят ":" отходит ")+subject+measure+
  (drainage?", "+(plural?"дренирующиеся":"дренирующаяся")+" в "+drainage:"")];
 if(item.drainage==="unknown")sentences.push("Место дренирования не определено");
 if(item.feeder){
  if(sources.length===1)sentences.push("Питающая артерия расширена");
  else if(item.feederSource===key||item.feederSource===item.extra)sentences.push("Питающая артерия "+BNm(item.feederSource)+" расширена");
 }
 if(item.aneurysm)sentences.push(plural?"Отмечается аневризматическое расширение фистул":"Отмечается аневризматическое расширение фистулы");
 const additional=String(item.note||"").trim();
 return sentences.join(". ")+"."+(additional?" "+additional+(/[.!?]$/.test(additional)?"":"."):"");
}
function fistulaConclusion(key,item){
 const sources=[key,...(ag(item.extra)&&item.extra!==key?[item.extra]:[])];
 const lung=["pt","pa"].includes(item.drainage),plural=item.count==="multiple";
 const subject=lung?(plural?"Коронарно-лёгочные фистулы":"Коронарно-лёгочная фистула"):(plural?"Коронарные фистулы":"Коронарная фистула");
 return subject+" из "+j(sources.map(k=>fistulaSource(k,"")))+".";
}
function fistulaRender(r){
 const panel=$(".fistula-panel",r),state=$(".fistula-state",r);
 if(!panel||fistulaRendered.get(panel)===state.value)return;
 fistulaRendered.set(panel,state.value);
 const key=r.dataset.k,items=fistulaRecords(r);
 panel.hidden=!items.length;
 panel.replaceChildren();
 for(const item of items){
  const field=document.createElement("section");
  field.className="fistula-card";
  field.dataset.fistulaId=item.id;
  const label=document.createElement("b");
  label.textContent="Фистула · "+BNm(key);
  const inputs=document.createElement("div");
  inputs.className="dv";
  const details=document.createElement("details");
  const summary=document.createElement("summary");
  summary.textContent="Подробнее";
  const extras=document.createElement("div");
  extras.className="dv";
  details.append(summary,extras);
  function add(parent,name,text,options){
   const wrap=document.createElement("label");
   wrap.className="lab";
   const caption=document.createElement("span");
   caption.className="cap";
   caption.textContent=text;
   const input=document.createElement(Array.isArray(options)?"select":options==="textarea"?"textarea":"input");
   input.className="nofl";
   input.dataset.fistulaField=name;
   if(Array.isArray(options)){
    for(const [value,title] of options)input.add(new Option(title,value));
   }else if(options==="checkbox")input.type="checkbox";
   else if(options==="decimal")input.inputMode="decimal";
   if(input.type==="checkbox"){
    input.checked=!!item[name];input.setAttribute("role","switch");
    wrap.className="c swc fistula-toggle";caption.className="swt";
    wrap.append(input,caption);
   }else{input.value=item[name]||"";wrap.append(caption,input);}
   parent.append(wrap);
   return wrap;
  }
  add(inputs,"segment","Источник: сегмент",[["","Не уточнён"],...SG.map((s,i)=>[String(i),key==="tr"?s+" сегмент":s+" треть"])]);
  add(inputs,"drainage","Дренирование",[["","Выберите"],...Object.entries(fistulaDrainage),["other","Другое"],["unknown","Не определено"]]);
  add(inputs,"other","Уточнение").hidden=item.drainage!=="other";
  add(inputs,"diameter","Диаметр, мм","decimal");
  add(inputs,"conclusion","В заключение","checkbox");
  add(extras,"course","Ход",[["","Не указан"],...Object.entries(fistulaCourse)]);
  add(extras,"count","Количество",[["","Не указано"],["single","Одиночная"],["multiple","Множественные"]]);
  const extra=add(extras,"extra","Дополнительный источник",[["","Выберите"],...A.filter(a=>a.k!==key&&(vis(a.k)||a.k===item.extra)).map(a=>[a.k,BNm(a.k)])]);
  extra.hidden=!item.extraOpen&&!item.extra;
  const extraButton=document.createElement("button");
  extraButton.type="button";
  extraButton.className="sm";
  extraButton.dataset.fistulaExtra="";
  extraButton.textContent="+ Дополнительный источник";
  extraButton.hidden=!extra.hidden;
  extras.append(extraButton);
  add(extras,"feeder","Расширение питающей артерии","checkbox");
  add(extras,"feederSource","Какая артерия",[["","Уточните"],[key,BNm(key)],...(ag(item.extra)?[[item.extra,BNm(item.extra)]]:[])]).hidden=!item.feeder||!item.extra;
  add(extras,"aneurysm","Аневризматическое расширение","checkbox");
  add(extras,"note","Дополнение","textarea");
  const remove=document.createElement("button");
  remove.type="button";
  remove.className="sm roadmap-cross";
  remove.dataset.fistulaRemove="";
  remove.title="Удалить фистулу";
  remove.setAttribute("aria-label","Удалить фистулу");
  const head=document.createElement("div");
  head.className="fistula-head";
  head.append(label,remove);
  field.append(head,inputs,details);
  panel.append(field);
 }
 const next=document.createElement("button");
 next.type="button";
 next.className="sm";
 next.dataset.fistulaAdd="";
 next.textContent="Ещё фистула";
 panel.append(next);
}
function fistulaSave(row,items,redraw,openId){
 const state=$(".fistula-state",row),panel=$(".fistula-panel",row);
 state.value=items.length?JSON.stringify(items):"";
 if(redraw){
  const opened=new Set($$(".fistula-card",panel).filter(x=>$("details",x).open).map(x=>x.dataset.fistulaId));
  if(openId)opened.add(openId);
  fistulaRender(row);
  $$(".fistula-card",panel).forEach(x=>{if(opened.has(x.dataset.fistulaId))$("details",x).open=true});
  const field=$$(".fistula-card",panel).find(x=>x.dataset.fistulaId===openId);
  if(field)$("details",field).open=true;
 }else fistulaRendered.set(panel,state.value);
 upd();
}
let fistulaIndex=0;
document.addEventListener("click",event=>{
 const b=event.target.closest?.("[data-fistula-add],[data-fistula-remove],[data-fistula-extra]");
 if(!b)return;
 const r=b.closest(".row"),items=fistulaRecords(r);
 const id=b.closest(".fistula-card")?.dataset.fistulaId;
 if(b.hasAttribute("data-fistula-add")){
  if(!b.closest(".fistula-panel")&&items.length){r.classList.add("open");upd();return}
  items.push({id:Date.now().toString(36)+"-"+(++fistulaIndex)});
  r.classList.add("open");
  fistulaSave(r,items,true);
 }else if(b.hasAttribute("data-fistula-remove")){
  fistulaSave(r,items.filter(x=>x.id!==id),true);
 }else{
  const item=items.find(x=>x.id===id);
  if(item){item.extraOpen=true;fistulaSave(r,items,true,id)}
 }
});
document.addEventListener("change",event=>{
 const input=event.target;
 const name=input.dataset?.fistulaField;
 if(!name)return;
 const r=input.closest(".row"),id=input.closest(".fistula-card").dataset.fistulaId;
 const items=fistulaRecords(r),item=items.find(x=>x.id===id);
 if(!item)return;
 item[name]=input.type==="checkbox"?input.checked:input.value;
 if(name==="extra"&&item.feederSource!==r.dataset.k)item.feederSource="";
 const redraw=["drainage","extra","feeder"].includes(name),focused=document.activeElement===input;
 fistulaSave(r,items,redraw,name==="drainage"?null:id);
 if(redraw&&focused){const field=$$(".fistula-card",r).find(x=>x.dataset.fistulaId===id);field?.querySelector('[data-fistula-field="'+name+'"]')?.focus({preventScroll:true})}
},true);
