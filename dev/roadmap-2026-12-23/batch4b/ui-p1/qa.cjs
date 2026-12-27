const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('node:path');
const repo=path.resolve(__dirname,'../../../..'),base=path.join(repo,'test-builds/KAG_v4.38_batch4b_LM_menu_fixed_offline.html');
process.env.KAG=path.join(repo,'test-builds/KAG_v4.38_batch4b_UI_P1_fixed_offline.html');
process.env.QA_OUT||='/tmp/kag-kiss-p1';
const {open,group,shown,state,realCopy,undo,zoom,errors,out}=require('../../batch4a/qa.cjs');
const K=['k1','k1p','k2','k2p'],I=['ki1','ki1p','ki2','ki2p'];
const finalists=['4,25','16','3,75','18'],intermediate=['2,25','10','2,75','11'];
const get=(r,f)=>Promise.all(f.map(k=>r.locator('input[name='+k+'],input.'+k).inputValue()));
const set=async(r,f,values)=>{for(const [i,k] of f.entries())await r.locator('input[name='+k+'],input.'+k).fill(values[i]);await r.locator('input[name='+f.at(-1)+'],input.'+f.at(-1)).press('Tab')};
const dims=r=>r.evaluate(root=>{
 const result=[];
 for(const k of ['k1','k2','ki1','ki2']){
  const e=root.querySelector('input[name='+k+'],input.'+k),rect=e.getBoundingClientRect(),s=getComputedStyle(e);
  const px=rect.width/e.offsetWidth,number=parseFloat;
  const left=rect.left+(number(s.borderLeftWidth)+number(s.paddingLeft))*px;
  const right=rect.right-(number(s.borderRightWidth)+number(s.paddingRight))*px;
  const sample=document.createElement('span');sample.textContent=e.value;
  sample.style.cssText='position:absolute;visibility:hidden;display:inline-block;white-space:pre;width:max-content;padding:0;border:0;margin:0;';
  for(const name of ['fontFamily','fontSize','fontWeight','fontStyle','fontVariantNumeric','letterSpacing'])sample.style[name]=s[name];
  e.parentElement.append(sample);const glyph=sample.getBoundingClientRect().width;sample.remove();
  const end=s.textAlign==='right'?right:s.textAlign==='left'?left+glyph:(left+right+glyph)/2;
  const unit=e.parentElement.matches('.u')?e.parentElement.querySelector('i').getBoundingClientRect():null;
  result.push({k,value:e.value,content:+(right-left).toFixed(2),glyph:+glyph.toFixed(2),slack:+(right-left-glyph).toFixed(2),unitGap:unit?+(unit.left-end).toFixed(2):null,scroll:e.scrollLeft,width:rect.width});
 }
 return result;
});
function verify(records){
 for(const r of records){assert.ok(r.slack>=1,'Clipped digits '+JSON.stringify(r));assert.ok(r.unitGap==null||r.unitGap>=1,'Overlapping unit '+JSON.stringify(r));assert.equal(r.scroll,0,'Horizontal scroll '+JSON.stringify(r))}
}
const geom=c=>c.evaluate(el=>{const box=x=>{const r=x.getBoundingClientRect(),c=el.getBoundingClientRect();return [r.x-c.x,r.y-c.y,r.width,r.height]};return {pre:box(el.querySelector('.bpre')),pot:box(el.querySelector('.bb4 .bc:last-child')),header:box(el.querySelector('.bhd'))}});
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});
try {
 const old=await open(b,base);await zoom(old,1.5);
 const before=await group(old,{tech:'rT',inv:true,kiss:async()=>{const w=old.locator('#bfch .kiss-wizard');await set(w,K,finalists);await w.locator('.kiss-add').click();await set(w,I,intermediate)}});
 await shown(old,before);await old.evaluate(()=>document.activeElement?.blur());const previous=await dims(before.locator('.kc'));
 console.log('BASE 150',JSON.stringify(previous));assert.ok(previous.some(x=>x.slack<0),'Baseline clipping not reproduced');
 await before.locator('.kc').screenshot({path:out+'/before-150.png',animations:'disabled'});await old.close();
 for(const z of [1,1.2,1.5])for(const inv of [false,true]){
  const p=await open(b);await zoom(p,z);const name=z+'-'+(inv?'inverted':'normal');
  // Accepted LM menu default remains hidden, and the same plus reveals the anatomy choices.
  if(z===1&&!inv){
   const lm=p.locator('#arts .row[data-k=tr]');assert.equal(await lm.locator('.lm-short').isVisible(),false);await lm.hover();await lm.locator('.mo').click();assert.ok(await lm.locator('.lm-short').isVisible());await lm.locator('.mo').click();assert.equal(await lm.locator('.lm-short').isVisible(),false);
  }
  const options={tech:inv?'rT':'cul',inv,kiss:async()=>{
   const w=p.locator('#bfch .kiss-wizard');
   await set(w,K,inv?intermediate:finalists);await w.locator('.kiss-add').click();await set(w,I,inv?finalists:intermediate);
   await p.evaluate(()=>document.activeElement?.blur());
   const readings=await dims(w);verify(readings);console.log('MASTER',name,JSON.stringify(readings));
   await w.screenshot({path:out+'/master-'+name+'.png',animations:'disabled'});
  }};
  if(z===1&&!inv)Object.assign(options,{first:'25',p1:'14',second:['25','14']});
  const c=await group(p,options);await shown(p,c);await p.evaluate(()=>document.activeElement?.blur());
  const kc=c.locator('.kc'),records=await dims(kc);verify(records);
  console.log('CARD',name,JSON.stringify(records));
  await kc.screenshot({path:out+'/card-'+name+'.png',animations:'disabled'});
  const s=await state(p);assert.equal(s.text,await realCopy(p));assert.equal(s.errors,0);assert.equal((s.text.match(/выполнена «киссинг»-дилатация/g)||[]).length,2);
  assert.match(s.text,/4,25 мм[^.]+давлением 16 атм/);assert.match(s.text,/3,75 мм[^.]+давлением 18 атм/);assert.match(s.text,/2,25 мм[^.]+давлением 10 атм/);assert.match(s.text,/2,75 мм[^.]+давлением 11 атм/);
  if(z===1&&!inv){assert.match(s.text,/Двумя баллонными катетерами \(БК\) 2,5 мм последовательно выполнена предилатация/);assert.ok(s.stats.includes('бифуркаций с двумя БК предилатации: 1'))}
  const prior=await geom(c);await c.locator('.kiss-remove').click();await p.waitForTimeout(230);const collapsed=await geom(c);assert.deepEqual(collapsed.pre,prior.pre);assert.deepEqual(collapsed.pot,prior.pot);assert.deepEqual(collapsed.header,prior.header);
  await undo(p);assert.deepEqual(await get(c,I),inv?finalists:intermediate);assert.deepEqual(await get(c,K),inv?intermediate:finalists);
  await p.close();console.log('PASS',name);
 }
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
