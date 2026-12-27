const assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs');
const out=process.env.OUT||'/tmp/b3-ui';fs.mkdirSync(out,{recursive:true});
const errors=[];const axis=svg=>svg.locator('[data-artery-axis]').evaluateAll(x=>Object.fromEntries(x.map(e=>[e.dataset.arteryAxis,e.getAttribute('d')])));
const pts=d=>[...d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(x=>[+x[1],+x[2]]);
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{const results=[];for(const z of [1,1.2,1.5]){const p=await browser.newPage({viewport:{width:1600,height:1000}});p.setDefaultTimeout(7500);p.on('pageerror',e=>errors.push(String(e)));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(path.resolve(process.env.KAG)).href);
 for(const [k,family] of [['pm',['dv','dv2','dv3']],['ov',['vtk','vtk2','vtk3']]])for(let n=1;n<=3;n++){
 await p.evaluate(({k,family,n,z})=>{window._ETR=1;RESET();delete $('#cl').dataset.t;defCol();document.documentElement.style.zoom=z;$('#stent').checked=true;$$('.v',row(k))[0].value='80';for(const c of family.slice(0,n)){row(c).classList.remove('hid');$$('.v',row(c))[0].value='70'}upd();addBif(k,true);upd();BFCH($('.bifb[data-src='+k+']'))},{k,family,n,z});
 if(n>1)await p.locator('#bfch [data-bfch-s='+family[n-1]+']').click();
 await p.locator('#bfch [data-bfch-i="0"]').click();
 const normal=p.locator('#bfch [data-bfch-t=cul] svg'),a=await axis(normal),ends=family.slice(0,n).map(f=>pts(a[f]).at(-1)[1]);assert.equal(new Set(ends).size,n);for(const f of family.slice(0,n)){const q=pts(a[f]);assert(q.at(-1)[1]<q[0][1],f+' must point up')}
 assert.equal(await p.locator('#bfch [data-bfch-t]').count(),8);const dashed=normal.locator('.sm-shared-contour');assert.equal(await dashed.getAttribute('stroke-width'),'2.25');assert.equal(await dashed.getAttribute('stroke-dasharray'),'3 2');
 await p.locator('#bfch .card').screenshot({path:out+'/selector-'+k+'-'+n+'-normal-'+z+'.png'});
 await p.locator('#bfch [data-bfch-i="1"]').click();const inv=p.locator('#bfch [data-bfch-t=cul] svg');assert.deepEqual(await axis(inv),a);assert.equal(await p.locator('#bfch [data-bfch-t]').count(),6);assert.equal(await p.locator('#bfch [data-bfch-t=crush],#bfch [data-bfch-t=dk]').count(),0);
 assert.equal(await inv.locator('.sm-shared-contour').getAttribute('stroke-width'),'2.25');
 await p.locator('#bfch .card').screenshot({path:out+'/selector-'+k+'-'+n+'-inverted-'+z+'.png'});results.push({k,n,z,axes:a,ends});await p.keyboard.press('Escape');
 }
 await p.close()}
 fs.writeFileSync(out+'/visual.json',JSON.stringify(results,null,2));console.log('PASS',results.length,'normal/inverted selector pairs at 1/1.2/1.5, 1..3 branches');assert.deepEqual(errors,[]);
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
