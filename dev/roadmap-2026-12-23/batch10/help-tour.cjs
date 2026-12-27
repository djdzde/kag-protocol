const assert=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('fs'),path=require('path');const {open,group,shown,zoom,errors}=require('../batch4a/qa.cjs');const file=path.resolve(__dirname,'../../../test-builds/KAG_v4.38_batch10_offline.html'),out=path.join(__dirname,'evidence');fs.mkdirSync(out,{recursive:true});
const snap=p=>p.evaluate(()=>({text:$('#o2').value,st:$$('.ent').map(x=>[x.dataset.seq,$('.ez',x).value]),groups:$$('.bifb').map(x=>[x.dataset.seq,$('.bt',x).value]),h:HIST.length}));
async function help(p,z,theme){
 await p.locator('#cfgm').click();await p.locator('#howb').click();await p.locator('#clh').waitFor();
 let matches=[];for(const term of ['тромбоаспирация','тромбаспирация']){
  const input=p.locator('.hw-find input');await input.fill(term);
  const c=await p.locator('.hw-count').textContent(),n=+c.split('/').at(-1);assert.ok(n>1,c);
  let seen=[];for(let i=0;i<n;i++){await input.press('Enter');const hit=p.locator('.hw-hit');await hit.waitFor();seen.push(await hit.textContent());if((await hit.evaluate(e=>e.id))==='hw-occ-aspiration')await p.screenshot({path:out+'/search-'+z+'-'+theme+'.png'});}
  assert.ok(seen.some(x=>x.includes('Первичная тромбаспирация')),JSON.stringify(seen));assert.ok(seen.some(x=>x.includes('TIMI 0–III')&&x.includes('Первичное событие')));
  await input.press('Shift+Enter');assert.equal(await p.locator('.hw-hit').textContent(),seen.at(-2));matches.push(seen);
 }
 assert.deepEqual(matches[0],matches[1]);
 await p.locator('#clx').click();console.log('PASS help search both spellings Next/Prev/highlight',z,theme,matches[0].length);
}
async function tour(p,g,z,theme){
 await shown(p,g);const before=await snap(p);await g.locator('[data-kt-tour=bif]').click();const f=p.frameLocator('#kt-host iframe');
 await f.locator('#kt-title').waitFor({timeout:15000});
 const targets=['label:has(>.ebf)','.bifb .kc','.bifb .kc','#bfch [data-bfch-t=cul]','#bfch .wform [name=end]','#bfch .bpre2-add','#bfch .kiss-add','.bifb .bf-edit','[data-c="o2"]'];
 for(let i=0;i<targets.length;i++){
  const t=f.locator(targets[i]).first();await t.waitFor({timeout:7500});await p.waitForTimeout(250);const title=await f.locator('#kt-title').textContent();const geometry=await f.locator('#kt-mark').evaluate((m,sel)=>{const a=m.getBoundingClientRect(),t=document.querySelector(sel),b=t?.getBoundingClientRect(),c=document.querySelector('#kt-panel').getBoundingClientRect(),wr=t?.closest('#bfch .card')?.getBoundingClientRect();return {shown:!document.querySelector('#kt-layer').classList.contains('kt-no-target'),intersects:b&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top,overlap:b&&c.left<b.right&&c.right>b.left&&c.top<b.bottom&&c.bottom>b.top,wizardOverlap:wr&&Math.max(wr.left-29,innerWidth-wr.right-29)>=220&&c.left<wr.right&&c.right>wr.left&&c.top<wr.bottom&&c.bottom>wr.top} },targets[i]);assert.ok(geometry.shown&&geometry.intersects&&!geometry.overlap&&!geometry.wizardOverlap,JSON.stringify({title,geometry,z,theme}));
  if(i===1)assert.equal(await f.locator('.bifb .kk').first().isChecked(),false);
  if(i===2)assert.equal(await f.locator('.bifb .kk').first().isChecked(),true);
  if(i>=3&&i<=6)await p.screenshot({path:out+'/tour-'+z+'-'+theme+'-'+(i+1)+'.png'});
  if(i===4){await f.locator('#kt-back').click();assert.equal(await f.locator('#kt-title').textContent(),'Выберите именно нужную ветвь');await f.locator('#kt-next').click();await t.waitFor()}
  console.log('PASS tour',z,theme,i+1,title);await f.locator('#kt-next').click();
 }
 await p.locator('#kt-host').waitFor({state:'detached'});assert.deepEqual(await snap(p),before);await g.locator('[data-kt-tour=bif]').click();await p.frameLocator('#kt-host iframe').locator('#kt-title').waitFor();await p.frameLocator('#kt-host iframe').locator('#kt-close').click();await p.locator('#kt-host').waitFor({state:'detached'});assert.deepEqual(await snap(p),before);
}
async function start(p,z,theme){
 const before=await snap(p);await p.locator('#kt-start').click();const f=p.frameLocator('#kt-host iframe');await f.locator('#kt-title').waitFor({timeout:15000});
 const titles=['Введите процент стеноза','Добавьте стент в нужную треть','Заполните карточку стента','Проверьте и скопируйте текст','Свой текст','Персонализация и инструкция','Контакты и обратная связь'];
 for(let i=0;i<titles.length;i++){assert.equal(await f.locator('#kt-title').textContent(),titles[i]);await p.waitForTimeout(150);assert.ok(await f.locator('#kt-mark').isVisible());if(i===4){const plus=f.locator('[data-own-add=o2]');await plus.waitFor();const a=await f.locator('#kt-mark').boundingBox(),b=await plus.boundingBox();assert.ok(a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y);await p.screenshot({path:out+'/start-own-'+z+'-'+theme+'.png'})}await f.locator('#kt-next').click()}
 await p.locator('#kt-host').waitFor({state:'detached'});assert.deepEqual(await snap(p),before);console.log('PASS start tour all 7 steps, own text actual plus and parent state',z,theme);
}
async function acute(p){
 await p.evaluate(()=>{RESET();$('#stent').checked=true;const r=row('pm');$('.occ',r).click();$$('.oc',r)[1].click();const t=$('.ot',r);t.value='a';t.dispatchEvent(new Event('change',{bubbles:true}));upd()});
 const a=p.locator('.srow[data-k=pm] .acs');await a.waitFor();await p.evaluate(()=>{addSt($('.srow[data-k=pm]'),'1');const e=$$('.srow[data-k=pm] .ent').at(-1);$('.ez',e).value='3028';upd()});await a.locator('.thr2').selectOption({label:'большое'});await p.evaluate(()=>{if(!$('#oks').checked)$('#oks').click();upd()});console.log(await p.evaluate(()=>({oks:$('#oks').checked,thr:$('.srow[data-k=pm] .thr2').value,events:window.EVL.map(e=>[e.id,e.t,e.prim]),text:$('#o2').value})));await p.waitForTimeout(250);await a.screenshot({path:out+'/acute-primary-control.png'});console.log('ACUTE',await p.locator('#stline').innerText());const event=p.locator('#stline .mb.ev[data-seq="v-ta-pm"]');assert.equal(await event.count(),1);await event.click();const pop=p.locator('#evpop');await pop.waitFor();assert.ok(await pop.locator('[data-ptat]').count());assert.ok(await pop.locator('[data-ptae]').count());await pop.screenshot({path:out+'/acute-primary-popup.png'});console.log('PASS acute primary aspiration ribbon and settings');
}
(async()=>{let b=await chromium.launch({executablePath:'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});try{for(const [z,theme] of (process.env.SCALE?[[+process.env.SCALE,process.env.THEME||'light']]:[[1,'light'],[1.25,'dark'],[1.5,'light']])){const p=await open(b,file);try{await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(z=>localStorage.setItem('kagZoom',String(z)),z);await p.reload();await p.evaluate(()=>{window._ETR=1;window.HLON=0;RESET();$('#stent').checked=true;upd()});await p.emulateMedia({reducedMotion:'reduce',colorScheme:theme});assert.equal(await p.evaluate(()=>window.ZM),z);if(process.env.ACUTE_ONLY){await acute(p);return}const g=await group(p,{tech:'prov'});if(process.env.START_ONLY){await start(p,z,theme);return}if(!process.env.TOUR_ONLY)await help(p,z,theme);if(!process.env.HELP_ONLY)await tour(p,g,z,theme);if(z===1&&!process.env.HELP_ONLY){await start(p,z,theme);await acute(p)}}finally{await p.close()}}assert.deepEqual(errors,[])}finally{await b.close()}})().catch(e=>{console.error(e,errors);process.exit(1)});

