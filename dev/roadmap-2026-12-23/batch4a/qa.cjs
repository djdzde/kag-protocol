const assert=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const candidate=path.resolve(process.env.KAG||path.join(__dirname,'../../../test-builds/KAG_v4.38_batch4a_offline.html'));
const baseline=path.resolve(process.env.BASE||path.join(__dirname,'../../../test-builds/KAG_v4.38_batch3_P1_fixed_templates_offline.html'));
const out=process.env.QA_OUT||'/tmp/kag-batch4a';
fs.mkdirSync(out,{recursive:true});
const errors=[];
async function open(b, file=candidate){
 const p=await b.newPage({viewport:{width:1632,height:1100}});
 await p.route(/^https?:/,r=>r.abort());
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('dialog',d=>d.accept());
 p.setDefaultTimeout(7500);
 await p.goto(pathToFileURL(file).href);
 const cdp=await p.context().newCDPSession(p);
 await cdp.send('Browser.grantPermissions',{permissions:['clipboardReadWrite','clipboardSanitizedWrite']});
 await p.evaluate(()=>{window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $('#cl').dataset.t;defCol();$('#stent').checked=true;upd()});
 return p;
}
async function seed(p,k,side){
 await p.evaluate(({k,side})=>{for(const q of [k,side]){row(q).classList.remove('hid');$$('.v',row(q))[0].value='80'}upd()},{k,side});
}
function card(p,k){return p.locator('.bifb[data-src='+k+']').last()}
const F=(p,k)=>p.locator('#bfch [name='+k+']');
async function group(p,{k='pm',side='dv',tech='T',inv=false,second=null,first='20',p1='12',shot=null,kiss=null}={}){
 await seed(p,k,side);
 await p.locator('.srow[data-k='+k+'] [data-addbf='+k+']').evaluate(e=>e.click());
 await p.locator('#bfch').waitFor();
 if(await p.locator('#bfch [data-bfch-s='+side+']').count())await p.locator('#bfch [data-bfch-s='+side+']').click();
 await p.locator('#bfch [data-bfch-i="'+(inv?1:0)+'"]').click();
 await p.locator('#bfch [data-bfch-t='+tech+']').click();
 for(const role of tech==='prov'?['main']:['main','side']){
  const b=p.locator('#bfch .woptions button').filter({hasText:'+ Новый стент'});
  if(await b.count())await b.click();
  const loc=F(p,'loc');
  if(await loc.count())await loc.selectOption(k==='tr'||role==='side'&&!inv?'o':'1');
  if(await F(p,'end').count())await F(p,'end').selectOption('0');
  await F(p,'size').fill(role==='main'?'3028':'2519');
  await p.locator('#bfch .wform button[type=submit]').click();
 }
 for(const [k,v] of [['bpb',first],['bpq',p1],['k1','30'],['k2','25'],['k1p','16'],['k2p','18'],['pb','35'],['pp','20']])await F(p,k).fill(v);
 if(second){
  await p.locator('#bfch .bpre2-add').click();
  assert.equal(await F(p,'bpb2').evaluate(x=>document.activeElement===x),true);
  if(second[0]!=null)await F(p,'bpb2').fill(second[0]);
  if(second[1]!=null)await F(p,'bpq2').fill(second[1]);
  if(shot)await p.locator('#bfch .wgrid').screenshot({path:out+'/'+shot+'-wizard.png',animations:'disabled'});
 }
 if(kiss)await kiss(p);
 await p.locator('#bfch .create11').click();
 await p.locator('#bfch').waitFor({state:'detached'});
 return card(p,k);
}
async function shown(p,c){
 if(await c.evaluate(x=>x.classList.contains('fold14')))await c.locator('.foldButton14').click();
}
const state=p=>p.evaluate(()=>({text:$('#o2').value,gen:GEN.o2,locked:$('#o2').dataset.d||null,ranges:window.pciCellTokens?.ranges||[],stats:STATC(),details:STATF(),hist:HIST.length,cards:$$('.bifb').map(c=>({id:c.dataset.seq,override:c.dataset.cellBalloon||null,fields:['.bpb','.bpq','.bpb2','.bpq2'].map(q=>$(q,c)?.value),enabled:$('.bpre2on',c)?.checked,shared:['.bpb','.bpq','.bpb2','.bpq2'].map(q=>$(q,c)?.parentElement.classList.contains('balloon-shared'))})),errors:window.GENFB||0}));
const find=(s,seq,kind)=>s.ranges.find(x=>x.seq===seq&&x.kind===kind);
const exact=(s,seq,kind)=>{const a=find(s,seq,kind);assert.ok(a,`No range for ${seq}/${kind}`);return s.text.slice(a.from,a.to)};
async function clickToken(p,token){
 assert.ok(token);
 const xy=await p.evaluate(({from,to})=>{
  const field=$('#o2');field.scrollIntoView({block:'center'});
  // The actual color mirror follows the textarea's font, wrapping and padding.
  const layer=$('.sgl',field.parentNode);if(!layer)throw Error('No color/text mirror');
  const w=document.createTreeWalker(layer,NodeFilter.SHOW_TEXT);let i=0;
  while(w.nextNode()){
   const n=w.currentNode,end=i+n.length;
   if(from>=i&&to<=end){
    const r=document.createRange(),j=Math.floor((from+to)/2)-i;r.setStart(n,Math.max(0,j));r.setEnd(n,Math.min(n.length,j+1));
    let rect=r.getBoundingClientRect();
    if(rect.top<0||rect.bottom>innerHeight){window.scrollBy(0,rect.y-innerHeight/2);rect=r.getBoundingClientRect()}
    return [rect.x+rect.width/2,rect.y+rect.height/2];
   }
   i=end;
  }
  throw Error('Range not in color mirror');
 },token);
 await p.mouse.click(...xy);
 const selected=await p.locator('#o2').evaluate(t=>[t.selectionStart,t.selectionEnd]);
 assert.deepEqual(selected,[token.from,token.to],'real click must select the whole token');
}
async function setNumber(p,seq,k,value,completion='Enter'){
 const s=await state(p);await clickToken(p,find(s,seq,k));
 if(value==='')await p.keyboard.press('Backspace');else await p.keyboard.type(value);
 if(completion==='blur')await p.locator('.out .card').filter({has:p.locator('#o2')}).locator('h2').click();else await p.keyboard.press(completion);
 return state(p);
}
async function reopen(p,c,tech='T'){
 await c.locator('.bf-edit').click();
 await p.locator('#bfch [data-bfch-t='+tech+']').click();
 for(let i=0;i<2;i++){
  const choice=p.locator('#bfch .wiz-stent-line.selected11').first();
  await choice.click();
  await p.locator('#bfch .wform button[type=submit]').click();
  const confirm=p.locator('#bfch .wiz-side-confirm .create11');
  if(await confirm.isVisible())await confirm.click();
 }
 await p.locator('#bfch .dil13').waitFor();
}
async function realCopy(p){
 const button=p.locator('[data-c=o2]');
 await button.click();
 await button.filter({hasText:'Скопировано'}).waitFor();
 await p.evaluate(()=>{const t=document.createElement('textarea');t.id='paste-target';t.style.cssText='position:fixed;top:0;left:0;z-index:9999';document.body.append(t);t.focus()});
 await p.keyboard.press('Control+v');
 return await p.evaluate(()=>{const t=$('#paste-target'),v=t.value;t.remove();return v});
}
async function mode(p,k){
 await p.locator('#km-toggle').click();
 await p.locator('[data-kmode='+k+']').click();
}
async function undo(p){await p.locator('#undo').click()}
async function zoom(p,z){
 for(let i=0;i<8;i++){
  const now=await p.evaluate(()=>window.ZM);
  if(now===z){await p.evaluate(()=>{fit();SEGPAINT()});return}
  await p.locator(now<z?'#zmp':'#zmm').click();
 }
 throw Error('App zoom did not reach '+z);
}
const capture=(p,name)=>p.locator('#o2').screenshot({path:out+'/'+name+'.png',animations:'disabled'});

