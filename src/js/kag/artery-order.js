(()=>{const DEF=A.map(a=>a.k),arts=$("#arts");
const KID={dv2:"dv",dv3:"dv",vtk2:"vtk",vtk3:"vtk",zbv2:"zbv",zbv3:"zbv"},fam=k=>k=="dv"?["dv","dv2","dv3"]:k=="vtk"?["vtk","vtk2","vtk3"]:k=="zbv"?["zbv","zbv2","zbv3"]:[k],fgrp=k=>fam(k).flatMap(grp);
const grp=k=>[$(`#arts .row[data-k=${k}]:not(.grow)`),$(`#arts .srow[data-k=${k}]`),$(`#arts .grow[data-k=g_${k}]`),$(`#arts .srow[data-k=g_${k}]`)].filter(Boolean);
const cur=()=>$$("#arts .row:not(.grow)").map(r=>r.dataset.k);
const locked=()=>$$("#arts .row .h input[type=checkbox]").some(x=>x.checked)||$$("#arts .row .sg .v,#arts .row .va").some(x=>x.value.trim()!=="")||$$(".ent,.bifb").length>0;
function persist(){try{localStorage.setItem("kagL",JSON.stringify(LS))}catch(_){ERR(_)}if(DBL)DBL.set({L:JSON.stringify(LS)}).catch(()=>{})}window.PERSIST=persist;
function fresh(){HIST.length=0;snap()}window.FRESH=fresh;
function applyOrd(o){const hs=$$("#arts>.sysh");["L","R"].forEach((sy,i)=>{let ref=hs[i];if(!ref)return;const ks=(o||[]).filter(k=>DEF.includes(k)&&!KID[k]&&ag(k).sys==sy);DEF.forEach(k=>{if(ag(k).sys==sy&&!KID[k]&&!ks.includes(k))ks.push(k)});ks.forEach(k=>fgrp(k).forEach(el=>{ref.after(el);ref=el}))})}
const isDef=()=>cur().join()==DEF.join();
function sync(){if(window.TIPSYNC)TIPSYNC();$$(".btn.cpd[data-c]").forEach(b=>{const x=$("#"+b.dataset.c);if(!x||x.value!==b._cv){b.classList.remove("cpd");b.textContent=b.dataset.o||"Копировать"}});const lk=locked();/* 4.19: строки артерий больше не перетаскиваются (интерфейс «прыгал» от значка ⠿ при наведении); сохранённый ранее порядок применяется, «порядок артерий по умолчанию» его сбрасывает */document.body.classList.remove("ordok");$("#ordrst").hidden=isDef()||lk;$$("#arts .row:not(.grow)>.h>b").forEach(b=>{if(b.title)b.title=""})}
window.ORDSYNC=()=>{if(!locked()&&Array.isArray(LS._ord)){applyOrd(LS._ord);fresh()}sync()};
if(Array.isArray(LS._ord)){applyOrd(LS._ord);fresh()}sync();
const INIT={dom:$("main").cloneNode(true),vals:flds().map(e=>e.type=="checkbox"?e.checked:e.value)};setTimeout(()=>{window.HLON=1},800);
window.RESET=()=>{PRESSURES.finish();window._hadSt=0;UNDOING=1;window.EVL=[];window.EVBY={};try{$("main").replaceChildren(...INIT.dom.cloneNode(true).childNodes);flds().forEach((e,i)=>{if(e.type=="checkbox")e.checked=!!INIT.vals[i];else e.value=INIT.vals[i]});SEQ=0;for(const k in SYNS)delete SYNS[k];SYNSIG="";for(const k in BH)delete BH[k];relist();ACCDEF();applyOrd(Array.isArray(LS._ord)?LS._ord:DEF);upd(1)}finally{UNDOING=0}fresh();sync();if(window.RENDERUPDATEBANNER)RENDERUPDATEBANNER();if(window.CNTPAINT)CNTPAINT();try{window.scrollTo(0,0)}catch(_){ERR(_)}};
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
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#arts .row .sti");if(!b)return;e.preventDefault();e.stopPropagation();b.closest(".row").classList.toggle("stopen")});document.addEventListener("mouseover",e=>{const t=e.target;$$("#arts .row.stopen").forEach(r=>{const ae=document.activeElement;if(!r.contains(t)&&!(ae&&r.contains(ae)&&ae.matches("input"))&&!r.querySelector(".pd.on"))r.classList.remove("stopen")})});
document.addEventListener("click",e=>{
 const b=e.target.closest(".pre2a,.pre2x");
 if(!b)return;
 const g=b.closest(".g-pre"),show=b.classList.contains("pre2a");
 $(".pre2on",g).checked=show;
 if(show)$(".eb2",g).focus();
 else{$(".eb2",g).value="";$(".pre2a",g).focus()}
 upd();
});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".pb2a,.pb2x");if(!b)return;const g=b.closest(".g-post"),c=g&&g.querySelector(".pb2on");if(!c)return;e.preventDefault();c.checked=b.classList.contains("pb2a");if(c.checked){const i=g.querySelector(".edb2");if(i)setTimeout(()=>i.focus(),0)}upd()});
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-dlbat]");if(!a)return;e.preventDefault();if(a.dataset.busy)return;a.dataset.busy=1;
const GHR="https://raw.githubusercontent.com/djdzde/kag-protocol/main/",GHJ="https://cdn.jsdelivr.net/gh/djdzde/kag-protocol@main/",GHP="https://github.com/djdzde/kag-protocol/blob/main/";const GU="https://script.google.com/macros/s/AKfycbwFSkWdL2leEPQLkhmvBzV3FHJenHr20QwMn8E514GBBChEfTJrkJeBWjxWGGSNW32tSQ/exec",K=a.dataset.dlbat,F={bat:["open.bat","Открыть КАГ.bat"],lnk:["shortcut.bat","Создать ярлык КАГ.bat"],ico:["kag.ico","КАГ.ico"]}[K]||["open.bat","Открыть КАГ.bat"],st=a.closest("li").querySelector(".dlbs"),say=h=>{if(st)st.innerHTML=" "+h};say("— загрузка…");
const fb=u=>fetch(u,{credentials:"omit",cache:"no-store"}).then(r=>r.ok?(K=="ico"?r.arrayBuffer():r.text()):Promise.reject(new Error("код "+r.status))).then(t=>{if(K=="ico"){const y=new Uint8Array(t);if(!(y.length>6&&y[0]==0&&y[1]==0&&y[2]==1&&y[3]==0))throw new Error("не значок");return t}if(!/^@?echo|^rem|chcp/im.test(String(t).slice(0,400)))throw new Error(String(t).slice(0,100).replace(/\s+/g," ")||"пустой ответ");return t});let q=fb(GHR+F[0]).catch(()=>fb(GHJ+F[0]));if(K=="bat")q=q.catch(()=>fb(GU+"?a=bat&t="+Date.now()));q.then(t=>{
const u=URL.createObjectURL(new Blob([K=="ico"?t:String(t).replace(/\r?\n/g,"\r\n")],{type:"application/octet-stream"})),x=document.createElement("a");x.href=u;x.download=F[1];document.body.append(x);x.click();x.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);say(K=="ico"?"— сохранён в «Загрузки».":"— сохранён в «Загрузки». Не открывается — «Свойства» → «Разблокировать».")})
.catch(err=>{say(`— не удалось (${String(err&&err.message||"нет доступа").replace(/^Failed to fetch$|^NetworkError.*/,"нет связи").replace(/</g,"&lt;")}). <a href="${GHP}${F[0]}" target="_blank" rel="noopener">открыть на GitHub</a> (кнопка «Download raw file»${K=="bat"?"":`, сохраните как «${F[1]}»`})${K=="bat"?` или <a href="${GU}?a=bat&dl=1&t=${Date.now()}" target="_blank" rel="noopener">через Google</a>`:""}`)}).finally(()=>{delete a.dataset.busy})});

