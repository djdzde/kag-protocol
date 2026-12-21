const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),{pathToFileURL}=require('url');
(async()=>{
 const src=fs.readFileSync(process.env.KAG_RAW,'utf8');
 // Never use real endpoints or credentials; only the browser's synthetic request payloads.
 const password='qa-only-not-a-real-password'; let h=2166136261;for(const c of password){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}
 const mock=src.replace('const KAG_PREVIEW_BUILD=true;','const KAG_PREVIEW_BUILD=false;')
   .replace(/const CNT_URL="[^"]+"/,'const CNT_URL="https://example.invalid/common"')
   .replace(/const PERSONAL_URL="[^"]+"/,'const PERSONAL_URL="https://example.invalid/personal"')
   .replace(/hs\(pw.value.trim\(\)\)=="[^"]+"/,'hs(pw.value.trim())=="'+h.toString(36)+'"');
 assert(mock.includes('https://example.invalid/common')&&mock.includes('https://example.invalid/personal'));
 const file='/tmp/kag-counter-mock.html';fs.writeFileSync(file,mock);
 const b=await chromium.launch();
 try{
  for(const mode of [0,1,2]){
   const p=await b.newPage({viewport:{width:1366,height:900}}),requests=[],errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>console.log('FAILED',r.url(),r.failure()));p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,200))});
   await p.route(/^https?:/,async r=>{
    const url=new URL(r.request().url());if(url.hostname!=='example.invalid')return r.abort();
    if(r.request().method()==='POST')requests.push({path:url.pathname,body:r.request().postDataJSON()});
    return r.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:'{"ok":true}'})
   });
   await p.addInitScript(()=>{if(!localStorage.getItem('qaLegacyFlag')){localStorage.setItem('kagCntOff','1');localStorage.setItem('qaLegacyFlag','1')}});
   await p.goto(pathToFileURL(file).href);
   assert(await p.locator('#cntoff').evaluate(x=>x.hidden));assert(await p.locator('#cntadmin').evaluate(x=>x.hidden));
   await p.evaluate(()=>{const f=$("#cntpw");f.value="wrong-qa-code";f.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('cntadmin').click()});
   assert(await p.locator('#cntadmin').evaluate(x=>x.hidden));assert.equal(await p.evaluate(()=>localStorage.getItem('kagCntAdminOff')),null);
   await p.evaluate(mode=>{window._ETR=1;RESET();$("#stent").checked=true;$("#st2").checked=mode>0;$("#nkg").checked=mode===2;$$(".v",row("pm"))[1].value="90";upd();addSt($(".srow[data-k=pm]"),"1");upd();setTab("out")},mode);
   const target=mode===0?'o3':'o2'; const button=p.locator('.btn[data-c='+target+']').first();
   await button.click();await p.waitForTimeout(300);
   let sessions=requests.filter(r=>r.body.c);assert.equal(sessions.length,1);assert.equal(sessions[0].path,'/common');assert(sessions[0].body.c.includes('стентов: 1'));
   await button.click();await p.waitForTimeout(150);assert.equal(requests.filter(r=>r.body.c).length,1,'duplicate');
   await p.locator('#cfgm').click();assert(!(await p.locator('#cntadmin').isVisible()));
   await p.locator('#cntpw').fill(password);assert(await p.locator('#cntadmin').isVisible());
   const adminGeometry=await p.locator('#cntadmin').evaluate(e=>({h:e.offsetHeight,w:e.offsetWidth,clip:e.scrollWidth>e.clientWidth+2}));assert(adminGeometry.h>=27&&adminGeometry.w>0&&!adminGeometry.clip);
   await p.locator('#cfgm').click();
   assert.match(await p.locator('#cntoff').textContent(),/Личная статистика/,'synthetic unlock must activate');
   await button.click();await p.waitForTimeout(1500);
   console.log('mock paths',requests.map(r=>r.path),'status',await p.locator('#cntoff').textContent(),await p.locator('#cnttoast').count()?await p.locator('#cnttoast').textContent():'');
   sessions=requests.filter(r=>r.body.c);assert.equal(sessions.length,2);assert.equal(sessions[1].path,'/personal');assert.equal(sessions[1].body.password,password);assert.equal(sessions[1].body.rev,1);
   // Administrative off persists after leaving personal mode and reload; cannot be toggled while locked.
   await p.evaluate(()=>document.getElementById('cntadmin').click());assert.equal(await p.evaluate(()=>localStorage.getItem('kagCntAdminOff')),'1');
   assert.match(await p.locator('#cntadmin').textContent(),/выкл/);
   await p.evaluate(()=>document.getElementById('cntoff').click());assert(await p.locator('#cntadmin').evaluate(x=>x.hidden));
   await p.evaluate(()=>{document.getElementById('cntadmin').click();$$('.v',row('pm'))[1].value='85';upd()});await button.click();await p.waitForTimeout(300);assert.equal(requests.filter(r=>r.body.c).length,2);
   await p.reload();assert(await p.locator('#cntadmin').evaluate(x=>x.hidden));assert.equal(await p.evaluate(()=>localStorage.getItem('kagCntAdminOff')),'1');
   await p.evaluate(password=>{const f=$("#cntpw");f.value=password;f.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('cntadmin').click();document.getElementById('cntoff').click()},password);
   assert.equal(await p.evaluate(()=>localStorage.getItem('kagCntAdminOff')),null);
   await p.evaluate(mode=>{window._ETR=1;RESET();$("#stent").checked=true;$("#st2").checked=mode>0;$("#nkg").checked=mode===2;$$('.v',row('pm'))[1].value='90';upd();addSt($(".srow[data-k=pm]"),"1");upd();setTab("out")},mode);
   await button.click();await p.waitForTimeout(300);sessions=requests.filter(r=>r.body.c);assert.equal(sessions.length,3);assert.equal(sessions[2].path,'/common');
   assert.deepEqual(errors,[]);await p.close();console.log('STATS mode',mode,'PASS (intercepted only)');
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
