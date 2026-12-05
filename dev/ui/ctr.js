// node ctr.js <файл> [dpr] — центровка переключателей и таблеток в типовом состоянии
const {chromium}=require('playwright');const PL=require('./plex.js');const INK=require('./inkm3.js');(async()=>{const b=await chromium.launch();const f=process.argv[2],dpr=+(process.argv[3]||4);
const p=await b.newPage({viewport:{width:1366,height:900},deviceScaleFactor:dpr});await PL(p);await p.goto('file://'+f);await p.waitForTimeout(1200);
await p.evaluate(async()=>{const H=ETR.H;await H.on('stent');await H.on('synon');await H.v('pka',2,'80');document.querySelector('#arts .row[data-k=pka] .mo').click();await H.r('pka','tor');await H.r('pka','dia');document.querySelector('#arts .row[data-k=pm] .mo').click();await H.r('pm','brg');upd()});await p.waitForTimeout(400);
const els=[...await p.$$('.c.swc'),...await p.$$('#arts .row[data-k=pka] .more label.c:has(.tor), #arts .row[data-k=pm] .more label.c:has(.brg), #arts .row[data-k=pka] .more label.c:has(.bif)')];
for(const x of await INK(p,els))console.log(`${x.txt.slice(0,16).padEnd(16)} рамка ${x.frame}  текст ${x.off>0?'+':''}${x.off}  ${x.tog!=null?'тумблер '+(x.tog>0?'+':'')+x.tog:''}`);await b.close()})();
