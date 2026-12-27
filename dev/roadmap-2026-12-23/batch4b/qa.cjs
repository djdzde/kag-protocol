const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('node:path');
process.env.KAG||=path.resolve(__dirname,'../../../test-builds/KAG_v4.38_batch4b_offline.html');
const {open,group,shown,state,realCopy,mode,undo,zoom,errors,out}=require('../batch4a/qa.cjs');
const K=['k1','k1p','k2','k2p'],I=['ki1','ki1p','ki2','ki2p'];
const initial=['3,0','16','2,5','18'],independent=['2,25','10','2,0','11'];
const get=(p,root,fields)=>Promise.all(fields.map(f=>root.locator('input[name='+f+'],input.'+f).inputValue()));
const set=async(p,root,fields,values)=>{for(const [i,f] of fields.entries())await root.locator('input[name='+f+'],input.'+f).fill(values[i]);await root.locator('input[name='+fields.at(-1)+'],input.'+fields.at(-1)).press('Tab')};
const ks=s=>[...s.text.matchAll(/(?:БК\)?|катетером \(БК\)) ([\d,]+) мм \(([^)]+), давлением ([^ ]+) атм\) и БК ([\d,]+) мм \(([^)]+), давлением ([^ ]+) атм\) выполнена «киссинг»-дилатация/g)].map(m=>[m[1],m[3],m[4],m[6],m[2],m[5]]);
const vals=s=>ks(s).map(x=>x.slice(0,4));
const click=async(root,sel)=>root.locator(sel).click();
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});
try {
 for(const [tech,k,side,inv,z,m] of [['cul','pm','dv',false,1,'dual'],['cul','ov','vtk',true,1.2,'one'],['rT','pm','dv',true,1.5,'pci'],['dk','pm','dv',false,1,'dual']]){
  const p=await open(b);await zoom(p,z);
  const c=await group(p,{tech,k,side,inv,kiss:async()=>{
   const r=p.locator('#bfch .kiss-wizard'),plus=r.locator('.kiss-add');assert.ok(await plus.isVisible());
   assert.deepEqual(await get(p,r,K),initial);await plus.click();
   assert.deepEqual(await get(p,r,I),initial);
   await set(p,r,I,independent);
   await r.screenshot({path:out+'/wizard-'+tech+'-'+k+'-'+inv+'.png',animations:'disabled'});
  }});
  await shown(p,c);if(m!=='dual')await mode(p,m);
  let s=await state(p);assert.deepEqual(vals(s),[independent,initial]);assert.equal(s.errors,0);assert.equal(s.text,await realCopy(p));
  const root=c.locator('.kc');const labels=await root.locator('[data-kiss-stage=final] .bk').allTextContents();
  assert.deepEqual(labels,inv?(k==='pm'?['ПМЖВ-ДВ','ПМЖВ']:['ОВ-ВТК','ОВ']):['ПМЖВ','ДВ']);
  await c.screenshot({path:out+'/card-'+tech+'-'+k+'-'+inv+'.png',animations:'disabled'});
  await click(root,'.kiss-remove');s=await state(p);assert.deepEqual(vals(s),[initial,initial]);await undo(p);assert.deepEqual(vals(await state(p)),[independent,initial]);
  await p.close();console.log('PASS',tech,k,inv,m);
 }
 const p=await open(b);const c=await group(p,{tech:'T'});await shown(p,c);assert.equal(await c.locator('.kiss-add').isVisible(),false);
 await p.locator('.srow[data-k=dv] .ent .dxin').click();await p.locator('#emenu button[data-m=dx]').click();assert.ok(await c.locator('.kiss-add').isVisible());
 await c.locator('.kiss-add').click();assert.deepEqual(await get(p,c,I),initial);assert.deepEqual(vals(await state(p)),[initial,initial]);await set(p,c,I,independent);
 assert.deepEqual(vals(await state(p)),[independent,initial]);
 await c.locator('.kk').evaluate(e=>e.click());assert.equal(await c.locator('.kiss-add').isVisible(),false);assert.equal((await state(p)).cards.length,1);
 await c.locator('.kk').evaluate(e=>e.click());assert.ok(await c.locator('.kiss-add').isVisible());
 assert.deepEqual(vals(await state(p)),[initial,initial]);assert.equal((await state(p)).errors,0);
 await p.close();console.log('PASS TAP conditional two K and off/on');
 {
  const p=await open(b);const a=await group(p,{tech:'cul'});const c=await group(p,{tech:'cul',k:'ov',side:'vtk'});
  await shown(p,a);await shown(p,c);
  await a.locator('.kiss-add').click();await set(p,a,I,independent);
  assert.deepEqual(await get(p,c,K),initial);assert.equal(await c.locator('.ksep').isChecked(),false);
  assert.deepEqual(vals(await state(p)),[independent,initial,initial,initial]);
  await c.locator('.kiss-add').click();await set(p,c,I,['1,75','9','2,25','12']);
  assert.deepEqual(vals(await state(p)),[independent,initial,['1,75','9','2,25','12'],initial]);
  assert.equal((await state(p)).errors,0);
  await p.evaluate(()=>RESET());assert.equal((await state(p)).cards.length,0);
  await p.close();console.log('PASS independent groups and reset');
 }
 {
  const p=await open(b);await p.evaluate(()=>{const a=row('pm'),s=row('dv');$('.stn',a).checked=true;$$('.ss',a)[0].checked=true;$('.fst',s).checked=true;$$('.v',s)[0].value='80';upd()});
  const btn=p.locator('.srow[data-k=dv] [data-addbfp]');await btn.evaluate(e=>e.click());
  const c=p.locator('.bifb[data-src=pm]').last();await shown(p,c);
  assert.ok(await c.locator('.bprv').isChecked());assert.ok(await c.locator('.bpv').isVisible());
  await c.locator('.bt').selectOption('cul');
  assert.equal(await c.locator('.kiss-add').isVisible(),false);
  assert.equal((await state(p)).errors,0);
  await p.close();console.log('PASS previous implanted main override excludes split');
 }
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
