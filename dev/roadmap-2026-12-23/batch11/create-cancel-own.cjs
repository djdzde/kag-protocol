const assert=require("node:assert/strict"),{chromium}=require("playwright"),{open,group,shown}=require("../batch4a/qa.cjs");
(async()=>{const b=await chromium.launch({executablePath:"/tmp/chromium",args:["--no-sandbox"]});try{
 const p=await open(b,process.env.KAG);const g=await group(p,{k:"pm",side:"dv",tech:"prov"});await shown(p,g);
 await p.locator("[data-own-add=o2]").click();const d=p.locator(".own-note-dialog");await d.locator("textarea").fill("[QA only]");await d.getByRole("button",{name:"Разместить"}).click();
 const c=p.locator("[data-own-content=o2]");await c.waitFor();await c.focus();await p.keyboard.press("ArrowRight");await p.keyboard.press("ArrowRight");await p.keyboard.press("Enter");
 await p.waitForFunction(()=>OwnText.list("o2")[0]?.status==="placed");
 const state=()=>p.evaluate(()=>({h:HIST.length,seq:SEQ,own:OwnText.snapshot(),text:OwnText.copyValue("o2"),main:$$(".bifb").map(x=>x.dataset.seq),runtime:$$("[data-own-field=o2]").length,blocks:$$("[data-own-content=o2] .own-block").length}));
 const before=await state();
 await p.evaluate(()=>{row("ov").classList.remove("hid");row("vtk").classList.remove("hid");upd()});
 const a=await state();await p.locator(".srow[data-k=ov] [data-addbf=ov]").evaluate(e=>e.click());await p.locator("#bfch [data-bfch-t=cul]").click();await p.keyboard.press("Escape");
 assert.deepEqual(await state(),a);assert.equal(await c.locator(".own-block").count(),1);
 const copy=p.locator("[data-c=o2]");await copy.click();await copy.filter({hasText:"Скопировано"}).waitFor();
 await p.evaluate(()=>{const t=document.createElement("textarea");t.id="pasteQA";document.body.append(t);t.focus()});await p.keyboard.press("Control+v");assert.equal(await p.locator("#pasteQA").inputValue(),a.text);
 console.log("PASS pre-existing own-text note anchor, wrapper, case history and actual clipboard preserved after canceled new wizard");
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
