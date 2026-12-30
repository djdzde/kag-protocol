/* One case-local physical relation; the ribbon is not an anatomy model.
   Positions are existing thirds (and supported boundaries), never mm.
   The user's checkbox and implantation order do not decide eligibility. */
const STENT_OVERLAP=(()=>{
 const id=e=>Number.isSafeInteger(e?.sq)&&e.sq>0?String(e.sq):"";
 const thirds=end=>[0,1,2].filter(i=>i<=end);
 function position(e){
  const a=$$(".es",e.el).flatMap((f,i)=>f.checked?[i]:[]);
  a.push(...$$(".egb",e.el).flatMap((f,i)=>f.checked?[i+.5]:[]));
  return a.length?a:e.ix;
 }
 function implant(e,group,iv=e.ivp){
  if(!id(e)||e.bap||e.fail||e.recan)return null;
  const k=e.k;
  const graft=k.startsWith("g_")?k.slice(2):RVG(k),entry=graft?"graft:"+graft:"native";
  const legs=[];
  const add=(artery,stations,section="")=>{
   if(artery&&stations.length)legs.push({artery,stations,section});
  };
  let target=k;
  if(e.sqx&&k.startsWith("g_")){
   // Named graft coordinates do not share the ordinary thirds axis.
   add(k,[0],e.sqx);
  }else if(e.ean){
   add(k,[3]);
  }else if(iv&&e===iv.M){
   // In the inverted T/TAP family the main implant starts at the saved
   // proximal position on the parent and ends in the daughter.
   if(coronaryParent(iv.bm)!==iv.bs)return null;
   add(iv.bs,[iv.Pp]);add(iv.bm,e.ix);target=iv.bm;
  }else if(iv&&e===iv.S){
   add(iv.bs,[iv.Pd]);target=iv.bs;
  }else{
   const proposed=e.tr1?e.tb:e.xt?e.xb:"";
   if(proposed&&(!row(proposed)||coronaryParent(proposed)!==k))return null;
   const band=k==="tr"&&e.tr1?[0,1,2]:e.ost?thirds(Math.max(...e.ix)):e.ix;
   add(k,band);
   if(proposed){add(proposed,thirds(e.tr1?e.tt:e.xtt));target=proposed}
  }
  return legs.length?{id:id(e),entry,target,group,legs}:null;
 }
 function common(a,b,internal=false){
  if(!a||!b||a.id===b.id||a.entry!==b.entry||(!internal&&a.group&&a.group===b.group))return [];
  return a.legs.filter(x=>b.legs.some(y=>x.artery===y.artery&&x.section===y.section&&
   x.stations.some(i=>y.stations.some(j=>Math.abs(i-j)<=1)))).map(x=>x.artery);
 }
 function neighborsOf(implants){
  const active=implants.filter(Boolean).sort((a,b)=>+a.id-+b.id);
  const neighbors=Object.fromEntries(active.map(a=>[a.id,[]]));
  for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){
   const a=active[i],b=active[j];if(!common(a,b).length)continue;
   neighbors[a.id].push(b.id);neighbors[b.id].push(a.id);
  }
  return neighbors;
 }
 function snapshot(neighbors,applied){
  const selected={};
  for(const [a,b] of applied)if(neighbors[a]?.includes(b))selected[a]=b;
  return {neighbors,selected};
 }
 // The carried-over check is a choice only while at least one of the
 // same physical contacts remains. A previously unknown (legacy) choice
 // is kept on the first read if a valid contact exists.
 function choice(input,neighbors){
  if(!input||!neighbors.length)return false;
  const before=input.dataset.overlapNeighbors;
  return before===undefined||before.split(",").some(sq=>neighbors.includes(sq))
   ?input.checked:true;
 }
 return {id,position,implant,common,neighborsOf,snapshot,choice};
})();
