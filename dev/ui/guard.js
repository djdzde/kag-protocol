// Аудитор интерфейса: снимает «паспорт» всех видимых элементов в типовых состояниях и сравнивает с эталоном guard_base.json.
// Правила: высоты/шрифты из допустимых наборов, подсказки у значков, обрезка текста, вертикальная симметрия соседей, «прыгающий» интерфейс (сдвиги при переключении), окна выпадающих списков (в экране, не выше трети, в масштабе страницы).
// Ширина содержимого поля — от offsetWidth (в Chromium 158 clientWidth у <input> уже без отступов).
// Этап 6: все допуски, наборы и исключения — в справочнике rules.json (R1–R9); здесь только способы замера. `node guard.js rules` — список правил словами.
const {chromium}=require('playwright');const auditTour=require('./tour-icons.js');const auditHelp=require('./help-menu.js');const auditModes=require('./mode-labels.js');const {pathToFileURL}=require('url');const INK=require('./inkm3.js');const PL=require('./plex.js');const fs=require('fs');const MODE=process.argv[2]||'check';
const RU=JSON.parse(fs.readFileSync(__dirname+'/rules.json','utf8'));
// замечание правила r: не выводится, если в нём есть строка из «исключения» этого правила
const keep=(r,t)=>!(RU[r].исключения||[]).some(x=>t.includes(x));
if(MODE=='rules'){for(const [k,v] of Object.entries(RU)){if(k[0]=='_')continue;console.log('\n'+k+' — '+v.что);for(const [a,b] of Object.entries(v))if(a!='что')console.log('   '+a+': '+(typeof b=='object'?JSON.stringify(b):b))}process.exit(0)}
const KAG=pathToFileURL(process.env.KAG||'/mnt/user-data/outputs/kag2.html').href;
const guideRule=RU.R11_крестики_тура,modeRule=RU.R12_надписи_режима;
async function modeIssues(p){
 const el=p.locator('#km-toggle');if(!(await el.count()))return [];
 await el.click();
 try{return await p.evaluate(auditModes,modeRule)}finally{await el.click()}
}
async function helpIssues(p){
 const el=p.locator('#kt-help-more');if(!(await el.count())||!(await el.isVisible()))return [];
 await el.click();
 try{return await p.evaluate(auditHelp,RU.R13_меню_подсказок)}finally{await p.keyboard.press('Escape')}
}
if(MODE==='tour'){
 (async()=>{const b=await chromium.launch();let n=0;
 try{for(const z of guideRule.масштабы){
  const [w,h]=RU.среда.окно_px,p=await b.newPage({viewport:{width:Math.round(w/z),height:Math.round(h/z)},deviceScaleFactor:z,offline:true,reducedMotion:'reduce'});
  await p.goto(KAG);
  if(!(await p.locator('[data-kt-label]').count()))throw Error('в этой сборке нет подсказок тура');
  if(process.env.TOUR_TEST_SHIFT)await p.addStyleTag({content:'[data-kt-dismiss="quick"] svg,#kt-help-more svg {transform: translate(3px, 2px)!important}'});
  for(const x of await ((await p.locator('#kt-help-more').count())?helpIssues(p):p.evaluate(auditTour,guideRule))){console.log(Math.round(z*100)+'%: '+x);n++}
  if(process.env.MODE_TEST_SHIFT)await p.addStyleTag({content:'[data-kmode=dual] .km-doc svg {transform:translateY(4px)!important}'});
  for(const x of await modeIssues(p)){console.log(Math.round(z*100)+'%: '+x);n++}
  await p.close();
 }}finally{await b.close()}
 console.log('Подсказки тура и меню режима — замечаний: '+n);process.exitCode=n?1:0;
 })().catch(e=>{console.error(e.message);process.exitCode=2});
}else{
const STATES={
 empty:async()=>{document.getElementById('addt').click()},
 stent:async()=>{const H=ETR.H;await H.on('stent');await H.on('frk');await H.v('ov',1,'80');await H.pd('ov',3);await H.v('pm',0,'85');await H.v('pm',1,'90');await H.v('dv',0,'80');await H.pd('pm',1);await H.pd('dv',1);await H.bif('pm');await H.bs(0,'bt','T');await H.f('ez',['3018','2515','3015']);upd();document.querySelectorAll('#arts .row .mo').forEach((m,i)=>{if(i<2)m.click()});const sp=document.querySelector('.stpb[data-stpop]');if(sp)sp.click()},
 tor:async()=>{const H=ETR.H;await H.on('synon');await H.on('calL');await H.on('calLv');await H.on('calR');await H.v('pka',2,'80');document.querySelector('#arts .row[data-k=pka] .mo').click();await H.r('pka','tor');await H.r('pka','tsg',2);upd()},
 pz:async()=>{PZOPEN();document.querySelector('[data-pzt=an]').click();const s=document.querySelector('#pzan select[data-pzf=pm]');s.value='2';s.dispatchEvent(new Event('change',{bubbles:true}))},
 pzo:async()=>{PZOPEN();document.querySelector('[data-pzt=ot]').click()},
 ae:async()=>{const H=ETR.H;await H.v('pka',1,'70');document.querySelector('#arts .row[data-k=pka] .mo').click();await H.r('pka','ane');await H.r('pka','asg',1);await H.r('pka','ect');await H.r('pka','esg',0);await H.r('pka','ath');document.querySelector('#arts .row[data-k=pka] .adm').value='8';await H.r('pm','ane');upd()},
 oks:async()=>{const H=ETR.H;await H.on('stent');await H.on('oks');await H.v('pm',0,'85');await H.pd('pm',1);await H.f('ez',['3018']);await H.ev('ac',null,{ada:'8',adm:'sp'});upd();const m=document.querySelector('#stline .mb');if(m)m.click()},
};
(async()=>{const b=await chromium.launch();const all={};const issues=[];
for(const Z of RU.среда.масштабы||[1])for(const st of RU.среда.состояния){const ZP=Z==1?'':Math.round(Z*100)+'% ';const fn=STATES[st];if(!fn){console.log('СТОП: в guard.js нет состояния «'+st+'» из rules.json');process.exit(2)}const p=await b.newPage({viewport:{width:Math.round(RU.среда.окно_px[0]/Z),height:Math.round(RU.среда.окно_px[1]/Z)},deviceScaleFactor:RU.среда.масштаб_снимка*Z});await PL(p);await p.goto(KAG);await p.waitForTimeout(1200);if(!(await p.evaluate(()=>document.fonts.check('14px "IBM Plex Sans"','ПСДпсд')))){console.log('СТОП: шрифт IBM Plex Sans не загрузился — проверка недостоверна');process.exit(2)}await p.evaluate(`(${fn.toString()})()`);await p.addStyleTag({content:'#tip{display:none!important}'});await p.waitForTimeout(400);await p.mouse.move(1,1);
 const r=await p.evaluate(RU=>{const vis=e=>{const s=getComputedStyle(e);if(s.display=='none'||s.visibility=='hidden')return false;const r=e.getBoundingClientRect();return r.width>1&&r.height>1};
  const ctx=e=>e.closest('.row')?'row':e.closest('.bifb')?'bif':e.closest('#stline')?'stline':e.closest('.line.acl')?'acl':e.closest('.ent')?'ent':(e.closest('.card')?.querySelector('h2')?.firstChild?.textContent||'').trim().slice(0,12);
  const sig=e=>{const cls=typeof e.className=='string'?e.className.trim().split(/\s+/).filter(c=>!RU.R1_размеры.не_различать_классы.includes(c)).sort().slice(0,3).join('.'):'';return e.tagName+(cls?'.'+cls:'')+'@'+ctx(e)};
  const C=[...document.querySelectorAll('button:not(.gt),label.c,label.tdeg,select,input:not([type=checkbox]):not([type=radio]):not([type=hidden]),.bnum')].filter(vis).filter(e=>!(e.tagName=='INPUT'&&getComputedStyle(e).position=='absolute'&&getComputedStyle(e).opacity=='0'));
  const pass={},iss=[],I={R2_подсказки:[],R3_обрезка:[],R4_соседи:[]};
  C.forEach(e=>{const s=getComputedStyle(e),R=e.getBoundingClientRect(),k=sig(e);const v={h:Math.round(R.height),fs:s.fontSize,rad:s.borderTopLeftRadius};(pass[k]=pass[k]||{});const vk=v.h+'|'+v.fs+'|'+v.rad;pass[k][vk]=1;
   const t=(e.innerText||'').trim();if(e.tagName=='BUTTON'&&t.length<=RU.R2_подсказки.макс_знаков&&!e.title&&!e.getAttribute('aria-label')&&!e.closest('[title]'))I.R2_подсказки.push('нет подсказки: '+k+' «'+t+'»');
   if(e.tagName=='SELECT'){const o=e.selectedOptions[0];if(o){const c=document.createElement('canvas').getContext('2d');c.font=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;const w=c.measureText(o.text).width,inner=e.offsetWidth-parseFloat(s.borderLeftWidth)-parseFloat(s.borderRightWidth)-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)-RU.R3_обрезка.место_под_стрелку_px;if(w>inner+RU.R3_обрезка.допуск_px)I.R3_обрезка.push('обрезан текст: '+k+' «'+o.text.slice(0,30)+'»')}}
   else if(e.scrollWidth>e.clientWidth+RU.R3_обрезка.допуск_px&&s.overflow!='visible'&&e.tagName!='INPUT')I.R3_обрезка.push('обрезан текст: '+k);});
  // вертикальная симметрия соседей в одной строке
  new Set(C.map(e=>e.parentElement)).forEach(pa=>{const K=[...pa.children].filter(x=>C.includes(x));for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++){const a=K[i].getBoundingClientRect(),c=K[j].getBoundingClientRect();const ov=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top);if(ov>Math.min(a.height,c.height)*RU.R4_соседи.доля_перекрытия){const d=Math.abs((a.top+a.bottom)/2-(c.top+c.bottom)/2);if(d>=RU.R4_соседи.допуск_px)I.R4_соседи.push('сдвиг '+d.toFixed(1)+'px: '+sig(K[i])+' / '+sig(K[j]))}}});
  return {pass,I}},RU);
 r.iss=[];for(const [k,a] of Object.entries(r.I))a.forEach(x=>{if(keep(k,x))r.iss.push(x)});
 if(await p.locator('#kt-help-more').count()){if(st==='empty')for(const x of await helpIssues(p)){if(keep('R13_меню_подсказок',x))r.iss.push(x)}}else for(const x of await p.evaluate(auditTour,guideRule)){if(keep('R11_крестики_тура',x))r.iss.push(x)}
 if(st==='empty')for(const x of await modeIssues(p)){if(keep('R12_надписи_режима',x))r.iss.push(x)}
 // правило R5 (rules.json): заглавные/цифры, одиночные строчные и значки, строчные слова — по центру рамки; тумблер переключателя — отдельно. Допуски и история — в rules.json.
 // Замер вычитанием снимков (inkm3.js): рамка, заливка и скругления не мешают. Шрифт IBM Plex Sans встроен в файл (4.02) — проверяется ровно то, что видят все.
 // Буквы с «ножками» не проверяются (список — rules.json)
 {const C5=RU.R5_центровка,esc=x=>x.replace(/[\]\\^-]/g,'\\$&');const els=[];for(const h of await p.$$(C5.элементы)){const ok=await h.evaluate((e,C5)=>{const NO=new RegExp('['+C5.no+']'),SY=new RegExp('^['+C5.sy+']$');const t=e.innerText.trim();const s=getComputedStyle(e);const cap=/^(\+ )?[A-ZА-ЯЁ0-9][A-ZА-ЯЁ0-9 ,.\-–]*$/.test(t)&&/[A-ZА-ЯЁ0-9]/.test(t)&&!NO.test(t),xh=/^[авгежзиклмнопстхчшъыьэюяacemnorsuvwxz ·.,\-]+$/.test(t)&&t.replace(/[^а-яa-z]/g,'').length>0;const R_=e.getBoundingClientRect(),hit=document.elementFromPoint(R_.left+R_.width/2,R_.top+R_.height/2);const sym=SY.test(t)&&parseFloat(s.fontSize)>=C5.minf;return (cap||xh||sym)&&R_.height>0&&!!hit&&(e.contains(hit)||hit.contains(e))},{no:esc(C5.не_проверять_буквы),sy:esc(C5.значки),minf:C5.мин_шрифт_значка_px});if(ok)els.push(h)}
  const SYM=new RegExp('[а-яa-z'+esc(C5.значки)+']'),add5=t=>{if(keep('R5_центровка',t))r.iss.push(t)};
  for(const x of await INK(p,els)){if(x.off!=null&&Math.abs(x.off)>(/[а-яa-z]{2}/.test(x.txt)?C5.строчные_слова_px:SYM.test(x.txt)?C5.одиночная_строчная_и_значки_px:C5.заглавные_и_цифры_px))add5('буквы не по центру ('+(x.off>0?'ниже':'выше')+' на '+Math.abs(x.off)+' px): «'+x.txt+'»');if(x.tog!=null&&Math.abs(x.tog)>C5.тумблер_px)add5('тумблер не по центру ('+(x.tog>0?'ниже':'выше')+' на '+Math.abs(x.tog)+' px): «'+x.txt+'»')}}
 // правило R10 (этап 6): текст в полях ввода (цифры, заглавные) — по центру рамки поля; рамка — само поле или ближайший из R10.рамка
 {const C=RU.R10_текст_в_полях,{PNG}=require('pngjs');await p.addStyleTag({content:'.__q_b{border-color:transparent!important;box-shadow:none!important;outline:none!important}.__q_t{color:transparent!important;-webkit-text-fill-color:transparent!important}input,textarea{caret-color:transparent!important}'});
  await p.evaluate(()=>{const a=document.activeElement;if(a&&a.blur)a.blur();getSelection().removeAllRanges()});
  const ids=await p.evaluate(C=>{const NO=new RegExp('['+C.не_проверять_буквы+']'),OK=new RegExp(C.значения);let n=0;return [...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden])')].filter(i=>i.offsetParent&&getComputedStyle(i).visibility!='hidden'&&OK.test(i.value)&&!NO.test(i.value)).map(i=>{const fr=parseFloat(getComputedStyle(i).borderTopWidth)>0?i:i.closest(C.рамка);if(!fr)return null;n++;i.dataset.q10=n;fr.dataset.q10f=n;return {n,nm:(i.id?'#'+i.id:'.'+((i.className||'').split(' ')[0]||'поле'))+(fr!==i?' в '+(fr.className||fr.tagName).toString().split(' ')[0]:''),v:i.value}}).filter(Boolean)},C);
  for(const q of ids){const I=await p.$('[data-q10="'+q.n+'"]'),Fm=await p.$('[data-q10f="'+q.n+'"]');await I.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(20);
   const g=await Fm.evaluate(e=>{const r=e.getBoundingClientRect();return{x:Math.max(0,Math.floor(r.x)-3),y:Math.max(0,Math.floor(r.y)-3),width:Math.ceil(r.width)+7,height:Math.ceil(r.height)+7}});
   const shot=async(e,c)=>{if(c)await e.evaluate((x,c)=>x.classList.add(c),c);const im=PNG.sync.read(await p.screenshot({clip:g,scale:'device'}));if(c)await e.evaluate((x,c)=>x.classList.remove(c),c);return im};
   /* запятая уходит ниже строки, как «ножки» Д/Ц — на время замера заменяется точкой (без событий, значение восстанавливается) */const cm=C.запятая_как_точка&&q.v.includes(',');if(cm)await I.evaluate(e=>{e.value=e.value.replace(/,/g,'.')});
   const A=await shot(),B=await shot(Fm,'__q_b'),T=await shot(I,'__q_t'),W=A.width,H=A.height;if(cm)await I.evaluate((e,v)=>{e.value=v},q.v);
   const rows=X=>{let t=H,bb=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(Math.abs(A.data[i]-X.data[i])+Math.abs(A.data[i+1]-X.data[i+1])+Math.abs(A.data[i+2]-X.data[i+2])>60){if(y<t)t=y;if(y>bb)bb=y;break}}return bb<0?null:[t,bb+1]};
   const fr=rows(B),tr=rows(T);if(!fr||!tr)continue;const off=+(((tr[0]+tr[1])/2-(fr[0]+fr[1])/2)/(RU.среда.масштаб_снимка*Z)).toFixed(2);
   if(Math.abs(off)>C.допуск_px){const t='текст в поле не по центру ('+(off>0?'ниже':'выше')+' на '+Math.abs(off)+' px): '+q.nm+' «'+q.v+'»';if(keep('R10_текст_в_полях',t))r.iss.push(t)}}}
 // правило 5: щелчок по центру кнопки попадает в саму кнопку (не во вложенный элемент)
 {const bad=await p.evaluate(mn=>[...document.querySelectorAll('button')].filter(b=>{if(!b.offsetParent)return false;const r=b.getBoundingClientRect();if(r.width<mn||r.height<mn)return false;const has=b.id||[...b.attributes].some(a=>a.name.startsWith('data-'));if(!has)return false;const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return h&&h!==b&&b.contains(h)}).map(b=>'щелчок по «'+b.textContent.trim().slice(0,20)+'» попадает во вложенный элемент, а не в кнопку'),RU.R6_щелчок.мин_размер_px);bad.forEach(x=>{if(keep('R6_щелчок',x))r.iss.push(x)})}
 // правило 4: «худшие» значения помещаются в поля ввода
 {const W=RU.R7_худшие_значения.поля,tol=RU.R7_худшие_значения.допуск_px;
  const bad=await p.evaluate(([W,tol])=>{const c=document.createElement('canvas').getContext('2d');const out=[];for(const [k,v] of Object.entries(W)){document.querySelectorAll(/^[#.]/.test(k)?k:'.ent input.'+k+', .bifb input.'+k).forEach(i=>{if(!i.offsetParent)return;const s=getComputedStyle(i);c.font=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;const need=c.measureText(v).width,av=i.offsetWidth-parseFloat(s.borderLeftWidth)-parseFloat(s.borderRightWidth)-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight);if(need>av+tol)out.push('не помещается «'+v+'» в поле '+k+' (нужно '+need.toFixed(0)+' px, есть '+av.toFixed(0)+')')})}return[...new Set(out)]},[W,tol]);bad.forEach(x=>{if(keep('R7_худшие_значения',x))r.iss.push(x)})}
 // правило 6: «прыгающий» интерфейс — переключение списка/тумблера в карточке не должно сдвигать соседние элементы вбок и элементы своей строки
 {const bad=await p.evaluate(async C8=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const out=[];const NOT=C8.не_перебирать.join(','),SKIP=C8.пропускать_внутри.join(','),T8=C8.допуск_px;
  const cards=[...document.querySelectorAll('.srow:not(.hid) .ent, .bifb')].filter(c=>c.offsetParent);
  const nm=c=>c.matches('.bifb')?'бифуркация '+c.dataset.src:'стент '+c.closest('.srow').dataset.k;
  const snap=c=>{const cr=c.getBoundingClientRect();return [...c.querySelectorAll('input,select,button,label,.bh3,.cap')].filter(x=>x.offsetParent).map(x=>{const r=x.getBoundingClientRect();return{x,l:r.left-cr.left,t:r.top-cr.top,h:r.height}})};
  const LB={bt:'техника',bm:'осн.',bs2:'бок.',kk:'киссинг',trs:'ветвь перехода',trt:'треть',exb:'ветвь перехода',ext:'треть',en:'модель стента'};const lab=x=>{const l=x.closest('label');const c=(typeof x.className=='string'?x.className:'').split(' ')[0];return (LB[c]||(l&&l.textContent.trim())||x.title||c||x.tagName).slice(0,24)};
  for(const c of cards){const ctrls=[...c.querySelectorAll('select, input[type=checkbox]')].filter(x=>x.offsetParent&&!(SKIP&&x.closest(SKIP))&&!(NOT&&x.matches(NOT)));/* исключения — rules.json R8 */
   for(const s of ctrls){if(!c.isConnected)break;const isS=s.tagName=='SELECT';const vals=isS?[...s.options].filter(o=>!o.hidden).map(o=>o.value):[!s.checked];const orig=isS?s.value:s.checked;
    for(const v of vals){if(isS&&v==orig)continue;const base=snap(c),sb=base.find(q=>q.x===s);if(!sb)break;if(isS)s.value=v;else s.checked=v;s.dispatchEvent(new Event('change',{bubbles:true}));upd();await W(40);if(!c.isConnected)break;
     const now=snap(c),mv=[];for(const a of base){if(a.x===s||a.x.contains(s)||s.contains(a.x))continue;const q=now.find(z=>z.x===a.x);if(!q)continue;const dx=q.l-a.l,dy=q.t-a.t;if(Math.abs(dx)>T8||(Math.abs(dy)>T8&&a.t<=sb.t+sb.h))mv.push(lab(a.x)+' '+Math.round(dx)+','+Math.round(dy))}
     if(mv.length)out.push('скачок интерфейса: '+nm(c)+' — «'+lab(s)+'» = '+(isS?(s.selectedOptions[0]||{}).text:(v?'вкл.':'выкл.'))+': сдвинулось '+mv.length+' ('+mv.slice(0,2).join('; ')+')');
     if(c.isConnected&&s.isConnected){if(isS)s.value=orig;else s.checked=orig;s.dispatchEvent(new Event('change',{bubbles:true}));upd();await W(40)}}}}
  return [...new Set(out)]},RU.R8_скачки);bad.forEach(x=>{if(keep('R8_скачки',x))r.iss.push(x)})}
 // правило 7: окна выпадающих списков — помещаются в экран, не выше трети экрана, шрифт как у страницы
 {const bad=await p.evaluate(async C9=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),out=[];const sels=[...document.querySelectorAll('select')].filter(s=>s.offsetParent&&!s.disabled&&getComputedStyle(s).visibility!='hidden'&&getComputedStyle(s).pointerEvents!='none').slice(0,C9.макс_списков_в_состоянии);
  for(const s of sels){if(!s.isConnected)continue;/* 4.22: стент мог быть пересоздан (перенос в бифуркации) */s.scrollIntoView({block:'center'});await W(20);s.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true,button:0}));await W(30);const q=document.getElementById('accpop');const nm=(s.id||s.className||'select').toString().split(' ')[0];
   if(!q){out.push('список «'+nm+'» открывается системным окном');continue}const r=q.getBoundingClientRect();const e1=C9.за_экран_допуск_px;if(r.left<0||r.top<0||r.right>innerWidth+e1||r.bottom>innerHeight+e1)out.push('окно списка «'+nm+'» выходит за экран');if(r.height>Math.max(innerHeight*C9.макс_доля_экрана,C9.мин_высота_окна_px)+C9.допуск_высоты_px)out.push('окно списка «'+nm+'» выше трети экрана');
   const it=q.querySelector('.aci');if(it){const fz=parseFloat(getComputedStyle(it).fontSize)*(parseFloat(q.style.zoom)||1),zh=s.closest('main>*'),zs=zh?parseFloat(getComputedStyle(zh).zoom)||1:1;if(Math.abs(fz-C9.шрифт_страницы_px*zs)>C9.допуск_шрифта_px)out.push('окно списка «'+nm+'» не в масштабе страницы')}
   document.body.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true,button:0}));await W(20)}
  return [...new Set(out)]},RU.R9_списки);bad.forEach(x=>{if(keep('R9_списки',x))r.iss.push(x)})}
 for(const [k,v] of Object.entries(r.pass)){all[ZP+k]=Object.assign(all[ZP+k]||{},v)}r.iss.forEach(x=>issues.push(ZP+st+': '+x));await p.close()}
