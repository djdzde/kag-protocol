const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),os=require('os'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{
 const raw=fs.readFileSync('test-builds/KAG_v4.38_batch7_offline.html','utf8');
 assert(raw.includes("form-action 'none'"));
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'kag-batch7-'));
 const browser=await chromium.launch({executablePath:'/tmp/chromium',args:['--no-sandbox']});
 try{
  // Preview must start/reload under strict connect-src none without any network.
  const off=await browser.newContext();await off.addInitScript(()=>{window.__requests=[];const old=window.fetch;window.fetch=(...a)=>{window.__requests.push(a[0]);return Promise.reject(Error('offline'))}});
  const offPage=await off.newPage();let errors=[];offPage.on('pageerror',e=>errors.push(e.message));
  await offPage.goto(pathToFileURL(path.resolve('test-builds/KAG_v4.38_batch7_offline.html')).href);await offPage.waitForTimeout(100);
  await offPage.reload();await offPage.waitForTimeout(100);
  assert.deepEqual(await offPage.evaluate(()=>window.__requests),[]);assert.deepEqual(errors,[]);await off.close();
  // All endpoints are synthetic and fetch is replaced before any app script runs.
  let mock=raw.replace('const KAG_PREVIEW_BUILD=true;','const KAG_PREVIEW_BUILD=false;')
   .replace(/const CNT_URL="[^"]+"/,'const CNT_URL="https://qa.invalid/common"')
   .replace(/const PERSONAL_URL="[^"]+"/,'const PERSONAL_URL="https://qa.invalid/personal"')
   .replace(/const GU="[^"]+"/,'const GU="https://qa.invalid/common"')
   .replace(/const GHR="[^"]+"/,'const GHR="https://qa.invalid/raw/"')
   .replace(/GHJ="[^"]+"/,'GHJ="https://qa.invalid/cdn/"')
   .replace('ms=5000','ms=60');
  assert(mock.includes('qa.invalid/cdn/'));const html=path.join(temp,'mock.html');fs.writeFileSync(html,mock);
  const ctx=await browser.newContext();await ctx.addInitScript(()=>{
   window.qa={mode:'fail',posts:[],urls:[]};
   window.fetch=(url,opt={})=>{
    const s=String(url);qa.urls.push(s);if(opt.method==='POST'){qa.posts.push(JSON.parse(opt.body));return Promise.resolve({ok:true,json:async()=>({ok:true})})}
    if(s.includes('?a=cap'))return Promise.resolve({ok:true,json:async()=>({snapshot:1,caseMetrics:1,updateFailures:1})});
    if(qa.mode==='raw'&&s.includes('raw.githubusercontent.com')&&s.endsWith('/version.txt'))return Promise.resolve({ok:true,text:async()=> '4.39'});
    if(qa.mode==='cdn'&&s.includes('cdn.jsdelivr.net')&&s.endsWith('/version.txt'))return Promise.resolve({ok:true,text:async()=> '4.39'});
    if(qa.mode==='google'&&s.includes('?a=ver'))return Promise.resolve({ok:true,json:async()=>({v:'4.39'})});
    if(qa.mode==='download-ok'&&s.includes('KAG.html'))return Promise.resolve({ok:true,text:async()=>'<html>версия 4.39</div></html>'});
    return Promise.reject(Error('synthetic unavailable'));
   };
  });
  const page=await ctx.newPage();errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(html).href);await page.waitForTimeout(250);
  await page.waitForFunction(()=>qa.posts.some(x=>x.t==='u'&&x.kind==='check_failed'));
  let posts=await page.evaluate(()=>qa.posts);assert.equal(posts.filter(x=>x.t==='u'&&x.kind==='check_failed').length,1);assert.equal(posts.filter(x=>x.t==='s').length,0);
  await page.evaluate(()=>{qa.mode='cdn';VERCHK()});await page.waitForTimeout(150);posts=await page.evaluate(()=>qa.posts);assert.equal(posts.filter(x=>x.t==='u').length,1);
  await page.evaluate(()=>{qa.mode='raw';VERCHK()});await page.waitForTimeout(100);assert.equal((await page.evaluate(()=>qa.posts)).filter(x=>x.t==='u').length,1);
  await page.evaluate(()=>{qa.mode='download-ok';document.getElementById('updownload').click()});await page.waitForTimeout(150);assert.equal((await page.evaluate(()=>qa.posts)).filter(x=>x.t==='u').length,1);
  await page.evaluate(()=>{qa.mode='fail';document.getElementById('updownload').click()});await page.waitForTimeout(300);posts=await page.evaluate(()=>qa.posts);assert.equal(posts.filter(x=>x.t==='u'&&x.kind==='download_failed').length,1);
  await page.evaluate(()=>{localStorage.setItem('kagCntAdminOff','1');VERCHK()});await page.waitForTimeout(200);assert.equal((await page.evaluate(()=>qa.posts)).filter(x=>x.t==='u').length,2);
  await page.evaluate(()=>{localStorage.removeItem('kagCntAdminOff');$('#synon').checked=true;$('#syn').value='12,5';$('#syn').dataset.t='1';$('#aksh').checked=true;upd();setTab('out')});
  await page.locator('.btn[data-c=o3]').first().click();await page.waitForTimeout(120);
  posts=await page.evaluate(()=>qa.posts);let snaps=posts.filter(x=>x.t==='s');assert.equal(snaps.length,1);assert.equal(snaps[0].syntaxScore,12.5);assert.equal(snaps[0].aksh,true);
  await page.locator('.btn[data-c=o3]').first().click();await page.waitForTimeout(80);assert.equal((await page.evaluate(()=>qa.posts)).filter(x=>x.t==='s').length,1);
  await page.evaluate(()=>{$('#syn').value='0';$('#syn').dataset.t='1';$('#aksh').checked=false;upd()});await page.locator('.btn[data-c=o3]').first().click();await page.waitForTimeout(120);
  snaps=(await page.evaluate(()=>qa.posts)).filter(x=>x.t==='s');assert.equal(snaps.length,2);assert.equal(snaps[1].syntaxScore,0);assert.equal(snaps[1].aksh,false);assert.equal(snaps[1].s,snaps[0].s);assert.equal(snaps[1].rev,2);
  await page.evaluate(()=>{$('#synon').checked=false;upd()});await page.locator('.btn[data-c=o3]').first().click();await page.waitForTimeout(100);snaps=(await page.evaluate(()=>qa.posts)).filter(x=>x.t==='s');assert.equal(snaps.at(-1).syntaxScore,null);
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS offline; update final failure/fallback/opt-out; score decimal/0/clear; same-case revision');
  const legacy=await browser.newContext();await legacy.addInitScript(()=>{
   window.qa={posts:[]};window.fetch=(url,opt={})=>{
    if(opt.method==='POST'){qa.posts.push(JSON.parse(opt.body));return Promise.resolve({ok:true})}
    if(String(url).includes('?a=cap'))return Promise.resolve({ok:true,json:async()=>({snapshot:1})});
    return Promise.reject(Error('synthetic unavailable'));
   };
  });
  const old=await legacy.newPage();await old.goto(pathToFileURL(html).href);await old.waitForTimeout(500);
  assert.equal((await old.evaluate(()=>qa.posts)).filter(x=>x.t==='u').length,0,'legacy receiver must never see t=u');
  await legacy.close();console.log('PASS old capability: no unknown update event sent');
  // Synthetic credential only; never use the real personal code or receiver.
  let h=2166136261;for(const c of 'qa-only'){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}
  fs.writeFileSync(html,mock.replaceAll('1bowf04',h.toString(36)).replace(')},2000)',')},60)').replace(')?60000:5000',')?60000:100'));
  const race=await browser.newContext();await race.addInitScript(()=>{
   window.qa={cap:'hang',posts:[],caps:[],resolve:null};
   window.fetch=(url,opt={})=>{
    const s=String(url);
    if(opt.method==='POST'){qa.posts.push({url:s,body:JSON.parse(opt.body)});return Promise.resolve({ok:true,json:async()=>({ok:true})})}
    if(s.includes('?a=cap')){qa.caps.push(s);if(qa.cap==='hang')return new Promise(()=>{});if(qa.cap==='wait')return new Promise(resolve=>{qa.resolve=()=>resolve({ok:true,json:async()=>({caseMetrics:1,updateFailures:1})})});return Promise.resolve({ok:true,json:async()=>({caseMetrics:1,updateFailures:1})})}
    return Promise.reject(Error('synthetic unavailable'));
   };
  });
  const rp=await race.newPage();await rp.goto(pathToFileURL(html).href);await rp.waitForTimeout(100);
  await rp.evaluate(()=>{$('#synon').checked=true;$('#syn').value='12,5';$('#syn').dataset.t='1';upd();setTab('out')});
  const copy=()=>rp.locator('.btn[data-c=o3]').first().click();
  await copy();await rp.waitForTimeout(180);
  let sp=await rp.evaluate(()=>qa.posts.filter(x=>x.body.t==='s'));assert.equal(sp.length,1);assert(!('syntaxScore' in sp[0].body));
  await rp.evaluate(()=>{qa.cap='wait';$('#syn').value='13';$('#syn').dataset.t='1';upd()});await copy();
  await rp.waitForFunction(()=>!!qa.resolve);await rp.evaluate(()=>{localStorage.setItem('kagCntAdminOff','1');qa.resolve()});await rp.waitForTimeout(100);
  assert.equal((await rp.evaluate(()=>qa.posts.filter(x=>x.body.t==='s'))).length,1);
  await rp.evaluate(()=>{localStorage.removeItem('kagCntAdminOff');$('#cntpw').value='qa-only';$('#cntpw').dispatchEvent(new Event('input',{bubbles:true}));qa.cap='wait';qa.resolve=null});await copy();
  await rp.waitForFunction(()=>!!qa.resolve);await rp.evaluate(()=>{$('#cntoff').click();qa.resolve()});await rp.waitForTimeout(100);
  assert.equal((await rp.evaluate(()=>qa.posts.filter(x=>x.url.includes('/personal')))).length,0);
  await rp.evaluate(()=>{qa.cap='ready';$('#syn').value='9'.repeat(400);$('#syn').dataset.t='1';upd()});await copy();await rp.waitForTimeout(100);
  sp=await rp.evaluate(()=>qa.posts.filter(x=>x.body.t==='s'));assert.equal(sp.at(-1).body.syntaxScore,null);
  await race.close();console.log('PASS capability timeout/legacy, retry, common opt-out, personal lock during capability, nonfinite score');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
