// Проверка уведомления и скачивания без обращения к внешним сервисам.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {pathToFileURL}=require("node:url");
const {chromium}=require("playwright");

async function run(){
  const file=path.resolve(process.argv[2]||path.join(__dirname,"../../KAG.html"));
  const version=fs.readFileSync(file,"utf8").match(/версия (\d+\.\d+)<\/div>/)[1];
  const [major,minor]=version.split(".").map(Number);
  const newer=`${major}.${minor+1}`, older=`${major}.${minor-1}`;
  const browser=await chromium.launch();
  const errors=[];
  const html=`<!doctype html><html><div>версия ${newer}</div></html>`;
  async function open(version,canDownload=true){
    const page=await browser.newPage({viewport:{width:1366,height:900},acceptDownloads:true});
    page.on("pageerror",error=>errors.push(error.message));
    await page.route(/^https?:/,route=>{
      const pathname=new URL(route.request().url()).pathname;
      const headers={"access-control-allow-origin":"*"};
      if(pathname.endsWith("/version.txt")&&version) return route.fulfill({headers,body:version});
      if(pathname.endsWith("/KAG.html")&&canDownload) return route.fulfill({headers,contentType:"text/html",body:html});
      return route.abort();
    });
    await page.goto(pathToFileURL(file).href);
    return page;
  }
  try{
    const page=await open(newer);
    const banner=page.locator("#upbanner"), button=page.locator("#updownload");
    await banner.waitFor({state:"visible"});
    const label=page.locator("#ver");
    const still=el=>el.evaluate(v=>!v.classList.contains("blink")&&!v.classList.contains("big")&&getComputedStyle(v).animationName==="none");
    assert.equal(await still(label),true);
    assert.ok((await banner.textContent()).includes(`У вас ${version} · доступна ${newer}`));
    assert.equal(await button.textContent(),`Скачать ${newer}`);
    for(const width of [390,960,1280,1366,1920]){
      await page.setViewportSize({width,height:900});
      // ResizeObserver updates the toolbar offset asynchronously; measure
      // the settled frame rather than the previous viewport's cached height.
      await page.waitForFunction(()=>parseInt(document.documentElement.style.getPropertyValue("--hh"),10)===Math.round(document.querySelector(".topc").getBoundingClientRect().height));
      const result=await banner.evaluate(b=>{
        const box=b.getBoundingClientRect(),btn=b.querySelector("button").getBoundingClientRect();
        const toolbar=b.closest(".topc").getBoundingClientRect();
        return {fits:box.left>=0&&box.right<=innerWidth&&btn.right<=box.right,top:Math.round(toolbar.height),modeLine:Math.abs(box.top-document.querySelector("#rst").getBoundingClientRect().top)<12};
      });
      assert.ok(result.fits,`Плашка не поместилась при ширине ${width}`);
      assert.equal(await page.evaluate(()=>parseInt(document.documentElement.style.getPropertyValue("--hh"),10)),result.top);
      if(width>=1280) assert.ok(result.modeLine,`Плашка перешла на новую строку при ширине ${width}`);
    }
    await page.evaluate(()=>RESET());
    assert.equal(await banner.isVisible(),true);
    const pending=page.waitForEvent("download");
    await button.click();
    const downloaded=await pending;
    assert.equal(downloaded.suggestedFilename(),`KAG v${newer}.html`);
    assert.equal(fs.readFileSync(await downloaded.path(),"utf8"),html);
    await page.waitForFunction(()=>document.querySelector("#upstatus").textContent.includes("Загрузки"));
    assert.equal(await button.isEnabled(),true);
    await label.click();
    const versions=await page.locator("#clc .cv").evaluateAll(els=>els.filter(el=>["4.14","4.13","4.12","4.11"].includes(el.querySelector("b").firstChild.textContent)).map(el=>[el.querySelector("b").firstChild.textContent,Array.from(el.querySelectorAll("li"),li=>li.textContent)]));
    assert.deepEqual(versions,["4.14","4.13","4.12","4.11"].map(v=>[v,["Технические правки."]]));
    await page.close();

    for(const available of [version,older,"","нет данных"]){
      const other=await open(available);
      if(available===version||available===older) await other.waitForFunction(()=>document.querySelector("#clnew").className==="ok");
      else await other.waitForLoadState("networkidle");
      assert.equal(await other.locator("#upbanner").isHidden(),true);
      assert.equal(await still(other.locator("#ver")),true);
      await other.close();
    }
    const failed=await open(newer,false);
    await failed.locator("#updownload").click();
    await failed.waitForFunction(()=>document.querySelector("#upstatus").textContent.includes("Не удалось"));
    assert.equal(await failed.locator("#updownload").isEnabled(),true);
    assert.equal(await failed.locator("#clst a").count(),2);
    await failed.close();
    assert.deepEqual(errors,[]);
    console.log("Плашка версии: сравнение, размеры, сброс, скачивание и отказ сети — OK.");
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
