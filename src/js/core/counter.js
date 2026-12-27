
/* счётчик открытий: сигнал уходит через 5 с после открытия; Esc в эти 5 с — не учитывать */
(()=>{const CNT_URL="https://script.google.com/macros/s/AKfycbwFSkWdL2leEPQLkhmvBzV3FHJenHr20QwMn8E514GBBChEfTJrkJeBWjxWGGSNW32tSQ/exec";
const K_ID="kagCntId",K_OFF="kagCntAdminOff",ls={g:k=>{try{return localStorage.getItem(k)}catch(_){return null}},s:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(_){ERR(_)}}};
const G_=id=>document.getElementById(id)||{};let unl=false;
const PERSONAL_URL="https://script.google.com/macros/s/AKfycbzD2YuP76zvdhZ5-Kr69b2B5GoKVfdG0pDT9NBJNlTaCilNndhV8OEDLmpzDV8BcMyM1Q/exec";
let personalPassword="";
const hs=t=>{let h=2166136261;for(const c of t){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h.toString(36)};
// Remembering a personal route is opt-in. The administrator gate itself
// remains page-local. Store only encrypted credentials in a browser vault;
// this is protection against casual inspection, not against other trusted
// local-origin scripts or a compromised computer.
const K_REM="kagCntPersonalRemember";
const canRemember=!KAG_TOUR_DEMO&&!KAG_PREVIEW_BUILD&&location.protocol==="file:";
let remembered=canRemember&&ls.g(K_REM)==="1",restoring=remembered,busy=false,vaultEpoch=0;
const personalActive=()=>!!personalPassword;
const personalSelected=()=>personalActive()||remembered||restoring;
const toast=t=>{let e=document.getElementById("cnttoast");if(!e){e=document.createElement("div");e.id="cnttoast";document.body.append(e)}e.textContent=t;e.classList.add("on");setTimeout(()=>e.classList.remove("on"),1800)};
const vaultName="kagPersonalVault.v1",vaultPath=location.pathname;
const enc=new TextEncoder(),dec=new TextDecoder();
function vault(op,value){
 return new Promise((resolve,reject)=>{
  let db,done=false;
  const finish=(ok,result)=>{if(done)return;done=true;clearTimeout(timer);db?.close();ok?resolve(result):reject(result)};
  const fail=()=>finish(false,Error("personal vault unavailable"));
  const timer=setTimeout(fail,4000);
  let request;try{request=indexedDB.open(vaultName,1)}catch(_){fail();return}
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains("credentials"))request.result.createObjectStore("credentials")};
  request.onerror=request.onblocked=fail;
  request.onsuccess=()=>{
   db=request.result;if(done){db.close();return}
   try{
    const tx=db.transaction("credentials",op==="get"?"readonly":"readwrite"),store=tx.objectStore("credentials");
    const q=op==="get"?store.get(vaultPath):op==="put"?store.put(value,vaultPath):store.delete(vaultPath);
    tx.oncomplete=()=>finish(true,q.result);tx.onerror=tx.onabort=fail;
   }catch(_){fail()}
  };
 });
}
function eraseRemembered(){
 ++vaultEpoch;restoring=false;busy=false;remembered=false;
 ls.s(K_REM,null);
 // A failed removal may leave an old marker; keep routing fail-closed.
 if(ls.g(K_REM)==="1")remembered=true;
 vault("delete").catch(()=>{});
}
const paint=()=>{
 const off=ls.g(K_OFF)==="1",active=personalActive(),show=unl||active||remembered||off;
 const btn=G_("cntoff"),pw=G_("cntpw"),admin=G_("cntadmin"),rem=G_("cntremember");
 btn.hidden=!show;admin.hidden=!show;pw.hidden=unl;G_("etrun").hidden=!unl;
 rem.hidden=!canRemember||(!active&&!remembered);
 if(btn.classList){
  btn.classList.toggle("on",active);
  btn.textContent=active?"✓ Личная статистика: вкл":restoring?"Личная статистика: восстановление…":remembered?"Личная статистика: нужен код":"Личная статистика: выкл";
  btn.disabled=!active;
  btn.title=active?"Нажмите, чтобы выключить личную статистику и забыть сохранённый режим":btn.textContent;
  btn.setAttribute("aria-label",btn.textContent);btn.setAttribute("aria-pressed",String(active));
 }
 if(admin.classList){
  admin.disabled=!unl;
  admin.textContent="Общая статистика: "+(off?"выкл":personalSelected()?"вкл · приостановлена":"вкл");
  admin.setAttribute("aria-pressed",String(!off));
  admin.title=!unl?"Введите код администратора для изменения":off?"Включить общую статистику":"Выключить общую статистику";
 }
 if(rem.classList){
  rem.disabled=busy;
  rem.textContent=busy?"Сохранение…":remembered?"✓ Запомнено · забыть":"Запомнить на этом компьютере";
  rem.setAttribute("aria-pressed",String(remembered));
  rem.title=remembered?"Удалить сохранённый личный режим":"Только на доверенном компьютере. Сохранить зашифрованный код в браузере.";
 }
 if(pw.placeholder!==undefined){
  pw.placeholder=show&&!unl?"код администратора":"";
 }
};
paint();window.CNTPAINT=paint;
async function saveRemembered(){
 if(!canRemember||!personalActive()||busy)return;
 const epoch=++vaultEpoch,value=personalPassword;
 busy=true;restoring=false;paint();
 try{
  const key=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const data=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,enc.encode(value));
  if(epoch!==vaultEpoch)return;
  await vault("put",{key,iv,data});
  if(epoch!==vaultEpoch){if(!remembered)vault("delete").catch(()=>{});return}
  ls.s(K_REM,"1");
  if(ls.g(K_REM)!=="1"){vault("delete").catch(()=>{});throw Error("personal route not saved")}
  remembered=true;toast("Личный режим запомнен");
 }catch(_){if(epoch===vaultEpoch)toast("Не удалось запомнить личный режим")}
 finally{if(epoch===vaultEpoch){busy=false;paint()}}
}
async function restoreRemembered(){
 if(!remembered)return;
 const epoch=++vaultEpoch;restoring=true;paint();
 try{
  const record=await vault("get");
  if(!record||record.key?.extractable!==false||record.key?.algorithm?.name!=="AES-GCM")throw Error("invalid credential");
  const value=dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:record.iv},record.key,record.data));
  if(!(hs(value)=="1bowf04"))throw Error("invalid credential");
  // Even when the personal credential was restored, admin controls remain locked.
  if(epoch===vaultEpoch&&remembered)personalPassword=value;
 }catch(_){/* Keep the remembered route selected, never fall back to common. */}
 finally{if(epoch===vaultEpoch){restoring=false;paint()}}
}
if(remembered)restoreRemembered();
document.addEventListener("input",e=>{
 const pw=e.target;
 if(pw.id==="cntpw"&&hs(pw.value.trim())=="1bowf04"){
  const value=pw.value.trim(),changed=value!==personalPassword;
  ++vaultEpoch;restoring=false;busy=false;unl=true;personalPassword=value;pw.value="";
  paint();if(remembered&&changed)saveRemembered();
 }
});
document.addEventListener("click",e=>{
 const target=e.target;
 if(target.id==="cntadmin"&&unl){ls.s(K_OFF,ls.g(K_OFF)==="1"?null:"1");paint()}
 else if(target.id==="cntoff"&&personalActive()){
  if(remembered||busy)eraseRemembered();
  unl=false;personalPassword="";paint();
 }else if(target.id==="cntremember"&&!busy&&canRemember){
  if(remembered){eraseRemembered();paint()}
  else if(personalActive())saveRemembered();
 }
});
if(KAG_TOUR_DEMO||KAG_PREVIEW_BUILD||!CNT_URL||location.protocol!=="file:")return;
let id=ls.g(K_ID);if(!id){id=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)).slice(0,36);ls.s(K_ID,id)}
const ver=((document.getElementById("ver")||{}).textContent||"").replace(/[^\d.]/g,"");
// Update failures are separate anonymous common events, never sessions/openings.
// A no-cors response is opaque: resolution means submitted, not server-confirmed.
const updateEvents=new Set();
// Bound the entire capability exchange, including JSON parsing. Negative or
// failed responses are short-lived so later requests can discover deployment.
const capabilityProbe=url=>{
 let pending=null,value=null,expires=0;
 return ()=>{
  if(pending)return pending;
  if(Date.now()<expires)return Promise.resolve(value);
  const ctl=new AbortController();let timer;
  const response=Promise.resolve().then(()=>fetch(url+"?a=cap",{credentials:"omit",cache:"no-store",signal:ctl.signal})).then(r=>r.ok?r.json():null).catch(()=>null);
  const timeout=new Promise(resolve=>{timer=setTimeout(()=>{ctl.abort();resolve(null)},2000)});
  pending=Promise.race([response,timeout]).then(result=>{
   value=result;expires=Date.now()+((result?.caseMetrics===1&&result?.updateFailures===1)?60000:5000);return value;
  }).finally(()=>{clearTimeout(timer);pending=null});
  return pending;
 };
};
const commonCapabilities=capabilityProbe(CNT_URL),personalCapabilities=capabilityProbe(PERSONAL_URL);
const canSendUpdateEvent=()=>commonCapabilities().then(x=>x?.updateFailures===1);
window.CNT_UPDATE_EVENT=(kind,eventId,requestedVersion)=>{
 if(!["check_failed","download_failed"].includes(kind)||typeof eventId!=="string"||!/^[a-zA-Z0-9_-]{6,80}$/.test(eventId)||updateEvents.has(eventId)||personalSelected()||ls.g(K_OFF)==="1")return;
 updateEvents.add(eventId);
 const payload={t:"u",kind,eventId,v:ver,id};
 if(typeof requestedVersion==="string"&&/^\d+\.\d+$/.test(requestedVersion))payload.requestedVersion=requestedVersion;
 canSendUpdateEvent().then(ready=>{
  if(!ready||personalSelected()||ls.g(K_OFF)==="1")return;
  try{fetch(CNT_URL,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:JSON.stringify(payload)}).catch(()=>{})}catch(_){ERR(_)}
 });
};
for(const event of window.KAG_PENDING_UPDATE_FAILURES||[])window.CNT_UPDATE_EVENT(...event);
delete window.KAG_PENDING_UPDATE_FAILURES;
setTimeout(()=>{if(personalSelected()||ls.g(K_OFF)==="1"||rcaExportPending())return;try{fetch(CNT_URL,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:JSON.stringify({v:ver,id})}).catch(()=>{})}catch(_){ERR(_)}},5000);
/* Снимок случая только по выбранной кнопке «Копировать». Сброс начинает новый случай без отправки. */
const NK=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const newCase=()=>({key:NK(),common:{last:"",rev:0,pending:Promise.resolve()},personal:{last:"",rev:0,pending:Promise.resolve()}});let current=newCase();
const r0=window.RESET;if(r0)window.RESET=(...a)=>{const x=r0(...a);current=newCase();return x};
// Only a confirmed complete export is eligible. The existing selected Copy
// button starts the case; other confirmed exports may revise its own-text flag
// but never start a new session or transmit user-authored material.
window.CNT_OWN_COPY=(fieldId,buttonCopy)=>{
 const b=document.querySelector('.btn[data-c="'+fieldId+'"]');if(!b||b.disabled||OwnText.blocked(fieldId)||rcaExportPending()||(!personalSelected()&&ls.g(K_OFF)=="1")||!window.STATC||!window.STATF)return;
 const target=on("st2")&&on("stent")?"o2":"o3",primary=buttonCopy&&fieldId===target;
 if(b.closest("[hidden]")||!b.getClientRects().length||!G_(target).value?.trim())return;
 const track=personalActive()?current.personal:current.common,ownText=OwnText.used();
 if(!primary&&(!track.rev||track.ownText===ownText))return;
 if(personalSelected()&&!personalActive()){toast(restoring?"Личная статистика: восстановление…":"Личная статистика: введите код");return}
 let c;try{
  const detail=STATF(),total=detail.find(x=>x.startsWith("стентов: ")),count=Number(total?.slice(9)||0);
  const basic=STATC(count),mode=basic.find(x=>x.startsWith("Режим: "));
  // Эти две метки не теряются даже при большом числе категорий.
  c=[...new Set([total,mode,...[...basic,...detail].sort()].filter(Boolean))];
 }catch(_){ERR(_);return}
 const personal=personalActive();
 // #syn is the effective generator input: synCalc refreshes it for automatic
 // scoring, while a touched field holds the clinician's manual override.
 const syntaxText=String(G_("syn").value||"").trim();
 const score=Number(syntaxText.replace(",","."));
 const syntaxScore=G_("synon").checked&&/^\d+(?:[.,]\d+)?$/.test(syntaxText)&&Number.isFinite(score)?score:null;
 const aksh=!!G_("aksh").checked;
 const j=JSON.stringify([c,syntaxScore,aksh,ownText]),entry=personal?current.personal:current.common;
 const retry=entry.last===j;
 if(retry&&!entry.needsMetrics)return;
 entry.last=j;entry.needsMetrics=false;entry.ownText=ownText;
 const metrics={syntaxScore,aksh},caseKey=current.key,password=personalPassword;
 const routeIsCurrent=()=>!rcaExportPending()&&(personal?personalActive()&&personalPassword===password:!personalSelected()&&ls.g(K_OFF)!=="1");
 const drop=()=>{if(entry.rev===rev&&entry.last===j){entry.last="";entry.needsMetrics=false}};
 const markLegacy=()=>{if(entry.rev===rev&&entry.last===j)entry.needsMetrics=true};
 const rev=++entry.rev;
 // Сохраняем порядок снимков одного случая при быстром повторном копировании.
 entry.pending=entry.pending.then(async()=>{
  if(!routeIsCurrent()){drop();return}
  if(personal){
   const cap=await personalCapabilities();
   if(!routeIsCurrent()){drop();return}
   if(retry&&cap?.caseMetrics!==1){markLegacy();return}
   const categories=ownText&&cap?.caseMetrics===1?[...c,"Свой текст"]:c;
   const payload=JSON.stringify({v:ver,s:caseKey,rev,c:categories,...(cap?.caseMetrics===1?metrics:{}),password});
   return fetch(PERSONAL_URL,{method:"POST",headers:{"Content-Type":"text/plain"},body:payload}).then(r=>r.json()).then(result=>{if(!result.ok)throw Error("personal statistics");if(cap?.caseMetrics!==1)markLegacy();toast("Личная статистика: записано")});
  }
  if(ls.g(K_OFF)=="1"||personalSelected()){if(entry.last===j)entry.last="";return}
  const cap=await commonCapabilities();
  if(!routeIsCurrent()){drop();return}
  if(retry&&cap?.caseMetrics!==1){markLegacy();return}
  const categories=ownText&&cap?.caseMetrics===1?[...c,"Свой текст"]:c;
  const payload=JSON.stringify({t:"s",v:ver,id,s:caseKey,snapshot:1,rev,...(cap?.caseMetrics===1?metrics:{}),c:categories});
  return fetch(CNT_URL,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:payload}).then(()=>{if(cap?.caseMetrics!==1)markLegacy()});
 }).catch(()=>{drop();if(personal)toast("Личная статистика: запись не подтверждена")});
};})();
