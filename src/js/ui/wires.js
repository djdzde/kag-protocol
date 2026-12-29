/* One existing clinical generator, independently probed for each enabled basin.
   Simulations change only its requested count, never the procedure or saved preferences. */
const wirePrefSelector=b=>b==="R"?"#wirePrefR":"#wirePref";
const wireBasin=sys=>anomalyProcedureKey(sys)?sys.split(":")[1]:sys==="R"?"R":sys==="L"||isLeftOstium(sys)?"L":sys?.startsWith("G")?ag(sys.slice(1))?.sys:null;
const wireClinical=new WeakMap();
let WIRET=0,WIREG=0;
function WIREPROJECT(profile,basins,clinical){
 const root=$("#wrw"),dual=$("#wireDual");if(!root||!dual)return;
 const mixed=basins.length===2,primary=basins[0]||"L";
 syncUiProp(root,"hidden",!on("stent"));syncUiProp(dual,"hidden",!mixed);root.toggleAttribute("data-dual",mixed);
 if(root.hidden)return;
 if(mixed){
  delete root.dataset.fixed;delete root.dataset.pale;
  for(const scope of $$(".wire-basin",dual)){
   const b=scope.dataset.basin;wireClinical.set(scope,clinical[b].join(" "));WIREPARAM(scope,b,profile[b]);
  }
 }else WIREPARAM(root,primary,profile[primary]);
}
function WIREPARAM(scope,basin,{minimum,limit,effective,choice}){
 const allow=choice&&minimum<limit,key=[basin,minimum,limit,effective,allow].join(":");
 if(scope.dataset.wireKey!==key){WIRERESET(scope);scope.dataset.wireKey=key}
 Object.assign(scope.dataset,{basin,minimum,limit,effective,choice:allow?"1":"0"});
 const {legacy,tri,buttons}=WIRECONTROLS(scope);
 if(legacy)syncUiProp(tri,"hidden",limit!==3);
 else buttons.find(x=>x.dataset.wire==="3").hidden=limit!==3;
 if(!allow)WIREAPPLY(WIREJOB(scope));
 else if(!scope.hasAttribute("data-pale"))WIREPAINT(scope,effective,minimum===1?[]:minimum===2?[1]:[1,2],false);
}
function WIRECONTROLS(scope){
 const legacy=scope.id==="wrw",tri=legacy?$("#wireTriple",scope):$(".wire-three",scope);
 return{legacy,tri,buttons:$$("button",tri),labels:legacy?$$(".wrg>span",scope):[]};
}
function WIRERESET(scope){
 const {buttons,labels}=WIRECONTROLS(scope);
 for(const x of labels.concat(buttons)){x.classList.remove("wpale");if("wt" in x.dataset){if(x.dataset.wt)x.title=x.dataset.wt;else x.removeAttribute("title");delete x.dataset.wt}}
 delete scope.dataset.pale;delete scope.dataset.fixed;
}
function WIREPAINT(scope,show,pale,fixed){
 const {legacy,buttons,labels}=WIRECONTROLS(scope);
 if(legacy){
  const w2=$("#w2");w2.checked=show>=2;$("#w3").checked=show===3;
  w2.disabled=fixed||Number(scope.dataset.minimum)>=2;
  $(".wrg",scope).setAttribute("aria-disabled",String(w2.disabled));
 }
 for(const b of buttons){const n=Number(b.dataset.wire);b.disabled=fixed||pale.includes(n);b.setAttribute("aria-pressed",String(n===show))}
 const tip="не меняет текст: проводников и так "+show;
 pale.forEach(n=>{const el=legacy&&scope.dataset.limit!=="3"?labels[n-1]:buttons[n-1];if(el){el.classList.add("wpale");el.dataset.wt=el.title||"";el.title=tip}});
 scope.dataset.displayed=String(show);
 scope.toggleAttribute("data-fixed",fixed);
}
function WIREJOB(scope){
 const {basin,limit,effective,choice}=scope.dataset,ns=limit==="3"?[1,2,3]:[1,2],cur=+effective||1;
 const T={[cur]:GEN.o2||""};if(choice!=="1")for(const n of ns)T[n]=T[cur];
 return{scope,basin,ns,cur,choice:choice==="1",T};
}
function WIREJOBS(){
 const root=$("#wrw");
 return !root||root.hidden?[]:(root.hasAttribute("data-dual")?$$(".wire-basin",root):[root]).map(WIREJOB);
}
function WIREMODEL(){
 try{window.MDLON=1;prepareModelRows();MEL=modelElementMap;return[MODEL(),MEL]}
 finally{MEL=null;window.MDLON=0}
}
function WIREPROBE(job,n,M,els){
 const sG=Object.assign({},GEN),sS=SEM,sW=window.WOVR,sFX=window.GFX,sGM=GM,sGMV=GMV,FX=[];
 const override={basin:job.basin,count:n};
 try{
  window.WOVR=override;window.GFX=FX;GM=M;GMV=MVIEW(M,els);genT(FX,M);
  job.T[n]=GEN.o2||"";
 }finally{
  if(SEM)SEM.byRow=null;GM=sGM;GMV=sGMV;window.GFX=sFX;window.WOVR=sW;
  for(const k in GEN)delete GEN[k];Object.assign(GEN,sG);window.SEM=SEM=sS;
 }
}
function WIREAPPLY({scope,ns,cur,T}){
 const minimum=Number(scope.dataset.minimum)||1;
 const eq=ns.filter(n=>T[n]===T[cur]&&n>=minimum);let show=Math.max(cur,minimum),pale=ns.filter(n=>n<minimum);
 if(eq.length>1){
  const text=scope.id==="wrw"?T[cur]:wireClinical.get(scope)||"";
  const real=/третий проводник/i.test(text)?3:/второй проводник/i.test(text)?2:1;
  show=minimum>1?Math.min(...eq):eq.includes(real)?real:Math.max(...eq);
  pale=pale.concat(eq.filter(n=>n!==show));
 }
 WIRERESET(scope);scope.dataset.pale=pale.join(",");
 WIREPAINT(scope,show,pale,ns.every(n=>n===show||pale.includes(n)));
 return{show,pale,cur,diff:ns.filter(n=>T[n]!==T[show])};
}
function WIRESCHED(){
 clearTimeout(WIRET);const g=++WIREG;
 if(window._ETR||$(".draft14")&&on("stent"))return;
 WIRET=setTimeout(()=>WIREA(g),200);
}
function WIREA(g){
 if(g!==WIREG)return;
 const jobs=WIREJOBS().filter(job=>job.choice);
 if(!jobs.length)return;
 const steps=jobs.flatMap(job=>job.ns.filter(n=>n!==job.cur).map(n=>[job,n])),SL=window.WIRESL=[];
 let model;
 const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:500}):setTimeout(f,0);
 const step=i=>idle(()=>{
  if(g!==WIREG)return;
  const t0=performance.now();
  try{if(i<0)model=WIREMODEL();else{const [job,n]=steps[i];WIREPROBE(job,n,...model)}}
  catch(e){ERR(e);return}finally{SL.push(performance.now()-t0)}
  if(i+1<steps.length)step(i+1);else jobs.forEach(job=>{if(job.scope.isConnected)WIREAPPLY(job)});
 });
 step(-1);
}
function WIREDRY(){
 const jobs=WIREJOBS();if(!jobs.length)return null;
 if(jobs.some(j=>j.choice)){
  const model=WIREMODEL();
  jobs.forEach(job=>{if(job.choice)job.ns.filter(n=>n!==job.cur).forEach(n=>WIREPROBE(job,n,...model))});
 }
 return jobs.length===1?jobs[0]:jobs;
}
function WIRECMP(){const r=WIREDRY();return !r?null:Array.isArray(r)?r.map(WIREAPPLY):WIREAPPLY(r)}
function WIRECHOICE(control,n){
 const root=$("#wrw"),scope=control.closest(".wire-basin")||root;
 if(root.hidden||scope.dataset.basin==null||scope===root&&root.hasAttribute("data-dual"))return false;
 if(n<(Number(scope.dataset.minimum)||1)||n>(Number(scope.dataset.limit)||2)||scope.hasAttribute("data-fixed")||(scope.dataset.pale||"").split(",").includes(String(n)))return false;
 $(wirePrefSelector(scope.dataset.basin)).value=String(n);
 return true;
}
function WIREBLOCK(e){
 const root=$("#wrw"),b=e.target.closest?.("#wrw button[data-wire]"),lab=e.target.closest?.("#wrw .wrg");
 if(!b&&!lab)return;
 const scope=b?.closest(".wire-basin")||root,n=b?+b.dataset.wire:on("w2")?1:2;
 if(!(scope.dataset.pale||"").split(",").includes(String(n)))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.type==="mousedown")try{
  $$(".oktoast.optdis").forEach(x=>x.remove());const m=document.createElement("div");m.className="oktoast optdis";
  m.textContent="«"+n+"» не меняет текст: проводников и так "+scope.dataset.displayed;
  document.body.append(m);setTimeout(()=>m.remove(),3500);
 }catch(err){ERR(err)}
}
document.addEventListener("mousedown",WIREBLOCK,true);
document.addEventListener("click",WIREBLOCK,true);
