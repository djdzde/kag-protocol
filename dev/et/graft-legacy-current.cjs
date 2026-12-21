const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{const b=await chromium.launch(),scenarios=JSON.parse(fs.readFileSync(path.join(__dirname,'good.json'))).scenarios.filter(x=>x.steps.some(s=>s[0]==='s'&&s[1]==='#addgs')),outputs=[];
 try{for(const file of [process.env.KAG,path.resolve('test-builds/KAG_v4.36_ROADMAP_right_graft_offline.html')]){
  const p=await b.newPage({viewport:{width:1366,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(file).href);
  const rows=[];
  for(const sc of scenarios){
   await p.evaluate(()=>{window._ETR=1;for(const k of Object.keys(LS))delete LS[k];ANSET({});RESET();Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;const CL=$("#cl");delete CL.dataset.t;defCol()});
   for(const step of sc.steps){
    if(step[0]==='s'&&step[1]==='#addgs'){
     const key=step[2],name=await p.evaluate(k=>BNm(k),key);
     await p.locator('#addt').click();await p.locator('#addg').click();
     const d=p.locator('#graft-targets');assert(await d.isVisible());
     const option=d.locator('.graft-target-option').filter({hasText:new RegExp('^\\s*'+name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*$')});
     assert.equal(await option.count(),1,name);await option.click();await d.locator('button[value=apply]').click();
     await p.waitForFunction(k=>!!row(k)?.querySelector('.cabg')?.checked,key);
     // Historical #addgs selected an MКШ for PMJV by default; set that clinical input explicitly in the new UI.
     if(key==='pm'){const g=p.locator('.row[data-k=pm] .gtp');if(await g.inputValue()!=='МКШ')await g.selectOption('МКШ')}
     assert.equal(await p.evaluate(k=>grafts().find(g=>g.k===k)?.t,key),key==='pm'?'МКШ':'АКШ');
    }else await p.evaluate(x=>ETR.H[x[0]](...x.slice(1)),step);
    await p.waitForTimeout(35);
   }
   await p.evaluate(()=>{document.activeElement?.blur();upd()});
   const out=await p.evaluate(()=>Object.fromEntries(['o1','o2','o3','o4','o5','o6'].map(k=>[k,$('#'+k).value])));rows.push({name:sc.name,out});console.log(path.basename(file),sc.name,'PASS');
  }
  assert.deepEqual(errors,[]);outputs.push(rows);await p.close();
 }assert.deepEqual(outputs[0],outputs[1]);console.log('Real current graft picker: '+scenarios.length+'/'+scenarios.length+' scenarios, all 6 texts match previous candidate.');if(process.env.GRAFT_OUTPUT)fs.writeFileSync(process.env.GRAFT_OUTPUT,JSON.stringify(outputs[0]))}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
