const $=s=>document.querySelector(s);
const scenarios=[
 ["RCA-CTO","Хр. окклюзия Д ПКА → ЗБВ",{occlusion:["pka",2],entries:[["pka","2","zbv",0,"3,0 × 28"]]}],
 ["RCA-CTO-PDA","Хр. окклюзия Д ПКА → ЗМЖВ",{occlusion:["pka",2],entries:[["pka","2","zmzhv",0]]}],
 ["RCA-CTO-plain","Хр. окклюзия Д ПКА без перехода",{occlusion:["pka",2],entries:[["pka","2"]]}],
 ["RCA-CTO-left","Хр. окклюзия Д ПКА при левом типе",{dominance:"л",occlusion:["pka",2],entries:[["pka","2"]]}],
 ["LM-CTO","Окклюзия ствола → ПМЖВ",{occlusion:["tr",2],entries:[["tr","o","pm",0]]}],
 ["RCA","ПКА → ЗБВ · 3 стента",{entries:[["pka","2","zbv",0],["pka","1"],["pka","o"]]}],
 ["LM","Ствол → ПМЖВ · 2 стента",{entries:[["tr","o","pm",0],["pm","0"]]}],
 ["RCA-empty","ПКА → ЗБВ · размеры пустые",{entries:[["pka","2","zbv",0,""],["pka","1",null,0,""],["pka","o",null,0,""]]}],
 ["LM-empty","Ствол → ПМЖВ · размеры пустые",{entries:[["tr","o","pm",0,""],["pm","0",null,0,""]]}],
 ["RCA-PDA","ПКА → ЗМЖВ",{entries:[["pka","2","zmzhv",0],["pka","1"],["pka","o"]]}],
 ["LM-LCX","Ствол → ОВ",{entries:[["tr","o","ov",0],["ov","0"]]}],
 ["P","Проксимальная треть",{entries:[["pm","0"]]}],["M","Средняя треть",{entries:[["pm","1"]]}],["D","Дистальная треть",{entries:[["pm","2"]]}],
 ["PM","Граница П/С",{entries:[["pm","b0"]]}],["MD","Граница С/Д",{entries:[["pm","b1"]]}],
 ["OP","От устья до П",{entries:[["pm","o"]]}],["OM","От устья до С",{entries:[["pm","1|1"]],ostial:true}],
 ["OD","От устья до Д",{entries:[["pm","2|2"]],ostial:true}],
 ["P-M","Протяжённость П–С",{entries:[["pm","0|1"]]}],["M-D","Протяжённость С–Д",{entries:[["pm","1|2"]]}],
 ["P-D","Протяжённость П–Д",{entries:[["pm","0|2"]]}],
 ["D1","ПМЖВ → ДВ",{entries:[["pm","1","dv",0],["dv","1"]]}],
 ["D2","ПМЖВ → ДВ-2",{entries:[["pm","1","dv2",0],["dv2","1"]]}],
 ["D3","ПМЖВ → ДВ-3",{entries:[["pm","2","dv3",1],["dv3","2"]]}],
 ["OM1","ОВ → ВТК",{entries:[["ov","1","vtk",0],["vtk","1"]]}],
 ["OM2","ОВ → ВТК-2",{entries:[["ov","1","vtk2",0],["vtk2","1"]]}],
 ["D1-ost","Устье ДВ",{entries:[["dv","o"]]}],["OM1-ost","Устье ВТК",{entries:[["vtk","o"]]}],
 ["LEFT","Левый тип · ОВ → ЗМЖВ",{dominance:"л",entries:[["ov","2","zmo",0],["zmo","1"]]}],
 ["Chain2","Два соседних стента",{entries:[["pka","2"],["pka","1"]]}],
 ["Chain4","Четыре связанных стента",{entries:[["pka","2"],["pka","1"],["pka","0"],["pka","0",null,0,"2524"]]}],
 ["2x","Два стента в одной трети",{entries:[["pm","1"],["pm","1"]]}],
 ["3x","Три стента в одной трети",{entries:[["pm","1"],["pm","1"],["pm","1"]]}],
 ["3partial","Два полных и один неполный",{entries:[["pm","1"],["pm","1"],["pm","1",null,0,"3,0 ×"]]}],
 ["3partial-mid","Неполный размер между двумя полными",{entries:[["pm","1"],["pm","1",null,0,"3,0 ×"],["pm","1"]]}],
 ["2partial","Один полный и один неполный",{entries:[["pm","1"],["pm","1",null,0,"3,0 ×"]]}],
 ["2no","Одна треть без нахлёста",{entries:[["pm","1"],["pm","1",null,0,"3015",false]]}],
 ["Boundary-neighbor","П и граница П/С",{entries:[["pm","0"],["pm","b0"]]}],
 ["Branches","Одна треть разных ветвей",{entries:[["dv","0"],["vtk","0"]]}],
 ["Bif-control","Провизорная · регрессия",{entries:[["pm","1"]],bif:"pm"}],
 ["BAP","Баллон без стента",{entries:[["pm","1"]],extra:"balloon"}],
 ["Broken","Сломанный стент",{entries:[["pm","1"]],extra:"broken"}],
 ["Recan","Попытка реканализации",{entries:[["pm","1"]],extra:"recan"}],
];
let next=0,card=0,current="",busy=false;
const pending=new Map();
addEventListener("message",e=>{
 const p=pending.get(e.data?.qaResult);
 if(!p||p.frame.contentWindow!==e.source)return;
 pending.delete(e.data.qaResult);
 clearTimeout(p.timer);
 if(e.data.error)p.reject(Error(e.data.error));else p.resolve(e.data.value);
});
const send=(frame,kind,data={})=>new Promise((resolve,reject)=>{
 const qa=++next,timer=setTimeout(()=>{
  pending.delete(qa);
  reject(Error("Нет ответа: "+kind));
 },30000);
 pending.set(qa,{frame,resolve,reject,timer});frame.contentWindow.postMessage({qa,kind,...data},"*");
});
const A=$("#baseline"),B=$("#candidate"),summary=$("#status");
$("#scenario").innerHTML=scenarios.map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join("");
async function display(reset){
 if(busy)return;
 busy=true;
 try{
  const [id,label,spec]=scenarios.find(s=>s[0]===$("#scenario").value);
  const old=$("#old").checked,f=old?A:B;
  f.hidden=false;(old?B:A).hidden=true;
  if(current!==id+old||reset){await send(f,"seed",{spec});current=id+old;card=0}
  const zoom=Number($("#zoom").value)/100;
  const metrics=await send(f,"measure",{zoom});
  card=Math.max(0,Math.min(card,metrics.length-1));
  if(metrics.length){
   const bounds=await send(f,"show",{index:card});
   f.dataset.card=JSON.stringify(bounds);
  }
  summary.textContent=(old?"Исходная":"Этап 1")+" · "+id+" · "+Math.round(zoom*100)+"% · карточка "+(card+1)+"/"+metrics.length;
  $("#result").textContent=JSON.stringify(metrics,null,2);
 }catch(e){summary.textContent=e.message;$("#result").textContent=e.stack}finally{busy=false}
}
const compare=(a,b)=>Object.keys(a).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]));
const sceneSignature=a=>a.map(({id,route,vessels,groups,labels})=>({id,route,vessels,groups,labels}));
function checkOccludedRoute(id,card){
 if(!id.startsWith("RCA-CTO")&&id!=="LM-CTO")return [];
 const errors=[];
 if(!card?.occlusion?.on||card.occlusion.type!=="c"||!card.occlusion.sites[2])
  errors.push("Expected chronic distal occlusion");
 if(id.startsWith("RCA")){
  const allowed=id==="RCA-CTO-left"?[]:["zbv","zmzhv"];
  if(JSON.stringify(card.branchOptions)!==JSON.stringify(allowed))errors.push("Wrong choices in the transition selector");
 }
 if(id==="RCA-CTO"||id==="RCA-CTO-PDA"||id==="LM-CTO"){
  const label=id==="LM-CTO"?"ПМЖВ":id==="RCA-CTO"?"ЗБВ":"ЗМЖВ";
  const branch=id==="LM-CTO"?"pm":id==="RCA-CTO"?"zbv":"zmzhv";
  if(!card.downstream.includes(branch)||!card.labels?.includes(label)||card.vessels?.length!==3)
   errors.push("The selected route should reach the branch behind the occlusion");
  if(id.startsWith("RCA")){
   const y=Number(card.route?.split(" ").at(-1));
   if(card.selectedBranch!==branch||!(id==="RCA-CTO"?y<35:y>35))errors.push("The mesh ends in the wrong branch");
  }
 }else if(card.vessels?.length!==1)errors.push("A stent without a transition should stay on its artery");
 return errors;
}
async function run(ids=null){
 if(!Array.isArray(ids))ids=null;
 if(busy)return;
 busy=true;current="";
 const results={matrix:[],mutations:[]};
 A.hidden=false;B.hidden=false;document.body.classList.add("running");
 try{
  for(const [id,label,spec] of scenarios.filter(s=>!ids||ids.includes(s[0]))){
   summary.textContent="Сценарий "+id;
   try{
    const [base,candidate]=await Promise.all([send(A,"seed",{spec}),send(B,"seed",{spec})]);
    const differences=compare(base,candidate),tests=[];
    for(const zoom of [1,1.2,1.3,1.5]){
     const [a,b]=await Promise.all([send(A,"measure",{zoom}),send(B,"measure",{zoom})]);
     const defects=b.flatMap(m=>m.expected&&(!m.visible||m.clipping||m.blocking?.length||!(m.activeLength>12))||
      !m.expected&&m.visible?[m]:[]);
     tests.push({zoom,a,b,defects,routeErrors:checkOccludedRoute(id,b[0])});
    }
    results.matrix.push({id,label,differences,tests});
   }catch(e){results.matrix.push({id,error:e.message})}
  }
  for(const [id,action] of [["RCA","remove"],["RCA","move"],["RCA","branch"],["RCA","third"],["3x","size"],["LM","pressure"]].filter(x=>!ids||ids.includes(x[0]))){
   summary.textContent="Undo · "+action;
   const spec=scenarios.find(s=>s[0]===id)[2];
   try{
    await Promise.all([send(A,"seed",{spec}),send(B,"seed",{spec})]);
    const [a,b]=await Promise.all([send(A,"mutate",{action}),send(B,"mutate",{action})]);
    results.mutations.push({id,action,before:compare(a.start,b.start),after:compare(a.change,b.change),
     undo:compare(a.reverted,b.reverted),geometryRestored:JSON.stringify(sceneSignature(b.before))===JSON.stringify(sceneSignature(b.after)),
     baseRestored:compare(a.start,a.reverted),candidateRestored:compare(b.start,b.reverted),
     geometryChanged:JSON.stringify(sceneSignature(b.before))!==JSON.stringify(sceneSignature(b.changed))});
   }catch(e){results.mutations.push({id,action,error:e.message})}
  }
  const a=results.matrix.map(({id,differences,tests,error})=>({id,error,differences,bad:tests?.map(t=>t.defects.length+t.routeErrors.length),
   routeErrors:tests?.flatMap(t=>t.routeErrors),count:tests?.[0]?.b.length}));
  const txt=JSON.stringify({matrix:a,mutations:results.mutations},null,1);
  $("#result").textContent=txt;
  $("#raw").textContent=JSON.stringify(results);
  $("#result").scrollIntoView();
  const url=URL.createObjectURL(new Blob([JSON.stringify(results,null,2)],{type:"application/json"}));
  const d=$("#download");d.href=url;d.download="KAG_stage1_QA.json";d.hidden=false;
  const errors=a.reduce((s,x)=>s+(x.error?1:0)+(x.differences?.length||0)+(x.bad?.reduce((p,n)=>p+n,0)||0),0)+
   results.mutations.filter(m=>m.error||m.before.length||m.after.length||m.undo.length||!m.geometryRestored).length;
  summary.textContent="Проверено "+a.length+" конфигураций · "+errors+" отклонений";
 }finally{A.hidden=true;B.hidden=true;document.body.classList.remove("running");busy=false}
}
$("#run").onclick=run;
$("#scenario").onchange=()=>display(true);
$("#zoom").onchange=$("#old").onchange=()=>display(false);
$("#prev").onclick=()=>{card--;display(false)};
$("#next").onclick=()=>{card++;display(false)};
window.addEventListener("load",()=>{
 const params=new URLSearchParams(location.search);
 $("#scenario").value=params.get("s")||"RCA";$("#zoom").value=params.get("z")||"100";
 $("#old").checked=params.get("base")==="1";
 if(params.has("run"))run(params.get("run")==="1"?null:params.get("run").split(","));else display(true);
});
