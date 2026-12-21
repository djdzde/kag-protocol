const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
(async()=>{
 const b=await chromium.launch();
 try{
  for(const mode of [0,1,2]){
   const p=await b.newPage({viewport:{width:1366,height:900}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(process.env.KAG).href);
   await p.evaluate(mode=>{window._ETR=1;RESET();$("#stent").checked=true;$("#st2").checked=mode>0;$("#nkg").checked=mode===2;$$(".v",row("pm"))[1].value="90";upd();addSt($(".srow[data-k=pm]"),"1");upd()},mode);
   const st=p.locator('.srow[data-k=pm] .ent:not(.bap)'),cut=p.locator('.srow[data-k=pm] .ent.bap');
   await st.locator('.eb').fill('2,25');await st.locator('.eq').fill('14');await st.locator('.ez').fill('3018');await st.locator('.ez').blur();
   const before=await p.locator('#o2').inputValue(),plus=p.locator('[data-pdcut]');assert.equal(await plus.count(),1);
   await plus.locator('xpath=../..').hover();await plus.click();assert.equal(await cut.count(),1);
   await p.locator('#undo').click();assert.equal(await cut.count(),0);assert.equal(await p.locator('#o2').inputValue(),before);
   await plus.locator('xpath=../..').hover();await plus.click();assert.equal(await cut.count(),1);await cut.locator('.eb').fill('2,75');await cut.locator('.eq').fill('10');await cut.locator('.eq').blur();
   const text=await p.locator('#o2').inputValue(),a=text.indexOf('выполнена предилатация'),c=text.search(/режущим (?:баллонным катетером|БК)/i),z=text.search(/имплантирован/i);
   assert(a>=0&&a<c&&c<z,text);assert.match(text,/2,25 мм/);assert.match(text,/2,75 мм/);
   await p.evaluate(()=>{setTab('out');Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{window.__copied=t;return Promise.resolve()}}})});const copy=p.locator('.btn[data-c=o2]').first();assert(await copy.isVisible(),'copy action must be visible');await copy.click();assert.equal(await p.evaluate(()=>window.__copied),text,'copied text must exactly match generated text');
   assert.deepEqual(errors,[]);console.log('MODE',mode,'order+undo PASS');await p.close();
  }
  const p=await b.newPage({viewport:{width:1366,height:900}});await p.goto(pathToFileURL(process.env.KAG).href);
  await p.evaluate(()=>{window._ETR=1;RESET();$("#stent").checked=true;$$(".v",row("pm"))[1].value="90";upd();const r=$(".srow[data-k=pm]");addSt(r,"1");addSt(r,"1");upd()});
  const st=p.locator('.srow[data-k=pm] .ent:not(.bap)'),manual=st.first(),auto=st.nth(1);
  await manual.locator('.eb').fill('2,25');await manual.locator('.eq').fill('14');await manual.locator('.eq').blur();assert.equal(await auto.locator('.eb').inputValue(),'2,25');
  const plus=p.locator('[data-pdcut]');assert.equal(await plus.count(),1);await plus.locator('xpath=../..').hover();await plus.click();
  const c=p.locator('.srow[data-k=pm] .ent.bap');assert.equal(await c.count(),1);assert.equal(await auto.locator('.eb').inputValue(),'');assert.equal(await manual.locator('.eb').inputValue(),'2,25');
  await c.locator('.bap-cut-label').click();assert.equal(await auto.locator('.eb').inputValue(),'2,25');assert.equal(await manual.locator('.eb').inputValue(),'2,25');await p.locator('#undo').click();assert.equal(await auto.locator('.eb').inputValue(),'');assert.equal(await manual.locator('.eb').inputValue(),'2,25');
  console.log('MANUAL / PROPAGATED same third PASS');await p.close();
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
