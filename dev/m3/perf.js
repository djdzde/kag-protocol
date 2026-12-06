// время одной сборки текста (gen) на нескольких состояниях: node perf.js <файл.html>
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(400);
const r=await p.evaluate(async()=>{const H=ETR.H,out={};const T=()=>{const t=performance.now();for(let i=0;i<10;i++)gen();return((performance.now()-t)/10).toFixed(1)+' мс'};
out.empty=T();await H.on('stent');await H.on('frk');await H.v('ov',1,'80');await H.pd('ov',3);await H.v('pm',0,'85');await H.v('pm',1,'90');await H.v('dv',0,'80');await H.pd('pm',1);await H.pd('dv',1);await H.bif('pm');upd();out.stent=T();return out});
console.log(process.argv[2].split('/').pop(),JSON.stringify(r));await b.close()})();
