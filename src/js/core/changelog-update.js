(()=>{const w=document.getElementById("clw"),c=document.getElementById("clc"),esc=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;");
const build=()=>{const ls=document.getElementById("chlog").textContent.split("\n").slice(1),B=[];let V=null,it=null;
for(const r of ls){const t=r.trim();if(!t)continue;if(/^=+$/.test(t)){B.push({sep:1});V=null;it=null;continue}
const m=t.match(/^(\d\.[\dx]+(?:\s*[–-]\s*\d\.\d+)?)(.*)$/);if(m&&!r.startsWith(" ")){V={v:m[1],d:m[2].replace(/^\s*—\s*/,""),it:[]};B.push(V);it=null;continue}
if(t.startsWith("- ")){let x=t.slice(2),tc=false;let rq=false;if(x.startsWith("[т] ")){tc=true;x=x.slice(4)}if(x.startsWith("[з] ")){rq=true;x=x.slice(4)}it={t:x,tc,rq};if(V)V.it.push(it);else B.push({note:x});continue}
if(it&&r.startsWith(" ")){it.t+=" "+t;continue}
if(V){V.it.push({note:t});it=null}else B.push({note:t})}
const T=v=>v.it&&v.it.length&&v.it.every(x=>x.note||x.tc)&&v.it.some(x=>x.tc);
const ver=(v,all)=>{let h='<div class="cv"><b>'+esc(v.v)+"<i>"+esc(v.d)+"</i></b>",ul=false;const op=()=>{if(!ul){h+="<ul>";ul=true}},cl=()=>{if(ul){h+="</ul>";ul=false}};
const tc=all?[]:v.it.filter(x=>x.tc);for(const x of v.it){if(!all&&x.tc)continue;if(x.note){cl();h+='<div class="cn">'+esc(x.note)+"</div>"}else{op();h+="<li"+(x.rq?' class="rq"':"")+">"+esc(x.t)+"</li>"}}cl();
if(tc.length)h+='<details class="ctd"><summary>технические правки ('+tc.length+")</summary><ul>"+tc.map(x=>"<li>"+esc(x.t)+"</li>").join("")+"</ul></details>";return h+"</div>"};
let h="";for(let k=0;k<B.length;k++){const b=B[k];if(b.sep){h+='<div class="cs"></div>';continue}if(b.note!=null){h+='<div class="cn">'+esc(b.note)+"</div>";continue}
if(T(b)){const run=[b];while(k+1<B.length&&B[k+1].v&&T(B[k+1]))run.push(B[++k]);const hi=run[0],lo=run[run.length-1],dd=[...new Set(run.map(x=>x.d))];
h+='<details class="ctr"><summary><b>'+esc(run.length>1?lo.v+"–"+hi.v:hi.v)+"</b> технические правки<i>"+esc(dd.length>1?dd[dd.length-1]+" – "+dd[0]:dd[0])+"</i></summary>"+run.map(x=>ver(x,1)).join("")+"</details>";continue}
h+=ver(b,0)}c.innerHTML='<details class="clsp"><summary>Журнал изменений — показать</summary>'+h+"</details>"};
const v=document.getElementById("ver"),vn=(v.textContent||"").replace(/[^\d.]/g,"");
const nv=t=>{const m=String(t).match(/(\d+)\.(\d+)/);return m?[+m[1],+m[2]]:null},gt=(a,b)=>a[0]!=b[0]?a[0]>b[0]:a[1]>b[1];
(()=>{const me=nv(vn),L=document.getElementById("clnew");if(!me||!L||!window.fetch)return;const pk=L.href,GU="https://script.google.com/macros/s/AKfycbwFSkWdL2leEPQLkhmvBzV3FHJenHr20QwMn8E514GBBChEfTJrkJeBWjxWGGSNW32tSQ/exec";const GHR="https://raw.githubusercontent.com/djdzde/kag-protocol/main/",GHJ="https://cdn.jsdelivr.net/gh/djdzde/kag-protocol@main/",GHP="https://github.com/djdzde/kag-protocol/blob/main/";
let TOAST=0, updateStatus="";
const requestId=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
const finalFailure=(kind,key)=>{
 const event=[kind,key,kind==="download_failed"?L.dataset.nm||"":""];
 if(window.CNT_UPDATE_EVENT)window.CNT_UPDATE_EVENT(...event);
 else (window.KAG_PENDING_UPDATE_FAILURES??=[]).push(event);
};
// One deadline covers headers and body; race also handles clients ignoring abort.
const bounded=(url,options={},type="json",ms=5000)=>{
 const ctl=new AbortController();let timer;
 const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>{ctl.abort();reject(new Error("тайм-аут"))},ms)});
 const response=Promise.resolve().then(()=>fetch(url,{...options,signal:ctl.signal})).then(r=>{
  if(!r.ok)throw new Error("код "+r.status);
  return r[type]();
 });
 return Promise.race([response,deadline]).finally(()=>clearTimeout(timer));
};
const updateHeaderHeight=()=>{
  const top=document.querySelector(".topc");
  if(top)document.documentElement.style.setProperty("--hh",Math.round(top.getBoundingClientRect().height)+"px");
};
const renderUpdateBanner=()=>{
  const banner=document.getElementById("upbanner"), button=document.getElementById("updownload"), status=document.getElementById("upstatus");
  if(!banner)return;
  banner.hidden=L.className!=="new";
  if(!banner.hidden){
    document.getElementById("upversions").textContent=`У вас ${vn} · доступна ${L.dataset.nm}`;
    button.textContent=`Скачать ${L.dataset.nm}`;
    button.disabled=!!L.dataset.busy;
    status.textContent=updateStatus;
    status.hidden=!updateStatus;
  }
  updateHeaderHeight();
};
window.RENDERUPDATEBANNER=renderUpdateBanner;
window.addEventListener("resize",()=>{if(L.className==="new")updateHeaderHeight()});
const show=(nm,via)=>{
const mx=nv(nm);if(!mx)return false;nm=mx.join(".");if(L.dataset.nm!==nm)updateStatus="";
L.dataset.via=via;L.dataset.nm=nm;if(gt(mx,me)){L.className="new";L.innerHTML="⬇ Доступна новая версия "+nm+"<small>у вас версия "+vn+" — нажмите, чтобы скачать"+(via=="g"?" (через Google)":via=="h"?" (через GitHub)":"")+"</small>";v.title="доступна новая версия "+nm+" — журнал изменений";if(TOAST){TOAST=0;try{const m=document.createElement("div");m.className="oktoast";m.textContent="Доступна новая версия "+nm+" — скачайте её в верхней панели";document.body.append(m);setTimeout(()=>m.remove(),4000)}catch(_){ERR(_)}}}
else{L.className="ok";L.innerHTML="✓ Версия актуальна<small>"+(via=="h"?"проверено через GitHub":via=="g"?"проверено через Google (GitHub и Яндекс.Диск недоступны)":"проверено через Яндекс.Диск (GitHub недоступен)")+"</small>"}renderUpdateBanner();return true};
const viaG=()=>bounded(GU+"?a=ver&t="+Date.now(),{credentials:"omit",cache:"no-store"}).then(j=>!!(j&&j.v&&show(j.v,"g"))).catch(()=>false);
const fv=u=>bounded(u,{credentials:"omit",cache:"no-store"},"text").then(t=>{const m=String(t).trim().match(/^(\d+\.\d+)$/);return m?m[1]:Promise.reject()});
window.VERCHK=(rs)=>{if(L.dataset.busy)return;TOAST=rs?1:0;const key=requestId();return fv(GHR+"version.txt").catch(()=>fv(GHJ+"version.txt")).then(nm=>show(nm,"h"),()=>viaY()).then(ok=>{if(!ok)finalFailure("check_failed",key);return ok})};const viaY=()=>bounded("https://cloud-api.yandex.net/v1/disk/public/resources?limit=200&fields=_embedded.items.name&public_key="+encodeURIComponent(pk),{credentials:"omit",cache:"no-store"}).then(j=>{
const its=j&&j._embedded&&j._embedded.items;if(!Array.isArray(its))return viaG();let mx=null,nm="";for(const it of its){const m_=String(it.name||"").match(/v\s*(\d+)[._,](\d+)/i),x=m_?[+m_[1],+m_[2]]:null;if(x&&(!mx||gt(x,mx))){mx=x;nm=x.join(".")}}if(!mx)return viaG();return show(nm,"y")}).catch(viaG);if(!KAG_TOUR_DEMO&&!KAG_PREVIEW_BUILD)VERCHK();
const downloadUpdate=e=>{
if(L.className!=="new")return;e.preventDefault();if(L.dataset.busy)return;const key=requestId();L.dataset.busy=1;
const report=(journal,banner=journal)=>{const sm=L.querySelector("small");if(sm)sm.textContent=journal;updateStatus=banner;renderUpdateBanner()};
report("загрузка…","Загрузка…");
const er={},isH=k=>t=>{if(/<html|<!doctype/i.test(String(t).slice(0,2000)))return t;er[k]="ответ: «"+String(t).slice(0,120).replace(/\s+/g," ")+"»";return Promise.reject()},cf=k=>x=>{if(!er[k])er[k]=x&&x.message?x.message:"нет доступа";return Promise.reject()},hf=()=>{const f=u=>bounded(u,{credentials:"omit",cache:"no-store"},"text").then(isH("h"));return f(GHR+"KAG.html").catch(()=>f(GHJ+"KAG.html")).catch(cf("h"))},gf=()=>bounded(GU+"?a=file",{credentials:"omit"},"text").then(isH("g")).catch(cf("g")),
yf=()=>bounded("https://cloud-api.yandex.net/v1/disk/public/resources?limit=200&fields=_embedded.items.name&public_key="+encodeURIComponent(pk),{credentials:"omit"}).then(j=>{const it=((j._embedded||{}).items||[]).find(i=>{const m=String(i.name||"").match(/v\s*(\d+)[._,](\d+)/i);return m&&m[1]+"."+m[2]==L.dataset.nm});if(!it)throw 0;return bounded("https://cloud-api.yandex.net/v1/disk/public/resources/download?public_key="+encodeURIComponent(pk)+"&path="+encodeURIComponent("/"+it.name),{credentials:"omit"})}).then(j=>bounded(j.href,{credentials:"omit"},"text")).then(isH("y")).catch(cf("y"));
hf().catch(yf).catch(gf).then(t=>{const u=URL.createObjectURL(new Blob([t],{type:"text/html"})),a=document.createElement("a");a.href=u;a.download="KAG v"+((String(t).match(/версия (\d+\.\d+)<\/div>/)||[])[1]||L.dataset.nm)+".html";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);report("запрошено сохранение файла — проверьте загрузки браузера","Проверьте загрузки браузера и откройте новый файл.")}).catch(()=>{finalFailure("download_failed",key);report("не удалось скачать: GitHub — "+(er.h||"?")+"; Яндекс — "+(er.y||"?")+"; Google — "+(er.g||"?"),"Не удалось скачать. Запасные ссылки — в журнале изменений.");const st=document.getElementById("clst");if(st)st.innerHTML=`<a href="${GHP}KAG.html" target="_blank" rel="noopener">⬇ Открыть на GitHub</a> — кнопка «Download raw file» справа над текстом; или <a href="${GU}?a=file&dl=1&t=${Date.now()}" target="_blank" rel="noopener">через Google</a>. Не вышло — перенесите файл с другого компьютера.`}).finally(()=>{delete L.dataset.busy;renderUpdateBanner()})};
L.addEventListener("click",downloadUpdate);
document.addEventListener("click",e=>{if(e.target.closest("#updownload"))downloadUpdate(e)});
})();
const open=()=>{if(!c.innerHTML)build();if(window.CLTAB)CLTAB("log");w.hidden=false;c.scrollTop=0;},close=()=>w.hidden=true;window.CLHOW=()=>{if(!c.innerHTML)build();w.hidden=false;if(window.CLTAB)CLTAB("how");document.getElementById("clh").scrollTop=0};
v.addEventListener("click",open);
{const ta=document.getElementById("idt"),bt=document.getElementById("idb"),ms=document.getElementById("idm"),GU2="https://script.google.com/macros/s/AKfycbwFSkWdL2leEPQLkhmvBzV3FHJenHr20QwMn8E514GBBChEfTJrkJeBWjxWGGSNW32tSQ/exec";
const fit_=()=>{if(!ta.value){ta.style.height="";return}ta.style.height="auto";ta.style.height=Math.min(240,ta.scrollHeight+2)+"px"};
ta.addEventListener("input",()=>{fit_();bt.disabled=!ta.value.trim();ms.textContent="";ms.className=""});
bt.addEventListener("click",()=>{const x=ta.value.trim();if(!x||!window.fetch)return;bt.disabled=true;ms.className="";ms.textContent="отправка…";let id="";try{id=localStorage.getItem("kagCntId")||""}catch(_){ERR(_)}
fetch(GU2,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain"},body:JSON.stringify({t:"i",v:vn,id,x:x.slice(0,2000)})}).then(()=>{ta.value="";fit_();ms.className="ok";ms.textContent="✓ Отправлено, спасибо!"}).catch(()=>{bt.disabled=false;ms.textContent="не удалось отправить — нет связи с Google"})})}v.addEventListener("keydown",e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();open()}});
w.addEventListener("click",e=>{if(e.target==w||e.target.id=="clx")close()});document.addEventListener("keydown",e=>{if(e.key=="Escape"&&!w.hidden)close()})})()
