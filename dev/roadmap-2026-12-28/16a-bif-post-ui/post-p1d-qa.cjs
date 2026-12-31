const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),crypto=require('node:crypto'),{chromium}=require('playwright');
const KAG=process.env.KAG,OLD=process.env.OLD16P1C,OUT=process.env.QA_OUT;
assert(KAG&&OLD&&OUT);assert.equal(crypto.createHash('sha256').update(fs.readFileSync(OLD)).digest('hex'),'bfbba53cc3f9ee251245ac29f8ce2b26652f780e5a817746832ea4fa7cdd846b');
const prev=require.resolve('./post-p1b-qa.cjs'),source=fs.readFileSync(prev,'utf8'),boundary=source.indexOf('\ntest("P1b-Astra-mirror-1');assert(boundary>0);
const m=new Module(prev,module);m.filename=prev;m.paths=module.paths;m._compile(source.slice(0,boundary)+'\nmodule.exports={open,reset,seed,snapshot,enter,clipboard,undo,frame,getEnt,remove,errors,http,cases,panel,fld,value,second,nc,input,model,pending,inspect,realGroup,tuple,normalized,grab,markClipboard,group,shown,openEdit,finalDilation,apply,quick,localFill,diagnoseDiag,guard,firstTuple,inspectLegacy,rawField,localNc,state,nativeClinicalCopy,action};',prev);
const {open,reset,seed,snapshot,enter,clipboard,undo,frame,getEnt,remove,errors,http,cases,panel,fld,value,second,nc,input,model,pending,inspect,realGroup,tuple,normalized,grab,markClipboard,group,shown,openEdit,finalDilation,apply,quick,localFill,diagnoseDiag,guard,firstTuple,inspectLegacy,rawField,localNc,state,nativeClinicalCopy,action}=m.exports;
const tests=[],test=(n,f)=>tests.push([n,f]);
async function withPage(b,fn,file=KAG){const p=await open(b,file);p.setDefaultTimeout(45000);try{return await fn(p)}finally{await p.context().close()}}
async function ownership(p,id){return p.evaluate(id=>{const e=$('.ent[data-seq="'+id+'"]'),w=bifPostPanel(e),p=postLegacyPanel(e),row=sl0().find(o=>o.sq===+id),fields=['edb','edp','nc','edb2','edp2','nc2'];const read=(f)=>f?{value:f.type==='checkbox'?f.checked:f.value,u:f.dataset.u||null,origin:f.dataset.postLegacyFrom||null,affirmed:f.dataset.postLegacyLocal||null,route:f.dataset.postValueRoute||null,dormant:f.dataset.postValueDormant??null}:null;return {id,route:typeof postValueRoute==='function'?postValueRoute(e):bifPostRoute(e,bifPostGroup(e)),eligible:bifPostRoute(e,bifPostGroup(e)),transition:$(e.closest('.srow').dataset.k==='tr'?'.tr1':'.etx',e)?.checked||false,legacy:fields.map(c=>read($('.'+c,p))),stage:w&&!w.hidden?fields.map(c=>read($('.bpst-'+c,w))):null,db:row?.db??null,dp:row?.dp??null,db2:row?.db2??null,post:bifPostData(e)}},id)}
async function rawTuple(p,id){const x=await ownership(p,id);return x.legacy.slice(0,3).map(f=>f.value)}
async function reveal(p,keys){await p.evaluate(keys=>{for(const k of keys){const r=row(k);r.hidden=false;r.classList.remove('hid');$$( '.v',r)[0].value='75'}upd()},keys)}
async function setup(p,artery='pka',target='zbv',mode='pressure',opts={}){
 await reset(p);await reveal(p,[artery,target]);
 const a=await enter(p,artery,'0');await localFill(p,a,'edb','35');await localFill(p,a,'edp','18-20');
 const b=await enter(p,artery,'1');await toggleRoute(p,b,artery,target,true);await toggleRoute(p,b,artery,target,false);assert.deepEqual(await rawTuple(p,b),['3,5','18-20',true]);
 if(mode==='pressure'||mode==='both')await localFill(p,b,'edp','16');if(mode==='diameter'||mode==='both')await localFill(p,b,'edb','375');if(mode==='NC')await localNc(p,b);
 if(opts.second){await getEnt(p,b).locator('.g-post:not(.bpost) .pb2a').click();await localFill(p,b,'edb2','275');await localFill(p,b,'edp2','22')}
 const before=await ownership(p,b);return {a,b,before};
}
async function nativeAll(p,regex){const copy=await nativeClinicalCopy(p,regex);await p.evaluate(()=>setTab('out'));const box=p.locator('#o2');await box.focus();await box.selectText();await p.keyboard.press('Control+x');assert.equal(await grab(p),copy);return copy}
async function sourceEdit(p,a,c,v){if(await panel(p,a).isVisible()){if(c==='nc')await nc(p,a);else await input(p,a,c,v)}else{if(c==='nc')await localNc(p,a);else await localFill(p,a,c,v)}}
const postRegex=(d,pr)=>new RegExp('БК(?: NC)? '+d.replace(',','[,]')+' мм (?:выполнена оптимизация[^.]*давлением '+pr+' атм|\\([^)]*давлением '+pr+' атм\\)[^.]*выполнена оптимизация)');
for(const [mode,c,v,expected] of [['pressure','edb','',['3,5','16',true]],['pressure','edb','4',['3,5','16',true]],['diameter','edp','22',['3,75','18-20',true]]])test('P1d-RCA-Astra-'+mode+'-'+(v||'clear'),async browser=>{
 const repro=await withPage(browser,async p=>{const{a,b,before}=await setup(p,'pka','zbv',mode);await quick(p,getEnt(p,b));const changed=await ownership(p,b);assert(changed.transition);await sourceEdit(p,a,'nc');await sourceEdit(p,a,c,v);await getEnt(p,b).locator('label:has(>.ebf)').click();const after=await ownership(p,b);assert.notDeepEqual(after.legacy.slice(0,3).map(f=>f.value),expected);const copy=await nativeClinicalCopy(p);return {before,changed,after,copy}},OLD);
 const fixed=await withPage(browser,async p=>{const{a,b,before}=await setup(p,'pka','zbv',mode);const card=await quick(p,getEnt(p,b));const scoped=await ownership(p,b);assert(scoped.transition);assert.equal(await card.locator('.bm').inputValue(),'pka-zbv');assert.notEqual(scoped.route,before.route);assert.equal(scoped.db,'');assert.equal(scoped.legacy[0].value,'');await sourceEdit(p,a,'nc');const ncState=await ownership(p,b);await sourceEdit(p,a,c,v);assert.deepEqual((await ownership(p,b)).legacy,ncState.legacy);await getEnt(p,b).locator('label:has(>.ebf)').click();assert.equal(await card.count(),0);assert.deepEqual(await rawTuple(p,b),expected);const after=await ownership(p,b);assert.deepEqual(after.legacy.slice(0,3),before.legacy.slice(0,3));const copy=await nativeAll(p,postRegex(expected[0],expected[1]));return {before,scoped,ncState,after,copy}});
 return {repro,fixed};
});
async function toggleRoute(p,id,k,target,on){
 const e=getEnt(p,id),cls=k==='tr'?'tr1':'etx',branch=k==='tr'?'trs':'exb';
 const t=e.locator('.'+cls);if((await t.isChecked())!==on)await e.locator('label:has(>.'+cls+')').click();
 if(on&&target)await e.locator('.'+branch).selectOption(target);await frame(p)
}
async function routeSeed(p,k,target,mode,reverse=false,extra={}){
 await reset(p);const loc=k==='tr'?['o','o']:['0','1'];const [left,right]=await seed(p,{st:[[k,loc[0]],[k,loc[1]]],...extra});
 await reveal(p,k==='pka'?['zbv','zmzhv']:k==='tr'?['pm','ov']:[target]);
 const a=reverse?right:left,b=reverse?left:right;
 // A user selects the branch, then returns to native route before entering BK.
 for(const id of [a,b]){await toggleRoute(p,id,k,target,true);await toggleRoute(p,id,k,target,false)}
 await localFill(p,a,'edb','35');await localFill(p,a,'edp','18-20');assert.deepEqual(await rawTuple(p,b),['3,5','18-20',true]);
 if(mode==='pressure')await localFill(p,b,'edp','16');if(mode==='diameter')await localFill(p,b,'edb','375');if(mode==='NC')await localNc(p,b);
 return {a,b,before:await ownership(p,b)}
}
const routeCases=[['pka','zbv'],['pka','zmzhv'],['tr','pm'],['tr','ov'],['pm','dv'],['pm','dv2'],['pm','dv3'],['ov','vtk'],['ov','vtk2'],['ov','vtk3']];
for(const [k,target] of routeCases)test('P1d-route-matrix-'+k+'-'+target,browser=>withPage(browser,async p=>{
 const imposed=k==='pka'||k==='tr',records=[];
 for(const [mode,c,v,reverse] of [['pressure','edb','',false],['diameter','edp','22',true],['NC','edb','4',true],['auto','edb','',false]]){
  const{a,b,before}=await routeSeed(p,k,target,mode,reverse);const expected=before.legacy.slice(0,3).map(f=>f.value);
  const card=await quick(p,getEnt(p,b)),route=await card.locator('.bm').inputValue(),side=await card.locator('.bs2').inputValue();assert.equal(imposed?route:side,imposed?k+'-'+target:target);
  const scoped=await ownership(p,b);assert.equal(scoped.route!==before.route,imposed);
  if(imposed&&mode!=='auto')assert.equal(scoped.db,'');
  await sourceEdit(p,a,c,v);const changed=await ownership(p,b);
  if(imposed&&mode!=='auto')assert.deepEqual(changed.legacy,scoped.legacy,'dormant confirmed fields cannot be changed');
  await getEnt(p,b).locator('label:has(>.ebf)').click();assert.equal(await card.count(),0);const restored=await ownership(p,b);
  if(mode==='auto')assert.equal(restored.legacy[0].value,'');else assert.deepEqual(restored.legacy.slice(0,3).map(f=>f.value),expected);
  assert.equal(restored.route,before.route);await undo(p);assert.equal(await card.count(),1);assert.deepEqual(await ownership(p,b),changed,'one Undo restores temporary route and dormant fields');
  records.push({mode,reverse,before,scoped,changed,restored});
 }
 return {records};
}));
for(const [k,target] of [['pm','dv'],['pm','dv2'],['ov','vtk'],['pka','zmzhv'],['tr','ov']])test('P1d-real-permanent-route-'+k+'-'+target,browser=>withPage(browser,async p=>{
 const{a,b,before}=await routeSeed(p,k,target,'pressure');await toggleRoute(p,b,k,target,true);const dormant=await ownership(p,b);assert.notEqual(dormant.route,before.route);assert.equal(dormant.db,'');assert.equal(dormant.legacy[0].value,'');assert.equal(dormant.legacy[1].value,'');
 await localFill(p,b,'edb','4');const newD=await ownership(p,b);assert.equal(newD.legacy[0].value,'4,0');assert.equal(newD.legacy[1].value,'');assert.equal(newD.legacy[0].dormant,null);
 await localFill(p,b,'edp','20');const newRow=await ownership(p,b);assert.deepEqual(newRow.legacy.slice(0,2).map(f=>f.value),['4,0','20']);
 await toggleRoute(p,b,k,target,false);const revert=await ownership(p,b);assert.equal(revert.route,before.route);assert.equal(revert.db,'');assert.equal(revert.legacy[0].value,'');await undo(p);assert.deepEqual(await ownership(p,b),newRow);
 await localFill(p,b,'edb','');await toggleRoute(p,b,k,target,false);assert.equal((await ownership(p,b)).db,'');
 return {before,dormant,newD,newRow,revert,cleared:await ownership(p,b)};
}));
test('P1d-temporary-route-delete-source-and-second-BK',browser=>withPage(browser,async p=>{
 const{a,b,before}=await setup(p,'pka','zbv','pressure',{second:true});const card=await quick(p,getEnt(p,b));const scoped=await ownership(p,b);assert.equal(scoped.db2,'');assert.equal(scoped.legacy[3].value,'');await remove(p,a);await frame(p);assert.equal(await getEnt(p,a).count(),0);assert.deepEqual((await ownership(p,b)).legacy,scoped.legacy);await undo(p);assert.equal(await getEnt(p,a).count(),1);assert.deepEqual((await ownership(p,b)).legacy,scoped.legacy);await getEnt(p,b).locator('label:has(>.ebf)').click();const after=await ownership(p,b);assert.deepEqual(after.legacy,before.legacy);return {before,scoped,after};
}));
test('P1d-draft-explicit-tuple-does-not-follow-permanent-new-route',browser=>withPage(browser,async p=>{
 const{a,b}=await setup(p,'pka','zbv','pressure');await quick(p,getEnt(p,b));await input(p,b,'edb','4');await input(p,b,'edp','20');const own=await ownership(p,b);assert.equal(own.post.first[0],'4,0');await guard(p);
 await getEnt(p,b).locator('label:has(>.ebf)').click();const unlinked=await ownership(p,b);assert.equal(unlinked.db,'');assert.equal(unlinked.post.first[0],'');assert.deepEqual(await pending(p),[]);await undo(p);assert.deepEqual(await ownership(p,b),own);await input(p,b,'edb','');await getEnt(p,b).locator('label:has(>.ebf)').click();assert.equal((await ownership(p,b)).db,'');return {own,unlinked,cleared:await ownership(p,b)};
}));

