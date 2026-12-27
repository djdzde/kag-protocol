const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const file=path.resolve(__dirname,'../../../test-builds/KAG_v4.38_UI_integrated_offline.html');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});try{
 const p=await b.newPage();const routed=[],errors=[];await p.route(/^https?:/,r=>{routed.push(r.request().url());return r.abort()});p.on('pageerror',e=>errors.push(String(e)));
 await p.addInitScript(()=>{window.blockedPolicy=[];document.addEventListener('securitypolicyviolation',e=>blockedPolicy.push({directive:e.effectiveDirective,uri:e.blockedURI}))});
 for(let i=0;i<2;i++){
  if(i)await p.reload();else await p.goto(pathToFileURL(file).href);
  assert.match(await p.title(),/^ТЕСТ UI integrated/);
  const meta=await p.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');assert.match(meta,/connect-src 'none'; form-action 'none'/);
  await p.waitForTimeout(5500);// initial update fallbacks plus the real delayed opening telemetry attempt
  const blocked=await p.evaluate(()=>blockedPolicy);assert.ok(blocked.some(e=>e.directive==='connect-src'&&e.uri.includes('github')),'update not blocked');assert.ok(blocked.some(e=>e.directive==='connect-src'&&e.uri.includes('script.google.com')),'receiver not blocked');
  assert.deepEqual(routed,[],'no HTTP request may reach network interception');assert.deepEqual(errors,[]);
  console.log('PASS offline '+(i?'reload':'launch')+': '+blocked.length+' CSP-blocked connect requests; zero network routes');
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
