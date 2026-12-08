// эскиз вкладки «Рекомендации» в окне «Персонализация» (вставка в настоящие контейнеры)
window.SKRC=(variant)=>{PZOPEN();const tabs=document.querySelector('#pzmod .pztabs');
 if(!tabs.querySelector('[data-pzt=rc]')){const b=document.createElement('button');b.className='sm';b.type='button';b.dataset.pzt='rc';b.textContent='Рекомендации';tabs.insertBefore(b,tabs.querySelector('[data-pzt=ot]'))}
 tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.pzt=='rc'));
 const st=document.querySelector('#pzmod .pzst');st.querySelectorAll('.pzp').forEach(x=>x.classList.add('off'));
 let P=st.querySelector('[data-pzp=rc]');if(P)P.remove();P=document.createElement('div');P.className='pzp';P.dataset.pzp='rc';
 const ck=(t,x,on=1)=>`<label class="c"><input type="checkbox" tabindex="-1"${on?' checked':''}>${t}</label><span class="pzx">${x}</span>`;
 const U=(v)=>`<span class="u"><input value="${v}" style="width:64px;padding-right:22px;box-sizing:border-box" tabindex="-1"><i>ч</i></span>`;
 const items=ck('двойная антитромбоцитарная терапия','после стентирования')+ck('контроль повязки в области доступа','всегда')+ck('постельный режим / ограничение подвижности руки','по доступу; часы — ниже')+ck('снять / ослабить давящую повязку через … ч','по доступу; часы — ниже; не пишется при инфузии эптифибатида')+ck('продолжить инфузию эптифибатида','если вводили')+ck('ЭхоКГ cito и в динамике','при перфорации')+ck('консультация кардиохирурга','при отметке «на АКШ»');
 let srok;
 if(variant==1){const H=['','после КАГ','после стент.','режим'];const row=(n,a,b,c)=>`<span class="l">${n}</span>${a}${b}${c||'<span></span>'}`;
  srok=`<div class="pzg" style="grid-template-columns:200px 80px 80px 80px;gap:6px 12px">${H.map(h=>`<span class="pzx">${h}</span>`).join('')}${row('лучевой — ослабить повязку',U(2),U(3))}${row('плечевой — снять повязку',U(12),U(12),U(12))}${row('бедренный — снять повязку',U(24),U(24),U(24))}${row('бедренный, ушивание — снять повязку',U(24),U(24),U('4–6'))}</div>`}
 else{const L=(t)=>`<span class="l" style="font-size:13px">${t}</span>`;
  srok=`<div style="display:grid;grid-template-columns:auto;gap:8px">
  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${L('Лучевой: ослабить давящую повязку через')}${U(2)}${L('после КАГ,')}${U(3)}${L('после стентирования')}</div>
  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${L('Плечевой: снять давящую повязку через')}${U(12)}${L('/')}${U(12)}${L('; ограничение подвижности руки')}${U(12)}</div>
  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${L('Бедренный: снять давящую повязку через')}${U(24)}${L('/')}${U(24)}${L('; строгий постельный режим')}${U(24)}</div>
  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${L('Бедренный с ушиванием: снять асептическую повязку через')}${U(24)}${L('/')}${U(24)}${L('; постельный режим')}${U('4–6')}</div></div>`}
 const ta=(h,ph)=>`<div style="display:grid;gap:4px"><span class="pzx">${h}</span><textarea tabindex="-1" style="height:64px;font-size:12.5px;resize:vertical" placeholder="${ph}"></textarea></div>`;
 P.innerHTML=`<div class="cms" style="margin-top:0">Пункты</div><div class="pzg pzo">${items}</div>
 <div class="cms">Сроки</div>${srok}
 <div class="cms">Свои строки — по одной в строке, добавляются в конец</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${ta('после КАГ','ЭКГ в динамике')}${ta('после стентирования','ЭКГ, ОАК, креатинин в динамике')}</div>
 <div class="cms">Так будет в протоколе (стентирование, лучевой доступ)</div><div class="pzpv">РЕКОМЕНДОВАНО: – двойная антитромбоцитарная терапия;
– контроль повязки в области сосудистого доступа;
– ограничение подвижности правой верхней конечности – 12 ч;
– ослабить давящую повязку через 3 ч;
– <span class="hl">ЭКГ, ОАК, креатинин в динамике</span>.</div>
 <p class="l cmhint">Часы связаны с текстом: изменили здесь — изменится в протоколе; изменили в тексте протокола — изменится здесь.</p>`;
 st.appendChild(P)};
