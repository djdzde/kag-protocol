/* Подсветка и навигация работают только в демонстрационном экземпляре. */
(()=>{
'use strict';
const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>Array.from(r.querySelectorAll(s));
const titles={start:'Как начать',bif:'Бифуркация',ribbon:'Лента событий'};
const seenKey='kagTourSeen1';
if(!KAG_TOUR_DEMO){

 let state=null;
 const read=k=>{try{return localStorage.getItem(k)==='1'}catch(_){return false}};
 const write=(k,on)=>{try{on?localStorage.setItem(k,'1'):localStorage.removeItem(k)}catch(_){}};
 const keys={start:seenKey,quick:'kagQuickSeen1',bif:'kagBifTourSeen1',ribbon:'kagRibbonTourSeen1'};
 const seen=Object.fromEntries(Object.entries(keys).map(([k,v])=>[k,read(v)]));
 const hidden={start:read('kagHelpHiddenStart1'),quick:read('kagHelpHiddenQuick1')};
 const hideKey=k=>k==='start'?'kagHelpHiddenStart1':'kagHelpHiddenQuick1';
 window.KTHIDDEN=()=>hidden.start||hidden.quick;
 let pulse=!seen.start&&!hidden.start;
 // Следим за появлением блоков, а не за прокруткой или за очередным пересчётом текста.
 let visibleTours=new Set(),miniFrame=0;
 function syncMini(){
  miniFrame=0;const curr=new Set();
  for(const b of qa('[data-kt-tour]')){
   const k=b.dataset.ktTour;if(k!=='bif'&&k!=='ribbon')continue;
   const card=b.closest('.bifb'),id=k==='bif'?'bif:'+(card?.dataset.seq||''):k;
   const bounds=b.getBoundingClientRect();
   const visible=bounds.width>0&&bounds.height>0&&(k!=='ribbon'||(
    bounds.left>=0&&bounds.right<=innerWidth&&bounds.top>=0&&bounds.bottom<=innerHeight&&
    b.contains(document.elementFromPoint((bounds.left+bounds.right)/2,(bounds.top+bounds.bottom)/2))));

   if(visible)curr.add(id);
   if(seen[k]||!visible)b.classList.remove('kt-new');
   else if(!visibleTours.has(id))b.classList.add('kt-new');
  }
  visibleTours=curr;
 }
 function queueMini(){if(!miniFrame)miniFrame=requestAnimationFrame(syncMini)}
 function paint(){
  for(const k of Object.keys(hidden)){
   const wrap=q('[data-kt-label="'+k+'"]');if(!wrap)continue;
   wrap.hidden=hidden[k];wrap.classList.toggle('kt-seen',seen[k]);
  }
  const toggle=q('#kt-help-more'),menu=q('#kt-help-menu');
  if(toggle&&menu){
   toggle.hidden=hidden.quick&&hidden.start;
   for(const action of qa('[data-kt-dismiss]',menu))action.hidden=hidden[action.dataset.ktDismiss];
   if(toggle.hidden)closeHelp();
  }
  q('#kt-start')?.classList.toggle('kt-new',pulse&&!seen.start&&!hidden.start);
  window.TIPSYNC?.();
 }
 function closeHelp(restoreFocus=false){
  const menu=q('#kt-help-menu'),toggle=q('#kt-help-more');
  if(!menu||menu.hidden||!toggle)return;
  menu.hidden=true;toggle.setAttribute('aria-expanded','false');
  if(restoreFocus&&!toggle.hidden)toggle.focus({preventScroll:true});
 }
 function positionHelp(){
  const menu=q('#kt-help-menu'),toggle=q('#kt-help-more');
  if(!menu||menu.hidden||!toggle)return;
  const r=toggle.getBoundingClientRect(),m=menu.getBoundingClientRect();
  const x=Math.max(8,Math.min(r.left,innerWidth-m.width-8));
  const y=r.bottom+5+m.height<=innerHeight-8?r.bottom+5:Math.max(8,r.top-m.height-5);
  // Компенсация внутреннего масштаба генератора.
  const scale=typeof menu.currentCSSZoom==='number'?menu.currentCSSZoom:m.width/(menu.offsetWidth||m.width);
  menu.style.left=(x/(scale||1))+'px';menu.style.top=(y/(scale||1))+'px';
 }
 function toggleHelp(){
  const menu=q('#kt-help-menu'),toggle=q('#kt-help-more');
  if(!menu.hidden){closeHelp(true);return}
  menu.hidden=false;toggle.setAttribute('aria-expanded','true');positionHelp();
  q('button:not([hidden])',menu)?.focus({preventScroll:true});
 }
 addEventListener('resize',positionHelp,{passive:true});
 addEventListener('scroll',positionHelp,{capture:true,passive:true});
 document.addEventListener('focusin',e=>{if(!e.target.closest?.('#kt-help-more,#kt-help-menu'))closeHelp()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!q('#kt-help-menu')?.hidden){e.preventDefault();e.stopImmediatePropagation();closeHelp(true)}},true);
 function markSeen(k){
  if(k==='start')pulse=false;
  seen[k]=true;write(keys[k],true);paint();
  qa('[data-kt-tour="'+k+'"]').forEach(b=>b.classList.remove('kt-new'));
 }
 paint();queueMini();
 new MutationObserver(paint).observe(q('main'),{childList:true});
 const miniObserver=new MutationObserver(rs=>{
  if(rs.some(r=>r.type==='childList'||r.attributeName==='hidden'||r.target===document.body||
   r.target.matches?.('.srow,.bifb,.card.gs')))queueMini();
 });
 miniObserver.observe(q('main'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']});
 miniObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
 addEventListener('resize',queueMini,{passive:true});
 addEventListener('scroll',queueMini,{capture:true,passive:true});
 document.addEventListener('animationend',e=>{
  if(e.target.id==='kt-start'&&e.animationName==='kt-pulse'){pulse=false;paint()}
  if(e.animationName==='kt-pulse'&&e.target.matches?.('[data-kt-tour]'))e.target.classList.remove('kt-new');
 });
 function close(){
  if(!state)return;const {host,origin,timer}=state;state=null;clearTimeout(timer);
  host.close();host.remove();queueMini();
  if(origin.isConnected)origin.focus({preventScroll:true});
 }
 function open(kind,origin){
  if(state||!titles[kind])return;
  const host=document.createElement('dialog');host.id='kt-host';host.setAttribute('aria-label',titles[kind]);
  host.innerHTML='<iframe sandbox="allow-scripts" loading="eager"></iframe><div id="kt-loading"><p role="status">Открываю учебный пример…</p><button type="button">Закрыть</button></div>';
  const frame=q('iframe',host),load=q('#kt-loading',host);
  frame.title=titles[kind]+' — учебный пример';
  const token=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('');
  const z=q('#zmr')?.textContent||'',zoom=z.includes('авто')?'auto':String(window.ZM||1);
  const url=new URL(location.href);url.hash='kag-demo:'+kind+':'+token+':'+zoom;frame.src=url.href;
  const timer=setTimeout(()=>{q('p',load).textContent='Не удалось открыть учебный пример. Откройте скачанный HTML напрямую в браузере, не в предварительном просмотре.'},6500);
  state={host,frame,load,origin,token,timer,kind};document.body.append(host);host.showModal();queueMini();
  host.addEventListener('cancel',e=>{e.preventDefault();close()});
  q('button',load).addEventListener('click',close);
 }
 addEventListener('message',e=>{
  if(!state||e.source!==state.frame.contentWindow||e.data?.token!==state.token)return;
  if(e.data.kt==='ready'){clearTimeout(state.timer);markSeen(state.kind);state.load.hidden=true;state.frame.focus()}
  if(e.data.kt==='close')close();
 });
 document.addEventListener('click',e=>{
  if(e.target.closest?.('#kt-help-more')){e.preventDefault();e.stopImmediatePropagation();toggleHelp();return}
  const x=e.target.closest?.('[data-kt-dismiss]');
  if(!x&&!e.target.closest?.('#kt-help-menu'))closeHelp();
  if(x){
   e.preventDefault();e.stopImmediatePropagation();
   const k=x.dataset.ktDismiss;if(!Object.hasOwn(hidden,k))return;
   closeHelp();
   if(k==='start')pulse=false;
   if(k==='quick'){q('#qhp').hidden=true;q('#qhb').setAttribute('aria-expanded','false')}
   hidden[k]=true;write(hideKey(k),true);paint();
   const restore=q('#tipsb');window.TIPRESTOREPULSE?.();
   const more=q('#kt-help-more');(more.hidden?restore:more).focus({preventScroll:true});
   return;
  }
  if(e.target.closest?.('#tipsb')){
   const had=window.KTHIDDEN();
   for(const k of Object.keys(hidden))if(hidden[k]){hidden[k]=false;write(hideKey(k),false)}
   q('#tipsb').classList.remove('kt-restore-pulse');paint();
   if(had)q('[data-kt-label]:not([hidden]) > .sm')?.focus({preventScroll:true});
   return;
  }
  if(e.target.closest?.('#qhb')){if(q('#qhp').hidden)markSeen('quick');return}
  const b=e.target.closest?.('#kt-start,[data-kt-tour]');if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();open(b.id==='kt-start'?'start':b.dataset.ktTour,b);
 },true);
 return;
}
const [,kind,token]=location.hash.split(':');
const send=kt=>parent.postMessage({kt,token},'*');
const make=document.createElement('div');make.id='kt-layer';
make.innerHTML=`<div id="kt-shade"></div><svg id="kt-mask-layer" aria-hidden="true"><defs><mask id="kt-menu-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="white"/><rect id="kt-hole-1" fill="black" rx="8"/><rect id="kt-hole-2" fill="black" rx="8"/><rect id="kt-hole-3" fill="black" rx="8"/></mask></defs><rect width="100%" height="100%" fill="rgba(10,23,39,.67)" mask="url(#kt-menu-mask)"/></svg><div id="kt-mark"></div><div id="kt-mark-2"></div><div id="kt-mark-3"></div><svg id="kt-arrow" aria-hidden="true"><defs><marker id="kt-head" viewBox="0 0 12 12" markerWidth="7" markerHeight="7" refX="10" refY="6" orient="auto"><path d="M0 0L12 6L0 12z" fill="#8ed0ff"/></marker></defs><path id="kt-path" fill="none" stroke="#8ed0ff" stroke-width="3" marker-end="url(#kt-head)"/><path id="kt-path-2" fill="none" stroke="#8ed0ff" stroke-width="3" marker-end="url(#kt-head)"/><path id="kt-path-3" fill="none" stroke="#8ed0ff" stroke-width="3" stroke-linejoin="round" marker-end="url(#kt-head)"/></svg><button id="kt-hit" type="button" tabindex="-1" hidden></button><span id="kt-badge">УЧЕБНЫЙ ПРИМЕР · НЕ СОХРАНЯЕТСЯ</span><section id="kt-panel" role="dialog" aria-modal="true" aria-labelledby="kt-title"><div id="kt-progress"></div><div id="kt-content"><h2 id="kt-title" tabindex="-1"></h2><p id="kt-body"></p><p id="kt-example" hidden></p></div><div id="kt-actions"><button id="kt-back" type="button">Назад</button><button id="kt-next" type="button">Далее</button></div><button id="kt-close" type="button" title="Закрыть (Esc)" aria-label="Закрыть экскурсию">×</button></section>`;
document.body.append(make);
const mark=q('#kt-mark'),panel=q('#kt-panel'),path=q('#kt-path'),hit=q('#kt-hit'),next=q('#kt-next'),back=q('#kt-back'),head=q('#kt-title');
let i=0,now=null,target=null,raf=0;
const art=(k='pm')=>q('#arts .row[data-k="'+k+'"]');
const strow=(k='pm')=>q('.srow[data-k="'+k+'"]');
const stent=()=>q('.ent',strow());
const stentIcon=()=>q('.pd[data-pd="1"]',art());
const bib=()=>q('.bifb[data-src="pm"]');
const txt=()=>q('#o2').value;
const set=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))};
const showSt=()=>{if(!q('#stent').checked)q('#stent').click()};
const put=(k='pm',pos='1',sz='3015')=>{addSt(strow(k),pos);const e=qa('.ent',strow(k)).at(-1);if(sz)set(q('.ez',e),sz);upd();return e};
function seed(){
 q('#emenu')?.remove();q('#evpop')?.remove();window.BFCHX?.();window.INSAFT=null;
 window.RESET();if(typeof setTab==='function')setTab('in');
 set(q('.sg input[placeholder="С"]',art()),'80');
}
function demoMenu(){
 window.scrollTo({top:0,behavior:'instant'});
 const gear=q('#cfgm');if(q('#cfgdd').hidden)gear.click();
 return [q('#pzb'),q('#howb'),gear];
}
function out(sel){if(typeof setTab==='function')setTab('out');return q(sel)}
const niceLines=(source,rx)=>source.match(/[^.!?\n]+[.!?]/g)?.map(x=>x.trim()).filter(x=>rx.test(x)).slice(0,3).join('\n')||'';
const stExample=()=>niceLines(txt(),/имплантирован/);
const bifExample=()=>{
 const card=bib(),key=window.SEGBF?.[card?.dataset.seq],segments=window.SEGS?.o2;
 const lines=key&&segments?.v===txt()?segments.R.filter(r=>r[2]===key||r[2]==='pd'):[];
 // В демо один блок бифуркации: берём весь его фрагмент, а не только отдельные предложения.
 const body=lines?.length?segments.v.slice(lines[0][0],lines.at(-1)[1]):txt().split('\n\n')[0];
 return [q('#o6').value,body].filter(Boolean).join('\n\n');
};
const sampleRibbon=add=>{
 showSt();const a=put('pm','1','3015');put('ov','1','2518');if(!add)return a;
 const x=EVADD('ta','ov',1);upd();stMove((window.EVBY||{})[x.id],a,true);upd();
 return x;
};
const ribbonOrder=()=>niceLines(txt(),/имплантирован|тромбаспирац/i);
const start=[
 {n:1,title:'Введите процент стеноза',body:'Слева в строке артерии «П / С / Д» — поля ввода. П — проксимальная треть, С — средняя, Д — дистальная.',ex:'Введите 80 в поле «С» напротив ПМЖВ → стеноз средней трети ПМЖВ 80%.',prep:()=>q('.sg',art())},
 {n:2,title:'Добавьте стент в нужную треть',body:'Нажмите значок стента прямо под полем с «80» в строке ПМЖВ. Генератор сам включит режим ЧКВ и добавит стент в среднюю треть.',click:true,prep:stentIcon},
 {n:3,title:'Заполните карточку стента',body:'В карточке у артерии выберите модель и введите размер. Меню «+ ▾» на карточке открывает опции именно этого стента: например, диссекцию или гайд-экстензор.',ex:'3015 → 3,0 × 15 мм. Карточка у артерии и плитка в ленте — один стент.',prep:()=>{stentIcon().click();const field=q('.ez',stent());set(field,'3015');upd();return field}},
 {n:4,title:'Проверьте и скопируйте текст',body:'Каждая кнопка «Копировать» относится к своему блоку. Перед копированием сверьте настройки и находки: незаполненная артерия может выглядеть в тексте как «стенотического поражения не выявлено». В туре буфер не меняется.',ex:stExample,prep:()=>{showSt();put();return out('[data-c="o2"]')}},
 {n:5,title:'Свой текст',body:'Маленький плюс рядом с «Копировать» добавляет собственную вставку в нужное место. Синий курсор показывает допустимую границу между словами. Тонкая рамка не копируется; если исходный фрагмент исчезнет, вставку можно разместить заново.',prep:()=>{showSt();put();return out('[data-own-add="o2"]')}},
 {n:6,title:'Аномалии коронарных артерий',body:'Нажмите треугольник рядом с «типом кровоснабжения» и укажите подтверждённое отхождение. Ход можно оставить пустым. Редкие варианты предназначены только для описания КАГ.',prep:()=>q('#kag-anomaly-toggle')},
 {n:7,title:'Персонализация и инструкция',body:'Откройте шестерёнку. В «Персонализации» можно настроить генератор под себя. В «Как это работает» — подробная инструкция с примерами.',prep:demoMenu},
 {n:8,title:'Контакты и обратная связь',body:'Нажмите на номер версии. В открывшемся окне можно найти контакты, сообщить об ошибке или предложить улучшение.',prep:()=>q('#ver')}
];
function seedQuick(){
 showSt();row("dv").classList.remove("hid");upd();const e=put();return q("label:has(>.ebf)",e);
}
function seedBif(withK=false){
 // Direct checkbox activation is synthetic; a label may create a trusted
 // follow-up click that the teaching sandbox correctly blocks (Chromium 131).
 q(".ebf",seedQuick()).click();const card=bib();
 if(card.classList.contains("fold14"))q(".foldButton14",card).click();
 const kk=q(".kk",card);
 if(withK){if(!kk.checked)kk.click();set(q(".k1",card),"2,5");set(q(".k2",card),"2,0")}
 upd();return card;
}
function seedWizard(phase){
 showSt();row("dv2").classList.remove("hid");upd();
 q('.srow[data-k=pm] [data-addbf=pm]').click();
 q('#bfch [data-bfch-s=dv2]')?.click();
 q('#bfch [data-bfch-i="1"]').click();
 if(phase==='technique')return q('#bfch [data-bfch-t=cul]');
 q('#bfch [data-bfch-t=cul]').click();
 if(phase==='stent')return q('#bfch .wform [name=end]')?.parentElement||q('#bfch .wform [name=loc]')?.parentElement;
 for(const size of ['2520','3028']){
  const form=q('#bfch .wform');set(q('[name=size]',form),size);form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
 }
 const body=q('#bfch .dil13');
 if(phase==='pre')return q('.bpre2-add',body);
 const kk=q('[name=kk]',body);if(!kk.checked)kk.click();
 return q('.kiss-add',body);
}
const bif=[
 {n:1,title:"Быстрое провизорное стентирование",body:"В заполненной карточке стента включите Provisional. Для единственной подходящей ветви сразу создаётся карточка бифуркации; если ветвей несколько, выберите нужную. Исходный стент и его локализация сохраняются.",ex:"Учебный пример: ПМЖВ — основная, ДВ — боковая.",click:true,prep:seedQuick},
 {n:2,title:"Киссинг только по факту",body:"Новая карточка Provisional создаётся с выключенным киссингом. Выключать «Киссинг» дополнительно не нужно. «Изменить» открывает мастер техники и направления; при переходе к двухстентовой технике переключатель Provisional исчезает.",ex:"Сейчас киссинг не выполнялся.",prep:()=>q(".kc",seedBif(false))},
 {n:3,title:"Добавьте киссинг, если выполнен",body:"Включите «Киссинг» и укажите БК по названиям ветвей. При двух киссингах «+» добавляет независимый промежуточный. Второй БК предилатации добавляется отдельным «+».",ex:"Пример: один стент в ПМЖВ и киссинг ПМЖВ и ДВ.",prep:()=>q(".kc",seedBif(true))},
 {n:4,title:"Выберите именно нужную ветвь",body:"В мастере выбрана ДВ-2 и инвертированное направление. На схеме остаются выбранные ветви; синий и янтарный обозначают роли стентов, а не анатомическое направление. При аномальном отхождении мастер предлагает только поддерживаемые реальные развилки.",ex:"Учебный пример: инвертированный culotte ПМЖВ–ДВ-2.",prep:()=>seedWizard('technique')},
 {n:5,title:"Заполните новый стент",body:"Названия относятся к реальной анатомической ветви. У нового стента уже указаны модель, давление имплантации и локализация; размер заполните вручную. Список моделей общий с обычными карточками. Guidezilla отмечают отдельно в карточке каждого установленного стента.",prep:()=>seedWizard('stent')},
 {n:6,title:"Второй баллон предилатации",body:"В мастере на шаге дилатации нажмите плюс у предилатации, если использован второй БК. Укажите его диаметр и давление; крестик убирает второй БК.",prep:()=>seedWizard('pre')},
 {n:7,title:"Отдельный промежуточный киссинг",body:"В технике с двумя киссингами плюс позволяет отдельно указать промежуточные БК. Подписи обозначают реальные ветви. Без отдельной пары оба этапа используют общие параметры. Для DK-crush киссинг обязателен. В обычном crush без киссинга остаётся поле БК для сминания.",prep:()=>seedWizard('kiss')},
 {n:8,title:"Редактирование карточки",body:"Изменить открывает мастер. Успешное сохранение пересоздаёт только стенты этой бифуркации; параметры введите заново. Отмена сохраняет прежнюю группу, Ctrl+Z после сохранения возвращает её. Изменение полей киссинга и ПОТ в самой карточке не пересоздаёт стенты. При Provisional исходно непоражённая боковая ветвь не добавляется автоматически в ВСУЗИ / ОКТ до вмешательства (кроме ствола ЛКА).",prep:()=>q('.bf-edit',seedBif(true))},
 {n:9,title:"Сверьте описание",body:"Проверьте, какие сосуды и действия попали в протокол. Ниже учебный пример с явно включённым киссингом.",long:true,ex:bifExample,prep:()=>{seedBif(true);return out('[data-c="o2"]')}}
];
const ribbon=[
 {n:1,title:'Вставьте событие в нужный момент',body:'Маленький «+» на плитке вставляет событие после неё. Кнопка «+ стент / событие» в конце ленты добавляет его в конец. «Далее» покажет событие между двумя стентами.',ex:'Пример: стент ПМЖВ → тромбаспирация ОВ → стент ОВ.',prep:()=>{const a=sampleRibbon(false),p=q('#stline .mb[data-seq="'+a.dataset.seq+'"]');p?.classList.add('kt-demo-pill');return p?.querySelector('[data-ins]')||p}},
 {n:2,title:'Сверьте порядок в тексте',body:'Плитка события стоит между двумя стентами. Порядок ленты задаёт, в какой последовательности действия попадут в протокол. Плитка стента и его карточка у артерии — одна запись.',ex:ribbonOrder,prep:()=>{sampleRibbon(true);return q('#stline')}}
];
const steps={start,bif,ribbon}[kind];
// The teaching frame is independent of the app zoom. Re-read viewport-space
// geometry while the demo is open: wizard height/padding, scrolling and
// responsive disclosures can move a target without firing resize on it.
// Track clipped ancestors too, never highlight a control behind a scroller.
let lastGeometry='';
function targetBoxes(){
 return (Array.isArray(target)?target:[target]).filter(e=>e?.isConnected).map(e=>{
  const r=e.getBoundingClientRect();let {left,top,right,bottom}=r;
  for(let a=e.parentElement;a&&a!==document.body&&a!==document.documentElement;a=a.parentElement){
   const cs=getComputedStyle(a),clipX=/^(auto|scroll|hidden|clip)$/.test(cs.overflowX),clipY=/^(auto|scroll|hidden|clip)$/.test(cs.overflowY);
   if(!clipX&&!clipY)continue;
   const b=a.getBoundingClientRect(),z=a.currentCSSZoom||1,l=b.left+a.clientLeft*z,t=b.top+a.clientTop*z;
   if(clipX){left=Math.max(left,l);right=Math.min(right,l+a.clientWidth*z)}
   if(clipY){top=Math.max(top,t);bottom=Math.min(bottom,t+a.clientHeight*z)}
  }
  return {left,top,right,bottom,width:right-left,height:bottom-top};
 }).filter(r=>r.width>0&&r.height>0&&r.bottom>4&&r.top<innerHeight-4&&r.left<innerWidth-4&&r.right>4);
}
const targetWizard=()=>Array.isArray(target)?null:target?.closest('#bfch .card');
function geometry(){
 const boxes=targetBoxes(),wr=targetWizard()?.getBoundingClientRect();
 return {boxes,wr,key:JSON.stringify([innerWidth,innerHeight,...boxes.map(r=>[r.left,r.top,r.right,r.bottom]),wr&&[wr.left,wr.top,wr.right,wr.bottom]])};
}
function watchGeometry(){
 const g=geometry();if(g.key!==lastGeometry)position(g);
 requestAnimationFrame(watchGeometry);
}
function position(g=geometry()){
 lastGeometry=g.key;
 raf=0;const w=innerWidth,h=innerHeight,margin=11,clamp=(n,l,u)=>Math.max(l,Math.min(n,u));
 const path2=q('#kt-path-2'),path3=q('#kt-path-3');path2.removeAttribute('d');path3.removeAttribute('d');
 const limit=r=>({left:Math.max(4,r.left-5),top:Math.max(4,r.top-5),right:Math.min(w-4,r.right+5),bottom:Math.min(h-4,r.bottom+5)});
 const boxes=g.boxes;
 const rect=boxes.length?{left:Math.min(...boxes.map(r=>r.left)),top:Math.min(...boxes.map(r=>r.top)),right:Math.max(...boxes.map(r=>r.right)),bottom:Math.max(...boxes.map(r=>r.bottom)),width:1,height:1}:null;
 make.classList.toggle('kt-two',boxes.length>1);make.classList.toggle('kt-three',boxes.length>2);
 if(!rect||!rect.width||!rect.height||rect.bottom<20||rect.top>h-8||rect.right<2||rect.left>w-2){
  make.classList.add('kt-no-target');path.removeAttribute('d');hit.hidden=true;
  panel.style.left=(w-panel.offsetWidth)/2+'px';panel.style.top=Math.max(34,(h-panel.offsetHeight)/2)+'px';return;
 }
 make.classList.remove('kt-no-target');
 const x=Math.max(4,rect.left-5),y=Math.max(4,rect.top-5),x2=Math.min(w-4,rect.right+5),y2=Math.min(h-4,rect.bottom+5);
 const style=(o,l,t,wi,he)=>Object.assign(o.style,{left:l+'px',top:t+'px',width:(wi-l)+'px',height:(he-t)+'px'});
 if(boxes.length>1){
  [mark,q('#kt-mark-2'),q('#kt-mark-3')].forEach((el,j)=>{
   const hole=q('#kt-hole-'+(j+1));if(!boxes[j]){hole.setAttribute('width',0);return}
   const b=limit(boxes[j]);
   style(el,b.left,b.top,b.right,b.bottom);
   for(const [key,val] of Object.entries({x:b.left,y:b.top,width:b.right-b.left,height:b.bottom-b.top}))hole.setAttribute(key,val);
  });
 }else style(mark,x,y,x2,y2);
 hit.hidden=!now.click;
 if(now.click)style(hit,x,y,x2,y2);
 // Wizard steps should leave the entire form visible where there is room.
 const wr=g.wr;
 const outside=wr?{left:wr.left-margin-18,right:w-margin-wr.right-18}:null;
 const outsideSide=outside&&Math.max(outside.left,outside.right)>=220?(outside.right>=outside.left?'right':'left'):null;
 panel.style.width=outsideSide?Math.min(345,Math.floor(outside[outsideSide]))+'px':'';
 const pw=panel.offsetWidth,ph=panel.offsetHeight,cx=(x+x2)/2,cy=(y+y2)/2;
 let bx=clamp(cx-pw/2,margin,w-pw-margin),by=0,ax,ay,tx,ty;
 if(outsideSide==='right'){bx=wr.right+18;by=clamp(cy-ph/2,38,h-ph-margin);ax=bx;ay=clamp(cy,by+12,by+ph-12);tx=x2+2;ty=cy}
 else if(outsideSide==='left'){bx=wr.left-pw-18;by=clamp(cy-ph/2,38,h-ph-margin);ax=bx+pw;ay=clamp(cy,by+12,by+ph-12);tx=x-2;ty=cy}
 else if(x2+24+pw<=w-margin){bx=x2+24;by=clamp(cy-ph/2,38,h-ph-margin);ax=bx;ay=clamp(cy,by+12,by+ph-12);tx=x2+2;ty=cy}
 else if(x-pw-24>=margin){bx=x-pw-24;by=clamp(cy-ph/2,38,h-ph-margin);ax=bx+pw;ay=clamp(cy,by+12,by+ph-12);tx=x-2;ty=cy}
 else if(y2+22+ph<=h-margin){by=y2+22;ax=clamp(cx,bx+12,bx+pw-12);ay=by;tx=cx;ty=y2+2}
 else {by=clamp(y-ph-22,38,h-ph-margin);ax=clamp(cx,bx+12,bx+pw-12);ay=by+ph;tx=cx;ty=y-2}
 panel.style.left=bx+'px';panel.style.top=by+'px';
 if(boxes.length>2){
  const g=limit(boxes[2]),gx=(g.left+g.right)/2,gy=(g.top+g.bottom)/2;
  if(g.bottom+10<by){
   const sx=clamp(gx,bx+15,bx+pw-15),ry=(g.bottom+by)/2;
   path3.setAttribute('d','M'+sx+' '+(by-2)+' V'+ry+' H'+gx+' V'+(g.bottom+2));
  }else if(g.left>bx+pw+15||g.right<bx-15){
   const right=g.left>bx+pw,edge=right?bx+pw:bx,end=right?g.left-2:g.right+2,ry=clamp(gy,by+10,by+ph-10);
   path3.setAttribute('d','M'+edge+' '+ry+' L'+end+' '+gy);
  }else if(g.top>by+ph+10){
   const sx=clamp(gx,bx+15,bx+pw-15);
   path3.setAttribute('d','M'+sx+' '+(by+ph+2)+' L'+gx+' '+(g.top-2));
  }
 }
 if(boxes.length>1&&(ax===bx||ax===bx+pw)){
  const fromLeft=ax===bx+pw;
  [path,path2].forEach((el,j)=>{
   const r=limit(boxes[j]),dy=(r.top+r.bottom)/2,dx=fromLeft?r.left-2:r.right+2;
   const sy=clamp(dy,by+14,by+ph-14);
   if(Math.abs(dx-ax)>15)el.setAttribute('d','M'+ax+' '+sy+'L'+dx+' '+dy);else el.removeAttribute('d');
  });
  return;
 }
 if(Math.abs(ay-ty)+Math.abs(ax-tx)>15&&!(tx>bx&&tx<bx+pw&&ty>by&&ty<by+ph))path.setAttribute('d','M'+ax+' '+ay+'L'+tx+' '+ty);
 else path.removeAttribute('d');
}
const schedule=()=>{if(!raf)raf=requestAnimationFrame(()=>position())};
function render(){
 now=steps[i];seed();target=now.prep();
 const largest=steps.at(-1).n;
 q('#kt-progress').textContent=titles[kind]+' · '+now.n+' из '+largest;
 head.textContent=now.title;q('#kt-body').textContent=now.body;panel.classList.toggle('kt-long',!!now.long);
 const sample=q('#kt-example'),str=typeof now.ex==='function'?now.ex():now.ex;
 sample.textContent=str||'';sample.hidden=!str;
 back.disabled=i===0;back.hidden=i===0;next.textContent=i===steps.length-1?'Вернуться к протоколу':'Далее';
 hit.setAttribute('aria-label',now.title);
 if(target&&!Array.isArray(target))target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
 q('#kt-content').scrollTop=0;head.focus({preventScroll:true});position();
}
const advance=()=>{if(i+1>=steps.length)send('close');else{i++;render()}};
next.addEventListener('click',advance);hit.addEventListener('click',advance);
back.addEventListener('click',()=>{if(i){i--;render()}});
q('#kt-close').addEventListener('click',()=>send('close'));
document.addEventListener('click',e=>{if(e.isTrusted&&!e.target.closest?.('#kt-panel,#kt-hit')){e.stopImmediatePropagation();e.preventDefault()}},true);
make.addEventListener('click',e=>e.stopPropagation());
document.addEventListener('keydown',e=>{
 if(!e.isTrusted)return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();send('close');return}
 if(e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();const buttons=qa('#kt-panel button:not([hidden]):not(:disabled)');const n=buttons.indexOf(document.activeElement);
 buttons[(n<0?(e.shiftKey?buttons.length-1:0):(n+(e.shiftKey?-1:1)+buttons.length)%buttons.length)].focus();return}
 e.stopImmediatePropagation();if(!e.target.closest?.('#kt-panel'))e.preventDefault();
},true);
document.addEventListener('copy',e=>e.preventDefault(),true);
addEventListener('scroll',schedule,{passive:true,capture:true});addEventListener('resize',()=>{if(target&&!Array.isArray(target))target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});schedule()},{passive:true});
render();requestAnimationFrame(watchGeometry);send('ready');
})();
