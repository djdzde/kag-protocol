function placeBif(){
 $$(".srow").forEach(sr=>{
  const st=$(".stl",sr),bf=$(".bfs",sr);
  if(!st||!bf)return;
  if(bf.nextElementSibling!==st)st.before(bf);
  $$(".bifb",st).forEach(b=>bf.append(b));
 });
}
const entKey=e=>{const k=q=>!!($(q,e)&&$(q,e).checked),gb=$$(".egb",e).map(x=>x.checked);return k(".ean")?"a":k(".eo2")?"o":gb[0]?"b0":gb[1]?"b1":String(Math.max(0,$$(".es",e).findIndex(x=>x.checked)))};
const locS=e=>{{const q=$(".esq",e);if(q&&!q.hidden&&q.value&&q.selectedOptions[0])return q.selectedOptions[0].textContent}const k=q=>!!($(q,e)&&$(q,e).checked),tx=q=>{const x=$(q,e);return x&&x.selectedOptions[0]?x.selectedOptions[0].textContent:""},gb=$$(".egb",e).map(x=>x.checked),es=$$(".es",e).map((x,i)=>x.checked?SG[i]:"").filter(Boolean).join("–");
if(k(".ean"))return"анастомоз";const seg=gb[0]?"граница П/С":gb[1]?"граница С/Д":es||"П";
if(k(".tr1"))return(k(".eo2")?"от устья":seg)+" → "+tx(".trs")+" "+tx(".trt");return(k(".eo2")?"от устья, ":"")+seg+(k(".etx")?" → "+tx(".exb")+" "+tx(".ext"):"")};
function EAL(e,sr){const q_=c=>{const x=$(c,e);return x&&x.checked},v_=c=>{const x=$(c,e);return x?x.value:""},base=e.classList.contains("kiss")?BNm(kissInfo(e).pair.artery):$("b",sr).textContent,bb_=q_(".ebf")&&bfOfE(e),bmv_=bb_&&$(".bm",bb_)?$(".bm",bb_).value:"",tg_=e.classList.contains("bap")?"":bb_?(TRM(bmv_)&&TB(bmv_)==sr.dataset.k&&(sr.dataset.k=="tr"?q_(".tr1")||!!v_(".trs"):q_(".etx"))?TRK(bmv_):""):q_(".tr1")&&v_(".trs")?v_(".trs"):q_(".etx")&&v_(".exb")?v_(".exb"):"",special=bb_&&bfSideClin(bb_,e),lb=special?(special.tech==="T"?BNm(special.side):base+"-"+BNm(special.side)):base+(tg_?"-"+BNm(tg_):""),ea=$(".ea",e);if(!ea)return;syncUiProp(ea.dataset,"b",base);if(ea.textContent!==lb)ea.textContent=lb;{const k_=sr.dataset.k,cs_=[base].concat((k_=="tr"?["pm","ov"]:XB[k_]||[]).map(x=>base+"-"+BNm(x))),key_=cs_.join("|");if(ea.dataset.wk!==key_){ea.dataset.wk=key_;const cx_=EAW.c||(EAW.c=document.createElement("canvas").getContext("2d")),st_=getComputedStyle(ea);cx_.font=`${st_.fontWeight} ${st_.fontSize} ${st_.fontFamily}`;let m_="";cs_.forEach(x=>{if(cx_.measureText(x).width>cx_.measureText(m_).width)m_=x});ea.dataset.w=m_}}}const EAW={};
/* Условная мини-схема стента. Рисунок только отражает уже выбранные поля:
   без вычисления длины, геометрии сосуда или зоны перекрытия для протокола. */