module.exports={open,group,shown,state,find,exact,setNumber,realCopy,mode,undo,zoom,errors,out};
if(require.main===module)(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const p=await open(b),base=await open(b,baseline);
  await group(base);await group(p);
  assert.equal((await state(p)).text,(await state(base)).text,'off text parity vs Batch 3');
  await p.close();await base.close();console.log('PASS 09 off parity');

  for(const [z,k,side,tech,inv,m] of [[1,'pm','dv','T',false,'dual'],[1.2,'ov','vtk','T',true,'one'],[1.5,'pm','dv','tt',false,'pci']]){
   const p=await open(b);
   await zoom(p,z);
   const name=Math.round(z*100)+'-'+m,c=await group(p,{k,side,tech,inv,second:['25','14'],shot:name});
   const seq=await c.getAttribute('data-seq');await shown(p,c);
   await c.screenshot({path:out+'/'+name+'-saved.png',animations:'disabled'});
   if(m!=='dual')await mode(p,m);
   const before=await state(p);
   assert.match(before.text,/БК\)? 2,0 мм \(давлением 12 атм\.\) и БК 2,5 мм \(давлением 14 атм\.\) последовательно/);
   assert.equal((before.text.match(/последовательно выполнена предилатация/g)||[]).length,1);
   assert.deepEqual(before.cards[0].fields,['2,0','12','2,5','14']);
   assert.deepEqual(before.cards[0].shared,[true,true,false,false]);
   assert.equal(exact(before,seq,'d'),'2,0');assert.equal(exact(before,seq,'p'),'12');
   assert.ok(before.stats.includes('бифуркаций с двумя БК предилатации: 1'));
   assert.equal(before.text,await realCopy(p));

   let s=await setNumber(p,seq,'d','275');assert.equal(exact(s,seq,'d'),'2,75');assert.equal(exact(s,seq,'p'),'12');
   assert.deepEqual(s.cards[0].shared,[false,true,false,false]);assert.equal(s.hist,before.hist+1);assert.equal(s.locked,null);
   assert.match(s.text,/2,75 мм выполнена дилатация ячейки стента/);
   assert.equal(before.text.replace('2,0 мм выполнена дилатация ячейки','2,75 мм выполнена дилатация ячейки'),s.text);
   await capture(p,name+'-cell-override');
   if(z===1){const original=await state(p);await setNumber(p,seq,'p','xyz');assert.equal((await state(p)).text,original.text);assert.equal((await state(p)).hist,original.hist);
    await setNumber(p,seq,'p','');assert.equal((await state(p)).text,original.text);
    await setNumber(p,seq,'p','22','Escape');assert.equal((await state(p)).text,original.text);
   }
   s=await setNumber(p,seq,'p','14','blur');assert.equal(exact(s,seq,'p'),'14');assert.deepEqual(s.cards[0].shared,[false,false,false,false]);assert.equal(s.text,await realCopy(p));
   await undo(p);s=await state(p);assert.equal(exact(s,seq,'p'),'12');assert.equal(exact(s,seq,'d'),'2,75');
   await undo(p);s=await state(p);assert.equal(s.text,before.text);assert.equal(s.locked,null);assert.equal(s.errors,0);
   await p.close();console.log('PASS',name,'actual editor click, independent fields, copy, invalid, Undo');
  }
  {
   const p=await open(b);await group(p,{second:['25','14']});await group(p,{k:'ov',side:'vtk',second:['30','16']});
   let s=await state(p);
   const [one,two]=s.cards.map(x=>x.id);
   assert.equal(exact(s,one,'d'),exact(s,two,'d'));
   s=await setNumber(p,two,'d','275');assert.equal(exact(s,one,'d'),'2,0');assert.equal(exact(s,two,'d'),'2,75');
   assert.equal(s.cards[0].override,null);
   assert.ok(s.stats.includes('бифуркаций с двумя БК предилатации: 2'));
   const c=card(p,'ov');await shown(p,c);
   await c.locator('.bpq').fill('13');await c.locator('.bpb').fill('22');await c.locator('.bpb2').fill('35');
   s=await state(p);assert.equal(exact(s,two,'d'),'2,75');assert.equal(exact(s,two,'p'),'13');assert.equal(exact(s,one,'p'),'12');
   await c.locator('.bpre2-remove').click();
   s=await state(p);assert.equal(s.cards[1].enabled,false);assert.equal(s.cards[1].fields[2],'');assert.equal(exact(s,two,'d'),'2,75');
   await undo(p);s=await state(p);assert.equal(s.cards[1].enabled,true);assert.equal(s.cards[1].fields[2],'3,5');
   await c.locator('.bpre2-remove').click();await c.locator('.bpre2-add').click();
   s=await state(p);assert.equal(s.cards[1].enabled,true);assert.equal(s.cards[1].fields[2],'');assert.ok(s.stats.includes('бифуркаций с двумя БК предилатации: 1'));
   assert.ok(await c.locator('.bpb2').evaluate(e=>e.classList.contains('req')));
   await c.locator('.bpb2').fill('35');await c.locator('.bpq2').fill('');assert.ok(await c.locator('.bpq2').evaluate(e=>e.classList.contains('req')));
   assert.ok((await state(p)).stats.includes('бифуркаций с двумя БК предилатации: 1'));
   await c.locator('.bpq2').fill('16');
   await p.locator('#o2').press('Control+End');await p.keyboard.type(' Ручная поправка');await p.locator('#o2').press('Tab');
   s=await state(p);assert.equal(s.locked,'1');assert.match(s.text,/Ручная поправка/);
   await c.locator('.bpq').fill('17');s=await state(p);assert.match(s.text,/Ручная поправка/);assert.notEqual(s.gen,s.text);
   await p.locator('[data-rf=o2]').click();s=await state(p);assert.equal(s.locked,null);assert.equal(exact(s,two,'p'),'17');
   await p.locator('#clear-pci').click();await p.locator('#clear-pci').click();
   s=await state(p);assert.equal(s.cards.length,0);assert.equal(s.ranges.length,0);assert.equal(s.errors,0);
   await undo(p);s=await state(p);assert.equal(exact(s,two,'d'),'2,75');
   await p.evaluate(()=>RESET());s=await state(p);assert.equal(s.cards.length,0);assert.equal(s.ranges.length,0);
   await p.close();console.log('PASS two matching groups, scope and inheritance, +/× and missing warnings, manual edit, clear/Undo/reset');
  }
  {
   const p=await open(b);const c=await group(p,{tech:'cul',second:['25','14']});await shown(p,c);
   const s=await state(p);assert.equal(s.ranges.length,0);assert.doesNotMatch(s.text,/выполнена дилатация ячейки стента/);
   assert.deepEqual(s.cards[0].shared,[false,false,false,false]);assert.match(s.text,/последовательно выполнена предилатация/);
   assert.equal(s.errors,0);await p.close();console.log('PASS Culotte second BK without separate cell stage');
  }
  {
   const p=await open(b);const c=await group(p,{second:['25','14']});await shown(p,c);
   const id=await c.getAttribute('data-seq');
   await setNumber(p,id,'d','275');await reopen(p,c);
   assert.equal(await F(p,'bpb2').inputValue(),'2,5');assert.equal(await F(p,'bpq2').inputValue(),'14');
   assert.equal(await F(p,'bpb').evaluate(e=>e.classList.contains('balloon-shared')),false);
   assert.equal(await F(p,'bpq').evaluate(e=>e.classList.contains('balloon-shared')),true);
   await F(p,'bpb2').fill('26');
   await p.locator('#bfch .create11').click();
   await p.locator('#bfch').waitFor({state:'detached'});
   let s=await state(p);assert.equal(s.cards[0].fields[2],'2,6');assert.equal(exact(s,id,'d'),'2,75');
   await c.locator('.bt').selectOption('cul');
   s=await state(p);assert.equal(s.cards[0].override,null);assert.equal(s.ranges.length,0);
   await undo(p);s=await state(p);assert.equal(exact(s,id,'d'),'2,75');
   await c.locator('[data-delbf]').click();
   s=await state(p);assert.equal(s.cards.length,0);assert.equal(s.ranges.length,0);
   assert.equal(s.errors,0);await p.close();console.log('PASS reopen/save, technique change, Undo and card deletion');
  }
  {
   const p=await open(b);const c=await group(p,{second:['25','14']});
   const id=await c.getAttribute('data-seq');
   await p.evaluate(()=>{const a=row('pka');$('.occ',a).checked=true;$('.ot',a).value='c';$$('.oc',a)[1].checked=true;upd()});
   await p.locator('.srow[data-k=pka] [data-addrecan]').evaluate(e=>e.click());
   await p.locator('.srow[data-k=pm] [data-addst]').evaluate(e=>e.click());
   const external=p.locator('.srow[data-k=pm] .ent:not(.inbif)').last();
   await external.locator('.ez').fill('3020');await external.locator('.eb').fill('32');await external.locator('.eq').fill('17');await external.locator('.eq').press('Tab');
   let s=await state(p);assert.match(s.text,/Попытки провести проводники[^.]+средней трети ПКА безуспешны/);
   assert.equal((s.text.match(/2,5 мм \(давлением 14 атм\.\)/g)||[]).length,1);
   assert.match(s.text,/3,2 мм/);assert.match(s.text,/17 атм/);
   await setNumber(p,id,'d','275');
   await p.locator('.srow[data-k=dv] .ent .dxin').click();
   await p.locator('#emenu button[data-m=dx]').click();
   s=await state(p);assert.equal(s.ranges.length,0);assert.equal(s.cards[0].override,null);
   assert.doesNotMatch(s.text,/выполнена дилатация ячейки стента/);
   assert.match(s.text,/последовательно выполнена предилатация/);
   assert.equal(s.errors,0);await p.close();console.log('PASS neighboring stent/recanalization and effective plan with side dissection');
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
