const assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs');
const out=__dirname,file=path.resolve(__dirname,'../KAG_v4.38_batch3_visual_candidate_offline.html');
const errors=[];
const geom=svg=>svg.evaluate(el=>({axes:Object.fromEntries([...el.querySelectorAll('[data-artery-axis]')].map(e=>[e.dataset.arteryAxis,e.getAttribute('d')])),roles:[...el.querySelectorAll('.sm-active,.sm-ghost')].map(e=>[e.classList.contains('sm-active'),e.dataset.mesh,e.dataset.devices,e.querySelector('path[stroke-width="10.2"]').getAttribute('d')]),labels:[...el.querySelectorAll('text>title')].map(e=>e.textContent),viewBox:el.getAttribute('viewBox')}));
const points=d=>[...d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(x=>[+x[1],+x[2]]);
async function prep(p,k,side){await p.evaluate(({k,side})=>{window._ETR=1;RESET();delete $('#cl').dataset.t;defCol();document.documentElement.style.zoom=1.2;$('#stent').checked=true;const branches=k==='tr'?['tr','pm','ov','vtk','vtk2','vtk3','dv','dv2','dv3']:[k,side];for(const q of branches){row(q).classList.remove('hid');$$('.v',row(q))[0].value='80'}if(k==='ov'){row('vtk').classList.add('hid');row('vtk2').classList.add('hid')}upd();},{k,side})}
async function create(p,k,side,inv){await p.locator('.srow[data-k='+k+'] [data-addbf='+k+']').evaluate(e=>e.click());const m=p.locator('#bfch');await m.waitFor();if(await m.locator('[data-bfch-s='+side+']').count())await m.locator('[data-bfch-s='+side+']').click();await m.locator('[data-bfch-i="'+(inv?1:0)+'"]').click();await m.locator('[data-bfch-t=T]').click();
 for(const role of ['main','side']){const f=m.locator('.wform');if(await f.locator('[name=loc]').count()){const x=f.locator('[name=loc]');const vals=await x.evaluate(e=>[...e.options].map(o=>o.value));await x.selectOption(vals.includes('o')?'o':vals[0])};if(await f.locator('[name=end]').count())await f.locator('[name=end]').selectOption('0');await f.locator('[name=size]').fill(role==='main'?'3028':'2519');await f.locator('button[type=submit]').click()}
 for(const [k,v] of [['k1','3,0'],['k2','2,5'],['k1p','12'],['k2p','12']]){const e=m.locator('[name='+k+']');if(await e.isVisible())await e.fill(v)}await m.locator('.dil13 .create11').click();await p.waitForFunction(()=>!document.querySelector('#bfch'))}

(async()=>{const b=await chromium.launch({executablePath:'/tmp/chromium',args:['--no-sandbox']});try{
 const results=[];
 for(const [tag,f] of [['baseline',path.resolve(__dirname,'../batch3-base.html')],['candidate',file]]){
 const p=await b.newPage({viewport:{width:1600,height:1000}});p.setDefaultTimeout(7500);p.on('pageerror',e=>errors.push(String(e)));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(f).href);
 await prep(p,'ov','vtk3');const visible=await p.evaluate(()=>['vtk','vtk2','vtk3'].map(k=>[k,vis(k)]));await create(p,'ov','vtk3',true);
 const card=p.locator('.bifb[data-src=ov]'),svg=card.locator('.mini11 svg'),hidden=await geom(svg);hidden.tap=await svg.locator('[data-tech-mark=tap]').count();
 hidden.text=await p.locator('#o2').inputValue();hidden.checks=await p.evaluate(()=>BIFCHK());hidden.rolesRaw=await p.evaluate(()=>BIFREC().map(b=>({bm:b.bm,bs:b.bs,tech:b.tech,st:b.st.map(s=>({r:s.role,row:s.row,seq:s.el.dataset.seq,ostial:$('.eo2',s.el).checked,thirds:$$('.es',s.el).map(x=>x.checked),destination:$('.exb',s.el)?.value,end:$('.ext',s.el)?.value,size:$('.ez',s.el).value}))})));
 hidden.copied=await p.evaluate(async()=>{let copied='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{copied=t}}});document.querySelector('[data-c="o2"]').click();await Promise.resolve();return copied});assert.equal(hidden.copied,hidden.text);
 await card.screenshot({path:out+'/'+tag+'-hidden-inverted-TAP.png'});results.push({tag,visible,...hidden});await p.close();
 }
 assert.deepEqual(results[0].rolesRaw,results[1].rolesRaw);assert.equal(results[0].text,results[1].text);
 fs.writeFileSync(out+'/hidden-inverted-tap-repro.json',JSON.stringify(results,null,2));for(const r of results){console.log(r.tag,JSON.stringify({visible:r.visible,axes:r.axes,roles:r.roles,rolesRaw:r.rolesRaw,tap:r.tap,checks:r.checks}));console.log(r.text)}
 assert.deepEqual(errors,[]);
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
