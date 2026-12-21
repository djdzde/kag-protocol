const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
(async()=>{const b=await chromium.launch();try{const p=await b.newPage({viewport:{width:1366,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(process.env.KAG).href);
 await p.evaluate(()=>{window._ETR=1;RESET();$('#stent').checked=true;const r=row('pm');$$('.v',r).forEach(f=>f.value='75');upd();const sr=$('.srow[data-k=pm]');addSt(sr,'0');upd();addSt(sr,'2');upd();const es=$$('.ent',sr);for(const [e,i,j,z] of [[es[0],0,1,'3030'],[es[1],1,2,'27526']]){$$('.es',e).forEach((f,n)=>f.checked=n===i||n===j);$('.ov',e).checked=true;$('.ez',e).value=z;e.dataset.m='1'}upd()});
 const snapshot=()=>p.evaluate(()=>[...document.querySelectorAll('.srow[data-k=pm] .ent')].map(e=>{
  const svg=e.querySelector('.stent-mini')?.shadowRoot?.querySelector('svg'),mesh=svg?.querySelector('.sm-active rect');
  return {seq:e.dataset.seq,on:e.dataset.on,segments:[...e.querySelectorAll('.es')].map(x=>x.checked),active:mesh?['x','y','width','height'].map(k=>mesh.getAttribute(k)):null,ghost:svg?.querySelectorAll('.sm-ghost').length}
 }));
 const before=await snapshot(),[a,c]=before;assert(a.active&&c.active&&a.ghost&&c.ghost,JSON.stringify(before));
 const source=p.locator('#stline .mb[data-seq="'+c.seq+'"]'),target=p.locator('#stline .mb[data-seq="'+a.seq+'"]');await source.scrollIntoViewIfNeeded();const x=await source.boundingBox(),y=await target.boundingBox();
 // Real drag towards the leading half of the first ribbon pill (not direct model calls).
 await p.mouse.move(x.x+x.width/2,x.y+x.height/2);await p.mouse.down();await p.mouse.move(y.x+y.width*.10,y.y+y.height/2,{steps:20});await p.mouse.up();await p.waitForTimeout(500);
 const after=await snapshot();assert.notDeepEqual(after.map(x=>x.on),before.map(x=>x.on),'ribbon order did not change');
 assert.deepEqual(after.map(x=>[x.seq,x.segments,x.active]),before.map(x=>[x.seq,x.segments,x.active]),'reordering changed anatomical geometry');assert(after.every(x=>x.ghost===1));
 await p.locator('#undo').click();await p.waitForTimeout(350);assert.deepEqual(await snapshot(),before,'undo changed dynamic anatomy or order');assert.deepEqual(errors,[]);console.log('PASS real ribbon drag, preserved geometry and neighbor, Undo');await p.close();
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
