const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),fs=require('fs');
const out=process.env.REPORT||'/tmp/stent-same-third';fs.mkdirSync(out,{recursive:true});
const card=(p,i=0)=>p.locator('.srow[data-k=pm] .ent').nth(i);
const tick=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const read=async p=>p.evaluate(()=>({text:['o1','o2','o3','o4','o5','o6'].map(id=>$('#'+id).value),stat:[STATC(STCOUNT().length+STPAP().length),STATF()]}));
const inspect=c=>c.evaluate(e=>{
 const el=e.querySelector('.stent-mini'),svg=el.shadowRoot.querySelector('svg'),r=el.getBoundingClientRect(),h=e.querySelector('.eh'),hr=h.getBoundingClientRect();
 const blockers=[...h.querySelectorAll('.enum,.ea,.el_,.es_,.seg3,label,button,select,input:not([type=hidden])'),...e.querySelectorAll(':scope>.dxin')].flatMap(b=>{const x=b.getBoundingClientRect(),s=getComputedStyle(b);return x.width>1&&x.height>1&&s.visibility!=='hidden'&&s.display!=='none'&&r.left<x.right-1&&r.right>x.left+1&&r.top<x.bottom-1&&r.bottom>x.top+1?[b.className]:[]});
 const badge=svg.querySelector('.sm-count'),vb=svg.viewBox.baseVal,bb=badge?.getBBox();
 return{visible:getComputedStyle(el).visibility,blockers,within:r.top>=hr.top-1&&r.bottom<=hr.bottom+1&&r.left>=hr.left-1&&r.right<=hr.right+1,dims:[e.offsetWidth,e.offsetHeight,h.offsetHeight],badge:badge?.textContent?.match(/×\d+/)?.[0]||'',badgeInside:!bb||bb.y>=vb.y-.1&&bb.y+bb.height<=vb.y+vb.height+.1,active:[...svg.querySelectorAll('.sm-active rect')].map(a=>[a.getAttribute('x'),a.getAttribute('width')]),ghost:svg.querySelectorAll('.sm-ghost').length,dash:svg.querySelectorAll('.sm-overlap').length,kind:el.dataset.kind};
});
const setup=async(p,count=2)=>{await p.evaluate(n=>{window._ETR=1;RESET();$('#stent').checked=true;const r=row('pm');$$('.v',r).forEach(f=>f.value='80');upd();const sr=$('.srow[data-k=pm]');for(let i=0;i<n;i++){addSt(sr,'1');upd()}const es=$$('.ent',sr);es.forEach((e,i)=>{$$('.es',e).forEach((f,j)=>f.checked=j===1);$('.ov',e).checked=i>0;e.dataset.m='1'});upd()},count);for(let i=0;i<count;i++){await card(p,i).locator(".ez").fill(["3018","2522","3028"][i]);await card(p,i).locator(".ez").blur()}await tick(p)};
(async()=>{const b=await chromium.launch();try{
 const ps=[];for(const f of [process.env.KAG,process.env.KAG_BASE]){const p=await b.newPage({viewport:{width:1280,height:720}}),err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(f).href);ps.push({p,err})}
 const [n,o]=ps.map(x=>x.p),both=async f=>{for(const {p} of ps){await f(p);await tick(p)}};
 const verify=async(label,expected,{ghost,dash,ncards=2}={})=>{
  const ns=[],os=[];for(let i=0;i<ncards;i++){ns.push(await inspect(card(n,i)));os.push(await inspect(card(o,i)))}
  for(let i=0;i<ncards;i++){const x=ns[i];assert.equal(x.visible,'visible',JSON.stringify({label,i,x}));assert.deepEqual(x.blockers,[]);assert(x.within&&x.badgeInside,JSON.stringify(x));assert.equal(x.badge,expected[i]||'',JSON.stringify({label,i,x}));assert.deepEqual(x.dims,os[i].dims);if(ghost!=null)assert.equal(x.ghost,ghost);if(dash!=null)assert.equal(x.dash,dash)}
  assert.deepEqual(await read(n),await read(o),label+' text/STAT changed');console.log('PASS',label,ns.map(x=>({badge:x.badge,ghost:x.ghost,dash:x.dash,dims:x.dims})));return ns
 };
 await both(setup);let es=await verify('exact Astra same-third', ['×2','×2'],{ghost:0,dash:0});assert.deepEqual(es[0].active,es[1].active);
 await card(n,0).screenshot({path:out+'/first-100.png'});await card(n,1).screenshot({path:out+'/second-100.png'});
 for(let i=0;i<3;i++)await both(p=>p.locator('#zmp').click());await verify('app zoom 130',['×2','×2'],{ghost:0,dash:0});await card(n,0).screenshot({path:out+'/first-130.png'});
 for(let i=0;i<2;i++)await both(p=>p.locator('#zmp').click());await verify('app zoom 150',['×2','×2'],{ghost:0,dash:0});await card(n,1).screenshot({path:out+'/second-150.png'});
 await both(p=>p.locator('#zmr').click());
 await both(p=>card(p,1).locator('label:has(>.ov)').click());await verify('overlap off',['',''],{ghost:0,dash:0});
 await both(p=>p.locator('#undo').click());await verify('undo overlap',['×2','×2']);
 await both(p=>card(p,1).locator('label:has(>.es)').nth(2).click());await both(p=>card(p,1).locator('label:has(>.es)').nth(1).click());await verify('different thirds',['',''],{ghost:1,dash:1});
 await both(setup);await both(async p=>{await card(p,1).locator('.ez').fill('');await card(p,1).locator('.ez').blur()});await verify('empty size not counted',['','']);
 const verifyCount=async (label,nst)=>{for(const {p} of ps){const row=await p.evaluate(()=>({n:STCOUNT().length,tag:STATF().find(t=>t.startsWith('стентов: '))}));assert.deepEqual(row,{n:nst,tag:'стентов: '+nst},label)}};
 if(process.env.CHECK_PARTIAL!=='0'){
  for(const size of ['2,5','2,5 ×','× 22','0 × 22','2,5 × 0']){
   await both(p=>card(p,1).locator('.ez').fill(size));
   await verify('partial while typing '+size,['','']);await verifyCount(size,1);
   await both(p=>card(p,1).locator('.ez').blur());
   await verify('partial after blur '+size,['','']);await verifyCount(size,1);
  }
  await both(p=>card(p,1).locator('.ez').fill('2,5 × 22'));
  await verify('complete while typing',['×2','×2'],{ghost:0,dash:0});await verifyCount('complete',2);
  await both(p=>card(p,1).locator('.ez').blur());await verify('complete after blur',['×2','×2'],{ghost:0,dash:0});
  await verifyCount('complete after blur',2);
  await both(p=>card(p,0).locator('.ez').fill('3,0'));
  await verify('first stent partial',['','']);await verifyCount('first partial',1);
  await both(p=>card(p,0).locator('.ez').fill('3018'));await both(p=>card(p,0).locator('.ez').blur());
  await verify('compact size restored',['×2','×2'],{ghost:0,dash:0});await verifyCount('compact restored',2);
 }
 await both(p=>setup(p,3));await verify('three connected same third',['×3','×3','×3'],{ncards:3,ghost:0,dash:0});
 await both(p=>card(p,2).locator('label:has(>.ov)').click());await verify('third unrelated',['×2','×2',''],{ncards:3,ghost:0,dash:0});
 await both(setup);
 await both(async p=>{const seq=await card(p,1).getAttribute('data-seq');const pill=p.locator('#stline .mb[data-seq="'+seq+'"]');await pill.hover();await pill.locator('button[data-mv="-1"]').click()});
 const a=await inspect(card(n,0)),d=await inspect(card(n,1));assert.equal(a.badge,d.badge);assert.deepEqual(await read(n),await read(o));console.log('PASS reorder parity',a.badge,d.badge);
 await both(p=>p.locator('#undo').click());await verify('undo ribbon reordering',['×2','×2'],{ghost:0,dash:0});
 for(const {p,err} of ps){assert.deepEqual(err,[]);await p.close()}
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
