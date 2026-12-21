(()=>{
const q=(s,e=document)=>e.querySelector(s),qa=(s,e=document)=>[...e.querySelectorAll(s)];
const afterFrames=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
const rowSt=k=>q('.srow[data-k="'+k+'"]');
const cardList=()=>qa(".srow:not(.hid) .ent,.srow:not(.hid) .bent").sort((a,b)=>
  Number(a.dataset.on??900)-Number(b.dataset.on??900)||+a.dataset.seq-+b.dataset.seq);
function seed(spec){
 RESET();
 if(!q("#stent").checked)q("#stent").click();
 if(spec.dominance){
  q("#dom").value=spec.dominance;
  q("#dom").dispatchEvent(new Event("change",{bubbles:true}));
 }
 if(spec.occlusion){
  const [k,segment]=spec.occlusion,r=row(k);
  q(".occ",r).click();
  const site=qa(".oc",r)[segment];
  if(site&&!site.checked)site.click();
  const type=q(".ot",r);
  if(type){
   const chronic=[...type.options].find(o=>o.textContent.toLowerCase().includes("хрон"));
   if(chronic){type.value=chronic.value;type.dispatchEvent(new Event("change",{bubbles:true}))}
  }
 }
 for(const [k,pos,branch,end,size="3015",overlap=true] of spec.entries){
  if(!vis(k)){row(k).classList.remove("hid");upd()}
  if(branch&&!vis(branch)&&!spec.occlusion){row(branch).classList.remove("hid");upd()}
  addSt(rowSt(k),pos);
  const c=qa(".ent",rowSt(k)).at(-1);
  if(pos.includes("|")){
   qa(".es",c).forEach((x,i)=>x.checked=pos.split("|").includes(String(i)));
   q(".eo2",c).checked=!!spec.ostial;
  }
  if(k==="tr"&&pos!=="o")q(".eo2",c).checked=!!spec.ostial;
  if(branch){
   const [toggle,which,third]=k==="tr"?[".tr1",".trs",".trt"]:[".etx",".exb",".ext"];
   q(toggle,c).checked=true;
   q(which,c).value=branch;
   q(third,c).value=String(end);
   if(q(".exb",c)){q(".exb",c).hidden=false;q(".ext",c).hidden=false}
  }
  if(k==="tr"&&!branch)q(".tr1",c).checked=false;
  q(".ez",c).value=size;
  q(".ov",c).checked=overlap;
  q(".eord",c).value=String(+c.dataset.seq);
  upd();
 }
 if(spec.bif){addBif(spec.bif);upd()}
 if(spec.extra==="balloon"){
  addSt(rowSt("pm"),"2");const c=qa(".ent",rowSt("pm")).at(-1);
  if(typeof BAPT==="function")BAPT(c,true);else throw Error("missing BAPT");
 }
 if(spec.extra==="broken"){
  const c=cardList().at(-1);c.classList.replace("ent","bent");upd();
 }
 if(spec.extra==="recan"){
  const c=cardList().at(-1);c.classList.add("recan");upd();
 }
}
function setZoom(value){
 q("#zmr").click();
 const step=value>window.ZM?"#zmp":"#zmm";
 for(let i=0;i<20&&Math.abs(window.ZM-value)>.001;i++)q(step).click();
 if(Math.abs(window.ZM-value)>.001)throw Error("zoom "+window.ZM);
}
const clean=(k,v)=>v instanceof Element?undefined:v;
function snapshot(){
 return JSON.parse(JSON.stringify({
  outputs:[1,2,3,4,5,6].map(i=>q("#o"+i)?.value),
  statc:STATC(STCOUNT().length),statf:STATF(),count:STCOUNT(),bif:BIFREC(),
  miss:MISS.map(x=>typeof x==="string"?x:x.t||x.e?.className||x.className||""),
  warn:WARN.map(x=>x.t),
  ribbon:qa("#stline>.mb").map(e=>[e.dataset.seq,e.textContent]),
  order:cardList().map(e=>[e.dataset.seq,q(".enum",e)?.textContent]),
  hist:HIST.map(h=>h.sig),
 },clean));
}
function metrics(){
 return cardList().map(c=>{
  const host=q(":scope>.stent-mini",c),svg=host?.shadowRoot?.querySelector("svg");
  const a=host?.getBoundingClientRect(),h=q(".eh",c).getBoundingClientRect(),s=svg?.getBoundingClientRect();
  const active=svg?.querySelector(".sm-active path"),bb=active?.getBBox();
  const inter=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
  const blocking=a&&qa(".eh :is(label,button,select,input),.dxin",c)
   .filter(el=>el.offsetWidth&&el.offsetHeight&&getComputedStyle(el).visibility==="visible"&&inter(a,el.getBoundingClientRect()))
   .map(el=>el.className||el.getAttribute("title")||el.tagName);
  const r={id:c.dataset.seq,number:q(".enum",c)?.textContent,artery:c.closest(".srow").dataset.k,
   expected:!c.matches(".bap,.recan,.bent,.inbif,[data-dual-role]")&&!q(".ebf",c)?.checked,
   visible:!!(a?.width&&s?.width&&h.width&&getComputedStyle(host).visibility==="visible"),
   clipping:!!(a&&s&&(a.left<h.left-1||a.right>h.right+1||a.top<h.top-1||a.bottom>h.bottom+1)),
   blocking,activeLength:active?.getTotalLength().toFixed(2),activeBox:bb&&[bb.x,bb.y,bb.width,bb.height],
   route:active?.getAttribute("d"),groups:qa(".sm-active,.sm-ghost",svg||document.createElement("span")).map(e=>e.dataset.devices),
   vessels:svg&&[...svg.querySelectorAll("g>path[stroke='#aabfce']")].map(e=>e.getAttribute("d")),
   overlap:svg&&[...svg.querySelectorAll(".sm-overlap")].map(e=>e.getTotalLength()/2),
   labels:svg&&[...svg.querySelectorAll("text")].map(e=>e.childNodes[e.childNodes.length-1]?.textContent),
   branchOptions:[...(q(".exb",c)?.options||[])].filter(o=>!o.hidden&&!o.disabled).map(o=>o.value),
   selectedBranch:q(".etx",c)?.checked?q(".exb",c).value:null,
   occlusion:SEM.les[c.closest(".srow").dataset.k]&&{
    on:SEM.les[c.closest(".srow").dataset.k].occ, type:SEM.les[c.closest(".srow").dataset.k].ot, sites:SEM.les[c.closest(".srow").dataset.k].oc
   },
   downstream:["zbv","zmzhv","pm","ov"].filter(k=>!vis(k)),
   view:[innerWidth,innerHeight],height:h.height
  };
  return r;
 });
}
async function mutate(kind){
 const [a,b,c]=cardList();
 const start=snapshot();
 const before=metrics();
 switch(kind){
  case "remove":q(".eh>[data-del]",b).click();break;
  case "move":stMove(c,a,false);break;
  case "size":q(".ez",b).value="3,0 ×";upd();break;
  case "branch":q(".exb",a).value="zmzhv";q(".exb",a).dispatchEvent(new Event("change",{bubbles:true}));break;
  case "pressure":q(".epp",a).value="15";upd();break;
  case "third":qa(".es",b).forEach((e,i)=>e.checked=i===2);upd();break;
 }
 await afterFrames();
 const change=snapshot(),changed=metrics();
 q("#undo").click();
 await afterFrames();
 return {start,before,change,changed,reverted:snapshot(),after:metrics()};
}
function showCard(index){
 const c=cardList()[index],rc=c.getBoundingClientRect();
 const sticky=q("main>.topc")?.getBoundingClientRect()?.bottom||0;
 scrollTo({top:Math.max(0,scrollY+rc.top-sticky-8),behavior:"instant"});
 const r=c.getBoundingClientRect(),h=q(".eh",c).getBoundingClientRect();
 return {index,visible:r.top>=sticky-1&&h.bottom<innerHeight,x:r.x,y:r.y,w:r.width,h:Math.min(r.height,innerHeight-r.y),header:h.height};
}
window.__stage1AuditTest={seed,snapshot,metrics,afterFrames,setZoom};
addEventListener("message",async({source,data})=>{
 if(source!==parent||!data?.qa)return;
 try{
  let value;
  if(data.kind==="seed"){seed(data.spec);await afterFrames();value=snapshot()}
  if(data.kind==="measure"){setZoom(data.zoom);await afterFrames();value=metrics()}
  if(data.kind==="snapshot")value=snapshot();
  if(data.kind==="mutate")value=await mutate(data.action);
  if(data.kind==="show"){value=showCard(data.index);await afterFrames()}
  parent.postMessage({qaResult:data.qa,value},"*");
 }catch(e){parent.postMessage({qaResult:data.qa,error:e.stack||String(e)},"*")}
});
})();
