/* Presentation adapter for the accepted Stage 1 route and scene engine. */
const BIF_SCENE=(()=>{
 const E=STENT_MINI.sceneEngine;
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 let serial=0;
 function topology(card,tech){
  const route=$(".bm",card).value,side=$(".bs2",card).value;
  const main=TRM(route)?TRK(route):route;
  const stem=TRM(route)?TB(route):E.parent(main)===side?side:main;
  const branch=main===stem?side:main;
  const oldMain=!!$(".bprv",card)?.checked&&!$(".bpv",card)?.hidden;
  return {tech,main,side,stem,branch,oldMain};
 }
 function recorded(){
  return E.resolveImplantRoutes(window.SEM?.st||[],[],new Set($$(".srow .ent")));
 }
 const segment=(artery,from,to,ostial=false)=>({artery,from,to,ostial});
 function makeRoute(t,role,record,choice,schematic,ostial){
  if(ostial)return E.sideOstialRoute(ostial);
  const endKey=t[role],fromStem=role==="main"&&endKey!==t.stem;
  const needsOrigin=fromStem?t.stem:endKey;
  // A selected stent carries the existing route until an explicit draft changes it.
  let route=record?.route.map(r=>({...r}));
  if(choice?.loc){
   const loc=choice.loc;
   const band=E.selectedStations(loc.startsWith("b")?[]:[loc==="o"?0:+loc],loc.startsWith("b")?[+loc[1]]:[],[0]);
   route=[segment(needsOrigin,loc==="o"||needsOrigin==="tr"?0:band.from,band.to,loc==="o"||needsOrigin==="tr")];
  }
  if(!route){
   if(!schematic&&!choice)return [];
   // Technique selection has no patient-specific segments. Use a short schematic span around the junction.
   route=[segment(needsOrigin,needsOrigin===t.stem?(fromStem&&["tr","pka"].includes(t.stem)?0:1.55):0,
    needsOrigin===t.stem?4.25:1.7,needsOrigin!==t.stem)];
  }
  const last=route.at(-1),first=route[0];
  const enteredEnd=choice?.end!==undefined&&choice.end!==""?E.third(+choice.end)+.7:null;
  if(fromStem&&first.artery===t.stem&&last.artery===t.stem){
   // The wizard has already selected this transition in the orientation controls.
   if(!schematic&&!choice&&!(t.side===t.stem&&record?.card.dataset.bfPickRole==="main"))return route;
   route.push(segment(endKey,0,enteredEnd??1.7,true));
  }
  if(enteredEnd!==null&&route.at(-1).artery===endKey)route.at(-1).to=enteredEnd;
  if(role==="side"&&endKey!==t.stem&&route.length===1&&t.tech!=="prov"){
   // The clinical T, TAP, and crush descriptions start from the side ostium.
   route[0].from=0;route[0].ostial=true;
  }
  return route;
 }
 function model(t,role,record,choice,opts,number){
  const route=makeRoute(t,role,record,choice,opts.template,opts.ostial);
  if(!route.length)return null;
  const k=route[0].artery,target=route.length>1?route.at(-1).artery:"";
  const coverage=Object.fromEntries(route.map(r=>[r.artery,[0,1,2].filter(i=>r.to>=2*i&&r.from<=2*(i+1))]));
  return {...record,id:record?.id??"plan-"+role,order:record?.order??number??990,route,k,target,coverage,
   overlap:!opts.ostial&&!!record?.overlap,linked:true,member:[],role,number,card:record?.card};
 }
 function assemble(card,tech,opts){
  const t=topology(card,tech),all=recorded();
  const ids=new Map((opts.nums||[]).map(([number,id])=>[String(id),number]));
  const rec=card.isConnected?BIFREC().find(b=>b.el===card):null;
  const own=opts.entries||rec?.st.map(x=>x.el)||[];
  const bySeq=new Map(all.map(p=>[String(p.id),p]));
  const participants=[],labels=new Map();
  const order=t.oldMain?["side"]:tech==="prov"?["main"]:BF_SIDE_FIRST(tech)?["side","main"]:["main","side"];
  function add(role,record,choice,num){
   const g=choice?.el&&bfSideGeometry(card,choice.el,role);
   const ostial=g?.tech==="T"&&(choice.sideConfirmed===g.signature||bfSideClin(card,choice.el))?g:null;
   const p=model(t,role,record,choice,{...opts,ostial},num);
   if(p){participants.push(p);labels.set(p,{role,number:num,card:opts.nums&&record?String(record.id):null})}
  }
  if(opts.template||opts.choices){
   for(const role of tech==="prov"?["main"]:["main","side"]){
    if(role==="main"&&t.oldMain)continue;
    const choice=opts.choices?.[role];
    const record=choice?.el&&bySeq.get(choice.el.dataset.seq);
    if(record||choice||opts.template)add(role,record,choice,opts.planned?opts.planned[role]:order.indexOf(role)+1);
   }
 }else{
   const memberIds=new Set([...ids.keys(),...own.map(e=>e.dataset.seq)]);
   for(const p of all.filter(p=>memberIds.has(String(p.id)))){
    const last=p.route.at(-1).artery;
    const role=p.card.dataset.bfPickRole||(t.oldMain?"side":last===t.main?"main":
    last===t.side?"side":rec?.st.find(x=>x.el===p.card)?.role||"main");
    add(role,p,null,ids.get(String(p.id))||Number($(".enum",p.card)?.textContent)||null);
   }
  }
  // Choose contextual overlap partners using the recorded routes, before adding shared culotte geometry.
  const seen=new Set(participants.map(p=>p.id));
  const graph=E.resolveOverlapGraph([...all.filter(p=>!seen.has(p.id)),...participants].sort((a,b)=>a.order-b.order));
  if(tech==="cul"){
   const main=participants.find(p=>p.role==="main"),side=participants.find(p=>p.role==="side");
   const shaft=main?.route.find(r=>r.artery===t.stem);
   if(shaft&&side?.k!==t.stem&&side?.route.length===1&&E.parent(side.k)===t.stem){
    // Culotte's second route shares the accepted first implant's proximal segment.
    side.route.unshift({...shaft});side.target=side.k;side.k=t.stem;
    side.coverage[t.stem]=main.coverage[t.stem];
   }else if(shaft&&side?.k===t.stem&&side.route.length===1&&main.target){
    side.route[0].from=Math.min(side.route[0].from,shaft.from);
    side.coverage[t.stem]=[0,1,2].filter(i=>side.route[0].from<=2*(i+1)&&side.route[0].to>=2*i);
   }
  }
  const members=new Set(participants);
  if(!opts.template||opts.choices)for(const p of members)for(const next of graph.graph.get(p)||[])members.add(next);
  const local=[...members];
  const edges=graph.overlaps.filter(([a,b])=>members.has(a)&&members.has(b)&&
    !(participants.includes(a)&&participants.includes(b)));
  const required=[...new Set([t.stem,t.main,t.side])].filter(Boolean);
  const junctions={};
  if(E.parent(t.branch)===t.stem&&!["tr","pka"].includes(t.stem)){
   const stemSide=participants.find(p=>p.role==="side"&&p.k===t.stem&&p.route.length===1);
   const main=participants.find(p=>p.role==="main"&&p.target===t.branch);
   if(stemSide&&main){
    const from=main.route[0].from,to=stemSide.route[0].to;
    if(to>from)junctions[t.branch]=Math.max(.7,Math.min(5.8,(from+to)/2));
   }
  }
  const anatomy=E.buildAnatomy(local,required,junctions);
  const scene=E.buildScene(local,edges,anatomy);
  scene.preserve=true;
  scene.shared=[];
  if(tech==="cul"){
   const m=participants.find(p=>p.role==="main"),s=participants.find(p=>p.role==="side");
   const a=scene.byModel.get(m)?.route.find(r=>r.artery===t.stem),b=scene.byModel.get(s)?.route.find(r=>r.artery===t.stem);
   if(a&&b&&Math.min(a.to,b.to)>Math.max(a.from,b.from))
    scene.shared.push({device:s,artery:t.stem,from:Math.max(a.from,b.from),to:Math.min(a.to,b.to)});
  }
  return {t,scene,participants,labels};
 }
 function decoration(t,scene,phases,layout,second){
  const child=layout.axes.get(t.branch),parent=layout.axes.get(t.stem);
  if(!child||!parent)return "";
  const [x,y]=parent.point(child.at),coord=(x,y)=>x.toFixed(2)+" "+y.toFixed(2);
  const exit=E.parent(t.side)===t.stem?layout.axes.get(t.side):child;
  const [bx,by]=exit.point(Math.min(exit.limit,.46));
  const tap=t.tech==="T"||t.tech==="rT",crush=t.tech==="crush"||t.tech==="dk";
  const side=scene.implants.find(i=>i.members.some(p=>p.role==="side"));
  const markerInk=side?.members.includes(second)?"#a64b00":"#145a98";
  const atJunction=side?.route.some(r=>r.artery===exit.k&&r.from===0||
    r.artery===t.stem&&r.from<=child.at&&r.to>=child.at);
  const marker=atJunction&&tap?'<path data-tech-mark="tap" d="M'+coord(x-2,y)+'L'+coord(bx,by)+'" stroke="'+markerInk+'" stroke-width="2.3" stroke-linecap="round"/>':
   atJunction&&crush?'<path data-tech-mark="crush" d="M'+coord(x-5,y-3)+'l3 2 3 -2 3 2 3 -2" stroke="'+markerInk+'" stroke-width="2.6" fill="none"/>':"";
  if(!phases)return marker;
  const balloon=(phase,d)=>'<path data-phase="'+phase+'" d="'+d+'" stroke="#0fa7c9" stroke-width="5" stroke-linecap="round" opacity=".8"/>';
  const main=layout.axes.get(t.main),sideAxis=layout.axes.get(t.side);
  const pos=a=>a.point(a.k===t.stem?Math.min(a.limit,child.at+.95):Math.min(a.limit,.95));
  const kis=(a)=>"M"+coord(x,y)+"L"+coord(...pos(a));
  return marker+'<g class="pair11" pointer-events="none">'+
   balloon("pre","M"+coord(x-13,y)+"H"+(x+3))+
   (main&&sideAxis?balloon("kiss",kis(main))+balloon("kiss",kis(sideAxis)):"")+
   balloon("pot","M"+coord(x-19,y)+"H"+(x-5))+'</g>';
 }
 function render(card,tech,opts={}){
  const {t,scene,participants,labels}=assemble(card,tech,opts),layout=E.layoutScene(scene);
  const second=[...participants].sort((a,b)=>(a.number??Infinity)-(b.number??Infinity))[1];
  const caption=(opts.template?"Схема техники · ":"Схема бифуркации · ")+BTL[tech];
  return {html:E.renderSceneSVG(scene,layout,null,"kag-bif-"+(++serial),
    {participants:new Set(participants),labels,second,tech,caption,decorate:l=>decoration(t,scene,opts.phases,l,second)}),
   key:JSON.stringify([scene.anatomy,scene.implants.map(m=>[m.members.map(p=>[p.id,p.role]),m.route]),scene.edges,scene.shared.map(z=>[z.device.id,z.artery,z.from,z.to]),[...labels.values()],tech])};
 }
 return {render};
})();
function diagram(b,tech){return BIF_SCENE.render(b,tech,{template:true}).html}
function bfChoiceDiagram(b,tech){return diagram(b,tech)}
