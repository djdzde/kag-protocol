// ===== Персонализация: окно в настройках (⚙ → «персонализация») =====
// LS.pz = {an:{pm:2,…} — варианты названий артерий (по умолчанию — первый),
//          cz:0 — не упоминать вмешательство в заключении КАГ, intro:0 — без «далее – ТЛБАП…» во вводной части};
// LS.fnl — ветви одного семейства каждая с новой строки.
// Названия в тексте строит грамматический слой (text/grammar.js); здесь — окно и переименование интерфейса.
// Переименование готового интерфейса: текст и подсказки (title). Не трогает поля ввода, тексты протоколов,
// журнал изменений, само окно «Персонализация» и места с классом nrn (там перечислены все варианты).
const RNSKIP=el=>el.closest&&el.closest("textarea,script,style,#clc,#pzmod,.nrn");
window.RELABEL=(root)=>{root=root||document.body;if(!root||RNSKIP(root.nodeType===1?root:root.parentElement||root))return;
if(root.nodeType==3){const v=root.nodeValue,t=RNM(v);if(t!==v&&!RNSKIP(root.parentElement||root))root.nodeValue=t;return}
const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>n.nodeType==1&&RNSKIP(n)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
for(let n=w.currentNode;n;n=w.nextNode()){if(n.nodeType==3){const v=n.nodeValue;if(v&&/[А-ЯЁа-яё]/.test(v)){const t=RNM(v);if(t!==v)n.nodeValue=t}}else if(n.title){const t=RNM(n.title);if(t!==n.title)n.title=t}}};
// новые элементы (карточки, подсказки, справка) переименовываются сами, пока выбраны не стандартные названия
try{new MutationObserver(ms=>{if(ANDEF())return;ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType==1||n.nodeType==3)RELABEL(n)}))}).observe(document.body,{childList:true,subtree:true})}catch(_){ERR(_)}
if(!ANDEF())RELABEL();
(()=>{const FT={pm:"Передняя межжелудочковая",dv:"Диагональная",ima:"Интермедиарная",ov:"Огибающая",vtk:"Тупого края",zm:"Задняя межжелудочковая",zb:"Заднебоковая"};
let D=null;const esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;");
// расчёт строк по черновику: на время расчёта подставляем выбранные в окне варианты
const withD=f=>{const keep=Object.assign({},ANS);Object.assign(ANS,{pm:0,dv:0,ima:0,ov:0,vtk:0,zm:0,zb:0},D.an);try{return f()}finally{Object.assign(ANS,keep)}};
const hl=(t,f)=>D.an[f]?`<span class="hl">${esc(t)}</span>`:esc(t);
const prev=()=>withD(()=>[`${hl(ATL("pm"),"pm")}: в проксимальной трети стенозирована до 70%.`,
`${hl(ATL("dv"),"dv")}: ${hl(AN("dv",1),"dv")} – стенотического поражения не выявлено. ${hl(AN("dv",2),"dv")} – в проксимальной трети стенозирована до 60%.`,
`${hl(ATL("ima"),"ima")}: стенотического поражения не выявлено.`,
`${hl(ATL("ov"),"ov")}: представлена крупной ${hl(AFN("vtk","т")+" ("+AN("vtk")+")","vtk")}, в средней трети стенозирована до 75%.`,
`${hl(ATL("zbv"),"zb")}: стенотического поражения не выявлено.`,
`${hl(ATL("zmzhv"),"zm")}: в проксимальной трети стенозирована до 80%.`,
`…проводник 0,014" проведен в дистальный отдел ${hl(AFN("pm","р")+" ("+AN("pm")+")","pm")}…`].join("\n"));
const hints=()=>withD(()=>{$("#pzczx").textContent=`«ТЛБАП со стентированием ${AN("pm")} (см. протокол операции).» — последней строкой заключения`;
$("#pzinx").textContent=`«…с их полипроекционной ангиографией, далее – ТЛБАП со стентированием ${AN("pm")} (см. протокол операции).»`;
$("#pzfnx").textContent=`«${ATL("dv").replace(/ \((.*)\)$/,"-1 ($1-1)")}: …», «${AN("dv2")}: …» — вместо «${AN("dv")}-1 – …, ${AN("dv")}-2 – …» в одной строке`});
const draw=()=>{$("#pzan").innerHTML=Object.keys(ANV).map(f=>`<span class="l">${FT[f]}</span><select data-pzf="${f}" aria-label="${FT[f]}">${ANV[f].map((v,i)=>`<option value="${i}"${(D.an[f]||0)==i?" selected":""}>${esc(v[0])} — ${esc(v[1])}`).join("")}</select>`).join("")+`<span class="l">Название шунта к ПМЖВ</span><select data-pzlvga data-pzf="" aria-label="Название шунта к ПМЖВ"><option value="0"${D.lvga?"":" selected"}>Маммарокоронарный шунт</option><option value="1"${D.lvga?" selected":""}>Шунт из левой внутренней грудной артерии</option></select>`;
$("#pzcz").checked=D.cz;$("#pzin").checked=D.intro;$("#pzfn").checked=D.fnl;{const f=$("#pzslow");f.placeholder=SLOWDEF;f.value=D.slow||""}$("#pzpv").innerHTML=prev();hints()};
let activeTab="rec";
const tab=t=>{activeTab=t;PZNEWSEEN(t);$("#pzmod").classList.toggle("pr-active",t==="rec");$("#pzdef").title=t==="rec"?"Восстановить рекомендации текущего пункта":"Восстановить названия и переключатели";$$("#pzmod [data-pzt]").forEach(b=>b.classList.toggle("on",b.dataset.pzt==t));$$("#pzmod [data-pzp]").forEach(p=>p.classList.toggle("off",p.dataset.pzp!=t))};
const open=()=>{const p=LS.pz||{};D={an:Object.assign({},p.an||{}),lvga:!!p.lvga,cz:PZ("cz"),intro:PZ("intro"),fnl:!!LS.fnl,slow:typeof p.slow=="string"?p.slow:"",recs:recSettings(p.recs)};PZRECS.open(D.recs);$("#cfgdd").hidden=true;tab("rec");draw();$("#pzmod").hidden=false;dismissNotice()};
const save=()=>{const an={};for(const f in D.an)if(D.an[f])an[f]=D.an[f];const pz={};if(D.lvga)pz.lvga=1;if(Object.keys(an).length)pz.an=an;if(!D.cz)pz.cz=0;if(!D.intro)pz.intro=0;{const v=(D.slow||"").trim();if(v&&v!==SLOWDEF)pz.slow=v}
const recommendations=recSettings(D.recs);if(Object.keys(recommendations).length)pz.recs=recommendations;
if(Object.keys(pz).length)LS.pz=pz;else delete LS.pz;if(D.fnl)LS.fnl=true;else delete LS.fnl;if(window.PERSIST)PERSIST();($("#pzmod").hidden=true,PZNEWR());ANSET(an);upd()};
// Сохраняем прежний ключ: уже погашенная подсказка не включается снова.
// Класс на documentElement переживает замену main при сбросе.
const noticeKey="kagPersonalizationSeen412", noticeClass="pz-attention", root=document.documentElement;
// 4.18: новинки в персонализации подсвечиваются по цепочке ⚙ → «персонализация» → вкладка → пункт,
// пока вкладку с новинкой не откроют (ключ на каждую новинку; «Сброс» не возвращает подсветку).
const PZNEW=[{key:"kagPzNew418slow",tab:"ot",sel:"#pzslow"}];
const pzPend=()=>PZNEW.filter(n=>{try{return localStorage.getItem(n.key)!=="1"}catch(_){return false}});
window.PZNEWR=()=>{const pend=pzPend();root.classList.toggle("pz-new",pend.length>0);$$("#pzmod [data-pzt]").forEach(b=>b.classList.toggle("pz-new-tab",pend.some(n=>n.tab==b.dataset.pzt)));PZNEW.forEach(n=>{const e=$(n.sel);if(e)e.classList.toggle("pz-new-item",pend.includes(n))})};
// открыли вкладку: запомнить и погасить ⚙, «персонализацию» и вкладку; сам пункт светится, пока окно открыто
window.PZNEWSEEN=t=>{const hit=pzPend().filter(n=>n.tab==t);if(!hit.length)return;hit.forEach(n=>{try{localStorage.setItem(n.key,"1")}catch(_){ERR(_)}const e=$(n.sel);if(e)e.classList.add("pz-new-item")});const pend=pzPend();root.classList.toggle("pz-new",pend.length>0);$$("#pzmod [data-pzt]").forEach(b=>b.classList.toggle("pz-new-tab",pend.some(n=>n.tab==b.dataset.pzt)))};
PZNEWR();
try{if(localStorage.getItem(noticeKey)!=="1")root.classList.add(noticeClass)}catch(_){ERR(_)}
const dismissNotice=()=>{
  if(!root.classList.contains(noticeClass))return;
  root.classList.remove(noticeClass);
  try{localStorage.setItem(noticeKey,"1")}catch(_){ERR(_)}
};
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;
if(t.closest("#pzb")){open();return}if(!t.closest("#pzmod"))return;
if(t.id=="pzmod"||t.closest("#pzno")){($("#pzmod").hidden=true,PZNEWR());return}if(t.closest("#pzok")){save();return}
if(t.closest("#pzdef")){if(activeTab==="rec")PZRECS.reset();else{Object.assign(D,{an:{},cz:true,intro:true,fnl:false,slow:""});draw()}return}const b=t.closest("[data-pzt]");if(b)tab(b.dataset.pzt)});
document.addEventListener("change",e=>{const t=e.target;if(!t.closest||!t.closest("#pzmod")||!D)return;if(t.hasAttribute("data-pzlvga")){D.lvga=t.value==="1";return}if(t.dataset.pzf){const v=+t.value;if(v)D.an[t.dataset.pzf]=v;else delete D.an[t.dataset.pzf];$("#pzpv").innerHTML=prev();hints();return}
if(t.id=="pzcz")D.cz=t.checked;else if(t.id=="pzin")D.intro=t.checked;else if(t.id=="pzfn")D.fnl=t.checked;else if(t.id=="pzslow")D.slow=t.value});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&!$("#pzmod").hidden)($("#pzmod").hidden=true,PZNEWR())});
window.PZOPEN=open;window.PZSAVE=save;})();
