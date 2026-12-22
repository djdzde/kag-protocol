const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});try{
 const root=path.resolve(__dirname,'../..');
 for(const z of [1,1.2,1.5]){
 const ps=[];for(const [kind,file] of [['old',process.env.KAG_OLD],['new',process.env.KAG]]){const p=await b.newPage({viewport:{width:Math.round(1366/z),height:Math.round(900/z)},deviceScaleFactor:z,reducedMotion:'reduce'});p.on('pageerror',e=>{throw e});await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(file||path.join(root,'KAG.html')).href);await p.evaluate(()=>{window._ETR=1;RESET();confirmGraftTargets(new Set(['pm']));upd();$('.grow[data-k=g_pm] .mo').click()});ps.push(p)}
 const [old,p]=ps,gs=x=>x.locator('.grow[data-k=g_pm]'),lab=x=>gs(x).locator('label:has(>.gstr)'),height=x=>gs(x).locator('.h').evaluate(e=>e.offsetHeight);
 assert.equal(await lab(p).innerText(),'Нитевидный шунт');assert.equal(await height(p),await height(old));assert(await lab(p).isVisible());
 const outputs=x=>x.evaluate(()=>({text:Array.from({length:6},(_,i)=>$('#o'+(i+1)).value),tags:[STATC(),STATF()]}));
 assert.deepEqual(await outputs(p),await outputs(old));
 for(const x of ps){await lab(x).click()}
 const a=await outputs(old),n=await outputs(p);assert.deepEqual(a.tags,n.tags);assert(JSON.stringify(n.tags).includes('эффект струны'));
 const norm=t=>t.replaceAll('Шунт прослеживается на всём протяжении в виде нитевидного канала (эффект струны)','МКШ к ПМЖВ нитевидно сужен на всём протяжении').replaceAll('прослеживается на всём протяжении в виде нитевидного канала (эффект струны)','нитевидно сужен на всём протяжении');
 assert.deepEqual(n.text,a.text.map(norm));assert(n.text.join('\n').includes('МКШ к ПМЖВ нитевидно сужен на всём протяжении'));
 for(const x of ps){await x.evaluate(()=>{const r=row('g_pm');$('.occ',r).checked=true;$('.oc',r).checked=true;upd()})}
 const c=await outputs(p),d=await outputs(old);assert.deepEqual(c,d);assert(!c.text.join('\n').includes('нитевидно сужен'));
 const f=p.locator('.row[data-k=pm]');await f.locator('.mo').click();const btn=f.locator('.fistula-trigger'),nei=f.locator('label:has(>.ect)');await nei.hover();const border=await nei.evaluate(e=>getComputedStyle(e).borderColor);
 await btn.hover();assert.equal(await btn.evaluate(e=>getComputedStyle(e).borderColor),border);await btn.click();assert(await f.locator('.fistula-card').count()>0);await btn.hover();assert.notEqual(await btn.evaluate(e=>getComputedStyle(e).borderColor),border);
 console.log('PASS '+z+' label, layout, six outputs, conflict, statistics parity, hover, active fistula');await Promise.all(ps.map(x=>x.close()));
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
