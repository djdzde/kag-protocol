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

(async()=>{const b=await chromium.launch();try{
 const p=await newPage(b),cards=await ordinary(p,['0','0']);const c=cards.last(),base=()=>p.evaluate(()=>({texts:Array.from({length:6},(_,i)=>$('#o'+(i+1)).value),statc:STATC(),statf:STATF(),sem:{st:SEM.st.map(e=>({sq:e.sq,k:e.k,ix:e.ix,gr:e.gr,ost:e.ost,xt:e.xt,xb:e.xb,xtt:e.xtt,tr1:e.tr1,tb:e.tb,tt:e.tt,side:e.bfSideRoute,ov:e.ovc,bap:e.bap,fail:e.fail,dxContext:!!e.dxContext})),bif:SEM.bif.map(({bm,bs,tech,prv,kk,bfr,bfk})=>({bm,bs,tech,prv,kk,bfr,bfk})),events:SEM.ev.map(({seq,t,k,m,ix})=>({seq,t,k,m,ix}))}})),before=await base();await dx(p,c);const sq=await cards.first().getAttribute('data-seq'),cs=await c.getAttribute('data-seq'),sel=await dxloc(p,c),value='edge:'+sq+':dist:pm';await sel.selectOption(value);
 for(const zoom of [1.2,1.5]){await p.evaluate(z=>{document.body.style.zoom=z},zoom);const d=p.locator('.dxc[data-ent="'+cs+'"]');await d.scrollIntoViewIfNeeded();const box=await d.evaluate(e=>{const r=e.getBoundingClientRect(),s=e.querySelector('.dxloc').getBoundingClientRect(),h=e.querySelector('.dxh').getBoundingClientRect();return {w:e.clientWidth,scroll:e.scrollWidth,inside:s.left>=r.left-.5&&s.right<=r.right+.5,below:s.top>=h.bottom-.5,header:[...e.querySelectorAll('.dxh>*')].filter(x=>x.getBoundingClientRect().width).every(x=>x.getBoundingClientRect().right<=r.right+.5)}});assert.ok(box.inside&&box.below&&box.header&&box.scroll<=box.w+1,JSON.stringify(box));console.log('ZOOM PASS',zoom,box)}
 await p.evaluate(()=>document.body.style.zoom='');await p.locator('.dxc[data-ent="'+cs+'"] .dxx').click();assert.deepEqual(await base(),before);console.log('DX TOGGLE OFF STATC STATF SEM TEXT EXACT PASS');await p.close();
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
