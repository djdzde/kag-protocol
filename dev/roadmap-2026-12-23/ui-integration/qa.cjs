const assert=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'../../..'),file=path.join(root,'test-builds/KAG_v4.38_UI_integrated_offline.html');
const out=process.env.QA_OUT||'/tmp/kag-ui-integrated';fs.mkdirSync(out,{recursive:true});
process.env.KAG=file;process.env.QA_OUT=out;
const {group,zoom,shown,state,realCopy,errors}=require('../batch4a/qa.cjs');
const records=[],layouts=[],details=[];
async function start(b,vw,vh,z,mode,theme,reduced=false){
 const scale=mode==='browser'?z:1;
 const p=await b.newPage({viewport:{width:Math.round(vw/scale),height:Math.round(vh/scale)},deviceScaleFactor:scale,reducedMotion:reduced?'reduce':'no-preference'});
 await p.route(/^https?:/,r=>r.abort());p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept());p.setDefaultTimeout(7500);
 await p.goto(pathToFileURL(file).href);const cdp=await p.context().newCDPSession(p);await cdp.send('Browser.grantPermissions',{permissions:['clipboardReadWrite','clipboardSanitizedWrite']});
 await p.evaluate(theme=>{window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $('#cl').dataset.t;defCol();$('#stent').checked=true;upd();document.documentElement.dataset.theme=theme},theme);
 await zoom(p,mode==='app'?z:1);assert.ok(Math.abs((await p.evaluate(()=>devicePixelRatio))-scale)<.01);return p;
}
async function metric(e,tag,kind){
 assert.ok(await e.isVisible(),tag);
 const x=await e.evaluate(el=>{const s=getComputedStyle(el),b=el.getBoundingClientRect(),p=getComputedStyle(el,'::before');return {rect:[b.x,b.y,b.width,b.height],w:s.width,h:s.height,border:s.borderRadius,borderColor:s.borderColor,foreground:s.color,background:s.backgroundColor,title:el.title,aria:el.getAttribute('aria-label'),expanded:el.getAttribute('aria-expanded'),mask:p.maskImage,dpr:devicePixelRatio,app:window.ZM,stroke:s.borderTopWidth}});
 assert.ok(x.title&&x.aria,tag);assert.match(x.mask,/svg/);
 if(kind!=='mo'){assert.ok(Math.abs(x.rect[2]-x.rect[3])<=.1,tag+' circle');assert.ok(Math.abs(parseFloat(x.w)-(kind==='plus'?18:25))<.1);if(kind==='plus')assert.equal(x.border,'50%');else assert.equal(x.stroke,'0px')}
 await e.screenshot({path:out+'/'+tag+'.png',animations:'disabled'});records.push({tag,kind,...x});return x;
}
const row=(p,k)=>p.locator('#arts .row[data-k='+k+']');
async function toggle(p,k){await row(p,k).hover();await row(p,k).locator('.mo').click()}
async function moCase(p,tag){
 const lm=row(p,'tr'),pm=row(p,'pm');
 assert.equal(await lm.locator('.lm-anatomy').isVisible(),false);
 await toggle(p,'pm');await pm.locator('label:has(>.cabg)').click();await toggle(p,'pm');
 assert.ok(await row(p,'g_pm').isVisible());
 for(const k of ['tr','pm','g_pm']){
  const r=row(p,k);await r.hover();const mo=r.locator('.mo');
  const h0=await r.evaluate(e=>e.getBoundingClientRect().height);
  let a=await metric(mo,tag+'-mo-'+k+'-plus','mo');assert.equal(a.expanded,'false');
  await toggle(p,k);let m=await metric(mo,tag+'-mo-'+k+'-minus','mo');assert.equal(m.expanded,'true');assert.deepEqual(a.rect.slice(2),m.rect.slice(2));
  if(k==='tr'){assert.ok(await lm.locator('.lm-anatomy').isVisible());await lm.locator('label:has(>.lm-separate)').click();assert.ok(await lm.locator('.mo').isVisible());await metric(mo,tag+'-mo-lm-sep-minus','mo')}
  await toggle(p,k);assert.equal(await mo.getAttribute('aria-expanded'),'false');assert.ok(Math.abs((await r.evaluate(e=>e.getBoundingClientRect().height))-h0)<3);
  if(k==='tr'){assert.equal(await lm.locator('.lm-anatomy').isVisible(),false);assert.ok(await lm.locator('.mo').isVisible());await metric(mo,tag+'-mo-lm-sep-plus','mo');await toggle(p,k);await lm.locator('label:has(>.lm-separate)').click();await toggle(p,k)}
 }
 await toggle(p,'pm');await pm.locator('label:has(>.cabg)').click();await toggle(p,'pm');
}
async function dims(r){return r.evaluate(root=>['k1','k2','ki1','ki2'].map(k=>{const e=root.querySelector('input[name='+k+'],input.'+k),rect=e.getBoundingClientRect(),s=getComputedStyle(e),px=rect.width/e.offsetWidth,number=parseFloat;const left=rect.left+(number(s.borderLeftWidth)+number(s.paddingLeft))*px,right=rect.right-(number(s.borderRightWidth)+number(s.paddingRight))*px;const sample=document.createElement('span');sample.textContent=e.value;sample.style.cssText='position:absolute;visibility:hidden;display:inline-block;white-space:pre;width:max-content;padding:0;border:0;margin:0;';for(const name of ['fontFamily','fontSize','fontWeight','fontStyle','fontVariantNumeric','letterSpacing'])sample.style[name]=s[name];e.parentElement.append(sample);const glyph=sample.getBoundingClientRect().width;sample.remove();const end=s.textAlign==='right'?right:s.textAlign==='left'?left+glyph:(left+right+glyph)/2,unit=e.parentElement.matches('.u')?e.parentElement.querySelector('i').getBoundingClientRect():null;return{k,value:e.value,slack:right-left-glyph,gap:unit?unit.left-end:null,scroll:e.scrollLeft}}))}
function verify(d){for(const x of d){assert.ok(x.slack>=1&& (x.gap==null||x.gap>=1),JSON.stringify(x));assert.equal(x.scroll,0)}}
const box=r=>r.evaluate(el=>{const c=el.getBoundingClientRect(),r=x=>{const b=x.getBoundingClientRect();return[b.x-c.x,b.y-c.y,b.width,b.height]};return {header:r(el.querySelector('.bhd')),pot:r(el.querySelector('.bb4 .bc:last-child'))}});
async function calm(p){await p.evaluate(()=>document.activeElement?.blur());await p.mouse.move(10,10);await p.waitForTimeout(330)}
async function run(b,{vw,vh,z,mode,theme,inv,reduced=false,modal=true}){
 const tag=[vw,vh,mode,z,theme,inv?'inv':'normal',reduced?'reduced':'motion'].join('-');
 const p=await start(b,vw,vh,z,mode,theme,reduced);
 await moCase(p,tag);
 if(!modal){await p.close();console.log('PASS details',tag);return}
 const c=await group(p,{tech:inv?'rT':'cul',inv,kiss:async()=>{
 const w=p.locator('#bfch .dil13');
 const geom=()=>p.evaluate(()=>{const card=document.querySelector('#bfch .card'),w=card.querySelector('.wbody'),pot=card.querySelector('[data-stage=pot]'),create=card.querySelector('.create11'),r=e=>{const b=e.getBoundingClientRect();return[b.x,b.y,b.width,b.height,b.bottom,b.right]};return {viewport:[innerWidth,innerHeight],card:r(card),body:r(w),bodyH:[w.clientHeight,w.scrollHeight,w.scrollTop],pot:r(pot),create:r(create),transition:getComputedStyle(card).transitionDuration,inputs:[...w.querySelectorAll('input:not([type=checkbox])')].filter(e=>e.getBoundingClientRect().width).map(e=>[e.name,getComputedStyle(e).fontSize,e.getBoundingClientRect().height])}});
 const snap=async label=>{await p.waitForTimeout(reduced?30:270);const d=await geom();layouts.push({tag,label,...d});assert.ok(d.card[1]>=-1&&d.card[4]<=d.viewport[1]+1&&d.card[0]>=-1&&d.card[5]<=d.viewport[0]+1,tag+' escaped viewport');assert.equal(d.transition,reduced?'0s':'0.22s');if(d.bodyH[1]-d.bodyH[0]<=2){assert.ok(d.create[4]<=d.body[4]+1&&d.pot[4]<=d.body[4]+1);assert.equal(d.bodyH[2],0)}else assert.ok(d.viewport[1]<650,tag+' unnecessary scroll');return d};
 let initial=await snap('initial');await metric(w.locator('.bpre2-add'),tag+'-wizard-pre-plus','plus');await metric(w.locator('.kiss-add'),tag+'-wizard-kiss-plus','plus');
 await w.locator('.bpre2-add').click();assert.equal(await w.locator('[name=bpb2]').evaluate(e=>e===document.activeElement),true);await snap('second');
 await w.locator('.kiss-add').click();await calm(p);let both=await snap('both');
 for(const i of initial.inputs){const j=both.inputs.find(x=>x[0]===i[0]);if(j)assert.deepEqual(i,j,tag+' input size')}
 // Fast native keyboard activation reverses ongoing transitions.
 for(const sel of ['.kiss-remove','.kiss-add','.bpre2-remove','.bpre2-add']){const e=w.locator(sel);await e.focus();await e.press('Enter');await p.waitForTimeout(20)}
 const rapid=await snap('rapid-both');assert.deepEqual(rapid.card,both.card);assert.ok(await w.locator('.bpre2on').isChecked());assert.ok(await w.locator('.kiss-remove').isVisible());
 for(const [k,v] of [['bpb2','2,5'],['bpq2','14'],['ki1','2,25'],['ki1p','10'],['ki2','3,75'],['ki2p','11'],['k1','4,25'],['k2','2,75']])await w.locator('[name='+k+']').fill(v);
 await calm(p);let d=await dims(w);verify(d);details.push({tag,stage:'wizard',d});
 await metric(w.locator('.bpre2-remove'),tag+'-wizard-pre-x','x');await metric(w.locator('.kiss-remove'),tag+'-wizard-kiss-x','x');
 const f=await snap('filled');if(f.bodyH[1]-f.bodyH[0]>2){await w.locator('.create11').scrollIntoViewIfNeeded();const q=await geom();assert.ok(q.create[1]>=q.body[1]-1&&q.create[4]<=q.body[4]+1)}
 await p.screenshot({path:out+'/'+tag+'-wizard.png'});
 }});
 await shown(p,c);await calm(p);const opened=await box(c),d=await dims(c.locator('.kc'));verify(d);details.push({tag,stage:'saved',d});
 await metric(c.locator('.bpre2-remove'),tag+'-card-pre-x','x');await metric(c.locator('.kiss-remove'),tag+'-card-kiss-x','x');
 await c.screenshot({path:out+'/'+tag+'-card.png'});
 const s=await state(p);assert.match(s.text,/2,25 мм[^.]+давлением 10 атм/);assert.match(s.text,/3,75 мм[^.]+давлением 11 атм/);assert.equal((s.text.match(/выполнена «киссинг»-дилатация/g)||[]).length,2);assert.equal(s.errors,0);
 await c.locator('.bpre2-remove').click();await c.locator('.kiss-remove').click();await p.keyboard.press('Escape');await calm(p);const closed=await box(c);
 assert.deepEqual(opened.header,closed.header);assert.deepEqual(opened.pot,closed.pot);
 await metric(c.locator('.bpre2-add'),tag+'-card-pre-plus','plus');await metric(c.locator('.kiss-add'),tag+'-card-kiss-plus','plus');
 await c.screenshot({path:out+'/'+tag+'-card-closed.png'});
 // Reopen via saved-card controls, preserve native copy after independent values are restored.
 await c.locator('.bpre2-add').click();await c.locator('.bpb2').fill('2,5');await c.locator('.bpq2').fill('14');await c.locator('.kiss-add').click();for(const [k,v] of [['ki1','2,25'],['ki1p','10'],['ki2','3,75'],['ki2p','11']])await c.locator('.'+k).fill(v);await calm(p);
 const ss=await state(p);assert.match(ss.text,/2,25 мм[^.]+давлением 10 атм/);if(!await p.locator('[data-c=o2]').isVisible())await p.locator('#tabs [data-tab=out]').click();assert.equal(ss.text,await realCopy(p));await p.close();console.log('PASS',tag);
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 for(const [vw,vh,z,mode,theme,inv,reduced,modal] of [[1920,1080,1,'app','light',false,false,true],[1920,1080,1.1,'browser','dark',true,false,true],[1920,1080,1.2,'app','light',false,false,true],[1366,768,1.25,'browser','light',true,false,true],[1920,1080,1.3,'browser','dark',false,false,true],[1920,1080,1.5,'app','dark',true,false,true],[1366,768,1.5,'browser','light',true,true,true],[1920,1080,1.1,'app','light',false,false,false],[1920,1080,1.3,'app','light',false,false,false]]){await run(b,{vw,vh,z,mode,theme,inv,reduced,modal});fs.writeFileSync(out+'/metrics.json',JSON.stringify({records,layouts,details},null,2))}
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
