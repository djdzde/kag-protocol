/* Модель операции (этап 3). MODEL() один раз читает страницу и возвращает чистые данные (JSON):
   из них строится текст. Слой «тонкий»: поля карточек как есть, без толкования.
   Поля контейнера: F[класс] = [значения по порядку] (флажок — true/false, остальное — строка);
   K — классы всех вложенных элементов (для проверок «есть ли»), H — классы скрытых (hidden) элементов,
   D[класс] — data-атрибуты вложенных элементов, cl — классы самого контейнера, ds — его data-атрибуты. Вложенные контейнеры читаются отдельно. */
function MCK(e,...p){const m=window.__MC;if(!m)return;const s=m.get(e)||new Set();p.forEach(x=>s.add(x));m.set(e,s)}
function MFLD(root,sub){const F={},D={},K=new Set(),H=new Set(),inSub=e=>{if(!sub)return false;const s=e.parentElement&&e.parentElement.closest(sub);return!!s&&root.contains(s)&&s!==root};
 root.querySelectorAll("*").forEach(e=>{if(sub&&(e.matches(sub)||inSub(e)))return;const cs=typeof e.className=="string"?e.className.trim().split(/\s+/).filter(Boolean):[];cs.forEach(c=>K.add(c));if(e.hidden)cs.forEach(c=>H.add(c));MCK(e,"hidden","classList");
  MCK(e,"dataset");const c=cs[0]||e.id;if(c&&Object.keys(e.dataset).length)(D[c]=D[c]||[]).push(Object.assign({},e.dataset));
  if(!/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)||!c)return;MCK(e,"value","checked");
  (F[c]=F[c]||[]).push(e.type=="checkbox"||e.type=="radio"?e.checked:e.value)});
 return{F,D,K:[...K].sort(),H:[...H].sort()}}
function MBOX(e,sub){MCK(e,"classList","dataset","hidden");return Object.assign({cl:[...e.classList],ds:Object.assign({},e.dataset),h:!!e.hidden},MFLD(e,sub))}
function MODEL(){const D=document,I=id=>{const e=D.getElementById(id);if(e)MCK(e,"value","checked","dataset");return e},M={};
 const now=new Date();M.t={h:now.getHours(),d:now.getDay()};
 M.focus=D.activeElement&&D.activeElement.id||"";
 M.on={};D.querySelectorAll("input[type=checkbox][id]").forEach(e=>{M.on[e.id]=I(e.id).checked});
 M.v={};D.querySelectorAll("input[id],select[id]").forEach(e=>{if(e.type!="checkbox"&&e.type!="file")M.v[e.id]=I(e.id).value});
 M.ds={};["cat","cat2","clm","syn"].forEach(id=>{const e=I(id);if(e)M.ds[id]=Object.assign({},e.dataset)});
 M.out={};["o1","o2","o3","o4","o5","o6"].forEach(id=>{const e=I(id);if(e)M.out[id]={v:e.value,ds:Object.assign({},e.dataset)}});
 M.arts=[...D.querySelectorAll("#arts .row")].map(r=>Object.assign({k:r.dataset.k},MBOX(r)));
 M.srows=[...D.querySelectorAll("#arts .srow")].map(s=>Object.assign({k:s.dataset.k},MBOX(s,".ent,.bent,.bifb,.dxc"),{
  ents:[...s.querySelectorAll(".ent")].map(e=>{const o=MBOX(e);const b=window.bfOfE&&o.F.ebf&&o.F.ebf[0]?bfOfE(e):null;o.bfx=b?b.dataset.seq||"":"";return o}),
  bents:[...s.querySelectorAll(".bent")].map(e=>MBOX(e)),
  bifs:[...s.querySelectorAll(".bifb")].map(e=>MBOX(e)),
  dxc:[...s.querySelectorAll(".dxc")].map(e=>MBOX(e))}));
 M.bifs=[...D.querySelectorAll(".bifb")].map(b=>b.dataset.seq||"");
 M.evts=[...D.querySelectorAll("#evts .evt")].map(e=>Object.assign({t:e.dataset.t},MBOX(e)));
 M.iv=[...D.querySelectorAll("#ivd .ivk")].map(e=>Object.assign({k:e.dataset.k},MBOX(e)));
 {const d=D.getElementById("ivd");if(d)MCK(d,"classList","dataset","hidden")}
 M.ls=JSON.parse(JSON.stringify(typeof LS=="object"?LS:{}));
 M.an=typeof ANS=="object"?JSON.parse(JSON.stringify(ANS)):null;
 return M}
window.MODEL=MODEL;
