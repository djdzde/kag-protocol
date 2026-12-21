const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),fs=require('fs');
const out=process.env.REPORT||'/tmp/editor-layout';fs.mkdirSync(out,{recursive:true});
const shot=(p,name)=>p.locator('#bfch .card').screenshot({path:out+'/'+name+'.png'});
const second=p=>p.locator('#bfch .wiz-second-bk');
const text=p=>p.evaluate(()=>['o1','o2','o3','o4','o5','o6'].map(id=>$('#'+id).value));
const geom=p=>p.locator('#bfch .wbody').evaluate(w=>({client:w.clientHeight,scroll:w.scrollHeight,width:w.clientWidth,scrollX:w.scrollWidth,form:w.querySelector('form')?.getBoundingClientRect().height,modal:w.closest('.card').getBoundingClientRect().height}));
async function setup(p,route=false){await p.evaluate(route=>{window._ETR=1;RESET();$('#stent').checked=true;$$('.v',row('pm'))[1].value='75';$$('.v',row('dv'))[0].value='80';upd();addSt($('.srow[data-k=pm]'),'1');upd()},route);
 const s=p.locator('.srow[data-k=pm] .ent .ez');await s.fill('3028');await s.blur();
 await p.locator('#stline [data-stpop]').last().click();const add=p.locator('[data-addbf=pm]').last();if(!await add.isVisible())await p.locator('[data-apsp]').click();await add.click();await p.locator('#bfch [data-bfch-i="'+(route?1:0)+'"]').click();await p.locator('#bfch [data-bfch-t=T]').click();
 await p.locator('#bfch .wiz-stent-line').first().click();const form=p.locator('#bfch .wform');
 if(route){await form.locator('[name=loc]').selectOption('1');await form.locator('[name=end]').selectOption('0');await form.locator('button[type=submit]').click()}
 const newSt=p.locator('#bfch .woptions button').filter({hasText:'+ Новый стент'});if(await newSt.count())await newSt.click();await form.locator('[name=loc]').selectOption(route?'2':'o');await form.locator('[name=size]').fill('2518');await form.locator('button[type=submit]').click();
 const kiss=p.locator('#bfch [name=kk]');if(!await kiss.isChecked())await kiss.check();for(const [k,v] of [['k1','3,0'],['k2','2,5'],['k1p','12'],['k2p','12']])await p.locator('#bfch [name='+k+']').fill(v);
 await p.locator('#bfch .dil13 .create11').click();await p.waitForFunction(()=>!document.querySelector('#bfch'));await p.locator('.bifb[data-src=pm] .bf-edit').click();await p.locator('#bfch [data-bfch-i="'+(route?1:0)+'"]').click();await p.locator('#bfch [data-bfch-t=T]').click();await p.locator('#bfch .wiz-stent-line.selected11').click();
}
(async()=>{const browser=await chromium.launch();try{
 for(const route of [false,true]){const p=await browser.newPage({viewport:{width:1366,height:768}}),err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(process.env.KAG).href);await setup(p,route);const base=await text(p),f=p.locator('#bfch .wiz-edit-form');assert(await f.isVisible());assert(!(await second(p).isVisible()));assert(!(await f.locator('.wiz-support').isVisible()));let g=await geom(p);console.log('closed',route,g);assert(g.scroll<=g.client+2&&g.scrollX<=g.width+2,JSON.stringify(g));await shot(p,route?'route-closed':'closed-100');
 await f.locator('.wiz-pre2').click();assert(await second(p).isVisible());await f.locator('[name=preSize2]').fill('2,75');await f.locator('[name=prePressure2]').fill('14');g=await geom(p);console.log('expanded',route,g);assert(g.scroll<=g.client+2&&g.scrollX<=g.width+2,JSON.stringify(g));await shot(p,route?'route-open':'open-100');
 await f.locator('.wiz-pre2').click();assert(!(await second(p).isVisible()));await f.locator('.wiz-pre2').click();assert.equal(await f.locator('[name=preSize2]').inputValue(),'2,75');assert.equal(await f.locator('[name=prePressure2]').inputValue(),'14');
 await f.locator('.wiz-pre2').click();assert.deepEqual(await text(p),base);
 await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('#bfch'));assert.deepEqual(await text(p),base);assert.deepEqual(err,[]);await p.close();
 }
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
