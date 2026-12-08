// Настоящими щелчками: открыть список в карточке, увидеть пункты поверх карточки, выбрать пункт.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+(process.env.KAG||'/mnt/user-data/outputs/kag2.html'));await p.waitForTimeout(800);
const prep=async()=>{await p.evaluate(()=>RESET());await p.waitForTimeout(200);await p.evaluate(async()=>{const H=ETR.H;await H.on('stent');H.v('pm',0,'85');H.pd('pm',0);H.v('ov',1,'80');H.pd('ov',1);H.f('ez',['3018','3018']);upd()});await p.waitForTimeout(200)};
const pick=async(sel,want)=>{const box=await p.locator(sel).first().boundingBox();await p.mouse.click(box.x+box.width/2,box.y+box.height/2);await p.waitForTimeout(250);
 const r=await p.evaluate(w=>{const pop=document.getElementById('accpop');if(!pop||pop.hidden||!pop.getBoundingClientRect().height)return{ok:false,why:'список не открылся'};const it=[...pop.querySelectorAll('*')].filter(e=>e.children.length==0&&e.textContent.trim()==w)[0];if(!it)return{ok:false,why:'нет пункта «'+w+'»: '+pop.textContent.slice(0,120)};const q=it.getBoundingClientRect(),x=q.x+q.width/2,y=q.y+q.height/2,top=document.elementFromPoint(x,y);return{ok:!!top&&pop.contains(top),x,y,why:top&&!pop.contains(top)?'пункт закрыт: '+(top.closest('[id]')||{}).id:''}},want);
 if(!r.ok)return r;await p.mouse.click(r.x,r.y);await p.waitForTimeout(300);return{ok:true}};
const res=[];const T=async(name,open,sel,want,check)=>{await prep();await open();await p.waitForTimeout(300);const r=await pick(sel,want);let v='';if(r.ok)v=await p.evaluate(check);res.push([name,r.ok&&v===true?'✓':'✗ '+(r.why||JSON.stringify(v))])};
const evOpen=t=>async()=>{await p.evaluate(t=>{EVADD(t, t=='ac'?null:'pm');upd()},t);await p.waitForTimeout(200);await p.locator('#stline .mb.ev').first().click()};
await T('ВСУЗИ: катетер',async()=>{await p.evaluate(async()=>{await ETR.H.on('ivus');upd()});await p.locator('#stline .ivch[data-ivph=pre]').first().click()},'#evpop .ivmod','OptiCross HD',()=>/катетер OptiCross HD/.test(GEN.o2));
await T('ВСУЗИ: характер бляшки',async()=>{await p.evaluate(async()=>{await ETR.H.on('ivus');upd()});await p.locator('#stline .ivch[data-ivph=pre]').first().click()},'#evpop .ivpl','фиброзная',()=>document.querySelector('#ivd .ivk .iv_pl').value!=='');
await T('Ротор: артерия',evOpen('ra'),'#evpop select.evks','ОВ',()=>/атерэктомия[^.]*ОВ/.test(GEN.o2));
await T('Перфорация: артерия',evOpen('pf'),'#evpop select.evks','ОВ',()=>document.querySelector('#evts .evt[data-t=pf] .evk').value==='ov');
await T('Доступ: артерия доступа',evOpen('ac'),'#evpop select.acsel','левая общая бедренная',()=>/левой общей бедренной/.test(GEN.o2));
for(const [n,v] of res)console.log(v,n);console.log('ошибки страницы',errs.length,errs.slice(0,2).join('; '));await b.close()})();
