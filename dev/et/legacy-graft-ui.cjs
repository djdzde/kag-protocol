const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),fs=require('fs'),path=require('path');
const fixtures=JSON.parse(fs.readFileSync(path.join(__dirname,'good.json'),'utf8')).scenarios;
const specs=[
 [50,['pm','ov'],['60%'],[]],
 [53,['pm','ov'],[],[]],
 [67,['dv'],['50%','70%'],['vtk','zbvo']],
 [68,['dv'],['80%','3,0 × 18'],['vtk']],
 [69,['pm'],['75%'],['dv']],
 [79,['vtk'],['конкурентный кровоток'],[]],
 [124,['pm','dv'],['70%'],['vtk']],
 [127,['pm','ov'],['60%','80%'],[]],
 [285,['dv'],['50%','70%'],['vtk','zbvo']]
];
(async()=>{const b=await chromium.launch();try{
 for(const [idx,keys,words,seq] of specs){
  const p=await b.newPage({viewport:{width:1366,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(process.env.KAG).href);
  await p.evaluate(()=>{window._ETR=1;RESET();delete $('#cl').dataset.t;defCol()});
  for(const [op,...a] of fixtures[idx].steps){
   if(op==='s'&&a[0]==='#addgs'){
    const key=a[1];const exists=await p.evaluate(k=>$('.cabg',row(k)).checked,key);
    if(!exists){
     await p.evaluate(()=>openGraftTargets());
     await p.locator('#graft-targets [data-graft-target="'+key+'"]').check();
     await p.locator('#graft-targets button[value=apply]').click();
     await p.waitForFunction(k=>$('.cabg',row(k)).checked,key);
    }
   }else await p.evaluate(async ({op,a})=>{await ETR.H[op](...a);upd()},{op,a});
  }
  const state=await p.evaluate(()=>({out:['o1','o2','o3','o5'].map(k=>$('#'+k).value),grafts:grafts().map(x=>x.k),seq:grafts().map(x=>SQ(x.k)?.ns||[])}));
  for(const k of keys)assert(state.grafts.includes(k),JSON.stringify(state));
  for(const k of seq)assert(state.seq.flat().includes(k),JSON.stringify(state));
  const output=state.out.join(' ').toLowerCase();
  for(const word of words)assert(output.includes(word.toLowerCase()),word+' '+state.out[0]+' '+state.out[2]);
  assert.deepEqual(errors,[]);await p.close();console.log('PASS',idx+1,fixtures[idx].name);
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
