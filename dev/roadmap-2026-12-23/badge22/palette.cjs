const assert=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('fs'),path=require('path');
const {badges}=require('./collision.cjs');
const {open,group,errors,realCopy}=require('../batch4a/qa.cjs');
const file=path.resolve(__dirname,'../../../test-builds/KAG_v4.38_badge22_offline.html'),out=process.env.QA_OUT||'/tmp/visual22-palette';fs.mkdirSync(out,{recursive:true});
const snap=p=>p.evaluate(()=>$$('.bifb').map(b=>({id:b.dataset.seq,palette:b.dataset.rolePalette,colors:$$('.mini11 .sm-active',b).map(g=>[g.dataset.mesh,g.querySelector('path[stroke-width="10.2"]').getAttribute('stroke')]).sort(),members:(b.dataset.mem||"").split(",").map(id=>{const e=$('.ent[data-seq="'+id+'"]'),s=e?.querySelector('.stent-mini')?.shadowRoot?.querySelector('.sm-active path[stroke-width="10.2"]');return{id,role:e?.dataset.focusRole,palette:e?.dataset.focusPalette,ink:s?.getAttribute('stroke'),badge:getComputedStyle($('.enum',e)).backgroundColor}})})));
(async()=>{let b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 let p=await open(b,file);let c1=await group(p,{k:'pm',side:'dv',tech:'cul'}),c2=await group(p,{k:'ov',side:'vtk',tech:'T'});await p.waitForTimeout(350);
 await badges(p,'two-groups',out);const first=await snap(p);assert.equal(first.length,2);
 for(const [i,g] of first.entries()){assert.equal(g.palette,String(i));assert.deepEqual(g.colors,i?[['main','#3979ad'],['side','#854000']]:[['main','#145a98'],['side','#a64b00']]);for(const x of g.members){assert.equal(x.palette,String(i));assert.equal(x.ink,(i?{main:'#3979ad',side:'#854000'}:{main:'#145a98',side:'#a64b00'})[x.role])}}
 await p.evaluate(()=>{document.documentElement.style.zoom='1.25';fit();SEGPAINT()});await p.waitForTimeout(250);
 for(const [i,c] of [c1,c2].entries()){await c.evaluate(e=>e.scrollIntoView({block:'center'}));await c.screenshot({path:out+'/group-'+(i+1)+'.png'});for(const [j,id] of first[i].members.entries()){let e=p.locator('.ent[data-seq="'+id.id+'"]');await e.evaluate(e=>e.scrollIntoView({block:'center'}));await e.screenshot({path:out+'/group-'+(i+1)+'-implant-'+j+'.png'})}}
 await c2.locator('.bf-edit').click();await p.locator('#bfch [data-bfch-t=T]').click();for(let i=0;i<2;i++){let choice=p.locator('#bfch .wiz-stent-line.selected11').first();assert.match(await choice.evaluate(x=>getComputedStyle(x).color),i?/133, 64, 0/:/57, 121, 173/);await p.locator('#bfch .card').screenshot({path:out+'/second-wizard-'+i+'.png'});await choice.click();await p.locator('#bfch .wform button[type=submit]').click();let confirm=p.locator('#bfch .wiz-side-confirm .create11');if(await confirm.isVisible())await confirm.click()}await p.keyboard.press('Escape');
 assert.deepEqual(await snap(p),first);
 // Ordinary implant creation, then Undo: group identity/palette independent of ordinary order.
 await p.evaluate(()=>{row('pka').classList.remove('hid');$$('.v',row('pka'))[1].value='75';let s=$('.srow[data-k=pka]');addSt(s,'1');$('.ez',$$('.ent',s).at(-1)).value='3,0 × 18';upd()});await p.waitForTimeout(250);assert.deepEqual(await snap(p),first);
 await p.locator('#undo').click();await p.waitForTimeout(250);assert.deepEqual(await snap(p),first);
 await c2.locator('.bxd').click();await p.waitForTimeout(250);assert.equal(await p.locator('.bifb').count(),1);await p.locator('#undo').click();await p.waitForTimeout(250);assert.deepEqual(await snap(p),first);assert.equal(await realCopy(p),await p.evaluate(()=>$('#o2').value));assert.deepEqual(errors,[]);
 fs.writeFileSync(out+'/palette.json',JSON.stringify(first,null,2));console.log('PASS two independent groups, group role palette, selected edit, ordinary update/Undo, clipboard');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
