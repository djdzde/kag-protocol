const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const password='qa-only-not-a-real-password'; let h=2166136261;for(const c of password){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}
const src=fs.readFileSync(process.env.KAG_RAW||'KAG v4.38.html','utf8');
const mock=src.replace(/const CNT_URL="[^"]+"/,'const CNT_URL="https://example.invalid/common"').replace(/const PERSONAL_URL="[^"]+"/,'const PERSONAL_URL="https://example.invalid/personal"').replace(/hs\(pw.value.trim\(\)\)=="[^"]+"/,'hs(pw.value.trim())=="'+h.toString(36)+'"').replace(/hs\(value\)=="[^"]+"/,'hs(value)=="'+h.toString(36)+'"');
assert(mock.includes('https://example.invalid/common')&&mock.includes('https://example.invalid/personal'));
const dir=fs.mkdtempSync('/tmp/kag-remember-'),file=path.join(dir,'mock.html');fs.writeFileSync(file,mock);
const native=process.env.KAG_CHROMIUM;const args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'];
const sleep=(p,ms=200)=>p.waitForTimeout(ms);
async function open(profile){
 const ctx=await chromium.launchPersistentContext(profile,{executablePath:native,viewport:{width:1366,height:900},args}),requests=[],errors=[];
 await ctx.route(/^https?:/,async r=>{const u=new URL(r.request().url());if(u.hostname!=='example.invalid')return r.abort();if(r.request().method()==='POST')requests.push({path:u.pathname,body:r.request().postDataJSON()});return r.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:'{"ok":true}'})});
 const p=ctx.pages()[0]||await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(pathToFileURL(file).href);
 return {ctx,p,requests,errors}
}
const status=p=>p.evaluate(()=>Object.fromEntries(['cntoff','cntadmin','cntremember','cntpw'].map(id=>{const e=document.getElementById(id);return [id,{hidden:e.hidden,disabled:e.disabled,text:e.textContent}]})));
async function menu(p){if(await p.locator('#cfgdd').evaluate(e=>e.hidden))await p.locator('#cfgm').click()}
async function login(p){await menu(p);await p.locator('#cntpw').fill(password);await p.waitForFunction(()=>document.getElementById('cntoff').textContent.includes('вкл'))}
async function remember(p){await p.locator('#cntremember').click();await p.waitForFunction(()=>localStorage.getItem('kagCntPersonalRemember')==='1'&&!document.getElementById('cntremember').disabled)}
async function setup(p,mode){await p.evaluate(mode=>{window._ETR=1;RESET();$('#stent').checked=true;$('#st2').checked=mode>0;$('#nkg').checked=mode===2;$$('.v',row('pm'))[1].value='90';upd();addSt($('.srow[data-k=pm]'),'1');$('.ez',$('.srow[data-k=pm]')).value='3018';upd();setTab('out')},mode)}
async function copy(p,mode){await setup(p,mode);await p.locator('.btn[data-c='+(mode===0?'o3':'o2')+']').first().click();await sleep(p,400)}
const records=r=>r.requests.filter(x=>x.body?.c);
async function vaultRecord(p,remove=false){return p.evaluate(remove=>new Promise((resolve,reject)=>{
 const q=indexedDB.open('kagPersonalVault.v1',1);q.onerror=reject;q.onsuccess=()=>{const db=q.result,tx=db.transaction('credentials',remove?'readwrite':'readonly'),store=tx.objectStore('credentials'),req=remove?store.delete(location.pathname):store.get(location.pathname);tx.oncomplete=()=>{const v=req.result;db.close();resolve(v?{extractable:v.key.extractable,algorithm:v.key.algorithm.name,data:[...new Uint8Array(v.data)],iv:[...v.iv]}:null)};tx.onerror=reject}
 }),remove)}
