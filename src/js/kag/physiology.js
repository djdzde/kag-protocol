// Один набор полей для каждого метода. Первый input совместим с быстрым вводом.
const PHYS=[["ФРК","frk","fr","fv"],["МРК","mrk","mr","mv"]];
function physSlot(cls,first=false){
 return `<span class="phys-slot"><input class="${first?cls:"phys-extra"}" inputmode="decimal"><button type="button" class="sm phys-third" hidden aria-label="Треть артерии" aria-expanded="false"><span class="phys-third-value"></span></button>${first?"":'<button type="button" class="phys-remove" title="Убрать измерение" aria-label="Убрать измерение"></button>'}</span>`;
}
const PB_HINT="Значимый фокальный паттерн: резкий перепад ΔМРК ≥ 0,03 (на участке ≤ 15 мм) или ΔФРК ≥ 0,05 на коротком участке. Диффузный паттерн: постепенное снижение без чётких ступенек.";
const pbFields=()=>`<span class="phys-pb-grid" hidden>${["П","С","Д"].map((s,i)=>`<span class="phys-pb-set" data-pbi="${i}"><span class="phys-pb-top"><b class="phys-pb-seg">${s}</b><input class="phys-pbv" inputmode="decimal" aria-label="${s}: измерение"><label class="phys-pb-delta">Δ<input class="phys-pbd" inputmode="decimal" aria-label="${s}: Δ"></label></span><label class="c swc phys-diff"><input class="phys-pb-diff" type="checkbox" role="switch"><span class="swt">Диффузное</span></label></span>`).join("")}</span>`;
const physFields=cls=>`<span class="dv phys-values">${physSlot(cls,true)}<button type="button" class="sm phys-add" hidden title="Добавить измерение" aria-label="Добавить измерение"></button><label class="c swc phys-pullback" hidden><input type="checkbox" class="phys-pb" role="switch"><span class="swt">Pullback</span></label><button type="button" class="phys-pb-help" hidden aria-expanded="false" aria-label="${PB_HINT}">i</button></span>`;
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
const physNumber=v=>{const n=frv(String(v||""));return /^\d+(?:,\d+)?$/.test(n)?Number(n.replace(",",".")):NaN};
const pbValid=v=>Number.isFinite(physNumber(v));
const pbDeltaValid=v=>pbValid(v)&&physNumber(v)>=0&&physNumber(v)<=1;
function physCompact(readings){
 if(!readings?.some(x=>x.pullback))return readings;
 const keep=new Map();
 for(const x of readings){
  if(!x.pullback||!pbValid(x.v))continue;
  const y=keep.get(x.kind),n=physNumber(x.v),old=y?physNumber(y.v):Infinity;
  if(n<old||n===old&&x.i>y.i)keep.set(x.kind,x);
 }
 return readings.filter(x=>!x.pullback||keep.get(x.kind)===x);
}
function physPullbackSignature(readings){return readings.slice().sort((a,b)=>a.i-b.i).map(x=>x.i+":"+x.v).join("|")}
function physPullbackPrompt(readings){return readings.some(a=>a.i!=null&&FSIG(a.kind,a.v)===true&&readings.some(b=>b.i!=null&&b.i>a.i&&FSIG(b.kind,b.v)===false))}
function physPullbackInversion(readings){return readings.some(a=>a.i!=null&&pbValid(a.v)&&readings.some(b=>b.i!=null&&b.i>a.i&&pbValid(b.v)&&physNumber(b.v)>physNumber(a.v)))}
const pbFocalThreshold=kind=>kind==="ФРК"?.05:.03;
const pbAllDiffuse=x=>!!x.pattern&&x.pattern.length===3&&x.pattern.every(z=>z.diffuse);
const pbSigText=x=>"гемодинамически "+(FSIG(x.kind,x.v)?"":"не")+"значимое поражение"+(pbAllDiffuse(x)?" диффузного характера":"");
// After «по» the adjective and the expanded graft noun require dative, while abbreviations stay unchanged.
const pbName=k=>k.startsWith("g_")?gNm(k.slice(2),0,0).replace(/^секвенциальный /,"секвенциальному ").replace(/^(секвенциальному )?шунт /,(_,seq)=> (seq||"")+"шунту "):BNm(k);
function physPullbackText(k,kind,readings){
 const worst=physCompact(readings).find(x=>x.pullback&&x.kind===kind);if(!worst)return "";
 const distal=readings.find(x=>x.i===2&&pbValid(x.v));
 const point=distal&&physNumber(distal.v)===physNumber(worst.v)?"Дистальный "+kind:kind+" "+physLoc(k,worst.i);
 const intro="Протяжка "+kind+" "+("по "+pbName(k))+". "+point+" "+worst.v+" ("+pbSigText(worst)+").";
 const rows=worst.pattern||[],complete=rows.length===3&&rows.every(x=>pbDeltaValid(x.d)),focal=rows.filter(x=>!x.diffuse&&pbDeltaValid(x.d)&&physNumber(x.d)>=pbFocalThreshold(kind)),diffuse=rows.filter(x=>x.diffuse&&pbDeltaValid(x.d)&&physNumber(x.d)>0);
 const labels=L=>j(L.map((x,i)=>(L.length===1?physLoc(k,x.i):(i===0?"в ":"")+N1[x.i]) + " (Δ"+kind+" "+x.d+")"))+(L.length>1?" третях":"");
 const f=focal.length===1?"фокальный перепад "+labels(focal):focal.length===2?"два фокальных перепада, "+labels(focal):"три фокальных перепада, "+labels(focal);
 if(focal.length&&diffuse.length)return intro+" Смешанный паттерн: "+f+" на фоне диффузной потери "+labels(diffuse)+".";
 if(focal.length)return intro+" Фокальный паттерн: "+(focal.length===1?"перепад "+labels(focal):f.replace("фокальных ",""))+".";
 if(diffuse.length)return intro+" Диффузный паттерн: постепенное снижение "+kind+" "+labels(diffuse)+(complete?" без значимых фокальных перепадов.":".");
 return intro+(complete?" Значимых фокальных перепадов не выявлено.":"");
}
function pbPoints(group){return $$(".phys-pb-set",group).map(s=>({i:+s.dataset.pbi,v:frv($(".phys-pbv",s).value),d:frv($(".phys-pbd",s).value),diffuse:$(".phys-pb-diff",s).checked}))}
function physReadings(r){
 const active=PHYS.filter(([,toggle,check])=>on(toggle)&&$("."+check,r)?.checked);
 if(!active.some(([, , ,cls])=>{const p=$("."+cls,r);return p?.dataset.physeg!=null||$(".phys-pb",p?.closest(".phys-values"))?.checked}))return null;
 return active.flatMap(([kind,, ,cls])=>{
  const primary=$("."+cls,r),group=primary?.closest(".phys-values");
  if($(".phys-pb",group)?.checked){const pattern=pbPoints(group);return pattern.filter(x=>pbValid(x.v)).map(x=>({kind,v:x.v,i:x.i,pullback:true,pattern}));}
  const fields=primary?.dataset.physeg==null?[primary]:$$(".phys-slot input",group);
  return fields.flatMap(field=>{if(!field||field.dataset.physeg==="")return [];const v=frv(field.value);return pbValid(v)?[{kind,v,i:field.dataset.physeg==null?null:Number(field.dataset.physeg)}]:[]});
 });
}