const STENT_MINI=(()=>{
 const states=new Map(),pending=new Set();let serial=0,frame=0;
 const name=k=>k==="tr"?"Ствол ЛКА":k.startsWith("g_")?graftUiName(k.slice(2)):BNm(k);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const parent=k=>["pm","ov"].includes(k)?"tr":PAR[k]||"";
 const related=(p,k)=>p&&parent(k)===p;
 const sibling=(p,k)=>p==="tr"?(k==="pm"?"ov":"pm"):p==="pka"&&["zbv","zmzhv"].includes(k)?(k==="zbv"?"zmzhv":"zbv"):"";
 const validCard=e=>e?.matches?.(".ent:not(.bap):not(.recan)")&&!e.hidden&&!e.closest(".srow.hid");
 const associated=e=>e.matches(".inbif,[data-dual-role]");
 // gen() already publishes the immutable semantic device/branch snapshot.
 // Read its locations rather than rebuilding the clinical model from controls.
 const read=(o,bifs)=>{
  const e=RL(o.el),k=o.k,ix=o.ix?.length?o.ix:[0],parts=o.gr&&ix.length===2?[(ix[0]+ix[1])/2]:ix.slice();
  const proposed=o.tr1?o.tb:o.xt?o.xb:"",target=proposed&&related(k,proposed)?proposed:"",end=Number(o.tr1?o.tt:o.xtt)||0;
  const sq=o.sqx||"",seq=o.sq,order=Number(e.dataset.on),coverage={[k]:o.ean?[3]:ix.slice()};
  if(target){coverage[target]=[0,1,2].filter(i=>i<=end);if(k==="tr")coverage[k]=[0,1,2]}
  const candidates=bifs.filter(q=>q.src===k||(TRM(q.route)?TB(q.route)===k||TRK(q.route)===k:q.route===k)||q.side===k);
  const byMember=bifs.filter(q=>q.members.includes(String(seq)));
  const b=byMember.length===1?byMember[0]:o.bf?(bifs.find(q=>q.id===e.dataset.bfx)||(candidates.length===1?candidates[0]:null)):null;
  return {e,k,label:$( ".ea",e)?.textContent||name(k),parts,ost:!!o.ost,anast:!!o.ean,target,prefTarget:o.tr1?o.tb:k,end,sq,seq,order:Number.isFinite(order)?order:900+seq,ov:!!o.ovc,coverage,present:!!o.z?.trim(),countable:statStentSize(o.z),bf:b?{id:b.id,route:b.route,side:b.side}:null,linked:associated(e)||!!b||!!(o.bf&&candidates.length)};
 };
 const adjacent=(a,b,k)=>a.coverage[k]&&b.coverage[k]&&a.coverage[k].some(i=>b.coverage[k].some(j=>Math.abs(i-j)<=1));
 const target=m=>m.prefTarget||m.k;
 function overlapPeers(models){
  const graph=new Map(models.map(m=>[m,[]])),previous=[];
  for(const m of models){
   if(m.ov){
    const candidates=previous.filter(p=>!(m.k.startsWith("g_")&&m.k===p.k&&m.sq&&p.sq&&m.sq!==p.sq)&&Object.keys(m.coverage).some(k=>adjacent(m,p,k)));
    const same=candidates.filter(p=>target(m)===target(p)&&adjacent(m,p,target(m))),p=(same.length?same:candidates).at(-1);
    if(p){graph.get(m).push(p);graph.get(p).push(m)}
   }
   previous.push(m);
  }
  return graph;
 }
 // Same-third overlap has no known axial order or extent. Group only actual
 // filled ordinary implants joined by the existing overlap graph, without
 // confusing unrelated same-third cards, ostia, transitions or bifurcations.
 const sameThird=(a,b)=>a.countable&&b.countable&&!a.linked&&!b.linked&&
  !a.ost&&!b.ost&&!a.target&&!b.target&&!a.anast&&!b.anast&&a.k===b.k&&a.sq===b.sq&&
  a.coverage[a.k]?.length===1&&b.coverage[b.k]?.length===1&&a.parts.length===1&&b.parts.length===1&&Number.isInteger(a.parts[0])&&a.parts[0]===b.parts[0];
 function coincidentGroup(m,graph){
  const found=new Set([m]),queue=[m];
  for(let i=0;i<queue.length;i++)for(const p of graph.get(queue[i])||[]){
   if(!found.has(p)&&sameThird(m,p)){found.add(p);queue.push(p)}
  }
  return found;
 }
 // Coordinates only indicate proximal/middle/distal order; never use mm.
 function interval(parts,ost=false,anast=false){
  if(anast)return [.69,.99];
  const a=Math.min(...parts),b=Math.max(...parts),mid=(a+b)/2,center=116+162*Math.max(0,Math.min(2,mid));
  const width=a===b?190:b-a>=2?410:b-a>=1?235:206;
  return [ost?0:Math.max(.025,(center-width/2-27)/502),Math.min(.975,(center+width/2-27)/502)];
 }
 // Standard drawing definitions match the bifurcation miniatures.
 const defs=id=>`<defs><linearGradient id="${id}-v" x2="0" y2="1"><stop stop-color="#b2c4d3"/><stop offset=".34" stop-color="#f8fafc"/><stop offset=".7" stop-color="#dbe4ec"/><stop offset="1" stop-color="#a1b4c5"/></linearGradient><pattern id="${id}-mesh" patternUnits="userSpaceOnUse" width="21" height="17"><path d="M0 0L21 17M0 17L21 0" stroke="#214d81" stroke-width="1.9" fill="none"/></pattern><pattern id="${id}-mesh-p" patternUnits="userSpaceOnUse" width="21" height="17"><path d="M0 0L21 17M0 17L21 0" stroke="#7695b0" stroke-width="1.9" fill="none"/></pattern><linearGradient id="${id}-fade" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".28"/><stop offset=".27" stop-color="#fff"/><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient><mask id="${id}-ctx" maskUnits="userSpaceOnUse" x="0" y="0" width="558" height="215"><rect width="558" height="215" fill="url(#${id}-fade)"/></mask></defs>`;
 const vessel=(id,x,y,w,h=42)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="url(#${id}-v)"/>`;
 const mesh=(id,x,y,w,h=36,ghost=false)=>w>2?`<g class="${ghost?"sm-ghost":"sm-active"}"${ghost?' opacity=".66"':""}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="${ghost?"#e4edf3":"#dbe5ed"}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="url(#${id}-mesh${ghost?"-p":""})" stroke="${ghost?"#8aacc4":"#214d81"}" stroke-width="${ghost?1.8:2.4}"/><path d="M${x} ${y}v${h}m${w} -${h}v${h}" fill="none" stroke="${ghost?"#8aacc4":"#214d81"}" stroke-width="3"/></g>`:"";
 const overlap=(left,right,top,bottom,ends)=>right-left>2?`<path class="sm-overlap" d="M${left} ${top}H${right}M${left} ${bottom}H${right}${ends.map(x=>"M"+x+" "+top+"V"+bottom).join("")}" fill="none" stroke="#7198b8" stroke-opacity=".86" stroke-width="2.8" stroke-dasharray="7 4"/>`:"";
 const group=(x,y,a,s)=>`<g transform="translate(${x} ${y}) rotate(${a})">${s}</g>`;
 function label(t,x,y,ghost=false,anchor="end",max=515){
  const f=t.length>6?31:40,estimated=t.length*f*.64,fit=estimated>max?` textLength="${max}" lengthAdjust="spacingAndGlyphs"`:"";
  return `<text class="sm-label${ghost?" sm-label-context":""}" x="${x}" y="${y}" text-anchor="${anchor}" font-size="${f}" font-weight="700" fill="${ghost?"#75899a":"#162e47"}" stroke="#f3f6f9" paint-order="stroke" stroke-width="1.5"${fit}>${esc(t)}</text>`;
 }
 function scene(m,peers){
  // The actual selected transition/ostium has precedence. For a neighboring
  // bifurcation use only the branch explicitly present in its card.
  if(m.target)return {kind:"transition",main:m.k,branch:m.target,activeBranch:true};
  if(m.ost&&parent(m.k))return {kind:"ostial",main:parent(m.k),branch:m.k,activeBranch:true};
  const incoming=peers.find(p=>p.target===m.k&&related(p.k,m.k));
  if(incoming)return {kind:"branch-overlap",main:incoming.k,branch:m.k,activeBranch:true};
  for(const p of peers){
   if(p.k===m.k&&p.target&&related(m.k,p.target))return {kind:"bif-overlap",main:m.k,branch:p.target,activeBranch:false};
   if(!p.bf)continue;
   const {route,side}=p.bf,sideKey=TRM(route)?TRK(route):"";
   const branch=related(m.k,side)?side:related(m.k,sideKey)?sideKey:"";
   if(branch)return {kind:"bif-overlap",main:m.k,branch,activeBranch:false};
   // A parent bifurcation explicitly includes the current child, even if the
   // neighbor sits in the child rather than as a crossing route.
   if(parent(m.k)&&(side===m.k||sideKey===m.k))return {kind:"branch-overlap",main:parent(m.k),branch:m.k,activeBranch:true};
  }
  return {kind:peers.length?"overlap":"plain",main:m.k,branch:"",activeBranch:false};
 }
 function render(m,peers,s,id,context=[],coincident=new Set([m])){
  const branched=!!s.branch,axisY=branched?94:105,branchAngle=33,branchLen=211;let branchOrigin=232;
  const rawSegments=(model,k)=>{
   const cov=model.coverage[k];if(!cov)return null;
   // For an incoming transition the branch starts at its ostium, and for
   // the parent segment of a transition the mesh ends at the branch origin.
   const incoming=model.target===k;
   let a=interval(k===model.k?model.parts:cov,incoming||k===model.k&&model.ost,k===model.k&&model.anast);
   if(s.branch&&model.k===s.main&&model.target===s.branch&&k===s.main){
    const start=model.ost?0:Math.min(.36,a[0]);return [27+502*start,branchOrigin];
   }
   if(k===s.branch){
    if(incoming||k===model.k&&model.ost)a=[0,Math.min(.975,Math.max(a[1],.82+.07*Math.max(...cov)))];
    return [branchLen*a[0],branchLen*a[1]];
   }
   return [27+502*a[0],27+502*a[1]];
  };
  // At a two-stent bifurcation the coarse third intervals must not suggest
  // that the ordinary stent is implanted *inside* the bifurcation stent.
  // Show only a symbolic edge overlap; do not modify any clinical position.
  // Keep the bifurcation geometry (including the other stent) untouched.
  const overrides=new Map();
  const segments=(model,k)=>overrides.get(model)?.get(k)||rawSegments(model,k);
  const fixed=(model,k)=>model.target===k||model.k===k&&(model.ost||model.anast||!!model.target);
  // A confirmed bifurcation belongs to the pale neighboring device(s).
  // For a straight main-vessel overlap, the branch origin must be inside
  // its pale main mesh and separate from the current blue ordinary stent.
  // Place the decorative junction near the actual neighbor's coarse third.
  const bifMain=s.kind==="bif-overlap"&&m.k===s.main&&!fixed(m,s.main)?
   peers.find(p=>p.bf?.id&&p.k===s.main&&!p.target&&p.coverage[s.main]):null;
  if(bifMain){
   const a=rawSegments(m,s.main),b=rawSegments(bifMain,s.main);
   const cap=Math.min(14,.14*Math.min(a[1]-a[0],b[1]-b[0])),right=a[0]+a[1]>=b[0]+b[1];
   const half=(b[1]-b[0])/2,margin=cap+30;
   branchOrigin=Math.max(145,Math.min(325,(b[0]+b[1])/2));
   // Maintain enough pale mesh before and after the branch junction that
   // neither blue nor the dashed overlap can be mistaken for bifurcation.
   const center=Math.max(branchOrigin+margin-half,Math.min(branchOrigin-margin+half,(b[0]+b[1])/2));
   const b0=Math.max(27,Math.min(529-2*half,center-half)),b1=b0+2*half;
   const len=Math.max(cap*3,(a[1]-a[0])*.65);
   const edge=right?b1-cap:b0+cap;
   const active=right?[edge,Math.min(529,Math.max(a[1],edge+len))]:
    [Math.max(27,Math.min(a[0],edge-len)),edge];
   if(active[1]-active[0]>cap+3){
    overrides.set(bifMain,new Map([[s.main,[b0,b1]]]));
    overrides.set(m,new Map([[s.main,active]]));
   }
  }
  // A bifurcation stent incoming from a parent (e.g. LM → LAD) must
  // cross the carina, but its drawn child segment must never engulf an
  // ordinary overlap card. Keep the junction fixed and use a short symbolic
  // edge overlap on the child axis, independently of any entered dimensions.
  const bifChild=s.kind==="branch-overlap"&&m.k===s.branch&&!fixed(m,s.branch)?
    peers.find(p=>p.bf?.id&&p.coverage[s.branch]&&(p.target===s.branch||p.k===s.branch)):null;
  if(bifChild){
   const a=rawSegments(m,s.branch),b=rawSegments(bifChild,s.branch);
   const length=a[1]-a[0],cap=Math.min(14,.14*Math.min(length,b[1]-b[0]));
   const end=Math.min(branchLen-Math.max(36,length*.6)+cap,Math.max(46,a[0]+cap,b[0]+cap*3));
   const active=[end-cap,Math.min(branchLen,Math.max(a[1],end-cap+length*.6))];
   if(cap>2&&active[1]-active[0]>cap+3){
    overrides.set(bifChild,new Map([[s.branch,[b[0],end]]]));
    overrides.set(m,new Map([[s.branch,active]]));
   }
  }
  const pair=peers.find(p=>p.bf?.id&&context.some(q=>q.bf.id===p.bf.id));
  if(pair)for(const k of [s.main,s.branch].filter(Boolean)){
   if(bifMain&&k===s.main&&overrides.has(m)||bifChild&&k===s.branch&&overrides.has(m))continue;
   const a=rawSegments(m,k),b=rawSegments(pair,k);
   if(!a||!b)continue;
   const shared=Math.min(a[1],b[1])-Math.max(a[0],b[0]),cap=Math.min(14,.14*Math.min(a[1]-a[0],b[1]-b[0]));
   if(shared<=cap||cap<3)continue;
   // Move the ordinary decorative mesh first; anchored ostia and transition
   // junctions are never moved. If only the pale mesh is free, adjust that.
   const moving=!fixed(m,k)?m:!fixed(pair,k)?pair:null;
   if(!moving)continue;
   const x=moving===m?a:b,y=moving===m?b:a;
   const min=k===s.branch?0:27,max=k===s.branch?branchLen:529;
   const onRight=x[0]+x[1]>=y[0]+y[1],len=Math.max(cap*3,(x[1]-x[0])*.65);
   const v=onRight?[y[1]-cap,Math.min(max,Math.max(x[1],y[1]-cap+len))]:
    [Math.max(min,Math.min(x[0],y[0]+cap-len)),y[0]+cap];
   if(v[1]-v[0]>cap+3){
    if(!overrides.has(moving))overrides.set(moving,new Map());
    overrides.get(moving).set(k,v);
   }
  }
  function draw(model,ghost){
   const a=segments(model,s.main),b=branched?segments(model,s.branch):null;
   const other=s.activeBranch&&sibling(s.main,s.branch),otherCov=ghost&&other&&model.bf&&model.coverage[other];
   if(otherCov){
    const toward=model.target===other,half=a&&toward?a[0]:branchOrigin;
    const c=interval(otherCov,toward||model.ost),end=branchOrigin+(529-branchOrigin)*Math.min(.62,c[1]);
    // The known other branch is the horizontal continuation of this
    // drawing. Its mesh is pale context, never part of the blue overlap.
    return mesh(id,half,axisY-18,end-half,36,true);
   }
   if(a&&b&&model.k===s.main&&model.target===s.branch){
    // One polygon through the bend, rather than two apparent implants.
    const theta=branchAngle*Math.PI/180,u=Math.cos(theta),v=Math.sin(theta),half=18,offset=half*Math.tan(theta/2);
    const x=branchOrigin+b[1]*u,y=axisY+b[1]*v,poly=`M${a[0]} ${axisY-half}L${branchOrigin+offset} ${axisY-half}L${x+v*half} ${y-u*half}L${x-v*half} ${y+u*half}L${branchOrigin-offset} ${axisY+half}L${a[0]} ${axisY+half}Z`;
    return `<g class="${ghost?"sm-ghost":"sm-active"} sm-transition"${ghost?' opacity=".66"':""}><path d="${poly}" fill="${ghost?"#e4edf3":"#dbe5ed"}"/><path d="${poly}" fill="url(#${id}-mesh${ghost?"-p":""})" stroke="${ghost?"#8aacc4":"#214d81"}" stroke-width="${ghost?1.8:2.4}" stroke-linejoin="round"/></g>`;
   }
   let result="";
   if(a)result+=mesh(id,a[0],axisY-18,a[1]-a[0],36,ghost);
   if(b)result+=group(branchOrigin,axisY,branchAngle,mesh(id,b[0],-18,b[1]-b[0],36,ghost));
   return result;
  }
  let art="";
  if(branched){
   if(s.activeBranch){
    art+=`<g class="sm-vessel-context" opacity=".66" mask="url(#${id}-ctx)">${vessel(id,27,axisY-21,502)}</g>`;
    art+=group(branchOrigin,axisY,branchAngle,vessel(id,0,-21,branchLen,42));
    // The part of the parent traversed by an actual transition is active.
    if(m.target===s.branch)art+=vessel(id,27,axisY-21,branchOrigin-27,42);
   }else{
    art+=`<g class="sm-vessel-context" mask="url(#${id}-ctx)" opacity=".72">${group(branchOrigin,axisY,34,vessel(id,0,-16,220,32))}</g>`;
    art+=vessel(id,27,axisY-21,502);
   }
  }else art+=vessel(id,27,axisY-21,502);
  for(const p of context)art+='<g class="sm-bif-context">'+draw(p,true)+'</g>';
  for(const p of peers)if(!coincident.has(p))art+=draw(p,true);
  art+=draw(m,false);
  for(const p of peers)if(!coincident.has(p))for(const k of [s.main,s.branch].filter(Boolean)){
   const a=segments(m,k),b=segments(p,k);if(!a||!b)continue;
   const left=Math.max(a[0],b[0]),right=Math.min(a[1],b[1]);
   if(right-left<=2)continue;
   // Mark both limits when an entire neighbor is within the current stent;
   // otherwise mark the hidden neighbor end as in the approved sketches.
   const ends=b.filter(x=>x>=a[0]&&x<=a[1]);
   const path=overlap(left,right,k===s.branch?-22:axisY-22,k===s.branch?22:axisY+22,ends.length?ends:[left,right]);
   art+=k===s.branch?group(branchOrigin,axisY,branchAngle,path):path;
  }
  if(coincident.size>1){
   const a=segments(m,s.main),center=branched?65:(a[0]+a[1])/2,y=branched?151:134;
   art+=`<g class="sm-count" data-count="${coincident.size}"><title>Стентов с нахлёстом в одной трети: ${coincident.size}. Взаимное положение и длина нахлёста не определены.</title><rect x="${center-44}" y="${y}" width="88" height="39" rx="8" fill="#e8f0f7" stroke="#afc4d6" stroke-width="2"/><text x="${center}" y="${y+29}" text-anchor="middle" fill="#315e84" font-size="36" font-weight="700">×${coincident.size}</text></g>`;
  }
  if(!branched)art+=label(m.label,550,axisY-37);
  else if(s.activeBranch){
   const other=sibling(s.main,s.branch),showOther=other&&vis(other);
   const mainName=s.main==="tr"?"ствол":name(s.main);
   art+=label(mainName,29,57,m.target!==s.branch,"start",showOther?245:515);
   if(showOther)art+=label(name(other),550,57,true,"end",245);
   art+=label(name(s.branch),550,198,false,"end",220);
  }else art+=label(name(s.main),550,57)+label(name(s.branch),550,198,true,"end",220);
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 558 215" style="display:block;width:100%;height:auto;overflow:hidden"><title>Условная схема: ${esc(m.label)}. Размеры и локализация — по полям карточки.</title>${defs(id)}${art}</svg>`;
 }
 function setStyle(s,prop,v){if(s.style[prop]!==v)s.style[prop]=v}
 // Place the decorative SVG in an existing empty rectangle of the header.
 // Absolute positioning never changes a card's flex sizing or input hit areas.
 function place(st){
  const e=st.e,el=st.el,h=st.h;
  if(!e.isConnected||!el.isConnected||!validCard(e)||associated(e)){el.remove();return}
  const er=e.getBoundingClientRect(),hr=h.getBoundingClientRect(),sx=er.width/e.offsetWidth||1,sy=er.height/e.offsetHeight||sx;
  if(!hr.width||!hr.height){setStyle(el,"visibility","hidden");return}
  const ox=er.left+e.clientLeft*sx,oy=er.top+e.clientTop*sy;
  const toRect=r=>({l:(r.left-ox)/sx,r:(r.right-ox)/sx,t:(r.top-oy)/sy,b:(r.bottom-oy)/sy});
  const header=toRect(hr),blockers=[];
  for(const q of [...h.querySelectorAll(".enum,.ea,.el_,.es_,.seg3,label,button,select,input:not([type=hidden])"),...e.querySelectorAll(":scope>.dxin")]){
   if(q.closest(".seg3")&&q!==q.closest(".seg3"))continue;
   const r=q.getBoundingClientRect(),cs=getComputedStyle(q);
   if(r.width>1&&r.height>1&&cs.visibility!=="hidden"&&cs.display!=="none")blockers.push(toRect(r));
  }
  // A one-line header (often at 130%) has no room for transparent top
  // and bottom of the full-height drawing; crop only transparent margins.
  const pad=4,trimmed=[st.branch?14:35,st.branch?196:st.count>1?143:105],views=header.b-header.t<71?[trimmed]:[[0,215],trimmed];
  let chosen=null;
  outer:for(const width of [164,148,132,120,112,104,96])for(const [viewTop,viewHeight] of views){
   const height=width*viewHeight/558,xmin=header.l+pad,xmax=header.r-pad-width,ymin=header.t+pad,ymax=header.b-pad-height;
   if(xmax<xmin||ymax<ymin)continue;
   const clamp=(v,l,r)=>Math.max(l,Math.min(r,v)),px=clamp(er.width/sx-e.clientLeft-110-width,xmin,xmax),py=clamp(21,ymin,ymax);
   const xs=[px,xmin,xmax,...blockers.flatMap(b=>[b.r+pad,b.l-pad-width])].map(x=>clamp(x,xmin,xmax));
   const ys=[py,ymin,ymax,...blockers.flatMap(b=>[b.b+pad,b.t-pad-height])].map(y=>clamp(y,ymin,ymax));
   let best=Infinity;
   for(const x of xs)for(const y of ys){
    if(blockers.some(b=>x<b.r+pad-.2&&x+width>b.l-pad+.2&&y<b.b+pad-.2&&y+height>b.t-pad+.2))continue;
    const score=Math.abs(x-px)+Math.abs(y-py)*1.5;
    if(score<best){best=score;chosen={x,y,width,height,viewTop,viewHeight}}
   }
   if(chosen)break outer;
  }
  if(!chosen){setStyle(el,"visibility","hidden");return}
  const px=n=>Math.round(n*10)/10+"px";
  const svg=st.host.querySelector("svg"),vb="0 "+chosen.viewTop+" 558 "+chosen.viewHeight;if(svg?.getAttribute("viewBox")!==vb)svg?.setAttribute("viewBox",vb);
  setStyle(el,"left",px(chosen.x));setStyle(el,"top",px(chosen.y));setStyle(el,"width",px(chosen.width));setStyle(el,"height",px(chosen.height));setStyle(el,"visibility","visible");
 }
 function queue(st){
  pending.add(st);if(frame)return;
  frame=requestAnimationFrame(()=>{frame=0;const work=[...pending];pending.clear();for(const x of work)place(x)});
 }
 const owners=new WeakMap(),ro=typeof ResizeObserver==="function"?new ResizeObserver(entries=>{for(const r of entries){const st=owners.get(r.target);if(st)queue(st)}}):null;
 function observe(st){
  for(const q of [st.h,$(".ea",st.e),$(".g-loc",st.e),$(".g-ord",st.e),$(".dxin",st.e)].filter(Boolean)){
   if(st.observed.has(q))continue;st.observed.add(q);owners.set(q,st);ro?.observe(q)
  }
 }
 function remove(st){st.el.remove();for(const q of st.observed)ro?.unobserve(q);pending.delete(st);states.delete(st.e)}
 function paint(cards,broken){
  if(!window.SEM)return;
  const cardSet=new Set(cards),bifs=(SEM.bif||[]).map(b=>{const el=RL(b.el);return {id:el?.dataset.seq,src:el?.dataset.src,route:b.bm,side:b.bs,members:(el?.dataset.mem||"").split(",")}});
  const models=(SEM.st||[]).filter(o=>!o.bap&&!o.recan&&cardSet.has(RL(o.el))&&validCard(RL(o.el))).map(o=>read(o,bifs)).sort((a,b)=>a.order-b.order||a.seq-b.seq);
  const graph=overlapPeers(models),eligible=new Set(models.filter(m=>!m.linked).map(m=>m.e));
  for(const [e,st] of states)if(!eligible.has(e))remove(st);
  for(const e of cards.concat(broken))if(!eligible.has(e))e.querySelector(":scope>.stent-mini")?.remove();
  for(const m of models){
   if(m.linked)continue;
   const e=m.e,h=$(".eh",e);
   if(!h)continue;
   let st=states.get(e);
   if(!st){
    let el=e.querySelector(":scope>.stent-mini");
    if(!el){el=document.createElement("span");el.className="stent-mini";el.setAttribute("aria-hidden","true");e.append(el)}
    // Shadow content is decorative and does not inflate stored Undo HTML or
    // enter clinical DOM readers. Undo recreates the illustration from fields.
    const host=el.shadowRoot||(el.attachShadow?el.attachShadow({mode:"open"}):el);
    st={e,h,el,host,key:"",observed:new Set()};states.set(e,st)
   }
   observe(st);
   const peers=(graph.get(m)||[]).sort((a,b)=>Math.abs(a.order-m.order)-Math.abs(b.order-m.order)).slice(0,2);
   const coincident=coincidentGroup(m,graph),s=scene(m,peers),sig=n=>[n.k,n.label,n.parts,n.ost,n.anast,n.target,n.end,n.sq,n.bf];
   // A second existing stent of the same confirmed bifurcation is contextual,
   // not a directly intersecting neighbor: never mark it as an overlap.
   const bfIds=new Set(peers.map(p=>p.bf?.id).filter(Boolean));
   const context=s.branch?models.filter(p=>p!==m&&!peers.includes(p)&&p.present&&p.bf?.id&&bfIds.has(p.bf.id)&&Object.keys(p.coverage).some(k=>k===s.branch||k===s.main||s.activeBranch&&k===sibling(s.main,s.branch))).slice(0,2):[];
   const key=JSON.stringify([sig(m),peers.map(sig),context.map(sig),[...coincident].map(x=>x.seq).sort(),s,name(s.main),s.branch&&name(s.branch),s.branch&&sibling(s.main,s.branch)&&name(sibling(s.main,s.branch)),s.branch&&sibling(s.main,s.branch)&&vis(sibling(s.main,s.branch))]);
   if(key!==st.key){
    st.key=key;st.branch=!!s.branch;st.count=coincident.size;st.host.innerHTML=render(m,peers,s,"kag-st-mini-"+(++serial),context,coincident);st.el.dataset.kind=s.kind;st.el.dataset.label=m.label;st.el.dataset.peers=peers.map(x=>x.seq).join(",");queue(st)
   }else if(!ro)queue(st)
  }
 }
 addEventListener("resize",()=>{for(const st of states.values())queue(st)});
 return paint;
})();

