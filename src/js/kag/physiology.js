// Один набор полей для каждого метода. Первый input совместим с быстрым вводом.
const PHYS=[["ФРК","frk","fr","fv"],["МРК","mrk","mr","mv"]];
function physSlot(cls,first=false){
 return `<span class="phys-slot"><input class="${first?cls:"phys-extra"}" inputmode="decimal"><button type="button" class="sm phys-third" hidden aria-label="Треть артерии" aria-expanded="false"><span class="phys-third-value"></span></button>${first?"":'<button type="button" class="phys-remove" title="Убрать измерение" aria-label="Убрать измерение"></button>'}</span>`;
}
const physFields=cls=>`<span class="dv phys-values">${physSlot(cls,true)}<button type="button" class="sm phys-add" hidden title="Добавить измерение" aria-label="Добавить измерение"></button><label class="c swc phys-pullback" hidden><input type="checkbox" class="phys-pb" role="switch"><span class="swt">Pullback</span></label></span>`;
const physLoc=(k,i)=>k==="tr"?"в "+N2[i]+" сегменте":"в "+N1[i]+" трети";

function physThirds(r){
 const v=$$(".sg .v",r).slice(0,3).map(el=>Math.floor(num(el.value)));
 const links=$$(".lk",r).map(el=>el.checked);
 for(const chain of lkG({lk:links})){
  const max=Math.max(0,...chain.map(i=>v[i]||0));
  if(max>0)for(const i of chain)if(!(v[i]>0))v[i]=max;
 }
 return v.map((n,i)=>({n,i})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n||a.i-b.i).map(x=>String(x.i));
}

const physGroupOrder=(group,order=physThirds(group.closest(".row")))=>
 [...new Set([...order,...($(".phys-pb",group)?.checked?["0","1","2"]:$$(".phys-slot input[data-pb-segment]",group).map(x=>x.dataset.physeg).filter(Boolean))])];
function physCompact(readings){
 if(!readings?.some(x=>x.pullback))return readings;
 const keep=new Map();
 for(const x of readings){
  if(!x.pullback)continue;
  const y=keep.get(x.kind),n=Number(x.v.replace(",",".")),old=y?Number(y.v.replace(",",".")):Infinity;
  if(n<old||n===old&&x.i>y.i)keep.set(x.kind,x);
 }
 return readings.filter(x=>!x.pullback||keep.get(x.kind)===x);
}
function physPullbackSignature(readings){
 return readings.slice().sort((a,b)=>a.i-b.i).map(x=>x.i+":"+x.v).join("|");
}
function physPullbackPrompt(readings){
 const first=readings.find(x=>x.i===0),last=readings.find(x=>x.i===2);
 return !!first&&!!last&&FSIG(first.kind,first.v)===true&&FSIG(last.kind,last.v)===false;
}
function physPullbackText(k,kind,readings){
 const points=readings.slice().sort((a,b)=>b.i-a.i).map((x,i)=>physLoc(k,x.i)+(i?" — ":" составил ")+x.v);
 return "При протяжке датчика давления по "+(k==="tr"?"стволу ЛКА":BNm(k))+" "+kind+" "+points.join(", ")+".";
}
function physReadings(r){
 const active=PHYS.filter(([,toggle,check])=>on(toggle)&&$("."+check,r)?.checked);
 if(!active.some(([, , ,cls])=>$("."+cls,r)?.dataset.physeg!=null))return null;
 return active.flatMap(([kind,, ,cls])=>{
  const primary=$("."+cls,r);
  const fields=primary?.dataset.physeg==null?[primary]:$$(".phys-slot input",primary.closest(".phys-values"));
  return fields.flatMap(field=>{
   if(!field||field.dataset.physeg==="")return [];
   const v=frv(field.value);
   if(!/^\d+(?:,\d+)?$/.test(v))return [];
   const pullback=fields.length>1&&$(".phys-pb",primary.closest(".phys-values"))?.checked;
   return [{kind,v,i:field.dataset.physeg==null?null:Number(field.dataset.physeg),...(pullback?{pullback:true}:{})}];
  });
 });
}

const physLimit=kind=>kind==="ФРК"?.8:.89;
const physKagWording=s=>s.replace(/гемодинамически (не)?значимый(?=[);]|$)/g,"гемодинамически $1значимое поражение");
const physValue=({kind,v},label=kind)=>fr(label,v,physLimit(kind)).trim().slice(1,-1);
const physNote=(readings,description=false)=>readings.length?" ("+readings.map(r=>description?physKagWording(physValue(r)):physValue(r)).join("; ")+")":"";
const physAt=(o,i)=>(o.phys||[]).filter(reading=>reading.i===i);

function physSummary(k,o,excludeThirds=[]){
 if(!o.phys)return (fr("ФРК",o.fr,.8)+fr("МРК",o.mr,.89)).replace(/\) \(/g,"; ");
 const L=o.phys.filter(({i})=>!excludeThirds.includes(i)).map(reading=>{
  const {kind,v,i}=reading;
  return physValue(reading,i==null?kind:kind+" "+physLoc(k,i));
 });
 return L.length?" ("+L.join("; ")+")":"";
}