await b.close();
const base=fs.existsSync('guard_base.json')?JSON.parse(fs.readFileSync('guard_base.json')):null;
const baseIss=fs.existsSync('guard_iss.json')?new Set(JSON.parse(fs.readFileSync('guard_iss.json'))):new Set();
if(process.env.DUMP)fs.writeFileSync(process.env.DUMP,JSON.stringify({all,issues},null,1));
if(MODE=='base'||!base){fs.writeFileSync('guard_base.json',JSON.stringify(all,null,1));fs.writeFileSync('guard_iss.json',JSON.stringify([...new Set(issues)],null,1));console.log('эталон интерфейса записан:',Object.keys(all).length,'типов элементов,',new Set(issues).size,'известных замечаний');return}
const H=new Set(RU.R1_размеры.высоты_px.map(String)),F=new Set(RU.R1_размеры.шрифты_px.map(x=>x+'px'));let out=[];
for(const [k,v] of Object.entries(all)){const old=base[k];for(const vk of Object.keys(v)){if(old&&old[vk])continue;const [h,fs_]=vk.split('|');/* при 130/150% высота в CSS px та же — набор общий */const bad=(!H.has(h)?' высота '+h:'')+(!F.has(fs_)&&!(fs_=='0px'&&RU.R1_размеры.шрифт_0_допустим)?' шрифт '+fs_:'');const ln=(old?'ИЗМЕНЁН ':'НОВЫЙ ')+k+' '+vk+(bad?'  ⚠'+bad:'');if(keep('R1_размеры',ln))out.push(ln)}}
const newIss=[...new Set(issues)].filter(x=>!baseIss.has(x));
console.log('— новые/изменённые элементы:',out.length);out.forEach(x=>console.log('  '+x));console.log('— новые замечания:',newIss.length);newIss.forEach(x=>console.log('  ⚠ '+x));
})();

}
