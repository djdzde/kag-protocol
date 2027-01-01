function flash(i){i.classList.remove("okf");void i.offsetWidth;i.classList.add("okf");setTimeout(()=>i.classList.remove("okf"),750)}
const quickPreviousPercent=new WeakMap();
document.addEventListener("beforeinput",e=>{
 const t=e.target;
 if(!t.matches?.(".sg .v")||t.closest(".grow"))return;
 const value=t.value.trim();
 if(/^[\d\s–—/-]+$/.test(value)&&/\d/.test(value))quickPreviousPercent.set(t,t.value);
 else if(!/^(?:м|v|m|мн|vy|my)$/i.test(value))quickPreviousPercent.delete(t);
});
document.addEventListener("focusout",e=>quickPreviousPercent.delete(e.target));
function quick(t,code){const r=t.closest(".row");if(!arteryAvailable(r.dataset.k))return;const G=r.classList.contains("grow"),i=$$(".v",r).indexOf(t),c=q=>$(q,r);let foc=null;QK=1;
try{const previous=quickPreviousPercent.get(t);quickPreviousPercent.delete(t);t.value="";const oksS=()=>{if(!on("oks"))$("#oks").dataset.auto=1;setC($("#oks"),true);setV($("#oksT"),"s")},occ=()=>{setC(c(".occ"),true);setC($$(".oc",r)[i],true)},stn=()=>{setC(c(".stn"),true);setC($$(".ss",r)[i],true)};
const dm=code.match(/^д(м?)(\d{1,2})$/),mb=code.match(/^м(\d{0,2})$/),tm_=code.match(/^т(\d{0,2})$/),oksOn=()=>{if(!on("oks")){$("#oks").dataset.auto=1;setC($("#oks"),true);try{depDef();defCol()}catch(_){ERR(_)}}};
if(tm_&&!G&&c(".thr")){oksOn();setC(c(".thr"),true);const tv_=$$(".tv",r)[i];if(tv_){if(tm_[1])tv_.value=tm_[1].length==1?tm_[1]+"0":tm_[1];else foc=()=>$$(".tv",r)[i]}}else if(code=="ст"&&c(".ths")&&!G){oksOn();stn();setC(c(".thr"),true);setC(c(".ths"),true)}else

if(mb){if(r.dataset.k=="pm"&&!G){setC(c(".brg"),true);setV(c(".brs"),String(i));if(mb[1])setV(c(".brv"),mb[1]);else foc=()=>c(".brv")}}else
if(dm){const n=dm[2].length==1?dm[2]+"0":dm[2];t.value=n;const dc_=c(".dia");if(dc_){const area=c(".darea");if(area)area.value=i===0?"all":String(i);setC(dc_,true);setV(c(".dsel"),dm[1]?"менее 2 мм":"около 2 мм");}}
else if(code=="х")occ();
else if(code=="с")stn();
else if(/^мн(\d{2})?$/.test(code)&&!G){const nv=code.slice(2);t.value=nv||previous||"";const vs=$$(".v",r),has=k=>k>=0&&k<3&&vs[k]&&vs[k].value.trim()!=="",lks=$$(".lk",r);if(!nv&&lks.some(x=>x.checked)){const m_=c(".mlt");if(m_)setC(m_,!m_.checked)}else if(t.value.trim()!==""){const jn=has(i-1)?i-1:i<2?i+1:i-1;const lk=lks[Math.min(i,jn)];if(lk)setC(lk,true);upd();const m_=c(".mlt");if(m_)setC(m_,true)}}
else if(code=="ср"){stn();setC(c(".rs"),true);foc=()=>c(".rv")}
else if(/^ср\d{1,2}$/.test(code)){const n_=code.slice(2);stn();setC(c(".rs"),true);setV(c(".rv"),n_.length==1?n_+"0":n_)}
else if(!G&&r.dataset.k=="tr"&&(code=="ш"||code=="шди")){occ();setV(c(".ot"),"c");setV(c(".gsrc"),"pm");setV(c(".col"),"g");{const cb_=$(".cabg",row("pm"));if(cb_&&!cb_.checked){setC(cb_,true);cb_.dataset.auto=1}}if(code=="шди")setC($(".grow[data-k=g_pm] .gdi"),true)}
else if(!G&&(code=="ш"||code=="шди")){occ();const cb_=c(".cabg");if(cb_){const was=cb_.checked;setC(cb_,true);if(!was)cb_.dataset.auto=1;if(code=="шди")setC($(`.grow[data-k=g_${r.dataset.k}] .gdi`),true)}}
else if(code=="со"){oksS();stn();setC(c(".occ"),true);setV(c(".ot"),"a");setV(c(".ocsg"),"e");setC(c(".ocs"),true);if(AFOC){foc=AFOC;AFOC=null}}
else if(code=="о"){oksS();occ();setV(c(".ot"),"a");setC($("#stent"),true);const sr=$(`.srow[data-k=${r.dataset.k}]`);addSt(sr,String(i));foc=()=>$(".ez",$$(".ent",sr).pop())}
}finally{QK=0}upd();flash(t);return foc}