for(const [k,target] of [['pm','dv2'],['ov','vtk2']])test('P1d-existing-explicit-cross-'+k+'-'+target,browser=>withPage(browser,async p=>{
 const{a,b}=await routeSeed(p,k,target,'auto');await toggleRoute(p,b,k,target,true);const dormant=await ownership(p,b);assert.equal(dormant.db,'');await localFill(p,b,'edb','35');await localFill(p,b,'edp','16');const before=await ownership(p,b);assert.equal(before.eligible,'');
 const card=await quick(p,getEnt(p,b)),scoped=await ownership(p,b);assert.equal(await card.locator('.bm').inputValue(),k+'-'+target);assert.equal(scoped.route,before.route);await firstTuple(p,b,'3,5','16',true,null);await sourceEdit(p,a,'edb','');assert.deepEqual((await ownership(p,b)).legacy,before.legacy);await getEnt(p,b).locator('label:has(>.ebf)').click();const after=await ownership(p,b);assert.equal(after.route,before.route);assert.deepEqual(after.legacy,before.legacy);return {dormant,before,scoped,after};
}));
test('P1d-graft-sequential-route-suspends-confirmed-BK',browser=>withPage(browser,async p=>{
 await reset(p);const [a,b]=await seed(p,{graft:'pm',seq:['dv','vtk'],st:[['g_pm','1',{section:'s0'}],['g_pm','2',{section:'s0'}]]});await localFill(p,a,'edb','35');await localFill(p,a,'edp','18-20');await localFill(p,b,'edp','16');const before=await ownership(p,b);assert(before.legacy[0].affirmed);
 const section=getEnt(p,b).locator('.esq');await section.selectOption('s1');await frame(p);const dormant=await ownership(p,b);assert.notEqual(dormant.route,before.route);assert.equal(dormant.db,'');await localFill(p,a,'edb','');assert.deepEqual((await ownership(p,b)).legacy,dormant.legacy);await section.selectOption('s0');await frame(p);assert.deepEqual((await ownership(p,b)).legacy,before.legacy);return {before,dormant,restored:await ownership(p,b)};
}));
test('P1d-anomalous-LCx-native-crossover-retains-original-BK',browser=>withPage(browser,async p=>{
 const{a,b,before}=await routeSeed(p,'ov','vtk','pressure',false,{anomaly:true});await toggleRoute(p,b,'ov','vtk',true);const dormant=await ownership(p,b);assert.notEqual(dormant.route,before.route);assert.equal(dormant.db,'');await localFill(p,a,'edb','');assert.deepEqual((await ownership(p,b)).legacy,dormant.legacy);await toggleRoute(p,b,'ov','vtk',false);assert.deepEqual((await ownership(p,b)).legacy,before.legacy);return {before,dormant,restored:await ownership(p,b)};
}));

