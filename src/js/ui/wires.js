/* 4.25: переключатель «проводник» 1-2-3 показывает правду.
   В паузе ввода (0,2 с после последнего обновления) текст протокола собирается для каждого варианта
   (genT по той же модели, без записи на страницу; on("w2"/"w3") подменяется через WOVR).
   Выделяется вариант, который на самом деле в тексте; варианты с тем же текстом — бледные, щелчок по ним не действует.
   Страница не пересобирается: если выделение меняется, текст не меняется по построению. */
let WIRET=0,WIREG=0;
/* в паузе — по частям: модель, затем каждый вариант отдельной задачей, чтобы ввод мог вклиниться; новое обновление отменяет сравнение */
function WIRESCHED(){clearTimeout(WIRET);const g=++WIREG;if(window._ETR||document.querySelector('.draft14')&&on('stent'))return;WIRET=setTimeout(()=>WIREA(g),200)}
function WIREA(g){const w=$("#wrw");if(g!==WIREG)return;if(!w||w.hidden){WIRECMP();return}
 if(w.dataset.choice==="0"){WIRECMP();return}
 const tri=!$("#wireTriple").hidden,ns=tri?[1,2,3]:[1,2],cur=on("w3")?3:on("w2")?2:1,order=ns.filter(x=>x!==cur).concat(cur),T={},SL=window.WIRESL=[];let M=null,els=null;
 const idle=f=>(window.requestIdleCallback?requestIdleCallback(f,{timeout:500}):setTimeout(f,0));
 const step=i=>idle(()=>{if(g!==WIREG)return;const t0=performance.now();try{
  if(i<0){window.MDLON=1;prepareModelRows();MEL=modelElementMap;M=MODEL();els=MEL;MEL=null;window.MDLON=0}
  else{const n=order[i],sG=Object.assign({},GEN),sS=window.SEM;window.WOVR=n;const FX=[];window.GFX=FX;GM=M;GMV=MVIEW(M,els);
   try{genT(FX,M);T[n]=GEN.o2||""}finally{if(SEM)SEM.byRow=null;GM=null;GMV=null;window.GFX=null;window.WOVR=0;
    if(n!==cur){for(const k in GEN)delete GEN[k];Object.assign(GEN,sG);window.SEM=sS;SEM=sS}}}
 }catch(e){ERR(e);window.WOVR=0;window.MDLON=0;MEL=null;return}finally{SL.push(performance.now()-t0)}
  if(i+1<order.length)step(i+1);else WIREAPPLY(T,cur,ns)});
 step(-1)}
function WIREDRY(){const T={};const w=$("#wrw");if(!w||w.hidden)return null;const tri=!$("#wireTriple").hidden,ns=tri?[1,2,3]:[1,2];
 const sG=Object.assign({},GEN),sS=window.SEM,cur=on("w3")?3:on("w2")?2:1;
 if(w.dataset.choice==="0"){for(const n of ns)T[n]=GEN.o2||"";return{T,cur,ns}}
 try{window.MDLON=1;prepareModelRows();MEL=modelElementMap;const M=MODEL(),els=MEL;MEL=null;window.MDLON=0;
  for(const n of ns.filter(x=>x!==cur).concat(cur)){window.WOVR=n;const FX=[];window.GFX=FX;GM=M;GMV=MVIEW(M,els);try{genT(FX,M);T[n]=GEN.o2||""}finally{if(SEM)SEM.byRow=null;GM=null;GMV=null;window.GFX=null}}}
 finally{window.WOVR=0;MEL=null;window.MDLON=0;for(const k in GEN)delete GEN[k];Object.assign(GEN,sG);window.SEM=sS;SEM=sS}
 return{T,cur,ns}}
function WIRECMP(){const r=WIREDRY();if(!r){WIREAPPLY(null);return null}return WIREAPPLY(r.T,r.cur,r.ns)}
function WIREAPPLY(T,cur,ns){const w=$("#wrw"),tri=$("#wireTriple"),sp=w?$$(".wrg>span",w):[],bt=tri?$$("button",tri):[];
 const clr=()=>{sp.concat(bt).forEach(x=>{x.classList.remove("wpale");if(x.dataset.wt){x.title=x.dataset.wt;delete x.dataset.wt}});if(w){delete w.dataset.pale;delete w.dataset.fixed}};
 if(!T){clr();return null}
 const minimum=Number(w?.dataset.minimum)||1;
 const eq=ns.filter(n=>T[n]===T[cur]&&n>=minimum);let show=Math.max(cur,minimum),pale=ns.filter(n=>n<minimum);
 if(eq.length>1){const real=/третий проводник/i.test(T[cur])?3:/второй проводник/i.test(T[cur])?2:1;show=minimum>1?Math.min(...eq):eq.includes(real)?real:Math.max(...eq);pale=pale.concat(eq.filter(n=>n!==show))}
 clr();
 if(show!==cur){$("#w2").checked=show>=2;$("#w3").checked=show===3;
  const n=show;if(tri&&!tri.hidden)bt.forEach(b=>{const p=String(+b.dataset.wire===n);if(b.getAttribute("aria-pressed")!==p)b.setAttribute("aria-pressed",p)})}
 const tip=n=>"не меняет текст: проводников и так "+show;
 pale.forEach(n=>{const el=tri&&!tri.hidden?bt.find(b=>+b.dataset.wire===n):sp[n-1];if(el){el.classList.add("wpale");el.dataset.wt=el.title||"";el.title=tip(n)}});
 if(w){
  w.dataset.pale=pale.join(",");
  const fixed=ns.every(n=>n===show||pale.includes(n));
  w.toggleAttribute("data-fixed",fixed);
  $("#w2").disabled=fixed||minimum>=2;
  $(".wrg",w).setAttribute("aria-disabled",String($("#w2").disabled));
  bt.forEach(b=>b.disabled=fixed||pale.includes(+b.dataset.wire));
 }
 return{show,pale,cur,diff:ns.filter(n=>T[n]!==T[show])}}
/* щелчок по бледному варианту не действует — показать почему */
document.addEventListener("mousedown",e=>{const t=e.target,w=$("#wrw");if(!w||!w.dataset.pale||!t.closest)return;const pale=w.dataset.pale.split(",").filter(Boolean).map(Number);if(!pale.length)return;
 const b=t.closest("#wireTriple button"),lab=t.closest("#wrw .wrg");let n=0;if(b)n=+b.dataset.wire;else if(lab){const two=on("w2");n=two?1:2}
 if(n&&pale.includes(n)){e.preventDefault();e.stopImmediatePropagation();try{$$(".oktoast.optdis").forEach(x=>x.remove());const m=document.createElement("div");m.className="oktoast optdis";m.textContent="«"+n+"» не меняет текст — проводников и так "+(on("w3")?3:on("w2")?2:1);document.body.append(m);setTimeout(()=>m.remove(),3500)}catch(_){ERR(_)}}},true);
document.addEventListener("click",e=>{const t=e.target,w=$("#wrw");if(!w||!w.dataset.pale||!t.closest)return;const pale=w.dataset.pale.split(",").filter(Boolean).map(Number);const b=t.closest("#wireTriple button"),lab=t.closest("#wrw .wrg");let n=0;if(b)n=+b.dataset.wire;else if(lab)n=on("w2")?1:2;if(n&&pale.includes(n)){e.preventDefault();e.stopImmediatePropagation()}},true);
