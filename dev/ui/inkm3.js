// Точный замер центровки вычитанием снимков всей страницы (одна система координат):
//  рамка = снимок − снимок с прозрачной рамкой; текст = снимок − снимок с прозрачным текстом;
//  тумблер (::before) = снимок − снимок со скрытым ::before. Возвращает смещения центров от центра рамки, CSS px.
const {PNG}=require('pngjs');
const CSS='*,*::before,*::after{animation:none!important}.__i_t,.__i_t *{color:transparent!important;-webkit-text-fill-color:transparent!important}.__i_b{border-color:transparent!important;box-shadow:none!important;outline:none!important}.__i_g::before{visibility:hidden!important}.__i_x input,.__i_x textarea{color:transparent!important;-webkit-text-fill-color:transparent!important;caret-color:transparent!important}.__i_t,.__i_b,.__i_g,.__i_t::before,.__i_b::before,.__i_g::before{transition:none!important}';
module.exports=async(p,els)=>{const out=[];await p.addStyleTag({content:CSS});const dpr=await p.evaluate(()=>devicePixelRatio);
 for(const e of els){if(!(await e.isVisible()))continue;await e.evaluate(el=>{/* элемент в закреплённой панели: прокрутить страницу в начало, иначе под панелью «просвечивает» содержимое и рамка мерится неверно */let x=el;while(x&&x!==document.body){const ps=getComputedStyle(x).position;if(ps=='sticky'||ps=='fixed'){window.scrollTo(0,0);return}x=x.parentElement}el.scrollIntoView({block:'center'})});await p.waitForTimeout(30);
  /* этап 6: текст вложенных полей ввода (цифра «6» в .e2f) не смешивается с подписью — его проверяет R10 */await e.evaluate(el=>{if(el.querySelector('input,textarea'))el.classList.add('__i_x')});
  const g=await e.evaluate(el=>{const r=el.getBoundingClientRect(),bf=getComputedStyle(el,'::before');return{x:r.x,y:r.y,w:r.width,h:r.height,tg:bf.content&&bf.content!='none'&&parseFloat(bf.width)>8,txt:el.innerText.trim()}});
  const clip={x:Math.max(0,Math.floor(g.x)-3),y:Math.max(0,Math.floor(g.y)-3),width:Math.ceil(g.w)+7,height:Math.ceil(g.h)+7};
  const shot=async c=>{if(c)await e.evaluate((el,c)=>el.classList.add(c),c);const im=PNG.sync.read(await p.screenshot({clip,scale:'device'}));if(c)await e.evaluate((el,c)=>el.classList.remove(c),c);return im};
  const A=await shot(),T=await shot('__i_t'),B=await shot('__i_b'),G=g.tg?await shot('__i_g'):null;
  const W=A.width,H=A.height;const rows=(X)=>{let t=H,b=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(Math.abs(A.data[i]-X.data[i])+Math.abs(A.data[i+1]-X.data[i+1])+Math.abs(A.data[i+2]-X.data[i+2])>60){if(y<t)t=y;if(y>b)b=y;break}}return b<0?null:[t,b+1]};
  const fr=rows(B);if(!fr){await e.evaluate(el=>el.classList.remove('__i_x'));continue}const c=(fr[0]+fr[1])/2,k=dpr;const off=r=>r?+(((r[0]+r[1])/2-c)/k).toFixed(2):null;
  await e.evaluate(el=>el.classList.remove('__i_x'));
  out.push({txt:g.txt,h:+g.h.toFixed(1),frame:+((fr[1]-fr[0])/k).toFixed(2),off:off(rows(T)),tog:G?off(rows(G)):null})}
 return out};
