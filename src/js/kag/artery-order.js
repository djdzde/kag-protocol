(()=>{const DEF=A.map(a=>a.k),arts=$("#arts");
const KID={dv2:"dv",dv3:"dv",vtk2:"vtk",vtk3:"vtk",zbv2:"zbv",zbv3:"zbv"},fam=k=>k=="dv"?["dv","dv2","dv3"]:k=="vtk"?["vtk","vtk2","vtk3"]:k=="zbv"?["zbv","zbv2","zbv3"]:[k],fgrp=k=>fam(k).flatMap(grp);
const grp=k=>[$(`#arts .row[data-k=${k}]:not(.grow)`),$(`#arts .srow[data-k=${k}]`),$(`#arts .grow[data-k=g_${k}]`),$(`#arts .srow[data-k=g_${k}]`)].filter(Boolean);
const cur=()=>$$("#arts .row:not(.grow)").map(r=>r.dataset.k);
const locked=()=>KAGAnatomy.hasRecords()||$$("#arts .row .h input[type=checkbox]").some(x=>x.checked)||$$("#arts .row .sg .v,#arts .row .va").some(x=>x.value.trim()!=="")||$$(".ent,.bifb").length>0;
function persist(){try{localStorage.setItem("kagL",JSON.stringify(LS))}catch(_){ERR(_)}if(DBL)DBL.set({L:JSON.stringify(LS)}).catch(()=>{})}window.PERSIST=persist;
function fresh(){HIST.length=0;snap()}window.FRESH=fresh;
function applyOrd(o){const hs=$$("#arts>.sysh");["L","R"].forEach((sy,i)=>{let ref=hs[i];if(!ref)return;const ks=(o||[]).filter(k=>DEF.includes(k)&&!KID[k]&&ag(k).sys==sy);DEF.forEach(k=>{if(ag(k).sys==sy&&!KID[k]&&!ks.includes(k))ks.push(k)});ks.forEach(k=>fgrp(k).forEach(el=>{ref.after(el);ref=el}))})}
const isDef=()=>cur().join()==DEF.join();
function sync(){if(window.TIPSYNC)TIPSYNC();$$(".btn.cpd[data-c]").forEach(b=>{const x=$("#"+b.dataset.c);if(!x||OwnText.copyValue(b.dataset.c)!==b._cv){b.classList.remove("cpd");b.textContent=b.dataset.o||"Копировать"}});const lk=locked();/* 4.19: строки артерий больше не перетаскиваются (интерфейс «прыгал» от значка ⠿ при наведении); сохранённый ранее порядок применяется, «порядок артерий по умолчанию» его сбрасывает */document.body.classList.remove("ordok");$("#ordrst").hidden=isDef()||lk;$$("#arts .row:not(.grow)>.h>b").forEach(b=>{if(b.title)b.title=""})}
window.ORDSYNC=()=>{if(!locked()&&Array.isArray(LS._ord)){applyOrd(LS._ord);fresh()}sync()};
if(Array.isArray(LS._ord)){applyOrd(LS._ord);fresh()}sync();
const INIT={dom:$("main").cloneNode(true),vals:flds().map(e=>e.type=="checkbox"?e.checked:e.value)};setTimeout(()=>{window.HLON=1},800);
window.RESET=()=>{QuickKissing.reset();Disclosure.settle();KAG_ACCESS_EDITOR.hidePopover();KAG_ANOMALY_UI.hide();copiedTexts.clear();copyRequests.clear();OwnText.reset();$("#warn")?.classList.remove("wblink");$("#evpop.ivpop")?.remove();PRESSURES.finish();document.activeElement?.blur();window._hadSt=0;UNDOING=1;window.EVL=[];window.EVBY={};try{$("main").replaceChildren(...INIT.dom.cloneNode(true).childNodes);flds().forEach((e,i)=>{if(e.type=="checkbox")e.checked=!!INIT.vals[i];else e.value=INIT.vals[i]});KAGAnatomy.restore([]);SEQ=0;for(const k in SYNS)delete SYNS[k];SYNSIG="";for(const k in BH)delete BH[k];relist();ACCDEF();applyOrd(Array.isArray(LS._ord)?LS._ord:DEF);upd(1)}finally{UNDOING=0}fresh();sync();if(window.RENDERUPDATEBANNER)RENDERUPDATEBANNER();if(window.CNTPAINT)CNTPAINT();try{window.scrollTo(0,0)}catch(_){ERR(_)}};
["click","input","change","keyup"].forEach(e=>document.addEventListener(e,()=>setTimeout(sync,0)));
let D=null;
document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("#arts .row:not(.grow)>.h>b");if(!b||!document.body.classList.contains("ordok")||e.button>0||KID[b.closest(".row").dataset.k])return;e.preventDefault();D=b.closest(".row");D.classList.add("odrag");document.body.classList.add("odrg");try{b.setPointerCapture(e.pointerId)}catch(_){ERR(_)}});
document.addEventListener("pointermove",e=>{if(!D)return;const sy=ag(D.dataset.k).sys,t=$$("#arts .row:not(.grow)").find(r=>{if(r===D||r.classList.contains("hid")||KID[r.dataset.k]||ag(r.dataset.k).sys!=sy)return false;const q=r.getBoundingClientRect();return e.clientY>=q.top&&e.clientY<=q.bottom});if(!t)return;
const q=t.getBoundingClientRect(),mid=q.top+q.height/2,after=D.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_FOLLOWING,g=fgrp(D.dataset.k),tg=fgrp(t.dataset.k);
if(after&&e.clientY>mid){let ref=tg[tg.length-1];g.forEach(el=>{ref.after(el);ref=el})}else if(!after&&e.clientY<mid){g.forEach(el=>tg[0].before(el))}});
["pointerup","pointercancel"].forEach(ev=>document.addEventListener(ev,()=>{if(!D)return;D.classList.remove("odrag");document.body.classList.remove("odrg");D=null;const o=cur();if(o.join()==DEF.join())delete LS._ord;else LS._ord=o;persist();fresh();sync()}));
const on_=(id,ev,f)=>document.addEventListener(ev,e=>{if(e.target&&e.target.id==id)f(e)});

/* плавное перетаскивание строк (списки «Доступ», стенты, гайды и окно ✎) */
window.SD={start(its,it,y){const r=its.map(z=>z.getBoundingClientRect()),a=its.indexOf(it);return{its,it,a,t:a,y,tp:r.map(b=>b.top),hs:r.map(b=>b.height),H:its.length>1?r[1].top-r[0].top:r[0].height,ref:its[its.length-1].nextSibling,par:it.parentNode}},
move(D,cy){const {its,a,tp,hs,H}=D,dy=Math.max(tp[0]-tp[a],Math.min(tp[its.length-1]-tp[a],cy-D.y)),cen=tp[a]+hs[a]/2+dy;let t=0;its.forEach((z,j)=>{if(j!=a&&tp[j]+hs[j]/2<cen)t++});D.t=t;D.it.style.transform=`translateY(${dy}px)`;
its.forEach((z,j)=>{if(j==a)return;const sh=a<t&&j>a&&j<=t?-H:t<a&&j>=t&&j<a?H:0;z.style.transform=sh?`translateY(${sh}px)`:""})},
end(D){const rest=D.its.filter(z=>z!==D.it);rest.splice(D.t,0,D.it);D.its.forEach(z=>{z.style.transition="none";z.style.transform=""});rest.forEach(z=>D.par.insertBefore(z,D.ref));void D.par.offsetHeight;D.its.forEach(z=>z.style.transition="");return D.t!==D.a}};
/* справка: «Открыть КАГ.bat» — скачать через Google (скрипт счётчика берёт файл из папки на Яндекс.Диске) */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#arts .row .sti");if(!b)return;e.preventDefault();e.stopPropagation();b.closest(".row").classList.toggle("stopen")});
document.addEventListener("click",e=>{
 const b=e.target.closest(".pre2a,.pre2x");
 if(!b)return;
 const g=b.closest(".g-pre"),show=b.classList.contains("pre2a");
 $(".pre2on",g).checked=show;
 if(show)$(".eb2",g).focus();
 else{$(".eb2",g).value="";$(".pre2a",g).focus()}
 upd();
});
document.addEventListener("click",e=>{
 const button=e.target.closest(".bifb .bpre2-add,.bifb .bpre2-remove");
 if(!button)return;
 const root=button.closest(".bpre"),show=button.classList.contains("bpre2-add");
 $(".bpre2on",root).checked=show;
 if(!show)$(".bpb2",root).value="";
 (show?$(".bpb2",root):$(".bpre2-add",root)).focus();
 upd();
});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".pb2a,.pb2x");if(!b)return;const g=b.closest(".g-post"),draft=g?.classList.contains("bpost"),c=g&&g.querySelector(draft?".bpst-on":".pb2on");if(!c)return;e.preventDefault();c.checked=b.classList.contains("pb2a");if(draft)toggleStageSecond(g,c.checked);else if(!c.checked)closeDormantLegacySecond(g);if(c.checked){const i=g.querySelector(draft?".bpst-edb2":".edb2");if(i)setTimeout(()=>i.focus(),0)}upd()});
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-dlbat]");if(!a)return;e.preventDefault();if(a.dataset.busy)return;a.dataset.busy=1;
const GHR="https://raw.githubusercontent.com/djdzde/kag-protocol/main/",GHJ="https://cdn.jsdelivr.net/gh/djdzde/kag-protocol@main/",GHP="https://github.com/djdzde/kag-protocol/blob/main/";const GU="https://script.google.com/macros/s/AKfycbwFSkWdL2leEPQLkhmvBzV3FHJenHr20QwMn8E514GBBChEfTJrkJeBWjxWGGSNW32tSQ/exec",K=a.dataset.dlbat,F={bat:["open.bat","Открыть КАГ.bat"],lnk:["shortcut.bat","Создать ярлык КАГ.bat"],ico:["kag.ico","КАГ.ico"]}[K]||["open.bat","Открыть КАГ.bat"],st=a.closest("li").querySelector(".dlbs"),say=h=>{if(st)st.innerHTML=" "+h};say("— загрузка…");
const fb=u=>fetch(u,{credentials:"omit",cache:"no-store"}).then(r=>r.ok?(K=="ico"?r.arrayBuffer():r.text()):Promise.reject(new Error("код "+r.status))).then(t=>{if(K=="ico"){const y=new Uint8Array(t);if(!(y.length>6&&y[0]==0&&y[1]==0&&y[2]==1&&y[3]==0))throw new Error("не значок");return t}if(!/^@?echo|^rem|chcp/im.test(String(t).slice(0,400)))throw new Error(String(t).slice(0,100).replace(/\s+/g," ")||"пустой ответ");return t});let q=fb(GHR+F[0]).catch(()=>fb(GHJ+F[0]));if(K=="bat")q=q.catch(()=>fb(GU+"?a=bat&t="+Date.now()));q.then(t=>{
const u=URL.createObjectURL(new Blob([K=="ico"?t:String(t).replace(/\r?\n/g,"\r\n")],{type:"application/octet-stream"})),x=document.createElement("a");x.href=u;x.download=F[1];document.body.append(x);x.click();x.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);say(K=="ico"?"— сохранён в «Загрузки».":"— сохранён в «Загрузки». Не открывается — «Свойства» → «Разблокировать».")})
.catch(err=>{say(`— не удалось (${String(err&&err.message||"нет доступа").replace(/^Failed to fetch$|^NetworkError.*/,"нет связи").replace(/</g,"&lt;")}). <a href="${GHP}${F[0]}" target="_blank" rel="noopener">открыть на GitHub</a> (кнопка «Download raw file»${K=="bat"?"":`, сохраните как «${F[1]}»`})${K=="bat"?` или <a href="${GU}?a=bat&dl=1&t=${Date.now()}" target="_blank" rel="noopener">через Google</a>`:""}`)}).finally(()=>{delete a.dataset.busy})});

