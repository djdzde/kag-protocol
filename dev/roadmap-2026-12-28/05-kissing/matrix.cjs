const assert=require("node:assert/strict"),{chromium}=require("playwright"),fs=require("fs"),path=require("path"),crypto=require("crypto");
const {open,realCopy,errors}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const file=path.resolve(process.env.KAG),freeze=process.env.FREEZE==="1",gold=path.join(__dirname,"base-golden.json");
const dirs=path.join(__dirname,"../../roadmap-2026-12-23/batch11/results");
const fixtures=fs.readdirSync(dirs).filter(n=>/^r3-full-.*\.json$/.test(n)).flatMap(n=>JSON.parse(fs.readFileSync(path.join(dirs,n))).results);
const pairs=[["k1","30"],["k1p","16"],["k2","25"],["k2p","18"]];
const cases=fixtures.map(({family:k,side,inv,tech})=>({k,side,inv,tech}));
const F=(p,k)=>p.locator("#bfch [name="+k+"]");
const start=async(p,x)=>{
 await p.evaluate(({k,side,inv,tech})=>{
  for(const q of [k,side]){row(q).classList.remove("hid");$$(".v",row(q))[0].value="80"}upd();
  $(".srow[data-k="+k+"] [data-addbf="+k+"]").click();
  $("#bfch [data-bfch-s="+side+"]")?.click();
  $('#bfch [data-bfch-i="'+(inv?1:0)+'"]').click();
  $("#bfch [data-bfch-t="+tech+"]").click();
  function value(name,v){const e=$("#bfch [name="+name+"]");if(!e)return;e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))}
  for(const role of tech==="prov"?["main"]:["main","side"]){
   $$("#bfch .woptions button").find(e=>e.textContent.includes("+ Новый стент"))?.click();
   value("loc",k==="tr"||role==="side"&&!inv?"o":"1");value("end","0");value("size",role==="main"?"3028":"2519");
   $("#bfch .wform").requestSubmit();
  }
 },x);
 await p.locator("#bfch .dil13").waitFor();
};
async function fillMany(p,values){
 await p.evaluate(values=>{for(const [n,v] of values){const el=$("#bfch [name="+n+"]");el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}))}},values)
}
async function finish(p){await p.locator("#bfch .create11").evaluate(e=>e.click());const m=p.locator("#wiz-edit-message");if(await m.isVisible())throw Error(await m.textContent()+" / "+JSON.stringify(await p.locator("#bfch .dil13 input").evaluateAll(a=>a.map(x=>[x.name,x.value,x.checked]))));await p.locator("#bfch").waitFor({state:"detached"})}

module.exports={open,realCopy,errors,start,fillMany,finish,cases,F,pairs};
async function matrix(b){
 assert.equal(cases.length,116);const checked=[];let next=0;
 const jobs=Array.from({length:3},async()=>{const p=await open(b,file);await p.emulateMedia({reducedMotion:"reduce"});try{
  for(let i;(i=next++)<cases.length;){
   const x=cases[i];await p.evaluate(()=>{RESET();$("#stent").checked=true;upd()});
   await start(p,x);
   if(!freeze){
    const vals=await p.evaluate(()=>["k1","k2","k1p","k2p"].map(f=>$("#bfch [name="+f+"]").value));
    assert.deepEqual(vals.slice(0,2),x.tech==="prov"?["3,0","2,0"]:["3,0","2,5"],JSON.stringify(x));
   }
   await fillMany(p,pairs);await finish(p);
   const v=await p.locator("#o2").inputValue(),issues=await p.locator(".bifb").evaluate(el=>savedKissIssues(el).targets.map(e=>e.classList[0]));
   assert.deepEqual(issues,[]);checked[i]={x,text:v};console.log("PASS",i+1,JSON.stringify(x));
  }
 }finally{await p.close()}});
 const settled=await Promise.allSettled(jobs);for(const q of settled)if(q.status==="rejected")console.error(q.reason);
 assert.equal(checked.filter(Boolean).length,116);assert.deepEqual(errors,[]);
 if(freeze)fs.writeFileSync(gold,JSON.stringify(checked,null,2)+"\n");else assert.deepEqual(checked,JSON.parse(fs.readFileSync(gold)));
 console.log(freeze?"PASS 116/116 accepted baseline clinical fixture texts frozen":"PASS 116/116 clinical text parity and saved cardinality");
}
if(require.main===module)(async()=>{if(freeze)assert.equal(crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex"),"0ffdcccb829e742b6fcc826ae2c40afb1e4da23d743fac0aeb0603c08de6fbef");const b=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});try{await matrix(b)}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
