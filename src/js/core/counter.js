
/* счётчик открытий: сигнал уходит через 5 с после открытия; Esc в эти 5 с — не учитывать */
(()=>{const CNT_URL="https://script.google.com/macros/s/AKfycbwFSkWdL2leEPQLkhmvBzV3FHJenHr20QwMn8E514GBBChEfTJrkJeBWjxWGGSNW32tSQ/exec";
const K_ID="kagCntId",K_OFF="kagCntOff",ls={g:k=>{try{return localStorage.getItem(k)}catch(_){return null}},s:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(_){ERR(_)}}};
const G_=id=>document.getElementById(id)||{};let unl=false;
const hs=t=>{let h=2166136261;for(const c of t){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h.toString(36)};
const paint=()=>{const off=ls.g(K_OFF)=="1",show=off||unl,btn=G_("cntoff"),pw=G_("cntpw");btn.hidden=!show;pw.hidden=unl;G_("etrun").hidden=!unl;if(btn.classList){btn.classList.toggle("on",off);btn.textContent=off?"✓":"";btn.setAttribute("aria-label","не считать открытия здесь");btn.setAttribute("aria-pressed",String(off))}};paint();window.CNTPAINT=paint;
document.addEventListener("input",e=>{const pw=e.target;if(pw.id=="cntpw"&&hs(pw.value.trim())=="1bowf04"){unl=true;pw.value="";paint()}});
document.addEventListener("click",e=>{if(e.target.id!="cntoff")return;ls.s(K_OFF,ls.g(K_OFF)=="1"?null:"1");if(ls.g(K_OFF)!="1")unl=false;paint()});
const toast=t=>{let e=document.getElementById("cnttoast");if(!e){e=document.createElement("div");e.id="cnttoast";document.body.append(e)}e.textContent=t;e.classList.add("on");setTimeout(()=>e.classList.remove("on"),1800)};
if(!CNT_URL||location.protocol!=="file:"||ls.g(K_OFF)=="1")return;
let id=ls.g(K_ID);if(!id){id=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)).slice(0,36);ls.s(K_ID,id)}
const ver=((document.getElementById("ver")||{}).textContent||"").replace(/[^\d.]/g,"");
setTimeout(()=>{try{fetch(CNT_URL,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:JSON.stringify({v:ver,id})}).catch(()=>{})}catch(_){ERR(_)}},5000);
/* статистика по категориям: одна сессия = от «Сброс» до «Сброс». При «Копировать» отправляется, только если появились новые категории (досылаются в ту же строку). Отправляются только названия категорий. */
const NK=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);let sent=new Set(),sk=NK(),cop=0;
/* 4.27: итог сессии — артерии, число стентов, бифуркации — отправляется один раз, по итоговому состоянию: на «Сброс» или при закрытии окна, если в сессии нажимали «Копировать» */
const FIN=()=>{if(!cop||ls.g(K_OFF)=="1"||!window.STATF)return;cop=0;let c=[];try{c=STATF()}catch(_){return}c=c.filter(x=>!sent.has(x));if(!c.length)return;c.forEach(x=>sent.add(x));try{fetch(CNT_URL,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:JSON.stringify({t:"s",v:ver,id,s:sk,c:[...sent]})}).catch(()=>{})}catch(_){ERR(_)}};
addEventListener("pagehide",FIN);
const r0=window.RESET;if(r0)window.RESET=(...a)=>{FIN();const x=r0(...a);sent=new Set();sk=NK();cop=0;return x};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".btn[data-c]");if(!b||ls.g(K_OFF)=="1"||!window.STATC)return;cop=1;let c=[];try{c=STATC()}catch(_){return}if(c.every(x=>sent.has(x)))return;c.forEach(x=>sent.add(x));try{fetch(CNT_URL,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:JSON.stringify({t:"s",v:ver,id,s:sk,c:[...sent]})}).catch(()=>{})}catch(_){ERR(_)}},true)})();