test('P1d-new-route-donor-cannot-retire-dormant-owner',browser=>withPage(browser,async p=>{
 await reset(p);const [a,b,peer]=await seed(p,{st:[['pm','0'],['pm','1'],['dv','1']]});await localFill(p,a,'edb','35');await localFill(p,a,'edp','18-20');await localFill(p,b,'edp','16');const before=await ownership(p,b);assert(before.legacy[0].affirmed);
 await toggleRoute(p,b,'pm','dv',true);const suspended=await ownership(p,b);assert.equal(suspended.db,'');
 // Same synthetic confirmed ostial T fixture as the preceding accepted
 // route matrix, but built on the already user-edited physical cards.
 await p.evaluate(([a,b])=>{addBif('pm',true);const g=$$('.bifb[data-src="pm"]').at(-1);$('.bm',g).value='pm';$('.bs2',g).value='dv';$('.bt',g).value='T';$('.kk',g).checked=true;$('.k1',g).value='3,0';$('.k2',g).value='2,5';$('.k1p',g).value=$('.k2p',g).value='12';for(const [id,role] of [[a,'main'],[b,'side']]){const e=$('.ent[data-seq="'+id+'"]');$('.ebf',e).checked=true;e.dataset.bfx=g.dataset.seq;e.dataset.bfPickRole=role;if(role==='side')e.dataset.bfSideConfirmed=bfSideGeometry(g,e,role).signature}g.dataset.mem=a+','+b;upd()},[a,b]);
 await frame(p);const scope=await ownership(p,b);assert(scope.eligible&&scope.eligible.includes('dv'));assert.equal(scope.db,'');await input(p,peer,'edb','275');await input(p,peer,'edp','22');await firstTuple(p,b,'2,75','22',true,peer);assert.deepEqual((await ownership(p,b)).legacy,suspended.legacy);
 await input(p,peer,'edb','');assert.equal(await value(p,b,'edb'),'');assert.deepEqual((await ownership(p,b)).legacy,suspended.legacy);
 await p.locator('.bifb[data-src="pm"] [data-delbf]').click();await frame(p);await toggleRoute(p,b,'pm','dv',false);assert.deepEqual((await ownership(p,b)).legacy,before.legacy);return {before,suspended,scope,restored:await ownership(p,b)};
}));

(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--allow-file-access-from-files']});const passed=[],failed=[],match=new RegExp(process.env.MATCH||'.*');try{for(const[n,f] of tests.filter(([n])=>match.test(n)))try{const result=await f(b);fs.writeFileSync(path.join(OUT,n+'.json'),JSON.stringify(result,null,2));passed.push(n);console.log('PASS',n)}catch(e){failed.push([n,String(e.stack||e)]);console.error('FAIL',n,e.message)}}finally{await b.close()}const result={sha256:crypto.createHash('sha256').update(fs.readFileSync(KAG)).digest('hex'),bytes:fs.statSync(KAG).size,passed,failed,errors,http};fs.writeFileSync(path.join(OUT,'result.json'),JSON.stringify(result,null,2));console.log('TOTAL',passed.length,'FAILED',failed.length,'JS',errors.length,'HTTP',http.length);assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);assert.deepEqual(http,[])})().catch(e=>{console.error(e);process.exitCode=1});
