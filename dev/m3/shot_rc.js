const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:1000},deviceScaleFactor:2});
await p.goto('file:///mnt/user-data/outputs/kag2.html');await p.waitForTimeout(600);await p.addScriptTag({content:fs.readFileSync(__dirname+'/sk_rc.js','utf8')});
for(const v of [1,2]){await p.evaluate(v=>SKRC(v),v);await p.waitForTimeout(200);await p.mouse.move(1,1);await (await p.$('#pzmod .card')).screenshot({path:`/tmp/rc${v}.png`})}
await b.close()})()
