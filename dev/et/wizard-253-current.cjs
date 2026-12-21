const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{const b=await chromium.launch(),out=[];
 try{for(const file of [process.env.KAG,path.resolve('test-builds/KAG_v4.36_ROADMAP_right_graft_offline.html')]){
  const p=await b.newPage({viewport:{width:1366,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(file).href);
  await p.evaluate(()=>{window._ETR=1;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();const H=ETR.H;H.on('stent');H.v('pm',0,'80');H.v('dv',0,'80');H.pd('pm',1);upd()});
  await p.locator('#stline [data-stpop]').last().click();const add=p.locator('[data-addbf=pm]').last();if(!await add.isVisible())await p.locator('[data-apsp]').click();await add.click();await p.locator('#bfch [data-bfch-i="0"]').click();await p.locator('#bfch [data-bfch-t=tt]').click();
  await p.locator('#bfch .wiz-stent-line').first().click();await p.locator('#bfch .wform [name=size]').fill('3018');await p.locator('#bfch .wform button[type=submit]').click();
  const addNew=p.locator('#bfch .woptions button').filter({hasText:'+ Новый стент'});if(await addNew.count())await addNew.click();
  const form=p.locator('#bfch .wform');await form.locator('[name=loc]').selectOption('o');await form.locator('[name=size]').fill('2515');await form.locator('button[type=submit]').click();
  await p.locator('#bfch .dil13 .create11').click();await p.waitForFunction(()=>!document.querySelector('#bfch'));
  const r=await p.evaluate(()=>({out:Object.fromEntries(['o1','o2','o3','o4','o5','o6'].map(k=>[k,$('#'+k).value])),stents:STCOUNT().length,tech:$(".bifb .bt").value,route:$(".bifb .bm").value,side:$(".bifb .bs2").value}));
  console.log(file,r.stents,r.tech,r.route,r.side,r.out.o2);
  assert.equal(r.stents,2);assert.equal(r.tech,'tt');assert.equal(r.route,'pm');assert.equal(r.side,'dv');assert.match(r.out.o2,/3,0 × 18 мм/);assert.match(r.out.o2,/2,5 × 15 мм/);assert.match(r.out.o2,/Т-стентирование/);assert.match(r.out.o2,/от устья в проксимальную треть ДВ/);assert.deepEqual(errors,[]);out.push(r.out);await p.close();
 }assert.deepEqual(out[0],out[1]);if(process.env.WIZ_OUTPUT)fs.writeFileSync(process.env.WIZ_OUTPUT,JSON.stringify(out[0]));console.log('Scenario 253 current wizard: actual clicks PASS; candidate and previous identical');}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
