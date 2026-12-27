const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright');
const {open,group,shown,realCopy,errors}=require('../../batch4a/qa.cjs');
const file=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_batch6_pill_offline.html'),out=process.env.QA_OUT||'/tmp/batch6-pill';fs.mkdirSync(out,{recursive:true});
const settle=(p,ms=160)=>p.waitForTimeout(ms),text=p=>p.evaluate(()=>$('#o2').value);
async function seed(p){await p.evaluate(()=>{for(const k of ['pka','zbv','zmzhv']){row(k).classList.remove('hid');$$('.v',row(k))[0].value='80'}upd()})}
async function legacy(p,inv){
 const sr=p.locator('.srow[data-k=pka]');
 await sr.locator('[data-addst]').first().evaluate(e=>e.click());
 const main=sr.locator('.ent').last();await main.locator('.ez').fill('3028');await main.locator('.ez').press('Tab');
 await main.locator('label:has(>.ebf)').click();await settle(p);
 const g=p.locator('.bifb[data-src=pka]').first();await shown(p,g);
 if(inv){await g.locator('.bm').selectOption('pka-zbv');await settle(p)}
 await g.locator('.bt').selectOption('T');await settle(p,450);
 const side=await g.locator('.bs2').inputValue(),e=p.locator('.srow[data-k='+side+'] .ent').last();
 assert.equal(await e.count(),1);await e.locator('.ez').fill('2519');await e.locator('.ez').press('Tab');
 return g;
}
async function setup(p,origin,inv){await seed(p);const g=origin==='legacy'?await legacy(p,inv):await group(p,{k:'pka',side:'zbv',tech:'T',inv});await shown(p,g);await settle(p);return g}
function pill(g,origin,r){return origin==='legacy'?g.locator('[data-bfadd='+(r==='side'?'s':'m')+']'):g.locator('[data-bf-pick='+r+']').locator('..').locator('button')}
async function capture(p,g,btn,tag){
 for(const theme of ['light','dark'])for(const z of [1,1.1,1.25,1.5]){
  await p.evaluate(({theme,z})=>{document.documentElement.dataset.theme=theme;document.documentElement.style.zoom=z;fit()},{theme,z});
  await g.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await settle(p);
  assert.equal(await btn.isVisible(),true);
  const a=await btn.evaluate(e=>{const r=e.getBoundingClientRect(),c=e.closest('.bifb').getBoundingClientRect(),s=getComputedStyle(e);return {w:r.width,h:r.height,overflow:e.scrollWidth-e.clientWidth,within:r.left>=c.left&&r.right<=c.right,background:s.backgroundColor,color:s.color,txt:e.textContent}});
  assert.equal(a.within,true,JSON.stringify(a));assert.ok(a.overflow<=1,JSON.stringify(a));assert.match(a.txt,/^\+ стент в /);
  await g.screenshot({path:out+'/'+tag+'-'+theme+'-'+z+'.png',animations:'disabled'});
 }
}
async function sample(p,btn){
 await btn.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await settle(p);
 await p.evaluate(()=>{window.trace=[];document.addEventListener('click',()=>{const t=performance.now();window.trace.push([0,scrollY]);const rec=n=>{trace.push([n-t,scrollY]);if(n-t<650)requestAnimationFrame(rec)};requestAnimationFrame(rec)},{capture:true,once:true})});
 await btn.click();await settle(p,700);
 const tr=await p.evaluate(()=>trace);
 const d=tr.at(-1)[1]-tr[0][1],maxStep=Math.max(...tr.slice(1).map((x,i)=>Math.abs(x[1]-tr[i][1])));
 if(Math.abs(d)>35){assert.ok(tr.length>10,JSON.stringify(tr));assert.ok(maxStep<Math.abs(d)*.5,JSON.stringify(tr));assert.ok(tr.slice(1).every((x,i)=>Math.sign(d)*(x[1]-tr[i][1])>=-2),JSON.stringify(tr));}
 return {delta:d,maxStep,frames:tr.length,trace:tr};
}
async function test(b,origin,inv,broken,shot=false,missing='side'){
 const p=await open(b,file);try{
 const g=await setup(p,origin,inv);const side=await g.locator('.bs2').inputValue(),id0=await g.getAttribute('data-seq');
 const entry=missing==='side'?p.locator('.srow[data-k='+side+'] .ent').last():p.locator('.srow[data-k=pka] .ent').first();
 await entry.evaluate(e=>{$$('.es,.egb,.eo2',e).forEach(x=>x.checked=false);$$('.egb',e)[1].checked=true;e.dataset.m='1';upd()});
 const want=await entry.evaluate(e=>bfFailureLocation(e));const failedId=await entry.getAttribute('data-seq');
 if(broken){await entry.locator('.dxin').click();await p.locator('[data-m=br]').click()}else await entry.locator('[data-del]').click();
 await settle(p,350);const btn=pill(g,origin,missing);assert.equal(await btn.isVisible(),true);
 if(shot)await capture(p,g,btn,origin+'-'+(broken?'broken':'empty'));
 await p.evaluate(()=>{document.documentElement.style.zoom=1;fit()});await p.setViewportSize({width:1632,height:640});await settle(p);
 const n=await p.locator('.ent:not(.bap)').count();
 const trajectory=await sample(p,btn);
 const replacement=p.locator('.ent[data-bfx="'+id0+'"][data-bf-pick-role="'+missing+'"]').last();
 assert.equal(await replacement.count(),1);assert.equal(await p.locator('.ent:not(.bap)').count(),n+1);
 assert.equal(await replacement.locator('.ez').inputValue(),'');
 assert.equal(await replacement.locator('.ez').evaluate(e=>document.activeElement===e),true);
 assert.equal(await btn.isVisible(),false);
 if(broken){assert.deepEqual(await replacement.evaluate(e=>bfFailureLocation(e)),want);assert.equal(await p.locator('.bent[data-seq="'+failedId+'"]').count(),1);}
 const r=await replacement.evaluate(e=>({top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom,vh:innerHeight}));
 assert.ok(r.top>=0&&r.bottom<=r.vh+1,JSON.stringify(r));
 await replacement.locator('.ez').fill('2522');await replacement.locator('.ez').press('Tab');await settle(p);
 assert.match(await text(p),/2,5\s*×\s*22/);assert.equal(await realCopy(p),await text(p));
 console.log('PASS',origin,inv,broken,missing,JSON.stringify({delta:trajectory.delta,maxStep:trajectory.maxStep,frames:trajectory.frames}));
 fs.writeFileSync(out+'/'+origin+'-'+inv+'-'+broken+'-'+missing+'.json',JSON.stringify(trajectory,null,2));
 }finally{await p.close()}
}
async function cancelTest(b,mode){
 const p=await open(b,file);try{
 const g=await setup(p,'wizard',false),side=await g.locator('.bs2').inputValue(),e=p.locator('.srow[data-k='+side+'] .ent').last();
 await e.locator('.dxin').click();await p.locator('[data-m=br]').click();await settle(p,300);
 await p.setViewportSize({width:1632,height:640});if(mode==='reduce')await p.emulateMedia({reducedMotion:'reduce'});await settle(p);
 const btn=pill(g,'wizard','side'),n=await p.locator('.ent:not(.bap)').count();
 await btn.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await settle(p);
 await btn.click();
 if(mode==='reduce'){assert.equal(await p.evaluate(()=>bfScrollFrame),0);assert.equal(await p.locator('.ent:not(.bap)').count(),n+1);}
 else if(mode==='wheel'){await p.mouse.wheel(0,-120);await settle(p,80);assert.equal(await p.evaluate(()=>bfScrollFrame),0);const y=await p.evaluate(()=>scrollY);await settle(p,500);assert.ok(Math.abs((await p.evaluate(()=>scrollY))-y)<20);}
 else if(mode==='undo'){await p.locator('#undo').click();await settle(p,500);assert.equal(await p.evaluate(()=>bfScrollFrame),0);assert.equal(await p.locator('.ent:not(.bap)').count(),n);}
 else{await btn.evaluate(e=>e.click());await settle(p,600);assert.equal(await p.locator('.ent:not(.bap)').count(),n+1);}
 console.log('PASS cancellation/duplicate/reduced',mode);
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 for(const mode of ['reduce','wheel','undo','rapid'])await cancelTest(b,mode);
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
