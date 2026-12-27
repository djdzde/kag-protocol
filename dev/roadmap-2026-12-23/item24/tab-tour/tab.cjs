const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright');
const {open,group,shown,realCopy,errors}=require('../../batch4a/qa.cjs');const file=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_item24_tab_tour_offline.html'),base=path.resolve(__dirname,'../../../../test-builds/KAG_v4.38_item24_ui_offline.html'),out=process.env.QA_OUT||'/tmp/item24-tab-tour';fs.mkdirSync(out,{recursive:true});
const F=(p,k)=>p.locator('#bfch [name='+k+']'),modal=p=>p.locator('#bfch'),D=p=>p.locator('#bfch .dil13'),settle=p=>p.waitForTimeout(230),active=p=>p.evaluate(()=>{const e=document.activeElement;return e.name||e.className||e.textContent}),snapshot=p=>p.evaluate(()=>({o1:GEN.o1,o2:GEN.o2,o3:GEN.o3,o4:GEN.o4,counters:STATF(),members:$$('.ent').map(x=>[x.dataset.seq,x.dataset.bfPickRole,$('.ez',x).value])}));
async function select(p,f,edit=null){
 if(edit){await shown(p,edit);await edit.locator('.bf-edit').click()}else{await p.evaluate(({k,side})=>{for(const q of [k,side]){row(q).classList.remove('hid');$$('.v',row(q))[0].value='80'}upd()},{k:f.k,side:f.side});await p.locator('[data-addbf='+f.k+']').first().evaluate(e=>e.click());await modal(p).waitFor();if(await modal(p).locator('[data-bfch-s='+f.side+']').count())await modal(p).locator('[data-bfch-s='+f.side+']').click();await modal(p).locator('[data-bfch-i="'+(f.inv?1:0)+'"]').click()}
 await modal(p).locator('[data-bfch-t='+f.tech+']').click();
 for(const role of f.tech==='prov'?['main']:['main','side']){
  if(await D(p).isVisible())break;
  if(edit){const c=modal(p).locator('.wiz-stent-line.selected11').first();if(await c.count())await c.click()}
  else{const add=modal(p).locator('.woptions button').filter({hasText:'+ Новый стент'});if(await add.count())await add.click()}
  if(await modal(p).locator('.wform').isVisible()){const loc=F(p,'loc');if(!edit){if(await loc.count())await loc.selectOption(f.k==='tr'||role==='side'&&!f.inv?'o':'1');if(await F(p,'end').count())await F(p,'end').selectOption('0');await F(p,'size').fill(role==='main'?'3028':'2519')}await modal(p).locator('.wform button[type=submit]').click()}
  const confirm=modal(p).locator('.wiz-side-confirm .create11');if(await confirm.isVisible())await confirm.click();
 }
 await D(p).waitFor();if(await F(p,'kk').isChecked()!==f.kiss)await F(p,'kk').click();
 if(f.second&&!await F(p,'bpre2on').isChecked())await D(p).locator('.bpre2-add').click();
 if(f.split&&!await F(p,'ksep').isChecked())await D(p).locator('.kiss-add').click();await settle(p);
}
const diameterValues={bpb:'20',bpb2:'30',ki1:'25',ki2:'20',k1:'30',k2:'25',pb:'35'},pressures={bpq:'12',bpq2:'18',ki1p:'14',ki2p:'15',k1p:'16',k2p:'17',pp:'20'};
const fields=f=>['bpb',...(f.second?['bpb2']:[]),...(f.kiss&&f.split?['ki1','ki2']:[]),...(f.kiss?['k1','k2']:[]),'pb'];
async function pressure(p,f){for(const [k,v] of Object.entries(pressures)){const e=F(p,k);if(await e.isVisible()&&!await e.isDisabled()){await e.click();assert.equal(await active(p),k);await e.fill(v)}}}
async function keyboard(p,f,z,theme='light'){await p.evaluate(({z,theme})=>{document.documentElement.style.zoom=z;document.documentElement.dataset.theme=theme;fit()},{z,theme});await settle(p);const list=fields(f);await F(p,list[0]).focus();
 for(let i=0;i<list.length;i++){assert.equal(await active(p),list[i]);await F(p,list[i]).fill(diameterValues[list[i]]);await p.keyboard.press('Tab');assert.equal(await active(p),i===list.length-1?'create11':list[i+1]);assert.equal(await F(p,list[i]).inputValue(),(Number(diameterValues[list[i]])/10).toFixed(1).replace('.',','));}
 for(let i=list.length-1;i>=0;i--){await p.keyboard.press('Shift+Tab');assert.equal(await active(p),list[i])}
 await p.keyboard.press('Shift+Tab');assert.match(String(await active(p)),f.second?/sm/:/bpre2-add/);
 // Re-enter diameter route and reach Create, then actual Tab reaches every auxiliary control and footer.
 await p.keyboard.press('Tab');assert.equal(await active(p),'bpb');for(let i=0;i<list.length;i++)await p.keyboard.press('Tab');assert.equal(await active(p),'create11');
 const visited=[];for(let i=0;i<30;i++){await p.keyboard.press('Tab');const a=await active(p);visited.push(a);assert.ok(await p.evaluate(()=>document.activeElement.closest('#bfch')!==null),'focus leaves modal');if(a==='sm'&&await p.evaluate(()=>document.activeElement.closest('.wfoot')!==null))break}
 assert.ok(visited.includes('kk')&&visited.includes('bpq')&&visited.includes('pp'),JSON.stringify(visited));if(f.second)assert.ok(visited.includes('bpq2'));if(f.split)assert.ok(visited.includes('ki1p')&&visited.includes('ki2p'));if(f.kiss)assert.ok(visited.includes('k1p')&&visited.includes('k2p'));
 assert.ok(await p.evaluate(()=>document.activeElement.closest('.wfoot')!==null));await p.keyboard.press('Tab');await p.keyboard.press('Tab');assert.ok(await p.evaluate(()=>document.activeElement.closest('#bfch')!==null),'focus remains modal');
 await F(p,list.at(-1)).focus();await p.screenshot({path:`${out}/tab-${f.tech}-${f.inv?'inv':'direct'}-${f.second}-${f.split}-${f.kiss}-${z}.png`});
 await pressure(p,f);console.log('PASS sequence',f.tech,f.inv,f.second,f.split,f.kiss,z,list,visited);
}
async function manual(p,f){for(const name of fields(f)){await F(p,name).click();await F(p,name).fill(diameterValues[name]);await F(p,name).press('Tab')}await pressure(p,f)}
async function finish(p){await D(p).locator('.create11').click();await modal(p).waitFor({state:'detached'});await settle(p);return snapshot(p)}
async function scenario(b,f,z){const p=await open(b,file),q=await open(b,base);try{await select(p,f);await select(q,f);await keyboard(p,f,z);await manual(q,f);const a=await finish(p),c=await finish(q);assert.deepEqual(a,c);assert.equal(await realCopy(p),a.o2);assert.equal(await realCopy(q),c.o2);
 const g=p.locator('.bifb').last();await select(p,f,g);await keyboard(p,f,z);const after=await finish(p);assert.deepEqual(after,a);assert.equal(await realCopy(p),after.o2);console.log('PASS actual create/edit and copy byte parity',f.tech,f.inv)}finally{await p.close();await q.close()}}
