const assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs');
const out=process.env.OUT||__dirname, file=path.resolve(process.env.KAG||path.resolve(__dirname,'../../../../../test-builds/KAG_v4.38_batch3_P1_fixed_templates_offline.html'));fs.mkdirSync(out,{recursive:true});
const errors=[],results=[];
async function open(b,z,target=file){const p=await b.newPage({viewport:{width:1600,height:1000}});p.setDefaultTimeout(7500);p.on('pageerror',e=>errors.push(String(e)));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(target).href);await p.evaluate(z=>{window._ETR=1; Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3; RESET(); delete $('#cl').dataset.t;defCol();document.documentElement.style.zoom=z;$('#stent').checked=true;upd()},z);return p}
async function seed(p,k,side,precede){await p.evaluate(({k,side,precede})=>{for(const q of [...new Set([k,side,...(k==='tr'?['pm','ov']:k==='pka'?['zbv','zmzhv']:[])])]){row(q).classList.remove('hid');$$('.v',row(q))[0].value='80';upd()}if(precede){const q=k==='tr'?'pm':k;addSt($('.srow[data-k='+q+']'),'2');const e=$$('.srow[data-k='+q+'] .ent').at(-1);$('.ez',e).value='2,0 × 12';upd()}},{k,side,precede})}
async function choose(p,k){await p.locator('.srow[data-k='+k+'] [data-addbf='+k+']').evaluate(e=>e.click());await p.locator('#bfch').waitFor()}
async function newRole(p,role,k,inv,side,loc='1',size=null,end='0'){
 const btn=p.locator('#bfch .woptions button').filter({hasText:'+ Новый стент'});if(await btn.count())await btn.click();
 const f=p.locator('#bfch .wform');if(await f.locator('[name=loc]').count()){const l=k==='tr'?'o':role==='side'&&!(inv&&['pm','ov'].includes(k))?'o':loc;const opt=await f.locator('[name=loc]').evaluate(e=>[...e.options].map(x=>x.value));await f.locator('[name=loc]').selectOption(opt.includes(l)?l:opt[0])}
 if(await f.locator('[name=end]').count())await f.locator('[name=end]').selectOption(end);
 await f.locator('[name=size]').fill(size||(role==='main'?'3028':'2519'));await f.locator('button[type=submit]').click();
}
const geom=svg=>svg.evaluate(el=>({axes:Object.fromEntries([...el.querySelectorAll('[data-artery-axis]')].map(e=>[e.dataset.arteryAxis,e.getAttribute('d')])),roles:Object.fromEntries([...el.querySelectorAll('.sm-active')].map(e=>[e.dataset.mesh,{path:e.querySelector('path[stroke-width="10.2"]').getAttribute('d'),ink:e.querySelector('path[stroke-width="10.2"]').getAttribute('stroke'),id:e.dataset.devices,number:+e.dataset.number}])),nums:Object.fromEntries([...el.querySelectorAll('.sm-number')].map(e=>[+e.dataset.number,{id:e.dataset.forDevice,ink:e.querySelector('circle').getAttribute('fill')} ])),dashes:[...el.querySelectorAll('.sm-shared-contour')].map(e=>[e.getAttribute('stroke-width'),e.getAttribute('stroke-dasharray'),e.getAttribute('d')])}));
const state=p=>p.evaluate(()=>({out:Array.from({length:6},(_,i)=>$('#o'+(i+1)).value),stats:STATC(),statF:STATF(),record:BIFREC().map(r=>[r.tech,...r.st.map(x=>[x.row,x.role,x.el.dataset.seq])]),checks:BIFCHK()}));
async function finish(p){const kiss=p.locator('#bfch [name=kk]');if(await kiss.count()&&!await kiss.isChecked())await kiss.check();for(const [k,v] of [['k1','3,0'],['k2','2,5'],['k1p','12'],['k2p','12']]){const e=p.locator('#bfch [name='+k+']');if(await e.isVisible())await e.fill(v)}await p.locator('#bfch .dil13 .create11').click();if(await p.locator('#bfch .wiz-edit-message').isVisible())await p.locator('#bfch .dil13 .create11').click();await p.waitForFunction(()=>!document.querySelector('#bfch'))}
async function clickRole(p,svg,role,id){
 await svg.scrollIntoViewIfNeeded();
 const pt=await svg.locator('.sm-active[data-mesh='+role+'] .sm-hit').evaluate(e=>{for(const frac of [.8,.65,.45,.25,.9,.15]){const q=e.getPointAtLength(e.getTotalLength()*frac),pt=new DOMPoint(q.x,q.y).matrixTransform(e.getScreenCTM());const hit=document.elementFromPoint(pt.x,pt.y);if(hit?.closest('[data-bfgo]')?.dataset.bfgo===e.closest('[data-bfgo]').dataset.bfgo)return [pt.x,pt.y]}return null});
 assert.ok(pt,'actual mesh hit unavailable '+role);await p.mouse.click(...pt);await p.waitForTimeout(70);
 assert.ok(await p.locator('.ent[data-seq="'+id+'"]').evaluate(e=>e.classList.contains('hl2')),'mesh click wrong implant '+role);
 await svg.scrollIntoViewIfNeeded();
 const badge=svg.locator('.sm-number[data-for-device="'+id+'"] circle');const bb=await badge.boundingBox();assert.ok(bb);await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(70);assert.ok(await p.locator('.ent[data-seq="'+id+'"]').evaluate(e=>e.classList.contains('hl2')),'badge click wrong implant '+role)
}

