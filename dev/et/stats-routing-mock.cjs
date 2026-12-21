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
   // Populate real constructor controls: never submit any actual record.
   await p.evaluate(()=>{
    confirmGraftTargets(new Set(['pm','vtk']),'ov');
    $('#mrk').checked=true;$('#frk').checked=true;
    const native=row('pm'),g=row('g_pm'),v=row('g_vtk'),right=row('g_ov'),oc=row('pka');
    $$('.v',g)[1].value='75';$('.mr',g).checked=true;$('.fr',g).checked=true;
    $('.gstr',right).checked=true;$('.gdm',v).checked=true;$('.gdi',v).checked=true;$('.gmp',v).value='85';
    $('.mr',native).checked=true;$('.fr',native).checked=true;
    $('.occ',oc).checked=true;$('.oc',oc).checked=true;upd();
    $('.col',oc).value='g';$('.gsrc',oc).value='pm';$('.post',oc).value='s';upd();
    for(const [r,cls,val] of [[native,'mv','0,83'],[native,'fv','0,76'],[g,'mv','0,84'],[g,'fv','0,77']]){
     const group=$('.'+cls,r).closest('.phys-values');$('.phys-pb',group).checked=true;upd();
     $$('.phys-pbv',group)[2].value=val;$$('.phys-pbd',group)[2].value='0,05';
    }
    // All three recorded patterns and multi-point non-pullback measurements.
    const ng=$('.mv',native).closest('.phys-values');$$('.phys-pbd',ng)[0].value='0,04';$$('.phys-pb-diff',ng)[2].checked=true;
    const gg=$('.mv',g).closest('.phys-values');$$('.phys-pb-diff',gg)[2].checked=true;
    const side=row('ov');$('.mr',side).checked=true;$$('.v',side)[0].value='70';$$('.v',side)[1].value='75';
    $('.dia',side).checked=true;upd();$('.darea',side).value='1';upd();
    const sg=$('.mv',side).closest('.phys-values');$('.mv',side).value='0,88';upd();$('.phys-add',sg).click();$('.phys-extra',sg).value='0,83';upd();
    const f=$('[data-fistula-add]',native);f.click();
    const item=fistulaRecords(native)[0];item.note='SYNTHETIC-FREE-TEXT-MUST-NOT-LEAVE';fistulaSave(native,[item],false);
    const sr=$('.srow[data-k=pm]');addSt(sr,'1');BAPT($$('.ent',sr).at(-1),true);
    const cutter=$$('.ent',sr).at(-1);$('.bap-cut',cutter).checked=true;$('.eb',cutter).value='2,75';$('.eq',cutter).value='10';
    pickRecanAttempt($('.srow[data-k=pka]'));
    const attempt=$('.srow[data-k=pka] .ent.recan');if(!attempt)throw Error('recan not created');$('.rc-sub',attempt).checked=true;
    upd();setTab('out');
   });
   const added=['коронарная фистула','режущий БК','попытка реканализации','попытка реканализации: субинтимальный ход','дегенерация шунта','диффузно изменённое русло шунта','эффект струны','коллатерали из шунта','протяжка МРК','протяжка ФРК','протяжка МРК в шунте','протяжка ФРК в шунте','ФРК/МРК в шунте','ФРК/МРК в артерии','шунт лМКШ: ПМЖВ','шунт пМКШ: ОВ','шунт АКШ: ВТК','протяжка: смешанный паттерн','протяжка: фокальный паттерн','протяжка: диффузный паттерн','несколько измерений МРК','диаметр по третям'];
   const target=mode===0?'o3':'o2'; const button=p.locator('.btn[data-c='+target+']').first();
   await button.click();await p.waitForTimeout(300);
   let sessions=requests.filter(r=>r.body.c);assert.equal(sessions.length,1);assert.equal(sessions[0].path,'/common');assert(sessions[0].body.c.includes('стентов: 1'));
   for(const tag of added)assert(sessions[0].body.c.includes(tag),tag+' missing: '+JSON.stringify(sessions[0].body.c));
   assert(sessions[0].body.c.includes('баллонная ангиопластика'));
   assert(!sessions[0].body.c.some(x=>/SYNTHETIC|0,8[34]|0,7[67]|2,75/.test(x)),'free-text or values leaked');
   assert.equal(new Set(sessions[0].body.c).size,sessions[0].body.c.length,'duplicate tags');
   await button.click();await p.waitForTimeout(150);assert.equal(requests.filter(r=>r.body.c).length,1,'duplicate');
   await p.locator('#cfgm').click();assert(!(await p.locator('#cntadmin').isVisible()));
   await p.locator('#cntpw').fill(password);assert(await p.locator('#cntadmin').isVisible());
   const adminGeometry=await p.locator('#cntadmin').evaluate(e=>({h:e.offsetHeight,w:e.offsetWidth,clip:e.scrollWidth>e.clientWidth+2}));assert(adminGeometry.h>=27&&adminGeometry.w>0&&!adminGeometry.clip);
   await p.locator('#cfgm').click();
   assert.match(await p.locator('#cntoff').textContent(),/Личная статистика/,'synthetic unlock must activate');
   await button.click();await p.waitForTimeout(1500);
   console.log('mock paths',requests.map(r=>r.path),'status',await p.locator('#cntoff').textContent(),await p.locator('#cnttoast').count()?await p.locator('#cnttoast').textContent():'');
   sessions=requests.filter(r=>r.body.c);assert.equal(sessions.length,2);assert.equal(sessions[1].path,'/personal');assert.equal(sessions[1].body.password,password);assert.equal(sessions[1].body.rev,1);assert.deepEqual(sessions[1].body.c,sessions[0].body.c,'same data in both routes');
   // Administrative off persists after leaving personal mode and reload; cannot be toggled while locked.
   await p.evaluate(()=>document.getElementById('cntadmin').click());assert.equal(await p.evaluate(()=>localStorage.getItem('kagCntAdminOff')),'1');
   assert.match(await p.locator('#cntadmin').textContent(),/выкл/);
   await p.evaluate(()=>document.getElementById('cntoff').click());assert(await p.locator('#cntadmin').evaluate(x=>x.hidden));
   await p.evaluate(()=>{document.getElementById('cntadmin').click();$$('.v',row('pm'))[1].value='85';upd()});await button.click();await p.waitForTimeout(300);assert.equal(requests.filter(r=>r.body.c).length,2);
   assert.equal(await p.evaluate(()=>localStorage.getItem('kagCntAdminOff')),'1','locked click cannot mutate setting');await p.waitForTimeout(1000);await p.reload();assert(await p.locator('#cntadmin').evaluate(x=>x.hidden));assert.equal(await p.evaluate(()=>localStorage.getItem('kagCntAdminOff')),'1','admin state after browser reload');
   await p.evaluate(password=>{const f=$("#cntpw");f.value=password;f.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('cntadmin').click();document.getElementById('cntoff').click()},password);
   assert.equal(await p.evaluate(()=>localStorage.getItem('kagCntAdminOff')),null);
   await p.evaluate(mode=>{window._ETR=1;RESET();$("#stent").checked=true;$("#st2").checked=mode>0;$("#nkg").checked=mode===2;$$('.v',row('pm'))[1].value='90';upd();addSt($(".srow[data-k=pm]"),"1");upd();setTab("out")},mode);
   await button.click();await p.waitForTimeout(300);sessions=requests.filter(r=>r.body.c);assert.equal(sessions.length,3);assert.equal(sessions[2].path,'/common');for(const tag of added)assert(!sessions[2].body.c.includes(tag),'stale tag after reset: '+tag);
   // Merely opening pullback or disabled measurement does not count; no false BAP/stent on recan only.
   const checks=await p.evaluate(()=>{
    RESET();$('#mrk').checked=true;const r=row('pm');$('.mr',r).checked=true;upd();
    $('.phys-pb',r.querySelector('.mrd')).checked=true;upd();
    const empty=STATC();$('.phys-pbv',r.querySelector('.mrd')).value='0,83';upd();
    const entered=STATC();$('#mrk').checked=false;upd();const off=STATC();
    RESET();$('#stent').checked=true;const oc=row('pka');$('.occ',oc).checked=true;$('.oc',oc).checked=true;upd();
    pickRecanAttempt($('.srow[data-k=pka]'));upd();return {empty,entered,off,attempt:STATC(),count:STATF()};
   });
   assert(!checks.empty.includes('протяжка МРК')&&checks.entered.includes('протяжка МРК')&&!checks.off.includes('протяжка МРК'));
   assert(checks.attempt.includes('попытка реканализации')&&!checks.attempt.includes('баллонная ангиопластика')&&checks.count.includes('стентов: 0'));
   assert.deepEqual(errors,[]);await p.close();console.log('STATS mode',mode,'PASS (intercepted only)');
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
