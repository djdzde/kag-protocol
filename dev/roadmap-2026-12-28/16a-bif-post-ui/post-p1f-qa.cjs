const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),crypto=require('node:crypto'),{chromium}=require('playwright');
const KAG=process.env.KAG,OLD=process.env.OLD16P1E,OUT=process.env.QA_OUT;
assert(KAG&&OLD&&OUT);assert.equal(crypto.createHash('sha256').update(fs.readFileSync(OLD)).digest('hex'),'d078c0f64b85a0fc4a50cd13859739ca8707c91f86fafddd5569b60748f8e059');
const d=require.resolve('./post-p1d-qa.cjs'),source=fs.readFileSync(d,'utf8'),first=source.indexOf('\nfor(const [mode,c,v,expected]'),secondStart=source.indexOf('\nasync function toggleRoute'),secondEnd=source.indexOf('\nconst routeCases=');assert(first>0&&secondStart>first&&secondEnd>secondStart);
const m=new Module(d,module);m.filename=d;m.paths=module.paths;m._compile(source.slice(0,first)+source.slice(secondStart,secondEnd)+'\nmodule.exports={open,reset,seed,snapshot,enter,clipboard,undo,frame,getEnt,remove,errors,http,cases,panel,fld,value,second,nc,input,model,pending,inspect,realGroup,tuple,normalized,grab,markClipboard,group,shown,openEdit,finalDilation,apply,quick,localFill,diagnoseDiag,guard,firstTuple,inspectLegacy,rawField,localNc,state,nativeClinicalCopy,action,ownership,rawTuple,reveal,setup,nativeAll,sourceEdit,postRegex,toggleRoute,routeSeed};',d);
const {open,reset,seed,snapshot,enter,clipboard,undo,frame,getEnt,remove,errors,http,cases,panel,fld,value,second,nc,input,model,pending,inspect,realGroup,tuple,normalized,grab,markClipboard,group,shown,openEdit,finalDilation,apply,quick,localFill,diagnoseDiag,guard,firstTuple,inspectLegacy,rawField,localNc,state,nativeClinicalCopy,action,ownership,rawTuple,reveal,setup,nativeAll,sourceEdit,postRegex,toggleRoute,routeSeed}=m.exports;
const tests=[],test=(n,f)=>tests.push([n,f]);async function withPage(b,fn,file=KAG){const p=await open(b,file);p.setDefaultTimeout(45000);try{return await fn(p)}finally{await p.context().close()}}
async function detail(p,id){const x=await ownership(p,id);x.donorRoute=await getEnt(p,id).evaluate(e=>['edb','edp'].map(c=>$('.'+c,postLegacyPanel(e)).dataset.postLegacyDonorRoute||null));return x}
async function noOldCopy(p){const copy=await nativeClinicalCopy(p);assert.doesNotMatch(copy,/БК(?: NC)? 3,5 мм[^.]*выполнена оптимизация|БК(?: NC)? 3,5 мм[^.]*давлением 18-20 атм/);return copy}
async function unlink(p,id){await getEnt(p,id).locator('label:has(>.ebf)').click();await frame(p)}
async function closeSecond(p,id){await panel(p,id).locator('.pb2x').click();await frame(p)}
async function legacySecond(p,id,on){await getEnt(p,id).locator('.g-post:not(.bpost) '+(on?'.pb2a':'.pb2x')).click();await frame(p)}
async function stageSecond(p,id){await second(p,id);await input(p,id,'edb2','275');await input(p,id,'edp2','22');await nc(p,id,2);assert.deepEqual((await model(p,id)).second,['2,75','22',false])}
// Open/hidden is independent of route and of per-component values.
const names=['edb2','edp2','nc2'];
const stageValues=async(p,id)=>(await model(p,id)).second;
const legacyValues=async(p,id)=>(await detail(p,id)).legacy.slice(3).map(f=>f.value);
async function createRoute(p,k,target,stage){
 await reset(p);await reveal(p,[k,target]);const id=k==='tr'?(await seed(p,{st:[['tr','o']]}))[0]:await enter(p,k,'1');
 if(stage)await quick(p,getEnt(p,id));else await toggleRoute(p,id,k,target,true);
 return id;
}
async function oldSecond(p,id,stage){
 if(stage)await stageSecond(p,id);else{await legacySecond(p,id,true);await localFill(p,id,'edb2','275');await localFill(p,id,'edp2','22');await localNc(p,id,2);assert.deepEqual(await legacyValues(p,id),['2,75','22',false])}
}
async function leaveRoute(p,id,k,target,stage){if(stage)await unlink(p,id);else await toggleRoute(p,id,k,target,false)}
async function returnRoute(p,id,k,target,stage){if(stage)await quick(p,getEnt(p,id));else await toggleRoute(p,id,k,target,true)}
async function editSecond(p,id,stage,c,v){if(c==='nc2'){if(stage)await nc(p,id,2);else await localNc(p,id,2);}else if(stage)await input(p,id,c,v);else await localFill(p,id,c,v);await frame(p)}
async function hideSecond(p,id,stage){if(stage)await closeSecond(p,id);else await legacySecond(p,id,false)}
async function showSecond(p,id,stage){if(stage)await second(p,id);else await legacySecond(p,id,true);await frame(p)}
async function currentSecond(p,id,stage){return stage?stageValues(p,id):legacyValues(p,id)}
async function mixedSetup(p,k,target,stage){const id=await createRoute(p,k,target,stage);await oldSecond(p,id,stage);const old=await detail(p,id);await leaveRoute(p,id,k,target,stage);const suspended=await detail(p,id);assert.notEqual(suspended.route,old.route);assert.deepEqual(await currentSecond(p,id,stage),['','',true]);return {id,old,suspended}}
async function exactRca(p,broken){const {id,old,suspended}=await mixedSetup(p,'pka','zbv',true);await editSecond(p,id,true,'edb2','325');await editSecond(p,id,true,'edp2','20');const newEntered=await detail(p,id);assert.deepEqual(newEntered.post.second,['3,25','20',true]);assert.equal(newEntered.stage[5].route,old.route);assert.equal(newEntered.stage[5].dormant,'false');await hideSecond(p,id,true);assert.equal((await model(p,id)).second,null);await showSecond(p,id,true);const reopened=await detail(p,id);assert.deepEqual(reopened.post.second,broken?['','12-14',true]:['3,25','20',true]);if(broken){assert.deepEqual(await pending(p),[]);return {old,suspended,newEntered,reopened}}assert.equal(reopened.stage[5].dormant,null);assert(reopened.stage.slice(3,5).every(f=>f.route===reopened.route));await guard(p);await undo(p);assert.equal((await model(p,id)).second,null);await showSecond(p,id,true);assert.deepEqual(await stageValues(p,id),['3,25','20',true]);await guard(p);return {old,suspended,newEntered,reopened,afterUndo:await detail(p,id)}}
test('P1f-Astra-RCA-current-DP-untouched-NC',async b=>({repro:await withPage(b,p=>exactRca(p,true),OLD),fixed:await withPage(b,p=>exactRca(p,false))}));
async function exactLad(p,broken){const {id,old,suspended}=await mixedSetup(p,'pm','dv',false);await editSecond(p,id,false,'edb2','325');await editSecond(p,id,false,'edp2','20');const newEntered=await detail(p,id);await hideSecond(p,id,false);await showSecond(p,id,false);const reopened=await detail(p,id);assert.deepEqual(await legacyValues(p,id),broken?['','12-14',true]:['3,25','20',true]);const copy=await nativeAll(p,broken?undefined:postRegex('3,25','20'));if(broken)assert.doesNotMatch(copy,/3,25 мм[^.]*оптимизация/);return {old,suspended,newEntered,reopened,copy}}
test('P1f-Astra-LAD-current-DP-untouched-NC',async b=>({repro:await withPage(b,p=>exactLad(p,true),OLD),fixed:await withPage(b,p=>exactLad(p,false))}));
const modes=[
 ['diameter-only',[['edb2','325']],['3,25','12-14',true]],
 ['pressure-only',[['edp2','20']],['','20',true]],
 ['NC-only',[['nc2',null]],['','12-14',false]],
 ['diameter-clear',[['edb2','325'],['edb2',''],['edp2','20']],['','20',true]],
 ['pressure-clear',[['edb2','325'],['edp2','20'],['edp2','']],['3,25','',true]],
 ['NC-twice',[['edb2','325'],['edp2','20'],['nc2',null],['nc2',null]],['3,25','20',true]]
];
for(const stage of [true,false])for(const [name,edits,expected] of modes)test('P1f-matrix-'+(stage?'stage':'legacy')+'-'+name,b=>withPage(b,async p=>{
 const k=stage?'pka':'ov',target=stage?'zbv':'vtk';const {id,old,suspended}=await mixedSetup(p,k,target,stage);
 for(const [c,v] of edits)await editSecond(p,id,stage,c,v);const entered=await detail(p,id);
 await hideSecond(p,id,stage);const closed=await detail(p,id);await showSecond(p,id,stage);const reopened=await detail(p,id);assert.deepEqual(await currentSecond(p,id,stage),expected);const fields=(stage?reopened.stage:reopened.legacy).slice(3);assert(fields.every(f=>!f.dormant));
 const explicit=new Set(edits.map(x=>x[0]));for(let j=0;j<names.length;j++)if(explicit.has(names[j]))assert.equal(fields[j].route,reopened.route,'explicit component retains its route');
 if(stage&&expected[0])await guard(p);else{assert.deepEqual(await pending(p),[]);const copy=await nativeClinicalCopy(p);assert.doesNotMatch(copy,/2,75 мм[^.]*оптимизация/)}
 await undo(p);assert.deepEqual(await detail(p,id),closed);await showSecond(p,id,stage);assert.deepEqual(await currentSecond(p,id,stage),expected);return {old,suspended,entered,closed,reopened,afterUndo:await detail(p,id)};
}));
for(const stage of [true,false])test('P1f-prior-route-return-'+(stage?'stage':'legacy'),b=>withPage(b,async p=>{
 const k=stage?'pka':'pm',target=stage?'zbv':'dv2';const {id,old}=await mixedSetup(p,k,target,stage);await editSecond(p,id,stage,'edb2','325');const entered=await detail(p,id);await returnRoute(p,id,k,target,stage);const returned=await detail(p,id);assert.deepEqual(await currentSecond(p,id,stage),['','22',false]);await hideSecond(p,id,stage);await showSecond(p,id,stage);const oldRouteOpen=await detail(p,id);assert.deepEqual(await currentSecond(p,id,stage),['','22',false]);await leaveRoute(p,id,k,target,stage);await hideSecond(p,id,stage);await showSecond(p,id,stage);assert.deepEqual(await currentSecond(p,id,stage),['','12-14',true]);return {old,entered,returned,oldRouteOpen,final:await detail(p,id)};
}));
for(const [k,target] of [['pm','dv3'],['ov','vtk2'],['ov','vtk3'],['tr','pm'],['tr','ov'],['pka','zmzhv']])test('P1f-legacy-current-mixed-'+k+'-'+target,b=>withPage(b,async p=>{
 const {id,old}=await mixedSetup(p,k,target,false);await editSecond(p,id,false,'edb2','325');await editSecond(p,id,false,'edp2','20');await hideSecond(p,id,false);await showSecond(p,id,false);assert.deepEqual(await legacyValues(p,id),['3,25','20',true]);const copy=await nativeAll(p,postRegex('3,25','20'));return {old,after:await detail(p,id),copy};
}));
test('P1f-first-row-independent-of-second-reconcile',b=>withPage(b,async p=>{
 const id=await createRoute(p,'pka','zbv',true);await input(p,id,'edb','35');await input(p,id,'edp','18-20');await nc(p,id);await oldSecond(p,id,true);const old=await detail(p,id);await leaveRoute(p,id,'pka','zbv',true);await input(p,id,'edb','4');await input(p,id,'edp','24');await input(p,id,'edb2','325');await input(p,id,'edp2','20');const first=(await model(p,id)).first;assert.deepEqual(first,['4,0','24',true]);await hideSecond(p,id,true);await showSecond(p,id,true);assert.deepEqual((await model(p,id)).first,first);assert.deepEqual(await stageValues(p,id),['3,25','20',true]);await guard(p);return {old,after:await detail(p,id)};
}));
test('P1f-ordinary-first-row-donor-provenance-unchanged',b=>withPage(b,async p=>{
 const{a,b:id}=await routeSeed(p,'pm','dv','pressure');const first=await rawTuple(p,id);await toggleRoute(p,id,'pm','dv',true);await oldSecond(p,id,false);await toggleRoute(p,id,'pm','dv',false);await editSecond(p,id,false,'edb2','325');await editSecond(p,id,false,'edp2','20');await remove(p,a);await frame(p);await hideSecond(p,id,false);await showSecond(p,id,false);assert.deepEqual(await rawTuple(p,id),first);assert.deepEqual(await legacyValues(p,id),['3,25','20',true]);const copy=await nativeAll(p,postRegex('3,25','20'));return {first,after:await detail(p,id),copy};
}));

(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--allow-file-access-from-files']});const passed=[],failed=[],match=new RegExp(process.env.MATCH||'.*');try{for(const[n,f] of tests.filter(([n])=>match.test(n)))try{const result=await f(b);fs.writeFileSync(path.join(OUT,n+'.json'),JSON.stringify(result,null,2));passed.push(n);console.log('PASS',n)}catch(e){failed.push([n,String(e.stack||e)]);console.error('FAIL',n,e.message)}}finally{await b.close()}const result={sha256:crypto.createHash('sha256').update(fs.readFileSync(KAG)).digest('hex'),bytes:fs.statSync(KAG).size,passed,failed,errors,http};fs.writeFileSync(path.join(OUT,'result.json'),JSON.stringify(result,null,2));console.log('TOTAL',passed.length,'FAILED',failed.length,'JS',errors.length,'HTTP',http.length);assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);assert.deepEqual(http,[])})().catch(e=>{console.error(e);process.exitCode=1});
