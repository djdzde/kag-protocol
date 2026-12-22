function updateStage2(html,adapter,css) {
 const change=(from,to)=>{
  if(html.split(from).length!==2)throw new Error("Stage 2 hook must be unique: "+from.slice(0,90));
  html=html.replace(from,()=>to);
 };
 const section=(from,to,content)=>{
  const a=html.indexOf(from),b=html.indexOf(to,a);
  if(a<0||b<=a||html.indexOf(from,a+from.length)!==-1)throw new Error("Stage 2 section not found: "+from);
  html=html.slice(0,a)+content+html.slice(b);
 };
 const engine=[
 [
  " function buildAnatomy(models){\n  const used=new Set(models.flatMap(m=>m.route.map(r=>r.artery)));",
  " function buildAnatomy(models, required=[], junctions={}){\n  const used=new Set([...required,...models.flatMap(m=>m.route.map(r=>r.artery))]);"
 ],
 [
  "n.at=terminal(p.k)?END:Math.min(5.8,Math.max(2.6+ordinal*.53,\n    ...arrivals.map(m=>m.route[0].from+.8)));",
  "n.at=terminal(p.k)?END:junctions[n.k]??Math.min(5.8,Math.max(2.6+ordinal*.53,\n    ...arrivals.map(m=>m.route[0].from+.8)));"
 ],
 [
  ' const edge=(a,b)=>a.from<=b.to&&b.from<=a.to;',
  ' const edge=(a,b)=>a.from<=b.to&&b.from<=a.to;\n const sideOstialRoute=g=>[{artery:g.side,from:0,to:third(g.end)+.8,ostial:true}];'
 ],
 [
  'const route=[{artery:o.k,from:origin,to:o.ean?5.85:to,ostial:!!o.ost}];',
  'const route=o.bfSideRoute?.tech==="T"?sideOstialRoute(o.bfSideRoute):[{artery:o.k,from:origin,to:o.ean?5.85:to,ostial:!!o.ost}];'
 ],
 [
  'if(pair)edges.push(pair);',
  'if(pair)edges.push({...pair,bifurcation:a.linked||b.linked});'
 ],
 [
  'for(const {u,v} of scene.edges){',
  'for(const {u,v,bifurcation} of scene.edges){'
 ],
 [
  'if(cap<=0)continue;',
  'if(cap<=0)continue;\n'+
   '   // Mark confirmed adjacent implants at the boundary without moving the meshes.\n'+
   '   if(bifurcation&&!a.junction&&!b.ostial&&a.to<=b.from){\n'+
   '    const split=(a.to+b.from)/2;\n'+
   '    if(split>a.from+cap&&split<b.to-cap){\n'+
   '     zones.push({artery:a.artery,from:split-cap/2,to:split+cap/2,anchored:false,segments:[a,b]});\n'+
   '     continue;\n'+
   '    }\n'+
   '   }'
 ],
 [
  "const anchored=[a,b].some(r=>r.ostial&&!incoming(r));",
  "const anchored=!!scene.preserve||[a,b].some(r=>r.ostial&&!incoming(r));"
 ],
 [
  "const end=terminalFork?x+(right-x)*.56:",
  "const end=terminalFork?x+(right-x)*(n.k===\"tr\"?.28:.56):"
 ],
 [
  " function renderSceneSVG(scene,layout,active,id){",
  " function renderSceneSVG(scene,layout,active,id,options=null){"
 ],
 [
  "  const selected=scene.byModel.get(active);",
  "  const selected=scene.byModel.get(active);\n  const height=options?78:H;\n  const participants=options?.participants;\n  const blueModel=m=>participants?m.members.some(p=>participants.has(p)):m===selected;\n  const badges=[];"
 ],
 [
  "const on=m===selected,key=id+\"-\"+i,d=layout.route(m.route);",
  "const on=blueModel(m),key=id+\"-\"+i,d=layout.route(m.route);\n   const p=m.members[0],label=on&&options?.labels.get(p),attrs=label?.role?' data-mesh=\"'+label.role+'\"'+(label.number?' data-number=\"'+label.number+'\"':\"\"):\"\";\n   const link=label?.card?' data-bfgo=\"'+label.card+'\"':\"\";"
 ],
 [
  "   const ink=on?\"#145a98\":\"#7896ad\";",
  "   const second=on&&options?.second===p;\n   const ink=on?(second?\"#a64b00\":\"#145a98\"):\"#7896ad\";"+ 
   "\n   if(label?.number){\n    const end=m.route.at(-1),anchor=layout.axes.get(end.artery).point(end.to);\n    badges.push({...label,ink,anchor,device:p.id});\n   }"
 ],
 [
  '(on?"#d4e9fb":"#e6eff5")',
  '(on?(second?"#ffe0a6":"#d4e9fb"):"#e6eff5")'
 ],
 [
  '(on?"-blue":"-pale")',
  '(on?(second?"-amber":"-blue"):"-pale")'
 ],
 [
  'pattern("blue","#145a98")+pattern("pale","#8ba7ba")',
  'pattern("blue","#145a98")+(options?pattern("amber","#a64b00"):"")+pattern("pale","#8ba7ba")'
 ],
 [
  "   const drawing='<g class=\"'+(on?\"sm-active\":\"sm-ghost\")+'\" data-devices=\"'+m.members.map(n=>n.id).join(\",\")+'\">'+contours.join(\"\")+",
  "   const intentional=!on?[]:(scene.shared||[]).filter(z=>z.device===p)\n    .map(z=>path(layout.route([z]),'class=\"sm-shared-contour\" stroke=\"'+ink+'\" stroke-width=\"14\" stroke-linejoin=\"round\"'));\n   const drawing='<g class=\"'+(on?\"sm-active\":\"sm-ghost\")+'\" data-devices=\"'+m.members.map(n=>n.id).join(\",\")+'\"'+attrs+link+'>'+contours.join(\"\")+intentional.join(\"\")+"
 ],
 [
  ").join(\"\")+'</g>';\n   (on?blue:ghost).push(drawing);",
  ").join(\"\")+(label?path(d,'class=\"sm-hit\" stroke=\"transparent\" stroke-width=\"10.2\" fill=\"none\"'): \"\")+'</g>';\n   (on?blue:ghost).push(drawing);"
 ],
 [
  "  const nodes=[...layout.axes.values()], labels=[];",
  "  if(options)markers.push(options.decorate?.(layout)||\"\");\n  const nodes=[...layout.axes.values()], labels=[];"
 ],
 [
  'path(d,\'stroke="#aabfce" stroke-width="12.5" stroke-linecap="round"\')',
  'path(d,\'stroke="#aabfce" stroke-width="12.5" stroke-linecap="round"\'+(options?\' data-artery-axis="\'+a.k+\'"\':""))'
 ],
 [
  'x=6+slot*(i+.5),y=band==="upper"?12:69,title=esc(a.name);',
  'x=a.k==="tr"&&a.children.length?37:6+slot*(i+.5),y=band==="upper"?12:69,title=esc(a.name);'
 ],
 [
  "active:active.route.some(r=>r.artery===a.k)",
  "active:participants?[...participants].some(p=>p.route.some(r=>r.artery===a.k)):active.route.some(r=>r.artery===a.k)"
 ],
 [
  "  const count=selected.members.length;",
  "  const count=selected?.members.length||0;\n  const placed=[];\n  const numbers=badges.sort((a,b)=>a.number-b.number).map(({number,card,role,ink,anchor,device})=>{\n   const [ax,ay]=anchor;\n   const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));\n   const candidates=[[ax+13,ay],[ax+9,ay+(ay<35?-11:11)],[ax,ay+(ay<35?15:-15)],[ax-13,ay]];\n   const positions=candidates.map(([x,y])=>[clamp(x,10,W-10),clamp(y,21,54)]);\n   const [x,y]=positions.find(([x,y])=>placed.every(([px,py])=>Math.hypot(x-px,y-py)>=17))||positions.at(-1);\n   placed.push([x,y]);\n   return '<g class=\"sm-number\" data-for-device=\"'+device+'\" data-number=\"'+number+'\"'+\n    (card?' data-bfgo=\"'+card+'\" tabindex=\"0\" role=\"link\" aria-label=\"Перейти к стенту № '+number+'\"':' data-mesh=\"'+role+'\" aria-label=\"Стент № '+number+'\"')+'>'+\n    '<path class=\"sm-number-leader\" d=\"'+layout.path([anchor,[x,y]])+'\" stroke=\"'+ink+'\" stroke-width=\"1.45\" fill=\"none\"/>'+\n    '<circle cx=\"'+x+'\" cy=\"'+y+'\" r=\"7.5\" fill=\"'+ink+'\" stroke=\"white\" stroke-width=\"1\"/>'+\n    '<text x=\"'+x+'\" y=\"'+(y+3.9)+'\" text-anchor=\"middle\" fill=\"white\" font-size=\"11.5\" font-weight=\"700\">'+number+'</text></g>';\n  }).join(\"\");"
 ],
 [
  "return '<svg viewBox=\"0 0 '+W+' '+H+'\" width=\"100%\" height=\"100%\" aria-hidden=\"true\" focusable=\"false\" style=\"display:block;font-family:system-ui,sans-serif\">'+",
  "return '<svg viewBox=\"0 0 '+W+' '+height+'\" width=\"100%\" height=\"100%\" '+(options?'class=\"stage2-scene\" data-technique=\"'+options.tech+'\" role=\"group\" aria-label=\"'+esc(options.caption)+'\"':'aria-hidden=\"true\" focusable=\"false\"')+' style=\"display:block;font-family:system-ui,sans-serif\">'+"
 ],
 [
  "+'</g>'+legend.join(\"\")+badge+'</svg>';",
  "+'</g>'+legend.join(\"\")+badge+numbers+'</svg>';"
 ],
 [
  " return (cards,broken)=>{",
  " const updateMiniatures=(cards,broken)=>{"
 ],
 [
  " };\n})();",
  " };\n return Object.assign(updateMiniatures,{sceneEngine:{parent,available,third,selectedStations,sideOstialRoute,resolveImplantRoutes,resolveOverlapGraph,buildAnatomy,buildScene,layoutScene,renderSceneSVG}});\n})();"
 ]
];
 // Anchor geometry edits inside the existing renderer.
 const a=html.indexOf("/* Presentation-only geometry."),b=html.indexOf("function bfEndField(e)",a);
 if(a<0||b<=a)throw new Error("Missing Stage 1 geometry");
 let g=html.slice(a,b);
 for(const [from,to] of engine){
  if(g.split(from).length!==2)throw new Error("Non-unique geometry hook: "+from);
  g=g.replace(from,()=>to);
 }
 html=html.slice(0,a)+g+html.slice(b);
 change('const BTD=["prov","T","rT","tt","rtt","crush","dk","cul"],BTL=', 'const BTD=["prov","T","rT","tt","rtt","crush","dk","cul"],BF_SIDE_FIRST=tech=>["rT","rtt","crush","dk"].includes(tech),BTL=');
 change('seq=["rT","rtt","crush","dk"].includes(Bf.tech)?sd.concat(mn):mn.concat(sd);','seq=BF_SIDE_FIRST(Bf.tech)?sd.concat(mn):mn.concat(sd);');
 change("function genT(FX,M){","function genT(FX,M,plannedNumbers){");
 change("e.ovl=!!pv;e.ovp=pv;e.on=nAll;","e.ovl=!!pv;e.ovp=pv;e.on=nAll;plannedNumbers?.set(String(e.sq),nAll+1);");
 section("const drawDefs=","window.bifArt=diagram;",adapter.trimEnd()+"\n");
 section(" const links={};\n for(const [n,id] of nums){","\n};\nfunction wizard(b,tech){"," const drawing=BIF_SCENE.render(b,tech,{nums});\n let el=$(\".mini11\",head);\n if(!el){el=document.createElement(\"span\");el.className=\"mini11\";$(\".bt\",head).after(el)}\n if(el.dataset.key===drawing.key)return;\n el.innerHTML=drawing.html;el.dataset.key=drawing.key;\n for(const part of $$(\"[data-bfgo]\",el)){\n  const id=part.dataset.bfgo,peer=$$(\"[data-bfgo]\",el).filter(p=>p.dataset.bfgo===id);\n  if(part.matches(\".sm-number\"))part.onkeydown=e=>{\n   if([\"Enter\",\" \"].includes(e.key)){e.preventDefault();e.stopPropagation();go($('.srow .ent[data-seq=\"'+id+'\"]'))}\n  };\n  part.onmouseenter=part.onfocus=()=>peer.forEach(x=>x.classList.add(\"lit12\"));\n  part.onmouseleave=part.onblur=()=>peer.forEach(x=>x.classList.remove(\"lit12\"));\n }");
 for(const [from,to] of [
 [
  "  svg.insertAdjacentHTML(\"beforeend\",`<g class=\"pair11\" stroke=\"#0684ba\" fill=\"#6fe6ff\" fill-opacity=\".72\" stroke-width=\"2\" pointer-events=\"none\">\n   <rect data-phase=\"pre\" x=\"202\" y=\"98\" width=\"146\" height=\"26\" rx=\"13\"/>\n   <g data-phase=\"kiss\"><rect x=\"192\" y=\"96\" width=\"167\" height=\"14\" rx=\"7\"/><path d=\"M198 119H253 Q260 119 270 126L341 174\" stroke=\"#0fbde0\" stroke-width=\"13\" stroke-linecap=\"round\" fill=\"none\"/></g>\n   <rect data-phase=\"pot\" x=\"117\" y=\"92\" width=\"126\" height=\"38\" rx=\"19\"/></g>`);\n",
  ""
 ],
 [
  "  $(\".pair11\",map)?.remove();\n  $(\".wiz-edit-route-preview\",map)?.remove();",
  "  refreshMap();\n  $(\".wiz-edit-route-preview\",map)?.remove();"
 ],
 [
  "   $$('[data-mesh=\"'+r+'\"]',map).forEach(g=>g.onclick=go);",
  ""
 ],
 [
  " function show(){\n  const role=roles[index],other=roles[1-index];",
  " function refreshMap(override={}){\n  const map=$(\".wmap\",host);\n  const old=$(\"svg\",map);\n  const choices={...chosen};\n  for(const [role,choice] of Object.entries(override)){\n   const prior=chosen[role];\n   choices[role]=prior?.el===choice.el?{...prior,...choice}:choice;\n  }\n  const drawing=BIF_SCENE.render(b,tech,{template:true,choices,phases:index>=roles.length});\n  old.insertAdjacentHTML(\"beforebegin\",drawing.html);\n  old.remove();\n  for(const shape of $$(\"[data-mesh]\",map))shape.onclick=()=>{\n   const step=roles.indexOf(shape.dataset.mesh);\n   if(step>=0&&step!==index&&(step===0||chosen.main)){index=step;show()}\n  };\n }\n function show(){\n  const role=roles[index],other=roles[1-index];"
 ],
 [
  " function accept(choice){\n   const g=choice.el&&bfSideGeometry(b,choice.el,role);",
  " function accept(choice){\n   if(choice.el&&choice.el===chosen[role]?.el&&!choice.sideConfirmed)choice.sideConfirmed=chosen[role].sideConfirmed;\n   const g=choice.el&&bfSideGeometry(b,choice.el,role);"
 ],
 [
  "f.oninput=f.onchange=()=>{f.elements.size.setCustomValidity(\"\");revealSecond();draft[source]=capture();preview()};\n   revealSecond();preview();",
  "f.oninput=f.onchange=()=>{\n    f.elements.size.setCustomValidity(\"\");revealSecond();draft[source]=capture();preview();\n    refreshMap({[role]:{...draft[source],el:existing}});\n   };\n   revealSecond();preview();refreshMap({[role]:{...capture(),el:existing}});"
 ],
 [
  " const sv=bfChoiceDiagram(b,o.value);",
  " const live=BFEDIT?.live,same=live&&o.value===$(\".bt\",live).value&&bm.value===$(\".bm\",live).value&&$(\".bs2\",b).value===$(\".bs2\",live).value;\n const sv=same?BIF_SCENE.render(live,o.value,{entries:BFEDIT.entries}).html:bfChoiceDiagram(b,o.value);"
 ]
])change(from,to);
 // Use the same card edits for the saved operation and its detached numbering preview.
 const wizardStart=html.indexOf("function wizard(b,tech){");
 const applyStart=html.indexOf('  $("#stent").checked=true;\n  for(const role of roles){',wizardStart);
 const applyEnd=html.indexOf("  if(edit){close(false);upd()}else close(true);",applyStart);
 if(wizardStart<0||applyStart<wizardStart||applyEnd<applyStart)throw new Error("Missing wizard commit");
 const edits=html.slice(applyStart,applyEnd)
  .replace("  for(const role of roles){\n   const choice=chosen[role];","  const ids={};\n  for(const role of roles){\n   const choice=choices[role];")
  .replace("const linked=edit&&!edit.relink","ids[role]=e.dataset.seq;\n   const linked=edit&&!relink");
 html=html.slice(0,applyStart)+"  applyPlan(target,chosen,edit?.relink);\n"+html.slice(applyEnd);
 const planner=` function applyPlan(target,choices,relink){
`+edits+`  return ids;
 }
 let lastPlanKey,lastPlanNumbers;
 function plannedNumbers(choices){
  const key=JSON.stringify(roles.map(role=>{
   const c=choices[role];
   return [c?.el?.dataset.seq,c?.loc,c?.end,c?.sideConfirmed];
  }));
  if(key===lastPlanKey)return lastPlanNumbers;
  lastPlanKey=key;lastPlanNumbers={};
  // This is a read-only protocol pass. All card edits and deferred UI writes
  // are confined to the detached snapshot or discarded.
  const snapshot=document.body.cloneNode(true);
  const fields=$$("input,select,textarea",document.body);
  $$("input,select,textarea",snapshot).forEach((el,i)=>{
   const source=fields[i];
   if(el.tagName==="SELECT")el.selectedIndex=source.selectedIndex;
   else if(el.type!=="file")el.value=source.value;
   if(el.type==="checkbox"||el.type==="radio")el.checked=source.checked;
  });
  const seq=SEQ,oldView=GMV,oldSemantic=SEM,oldPublished=window.SEM,oldGenerated={...GEN};
  const oldAS=AS,oldSF=SF,oldEffects=window.GFX;
  const fx=[],numbers=new Map(),seqOf=x=>x?.dataset.seq;
  try{
   GMV=snapshot;window.GFX=fx;
   const target=$(".bifb[data-seq="+JSON.stringify(seqOf(edit?.live||b))+"]");
   const implant=id=>$(".srow .ent[data-seq="+JSON.stringify(id)+"]");
   const plan=Object.fromEntries(roles.map(role=>{
    const c=choices[role];
    return [role,{loc:c?.el?"":keys[role]==="tr"?"o":"0",end:c?.el?undefined:"0",size:"3015",
     model:"",pressure:"12",...c,el:c?.el?implant(seqOf(c.el)):null}];
   }));
   if(edit){
    for(const name of ["bm","bs2","bt"])$("."+name,target).value=$("."+name,b).value;
    target.dataset.bfPick="1";
    for(const e of edit.entries.filter(e=>!roles.some(role=>choices[role]?.el===e))){
     const former=implant(seqOf(e));
     delete former.dataset.bfPickTransition;
     delete former.dataset.bfauto;
     bfPickClear(former);
    }
   }
   const side=plan.side?.el&&bfSideGeometry(target,plan.side.el,"side");
   if(side)plan.side.sideConfirmed=side.signature;
   const ids=applyPlan(target,plan,true);
   genT(fx,{focus:""},numbers);
   for(const role of roles)lastPlanNumbers[role]=numbers.get(ids[role]);
  }catch(error){console.warn("Bifurcation numbering preview",error)}
  finally{
   SEQ=seq;GMV=oldView;SEM=oldSemantic;window.SEM=oldPublished;AS=oldAS;SF=oldSF;window.GFX=oldEffects;
   for(const k in GEN)delete GEN[k];
   Object.assign(GEN,oldGenerated);
  }
  return lastPlanNumbers;
 }
`;
 const refresh=html.indexOf(" function refreshMap(override={}){",wizardStart);
 if(refresh<0)throw new Error("Missing numbering preview");
 html=html.slice(0,refresh)+planner+html.slice(refresh);
 change("BIF_SCENE.render(b,tech,{template:true,choices,phases:index>=roles.length})","BIF_SCENE.render(b,tech,{template:true,choices,planned:plannedNumbers(choices),phases:index>=roles.length})");
 const cssHook=".bifb.line .bhd{padding-right:44px!important}";
 change(cssHook,cssHook+"\n"+css.trimEnd());
 return html;
}
module.exports=updateStage2;
