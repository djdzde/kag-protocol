// Воспроизводит старт окна малой ширины и последующее раскрытие без «Сброса».
const assert=require("node:assert/strict");
const {resolve}=require("node:path");
const {pathToFileURL}=require("node:url");
const {chromium}=require("playwright");
async function run(){
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage({viewport:{width:900,height:768}});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route(/^https?:/,r=>r.abort());
    await page.goto(pathToFileURL(resolve(process.argv[2]||resolve(__dirname,"../../KAG.html"))).href);
    await page.evaluate(()=>document.fonts.ready.then(()=>new Promise(requestAnimationFrame)));
    const field=page.locator("#o1");
    assert.equal(await field.isHidden(),true);
    assert.equal(await field.evaluate(t=>t.style.height),"160px");
    const raw=await field.inputValue();
    assert.ok(raw.length>300);
    await page.evaluate(()=>{window.noReset=0;const reset=RESET;window.RESET=(...a)=>{window.noReset++;return reset(...a)}});
    await page.setViewportSize({width:1366,height:768});
    await field.waitFor({state:"visible"});
    await page.waitForFunction(()=>{const t=document.querySelector("#o1");return Number.parseFloat(t.style.height)>160&&t.scrollHeight<=t.clientHeight+1},null,{timeout:1800});
    assert.equal(await field.inputValue(),raw);
    const custom=raw+"\nРучная пометка.";
    await field.fill(custom);
    await page.setViewportSize({width:1180,height:768});
    await page.waitForFunction(()=>{const t=document.querySelector("#o1");return t.scrollHeight<=t.clientHeight+1},null,{timeout:1800});
    assert.equal(await field.inputValue(),custom);
    assert.equal(await page.evaluate(()=>window.noReset),0);
    assert.deepEqual(errors,[]);
    console.log("Высота КАГ: поле раскрывается без сброса; ручной текст сохраняется.");
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
