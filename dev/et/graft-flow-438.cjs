const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});try{
 const root=path.resolve(__dirname,'../..');
 for(const seq of [false,true]){
 const ps=[];for(const [kind,file] of [['old',process.env.KAG_OLD],['new',process.env.KAG]]){const p=await b.newPage({viewport:{width:1366,height:900},reducedMotion:'reduce'});p.on('pageerror',e=>{throw e});await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(file||path.join(root,'KAG.html')).href);await p.evaluate(seq=>{window._ETR=1;RESET();confirmGraftTargets(new Set(['pm']));const g=row('g_pm');if(seq){const s=SQADD(g);$('.sqk',s).value='dv';upd()}$('.mo',g).click();upd()},seq);ps.push(p)}
 const [old,p]=ps,gs=x=>x.locator('.grow[data-k=g_pm]'),lab=(x,c)=>gs(x).locator('label:has(>.'+c+')');
 const state=x=>x.evaluate(()=>({text:Array.from({length:6},(_,i)=>$('#o'+(i+1)).value),tags:[STATC(),STATF()]}));
 assert.deepEqual(await state(p),await state(old));
 for(const x of ps)await lab(x,'gdm').click();
 for(const pct of ['', '85']){
 for(const x of ps){await gs(x).locator('.gmp').fill(pct);await x.evaluate(()=>upd());assert(await lab(x,'gsat').isVisible())}
 const a=await state(old),n=await state(p);assert.deepEqual(a.tags,n.tags);assert(!n.text[0].toLowerCase().includes('по шунту удовлетворительно контрастиру'));assert.equal(a.text[0].toLowerCase().includes('по шунту удовлетворительно контрастиру'),pct==='');
 for(const x of ps)await lab(x,'gsat').click();
 const a2=await state(old),n2=await state(p);assert.deepEqual(n2,a2);assert(n2.text[0].toLowerCase().includes('по шунту удовлетворительно контрастиру'));
 for(const x of ps)await lab(x,'gsat').click();
 }
 // preserve behavior with no degeneration and with nitiform graft; also with diffuse bed.
 for(const x of ps){await lab(x,'gdm').click();await lab(x,'gstr').click()}
 assert.deepEqual(await state(old),await state(p));for(const x of ps)await lab(x,'gsat').click();assert.deepEqual(await state(old),await state(p));
 for(const x of ps){await lab(x,'gsat').click();await lab(x,'gstr').click();await lab(x,'gdm').click();await gs(x).locator('.gmp').fill('');await lab(x,'gdi').click()}
 const n=await state(p);assert(n.text[0].toLowerCase().includes('по шунту контрастиру')&&!n.text[0].toLowerCase().includes('по шунту удовлетворительно контрастиру'));
 for(const x of ps)await lab(x,'gsat').click();assert.deepEqual(await state(old),await state(p));
 console.log('PASS '+(seq?'sequential':'ordinary')+' percent blank/85, actual toggles, nitiform and diffuse bed, stats parity');
 await Promise.all(ps.map(x=>x.close()));
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
