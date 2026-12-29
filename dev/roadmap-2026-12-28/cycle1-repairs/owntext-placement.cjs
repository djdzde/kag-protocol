const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),q=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const file=path.resolve(process.env.KAG),out=path.resolve(process.env.QA_OUT||"/tmp/kag-cycle1-own-text");
const ids=["o1","o3","o6","o2","o4","o5"],name="Консилиум конс терапия ОКС — проверка длинного имени",phrase="Проверочный текст <&> непривязанный к данным пациента.";
const C=(p,id)=>p.locator('[data-own-content='+id+']'),P=(p,id)=>p.locator('[data-own-add='+id+']'),D=p=>p.locator('.own-note-dialog:not(.own-template-manager)'),M=p=>p.locator('.own-template-menu'),H=p=>p.locator('.out>.own-placement-hint'),G=p=>p.locator('.own-template-manager'),T=(p,id)=>C(p,id).locator('.own-end-target'),notes=(p,id)=>p.evaluate(id=>OwnText.list(id),id),composed=(p,id)=>p.evaluate(id=>OwnText.copyValue(id),id);
const caret=p=>p.locator('.own-insertion-caret:visible');
fs.mkdirSync(out,{recursive:true});
async function open(b){
 const p=await q.open(b,file);p.setDefaultTimeout(20000);await p.emulateMedia({reducedMotion:"reduce"});await p.evaluate(()=>setTab("out"));
 p._net=[];p.on('request',r=>{if(/^https?:/.test(r.url()))p._net.push(r.url())});return p;
}
async function start(p,id,text=phrase,template=false){
 await P(p,id).click();
 if(await M(p).isVisible()){
  await M(p).getByRole('menuitem',{name:template?name:'+ Новый текст',exact:true}).click();
  if(template){await C(p,id).waitFor();return}
 }
 await D(p).locator('textarea').fill(text);await D(p).getByRole('button',{name:'Разместить',exact:true}).click();await C(p,id).waitFor();
}
async function paste(p){
 await p.evaluate(()=>{const t=document.createElement("textarea");t.id="qa-paste-own";t.style.cssText="position:fixed;top:0;left:0;z-index:9999";document.body.append(t);t.focus()});await p.keyboard.press("Control+v");return p.evaluate(()=>{const t=$("#qa-paste-own"),v=t.value;t.remove();return v});
}
async function buttonCopy(p,id){const c=p.locator('[data-c='+id+']');await c.click();await c.filter({hasText:"Скопировано"}).waitFor();return paste(p)}
async function nativeCopy(p,id){await C(p,id).focus();await p.keyboard.press("Control+a");await p.keyboard.press("Control+c");return paste(p)}
async function linePoint(p,id,kind){
 return C(p,id).evaluate((content,kind)=>{
  const raw=GEN[content.dataset.ownContent],r=document.createRange(),rows=[];
  for(const s of content.querySelectorAll('.own-source')){
   const n=s.firstChild,base=+s.dataset.ownBase;
   for(let i=0;i<n.length;i++){if(/\s/u.test(n.data[i]))continue;r.setStart(n,i);r.setEnd(n,i+1);const b=r.getBoundingClientRect();
    let row=rows.find(x=>Math.abs(x.top-b.top)<1);if(!row){row={top:b.top};rows.push(row)}
    if(!row.rect||b.right>row.rect.right){row.rect=b;row.n=n;row.i=i;row.at=base+i+1}
   }
  }
  const exact=raw.indexOf(kind==='another-period'?'Заднебоковая ветвь (ЗБВ)':'ПРАВАЯ КОРОНАРНАЯ АРТЕРИЯ (ПКА)');
  const end=raw.indexOf('.',exact)+1;
  const row=kind.endsWith("period")?rows.find(x=>x.at===end):
   rows.find((x,i)=>i<rows.length-1&&x.at<raw.length&&raw[x.at]===' '&&!/[.!?;,]/u.test(raw[x.at-1])&&OwnText.canPlace(content.dataset.ownContent,x.at)&&!raw.slice(x.at,x.at+2).includes('\n'));
  if(!row)throw Error('Missing fixture for visual line '+kind);
  const out=content.closest('.out'),scroll=getComputedStyle(out).overflowY==='auto'&&out.scrollHeight>out.clientHeight+1?out:document.scrollingElement,area=scroll===out?out.getBoundingClientRect():{top:0,bottom:innerHeight};
  const sc=scroll===out?out.getBoundingClientRect().width/out.offsetWidth:1;
  scroll.scrollTop+=(row.top-(area.top+area.bottom)/2)/sc;
  r.setStart(row.n,row.i);r.setEnd(row.n,row.i+1);const b=r.getBoundingClientRect(),c=content.getBoundingClientRect();
  const x=Math.min(c.right-2,b.right+8),y=(b.top+b.bottom)/2;
  if(x<=b.right+1||document.elementFromPoint(x,y)!==content)throw Error('Not blank area '+JSON.stringify({kind,x,y,lineRight:b.right,contentRight:c.right,hit:document.elementFromPoint(x,y)?.className}));
  return {x,y,at:row.at,right:b.right,top:b.top,bottom:b.bottom};
 },kind);
}
async function hoverPoint(p,pt){
 await p.mouse.move(pt.x,pt.y);
 assert.equal(await caret(p).getAttribute('data-offset'),String(pt.at));
 const box=await caret(p).boundingBox();assert.ok(Math.abs(box.x-pt.right)<2,JSON.stringify({box,pt}));assert.ok(Math.abs((box.y+box.height/2)-(pt.top+pt.bottom)/2)<2,JSON.stringify({box,pt}));
}
async function realUI(b){
 const p=await open(b);try{
  await q.group(p,{k:'pm',side:'dv',tech:'T'});
  const original=await p.evaluate(ids=>Object.fromEntries(ids.map(id=>[id,GEN[id]])),ids);
  assert.equal(await p.locator('.own-runtime').count(),0);
  await start(p,'o1','Проверка точки.');
  const point=await linePoint(p,'o1','period');
  if(process.env.REPRO){
   await p.mouse.move(point.x,point.y);assert.equal(await caret(p).count(),0);
   assert.equal(await T(p,'o1').count(),0);assert.equal(await H(p).count(),0);
   await p.screenshot({path:out+'/base-blank-after-period.png'});console.log('REPRO: blank at punctuation has no caret; no end row or sticky hint.');
   return;
  }
  await hoverPoint(p,point);await p.screenshot({path:out+'/new-caret-after-period.png'});
  await p.mouse.click(point.x,point.y);
  assert.equal((await notes(p,'o1'))[0].offset,point.at);
  assert.equal(await composed(p,'o1'),original.o1.slice(0,point.at)+' Проверка точки.'+original.o1.slice(point.at));
  await start(p,'o1','Проверка мягкого переноса.');
  const wrap=await linePoint(p,'o1','wrap');await hoverPoint(p,wrap);await p.mouse.click(wrap.x,wrap.y);
  assert.ok((await notes(p,'o1')).some(n=>n.offset===wrap.at&&n.text==='Проверка мягкого переноса.'));
  for(const id of ids){
   const before=await composed(p,id);await start(p,id,phrase+' '+id);
   assert.equal(await H(p).count(),1);await T(p,id).hover();
   assert.equal(await caret(p).getAttribute('data-offset'),'protocolEnd');
   if(id==='o3')await p.screenshot({path:out+'/new-end-target.png'});
   await T(p,id).click();await H(p).waitFor({state:'detached'});
   const expected=before+'\n\n'+phrase+' '+id;
   assert.equal((await notes(p,id)).at(-1).anchor.kind,'protocolEnd');
   assert.equal(await composed(p,id),expected);
   assert.equal(await buttonCopy(p,id),expected);assert.equal(await nativeCopy(p,id),expected);
  }
  assert.deepEqual(await p.evaluate(ids=>Object.fromEntries(ids.map(id=>[id,GEN[id]])),ids),original);
  console.log('PASS punctuation and actual soft-wrapped row hit, six native/button paragraph placements, exact original clinical outputs');
  // Another append never adds punctuation and entries follow drag order.
  const appendID=(await notes(p,'o1')).at(-1).id;
  await start(p,'o1','Вторая проверочная вставка.');
  await C(p,'o1').focus();await p.keyboard.press('End');
  assert.equal(await caret(p).getAttribute('data-offset'),'protocolEnd');await p.keyboard.press('Enter');
  assert.ok((await composed(p,'o1')).endsWith(phrase+' o1\n\nВторая проверочная вставка.'));
  const block=C(p,'o1').locator('[data-own-uid='+appendID+']');
  await block.hover();const h=block.locator('.own-move'),b0=await h.boundingBox();
  await p.mouse.move(b0.x+b0.width/2,b0.y+b0.height/2);await p.mouse.down();
  await p.mouse.move(b0.x+b0.width/2+8,b0.y+b0.height/2+4);
  const b1=await T(p,'o1').boundingBox();await p.mouse.move(b1.x+20,b1.y+b1.height/2,{steps:10});
  assert.equal(await caret(p).getAttribute('data-offset'),'protocolEnd');await p.mouse.up();
  assert.ok((await composed(p,'o1')).endsWith('Вторая проверочная вставка.\n\n'+phrase+' o1'));
  assert.equal((await notes(p,'o1')).at(-1).id,appendID);
  const first=(await notes(p,'o1')).find(n=>n.text==='Проверка точки.'),within=C(p,'o1').locator('[data-own-uid='+first.id+']');
  await within.hover();const hb=await within.locator('.own-move').boundingBox();
  await p.mouse.move(hb.x+hb.width/2,hb.y+hb.height/2);await p.mouse.down();
  const dest=await linePoint(p,'o1','another-period');
  await p.mouse.move(dest.x,dest.y,{steps:10});await hoverPoint(p,dest);await p.mouse.up();
  assert.equal((await notes(p,'o1')).find(n=>n.id===first.id).offset,dest.at);
  console.log('PASS trusted drag to row punctuation and final target, UID and append order retained');
  // Change generation identity with a new stenosis, keep append identity.
  const pBefore=await p.evaluate(()=>GEN.o1);await p.evaluate(()=>{const x=$$('input.v',row('ov'))[0];x.value='83';x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}));upd()});
  assert.notEqual(await p.evaluate(()=>GEN.o1),pBefore);
  let current=(await notes(p,'o1')).find(n=>n.id===appendID);
  assert.equal(current.status,'placed');assert.equal(current.offset,await p.evaluate(()=>GEN.o1.length));
  // Local and global cancellation do not create an instance.
  await start(p,'o3','Отменить эту фразу.');await P(p,'o6').click();
  assert.equal(await H(p).count(),1);assert.match(await H(p).textContent(),/Сначала завершите/);assert.equal(await H(p).evaluate(x=>x.getAnimations().length),0);
  const hb2=await H(p).boundingBox();assert.ok(hb2.y>=0&&hb2.y+hb2.height<=1100);
  await H(p).getByRole('button',{name:'Отменить размещение'}).click();await H(p).waitFor({state:'detached'});
  assert.equal((await notes(p,'o3')).length,1);await start(p,'o3','Esc отменяет.');
  await p.keyboard.press('Escape');await H(p).waitFor({state:'detached'});assert.equal((await notes(p,'o3')).length,1);
  // Cut cannot move or delete a composed note; standard Undo retains its UID and terminal role.
  const c=C(p,'o3'),v=await composed(p,'o3');await c.focus();await p.keyboard.press('Control+a');await p.keyboard.press('Control+x');assert.equal(await composed(p,'o3'),v);
  const note=c.locator('.own-block').last();await note.hover();await note.getByRole('button',{name:'Удалить свой текст'}).click();assert.equal((await notes(p,'o3')).length,0);
  await p.locator('#undo').click();await p.waitForFunction(()=>OwnText.list('o3')[0]?.anchor.kind==='protocolEnd');
  // Manual lock blocks both forms of copy and leaves the text unresolved.
  await C(p,'o3').hover();await p.locator('[data-own-field=o3] .own-source-tools button').click();
  await p.locator('#o3').fill((await p.locator('#o3').inputValue())+' Ручная поправка.');await p.locator('#o3').press('Tab');
  await p.waitForFunction(()=>OwnText.list('o3')[0]?.status==='manual');assert.equal(await composed(p,'o3'),null);
  await p.locator('[data-rf=o3]').click();await p.waitForFunction(()=>OwnText.list('o3')[0]?.status==='placed');
  await q.mode(p,'one');await p.locator('.own-hidden-notes').waitFor();
  await q.mode(p,'dual');await C(p,'o1').waitFor();
  await p.locator('#clear-pci').click();await p.locator('#clear-pci').click();await p.locator('.own-hidden-notes').waitFor();
  assert.equal((await notes(p,'o2')).length,1);await p.locator('#undo').click();await p.waitForFunction(()=>OwnText.list('o2')[0]?.status==='placed');
  await start(p,'o1','Черновик для сброса.');await p.locator('#rst').click();await p.locator('#rst').click();
  await H(p).waitFor({state:'detached'});assert.equal((await notes(p)).length,0);assert.equal(await p.locator('.own-runtime').count(),0);
  assert.ok(await p.evaluate(()=>HIST.every(x=>!x.html.includes('own-runtime')&&!x.html.includes('own-end-target'))));
  assert.deepEqual(p._net,[]);
  console.log('PASS regeneration, reduced-motion hint, cancel/Escape, Cut, Undo, manual lock/rebuild, mode, clear PCI, RESET, no external traffic');
 }finally{await p.close()}
}
async function layout(b){
 const p=await open(b);try{
  // Use one universal template through the real save panel, then click select from the relevant field.
  await P(p,'o3').click();await D(p).locator('textarea').fill(phrase);await D(p).getByRole('button',{name:'Сохранить как шаблон',exact:true}).click();
  await D(p).getByRole('textbox',{name:'Название шаблона'}).fill(name);await D(p).getByRole('button',{name:'Сохранить шаблон',exact:true}).click();
  assert.match(await D(p).locator('.own-template-msg').textContent(),/сохранён/);
  const initially=await D(p).locator('.own-template-name').boundingBox();assert.ok(initially.width>160);
  await D(p).getByRole('button',{name:'Отмена',exact:true}).click();
  for(const [w,h] of [[1920,1080],[1366,768]])for(const theme of ['light','dark'])for(const z of [1,1.1,1.25,1.5]){
   await p.setViewportSize({width:w,height:h});
   // Actual root/browser-scale geometry, plus the app's normal fit.
   await p.evaluate(({theme,z})=>{document.documentElement.style.zoom=z;document.documentElement.dataset.theme=theme;fit();setTab('out')},{theme,z});
   await P(p,'o3').click();await M(p).getByRole('menuitem',{name:'Управление шаблонами'}).click();
   await G(p).getByRole('button',{name:/Редактировать/}).click();const input=G(p).locator('.own-template-name'),a=await input.boundingBox(),form=await G(p).locator('.own-template-edit').boundingBox();
   assert.ok(a.width>form.width*.85&&a.x+a.width<=w,JSON.stringify({w,theme,z,a,form}));
   await input.press('End');await input.click({position:{x:12,y:10}});assert.deepEqual(await input.evaluate(n=>[n.selectionStart,n.selectionEnd]),[0,name.length]);
   await p.screenshot({path:out+'/name-'+w+'-'+theme+'-'+z+'.png'});
   await G(p).getByRole('button',{name:'Отмена',exact:true}).click();await G(p).getByRole('button',{name:'Закрыть',exact:true}).click();
   await start(p,'o3',phrase,true);await T(p,'o3').scrollIntoViewIfNeeded();
   const y=await H(p).boundingBox();assert.ok(y.y>=0&&y.y+y.height<=h,JSON.stringify({w,theme,z,y}));
   await T(p,'o3').hover();assert.equal(await caret(p).getAttribute('data-offset'),'protocolEnd');
   await p.screenshot({path:out+'/placement-'+w+'-'+theme+'-'+z+'.png'});
   await H(p).getByRole('button',{name:'Отменить размещение'}).click();assert.equal((await notes(p,'o3')).length,0);
   console.log('PASS real name/placement layout',w,h,theme,z);
  }
  await p.emulateMedia({reducedMotion:'no-preference'});await start(p,'o3',phrase,true);await P(p,'o1').click();
  assert.equal(await H(p).evaluate(e=>e.getAnimations().length),1);await p.keyboard.press('Escape');await H(p).waitFor({state:'detached'});
  await p.reload();assert.equal(await p.evaluate(()=>OwnTemplates.read().items[0].name),name);
  assert.deepEqual(p._net,[]);console.log('PASS one cue pulse, native template persistence, no external traffic');
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});try{
 if(process.env.ONLY!=='layout')await realUI(b);
 if(!process.env.REPRO&&process.env.ONLY!=='ui')await layout(b);
 assert.deepEqual(q.errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e,q.errors);process.exit(1)});