function physRaw(r,cls){const field=$("."+cls,r),group=field?.closest(".phys-values");if(!group||!$(".phys-pb",group)?.checked)return field?.value||"";const values=pbPoints(group).filter(x=>pbValid(x.v)).sort((a,b)=>physNumber(a.v)-physNumber(b.v)||b.i-a.i);return values[0]?.v||""}
const physLimit=kind=>kind==="ФРК"?.8:.89;
const physKagWording=s=>s.replace(/гемодинамически (не)?значимый(?=[);]|$)/g,"гемодинамически $1значимое поражение");
const physValue=({kind,v},label=kind)=>fr(label,v,physLimit(kind)).trim().slice(1,-1);
const physNote=(readings,description=false)=>readings.length?" ("+readings.map(r=>description?physKagWording(physValue(r)):physValue(r)).join("; ")+")":"";
const physAt=(o,i)=>(o.phys||[]).filter(reading=>!reading.pullback&&reading.i===i);

function physSummary(k,o,excludeThirds=[]){
 if(!o.phys)return (fr("ФРК",o.fr,.8)+fr("МРК",o.mr,.89)).replace(/\) \(/g,"; ");
 const L=physCompact(o.phys).filter(({i,pullback})=>pullback||!excludeThirds.includes(i)).map(reading=>{
  if(reading.pullback)return "при протяжке "+reading.kind+" "+reading.v+" – "+pbSigText(reading);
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

function pbEnter(group){
 const fields=$$(".phys-slot input",group),points=$$(".phys-pb-set",group),next=new Map();
 const filled=fields.filter(f=>f.value.trim());
 for(const f of filled){if(f.dataset.physeg===""||f.dataset.physeg==null&&filled.length>1)return false;const i=f.dataset.physeg!=null?+f.dataset.physeg:2;if(next.has(i))return false;next.set(i,f.value)}
 for(const point of points){const f=$(".phys-pbv",point),v=next.get(+point.dataset.pbi)||"";if(group.dataset.pbVisited&&frv(f.value)!==frv(v)){$(".phys-pbd",point).value="";$(".phys-pb-diff",point).checked=false}f.value=v}
 group.dataset.pbVisited="1";group.dataset.pbActive="1";return true;
}
function pbLeave(group){
 const fields=pbPoints(group).filter(x=>x.v.trim());const slots=$$(".phys-slot",group),primary=$("input",slots[0]);slots.slice(1).forEach(x=>x.remove());delete primary.dataset.physeg;delete primary.dataset.phychosen;delete primary.dataset.pbSegment;primary.value="";
 fields.forEach((point,i)=>{let f=primary;if(i){const t=document.createElement("template");t.innerHTML=physSlot("");const slot=t.content.firstElementChild;$(".phys-add",group).before(slot);f=$("input",slot)}f.value=point.v;f.dataset.physeg=String(point.i);f.dataset.phychosen="1";f.dataset.pbSegment="1"});delete group.dataset.pbActive;
}
function syncPhys(){
 for(const group of $$(".phys-values")){
  if(group.closest(".dr").hidden)continue;
  const pullback=$(".phys-pb",group),trunk=group.closest(".row").dataset.k==="tr";
  pullback.closest("label").hidden=trunk;
  if(trunk)pullback.checked=false;
  let active=pullback.checked&&!trunk;
  if(active&&!$(".phys-pb-grid",group))pullback.closest("label").insertAdjacentHTML("beforebegin",pbFields());
  if(active&&!group.dataset.pbActive&&!pbEnter(group)){active=false;pullback.checked=false;}
  if(!active&&group.dataset.pbActive)pbLeave(group);
  const grid=$(".phys-pb-grid",group);if(grid)grid.hidden=!active;$(".phys-pb-help",group).hidden=!active;
  const slots=$$(".phys-slot",group);
  if(active){$(".phys-add",group).hidden=true;continue}
  if(trunk){slots.slice(1).forEach(x=>x.remove());const f=$("input",slots[0]);delete f.dataset.physeg;$(".phys-third",slots[0]).hidden=true;$(".phys-add",group).hidden=true;continue}
  const order=physGroupOrder(group),used=new Set();
  for(const [index,slot] of slots.entries()){
   const input=$("input",slot);let seg=input.dataset.physeg;const localized=order.length>1||seg!=null||index>0,picker=$(".phys-third",slot);
   if(localized){
    if(seg!=null&&(!order.includes(seg)||used.has(seg))&&input.value.trim())seg="";
    else if(seg==null||!order.includes(seg)||used.has(seg)||(!input.value.trim()&&!input.dataset.phychosen))seg=order.find(k=>!used.has(k))??"";
    syncUiProp(input.dataset,"physeg",seg);if(seg!=="")used.add(seg);const label=seg===""?"—":SG[Number(seg)],labelEl=$(".phys-third-value",picker);if(labelEl&&labelEl.textContent!==label)labelEl.textContent=label;picker.title=seg===""?"Укажите треть":"Треть артерии";
   }
   syncUiProp(picker,"hidden",!localized);input.classList.remove("need");
  }
  for(const slot of slots){const seg=$("input",slot).dataset.physeg;syncUiProp($(".phys-third",slot),"disabled",!order.some(k=>k!==seg&&!used.has(k)))}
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

// One non-layout-shifting info bubble, opened by click/keyboard only.
(()=>{let tip=null,button=null;const close=()=>{tip?.remove();if(button)button.setAttribute("aria-expanded","false");tip=button=null};document.addEventListener("click",e=>{const target=e.target.closest?.(".phys-pb-help");if(tip?.contains(e.target))return;if(target&&target===button){close();return}close();if(!target)return;button=target;button.setAttribute("aria-expanded","true");tip=document.createElement("div");tip.className="phys-pb-tip";tip.textContent=PB_HINT;document.body.append(tip);const r=button.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+"px";tip.style.top=(r.bottom+h+8<innerHeight?r.bottom+6:Math.max(8,r.top-h-6))+"px"});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&tip)close()});addEventListener("resize",close);addEventListener("scroll",close,true)})();
