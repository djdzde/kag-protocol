// Аудитор интерфейса: снимает «паспорт» всех видимых элементов в типовых состояниях и сравнивает с эталоном guard_base.json.
// Правила: высоты/шрифты из допустимых наборов, подсказки у значков, обрезка текста, вертикальная симметрия соседей, «прыгающий» интерфейс (сдвиги при переключении), окна выпадающих списков (в экране, не выше трети, в масштабе страницы).
const {chromium}=require('playwright');const INK=require('./inkm3.js');const PL=require('./plex.js');const fs=require('fs');const MODE=process.argv[2]||'check';
const STATES={
 empty:async()=>{document.getElementById('addt').click()},
 stent:async()=>{const H=ETR.H;await H.on('stent');await H.on('frk');await H.v('ov',1,'80');await H.pd('ov',3);await H.v('pm',0,'85');await H.v('pm',1,'90');await H.v('dv',0,'80');await H.pd('pm',1);await H.pd('dv',1);await H.bif('pm');await H.bs(0,'bt','T');await H.f('ez',['3018','2515','3015']);upd();document.querySelectorAll('#arts .row .mo').forEach((m,i)=>{if(i<2)m.click()});const sp=document.querySelector('.stpb[data-stpop]');if(sp)sp.click()},
 tor:async()=>{const H=ETR.H;await H.on('synon');await H.on('calL');await H.on('calLv');await H.on('calR');await H.v('pka',2,'80');document.querySelector('#arts .row[data-k=pka] .mo').click();await H.r('pka','tor');await H.r('pka','tsg',2);upd()},
 pz:async()=>{PZOPEN();const s=document.querySelector('#pzan select[data-pzf=pm]');s.value='2';s.dispatchEvent(new Event('change',{bubbles:true}))},
 pzo:async()=>{PZOPEN();document.querySelector('[data-pzt=ot]').click()},
 ae:async()=>{const H=ETR.H;await H.v('pka',1,'70');document.querySelector('#arts .row[data-k=pka] .mo').click();await H.r('pka','ane');await H.r('pka','asg',1);await H.r('pka','ect');await H.r('pka','esg',0);await H.r('pka','ath');document.querySelector('#arts .row[data-k=pka] .adm').value='8';await H.r('pm','ane');upd()},
 oks:async()=>{const H=ETR.H;await H.on('stent');await H.on('oks');await H.v('pm',0,'85');await H.pd('pm',1);await H.f('ez',['3018']);await H.ev('ac',null,{ada:'8',adm:'sp'});upd();const m=document.querySelector('#stline .mb');if(m)m.click()},
};
(async()=>{const b=await chromium.launch();const all={};const issues=[];
for(const [st,fn] of Object.entries(STATES)){const p=await b.newPage({viewport:{width:1366,height:900},deviceScaleFactor:4});await PL(p);await p.goto('file:///mnt/user-data/outputs/kag2.html');await p.waitForTimeout(1200);if(!(await p.evaluate(()=>document.fonts.check('14px "IBM Plex Sans"','ПСДпсд')))){console.log('СТОП: шрифт IBM Plex Sans не загрузился — проверка недостоверна');process.exit(2)}await p.evaluate(`(${fn.toString()})()`);await p.addStyleTag({content:'#tip{display:none!important}'});await p.waitForTimeout(400);await p.mouse.move(1,1);
 const r=await p.evaluate(()=>{const vis=e=>{const s=getComputedStyle(e);if(s.display=='none'||s.visibility=='hidden')return false;const r=e.getBoundingClientRect();return r.width>1&&r.height>1};
  const ctx=e=>e.closest('.row')?'row':e.closest('.bifb')?'bif':e.closest('#stline')?'stline':e.closest('.line.acl')?'acl':e.closest('.ent')?'ent':(e.closest('.card')?.querySelector('h2')?.firstChild?.textContent||'').trim().slice(0,12);
  const sig=e=>{const cls=typeof e.className=='string'?e.className.trim().split(/\s+/).filter(c=>!/^(on|hid|open|ovh|req|okf|wfl|hl2)$/.test(c)).sort().slice(0,3).join('.'):'';return e.tagName+(cls?'.'+cls:'')+'@'+ctx(e)};
  const C=[...document.querySelectorAll('button:not(.gt),label.c,label.tdeg,select,input:not([type=checkbox]):not([type=radio]):not([type=hidden]),.bnum')].filter(vis).filter(e=>!(e.tagName=='INPUT'&&getComputedStyle(e).position=='absolute'&&getComputedStyle(e).opacity=='0'));
  const pass={},iss=[];
  C.forEach(e=>{const s=getComputedStyle(e),R=e.getBoundingClientRect(),k=sig(e);const v={h:Math.round(R.height),fs:s.fontSize,rad:s.borderTopLeftRadius};(pass[k]=pass[k]||{});const vk=v.h+'|'+v.fs+'|'+v.rad;pass[k][vk]=1;
   const t=(e.innerText||'').trim();if(e.tagName=='BUTTON'&&t.length<=2&&!e.title&&!e.getAttribute('aria-label')&&!e.closest('[title]'))iss.push('нет подсказки: '+k+' «'+t+'»');
   if(e.tagName=='SELECT'){const o=e.selectedOptions[0];if(o){const c=document.createElement('canvas').getContext('2d');c.font=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;const w=c.measureText(o.text).width,inner=e.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)-16;if(w>inner+2)iss.push('обрезан текст: '+k+' «'+o.text.slice(0,30)+'»')}}
   else if(e.scrollWidth>e.clientWidth+2&&s.overflow!='visible'&&e.tagName!='INPUT')iss.push('обрезан текст: '+k);});
  // вертикальная симметрия соседей в одной строке
  new Set(C.map(e=>e.parentElement)).forEach(pa=>{const K=[...pa.children].filter(x=>C.includes(x));for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++){const a=K[i].getBoundingClientRect(),c=K[j].getBoundingClientRect();const ov=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top);if(ov>Math.min(a.height,c.height)*.5){const d=Math.abs((a.top+a.bottom)/2-(c.top+c.bottom)/2);if(d>=2)iss.push('сдвиг '+d.toFixed(1)+'px: '+sig(K[i])+' / '+sig(K[j]))}}});
  return {pass,iss}});
 // правило 3: заглавные буквы/цифры (±0,75 px) и строчные без выносных (±1,25 px) — по центру рамки; тумблер переключателя — отдельно (±0,75 px).
 // Замер вычитанием снимков (inkm3.js): рамка, заливка и скругления не мешают. Проверяется с IBM Plex Sans и с запасным шрифтом.
 // Буквы с «ножками» (Д, Ц, Щ, Й, Q, J) не проверяются
 {const els=[];for(const h of await p.$$('label,button,.bnum,.calv,.tdeg>span,.mlc,.pdk .bl,.enum,.mfp')){const ok=await h.evaluate(e=>{const t=e.innerText.trim();const s=getComputedStyle(e);const cap=/^(\+ )?[A-ZА-ЯЁ0-9][A-ZА-ЯЁ0-9 ,.\-–]*$/.test(t)&&/[A-ZА-ЯЁ0-9]/.test(t)&&!/[ДЦЩЙQJ]/.test(t),xh=/^[авгежзиклмнопстхчшъыьэюяacemnorsuvwxz ·.,\-]+$/.test(t)&&t.replace(/[^а-яa-z]/g,'').length>0;const R_=e.getBoundingClientRect(),hit=document.elementFromPoint(R_.left+R_.width/2,R_.top+R_.height/2);return (cap||xh)&&R_.height>0&&!!hit&&(e.contains(hit)||hit.contains(e))});if(ok)els.push(h)}
  for(const x of await INK(p,els)){if(x.off!=null&&Math.abs(x.off)>(/[а-яa-z]/.test(x.txt)?1.25:0.75))r.iss.push('буквы не по центру ('+(x.off>0?'ниже':'выше')+' на '+Math.abs(x.off)+' px): «'+x.txt+'»');if(x.tog!=null&&Math.abs(x.tog)>0.75)r.iss.push('тумблер не по центру ('+(x.tog>0?'ниже':'выше')+' на '+Math.abs(x.tog)+' px): «'+x.txt+'»')}
  // то же с запасным шрифтом (если IBM Plex Sans не загрузился — например, в больничной сети)
  {const fb=await p.addStyleTag({content:'html,body,body *{font-family:system-ui,sans-serif!important}'});await p.waitForTimeout(150);for(const x of await INK(p,els)){if(x.off!=null&&Math.abs(x.off)>(/[а-яa-z]/.test(x.txt)?1.25:0.75))r.iss.push('[запасной шрифт] буквы не по центру ('+(x.off>0?'ниже':'выше')+' на '+Math.abs(x.off)+' px): «'+x.txt+'»');if(x.tog!=null&&Math.abs(x.tog)>0.75)r.iss.push('[запасной шрифт] тумблер не по центру ('+(x.tog>0?'ниже':'выше')+' на '+Math.abs(x.tog)+' px): «'+x.txt+'»')}await fb.evaluate(e=>e.remove());await p.waitForTimeout(150)}}
 // правило 5: щелчок по центру кнопки попадает в саму кнопку (не во вложенный элемент)
 {const bad=await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>{if(!b.offsetParent)return false;const r=b.getBoundingClientRect();if(r.width<4||r.height<4)return false;const has=b.id||[...b.attributes].some(a=>a.name.startsWith('data-'));if(!has)return false;const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return h&&h!==b&&b.contains(h)}).map(b=>'щелчок по «'+b.textContent.trim().slice(0,20)+'» попадает во вложенный элемент, а не в кнопку'));bad.forEach(x=>r.iss.push(x))}
 // правило 4: «худшие» значения помещаются в поля ввода
 {const W={eb:'2,25',edb:'3,75',eq:'16',edp:'16-18',ez:'3,5 × 38',epp:'16',bpb:'2,25',bpq:'16',k1:'3,75',k2:'2,25',k1p:'16',k2p:'16',pb:'4,25',pp:'16','#sz':'6','#hep':'10','.adf':'7'};
  const bad=await p.evaluate(W=>{const c=document.createElement('canvas').getContext('2d');const out=[];for(const [k,v] of Object.entries(W)){document.querySelectorAll(/^[#.]/.test(k)?k:'.ent input.'+k+', .bifb input.'+k).forEach(i=>{if(!i.offsetParent)return;const s=getComputedStyle(i);c.font=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;const need=c.measureText(v).width,av=i.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight);if(need>av+0.5)out.push('не помещается «'+v+'» в поле '+k+' (нужно '+need.toFixed(0)+' px, есть '+av.toFixed(0)+')')})}return[...new Set(out)]},W);bad.forEach(x=>r.iss.push(x))}
 // правило 6: «прыгающий» интерфейс — переключение списка/тумблера в карточке не должно сдвигать соседние элементы вбок и элементы своей строки
 {const bad=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const out=[];
  const cards=[...document.querySelectorAll('.srow:not(.hid) .ent, .bifb')].filter(c=>c.offsetParent);
  const nm=c=>c.matches('.bifb')?'бифуркация '+c.dataset.src:'стент '+c.closest('.srow').dataset.k;
  const snap=c=>{const cr=c.getBoundingClientRect();return [...c.querySelectorAll('input,select,button,label,.bh3,.cap')].filter(x=>x.offsetParent).map(x=>{const r=x.getBoundingClientRect();return{x,l:r.left-cr.left,t:r.top-cr.top,h:r.height}})};
  const LB={bt:'техника',bm:'осн.',bs2:'бок.',kk:'киссинг',trs:'ветвь перехода',trt:'треть',exb:'ветвь перехода',ext:'треть',en:'модель стента'};const lab=x=>{const l=x.closest('label');const c=(typeof x.className=='string'?x.className:'').split(' ')[0];return (LB[c]||(l&&l.textContent.trim())||x.title||c||x.tagName).slice(0,24)};
  for(const c of cards){const ctrls=[...c.querySelectorAll('select, input[type=checkbox]')].filter(x=>x.offsetParent&&!x.closest('.bfoff'));
   for(const s of ctrls){if(!c.isConnected)break;const isS=s.tagName=='SELECT';const vals=isS?[...s.options].filter(o=>!o.hidden).map(o=>o.value):[!s.checked];const orig=isS?s.value:s.checked;
    for(const v of vals){if(isS&&v==orig)continue;const base=snap(c),sb=base.find(q=>q.x===s);if(!sb)break;if(isS)s.value=v;else s.checked=v;s.dispatchEvent(new Event('change',{bubbles:true}));upd();await W(40);if(!c.isConnected)break;
     const now=snap(c),mv=[];for(const a of base){if(a.x===s||a.x.contains(s)||s.contains(a.x))continue;const q=now.find(z=>z.x===a.x);if(!q)continue;const dx=q.l-a.l,dy=q.t-a.t;if(Math.abs(dx)>2||(Math.abs(dy)>2&&a.t<=sb.t+sb.h))mv.push(lab(a.x)+' '+Math.round(dx)+','+Math.round(dy))}
     if(mv.length)out.push('скачок интерфейса: '+nm(c)+' — «'+lab(s)+'» = '+(isS?(s.selectedOptions[0]||{}).text:(v?'вкл.':'выкл.'))+': сдвинулось '+mv.length+' ('+mv.slice(0,2).join('; ')+')');
     if(c.isConnected&&s.isConnected){if(isS)s.value=orig;else s.checked=orig;s.dispatchEvent(new Event('change',{bubbles:true}));upd();await W(40)}}}}
  return [...new Set(out)]});bad.forEach(x=>r.iss.push(x))}
 // правило 7: окна выпадающих списков — помещаются в экран, не выше трети экрана, шрифт как у страницы
 {const bad=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),out=[];const sels=[...document.querySelectorAll('select')].filter(s=>s.offsetParent&&!s.disabled&&getComputedStyle(s).visibility!='hidden'&&getComputedStyle(s).pointerEvents!='none').slice(0,40);
  for(const s of sels){s.scrollIntoView({block:'center'});await W(20);s.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true,button:0}));await W(30);const q=document.getElementById('accpop');const nm=(s.id||s.className||'select').toString().split(' ')[0];
   if(!q){out.push('список «'+nm+'» открывается системным окном');continue}const r=q.getBoundingClientRect();if(r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1)out.push('окно списка «'+nm+'» выходит за экран');if(r.height>Math.max(innerHeight*.34,220)+2)out.push('окно списка «'+nm+'» выше трети экрана');
   const it=q.querySelector('.aci');if(it){const fz=parseFloat(getComputedStyle(it).fontSize)*(parseFloat(q.style.zoom)||1),zh=s.closest('main>*'),zs=zh?parseFloat(getComputedStyle(zh).zoom)||1:1;if(Math.abs(fz-14*zs)>1)out.push('окно списка «'+nm+'» не в масштабе страницы')}
   document.body.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true,button:0}));await W(20)}
  return [...new Set(out)]});bad.forEach(x=>r.iss.push(x))}
 for(const [k,v] of Object.entries(r.pass)){all[k]=Object.assign(all[k]||{},v)}r.iss.forEach(x=>issues.push(st+': '+x));await p.close()}
