const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),crypto=require("node:crypto"),{chromium}=require("playwright");
const {open,realCopy,errors}=require("../01-wires/qa.cjs");
const file=path.resolve(process.env.KAG),goldfile=path.join(__dirname,"base-golden.json"),freeze=process.env.FREEZE==="1";
const cases=[["tr",["tr","pm","ov"],"pm"],["tr",["tr","pm","ov"],"ov"],["pm",["pm","dv"],null],["pm",["pm","dv","dv2","dv3"],"dv3"],["ov",["ov","vtk"],null],["ov",["ov","vtk","vtk2"],"vtk2"],["pka",["pka","zbv","zmzhv"],"zbv"],["pka",["pka","zbv","zmzhv"],"zmzhv"]];
async function ordinary(p,main,keys,target,size=""){
 const seq=await p.evaluate(({main,keys,target,size})=>{
  for(const k of keys){row(k).classList.remove("hid");row(k).hidden=false;$$(".v",row(k))[0].value="80"}$("#stent").checked=true;upd();
  const sr=$(".srow[data-k="+main+"]");addSt(sr);const e=$$(".ent",sr).at(-1);e.dataset.m="1";$(".ez",e).value=size;$(".en",e).value=lst("stent")[0];$(".epp",e).value="12";
  $$(".es",e).forEach((x,i)=>x.checked=i===(main==="pka"?2:main==="tr"?0:1));
  if(target){const toggle=$(main==="tr"?".tr1":".etx",e),branch=$(main==="tr"?".trs":".exb",e);toggle.checked=true;branch.value=target;}
  upd();window._ETR=0;return e.dataset.seq;
 },{main,keys,target,size});return p.locator('.ent[data-seq="'+seq+'"]');
}
const quick=async(p,e)=>{await e.locator("label:has(>.ebf)").click();const b=p.locator(".bifb[data-quick-provisional]").last();await b.waitFor();return b};
const state=async p=>p.evaluate(()=>({groups:$$(".bifb").map(b=>[$(".bm",b).value,$(".bs2",b).value,$(".bt",b).value,$(".kk",b).checked]),members:$$(".ent").map(e=>[e.dataset.bfx||"",e.dataset.bfPickRole||""]),count:STCOUNT().length,miss:MISS.length,outputs:GEN.o2||""}));
async function gold(b){const out=[];for(const [main,keys,target] of cases){
 const p=await open(b,file);await p.emulateMedia({reducedMotion:"reduce"});try{
 const e=await ordinary(p,main,keys,target,"3,0 × 28");await quick(p,e);const x=await state(p);assert.equal(x.outputs,await realCopy(p));out.push(x);console.log("PASS",main,target);
 }finally{await p.close()}}
 if(freeze)fs.writeFileSync(goldfile,JSON.stringify(out,null,2)+"\n");else assert.deepEqual(out,JSON.parse(fs.readFileSync(goldfile)));
}
module.exports={ordinary,quick,state,open,realCopy,errors,cases};
if(require.main===module)(async()=>{if(freeze)assert.equal(crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex"),"e74551a9178372d67a260f079b8ea9b9e04863ed1ab4823fbc197129c4247916");
const b=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});try{await gold(b);assert.deepEqual(errors,[])}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
