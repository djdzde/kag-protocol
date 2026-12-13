// usage: node run2.js scenarios.json out.json [from] [to]
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{let list=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const from=+process.argv[4]||0,to=+process.argv[5]||list.length;list=list.slice(from,to);
const b=await chromium.launch();let p=await b.newPage({viewport:{width:1366,height:900}});
const open=async()=>{await p.goto('file:///mnt/user-data/outputs/kag2.html');await p.waitForTimeout(1000);
 await p.evaluate(()=>{window.__init=1;window._ETR=1;Date.prototype.getHours=function(){return 12};Date.prototype.getDay=function(){return 3}})};
await open();
const res=[];const t0=Date.now();
const evalOne=(sc)=>p.evaluate(async(sc)=>{
  const W=ms=>new Promise(r=>setTimeout(r,ms)),H=ETR.H,$o=id=>document.getElementById(id);
  const e0=window.ERRN||0,pe=[];const h=e=>pe.push(String(e.message||e).slice(0,200));window.addEventListener('error',h);
  const CL=document.getElementById('cl');
  for(const k of Object.keys(LS))delete LS[k];ANSET({});RESET();if(CL){delete CL.dataset.t;if(typeof defCol=='function')defCol()}await W(30);
  const r={name:sc.name,err:'',out:null,dom:null};
  try{
    for(const st of sc.steps){H[st[0]](...st.slice(1));await W(15)}
    if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();await W(120);upd();await W(60);
    const out={};['o1','o3','o2','o4','o5','o6'].forEach(k=>out[k]=$o(k).value);const m=$o('miss');out.miss=m&&!m.hidden?m.textContent:'';r.out=out;
    // состояние страницы
    const q=s=>[...document.querySelectorAll(s)];
    r.dom={
      stents:q('.srow:not(.hid) .ent').map(e=>({k:e.closest('.srow').dataset.k,bap:e.classList.contains('bap'),bf:!!e.querySelector('.ebf')?.checked,auto:e.dataset.bfauto||'',size:e.querySelector('.ez')?.value||'',en:e.querySelector('.en')?.value||'',bfx:e.dataset.bfx||''})),
      broken:q('.srow:not(.hid) .bent').length,
      bifs:q('.bifb').map(b=>({src:b.dataset.src,bm:b.querySelector('.bm')?.value,bs2:b.querySelector('.bs2')?.value,bt:b.querySelector('.bt')?.value,prv:!!b.querySelector('.bprv')?.checked})),
      events:(window.EVL||[]).map(x=>x.t),
      vis:q('#arts>.row:not(.hid)').map(x=>x.dataset.k)
    };
  }catch(e){r.err=String(e.message||e).slice(0,300)+' @ '+String((e.stack||'').split('\n')[1]||'').trim().slice(0,150)}
  window.removeEventListener('error',h);
  r.hidden=(window.ERRN||0)-e0;r.hiddenMsgs=(window.ERRS||[]).slice(-Math.min(3,r.hidden)).map(x=>String(x&&x.message||x).slice(0,160));r.pageErr=pe;
  return r},sc);
for(let i=0;i<list.length;i++){const sc=list[i];let r;
 try{r=await evalOne(sc)}catch(e){r={name:sc.name,err:'ПАДЕНИЕ ВКЛАДКИ: '+String(e.message).slice(0,200),out:null};try{await p.close()}catch(_){};p=await b.newPage({viewport:{width:1366,height:900}});await open()}
 if(r.err&&!/ПАДЕНИЕ/.test(r.err))r.err=(/нет элемента|not found|Cannot read properties of null/.test(r.err)?'':'КРАШ: ')+r.err;
 r.fam=sc.fam;r.steps=sc.steps;res.push(r);
 if((i+1)%100==0)console.error('…',i+1,'/',list.length,Math.round((Date.now()-t0)/1000)+'с');
}
fs.writeFileSync(process.argv[3],JSON.stringify(res));
const crash=res.filter(r=>/КРАШ|ПАДЕНИЕ/.test(r.err||'')).length,stepErr=res.filter(r=>r.err&&!/КРАШ|ПАДЕНИЕ/.test(r.err)).length,hid=res.filter(r=>r.hidden>0).length;
console.log('сценариев',res.length,'| крашей',crash,'| ошибок шага',stepErr,'| скрытых ошибок',hid,'| сек',Math.round((Date.now()-t0)/1000));
await b.close()})();
