const assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), crypto=require("node:crypto");
const {chromium}=require("playwright");
const {open,realCopy,errors}=require("../../roadmap-2026-12-23/batch4a/qa.cjs");
const {finalDilation,apply,f}=require("../../roadmap-2026-12-23/wizard-rebuild/matrix.cjs");
const root=path.resolve(__dirname,"../../.."), file=path.resolve(process.env.KAG||path.join(root,"KAG.html"));
const extra=process.env.EXTRA==="1", goldenPath=path.join(__dirname,extra?"v439-extra-golden.json":"v439-golden.json"), baseline=process.env.FREEZE==="1";
const result={},expected=baseline||require.main!==module?null:JSON.parse(fs.readFileSync(goldenPath,"utf8"));
const settle=p=>p.waitForTimeout(380);
const expose=(p,...ks)=>p.evaluate(ks=>{for(const k of ks){const r=row(k);r.classList.remove("hid");r.hidden=false;$$(".v",r)[0].value="75"}upd()},ks);
async function add(p,k,target,les=target?[k,target]:[k]){
 await expose(p,...les);
 const sr=p.locator('.srow[data-k='+k+']'), plus=sr.locator('[data-addst]').first();
 await plus.evaluate(b=>b.click());
 const e=sr.locator('.ent').last();
 await e.locator('.ez').fill('3028');await e.locator('.ez').press('Tab');
 if(target){if(k==='tr'){await e.locator('.trs').selectOption(target)}else{if(!await e.locator('.etx').isChecked())await e.locator('label:has(>.etx)').click();await e.locator('.exb').selectOption(target)}}
 return e;
}
async function group(p,k,side,tech,inv=false){
 await expose(p,k,side);
 await p.locator('.srow[data-k='+k+'] [data-addbf='+k+']').evaluate(e=>e.click());
 const sel=p.locator('#bfch [data-bfch-s='+side+']');
 if(await sel.count())await sel.click();
 await p.locator('#bfch [data-bfch-i="'+(inv?1:0)+'"]').click();
 const b=p.locator('#bfch [data-bfch-t='+tech+']');
 if(!await b.count()){await p.keyboard.press('Escape');return false}
 await b.click();
 for(let i=0;i<(tech==='prov'?1:2);i++){
  const fresh=p.locator('#bfch .woptions button').filter({hasText:'+ Новый стент'});
  if(await fresh.isVisible())await fresh.click();
  await f(p,"size").fill(i?"2519":"3028");
  await p.locator('#bfch .wform button[type=submit]').click();
 }
 await finalDilation(p,{first:"20",pot:true,inter:tech==="dk"});await apply(p);return true;
}
async function ready(p){await p.evaluate(()=>{window._ETR=0;WIRESCHED()});await settle(p)}
const legacy=p=>p.evaluate(()=>({n:on('w3')?3:on('w2')?2:1,minimum:+$('#wrw').dataset.minimum,triple:!$('#wireTriple').hidden,fixed:$('#wrw').hasAttribute('data-fixed'),pale:$('#wrw').dataset.pale||''}));
async function choose(p,n){
 const s=await legacy(p);if(s.n===n)return;
 if(s.triple)await p.locator('#wireTriple [data-wire="'+n+'"]').click();
 else await p.locator('#wrw .wrg').click();
 await settle(p);assert.equal((await legacy(p)).n,n);
}
async function snapshot(p,name){
 await ready(p);
 const text=await realCopy(p);
 const state=await legacy(p);
 assert.ok(text.includes('Процедура завершена'),name+' no complete PCI text');
 assert.equal(text,await p.locator('#o2').inputValue(),name+' clipboard parity');
 const actual={text,state};result[name]=actual;
 if(expected)assert.deepEqual(actual,expected[name],name);
 console.log('PASS',name);
 return text;
}
const selected=name=>(!process.env.MATCH||new RegExp(process.env.MATCH).test(name))&&(!process.env.SHARD||(process.env.SHARD==="core"?!/^(?:pm-dv|pka-zbv)-/.test(name):name.startsWith(process.env.SHARD+"-")));
async function run(b,name,play){if(!selected(name))return;const p=await open(b,file);await p.emulateMedia({reducedMotion:'reduce'});try{await play(p)}catch(e){e.message=name+': '+e.message;throw e}finally{await p.close()}}
async function setEvent(p,t,k){await p.evaluate(({t,k})=>{EVADD(t,k);upd()},{t,k})}
async function physiology(p,k,kind){await p.evaluate(({k,kind})=>{const mode=kind==='fr'?'frk':'mrk',v=kind==='fr'?'.fv':'.mv';$('#'+mode).checked=true;$('.'+kind,row(k)).checked=true;$(v,row(k)).value='0,76';upd()},{k,kind})}
async function artery3(p,keys){for(const k of keys)await add(p,k)}
async function main(b){
 for(const [side,k,x] of [['L','pm','dv'],['R','pka','zmzhv']]){
  await run(b,side+' fixed 1',async p=>{await add(p,k);await snapshot(p,side+'-fixed1')});
  await run(b,side+' transition',async p=>{await expose(p,side==='L'?'dv':'zbv');await add(p,k,x);await snapshot(p,side+'-crossover1');await choose(p,2);await snapshot(p,side+'-crossover2')});
  await run(b,side+' FFR/iFR',async p=>{await add(p,k);await physiology(p,k,side==='L'?'fr':'mr');assert.match(await snapshot(p,side+'-phys'),/проводник для измерения давления/i)});
  await run(b,side+' rota',async p=>{await add(p,k);await setEvent(p,'ra',k);assert.match(await snapshot(p,side+'-rota'),/RotaWire/)});
  await run(b,side+' aspiration',async p=>{await add(p,k);await setEvent(p,'ta',k);assert.match(await snapshot(p,side+'-ta'),/тромбаспирац/i)});
 }
 await run(b,'R variant 3',async p=>{
  await artery3(p,['zmzhv','zbv','zbv2']);await snapshot(p,'R-3-as-1');assert.equal((await legacy(p)).triple,true);await choose(p,2);await snapshot(p,'R-3-as-2');await choose(p,3);
  assert.match(await snapshot(p,'R-3-as-3'),/третий проводник/i);
 });
 await run(b,'L 3 no fourth from Batch 5b',async p=>{
  await add(p,'pm','dv');await artery3(p,['ov','ima']);await snapshot(p,'L-3-as-1');assert.equal((await legacy(p)).triple,true);await choose(p,2);await snapshot(p,'L-3-as-2');await choose(p,3);assert.match(await snapshot(p,'L-3-as-3'),/третий проводник/i);
 });
 await run(b,'Item 24 fixed capacity and history',async p=>{
  await add(p,'pm','dv');await ready(p);await choose(p,2);await snapshot(p,'item24-optional2');
  await add(p,'pm','dv2');const third=await add(p,'pm','dv3');await snapshot(p,'item24-fixed3');
  await third.locator('[data-del="1"]').click();await snapshot(p,'item24-fixed2');
  await p.locator('#undo').click();await snapshot(p,'item24-undo3');
 });
 for(const k of ['pm','pka'])for(const tech of ['prov','T','tt','cul','crush','dk','rT','rtt'])for(const inv of [false,true]){
  const side=k==='pm'?'dv':'zbv',name=[k,side,tech,inv?'rev':'dir'].join('-');
  await run(b,name,async p=>{if(await group(p,k,side,tech,inv))await snapshot(p,name)});
 }
}
async function switchOstia(p){
 await p.evaluate(()=>{window.confirm=()=>true;const x=$(".lm-separate");x.checked=true;x.dispatchEvent(new Event("change",{bubbles:true}));upd()});
}
async function recan(p,k){
 await expose(p,k);
 await p.evaluate(k=>{const r=row(k);$(".occ",r).checked=true;$(".ot",r).value="c";$$(".oc",r)[0].checked=true;upd();pickRecanAttempt($('.srow[data-k='+k+']'));upd()},k);
 assert.ok(await p.locator('.srow[data-k='+k+'] .ent.recan').count());
}
async function exchange(p,basin,key){
 await p.evaluate(({basin,key})=>{
  const d=EVADD("ac").d;$(".adx",d).value="r";$(".arf",d).value="7";$(".ado",d).value=basin;$(".adc",d).value=basin==="R"?"JR 4,0":"EBU 3,5";
  if(key!=null)$(".evo",d).value=String(key);upd();
 },{basin,key});
}
async function extraCases(b){
 await run(b,"separate ostia & guide exchange",async p=>{
  await switchOstia(p);await add(p,"pm");await add(p,"ov");await exchange(p,"LC");
  const x=await snapshot(p,"L-separate-exchange");assert.match(x,/устье ПМЖВ/);assert.match(x,/устье ОВ/);assert.match(x,/7F EBU 3,5/);
 });
 await run(b,"R CTO attempt",async p=>{
  await recan(p,"pka");assert.match(await snapshot(p,"R-CTO-attempt"),/Попытки провести проводники/);
 });
 await run(b,"graft",async p=>{
  await p.evaluate(()=>{confirmGraftTargets(["pm"]);upd()});
  await expose(p,"g_pm");const e=await add(p,"g_pm");assert.ok(await e.count());
  assert.match(await snapshot(p,"L-graft"),/шунт|МКШ|ЛВГА/i);
 });
}
module.exports={open,realCopy,errors,expose,add,group,ready,settle,legacy,choose,switchOstia,recan,exchange,physiology,setEvent,run};
if(require.main===module)(async()=>{
 if(baseline)assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),'06e61e4a8e85066b4dca97e678b47561de2c845392e3fe6fd424def3133d214b','freeze only against released v4.39');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||await require('@sparticuz/chromium').executablePath(),args:['--no-sandbox','--disable-dev-shm-usage']});
 try{await (extra?extraCases:main)(browser);assert.deepEqual(errors,[])}finally{await browser.close()}
 if(baseline)fs.writeFileSync(goldenPath,JSON.stringify(result,null,2)+'\n');
 else assert.deepEqual(Object.keys(result),Object.keys(expected).filter(selected));
 console.log(Object.keys(result).length,'released clipboard/state fixtures',baseline?'frozen':'exactly matched');
})().catch(e=>{console.error(e);process.exit(1)});