(async()=>{
 for(const mode of [0,1,2]){
  const profile=path.join(dir,'profile-'+mode);let r=await open(profile),p=r.p;
  let st=await status(p);assert(st.cntoff.hidden&&st.cntadmin.hidden&&st.cntremember.hidden);
  await copy(p,mode);assert.equal(records(r).length,1);const common=records(r)[0];assert.equal(common.path,'/common');assert(!('password'in common.body));assert.equal(await p.locator('#cnttoast').count(),0);
  await login(p);await p.locator('#cntadmin').click();await remember(p);
  assert.equal(await p.evaluate(()=>localStorage.getItem('kagCntAdminOff')),'1');
  const enc=await vaultRecord(p);assert.equal(enc.extractable,false);assert.equal(enc.algorithm,'AES-GCM');assert.equal(enc.iv.length,12);assert.notDeepEqual(enc.data,Array.from(Buffer.from(password)));assert(!await p.evaluate(pw=>Object.values(localStorage).some(x=>x.includes(pw)),password));
  await copy(p,mode);assert.equal(records(r).at(-1).path,'/personal');assert.deepEqual(records(r).at(-1).body.c,common.body.c);assert.equal(records(r).at(-1).body.password,password);
  assert.deepEqual(r.errors,[]);await r.ctx.close();
  // Real browser exit and reopen from the same file/profile, not just page reload.
  r=await open(profile);p=r.p;await p.waitForFunction(()=>document.getElementById('cntoff').textContent.includes('вкл'));st=await status(p);
  assert(!st.cntoff.hidden&&!st.cntadmin.hidden&&!st.cntremember.hidden&&!st.cntpw.hidden);assert(st.cntadmin.disabled);assert.match(st.cntadmin.text,/выкл/);assert.match(st.cntremember.text,/Запомнено/);
  await p.locator('#cntadmin').evaluate(e=>e.click());assert.equal(await p.evaluate(()=>localStorage.getItem('kagCntAdminOff')),'1','locked admin toggle cannot change setting');
  await copy(p,mode);assert.equal(records(r).length,1);assert.equal(records(r)[0].path,'/personal');assert.equal(records(r)[0].body.password,password);assert.deepEqual(records(r)[0].body.c,common.body.c);
  assert.deepEqual(r.errors,[]);console.log('PASS browser restart, locked admin, encrypted credential, routing and text tags, mode',mode);
  // Forget personal mode by explicit click; common disabled stays disabled, status visible.
  await menu(p);await p.locator('#cntoff').click();await sleep(p);assert.equal(await p.evaluate(()=>localStorage.getItem('kagCntPersonalRemember')),null);assert.equal(await vaultRecord(p),null);st=await status(p);assert.match(st.cntoff.text,/выкл/);assert.match(st.cntadmin.text,/выкл/);assert(st.cntadmin.disabled);
  await p.reload();st=await status(p);assert(!st.cntoff.hidden&&!st.cntadmin.hidden&&st.cntadmin.disabled);assert.match(st.cntoff.text,/выкл/);
  const c=records(r).length;await copy(p,mode);assert.equal(records(r).length,c,'disabled both: no snapshot');
  assert.deepEqual(r.errors,[]);await r.ctx.close()
 }
 // Configured common on still never receives anything while a remembered personal mode is selected, even if its vault is lost.
 const profile=path.join(dir,'lost');let r=await open(profile),p=r.p;
 await login(p);await remember(p);await r.ctx.close();
 r=await open(profile);p=r.p;await p.waitForFunction(()=>document.getElementById('cntoff').textContent.includes('вкл'));assert.match((await status(p)).cntadmin.text,/приостановлена/);
 await copy(p,0);assert.equal(records(r).length,1);assert.equal(records(r)[0].path,'/personal');await sleep(p,5200);assert(!r.requests.some(x=>x.path==='/common'),'common opening suppressed');
 await vaultRecord(p,true);await p.reload();await p.waitForFunction(()=>document.getElementById('cntoff').textContent.includes('нужен код'));let st=await status(p);assert(st.cntoff.disabled&&st.cntadmin.disabled);assert.match(st.cntadmin.text,/приостановлена/);await copy(p,0);assert.equal(records(r).length,1);await sleep(p,5200);assert(!r.requests.some(x=>x.path==='/common'),'no fallback after vault loss');
 await login(p);await p.waitForFunction(()=>!document.getElementById('cntremember').disabled);assert(await vaultRecord(p));await copy(p,0);assert.equal(records(r).at(-1).path,'/personal');
 await menu(p);await p.locator('#cntoff').click();assert.equal(await p.evaluate(()=>localStorage.getItem('kagCntPersonalRemember')),null);await copy(p,0);assert.equal(records(r).at(-1).path,'/common');assert(!('password' in records(r).at(-1).body));assert.deepEqual(r.errors,[]);await r.ctx.close();console.log('PASS lost-vault no fallback, restore code, explicit exit re-enables common');
})().catch(e=>{console.error(e);process.exit(1)});
