const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),fs=require('fs');
const out=process.env.REPORT||'/tmp/help-recheck';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch();try{
 for(const z of [1,1.3,1.5]){
  const p=await browser.newPage({viewport:{width:Math.round(1366/z),height:Math.round(900/z)},deviceScaleFactor:z}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(process.env.KAG).href);
  await p.locator('#cfgm').click();await p.locator('#howb').click();
  const body=p.locator('#clh'),header=p.locator('#clb header'),search=p.locator('.hw-find'),input=search.locator('input'),prev=search.locator('.hw-prev'),next=search.locator('.hw-next');
  assert(await body.isVisible());assert(await input.isVisible());assert.equal(await body.locator('.hws').count(),14);assert.equal(await body.locator('.htoc a').count(),14);
  assert(await p.locator('#clb .cltb[data-clt=how]').isVisible());assert(await p.locator('#clct').isVisible());assert(await p.locator('#clx').isVisible());
  const rect=async()=>await header.boundingBox(),initial=await rect();
  const visibleHit=async(q)=>{
   const hit=body.locator('.hw-hit');assert.equal(await hit.count(),1,q);assert((await hit.innerText()).toLowerCase().replace(/ё/g,'е').includes(q==='реканализация'?'реканализац':q==='протяжка'?'протяжк':q.toLowerCase()),q);
   const coords=await hit.evaluate(x=>{const r=x.getBoundingClientRect(),h=x.closest('#clh').getBoundingClientRect(),n=x.closest('#clh').querySelector('.htoc').getBoundingClientRect();return {top:r.top,bottom:r.bottom,nav:n.bottom,body:h.bottom}});
   assert(coords.top>=coords.nav-2&&coords.top<coords.body&&coords.bottom>coords.nav,JSON.stringify(coords));
  };
  const searches=['киссинг','протяжка','шунт','реканализация','режущий'];
  for(const q of searches){await input.fill(q);assert(!(await next.isDisabled()),q);await input.press('Enter');await visibleHit(q);
   assert.equal((await rect()).height,initial.height,'header layout shifted by query');
   if(q==='киссинг'){const one=await body.locator('.hw-hit').textContent();await next.click();await visibleHit(q);const two=await body.locator('.hw-hit').textContent();assert.notEqual(one,two,'next');await prev.click();assert.equal(await body.locator('.hw-hit').textContent(),one);await input.press('Shift+Enter');await visibleHit(q);}
  }
  await input.fill('zzz不存在');assert(await next.isDisabled());assert.equal(await search.locator('.hw-count').innerText(),'0');assert.equal(await body.locator('.hw-hit').count(),0);
  await search.locator('.hw-clear').click();assert.equal(await input.inputValue(),'');assert(await input.evaluate(x=>x===document.activeElement));
  await p.keyboard.press('Control+f');assert(await input.evaluate(x=>x===document.activeElement));
  await body.locator('.htoc a[data-hw=row]').click();await p.waitForTimeout(500);
  await body.locator('#hw-row .hsubnav a[href="#hw-row-phys"]').click();await p.waitForTimeout(500);
  const phys=await body.locator('#hw-row-phys').evaluate(x=>({top:x.getBoundingClientRect().top,nav:x.closest('#clh').querySelector('.htoc').getBoundingClientRect().bottom}));assert(phys.top>=phys.nav-2&&phys.top<=phys.nav+40,JSON.stringify(phys));
  assert.equal(await body.locator('.htoc a.on').getAttribute('data-hw'),'row');
  assert(await body.locator('.h-example').textContent().then(x=>x.includes('ФРК 0,92')&&x.includes('ФРК 0,76')&&x.includes('МРК 0,85')&&x.includes('МРК 0,84 – гемодинамически значимое поражение')));
  await body.locator('.htoc a[data-hw=line]').click();await p.waitForTimeout(500);
  await body.locator('#hw-line a.hw-link[href="#hw-bif"]').click();await p.waitForTimeout(500);assert.equal(await body.locator('.htoc a.on').getAttribute('data-hw'),'bif');
  const bfig=body.locator('#hw-bif img').nth(1);await bfig.scrollIntoViewIfNeeded();assert(await bfig.evaluate(x=>x.complete&&x.naturalWidth>0&&x.alt.includes('Изменить')));
  const geo=await p.locator('#clb').evaluate(x=>{const r=x.getBoundingClientRect(),h=x.querySelector('header'),find=h.querySelector('.hw-find'),fr=find.getBoundingClientRect(),br=h.getBoundingClientRect();return {wid:r.width,view:innerWidth,left:r.left,right:r.right,fs:fr.left,fe:fr.right,headLeft:br.left,headRight:br.right,hs:h.scrollWidth,hc:h.clientWidth}});
  assert(geo.left>=0&&geo.right<=geo.view+1&&geo.fe<=geo.headRight+1&&geo.fs>=geo.headLeft-1&&geo.hs<=geo.hc+1,JSON.stringify(geo));
  await p.locator('#clb .cltb[data-clt=log]').click();assert(!(await search.isVisible()));await p.locator('#clb .cltb[data-clt=how]').click();assert(await search.isVisible());assert.equal(await input.inputValue(),'');
  await input.fill('протяжка');await input.press('Enter');await p.locator('#clb').screenshot({path:`${out}/search-${z}.png`});
  await p.keyboard.press('Escape');assert(!(await p.locator('#clw').isVisible()));await p.locator('#cfgm').click();await p.locator('#howb').click();assert.equal(await input.inputValue(),'');
  await p.locator('#clx').click();assert(!(await p.locator('#clw').isVisible()));assert.deepEqual(errors,[]);console.log('PASS help search, links, screenshots, close/reopen and geometry',z,geo);await p.close();
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
