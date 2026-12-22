
/* счётчик открытий: сигнал уходит через 5 с после открытия; Esc в эти 5 с — не учитывать */
(()=>{const CNT_URL="https://script.google.com/macros/s/AKfycbwFSkWdL2leEPQLkhmvBzV3FHJenHr20QwMn8E514GBBChEfTJrkJeBWjxWGGSNW32tSQ/exec";
const K_ID="kagCntId",K_OFF="kagCntAdminOff",ls={g:k=>{try{return localStorage.getItem(k)}catch(_){return null}},s:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(_){ERR(_)}}};
const G_=id=>document.getElementById(id)||{};let unl=false;
const PERSONAL_URL="https://script.google.com/macros/s/AKfycbzD2YuP76zvdhZ5-Kr69b2B5GoKVfdG0pDT9NBJNlTaCilNndhV8OEDLmpzDV8BcMyM1Q/exec";
let personalPassword="";
const hs=t=>{let h=2166136261;for(const c of t){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h.toString(36)};
// The common counter is enabled by default, even with an old legacy flag.
// This is an offline UI access gate, not server-side authentication.
const paint=()=>{const off=ls.g(K_OFF)==="1",active=unl&&!!personalPassword,btn=G_("cntoff"),pw=G_("cntpw"),admin=G_("cntadmin");btn.hidden=!active;admin.hidden=!active;pw.hidden=active;G_("etrun").hidden=!active;
if(btn.classList){btn.classList.toggle("on",active);btn.textContent="✓ Личная статистика";btn.title="Личная статистика активна: нажмите, чтобы выйти в общий режим";btn.setAttribute("aria-label","Личная статистика");btn.setAttribute("aria-pressed",String(active))}
if(admin.classList){admin.textContent="Общая статистика: "+(off?"выкл":"вкл");admin.setAttribute("aria-pressed",String(!off));admin.title=off?"Включить общую статистику":"Выключить общую статистику"}};paint();window.CNTPAINT=paint;
document.addEventListener("input",e=>{const pw=e.target;if(pw.id=="cntpw"&&hs(pw.value.trim())=="1bowf04"){unl=true;personalPassword=pw.value.trim();pw.value="";paint()}});
document.addEventListener("click",e=>{if(!unl||!personalPassword)return;
 if(e.target.id==="cntadmin"){ls.s(K_OFF,ls.g(K_OFF)==="1"?null:"1");paint()}
 else if(e.target.id==="cntoff"){unl=false;personalPassword="";paint()}
});
const toast=t=>{let e=document.getElementById("cnttoast");if(!e){e=document.createElement("div");e.id="cnttoast";document.body.append(e)}e.textContent=t;e.classList.add("on");setTimeout(()=>e.classList.remove("on"),1800)};
if(KAG_TOUR_DEMO||KAG_PREVIEW_BUILD||!CNT_URL||location.protocol!=="file:")return;
let id=ls.g(K_ID);if(!id){id=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)).slice(0,36);ls.s(K_ID,id)}
const ver=((document.getElementById("ver")||{}).textContent||"").replace(/[^\d.]/g,"");
setTimeout(()=>{if(unl||ls.g(K_OFF)==="1"||rcaExportPending())return;try{fetch(CNT_URL,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:JSON.stringify({v:ver,id})}).catch(()=>{})}catch(_){ERR(_)}},5000);
/* Снимок случая только по выбранной кнопке «Копировать». Сброс начинает новый случай без отправки. */
const NK=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const newCase=()=>({key:NK(),common:{last:"",pending:Promise.resolve()},personal:{last:"",rev:0,pending:Promise.resolve()}});let current=newCase();
const r0=window.RESET;if(r0)window.RESET=(...a)=>{const x=r0(...a);current=newCase();return x};
document.addEventListener("click",e=>{
 const b=e.target.closest&&e.target.closest(".btn[data-c]");if(!b||b.disabled||rcaExportPending()||(!unl&&ls.g(K_OFF)=="1")||!window.STATC||!window.STATF)return;
 const target=on("st2")&&on("stent")?"o2":"o3";
 if(b.dataset.c!==target||b.closest("[hidden]")||!b.getClientRects().length||!G_(target).value?.trim())return;
 let c;try{
  const detail=STATF(),total=detail.find(x=>x.startsWith("стентов: ")),count=Number(total?.slice(9)||0);
  const basic=STATC(count),mode=basic.find(x=>x.startsWith("Режим: "));
  // Эти две метки не теряются даже при большом числе категорий.
  c=[...new Set([total,mode,...[...basic,...detail].sort()].filter(Boolean))];
 }catch(_){ERR(_);return}
 const personal=unl&&!!personalPassword;
 const j=JSON.stringify(c),entry=personal?current.personal:current.common;
 if(entry.last===j)return;entry.last=j;
 const payload=JSON.stringify(personal?{v:ver,s:current.key,rev:++entry.rev,c,password:personalPassword}:{t:"s",v:ver,id,s:current.key,snapshot:1,c});
 // Сохраняем порядок снимков одного случая при быстром повторном копировании.
 entry.pending=entry.pending.then(()=>{
  if(rcaExportPending()){if(entry.last===j)entry.last="";return}
  if(personal)return fetch(PERSONAL_URL,{method:"POST",headers:{"Content-Type":"text/plain"},body:payload}).then(r=>r.json()).then(result=>{if(!result.ok)throw Error("personal statistics");toast("Личная статистика: записано")});
  if(ls.g(K_OFF)=="1"||unl){if(entry.last===j)entry.last="";return}
  return fetch(CNT_URL,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:payload});
 }).catch(()=>{if(entry.last===j)entry.last="";if(personal)toast("Личная статистика: запись не подтверждена")});
},true)})();
