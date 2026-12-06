// Этап 3, Ш4: быстрая проверка «модель → текст».
//   node fx.js save   — прогнать эталоны (медленно, ~6 мин) и сохранить модель каждого сценария + её тексты в m3/models.json.gz
//   node fx.js        — для каждой сохранённой модели собрать текст заново (без прогона сценариев, без чтения страницы)
//                       и сравнить с сохранённым; модели прошлой версии годятся, пока не менялась сама модель.
// Совпадение по всем сценариям значит: модели хватает для текста (никаких скрытых чтений страницы или общих переменных).
const {chromium}=require('playwright');const fs=require('fs'),zlib=require('zlib');const F=process.env.MODELS||__dirname+'/models.json.gz';
(async()=>{const t0=Date.now();const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+(process.env.KAG||'/mnt/user-data/outputs/kag2.html'));await p.waitForTimeout(300);
if(process.argv[2]=='save'){
 await p.evaluate(()=>{window.__LM=null;const m=window.MODEL;window.MODEL=function(){const r=m.apply(this,arguments);if(window._ETR)window.__LM=r;return r};
  const g=window.gen;window.gen=function(){const r=g.apply(this,arguments);if(window._ETR){window.__LG=JSON.parse(JSON.stringify(GEN));window.__LMJ=JSON.stringify(window.__LM)}return r};});
 const G=JSON.parse(fs.readFileSync('/home/claude/work/et/good.json'));const out=[];
 for(const sc of G.scenarios){const r=await p.evaluate(async s=>{const r=await ETR.run([s]);return{err:r[0].err,M:window.__LMJ,gen:window.__LG}},{name:sc.name,steps:sc.steps});out.push({name:sc.name,M:JSON.parse(r.M),gen:r.gen})}
 const ver=await p.evaluate(()=>document.getElementById('ver').textContent.replace(/[^\d.]/g,''));
 fs.writeFileSync(F,zlib.gzipSync(JSON.stringify({ver,items:out}),{level:9}));console.log('сохранено моделей:',out.length,Math.round(fs.statSync(F).size/1024),'КБ',((Date.now()-t0)/1000).toFixed(0),'с');await b.close();return}
const D=JSON.parse(zlib.gunzipSync(fs.readFileSync(F)));const t1=Date.now();
const res=[];for(let k=0;k<D.items.length;k+=40){const part=await p.evaluate(itemsJ=>{const items=JSON.parse(itemsJ);const bad=[];const gh=Date.prototype.getHours,gd=Date.prototype.getDay;const bakLS=JSON.stringify(LS),bakSY=JSON.stringify(SYNS),bakAN=JSON.stringify(ANS);
 try{for(const it of items){const M=it.M;Date.prototype.getHours=()=>M.t.h;Date.prototype.getDay=()=>M.t.d;
  for(const k of Object.keys(LS))delete LS[k];Object.assign(LS,JSON.parse(JSON.stringify(M.ls)));{const a_=JSON.stringify(M.an||{});if(a_!==window.__ANL){ANSET(M.an||{});window.__ANL=a_}}for(const k of Object.keys(SYNS))delete SYNS[k];Object.assign(SYNS,M.syns||{});
  for(const k of Object.keys(GEN))delete GEN[k];
  let err='';try{window.GFX=[];GM=M;GMV=MVIEW(M,null);genT(window.GFX,M)}catch(e){err=String(e.message||e)}finally{GM=null;GMV=null;window.GFX=null}
  const d=Object.keys(it.gen).filter(k=>GEN[k]!==it.gen[k]);if(err||d.length)bad.push(it.name+(err?' — ошибка: '+err:' — не совпало: '+d.join(',')))}}
 finally{Date.prototype.getHours=gh;Date.prototype.getDay=gd;for(const k of Object.keys(LS))delete LS[k];Object.assign(LS,JSON.parse(bakLS));for(const k of Object.keys(SYNS))delete SYNS[k];Object.assign(SYNS,JSON.parse(bakSY));ANSET(JSON.parse(bakAN));window.__ANL=null}
 return bad},JSON.stringify(D.items.slice(k,k+40)));res.push(...part)}
console.log('Модель → текст: моделей',D.items.length,'(сохранены в версии '+D.ver+'), за',((Date.now()-t0)/1000).toFixed(1),'с, из них сборка текстов',((Date.now()-t1)/1000).toFixed(1),'с');
console.log('— тексты не совпали:',res.length);res.slice(0,10).forEach(x=>console.log('   ',x));console.log('— ошибки страницы:',errs.length,errs.slice(0,3).join('; '));await b.close()})();