async function run(p,{k,side,inv=false,tech='T',z=1.2,precede=false,panel=false,loc='1',variant='std',size=null,end='0',visible=null,baseline=false}){
 const tag=[k,side,tech,inv?'inv':'normal',z,variant].join('-');
 await p.evaluate(z=>{RESET();delete $('#cl').dataset.t;defCol();document.documentElement.style.zoom=z;$('#stent').checked=true;upd()},z);
 await seed(p,k,side,precede);
 if(k==='ov'&&side==='vtk3')await p.evaluate(visible=>{for(const q of ['vtk','vtk2','vtk3']){row(q).classList.toggle('hid',visible? !visible.includes(q):q!=='vtk3');if(!row(q).classList.contains('hid'))$$('.v',row(q))[0].value='80'}upd()},visible);
 await choose(p,k);
 if(await p.locator('#bfch [data-bfch-s='+side+']').count())await p.locator('#bfch [data-bfch-s='+side+']').click();
 await p.locator('#bfch [data-bfch-i="'+(inv?1:0)+'"]').click();
 const selector=p.locator('#bfch [data-bfch-t='+tech+'] svg');const select=await geom(selector);
 const avail=await p.locator('#bfch [data-bfch-t]').evaluateAll(x=>x.map(e=>e.dataset.bfchT));
 if(k==='pm'||k==='ov'){assert.equal(avail.length,inv?6:8);if(inv)assert(!avail.includes('crush')&&!avail.includes('dk'))}
 if(panel)await selector.screenshot({animations:"disabled",path:out+'/'+tag+'-selector.png'});
 await p.locator('#bfch [data-bfch-t='+tech+']').click();
 await newRole(p,'main',k,inv,side,loc,size,end);
 if(tech!=='prov')await newRole(p,'side',k,inv,side,loc,null,end);
 const draftSvg=p.locator('.wmap svg'),draft=await geom(draftSvg);
 if(panel)await draftSvg.screenshot({animations:"disabled",path:out+'/'+tag+'-wizard.png'});
 await finish(p);const card=p.locator('.bifb[data-src='+k+']').last(),svg=card.locator('.mini11 svg'),saved=await geom(svg),data=await state(p);
 const marker=await svg.locator('[data-tech-mark=tap]').count();
 if(!baseline){
  assert.deepEqual(draft.axes,saved.axes,tag+' axis parity');
  assert.deepEqual(Object.values(draft.roles).map(x=>[x.path,x.number,x.ink]),Object.values(saved.roles).map(x=>[x.path,x.number,x.ink]),tag+' draft saved parity');
  if(['pm','ov'].includes(k)&&(!visible||visible.length===1)){
   assert.equal(saved.axes[k],'M8 43L182 43');assert.equal(saved.axes[side],'M80 43L118 19L182 19');
  }
  if(['T','rT'].includes(tech))assert.equal(marker,1,tag+' TAP marker');
  if(tech==='cul')assert(saved.dashes.length===1&&saved.dashes[0][0]==='2.25'&&saved.dashes[0][1]==='3 2');
  if(tech==='rT'&&precede)assert(saved.roles.side.number<saved.roles.main.number&&saved.roles.side.number>=2);
  assert.deepEqual(data.checks,[]);
 }
 if(panel)await svg.screenshot({animations:"disabled",path:out+'/'+tag+'-saved.png'});
 await card.locator('.bf-edit').click();const editSvg=p.locator('#bfch [data-bfch-t='+tech+'] svg'),edit=await geom(editSvg);
 if(!baseline){assert.deepEqual(saved.axes,edit.axes);assert.deepEqual(Object.values(saved.roles).map(x=>[x.path,x.number,x.ink]),Object.values(edit.roles).map(x=>[x.path,x.number,x.ink]));}
 if(panel)await editSvg.screenshot({animations:"disabled",path:out+'/'+tag+'-edit.png'});
 await p.keyboard.press('Escape');
 assert.deepEqual(await state(p),data);
 const copied=await p.evaluate(async()=>{let copied='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{copied=t}}});document.querySelector('[data-c="o2"]').click();await Promise.resolve();return copied});assert.equal(copied,data.out[1]);
 const result={tag,avail,select,draft,saved,edit,marker,data,copied};fs.appendFileSync(out+'/matched.jsonl',JSON.stringify(result)+'\n');console.log('PASS',tag,marker);return result;
}

(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});try{
 const p=await open(b,1.2);
 await p.evaluate(()=>{for(const k of ['ov','vtk']){row(k).classList.remove('hid');$$('.v',row(k))[0].value='80';upd()}$$('.v',row('ov'))[1].value='80';upd();addSt($('.srow[data-k=ov]'),'o');const e=$$('.srow[data-k=ov] .ent').at(-1);$('.ez',e).value='3,5 × 18';upd()});
 const ordinary=p.locator('.srow[data-k=ov] .ent').first(),id=await ordinary.getAttribute('data-seq');
 await choose(p,'ov');await p.locator('#bfch [data-bfch-i="0"]').click();await p.locator('#bfch [data-bfch-t=cul]').click();
 await newRole(p,'main','ov',false,'vtk','1','3028','0');await newRole(p,'side','ov',false,'vtk','0','2519','0');await finish(p);
 const card=p.locator('.srow[data-k=ov] .ent[data-seq="'+id+'"]'),group=p.locator('.bifb[data-src=ov]');
 const mini=card.locator('.stent-mini svg');await mini.waitFor();
 const ghost=await mini.locator('.sm-ghost').evaluateAll(gs=>gs.map(g=>({id:g.dataset.devices,ink:g.querySelector('path[stroke-width="10.2"]').getAttribute('stroke'),route:g.querySelector('path[stroke-width="10.2"]').getAttribute('d')})));
 const real=await p.evaluate(id=>({standalone:$('.ent[data-seq="'+id+'"]').classList.contains('inbif')===false,firstNumber:$('.enum',$('.ent[data-seq="'+id+'"]')).textContent,records:BIFREC().map(r=>[r.tech,...r.st.map(x=>[x.role,x.row,x.el.dataset.seq,$('.ov',x.el)?.checked,$$('.es',x.el).map(e=>e.checked)])]),text:$('#o2').value,checks:BIFCHK()}),id);
 assert(real.standalone);assert.equal(real.records[0][0],'cul');assert.equal(real.records[0].length,3);assert.equal(real.firstNumber,'1');assert.equal(ghost.length,2);assert(ghost.every(g=>g.ink==='#7896ad'));
 await card.screenshot({animations:'disabled',path:out+'/OV-first-ostial-standalone-Culotte-context-120.png'});
 await group.screenshot({animations:'disabled',path:out+'/OV-VTK-Culotte-group-120.png'});
 fs.writeFileSync(out+'/OV-first-ostial-context.json',JSON.stringify({real,ghost},null,2));console.log('PASS actual OV first standalone ostial + OV/VTK Culotte neutral context',JSON.stringify({ghost,records:real.records,first:real.firstNumber,checks:real.checks}));
 await p.close();assert.deepEqual(errors,[]);
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
