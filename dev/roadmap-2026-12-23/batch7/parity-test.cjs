const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kag-b7-parity-'));
 const manifest=JSON.parse(fs.readFileSync('src/manifest.json','utf8'));
 const old=manifest.parts.map(part=>typeof part==='string'?cp.execFileSync('git',['show','4906e4256b3a18f675359bfb482c65675cc3faa1:src/'+part],{encoding:'utf8'}):part.t).join('').replace('const KAG_PREVIEW_BUILD=false;','const KAG_PREVIEW_BUILD=true;');
 const prior=path.join(dir,'prior.html');fs.writeFileSync(prior,old);
 const files=[prior,path.resolve('test-builds/KAG_v4.38_batch7_offline.html')],browser=await chromium.launch({executablePath:'/tmp/chromium',args:['--no-sandbox']});
 try{
  const results=[];
  for(const file of files){const ctx=await browser.newContext();const page=await ctx.newPage();await page.goto(pathToFileURL(file).href);results.push(await page.evaluate(()=>{
   $('#stent').checked=true;$('#st2').checked=true;$$('.v',row('pm'))[1].value='80';upd();const sr=$('.srow[data-k=pm]');addSt(sr,'1');$('.ez',$('.ent',sr)).value='3018';upd();setTab('out');return {kag:$('#o3').value,pci:$('#o2').value};
  }));await ctx.close()}
  assert.deepEqual(results[1],results[0]);console.log('PASS baseline clinical KAG/PCI byte parity');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
