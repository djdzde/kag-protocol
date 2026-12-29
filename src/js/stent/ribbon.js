function placeBif(){
 $$(".srow").forEach(sr=>{
  const st=$(".stl",sr),bf=$(".bfs",sr);
  if(!st||!bf)return;
  if(bf.nextElementSibling!==st)st.before(bf);
  $$(".bifb",st).forEach(b=>bf.append(b));
 });
}
const entKey=e=>{const k=q=>!!($(q,e)&&$(q,e).checked),gb=$$(".egb",e).map(x=>x.checked);return k(".ean")?"a":k(".eo2")?"o":gb[0]?"b0":gb[1]?"b1":String(Math.max(0,$$(".es",e).findIndex(x=>x.checked)))};
const locS=e=>{if(unresolvedRcaTransition(e))return"Переход требует уточнения";{const q=$(".esq",e);if(q&&!q.hidden&&q.value&&q.selectedOptions[0])return q.selectedOptions[0].textContent}const k=q=>!!($(q,e)&&$(q,e).checked),tx=q=>{const x=$(q,e);return x&&x.selectedOptions[0]?x.selectedOptions[0].textContent:""},gb=$$(".egb",e).map(x=>x.checked),es=$$(".es",e).map((x,i)=>x.checked?SG[i]:"").filter(Boolean).join("–");
if(k(".ean"))return"анастомоз";const seg=gb[0]?"граница П/С":gb[1]?"граница С/Д":es||"П";
if(k(".tr1"))return(k(".eo2")?"от устья":seg)+" → "+tx(".trs")+" "+tx(".trt");return(k(".eo2")?"от устья, ":"")+seg+(k(".etx")?" → "+tx(".exb")+" "+tx(".ext"):"")};
function EAL(e,sr){const q_=c=>{const x=$(c,e);return x&&x.checked},v_=c=>{const x=$(c,e);return x?x.value:""},base=e.classList.contains("kiss")?BNm(kissInfo(e).pair.artery):$("b",sr).textContent,bb_=q_(".ebf")&&bfOfE(e),bmv_=bb_&&$(".bm",bb_)?$(".bm",bb_).value:"",tg_=e.classList.contains("bap")||unresolvedRcaTransition(e)?"":bb_?(TRM(bmv_)&&TB(bmv_)==sr.dataset.k?(sr.dataset.k=="tr"?q_(".tr1")&&v_(".trs"):q_(".etx")&&v_(".exb")):""):q_(".tr1")&&v_(".trs")?v_(".trs"):q_(".etx")&&v_(".exb")?v_(".exb"):"",special=bb_&&bfSideClin(bb_,e),lb=special?(special.tech==="T"?BNm(special.side):base+"-"+BNm(special.side)):base+(tg_?"-"+BNm(tg_):""),ea=$(".ea",e);if(!ea)return;syncUiProp(ea.dataset,"b",base);if(ea.textContent!==lb)ea.textContent=lb;{const k_=sr.dataset.k,cs_=[base].concat((k_=="tr"?["pm","ov"]:XB[k_]||[]).map(x=>base+"-"+BNm(x))),key_=cs_.join("|");if(ea.dataset.wk!==key_){ea.dataset.wk=key_;const cx_=EAW.c||(EAW.c=document.createElement("canvas").getContext("2d")),st_=getComputedStyle(ea);cx_.font=`${st_.fontWeight} ${st_.fontSize} ${st_.fontFamily}`;let m_="";cs_.forEach(x=>{if(cx_.measureText(x).width>cx_.measureText(m_).width)m_=x});ea.dataset.w=m_}}}const EAW={};
/* Presentation-only geometry. All axial stations are schematic, never mm. */
const STENT_MINI=(()=>{
 const W=190,H=74,END=6;
 // No diagram template models the cross-system origin of an LAD/LCx
 // directly from proximal RCA. Depict its supported local scene, never the
 // native LM or an invented junction at the distal RCA fork.
 const parent=k=>{const p=coronaryParent(k);return p==="pka"&&(k==="pm"||k==="ov")?"":p};
 const terminal=k=>k==="tr"||k==="pka";
 const available=k=>XB.pka.includes(k)?rcaDestinationEligible(k):!!row(k)&&(vis(k)||OZ(k));
 const name=k=>k.startsWith("g_")?graftUiName(k.slice(2)):BNm(k);
 const compare=(a,b)=>a.order-b.order||a.id-b.id;
 const range=(from,to)=>({from,to});
 const third=k=>1+Number(k)*2;
 function selectedStations(thirds,boundaries,fallback){
  const stations=thirds.map(n=>[third(n),.8]).concat(boundaries.map(n=>[2+2*n,.72]));
  const spans=stations.length?stations:fallback.map(n=>[third(n),.8]);
  return {
   from:Math.min(...spans.map(([u,r])=>u-r)),
   to:Math.max(...spans.map(([u,r])=>u+r)),
   single:!boundaries.length&&spans.length===1?spans[0][0]:null,
  };
 }
 const edge=(a,b)=>a.from<=b.to&&b.from<=a.to;
 const sideOstialRoute=g=>[{artery:g.side,from:0,to:third(g.end)+.8,ostial:true}];
 const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const groups=new Map();
 let pending,frame=0,serial=0;

 function resolveImplantRoutes(devices,bifurcations,cards){
  return devices.flatMap(o=>{
   const card=RL(o.el);
   if(o.bap||o.recan||!cards.has(card)||card.hidden||card.closest(".srow.hid"))return [];
   const member=bifurcations.filter(b=>b.members.includes(String(o.sq))||o.bf&&b.id===card.dataset.bfx);
   const linked=member.length>0||card.matches(".inbif,[data-dual-role]")||!!o.bf;
   const selected=q=>$$(q,card).flatMap((x,i)=>x.checked?[i]:[]);
   const {from,to,single}=selectedStations(selected(".es"),selected(".egb"),o.ix?.length?o.ix:[0]);
   const proposed=o.tr1?o.tb:o.xt?(o.bfSideRoute?.side||o.xb):"";
   // A selected implant route is still valid when the diagnostic row is
   // suppressed distal to an occlusion.
   const target=proposed&&parent(proposed)===o.k&&row(proposed)&&(o.k!=="pka"||rcaDestinationEligible(proposed))?proposed:"";
   const end=Number(o.tr1?o.tt:o.bfSideRoute?.end??o.xtt)||0;
   const origin=o.ost?0:o.ean?4.6:from;
   const route=o.bfSideRoute?.tech==="T"?sideOstialRoute(o.bfSideRoute):[{artery:o.k,from:origin,to:o.ean?5.85:to,ostial:!!o.ost}];
   if(target){
    route[0].to=END;
    route.push({artery:target,from:0,to:third(end)+.7,ostial:true});
   }
   const coverage={[o.k]:o.ean?[3]:o.ix};
   if(target){coverage[target]=[0,1,2].slice(0,end+1);if(o.k==="tr")coverage[o.k]=[0,1,2]}
   return [{id:o.sq,order:Number(card.dataset.on ?? 900+o.sq),card,k:o.k,target,route,
    ostial:!!o.ost,anastomosis:!!o.ean,section:o.sqx||"",coverage,
    location:single,
    overlap:!!o.ovc,complete:statStentSize(o.z),member,linked}];
  }).sort(compare);
 }

 function resolveOverlapGraph(models){
  const graph=new Map(models.map(m=>[m,new Set()])),overlaps=[];
  const connect=(a,b)=>{graph.get(a).add(b);graph.get(b).add(a)};
  const adjacent=(a,b,k)=>a.coverage[k]?.some(i=>b.coverage[k]?.some(j=>Math.abs(i-j)<=1));
  const preferred=m=>m.k==="tr"&&m.target||m.k;
  for(const [i,m] of models.entries()){
   if(!m.overlap)continue;
   const previous=models.slice(0,i).filter(p=>
    !(m.k.startsWith("g_")&&m.k===p.k&&m.section&&p.section&&m.section!==p.section)&&
    Object.keys(m.coverage).some(k=>adjacent(m,p,k)));
   const p=previous.findLast(p=>preferred(m)===preferred(p)&&adjacent(m,p,preferred(m)))||previous.at(-1);
   if(p){connect(p,m);overlaps.push([p,m])}
  }
  for(const m of models)for(const b of m.member)
   for(const p of models)if(p!==m&&p.member.includes(b))connect(m,p);
  return {graph,overlaps};
 }

 // Only physical proximity / confirmed overlap, never transitive group membership.
 function nearest(active,models,overlaps,exclude=new Set()){
  const explicit=m=>overlaps.some(([a,b])=>(a===active&&b===m)||(b===active&&a===m));
  const candidates=[];
  for(const m of models){
   if(m===active||exclude.has(m)||active.member.some(b=>m.member.includes(b)))continue;
   const linked=explicit(m);
   for(const a of active.route)for(const b of m.route)if(a.artery===b.artery){
    if(active.section&&m.section&&active.section!==m.section)continue;
    const ac=(a.from+a.to)/2,bc=(b.from+b.to)/2,dist=Math.max(a.from-b.to,b.from-a.to,0);
    // Ambiguous equal thirds without selected overlap do not imply adjacency.
    if(!linked&&(Math.abs(ac-bc)<.01||dist>.46||Math.min(a.to,b.to)>Math.max(a.from,b.from)+.01))continue;
    const dir=bc===ac?(m.order<active.order?-1:1):bc<ac?-1:1;
    candidates.push({m,dir,linked,dist,gap:Math.abs(bc-ac)});
   }
  }
  candidates.sort((a,b)=>Number(b.linked)-Number(a.linked)||a.dist-b.dist||a.gap-b.gap||Math.abs(a.m.order-active.order)-Math.abs(b.m.order-active.order)||compare(a.m,b.m));
  return [...new Set([-1,1].map(dir=>candidates.find(c=>c.dir===dir)?.m).filter(Boolean))];
 }
 // Cutoff metadata never adds an implant or a physical edge.
 function markCutoffs(scene,all,overlaps,focusIds){
  if(focusIds==null)return;
  const active=new Set((Array.isArray(focusIds)?focusIds:[focusIds]).map(String));
  const visible=new Set(scene.implants.flatMap(i=>i.members.map(m=>String(m.id))));
  const live=all.filter(m=>visible.has(String(m.id)));
  scene.cutoffs=[];
  const station=(m,r)=>{
   if(m.target&&m.k===r.artery){
    // The pre-projection transition parent is provisionally extended to END
    // for the junction. Its actual selected station is not that midpoint.
    const selected=q=>$$(q,m.card).flatMap((x,i)=>x.checked?[i]:[]);
    const z=selectedStations(selected(".es"),selected(".egb"),m.coverage[r.artery]||[0]);
    return z.from+z.to;
   }
   return r.from+r.to;
  };
  for(const near of live)for(const omitted of all.filter(m=>!visible.has(String(m.id)))){
   if(near.section&&omitted.section&&near.section!==omitted.section)continue;
   for(const b of near.route)for(const c of omitted.route){
    if(b.artery!==c.artery)continue;
    const bc=station(near,b),cc=station(omitted,c),dir=Math.sign(cc-bc);
    // An ambiguous equal-third selection never invents axial direction.
    if(!dir||live.some(m=>m!==near&&m.route.some(a=>a.artery===b.artery&&dir*(station(m,a)-bc)>0)))continue;
    const linked=overlaps.some(([a,d])=>a===near&&d===omitted||d===near&&a===omitted);
    const contiguous=linked&&nearest(near,all,overlaps).includes(omitted)&&!active.has(String(near.id));
    const implant=scene.implants.find(i=>i.members.some(m=>String(m.id)===String(near.id))),r=implant?.route.find(r=>r.artery===b.artery);
    if(!r)continue;
    const current=scene.cutoffs.find(x=>x.r===r&&x.dir===dir);
    if(current){if(contiguous)current.mesh=true;continue}
    scene.cutoffs.push({r,dir,implant,mesh:contiguous});
   }
  }
 }
 function component(active,graph,visited){
  const list=[active];visited.add(active);
  for(const m of list)for(const n of graph.get(m))
   if(!visited.has(n)){list.push(n);visited.add(n)}
  return list;
 }
 function sameThird(a,b){
  return !a.linked&&!b.linked&&!a.ostial&&!b.ostial&&
   !a.anastomosis&&!b.anastomosis&&!a.target&&!b.target&&a.k===b.k&&
   a.section===b.section&&a.location!==null&&a.location===b.location;
 }

 const branchFamily=k=>k==="tr"?["pm","ov"]:XB[k]||[];
 const isOm=k=>["vtk","vtk2","vtk3"].includes(k);
 const localNumbered=k=>["dv","dv2","dv3","vtk","vtk2","vtk3"].includes(k);
 const branchStation=(stem,k)=>2.6+Math.max(0,branchFamily(stem).indexOf(k))*.53;
 const branchDirection=(stem,k)=>({
  tr:{pm:-1,ov:1},pm:{dv:-1,dv2:-1,dv3:-1},
  ov:{vtk:-1,vtk2:-1,vtk3:-1,zbvo:-1,zmo:-1},
  pka:{zbv:-1,zbv2:-1,zbv3:-1,zmzhv:1}
 }[stem]?.[k]||1);

 // Nearby separate implants are context, not additional bifurcation members or evidence of overlap.
 const isContext=(model,stem,branch)=>!model.linked&&branch&&parent(branch)===stem&&
  model.route[0].artery===branch&&model.route.length===1;
 const proximalLadFork=(models,stem,branch,tech)=>stem==="pm"&&branch==="dv"&&
  ["prov","T","tt","rT","rtt"].includes(tech)&&models.some(m=>m.route.length===1&&
   m.route[0].artery==="pm"&&m.route[0].ostial&&m.route[0].to<=1.8);
 function buildAnatomy(models, required=[], fixedStem="", proximalFork=false){
  const used=new Set([...required,...models.flatMap(m=>m.route.map(r=>r.artery))]);
  for(const m of models){
   const upstream=parent(m.k);
   // An ostial device in the local LAD/LCx card starts at that root.
   // Do not turn it into an LM fork unless a rendered route actually uses LM.
   if(m.ostial&&upstream&&available(upstream)&&
     !(upstream==="tr"&&fixedStem===m.k))used.add(upstream);
   for(const b of m.member)for(const k of b.arteries)if(available(k))used.add(k);
  }
  for(const k of used){
   const p=parent(k);
   if(p&&used.has(p)&&terminal(p))
    for(const s of (p==="tr"?["pm","ov"]:["zbv","zmzhv"]))if(available(s)&&parent(s)===p)used.add(s);
  }
  // Ordinary local forks depict only actual required branches and route context.
  // LM/RCA terminal forks keep their established anatomy; visible diagnostic
  // siblings alone are never evidence of another local implant or junction.
  if(fixedStem&&!["pm","ov"].includes(fixedStem))for(const k of branchFamily(fixedStem))if(available(k)&&anatomyTransitionCompatible(fixedStem,k))used.add(k);
  const nodes=[...used].sort().map(k=>({k,name:name(k),children:[],at:null,limit:END}));
  const byKey=new Map(nodes.map(n=>[n.k,n]));
  const roots=[];
  for(const n of nodes){
   const p=byKey.get(parent(n.k));
   if(!p){roots.push(n);continue}
   p.children.push(n);
   const arrivals=models.filter(m=>m.target===n.k);
   // Stations are representative, not measurements. For the selected proximal
   // LAD scenario, depict the first diagonal inside the diagnosed proximal span
   // without lengthening the implant or changing any recorded coordinates.
   const station=proximalFork&&p.k==="pm"&&n.k==="dv"?1.5:branchStation(p.k,n.k);
   n.at=terminal(p.k)?END:fixedStem?station:Math.min(5.8,Math.max(station,
    ...arrivals.map(m=>m.route[0].from+.8)));
   const extent=Math.max(0,...models.flatMap(m=>m.route.filter(r=>r.artery===n.k).map(r=>r.to)));
   n.limit=Math.min(END,Math.max(2.55,extent+.42));
  }
  for(const n of nodes){
   if(fixedStem)n.limit=END;else if(n.children.length)n.limit=Math.max(n.limit,...n.children.map(c=>Math.min(END,c.at+.35)));
   n.children.sort((a,b)=>a.at-b.at||(a.k==="pm"||a.k==="zbv"?-1:b.k==="pm"||b.k==="zbv"?1:a.k.localeCompare(b.k)));
  }
  return {nodes,roots,fixed:!!fixedStem};
 }

 // An independent ostial numbered daughter may show the actual parent mesh
 // passing its ostium, but not the unrelated sibling leg/group. This is a
 // presentation-only projection of an existing parent segment, not overlap.
 function ostialParentContext(active,models){
  if(active.linked||active.route.length!==1||!active.ostial||!localNumbered(active.k))return [];
  const stem=parent(active.k),at=branchStation(stem,active.k);
  return models.filter(m=>m!==active&&m.complete).flatMap(m=>{
   const r=m.route.find(r=>r.artery===stem);if(!r)return [];
   // Crossing routes extend to END provisionally. Respect their actual
   // daughter origin instead of treating all parent thirds as covered.
   const end=m.target&&m.k===stem?branchStation(stem,m.target):r.to;
   if(r.from>at||end<at||end<=r.from)return [];
   return [{...m,k:stem,target:"",route:[{...r,to:end}],member:[],linked:false,overlap:false,ostial:false}];
  }).sort((a,b)=>Math.abs((a.route[0].from+a.route[0].to)/2-at)-Math.abs((b.route[0].from+b.route[0].to)/2-at)||compare(a,b)).slice(0,1);
 }

 function buildScene(models,overlaps,anatomy,separate=false){
  const implants=[],byModel=new Map(),edges=[];
  const direct=new Map(models.map(m=>[m,new Set()]));
  for(const [a,b] of overlaps)if(direct.has(a)&&direct.has(b)&&sameThird(a,b)){
   direct.get(a).add(b);direct.get(b).add(a);
  }
  const visited=new Set();
  for(const m of models)if(!visited.has(m)){
   const sameLocation=component(m,direct,visited);
   const filled=sameLocation.filter(n=>n.complete);
   const slots=separate?sameLocation.map(n=>[n]):[...sameLocation.filter(n=>!n.complete).map(n=>[n]),...(filled.length?[filled]:[])];
   for(const members of slots){
    const first=members[0],route=first.route.map(r=>({...r}));
    if(first.target){const child=anatomy.nodes.find(n=>n.k===first.target);route[0].to=child.at;route[0].junction=true}
    const implant={members,route};
    implants.push(implant);
    for(const n of members)byModel.set(n,implant);
   }
  }
  for(const [a,b] of overlaps){
   const A=byModel.get(a),B=byModel.get(b);
   if(!A||!B||A===B||a.member.some(x=>b.member.includes(x)))continue;
   const shared=A.route.flatMap(u=>B.route.filter(v=>v.artery===u.artery).map(v=>({u,v})));
   const pair=shared.find(({u,v})=>u.artery===(b.target||b.k)&&edge(u,v))||
    shared.find(({u,v})=>edge(u,v))||shared[0];
   if(pair)edges.push({...pair,bifurcation:a.linked||b.linked});
  }
  return {anatomy,implants,edges,byModel};
 }

 // The local 190-unit reference is M8 43H182 M80 43L118 19H182.
 // Bifurcation figures are illustrative: only actual topology and the ostial
 // origin flag enter this projection, never selected thirds, length or pressure.
 function bifProjection(scene,topology,roles,localAxes=true){
  scene.projection={topology,roles,localAxes};
  return scene;
 }
 function projectBifRoutes(scene,axes){
  const cfg=scene.projection;if(!cfg)return;
  const {topology:t,roles}=cfg,stem=axes.get(t.stem),child=axes.get(t.branch);
  if(!stem||!child)return;
  const fork=child.at,unit=stem.unit,local=["pm","ov"].includes(t.stem);
  const ppx=(v)=>Math.max(0,Math.min(stem.limit,fork+v/unit));
  const main=roles.find(x=>x.role==="main"),side=roles.find(x=>x.role==="side");
  const mainImpl=main&&scene.byModel.get(main.model),sideImpl=side&&scene.byModel.get(side.model);
  const originalMain=mainImpl?.route.find(r=>r.artery===t.stem);
  const shaftStart=local?(originalMain?.ostial?0:ppx(-49)):(originalMain?.ostial?0:Math.max(0,stem.limit*.18));
  const shaftShift=local&&originalMain?.ostial?Math.max(0,ppx(-49)*unit):0;
  // Keep the side continuation large enough to remain visible even on the
  // outermost fan branch. Distal endpoints are fixed per template, not mm.
  const daughterEnd=(a,role)=>{
   const x0=a.point(0)[0],desired=(role==="main"?148:144)-(role==="main"&&a.at!==null?shaftShift:0);
   const xb=a.point(a.bend)[0],x=Math.min(a.point(a.limit)[0]-10,Math.max(x0+34,xb+9,desired));
   return Math.min(a.limit,Math.max(.35,(x-x0)/a.unit));
  };
  const distalStemEnd=role=>{
   const length=(role==="main"?68:64)-(role==="main"?shaftShift:0);
   return ppx(Math.max(34,length));
  };
  const tap=t.tech==="T"||t.tech==="rT",notap=t.tech==="tt"||t.tech==="rtt",crush=t.tech==="crush"||t.tech==="dk";
  const protrusion=tap||crush?2:0;
  const clip=(r,from,to,junction=false)=>{r.from=from;r.to=to;if(junction)r.junction=true;else delete r.junction;return r};
  const leg=(original,artery)=>original.find(r=>r.artery===artery)||{artery,from:0,to:0,ostial:true};
  const draw=(implant,role)=>{
   if(!implant)return;
   const source=implant.route,tip=source.at(-1),first=source[0],target=t[role];
   const shaft=source.find(r=>r.artery===t.stem),a=axes.get(target);
   // Actual route and identity govern eligible legs. Never manufacture a
   // clinical crossing for a wrongly selected or unavailable artery.
   if(!a||!tip||tip.artery!==target)return;
   if(role==="main"){
    if(target===t.stem&&source.length===1){implant.route=[clip(shaft,shaftStart,distalStemEnd("main"))];return}
    if(source.length>1&&shaft){
     implant.route=[clip(shaft,shaftStart,a.at,true),clip(leg(source,target),0,daughterEnd(a,"main"))];return;
    }
    // A prior main already exists, or a separately selected pure daughter.
    if(source.length===1)implant.route=[clip(tip,0,daughterEnd(a,"main"))];
    return;
   }
   if(target===t.stem&&local&&source.length===1){
    const from=t.tech==="cul"?shaftStart:ppx(notap?4:-protrusion);
    implant.route=[clip(tip,from,distalStemEnd("side"))];return;
   }
   if(target===t.stem||a.at===null)return;
   if(t.tech==="cul"&&mainImpl&&((shaft&&source.length>1)||(source.length===1&&parent(target)===t.stem))){
    // Shared proximal Culotte is a projection; recorded side route is unchanged.
    implant.route=[clip(shaft||leg(source,t.stem),shaftStart,a.at,true),clip(leg(source,target),0,daughterEnd(a,"side"))];return;
   }
   if(source.length===1&&parent(target)===t.stem&&(tap||notap||crush||t.tech==="cul")){
    const from=notap?Math.min(a.limit,4/a.unit):0;
    const tail=clip(tip,from,daughterEnd(a,"side"));
    implant.route=local&&protrusion?[{artery:t.stem,from:ppx(-protrusion),to:fork,ostial:true,junction:true},tail]:[tail];
    return;
   }
   if(source.length>1&&shaft){
    implant.route=[clip(shaft,shaftStart,a.at,true),clip(leg(source,target),0,daughterEnd(a,"side"))];
   }
  };
  draw(mainImpl,"main");draw(sideImpl,"side");
  // The actual overlap graph has already been resolved. Reuse its references
  // for external participants; only the projected participants' drawing changes.
  if(t.tech==="cul"&&mainImpl&&sideImpl){
   const a=mainImpl.route.find(r=>r.artery===t.stem),b=sideImpl.route.find(r=>r.artery===t.stem);
   if(a&&b&&Math.min(a.to,b.to)>Math.max(a.from,b.from)){
    scene.shared=[{device:side.model,artery:t.stem,from:Math.max(a.from,b.from),to:Math.min(a.to,b.to)}];
   }
  }
 }

 function layoutScene(scene){
  const axes=new Map();
  // More vertical stations are needed for a real nested LM fork. Keep the
  // ordinary 190x74 coordinate system unchanged when only one fork is visible.
  const nested=scene.anatomy.roots.some(r=>r.k==="tr"&&r.children.some(c=>c.children.length));
  const root=scene.anatomy.roots.length===1&&scene.anatomy.roots[0];
  const frame=scene.projection?.localAxes&&root&&["pm","ov"].includes(root.k)&&root.children.length&&
   root.k===scene.projection.topology.stem;
  const extra=frame?14*(root.children.length-1):nested?44:0,drawH=H+extra,axisBottom=57+extra;
  const lerp=(a,b,t)=>a+(b-a)*t;
  function axis(n,x,y,right,bottom){
   const terminalFork=terminal(n.k)&&n.children.length;
   const end=terminalFork?x+(right-x)*(n.k==="tr"?.28:.56):n.children.reduce((edge,c)=>{
    // Reserve room on the daughter axis, even for an origin in the
    // distal third. The parent still keeps all of its local stations.
    const reserve=Math.min((right-x)*.51,Math.max(46,c.limit*14));
    return Math.min(edge,x+(right-x-reserve)*n.limit/c.at);
   },right);
   const slope=n.at===null?0:bottom-y;
   const bend=scene.anatomy.fixed?Math.min(n.limit*.38,1.08):n.limit*.38;
   const point=u=>[lerp(x,end,u/n.limit),y+slope*Math.min(1,u/bend)];
   axes.set(n.k,{...n,point,bend,unit:(end-x)/n.limit});
   for(const c of n.children){
    const [cx,cy]=point(c.at);
    const ordinal=branchFamily(n.k).indexOf(c.k);
    const direction=branchDirection(n.k,c.k);
    const repeated=ordinal>=0&&ordinal<3&&n.children.some(sibling=>
     sibling!==c&&branchDirection(n.k,sibling.k)===direction);
    const multiOm=n.k==="ov"&&isOm(c.k)&&
     n.children.some(sibling=>sibling!==c&&isOm(sibling.k));
    const offset=terminalFork?(nested&&n.k==="tr"&&c.k==="ov"?33:14):
     multiOm?30-ordinal*10:repeated?32-ordinal*11:18;
    const dest=Math.max(18,Math.min(axisBottom,cy+direction*offset));
    axis(c,cx,cy,Math.max(cx+17,right),dest);
   }
  }
  if(frame){
   const children=[...root.children].sort((a,b)=>branchFamily(root.k).indexOf(a.k)-branchFamily(root.k).indexOf(b.k));
   const stemY=43+extra,unit=174/END;
   axes.set(root.k,{...root,limit:END,point:u=>[8+unit*u,stemY],bend:0,unit});
   for(const [i,c] of children.entries()){
    const x=80+(i-(children.length-1)/2)*22,y=19+14*i,span=182-x,du=span/END;
    const slope=stemY-y,dx=Math.min(span-12,slope*38/24),bend=dx/du;
    axes.set(c.k,{...c,at:(x-8)/unit,limit:END,bend,unit:du,
     point:u=>[x+du*u,stemY+(y-stemY)*Math.min(1,u/bend)]});
   }
   // Ordinary external transitions still use their selected axial spans;
   // only the endpoint at the drawn junction follows the common local grid.
   for(const i of scene.implants)for(const r of i.route)if(r.junction){
    const target=i.route[i.route.indexOf(r)+1]?.artery,a=axes.get(target);
    if(a)r.to=a.at;
   }
  }else for(const [i,root] of scene.anatomy.roots.entries()){
   const repeated=root.children.filter(c=>branchFamily(root.k).indexOf(c.k)<3).length>1;
   let y=scene.anatomy.roots.length===1?35:25+23*i;
   if(nested&&root.k==="tr")y=61;
   if(scene.anatomy.roots.length===1&&repeated&&root.k==="pm")y=52;
   if(scene.anatomy.roots.length===1&&root.k==="ov"&&
     root.children.some(c=>isOm(c.k)))y=52;
   axis(root,8,y,W-8,y);
  }

  // Standalone active geometry keeps its existing overlap calculation.
  // Its pale bifurcation pair is projected only after ordinary overlap zones.
  const physicalOrder=new Map([...scene.edges,...(scene.adjacent||[])].map(e=>[e,e.v.from+e.v.to>=e.u.from+e.u.to]));
  // A common bifurcation shaft can have a confirmed edge to one group
  // member and an unconfirmed adjacent reference to the other. The latter
  // must not change the already accepted selected-overlap picture.
  const projectedParts=new Set((scene.projection?.roles||[]).map(r=>scene.byModel.get(r.model)));
  const projectedPart=r=>scene.implants.some(i=>projectedParts.has(i)&&i.route.includes(r));
  const relative=(e,r)=>e.v===r?physicalOrder.get(e):!physicalOrder.get(e);
  const legacyTouch=e=>!!e.adjacent&&[e.u,e.v].some(r=>{
   const other=e.u===r?e.v:e.u;
   return !projectedPart(r)&&projectedPart(other)&&scene.edges.some(c=>{
    if(c.u!==r&&c.v!==r)return false;
    return projectedPart(c.u===r?c.v:c.u)&&relative(c,r)===relative(e,r);
   });
  });
  if(scene.projection?.localAxes)projectBifRoutes(scene,axes);
  // The chosen physical overlap stays short in the local illustration. Move
  // only the schematic exterior leg, never a clinical position or dimension.
  if(scene.localFocus&&scene.projection?.localAxes){
   const roles=scene.projection.roles;
   const owner=r=>scene.implants.find(i=>i.route.includes(r));
   const part=i=>i&&i.members.some(m=>roles.some(r=>r.model===m));
   const external=new Set();
   function meet(a,b,distal,confirmed=true,legacy=false){
    const ax=axes.get(a.artery),len=b.to-b.from;
    if(!ax||b.junction||b.ostial||len<=0)return;
    const cap=confirmed?Math.min(4/ax.unit,.14*(a.to-a.from),.14*len):legacy?0:-5/ax.unit;
    if(confirmed&&cap<=0)return;
    const shared=Math.min(a.to,b.to)-Math.max(a.from,b.from);
    // A selected overlap remains unchanged. An unchecked adjacent pair
    // must not be snapped together: preserve any existing visible gap,
    // otherwise leave a small schematic strip of bare vessel.
    if(!confirmed&&!legacy&&(distal?b.from-a.to:a.from-b.to)>=-cap-.01){external.add(b);return}
    if(confirmed&&shared>=0&&shared<=cap+.01&&(distal?b.to>a.to+8/ax.unit:b.from<a.from-8/ax.unit)){external.add(b);return}
    if(distal){b.from=Math.max(0,a.to-cap);b.to=b.from+len;ax.limit=Math.max(ax.limit,b.to+.4)}
    else{
     b.to=Math.min(ax.limit,a.from+cap);b.from=Math.max(0,b.to-len);
     // Keep the accepted proximal framing; extend the axis only if there
     // would otherwise be no leg left to depict.
     if(!confirmed&&!legacy&&b.to-b.from<Math.min(len,8/ax.unit)){b.from=b.to-Math.min(len,8/ax.unit);ax.start=Math.min(0,b.from-.35)}
    }
    external.add(b);
   }
   for(const e of [...scene.edges,...(scene.adjacent||[])]){
    const pu=owner(e.u),pv=owner(e.v);
    if(part(pu)===part(pv))continue;
    const a=part(pu)?e.u:e.v,b=part(pu)?e.v:e.u;
    meet(a,b,part(pu)?physicalOrder.get(e):!physicalOrder.get(e),!e.adjacent,legacyTouch(e));
   }
   // Only the immediate external neighbour of the focus, not a component.
   for(const e of [...scene.edges,...(scene.adjacent||[])]){
    const {u,v,adjacent}=e;if(part(owner(u))||part(owner(v)))continue;
    if(external.has(u)&&!external.has(v))meet(u,v,physicalOrder.get(e),!adjacent);
    else if(external.has(v)&&!external.has(u))meet(v,u,!physicalOrder.get(e),!adjacent);
   }
  }
  const zones=[];
  for(const {u,v,bifurcation} of scene.edges){
   const {unit}=axes.get(u.artery);
   if(unit<=0)continue;
   const incoming=r=>r.ostial&&scene.implants.some(m=>m.route[1]===r);
   const [a,b]=incoming(u)?[u,v]:incoming(v)?[v,u]:u.from+u.to<=v.from+v.to?[u,v]:[v,u];
   const cap=Math.min(4/unit,.14*Math.min(a.to-a.from,b.to-b.from));
   if(scene.localFocus&&!scene.projection&&a.from===b.from&&a.to===b.to&&cap>0&&!a.ostial&&!b.ostial){
    const mid=(a.from+a.to)/2;a.to=mid+cap/2;b.from=mid-cap/2;
   }
   if(cap<=0)continue;
   // Mark confirmed adjacent implants at the boundary without moving the meshes.
   if(bifurcation&&!a.junction&&!b.ostial&&a.to<=b.from){
    const split=(a.to+b.from)/2;
    if(split>a.from+cap&&split<b.to-cap){
     zones.push({artery:a.artery,from:split-cap/2,to:split+cap/2,anchored:false,segments:[a,b]});
     continue;
    }
   }
   // An explicitly ostial device retains its selected span. The shared
   // area is indicated by strokes, not by moving either implant.
   const anchored=!!scene.preserve||[a,b].some(r=>r.ostial&&!incoming(r));
   if(!anchored&&incoming(a)&&!b.ostial&&!b.junction&&b.from<a.to){
    const split=Math.min(a.to,Math.max(8/unit,a.to*.51));
    a.to=split+cap/2;b.from=split-cap/2;
   }else if(!anchored&&!a.junction&&!b.ostial&&a.to<b.to&&a.from<b.to){
    const split=(a.to+b.from)/2;
    if(split>a.from+cap&&split<b.to-cap){a.to=split+cap/2;b.from=split-cap/2}
   }
   const from=Math.max(a.from,b.from),to=Math.min(a.to,b.to);
   if(to>from&&(anchored||to-from<=cap+.01))zones.push({artery:a.artery,from,to,anchored,segments:[a,b]});
  }
  if(scene.projection&&!scene.projection.localAxes){
   projectBifRoutes(scene,axes);
   if(scene.localFocus&&scene.projection.topology.stem==="pka"){
    const moved=new Set();
    function repair(a,b,distal,force=false,confirmed=true,legacy=false){
     const ax=axes.get(a.artery);if(!ax||b.ostial||b.junction)return;
     const len=b.to-b.from,extension=distal?b.to-a.to:a.from-b.from;
     if((confirmed||legacy)&&!force&&extension*ax.unit>=Math.max(8,len*ax.unit*.33))return;
     const cap=confirmed?Math.min(4/ax.unit,.14*(a.to-a.from),.14*len):legacy?0:-5/ax.unit;
     if(confirmed&&cap<=0)return;
     if(!confirmed&&!legacy&&(distal?b.from-a.to:a.from-b.to)>=-cap-.01)return;
     if(distal){b.from=a.to-cap;b.to=b.from+len;ax.limit=Math.max(ax.limit,b.to+.4)}
     else{b.to=a.from+cap;b.from=b.to-len;ax.start=Math.min(0,b.from-.35)}
     for(let i=zones.length-1;i>=0;i--)if(zones[i].segments.includes(a)&&zones[i].segments.includes(b))zones.splice(i,1);
     const from=Math.max(a.from,b.from),to=Math.min(a.to,b.to);
     if(to>from)zones.push({artery:a.artery,from,to,anchored:true,segments:[a,b]});
     moved.add(b);
    }
    const part=r=>scene.implants.some(i=>i.route.includes(r)&&i.members.some(m=>scene.projection.roles.some(x=>x.model===m)));
    for(const e of [...scene.edges,...(scene.adjacent||[])]){
     const u=part(e.u),v=part(e.v);if(u===v)continue;
     repair(u?e.u:e.v,u?e.v:e.u,u?physicalOrder.get(e):!physicalOrder.get(e),false,!e.adjacent,legacyTouch(e));
    }
    // Real order is captured before projecting. Re-align the other immediate
    // external neighbour only when the projected group moved its neighbour.
    for(const e of [...scene.edges,...(scene.adjacent||[])]){
     if(part(e.u)||part(e.v)||moved.has(e.u)===moved.has(e.v))continue;
     const u=moved.has(e.u);
     repair(u?e.u:e.v,u?e.v:e.u,u?physicalOrder.get(e):!physicalOrder.get(e),true,!e.adjacent);
    }
   }
  }
  const cutoffs=(scene.cutoffs||[]).filter(({r,dir})=>!scene.implants.some(i=>i.route.some(q=>q!==r&&q.artery===r.artery&&(dir>0?q.to>r.to+.01:q.from<r.from-.01))));
  for(let i=cutoffs.length-1;i>=0;i--){
   const c=cutoffs[i],{r,dir,mesh}=c,ax=axes.get(r.artery);
   const endpoint=dir>0?r.to:r.from,gap=mesh?0:Math.max(.5,18/ax.unit);
   const station=endpoint+dir*gap;
   // Do not crop a real visible junction or hide another local branch.
   if(ax.children.some(ch=>dir>0?ch.at>station:ch.at<station)){cutoffs.splice(i,1);continue}
   c.station=station;
   if(dir>0)ax.limit=station;else ax.start=station;
  }
  const coord=p=>p.map(x=>+x.toFixed(2)).join(" ");
  const points=r=>{
   const a=axes.get(r.artery),bend=a.bend;
   return [r.from,...(r.from<bend&&bend<r.to?[bend]:[]),r.to].map(a.point);
  };
  const path=ps=>ps.length?"M"+ps.map(coord).join("L"):"";
  const route=rs=>path(rs.flatMap(points));
  const drawX=Math.min(0,...[...axes.values()].map(a=>a.point(a.start||0)[0]-8));
  const drawW=Math.max(W,...[...axes.values()].map(a=>a.point(a.limit)[0]+8))-drawX;
  return {axes,route,points,path,zones,drawH,drawW,drawX,cutoffs,localFrame:!!frame};
 }

 const numberLayoutCache=new Map();
 let numberLabelMeasure=null;
 function renderSceneSVG(scene,layout,active,id,options=null){
  const selected=scene.byModel.get(active);
  const drawW=layout.drawW||W,drawX=layout.drawX||0;
  const drawH=layout.drawH||H,extra=drawH-H,height=options?drawH+4:drawH;
  const participants=options?.participants;
  const blueModel=m=>options?.focusId!=null?m.members.some(p=>String(p.id)===String(options.focusId)):
   options?.focusRole?m.members.some(p=>p.role===options.focusRole):participants?m.members.some(p=>participants.has(p)):m===selected;
  const focused=options?.focusId!=null||!!options?.focusRole;
  const modelInk=model=>{const label=options?.labels.get(model),role=label?.role;return label?.ink||(role==="side"?"#a64b00":role==="main"?"#145a98":model.card?.style.getPropertyValue("--sc")||"#145a98")};
  const roleColor=r=>[...options?.labels.values()||[]].find(l=>l.role===r)?.ink||(r==="side"?"#a64b00":"#145a98");
  const badges=[],meshObstacles=[],axisObstacles=[],labelBoxes=[],deviceRoutes=new Map();
  const addObstacles=(points,r,list=meshObstacles)=>{for(let i=1;i<points.length;i++)list.push({a:points[i-1],b:points[i],r})};
  const segmentDistance=(x,y,{a,b})=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)};
  const boxDistance=(x,y,b)=>Math.hypot(Math.max(b.left-x,0,x-b.right),Math.max(b.top-y,0,y-b.bottom));
  const clearance=(x,y,list)=>{let min=Infinity;for(const o of list)min=Math.min(min,segmentDistance(x,y,o)-o.r);return min};

  const path=(d,attrs)=>'<path d="'+d+'" '+attrs+'/>';
  const defs=[],vessels=[],ticks=[],ghost=[],main=[],side=[],markers=[];
  const cutoffMasks=new Map();
  for(const [i,c] of (layout.cutoffs||[]).entries()){
   const {r,dir}=c,ax=layout.axes.get(r.artery),[x]=ax.point(c.station),end=x+dir*1.5,start=x-dir*12,key=id+"-cut-"+i;
   defs.push('<linearGradient id="'+key+'-gradient" gradientUnits="userSpaceOnUse" x1="'+start+'" x2="'+end+'" y1="0" y2="0"><stop offset="0" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="'+key+'" maskUnits="userSpaceOnUse" x="'+drawX+'" y="0" width="'+drawW+'" height="'+drawH+'"><rect x="'+drawX+'" y="0" width="'+drawW+'" height="'+drawH+'" fill="url(#'+key+'-gradient)"/></mask>');
   if(!cutoffMasks.has(r.artery))cutoffMasks.set(r.artery,[]);
   cutoffMasks.get(r.artery).push({key,implant:c.mesh?c.implant:null});
  }
  for(const a of layout.axes.values()){
   const axisRange={artery:a.k,...range(a.start||0,a.limit)};
   const d=layout.route([axisRange]);addObstacles(layout.points(axisRange),6.25,axisObstacles);
   const cut=cutoffMasks.get(a.k)||[];
   vessels.push(cut.map(c=>'<g data-cutoff-axis="'+a.k+'" mask="url(#'+c.key+')">').join("")+path(d,'stroke="#aabfce" stroke-width="12.5" stroke-linecap="round"'+(options?' data-artery-axis="'+a.k+'"':"")),
    path(d,'stroke="#e6eff5" stroke-width="10.8" stroke-linecap="round"')+'</g>'.repeat(cut.length));
   for(const u of [2,4])if(u>(a.start||0)&&u<a.limit){
    const [x,y]=a.point(u);
    ticks.push(cut.map(c=>'<g mask="url(#'+c.key+')">').join("")+path("M"+x.toFixed(2)+" "+(y+7).toFixed(2)+"v2.6",'stroke="#829caf" stroke-width=".8"')+'</g>'.repeat(cut.length));
   }
  }
  for(const [i,m] of scene.implants.entries()){
   const on=blueModel(m),key=id+"-"+i;
   const sharedSide=focused&&on&&m.members.some(p=>(scene.shared||[]).some(z=>z.device===p));
   const meshRoute=sharedSide?m.route.filter(r=>!(scene.shared||[]).some(z=>z.artery===r.artery&&r.from>=z.from-.01&&r.to<=z.to+.01)):m.route;
   const visibleRoute=meshRoute.length?meshRoute:m.route;
   const d=layout.route(visibleRoute),routePoints=visibleRoute.flatMap(layout.points);addObstacles(routePoints,6.0);
   const p=m.members[0];deviceRoutes.set(p.id,routePoints);const label=options?.labels.get(p),interactive=!!label?.role&&!!participants?.has(p)&&options?.focusId==null,attrs=interactive?' data-mesh="'+label.role+'"'+(label.number?' data-number="'+label.number+'"':""):"";
   const link=label?.card?' data-bfgo="'+label.card+'"':"";
   const sideRole=on&&label?.role==="side";
   const ink=on?modelInk(p):"#8ca9ba";
   const pat=on?(label?.role==="side"?"amber":label?.role==="main"?"blue":"own"):"pale";
   if(label?.number){
    const end=m.route.at(-1),anchor=layout.axes.get(end.artery).point(end.to);
    badges.push({...label,ink,anchor,device:p.id,interactive});
   }
   defs.push('<mask id="'+key+'" maskUnits="userSpaceOnUse" x="'+drawX+'" y="0" width="'+drawW+'" height="'+drawH+'">'+
    path(d,'stroke="white" fill="none" stroke-width="7.5" stroke-linejoin="round"')+'</mask>');
   const contours=on?[]:layout.zones.filter(z=>z.anchored&&m.route.some(r=>z.segments.includes(r)))
    .map(z=>{addObstacles(layout.points(z),7);return path(layout.route([z]),'class="sm-context-contour" stroke="#8ca9ba" stroke-width="14" stroke-linejoin="round"')});
   if(label?.role==="side")for(const z of (scene.shared||[]).filter(z=>z.device===p)){
    const stations=layout.points(z);
    const walls=[-5.8,5.8].map(offset=>{const pts=stations.map(([x,y])=>[x,y+offset]);addObstacles(pts,1.125);return layout.path(pts)}).join("");
    markers.push(path(walls,'class="sm-shared-contour" stroke="'+ink+'" stroke-width="2.25" stroke-dasharray="3 2" pointer-events="none"'));
   }
   const endRoute=meshRoute.length?meshRoute:m.route;
   const ends=endRoute.slice(0,1).concat(endRoute.slice(-1)).map((r,j)=>{
    const points=layout.points(r),[x,y]=j?points.at(-1):points[0];
    if(!label)return path("M"+x.toFixed(2)+" "+(y-5).toFixed(2)+"v10",'stroke="'+ink+'" stroke-width="1"');
    const [adjX,adjY]=j?points.at(-2):points[1],length=Math.hypot(adjX-x,adjY-y)||1;
    const dx=(y-adjY)*5.1/length,dy=(adjX-x)*5.1/length;
    return path(layout.path([[x-dx,y-dy],[x+dx,y+dy]]),'stroke="'+ink+'" stroke-width="1"');
   }).join("");
   const drawing='<g class="'+(on?"sm-active":"sm-ghost")+'" data-devices="'+m.members.map(n=>n.id).join(",")+'"'+attrs+link+(label?' pointer-events="none"':"")+'>'+contours.join("")+
    path(d,'stroke="'+ink+'" stroke-width="10.2" stroke-linejoin="round"')+
    path(d,'stroke="'+(on?(sideRole?"#ffe0a6":"#d4e9fb"):"#e6eff5")+'" stroke-width="8.5" stroke-linejoin="round"')+
    '<rect x="'+drawX+'" width="'+drawW+'" height="'+drawH+'" fill="url(#'+id+"-"+pat+')" mask="url(#'+key+')" />'+
    ends+(interactive?path(d,'class="sm-hit" stroke="transparent" stroke-width="10.2" fill="none" pointer-events="stroke"'): "")+'</g>';
   const cut=[...cutoffMasks.values()].flat().filter(c=>c.implant===m);
   (on?(sideRole?side:main):ghost).push(cut.length&&!on?cut.map(c=>'<g data-cutoff-mesh="'+m.members[0].id+'" mask="url(#'+c.key+')">').join("")+drawing+'</g>'.repeat(cut.length):drawing);
  }
  for(const z of layout.zones){
   const offset=z.anchored?8:6.6,p=layout.points(z);
   const strokes=[-offset,offset].map(d=>{const pts=p.map(([x,y])=>[x,y+d]);addObstacles(pts,.5);return layout.path(pts)}).join("");
   markers.push(path(strokes,'class="sm-overlap" stroke="#8ca9ba" stroke-width="1" stroke-dasharray="1.25 .9"'));
  }
  if(options)markers.push(options.decorate?.(layout)||"");
  const nodes=[...layout.axes.values()], labels=[];
  for(const a of nodes){
   const isRoot=a.at===null,band=layout.localFrame?"upper":isOm(a.k)?extra?"lower":"upper":
    a.k==="ov"&&a.children.some(c=>isOm(c.k))?"lower":
    isRoot||a.point(a.limit)[1]<=35+extra/2?"upper":"lower";
   const [ex]=a.point(a.limit);
   labels.push({a,band,sort:isRoot?0:ex,active:scene.implants.some(m=>blueModel(m)&&(options?.focusRole?m.route.at(-1).artery===a.k:m.route.some(r=>r.artery===a.k)))});
  }
  const legend=["upper","lower"].flatMap(band=>{
   const rowLabels=labels.filter(l=>l.band===band).sort((a,b)=>a.sort-b.sort);
   return rowLabels.map(({a,active},i)=>{
    const slot=(drawW-12)/rowLabels.length,title=esc(a.name);
    let x=a.k==="tr"&&a.children.length&&!extra?37:drawX+6+slot*(i+.5),y=band==="upper"?12:69+extra;
    numberLabelMeasure ||= document.createElement("canvas").getContext("2d");
    if(numberLabelMeasure)numberLabelMeasure.font=(active?700:600)+" 12px system-ui, sans-serif";
    const measured=numberLabelMeasure?.measureText(a.name).width||a.name.length*9.5;
    const labelWidth=a.name.length*7>slot-6?slot-6:Math.max(8,a.name.length*8.2,measured+1);
    const boxAt=(cx,cy)=>({left:cx-labelWidth/2-1,right:cx+labelWidth/2+1,top:cy-12,bottom:cy+3});
    // A nested LM→LCx view has an upward local OM fork even though the
    // LCx itself branches downward from LM. Keep the OM name beside that
    // short upward limb, not in the lower upstream label band.
    if(isOm(a.k)&&!layout.localFrame&&extra&&a.at!==null){
     const [ex,ey]=a.point(a.limit),choices=[];
     for(let dx=-48;dx<=28;dx+=2)for(const dy of [-11,-12,-13,-14,-15,-16,-17,18,19,20,21,22]){
      const cx=ex+dx,cy=ey+dy,b=boxAt(cx,cy);
      if(b.left<drawX+1||b.right>drawX+drawW-1||b.top<0||b.bottom>height||
        labelBoxes.some(q=>q.left<b.right&&q.right>b.left&&q.top<b.bottom&&q.bottom>b.top))continue;
      let clear=true;for(let px=b.left;clear&&px<=b.right;px+=2)for(let py=b.top;py<=b.bottom;py+=2)if(clearance(px,py,meshObstacles)<.8||clearance(px,py,axisObstacles)<.25){clear=false;break}
      if(clear)choices.push({cx,cy,cost:Math.abs(dx)+Math.abs(dy)+(dy>0?12:0)});
     }
     choices.sort((a,b)=>a.cost-b.cost);if(choices.length){x=choices[0].cx;y=choices[0].cy}
    }
    labelBoxes.push(boxAt(x,y));
    const fit=a.name.length*7>slot-6?' textLength="'+(slot-6).toFixed(1)+'" lengthAdjust="spacingAndGlyphs"':"";
    return '<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+(active?(options?.focusRole?(roleColor(options.focusRole)):"var(--badge-anatomy-active,#132f49)"):"var(--badge-anatomy-muted,#4e697f)")+
     '" font-size="12" font-weight="'+(active?700:600)+'"'+fit+'><title>'+title+'</title>'+title+'</text>';
   });
  });
  const count=selected?.members.length||0;
  // Number callouts occupy existing whitespace, never the projected implant
  // meshes. Coordinates and viewBox remain exactly as before.
  const placed=[],clearanceGrid=new Map();
  function candidatesFor(r){
   if(clearanceGrid.has(r))return clearanceGrid.get(r);
   const list=[];
   for(let x=drawX+r+1;x<=drawX+drawW-r-1;x+=2)for(let y=r+1;y<=height-r-1;y+=2){
    if(clearance(x,y,meshObstacles)<r+.7||labelBoxes.some(b=>boxDistance(x,y,b)<r+.7))continue;
    list.push({x,y,r,axisPenalty:Math.max(0,r-clearance(x,y,axisObstacles))*3});
   }
   clearanceGrid.set(r,list);return list;
  }
  function chooseCallout(anchor,number){
   const [ax,ay]=anchor,large=String(number).length>1;
   const radii=large?[7,6.5,6,5.5]:[6.5,6,5.5,5];
   function leader(x,y,r){
    const dx=x-ax,dy=y-ay,len=Math.hypot(dx,dy),end=len-r-.7;
    if(end<=0)return null;
    let start=0,free=false;
    for(let t=0;t<=end;t+=.65){
     const u=ax+dx*t/len,v=ay+dy*t/len;
     if(clearance(u,v,meshObstacles)<.8){if(free)return null;start=t+.8}
     else if(t>start)free=true;
     if(t>start&&(labelBoxes.some(b=>boxDistance(u,v,b)<.8)||placed.some(p=>Math.hypot(u-p.x,v-p.y)<p.r+.8)))return null;
    }
    const from=Math.min(end,start);
    return [[ax+dx*from/len,ay+dy*from/len],[ax+dx*end/len,ay+dy*end/len]];
   }
   for(const r of radii){
    const candidates=[];
    for(const {x,y,axisPenalty} of candidatesFor(r)){
     if(placed.some(p=>Math.hypot(x-p.x,y-p.y)<r+p.r+1.4||p.leader&&segmentDistance(x,y,{a:p.leader[0],b:p.leader[1]})<r+1))continue;
     // Prefer empty background outside even the unstented part of a vessel;
     // the actual implanted meshes are hard obstacles, not a preference.
     const cost=Math.hypot(x-ax,y-ay)+axisPenalty;
     candidates.push({x,y,r,cost});
    }
    candidates.sort((a,b)=>a.cost-b.cost||a.y-b.y||a.x-b.x);
    for(const c of candidates){const l=leader(c.x,c.y,c.r);if(l&&(!focused||Math.hypot(l[1][0]-l[0][0],l[1][1]-l[0][1])>=2.0))return {...c,leader:l}}
   }
   // Explicit diagnostic marker if an exceptionally crowded schematic needs
   // acceptance attention; never silently omit a physical number.
   const r=radii.at(-1),positions=[];
   for(let x=drawX+r+1;x<=drawX+drawW-r-1;x+=2)for(let y=r+1;y<=height-r-1;y+=2){
    const score=Math.min(clearance(x,y,meshObstacles)-r,...labelBoxes.map(b=>boxDistance(x,y,b)-r),...placed.map(p=>Math.hypot(x-p.x,y-p.y)-r-p.r));
    positions.push({x,y,r,score,cost:Math.hypot(x-ax,y-ay)});
   }
   positions.sort((a,b)=>b.score-a.score||a.cost-b.cost);return {...positions[0],conflict:true};
  }
  if(focused)for(const b of badges){
   const pts=deviceRoutes.get(b.device)||[],others=[...deviceRoutes].filter(([id])=>id!==b.device).flatMap(([,ps])=>ps.slice(1).map((p,i)=>({a:ps[i],b:p,r:6})));
   // If the distal end lies in a shared overlap, attach the callout to an
   // exclusive portion of its OWN mesh rather than the other implant.
   if(clearance(...b.anchor,others)<1){
    const choices=[];
    for(let i=1;i<pts.length;i++)for(const t of [.2,.4,.6,.8]){
     const a=pts[i-1],z=pts[i],q=[a[0]+(z[0]-a[0])*t,a[1]+(z[1]-a[1])*t];
     if(clearance(...q,others)>2)choices.push(q);
    }
    choices.sort((a,c)=>Math.hypot(a[0]-b.anchor[0],a[1]-b.anchor[1])-Math.hypot(c[0]-b.anchor[0],c[1]-b.anchor[1]));
    if(choices.length)b.anchor=choices[0];
   }
  }
  badges.sort((a,b)=>a.number-b.number);
  const numberKey=JSON.stringify([focused,drawX,drawW,height,meshObstacles,axisObstacles,labelBoxes,badges.map(b=>[b.number,b.anchor])]);
  let numberLayout=numberLayoutCache.get(numberKey);
  if(!numberLayout){
   numberLayout=badges.map(b=>{const c=chooseCallout(b.anchor,b.number);placed.push(c);return c});
   numberLayoutCache.set(numberKey,numberLayout);
   if(numberLayoutCache.size>96)numberLayoutCache.delete(numberLayoutCache.keys().next().value);
  }
  const numbers=badges.map(({number,card,role,ink,anchor,device,interactive},i)=>{
   const {x,y,r,leader,conflict}=numberLayout[i];
   const font=String(number).length>1?r*1.35:r*1.57;
   return '<g class="sm-number" data-for-device="'+device+'" data-number="'+number+'"'+(conflict?' data-placement-conflict="true"':'')+
    (card?' data-bfgo="'+card+'" tabindex="0" role="link" aria-label="Перейти к стенту № '+number+'"':(interactive?' data-mesh="'+role+'"':'')+' aria-label="Стент № '+number+'"')+'>'+
    (leader?'<path class="sm-number-leader" d="'+layout.path(leader)+'" stroke="'+ink+'" stroke-width="1" fill="none" pointer-events="none"/>':"")+
    '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+ink+'" stroke="white" stroke-width=".65"/>'+
    '<text x="'+x+'" y="'+(y+font*.335)+'" text-anchor="middle" fill="white" font-size="'+font+'" font-weight="700">'+number+'</text></g>';
  }).join("");
  const badge=count>1?'<rect x="162" y="'+(57+extra)+'" width="23" height="15" rx="5" fill="#145a98"/>'+
   '<text x="173.5" y="'+(68+extra)+'" text-anchor="middle" fill="white" font-size="11" font-weight="700">×'+count+'</text>':"";
  const pattern=(mode,color)=>'<pattern id="'+id+'-'+mode+'" width="7" height="7" patternUnits="userSpaceOnUse">'+
   '<path d="M0 0L7 7M7 0L0 7" stroke="'+color+'" stroke-width="1" fill="none"/></pattern>';
  return '<svg viewBox="'+drawX+' 0 '+drawW+' '+height+'" width="100%" height="100%" '+(options?'class="stage2-scene" data-technique="'+options.tech+'" role="group" aria-label="'+esc(options.caption)+'"':'aria-hidden="true" focusable="false"')+' style="display:block;font-family:system-ui,sans-serif;aspect-ratio:'+W+'/'+height+'">'+
   '<defs>'+pattern("blue",roleColor("main"))+pattern("amber",roleColor("side"))+pattern("own",modelInk(scene.implants.find(blueModel)?.members[0]||{}))+pattern("pale","#8ba7ba")+defs.join("")+'</defs><g fill="none">'+
   vessels.join("")+ticks.join("")+ghost.join("")+side.join("")+main.join("")+markers.join("")+'</g>'+legend.join("")+badge+numbers+'</svg>';
 }

 const palettes=[{main:"#145a98",side:"#a64b00"},{main:"#3979ad",side:"#854000"}];
 function paletteIndex(card){
  const groups=$$(".srow .bifb").sort((a,b)=>Number(a.dataset.seq)-Number(b.dataset.seq));
  for(const g of groups)if(g.dataset.rolePalette==null){
   const assigned=groups.filter(x=>x!==g&&x.dataset.rolePalette!=null);
   g.dataset.rolePalette=String(assigned.length===1&&assigned[0].dataset.rolePalette==="0"?1:0);
  }
  const actual=groups.find(g=>g===card||card?.dataset.seq&&g.dataset.seq===card.dataset.seq);
  return actual?Number(actual.dataset.rolePalette)||0:groups.length===1&&groups[0].dataset.rolePalette==="0"?1:0;
 }
 const roleInk=(role,index=0)=>palettes[index===1?1:0][role];
 function roleOf(m,b){return m.card.dataset.bfPickRole||(m.route.at(-1).artery===b.main?"main":"side")}
 function dataModels(cards=$$(".srow .ent")){
  const bifs=(SEM.bif||[]).filter(b=>anatomyForkCompatible(b.el.dataset.src,b.bm,b.bs)).map(b=>{
   const el=RL(b.el),main=TRM(b.bm)?TRK(b.bm):b.bm;
   const stem=TRM(b.bm)?TB(b.bm):parent(main)===b.bs?b.bs:main,branch=main===stem?b.bs:main;
   return {id:el?.dataset.seq,palette:paletteIndex(el),members:(el?.dataset.mem||"").split(","),stem,branch,main,side:b.bs,tech:b.tech||$(".bt",el)?.value,el,
    arteries:[...new Set([stem,main,b.bs])].filter(Boolean)};
  });
  return resolveImplantRoutes(SEM.st||[],bifs,new Set(cards));
 }
 function labelOf(m){const b=m.member[0],role=b?roleOf(m,b):null;
  // genT has already published the actual protocol order (dataset.on).
  // The card's visible enum is painted by stRows *after* the group scene.
  const order=m.card?.dataset.on==null||!on_("stent")?900:+m.card.dataset.on;
  return {role,ink:role?roleInk(role,b.palette):null,number:order<900?order+1:null}}
 function bodySlot(card){
  const body=$(".er2",card),c=card.getBoundingClientRect(),r=body?.getBoundingClientRect(),scale=c.width/card.offsetWidth;
  if(!r?.height||!scale)return null;
  const target=card.offsetWidth>560?164:card.offsetWidth>480?148:132;
  const occupied=[...body.children].filter(e=>e.getBoundingClientRect().width&&getComputedStyle(e).visibility!=="hidden").map(e=>e.getBoundingClientRect());
  function at(width){
   const height=width*74/190,x=r.right-9*scale-width*scale,y=r.bottom-4*scale-height*scale;
   if(y<r.top+2*scale||occupied.some(a=>a.left<x+width*scale&&a.right>x&&a.top<y+height*scale&&a.bottom>y))return null;
   return {x,y,width,height};
  }
  for(let width=target;width>=64;width-=2)if(at(width))return{card,c,r,scale,width,at};
  return {card,c,r,scale,width:0,at};
 }
 function placeFocus(){
  // Same slot size in cards of the same column width. Fit the smallest
  // available right-body slot without moving any inputs or adding height.
  const slots=[...groups].map(([card,st])=>({st,slot:bodySlot(card)}));
  for(const {st,slot} of slots){
   if(!slot){st.el.style.cssText="visibility:hidden";continue}
   const {card,c,scale}=slot,w=Math.min(...slots.filter(x=>x.slot&&Math.abs(x.slot.card.offsetWidth-card.offsetWidth)<=2).map(x=>x.slot.width));
   const best=w&&slot.at(w);
   if(!best){st.el.style.cssText="visibility:hidden";st.el.dataset.slotConflict="true";continue}
   delete st.el.dataset.slotConflict;
   st.el.style.cssText="left:"+((best.x-c.left)/scale-card.clientLeft)+"px;top:"+((best.y-c.top)/scale-card.clientTop)+"px;width:"+best.width+"px;height:"+best.height+"px;visibility:visible";
  }
 }
 function repaint({models,cards,broken}){
  const {overlaps}=resolveOverlapGraph(models);
  const eligible=new Set(models.filter(m=>!m.card.matches("[data-dual-role]")&&(!m.linked||m.member.length)).map(m=>m.card));
  for(const card of cards){const m=models.find(m=>m.card===card),b=m?.member[0];
   card.classList.toggle("bif-focus",!!b&&eligible.has(card));
   if(b&&eligible.has(card)){card.dataset.focusRole=roleOf(m,b);card.dataset.focusPalette=String(b.palette)}else{delete card.dataset.focusRole;delete card.dataset.focusPalette}
  }
  for(const card of groups.keys())if(!eligible.has(card)){groups.get(card).observer?.disconnect();groups.get(card).el.remove();groups.delete(card)}
  for(const card of cards.concat(broken))if(!eligible.has(card))card.querySelector(":scope>.stent-mini")?.remove();
  for(const p of models.filter(m=>eligible.has(m.card))){
   const direct=nearest(p,models,overlaps),context=p.member[0]||direct.flatMap(m=>m.member)[0];
   const local=new Set([p,...direct]);
   if(context)for(const m of models)if(m.member.includes(context))local.add(m);
   const ids=[...local].map(m=>String(m.id));
   let html,key;
   if(context?.el&&context.branch&&parent(context.branch)===context.stem){
    const nums=models.filter(m=>m.member.includes(context)).map(m=>[labelOf(m).number,String(m.id)]);
    const d=STENT_MINI.sceneEngine.renderBif(context.el,context.tech,{nums,focusId:p.id,contextIds:ids,models,individual:true});
    html=d.html;key=d.key;
   }else{
    const parentContext=ostialParentContext(p,models).filter(m=>![...local].some(x=>x.id===m.id));
    const list=[...local,...parentContext].sort(compare),anatomy=buildAnatomy(list),edges=overlaps.filter(([a,b])=>local.has(a)&&local.has(b));
    const scene=buildScene(list,edges,anatomy,true);scene.localFocus=true;markCutoffs(scene,models,overlaps,p.id);
    const labels=new Map(list.map(m=>[m,labelOf(m)]));
    key=JSON.stringify([p.id,anatomy,list.map(m=>[m.id,m.route,m.complete,m.section,labelOf(m),m.card.style.getPropertyValue("--sc")]),edges.map(e=>e.map(m=>m.id)),scene.cutoffs?.map(c=>[c.r.artery,c.dir,c.implant.members[0].id,c.mesh])]);
    html=renderSceneSVG(scene,layoutScene(scene),p,"kag-st-mini-"+(++serial),
      {participants:new Set([p]),labels,focusId:p.id,tech:"ordinary",caption:"Схема стента"});
   }
   let st=groups.get(p.card);
   if(!st){let el=p.card.querySelector(":scope>.stent-mini");
    if(!el){el=document.createElement("span");el.className="stent-mini";el.setAttribute("aria-hidden","true");p.card.append(el)}
    st={el,host:el.shadowRoot||el.attachShadow({mode:"open"}),key:null};groups.set(p.card,st);if(window.ResizeObserver){st.observer=new ResizeObserver(()=>placeFocus(p.card,el));st.observer.observe($(".eh",p.card));st.observer.observe($(".er2",p.card))}
   }
   if(st.key!==key){st.host.innerHTML=html;st.key=key}
  }
  placeFocus();
 }
 document.addEventListener("click",e=>{if(e.target.closest?.("#zmp,#zmm,#zmr"))requestAnimationFrame(()=>{placeFocus()})});
 const updateMiniatures=(cards,broken)=>{
  if(!window.SEM)return;
  pending={models:dataModels(cards),cards,broken};
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;repaint(pending)});
 };
 return Object.assign(updateMiniatures,{sceneEngine:{parent,available,third,selectedStations,sideOstialRoute,resolveImplantRoutes,resolveOverlapGraph,buildAnatomy,buildScene,layoutScene,renderSceneSVG,isContext,proximalLadFork,bifProjection,nearest,markCutoffs,dataModels,labelOf,roleOf,paletteIndex,roleInk}});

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

