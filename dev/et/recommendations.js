// Проверяет персонализацию через окно настроек и итоговые строки протокола.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {pathToFileURL}=require("node:url");
const {chromium}=require("playwright");

async function run(){
  const browser=await chromium.launch();
  const file=path.resolve(process.argv[2]||path.join(__dirname,"../../KAG.html"));
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1366,height:900},acceptDownloads:true});
    page.on("pageerror",error=>errors.push(error.message));
    await page.route(/^https?:/,route=>route.abort());
    await page.goto(pathToFileURL(file).href);
    const gear=page.locator("#cfgm");
    const personalization=page.locator("#pzb");
    const animation=button=>button.evaluate(b=>getComputedStyle(b).animationName);
    assert.equal(await animation(gear),"vblink");
    await page.evaluate(()=>RESET());
    assert.equal(await animation(gear),"vblink");
    await page.emulateMedia({reducedMotion:"reduce"});
    assert.equal(await animation(gear),"none");
    assert.equal(await gear.evaluate(b=>getComputedStyle(b).backgroundColor),"rgb(255, 90, 31)");
    await page.emulateMedia({reducedMotion:"no-preference"});
    await gear.click();
    assert.equal(await page.locator("#cfgdd").isVisible(),true);
    assert.equal(await animation(gear),"vblink");
    assert.equal(await animation(personalization),"vblink");
    await page.emulateMedia({reducedMotion:"reduce"});
    assert.equal(await animation(personalization),"none");
    assert.equal(await personalization.evaluate(b=>getComputedStyle(b).backgroundColor),"rgb(255, 90, 31)");
    await page.emulateMedia({reducedMotion:"no-preference"});
    await gear.click();
    assert.equal(await page.locator("#cfgdd").isHidden(),true);
    await page.evaluate(()=>RESET());
    assert.equal(await animation(gear),"vblink");
    await page.reload();
    assert.equal(await animation(gear),"vblink");
    await gear.click();
    await personalization.click();
    assert.equal(await page.locator("#pzmod").isVisible(),true);
    assert.equal(await animation(gear),"none");
    await page.keyboard.press("Escape");
    await gear.click();
    assert.equal(await animation(personalization),"none");
    await gear.click();
    await page.evaluate(()=>RESET());
    assert.equal(await animation(gear),"none");
    await page.reload();
    assert.equal(await animation(gear),"none");
    await gear.click();
    assert.equal(await animation(personalization),"none");
    await gear.click();
    const open=async()=>{
      await page.evaluate(()=>PZOPEN());
      assert.deepEqual(await page.locator("#pzmod [data-pzt]").allTextContents(),["Рекомендации","Названия артерий","Другое"]);
      assert.equal(await page.locator("#pzmod [data-pzt].on").getAttribute("data-pzt"),"rec");
      assert.equal(await page.locator("#pzrec").isVisible(),true);
    };
    const select=key=>page.locator(`[data-pr-nav="${key}"]`).click();
    const preview=async()=>{
      if(await page.locator("#pzrecpreview").isHidden()) await page.locator("#pzrecpreviewbtn").click();
      return page.locator("#pzrecpreview").textContent();
    };
    const add=async text=>{
      await page.locator('[data-pr-action="new"]').click();
      await page.locator('#pzrecrows textarea').last().fill(text);
    };
    const row=i=>page.locator("#pzrecrows li").nth(i);
    const check=async(i,value)=>row(i).locator('input[type="checkbox"]').setChecked(value);
    const current=stent=>page.evaluate(stent=>recs(stent),stent);
    const frame=page.locator("#pzmod .card");

    await open();
    await select("kr");
    await add("ослабить давящую повязку через 9 ч");
    await page.locator("#pzok").click();
    const editHours=async(from,to)=>page.evaluate(([from,to])=>{
      const field=document.querySelector("#o1");
      field.value=field.value.replace("через "+from+" ч","через "+to+" ч");
      field.dispatchEvent(new Event("input",{bubbles:true}));
    },[from,to]);
    await editHours("2","5");
    assert.match(await current(false),/через 5 ч[\s\S]*через 9 ч/);
    assert.match(await current(true),/через 3 ч/);
    await page.reload();
    await open();
    await select("kr");
    assert.match(await row(1).textContent(),/Срок сохранён из протокола/);
    assert.equal(await row(1).locator(".pr-hour").inputValue(),"5");
    assert.match(await preview(),/через 5 ч[\s\S]*через 9 ч/);
    await editHours("5","");
    assert.equal(await row(1).locator(".pr-hour").inputValue(),"5");
    await editHours("","2");
    assert.equal(await row(1).locator(".pr-hour").inputValue(),"2");
    assert.doesNotMatch(await row(1).textContent(),/Срок сохранён из протокола/);
    await page.locator("#pzdef").click();
    await page.locator("#pzok").click();

    await open();
    await select("kr");
    await check(0,false);
    await add("моя строка для КАГ");
    await row(2).locator('[data-pr-action="up"]').click();
    assert.match(await preview(),/моя строка для КАГ[\s\S]*через 2 ч/);
    assert.doesNotMatch(await preview(),/контроль повязки/);
    await check(1,false);
    await check(2,false);
    assert.equal(await preview(),"Нет включённых строк для этого протокола.");
    await page.locator("#pzno").click();
    assert.match(await current(false),/контроль повязки/);
    assert.doesNotMatch(await current(false),/моя строка/);

    await open();
    await select("kr");
    await check(0,false);
    await add("моя строка для КАГ");
    await row(2).locator('[data-pr-action="up"]').click();
    await select("sr");
    assert.match(await preview(),/двойная антитромбоцитарная терапия/);
    assert.doesNotMatch(await preview(),/моя строка/);
    await select("gp");
    await check(0,false);
    await add("моя строка для инфузии");
    await select("aksh");
    await add("моя строка для АКШ");
    await select("multi");
    for(const width of [1280,1366,1920]){
      await page.setViewportSize({width,height:900});
      assert.ok(await frame.evaluate(card=>card.scrollWidth<=card.clientWidth));
    }
    await check(3,false);
    await add("строка для дополнительного доступа");
    await page.locator('[data-pr-field="access"]').last().selectOption("1");
    await page.locator('[data-pr-action="access"]').click();
    assert.equal(await page.locator("[data-pr-access]").count(),3);
    await page.locator('[data-pr-remove-access="2"]').click();
    assert.equal(await page.locator("[data-pr-access]").count(),2);
    await page.locator("#pzok").click();
    assert.match(await current(false),/моя строка для КАГ[\s\S]*через 2 ч/);

    await page.reload();
    assert.match(await current(false),/моя строка для КАГ[\s\S]*через 2 ч/);
    await page.evaluate(()=>{
      ETR.H.on("stent");
      ETR.H.s("#acc","1");
      ETR.H.ev("ac",null,{ada:"8",ads:"1"});
    });
    let combined=await current(true);
    assert.match(combined,/контроль повязок/);
    assert.doesNotMatch(combined,/ослабить давящую повязку/);
    assert.match(combined,/снять асептическую повязку[\s\S]*строка для дополнительного доступа/);
    await page.evaluate(()=>{
      ETR.H.v("pm",1,"80");
      ETR.H.pd("pm",1);
      ETR.H.f("ez",["3018"]);
      upd();
      const field=document.querySelector("#o2");
      field.value=field.value.replace("через 24 ч","через 18 ч");
      field.dispatchEvent(new Event("input",{bubbles:true}));
    });
    assert.match(await current(true),/снять асептическую повязку[^;]*через 18 ч/);
    await open();
    await select("multi");
    assert.match(await page.locator("#pzrecrows").textContent(),/Срок сохранён из протокола/);
    assert.ok((await page.locator(".pr-hour").evaluateAll(es=>es.map(e=>e.value))).includes("18"));
    await page.locator("#pzno").click();
    await page.evaluate(()=>{
      ETR.H.ev("pf","pm");
      ETR.H.gp("Интегрилина");
      ETR.H.on("aksh");
    });
    combined=await current(true);
    assert.match(combined,/РЕКОМЕНДОВАНО: – ЭхоКГ[\s\S]*моя строка для инфузии[\s\S]*двойная антитромбоцитарная терапия/);
    assert.match(combined,/контроль повязок/);
    assert.doesNotMatch(combined,/продолжить инфузию|(?:снять|ослабить).*повязк/);
    assert.match(combined,/консультация кардиохирурга[\s\S]*моя строка для АКШ\.$/);

    const download=page.waitForEvent("download");
    await page.locator("#cfgsave").evaluate(button=>button.click());
    const exported=JSON.parse(fs.readFileSync(await (await download).path(),"utf8"));
    assert.ok(exported.lists.pz.recs["s:r+a"]);
    assert.ok(exported.lists.pz.recs.gp.some(row=>row.text==="моя строка для инфузии"));
    await open();
    await select("gp");
    await page.locator("#pzdef").click();
    assert.match(await preview(),/продолжить инфузию/);
    assert.doesNotMatch(await preview(),/моя строка/);
    await page.locator("#pzok").click();
    assert.match(await current(true),/ЭхоКГ[\s\S]*продолжить инфузию эптифибатида \(Интегрилин\)/);
    assert.match(await current(true),/моя строка для АКШ/);
    await page.locator("#cfgfile").setInputFiles({name:"nastroyki.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(exported))});
    await page.waitForFunction(()=>document.querySelector("#cfgmsg").textContent.includes("загружено"));
    assert.match(await current(true),/моя строка для инфузии/);

    await open();
    await select("gp");
    await row(1).locator('[data-pr-action="delete"]').click();
    assert.doesNotMatch(await preview(),/моя строка для инфузии/);
    await page.locator("#pzno").click();
    assert.match(await current(true),/моя строка для инфузии/);
    assert.deepEqual(errors,[]);
    console.log("Рекомендации: сценарии, события, порядок, предпросмотр, сохранение и перенос настроек — OK.");
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