// Для протяжённого поражения не переносим процент из соседней трети.
function physStenoses(k,o,thirds){
 return thirds.flatMap(i=>{
  const at=physAt(o,i);
  const pct=o.v[i];
  if(!at.length&&!(pct>0))return [];
  return [(pct>0?"стеноз ":"измерение ")+physLoc(k,i)+(pct>0?" до "+pct+"%":"")+physNote(at)];
 });
}

function syncPhys(){
 for(const group of $$(".phys-values")){
  if(group.closest(".dr").hidden)continue;
  const slots=$$(".phys-slot",group),pullback=$(".phys-pb",group);
  pullback.closest("label").hidden=slots.length<2||group.closest(".row").classList.contains("grow");
  if(pullback.closest("label").hidden)pullback.checked=false;
  const order=physGroupOrder(group);
  const used=new Set();
  for(const [index,slot] of slots.entries()){
   const input=$("input",slot);
   let seg=input.dataset.physeg;
   const localized=order.length>1||seg!=null||index>0;
   const picker=$(".phys-third",slot);
   if(localized){
    if(seg!=null&&(!order.includes(seg)||used.has(seg))&&input.value.trim()){
     // Сохраняем введённое число до явного выбора новой локализации.
     seg="";
    }else if(seg==null||!order.includes(seg)||used.has(seg)||(!input.value.trim()&&!input.dataset.phychosen)){
     seg=order.find(k=>!used.has(k))??"";
    }
    syncUiProp(input.dataset,"physeg",seg);
    if(seg!=="")used.add(seg);
    const label=seg===""?"—":SG[Number(seg)];
    const labelEl=$(".phys-third-value",picker);if(labelEl&&labelEl.textContent!==label)labelEl.textContent=label;
    picker.title=seg===""?"Укажите треть":"Треть артерии";
   }
   syncUiProp(picker,"hidden",!localized);
   input.classList.toggle("need",pullback.checked&&!input.value.trim());
  }
  for(const slot of slots){
   const seg=$("input",slot).dataset.physeg;
   const alternatives=order.some(k=>k!==seg&&!used.has(k));
   syncUiProp($(".phys-third",slot),"disabled",!alternatives);
  }
  syncUiProp($(".phys-add",group),"hidden",order.every(k=>used.has(k))||order.length<2);
 }
}

(()=>{
 let menu=null,origin=null;
 function close(){
  if(origin)origin.setAttribute("aria-expanded","false");
  menu?.remove();menu=null;origin=null;
 }
 function select(slot,seg){
  const field=$("input",slot);
  field.dataset.physeg=seg;field.dataset.phychosen="1";
  if($(".phys-pb",slot.closest(".phys-values"))?.checked)field.dataset.pbSegment="1";
  close();upd();
 }
 document.addEventListener("click",event=>{
  const target=event.target;
  if(menu?.contains(target)){
   const option=target.closest("[data-phys-third]");
   if(option){const button=origin;select(button.closest(".phys-slot"),option.dataset.physThird);button.focus()}
   return;
  }
  const picker=target.closest(".phys-third");
  if(picker&&picker===origin){close();return}
  close();
  const group=target.closest(".phys-values");
  if(!group)return;
  const order=physGroupOrder(group);
  if(target.closest(".phys-add")){
   const used=$$(".phys-slot input",group).map(x=>x.dataset.physeg);
   const next=order.find(x=>!used.includes(x));
   if(next==null)return;
   const template=document.createElement("template");
   template.innerHTML=physSlot("");
   const slot=template.content.firstElementChild;
   const input=$("input",slot);
   input.dataset.physeg=next;input.dataset.phychosen="1";
   if($(".phys-pb",group)?.checked)input.dataset.pbSegment="1";
   $(".phys-add",group).before(slot);upd();input.focus();return;
  }
  if(target.closest(".phys-remove")){
   target.closest(".phys-slot").remove();upd();return;
  }
  if(!picker)return;
  const slot=picker.closest(".phys-slot"),field=$("input",slot);
  const occupied=new Set($$(".phys-slot input",group).filter(x=>x!==field).map(x=>x.dataset.physeg));
  const options=order.filter(x=>!occupied.has(x));
  if(options.length<=2){
   const next=options.find(x=>x!==field.dataset.physeg);
   if(next!=null)select(slot,next);
   return;
  }
  origin=picker;origin.setAttribute("aria-expanded","true");
  menu=document.createElement("span");menu.className="phys-menu";
  for(const seg of [...options].sort()){
   const button=document.createElement("button");
   button.type="button";button.className="sm";button.dataset.physThird=seg;
   button.textContent=SG[Number(seg)];
   if(seg===field.dataset.physeg)button.classList.add("on");
   menu.append(button);
  }
  slot.append(menu);$("button",menu)?.focus();
 });
 document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&origin){const button=origin;close();button.focus()}
 });
})();
