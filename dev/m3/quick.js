// быстрый прогон части эталонов: node quick.js [фильтр] — сравнение текстов с good.json, ошибки
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+(process.env.KAG||'/mnt/user-data/outputs/kag2.html'));await p.waitForTimeout(300);
const G=JSON.parse(fs.readFileSync('/home/claude/work/et/good.json'));const f=process.argv[2]||'';const S=G.scenarios.filter(s=>s.name.includes(f));
const r=await p.evaluate(async S=>await ETR.run(S),S.map(s=>({name:s.name,steps:s.steps})));let bad=0;
r.forEach((x,i)=>{const o=S[i].out;const d=Object.keys(o).filter(k=>o[k]!==x.out[k]);if(d.length||x.err){bad++;if(bad<=6)console.log('✗',S[i].name,x.err||'',d.join(','))}});
console.log('сценариев',S.length,'не совпало',bad,'ошибки страницы',errs.length,[...new Set(errs)].slice(0,6).join(' | '));await b.close()})();
