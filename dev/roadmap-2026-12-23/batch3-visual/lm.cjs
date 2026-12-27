const assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs');
const out=process.env.OUT||'/tmp/b3-ui';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
async function open(file){const p=await browser.newPage({viewport:{width:1600,height:1000}});await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(path.resolve(file)).href);return p}
async function basic(p){return p.evaluate(async()=>{window._ETR=1;window.confirm=()=>true; Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;
function init(){RESET();delete $('#cl').dataset.t;defCol();upd()}
const change=(sel,v)=>{const a=$(sel);a.checked=v;a.dispatchEvent(new Event('change',{bubbles:true}))};
const get=()=>({out:Array.from({length:6},(_,i)=>$('#o'+(i+1)).value),stats:STATC(),statF:STATF(),lm:arteryAvailable('tr')});
init();change('.lm-short',true);const short=get();$$('.v',row('tr'))[0].value='60';upd();const lesion=get();window.confirm=()=>false;change('.lm-separate',true);const cancelled=get();window.confirm=()=>true;change('.lm-separate',true);const separate=get();undo();const restored=get();
init();change('.lm-separate',true);$('#stent').checked=true;upd();
const size=$('#sz');if(size)size.value='5';
for(const [k,i] of [['pm',0],['dv',0],['ov',0],['pm',1]]){$$('.v',row(k))[i].value='80';upd();addSt($('.srow[data-k='+k+']'),String(i));const e=$$('.srow[data-k='+k+'] .ent').at(-1);$('.ez',e).value='3,0 × 18';upd()}
const d=EVADD('ac').d;$('.adx',d).value='r';$('.arf',d).value='7';$('.ado',d).value='LC';$('.adc',d).value='EBU 3,5';upd();
const exchange=get();return {short,lesion,cancelled,separate,restored,exchange};})}
try{const old=await open(process.env.BASE),p=await open(process.env.KAG);const a=await basic(old),b=await basic(p);assert.deepEqual(a,b);assert.equal(b.separate.lm,false);assert.equal(b.restored.lm,true);assert.match(b.separate.out.join(' '),/отдельными устьями/);console.log('PASS 08 short/stenosis, cancellation, confirmation/Undo, four artery entries and exchange parity');
await p.evaluate(()=>{RESET();$('#stent').checked=true;for(const k of ['pm','dv','dv2','dv3','ov','vtk','vtk2','vtk3']){row(k).classList.remove('hid');$$('.v',row(k))[0].value='80'}upd();
const E=STENT_MINI.sceneEngine;
const scene=E.buildScene([],[],E.buildAnatomy([],['tr','pm','ov','dv','dv2','dv3','vtk','vtk2','vtk3'],'tr'));
const l=E.layoutScene(scene);const map=Object.fromEntries([...l.axes].map(([k,a])=>[k,[a.point(0),a.point(a.limit)]]));
window.nestedMap=map;
const div=document.createElement('div');div.id='nested-fixture';div.style.cssText='position:fixed;left:20px;top:20px;width:700px;background:white;z-index:9999';div.innerHTML=E.renderSceneSVG(scene,l,null,'nested-test',{participants:new Set(),labels:new Map(),tech:'cul',caption:'LM test fixture'});document.body.append(div);});
const map=await p.evaluate(()=>window.nestedMap);for(const ks of [['dv','dv2','dv3'],['vtk','vtk2','vtk3']]){assert.equal(new Set(ks.map(k=>map[k][1][1])).size,3);for(const k of ks)assert(map[k][1][1]<map[k][0][1])}
assert(map.ov[1][1]>map.ov[0][1]);assert(map.pm[1][1]<map.pm[0][1]);await p.locator('#nested-fixture').screenshot({path:out+'/nested-lm-engine.png'});fs.writeFileSync(out+'/lm-parity.json',JSON.stringify({states:b,map},null,2));console.log('PASS nested real Chromium scene engine distinct endpoints (injected visual fixture, not user card)');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
