const assert=require("node:assert/strict"),{chromium}=require("playwright"),{open}=require("../batch4a/qa.cjs");
(async()=>{const b=await chromium.launch({executablePath:"/tmp/chromium",args:["--no-sandbox"]});try{
 const p=await open(b,process.env.KAG);await p.evaluate(()=>{row("pm").classList.remove("hid");row("dv").classList.remove("hid");$$(".v",row("pm"))[0].value="75";upd();Object.defineProperty(navigator.clipboard,"writeText",{configurable:true,value:t=>new Promise(resolve=>window.qaResolve=resolve)})});
 await p.locator("[data-c=o3]").click();await p.waitForFunction(()=>window.qaResolve);
 await p.locator(".srow[data-k=pm] [data-addbf=pm]").evaluate(x=>x.click());await p.locator("#bfch [data-bfch-t=cul]").click();
 await p.evaluate(()=>qaResolve());await p.waitForFunction(()=>copiedTexts.has("o3"));
 await p.keyboard.press("Escape");assert.ok(await p.evaluate(()=>copiedTexts.has("o3")),"actual confirmed copy lost by cancel");
 await p.evaluate(()=>{$$(".v",row("pm"))[0].value="80";upd()});assert.ok(await p.evaluate(()=>WARN.some(x=>x.copied&&x.e.id==="o3")));
 console.log("PASS copy confirmation during transient Create remains stale-copy baseline after Cancel");
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
