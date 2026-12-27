const assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const file=path.resolve(__dirname,"../../../test-builds/KAG_v4.38_bif_rebuild_defaults_offline.html");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
  const p=await b.newPage(),outgoing=[],errors=[];
  await p.route(/^https?:/,r=>{outgoing.push(r.request().url());return r.abort()});p.on("pageerror",e=>errors.push(String(e)));
  await p.addInitScript(()=>{window.cspProof=[];document.addEventListener("securitypolicyviolation",e=>cspProof.push([e.effectiveDirective,e.blockedURI.includes("github"),e.blockedURI.includes("script.google.com")]))});
  for(const reload of [false,true]){
   if(reload)await p.reload();else await p.goto(pathToFileURL(file).href);
   assert.match(await p.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content"),/connect-src 'none'; form-action 'none'/);
   await p.waitForTimeout(5700);
   const blocks=await p.evaluate(()=>cspProof);
   assert.ok(blocks.some(x=>x[0]==="connect-src"&&x[1]));assert.ok(blocks.some(x=>x[0]==="connect-src"&&x[2]));
   assert.deepEqual(outgoing,[]);assert.deepEqual(errors,[]);
   console.log("PASS",reload?"reload":"launch","CSP blocks="+blocks.length,"HTTP requests=0");
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)});
