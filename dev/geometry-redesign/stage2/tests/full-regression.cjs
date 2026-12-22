/* Reuse the Stage 1 browser matrix against its exact approved release of the test build. */
const fs=require("node:fs");
const path=require("node:path");
const { chromium }=require("playwright");
const { root,readBase,BUILD_PATH }=require("../build.cjs");
const folder=path.join(__dirname,"../../stage1/tests");
const fixture=fs.readFileSync(path.join(folder,"fixture.js"),"utf8");
const controls=fs.readFileSync(path.join(folder,"qa-ui.js"),"utf8");
const html='<!doctype html><meta charset="utf-8"><style>body{margin:0}iframe{display:block;width:1366px;height:768px;border:0}iframe[hidden]{display:none}body.running #baseline{position:absolute;top:10px;left:0;opacity:.05;pointer-events:none}</style>'+
 '<button id="run">Полная проверка</button><select id="scenario"></select><select id="zoom"><option>100</option><option>120</option><option>130</option><option>150</option></select>'+
 '<button id="prev">◀</button><button id="next">▶</button><input id="old" type="checkbox"/><span id="status"></span><a id="download" hidden>JSON</a>'+
 '<iframe id="candidate" src="new.html"></iframe><iframe id="baseline" src="base.html" hidden></iframe><pre id="result"></pre><pre id="raw" hidden></pre>'+
 '<script>'+controls+'</script>';
const apply=html=>html+"<script>"+fixture+"</script>";
const pages={ "/QA.html":html,"/base.html":apply(readBase()),"/new.html":apply(fs.readFileSync(path.join(root,BUILD_PATH),"utf8")) };
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  await page.route("**/*",route=>{
   const url=new URL(route.request().url()),body=url.hostname==="kag-fixture.invalid"&&pages[url.pathname];
   return body?route.fulfill({contentType:"text/html; charset=utf-8",body}):route.abort();
  });
  await page.goto("https://kag-fixture.invalid/QA.html?run=1");
  await page.locator("#download").waitFor({state:"visible",timeout:360000});
  const data=await page.locator("#raw").textContent();
  if(!data)throw Error("Missing browser matrix");
  const parsed=JSON.parse(data);
  fs.writeFileSync(process.argv[2]||"KAG_stage2_QA.json",data);
  const oldViews=parsed.matrix.flatMap(m=>(m.tests||[]).flatMap(t=>t.a));
  const newViews=parsed.matrix.flatMap(m=>(m.tests||[]).flatMap(t=>t.b));
  const compactLM=card=>card.labels?.includes("Ствол ЛКА")&&card.vessels?.length>1;
  const fingerprint=(cards,basis)=>cards.map((m,i)=>compactLM(basis[i])?
   [m.groups,m.labels,m.overlap?.length,m.vessels?.length]:
   [m.route,m.groups,m.labels,m.overlap,m.vessels]);
  if(JSON.stringify(fingerprint(oldViews,oldViews))!==JSON.stringify(fingerprint(newViews,oldViews)))
   throw Error("Ordinary SVG differs outside the approved left main projection");
  console.log("Stage 1 comparison:",parsed.matrix.length,"cases,",newViews.length,"card views,",
   oldViews.filter(compactLM).length,"with compact left main");

 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
