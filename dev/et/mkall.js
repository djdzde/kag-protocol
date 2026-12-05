const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///mnt/user-data/outputs/kag2.html');await p.waitForTimeout(300);
const G=JSON.parse(fs.readFileSync('good.json'));const S=[...G.scenarios.map(s=>({name:s.name,steps:s.steps})),...process.argv.slice(2).flatMap(f=>require('./'+f))];const res=await p.evaluate(async S=>await ETR.run(S),S);
const v=await p.evaluate(()=>document.getElementById('ver').textContent.replace(/[^\d.]/g,''));
fs.writeFileSync('/tmp/et_new.json',JSON.stringify({ver:v,date:'2026-11-21',scenarios:S.map((s,i)=>({name:s.name,steps:s.steps,out:res[i].out}))},null,1));
console.log(v,S.length,res.filter(r=>r.err).map(r=>r.err),errs);await b.close()})();
