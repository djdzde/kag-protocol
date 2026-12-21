const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),fs=require('fs');
const out=process.env.REPORT||'/tmp/stent-mini-report';fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();try{const p=await b.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(process.env.KAG).href);
 await p.evaluate(()=>{window._ETR=1;RESET();$('#stent').checked=true;const r=row('pm');$$('.v',r)[1].value='75';upd();addSt($('.srow[data-k=pm]'),'1');upd();$('.ez',$('.srow[data-k=pm] .ent')).value='3018';upd()});
 const card=p.locator('.srow[data-k=pm] .ent');const tick=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const verify=async z=>{await tick();const v=await card.evaluate(e=>{
  const m=e.querySelector('.stent-mini'),h=e.querySelector('.eh'),r=m.getBoundingClientRect(),hr=h.getBoundingClientRect(),ratio=e.getBoundingClientRect().width/e.offsetWidth;
  const blockers=[...h.querySelectorAll('.enum,.ea,.el_,.es_,.seg3,label,button,select,input:not([type=hidden])'),...e.querySelectorAll(':scope>.dxin')].flatMap(b=>{const x=b.getBoundingClientRect(),s=getComputedStyle(b);return x.width>1&&x.height>1&&s.visibility!=='hidden'&&s.display!=='none'&&r.left<x.right-1&&r.right>x.left+1&&r.top<x.bottom-1&&r.bottom>x.top+1?[b.className]:[]});
  return{z:window.ZM,actualZoom:ratio,visible:getComputedStyle(m).visibility,logicalWidth:m.offsetWidth,r:[r.left,r.top,r.right,r.bottom],h:[hr.left,hr.top,hr.right,hr.bottom],blockers,kind:m.dataset.kind}
 });assert.equal(v.z,z);assert.equal(v.visible,'visible',JSON.stringify(v));assert(v.logicalWidth<=164);assert.deepEqual(v.blockers,[]);assert(v.r[0]>=v.h[0]-1&&v.r[1]>=v.h[1]-1&&v.r[2]<=v.h[2]+1&&v.r[3]<=v.h[3]+1,JSON.stringify(v));console.log('PASS actual zoom button',v);await card.screenshot({path:out+'/app-zoom-'+z+'.png'});return v};
 await verify(1);
 for(let i=0;i<3;i++)await p.locator('#zmp').click();await verify(1.3);
 for(let i=0;i<2;i++)await p.locator('#zmp').click();await verify(1.5);
 await p.locator('#zmr').click();await verify(1);
 assert.deepEqual(errors,[]);await p.close();
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