/* бифуркация: окно выбора, автодобавление стента боковой ветви, переходы */
(()=>{const mainK=b=>{const m=$(".bm",b).value;return TRM(m)?TB(m):m};
const sideEnts=b=>{const sd=$(".bs2",b).value;return $$(`.srow[data-k="${sd}"] .ent:not(.bap)`).filter(e=>$(".ebf",e).checked&&bfOfE(e)===b)};
const addIn=(b,k,loc)=>{const sr=$(`.srow[data-k="${k}"]`);if(!sr)return null;$("#stent").checked=true;addSt(sr,loc||"0");const e=$$(".ent",sr).pop();if(e){e.dataset.bfx=b.dataset.seq;e.dataset.bfauto=1;$(".ebf",e).checked=true}return e};
window.BFENS=b=>{if(!b||!b.isConnected||b.dataset.bfPick||$(".bt",b).value=="prov")return null;if($(".bprv",b)&&$(".bprv",b).checked)return null;bifFill(b);const bm=$(".bm",b).value;if(PTY(bm)){const k=TB(bm),sr=$(`.srow[data-k="${k}"]`);if(!sr)return null;const mem=$$(".ent:not(.bap)",sr).filter(e=>$(".ebf",e).checked&&bfOfE(e)===b);if(mem.length>=2)return null;const mx=Math.max(0,...mem.map(e=>{const q=entKey(e);return q=="o"?0:q[0]=="b"?+q[1]+1:+q||0}));{const n=addIn(b,k,String(Math.min(2,mx+1)));if(n)n.dataset.bfside=1;return n}}if(sideEnts(b).length)return null;{const n=addIn(b,$(".bs2",b).value);if(n)n.dataset.bfside=1;return n}};
const dropEmpty=b=>{$$(".srow .ent[data-bfauto]").filter(e=>bfOfE(e)===b||!$(".ebf",e).checked).forEach(e=>{const v=c=>(($(c,e)||{}).value||"").trim();const post=bifPostData(e);if(!v(".ez")&&!v(".edb")&&!post?.first[0].trim()&&!post?.second?.[0].trim())e.remove()})};
/* 4.22: смена основной/боковой ветви — стенты бифуркации, оказавшиеся вне её ветвей: пустой автоматический убирается (BFENS добавит новый), заполненный переносится в новую боковую с параметрами */
const BFCP=["wireSupport","pre2on","eb","eq","bapz","eb2","eq2","en","ez","epp","nc","edb","edp","pb2on","nc2","edb2","edp2"];
const bfMembers=b=>$$(".srow .ent:not(.bap)").filter(e=>$(".ebf",e).checked&&bfOfE(e)===b);
window.BFREL=b=>{if(!b||!b.isConnected||b.dataset.bfPick)return[];const bm=$(".bm",b).value,bs=$(".bs2",b).value,ok=new Set([mainK(b),bs]);const moved=[];
const sideRow=PTY(bm)?TB(bm):bs;const orph=bfMembers(b).filter(e=>{const k=e.closest(".srow").dataset.k;return !ok.has(k)||(e.dataset.bfside&&k!==sideRow)});if(!orph.length)return moved;
const prov=$(".bt",b).value=="prov";
orph.forEach(e=>{const v=c=>(($("."+c,e)||{}).value||"").trim();const empty=!v("ez")&&!v("edb");if(empty&&e.dataset.bfauto||prov){if(empty||!prov)e.remove();return}
let n;if(PTY(bm)){const k=TB(bm),mem=bfMembers(b).filter(x=>x!==e&&x.closest(".srow").dataset.k==k),mx=Math.max(0,...mem.map(x=>{const q=entKey(x);return q=="o"?0:q[0]=="b"?+q[1]+1:+q||0}));n=addIn(b,k,String(Math.min(2,mx+1)))}else n=addIn(b,bs);if(!n)return;
BFCP.forEach(c=>{const a=$("."+c,e),d=$("."+c,n);if(!a||!d)return;if(a.type=="checkbox")d.checked=a.checked;else d.value=a.value});if(!e.dataset.bfauto)delete n.dataset.bfauto;n.dataset.bfside=1;{const o=$(".eord",e),d=$(".eord",n);if(o&&d)d.value=o.value}
e.remove();moved.push(n)});moved.n=orph.length;return moved};
document.addEventListener("change",ev=>{const t=ev.target;if(!t.matches||!t.matches(".bifb select.bm,.bifb select.bs2"))return;const b=t.closest(".bifb");setTimeout(()=>{upd(1);const n0=$$("main .ent").length,mv=BFREL(b);if($(".bt",b).value!="prov")BFENS(b);if((mv.n||$$("main .ent").length!=n0)&&typeof HIST!="undefined"&&HIST.length>1)HIST.pop();upd();mv.forEach(e=>{e.classList.remove("hl2");void e.offsetWidth;e.classList.add("hl2")})},0)});
const go=e=>{if(!e)return;if(TAB=="out")setTab("in");try{e.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){ERR(_)}e.classList.remove("hl2");void e.offsetWidth;e.classList.add("hl2")};
document.addEventListener("change",ev=>{const t=ev.target;if(!t.matches||!t.matches(".bifb select.bt"))return;const b=t.closest(".bifb");setTimeout(()=>{if(t.value=="prov")dropEmpty(b);else BFENS(b);upd()},0)});
document.addEventListener("click",ev=>{const a=ev.target.closest&&ev.target.closest("[data-bfadd],[data-bfgo],.bfup");if(!a)return;ev.preventDefault();ev.stopPropagation();
if(a.dataset.bfgo){go($(`.srow .ent[data-seq="${a.dataset.bfgo}"]`));return}
if(a.classList.contains("bfup")){const e=a.closest(".ent");go(e&&bfOfE(e));return}
const b=a.closest(".bifb");if(!b||a.hidden||a.disabled||b.dataset.bfPick)return;const e=bfCreateMember(b,a.dataset.bfadd==="s"?"side":"main");upd();if(e)bfRevealMember(e)},true);
/* Presentation adapter for the accepted Stage 1 route and scene engine. */
const BIF_SCENE=(()=>{
 const E=STENT_MINI.sceneEngine;
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 let serial=0;
 function topology(card,tech){
  const route=$(".bm",card).value,side=$(".bs2",card).value;
  const main=TRM(route)?TRK(route):route;
  const stem=TRM(route)?TB(route):E.parent(main)===side?side:main;
  const branch=main===stem?side:main;
  const oldMain=!!$(".bprv",card)?.checked&&!$(".bpv",card)?.hidden;
  return {tech,main,side,stem,branch,oldMain,palette:E.paletteIndex(card)};
 }
 function recorded(){
  return window.SEM?E.dataModels():[];
 }
 const segment=(artery,from,to,ostial=false)=>({artery,from,to,ostial});
 function makeRoute(t,role,record,choice,schematic,ostial){
  if(ostial)return E.sideOstialRoute(ostial);
  const endKey=t[role],fromStem=role==="main"&&endKey!==t.stem;
  const needsOrigin=fromStem?t.stem:endKey;
  // A selected stent carries the existing route until an explicit draft changes it.
  let route=record?.route.map(r=>({...r}));
  if(choice?.loc){
   const loc=choice.loc;
   const band=E.selectedStations(loc.startsWith("b")?[]:[loc==="o"?0:+loc],loc.startsWith("b")?[+loc[1]]:[],[0]);
   route=[segment(needsOrigin,loc==="o"||needsOrigin==="tr"?0:band.from,band.to,loc==="o"||needsOrigin==="tr")];
  }
  if(!route){
   if(!schematic&&!choice)return [];
   // Technique selection has no patient-specific segments. Use a short schematic span around the junction.
   route=[segment(needsOrigin,needsOrigin===t.stem?(fromStem&&["tr","pka"].includes(t.stem)?0:1.55):0,
    needsOrigin===t.stem?4.25:1.7,needsOrigin!==t.stem)];
  }
  const last=route.at(-1),first=route[0];
  const enteredEnd=choice?.end!==undefined&&choice.end!==""?E.third(+choice.end)+.7:null;
  if(fromStem&&first.artery===t.stem&&last.artery===t.stem){
   // The wizard has already selected this transition in the orientation controls.
   if(!schematic&&!choice&&!(t.side===t.stem&&record?.card.dataset.bfPickRole==="main"))return route;
   route.push(segment(endKey,0,enteredEnd??1.7,true));
  }
  if(enteredEnd!==null&&route.at(-1).artery===endKey)route.at(-1).to=enteredEnd;
  if(role==="side"&&endKey!==t.stem&&route.length===1&&t.tech!=="prov"){
   // The clinical T, TAP, and crush descriptions start from the side ostium.
   route[0].from=0;route[0].ostial=true;
  }
  return route;
 }
 function model(t,role,record,choice,opts,number){
  const route=makeRoute(t,role,record,choice,opts.template,opts.ostial);
  if(!route.length)return null;
  const k=route[0].artery,target=route.length>1?route.at(-1).artery:"";
  const coverage=Object.fromEntries(route.map(r=>[r.artery,[0,1,2].filter(i=>r.to>=2*i&&r.from<=2*(i+1))]));
  return {...record,id:record?.id??"plan-"+role,order:record?.order??number??990,route,k,target,coverage,
   overlap:!opts.ostial&&!!record?.overlap,linked:true,member:[],role,number,card:record?.card};
 }
 function assemble(card,tech,opts){
  const t=topology(card,tech),all=(opts.models||recorded()).filter(p=>!opts.exclude?.includes(String(p.id)));
  const ids=new Map((opts.nums||[]).map(([number,id])=>[String(id),number]));
  const rec=card.isConnected?BIFREC().find(b=>b.el===card):null;
  const own=opts.entries||rec?.st.map(x=>x.el)||[];
  const bySeq=new Map(all.map(p=>[String(p.id),p]));
  const participants=[],labels=new Map();
  const order=t.oldMain?["side"]:tech==="prov"?["main"]:BF_SIDE_FIRST(tech)?["side","main"]:["main","side"];
  function add(role,record,choice,num){
   const g=choice?.el&&bfSideGeometry(card,choice.el,role);
   const ostial=g?.tech==="T"&&(choice.sideConfirmed===g.signature||bfSideClin(card,choice.el))?g:null;
   const p=model(t,role,record,choice,{...opts,ostial},num);
   if(p){participants.push(p);labels.set(p,{role,ink:E.roleInk(role,t.palette),number:num,card:opts.nums&&record&&!opts.individual?String(record.id):null})}
  }
  if(opts.template||opts.choices){
   for(const role of tech==="prov"?["main"]:["main","side"]){
    if(role==="main"&&t.oldMain)continue;
    const choice=opts.choices?.[role];
    const record=choice?.el&&bySeq.get(choice.el.dataset.seq);
    if(record||choice||opts.template)add(role,record,choice,opts.planned?opts.planned[role]:order.indexOf(role)+1);
   }
 }else{
   const memberIds=new Set([...ids.keys(),...own.map(e=>e.dataset.seq)]);
   for(const p of all.filter(p=>memberIds.has(String(p.id)))){
    const last=p.route.at(-1).artery;
    const role=p.card.dataset.bfPickRole||(t.oldMain?"side":last===t.main?"main":
    last===t.side?"side":rec?.st.find(x=>x.el===p.card)?.role||"main");
    add(role,p,null,ids.get(String(p.id))||Number($(".enum",p.card)?.textContent)||null);
   }
  }
  // Direct physical neighbours only; expand a directly linked group once,
  // never recurse via its other members or more distant branches.
  const seen=new Set(participants.map(p=>String(p.id)));
  const graph=E.resolveOverlapGraph(all);
  const actualOwn=all.filter(p=>seen.has(String(p.id))),extra=new Set();
  if(opts.contextIds){for(const p of all)if(opts.contextIds.includes(String(p.id))&&!seen.has(String(p.id)))extra.add(p);}
  else if(!opts.template||opts.choices){
   for(const p of actualOwn)for(const n of E.nearest(p,all,graph.overlaps,new Set(actualOwn)))extra.add(n);
   const adjacentGroups=new Set([...extra].flatMap(p=>p.member));
   for(const p of all)if(!seen.has(String(p.id))&&p.member.some(b=>adjacentGroups.has(b)))extra.add(p);
  }
  for(const p of extra){const current=E.labelOf(p),future=opts.planned?.all?.[String(p.id)];labels.set(p,{...current,number:opts.planned?.all?future??null:current.number,card:null})}
  const local=[...participants,...extra],byId=new Map(local.map(p=>[String(p.id),p]));
  const edges=graph.overlaps.map(([a,b])=>[byId.get(String(a.id)),byId.get(String(b.id))])
   .filter(([a,b])=>a&&b&&!(participants.includes(a)&&participants.includes(b)));
  const required=[...new Set([t.stem,t.main,t.side])].filter(Boolean);
  const anatomy=E.buildAnatomy(local,required,t.stem);
  const scene=E.buildScene(local,edges,anatomy,true);
  scene.preserve=true;scene.localFocus=true;scene.shared=[];scene.adjacent=[];
  // Unchecked overlap can still be adjacent, but must never acquire a shared mesh.
  for(const a of all.filter(p=>byId.has(String(p.id))))for(const b of E.nearest(a,all,graph.overlaps)){
   const A=byId.get(String(a.id)),B=byId.get(String(b.id));if(!B||participants.includes(A)&&participants.includes(B)||graph.overlaps.some(([x,y])=>x===a&&y===b||x===b&&y===a))continue;
   const ia=scene.byModel.get(A),ib=scene.byModel.get(B);
   if(!ia||!ib)continue;
   const pair=ia.route.flatMap(u=>ib.route.filter(v=>v.artery===u.artery).map(v=>({u,v,adjacent:true})))[0];
   if(pair&&!scene.adjacent.some(e=>e.u===pair.u&&e.v===pair.v||e.u===pair.v&&e.v===pair.u))scene.adjacent.push(pair);
  }
  const outsideRca=t.stem==="pka"&&opts.individual&&opts.focusId!=null&&!participants.some(p=>String(p.id)===String(opts.focusId));
  if(outsideRca)scene.preserve=false;
  E.bifProjection(scene,t,participants.map(model=>({model,role:model.role})),!outsideRca);
  if(opts.individual||opts.nums)E.markCutoffs(scene,all,graph.overlaps,opts.individual?opts.focusId:participants.map(m=>m.id));
  return {t,scene,participants,labels};
 }
 function decoration(t,scene,phases,layout,opts){
  const child=layout.axes.get(t.branch),parent=layout.axes.get(t.stem);
  if(!child||!parent)return "";
  const [x,y]=parent.point(child.at),coord=(x,y)=>x.toFixed(2)+" "+y.toFixed(2);
  const exit=t.side===t.stem?parent:layout.axes.get(t.side);
  const tap=t.tech==="T"||t.tech==="rT",crush=t.tech==="crush"||t.tech==="dk";
  const side=scene.implants.find(i=>i.members.some(p=>p.role==="side"));
  const markerInk=opts.focusRole&&opts.focusRole!=="side"||opts.focusId!=null&&!side?.members.some(p=>String(p.id)===String(opts.focusId))?"#8ca9ba":E.roleInk("side",t.palette);
  const sideLeg=side?.route.find(r=>r.artery===t.side);
  const atJunction=sideLeg&&(t.side===t.stem?sideLeg.from<=child.at&&sideLeg.to>child.at:sideLeg.from===0);
  const markerStart=t.side===t.stem?parent.point(sideLeg?.from??child.at):
   parent.point(side?.route.find(r=>r.artery===t.stem)?.from??Math.max(0,child.at-2/parent.unit));
  const markerEnd=exit?.point(t.side===t.stem?Math.min(sideLeg?.to??child.at,child.at+5/parent.unit):
   Math.min(sideLeg?.to??0,5/exit.unit));
  const marker=atJunction&&tap&&markerEnd?'<path data-tech-mark="tap" d="M'+coord(...markerStart)+'L'+coord(...markerEnd)+'" stroke="'+markerInk+'" stroke-width="2.1" stroke-linecap="round" pointer-events="none"/>':
   atJunction&&crush?'<path data-tech-mark="crush" d="M'+coord(x-5,y-3)+'l3 2 3 -2 3 2 3 -2" stroke="'+markerInk+'" stroke-width="2.6" fill="none" pointer-events="none"/>':"";
  if(!phases)return marker;
  const balloon=(phase,d)=>'<path data-phase="'+phase+'" d="'+d+'" stroke="#0fa7c9" stroke-width="5" stroke-linecap="round" opacity=".8"/>';
  const main=layout.axes.get(t.main),sideAxis=layout.axes.get(t.side);
  const pos=a=>a.point(a.k===t.stem?Math.min(a.limit,child.at+.95):Math.min(a.limit,.95));
  const kis=(a)=>"M"+coord(x,y)+"L"+coord(...pos(a));
  return marker+'<g class="pair11" pointer-events="none">'+
   balloon("pre","M"+coord(x-13,y)+"H"+(x+3))+
   (main&&sideAxis?balloon("kiss",kis(main))+balloon("kiss",kis(sideAxis)):"")+
   balloon("pot","M"+coord(x-19,y)+"H"+(x-5))+'</g>';
 }
 function render(card,tech,opts={}){
  if(!anatomyForkCompatible(card.dataset.src,$(".bm",card).value,$(".bs2",card).value))return {html:"",key:"unavailable-anatomy"};
  const {t,scene,participants,labels}=assemble(card,tech,opts),layout=E.layoutScene(scene);
  const caption=(opts.template?"Схема техники · ":"Схема бифуркации · ")+BTL[tech];
  return {html:E.renderSceneSVG(scene,layout,null,"kag-bif-"+(++serial),
    {participants:new Set(participants),labels,tech,caption,focusId:opts.focusId,focusRole:opts.focusRole,decorate:l=>decoration(t,scene,opts.phases,l,opts)}),
   key:JSON.stringify([scene.anatomy,scene.implants.map(m=>[m.members.map(p=>[p.id,p.role]),m.route]),scene.edges,scene.cutoffs?.map(c=>[c.r.artery,c.dir,c.implant.members[0].id,c.mesh]),scene.shared.map(z=>[z.device.id,z.artery,z.from,z.to]),[...labels.values()],tech,scene.projection?.topology,opts.focusId,opts.focusRole,participants.map(p=>p.card?.style.getPropertyValue("--sc")),[...labels.keys()].map(p=>p.card?.style.getPropertyValue("--sc"))])};
 }
 return {render};
})();
STENT_MINI.sceneEngine.renderBif=BIF_SCENE.render;
function diagram(b,tech){return BIF_SCENE.render(b,tech,{template:true}).html}
function bfChoiceDiagram(b,tech){return diagram(b,tech)}
window.bifArt=diagram;
function focusMissingField(field){
 if(!field?.isConnected)return;
 if(TAB==="out")setTab("in");
 const card=field.closest(".bifb");
 if(card){card.classList.remove("fold14");$(".foldButton14",card)?.setAttribute("aria-expanded","true")}
 const target=field.closest(".ksw")||field;
 bfCancelScroll();bfHoverUntil=performance.now()+250;
 try{target.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"})}catch(_){ERR(_)}
 if(field.getClientRects().length&&getComputedStyle(field).visibility==="visible")field.focus({preventScroll:true});
}
window.BFFOCUSMISS=focusMissingField;
window.bifMini=(b,nums)=>{
 const head=$(".bhd",b),tech=$(".bt",b).value,side=$(".bs2",b).value;
 let fold=$('.foldButton14',head);
 if(!fold){fold=document.createElement('button');fold.className='foldButton14';head.append(fold)}
 fold.setAttribute('aria-expanded',String(!b.classList.contains('fold14')));
 const field=q=>$(q,b)?.value||'';
 fold.textContent=[$('.bm',b).selectedOptions[0]?.text+' / '+$('.bs2',b).selectedOptions[0]?.text,BTL[tech],nums.map(x=>'№ '+x[0]).join(', '),$('.kk',b).checked&&field('.k1')&&'Киссинг '+d1(field('.k1'))+' / '+d1(field('.k2')),field('.pb')&&'ПОТ '+d1(field('.pb'))].filter(Boolean).join(' · ');
 let missing=$('.bifKissMissing',head);
 if(!missing){
  missing=document.createElement('button');missing.type='button';missing.className='bifKissMissing';
  head.append(missing);
  missing.onclick=e=>{
   e.stopPropagation();
   focusMissingField(savedKissIssues(b).targets[0]);
  };
 }
 const {targets,message}=savedKissIssues(b),missingCount=targets.length;
 missing.hidden=!missingCount;
 missing.textContent=message||(missingCount?'Киссинг: не заполнено '+missingCount+' '+(missingCount===1?'поле':'поля'):'');
 const drawing=BIF_SCENE.render(b,tech,{nums});
 let el=$(".mini11",head);
 if(!el){el=document.createElement("span");el.className="mini11";$(".bt",head).after(el)}
 if(el.dataset.key===drawing.key)return;
 el.innerHTML=drawing.html;el.dataset.key=drawing.key;
 for(const part of $$("[data-bfgo]",el)){
  const id=part.dataset.bfgo,peer=$$("[data-bfgo]",el).filter(p=>p.dataset.bfgo===id);
  if(part.matches(".sm-number"))part.onkeydown=e=>{
   if(["Enter"," "].includes(e.key)){e.preventDefault();e.stopPropagation();go($('.srow .ent[data-seq="'+id+'"]'))}
  };
  part.onmouseenter=part.onfocus=()=>peer.forEach(x=>x.classList.add("lit12"));
  part.onmouseleave=part.onblur=()=>peer.forEach(x=>x.classList.remove("lit12"));
 }
};
// Edit builds a replacement plan while the original case remains untouched.
const bfEditFields=["bpb","bpq","bpb2","bpq2",...KFINAL,...KINTER,"pb","pp"];
const bfEditConfig=b=>["bm","bs2","bt"].map(name=>$("."+name,b).value);
const bfEditPrior=b=>$(".bprv",b).checked&&!$(".bpv",b).hidden;
const bfEditTechs=(b,route=$(".bm",b).value)=>bfEditPrior(b)?["T","tt","cul"]:
 PTY(route)?["prov","tt","rtt","T","rT","cul"]:BTD;
const bfEditCaseSnapshot=()=>{const body=document.body.cloneNode(true),src=$$("input,select,textarea",document.body);
 $$("input,select,textarea",body).forEach((el,i)=>{
  const o=src[i];if(el.tagName==="SELECT")el.selectedIndex=o.selectedIndex;else if(el.type!=="file")el.value=o.value;
  if(el.type==="checkbox"||el.type==="radio")el.checked=o.checked;
 });return body
};
function bfEditMembership(b){
 const group=b.dataset.seq,ids=new Set((b.dataset.mem||"").split(",").filter(Boolean));
 const picks=new Map($$("[data-bf-pick]",b).filter(e=>e.value).map(e=>[e.value,e.dataset.bfPick]));
 const allowed=bfEditPrior(b)?["side"]:$(".bt",b).value==="prov"?["main"]:["main","side"],used=new Set();
 const members=new Map();
 for(const e of $$(".srow .ent,.srow .bent")){
  const id=e.dataset.seq,belongs=e.dataset.bfx===group,checked=$(".ebf",e)?.checked;
  if(e.matches(".bent"))continue; // a failure is history, never an implanted member
  const candidates=checked?bfCands(e.closest(".srow").dataset.k):[];
  if(!belongs&&!ids.has(id)&&!picks.has(id)&&(!checked||e.dataset.bfx||!candidates.includes(b)))continue;
  if(e.matches(".bap")||!checked||e.dataset.bfx&& !belongs||!candidates.includes(b)||!belongs&&candidates.length!==1)
   throw Error("Связь старого стента с бифуркацией неоднозначна. Уточните состав группы.");
  const match=allowed.filter(role=>bfPickInfo(b,role,e).exact);
  const role=e.dataset.bfPickRole||picks.get(id)||(match.length===1?match[0]:"");
  if(!match.includes(role)||picks.has(id)&&picks.get(id)!==role||used.has(role))
   throw Error("Не удалось однозначно определить роль старого стента. Уточните состав группы.");
  used.add(role);members.set(id,role);
 }
 if([...picks.keys()].some(id=>!members.has(id))||[...ids].some(id=>!members.has(id)))
  throw Error("Состав группы изменился. Откройте редактирование заново.");
 return members;
}
function bfEditDraftParams(edit,b,key){
 const saved=edit.parameters.get(key);if(saved)return saved;
 const old=edit.live,[m,s,t]=bfEditConfig(b),[om,os,ot]=edit.config,
  route=kissRoute(b),prior=edit.kissRoute,common=route.every(v=>prior.includes(v)),
  sameParent=TB(m)===TB(om);
 const vals=Object.fromEntries(bfEditFields.map(f=>[f,$("."+f,old).value]));
 const params={...vals,kissAuto:kissAutoState(old),kk:$(".kk",old).checked,bpre2on:$(".bpre2on",old).checked,ksep:$(".ksep",old).checked};
 // Predilatation describes both selected branches; keep the two original
 // pairs for the same junction even when branch roles/technique change.
 if(!common){params.bpb=params.bpb2="";params.bpq=PRESSURES.get("bifPre")||"12";params.bpq2="12";params.bpre2on=false}
 // POT remains in the same proximal parent vessel on inversion.
 if(!sameParent){params.pb="";params.pp=PRESSURES.get("pot")||"12"}
 // Kissing pairs follow the actual arteries and the stage, never the
 // displayed role. The real planned-stage check in sync() removes split
 // parameters when that technique has no separate intermediate kissing.
 // A crush-only first balloon with kissing OFF is not a transferable K pair.
 const crush=x=>x==="crush"||x==="dk";
 if(!params.kk&&crush(ot)&&(!crush(t)||m!==om||s!==os)){params.k1="";delete params.kissAuto.k1;params.k1p=PRESSURES.get("kissMain")||"12"}
 kissRemap(params,prior,route);kissAutoRemap(params.kissAuto,prior,route);
 route.forEach((v,i)=>{if(!prior.includes(v))params[i===0?"k1p":"k2p"]=PRESSURES.get(i===0?"kissMain":"kissSide")||"12"});
 if(!params.kk&&crush(t)&&(!crush(ot)||m!==om||s!==os)){params.k1="";delete params.kissAuto.k1;params.k1p=PRESSURES.get("kissMain")||"12"}
 edit.parameters.set(key,params);
 return params;
}
function bfEditDeviceRoute(e){
 const {confirmed,...route}=bfFailureLocation(e);
 if(!route.transition){delete route.target;delete route.end}
 return JSON.stringify(route);
}
function bfEditFailures(group){
 return $$(".srow .bent[data-bf-break]").filter(e=>JSON.parse(e.dataset.bfBreak).group===group);
}
function bfEditMutation(target,b,edit,choices,roles,applyPlan,verifyDependencies=true){
 const group=target.dataset.seq,exact=bfEditConfig(b).every((v,i)=>v===edit.config[i]);
 const entries=new Map($$(".srow .ent[data-seq]").map(e=>[e.dataset.seq,e]));
 const fields=bfEditConfig(b);
 const oldEntries=[...edit.members].map(([id,role])=>{
  const e=entries.get(id);if(!e)throw Error("Состав группы изменился. Откройте редактирование заново.");
  return {e,id,role,route:bfEditDeviceRoute(e)};
 });
 const ord=$(".bord",target);
 if(!ord.value.trim()){
  const explicit=oldEntries.map(({e})=>parseFloat($(".eord",e).value)).filter(Number.isFinite);
  if(explicit.length)ord.value=String(Math.floor(Math.min(...explicit)));
 }
 for(const [i,name] of ["bm","bs2","bt"].entries()){
  const sel=$("."+name,target);sel.value=fields[i];
  if(sel.selectedOptions[0]){sel.selectedOptions[0].hidden=false;sel.selectedOptions[0].disabled=false}
 }
 target.dataset.bfPick="1";
 for(const k of ["bfNoAutomain","bfNoAutoside","bfReplacemain","bfReplaceside","bfBranchState"])delete target.dataset[k];
 if(!exact){
  delete target.dataset.cellBalloon;
  delete target.dataset.quickProvisional;
  delete target.dataset.quickKissingAuto;
 }
 for(const k of kissRoute(b).filter(k=>edit.reveal.has(k))){
  const r=row(k),sr=$('.srow[data-k="'+k+'"]');r.classList.remove("hid");sr.classList.remove("hid");
 }
 for(const {e} of oldEntries)e.remove();
 const ids=applyPlan(target,choices,true);
 for(const role of roles){
  const e=$('.srow .ent[data-seq="'+ids[role]+'"]');
  if(!e||!$(".ebf",e).checked||e.dataset.bfx!==group||e.dataset.bfPickRole!==role||!bfPickInfo(target,role,e).exact||unresolvedRcaTransition(e))
   throw Error("Не удалось связать новый стент с ветвью. Проверьте локализацию.");
 }
 const map=new Map();
 for(const {id,route,role} of oldEntries){
  const to=$('.srow .ent[data-seq="'+ids[role]+'"]');
  // Same anatomical route, branch role and operative phase; no number-based remap.
  if(exact&&to&&route===bfEditDeviceRoute(to))map.set(id,to);
 }
 if(exact&&target.dataset.cellBalloon){
  const cell=cellOverride(target);
  const key=cell.key?JSON.parse(cell.key):null;
  // A cell override is deliberately not copied by ordinal. Renew its key
  // only for the same recipient anatomy and actual main/side PLAN phase.
  const matching=key?.length===6&&key.slice(0,3).every((v,i)=>v===fields[i])&&
   key.slice(4).every(list=>Array.isArray(list)&&list.every(id=>map.has(String(id))));
  if(matching){
   cell.key=JSON.stringify([...key.slice(0,4),...key.slice(4).map(list=>list.map(id=>+map.get(String(id)).dataset.seq).sort())]);
   target.dataset.cellBalloon=JSON.stringify(cell);
  }else delete target.dataset.cellBalloon;
 }
 if(!verifyDependencies)return ids;
 const compatible=(id,message)=>{
  const dest=map.get(id);if(!dest)throw Error(message+" Уточните привязку в исходном случае.");
  return dest
 };
 for(const dc of $$(".srow .dxc")){
  if(edit.members.has(dc.dataset.ent)){
   const e=compatible(dc.dataset.ent,"Диссекция не соответствует маршруту нового стента.");
   dc.dataset.ent=e.dataset.seq;e.after(dc)
  }
  const edge=(dc.dataset.dxLocation||"").match(/^edge:([^:]+):/);
  if(edge&&edit.members.has(edge[1])){
   const e=compatible(edge[1],"Край стента, указанный для диссекции, больше не определён.");
   dc.dataset.dxLocation=dc.dataset.dxLocation.replace(/^edge:[^:]+:/,"edge:"+e.dataset.seq+":");
  }
 }
 for(const cut of $$("[data-cut-after]"))if(edit.members.has(cut.dataset.cutAfter)){
  const e=compatible(cut.dataset.cutAfter,"Не определена связь режущего БК с новым стентом.");
  cut.dataset.cutAfter=e.dataset.seq;
 }
 for(const {e,id} of oldEntries){
  const phys=$(".fcc",e),pre=$(".epo",e).value;
  if(phys)compatible(id,"Не определена привязка контрольного ФРК/МРК.").append(phys);
  if(pre)$(".epo",compatible(id,"Не определена привязка отдельного этапа предилатации.")).value=pre;
 }
 for(const e of bfEditFailures(group)){
  const f=JSON.parse(e.dataset.bfBreak);
  if(f.historical)continue;
  const to=$('.srow .ent[data-seq="'+ids[f.role]+'"]');
  const same=f.bm===fields[0]&&f.bs===fields[1]&&f.tech===fields[2];
  const loc=f.location||bfFailureLocation(e),{confirmed,...physical}=loc;
  if(!physical.transition){delete physical.target;delete physical.end}
  if(!same||!to||JSON.stringify(physical)!==bfEditDeviceRoute(to)){
   // Cell repeat depends on a physically demonstrated earlier implant. The
   // standalone history cannot move it to a new route or fabricate that implant.
   if($(".repeat-on",e)?.checked&&f.role==="side"&&["T","tt","cul"].includes(f.tech))
    throw Error("Повторная дилатация ячейки относится к прежней конфигурации. Сохраните совместимый маршрут для этой попытки.");
   f.historical=true;e.dataset.bfBreak=JSON.stringify(f)
  }
 }
 return ids;
}
function bfEditRestore(snapshot,seq,hist,globals){
 const main=$("main"),copy=$("main",snapshot);
 main.replaceChildren(...copy.childNodes);
 // Moving rather than recreating children keeps live input state, including
 // values which are not reflected in markup.
 SEQ=seq;HIST.splice(0,HIST.length,...hist);
 copiedTexts.clear();for(const [id,value] of globals.copies)copiedTexts.set(id,value);
 for(const k of Object.keys(SYNS))delete SYNS[k];Object.assign(SYNS,globals.syn);
 SYNSIG=globals.synsig;
 upd(1);
 $("#undo").disabled=HIST.length<2;
}
function applyBifPlan(target,choices,relink,{roles,keys,route,params,edit,kissTouched,isTransition,setStart,endInput,endKeys,routeCard}){
  $("#stent").checked=true;
  const ids={};
  for(const role of roles){
   const choice=choices[role];
   let e=choice.el;
   if(!e){
    const rowEl=$('.srow[data-k="'+keys[role]+'"]');
    addSt(rowEl,choice.loc);
    e=$$(".ent",rowEl).at(-1);
    $(".ez",e).value=choice.size?zs(choice.size):"";
    $(".en",e).value=choice.model;
    $(".epp",e).value=choice.pressure;
    if(edit){freshBifPost(e);for(const f of [".eb",".eq"])$(f,e).value="";$(".wireSupport",e).checked=false}
    if(isTransition(role)&&keys.main==="tr"){
     const toggle=$(".tr1",e),target=$(".trs",e),dest=TRK(route);
     if(toggle.checked&&target.value!==dest){
      e.dataset.bfPickTransition=JSON.stringify([toggle.checked,target.value,dest]);
      target.value=dest;
     }
    }
   }
   if(choice.el&&choice.size!=null&&choice.size!==$(".ez",e).value)$(".ez",e).value=choice.size;
   if(edit&&choice.el){
    for(const [name,selector] of [["pressure",".epp"],["preSize",".eb"],["prePressure",".eq"]]){
     if(choice[name]!=null)$(selector,e).value=choice[name];
    }
    if(choice.support!=null)$(".wireSupport",e).checked=choice.support==="1";
   }
   ids[role]=e.dataset.seq;
   const linked=edit&&!relink&&!bfSideGeometry(target,e,role)||bfPickLink(target,role,e,choice.sideConfirmed);
   if(edit&&!linked)throw Error("Не удалось связать новый стент с ветвью.");
   if(linked&&isTransition(role)){
    if(choice.el&&choice.loc)setStart(e,choice.loc);
    const end=endInput(e);
    if(end&&endKeys.includes(choice.end))end.value=choice.end;
   }
  }
  for(const [field,value] of Object.entries(params)){
   if(field==="kissAuto")continue;
   const el=$("."+field,target);
   if(field==="kk"){if(kissTouched||edit&&el.checked!==value){el.dataset.m="1";delete el.dataset.autoPhys}el.checked=value}
   else if(field==="bpre2on"||field==="ksep")el.checked=value;
   else el.value=["bpb","bpb2","k1","k2","ki1","ki2","pb"].includes(field)&&value?d1(value):value;
  }
  if(params.kissAuto)kissAutoStore(target,params.kissAuto);
  target.dataset.kissRoute=JSON.stringify(kissRoute(routeCard));
  return ids;
 }
function bifPlanValid(card,roles,choices,keys,exactOnly=false,quickExisting=false){
 // Only the existing single implant selected by Quick Provisional may be unfinished.
 const quick=quickExisting&&exactOnly&&roles.length===1&&roles[0]==="main"&&$(".bt",card).value==="prov";
 const chosen=roles.map(role=>choices[role]?.el).filter(Boolean);
 return new Set(chosen).size===chosen.length&&roles.every(role=>{
  const c=choices[role];if(!c)return false;
  if(!c.el)return !exactOnly&&!!$('.srow[data-k="'+keys[role]+'"]')&&!!wizardStentSize(c.size);
  if(!c.el.isConnected||!quick&&!wizardStentSize(c.size??$(".ez",c.el).value))return false;
  const info=bfPickInfo(card,role,c.el);
  return info.exact||(!exactOnly||quick)&&info.canSet;
 });
}
function bfEditCatalogOptions(names){
 return '<option value="" disabled selected>Выберите модель…</option>'+names.map(n=>'<option>'+catalogEsc(n)+'</option>').join("")+'<option value="__ed">✎ изменить список…</option>';
}
function bfEditCatalogMarkup(names){
 return '<select class="en" data-ls="stent" name="model" aria-label="Модель стента">'+bfEditCatalogOptions(names)+'</select><button type="button" class="sm" data-ed="stent" title="Изменить список стентов">✎</button>';
}
function wizard(b,tech){
 FT=tech;
 $(".bt",b).value=tech;
 const host=$("#bfch .card"),route=$(".bm",b).value;
 const edit=BFEDIT?.card===b?BFEDIT:null;
 const roles=(tech==="prov"?["main"]:["main","side"]).filter(role=>!(edit&&role==="main"&&$(".bprv",b).checked&&!$(".bpv",b).hidden));
 const keys={main:TB(route),side:$(".bs2",b).value};
 const labels={main:TRM(route)?TNM(route):ag(route).n,side:ag(keys.side).n};
 const key=JSON.stringify(bfEditConfig(b)),staged=edit?.drafts.get(key)||{chosen:{},draft:{}};
 const {chosen,draft}=staged;
 if(edit)edit.drafts.set(key,staged);
 const modal=host.closest("#bfch");
 const catalogDrafts=()=>edit?[...edit.drafts.values()].flatMap(x=>[...Object.values(x.draft),...Object.values(x.chosen)]):[...Object.values(draft),...Object.values(chosen)];
 modal.stentCatalog={used:()=>catalogDrafts().map(x=>x.model).filter(Boolean),rename:map=>{for(const x of catalogDrafts())if(map.has(x.model))x.model=map.get(x.model)}};
 if(edit){
  modal.stentCatalog.list=()=>edit.catalog||lst("stent");
  modal.stentCatalog.stage=(names,rename)=>{
   edit.catalog=names;modal.stentCatalog.rename(rename);
   const select=$(".wform select[name=model]",host);
   if(select){const v=rename.get(select.value)||select.value;select.innerHTML=bfEditCatalogOptions(names);select.value=names.includes(v)?v:names[0]||"";}
  }
 }
 const isTransition=role=>role==="main"&&TRM(route);
 // Owner-approved defaults for genuinely new wizard implants. No change
 // to an existing physical device or a manually edited staged draft.
 const freshLoc=role=>role==="side"?"0":keys.main==="tr"?"o":keys.main==="pka"?"2":"1";
 const firstBranch=ag(keys.main).n,lastBranch=isTransition("main")?BNm(TRK(route)):"";
 const endInput=e=>$(keys.main==="tr"?".trt":".ext",e);
 const locNames={o:"Устье",0:"Проксимальная треть",b0:"Граница П/С",1:"Средняя треть",b1:"Граница С/Д",2:"Дистальная треть"};
 const locKeys=["o","0","b0","1","b1","2"],endKeys=["0","1","2"];
 const blank=edit?'<option value="" disabled>Выберите…</option>':"";
 const locOptions=arr=>arr.map(i=>`<option value="${i}">${locNames[i]}</option>`).join("");
 function setStart(e,loc){
  if(!locKeys.includes(loc))return;
  $$(".es,.egb",e).forEach(c=>c.checked=false);
  $(".eo2",e).checked=loc==="o"||keys.main==="tr";
  if(loc==="o")$$(".es",e)[0].checked=true;
  else if(loc[0]==="b")$$(".egb",e)[+loc[1]].checked=true;
  else $$(".es",e)[+loc].checked=true;
  e.dataset.m="1";
 }
 const titles=roles.map(r=>r==="main"?"Основная ветвь":"Боковая ветвь").concat("Дилатация");
 const params=edit?bfEditDraftParams(edit,b,key):{kissAuto:kissAutoState(b),kk:$(".kk",b).checked,bpre2on:$(".bpre2on",b).checked,ksep:$(".ksep",b).checked};
 let kissTouched=!!staged.kissTouched;
 if(!edit)for(const field of bfEditFields)params[field]=$("."+field,b).value;

 function balloons(map){
  const line=(label,d,p,remove="",role="")=>`<div class="ball11"><b class="${role}">${wizEscape(label)}${remove}</b><input name="${d}" inputmode="decimal" aria-label="${label}, мм" placeholder="мм"><input name="${p}" inputmode="decimal" aria-label="${label}, атм"></div>`;
  const vessel=ag(b.dataset.src).n,kLabels=kissLabels(b);
  const title=t=>`<div class="ball11 title13"><strong>${t}</strong><span>Ø, мм</span><span>атм</span></div>`;
  body.innerHTML=`<div class="dil13">
   <section data-stage="pre" class="bpre"><input class="bpre2on" name="bpre2on" type="checkbox" hidden ${params.bpre2on?"checked":""}>${title("Предилатация "+bfPre2Button(true,'aria-expanded="false"'))}${line(vessel,"bpb","bpq")}<div class="bpre2-reveal"><div>${line("Второй БК","bpb2","bpq2",bfPre2Button(false))}</div></div></section>
   <section data-stage="kiss" class="kiss-wizard"><input name="ksep" type="checkbox" hidden>${title('<label><input type="checkbox" name="kk" role="switch">«Киссинг»-дилатация '+kissPlus()+'</label>')}<div class="kiss-reveal"><div><div class="kiss-stage">Промежуточный ${kissRemove()}</div>${line(kLabels[0],"ki1","ki1p","","kiss-role-0")}${line(kLabels[1],"ki2","ki2p","","kiss-role-1")}<div class="kiss-stage kiss-final-caption">Финальный</div></div></div>${line(kLabels[0],"k1","k1p","","kiss-role-0")}${line(kLabels[1],"k2","k2p","","kiss-role-1")}</section>
   <section data-stage="pot">${title('ПОТ <small>NC</small>')}${line(vessel,"pb","pp")}</section>
   <button class="create11">${edit?"Сохранить бифуркацию":"Создать бифуркацию"}</button>${edit?'<small class="wiz-rebuild-note">Будут заменены только стенты этой бифуркации.</small>':""}<p id="wiz-edit-message" class="wiz-edit-message" role="status" hidden></p></div>`;
  const svg=$("svg",map);
  const cell=lastPlanNumbers?.cell,kissPlan=lastPlanNumbers?.kiss;
  // The chosen physical devices are fixed at this step. Only a change to
  // preparation can change the evidence; typing a kissing diameter or
  // pressure must not rerun an expensive full surgical PLAN simulation.
  const sourceSignature=()=>JSON.stringify([params.bpb,params.bpq,params.bpre2on,params.bpb2,params.bpq2]);
  let sourceKey=sourceSignature(),sourceEvidence=lastPlanNumbers?.kissSources;

  let stage="pre";
  const dil=$(".dil13",body),diameterNames=new Set(["bpb","bpb2","ki1","ki2","k1","k2","pb"]),isDiameter=e=>e.matches("input")&&diameterNames.has(e.name);
  // Diameter-first Tab path stays local to step 3. Other controls remain
  // reachable by Tab after Create, and keep their original mouse/focus behavior.
  let otherPass=false;
  const available=e=>!e.disabled&&e.tabIndex>=0&&!e.closest("[hidden]")&&
   (!e.closest(".bpre2-reveal")||params.bpre2on)&&(!e.closest(".kiss-reveal")||params.ksep&&params.kk)&&
   e.getClientRects().length&&getComputedStyle(e).visibility==="visible";
  const visibleControls=()=>$$("input,button,select,[tabindex]",dil).filter(available);
  const focusNext=e=>{if(!e)return; e.focus({preventScroll:true});e.scrollIntoView({block:"nearest",inline:"nearest",behavior:"auto"})};
  dil.addEventListener("pointerdown",()=>{otherPass=false});
  dil.addEventListener("keydown",e=>{
   if(e.key!=="Tab"||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
   const from=e.target,all=visibleControls(),ds=all.filter(isDiameter),apply=$(".create11",dil),others=all.filter(x=>x!==apply&&!isDiameter(x));let to;
   if(isDiameter(from)){
    otherPass=false;const i=ds.indexOf(from);if(i<0)return;
    to=e.shiftKey?ds[i-1]:ds[i+1]||apply;
   }else if(from===apply){
    if(e.shiftKey){otherPass=false;to=ds.at(-1)}else if(others.length){otherPass=true;to=others[0]}
   }else if(otherPass&&others.includes(from)){
    const i=others.indexOf(from);
    to=e.shiftKey?others[i-1]||apply:others[i+1]||$(".wfoot button",host);
    if(to===apply||!dil.contains(to))otherPass=false;
   }
   if(to&&available(to)){e.preventDefault();focusNext(to)}
  });
  // Keep the focus boundary inside step 3 without changing other wizard steps.
  host.onkeydown=e=>{
   if(!dil.isConnected||e.key!=="Tab"||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
   const controls=$$("input,button,select,[tabindex]",host).filter(available),first=controls[0],last=controls.at(-1);
   if(e.shiftKey&&e.target===first||!e.shiftKey&&e.target===last){e.preventDefault();focusNext(e.shiftKey?last:first)}
  };
  $(".create11",dil).setAttribute("aria-description","Tab — остальные поля и переключатели, Shift+Tab — предыдущий диаметр БК");
  dil.addEventListener("focusin",e=>{if(isDiameter(e.target))otherPass=false;const panel=e.target.closest("section");if(panel){stage=panel.dataset.stage;sync()}});
  function sync(){
   for(const shape of $$("[data-phase]",svg))shape.style.opacity=shape.dataset.phase===stage&&(stage!=="kiss"||params.kk)?"1":"0";
   for(const panel of $$("section",body))panel.classList.toggle("active13",panel.dataset.stage===stage);
   markCellReuse($("[name=bpb]",body),cell?.d&&params.bpb.trim());
   markCellReuse($("[name=bpq]",body),cell?.p&&params.bpb.trim()&&params.bpq.trim());
   for(const name of ["bpb2","bpq2"]){
    const input=$('[name="'+name+'"]',body);
    input.classList.toggle("req",params.bpre2on&&!(name==="bpb2"?bfPre2Size:bfPre2Pressure)(input.value));
   }
   const kissRoot=$(".kiss-wizard",body),read=f=>$("[name="+f+"]",body);
   const crushOnly=!params.kk&&tech==="crush"&&!!kissPlan?.crush;
   kissRoot.classList.toggle("crush-only",crushOnly);
   for(const f of KFINAL)read(f).disabled=!params.kk&&!(crushOnly&&f==="k1");
   const crushRow=read("k1").closest(".ball11"),crushLabel=$("b",crushRow);
   crushLabel.textContent=crushOnly?CRUSH_BALLOON:kLabels[0];
   read("k1p").hidden=crushOnly;read("k2").closest(".ball11").hidden=crushOnly;
   const split=syncKissState(kissRoot,kissPlan,params.ksep,params.kk,read);
   if(!split&&params.ksep){params.ksep=false;read("ksep").checked=false;kissAutoForgetInter(params.kissAuto);for(const f of KINTER)read(f).value=params[f]=""}
   // Use actual planned physical members and structured prep from the same
   // clinical PLAN simulation as the preview, not visual role labels.
   const prepKey=sourceSignature();
   if(params.kk&&prepKey!==sourceKey){sourceEvidence=plannedNumbers(chosen)?.kissSources;sourceKey=prepKey}
   const evidence=sourceEvidence,rr=kissRoute(b);
   for(const f of KDIAM){
    const active=params.kk&&kissPlan?.count&&(!f.startsWith("ki")||split),input=read(f);
    if(active)kissAutoField(params.kissAuto,f,input,kissAutoProposal(evidence,tech,f,rr),d=>{input.value=params[f]=d});
    else input.classList.remove("kiss-source-stale");
   }
   const required=kissRequirements(tech,kissPlan,params.kk,split).fields;
   for(const f of [...KFINAL,...KINTER]){
    const intermediate=KINTER.includes(f);
    const hint=crushOnly&&f==="k1"?CRUSH_BALLOON+", диаметр, мм":(intermediate?"Промежуточный киссинг":split?"Финальный киссинг":"Киссинг")+" · "+(f.includes("1")?kLabels[0]:kLabels[1])+(f.endsWith("p")?", давление, атм":", диаметр БК, мм");
    const input=read(f);input.title=[hint,input.getAttribute("aria-description")].filter(Boolean).join(" · ");input.setAttribute("aria-label",hint);
    if(intermediate||split||crushOnly)input.classList.toggle("req",required.includes(f)&&!kissFieldValid(f,input.value));
   }
  }
  for(const el of $$("input",body)){
   const field=el.name;
   if(el.type==="checkbox")el.checked=!!params[field];else el.value=params[field];
   el.oninput=()=>{if(el.hasAttribute("aria-invalid")){el.removeAttribute("aria-invalid");el.removeAttribute("aria-describedby");el.classList.remove("req");const message=$(".wiz-edit-message",body);if(message)message.hidden=true}if(KDIAM.includes(field))kissAutoManual(params.kissAuto,field);if(field==="kk"){kissTouched=true;if(edit)staged.kissTouched=true;if(!el.checked&&tech==="crush"&&params.kissAuto.k1?.mode==="auto"){params.k1="";$('[name="k1"]',body).value="";delete params.kissAuto.k1}}params[field]=el.type==="checkbox"?el.checked:kissSourceValue(el);sync()};
  }
  for(const button of $$(".bpre2-add,.bpre2-remove",body))button.onclick=()=>{
   const show=button.classList.contains("bpre2-add");
   $("[name=bpre2on]",body).checked=params.bpre2on=show;
   if(!show)$("[name=bpb2]",body).value=params.bpb2="";
   (show?$("[name=bpb2]",body):$(".bpre2-add",body)).focus();
   sync();
  };
  for(const button of $$(".kiss-add,.kiss-remove",body))button.onclick=event=>{
   event.preventDefault();
   const show=button.classList.contains("kiss-add");
   $("[name=ksep]",body).checked=params.ksep=show;
   kissAutoForgetInter(params.kissAuto);
   KINTER.forEach((f,i)=>{$("[name="+f+"]",body).value=params[f]=show&&f.endsWith("p")?params[KFINAL[i]]:""});
   sync();
   (show?$("[name=ki1]",body):$(".kiss-add",body)).focus({preventScroll:true});
  };
  sync();
  $(".create11",body).onclick=finish;
 }
 let index=0;
 host.innerHTML=`<div class="bfch-h"><b>${cap(BTL[tech])} · ${wizEscape(labels.main)} / ${wizEscape(labels.side)}</b><button class="sm" data-bfch="x">✕</button></div>
 <div class="steps11"></div><div class="wgrid"><div class="wmap">${diagram(b,tech)}<div class="wroles"></div></div><div class="wbody"></div></div>
 <div class="wfoot"><button class="sm">← Назад</button><button class="sm" data-bfch="x">Отмена</button></div>`;
 const body=$(".wbody",host);
 $(".wfoot button",host).onclick=()=>{if(index){index--;show()}else render()};
 function finish(){
  const target=edit?.live||b;
  const g=chosen.side?.el&&bfSideGeometry(b,chosen.side.el,"side");
  if(g&&chosen.side.sideConfirmed!==g.signature&&!bfSideClin(b,chosen.side.el)){if(g.tech==="T"){index=roles.indexOf("side");show();return}else chosen.side.sideConfirmed=g.signature}
  const message=$(".wiz-edit-message",body);
  const say=text=>{$(".dil13",body).append(message);message.textContent=text;message.hidden=false};
  function showInvalid(input,text){
   say(text);
   input.closest(".ball11").after(message);
   input.setAttribute("aria-invalid","true");input.setAttribute("aria-describedby",message.id);input.classList.add("req");
   input.focus({preventScroll:true});input.scrollIntoView({block:"nearest"});message.scrollIntoView({block:"nearest"});
  }
  const rule=kissRequirements(tech,lastPlanNumbers?.kiss,params.kk,params.ksep);
  if(rule.message){showInvalid($("[name=kk]",body),rule.message);return}
  for(const f of rule.fields){
   const input=$("[name="+f+"]",body);
   if(!kissFieldValid(f,params[f])){
    showInvalid(input,(params[f].trim()?"Проверьте ":"Укажите ")+input.getAttribute("aria-label")+".");
    return;
   }
  }
  if(!anatomyForkCompatible(b.dataset.src,route,keys.side)){say(ANATOMY_FORK_NOTICE);return}
  if(edit){
   if(edit.saving)return;
   try{
    if(!target.isConnected||bfEditConfig(target).some((v,i)=>v!==edit.config[i])||
      JSON.stringify([...bfEditMembership(target)])!==JSON.stringify([...edit.members]))
     throw Error("Состав группы изменился. Откройте редактирование заново.");
    if(edit.error)throw Error(edit.error);
    if(!bfEditTechs(target,route).includes(tech)||kissRoute(b).some(k=>!arteryAvailable(k)||!(vis(k)||ohid(k)||edit.reveal.has(k)))||
      new Set(kissRoute(b)).size!==2||b.dataset.src==="pka"&&kissRoute(b).some(k=>!rcaDestinationEligible(k)))
     throw Error("Выбранные ветви или техника недоступны.");
    if(bfEditPrior(target)&&(route!==edit.config[0]||keys.side!==edit.config[1]))
     throw Error("Ветви заданы ранее установленным стентом.");
    const measurement=$(".bfv",target);
    if(measurement.value.trim()&&(tech!=="prov"||route!==edit.config[0]||keys.side!==edit.config[1]))
     throw Error("Измерение ФРК/МРК относится к прежней ветви и этапу. Уточните его в исходном случае.");
    if(!bifPlanValid(b,roles,chosen,keys)||roles.some(role=>chosen[role].el||!locKeys.includes(chosen[role].loc)||
      isTransition(role)&&!endKeys.includes(chosen[role].end)||!(edit.catalog||lst("stent")).includes(chosen[role].model)||
      !PRESSURES.normalize(chosen[role].pressure)))
     throw Error("Заполните локализацию, модель, размер и давление каждого нового стента.");
    const mandatory=new Set(params.bpre2on?["bpb","bpq","bpb2","bpq2"]:[]);
    if(params.bpb.trim())mandatory.add("bpq");
    if(params.pb.trim())mandatory.add("pp");
    const labelOf={bpb:"диаметр БК предилатации",bpq:"давление предилатации",bpb2:"диаметр второго БК предилатации",bpq2:"давление второго БК предилатации",pb:"диаметр БК ПОТ",pp:"давление ПОТ"};
    for(const f of ["bpb","bpq","bpb2","bpq2","pb","pp"]){
     const input=$("[name="+f+"]",body);
     if(input.disabled||["bpb2","bpq2"].includes(f)&&!params.bpre2on)continue;
     const n=["bpb","bpb2","pb"].includes(f)?PRESSURES.normDia:PRESSURES.normalize,v=params[f].trim();
     if((v||mandatory.has(f))&&!n(v)){showInvalid(input,(v?"Проверьте ":"Укажите ")+labelOf[f]+".");return}
    }
    const snapshot=bfEditCaseSnapshot(),seq=SEQ,hist=HIST.slice(),copies=[...copiedTexts].map(([id,v])=>[id,{...v}]),
     syn=JSON.parse(JSON.stringify(SYNS)),synsig=SYNSIG,oldCatalog=LS.stent;
    // The exact same mutation is used for preview, validation, and commit.
    const expected=simulatePlan(chosen,true);
    const beforeOther=$$(".srow .ent:not(.bap)").filter(e=>!edit.members.has(e.dataset.seq)).map(e=>[e,e.dataset.bfx,$(".ebf",e).checked,e.dataset.bfPickRole]);
    edit.saving=true;
    let ids;
    try{
     snap();
     if(edit.catalog)LS.stent=edit.catalog;
     ids=bfEditMutation(target,b,edit,chosen,roles,applyPlan);
     upd(1);
     if(roles.some(r=>expected[r]!==Number($(".srow .ent[data-seq="+JSON.stringify(ids[r])+"]")?.dataset.on)+1)||
       beforeOther.some(([e,g,on,r])=>!e.isConnected||e.dataset.bfx!==g||$(".ebf",e).checked!==on||e.dataset.bfPickRole!==r))
      throw Error("Новые стенты изменили состав или порядок других устройств.");
     snap();
    }catch(error){
     if(oldCatalog===undefined)delete LS.stent;else LS.stent=oldCatalog;
     bfEditRestore(snapshot,seq,hist,{copies,syn,synsig});
     edit.live=$(".bifb[data-seq="+JSON.stringify(target.dataset.seq)+"]");edit.trigger=$(".bf-edit",edit.live);
     throw error
    }finally{edit.saving=false}
    if(edit.catalog){relist();window.PERSIST?.()}
    close(false);
    for(const r of roles)Disclosure.create($(".srow .ent[data-seq="+JSON.stringify(ids[r])+"]"));
   }catch(error){say(error.message||"Не удалось сохранить бифуркацию. Исходный случай сохранён.")}
   return
  }
  const freshRoles=roles.filter(role=>!chosen[role].el);
  const ids=applyPlan(target,chosen);
  close(true);
  for(const role of freshRoles)Disclosure.create($$(".ent").find(e=>e.dataset.seq===ids[role]));
 }
 function applyPlan(target,choices,relink){
  return applyBifPlan(target,choices,relink,{roles,keys,route,params,edit,kissTouched,isTransition,setStart,endInput,endKeys,routeCard:b});
 }

 let lastPlanKey,lastPlanNumbers;
 function plannedNumbers(choices){
  const signature=JSON.stringify([roles.map(role=>{
   const c=choices[role];return [c?.el?.dataset.seq,c?.loc,c?.end,c?.size,c?.sideConfirmed];
  }),params]);
  if(signature===lastPlanKey)return lastPlanNumbers;
  lastPlanKey=signature;
  try{lastPlanNumbers=simulatePlan(choices)}catch(_){lastPlanNumbers={}}
  return lastPlanNumbers;
 }
 function simulatePlan(choices,strict=false){
  const snapshot=bfEditCaseSnapshot(),seq=SEQ,oldView=GMV,oldSemantic=SEM,oldPublished=window.SEM,oldGenerated={...GEN};
  const oldAS=AS,oldSF=SF,oldEffects=window.GFX,oldCatalog=LS.stent;
  const fx=[],numbers=new Map(),cells=new Map(),kisses=new Map(),kissSources=new Map(),seqOf=x=>x?.dataset.seq,result={};
  try{
   GMV=snapshot;window.GFX=fx;
   if(edit?.catalog)LS.stent=edit.catalog;
   const target=$(".bifb[data-seq="+JSON.stringify(seqOf(edit?.live||b))+"]");
   const implant=id=>$(".srow .ent[data-seq="+JSON.stringify(id)+"]");
   const plan=Object.fromEntries(roles.map(role=>{
    const c=choices[role],loc=c?.loc||freshLoc(role);
    return [role,{...c,loc:c?.el?c.loc:loc,end:c?.end||"0",size:c?.size||"3015",
     model:c?.model||lst("stent")[0],pressure:c?.pressure||"12",el:c?.el?implant(seqOf(c.el)):null}];
   }));
   const side=plan.side?.el&&bfSideGeometry(target,plan.side.el,"side");
   if(side)plan.side.sideConfirmed=side.signature;
   const ids=edit?bfEditMutation(target,b,edit,plan,roles,applyPlan,strict):applyPlan(target,plan,true);
   const dissectionPlans=new Map();
   genT(fx,{focus:""},numbers,cells,kisses,dissectionPlans,kissSources);
   if(strict&&[...dissectionPlans].some(([c,ctx])=>{
    const loc=c.dataset.dxLocation;
    return ctx.invalid&&loc&&/^edge:|^ostium:/.test(loc)&&
     (Object.values(ids).includes(c.dataset.ent)||Object.values(ids).includes(loc.split(":")[1]));
   }))throw Error("Привязка диссекции не соответствует порядку или локализации новых стентов.");
   if(edit&&!strict){
    target.dataset.mem=Object.values(ids).join(",");
    for(const [id,n] of numbers){const e=implant(id);if(e)e.dataset.on=String(n-1)}
    result.models=STENT_MINI.sceneEngine.dataModels();
    result.entries=Object.fromEntries(roles.map(role=>[role,{el:implant(ids[role])}]));
   }
   result.cell=cells.get(target.dataset.seq);result.kiss=kisses.get(target.dataset.seq);result.kissSources=kissSources.get(target.dataset.seq);
   result.all=Object.fromEntries(numbers);
   for(const role of roles){
    result[role]=numbers.get(ids[role]);
    if(strict&&!result[role])throw Error("Новый стент отсутствует в тексте. Проверьте анатомию и локализацию.");
   }
   return result;
  }finally{
   SEQ=seq;GMV=oldView;SEM=oldSemantic;window.SEM=oldPublished;AS=oldAS;SF=oldSF;window.GFX=oldEffects;
   if(oldCatalog===undefined)delete LS.stent;else LS.stent=oldCatalog;
   for(const k in GEN)delete GEN[k];Object.assign(GEN,oldGenerated);
  }
 }
 function refreshMap(override={}){
  const map=$(".wmap",host);
  const old=$("svg",map);
  const choices={...chosen};
  for(const [role,choice] of Object.entries(override)){
   const prior=chosen[role];
   choices[role]=prior?.el===choice.el?{...prior,...choice}:choice;
  }
  const planned=plannedNumbers(choices),drawing=BIF_SCENE.render(b,tech,{template:true,choices:planned.entries||choices,models:planned.models,planned,focusRole:roles[index],phases:index>=roles.length,exclude:edit?[...edit.members.keys()]:null});
  const number=$(".wiz-prospective",host),role=roles[index];
  if(number&&role){
   const current=Number(number.dataset.current),future=planned[role];
   number.hidden=!future||!current||future===current;
   number.textContent=number.hidden?"":" → после изменения № "+future;
  }
  old.insertAdjacentHTML("beforebegin",drawing.html);
  old.remove();
  for(const shape of $$("[data-mesh]",map))shape.onclick=()=>{
   const step=roles.indexOf(shape.dataset.mesh);
   if(step>=0&&step!==index&&(step===0||chosen.main)){index=step;show()}
  };
 }
 function show(){
  const role=roles[index],other=roles[1-index];
  const map=$(".wmap",host);
  refreshMap();
  $(".wiz-edit-route-preview",map)?.remove();
  map.dataset.active=role||"both";
  host.dataset.focusRole=role||"both";host.dataset.focusPalette=String(STENT_MINI.sceneEngine.paletteIndex(b));
  const steps=$(".steps11",host);steps.replaceChildren();
  titles.forEach((title,i)=>{
   const btn=document.createElement("button");
   btn.textContent=(i<index?"✓ ":i+1+" · ")+title;
   btn.disabled=i>=index;btn.className=i===index?"current":"";
   btn.onclick=()=>{index=i;show()};steps.append(btn);
  });
  const list=$(".wroles",host);
  list.replaceChildren();
  roles.forEach((r,i)=>{
   const go=()=>{if(i!==index&&(i===0||chosen.main)){index=i;show()}};
   const btn=document.createElement("button");
   btn.textContent=(chosen[r]?"✓ ":"")+labels[r]+(chosen[r]?" · "+(edit&&chosen[r].el?"тек. ":"")+chosen[r].name:"");
   btn.className="sm"+(i===index?" on":"");btn.dataset.focusRole=r;btn.dataset.focusPalette=String(STENT_MINI.sceneEngine.paletteIndex(b));
   btn.disabled=i>0&&!chosen.main;
   btn.onclick=go;
   list.append(btn);

  });
  if(!role){balloons(map);return}
  body.innerHTML=`<div class="l">Шаг ${index+1} из ${titles.length} · ${index?"Боковая":"Основная"} ветвь</div><h3>Стент · ${wizEscape(labels[role])}</h3><div class="woptions"></div>`;
  const options=$(".woptions",body);
  function accept(choice){
   if(choice.el&&choice.el===chosen[role]?.el&&!choice.sideConfirmed)choice.sideConfirmed=chosen[role].sideConfirmed;
   const g=choice.el&&bfSideGeometry(b,choice.el,role);
   if(g?.tech==="T"&&choice.sideConfirmed!==g.signature&&!bfSideClin(b,choice.el)){
    const detail=`Стент будет описан от устья в ${SA[0][g.end]} треть ${sh(g.side)} с небольшой протрузией в стентированный участок ${sh(g.main)}. Исходная карточка сохранится.`;
    options.innerHTML='<div class="wiz-side-confirm"><p></p><button class="create11" type="button">Подтвердить →</button><button class="sm" type="button">К списку стентов</button></div>';
    $("p",options).textContent=detail;
    const buttons=$$("button",options);
    buttons[0].onclick=()=>accept({...choice,sideConfirmed:g.signature});
    buttons[1].onclick=show;
    return;
   }
   if(g)choice.sideConfirmed=g.signature;
   chosen[role]=choice;
   index++;show()
  }
  for(const e of edit?[]:$$(".srow:not(.hid) .ent:not(.bap)")){
   if(($(".ebf",e).checked&&!edit?.entries.includes(e))||chosen[other]?.el===e)continue;
   const info=bfPickInfo(b,role,e);
   if(!info.exact&&!info.canSet)continue;
   const btn=document.createElement("button"),name="№ "+$(".enum",e).textContent;
   btn.classList.add("wiz-stent-line");
   const key=role+":"+e.dataset.seq;
   const size=draft[key]?.size??(chosen[role]?.el===e?chosen[role].size:undefined)??$(".ez",e).value;
   const physical=bfPhysicalRouteName(e);
   btn.dataset.summary=[$(".enum",e).textContent.trim()?(edit?"Текущий "+name:name):"",physical,wizardStentSize(size)?size:"Указать размер",$(".en",e).selectedOptions[0]?.textContent,$(".epp",e).value?$(".epp",e).value+" атм":"",info.canSet?"с переходом в "+ag(info.target).n:""].filter(Boolean).join(" · ");
   btn.textContent=btn.dataset.summary;
   btn.dataset.seq=e.dataset.seq;
   btn.onclick=()=>{
    const stored=draft[role+":"+e.dataset.seq]?.size??(chosen[role]?.el===e?chosen[role].size:undefined);
    const size=typeof stored==="string"?stored:$(".ez",e).value;
    if(edit||isTransition(role)||!wizardStentSize(size))form(e,name,!isTransition(role));
    else accept({el:e,name,...(typeof stored==="string"?{size:wizardStentSize(size)}:{})});
   };
   options.append(btn);
  }
  const rows=[...options.children];
  for(const btn of rows){
   const same=rows.filter(x=>x.dataset.summary===btn.dataset.summary);
   if(same.length>1){
    const occurrence=same.indexOf(btn);
    const order=same.length===2?(occurrence?"позже в списке":"раньше в списке"):"запись "+(occurrence+1)+" из "+same.length;
    btn.append(" · "+order);
   }
   if(rows.length===1||btn.dataset.seq===chosen[role]?.el?.dataset.seq){
    btn.classList.add("selected11");btn.prepend("✓ ");
    const next=document.createElement("button");next.className="create11";next.textContent="Далее →";next.onclick=btn.onclick;options.append(next);
   }
  }
  function form(existing=null,number="",sizeOnly=false){
   const back=!!options.children.length,isRoute=isTransition(role);
   const name=existing?number:"новый";
   const oldLoc=existing?locS(existing)||"из карточки":"";
   const keep=existing?`<option value="">Не менять (${wizEscape(oldLoc)})</option>`:"";
   const loc=title=>`<label>${wizEscape(title)}<select name="loc">${keep}${blank}${locOptions(locKeys)}</select></label>`;
   const routeFields=`<div class="wiz-route">${loc("Начало в "+firstBranch)}<span aria-hidden="true">→</span><label>${wizEscape("Конец в "+lastBranch)}<select name="end">${blank}${locOptions(endKeys)}</select></label></div>`;
   const editExisting=!!(existing&&edit);
   const groupOwned=editExisting&&edit.entries.includes(existing);
   const fields=(labels,inputs)=>`<div class="wiz-fields">${labels.map((label,i)=>`<label>${label}<input name="${inputs[i]}" inputmode="decimal"></label>`).join("")}</div>`;
   const implant=existing?`<div class="wiz-existing">${editExisting?"Текущий ":""}${wizEscape(number)} · ${wizEscape($(".en",existing).selectedOptions[0]?.textContent||"")}${editExisting?`<span class="wiz-prospective" data-current="${wizEscape($(".enum",existing).textContent)}" hidden></span>`:""}</div>`:"";
   const supportVisible=editExisting&&(!$(".preSupport",existing)?.hidden||$(".wireSupport",existing)?.checked);
   const editFields=editExisting?`${implant}
    <div class="wiz-fields"><label>Размер стента, мм<input name="size" inputmode="text" placeholder="3015 или 3,0 × 15"></label><label>Давление имплантации, атм<input name="pressure" inputmode="decimal"></label></div>
    ${groupOwned?"":'<div class="wiz-pre"><div class="wiz-pre-head"><span class="wiz-section">Предилатация</span></div>'+fields(["Размер БК, мм","Давление БК, атм"],["preSize","prePressure"]) }
     <label class="c wiz-support"${supportVisible?"":" hidden"}><input type="checkbox" name="support"><span>При поддержке БК</span></label>
    ${groupOwned?"":"</div>"}`:"";
   options.innerHTML=`<form class="wform${editExisting?" wiz-edit-form":""}">${isRoute?routeFields:sizeOnly?"":loc(tech==="cul"?"Конец в "+BNm(keys[role]):"Сегмент")}
   ${editExisting?editFields:existing?`${implant}<label>Размер, мм<input name="size" inputmode="text" placeholder="3015 или 3,0 × 15"></label>`:`<label>Стент<span class="wiz-model-line">${edit?bfEditCatalogMarkup(edit.catalog||lst("stent")):stentSelector(true)}</span></label><label>Размер, мм<input name="size" placeholder="3015"></label><label>Давление, атм<input name="pressure" inputmode="decimal" value="${edit?PRESSURES.get("implant")||"12":"12"}"></label>`}
   ${isRoute&&!editExisting?'<div class="wiz-route-preview"><b>В протоколе</b><span></span></div>':""}
   ${editExisting?'<div class="wiz-edit-actions"><button type="submit">Далее →</button></div>':'<button type="submit">Далее →</button>'}</form>`;
   $(".wiz-edit-route-preview",map)?.remove();
   if(isRoute&&editExisting)map.insertAdjacentHTML("beforeend",'<div class="wiz-route-preview wiz-edit-route-preview"><b>В протоколе</b><span></span></div>');
   const f=$("form",options),source=role+":"+(existing?.dataset.seq||"new");
   if(f.elements.loc)f.elements.loc.value=existing?"":freshLoc(role);
   if(edit&&!existing)f.elements.model.value=(edit.catalog||lst("stent"))[0]||"";
   if(existing)f.elements.size.value=$(".ez",existing).value;
   if(existing&&edit){
    for(const [name,selector] of [["pressure",".epp"],["preSize",".eb"],["prePressure",".eq"]])if(f.elements[name])f.elements[name].value=$(selector,existing).value;
    f.elements.support.checked=$(".wireSupport",existing).checked;
   }
   if(isRoute)f.elements.end.value=existing?((bfPickInfo(b,role,existing).exact?endInput(existing)?.value:"")||(edit?"":"0")):"0";
   const restore=draft[source]||(chosen[role]?.el===(existing||undefined)?chosen[role]:null);
   if(restore)for(const el of f.elements)if(el.name&&restore[el.name]!=null){if(el.type==="checkbox")el.checked=restore[el.name]==="1";else el.value=restore[el.name]}
   function preview(){
    if(!isRoute)return;
    const v=f.elements.loc.value,end=f.elements.end.value;
    const k=keys.main,trunk=k==="tr";
    if(edit&&(!v||!end)){ $(".wiz-route-preview span",f).textContent="Укажите начало и конец перехода.";return }
    const oldBoundary=existing?$$(".egb",existing).findIndex(e=>e.checked):-1;
    const gr=v?v.startsWith("b"):oldBoundary>=0;
    const ix=v?(gr?[+v[1],+v[1]+1]:[v==="o"?0:+v]):gr?[oldBoundary,oldBoundary+1]:$$(".es",existing).flatMap((e,i)=>e.checked?[i]:[]);
    const ost=v?v==="o"||trunk:!!$(".eo2",existing)?.checked;
    const part=ix.length?spS(ix,k,gr):"в выбранном сегменте";
    const begin=ost?(trunk?"от устья":gr?"от устья до "+part.replace(/^на границе /,"границы "):"от устья в "+spaS([Math.max(...ix,0)],k)):trunk&&ix.length?"от "+N3[Math.min(...ix)]+" сегмента":part;
    $(".wiz-route-preview span",editExisting?map:f).textContent=`…${begin} ${sh(k)} ${trunk?"в":"с переходом в"} ${SA[0][+end]} треть ${trunk?sh(TRK(route)):shB(TRK(route))}.`;
   }
   const capture=()=>{const values=Object.fromEntries(new FormData(f));for(const el of f.elements)if(el.type==="checkbox")values[el.name]=el.checked?"1":"0";return values};
   f.oninput=f.onchange=()=>{
    for(const field of f.elements)field.setCustomValidity?.("");draft[source]=capture();preview();
    refreshMap({[role]:{...draft[source],el:existing}});
   };
   preview();refreshMap({[role]:{...capture(),el:existing}});
   f.onsubmit=ev=>{
    ev.preventDefault();
    const values=capture();
    {
     const size=wizardStentSize(values.size);
     if(!size){f.elements.size.setCustomValidity("Укажите размер, например 3015 или 3,0 × 15");f.elements.size.reportValidity();f.elements.size.focus();return}
     if(existing&&values.size===$(".ez",existing).value)delete values.size;
     else values.size=size;
    }
    if(edit){
     const checks=[["loc",locKeys.includes(values.loc),"Укажите локализацию"],["model",!!values.model&&values.model!=="__ed","Выберите модель стента"],["pressure",!!PRESSURES.normalize(values.pressure),"Укажите давление имплантации"]];
     if(isRoute)checks.push(["end",endKeys.includes(values.end),"Укажите конец перехода"]);
     for(const [name,valid,message] of checks)if(!valid){const field=f.elements[name];field.setCustomValidity(message);field.reportValidity();field.focus();return}
     values.pressure=PRESSURES.normalize(values.pressure);
    }
    accept({...values,...(existing?{el:existing}:{}),name});
   };
   if(existing&&!wizardStentSize(f.elements.size.value))f.elements.size.focus();
   if(back){const btn=document.createElement("button");btn.type="button";btn.textContent="К списку стентов";btn.onclick=show;if(editExisting){btn.className="wiz-edit-back";$(".wiz-edit-actions",f).prepend(btn)}else options.append(btn)}
  }
  if(!options.children.length)form();
  else{const btn=document.createElement("button");btn.type="button";btn.textContent="+ Новый стент";btn.onclick=()=>form();options.append(btn)}
 }
 show();
}
// The single and double wizards use the same keyboard input conventions as the cards.
document.addEventListener('focusout',e=>{
 const t=e.target;if(!(t instanceof HTMLInputElement)||!t.value.trim())return;
 const n=t.name,value=t.value.trim(),single=t.closest('#bfch'),double=t.closest('dialog.dual14');
 const stent=single&&t.matches('.wform [name=size]')||double&&/^(sharedSize|distSize|proxSize|size)$/.test(n);
 const balloon=single&&t.matches('.dil13 input')&&/^(bpb|bpb2|k1|k2|ki1|ki2|pb)$/.test(n)||double&&/^(pd|(?:dist|prox)(?:A|B|Pot))$/.test(n);
 const sizeOk=/^\d{3,5}$|^\d+[.,]?\d*\s*[xхXХ*×]\s*\d+$/.test(value);
 const diameterOk=/^\d{1,3}$|^\d+[.,]\d+$/.test(value);
 const next=stent&&sizeOk?zs(value):balloon&&diameterOk?d1(value):single&&t.matches('.dil13 [name=bpq2]')?bfPre2Pressure(value)||value:value;
 if(next!==t.value){t.value=next;t.dispatchEvent(new Event('input',{bubbles:true}))}
},true);
document.addEventListener('click',e=>{
 const b=Disclosure.foldTarget(e.target);if(!b)return;
 e.stopImmediatePropagation();b.classList.toggle('fold14');$('.foldButton14',b)?.setAttribute('aria-expanded',String(!b.classList.contains('fold14')));
},true);
function wizEscape(x){const el=document.createElement("span");el.textContent=x;return el.innerHTML}
window.BFCREATECAPTURE=()=>({
 snapshot:bfEditCaseSnapshot(),seq:SEQ,hist:HIST.slice(),
 copies:[...copiedTexts].map(([id,v])=>[id,{...v}]),
 syn:JSON.parse(JSON.stringify(SYNS)),synsig:SYNSIG,own:OwnText.snapshot()
});
function discardCreateDraft(b){
 if(!b?.dataset.bfCreateDraft)return false;
 const saved=b._createState;
 if(saved){
  // Clipboard confirmation belongs to the actual case, not to the draft.
  // A Copy begun before opening the wizard can succeed while it is open.
  // Preserve confirmed exports; warnMark recomputes their validity on restoration.
  const copies=[...copiedTexts].map(([id,v])=>[id,{...v}]);
  OwnText.restore(saved.own);
  bfEditRestore(saved.snapshot,saved.seq,saved.hist,{...saved,copies});
 }else{b.remove();(b._pre||[]).forEach(([x,c])=>x.checked=c);upd(1)}
 return true;
}
let CH=null,BFEDIT=null;const close=(keep)=>{const m=$("#bfch");if(m)m.remove();const b=CH,edit=BFEDIT;CH=null;BFEDIT=null;if(edit){window.closeCatalogPicker?.();if(edit.trigger?.isConnected)edit.trigger.focus({preventScroll:true});return}if(!b)return;if(!keep){if(discardCreateDraft(b))return;b.remove();(b._pre||[]).forEach(([x,c])=>x.checked=c);upd();return}delete b.dataset.bfCreateDraft;b.classList.add("fold14");const e=BFENS(b);upd();if(e){e.classList.remove("hl2");void e.offsetWidth;e.classList.add("hl2")}};
const cfgOf=b=>{const k=b.dataset.src,bm=$(".bm",b).value,bs=$(".bs2",b).value;if(k=="tr")return{side:"",inv:bm=="tr-ov"};if(k=="pka")return{side:"",inv:bm=="pka-zbv"};return PTY(bm)?{side:TRK(bm),inv:true}:{side:bs,inv:false}};
const setCfg=(b,side,inv)=>{const k=b.dataset.src,bm=$(".bm",b),bs=$(".bs2",b),has=(sel,v)=>[...sel.options].some(o=>o.value==v);
if(k=="tr"){bm.value=inv?"tr-ov":"tr-pm";bs.value=inv?"pm":"ov"}else if(k=="pka"){bm.value=inv?"pka-zbv":"pka-zmzhv";bs.value=inv?"zmzhv":"zbv"}
else if(inv&&has(bm,k+"-"+side)){bm.value=k+"-"+side;bs.value=k}else{bm.value=k;bs.value=side}if(!BFEDIT)upd()};
const labs=(b,side,inv)=>{const k=b.dataset.src,m=k=="tr"?(inv?"tr-ov":"tr-pm"):k=="pka"?(inv?"pka-zbv":"pka-zmzhv"):inv?k+"-"+side:k,sd=k=="tr"?(inv?"pm":"ov"):k=="pka"?(inv?"zmzhv":"zbv"):inv?k:side;return[TRM(m)?TNM(m):ag(m).n,ag(sd).n]};
let FT=null;
const render=()=>{const b=CH;if(!b||!b.isConnected&&!BFEDIT){close(false);return}const k=b.dataset.src,bt=$(".bt",b),bm=$(".bm",b),c=cfgOf(b);
const sides=(k=="tr"||k=="pka")?[]:[...$(".bs2",b).options].filter(o=>!o.hidden&&o.value!==k).map(o=>o.value);const nx=bfEditPrior(b)?null:({pm:["dv2","dv3"],ov:["vtk2","vtk3"]}[k]||[]).find(q=>row(q)&&row(q).classList.contains("hid")&&!sides.includes(q));
const invOK=k=="tr"||k=="pka"||[...bm.options].some(o=>o.value==k+"-"+c.side&&(!o.hidden||BFEDIT?.reveal.has(c.side)));
const cur=bt.value,allowed=o=>BFEDIT?bfEditTechs(b).includes(o.value):!o.hidden,techs=[...bt.options].filter(allowed);if(!techs.some(o=>o.value==FT))FT="prov";
const cards=[...techs,...[...bt.options].filter(o=>!allowed(o))].map(o=>{
 bt.value=o.value;
 const sv=bfChoiceDiagram(b,o.value);
 const content=`<span class="bfv">${sv}</span><b>${cap(o.text)}</b><i>${o.value=="prov"?"1 стент":"2 стента"}</i>`;
 if(!allowed(o))return `<div class="bfc bfch-placeholder" aria-hidden="true">${content}</div>`;
 return `<button type="button" class="bfc${o.value==FT?" on":""}" data-bfch-t="${o.value}">${content}</button>`;
}).join("");bt.value=cur;
const L=labs(b,c.side,false),Rr=labs(b,c.side,true),sd_=(l,on,inv)=>`<button type="button" class="bfs${on?" on":""}" data-bfch-i="${inv?1:0}"><span>осн.</span><b>${l[0]}</b><span>бок.</span><b>${l[1]}</b></button>`;
const nm=k=="tr"?"ствол ЛКА":ag(k).n;let m=$("#bfch");if(!m){m=document.createElement("div");m.id="bfch";document.body.append(m)}
m.innerHTML=`<div class="card" role="dialog" aria-modal="true" aria-labelledby="bfStartTitle">
<div class="bfStartLayout">
 <div class="bfStartHead"><div class="bfStartTitle"><b id="bfStartTitle">Бифуркация · ${nm}</b><small>${BFEDIT?"При сохранении будут заменены только стенты этой бифуркации. Параметры новых стентов вводятся заново.":"Выберите направление ветвей и технику"}</small></div><button type="button" class="sm bfStartClose" data-bfch="x" aria-label="Закрыть" title="Отмена (Esc)">✕</button></div>
 <div class="bfStartBody">
  <div class="bfStartTop">
   <section class="bfStartGroup" aria-label="Направление ветвей">
    <div class="bfch-l">Направление ветвей</div>
    ${!bfEditPrior(b)&&(sides.length>1||nx)?`<div class="bfch-r">${sides.map(v=>`<button type="button" class="c${v==c.side?" on":""}" data-bfch-s="${v}">${ag(v).n}</button>`).join("")}${nx?`<button type="button" class="c bfpl" data-bfch-add="${nx}" title="${BFEDIT?"Выбрать ветвь в черновике":"Добавить ветвь в бланк и выбрать"}">+ ${ag(nx).n}</button>`:""}</div>`:""}
    <div class="bfch-t">${bfEditPrior(b)?sd_(c.inv?Rr:L,true,c.inv):sd_(L,!c.inv,false)+(invOK?sd_(Rr,c.inv,true):"")}</div>
   </section>
  </div>
  <section class="bfStartTech" aria-label="Техника стентирования"><div class="bfch-l">Техника стентирования</div><div class="bfch-g">${cards}</div></section>
 </div>
 <div class="bfch-f"><span class="l">Стрелки — выбор · Enter или пробел — открыть · Esc — отмена</span></div>
</div></div>`;
const f=$(".bfc.on",m);if(f)f.focus({preventScroll:true})};
/* Quick Provisional commits the exact current physical implant via canonical Apply. */
const quickName=k=>k==="tr"?"ствол ЛКА":BNm(k);
const quickJunction=(src,route,side)=>src==="tr"||src==="pka"?src:src+":"+(TRM(route)?TRK(route):side);
function quickOptions(e){
 if(!e?.isConnected||!e.matches(".ent:not(.bap):not(.recan):not([data-dual-role])")||e.closest(".srow")?.classList.contains("hid"))return [];
 const source=e.closest(".srow").dataset.k,base=BFO[source];
 if(!base||!anatomyCreateFork(source)||$(".ebf",e)?.checked||e.dataset.bfx||unresolvedRcaTransition(e))return [];
 const loc=bfFailureLocation(e),branch=$(source==="tr"?".trs":".exb",e);
 if(!branch)return [];
 const dest=transitionDefault(e,branch,true);
 // Native LM/RCA Provisional always has an actual transition. For LAD/LCx
 // an ordinary straight implant stays straight: the selected branch is side.
 const crossover=loc.transition||source==="tr"||source==="pka";
 const route=crossover?source+"-"+dest:source;
 if(!dest||!base.m.includes(route)||!arteryAvailable(dest)||!vis(dest))return [];
 const side=source==="tr"||source==="pka"?sideFor(source,route):crossover?source:dest;
 const used=new Set($$(".bifb").map(b=>quickJunction(b.dataset.src,$(".bm",b).value,$(".bs2",b).value)));
 if(!side||!base.s.includes(side)||!anatomyForkCompatible(source,route,side)||!arteryAvailable(side)||!vis(side)||used.has(quickJunction(source,route,side)))return [];
 return [{source,route,side}];
}
window.BFQUICKSTATE=e=>{
 const source=e?.closest(".srow")?.dataset.k,choices=quickOptions(e);
 return {show:!!BFO[source],choices,reason:!choices.length?"Нет доступной бифуркации для выбранной локализации стента":""};
};
let quickPopup=null,quickEntry=null;
function closeQuick(focus=false){
 const entry=quickEntry;quickPopup?.remove();quickPopup=null;quickEntry=null;
 if(focus&&entry?.isConnected)$(".ebf",entry)?.focus({preventScroll:true});
}
function quickCommit(e,choice){
 const state=window.BFQUICKSTATE(e),same=x=>x.source===choice.source&&x.route===choice.route&&x.side===choice.side;
 if(state.reason||!state.choices.some(same)){closeQuick(true);return false}
 // No card or history mutation occurs before explicit valid choice.
 const seq=SEQ,b=addBif(choice.source,true);if(!b)return false;
 $(".bm",b).value=choice.route;$(".bs2",b).value=choice.side;$(".bt",b).value="prov";
 const roles=["main"],keys={main:choice.source,side:choice.side},choices={main:{el:e}},params={kk:QuickKissing.preferred(),bpre2on:false,ksep:false};
 for(const f of ["bpb","bpq","bpb2","bpq2",...KFINAL,...KINTER,"pb","pp"])params[f]=$("."+f,b).value;
 if(!bifPlanValid(b,roles,choices,keys,true,true)){b.remove();SEQ=seq;closeQuick(true);return false}
 b.dataset.quickProvisional="1";
 b.dataset.bfNoAutomain="1";
 if(params.kk){
  b.dataset.quickKissingAuto="1";
  params.k1=params.k2="";
  params.k1p=params.k2p="12";
 }
 applyBifPlan(b,choices,true,{roles,keys,route:choice.route,params,edit:null,kissTouched:true,isTransition:()=>TRM(choice.route),setStart:()=>{},endInput:x=>$(choice.source==="tr"?".trt":".ext",x),endKeys:["0","1","2"],routeCard:b});
 if(!params.kk)b.classList.add("fold14");else b.classList.remove("fold14");closeQuick();upd();
 // Learned ON gets attention only at the procedure fields, not the whole card.
 Disclosure.flashQuick(params.kk?$(".kc",b):b,params.kk);
 return true;
}
window.BFQUICKSTART=e=>{
 closeQuick();
 const s=window.BFQUICKSTATE(e);
 if(s.reason)return false;
 if(s.choices.length===1)return quickCommit(e,s.choices[0]);
 quickEntry=e;
 const pop=document.createElement("div");pop.id="bfQuickChoice";pop.className="card bf-quick-choice";pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Выберите ветвь бифуркации");
 const head=document.createElement("b");head.textContent="Provisional · боковая ветвь";pop.append(head);
 for(const ch of s.choices){const button=document.createElement("button");button.type="button";button.className="sm";button.textContent=quickName(ch.side);button.title="Основная: "+(TRM(ch.route)?TNM(ch.route):quickName(ch.route));button.onclick=()=>quickCommit(e,ch);pop.append(button)}
 const cancel=document.createElement("button");cancel.type="button";cancel.className="sm";cancel.textContent="Отмена";cancel.onclick=()=>closeQuick(true);pop.append(cancel);
 document.body.append(pop);quickPopup=pop;
 const r=$(".ebf",e).closest("label").getBoundingClientRect(),box=pop.getBoundingClientRect();
 const scale=typeof pop.currentCSSZoom==="number"?pop.currentCSSZoom:box.width/(pop.offsetWidth||1);
 pop.style.left=(Math.max(8,Math.min(innerWidth-box.width-8,r.left))/(scale||1))+"px";
 pop.style.top=(Math.max(8,Math.min(innerHeight-box.height-8,r.bottom+6))/(scale||1))+"px";
 pop.querySelector("button")?.focus({preventScroll:true});return true;
};
window.BFQUICKCLOSE=closeQuick;
const quickReset=window.RESET;if(quickReset)window.RESET=(...args)=>{closeQuick();window.BFCHX?.();return quickReset(...args)};
document.addEventListener("pointerdown",ev=>{if(quickPopup&&!quickPopup.contains(ev.target))closeQuick()},true);
document.addEventListener("keydown",ev=>{if(quickPopup&&ev.key==="Escape"){ev.preventDefault();ev.stopImmediatePropagation();closeQuick(true)}},true);
window.BFCH=b=>{BFEDIT=null;CH=b;FT="prov";render()};
window.BFCHX=()=>{if(!BFEDIT)discardCreateDraft(CH);const m=$("#bfch");if(m){if(!$("#mod").hidden&&m.stentCatalog?.stage)closeListEditor();m.remove()}window.closeCatalogPicker?.();CH=null;BFEDIT=null};
window.BFEDITOPEN=trigger=>{
 const live=trigger?.closest(".bifb");
 if(!live||$("#bfch"))return;
 const card=live.cloneNode(true),original=$$("input,select",live);
 $$("input,select",card).forEach((input,i)=>{if(input.type==="checkbox")input.checked=original[i].checked;else input.value=original[i].value});
 let members=new Map(),error="";
 try{members=bfEditMembership(live)}catch(e){error=e.message}
 BFEDIT={live,card,members,error,trigger,config:bfEditConfig(live),kissRoute:kissRoute(live),drafts:new Map(),parameters:new Map(),reveal:new Set()};
 CH=card;FT=$(".bt",card).value;render();
 const modal=$("#bfch");
 // Inputs within the detached editor are not main-case mutations.
 for(const type of ["input","change"])modal.addEventListener(type,event=>event.stopPropagation());
};
document.addEventListener("click",event=>{const trigger=event.target.closest(".bf-edit");if(trigger)window.BFEDITOPEN(trigger)});
document.addEventListener("click",ev=>{const m=$("#bfch");if(!m)return;const t=ev.target;if(t===m){close(false);return}const x=t.closest&&t.closest("[data-bfch],[data-bfch-s],[data-bfch-t],[data-bfch-i],[data-bfch-add]");if(!x||!m.contains(x))return;ev.preventDefault();ev.stopPropagation();const b=CH;if(!b)return;
if(x.dataset.bfch=="x"){close(false);return}
if(BFEDIT&&bfEditPrior(b)&&(x.dataset.bfchAdd||x.dataset.bfchS||x.dataset.bfchI!=null))return;
if(x.dataset.bfchAdd){const q=x.dataset.bfchAdd,r_=row(q);if(r_&&r_.classList.contains("hid")){
 if(BFEDIT){BFEDIT.reveal.add(q);for(const [sel,value] of [[$(".bm",b),b.dataset.src+"-"+q],[$(".bs2",b),q]]){const o=[...sel.options].find(o=>o.value===value);if(o)o.hidden=false}}
 else{r_.classList.remove("hid");upd()}
}setCfg(b,q,false);render();return}if(x.dataset.bfchS){setCfg(b,x.dataset.bfchS,cfgOf(b).inv);render();return}
if(x.dataset.bfchI!=null){const c=cfgOf(b);setCfg(b,c.side,x.dataset.bfchI=="1");render();return}
if(x.dataset.bfchT){wizard(b,x.dataset.bfchT)}},true);
document.addEventListener("keydown",ev=>{const m=$("#bfch");if(!m||!$("#mod").hidden||$("#accpop"))return;if(ev.key=="Escape"){ev.preventDefault();close(false);return}
const cs=$$("[data-bfch-t]",m),i=cs.findIndex(x=>x.classList.contains("on"));if(!cs.length)return;
if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(ev.key)){ev.preventDefault();const top0=cs[0].offsetTop,cols=Math.max(1,cs.filter(x=>x.offsetTop==top0).length);let n=i<0?0:i;n+=ev.key=="ArrowLeft"?-1:ev.key=="ArrowRight"?1:ev.key=="ArrowUp"?-cols:cols;n=Math.max(0,Math.min(cs.length-1,n));cs.forEach((x,j)=>x.classList.toggle("on",j==n));FT=cs[n].dataset.bfchT;cs[n].focus({preventScroll:true});return}
if((ev.key=="Enter"||ev.key==" ")&&(document.activeElement===m||!document.activeElement||!m.contains(document.activeElement)||document.activeElement.classList.contains("bfc"))){ev.preventDefault();const c=cs[i<0?0:i];if(c&&CH){wizard(CH,c.dataset.bfchT)}}},true);
})();
/* консилиум: окно настройки, кнопка «ФИО», поля ФИО в карточке */
(()=>{const E=cnE,D=["Пн","Вт","Ср","Чт","Пт","Сб","Вс"];let DR=null;
const fi=(f,x,one)=>`<div class="cmfi${one?" one":""}"><input class="cmfn" value="${E(f)}" placeholder="Фамилия И.О." autocomplete="off">${one?"":'<button class="cmx" type="button" tabindex="-1" title="убрать ФИО">×</button>'}<input class="cmi cmfx" value="${E(x||cnFI(f))}" data-a="${x?0:1}" placeholder="как в тексте" title="как в тексте (творительный падеж)" autocomplete="off"></div>`;
const row=r=>`<div class="cmr" data-id="${E(r.id)}"><span class="mh" title="перетащить">⠿</span><b class="cmn"></b><div class="cmc"><input class="cmnm" value="${E(r.n)}" placeholder="должность" autocomplete="off"><input class="cmi" value="${E(r.i||cnPI(r.n))}" data-a="${r.i?0:1}" placeholder="как в тексте" title="как в тексте: «коллегиально с …»" autocomplete="off"></div><div class="cmf">${(r.f||[]).map((f,i)=>fi(f,(r.fi||[])[i])).join("")}<button class="sm cmfadd" type="button" tabindex="-1">+ ФИО</button></div><button class="cmv${r.hf?"":" on"}" type="button" tabindex="-1" title="показывать чип на поле эпикриза; выключено — чип появляется, только когда должность выбрана автоматически (по кружкам)">на поле</button>${[0,1,2,3].map(k=>`<button class="dd ${k%2?"r":"g"}${r.m&&r.m[k]?" on":""}" type="button" tabindex="-1" title="${(k<2?"дневная смена":"дежурство")+" — "+(k%2?"ОКС":"плановое")}"></button>`).join("")}<button class="sm mx cmdel" type="button" tabindex="-1" title="удалить должность">✕</button></div>`;
const hol=h=>`<span class="cmhl"><input value="${E(h)}" placeholder="дд.мм" autocomplete="off"><button class="cmx" type="button" tabindex="-1" title="убрать">×</button></span>`;
const num=()=>{const rs=$$("#cmls .cmr");rs.forEach((r,i)=>$(".cmn",r).textContent=i+1);const o=$("#cmop .cmn");if(o)o.textContent=rs.length+1};
const render=c=>{$("#cmdays").innerHTML=D.map((d,i)=>`<button class="cmdy${(c.d||[]).includes(i+1)?" on":""}" data-d="${i+1}" type="button" tabindex="-1">${d}</button>`).join("");$("#cmt0").value=c.t0||"08:30";$("#cmt1").value=c.t1||"18:00";
$("#cmhol").innerHTML=(c.hol||[]).map(hol).join("")+'<button class="sm" id="cmhadd" type="button" tabindex="-1">+ дата</button>';$("#cmls").innerHTML=c.r.map(row).join("");
$("#cmop").innerHTML=`<div class="cmr cmopr"><span></span><b class="cmn"></b><div class="cmc"><input class="cmnm" value="${E(c.op.n)}" placeholder="должность" autocomplete="off"><input class="cmi" value="${E(c.op.i||cnPI(c.op.n))}" data-a="${c.op.i?0:1}" placeholder="как в тексте" autocomplete="off"></div><div class="cmf">${fi(c.op.f||"",c.op.fi,1)}</div><span></span><span class="cmall">всегда, последним</span></div>`;num()};
const rd=el=>{const n=$(".cmnm",el).value.trim(),gi=$(".cmc .cmi",el),gv=gi.value.trim(),fs=$$(".cmfi",el).map(x=>({f:cnNF($(".cmfn",x).value),i:$(".cmfx",x)})).filter(x=>x.f);
return{n,i:gi.dataset.a=="0"&&gv&&gv!==cnPI(n)?gv:"",f:fs.map(x=>x.f),fi:fs.map(x=>{const v=x.i.value.trim();return x.i.dataset.a=="0"&&v&&v!==cnFI(x.f)?v:""})}};
const save=()=>{const old=cnCF(),c={d:$$("#cmdays .cmdy.on").map(b=>+b.dataset.d),t0:$("#cmt0").value||"08:30",t1:$("#cmt1").value||"18:00",hol:$$("#cmhol input").map(x=>x.value.trim()).filter(Boolean),r:[],op:{}},ids=new Set();
$$("#cmls .cmr").forEach(el=>{const x=rd(el);if(!x.n)return;let id=el.dataset.id;if(!id||ids.has(id))id="u"+Date.now().toString(36)+ids.size;ids.add(id);const o=old.r.find(r=>r.id==id),f0=o&&o.f?o.f[o.fs||0]:null,r={id,n:x.n,m:$$(".dd",el).map(b=>b.classList.contains("on")?1:0),f:x.f};if(!$(".cmv",el).classList.contains("on"))r.hf=1;if(x.i)r.i=x.i;if(x.fi.some(Boolean))r.fi=x.fi;const k=f0?x.f.indexOf(f0):-1;if(k>0)r.fs=k;c.r.push(r)});
const xo=rd($("#cmop .cmr"));c.op={n:xo.n||"оперирующий врач по РЭДЛ",f:xo.f[0]||""};if(xo.i)c.op.i=xo.i;if(xo.fi[0])c.op.fi=xo.fi[0];
LS._cons=c;for(const k in cnTMP)delete cnTMP[k];for(const k in cnADD)delete cnADD[k];persist();$("#cmod").hidden=true;delete $("#cl").dataset.t;CONSR();defCol();upd();try{if(window.FRESH)FRESH()}catch(_){ERR(_)}};
const commit=(id,v)=>{v=cnNF(v);if(!v)return;const c=cnMAT();if(id=="op")c.op.f=v;else{const r=c.r.find(x=>x.id==id);if(!r)return;r.f=r.f||[];let i=r.f.indexOf(v);if(i<0){r.f.push(v);i=r.f.length-1}r.fs=i}delete cnTMP[id];delete cnADD[id];persist();CONSR();upd()};
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;
if(t.closest("#cled")){render(JSON.parse(JSON.stringify(cnCF())));$("#cmod").hidden=false;return}
if(t.closest("#clfio")){LS._consF=LS._consF?0:1;if(!LS._consF){for(const k in cnTMP)delete cnTMP[k];for(const k in cnADD)delete cnADD[k]}persist();CONSR();upd();return}
if(t.closest(".clmx")){const id=t.closest(".clmx").dataset.r;delete cnADD[id];delete cnTMP[id];cnMISS();upd();return}
if(!t.closest("#cmod"))return;
if(t.id=="cmod"||t.closest("#cmno")){$("#cmod").hidden=true;return}
if(t.closest("#cmok")){save();return}
if(t.closest("#cmdef")){const c=cnDEF(),cur=cnCF();c.r.forEach(r=>{const o=cur.r.find(x=>x.id==r.id);if(o){r.f=o.f||[];if(o.fi)r.fi=o.fi;if(o.fs)r.fs=o.fs}});c.op.f=cur.op.f||"";if(cur.op.fi)c.op.fi=cur.op.fi;render(c);return}
if(t.closest(".cmdy")){t.closest(".cmdy").classList.toggle("on");return}
if(t.closest("#cmhadd")){const b=$("#cmhadd");b.insertAdjacentHTML("beforebegin",hol(""));b.previousElementSibling.querySelector("input").focus();return}
if(t.closest(".cmhl .cmx")){t.closest(".cmhl").remove();return}
if(t.closest("#cmadd")){$("#cmls").insertAdjacentHTML("beforeend",row({id:"",n:"",m:[0,0,0,0],f:[]}));num();const r=$("#cmls").lastElementChild;$(".cmnm",r).focus();r.scrollIntoView({block:"nearest"});return}
if(t.closest(".cmfadd")){const b=t.closest(".cmfadd");b.insertAdjacentHTML("beforebegin",fi(""));b.previousElementSibling.querySelector("input").focus();return}
if(t.closest(".cmfi .cmx")){t.closest(".cmfi").remove();return}
if(t.closest(".cmv")){t.closest(".cmv").classList.toggle("on");return}
if(t.closest(".cmr .dd")){t.closest(".dd").classList.toggle("on");return}
if(t.closest(".cmdel")){t.closest(".cmr").remove();num();return}});
document.addEventListener("input",e=>{const t=e.target;if(!t.matches)return;
if(t.matches(".clmi")){const id=t.dataset.r,v=t.value;if(v.trim())cnTMP[id]=v;else delete cnTMP[id];const p=t.parentNode.querySelector(".clmp");if(p)p.textContent=v.trim()?"→ "+cnFI(v):"Enter — запомнить";upd();return}
if(t.matches("#cmod .cmnm")){const g=t.parentNode.querySelector(".cmi");if(g&&g.dataset.a!="0")g.value=cnPI(t.value)}
else if(t.matches("#cmod .cmfn")){const g=t.parentNode.querySelector(".cmfx");if(g&&g.dataset.a!="0")g.value=cnFI(t.value)}
else if(t.matches("#cmod .cmi"))t.dataset.a=t.value.trim()?"0":"1"},true);
document.addEventListener("focusout",e=>{const t=e.target;if(t.matches&&t.matches("#cmod .cmi")&&!t.value.trim()){t.dataset.a="1";const n=t.closest(".cmfi")?t.parentNode.querySelector(".cmfn"):t.parentNode.querySelector(".cmnm");if(n)t.value=t.classList.contains("cmfx")?cnFI(n.value):cnPI(n.value)}});
document.addEventListener("change",e=>{const t=e.target;if(!t.matches)return;
if(t.matches(".clmi")){commit(t.dataset.r,t.value);return}
if(t.matches("select.clf")){const id=t.dataset.r,c=cnMAT(),r=c.r.find(x=>x.id==id);if(!r)return;if(t.value=="+"){t.value=String(r.fs||0);cnADD[id]=1;cnMISS();const i=$(`.clmi[data-r="${id}"]`);if(i)i.focus();return}r.fs=+t.value;persist();upd()}},true);
document.addEventListener("keydown",e=>{const t=e.target;if(e.key=="Enter"&&t.matches&&t.matches(".clmi")){e.preventDefault();t.blur()}if(e.key=="Escape"&&!$("#cmod").hidden){$("#cmod").hidden=true}});
document.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest("#cmls .mh");if(!h)return;e.preventDefault();const it=h.closest(".cmr");DR=SD.start($$("#cmls .cmr"),it,e.clientY);it.classList.add("drg");try{h.setPointerCapture(e.pointerId)}catch(_){ERR(_)}});
document.addEventListener("pointermove",e=>{if(DR)SD.move(DR,e.clientY)});
["pointerup","pointercancel"].forEach(ev=>document.addEventListener(ev,()=>{if(DR){const d=DR;DR=null;d.it.classList.remove("drg");SD.end(d);num()}}));
})();
/* выпадающие списки «Доступ», стент, гайд: выбор кликом, порядок — перетаскиванием */
(()=>{let pop=null,sel=null,kind="",D=null,flt="";const esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const kindOf=e=>!e||e.id=="addgs"||(e.matches?.("[data-pzf]")||(e.closest?.("#kag-access-editor")&&!e.matches?.("select[data-access-context]")))?"":e.id=="acc"?"acc":e.matches?.("select[data-access-context]")?"access":e.matches&&e.matches("select[data-ls=stent]")?"stent":e.id=="cat"||e.id=="cat2"?"cat":e.id=="dep"?"dep":e.matches&&e.matches(".bifb select.bt")?"bt":e.tagName=="SELECT"&&!e.multiple&&!(e.size>1)&&!(e.closest&&e.closest("#accpop"))?"gen":"";
const items=()=>kind==="acc"||kind==="access"?[...sel.options].filter(o=>!o.hidden&&o.value!=="").map(o=>({v:o.value,t:AC[+o.value]?.[0]||o.textContent,dis:o.disabled,ti:o.title})):kind=="gen"?[...sel.options].filter(o=>!o.hidden&&(!o.disabled||o.title)).map(o=>({v:o.value,t:o.textContent,dis:o.disabled,ti:o.title})):kind=="bt"?BTO().filter(v=>{const o=sel&&[...sel.options].find(x=>x.value==v);return!o||!o.hidden}).map(v=>{const o=sel&&[...sel.options].find(x=>x.value==v);/* 4.25: серые техники видны серыми (раньше — обычными, но не выбирались) */return{v,t:BTL[v],dis:!!(o&&o.disabled),ti:o&&o.disabled?o.title:""}}).sort((a,b)=>a.dis-b.dis)/* 4.25: при «ранее уст. стенте» доступные — сверху, серые — ниже (порядок внутри групп — ваш) */:(kind==="stent"&&sel.closest("#bfch")?.stentCatalog?.list?.()||lst(kind)).map(x=>({v:x,t:x}));
const HINT={dep:"перетащите, чтобы изменить порядок; зелёная метка — по умолчанию в плановом, красная — при ОКС (задаются в ✎)",bt:"перетащите, чтобы изменить порядок; верхний — по умолчанию для новых бифуркаций",acc:"перетащите, чтобы изменить порядок; верхний — по умолчанию",stent:"перетащите, чтобы изменить порядок; верхний — по умолчанию",cat:"перетащите, чтобы изменить порядок; по умолчанию — первый подходящий (JR/AR — для ПКА)"};
const anomalyLayer=e=>e?.closest?.("#kag-anomaly-editor")||null;
const labelledPicker=e=>e?.matches?.("select[data-access-context],select[data-ls=stent]")||anomalyLayer(e);
const close=()=>{if(labelledPicker(sel)){sel.setAttribute("aria-expanded","false");sel.removeAttribute("aria-controls")}if(pop){if(pop.matches(":popover-open"))pop.hidePopover();pop.remove();pop=null}D=null;sel=null;kind="";removeEventListener("scroll",onScr,true);removeEventListener("resize",close)},onScr=e=>{if(pop&&!pop.contains(e.target)&&!D){if(!sel||!sel.isConnected||!sel.offsetParent)close();else place()}};
window.closeCatalogPicker=close;
const editFromPicker=()=>{const k=kind,origin=sel;close();const b=origin?.closest(".g-st,.wiz-model-line")?.querySelector(`[data-ed="${k}"]`)||document.querySelector(`[data-ed="${k}"]`);if(b)b.click()};
const fire=e=>{e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))};
const pick=v=>{if(sel?.options&&[...sel.options].some(o=>o.value===v&&o.disabled))return;/* 4.24: серый пункт не выбирается */const e=sel,k=kind;close();if(!e)return;e.focus();if(e.value!==v){Disclosure.select(e);e.value=v;fire(e)}if(k=="cat"||k=="dep")try{e.select()}catch(_){ERR(_)}};
const save=()=>{const o=[...pop.querySelectorAll(".aci")].map(x=>x.dataset.v);
if(kind=="acc"){const n=o.map(Number),def=n.every((v,i)=>v==i);if(def)delete LS._acc;else LS._acc=n;persist();ACCSYNC();pop.querySelector(".acr").hidden=def}
else if(kind=="bt"){const q=[...o],full=BTO().map(v=>o.includes(v)?q.shift():v),def=full.every((v,i)=>v==BTD[i]);if(def)delete LS._bt;else LS._bt=full;persist();BTSYNC();pop.querySelector(".acr").hidden=def}
else if(kind==="stent"&&sel.closest("#bfch")?.stentCatalog?.stage)sel.closest("#bfch").stentCatalog.stage(o,new Map());
else{LS[kind]=o;persist();relist();if(kind=="cat"||kind=="dep"){if(kind=="dep")depDef();upd()}}};
const render=()=>{const v=sel.value,f=(kind=="cat"||kind=="dep")?flt.trim().toLowerCase():"",its=items().filter(x=>!f||x.t.toLowerCase().includes(f)),o=items();
const bdis=kind=="bt"&&o.some(x=>x.dis),plain=kind==="gen"||kind==="access";pop.classList.toggle("nodr",!!f||plain||bdis);pop.classList.toggle("gen",plain);pop.classList.toggle("access-menu",kind==="acc"||kind==="access");
pop.innerHTML=(plain?"":`<div class="ach">${f?"совпадения со списком":bdis?"при ранее установленном стенте доступны только эти техники":HINT[kind]}</div>`)+its.map((x,ix)=>`<div class="aci${x.v===v?" on":""}${x.dis?" dis":""}${bdis&&x.dis&&!(its[ix-1]||{}).dis?" dsep":""}" data-v="${esc(x.v)}"${x.dis?' aria-disabled="true"':''}${x.v===v?' aria-current="true"':''}${x.ti?` title="${esc(x.ti)}"`:""}>${plain||bdis?"":'<span class="acg">⋮⋮</span>'}${esc(x.t)}${kind=="dep"?(x.v==depP()?'<i class="dd g"></i>':"")+(x.v==depO()?'<i class="dd r"></i>':""):""}</div>`).join("")+(its.length?"":`<div class="ach">в списке нет — будет вписано как есть</div>`)+
(plain?"":kind=="acc"||kind=="bt"?`<button class="sm acr" tabindex="-1"${(kind=="acc"?o.every((x,i)=>x.v==i):BTO().every((v,i)=>v==BTD[i]))?" hidden":""}>порядок по умолчанию</button>`:`<button class="sm ace" tabindex="-1">✎ изменить список</button>`);
if((kind=="cat"||kind=="dep")&&!its.length&&!f)pop.hidden=true;else pop.hidden=false};
const place=()=>{const r=sel.getBoundingClientRect(),anomaly=anomalyLayer(sel);
if(anomaly){
 // The anomaly editor is already in the top layer; measure in viewport pixels.
 const edge=8,gap=4,box=anomaly.getBoundingClientRect(),vw=document.documentElement.clientWidth,vh=innerHeight;
 if(r.bottom<=Math.max(0,box.top)||r.top>=Math.min(vh,box.bottom)){close();return}
 const below=Math.max(0,vh-r.bottom-gap-edge),above=Math.max(0,r.top-gap-edge);
 pop.style.fontSize=getComputedStyle(anomaly).fontSize;
 pop.style.minWidth=Math.min(r.width,vw-2*edge)+"px";
 pop.style.maxWidth=Math.min(460,vw-2*edge)+"px";
 pop.style.maxHeight=Math.min(Math.max(vh*.34,220),Math.max(above,below))+"px";
 const {width:w,height:h}=pop.getBoundingClientRect();
 pop.style.left=Math.max(edge,Math.min(r.left,vw-w-edge))+"px";
 pop.style.top=(h<=below||below>=above?r.bottom+gap:r.top-gap-h)+"px";
}else{
 const zh=sel.closest("main>*"),z=zh?(parseFloat(getComputedStyle(zh).zoom)||1):sel.closest("#kag-access-editor")?(parseFloat(getComputedStyle(sel).fontSize)||14)/12:1;pop.style.zoom=z;const bounded=kind==="acc"||kind==="access"||kind==="stent",scale=bounded?(pop.currentCSSZoom||z):z;const maxWidth=Math.max(50,(innerWidth-16)/scale);if(bounded)pop.style.maxWidth=Math.min(460,maxWidth)+"px";pop.style.minWidth=Math.min(bounded?maxWidth:Infinity,Math.max(r.width/scale,kind==="acc"?300:(kind==="gen"||kind==="access")?0:200))+"px";pop.style.maxHeight=Math.min(bounded?innerHeight-8:Infinity,Math.max(innerHeight*.34,220))/scale+"px";
 const pr=pop.getBoundingClientRect(),w=pr.width,h=pr.height;pop.style.left=Math.max(4,Math.min(r.left,innerWidth-w-8))/scale+"px";const top=r.bottom+4+h>innerHeight&&r.top-4-h>0?r.top-4-h:r.bottom+4;pop.style.top=(bounded?Math.max(4,Math.min(innerHeight-h-4,top)):top)/scale+"px";
}const on_=pop.querySelector(".aci.on");if(on_&&pop.scrollHeight>pop.clientHeight)on_.scrollIntoView({block:"nearest"})};
const open=e=>{if(kindOf(e)=="acc")ACCSYNC();sel=e;kind=kindOf(e);flt="";pop=document.createElement("div");pop.id="accpop";const anomaly=anomalyLayer(e);
 if(labelledPicker(e)){e.setAttribute("aria-expanded","true");e.setAttribute("aria-controls","accpop");pop.setAttribute("role","group");pop.setAttribute("aria-label",anomaly?e.closest("label")?.firstChild?.textContent.trim()||"Выбор":kind==="stent"?"Список моделей стентов":"Выбор доступа")}
 const layer=anomaly||e.closest("#kag-access-editor");
 if(layer){pop.setAttribute("popover","manual");layer.append(pop);render();pop.showPopover()}else{document.body.append(pop);render()}
 place();if(!pop)return;if(kind!="cat"&&kind!="dep")try{e.focus({preventScroll:true})}catch(_){ERR(_)}
addEventListener("scroll",onScr,true);addEventListener("resize",close)};
document.addEventListener("mousedown",e=>{const t=e.target;if(e.defaultPrevented){if(pop)close();return}const k=kindOf(t);if(k&&e.button==0&&!t.disabled){if(k!="cat"&&k!="dep")e.preventDefault();if(pop&&sel===t){if(k!="cat"&&k!="dep")close()}else{close();open(t)}return}
if(pop&&pop.contains(t)){e.preventDefault();return}if(pop)close()},true);
document.addEventListener("input",e=>{if(pop&&e.target===sel&&(kind=="cat"||kind=="dep")&&e.isTrusted){flt=sel.value;render();place()}});
document.addEventListener("focusout",e=>{if(pop&&e.target===sel&&(kind=="cat"||kind=="dep")&&!(e.relatedTarget&&pop.contains(e.relatedTarget)))setTimeout(()=>{if(pop&&document.activeElement!==sel)close()},0)});
document.addEventListener("keydown",e=>{const t=e.target;if(e.defaultPrevented){if(pop)close();return}const nt=k=>!!k&&k!="cat"&&k!="dep";
if(!pop&&(kindOf(t)=="cat"||kindOf(t)=="dep")&&(e.key=="ArrowDown"||e.key=="ArrowUp")){e.preventDefault();open(t);return}
if(!pop&&nt(kindOf(t))&&!t.disabled&&(e.key==" "||e.key=="F4"||(e.altKey&&(e.key=="ArrowDown"||e.key=="ArrowUp")))){e.preventDefault();e.stopPropagation();open(t);return}
if(!pop)return;if(e.key=="Escape"){e.stopPropagation();e.preventDefault();const s_=sel;close();if(s_)s_.focus();return}
if(nt(kind)){const its=[...pop.querySelectorAll(kind==="stent"?".aci:not(.dis),.ace":".aci:not(.dis)")];let i=its.findIndex(x=>x.classList.contains("hl"));if(i<0)i=its.findIndex(x=>x.classList.contains("on"));
if(e.key=="ArrowDown"||e.key=="ArrowUp"||((kind==="acc"||kind==="access"||kind==="stent")&&["Home","End"].includes(e.key))){e.preventDefault();e.stopPropagation();if(!its.length)return;its.forEach(x=>x.classList.remove("hl"));i=e.key==="Home"?0:e.key==="End"?its.length-1:e.key=="ArrowDown"?Math.min(its.length-1,i+1):Math.max(0,i<0?0:i-1);its[i].classList.add("hl");its[i].scrollIntoView({block:"nearest"});return}
if(e.key=="Enter"||e.key==" "){e.preventDefault();e.stopPropagation();if(i>=0){if(its[i].classList.contains("ace"))editFromPicker();else pick(its[i].dataset.v)}else close();return}
if(e.key=="Tab"){close();return}
if(e.key.length==1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopPropagation();const L=e.key.toLowerCase(),n=its.length,st=i<0?0:i+1;for(let q=0;q<n;q++){const it=its[(st+q)%n];if(it.textContent.replace("⋮⋮","").trim().toLowerCase().startsWith(L)){its.forEach(x=>x.classList.remove("hl"));it.classList.add("hl");it.scrollIntoView({block:"nearest"});return}}return}}
if((kind=="cat"||kind=="dep")&&t===sel&&(e.key=="ArrowDown"||e.key=="ArrowUp"||e.key=="Enter")){const its=[...pop.querySelectorAll(".aci")];if(!its.length)return;let i=its.findIndex(x=>x.classList.contains("hl"));
if(e.key=="Enter"){if(i>=0){e.preventDefault();e.stopPropagation();pick(its[i].dataset.v)}else close();return}
e.preventDefault();its.forEach(x=>x.classList.remove("hl"));i=e.key=="ArrowDown"?Math.min(its.length-1,i+1):Math.max(0,i<0?0:i-1);its[i].classList.add("hl");its[i].scrollIntoView({block:"nearest"});return}
if((kind=="cat"||kind=="dep")&&e.key=="Tab")close()},true);
document.addEventListener("pointerdown",e=>{if(!pop||e.button!=0)return;const c=e.target.closest&&e.target.closest.bind(e.target);if(!c)return;const it=c("#accpop .aci");
if(it){e.preventDefault();D={it,y:e.clientY,mv:0};try{it.setPointerCapture(e.pointerId)}catch(_){ERR(_)}}
else if(c("#accpop .acr")){e.preventDefault();if(kind=="bt"){delete LS._bt;persist();BTSYNC()}else{delete LS._acc;persist();ACCSYNC()}render()}
else if(c("#accpop .ace")){e.preventDefault();editFromPicker()}});
document.addEventListener("pointermove",e=>{if(!D||!pop)return;if(!D.mv){if(Math.abs(e.clientY-D.y)<4||pop.classList.contains("nodr"))return;D.mv=1;Object.assign(D,SD.start([...pop.querySelectorAll(".aci")],D.it,D.y));D.it.classList.add("drg");pop.classList.add("drgg")}SD.move(D,e.clientY)});
const fin=d=>{d.it.classList.remove("drg");pop.classList.remove("drgg");if(SD.end(d))save()};
document.addEventListener("pointerup",()=>{if(!D||!pop)return;const d=D;D=null;if(d.mv)fin(d);else pick(d.it.dataset.v)});
document.addEventListener("pointercancel",()=>{if(D&&pop&&D.mv)fin(D);D=null});
})();
on_("ordrst","click",()=>{if(locked())return;applyOrd(DEF);delete LS._ord;persist();fresh();sync()});
const msg=(t,ok)=>{const m=$("#cfgmsg");m.textContent=t;m.style.color=ok?"var(--ok)":"var(--hi)";clearTimeout(m._t);m._t=setTimeout(()=>m.textContent="",4000)};
on_("cfgsave","click",async()=>{const d=new Date(),p=n=>String(n).padStart(2,"0"),filename=`kag-nastroyki-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}.json`,data0={app:"kag-generator",v:1,saved:d.toISOString(),lists:LS};let data;try{data0.ownTemplates=OwnTemplates.read();data=JSON.stringify(data0,null,2)}catch(e){msg(e.message,0);return}
const c=window.claude;if(!data0.ownTemplates.items.length&&c&&c.use){const dl=await c.use("downloads");if(dl){try{await dl.save({filename,data});msg("сохранено ✓",1)}catch(err){if(err&&err.code!="declined")msg("не удалось сохранить файл",0)}return}}
try{const u=URL.createObjectURL(new Blob([data],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);msg("файл сохранён в загрузки ✓",1)}catch(_){msg("не удалось сохранить файл",0)}});
on_("cfgload","click",()=>{const f=$("#cfgfile");f.value="";f.click()});
on_("cfgfile","change",e=>{e.stopPropagation();const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{let o;try{o=JSON.parse(r.result)}catch(_){ERR(_)}
if(!o||o.app!="kag-generator"||!o.lists||typeof o.lists!="object"){msg("это не файл настроек генератора",0);return}
const sa=x=>Array.isArray(x)?x.filter(y=>typeof y=="string"&&y.trim()).map(y=>y.trim()).slice(0,100):undefined,L=o.lists,N={},got=[];const NM_={cat:"катетеры",stent:"стенты",dep:"отделения",_tips:"подсказки",_ord:"порядок артерий",_em:"меню событий",_bt:"порядок техник бифуркации"};
["cat","stent","dep","_tips","_ord","_em","_bt"].forEach(k=>{const v=sa(L[k]);if(v&&v.length){N[k]=v;got.push(NM_[k])}});
if(Array.isArray(L._acc)&&L._acc.every(x=>Number.isInteger(x)&&x>=0&&x<100)){N._acc=L._acc.slice(0,100);got.push("доступ по умолчанию")}
if(L._bh&&typeof L._bh=="object"){const b={};for(const k in L._bh)if(/^[sk]\|(r|b|f|fa)$/.test(k)&&/^\d{1,3}$/.test(String(L._bh[k])))b[k]=String(L._bh[k]);if(Object.keys(b).length){N._bh=b;got.push("часы повязки")}}
{const c=L._cons;if(c&&typeof c=="object"&&Array.isArray(c.r)&&c.op&&typeof c.op=="object"&&c.r.every(x=>x&&typeof x=="object"&&typeof x.id=="string"&&typeof x.n=="string")){try{N._cons=JSON.parse(JSON.stringify(c));got.push("консилиум"+(c.r.some(x=>Array.isArray(x.f)&&x.f.length)||(c.op&&c.op.f)?" с ФИО":""))}catch(_){ERR(_)}}}
if(L._consF)N._consF=1;["_depP","_depO"].forEach(k=>{if(typeof L[k]=="string"&&L[k].trim())N[k]=L[k].trim().slice(0,200)});if(L.fnl)N.fnl=true;if(L.pz&&typeof L.pz=="object"){const z={},an={};if(L.pz.an&&typeof L.pz.an=="object")for(const f in ANV){const v=L.pz.an[f];if(Number.isInteger(v)&&v>0&&v<ANV[f].length)an[f]=v}if(Object.keys(an).length)z.an=an;if(L.pz.cz===0)z.cz=0;if(L.pz.intro===0)z.intro=0;const rec=recSettings(L.pz.recs);if(Object.keys(rec).length)z.recs=rec;if(Object.keys(z).length){N.pz=z;got.push("персонализация")}}if(L.evtx===0||L.evtx===1)N.evtx=L.evtx;if(L._sc)N._sc=1;
if(Object.prototype.hasOwnProperty.call(o,"ownTemplates")){try{const merged=OwnTemplates.importFile(o.ownTemplates);if(merged===null)return;got.push(merged)}catch(e){msg(e.message,0);return}}
LS=N;persist();ANSET(LS.pz&&LS.pz.an||{});relist();if(window.TIPSYNC)TIPSYNC();if(window.ACCDEF)try{ACCDEF()}catch(_){ERR(_)}if(window.BTSYNC)try{BTSYNC()}catch(_){ERR(_)}try{if(window.CNSOK)CONSR();defCol()}catch(_){ERR(_)}try{depDef()}catch(_){ERR(_)}const lk=locked();if(!lk){applyOrd(LS._ord||DEF);fresh()}sync();upd(1);msg("загружено ✓"+(got.length?": "+got.join(", "):"")+(lk&&LS._ord?" (порядок артерий применится при пустом бланке)":""),1)};r.readAsText(f)});
})()