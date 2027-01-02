// Preserve explicit manual choices; only clear kissing that derives from a current measurement.
function applyBifPhysKiss(card,value,method,former=null){
 const kk=$(".kk",card);if(!kk||kk.dataset.m)return;
 const trimmed=String(value||"").trim(),g=trimmed?FSIG(method,trimmed):null;
 if(g!=null){kk.checked=g;if(g)kk.dataset.autoPhys="1";else delete kk.dataset.autoPhys}
 else if(!trimmed&&(kk.dataset.autoPhys||former!=null)){kk.checked=false;delete kk.dataset.autoPhys}
}
function syncBifMeasurements(){
 const method=on("frk")?"ФРК":on("mrk")?"МРК":"";
 $$(".bifb").forEach(card=>{
  const panel=$(".bfrc",card),input=$(".bfv",card),branch=$(".bs2",card).value;
  if(!panel||!input)return;
  const active=!!method&&!!branch&&$(".bt",card).value==="prov";
  panel.hidden=!active;
  if(!active)return;
  const key=method+":"+branch,previous=input.dataset.measurement;
  if(previous&&previous!==key){
   let saved={};
   try{saved=JSON.parse(input.dataset.readings||"{}")}catch(_){ERR(_)}
   saved[previous]=input.value;
   input.dataset.readings=JSON.stringify(saved);
   const former=FSIG(previous.split(":")[0],input.value.trim());
   input.value=saved[key]||"";
   applyBifPhysKiss(card,input.value,method,former);
  }
  input.dataset.measurement=key;
  syncUiProp($(".bfrl",panel),"textContent",method+" бок. · "+BNm(branch));
  const value=input.value.trim(),significance=value?FSIG(method,value):null;
  const status=$(".bfs_",panel);
  syncUiProp(status,"textContent",significance==null?"":significance?"значимый":"незначимый");
  status.classList.toggle("s",!!significance);
 });
}
function bfCands(k){return $$(".bifb").filter(x=>{if(x.dataset.src==k)return true;const m=$(".bm",x).value,sd=$(".bs2",x).value;return(TRM(m)?(k==TB(m)||k==TRK(m)):k==m)||k==sd})}
function bfOfE(e){if(!e)return null;const k=e.closest(".srow").dataset.k,c=bfCands(k);if(!c.length)return null;const w=e.dataset.bfx;return(w&&c.find(b=>b.dataset.seq==w))||blkOf(k)}
const bfShort=b=>{const m=$(".bm",b).value,sd=$(".bs2",b).value;return TRM(m)?TNM(m)+" / "+ag(sd).n:ag(m).n+"-"+ag(sd).n};
function blkOf(k){const bl=$$(".bifb");let b=bl.find(x=>x.dataset.src==k);if(!b)b=bl.find(x=>{const m=$(".bm",x).value,sd=$(".bs2",x).value;return(TRM(m)?(k==TB(m)||k==TRK(m)):k==m)||k==sd});return b||null}
const bifTag=b=>{const t=$(".bt",b),m=$(".bm",b).value,sd=$(".bs2",b).value,tx=t.options[t.selectedIndex].text.replace(/[- ]стентирование/,"");return`${TRM(m)?TNM(m)+" / "+ag(sd).n:ag(m).n+"-"+ag(sd).n} · ${tx}`};
const stAnimOk=ln=>{try{return!UNDOING&&!ln.hidden&&!!ln.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches}catch(_){return false}},SEASE="cubic-bezier(.2,.8,.2,1)";
function stFlip(ln,first){const seen=new Set();$$(".mb",ln).forEach(e=>{const q=e.dataset.seq,f=first.get(q);seen.add(q);if(!f){e.animate([{transform:"scale(.6)",opacity:0},{transform:"scale(1.04)",opacity:1,offset:.7},{transform:"none",opacity:1}],{duration:240,easing:SEASE});return}const b=e.getBoundingClientRect(),Z_=window.ZM||1,dx=(f.r.left-b.left)/Z_,dy=(f.r.top-b.top)/Z_;if(Math.abs(dx)<1&&Math.abs(dy)<1)return;e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:"none"}],{duration:200,easing:SEASE})});
first.forEach((f,q)=>{if(seen.has(q)||!f.r.width)return;const g=f.el;g.removeAttribute("data-seq");g.style.cssText=`position:fixed;left:${f.r.left}px;top:${f.r.top}px;width:${f.r.width}px;height:${f.r.height}px;margin:0;pointer-events:none;z-index:4;transform:none`;document.body.append(g);g.animate([{transform:"none",opacity:1},{transform:"scale(.6)",opacity:0}],{duration:150,easing:"ease-in",fill:"forwards"}).finished.then(()=>g.remove(),()=>g.remove())})}
const bifName=b=>{const t=$(".bt",b),m=$(".bm",b).value,sd=$(".bs2",b).value;return`${t.options[t.selectedIndex].text} ${TRM(m)?TNM(m):ag(m).n} + ${ag(sd).n}`};
const BTD=["prov","T","rT","tt","rtt","crush","dk","cul"],BF_SIDE_FIRST=tech=>["rT","rtt","crush","dk"].includes(tech),BTL={prov:"провизорное",tt:"T-стентирование",rtt:"обр. T-стентирование",T:"TAP-стентирование",rT:"обр. TAP-стентирование",crush:"crush",dk:"DK-crush",cul:"culotte"},BTO=()=>{const o=LS._bt;return Array.isArray(o)&&o.length==BTD.length&&BTD.every(v=>o.includes(v))?o:BTD};
window.BTSYNC=()=>$$(".bifb select.bt").forEach(q=>{const v=q.value,hd={};[...q.options].forEach(o=>hd[o.value]=o.hidden);q.innerHTML=BTO().map(x=>`<option value="${x}"${hd[x]?" hidden":""}>${BTL[x]}`).join("");q.value=v});
const bfPre2Button=(on,attrs="")=>`<button type="button" class="${on?"bpre2-add":"sm roadmap-cross bpre2-remove"}" title="${on?"Добавить":"Убрать"} второй БК предилатации" aria-label="${on?"Добавить":"Убрать"} второй БК предилатации" ${attrs}>${on?"+":""}</button>`;
const bfPre2Size=value=>PRESSURES.normDia(value),bfPre2Pressure=value=>PRESSURES.normalize(String(value));
const bfPre2Values=b=>{
 const d=bfPre2Size(kissSourceValue($(".bpb2",b))),p=bfPre2Pressure(kissSourceValue($(".bpq2",b)));
 return $(".bpre2on",b).checked&&d&&p?[d,p]:null;
};
const cellOverride=card=>JSON.parse(card.dataset.cellBalloon||"{}");
const cellReuseHint="Значение также используется для дилатации ячейки стента";
function markCellReuse(input,on){
 const wrapper=input.closest(".u")||input;
 wrapper.classList.toggle("balloon-shared",!!on);
 if(on){
  if(input.dataset.cellTitle==null)input.dataset.cellTitle=input.title;
  input.title=[input.dataset.cellTitle,cellReuseHint].filter(Boolean).join(" · ");
  input.setAttribute("aria-description",cellReuseHint);
 }else{
  if(input.dataset.cellTitle!=null){input.title=input.dataset.cellTitle;delete input.dataset.cellTitle}
  input.removeAttribute("aria-description");
 }
}
const KFINAL=["k1","k1p","k2","k2p"],KINTER=["ki1","ki1p","ki2","ki2p"];
// Per-stage, per-anatomical-branch editable suggestions.  A source fingerprint
// belongs to a physical implant / an actual structured predilatation step,
// never to the displayed number, order, a POT or a cell-dilation diameter.
const KDIAM=["k1","k2","ki1","ki2"];
const kissAutoState=b=>{try{return JSON.parse(b.dataset.kissAuto||"{}")}catch(_){return {}}};
const kissAutoStore=(b,state)=>{const raw=JSON.stringify(state);if(b.dataset.kissAuto!==raw)b.dataset.kissAuto=raw};
function kissAutoRemap(state,old,route){
 if(!old||old.every((k,i)=>k===route[i]))return;
 const prev={...state};
 for(const f of KDIAM)delete state[f];
 for(const pair of [["k1","k2"],["ki1","ki2"]])route.forEach((k,i)=>{const j=old.indexOf(k);if(j>=0&&prev[pair[j]])state[pair[i]]=prev[pair[j]]});
}
function kissAutoProposal(evidence,tech,f,route){
 const ev=evidence||{},side=f.endsWith("2"),inter=f.startsWith("ki"),key=route[side?1:0];
 const stent=items=>{
  if(items?.length!==1)return null;
  const item=items[0],size=wizardStentSize(item.z),d=size&&PRESSURES.normDia(size.split(" × ")[0]);
  return d?{d,source:JSON.stringify(["stent",key,item.id,size])}:null;
 };
 if(!side)return stent(ev.main);
 if(!inter&&tech!=="prov"){
  const source=stent(ev.side);if(source)return source;
 }else{
  const valid=(ev.pre||[]).filter(x=>x.branch===key&&PRESSURES.normDia(x.d));
  if(valid.length){
   const mx=Math.max(...valid.map(x=>+PRESSURES.normDia(x.d).replace(",",".")));
   const sources=valid.filter(x=>+PRESSURES.normDia(x.d).replace(",",".")===mx);
   return {d:PRESSURES.normDia(sources[0].d),source:JSON.stringify(["pre",key,...new Set(sources.map(x=>x.source).sort())])};
  }
 }
 return {d:"2,0",source:JSON.stringify(["fallback",key])};
}
function kissAutoManual(state,f){state[f]={mode:"manual"}}
function kissAutoForgetInter(state){delete state.ki1;delete state.ki2}
function kissAutoField(state,f,input,proposal,write){
 let rec=state[f];
 // Pre-existing values (including structured legacy cases) are user values.
 if(!rec&&input.value.trim()){kissAutoManual(state,f);rec=state[f]}
 if(rec?.mode==="auto"&&input.value.trim()!==rec.value){kissAutoManual(state,f);rec=state[f]}
 let changed=false;
 if(!rec&&!input.value.trim()&&proposal){
  write(proposal.d);state[f]=rec={mode:"auto",source:proposal.source,value:proposal.d};changed=true;
 }
 const stale=rec?.mode==="auto"&&(!proposal||proposal.source!==rec.source);
 input.classList.toggle("kiss-source-stale",!!stale);
 const hint=input.getAttribute("aria-description")||"",msg="Источник изменился. Проверьте диаметр БК.";
 const clean=hint.split(" · ").filter(x=>x&&x!==msg);
 if(stale)clean.push(msg);
 if(clean.length)input.setAttribute("aria-description",clean.join(" · "));else input.removeAttribute("aria-description");
 return changed;
}
function applySavedKissAuto(b,evidence,plan){
 const state=kissAutoState(b),tech=$(".bt",b).value,kk=$(".kk",b).checked,split=kk&&$(".ksep",b).checked&&plan?.count===2,route=kissRoute(b);
 let changed=false;
 for(const f of KDIAM){
  const input=$("."+f,b),active=kk&&(plan?.count||quickProvisionalGroup(b))&&(!f.startsWith("ki")||split);
  if(!active){input.classList.remove("kiss-source-stale");continue}
  changed=kissAutoField(state,f,input,kissAutoProposal(evidence,tech,f,route),d=>{input.value=d})||changed;
 }
 kissAutoStore(b,state);return changed;
}
// Real user input, including a deliberate clear, wins over any suggestion.
document.addEventListener("input",e=>{
 const t=e.target,b=t.closest?.(".bifb");if(!b)return;
 const f=KDIAM.find(k=>t.classList?.contains(k));if(!f)return;
 const state=kissAutoState(b);kissAutoManual(state,f);kissAutoStore(b,state);
},true);
// Normalize the saved token before the existing change snapshot.  Otherwise
// Undo after a later clear can resurrect the pre-blur shorthand, not the
// accepted displayed value.  A same-value manual edit still gets provenance.
document.addEventListener("change",e=>{
 const t=e.target,b=t.closest?.(".bifb"),f=KDIAM.find(k=>t.classList?.contains(k));
 if(!b||!f)return;
 const v=t.value.trim();if(/^\d{1,3}$/.test(v)||/^\d+\.\d+$/.test(v))t.value=d1(v);
 const state=kissAutoState(b);kissAutoManual(state,f);kissAutoStore(b,state);
},true);
document.addEventListener("focusout",e=>{const t=e.target;if(t.closest?.(".bifb")&&KDIAM.some(k=>t.classList?.contains(k)))snap()});
// Crush with kissing OFF still needs a separately specified smearing BK.
document.addEventListener("change",e=>{
 const t=e.target,b=t.closest?.(".bifb");if(!b||!t.matches(".kk")||t.checked||$(".bt",b).value!=="crush")return;
 const state=kissAutoState(b);
 if(state.k1?.mode==="auto"){$(".k1",b).value="";delete state.k1;kissAutoStore(b,state)}
},true);
const kissDiameterSelector=".bifb input:is(.bpb,.bpb2,.k1,.k2,.ki1,.ki2,.pb),#bfch .dil13 input:is([name=bpb],[name=bpb2],[name=k1],[name=k2],[name=ki1],[name=ki2],[name=pb])";
document.addEventListener("click",e=>{
 const t=e.target;if(!t.matches?.(kissDiameterSelector)||t.disabled)return;
 t.select();requestAnimationFrame(()=>{if(document.activeElement===t)t.select()});
},true);
document.addEventListener("keydown",e=>{
 const t=e.target,b=t.closest?.(".bifb");if(!b||!t.matches?.(kissDiameterSelector)||e.key!=="Tab"||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
 const all=$$(kissDiameterSelector,b).filter(x=>!x.disabled&&x.tabIndex>=0&&!x.closest("[hidden],[inert]")&&(!x.closest(".bpre2-reveal")||$(".bpre2on",b).checked)&&(!x.closest(".kiss-reveal")||$(".ksep",b).checked&&$(".kk",b).checked)&&x.getClientRects().length&&getComputedStyle(x).visibility==="visible");
 const i=all.indexOf(t),next=all[i+(e.shiftKey?-1:1)];if(i<0||!next)return;
 e.preventDefault();next.focus({preventScroll:true});next.select();
},true);
const DK_KISS_REQUIRED="Для техники DK-crush необходимо выполнить киссинг.";
const CRUSH_BALLOON="БК для сминания";
function kissRequirements(tech,plan,on,split){
 if(!on&&tech==="dk"&&plan?.count)return {fields:[],message:DK_KISS_REQUIRED};
 if(on&&plan?.count)return {fields:[...(split&&plan.count===2?KINTER:[]),...KFINAL]};
 return {fields:plan?.crush?["k1"]:[]};
}
const kissFieldValid=(f,value)=>(f.endsWith("p")?PRESSURES.normalize:PRESSURES.normDia)(value);
function savedKissIssues(b){
 if(quickKissPending(b))return {targets:quickKissMissing(b),message:""};
 const tech=$(".bt",b).value,kk=$(".kk",b),plan=b.kissPlan;
 const {fields,message}=kissRequirements(tech,plan,kk.checked,$(".ksep",b).checked);
 if(message)return {targets:[kk],message};
 const targets=fields.filter(f=>!kissFieldValid(f,$("."+f,b).value)).map(f=>$("."+f,b));
 return {targets,message:!kk.checked&&targets.length?"Укажите диаметр БК для сминания.":""};
}
const kissRoute=b=>{const m=$(".bm",b).value;return [TRM(m)?TRK(m):m,$(".bs2",b).value]};
const kissLabels=b=>{const m=$(".bm",b).value,s=$(".bs2",b).value;return [TRM(m)?(TB(m)==="tr"?"ствол ЛКА":BNm(TB(m)))+"-"+BNm(TRK(m)):ag(m)?BNm(m):"",ag(s)?BNm(s):""]};
function kissRemap(values,oldRoute,route){
 if(!oldRoute||oldRoute.every((k,i)=>k===route[i]))return;
 for(const fields of [KFINAL,KINTER]){
  const old=fields.map(k=>values[k]);
  route.forEach((v,i)=>{const j=oldRoute.indexOf(v);for(let n=0;n<2;n++)values[fields[2*i+n]]=j>=0?old[2*j+n]:""});
 }
}
function syncKissRoutes(){
 for(const b of $$(".bifb")){
  const route=kissRoute(b),old=b.dataset.kissRoute?JSON.parse(b.dataset.kissRoute):null,values={};
  if(old&&!old.every((k,i)=>k===route[i])){
   for(const f of [...KFINAL,...KINTER])values[f]=$("."+f,b).value;
   kissRemap(values,old,route);const state=kissAutoState(b);kissAutoRemap(state,old,route);kissAutoStore(b,state);
   for(const [f,v] of Object.entries(values))$("."+f,b).value=v;
  }
  if(b.dataset.kissRoute!==JSON.stringify(route))b.dataset.kissRoute=JSON.stringify(route);
 }
}
function paintKissLabels(b){
 const labels=kissLabels(b);
 for(const line of $$("[data-kiss-role]",b)){
  const i=+line.dataset.kissRole,label=labels[i],stage=line.dataset.kissStage==="inter"?"Промежуточный киссинг":$(".ksep",b).checked?"Финальный киссинг":"Киссинг";
  const crushOnly=b.kissPlan?.crush&&$(".bt",b).value==="crush"&&!$(".kk",b).checked&&i===0&&line.dataset.kissStage==="final";
  const name=$(".bk",line),caption=crushOnly?CRUSH_BALLOON:label;if(name.textContent!==caption)name.textContent=caption;
  for(const [j,input] of $$("input",line).entries()){
   const hint=crushOnly&&!j?CRUSH_BALLOON+", диаметр, мм":stage+" · "+label+(j?", давление, атм":", диаметр БК, мм");
   if(input.getAttribute("aria-label")!==hint)input.setAttribute("aria-label",hint);const title=[hint,input.getAttribute("aria-description")].filter(Boolean).join(" · ");if(input.title!==title)input.title=title;
  }
 }
}
const KISS_REMOVE="Вернуть общую пару БК для обоих киссингов";
const kissPlus=()=>'<button class="kiss-add" type="button" title="Отдельные параметры промежуточного киссинга" aria-label="Отдельные параметры промежуточного киссинга">+</button>';
const kissRemove=()=>'<button class="kiss-remove" type="button" title="'+KISS_REMOVE+'" aria-label="'+KISS_REMOVE+'">×</button>';
function kissReuse(input,hint){
 (input.closest(".u")||input).classList.toggle("balloon-shared",!!hint&&!!input.value.trim());
 if(hint&&input.value.trim())input.setAttribute("aria-description",hint);else input.removeAttribute("aria-description");
}
function syncKissState(root,plan,flag,kk,read){
 const capable=!!plan&&plan.count===2&&kk,split=capable&&flag;
 root.classList.toggle("kiss-capable",capable);
 root.classList.toggle("kiss-split",split);
 const reveal=$(".kiss-reveal",root);
 reveal.inert=!split;
 for(const f of KINTER){const input=read(f);input.disabled=!split;if(!split)input.classList.remove("req")}
 const plus=$(".kiss-add",root);plus.hidden=!capable||split;
 for(const f of KFINAL){
  const shared=capable&&!split,crush=f==="k1"&&kk&&plan?.crush&&plan.count>0;
  kissReuse(read(f),shared?(crush?"БК используется при обоих киссингах и crush":"Значение используется при обоих киссингах"):crush?"БК используется при crush и финальном киссинге":"");
 }
 return split;
}
function paintSavedKiss(b,plan){
 const toggle=$(".kk",b),flag=$(".ksep",b),kk=toggle.checked,root=$(".kc",b),tech=$(".bt",b).value;
 b.kissPlan=plan;
 root.classList.toggle("crush-only",!kk&&tech==="crush"&&!!plan?.crush);
 const message=kissRequirements(tech,plan,kk,false).message;
 const note=$(".kiss-required-note",root);
 note.id="dk-kiss-"+b.dataset.seq;
 note.hidden=!message;
 note.textContent=message||"";
 if(message)toggle.setAttribute("aria-describedby",note.id);else toggle.removeAttribute("aria-describedby");
 if(!syncKissState(root,plan,flag.checked,kk,f=>$("."+f,b))&&flag.checked){
  flag.checked=false;for(const f of KINTER)$("."+f,b).value="";const state=kissAutoState(b);kissAutoForgetInter(state);kissAutoStore(b,state);
 }
 paintKissLabels(b);
}
document.addEventListener("click",event=>{
 const button=event.target.closest(".bifb .kiss-add,.bifb .kiss-remove");if(!button)return;
 const b=button.closest(".bifb"),flag=$(".ksep",b),show=button.classList.contains("kiss-add");
 flag.checked=show;
 const state=kissAutoState(b);kissAutoForgetInter(state);kissAutoStore(b,state);
 KINTER.forEach((key,i)=>{$("."+key,b).value=show&&key.endsWith("p")?$("."+KFINAL[i],b).value:""});
 upd();
 (show?$(".ki1",b):$(".kiss-add",b)).focus({preventScroll:true});
});
function savedKissRow(i,inter=false){
 const pair=(inter?KINTER:KFINAL).slice(i*2,i*2+2),stage=inter?"inter":"final";
 return `<div class="brw kc${i+1} kiss-row" data-kiss-role="${i}" data-kiss-stage="${stage}"><span class="bk kiss-role-${i}"></span><span class="u"><input class="${pair[0]}" inputmode="decimal"><i>мм</i></span><span class="u"><input class="${pair[1]} atm" inputmode="decimal" value="${inter?"":"12"}" tabindex="-1"><i>атм</i></span></div>`;
}
function addBif(k,explicit=false){if(!anatomyCreateFork(k))return;const sr=$(`.srow[data-k=${k}]`),d=document.createElement("div");d.className="bifb line";d.dataset.src=k;d.dataset.seq=++SEQ;if(explicit)d.dataset.bfPick="1";
d.innerHTML=`<div class="bhd"><b class="l bt0">Бифуркация</b><button type="button" class="sm bf-edit">Изменить</button><button type="button" class="sm kt-help" data-kt-tour="bif" aria-label="Как заполнить бифуркацию" title="Как заполнить бифуркацию">?</button><b class="bnm"></b><select class="bt" tabindex="-1">${BTO().map(v=>`<option value="${v}">${BTL[v]}`).join("")}</select><span class="bfg"><span class="bf"><span class="l lbm">осн.</span><span class="br"><select class="bm" tabindex="-1">${bfOpt(BFO[k].m)}</select><button class="bw wm bwa" type="button" hidden data-bfadd="m" tabindex="-1">+ стент</button></span><label class="c swc bpv" hidden title="в основной ветви — ранее установленный стент: боковая ветвь отходит от стентированного участка, новый стент только в боковую"><input type="checkbox" class="bprv" tabindex="-1">ранее уст. стент</label></span><span class="bf"><span class="l lbs">бок.</span><span class="br"><select class="bs2" tabindex="-1">${bfOpt(BFO[k].s||BFO[k].m)}</select><button class="bw ws bwa" type="button" hidden data-bfadd="s" tabindex="-1">+ стент</button></span></span></span><span class="bsp"></span><input class="bord" placeholder="порядок" tabindex="-1" hidden><button class="sm bxd" data-delbf="1" tabindex="-1" title="убрать бифуркацию">✕</button></div>
<div class="bb4"><div class="bc bpre"><input class="bpre2on" type="checkbox" hidden><span class="bh3">Предилатация ${bfPre2Button(true,'aria-expanded="false"')}${bfPre2Button(false)}</span><div class="brw"><span class="u"><input class="bpb" value="2,0" title="баллон предилатации бифуркации, мм"><i>мм</i></span><span class="u"><input class="bpq atm" value="12" tabindex="-1" title="давление предилатации, атм"><i>атм</i></span></div><div class="bpre2-reveal"><div><div class="brw bpre2-row"><span class="u"><input class="bpb2" inputmode="decimal" placeholder="–" title="Второй БК предилатации, мм" aria-label="Второй БК предилатации, мм"><i>мм</i></span><span class="u"><input class="bpq2 atm" inputmode="decimal" value="12" title="Давление второго БК предилатации, атм" aria-label="Давление второго БК предилатации, атм"><i>атм</i></span></div></div></div></div><div class="bc kc"><input type="checkbox" class="ksep" hidden><span class="bh3">«Киссинг» ${cb("kk","","ksw").replace('type="checkbox"','type="checkbox" role="switch" aria-label="Киссинг" checked')}${kissPlus()}</span><div class="kiss-reveal"><div><div class="kiss-stage">Промежуточный ${kissRemove()}</div>${savedKissRow(0,true)}${savedKissRow(1,true)}<div class="kiss-stage kiss-final-caption">Финальный</div></div></div>${savedKissRow(0)}${savedKissRow(1)}<span class="kno">не выполнялся</span><span class="kiss-required-note" hidden></span></div><div class="bc"><span class="bh3">ПОТ</span><div class="brw"><span class="bnc">NC</span><span class="u"><input class="pb" title="баллон NC для проксимальной оптимизации, мм"><i>мм</i></span><span class="u"><input class="pp atm" value="12" tabindex="-1" title="давление, атм"><i>атм</i></span></div></div></div><div class="bfrc" hidden><span class="bh3 bfrl">ФРК бок.</span><span class="u"><input class="bfv" inputmode="decimal" title="ФРК/МРК боковой ветви после стента основной ветви"></span><span class="bfs_"></span></div>`;
PRESSURES.apply(d);$(".bfs",sr).append(d);const t0=$(".srow[data-k=tr] .trs"),bm0=k=="tr"?"tr-"+(t0?t0.value:"pm"):k=="pka"?"pka-zmzhv":k;let pair=[bm0,sideFor(k,bm0)];if(KAGAnatomy.hasRecords()){const choices=anatomyForkChoices(k);if(!choices.some(([m,s])=>m===pair[0]&&s===pair[1]))pair=choices[0]||pair}$(".bm",d).value=pair[0];$(".bs2",d).value=pair[1];if(!explicit)$$(".ebf",sr).forEach(x=>x.checked=true);return d}
function bifPrev(C,ent){const M=PAR[C];if(!M||!BFO[M]||!anatomyCreateFork(M)||!anatomyTransitionCompatible(M,C))return null;const msr=$(`.srow[data-k=${M}]`);if(!msr)return null;let b=$$(".bifb").find(x=>x.dataset.src==M&&$(".bs2",x).value==C);if(!b){addBif(M);b=$$(`.bifb[data-src=${M}]`,msr).pop()}if(!b)return null;
const sr=$(`.srow[data-k=${C}]`),es=sr?$$(".ent:not(.bap)",sr):[],e=ent||es.find(x=>$(".eo2",x)&&$(".eo2",x).checked&&!$(".ebf",x).checked)||es.find(x=>!$(".ebf",x).checked);es.forEach(x=>{if(x!==e&&$(".ebf",x).checked&&bfOfE(x)===b)$(".ebf",x).checked=false});if(e){e.dataset.bfx=b.dataset.seq;$(".ebf",e).checked=true}
const pv=$(".bprv",b);if(pv)pv.checked=true;
setV($(".bm",b),M);setV($(".bs2",b),C);{const bt=$(".bt",b),o=[...bt.options].find(o=>o.value=="T");if(o)setV(bt,"T")}upd();if(pv&&!pv.checked){pv.checked=true;upd()}return b}
// Quick UI has no legacy ON path. Internal membership flags stay checked
// when a non-provisional technique is managed on its saved card.
function bfDissolve(b){
 if(!b?.isConnected)return false;
 const members=$$(".srow .ent,.srow .bent").filter(e=>e.dataset.bfx===b.dataset.seq||!e.dataset.bfx&&!b.dataset.bfPick&&$(".ebf",e)?.checked&&bfOfE(e)===b);
 for(const e of members){
  // Keep explicit physical routes; restore a route imposed solely by Quick Provisional.
  if(b.dataset.quickProvisional!=="1")delete e.dataset.bfPickTransition;delete e.dataset.bfauto;delete e.dataset.bfKeepFailedRoute;
  bfPickClear(e);
 }
 b.remove();upd();return true;
}
document.addEventListener("change",ev=>{
 const t=ev.target;if(!t.matches?.(".ent .ebf"))return;
 ev.stopImmediatePropagation();
 const entry=t.closest(".ent"),b=entry.dataset.bfx&&$$(".bifb").find(x=>x.dataset.seq===entry.dataset.bfx)||(!t.checked&&bfOfE(entry));
 if(!t.checked){
  if(b&&$(".bt",b).value!=="prov"){t.checked=true;return}
  if(b){bfDissolve(b);return}
  return;
 }
 if(b){return}
 // The native checkbox toggled before this event; revert until commit.
 t.checked=false;window.BFQUICKSTART?.(entry);
},true);

function bfBlink(b2){if(!b2)return;if(TAB=="out")setTab("in");try{b2.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){ERR(_)}b2.classList.remove("bfblink");void b2.offsetWidth;b2.classList.add("bfblink");setTimeout(()=>b2.classList.remove("bfblink"),2600)}
function bifFill(b){if(!b||b.dataset.bfPick||$(".bt",b).value=="prov")return;const mem=()=>$$(".srow:not(.hid) .ent").filter(e=>$(".ebf",e).checked&&bfOfE(e)===b),own=e=>{e.dataset.bfx=b.dataset.seq;$(".ebf",e).checked=true};
const bm=$(".bm",b).value,pv_=!!($(".bprv",b)&&$(".bprv",b).checked),ks=pv_?[$(".bs2",b).value]:[$(".bs2",b).value,TRM(bm)?TB(bm):bm];
if(PTY(bm)&&!pv_){const sr=$(`.srow[data-k=${TB(bm)}]`);if(sr&&!sr.classList.contains("hid")){const c=$$(".ent:not(.bap)",sr).filter(e=>!$(".ebf",e).checked);while(mem().length<2&&c.length)own(c.shift())}return}
for(const k of ks){if(mem().length>=(pv_?1:2))break;const sr=$(`.srow[data-k=${k}]`);if(!sr||sr.classList.contains("hid")||!bfCands(k).includes(b)||mem().some(e=>e.closest(".srow")===sr))continue;const cs_=$$(".ent:not(.bap)",sr).filter(e=>!$(".ebf",e).checked),c=pv_&&cs_.find(e=>$(".eo2",e)&&$(".eo2",e).checked)||cs_[0];if(c)own(c)}}
// Label the physical implant's chosen route, not the role to which it may be assigned.
function bfPhysicalRouteName(e){
 const k=e.closest(".srow").dataset.k,toggle=$(k==="tr"?".tr1":".etx",e),target=$(k==="tr"?".trs":".exb",e)?.value;
 const gb=$$(".egb",e).map(x=>x.checked),es=$$(".es",e).flatMap((x,i)=>x.checked?[SG[i]]:[]).join("–");
 const seg=gb[0]?"граница П/С":gb[1]?"граница С/Д":es;
 const start=$(".ean",e)?.checked?"анастомоз":[$(".eo2",e)?.checked?"от устья":"",seg].filter(Boolean).join(", ");
 const label=(k,segment)=>(k==="tr"?"Ствол ЛКА":BNm(k))+(segment?" ("+segment+")":"");
 const dest=$(k==="tr"?".trt":".ext",e)?.selectedOptions[0]?.textContent.trim();
 if(unresolvedRcaTransition(e))return label(k,start)+" · переход требует уточнения";
 return toggle?.checked&&target&&ag(target)?label(k,start)+" → "+label(target,dest):label(k,start);
}
// Model-side validation needs only the already-selected route; assigning a new
// route is a UI operation and depends on SELECT options not stored in MODEL().
function bfPickInfo(b,role,e,withCanSet=true){
 const bm=$(".bm",b).value,side=$(".bs2",b).value,route=TRM(bm);
 const rowKey=e.closest(".srow").dataset.k;
 const target=role==="main"?(route?TRK(bm):bm):side;
 const host=role==="main"&&route?TB(bm):rowKey;
 const toggle=$(rowKey==="tr"?".tr1":".etx",e);
 const branch=$(rowKey==="tr"?".trs":".exb",e);
 const destination=toggle?.checked&&branch?.value||rowKey;
 const compatible=anatomyForkCompatible(b.dataset.src,bm,side);
 const routeOk=rowKey===destination||anatomyTransitionCompatible(rowKey,destination);
 const exact=compatible&&routeOk&&destination===target&&(role!=="main"||!route||rowKey===host)&&(!bfOrdinarySideCross(b,e,role)||["T","cul"].includes($(".bt",b).value));
 const canSet=withCanSet&&compatible&&anatomyTransitionCompatible(host,target)&&role==="main"&&route&&rowKey===host&&destination===rowKey&&toggle&&
  [...branch.options].some(option=>option.value===target);
 return {exact,canSet,toggle,branch,target};
}
// A parent-row implant ending in the selected side branch needs explicit interpretation.
function bfOrdinarySideCross(b,e,role){
 if(!b?.dataset.bfPick||role!=="side")return null;
 const main=$(".bm",b).value,side=$(".bs2",b).value,tech=$(".bt",b).value;
 if(TRM(main)||PAR[side]!==main||e.closest(".srow").dataset.k!==main||!$(".etx",e)?.checked||$(".exb",e).value!==side)return null;
 const end=+($(".ext",e).value||0);
 return {main,side,end,tech,signature:[tech,main,side,end].join(":")};
}
function bfSideGeometry(b,e,role="side"){
 const g=bfOrdinarySideCross(b,e,role);
 return g&&["T","cul"].includes(g.tech)?g:null;
}
function bfSideClin(b,e){
 const g=bfSideGeometry(b,e,e.dataset.bfPickRole);
 return g&&e.dataset.bfx===b.dataset.seq&&e.dataset.bfSideConfirmed===g.signature?g:null;
}
function bfPickClear(e){
 const saved=e.dataset.bfPickTransition;
 if(saved){
  const isTrunk=e.closest(".srow").dataset.k==="tr";
  const toggle=$(isTrunk?".tr1":".etx",e),branch=$(isTrunk?".trs":".exb",e);
  const [wasChecked,wasBranch,appliedBranch]=JSON.parse(saved);
  if(toggle?.checked&&branch?.value===appliedBranch){toggle.checked=wasChecked;branch.value=wasBranch}
  delete e.dataset.bfPickTransition;
 }
 $(".ebf",e).checked=false;
 delete e.dataset.bfx;
 delete e.dataset.bfside;
 delete e.dataset.bfPickRole;
 delete e.dataset.bfSideConfirmed;
}
function bfPickLink(b,role,e,confirmed){
 const geometry=bfSideGeometry(b,e,role);
 if(geometry&&confirmed!==geometry.signature&&!bfSideClin(b,e))return false;
 const {exact,canSet,toggle,branch,target}=bfPickInfo(b,role,e);
 if(!exact&&!canSet)return false;
 if(geometry)e.dataset.bfSideConfirmed=geometry.signature;else delete e.dataset.bfSideConfirmed;
 if(!exact){
  if(!canSet)return false;
  e.dataset.bfPickTransition=JSON.stringify([toggle.checked,branch.value,target]);
  toggle.checked=true;
  branch.value=target;
 }
 e.dataset.bfx=b.dataset.seq;
 e.dataset.bfPickRole=role;
 if(role==="side")e.dataset.bfside="1";else delete e.dataset.bfside;
 $(".ebf",e).checked=true;
 return true;
}
// A replacement inherits the failed physical route only, never its size/device settings.
function bfFailureLocation(e){
 const source=e.closest(".srow").dataset.k,checks=q=>$$(q,e).map(x=>x.checked);
 return {source,es:checks(".es"),egb:checks(".egb"),ost:!!$(".eo2",e)?.checked,
  ean:!!$(".ean",e)?.checked,transition:!!$(source==="tr"?".tr1":".etx",e)?.checked,
  target:$(source==="tr"?".trs":".exb",e)?.value||"",
  end:$(source==="tr"?".trt":".ext",e)?.value||"",
  confirmed:e.dataset.bfSideConfirmed||""};
}
function bfReplacementChoices(b,role){
 const choices=$$(".srow:not(.hid) .bent[data-bf-break]").flatMap(e=>{
  const f=JSON.parse(e.dataset.bfBreak),loc=f.location||bfFailureLocation(e);
  if(f.historical||f.group!==b.dataset.seq||f.role!==role||f.bm!==$(".bm",b).value||f.bs!==$(".bs2",b).value||f.tech!==$(".bt",b).value||!arteryAvailable(loc.source))return [];
  const dest=loc.transition?loc.target:loc.source,route=f.bm;
  if(role==="main"?(dest!==(TRM(route)?TRK(route):route)||TRM(route)&&loc.source!==TB(route)):dest!==f.bs)return [];
  return [{e,loc}];
 });
 // Multiple failed deliveries at identical locations have the same replacement route.
 const unique=new Map();
 for(const x of choices)unique.set(JSON.stringify(x.loc),x);
 return [...unique.values()];
}
function bfFailureChoiceName(loc){
 const seg=loc.egb[0]?"граница П/С":loc.egb[1]?"граница С/Д":loc.es.flatMap((on,i)=>on?[SG[i]]:[]).join("–");
 const start=loc.ean?"анастомоз":[loc.ost?"от устья":"",seg].filter(Boolean).join(", ");
 const label=(k,v)=>(k==="tr"?"Ствол ЛКА":BNm(k))+(v?" ("+v+")":"");
 return label(loc.source,start)+(loc.transition?" → "+label(loc.target,loc.end===""?"":SG[+loc.end]):"");
}
function bfApplyFailureLocation(e,loc){
 for(const [q,vals] of [[".es",loc.es],[".egb",loc.egb]])$$(q,e).forEach((x,i)=>x.checked=!!vals[i]);
 for(const [q,v] of [[".eo2",loc.ost],[".ean",loc.ean],[loc.source==="tr"?".tr1":".etx",loc.transition]]){const x=$(q,e);if(x)x.checked=v}
 for(const [q,v] of [[loc.source==="tr"?".trs":".exb",loc.target],[loc.source==="tr"?".trt":".ext",loc.end]]){const x=$(q,e);if(x&&[...x.options].some(o=>o.value===v))x.value=v}
 e.dataset.m="1";
 $(".ez",e).value="";
}
const bfAddLabel=(b,role)=>{
 const route=$(".bm",b).value,side=$(".bs2",b).value;
 const failed=bfReplacementChoices(b,role),loc=failed.length===1?failed[0].loc:null;
 const name=k=>k==="tr"?"ствол ЛКА":BNm(k);
 return "+ стент в "+(loc?(loc.transition?name(loc.source)+"–"+name(loc.target):name(loc.source)):role==="side"?name(side):TRM(route)?name(TB(route))+"–"+name(TRK(route)):name(route));
};
let bfScrollFrame=0,bfHoverUntil=0;
const bfScrolling=()=>!!bfScrollFrame||performance.now()<bfHoverUntil;
function bfCancelScroll(){if(bfScrollFrame)cancelAnimationFrame(bfScrollFrame);bfScrollFrame=0;bfHoverUntil=0}
for(const type of ["wheel","touchstart","pointerdown"])document.addEventListener(type,bfCancelScroll,{capture:true,passive:true});
document.addEventListener("keydown",ev=>{if(["PageUp","PageDown","Home","End","ArrowUp","ArrowDown"," ","Tab"].includes(ev.key)||ev.ctrlKey&&ev.key.toLowerCase()==="z")bfCancelScroll()},true);
function bfRevealMember(entry,{highlight=true,nearest=false}={}){
 bfCancelScroll();bfHoverUntil=performance.now()+250;
 const field=$(".ez",entry);
 field?.focus({preventScroll:true});field?.select();
 const root=document.scrollingElement,start=window.scrollY,r=entry.getBoundingClientRect();
 const top=nearest&&r.top>=0&&r.bottom<=innerHeight?start:Math.max(0,Math.min(root.scrollHeight-innerHeight,start+r.top+r.height/2-innerHeight/2));
 if(highlight){entry.classList.remove("hl2");void entry.offsetWidth;entry.classList.add("hl2")}
 Disclosure.create(entry);
 if(matchMedia("(prefers-reduced-motion: reduce)").matches||Math.abs(top-start)<2){window.scrollTo({top,behavior:"instant"});return}
 let t0=null;
 const tick=now=>{
  if(!entry.isConnected){bfCancelScroll();return}
  if(t0===null)t0=now;
  const u=Math.min(1,(now-t0)/420),ease=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
  window.scrollTo({top:start+(top-start)*ease,behavior:"instant"});
  bfScrollFrame=u<1?requestAnimationFrame(tick):0;
  if(u===1)bfHoverUntil=performance.now()+150;
 };
 bfScrollFrame=requestAnimationFrame(tick);
}
function bfCreateMember(b,role,command="__new"){
 const route=$(".bm",b).value,choices=bfReplacementChoices(b,role),explicit=command.startsWith("__new:");
 const failed=explicit?choices.find(x=>x.e.dataset.seq===command.slice(6)):choices.length===1?choices[0]:null;
 if(explicit&&!failed||choices.length>1&&!explicit)return null;
 const loc=failed?.loc||null,key=loc?.source||(role==="main"?TB(route):$(".bs2",b).value);
 const targetRow=$(`.srow[data-k="${key}"]`);
 if(!targetRow||!arteryAvailable(key))return null;
 $("#stent").checked=true;
 const before=new Set($$(".ent",targetRow));
 addSt(targetRow,"0");
 const next=$$(".ent",targetRow).find(x=>!before.has(x));
 if(!next)return null;
 next.dataset.bfauto="1";
 if(loc){
  freshBifPost(next);
  bfApplyFailureLocation(next,loc);
  if(!b.dataset.bfPick)next.dataset.bfKeepFailedRoute=JSON.stringify([b.dataset.seq,route,$(".bs2",b).value,$(".bt",b).value]);
 }else if(role==="main"&&TRM(route)){
  const toggle=$(key==="tr"?".tr1":".etx",next),branch=$(key==="tr"?".trs":".exb",next);
  next.dataset.bfPickTransition=JSON.stringify([toggle.checked,branch.value,TRK(route)]);
  toggle.checked=true;branch.value=TRK(route);
 }
 if(!bfPickLink(b,role,next,loc?.confirmed)){next.remove();return null}
 delete b.dataset["bfNoAuto"+role];
 return next;
}
function bfLegacyRoleControls(b,role,button,missing){
 const choices=missing?bfReplacementChoices(b,role):[];
 button.hidden=!missing||choices.length>1;
 button.textContent=bfAddLabel(b,role);button.tabIndex=0;
 let menu=$(".bf-legacy-replace",button.parentNode);
 if(choices.length>1){
  if(!menu){menu=document.createElement("select");menu.className="bf-legacy-replace";menu.dataset.role=role;menu.setAttribute("aria-label","Выберите локализацию повторной имплантации");button.after(menu)}
  const opts=[new Option("Повторить…",""),...choices.map(({e,loc})=>new Option(bfFailureChoiceName(loc),"__new:"+e.dataset.seq))];
  if([...menu.options].map(o=>o.outerHTML).join("")!==opts.map(o=>o.outerHTML).join(""))menu.replaceChildren(...opts);
 }else menu?.remove();
}
document.addEventListener("change",ev=>{
 const menu=ev.target;if(!menu.matches?.(".bf-legacy-replace")||!menu.value)return;
 const b=menu.closest(".bifb"),entry=bfCreateMember(b,menu.dataset.role,menu.value);
 upd();if(entry)bfRevealMember(entry);
},true);
function bfPickSync(b){
 const group=$(".bfg",b);
 if(!group)return;
 if(!$(".bf-pick",group)){
  for(const [role,branch,label] of [["main",".bm","основной"],["side",".bs2","боковой"]]){
   const slot=document.createElement("span");
   slot.className="bf-pick";
   slot.innerHTML=`<select data-bf-pick="${role}" aria-label="Стент ${label} ветви"></select><button type="button" class="sm bw bwa">+ стент</button>`;
   $(branch,group).closest(".br").append(slot);
  }
 }
 const two=$(".bt",b).value!=="prov",previous=$(".bprv",b).checked;
 const entries=$$(".srow:not(.hid) .ent:not(.bap)");
 const linked=entries.filter(e=>e.dataset.bfx===b.dataset.seq&&e.dataset.bfPickRole&&$(".ebf",e).checked);
 const valid=(role,e)=>role==="main"?!previous:two;
 // A checked implant may have been linked by the ordinary card/sync path,
 // without the wizard's role metadata. Reconcile only an exact, unique live role.
 const inferred=entries.filter(e=>$(".ebf",e).checked&&bfOfE(e)===b&&!e.dataset.bfPickRole);
 for(const role of ["main","side"]){
  if(!valid(role)||linked.some(e=>e.dataset.bfPickRole===role&&bfPickInfo(b,role,e).exact))continue;
  const other=role==="main"?"side":"main",c=inferred.filter(e=>$(".ebf",e).checked&&bfPickInfo(b,role,e).exact&&(!valid(other)||!bfPickInfo(b,other,e).exact)&&!bfSideGeometry(b,e,role));
  if(c.length===1&&b.dataset["bfNoAuto"+role]!=="1"&&bfPickLink(b,role,c[0]))linked.push(c[0]);
 }
 for(const e of inferred)if(!e.dataset.bfPickRole){$(".ebf",e).checked=false;delete e.dataset.bfx;}

 linked.forEach(e=>{const role=e.dataset.bfPickRole;if(!valid(role,e)||!bfPickInfo(b,role,e).exact)bfPickClear(e)});
 for(const select of $$("[data-bf-pick]",group)){
  const role=select.dataset.bfPick;
  const addButton=$("button",select.parentNode);
  select.required=valid(role);
  select.hidden=!valid(role);
  select.disabled=!valid(role);
  addButton.hidden=true;
  if(!valid(role))continue;
  let selected=linked.find(e=>e.dataset.bfPickRole===role&&$(".ebf",e).checked);
  // Every physical implant present when this role failed is explicit-only,
  // independent of creation/ribbon order. Union snapshots of repeated failures.
  const failed=!selected?bfReplacementChoices(b,role):[];
  const failures=$$(".bent[data-bf-break]").flatMap(e=>{
   const f=JSON.parse(e.dataset.bfBreak);
   return !f.historical&&f.group===b.dataset.seq&&f.role===role&&f.bm===$(".bm",b).value&&f.bs===$(".bs2",b).value&&f.tech===$(".bt",b).value?[{e,f}]:[];
  });
  const preexisting=new Set(failures.flatMap(({f})=>f.preexisting||[]));
  const lastFailure=Math.max(0,...failures.map(({e})=>Number(e.dataset.seq)));
  const available=entries.filter(e=>{
   // Retain original sequence guard for older snapshots; failure-time IDs
   // cover implants created later than the failed one but before failure.
   if($(".ebf",e).checked||preexisting.has(e.dataset.seq)||lastFailure&&Number(e.dataset.seq)<=lastFailure)return false;
   const {exact,canSet}=bfPickInfo(b,role,e);
   return (exact||canSet&&!b.dataset["bfReplace"+role])&&!bfSideGeometry(b,e,role);
  });
  const other=role==="main"?"side":"main";
  const roleConflict=available.length===1&&valid(other)&&
   !linked.some(e=>e.dataset.bfPickRole===other&&$(".ebf",e).checked)&&
   (()=>{const info=bfPickInfo(b,other,available[0]);return info.exact||info.canSet})();
  if(!selected&&available.length===1&&!roleConflict&&b.dataset["bfNoAuto"+role]!=="1"){
   if(bfPickLink(b,role,available[0])){selected=available[0];linked.push(selected)}
  }
  const options=[new Option("Выбрать","")];
  for(const e of entries){
   if(e!==selected&&$(".ebf",e).checked)continue;
   const {exact,canSet,target}=bfPickInfo(b,role,e);
   if(!exact&&!canSet)continue;
   const number=$(".enum",e)?.textContent.trim()||e.dataset.on;
   const size=$(".ez",e).value.trim();
   const option=new Option([number?"№ "+number:"",bfPhysicalRouteName(e),size,canSet?"с переходом в "+BNm(target):""].filter(Boolean).join(" · "),e.dataset.seq);
   option.label=selected===e&&number?"№ "+number:option.textContent;
   options.push(option);
  }
  addButton.textContent=bfAddLabel(b,role);
  addButton.hidden=!!selected||failed.length>1||(!failed.length&&options.length>1);
  if(!selected&&failed.length>1)for(const {e,loc} of failed)options.push(new Option("Повторить: "+bfFailureChoiceName(loc),"__new:"+e.dataset.seq));
  if(!addButton.hidden){const command=new Option("Добавить стент","__new");command.hidden=true;options.push(command)}
  if([...select.options].map(o=>o.outerHTML).join("")!==options.map(o=>o.outerHTML).join(""))select.replaceChildren(...options);
  select.value=selected?.dataset.seq||"";
 }
}
// A compact closed picker has its full option descriptions when opened.
function bfFullPickerLabels(select){
 for(const option of select.options)if(/^\d+$/.test(option.value))option.label=option.textContent;
}
for(const type of ["pointerdown","focusin","keydown"])document.addEventListener(type,event=>{
 const select=event.target;
 if(select.matches?.("select[data-bf-pick]"))bfFullPickerLabels(select);
},true);
document.addEventListener("focusout",event=>{
 const select=event.target;if(!select.matches?.("select[data-bf-pick]"))return;
 const option=select.selectedOptions[0],number=option?.textContent.match(/^№ \d+/)?.[0];
 if(number)option.label=number;
},true);
// Saved/Undo-restored cards use delegated actions, never lost element-bound listeners.
document.addEventListener("click",e=>{
 const button=e.target.closest?.(".bf-pick button");
 if(!button||button.hidden||button.disabled)return;
 const select=$("[data-bf-pick]",button.parentNode);
 if(!select||select.disabled||![...select.options].some(o=>o.value==="__new"))return;
 select.value="__new";
 select.dispatchEvent(new Event("change",{bubbles:true}));
});
document.addEventListener("change",e=>{
 const select=e.target;
 if(!select.matches?.("[data-bf-pick]"))return;
 const b=select.closest(".bifb"),role=select.dataset.bfPick;
 const entries=$$(".srow .ent:not(.bap)");
 let next=entries.find(e=>e.dataset.seq===select.value),created=false;
 if(select.value==="__new"||select.value.startsWith("__new:")){
  next=bfCreateMember(b,role,select.value);
  if(!next){bfPickSync(b);return}
  created=true;
 }
 if(!created&&next&&bfSideGeometry(b,next,role)&&!bfSideClin(b,next)){bfPickSync(b);window.BFEDITOPEN(b);return}
 if(!created&&next&&!bfPickLink(b,role,next)){bfPickSync(b);return}
 if(next)delete b.dataset["bfNoAuto"+role];else b.dataset["bfNoAuto"+role]="1";
 entries.filter(e=>e.dataset.bfx===b.dataset.seq&&e.dataset.bfPickRole===role&&e!==next).forEach(bfPickClear);
 upd();
 if(created&&next?.isConnected)bfRevealMember(next);
},true);
// Completed master cards must never mutate their anatomic branches outside the edit transaction.
// Cache the committed values in the normal synchronization pass to also catch native or synthetic select changes.
const bfBranchesCommitted=new WeakMap();
function bfRememberBranches(b){
 if(!b.dataset.bfPick)return;
 const fields=[$(".bm",b),$(".bs2",b)];
 bfBranchesCommitted.set(b,fields.map(x=>x.value));
 fields.forEach((f,i)=>{
  const name=i?"боковую":"основную";
  f.title="Изменить "+name+" ветвь в мастере бифуркации";
  f.setAttribute("aria-label",f.title);
  f.setAttribute("aria-haspopup","dialog");
 });
}
function bfProtectedBranch(t){return t?.matches?.(".bifb[data-bf-pick] select.bm,.bifb[data-bf-pick] select.bs2")&&bfBranchesCommitted.has(t.closest(".bifb"));}
function bfOpenBranchEditor(t){if(!$("#bfch"))window.BFEDITOPEN?.(t);}
// Do not open the native dropdown; click (including touch-generated click) opens the editor.
for(const type of ["pointerdown","mousedown"])document.addEventListener(type,e=>{
 if(!bfProtectedBranch(e.target)||e.button!==0)return;
 e.preventDefault();e.stopImmediatePropagation();
},true);
document.addEventListener("click",e=>{
 if(!bfProtectedBranch(e.target))return;
 e.preventDefault();e.stopImmediatePropagation();bfOpenBranchEditor(e.target);
},true);
document.addEventListener("keydown",e=>{
 if(!bfProtectedBranch(e.target)||e.key==="Tab"||e.key==="Escape"||e.ctrlKey||e.metaKey)return;
 if(!["Enter"," ","F2","F4","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Home","End","PageUp","PageDown"].includes(e.key)&&e.key.length!==1)return;
 e.preventDefault();e.stopImmediatePropagation();bfOpenBranchEditor(e.target);
},true);
// An input/change sent by a select (keyboard, assistive technology or tests) must be reverted before
// any normal change listener can unlink stents, regenerate the protocol or record an undo step.
for(const type of ["input","change"])document.addEventListener(type,e=>{
 const t=e.target;if(!bfProtectedBranch(t))return;
 const b=t.closest(".bifb"),values=bfBranchesCommitted.get(b),fields=[$(".bm",b),$(".bs2",b)];
 const changed=fields.some((f,i)=>f.value!==values[i]);
 fields.forEach((f,i)=>{f.value=values[i]});
 e.stopImmediatePropagation();
 if(changed)bfOpenBranchEditor(t);
},true);
const bfKeepRoute=(b,e)=>e.dataset.bfKeepFailedRoute===JSON.stringify([b.dataset.seq,$(".bm",b).value,$(".bs2",b).value,$(".bt",b).value]);
function autoBif(){$$(".bifb").forEach(b=>{const src=b.dataset.src,bm=$(".bm",b),bs=$(".bs2",b),cu=$(".bt",b).value=="cul";$(".lbm",b).textContent=cu?"1-й стент":"осн.";$(".lbs",b).textContent=cu?"2-й стент":"бок.";{const nm=$(".bnm",b);if(nm){const o_=$(".bm",b).selectedOptions[0],sd=$(".bs2",b).value;nm.textContent=(o_?o_.textContent:"")+(sd?" / "+BNm(sd):"")}}
[bm,bs].forEach(sel=>{[...sel.options].forEach(o=>{const kk=TRM(o.value)?TRK(o.value):o.value;o.hidden=!(vis(kk)||ohid(kk))||kk!==src&&!anatomyTransitionCompatible(src,kk)});if(!KAGAnatomy.hasRecords()&&!quickProvisionalGroup(b)&&sel.selectedOptions[0]&&sel.selectedOptions[0].hidden){const f=[...sel.options].find(o=>!o.hidden);if(f)sel.value=f.value}});
if((TRM(bm.value)?TRK(bm.value):bm.value)==bs.value){const pm_=b.dataset.pm,ps_=b.dataset.ps,mk=TRM(bm.value)?TRK(bm.value):bm.value;
if(pm_&&ps_&&mk!==pm_){const o=[...bs.options].find(o=>o.value==pm_&&!o.hidden);if(o)bs.value=pm_}
else if(pm_&&ps_&&bs.value!==ps_){const o=[...bm.options].find(o=>!o.hidden&&(TRM(o.value)?TRK(o.value):o.value)==ps_);if(o)bm.value=o.value}}
if((TRM(bm.value)?TRK(bm.value):bm.value)==bs.value){const sv=sideFor(src,bm.value),op=[...bs.options].find(o=>o.value==sv&&!o.hidden)||[...bs.options].find(o=>!o.hidden&&o.value!=bm.value);if(op)bs.value=op.value}
if(!anatomyForkCompatible(src,bm.value,bs.value))return;
if(!b.dataset.bfPick&&src=="tr")$$(".srow[data-k=tr] .ent").filter(e=>$(".ebf",e).checked&&bfOfE(e)===b).forEach((e,i)=>{if(bfKeepRoute(b,e))return;$(".tr1",e).checked=true;$(".trs",e).value=i==0?TRK(bm.value):bs.value});
if(!b.dataset.bfPick&&src=="pka"&&TRM(bm.value))$$(".srow[data-k=pka] .ent").filter(e=>$(".ebf",e).checked&&bfOfE(e)===b).forEach((e,i)=>{if(bfKeepRoute(b,e))return;const x=$(".etx",e);if(x){x.checked=true;$(".exb",e).value=i==0?TRK(bm.value):bs.value}});
b.dataset.pm=TRM(bm.value)?TRK(bm.value):bm.value;b.dataset.ps=bs.value;
{const bt=$(".bt",b),pt=PTY(bm.value);const iv_=pt&&TB(bm.value)==bs.value;[...bt.options].forEach(o=>o.hidden=pt&&!["prov","tt","T","cul"].concat(iv_?["rT","rtt"]:[]).includes(o.value));if(bt.selectedOptions[0]&&bt.selectedOptions[0].hidden)bt.value="prov";/* 4.24 (А): основная ветвь, для которой нет выбранной техники, — серая, с подсказкой (раньше техника молча становилась «провизорной») */{const tv=bt.value,PV=!!($(".bprv",b)&&$(".bprv",b).checked&&!$(".bpv",b).hidden),PVT="основная и боковая ветви заданы ранее установленным стентом — чтобы поменять, выключите «ранее уст. стент»",tb=o=>PTY(o.value)&&(tv=="crush"||tv=="dk"),mk=TRM(bm.value)?TRK(bm.value):bm.value;
/* 4.24 (А) + 4.25: основная ветвь, для которой нет выбранной техники, — серая с подсказкой; при «ранее уст. стенте» ветви не меняются */
const set=(o,bad,ti)=>{if(o.disabled!==bad)o.disabled=bad;ti=bad?ti:"";if(o.title!==ti)o.title=ti};
[...bm.options].forEach(o=>{if(o.value===bm.value)return set(o,false);set(o,PV||tb(o),PV?PVT:BTL[tv]+" недоступен для "+o.textContent.trim())});
/* 4.25: боковая, выбор которой поменял бы основную на недоступную (как в autoBif: боковая = ветвь основной → основная становится той, что ведёт в прежнюю боковую) */
[...bs.options].forEach(o=>{if(o.value===bs.value)return set(o,false);let bad=PV,ti=PVT;if(!bad&&o.value===mk){const t2=[...bm.options].find(x=>!x.hidden&&(TRM(x.value)?TRK(x.value):x.value)==bs.value);if(t2&&tb(t2)){bad=true;ti=BTL[tv]+" недоступен для "+t2.textContent.trim()}}set(o,bad,ti)})}
if(!b.dataset.bfPick&&pt&&TB(bm.value)==src){const me=$$(`.srow[data-k=${src}] .ent`).filter(e=>$(".ebf",e).checked&&bfOfE(e)===b),mn=e=>{const a=$$(".es",e).map((x,i)=>x.checked?i:9).concat($$(".egb",e).map((x,i)=>x.checked?i+.5:9));return Math.min(...a)};const mi=me.length?me.reduce((a,e)=>mn(e)<mn(a)?e:a,me[0]):null;me.forEach(e=>{if(bfKeepRoute(b,e))return;const x=$(".etx",e);if(!x)return;x.checked=e===mi;if(e===mi)$(".exb",e).value=TRK(bm.value)})}}if(b.dataset.bfPick){bfPickSync(b);bfRememberBranches(b)};});
$$(".srow[data-k=tr] .ent").forEach(e=>{const inb=$(".ebf",e).checked&&!!bfOfE(e);$(".tr1",e).closest("label").hidden=false;$(".tr1",e).closest("label").classList.toggle("bfoff",inb);$(".trs",e).hidden=false;$(".trs",e).classList.toggle("bfoff",inb)})}
window.BIFS=sel=>{const b=sel.closest(".bifb");if(!b)return"";const tech=sel.value,bm=$(".bm",b).value,bs=$(".bs2",b).value,tr=TRM(bm),pn=k=>k=="tr"?"ствол ЛКА":ag(k).n;
const P=tr?(TB(bm)=="tr"?"Ствол ЛКА":ag(TB(bm)).n):ag(bm).n,D=tr?ag(TRK(bm)).n:ag(bm).n,Sd=ag(bs).n,M=tr?pn(TB(bm))+"-"+ag(TRK(bm)).n:ag(bm).n,S=Sd;
const IVT=tr&&TB(bm)==bs,G={prov:{a:"M66 56H300",b:"",n:[1,0],t:`один стент в ${M} через устье ${S}; ${S} без стента.`},
tt:{a:"M66 56H300",b:"M216 70L316 120",n:[1,2],t:IVT?`первый стент ${M}, второй в ${S} тотчас после отхождения ${D}, без протрузии.`:`первый стент в ${M}, второй точно от устья ${S}, без протрузии.`},
rtt:{a:"M66 56H300",b:"M216 70L316 120",n:[2,1],t:IVT?`первым стент в ${S} тотчас после отхождения ${D}, без протрузии, затем стент ${M}.`:`первым стент от устья ${S}, затем стент в ${M}.`},
T:{a:"M66 56H300",b:"M190 57L316 120",n:[1,2],t:IVT?`первый стент ${M}, второй в ${S} дистальнее отхождения ${D} с небольшой протрузией в стент ${M}.`:`первый стент в ${M}, второй от устья ${S} с небольшой протрузией в просвет ${M}.`},
rT:{a:"M66 56H300",b:"M190 57L316 120",n:[2,1],t:IVT?`первым стент в ${S} дистальнее отхождения ${D} с небольшой протрузией в зону бифуркации, «киссинг», затем стент ${M}, «рекроссинг» и финальный «киссинг».`:`первым стент от устья ${S}, затем стент в ${M}.`},
cul:{a:"M66 52H300",b:"M66 61H196L316 120",n:[1,2],t:`первый стент в ${M}, второй из проксимальной части в ${S}; в проксимальной части стенты перекрываются.`},
crush:{a:"M66 53H300",b:"M168 62H198L316 120",n:[2,1],t:`первым стент в ${S} с протрузией в ${M}, протрузия сминается баллоном, затем стент в ${M}.`},
dk:{a:"M66 53H300",b:"M168 62H198L316 120",n:[2,1],t:`как crush, но с двумя киссингами: после сминания и после стента в ${M}.`}}[tech];if(!G)return"";
const nm=sel.options[sel.selectedIndex].text;
return window.bifArt(b,tech)+`<div><b>${cap(nm)}</b> · ${G.t}</div><div>Цифры обозначают порядок имплантации</div>`};