/* бифуркация: окно выбора, автодобавление стента боковой ветви, переходы */
(()=>{const mainK=b=>{const m=$(".bm",b).value;return TRM(m)?TB(m):m};
const sideEnts=b=>{const sd=$(".bs2",b).value;return $$(`.srow[data-k="${sd}"] .ent:not(.bap)`).filter(e=>$(".ebf",e).checked&&bfOfE(e)===b)};
const addIn=(b,k,loc)=>{const sr=$(`.srow[data-k="${k}"]`);if(!sr)return null;$("#stent").checked=true;addSt(sr,loc||"0");const e=$$(".ent",sr).pop();if(e){e.dataset.bfx=b.dataset.seq;e.dataset.bfauto=1;$(".ebf",e).checked=true}return e};
window.BFENS=b=>{if(!b||!b.isConnected||$(".bt",b).value=="prov")return null;if($(".bprv",b)&&$(".bprv",b).checked)return null;bifFill(b);const bm=$(".bm",b).value;if(PTY(bm)){const k=TB(bm),sr=$(`.srow[data-k="${k}"]`);if(!sr)return null;const mem=$$(".ent:not(.bap)",sr).filter(e=>$(".ebf",e).checked&&bfOfE(e)===b);if(mem.length>=2)return null;const mx=Math.max(0,...mem.map(e=>{const q=entKey(e);return q=="o"?0:q[0]=="b"?+q[1]+1:+q||0}));{const n=addIn(b,k,String(Math.min(2,mx+1)));if(n)n.dataset.bfside=1;return n}}if(sideEnts(b).length)return null;{const n=addIn(b,$(".bs2",b).value);if(n)n.dataset.bfside=1;return n}};
const dropEmpty=b=>{$$(".srow .ent[data-bfauto]").filter(e=>bfOfE(e)===b||!$(".ebf",e).checked).forEach(e=>{const v=c=>(($(c,e)||{}).value||"").trim();if(!v(".ez")&&!v(".edb"))e.remove()})};
/* 4.22: смена основной/боковой ветви — стенты бифуркации, оказавшиеся вне её ветвей: пустой автоматический убирается (BFENS добавит новый), заполненный переносится в новую боковую с параметрами */
const BFCP=["wireSupport","pre2on","eb","eq","bapz","eb2","eq2","en","ez","epp","nc","edb","edp","pb2on","nc2","edb2","edp2"];
const bfMembers=b=>$$(".srow .ent:not(.bap)").filter(e=>$(".ebf",e).checked&&bfOfE(e)===b);
window.BFREL=b=>{if(!b||!b.isConnected)return[];const bm=$(".bm",b).value,bs=$(".bs2",b).value,ok=new Set([mainK(b),bs]);const moved=[];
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
const b=a.closest(".bifb");if(!b)return;const e=addIn(b,a.dataset.bfadd=="s"?$(".bs2",b).value:mainK(b));upd();if(e){go(e);const f=$(".ez",e);if(f)setTimeout(()=>{f.focus();f.select()},350)}},true);
let CH=null;const close=(keep)=>{const m=$("#bfch");if(m)m.remove();const b=CH;CH=null;if(!b)return;if(!keep){b.remove();(b._pre||[]).forEach(([x,c])=>x.checked=c);upd();return}const e=BFENS(b);upd();if(e){e.classList.remove("hl2");void e.offsetWidth;e.classList.add("hl2")}};
const cfgOf=b=>{const k=b.dataset.src,bm=$(".bm",b).value,bs=$(".bs2",b).value;if(k=="tr")return{side:"",inv:bm=="tr-ov"};if(k=="pka")return{side:"",inv:bm=="pka-zbv"};return PTY(bm)?{side:TRK(bm),inv:true}:{side:bs,inv:false}};
const setCfg=(b,side,inv)=>{const k=b.dataset.src,bm=$(".bm",b),bs=$(".bs2",b),has=(sel,v)=>[...sel.options].some(o=>o.value==v);
if(k=="tr"){bm.value=inv?"tr-ov":"tr-pm";bs.value=inv?"pm":"ov"}else if(k=="pka"){bm.value=inv?"pka-zbv":"pka-zmzhv";bs.value=inv?"zmzhv":"zbv"}
else if(inv&&has(bm,k+"-"+side)){bm.value=k+"-"+side;bs.value=k}else{bm.value=k;bs.value=side}upd()};
const labs=(b,side,inv)=>{const k=b.dataset.src,m=k=="tr"?(inv?"tr-ov":"tr-pm"):k=="pka"?(inv?"pka-zbv":"pka-zmzhv"):inv?k+"-"+side:k,sd=k=="tr"?(inv?"pm":"ov"):k=="pka"?(inv?"zmzhv":"zbv"):inv?k:side;return[TRM(m)?TNM(m):ag(m).n,ag(sd).n]};
let FT=null;
const render=()=>{const b=CH;if(!b||!b.isConnected){close(false);return}const k=b.dataset.src,bt=$(".bt",b),bm=$(".bm",b),c=cfgOf(b);
const sides=(k=="tr"||k=="pka")?[]:[...$(".bs2",b).options].filter(o=>!o.hidden&&o.value!==k).map(o=>o.value);const nx=({pm:["dv2","dv3"],ov:["vtk2","vtk3"]}[k]||[]).find(q=>row(q)&&row(q).classList.contains("hid")&&!sides.includes(q));
const invOK=k=="tr"||k=="pka"||[...bm.options].some(o=>o.value==k+"-"+c.side&&!o.hidden);
const cur=bt.value,techs=[...bt.options].filter(o=>!o.hidden);if(!techs.some(o=>o.value==FT))FT="prov";
const cards=techs.map(o=>{bt.value=o.value;const sv=(BIFS(bt)||"").split("<div>")[0];return`<button type="button" class="bfc${o.value==FT?" on":""}" data-bfch-t="${o.value}"><span class="bfv">${sv}</span><b>${cap(o.text)}</b><i>${o.value=="prov"?"1 стент":"2 стента"}</i></button>`}).join("");bt.value=cur;
const L=labs(b,c.side,false),Rr=labs(b,c.side,true),sd_=(l,on,inv)=>`<button type="button" class="bfs${on?" on":""}" data-bfch-i="${inv?1:0}"><span>осн.</span><b>${l[0]}</b><span>бок.</span><b>${l[1]}</b></button>`;
const nm=k=="tr"?"ствол ЛКА":ag(k).n;let m=$("#bfch");if(!m){m=document.createElement("div");m.id="bfch";document.body.append(m)}
m.innerHTML=`<div class="card" role="dialog" aria-label="Бифуркация"><div class="bfch-h"><b>Бифуркация · ${nm}</b><button type="button" class="sm" data-bfch="x" title="отменить (Esc)">✕</button></div><div class="bfch-l">Ветви</div>${sides.length>1||nx?`<div class="bfch-r">${sides.map(v=>`<button type="button" class="c${v==c.side?" on":""}" data-bfch-s="${v}">${ag(v).n}</button>`).join("")}${nx?`<button type="button" class="c bfpl" data-bfch-add="${nx}" title="добавить ${ag(nx).n} в бланк и выбрать">+ ${ag(nx).n}</button>`:""}</div>`:""}<div class="bfch-t">${sd_(L,!c.inv,false)}${invOK?`<button type="button" class="bfsw${c.inv?" r":""}" data-bfch-i="${c.inv?0:1}" role="switch" aria-checked="${c.inv}" title="прямая / инвертированная бифуркация"></button>${sd_(Rr,c.inv,true)}`:""}</div><div class="bfch-l">Техника</div><div class="bfch-g">${cards}</div><div class="bfch-f"><span class="l">Стрелки — выбор · Enter или пробел — создать · Esc — отмена</span></div></div>`;
const f=$(".bfc.on",m);if(f)f.focus({preventScroll:true})};
window.BFCH=b=>{CH=b;FT="prov";render()};window.BFCHX=()=>{const m=$("#bfch");if(m)m.remove();CH=null};
document.addEventListener("click",ev=>{const m=$("#bfch");if(!m)return;const t=ev.target;if(t===m){close(false);return}const x=t.closest&&t.closest("[data-bfch],[data-bfch-s],[data-bfch-t],[data-bfch-i],[data-bfch-add]");if(!x||!m.contains(x))return;ev.preventDefault();ev.stopPropagation();const b=CH;if(!b)return;
if(x.dataset.bfch=="x"){close(false);return}
if(x.dataset.bfchAdd){const q=x.dataset.bfchAdd,r_=row(q);if(r_&&r_.classList.contains("hid")){r_.classList.remove("hid");upd()}setCfg(b,q,false);render();return}if(x.dataset.bfchS){setCfg(b,x.dataset.bfchS,cfgOf(b).inv);render();return}
if(x.dataset.bfchI!=null){const c=cfgOf(b);setCfg(b,c.side,x.dataset.bfchI=="1");render();return}
if(x.dataset.bfchT){$(".bt",b).value=x.dataset.bfchT;close(true)}},true);
document.addEventListener("keydown",ev=>{const m=$("#bfch");if(!m)return;if(ev.key=="Escape"){ev.preventDefault();close(false);return}
const cs=$$(".bfc",m),i=cs.findIndex(x=>x.classList.contains("on"));if(!cs.length)return;
if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(ev.key)){ev.preventDefault();const top0=cs[0].offsetTop,cols=Math.max(1,cs.filter(x=>x.offsetTop==top0).length);let n=i<0?0:i;n+=ev.key=="ArrowLeft"?-1:ev.key=="ArrowRight"?1:ev.key=="ArrowUp"?-cols:cols;n=Math.max(0,Math.min(cs.length-1,n));cs.forEach((x,j)=>x.classList.toggle("on",j==n));FT=cs[n].dataset.bfchT;cs[n].focus({preventScroll:true});return}
if((ev.key=="Enter"||ev.key==" ")&&(document.activeElement===m||!document.activeElement||!m.contains(document.activeElement)||document.activeElement.classList.contains("bfc"))){ev.preventDefault();const c=cs[i<0?0:i];if(c&&CH){$(".bt",CH).value=c.dataset.bfchT;close(true)}}},true);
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
const rd=el=>{const n=$(".cmnm",el).value.trim(),gi=$(".cmc .cmi",el),gv=gi.value.trim(),fs=$$(".cmfi",el).map(x=>({f:$(".cmfn",x).value.trim(),i:$(".cmfx",x)})).filter(x=>x.f);
return{n,i:gi.dataset.a=="0"&&gv&&gv!==cnPI(n)?gv:"",f:fs.map(x=>x.f),fi:fs.map(x=>{const v=x.i.value.trim();return x.i.dataset.a=="0"&&v&&v!==cnFI(x.f)?v:""})}};
const save=()=>{const old=cnCF(),c={d:$$("#cmdays .cmdy.on").map(b=>+b.dataset.d),t0:$("#cmt0").value||"08:30",t1:$("#cmt1").value||"18:00",hol:$$("#cmhol input").map(x=>x.value.trim()).filter(Boolean),r:[],op:{}},ids=new Set();
$$("#cmls .cmr").forEach(el=>{const x=rd(el);if(!x.n)return;let id=el.dataset.id;if(!id||ids.has(id))id="u"+Date.now().toString(36)+ids.size;ids.add(id);const o=old.r.find(r=>r.id==id),f0=o&&o.f?o.f[o.fs||0]:null,r={id,n:x.n,m:$$(".dd",el).map(b=>b.classList.contains("on")?1:0),f:x.f};if(!$(".cmv",el).classList.contains("on"))r.hf=1;if(x.i)r.i=x.i;if(x.fi.some(Boolean))r.fi=x.fi;const k=f0?x.f.indexOf(f0):-1;if(k>0)r.fs=k;c.r.push(r)});
const xo=rd($("#cmop .cmr"));c.op={n:xo.n||"оперирующий врач по РЭДЛ",f:xo.f[0]||""};if(xo.i)c.op.i=xo.i;if(xo.fi[0])c.op.fi=xo.fi[0];
LS._cons=c;for(const k in cnTMP)delete cnTMP[k];for(const k in cnADD)delete cnADD[k];persist();$("#cmod").hidden=true;delete $("#cl").dataset.t;CONSR();defCol();upd();try{if(window.FRESH)FRESH()}catch(_){ERR(_)}};
const commit=(id,v)=>{v=String(v||"").trim();if(!v)return;const c=cnMAT();if(id=="op")c.op.f=v;else{const r=c.r.find(x=>x.id==id);if(!r)return;r.f=r.f||[];let i=r.f.indexOf(v);if(i<0){r.f.push(v);i=r.f.length-1}r.fs=i}delete cnTMP[id];delete cnADD[id];persist();CONSR();upd()};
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
const kindOf=e=>!e||e.id=="addgs"?"":e.id=="acc"?"acc":e.matches&&e.matches("select[data-ls=stent]")?"stent":e.id=="cat"||e.id=="cat2"?"cat":e.id=="dep"?"dep":e.matches&&e.matches(".bifb select.bt")?"bt":e.tagName=="SELECT"&&!e.multiple&&!(e.size>1)&&!(e.closest&&e.closest("#accpop"))?"gen":"";
const items=()=>kind=="gen"?[...sel.options].filter(o=>!o.hidden&&(!o.disabled||o.title)).map(o=>({v:o.value,t:o.textContent,dis:o.disabled,ti:o.title})):kind=="acc"?ACO().map(i=>({v:String(i),t:AC[i][0]})):kind=="bt"?BTO().filter(v=>{const o=sel&&[...sel.options].find(x=>x.value==v);return!o||!o.hidden}).map(v=>{const o=sel&&[...sel.options].find(x=>x.value==v);/* 4.25: серые техники видны серыми (раньше — обычными, но не выбирались) */return{v,t:BTL[v],dis:!!(o&&o.disabled),ti:o&&o.disabled?o.title:""}}).sort((a,b)=>a.dis-b.dis)/* 4.25: при «ранее уст. стенте» доступные — сверху, серые — ниже (порядок внутри групп — ваш) */:lst(kind).map(x=>({v:x,t:x}));
const HINT={dep:"перетащите, чтобы изменить порядок; зелёная метка — по умолчанию в плановом, красная — при ОКС (задаются в ✎)",bt:"перетащите, чтобы изменить порядок; верхний — по умолчанию для новых бифуркаций",acc:"перетащите, чтобы изменить порядок; верхний — по умолчанию",stent:"перетащите, чтобы изменить порядок; верхний — по умолчанию",cat:"перетащите, чтобы изменить порядок; по умолчанию — первый подходящий (JR/AR — для ПКА)"};
const close=()=>{if(pop){pop.remove();pop=null}D=null;sel=null;kind="";removeEventListener("scroll",onScr,true);removeEventListener("resize",close)},onScr=e=>{if(pop&&!pop.contains(e.target)&&!D){if(!sel||!sel.isConnected||!sel.offsetParent)close();else place()}};
const fire=e=>{e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))};
const pick=v=>{if(sel&&[...sel.options].some(o=>o.value===v&&o.disabled))return;/* 4.24: серый пункт не выбирается */const e=sel,k=kind;close();if(!e)return;e.focus();if(e.value!==v){e.value=v;fire(e)}if(k=="cat"||k=="dep")try{e.select()}catch(_){ERR(_)}};
const save=()=>{const o=[...pop.querySelectorAll(".aci")].map(x=>x.dataset.v);
if(kind=="acc"){const n=o.map(Number),def=n.every((v,i)=>v==i);if(def)delete LS._acc;else LS._acc=n;persist();ACCSYNC();pop.querySelector(".acr").hidden=def}
else if(kind=="bt"){const q=[...o],full=BTO().map(v=>o.includes(v)?q.shift():v),def=full.every((v,i)=>v==BTD[i]);if(def)delete LS._bt;else LS._bt=full;persist();BTSYNC();pop.querySelector(".acr").hidden=def}
else{LS[kind]=o;persist();relist();if(kind=="cat"||kind=="dep"){if(kind=="dep")depDef();upd()}}};
const render=()=>{const v=sel.value,f=(kind=="cat"||kind=="dep")?flt.trim().toLowerCase():"",its=items().filter(x=>!f||x.t.toLowerCase().includes(f)),o=items();
const bdis=kind=="bt"&&o.some(x=>x.dis);pop.classList.toggle("nodr",!!f||kind=="gen"||bdis);pop.classList.toggle("gen",kind=="gen");
pop.innerHTML=(kind=="gen"?"":`<div class="ach">${f?"совпадения со списком":bdis?"при ранее установленном стенте доступны только эти техники":HINT[kind]}</div>`)+its.map((x,ix)=>`<div class="aci${x.v===v?" on":""}${x.dis?" dis":""}${bdis&&x.dis&&!(its[ix-1]||{}).dis?" dsep":""}" data-v="${esc(x.v)}"${x.ti?` title="${esc(x.ti)}"`:""}>${kind=="gen"||bdis?"":'<span class="acg">⋮⋮</span>'}${esc(x.t)}${kind=="dep"?(x.v==depP()?'<i class="dd g"></i>':"")+(x.v==depO()?'<i class="dd r"></i>':""):""}</div>`).join("")+(its.length?"":`<div class="ach">в списке нет — будет вписано как есть</div>`)+
(kind=="gen"?"":kind=="acc"||kind=="bt"?`<button class="sm acr" tabindex="-1"${(kind=="acc"?o.every((x,i)=>x.v==i):BTO().every((v,i)=>v==BTD[i]))?" hidden":""}>порядок по умолчанию</button>`:`<button class="sm ace" tabindex="-1">✎ изменить список</button>`);
if((kind=="cat"||kind=="dep")&&!its.length&&!f)pop.hidden=true;else pop.hidden=false};
const place=()=>{const r=sel.getBoundingClientRect(),zh=sel.closest("main>*"),z=zh?(parseFloat(getComputedStyle(zh).zoom)||1):1;pop.style.zoom=z;pop.style.minWidth=Math.max(r.width/z,kind=="acc"?300:kind=="gen"?0:200)+"px";pop.style.maxHeight=Math.max(innerHeight*.34,220)/z+"px";
const pr=pop.getBoundingClientRect(),w=pr.width,h=pr.height;pop.style.left=Math.max(4,Math.min(r.left,innerWidth-w-8))/z+"px";pop.style.top=(r.bottom+4+h>innerHeight&&r.top-4-h>0?r.top-4-h:r.bottom+4)/z+"px";const on_=pop.querySelector(".aci.on");if(on_&&pop.scrollHeight>pop.clientHeight)on_.scrollIntoView({block:"nearest"})};
const open=e=>{if(kindOf(e)=="acc")ACCSYNC();sel=e;kind=kindOf(e);flt="";pop=document.createElement("div");pop.id="accpop";document.body.append(pop);render();place();if(kind!="cat"&&kind!="dep")try{e.focus({preventScroll:true})}catch(_){ERR(_)}
addEventListener("scroll",onScr,true);addEventListener("resize",close)};
document.addEventListener("mousedown",e=>{const t=e.target,k=kindOf(t);if(k&&e.button==0&&!t.disabled){if(k!="cat"&&k!="dep")e.preventDefault();if(pop&&sel===t){if(k!="cat"&&k!="dep")close()}else{close();open(t)}return}
if(pop&&pop.contains(t)){e.preventDefault();return}if(pop)close()},true);
document.addEventListener("input",e=>{if(pop&&e.target===sel&&(kind=="cat"||kind=="dep")&&e.isTrusted){flt=sel.value;render();place()}});
document.addEventListener("focusout",e=>{if(pop&&e.target===sel&&(kind=="cat"||kind=="dep")&&!(e.relatedTarget&&pop.contains(e.relatedTarget)))setTimeout(()=>{if(pop&&document.activeElement!==sel)close()},0)});
document.addEventListener("keydown",e=>{const t=e.target,nt=k=>!!k&&k!="cat"&&k!="dep";
if(!pop&&(kindOf(t)=="cat"||kindOf(t)=="dep")&&(e.key=="ArrowDown"||e.key=="ArrowUp")){e.preventDefault();open(t);return}
if(!pop&&nt(kindOf(t))&&!t.disabled&&(e.key==" "||e.key=="F4"||(e.altKey&&(e.key=="ArrowDown"||e.key=="ArrowUp")))){e.preventDefault();e.stopPropagation();open(t);return}
if(!pop)return;if(e.key=="Escape"){e.stopPropagation();e.preventDefault();const s_=sel;close();if(s_)s_.focus();return}
if(nt(kind)){const its=[...pop.querySelectorAll(".aci")];let i=its.findIndex(x=>x.classList.contains("hl"));if(i<0)i=its.findIndex(x=>x.classList.contains("on"));
if(e.key=="ArrowDown"||e.key=="ArrowUp"){e.preventDefault();e.stopPropagation();if(!its.length)return;its.forEach(x=>x.classList.remove("hl"));i=e.key=="ArrowDown"?Math.min(its.length-1,i+1):Math.max(0,i<0?0:i-1);its[i].classList.add("hl");its[i].scrollIntoView({block:"nearest"});return}
if(e.key=="Enter"||e.key==" "){e.preventDefault();e.stopPropagation();if(i>=0)pick(its[i].dataset.v);else close();return}
if(e.key=="Tab"){close();return}
if(e.key.length==1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopPropagation();const L=e.key.toLowerCase(),n=its.length,st=i<0?0:i+1;for(let q=0;q<n;q++){const it=its[(st+q)%n];if(it.textContent.replace("⋮⋮","").trim().toLowerCase().startsWith(L)){its.forEach(x=>x.classList.remove("hl"));it.classList.add("hl");it.scrollIntoView({block:"nearest"});return}}return}}
if((kind=="cat"||kind=="dep")&&t===sel&&(e.key=="ArrowDown"||e.key=="ArrowUp"||e.key=="Enter")){const its=[...pop.querySelectorAll(".aci")];if(!its.length)return;let i=its.findIndex(x=>x.classList.contains("hl"));
if(e.key=="Enter"){if(i>=0){e.preventDefault();e.stopPropagation();pick(its[i].dataset.v)}else close();return}
e.preventDefault();its.forEach(x=>x.classList.remove("hl"));i=e.key=="ArrowDown"?Math.min(its.length-1,i+1):Math.max(0,i<0?0:i-1);its[i].classList.add("hl");its[i].scrollIntoView({block:"nearest"});return}
if((kind=="cat"||kind=="dep")&&e.key=="Tab")close()},true);
document.addEventListener("pointerdown",e=>{if(!pop||e.button!=0)return;const c=e.target.closest&&e.target.closest.bind(e.target);if(!c)return;const it=c("#accpop .aci");
if(it){e.preventDefault();D={it,y:e.clientY,mv:0};try{it.setPointerCapture(e.pointerId)}catch(_){ERR(_)}}
else if(c("#accpop .acr")){e.preventDefault();if(kind=="bt"){delete LS._bt;persist();BTSYNC()}else{delete LS._acc;persist();ACCSYNC()}render()}
else if(c("#accpop .ace")){e.preventDefault();const k=kind;close();const b=document.querySelector(`[data-ed="${k}"]`);if(b)b.click()}});
document.addEventListener("pointermove",e=>{if(!D||!pop)return;if(!D.mv){if(Math.abs(e.clientY-D.y)<4||pop.classList.contains("nodr"))return;D.mv=1;Object.assign(D,SD.start([...pop.querySelectorAll(".aci")],D.it,D.y));D.it.classList.add("drg");pop.classList.add("drgg")}SD.move(D,e.clientY)});
const fin=d=>{d.it.classList.remove("drg");pop.classList.remove("drgg");if(SD.end(d))save()};
document.addEventListener("pointerup",()=>{if(!D||!pop)return;const d=D;D=null;if(d.mv)fin(d);else pick(d.it.dataset.v)});
document.addEventListener("pointercancel",()=>{if(D&&pop&&D.mv)fin(D);D=null});
})();
on_("ordrst","click",()=>{if(locked())return;applyOrd(DEF);delete LS._ord;persist();fresh();sync()});
const msg=(t,ok)=>{const m=$("#cfgmsg");m.textContent=t;m.style.color=ok?"var(--ok)":"var(--hi)";clearTimeout(m._t);m._t=setTimeout(()=>m.textContent="",4000)};
on_("cfgsave","click",async()=>{const d=new Date(),p=n=>String(n).padStart(2,"0"),filename=`kag-nastroyki-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}.json`,data=JSON.stringify({app:"kag-generator",v:1,saved:d.toISOString(),lists:LS},null,2);
const c=window.claude;if(c&&c.use){const dl=await c.use("downloads");if(dl){try{await dl.save({filename,data});msg("сохранено ✓",1)}catch(err){if(err&&err.code!="declined")msg("не удалось сохранить файл",0)}return}}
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
LS=N;persist();ANSET(LS.pz&&LS.pz.an||{});relist();if(window.TIPSYNC)TIPSYNC();if(window.ACCDEF)try{ACCDEF()}catch(_){ERR(_)}if(window.BTSYNC)try{BTSYNC()}catch(_){ERR(_)}try{if(window.CNSOK)CONSR();defCol()}catch(_){ERR(_)}try{depDef()}catch(_){ERR(_)}const lk=locked();if(!lk){applyOrd(LS._ord||DEF);fresh()}sync();upd(1);msg("загружено ✓"+(got.length?": "+got.join(", "):"")+(lk&&LS._ord?" (порядок артерий применится при пустом бланке)":""),1)};r.readAsText(f)});
})()