function bfEndField(e){
 const old=$(".bf-route-end",e),b=e.classList.contains("inbif")&&!e.matches(".bap,[data-dual-role]")&&bfOfE(e),r=b&&$(".bm",b).value,k=e.closest(".srow").dataset.k;
 const ok=!!(r&&TRM(r)&&TB(r)===k&&$(k==="tr"?".tr1":".etx",e)?.checked&&$(k==="tr"?".trs":".exb",e)?.value===TRK(r));
 const end=$(k==="tr"?".trt":".ext",e);
 if(!end)return;
 const title=ok?"Конец в "+AN(TRK(r)):"";
 if(!ok){
  if(old){old.before(end);old.remove();end.tabIndex=-1;end.title=end.dataset.bfOriginalTitle||"";delete end.dataset.bfOriginalTitle}
  return;
 }
 let label=old;
 if(!label){
  label=document.createElement("label");label.className="bf-route-end";
  end.before(label);label.append(document.createElement("span"),end);
  end.dataset.bfOriginalTitle=end.title;
  end.tabIndex=0;
 }
 syncUiProp($("span",label),"textContent",title);
 syncUiProp(end,"title",title);
}
function stRows(){const vs=SRL().filter(x=>!x.classList.contains("hid")),ents=$$(".srow:not(.hid) .ent"),broken=$$(".srow:not(.hid) .bent"),bq={};ents.forEach(e=>{bq[e.dataset.seq]=e;e.classList.remove("inbif")});
const stColors=new Map(),usedColors=new Set();
const regular=ents.filter(e=>!e.matches(".bap,.kiss")&&!$(".ebf",e)?.checked);
for(const e of regular){
 const rawIdx=window.SEGSC?.["s"+e.dataset.seq]??(e.dataset.sc?+e.dataset.sc:null);
 const idx=rawIdx==null?null:rawIdx%SEGPAL.length;if(idx!=null&&!usedColors.has(idx)){usedColors.add(idx);stColors.set(e.dataset.seq,idx)}
}
for(const e of regular){
 if(!stColors.has(e.dataset.seq)){let i=0;while(usedColors.has(i))i++;usedColors.add(i);stColors.set(e.dataset.seq,i);e.dataset.sc=i}
}
const stInk=seq=>stColors.has(String(seq))?SEGPAL[stColors.get(String(seq))%SEGPAL.length].replace(/,[\d.]+\)$/,",.85)"):"";
ents.forEach(e=>{const v=stInk(e.dataset.seq);
if(v)e.style.setProperty("--sc",v);else e.style.removeProperty("--sc");
const on=e.dataset.on==null||!on_("stent")?900:+e.dataset.on,sr=e.closest(".srow");syncUiProp(e.style,"order",String(Math.round((on*10+10)*1000)));syncUiProp($(".enum",e),"textContent",e.classList.contains("recan")?"ПР":e.classList.contains("bap")?"БАП":on<900?String(on+1):"");if(e.classList.contains("recan"))$(".enum",e).title="Попытка реканализации";EAL(e,sr);syncUiProp($(".el_",e),"textContent",e.classList.contains("kiss")?"Киссинг-дилатация":locS(e));
const z=$(".ez",e).value.trim();if(e.classList.contains("bap")){syncUiProp($(".es_",e),"textContent",e.classList.contains("recan")?"Попытка реканализации":e.classList.contains("kiss")?kissInfo(e).paths.map(x=>kissPathName(x)).join(" / "):($(".bap-cut",e)?.checked?"Режущий БК ":"БК ")+d1($(".eb",e).value)+" мм");$(".es_",e).classList.remove("l")}else{syncUiProp($(".es_",e),"textContent",$(".en",e).value+(z?" "+zs(z):""));$(".es_",e).classList.toggle("l",!z)}});
$$(".srow .bifb").forEach(b=>{(b.dataset.mem||"").split(",").map(x=>bq[x]).filter(Boolean).forEach(m=>m.classList.add("inbif"))});ents.forEach(bfEndField);broken.forEach(e=>{const sr=e.closest(".srow"),sq=+e.dataset.seq,nx=$$(".ent",sr).filter(x=>+x.dataset.seq>sq)[0]||$$(".ent",sr)[0];syncUiProp(e.style,"order",String(nx?(parseInt(nx.style.order)||0)-1:9000));syncUiProp($(".enum",e),"textContent","–");EAL(e,sr);syncUiProp($(".el_",e),"textContent",locS(e));const z=$(".ez",e).value.trim();syncUiProp($(".es_",e),"textContent",$(".en",e).value+(z?" "+zs(z):""));$(".es_",e).classList.toggle("l",!z)});
STENT_MINI(ents,broken);
const DXM=e=>dxOf(e)?`<i class="mdx" title="стент имплантирован в область диссекции"></i>`:"";const chipR=e=>`<span class="mc" data-seq="${e.dataset.seq}"><b class="enum">${$(".enum",e).textContent}</b><b>${$(".ea",e).dataset.b||$(".ea",e).textContent}</b><span class="ml">${$(".el_",e).textContent}</span><span class="ms${$(".ez",e).value.trim()?"":" l"}">${$(".es_",e).textContent}</span>${DXM(e)}</span>`,chip1=e=>`<span class="mc${e.classList.contains("bap")?" bapc":""}" data-seq="${e.dataset.seq}"><span class="t1"><b class="enum">${$(".enum",e).textContent}</b><b>${$(".ea",e).dataset.b||$(".ea",e).textContent}</b><span class="ml">${$(".el_",e).textContent}</span>${DXM(e)}</span><span class="t2 ms${$(".ez",e).value.trim()||e.classList.contains("bap")?"":" l"}">${$(".es_",e).textContent}</span></span>`,mvF=bf=>`<span class="ctl"><button class="sm" data-mv="-1" tabindex="-1" title="раньше">‹</button><button class="sm" data-mv="1" tabindex="-1" title="позже">›</button><button class="sm" data-ins="1" tabindex="-1" title="добавить стент / событие после этого шага">+</button><button class="sm xs" data-xs="1" tabindex="-1" title="${bf?"убрать бифуркацию (стенты останутся)":"удалить стент"}">✕</button></span>`;
const fcp=e=>{const c=$(".fcc",e),v=c&&$(".fcv",c).value.trim();if(!v)return"";const kd=$(".fck",c).value,q=frv(v),g=window.fcOpt?fcOpt(kd,q):null;return`<span class="mfp in ffr${g===false?" s":""}" title="контроль ${kd} после стента – ${g==null?"":g?"оптимальный":"субоптимальный"} результат"><span class="fjv">${kd} ${q}</span></span>`};
const bfp=b=>{const w=$(".bfrc",b),i=$(".bfv",b);if(!w||w.hidden||!i||!i.value.trim())return"";const kd=on("frk")?"ФРК":"МРК",v=frv(i.value),g=FSIG(kd,v);return`<span class="mfp in${g?" s":""}" title="${kd} ${BNm($(".bs2",b).value)} ${v}${g==null?"":" – гемодинамически "+(g?"значимый":"незначимый")}">${BNm($(".bs2",b).value)} ${v}</span>`};
const acShort=i=>(AC[+i]||AC[1])[0].replace(/ в области.*$/,"").replace(/^правая /,"пр. ").replace(/^левая /,"лев. ").replace("лучевая","луч.").replace("общая бедренная","бедр.").replace("локтевая","локт.").replace("плечевая","плеч.").replace(" артерия","");
const evLab=x=>x.t=="ac"&&x.g("adx")=="r"?`замена интродьюсера <em>${acShort(x.g("ara")!==""?x.g("ara"):$("#acc").value)} · ${x.g("arf")||"7"}F</em>`:x.t=="ac"?`доступ <em>${(AC[+x.g("ada")]||AC[1])[0].replace(/ в области.*$/,"").replace(/^правая /,"пр. ").replace(/^левая /,"лев. ").replace("лучевая","луч.").replace("общая бедренная","бедр.").replace("локтевая","локт.").replace("плечевая","плеч.").replace(" артерия","")} · ${x.g("adm")=="b"?"билат.":x.g("adm")=="sp"?"спазм":"поддержка"}</em>`:x.t=="pf"?`перфорация <em>${BNm(x.k)} ${x.g("pfi")=="t"?"терм.":"ПСД"[+x.g("pfi")||0]} · ${({"1":"I","2":"II","3":"III","3cs":"III-CS"})[x.g("pfe")]||"II"}</em>`:x.t=="ca"?(x.g("cam")=="vf"?"ФЖ":"остановка сердца"):x.t=="ra"?`ротор <em>${BNm(x.k)} ${(x.g("rai")||"").split(",").filter(Boolean).map(i=>"ПСД"[+i]).join("")} · ${String(x.g("rab")||"1.5").replace(".",",")}</em>`:x.t=="nr"?`${x.nk=="sf"?"slow-flow":"no-reflow"} <em>${BNm(x.k)}${x.fin!=null&&x.fin<3?" · TIMI "+["0","I","II"][x.fin]:""}</em>`:x.t=="de"?`эмболизация <em>${BNm(x.k)}${x.g("dei")=="t"?" · терм.":x.g("dei")=="s"?" · < 2 мм":""}</em>`:x.t=="gp"?"IIb/IIIa":`ТА <em>${BNm(x.k)} ${(x.ix||[]).map(i=>"ПСД"[i]).join("")}${x.mig?" ↘":""}</em>`,evTit=x=>["pf","ca","ra","ac"].includes(x.t)?"перетащите, чтобы изменить момент; щелчок — настройки":x.t=="nr"?"феномен no-reflow / slow-flow · перетащите, чтобы изменить момент; щелчок — настройки":x.t=="de"?"дистальная эмболизация · перетащите, чтобы изменить момент; щелчок — настройки":x.t=="gp"?"IIb/IIIa — начало инфузии · перетащите, чтобы изменить момент; щелчок — настройки":`тромбаспирация из ${BNm(x.k)}${x.prim?" (из строки артерии)":""} · перетащите, чтобы изменить момент; щелчок — настройки`;

