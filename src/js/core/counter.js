
/* счётчик открытий: сигнал уходит через 5 с после открытия; Esc в эти 5 с — не учитывать */
(()=>{const CNT_URL="https://script.google.com/macros/s/AKfycbwFSkWdL2leEPQLkhmvBzV3FHJenHr20QwMn8E514GBBChEfTJrkJeBWjxWGGSNW32tSQ/exec";
const K_ID="kagCntId",K_OFF="kagCntOff",ls={g:k=>{try{return localStorage.getItem(k)}catch(_){return null}},s:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(_){ERR(_)}}};
const G_=id=>document.getElementById(id)||{};let unl=false;
const PERSONAL_KEY="kagPersonalStatsReceiver";
function personalReceiver(){
 try{
  const c=JSON.parse(ls.g(PERSONAL_KEY)||"null");
  if(!c||!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(c.url)||typeof c.token!=="string"||c.token.length<32)return null;
  return c
 }catch(_){return null}
}
function setPersonalReceiver(){
 if(!unl)return;
 const url=window.prompt("URL отдельного приёмника личной статистики",personalReceiver()?.url||"");
 if(url==null||!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url.trim()))return;
 const token=window.prompt("Ключ отдельного приёмника личной статистики");
 if(token==null||token.trim().length<32)return;
 ls.s(PERSONAL_KEY,JSON.stringify({url:url.trim(),token:token.trim()}));
}
const hs=t=>{let h=2166136261;for(const c of t){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h.toString(36)};
const paint=()=>{const off=ls.g(K_OFF)=="1",show=off||unl,btn=G_("cntoff"),pw=G_("cntpw");btn.hidden=!show;pw.hidden=unl;G_("etrun").hidden=!unl;
if(pw.parentNode){
 let setup=document.getElementById("cntpersonal");
 if(!setup){setup=document.createElement("button");setup.id="cntpersonal";setup.type="button";setup.className="sm";setup.textContent="Настроить личную статистику";setup.onclick=setPersonalReceiver;pw.after(setup)}
 setup.hidden=!unl||KAG_TOUR_DEMO||KAG_PREVIEW_BUILD;
}if(btn.classList){btn.classList.toggle("on",off);btn.textContent=off?"✓":"";btn.setAttribute("aria-label","не считать открытия здесь");btn.setAttribute("aria-pressed",String(off))}};paint();window.CNTPAINT=paint;
document.addEventListener("input",e=>{const pw=e.target;if(pw.id=="cntpw"&&hs(pw.value.trim())=="1bowf04"){unl=true;pw.value="";paint()}});
document.addEventListener("click",e=>{if(e.target.id!="cntoff")return;ls.s(K_OFF,ls.g(K_OFF)=="1"?null:"1");if(ls.g(K_OFF)!="1")unl=false;paint()});
const toast=t=>{let e=document.getElementById("cnttoast");if(!e){e=document.createElement("div");e.id="cnttoast";document.body.append(e)}e.textContent=t;e.classList.add("on");setTimeout(()=>e.classList.remove("on"),1800)};
if(KAG_TOUR_DEMO||KAG_PREVIEW_BUILD||!CNT_URL||location.protocol!=="file:")return;
let id=ls.g(K_ID);if(!id){id=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)).slice(0,36);ls.s(K_ID,id)}
const ver=((document.getElementById("ver")||{}).textContent||"").replace(/[^\d.]/g,"");
setTimeout(()=>{if(unl||ls.g(K_OFF)==="1")return;try{fetch(CNT_URL,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:JSON.stringify({v:ver,id})}).catch(()=>{})}catch(_){ERR(_)}},5000);
/* Снимок случая только по выбранной кнопке «Копировать». Сброс начинает новый случай без отправки. */
const NK=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const newCase=()=>({key:NK(),common:{last:"",pending:Promise.resolve()},personal:{last:"",rev:0,pending:Promise.resolve()}});let current=newCase();
const r0=window.RESET;if(r0)window.RESET=(...a)=>{const x=r0(...a);current=newCase();return x};
document.addEventListener("click",e=>{
 const b=e.target.closest&&e.target.closest(".btn[data-c]");if(!b||b.disabled||(!unl&&ls.g(K_OFF)=="1")||!window.STATC||!window.STATF)return;
 const target=on("st2")&&on("stent")?"o2":"o3";
 if(b.dataset.c!==target||b.closest("[hidden]")||!b.getClientRects().length||!G_(target).value?.trim())return;
 let c;try{
  const detail=STATF(),total=detail.find(x=>x.startsWith("стентов: ")),count=Number(total?.slice(9)||0);
  const basic=STATC(count),mode=basic.find(x=>x.startsWith("Режим: "));
  // Эти две метки не теряются даже при большом числе категорий.
  c=[...new Set([total,mode,...[...basic,...detail].sort()].filter(Boolean))];
 }catch(_){ERR(_);return}
 const personal=unl,receiver=personal?personalReceiver():null;
 if(personal&&!receiver){toast("Личная статистика: приёмник не настроен");return}
 const j=JSON.stringify(c),entry=personal?current.personal:current.common;
 if(entry.last===j)return;entry.last=j;
 const payload=JSON.stringify(personal?{v:ver,s:current.key,rev:++entry.rev,c,token:receiver.token}:{t:"s",v:ver,id,s:current.key,snapshot:1,c});
 // Сохраняем порядок снимков одного случая при быстром повторном копировании.
 entry.pending=entry.pending.then(()=>{
  if(personal)return fetch(receiver.url,{method:"POST",headers:{"Content-Type":"text/plain"},body:payload}).then(r=>r.json()).then(result=>{if(!result.ok)throw Error("personal statistics")});
  if(ls.g(K_OFF)=="1"||unl){if(entry.last===j)entry.last="";return}
  return fetch(CNT_URL,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:payload});
 }).catch(()=>{if(entry.last===j)entry.last="";if(personal)toast("Личная статистика: запись не подтверждена")});
},true)})();
