const assert=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('fs'),path=require('path');
const {open,group,zoom}=require('../batch4a/qa.cjs');
const file=path.resolve(__dirname,'../../../test-builds/KAG_v4.38_UI_integrated_offline.html');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 const p=await open(b,file);await p.setViewportSize({width:1536,height:864});await zoom(p,1);const results=[];
 await group(p,{tech:'rT',inv:true,kiss:async()=>{
 const w=p.locator('#bfch .dil13');
 for(const [sel,direction] of [['.bpre2-add',1],['.kiss-add',1],['.kiss-remove',-1],['.bpre2-remove',-1]]){
  await p.waitForTimeout(260);await p.evaluate(()=>{window.__trace=[];const st=performance.now();const rec=()=>{const b=document.querySelector('#bfch .card').getBoundingClientRect();window.__trace.push({t:performance.now()-st,x:b.x,y:b.y,h:b.height,bottom:b.bottom,viewport:innerHeight});if(performance.now()-st<600)requestAnimationFrame(rec)};requestAnimationFrame(rec)});
  await w.locator(sel).click();await p.waitForTimeout(630);const f=await p.evaluate(()=>window.__trace);
  assert.ok((f.at(-1).h-f[0].h)*direction>30,sel+' nonexpanding');
  for(let i=1;i<f.length;i++){assert.ok((f[i].h-f[i-1].h)*direction>=-.1,sel+' jitter');assert.ok(Math.abs(f[i].x-f[0].x)<.1);assert.ok(f[i].bottom<=f[i].viewport+.1&&f[i].y>=0)}
  assert.ok(new Set(f.map(x=>Math.round(x.h))).size>4,sel+' abrupt');
  results.push({sel,direction,frameCount:f.length,height:[f[0].h,f.at(-1).h],frames:f});
 }
 }});
 fs.writeFileSync((process.env.QA_OUT||'/tmp/kag-ui-integrated')+'/animation.json',JSON.stringify(results,null,2));console.log('PASS 4 motion traces',results.map(x=>[x.sel,x.frameCount,x.height]));
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
