const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kag-heparin-'));
 const base='11b8e35bdf2d2127655058ec8eb060c9ac4db260',manifest=JSON.parse(fs.readFileSync('src/manifest.json','utf8'));
 const prior=path.join(dir,'prior.html');fs.writeFileSync(prior,manifest.parts.map(p=>typeof p==='string'?cp.execFileSync('git',['show',base+':src/'+p],{encoding:'utf8'}):p.t).join('').replace('const KAG_PREVIEW_BUILD=false;','const KAG_PREVIEW_BUILD=true;').replace('<head>',`<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; media-src data: blob:; form-action 'none'">`));
 const candidate=path.resolve('test-builds/KAG_v4.38_heparin_optional_offline.html');assert(fs.readFileSync(candidate,'utf8').includes("form-action 'none'"));
 const browser=await chromium.launch({executablePath:'/tmp/chromium',args:['--no-sandbox']});
 const adminPhrase='Для профилактики тромбообразования введено 5 тыс. ЕД гепарина.';
 const sumPhrase='Суммарная гепаринизация – 5 тыс. ЕД гепарина.';
 const modes=[['KAG dual',false,false,false],['KAG one',false,true,false],['PCI dual',true,false,false],['PCI combined',true,true,false],['PCI only',true,true,true]];
 async function open(file,mode,extra){
  const ctx=await browser.newContext();await ctx.addInitScript(()=>{window.copies=[];window.network=[];window.fetch=(...a)=>{network.push(a[0]);return Promise.reject(Error('offline'))};Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{copies.push(t)}}})});
  const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(pathToFileURL(file).href);
  await p.evaluate(([_,stent,st2,nkg,extra])=>{
   $('#stent').checked=stent;$('#st2').checked=st2;$('#nkg').checked=nkg;
   if(extra){const primary=Number($('#acc').value);const second=AC.findIndex((a,i)=>i!==primary&&a[2]==='f');$('#kag-accesses').value=JSON.stringify([{site:second,size:'6',reason:'oc',as:false}])}
   if(stent){$$('.v',row('pm'))[1].value='80';const sr=$('.srow[data-k=pm]');addSt(sr,'1');$('.ez',$('.ent',sr)).value='3018';$('#hep2').value='9'}
   upd();setTab('out');
  },[...mode,extra]);return {ctx,p,errors};
 }
 async function copied(p){
  return p.evaluate(async()=>{
   const ids=['o1','o2','o3'].filter(k=>!!$('.btn[data-c='+k+']').getClientRects().length),result={};
   for(const id of ids){const before=copies.length;$('.btn[data-c='+id+']').click();await Promise.resolve();if(copies.length!==before+1||copies.at(-1)!==$('#'+id).value)throw Error('Copy failure '+id);result[id]=copies.at(-1)}
   return result;
  });
 }
 const normalize=s=>s.replace(adminPhrase+' ','').replace(' '+adminPhrase+'\n','\n').replace(sumPhrase+'\n','');
 try{
  let count=0;
  for(const mode of modes)for(const extra of mode[3]?[false]:[false,true]){
   const old=await open(prior,mode,extra),next=await open(candidate,mode,extra);
   const expected=await copied(old.p),actual=await copied(next.p);assert.deepEqual(actual,expected,mode[0]+' positive parity');
   assert(Object.values(actual).join('\n').includes(adminPhrase));if(mode[1])assert(Object.values(actual).join('\n').includes('Суммарная гепаринизация – 9 тыс. ЕД гепарина.'));
   for(const value of ['0','0,0','','-2']){
    await next.p.evaluate(v=>{$('#hep').value=v;upd()},value);const out=await copied(next.p);
    for(const id of Object.keys(out)){assert(!out[id].includes('Для профилактики тромбообразования введено'));assert(!out[id].includes('Суммарная гепаринизация – 0'));assert(!out[id].includes('Суммарная гепаринизация – -2'));assert.equal(out[id],normalize(expected[id]),mode[0]+' '+extra+' '+value+' '+id)}
    count++;
   }
   await next.p.evaluate(()=>{$('#hep').value='7,5';upd()});const changed=await copied(next.p);assert(Object.values(changed).join('\n').includes('введено 7,5 тыс. ЕД гепарина.'));
   assert.deepEqual(next.errors,[]);assert.deepEqual(await next.p.evaluate(()=>network),[]);await old.ctx.close();await next.ctx.close();console.log("PASS",mode[0],"extra",extra);
  }
  const next=await open(candidate,modes[0],false);await next.p.evaluate(()=>{setTab('in');snap()});await next.p.locator('#hep').fill('0');await next.p.locator('#hep').blur();await next.p.waitForTimeout(100);assert.equal(await next.p.locator('#hep').inputValue(),'0');await next.p.evaluate(()=>undo());assert.equal(await next.p.locator('#hep').inputValue(),'5');await next.p.locator('#hep').fill('');await next.p.locator('#hep').blur();await next.p.evaluate(()=>RESET());assert.equal(await next.p.locator('#hep').inputValue(),'5');await next.p.reload();assert.equal(await next.p.locator('#hep').inputValue(),'5');assert.deepEqual(await next.p.evaluate(()=>network),[]);await next.ctx.close();
  console.log('PASS '+count+' omitted-dose clipboard cases, default/positive baseline byte parity, changed positive, extra access, PCI independent sum, Undo/reset/reload/offline');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
