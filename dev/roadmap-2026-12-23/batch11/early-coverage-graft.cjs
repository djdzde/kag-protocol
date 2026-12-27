const assert=require("node:assert/strict"),{chromium}=require("playwright"),{open,realCopy}=require("../batch4a/qa.cjs");
const warnings=p=>p.evaluate(()=>WARN.map(w=>w.t));
const cover=w=>w.filter(t=>/не перекрывает поражение|не покрыто/.test(t));
async function seed(p,k,les){await p.evaluate(({k,les})=>{RESET();$("#stent").checked=true;row(k).classList.remove("hid");for(const i of les)$$(".v",row(k))[i].value="80";upd();addSt($(".srow[data-k="+k+"]"));upd();const e=$(".srow[data-k="+k+"] .ent");$(".ez",e).value="3,0 × 28";e.dataset.m="1";$$(".es,.egb,.eo2",e).forEach(f=>f.checked=false);upd()},{k,les});return p.locator(".srow[data-k="+k+"] .ent")}
(async()=>{let b=await chromium.launch({executablePath:"/tmp/chromium",args:["--no-sandbox"]});try{
 const p=await open(b,process.env.KAG);let n=0;
 for(const k of ["pm","ov","pka","dv","vtk"])for(const bound of [0,1])for(const lesion of [0,1,2]){
  const e=await seed(p,k,[lesion]);await e.locator(".egb").nth(bound).click();const expected=lesion!==bound&&lesion!==bound+1;
  assert.equal(cover(await warnings(p)).length>0,expected,JSON.stringify({k,bound,lesion,w:await warnings(p)}));n++;
 }
 console.log("PASS actual stent boundary clicks",n,"isolated lesion matches and false-warning exclusions");
 for(const [old,bound,sop] of [[[0,1],1,"sop2"],[[1,2],0,"sop1"]]){
  const e=await seed(p,"pm",[1]);await e.locator(".egb").nth(bound).click();
  await p.evaluate(({old,sop})=>{const r=row("pm");$(".stn",r).checked=true;$$(".ss",r).forEach((x,i)=>x.checked=old.includes(i));$(".rs",r).checked=false;upd();$("."+sop,r).checked=true;upd()},{old,sop});
  const w=await warnings(p);assert.equal(cover(w).length,0);assert.equal(w.some(t=>t.includes("новый стент в ранее установленный стент без")),false,JSON.stringify(w));assert.equal(await realCopy(p),await p.locator("#o2").inputValue());
 }
 console.log("PASS owner exact old P+S before stenosis and mirror, no incorrect warning; actual clipboard");
 await seed(p,"pm",[0,1]);await p.locator(".srow[data-k=pm] .ent .egb").nth(1).click();assert.ok(cover(await warnings(p)).some(t=>t.includes("не покрыто")));await p.locator("#undo").click();
 console.log("PASS genuinely unrelated significant lesion still warns, actual Undo");
 await p.evaluate(()=>{RESET();ETR.H.pz({lvga:1});ETR.H.r("pm","cabg");openGraftTargets()});
 const d=p.locator("#graft-targets");await d.locator(".graft-right-toggle").click();await d.locator("[data-graft-right-choice=ov]").click();await d.locator('button[value=apply]').click();
 await p.waitForFunction(()=>gRightTarget()==="ov");
 const t=await p.evaluate(()=>[$("#o1").value,$("#o3").value].join("\n"));
 assert.equal((t.match(/\(ЛВГА\)/g)||[]).length,1);assert.equal((t.match(/\(ПВГА\)/g)||[]).length,1);
 const id="o3",copy=p.locator("[data-c="+id+"]");await copy.click();await copy.filter({hasText:"Скопировано"}).waitFor();
 await p.evaluate(()=>{const n=document.createElement("textarea");n.id="pasteQA";document.body.append(n);n.focus()});await p.keyboard.press("Control+v");assert.equal(await p.locator("#pasteQA").inputValue(),await p.locator("#o3").inputValue());
 console.log("PASS native bilateral LVGA/PVGA once per KAG document, actual conclusion clipboard");
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
