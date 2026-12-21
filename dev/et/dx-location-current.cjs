const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),fs=require('fs');
const R=__dirname,HTML=process.env.KAG;
async function setup(p,tech,transition){
 await p.evaluate(transition=>{window._ETR=1;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $('#cl').dataset.t;defCol();$('#stent').checked=true;$$('.v',row('pm'))[1].value='85';$$('.v',row('dv'))[0].value='80';upd();addSt($('.srow[data-k=pm]'),'1');upd();addSt($('.srow[data-k='+(transition?'pm':'dv')+']'),transition?'1':'0');upd()},transition);
 const main=p.locator('.srow[data-k=pm] .ent').first(),side=p.locator('.srow[data-k='+(transition?'pm':'dv')+'] .ent').last();
 for(const [card,size] of [[main,'3028'],[side,'2518']]){await card.locator('.ez').fill(size);await card.locator('.ez').blur()}
 if(transition){await side.locator('label:has(>.etx)').click();await side.locator('.exb').selectOption('dv');await side.locator('.ext').selectOption('0')}
 await p.locator('#stline [data-stpop]').last().click();const add=p.locator('[data-addbf=pm]').last();if(!await add.isVisible())await p.locator('[data-apsp]').click();await add.click();await p.locator('#bfch [data-bfch-i="0"]').click();await p.locator('#bfch [data-bfch-t='+tech+']').click();await p.locator('#bfch .wiz-stent-line').first().click();await p.locator('#bfch .wiz-stent-line').first().click();
 if(tech==='T'&&transition)await p.locator('.wiz-side-confirm .create11').click();
 const kiss=p.locator('#bfch [name=kk]');if(!await kiss.isChecked())await kiss.check();for(const [k,v] of [['k1','3,0'],['k2','2,5'],['k1p','12'],['k2p','12']])await p.locator('#bfch [name='+k+']').fill(v);await p.locator('#bfch .dil13 .create11').click();await p.waitForFunction(()=>!document.querySelector('#bfch'));
}
async function dx(p,card){
 await card.locator('.dxin').click();await p.locator('#emenu button[data-m=dx]').click();
 const seq=await card.getAttribute('data-seq'),d=p.locator('.dxc[data-ent="'+seq+'"]');await d.locator('label:has(>.dxn)').click();await d.locator('.dxt').selectOption('B');
}
const read=p=>p.evaluate(()=>({out:$('#o2').value,st:sl().map(e=>({k:e.k,ix:e.ix,gr:e.gr,ost:e.ost,xt:e.xt,xb:e.xb,xtt:e.xtt,tr1:e.tr1,tb:e.tb,tt:e.tt,side:e.bfSideRoute,seq:e.sq,on:e.el.dataset.on,enum:$('.enum',e.el).textContent,ov:e.ovc,bap:e.bap,fail:e.fail,dx:!!dxOf(e.el)})),bif:BIFREC().map(r=>[r.tech,...r.st.map(x=>[x.role,x.row,x.el.dataset.seq])]),warn:WARN.map(x=>x.t)}));

const baseline=process.env.BASELINE;
const snap=p=>p.evaluate(()=>({texts:Array.from({length:6},(_,i)=>$('#o'+(i+1)).value),stats:typeof STATF==='function'?STATF():null}));
const lead=d=>d.out.match(/На ангиограмме[^.]*диссекции[^.]*\./)?.[0];
async function newPage(b,h=HTML){const p=await b.newPage({viewport:{width:1366,height:900}});p.on('pageerror',e=>{throw e});await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(h).href);await p.evaluate(()=>{window._ETR=1;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $('#cl').dataset.t;defCol()});return p}
async function ordinary(p,segs){await p.evaluate(segs=>{$('#stent').checked=true;$$('.v',row('pm'))[0].value='85';upd();const sr=$('.srow[data-k=pm]');for(let s of segs){const bp=s==='BAP';addSt(sr,bp?'0':s);upd();if(bp){BAPT($$('.ent',sr).at(-1),true);upd()}}},segs);const cards=p.locator('.srow[data-k=pm] .ent:not(.bap)');for(const card of await cards.all()){await card.locator('.ez').fill('3020');await card.locator('.ez').blur()}return cards}
async function dxloc(p,c){return p.locator('.dxc[data-ent="'+await c.getAttribute('data-seq')+'"] .dxloc')}
(async()=>{const b=await chromium.launch();let n=0;try{
 const parity=async(p,mk)=>{if(!baseline)return;const q=await newPage(b,baseline);await mk(q);assert.deepEqual(await snap(p),await snap(q));await q.close();console.log('PARITY PASS',++n)};
 for(const [tech,transition] of [['T',false],['T',true],['cul',true],['rT',false]]){
 const p=await newPage(b),mk=async q=>{await setup(q,tech,transition);await q.evaluate(()=>{addSt($('.srow[data-k=dv]'),'b0');upd()});const c=q.locator('.srow[data-k=dv] .ent').last();await c.locator('.ez').fill('2518');await c.locator('.ez').blur()};await mk(p);await parity(p,mk);const c=p.locator('.srow[data-k=dv] .ent').last();await dx(p,c);const d=await read(p),side=d.st.find(s=>s.k==='dv'&&!s.dx||s.side);assert.ok(lead(d)?.includes('у дистального края '+(side.on==='0'?'первого':'второго')+' стента (ДВ)'),lead(d));console.log('EDGE PASS',tech,transition,lead(d));await p.close()}
 for(const [segs,expect] of [[['0','b0'],'дистального края первого'],[['2','b1'],'проксимального края первого'],[['0','0'],'На ангиограмме визуализируются'],[['0','2'],'На ангиограмме визуализируются'],[['BAP','b0'],'На ангиограмме визуализируются'],[['0','BAP','b0'],'дистального края первого'],[['0','1','b0'],'На ангиограмме визуализируются'],[['0','2','b0'],'На ангиограмме визуализируются']]){
 const p=await newPage(b),cards=await ordinary(p,segs);await parity(p,q=>ordinary(q,segs));const c=cards.last();await dx(p,c);const d=await read(p);assert.ok(lead(d)?.includes(expect),lead(d));const sel=await dxloc(p,c);console.log('EDGE PASS',segs.join('/'),lead(d));
 if(segs.join('/')==='0/0'||segs.join('/')==='0/2/b0'){
 const sq=await cards.first().getAttribute('data-seq'),cs=await c.getAttribute('data-seq'),value='edge:'+sq+':dist:pm';assert.ok(await sel.locator('option[value="'+value+'"]').count());await sel.selectOption(value);const selected=await snap(p);assert.match(selected.texts[1],/у дистального края первого стента \(ПМЖВ\)/);if(segs.join('/')==='0/2/b0')assert.ok(selected.texts[1].includes('с образованием зоны перекрытия с первым стентом'),selected.texts[1]);await p.locator('#undo').click();assert.ok((await read(p)).out.includes('На ангиограмме визуализируются'));await sel.selectOption(value);await cards.first().locator('[data-del]').click();await p.waitForTimeout(100);const dc=p.locator('.dxc[data-ent="'+cs+'"]');assert.equal(await dc.getAttribute('data-dx-location'),'none');assert.equal(await dc.getAttribute('data-dx-invalid'),'1');assert.ok((await read(p)).out.includes('На ангиограмме визуализируются'));await p.locator('#undo').click();assert.equal(await dc.getAttribute('data-dx-location'),value);assert.deepEqual(await snap(p),selected);console.log('MANUAL/UNDO/DELETE PASS',segs.join('/'));
 }await p.close()}
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