const SB_=stBlocks(),IVK=[...new Set((window.IVL||[]).filter(x=>x.ph==="post"&&x.el&&x.el.isConnected&&$("#stent").checked&&(on("ivus")||on("oct"))).map(x=>x.k))],IVA={};{const cov=b=>{const ks=new Set();b.L.forEach(e=>{if(!e.closest)return;const sr=e.closest(".srow");if(!sr||!e.classList.contains("ent"))return;ks.add(sr.dataset.k);const q=c=>{const z=$(c,e);return z&&z.checked};if(q(".tr1")&&$(".trs",e))ks.add($(".trs",e).value);if(q(".etx")&&$(".exb",e)&&!unresolvedRcaTransition(e))ks.add($(".exb",e).value)});if(b.bf){const bm=$(".bm",b.bf).value,bs=$(".bs2",b.bf).value;if(TRM(bm)){ks.add(TB(bm));ks.add(TRK(bm))}else ks.add(bm);if(bs)ks.add(bs)}return ks};const SL=SB_.filter(b=>!b.f&&!b.ev&&b.L.some(e=>e.classList&&e.classList.contains("ent")&&!e.classList.contains("bap"))),CV=SL.map(cov);IVK.forEach(k=>{let i=CV.findIndex(c=>c.has(k));if(i<0){const sy=(ag(k)||{}).sys;i=SL.findIndex(b=>b.L.some(e=>e.closest&&(ag(e.closest(".srow").dataset.k)||{}).sys==sy))}if(i<0)i=0;if(SL[i]){const id=SL[i].id||SL[i].L[0].dataset.seq;(IVA[id]=IVA[id]||[]).push(k)}})}
const ivStrip=x=>{const ks=IVA[x.id||x.L[0].dataset.seq];if(!ks||!ks.length)return"";const m=IVOC()?"ОКТ":"ВСУЗИ";return`<span class="ivs" title="${m}: щелчок — параметры до / после стентирования">`+ks.map(k=>{const r=IVEXP(k);return`<span class="ivrw"><b>${m} ${BNm(k)}</b><button class="ivch${isNaN(r.msa)&&!r.dia?"":" on"}" data-ivk="${k}" data-ivph="post" tabindex="-1">после${isNaN(r.msa)?(r.dia?" · "+r.dia+" мм":""):isNaN(r.ex)?` · <span class="${r.ok===false?"bad":"ok"}">MSA ${IVN(r.msa)}</span>`:` · <span class="${r.ok===false?"bad":"ok"}">${Math.round(r.ex)}%</span>`}</button></span>`}).join("")+`</span>`};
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
const IVPL={iv:[["soft","мягкая (гипоэхогенная)","мягкая (гипоэхогенная) бляшка"],["fib","фиброзная","фиброзная бляшка"],["calc","кальцинированная","кальцинированная бляшка"],["ff","смешанная фиброзно-липидная","смешанная фиброзно-липидная бляшка"],["fc","смешанная фиброзно-кальцинированная","смешанная фиброзно-кальцинированная бляшка"],["att","с затуханием сигнала","бляшка с затуханием сигнала"]],oc:[["fib","фиброзная","фиброзная бляшка"],["lip","липидная","липидная бляшка"],["tcfa","тонкопокрышечная фиброатерома (покрышка < 65 мкм)","тонкопокрышечная фиброатерома"],["calc","кальцинированная","кальцинированная бляшка"],["lay","слоистая (заживающая)","слоистая (заживающая) бляшка"]]},IVX=[["rup","разрыв бляшки","разрыва бляшки"],["ero","эрозия","эрозии бляшки"],["nod","кальцинированный узел","кальцинированного узла"],["thr","тромб","тромба"]],IVATT="признак крупного некротического ядра и риска no-reflow",IVF=["rpd","rpa","rdd","rda","la","mla","ca","pl","x_rup","x_ero","x_nod","x_thr","msa","sop","soq","mod","pos","dia"];