const SB_=stBlocks(),IVK=[...new Set((window.IVL||[]).filter(x=>x.ph==="post"&&x.el&&x.el.isConnected&&$("#stent").checked&&(on("ivus")||on("oct"))).map(x=>x.k))],IVA={};{const cov=b=>{const ks=new Set();b.L.forEach(e=>{if(!e.closest)return;const sr=e.closest(".srow");if(!sr||!e.classList.contains("ent"))return;ks.add(sr.dataset.k);const q=c=>{const z=$(c,e);return z&&z.checked};if(q(".tr1")&&$(".trs",e))ks.add($(".trs",e).value);if(q(".etx")&&$(".exb",e))ks.add($(".exb",e).value)});if(b.bf){const bm=$(".bm",b.bf).value,bs=$(".bs2",b.bf).value;if(TRM(bm)){ks.add(TB(bm));ks.add(TRK(bm))}else ks.add(bm);if(bs)ks.add(bs)}return ks};const SL=SB_.filter(b=>!b.f&&!b.ev&&b.L.some(e=>e.classList&&e.classList.contains("ent")&&!e.classList.contains("bap"))),CV=SL.map(cov);IVK.forEach(k=>{let i=CV.findIndex(c=>c.has(k));if(i<0){const sy=(ag(k)||{}).sys;i=SL.findIndex(b=>b.L.some(e=>e.closest&&(ag(e.closest(".srow").dataset.k)||{}).sys==sy))}if(i<0)i=0;if(SL[i]){const id=SL[i].id||SL[i].L[0].dataset.seq;(IVA[id]=IVA[id]||[]).push(k)}})}
const ivStrip=x=>{const ks=IVA[x.id||x.L[0].dataset.seq];if(!ks||!ks.length)return"";const m=IVOC()?"ОКТ":"ВСУЗИ";return`<span class="ivs" title="${m}: щелчок — параметры до / после стентирования">`+ks.map(k=>{const r=IVEXP(k);return`<span class="ivrw"><b>${m} ${BNm(k)}</b><button class="ivch${isNaN(r.msa)?"":" on"}" data-ivk="${k}" data-ivph="post" tabindex="-1">после${isNaN(r.msa)?"":isNaN(r.ex)?` · <span class="${r.ok===false?"bad":"ok"}">MSA ${IVN(r.msa)}</span>`:` · <span class="${r.ok===false?"bad":"ok"}">${Math.round(r.ex)}%</span>`}</button></span>`}).join("")+`</span>`};
const FJ=i=>{const x=SB_[i],y=SB_[i-1],z=SB_[i+1],sy=q=>q&&q.f?(ag(q.f.k)||{}).sys+"|"+q.f.kind:null;return{l:!!(y&&sy(y)&&sy(y)==sy(x)),r:!!(z&&sy(z)&&sy(z)==sy(x))}},FH=x=>{const sy=(ag(x.f.k)||{}).sys;return`<b class="fjh">${x.f.kind} · ${sy=="L"?"ЛКА":sy=="R"?"ПКА":"шунт"}</b>`};
const pdNm=x=>[...new Set(x.L.slice().sort((a,b)=>A.findIndex(z=>z.k==a.k)-A.findIndex(z=>z.k==b.k)).map(e=>e.k=="tr"?"ствол":BNm(e.k)))].join(" · "),pdC=x=>{try{const bb_=typeof bfOfE=="function"?bfOfE(x.L[0].el):null,kb_=bb_&&(window.SEGBF||{})[bb_.dataset.seq],c=window.SEGCOL?(kb_&&SEGCOL(kb_))||SEGCOL("s"+x.L[0].sq):"";return c?c.replace(/,[\d.]+\)$/,",.9)"):"#8a96a3"}catch(_){return"#8a96a3"}};
const ivChip=iv=>{
 const m=IVOC()?"ОКТ":"ВСУЗИ",title=m+" "+iv.ks.map(BNm).join(" + ")+(iv.bap?" · до БАП":" · до стента");
 const movable=iv.anchors.every(([,ids])=>ids.length>0);
 return `<span class="mb fr ivpre${movable?" ivmovable":""}" data-seq="i-${iv.k}"><button class="mfp iv ivch${iv.ks.some(ivPre_)?" on":""}" data-ivk="${iv.k}" data-ivph="pre" title="${title}${movable?" · перетащите относительно предилатации":""}" tabindex="-1">${title}</button></span>`;
};
const lh=SB_.map((x,i)=>x.iv?ivChip(x.iv):x.pd?`<span class="mb pdk${x.pd.multi?" pdmulti":""}" data-seq="p-${x.pd.L[0].sq}" style="--pc:${pdC(x.pd)}" title="Предилатация: БК ${x.pd.d} мм · ${pdNm(x.pd)}${x.pd.L[0].q?", "+x.pd.L[0].q+" атм":""}. Перетащите, чтобы изменить момент"><span class="bl">${x.pd.d}</span><span class="lb">${pdNm(x.pd)}</span><span class="ctl"><button class="sm" data-mv="-1" tabindex="-1" title="раньше">‹</button><button class="sm" data-mv="1" tabindex="-1" title="позже">›</button>${pdCutTargets(x.pd).length?`<button class="sm" data-pdcut="${x.pd.L[0].sq}" tabindex="-1" title="Добавить режущий БК после предилатации" aria-label="Добавить режущий БК после предилатации">+</button>`:""}<button class="sm" data-pdx="${x.pd.L[0].sq}" tabindex="-1" title="прямое стентирование: убрать предилатацию (очищает баллон в карточке стента)">✕</button></span></span>`:x.ev?`<span class="mb fr ev" data-seq="v-${x.ev.id}"><span class="mfp ${x.ev.t}" title="${evTit(x.ev)}">${evLab(x.ev)}</span><span class="ctl"><button class="sm" data-mv="-1" tabindex="-1" title="раньше">‹</button><button class="sm" data-mv="1" tabindex="-1" title="позже">›</button><button class="sm" data-ins="1" tabindex="-1" title="добавить стент / событие после этого шага">+</button></span></span>`:x.f?`<span class="mb fr${FJ(i).l?" jl":""}${FJ(i).r?" jr":""}" data-seq="f-${x.f.k}"><span class="mfp ffr${x.f.sig?" s":""}" title="${x.f.kind} ${BNm(x.f.k)} ${x.f.v}${x.f.readings||x.f.sig==null?"":" – гемодинамически "+(x.f.sig?"значимый":"незначимый")} · перетащите, чтобы изменить момент измерения">${FJ(i).l?"":FH(x)}<span class="fjv">${BNm(x.f.k)} ${x.f.v}</span></span><span class="ctl"><button class="sm" data-mv="-1" tabindex="-1" title="раньше">‹</button><button class="sm" data-mv="1" tabindex="-1" title="позже">›</button><button class="sm" data-ins="1" tabindex="-1" title="добавить стент / событие после этого шага">+</button></span></span>`:x.bf?`<span class="mb" data-seq="${x.L[0].dataset.seq}" data-bf="${x.bf.dataset.seq}"${SEGST("b",x.bf.dataset.seq)}><span class="mbt" title="${bifName(x.bf)}">${bifTag(x.bf)}</span><span class="gcol">${x.L.map(chipR).join("")}${bfp(x.bf)}${x.L.map(fcp).join("")}</span>${mvF(1)}${ivStrip(x)}</span>`:`<span class="mb one" data-seq="${x.L[0].dataset.seq}"${SEGST("s",x.L[0].dataset.seq,stInk(x.L[0].dataset.seq))}>${chip1(x.L[0])}${fcp(x.L[0])}${mvF(0)}${ivStrip(x)}</span>`).join("");
const lh2=lh+(ents.length?`<button class="addt" data-stpop="1" tabindex="-1">+ стент / событие</button>`:"")+(ents.some(e=>{const q=$(".epo",e);return q&&q.value!==""&&!(window.PDL||[]).some(pd=>pd.L.some(x=>x.el===e)&&pdCutLinked(pd))})?`<button class="sm pdrs" data-pdreset="1" tabindex="-1" title="вернуть предилатацию на места по умолчанию">↺ порядок по умолчанию</button>`:"");
const ln=$("#stline");if(ln.dataset.h!==lh2){const an=stAnimOk(ln),first=an?new Map($$(".mb",ln).map(e=>[e.dataset.seq,{r:e.getBoundingClientRect(),el:e}])):null;ln.innerHTML=lh2;ln.dataset.h=lh2;if(an)stFlip(ln,first)}ln.hidden=!ents.length;
const bf=["tr","pm","ov","pka"].filter(k=>{const sr=$(`.srow[data-k=${k}]`);return sr&&!sr.classList.contains("hid")&&$(".ent",sr)&&!$(`.bifb[data-src=${k}]`)});
const al=$("#stadd"),html=`${ents.length?"":'<div class="startBif">+ Бифуркация '+["tr","pm","ov","pka"].filter(k=>vis(k)).map(k=>'<button class="sm" data-addbf="'+k+'">'+({tr:"Ствол ЛКА",pm:"ПМЖВ",ov:"ОВ",pka:"ПКА"})[k]+'</button>').join(" ")+'</div>'}${ents.length?"":`<div class="hint">Нажмите «+» под нужной третью артерии в блоке «Коронарография» или выберите артерию здесь.</div>`}<div class="stpw${ents.length?" stpe":""}"><button class="sm stpb" data-stpop="1" tabindex="-1">+ ${ents.length?"стент / бифуркация / диссекция":"стент"} ▾</button><div class="stpp" hidden><span class="apsp" role="button" tabindex="-1" data-apsp="1" title="показать / скрыть добавление стентов, баллонной ангиопластики и бифуркации">стенты, баллонная ангиопластика, бифуркация</span><div class="apsw"><div class="apl"><span class="l">стент:</span>`+vs.map(x=>`<button class="sm" data-adds="${x.dataset.k}" tabindex="-1">${$("b",x).textContent}</button>`).join("")+`</div><div class="apl"><span class="l">баллонная ангиопластика:</span>`+vs.map(x=>`<button class="sm bapb" data-addbap="${x.dataset.k}" tabindex="-1">${$("b",x).textContent}</button>`).join("")+(bf.length?`</div><div class="apl"><span class="l">бифуркация:</span>`+bf.map(k=>`<button class="sm" data-addbf="${k}" tabindex="-1">${ag(k).n}</button>`).join(""):"")+`</div></div><div class="apl"><span class="l">событие:</span><button class="sm bapb" data-addkiss="pm" tabindex="-1">киссинг-дилатация</button><button class="sm evb ta" data-addev="ta" tabindex="-1">тромбаспирация</button><button class="sm evb gp" data-addev="gp" tabindex="-1">IIb/IIIa</button><button class="sm evb nr" data-addev="nr" tabindex="-1">no-reflow / slow-flow</button><button class="sm evb de" data-addev="de" tabindex="-1">дистальная эмболизация</button><button class="sm evb pf" data-addev="pf" tabindex="-1">перфорация</button><button class="sm evb ca" data-addev="ca" tabindex="-1">остановка кровообращения</button><button class="sm evb ra" data-addev="ra" tabindex="-1">ротационная атерэктомия</button><button class="sm evb ac" data-addev="ac" tabindex="-1">+ доступ</button>`+(ents.length?`</div><div class="apl"><button class="sm dxadd" data-adddis="1" tabindex="-1" title="добавить диссекцию и перетащить её на стент, поставленный по поводу диссекции">+ диссекция</button>`:"")+`</div></div></div>`;
if(al.dataset.h!==html){al.innerHTML=html;al.dataset.h=html}al.hidden=false;
$$("#arts .row").forEach(r=>{const sp=$(".sp",r),sr=$(`.srow[data-k=${r.dataset.k}]`);if(!sp)return;sp.hidden=!sr||sr.classList.contains("hid");const m={};if(sr)$$(".ent:not(.bap)",sr).forEach(e=>{const key=entKey(e);(m[key]=m[key]||[]).push(e)});
$$(".pd",sp).forEach(b=>{const l=m[b.dataset.pd];b.classList.toggle("on",!!l);{const tx=l?($(".enum",l[0]).textContent||"•"):"+";if(b.textContent!==tx)b.textContent=tx}})})}
const eoO=e=>(e.dataset.on==null||!$("#stent").checked?900:+e.dataset.on)*10+10;function capFix(){try{const RX=/^(\+ )?[A-ZА-ЯЁ0-9][A-ZА-ЯЁ0-9 ,.\-–]*$/;$$("label,button").forEach(e=>{for(const n of [...e.childNodes]){if(n.nodeType!==3)continue;const t=n.nodeValue.trim();if(!t||!RX.test(t)||!/[A-ZА-ЯЁ]/.test(t))continue;const sp=document.createElement("span");sp.className="capt";n.replaceWith(sp);sp.append(n)}})}catch(_){ERR(_)}}function torIx(o){const t=[0,1,2].filter(i=>o.tsg&&o.tsg[i]);return t.length?t:[0,1,2]}function stBlocks(){const ents=$$(".srow:not(.hid) .ent").sort((a,b)=>eoO(a)-eoO(b)),bl=[],ix={};
ents.forEach(e=>{const bf=$$(".srow .bifb").find(b=>(b.dataset.mem||"").split(",").includes(e.dataset.seq)),id=bf?"b"+bf.dataset.seq:"s"+e.dataset.seq;if(!ix[id]){ix[id]={id,bf,L:[]};bl.push(ix[id])}ix[id].L.push(e)});const F=(window.FFRL||[]).filter(x=>x.el&&x.el.isConnected&&x.el.dataset.so!=null),EV=(window.EVL||[]).filter(x=>x.el&&x.el.isConnected&&x.el.dataset.so!=null&&$("#stent").checked),IVB=(window.IVL||[]).filter(x=>x.ph==="pre"&&x.el?.isConnected&&$("#stent").checked&&(on("ivus")||on("oct"))),PD=$("#stent").checked?(window.PDL||[]).filter(x=>x.L.length&&x.L.every(e=>e.el&&e.el.isConnected&&!e.el.closest(".srow.hid"))):[];if((!F.length&&!EV.length&&!PD.length&&!IVB.length)||!ents.length)return bl;const al=bl.map(b=>({b,o:Math.min(...b.L.map(eoO))})).concat(F.map(x=>({b:{id:"f"+x.k,f:x,L:[x.el]},o:+x.el.dataset.so}))).concat(EV.map(x=>({b:{id:"v"+x.id,ev:x,L:[x.el]},o:+x.el.dataset.so}))).concat(IVB.flatMap(x=>{
 const split=IVSPLIT(),separate=x.ks.filter(k=>split.includes(k)),together=x.ks.filter(k=>!split.includes(k));
 const groups=(together.length?[together]:[]).concat(separate.map(k=>[k]));
 return groups.map(ks=>{
  const k=ks[0],iv={...x,k,ks,anchors:x.anchors.filter(([key])=>ks.includes(key))};
  return {b:{id:"i"+k,iv,L:[x.el]},o:+x.el.value};
 });
})).concat(PD.map(x=>({b:{id:"p"+x.L[0].sq,pd:x,L:[$(".epo",x.L[0].el)]},o:x.so})));al.sort((a,b)=>a.o-b.o);return al.map(x=>x.b)}
const IVPL={iv:[["soft","мягкая (гипоэхогенная)","мягкая (гипоэхогенная) бляшка"],["fib","фиброзная","фиброзная бляшка"],["calc","кальцинированная","кальцинированная бляшка"],["ff","смешанная фиброзно-липидная","смешанная фиброзно-липидная бляшка"],["fc","смешанная фиброзно-кальцинированная","смешанная фиброзно-кальцинированная бляшка"],["att","с затуханием сигнала","бляшка с затуханием сигнала"]],oc:[["fib","фиброзная","фиброзная бляшка"],["lip","липидная","липидная бляшка"],["tcfa","тонкопокрышечная фиброатерома (покрышка < 65 мкм)","тонкопокрышечная фиброатерома"],["calc","кальцинированная","кальцинированная бляшка"],["lay","слоистая (заживающая)","слоистая (заживающая) бляшка"]]},IVX=[["rup","разрыв бляшки","разрыва бляшки"],["ero","эрозия","эрозии бляшки"],["nod","кальцинированный узел","кальцинированного узла"],["thr","тромб","тромба"]],IVATT="признак крупного некротического ядра и риска no-reflow",IVF=["rpd","rpa","rdd","rda","la","mla","ca","pl","x_rup","x_ero","x_nod","x_thr","msa","sop","soq","mod","pos"];
