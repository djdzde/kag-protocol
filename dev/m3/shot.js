const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:900},deviceScaleFactor:1.5});
await p.goto('file:///mnt/user-data/outputs/kag2.html');await p.waitForTimeout(600);
await p.evaluate(()=>PZOPEN());await p.waitForTimeout(300);
const m=await p.$('#pzmod');await (await p.$('#pzmod .pzb')||m).screenshot({path:'/tmp/pz1.png'}).catch(async()=>{await p.screenshot({path:'/tmp/pz1.png'})});
await p.click('[data-pzt=ot]');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/pz2.png'});
console.log(await p.evaluate(()=>{const m=document.getElementById('pzmod');return m.outerHTML.slice(0,3500)}));await b.close()})()
