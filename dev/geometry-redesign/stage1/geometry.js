/* Presentation-only geometry. All axial stations are schematic, never mm. */
const STENT_MINI=(()=>{
 const W=190,H=74,END=6;
 const parent=k=>k==="pm"||k==="ov"?"tr":PAR[k]||"";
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
   const route=[{artery:o.k,from:origin,to:o.ean?5.85:to,ostial:!!o.ost}];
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

 function buildAnatomy(models){
  const used=new Set(models.flatMap(m=>m.route.map(r=>r.artery)));
  for(const m of models){
   if(m.ostial&&parent(m.k)&&available(parent(m.k)))used.add(parent(m.k));
   for(const b of m.member)for(const k of b.arteries)if(available(k))used.add(k);
  }
  for(const k of used){
   const p=parent(k);
   if(p&&used.has(p)&&terminal(p))
    for(const s of (p==="tr"?["pm","ov"]:["zbv","zmzhv"]))if(available(s))used.add(s);
  }
  const nodes=[...used].sort().map(k=>({k,name:name(k),children:[],at:null,limit:END}));
  const byKey=new Map(nodes.map(n=>[n.k,n]));
  const roots=[];
  for(const n of nodes){
   const p=byKey.get(parent(n.k));
   if(!p){roots.push(n);continue}
   p.children.push(n);
   const family=p.k==="tr"?["pm","ov"]:XB[p.k]||[];
   const ordinal=Math.max(0,family.indexOf(n.k));
   const arrivals=models.filter(m=>m.target===n.k);
   n.at=terminal(p.k)?END:Math.min(5.8,Math.max(2.6+ordinal*.53,
    ...arrivals.map(m=>m.route[0].from+.8)));
   const extent=Math.max(0,...models.flatMap(m=>m.route.filter(r=>r.artery===n.k).map(r=>r.to)));
   n.limit=Math.min(END,Math.max(2.55,extent+.42));
  }
  for(const n of nodes){
   if(n.children.length)n.limit=Math.max(n.limit,...n.children.map(c=>Math.min(END,c.at+.35)));
   n.children.sort((a,b)=>a.at-b.at||(a.k==="pm"||a.k==="zbv"?-1:b.k==="pm"||b.k==="zbv"?1:a.k.localeCompare(b.k)));
  }
  return {nodes,roots};
 }

 function buildScene(models,overlaps,anatomy){
  const implants=[],byModel=new Map(),edges=[];
  const direct=new Map(models.map(m=>[m,new Set()]));
  for(const [a,b] of overlaps)if(direct.has(a)&&direct.has(b)&&sameThird(a,b)){
   direct.get(a).add(b);direct.get(b).add(a);
  }
  const visited=new Set();
  for(const m of models)if(!visited.has(m)){
   const sameLocation=component(m,direct,visited);
   const filled=sameLocation.filter(n=>n.complete);
   const slots=[...sameLocation.filter(n=>!n.complete).map(n=>[n]),...(filled.length?[filled]:[])];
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
   if(pair)edges.push(pair);
  }
  return {anatomy,implants,edges,byModel};
 }

 function layoutScene(scene){
  const axes=new Map();
  const lerp=(a,b,t)=>a+(b-a)*t;
  function axis(n,x,y,right,bottom){
   const terminalFork=terminal(n.k)&&n.children.length;
   const end=terminalFork?x+(right-x)*.56:n.children.reduce((edge,c)=>{
    // Reserve room on the daughter axis, even for an origin in the
    // distal third. The parent still keeps all of its local stations.
    const reserve=Math.min((right-x)*.51,Math.max(46,c.limit*14));
    return Math.min(edge,x+(right-x-reserve)*n.limit/c.at);
   },right);
   const slope=n.at===null?0:bottom-y;
   const curve=t=>t<.38?slope*t/.38:slope;
   const point=u=>{const t=u/n.limit;return [lerp(x,end,t),y+curve(t)]};
   axes.set(n.k,{...n,point,unit:(end-x)/n.limit});
   const terminalY=point(END)[1];
   for(const [i,c] of n.children.entries()){
    const [cx,cy]=point(c.at);
    const offset=terminalFork?(i===0?-1:1)*(n.children.length===1?10:12):
     (i===0?1:i%2?-1:1)*(n.children.length>2?15:16);
    const dest=Math.max(20,Math.min(55,(terminalFork?terminalY:cy)+offset));
    axis(c,cx,cy,Math.max(cx+17,right),dest);
   }
  }
  for(const [i,root] of scene.anatomy.roots.entries())
   axis(root,8,scene.anatomy.roots.length===1?35:25+23*i,W-8,35);

  const zones=[];
  for(const {u,v} of scene.edges){
   const {unit}=axes.get(u.artery);
   if(unit<=0)continue;
   const incoming=r=>r.ostial&&scene.implants.some(m=>m.route[1]===r);
   const [a,b]=incoming(u)?[u,v]:incoming(v)?[v,u]:u.from+u.to<=v.from+v.to?[u,v]:[v,u];
   const cap=Math.min(4/unit,.14*Math.min(a.to-a.from,b.to-b.from));
   if(cap<=0)continue;
   // An explicitly ostial device retains its selected span. The shared
   // area is indicated by strokes, not by moving either implant.
   const anchored=[a,b].some(r=>r.ostial&&!incoming(r));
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
  const coord=p=>p.map(x=>+x.toFixed(2)).join(" ");
  const points=r=>{
   const a=axes.get(r.artery),bend=a.limit*.38;
   return [r.from,...(r.from<bend&&bend<r.to?[bend]:[]),r.to].map(a.point);
  };
  const path=ps=>ps.length?"M"+ps.map(coord).join("L"):"";
  const route=rs=>path(rs.flatMap(points));
  return {axes,route,points,path,zones};
 }

 function renderSceneSVG(scene,layout,active,id){
  const selected=scene.byModel.get(active);
  const path=(d,attrs)=>'<path d="'+d+'" '+attrs+'/>';
  const defs=[],vessels=[],ticks=[],ghost=[],blue=[],markers=[];
  for(const a of layout.axes.values()){
   const d=layout.route([{artery:a.k,...range(0,a.limit)}]);
   vessels.push(path(d,'stroke="#aabfce" stroke-width="12.5" stroke-linecap="round"'),
    path(d,'stroke="#e6eff5" stroke-width="10.8" stroke-linecap="round"'));
   for(const u of [2,4])if(u<a.limit){
    const [x,y]=a.point(u);
    ticks.push(path("M"+x.toFixed(2)+" "+(y+7).toFixed(2)+"v2.6",'stroke="#829caf" stroke-width=".8"'));
   }
  }
  for(const [i,m] of scene.implants.entries()){
   const on=m===selected,key=id+"-"+i,d=layout.route(m.route);
   const ink=on?"#145a98":"#7896ad";
   defs.push('<mask id="'+key+'" maskUnits="userSpaceOnUse" x="0" y="0" width="'+W+'" height="'+H+'">'+
    path(d,'stroke="white" fill="none" stroke-width="7.5" stroke-linejoin="round"')+'</mask>');
   const contours=on?[]:layout.zones.filter(z=>z.anchored&&m.route.some(r=>z.segments.includes(r)))
    .map(z=>path(layout.route([z]),'class="sm-context-contour" stroke="#7896ad" stroke-width="14" stroke-linejoin="round"'));
   const drawing='<g class="'+(on?"sm-active":"sm-ghost")+'" data-devices="'+m.members.map(n=>n.id).join(",")+'">'+contours.join("")+
    path(d,'stroke="'+ink+'" stroke-width="10.2" stroke-linejoin="round"')+
    path(d,'stroke="'+(on?"#d4e9fb":"#e6eff5")+'" stroke-width="8.5" stroke-linejoin="round"')+
    '<rect width="'+W+'" height="'+H+'" fill="url(#'+id+(on?"-blue":"-pale")+')" mask="url(#'+key+')" />'+
    m.route.slice(0,1).concat(m.route.slice(-1)).map((r,j)=>{
     const a=layout.axes.get(r.artery),u=j?r.to:r.from,[x,y]=a.point(u);
     return path("M"+x.toFixed(2)+" "+(y-5).toFixed(2)+"v10",'stroke="'+ink+'" stroke-width="1"');
    }).join("")+'</g>';
   (on?blue:ghost).push(drawing);
  }
  for(const z of layout.zones){
   const offset=z.anchored?8:6.6,p=layout.points(z);
   const strokes=[-offset,offset].map(d=>layout.path(p.map(([x,y])=>[x,y+d]))).join("");
   markers.push(path(strokes,'class="sm-overlap" stroke="#32688f" stroke-width="1" stroke-dasharray="1.25 .9"'));
  }
  const nodes=[...layout.axes.values()], labels=[];
  for(const a of nodes){
   const isRoot=a.at===null,band=isRoot?"upper":a.point(a.limit)[1]<=35?"upper":"lower";
   const [ex]=a.point(a.limit);
   labels.push({a,band,sort:isRoot?0:ex,active:active.route.some(r=>r.artery===a.k)});
  }
  const legend=["upper","lower"].flatMap(band=>{
   const rowLabels=labels.filter(l=>l.band===band).sort((a,b)=>a.sort-b.sort);
   return rowLabels.map(({a,active},i)=>{
    const slot=(W-12)/rowLabels.length,x=6+slot*(i+.5),y=band==="upper"?12:69,title=esc(a.name);
    const fit=a.name.length*7>slot-6?' textLength="'+(slot-6).toFixed(1)+'" lengthAdjust="spacingAndGlyphs"':"";
    return '<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+(active?"#132f49":"#4e697f")+
     '" font-size="12" font-weight="'+(active?700:600)+'"'+fit+'><title>'+title+'</title>'+title+'</text>';
   });
  });
  const count=selected.members.length;
  const badge=count>1?'<rect x="162" y="57" width="23" height="15" rx="5" fill="#145a98"/>'+
   '<text x="173.5" y="68" text-anchor="middle" fill="white" font-size="11" font-weight="700">×'+count+'</text>':"";
  const pattern=(mode,color)=>'<pattern id="'+id+'-'+mode+'" width="7" height="7" patternUnits="userSpaceOnUse">'+
   '<path d="M0 0L7 7M7 0L0 7" stroke="'+color+'" stroke-width="1" fill="none"/></pattern>';
  return '<svg viewBox="0 0 '+W+' '+H+'" width="100%" height="100%" aria-hidden="true" focusable="false" style="display:block;font-family:system-ui,sans-serif">'+
   '<defs>'+pattern("blue","#145a98")+pattern("pale","#8ba7ba")+defs.join("")+'</defs><g fill="none">'+
   vessels.join("")+ticks.join("")+ghost.join("")+blue.join("")+markers.join("")+'</g>'+legend.join("")+badge+'</svg>';
 }

 function repaint({models,cards,broken}){
  const {graph,overlaps}=resolveOverlapGraph(models);
  const eligible=new Set(models.filter(m=>!m.linked).map(m=>m.card));
  for(const card of groups.keys())if(!eligible.has(card)){groups.get(card).el.remove();groups.delete(card)}
  for(const card of cards.concat(broken))if(!eligible.has(card))card.querySelector(":scope>.stent-mini")?.remove();
  const visited=new Set();
  for(const m of models)if(!visited.has(m)){
   const chain=component(m,graph,visited).sort(compare);
   if(chain.every(p=>p.linked))continue;
   const anatomy=buildAnatomy(chain),ids=new Set(chain);
   const edges=overlaps.filter(([a,b])=>ids.has(a)&&ids.has(b));
   const signature=JSON.stringify([anatomy,chain.map(p=>[p.id,p.route,p.complete,p.section,p.linked]),edges.map(e=>e.map(p=>p.id))]);
   let layout,scene;
   for(const p of chain)if(!p.linked){
    let st=groups.get(p.card);
    if(!st){
     let el=p.card.querySelector(":scope>.stent-mini");
     if(!el){el=document.createElement("span");el.className="stent-mini";el.setAttribute("aria-hidden","true");p.card.append(el)}
     st={el,host:el.shadowRoot||el.attachShadow({mode:"open"}),key:null};
     groups.set(p.card,st);
    }
    if(st.key===signature)continue;
    if(!scene){scene=buildScene(chain,edges,anatomy);layout=layoutScene(scene)}
    st.host.innerHTML=renderSceneSVG(scene,layout,p,"kag-st-mini-"+(++serial));
    st.key=signature;
   }
  }
 }

 return (cards,broken)=>{
  if(!window.SEM)return;
  const bifs=(SEM.bif||[]).map(b=>{
   const el=RL(b.el);
   return {id:el?.dataset.seq,members:(el?.dataset.mem||"").split(","),
    arteries:[TRM(b.bm)?TB(b.bm):b.bm,TRM(b.bm)?TRK(b.bm):b.bm,b.bs].filter(Boolean)};
  });
  pending={models:resolveImplantRoutes(SEM.st||[],bifs,new Set(cards)),cards,broken};
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;repaint(pending)});
 };
})();
