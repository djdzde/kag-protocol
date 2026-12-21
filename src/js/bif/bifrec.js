/* 4.23 [т] «Бифуркации из модели», шаг 1: запись бифуркаций строится рядом с раскладкой и сверяется с ней.
   Страницу не меняет. BIFREC() — записи: ветви, техника, киссинг, стенты с ролями (основной / боковой) по явной привязке
   (data-bfx = data-seq карточки; без неё — как угадывает bfOfE, «неявная привязка», считается отдельно: BIFIMPL()). BIFCHK() — расхождения записи с раскладкой и с угадывателем bfOfE(). */
function BIFREC(){const mk=b=>{const m=$(".bm",b).value;return TRM(m)?TB(m):m};
 return $$(".bifb").map(b=>{const bm=$(".bm",b).value,bs=$(".bs2",b).value,pty=PTY(bm),mr=mk(b),sr=pty?TB(bm):bs;
  const st=$$(".srow .ent:not(.bap)").filter(e=>$(".ebf",e).checked&&(e.dataset.bfx?e.dataset.bfx==b.dataset.seq:bfOfE(e)===b)).map(e=>{const row=e.closest(".srow").dataset.k,v=c=>(($("."+c,e)||{}).value||"").trim();
   return{el:e,row,impl:!e.dataset.bfx,role:e.dataset.bfside||(!pty&&row==sr&&row!=mr)?"side":"main",auto:!!e.dataset.bfauto,empty:!v("ez")&&!v("edb")}});
  if(pty)st.filter(x=>x.row==mr).forEach((x,i)=>{if(i>0)x.role="side"});
  return{seq:b.dataset.seq,el:b,bm,bs,tech:$(".bt",b).value,prv:!!($(".bprv",b)&&$(".bprv",b).checked&&!$(".bpv",b).hidden),kk:!!($(".kk",b)||{}).checked,mainRow:mr,sideRow:sr,pty,st}})}
function BIFCHK(){const R=BIFREC(),out=[];let sem;const semantic=()=>sem??=sl();const nm=b=>{const r=R.find(x=>x.el===b);return r?r.bm+"/"+r.bs+" "+r.tech:"?"};
 $$(".srow .ent:not(.bap)").filter(e=>$(".ebf",e).checked).forEach(e=>{const k=e.closest(".srow").dataset.k,g=bfOfE(e),x=e.dataset.bfx,xb=x&&$$(".bifb").find(b=>b.dataset.seq==x);
  if(!x){if(!g)out.push("стент "+k+": «бифуркация» вкл., но бифуркации для него нет")}
  else if(!xb)out.push("стент "+k+": привязан к бифуркации, которой нет");
  else if(g!==xb)out.push("стент "+k+": привязан к "+nm(xb)+", угадывается "+(g?nm(g):"нет"))});
 R.forEach(r=>{const n=r.bm+"/"+r.bs+" "+r.tech,sd=r.st.filter(s=>s.role=="side");
  r.st.forEach(s=>{const raw=bfOrdinarySideCross(r.el,s.el,s.role),confirmed=bfSideClin(r.el,s.el);
   if(raw&&!["T","cul"].includes(raw.tech))out.push(n+": переходный стент боковой ветви не соответствует технике");
   else if(raw&&!confirmed||s.el.dataset.bfSideConfirmed&&!confirmed)out.push(n+": не подтверждён маршрут бокового стента");
   else if(confirmed){const o=semantic().find(o=>o.el===s.el),g=o?.bfSideRoute;
    if(!g||g.signature!==confirmed.signature||s.role!=="side"||(g.tech==="T"?o.k!==g.side||o.xt||!o.ost||Math.max(...o.ix)!==g.end:o.k!==g.main||!o.xt||o.xb!==g.side||o.xtt!==g.end))out.push(n+": клинический маршрут бокового стента не соответствует подтверждённому");}
   if(s.row!==r.mainRow&&s.row!==r.sideRow)out.push(n+": стент "+s.row+" вне ветвей бифуркации")});
  if(!r.prv&&!r.st.some(s=>s.role=="main"))out.push(n+": нет стента основной ветви");
  if(r.tech!="prov"&&!sd.length)out.push(n+": двухстентовая техника, стента боковой ветви нет");
  if(r.tech=="prov"&&sd.some(s=>s.auto&&s.empty))out.push(n+": провизорная, но остался пустой автоматический стент боковой")});
 return out}
function BIFIMPL(){return $$(".srow .ent:not(.bap)").filter(e=>$(".ebf",e).checked&&!e.dataset.bfx&&bfOfE(e)).length}
