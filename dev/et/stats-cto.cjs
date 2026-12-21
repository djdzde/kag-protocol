const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),{pathToFileURL}=require('url');
(async()=>{
 const password='qa-only-not-a-real-password';let h=2166136261;for(const c of password){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}
 const mock=fs.readFileSync(process.env.KAG_RAW,'utf8').replace('const KAG_PREVIEW_BUILD=true;','const KAG_PREVIEW_BUILD=false;')
 .replace(/const CNT_URL="[^"]+"/,'const CNT_URL="https://example.invalid/common"').replace(/const PERSONAL_URL="[^"]+"/,'const PERSONAL_URL="https://example.invalid/personal"')
 .replace(/hs\(pw.value.trim\(\)\)=="[^"]+"/,'hs(pw.value.trim())=="'+h.toString(36)+'"');
 const dir=fs.mkdtempSync('/tmp/kag-cto-'),file=dir+'/mock.html';fs.writeFileSync(file,mock);
 const b=await chromium.launch();try{
 const cto=['ПМЖВ','ПКА','ОВ','другие'].map(x=>'окклюзия хроническая: '+x);
 for(const mode of [0,1,2]){
  const p=await b.newPage({viewport:{width:1366,height:900}}),requests=[],errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,async r=>{const url=new URL(r.request().url());if(url.hostname!=='example.invalid')return r.abort();if(r.request().method()==='POST'&&r.request().postDataJSON().c)requests.push({path:url.pathname,body:r.request().postDataJSON()});return r.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:'{"ok":true}'})});
  await p.goto(pathToFileURL(file).href);
  const target=mode===0?'o3':'o2',button=p.locator('.btn[data-c='+target+']').first();
  const setup=async(items,{oks=false,graft=false}={})=>p.evaluate(({mode,items,oks,graft})=>{window._ETR=1;RESET();$('#stent').checked=true;$('#st2').checked=mode>0;$('#nkg').checked=mode===2;$('#oks').checked=oks;$$('.v',row('pka'))[1].value='75';upd();const sr=$('.srow[data-k=pka]');addSt(sr,'1');BAPT($('.ent',sr),true);upd();if(graft){confirmGraftTargets(new Set(['ov']));upd()}for(const [k,type] of items){const r=row(k);$('.occ',r).checked=true;$('.oc',r).checked=true;$('.ot',r).value=type;}upd();setTab('out')},{mode,items,oks,graft});
  const copy=async()=>{const before=requests.length;await button.click();for(let i=0;i<60&&requests.length<=before;i++)await p.waitForTimeout(50);assert.equal(requests.length,before+1);return requests.at(-1)};
  const compare=async(label,yes,no,first=false)=>{const a=await copy();assert.equal(a.path,'/common');assert(!('password' in a.body));if(first)assert.equal(await p.locator('#cnttoast').count(),0,'common showed toast');await p.evaluate(password=>{const f=$('#cntpw');f.value=password;f.dispatchEvent(new Event('input',{bubbles:true}))},password);const c=await copy();assert.equal(c.path,'/personal');assert.deepEqual(a.body.c,c.body.c);assert.equal(new Set(a.body.c).size,a.body.c.length);for(const t of yes)assert(a.body.c.includes(t),label+' missing '+t);for(const t of no)assert(!a.body.c.includes(t),label+' unexpected '+t);await p.evaluate(()=>$('#cntoff').click());console.log('PASS mode',mode,label)};
  await setup([['pm','c'],['pka','c'],['ov','c'],['dv','c'],['vtk','c']]);await compare('all four CTO buckets',['окклюзия хроническая',...cto],['окклюзия острая'],true);
  await setup([['pm','a'],['pka','c'],['ov','k']],{oks:true});await compare('acute PMJV and subocclusive OV excluded',['окклюзия хроническая','окклюзия острая',cto[1]],[cto[0],cto[2],cto[3]]);
  await setup([['g_ov','c']],{graft:true});await compare('graft is other, not native OV',['окклюзия хроническая',cto[3]],[cto[0],cto[1],cto[2]]);
  await setup([]);await compare('reset no lingering tags',[],['окклюзия хроническая',...cto]);
  assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await b.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exit(1)});
