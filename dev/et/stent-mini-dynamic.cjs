const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),fs=require('fs');
const out=process.env.REPORT||'/tmp/stent-mini-report';fs.mkdirSync(out,{recursive:true});
const files=[['new',process.env.KAG],['same',process.env.KAG_BASE]].filter(x=>x[1]);
const pause=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const text=p=>p.evaluate(()=>['o1','o2','o3','o4','o5','o6'].map(id=>$('#'+id).value));
const card=(p,k,i=0)=>p.locator('.srow[data-k='+k+'] .ent').nth(i);
const loc=(p,k,i=0)=>card(p,k,i).locator('.stent-mini');
const state=async(c)=>c.evaluate(e=>{const el=e.querySelector(':scope>.stent-mini'),svg=el?.shadowRoot?.querySelector('svg')||el?.querySelector('svg');if(!el||!svg)return null;
 const x=el.getBoundingClientRect(),h=e.querySelector('.eh').getBoundingClientRect(),style=getComputedStyle(el),hit=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
 const blockers=[...e.querySelector('.eh').querySelectorAll(".enum,.ea,.el_,.es_,.seg3,label,button,select,input:not([type=hidden])"),...e.querySelectorAll(':scope>.dxin')].flatMap(b=>{const r=b.getBoundingClientRect(),s=getComputedStyle(b);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&s.display!=='none'&&hit(x,r)?[b.className]:[]});
 return{kind:el.dataset.kind,label:el.dataset.label,peers:el.dataset.peers,visible:style.visibility==='visible'&&style.display!=='none',width:x.width,header:[h.left,h.top,h.right,h.bottom],box:[x.left,x.top,x.right,x.bottom],blockers,active:[...svg.querySelectorAll('.sm-active')].map(q=>q.outerHTML),ghost:svg.querySelectorAll('.sm-ghost').length,dash:svg.querySelectorAll('.sm-overlap').length,labels:[...svg.querySelectorAll('.sm-label')].map(x=>x.textContent),transition:svg.querySelectorAll('.sm-active.sm-transition').length,svg:svg.outerHTML}
});
function visible(s,label){
 assert(s&&s.visible,label+': no visible diagram');assert(!s.blockers.length,label+' overlap: '+JSON.stringify(s.blockers));
 assert(s.box[0]>=s.header[0]-1&&s.box[1]>=s.header[1]-1&&s.box[2]<=s.header[2]+1&&s.box[3]<=s.header[3]+1,label+' crosses header');
 assert(s.width<=164.5,label+' over 164 logical px');return s;
}
async function page(b,file,z=1,w=1366,h=900){
 const p=await b.newPage({viewport:{width:Math.round(w/z),height:Math.round(h/z)},deviceScaleFactor:z}),errs=[];
 p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(file).href);
 await p.evaluate(()=>{window._ETR=1;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $('#cl').dataset.t;defCol();upd()});
 return {p,errs};
}
const reset=p=>p.evaluate(()=>{ANSET({});RESET();$('#stent').checked=true;upd()});
const setup=(p,k,where='1')=>p.evaluate(([k,where])=>{const r=row(k);$$('.v',r)[Number(where)>=0?Number(where):0].value='80';upd();addSt($('.srow[data-k='+k+']'),where);upd()},[k,where]);
const fill=async(c,v='3018')=>{await c.locator('.ez').fill(v);await c.locator('.ez').blur()};
const undo=async p=>{await p.locator('#undo').click();await pause(p)};
const each=async(pairs,fn)=>{for(const {p} of pairs)await fn(p)};
const compare=async pairs=>{if(pairs.length===2)assert.deepEqual(await text(pairs[0].p),await text(pairs[1].p),'clinical text changed by UI')};
const dims=c=>c.evaluate(e=>[e.offsetWidth,e.offsetHeight,e.querySelector('.eh').offsetHeight]);
const geomEqual=async(pairs,k,i=0)=>{if(pairs.length===2)assert.deepEqual(await dims(card(pairs[0].p,k,i)),await dims(card(pairs[1].p,k,i)),k+' card resized')};
const clickSeg=(p,k,i,n)=>card(p,k,i).locator('label:has(>.es)').nth(n).click();
const clickMenu=async(p,c,m)=>{await c.locator('.dxin').click();await p.locator('#emenu button[data-m='+m+']').click();await pause(p)};
(async()=>{const b=await chromium.launch();try{
 for(const [w,h,z] of [[1366,900,1],[1366,900,1.3],[1280,720,1.5]].filter(q=>!process.env.SCALE||Number(process.env.SCALE)===q[2])){
  const pairs=[];for(const [kind,file] of files)pairs.push({kind,...await page(b,file,z,w,h)});
  const p=pairs[0].p;
  await each(pairs,async q=>{await reset(q);await setup(q,'pm');await fill(card(q,'pm'));await pause(q)});
  let s=visible(await state(card(p,'pm')),'normal '+z);assert.equal(s.kind,'plain');assert.equal(s.label,'ПМЖВ');
  await compare(pairs);await geomEqual(pairs,'pm');await card(p,'pm').screenshot({path:out+'/normal-'+z+'.png'});
  // A real click changes P/S/D and a real boundary click moves the active mesh.
  const middle=s.active.join('');
  await each(pairs,async q=>{await clickSeg(q,'pm',0,0);await clickSeg(q,'pm',0,1);await pause(q)});
  s=visible(await state(card(p,'pm')),'proximal');assert.notEqual(s.active.join(''),middle);
  const prox=s.active.join('');
  await each(pairs,async q=>{await card(q,'pm').locator('.egb').first().click();await pause(q)});
  s=visible(await state(card(p,'pm')),'boundary');assert.notEqual(s.active.join(''),prox);await compare(pairs);await geomEqual(pairs,'pm');
  await each(pairs,async q=>{await q.evaluate(()=>{ANSET({pm:2});upd()});await pause(q)});
  s=visible(await state(card(p,'pm')),'personalized');assert.equal(s.label,'ПНА');assert(s.labels.includes('ПНА'));
  // Regular card changes to and from BAP, and Undo restores the image.
  await each(pairs,async q=>{await clickMenu(q,card(q,'pm'),'ba')});
  assert.equal(await loc(p,'pm').count(),0,'BAP leaked scheme');await compare(pairs);
  await each(pairs,undo);assert(visible(await state(card(p,'pm')),'undo BAP'));await compare(pairs);
  await each(pairs,async q=>{await clickMenu(q,card(q,'pm'),'br')});
  assert.equal(await p.locator('.srow[data-k=pm] .bent .stent-mini').count(),0,'broken leaked scheme');await compare(pairs);
  await each(pairs,undo);assert(visible(await state(card(p,'pm')),'undo broken'));
  // Separate osteal branch, and transition between anatomically linked parent and side.
  await each(pairs,async q=>{await reset(q);await setup(q,'ov','o');await fill(card(q,'ov'));await pause(q)});
  s=visible(await state(card(p,'ov')),'OV ostial');assert.equal(s.kind,'ostial');assert(s.labels.includes('ОВ')&&s.labels.includes('ПМЖВ'));await compare(pairs);await geomEqual(pairs,'ov');
  await card(p,'ov').screenshot({path:out+'/ostial-ov-'+z+'.png'});
  await each(pairs,async q=>{await reset(q);await setup(q,'pm');await fill(card(q,'pm'));await card(q,'pm').locator('label:has(>.etx)').click();await pause(q)});
  s=visible(await state(card(p,'pm')),'transition');assert.equal(s.kind,'transition');assert.equal(s.transition,1);assert(s.labels.includes('ПМЖВ')&&s.labels.some(v=>v.startsWith('ДВ')));await compare(pairs);await geomEqual(pairs,'pm');
  await card(p,'pm').screenshot({path:out+'/transition-'+z+'.png'});
  await each(pairs,async q=>{await card(q,'pm').locator('label:has(>.etx)').click();await pause(q)});assert.equal((await state(card(p,'pm'))).kind,'plain');await each(pairs,undo);assert.equal((await state(card(p,'pm'))).kind,'transition');
  // Other supported branch: VTК from OV ostium.
  await each(pairs,async q=>{await reset(q);await setup(q,'vtk','o');await fill(card(q,'vtk'));await pause(q)});
  s=visible(await state(card(p,'vtk')),'VTK ostial');assert.equal(s.kind,'ostial');assert(s.labels.includes('ОВ')&&s.labels.includes('ВТК'));await compare(pairs);
  // Overlap two actual stents on the same vessel, both views must highlight the active one.
  await each(pairs,async q=>{await reset(q);await q.evaluate(()=>{const r=row('pm');$$('.v',r).forEach(f=>f.value='80');upd();const sr=$('.srow[data-k=pm]');addSt(sr,'0');upd();addSt(sr,'2');upd();const [a,b]=$$('.ent',sr);for(const [e,i,j] of [[a,0,1],[b,1,2]]){$$('.es',e).forEach((f,n)=>f.checked=n===i||n===j);$('.ov',e).checked=true;e.dataset.m='1'}upd()});await fill(card(q,'pm',0),'3030');await fill(card(q,'pm',1),'27526');await pause(q)});
  const a=visible(await state(card(p,'pm',0)),'overlap first'),d=visible(await state(card(p,'pm',1)),'overlap second');
  for(const x of [a,d]){assert.equal(x.kind,'overlap');assert.equal(x.ghost,1);assert.equal(x.dash,1)}
  assert.notEqual(a.active.join(''),d.active.join(''));await compare(pairs);await geomEqual(pairs,'pm',0);await geomEqual(pairs,'pm',1);
  await card(p,'pm',0).screenshot({path:out+'/overlap-first-'+z+'.png'});await card(p,'pm',1).screenshot({path:out+'/overlap-second-'+z+'.png'});
  // Turning off overlap through actual control removes the ghost from both cards.
  await each(pairs,async q=>{await card(q,'pm',1).locator('label:has(>.ov)').click();await pause(q)});
  assert.equal((await state(card(p,'pm',0))).ghost,0);assert.equal((await state(card(p,'pm',1))).ghost,0);await each(pairs,undo);
  assert.equal((await state(card(p,'pm',0))).ghost,1);assert.equal((await state(card(p,'pm',1))).ghost,1);
  // Ribbon reordering changes ordinal context, not anatomy. Same protocol on control.
  const old=await p.evaluate(()=>[...document.querySelectorAll('.srow[data-k=pm] .ent')].map(e=>[e.dataset.seq,e.dataset.on,[...e.querySelectorAll('.es')].map(x=>x.checked)]));
  await each(pairs,async q=>{const sq=await card(q,'pm',1).getAttribute('data-seq');const pill=q.locator('#stline .mb[data-seq="'+sq+'"]');await pill.hover();await pill.locator('button[data-mv="-1"]').click();await pause(q)});
  const changed=await p.evaluate(()=>[...document.querySelectorAll('.srow[data-k=pm] .ent')].map(e=>[e.dataset.seq,e.dataset.on,[...e.querySelectorAll('.es')].map(x=>x.checked)]));
  assert.deepEqual(changed.map(x=>[x[0],x[2]]),old.map(x=>[x[0],x[2]]));assert.notDeepEqual(changed.map(x=>x[1]),old.map(x=>x[1]));await compare(pairs);await each(pairs,undo);
  // One normal card overlaps with an existing bifurcation: only context is drawn on the regular card.
  await each(pairs,async q=>{await reset(q);await q.evaluate(()=>{const r=row('pm');$$('.v',r).forEach(f=>f.value='80');$$('.v',row('dv'))[0].value='75';upd();const sr=$('.srow[data-k=pm]');addSt(sr,'1');upd();addBif('pm');upd();addSt(sr,'2');upd();const ents=$$('.ent',sr);$('.ebf',ents.at(-1)).checked=false;$$('.es',ents.at(-1)).forEach((f,i)=>f.checked=i>0);$('.ov',ents.at(-1)).checked=true;upd()});await fill(card(q,'pm',0),'3020');await fill(card(q,'pm',1),'27526');await pause(q)});
  assert.equal(await loc(p,'pm',0).count(),0,'duplicate bif image');s=visible(await state(card(p,'pm',1)),'bif context');assert.equal(s.kind,'bif-overlap');assert(s.labels.some(v=>v.startsWith('ДВ'))&&s.ghost>0&&s.dash>0);await compare(pairs);
  await card(p,'pm',1).screenshot({path:out+'/bif-overlap-'+z+'.png'});
  // Graft long names, sequential target names, and a real recanalization conversion.
  await each(pairs,async q=>{await reset(q);await q.evaluate(()=>{confirmGraftTargets(new Set(['ov']));const g=row('g_ov');$$('.v',g)[1].value='80';upd();SQADD(g);$('.sqk',g).value='vtk';SQSYNC(g,'ov');upd();SQADD(g);$$('.sqk',g)[1].value='zbvo';SQSYNC(g,'ov');upd();addSt($('.srow[data-k=g_ov]'),'1');upd()});await fill(card(q,'g_ov'));await pause(q)});
  s=await state(card(p,'g_ov'));assert(s&&s.label.includes('АКШ')&&s.label.includes('ОВ')&&s.label.includes('ВТК'),JSON.stringify(s));
  if(s.visible)visible(s,'sequential graft');else console.log('safe hide: long sequential graft only',z,s.label);await compare(pairs);await geomEqual(pairs,'g_ov');
  await card(p,'g_ov').screenshot({path:out+'/graft-'+z+'.png'});
  await each(pairs,async q=>{await reset(q);await q.evaluate(()=>{const r=row('pka');$('.occ',r).checked=true;$('.oc',r).checked=true;upd();addSt($('.srow[data-k=pka]'),'0');upd()});await fill(card(q,'pka'));await pause(q)});
  await each(pairs,async q=>{await clickMenu(q,card(q,'pka'),'rc')});
  assert.equal(await p.locator('.srow[data-k=pka] .ent.recan').count(),1);assert.equal(await loc(p,'pka').count(),0);await compare(pairs);
  await each(pairs,undo);assert(visible(await state(card(p,'pka')),'undo recan'));
  for(const {p,errs} of pairs){assert.deepEqual(errs,[]);await p.close()}
  console.log('PASS actual UI dynamic schematics, clinical parity/geometry',w,h,z);
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
