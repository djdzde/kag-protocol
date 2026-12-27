const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright');
const {open,group,shown,realCopy,errors,setNumber}=require('../../batch4a/qa.cjs');
const file=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_batch6_prefill_offline.html'),out=process.env.QA_OUT||'/tmp/batch6-prefill';fs.mkdirSync(out,{recursive:true});
const settle=p=>p.waitForTimeout(140),text=p=>p.evaluate(()=>$('#o2').value);
const box=(p,id)=>p.locator('[data-seq="'+id+'"].bent'),values=async e=>[await e.locator('.rdb').inputValue(),await e.locator('.rdp').inputValue()];
async function start(b,f,role){const p=await open(b,file);const g=await group(p,f);await shown(p,g);await settle(p);const e=p.locator('.ent[data-bf-pick-role="'+role+'"]').first(),id=await e.getAttribute('data-seq');return {p,g,e,id}}
async function broken(p,e,id){await e.locator('.dxin').click();await p.locator('[data-m=br]').click();await settle(p);return box(p,id)}
async function choose(e){await e.locator('.repeat-toggle').click()}
async function shot(p,e,name){await e.screenshot({path:out+'/'+name+'.png',animations:'disabled'})}
async function test(b,f,role,want,shots=false,override=false){
 const {p,g,e,id}=await start(b,f,role);
 try{
  if(override){const seq=await g.getAttribute('data-seq');await setNumber(p,seq,'d','225');await setNumber(p,seq,'p','19');}
  if(shots)for(const theme of ['light','dark'])for(const z of [1,1.25,1.5]){
    await p.evaluate(({theme,z})=>{document.documentElement.dataset.theme=theme;document.documentElement.style.zoom=z;fit()},{theme,z});
    await shot(p,e,theme+'-'+z+'-before');
  }
  const fail=await broken(p,e,id);
  assert.equal(await fail.locator('.repeat-on').isChecked(),false);
  assert.deepEqual(await values(fail),['','']);
  assert.equal(await fail.locator('.broken-mesh').count(),1);
  assert.match(await fail.locator('.broken-mesh').getAttribute('aria-label'),/не имплантирован/);
  const height=await fail.evaluate(x=>x.getBoundingClientRect().height);
  await choose(fail);await settle(p);assert.deepEqual(await values(fail),want);
  assert.equal(await fail.evaluate(x=>x.getBoundingClientRect().height),height);
  if(want.every(Boolean)){const t=await text(p);assert.match(t,/выполнена повторная (предилатация|дилатация)/);assert.equal(await realCopy(p),t)}
  else assert.doesNotMatch(await text(p),/выполнена повторная (предилатация|дилатация)/);
  if(shots)for(const theme of ['light','dark'])for(const z of [1,1.25,1.5]){
    await p.evaluate(({theme,z})=>{document.documentElement.dataset.theme=theme;document.documentElement.style.zoom=z;fit()},{theme,z});
    const geo=await fail.locator('.broken-mesh').evaluate(x=>({w:x.clientWidth,scroll:x.scrollWidth}));
    assert.ok(geo.w>=90&&geo.scroll<=geo.w+1,JSON.stringify(geo));
    await shot(p,fail,theme+'-'+z+'-after');
  }
  await fail.locator('.rdb').fill('25');await fail.locator('.rdb').press('Tab');
  await fail.locator('.rdp').fill('17');await fail.locator('.rdp').press('Tab');
  const manual=['2,5','17'];assert.deepEqual(await values(fail),manual);
  await choose(fail);await choose(fail);assert.deepEqual(await values(fail),manual);
  await g.locator('.bpb').fill('35');await g.locator('.bpb').press('Tab');assert.deepEqual(await values(fail),manual);
  await choose(fail);await p.locator('#undo').click();await settle(p);assert.equal(await fail.locator('.repeat-on').isChecked(),true);assert.deepEqual(await values(fail),manual);
  await p.evaluate(()=>RESET());assert.equal(await p.locator('.repeat-zone,.broken-mesh').count(),0);
  console.log('PASS',f.tech,f.inv,role,want);
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 if(!process.env.OVERRIDE){
 for(const inv of [false,true])for(const role of ['main','side']) await test(b,{k:'pm',side:'dv',tech:'T',inv,first:'20',p1:'12',second:['275','16']},role,['2,75','16'],!inv&&role==='main');
 await test(b,{tech:'T',first:'30',p1:'11',second:['25','18']},'side',['3,0','11']);
 await test(b,{tech:'T',first:'25',p1:'11',second:['25','18']},'side',['2,5','18']);
 await test(b,{tech:'cul',first:'20',p1:'12',second:['275','16']},'side',['2,75','16']);
 await test(b,{tech:'rT',inv:true,first:'20',p1:'12',second:['275','16']},'main',['2,75','16']);
 await test(b,{tech:'prov',first:'',p1:''},'main',['','']);
 await test(b,{tech:'T',first:'25',p1:'',second:null},'side',['2,5','']);
 }
 await test(b,{tech:'T',first:'20',p1:'12',second:['30','18']},'side',['2,25','19'],false,true);
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
