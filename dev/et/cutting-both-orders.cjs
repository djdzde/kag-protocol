const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
(async()=>{const b=await chromium.launch();try{
 for(const [mode,zoom,stentFirst] of [[0,1,false],[1,1.3,false],[2,1.5,false],[0,1,true],[1,1.3,true],[2,1.5,true]]){
  const p=await b.newPage({viewport:{width:Math.ceil(1600*zoom)+34,height:Math.ceil(1050*zoom)}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(process.env.KAG).href);
  await p.evaluate(({mode,zoom,stentFirst})=>{window._ETR=1;RESET();$("#stent").checked=true;$("#st2").checked=mode>0;$("#nkg").checked=mode===2;$$(".v",row("pm"))[1].value="90";upd();const r=$(".srow[data-k=pm]");addSt(r,'1');upd();if(stentFirst){addSt(r,'1');upd();BAPT(r.querySelectorAll('.ent')[1],true)}else{BAPT(r.querySelector('.ent'),true);addSt(r,'1')}upd()}, {mode,zoom,stentFirst});
  assert.equal(await p.evaluate(()=>window.ZM),zoom);
  const cut=p.locator('.srow[data-k=pm] .ent.bap'),st=p.locator('.srow[data-k=pm] .ent:not(.bap)');
  await cut.locator('.eb').fill('2,75');await cut.locator('.eq').fill('10');await cut.locator('.eq').blur();await cut.locator('.bap-cut-label').click();
  assert.equal(await st.locator('.eb').inputValue(),'');assert.equal(await st.locator('.eq').inputValue(),'');assert(await st.locator('.eb').isEditable());assert(await st.locator('.eq').isEditable());
  await st.locator('.ez').fill('3018');await st.locator('.ez').blur();const before=await p.locator('#o2').inputValue();assert(!/выполнена предилатация/.test(before),before);
  await st.locator('.eb').fill('225');await st.locator('.eb').blur();assert.equal(await st.locator('.eb').inputValue(),'2,25');await st.locator('.eq').fill('14');await st.locator('.eq').blur();
  const get=async()=>({text:await p.locator('#o2').inputValue(),ribbon:await p.locator('#stline .mb').evaluateAll(a=>a.map(e=>({seq:e.dataset.seq,text:e.innerText}))) });
  const check=(r,cutFirst)=>{const a=r.text.indexOf('выполнена предилатация'),c=r.text.search(/режущим (?:баллонным катетером|БК)/i),z=r.text.search(/имплантирован/i);assert(a>=0&&c>=0&&z>=0&&(cutFirst?c<a:a<c)&&Math.max(a,c)<z,JSON.stringify(r));assert.equal((r.text.match(/режущим (?:баллонным катетером|БК)/gi)||[]).length,1);assert.equal((r.text.match(/выполнена предилатация/gi)||[]).length,1);assert.equal(r.ribbon.length,3);assert.match(r.ribbon[cutFirst?0:1].text,/Режущий БК/);assert.match(r.ribbon[cutFirst?1:0].text,/2,25/)};
  const initial=await get();console.log('INITIAL',mode,zoom,JSON.stringify(initial.ribbon));check(initial,true); // cutting should precede the stent even if the card was added late
  const drag=async(from,to)=>{await from.scrollIntoViewIfNeeded();const a=await from.boundingBox(),b=await to.boundingBox();await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();await p.mouse.move(b.x+b.width*(a.x>b.x?0.12:0.88),b.y+b.height/2,{steps:20});await p.mouse.up();await p.waitForTimeout(350)};
  const pd=p.locator('#stline .pdk'),cutPlate=p.locator('#stline .mb').filter({hasText:'Режущий БК'});await drag(cutPlate,pd);const swapped=await get();console.log('SWAP',JSON.stringify(swapped.ribbon));check(swapped,false);
  await drag(pd,cutPlate);const back=await get();check(back,true);await p.locator('#undo').click();check(await get(),false);await p.locator('#undo').click();check(await get(),true);
  await drag(cutPlate,pd);check(await get(),false);await cutPlate.hover();await cutPlate.locator('[data-mv=\"1\"]').click();check(await get(),false); // cannot move cutting beyond matched stent
  await p.evaluate(()=>{setTab('out');Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{window.__copied=t;return Promise.resolve()}}})});await p.locator('.btn[data-c=o2]').first().click();assert.equal(await p.evaluate(()=>window.__copied),(await get()).text);
  assert.deepEqual(errors,[]);await p.close();console.log('PASS',mode,zoom,stentFirst);
 }
 // An inherited common diameter is suppressed, then the physician can
 // override it locally while keeping the other third and prior pressure.
 const p=await b.newPage({viewport:{width:1634,height:1050}});await p.goto(pathToFileURL(process.env.KAG).href);
 await p.evaluate(()=>{window._ETR=1;RESET();$("#stent").checked=true;$$(".v",row("pm"))[0].value="80";$$(".v",row("pm"))[1].value="90";upd();const r=$(".srow[data-k=pm]");addSt(r,'0');upd()});
 const st=p.locator('.srow[data-k=pm] .ent:not(.bap)');await st.first().locator('.eb').fill('2,0');await st.first().locator('.eq').fill('14');await st.first().locator('.eq').blur();
 await p.evaluate(()=>{const r=$(".srow[data-k=pm]");addSt(r,'1');upd();BAPT(r.querySelectorAll('.ent')[1],true);addSt(r,'1');upd()});
 const cut=p.locator('.srow[data-k=pm] .ent.bap'),target=st.nth(1);assert.equal(await target.locator('.eb').inputValue(),'2,0');await cut.locator('.eb').fill('2,75');await cut.locator('.bap-cut-label').click();assert.equal(await target.locator('.eb').inputValue(),'');assert(await target.locator('.eb').isEditable());
 await target.locator('.eb').fill('225');await target.locator('.eb').blur();assert.equal(await target.locator('.eb').inputValue(),'2,25');assert.equal(await target.locator('.eq').inputValue(),'14');assert.equal(await st.first().locator('.eb').inputValue(),'2,0');
 await cut.locator('.bap-cut-label').click();assert.equal(await target.locator('.eb').inputValue(),'2,25');await cut.locator('.bap-cut-label').click();assert.equal(await target.locator('.eb').inputValue(),'2,25');console.log('PASS distinct third / previous auto value / pressure / toggle');await p.close();
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