async function hiddenDuringMotion(b){const p=await open(b,file);try{const f={k:'pm',side:'dv',tech:'cul',inv:false,second:true,split:true,kiss:true};await select(p,f);await D(p).locator('.bpre2-remove').click();await F(p,'bpb').focus();await p.keyboard.press('Tab');assert.equal(await active(p),'ki1');await D(p).locator('.kiss-remove').click();await F(p,'bpb').focus();await p.keyboard.press('Tab');assert.equal(await active(p),'k1');await F(p,'kk').click();await F(p,'bpb').focus();await p.keyboard.press('Tab');assert.equal(await active(p),'pb');await p.keyboard.press('Tab');assert.equal(await active(p),'create11');console.log('PASS immediate Tab after hiding second, intermediate and K skips all collapsing fields')}finally{await p.close()}}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 if(process.env.MOTION_ONLY){await hiddenDuringMotion(b);assert.deepEqual(errors,[]);return}
 await scenario(b,{k:'pm',side:'dv',tech:'T',inv:false,second:false,split:false,kiss:true},1);
 await scenario(b,{k:'pm',side:'dv',tech:'cul',inv:true,second:true,split:true,kiss:true},1.25);
 await scenario(b,{k:'ov',side:'vtk',tech:'prov',inv:false,second:true,split:false,kiss:false},1.5);
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