await b.close();
const base=fs.existsSync('guard_base.json')?JSON.parse(fs.readFileSync('guard_base.json')):null;
const baseIss=fs.existsSync('guard_iss.json')?new Set(JSON.parse(fs.readFileSync('guard_iss.json'))):new Set();
if(MODE=='base'||!base){fs.writeFileSync('guard_base.json',JSON.stringify(all,null,1));fs.writeFileSync('guard_iss.json',JSON.stringify([...new Set(issues)],null,1));console.log('эталон интерфейса записан:',Object.keys(all).length,'типов элементов,',new Set(issues).size,'известных замечаний');return}
const H=new Set(['18','22','24','26','27','28','30','31','32','34','36']),F=new Set(['12px','12.5px','13px','14px']);let out=[];
for(const [k,v] of Object.entries(all)){const old=base[k];for(const vk of Object.keys(v)){if(old&&old[vk])continue;const [h,fs_]=vk.split('|');const bad=(!H.has(h)?' высота '+h:'')+(!F.has(fs_)&&fs_!='0px'?' шрифт '+fs_:'');out.push((old?'ИЗМЕНЁН ':'НОВЫЙ ')+k+' '+vk+(bad?'  ⚠'+bad:''))}}
const newIss=[...new Set(issues)].filter(x=>!baseIss.has(x));
console.log('— новые/изменённые элементы:',out.length);out.forEach(x=>console.log('  '+x));console.log('— новые замечания:',newIss.length);newIss.forEach(x=>console.log('  ⚠ '+x));
})();
