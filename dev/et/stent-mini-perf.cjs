const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),fs=require('fs');
const out=process.env.REPORT||'/tmp/stent-mini-report';fs.mkdirSync(out,{recursive:true});
const files=[['old',process.env.KAG_OLD],['control',process.env.KAG_BASE],['new',process.env.KAG]].filter(x=>x[1]);
const pause=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const stats=a=>{const b=a.slice().sort((x,y)=>x-y),q=f=>+b[Math.floor((b.length-1)*f)].toFixed(2);return{median:q(.5),p95:q(.95),n:b.length}};
(async()=>{const b=await chromium.launch();try{const results=[],pages=[];for(const [kind,file] of files){
 const p=await b.newPage({viewport:{width:1366,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(file).href);
 await p.evaluate(()=>{window._ETR=1;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $('#cl').dataset.t;defCol();$('#stent').checked=true;confirmGraftTargets(new Set(['ov']));upd();
 for(const [k,locs] of [['pm',[0,1,2]],['ov',[0,1]],['pka',[0,2]],['dv',[0]],['vtk',[0]],['g_ov',[1]]]){
   const r=row(k),s=$('.srow[data-k='+k+']');for(const i of locs){$$('.v',r)[i].value='80';upd();addSt(s,String(i));const e=$$('.ent',s).at(-1);e.dataset.m='1';$('.ez',e).value='3018';upd()}
 }
 const pm=$('.srow[data-k=pm]');addBif('pm');upd();const bf=$('.bifb[data-src=pm]');$('.kk',bf).checked=true;$('.k1',bf).value='3,0';$('.k2',bf).value='2,5';$('.k1p',bf).value='12';$('.k2p',bf).value='12';upd();
 // Keep one bifurcation-linked stent and the other nine real cards.
 for(const e of $$('.ent',pm).slice(1)){$('.ebf',e).checked=false;delete e.dataset.bfx}upd();
 });await pause(p);
 const initial=await p.evaluate(()=>({stents:SEM.st.filter(x=>!x.bap).length,svg:[...document.querySelectorAll('.stent-mini')].length,text:['o1','o2','o3','o4','o5','o6'].map(id=>$('#'+id).value),stat:[STATC(SEM.st.filter(x=>!x.bap).length),STATF()]}));assert.equal(initial.stents,10,JSON.stringify(initial.stents));
 await p.evaluate(()=>{
  const svgMap=()=>new Map([...document.querySelectorAll('.ent>.stent-mini')].map(e=>[e.closest('.ent').dataset.seq,e.shadowRoot?.querySelector('svg')||e.querySelector('svg')]));
  const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const rowField=$$('.v',row('pka'))[0],dv=$('.srow[data-k=dv] .ent'),thirds=$$('.es',dv);
  window.__miniBench=async(mode,i)=>{
    const pre=svgMap(),t0=performance.now();
    if(mode==='clinical'){rowField.value=i%2?'79':'81';upd(1)}
    else{thirds.forEach((f,j)=>f.checked=j===(i%2?0:1));dv.dataset.m='1';upd(1)}
    const t1=performance.now();await frame();const t2=performance.now(),post=svgMap();
    return {sync:t1-t0,frame:t2-t0,cache:[[...pre].filter(([k,node])=>post.get(k)===node).length,pre.size,post.size]}
  };
 });pages.push({p,kind,file,errors,initial,clinical:[],segments:[],cf:[],sf:[],unchanged:[],changed:[]})
 }
 // Rotate the order in each round so all builds experience the same external
 // CPU load in adjacent measurements. Each measured iteration changes the value.
 for(const mode of ['clinical','segment'])for(let i=0;i<29;i++){
  const order=pages.slice(i%pages.length).concat(pages.slice(0,i%pages.length));
  for(const entry of order){
   const q=await entry.p.evaluate(([mode,i])=>window.__miniBench(mode,i),[mode,i]);if(i<5)continue;
   (mode==='clinical'?entry.clinical:entry.segments).push(q.sync);
   (mode==='clinical'?entry.cf:entry.sf).push(q.frame);
   (mode==='clinical'?entry.unchanged:entry.changed).push(q.cache)
  }
 }
 for(const entry of pages){const {p,kind,file,errors,initial}=entry;
  const result={...entry,initial:initial.svg,text:await p.evaluate(()=>['o1','o2','o3','o4','o5','o6'].map(id=>$('#'+id).value)),stat:await p.evaluate(()=>[STATC(SEM.st.filter(x=>!x.bap).length),STATF()])};
 if(kind==='new'){
  assert.equal(result.initial,9,'expected nine ordinary diagrams');
  assert(result.unchanged.every(([n,b,a])=>n===b&&b===a),'unrelated clinical edits rebuilt SVG');
  assert(result.changed.every(([n,b,a])=>b===a&&n===b-1),'changing a separate stent must redraw only its own SVG: '+JSON.stringify(result.changed));
 }
 assert.deepEqual(errors,[]);results.push({kind,file,initial:initial.text,final:result.text,statInitial:initial.stat,statFinal:result.stat,clinical:stats(result.clinical),segment:stats(result.segments),clinicalFrame:stats(result.cf),segmentFrame:stats(result.sf),cache:{initial:result.initial,unrelated:result.unchanged,oneChanged:result.changed}});
 console.log(kind,JSON.stringify({...results.at(-1),initial:undefined,final:undefined,cache:{initial:result.initial,unrelated:result.unchanged[0],oneChanged:result.changed[0]}}));await p.close();
 }const old=results.find(x=>x.kind==='control'),n=results.find(x=>x.kind==='new');if(old&&n){assert.deepEqual(old.initial,n.initial,'initial clinical text mismatch');assert.deepEqual(old.final,n.final,'final clinical text mismatch');assert.deepEqual(old.statInitial,n.statInitial,'initial stat mismatch');assert.deepEqual(old.statFinal,n.statFinal,'final stat mismatch');console.log('STATC/STATF exact match')}fs.writeFileSync(out+'/performance.json',JSON.stringify(results,null,2));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