/* подсветка изменившегося текста в полях копирования (10 с) */
var HLA={},HLB={};function hlMark(t,a,b){try{{const now=Date.now(),hb=HLB[t.id];if(hb&&now-hb.t<1500)a=hb.a;HLB[t.id]={a,t:now}}const A=a.split(/(\s+)/),B=b.split(/(\s+)/);let p=0;while(p<A.length&&p<B.length&&A[p]===B[p])p++;let q=0;while(q<A.length-p&&q<B.length-p&&A[A.length-1-q]===B[B.length-1-q])q++;
const a1=A.slice(p,A.length-q),b1=B.slice(p,B.length-q),n=a1.length,m=b1.length,mk=new Array(m).fill(1);
if(n&&m&&n*m<=300000){const L=[];for(let i=0;i<=n;i++)L.push(new Uint16Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=a1[i]===b1[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);let i=0,j=0;while(i<n&&j<m){if(a1[i]===b1[j]){mk[j]=0;i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}}
const ch=B.map((x,k)=>k>=p&&k<B.length-q&&mk[k-p]&&/\S/.test(x));for(let k=1;k<B.length-1;k++)if(!/\S/.test(B[k])&&ch[k-1]&&ch[k+1]&&!/\n/.test(B[k]))ch[k]=true;
const ex=t.parentNode&&t.parentNode.classList.contains("tw")&&$(".tm",t.parentNode);if(!ch.some(Boolean)){if(ex){ex.innerHTML="";ex._v=null;clearTimeout(HLA[t.id]);delete HLA[t.id]}t.classList.remove("hlon");return}let w=t.parentNode;if(!w.classList.contains("tw")){w=document.createElement("div");w.className="tw";t.before(w);w.append(t)}let mr=$(".tm",w);if(!mr){mr=document.createElement("div");mr.className="tm";mr.dataset.for=t.id;mr.setAttribute("aria-hidden","true");w.append(mr)}
const e_=x=>x.replace(/&/g,"&amp;").replace(/</g,"&lt;");let h="",on_=false;B.forEach((x,k)=>{if(ch[k]&&!on_){h+="<b>";on_=true}else if(!ch[k]&&on_){h+="</b>";on_=false}h+=e_(x)});if(on_)h+="</b>";
const cs=getComputedStyle(t);["font","letterSpacing","lineHeight","paddingTop","paddingRight","paddingBottom","paddingLeft","textAlign","wordSpacing","tabSize"].forEach(k=>mr.style[k]=cs[k]);mr.style.width=t.clientWidth+"px";mr.style.height=t.clientHeight+"px";
mr.classList.remove("fade");mr.innerHTML=h+"\n";mr._v=b;t.classList.add("hlon");clearTimeout(HLA[t.id]);HLA[t.id]=setTimeout(()=>{mr.classList.add("fade");HLA[t.id]=setTimeout(()=>{mr.innerHTML="";mr._v=null;mr.classList.remove("fade");t.classList.remove("hlon");delete HLA[t.id]},1000)},29000)}catch(_){ERR(_)}}
["input","focusin","mousedown"].forEach(ev=>document.addEventListener(ev,e=>{const t=e.target;if(t.matches&&t.matches("textarea[id^=o]")&&t.classList.contains("hlon")||(ev=="input"&&t.matches&&t.matches("textarea[id^=o]"))){const m=t.parentNode&&t.parentNode.classList.contains("tw")&&$(".tm",t.parentNode);if(m){m.innerHTML="";m._v=null;clearTimeout(HLA[t.id]);delete HLA[t.id]}t.classList.remove("hlon")}},true));
const manualTextReview=(()=>{
 const dialog=$("#manual-text-review");
 const comparison=$("#manual-text-compare");
 const names=$("#manual-text-fields");
 const compare=$("#manual-text-show");
 const baselines=new WeakMap();
 const ids=["o1","o3","o6","o2","o4","o5"];
 let pending=[],timer=0;

 function label(field){
  return field.closest(".card").querySelector("h2").firstChild.textContent.trim();
 }

 // Сохраняем исходные пробелы, пунктуацию и десятичные числа.
 const tokens=text=>text.match(/\d+(?:[,.]\d+)*|[\p{L}\p{M}]+|\s+|[^\s]/gu)||[];
 function differences(left,right){
  const before=tokens(left),after=tokens(right);
  let start=0,end=0;
  while(start<Math.min(before.length,after.length)&&before[start]===after[start])start++;
  while(end<Math.min(before.length,after.length)-start&&before.at(-1-end)===after.at(-1-end))end++;
  const A=before.slice(start,before.length-end),B=after.slice(start,after.length-end);
  const old=[],fresh=[];
  const push=(list,text,changed)=>{
   if(!text)return;
   const last=list.at(-1);
   if(last?.changed===changed)last.text+=text;
   else list.push({text,changed});
  };
  const shared=text=>{push(old,text,false);push(fresh,text,false)};
  shared(before.slice(0,start).join(""));
  if(A.length&&B.length&&A.length*B.length<=2_000_000){
   const rows=Array.from({length:A.length+1},()=>new Uint32Array(B.length+1));
   for(let i=A.length-1;i>=0;i--)for(let j=B.length-1;j>=0;j--)
    rows[i][j]=A[i]===B[j]?1+rows[i+1][j+1]:Math.max(rows[i+1][j],rows[i][j+1]);
   let i=0,j=0;
   while(i<A.length||j<B.length){
    if(i<A.length&&j<B.length&&A[i]===B[j]){shared(A[i]);i++;j++}
    else if(i<A.length&&(j===B.length||rows[i+1][j]>=rows[i][j+1]))push(old,A[i++],true);
    else push(fresh,B[j++],true);
   }
  }else{
   push(old,A.join(""),true);
   push(fresh,B.join(""),true);
  }
  if(end)shared(before.slice(-end).join(""));
  return [old,fresh];
 }

 function render(showComparison,jump=false){
  const scroll=comparison.scrollTop;
  const location=pending.length===1?"В этом поле":"В этих полях";
  $("#manual-text-message").textContent=location+" есть ручные правки. Последние изменения конструктора пока не отражены в вашем тексте. Обновление заменит ручной текст.";
  names.replaceChildren(...pending.map(field=>{
   const item=document.createElement("li");
   item.textContent=label(field);
   return item;
  }));
  comparison.hidden=!showComparison;
  compare.setAttribute("aria-expanded",String(showComparison));
  compare.textContent=showComparison?"Скрыть сравнение":"Сравнить тексты";
  comparison.replaceChildren();
  if(!showComparison)return;
  for(const field of pending){
   const section=document.createElement("section");
   section.dataset.manualTextField=field.id;
   const heading=document.createElement("h3");
   heading.textContent=label(field);
   const columns=document.createElement("div");
   columns.className="manual-text-columns";
   const sides=differences(field.value,GEN[field.id]||"");
   for(const [side,title,style] of [[0,"Ваш текст","manual-text-old"],[1,"Из конструктора","manual-text-new"]]){
    const column=document.createElement("div");
    const caption=document.createElement("h4");
    caption.textContent=title;
    const content=document.createElement("pre");
    content.className=style;
    for(const {text,changed} of sides[side]){
     if(changed){
      const mark=document.createElement("mark");
      mark.textContent=text;
      if(/^\s+$/.test(text))mark.className="manual-text-spacing";
      content.append(mark);
     }else content.append(document.createTextNode(text));
    }
    if(!sides[side].length)content.textContent="Пустой текст";
    column.append(caption,content);
    columns.append(column);
   }
   section.append(heading,columns);
   comparison.append(section);
  }
  comparison.scrollTop=jump?0:scroll;
  if(jump){
   const first=$$("mark",comparison).map(mark=>mark.getBoundingClientRect().top-(mark.closest(".manual-text-columns").querySelector("h4").offsetHeight+12));
   if(first.length)comparison.scrollTop=Math.max(0,Math.min(...first)-comparison.getBoundingClientRect().top);
  }
 }

 // The generator text last actually compared or edited is part of an
 // anomaly-guarded manual field's Undo state. Never bless a restored value
 // merely because Undo recreated the textarea/WeakMap entry.
 const trackedBase=field=>Object.hasOwn(field.dataset,"anomalyManualBaseline");
 function saveBaseline(field,generated){
  baselines.set(field,generated);
  if(field.dataset.anomalyManual)field.dataset.anomalyManualBaseline=generated??"";
 }
 function update(){
  const next=[];
  for(const id of ids){
   const field=$("#"+id);
   const generated=GEN[id]?.trim();
   if(!field.dataset.d){
    delete field.dataset.anomalyManual;delete field.dataset.anomalyManualBaseline;delete field.dataset.rpoManualDependent;delete field.dataset.rpoManualObservation;delete field.dataset.rpoManualNegative;baselines.delete(field);
   }else{
    // An exact regenerated independent value is the only automatic proof
    // that a manual diagnostic reference was removed. "Keep" is not this.
    if(generated===field.value.trim()){
     if(ClinicalExport.generatedDiagnosticDependent(id))field.dataset.rpoManualDependent="1";
     else delete field.dataset.rpoManualDependent;
     const observed=ClinicalExport.manualObservationProvenance(id);
     if(observed)field.dataset.rpoManualObservation=observed;else delete field.dataset.rpoManualObservation;
     const negative=ClinicalExport.manualNegativeProvenance(id);
     if(negative)field.dataset.rpoManualNegative=negative;else delete field.dataset.rpoManualNegative;
    }
    if(ClinicalExport.guarded())field.dataset.anomalyManual="1";
    if(field.dataset.anomalyManual){
     if(generated===field.value.trim())saveBaseline(field,generated);
     else if(trackedBase(field))baselines.set(field,field.dataset.anomalyManualBaseline);
     else if(!UNDOING&&baselines.has(field))saveBaseline(field,baselines.get(field));
     else baselines.delete(field); // unknown restored proof: require review
    }else{
     if(UNDOING)baselines.delete(field);
     if(!baselines.has(field)||generated===field.value.trim())baselines.set(field,generated);
    }
   }
   const changed=field.dataset.d&&(field.dataset.anomalyManual&&!trackedBase(field)&&generated!==field.value.trim()||generated!==baselines.get(field));
   field.classList.toggle("manual-text-conflict",!!changed);
   if(changed)next.push(field);
  }
  pending=next;
  clearTimeout(timer);
  if(!pending.length){
   if(dialog.open)dialog.close();
   comparison.replaceChildren();
   return;
  }
  if(dialog.open){
   render(!comparison.hidden);
   return;
  }
  timer=setTimeout(()=>{
   render(false);
   dialog.showModal();
  },500);
 }

 function edited(field,wasManual=false){
  const observed=ClinicalExport.manualObservationProvenance(field.id);
  // Only an actual generated→manual transition establishes provenance.
  // An existing independently authored manual text is not the current
  // generated observation solely because the clinician edits it again.
  if(!wasManual&&field.dataset.d&&observed&&!field.dataset.rpoManualObservation)field.dataset.rpoManualObservation=observed;
  const negative=ClinicalExport.manualNegativeProvenance(field.id);
  if(!wasManual&&field.dataset.d&&negative&&!field.dataset.rpoManualNegative)field.dataset.rpoManualNegative=negative;
  if(field.dataset.d&&ClinicalExport.generatedDiagnosticDependent(field.id))field.dataset.rpoManualDependent="1";
  if(field.dataset.d&&ClinicalExport.guarded()&&!field.dataset.anomalyManual){
   field.dataset.anomalyManual="1";saveBaseline(field,baselines.has(field)?baselines.get(field):GEN[field.id]?.trim());
  }
  if(field.dataset.d&&!field.dataset.anomalyManual&&!baselines.has(field))baselines.set(field,GEN[field.id]?.trim());
  if(pending.includes(field))update();
 }

 function resolve(replace){
  const fields=pending.slice(),guardedManual=fields.some(f=>f.dataset.anomalyManual);
  if(replace)snap();
  for(const field of fields){
   if(replace)delete field.dataset.d;
   saveBaseline(field,GEN[field.id]?.trim());
   field.classList.remove("manual-text-conflict");
  }
  pending=[];
  dialog.close();
  comparison.replaceChildren();
  if(replace)upd();else if(ClinicalExport.guarded()||guardedManual){syncClinicalCopy();if(guardedManual)snap()}
 }

 compare.addEventListener("click",()=>render(comparison.hidden,comparison.hidden));
 $("#manual-text-keep").addEventListener("click",()=>resolve(false));
 $("#manual-text-update").addEventListener("click",()=>resolve(true));
 dialog.addEventListener("cancel",event=>{
  event.preventDefault();
  // Esc is a dismissal, not a decision to accept an unreviewed route.
  if(pending.some(field=>field.dataset.anomalyManual))return;
  resolve(false);
 });
 return {edited,update};
})();
