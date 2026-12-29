/* A single decorative, non-interactive backdrop for the three approved
   large modal shells. Open/close, focus and model lifecycle stay native. */
window.LargeModalShade=(()=>{
 const root=document.documentElement,motion=matchMedia("(prefers-reduced-motion: reduce)"),ms=200;
 const supported=CSS.supports("backdrop-filter","blur(1.5px)")||CSS.supports("-webkit-backdrop-filter","blur(1.5px)");
 let active="",shade=null,animation=null,slow=!supported,measure=0,skipClose=false;
 const visible=e=>e?.isConnected&&!e.hidden&&e.getClientRects().length&&getComputedStyle(e).display!=="none";
 function eligible(){
  if(root.classList.contains("kt-demo")||location.hash.startsWith("#kt:"))return [];
  const wizard=document.getElementById("bfch"),personal=document.getElementById("pzmod"),help=document.getElementById("clw");
  return [wizard,personal,help?.querySelector("#clb.how")?help:null].filter(visible).sort((a,b)=>parseInt(getComputedStyle(a).zIndex)-parseInt(getComputedStyle(b).zIndex));
 }
 function cancel(){if(animation){animation.cancel();animation=null}}
 function remove(){cancel();shade?.remove();shade=null}
 function opacity(){return shade?Number(getComputedStyle(shade).opacity):0}
 function play(to,immediate=false){
  if(!shade)return;const from=opacity();cancel();shade.style.opacity=String(to);
  if(immediate||motion.matches||typeof shade.animate!=="function"||Math.abs(from-to)<.01){if(to===0)remove();return}
  const el=shade,a=el.animate([{opacity:from},{opacity:to}],{duration:ms,easing:"ease-out",fill:"none"});
  a.startTime=performance.now();animation=a;
  a.onfinish=()=>{if(animation!==a)return;animation=null;a.cancel();if(to===0&&!active&&shade===el)remove()};
 }
 // A slow machine gets a session-local plain dim. Only opening samples
 // three frames; no perpetual animation or resize/scroll measurement.
 function sample(){
  if(slow||motion.matches||!shade)return;const ticket=++measure;let previous=performance.now(),frames=0,late=0;
  const next=now=>{if(ticket!==measure||!active||!shade)return;
   if(now-previous>80)late++;previous=now;frames++;
   if(late>=2){slow=true;shade.classList.add("soft-modal-no-blur");return}
   if(frames<3)requestAnimationFrame(next)
  };requestAnimationFrame(next)
 }
 function sync(){
  const open=eligible(),owner=open.map(e=>e.id).join(" ");
  if(!owner){
   if(!active)return;
   const old=active;active="";measure++;root.removeAttribute("data-large-modal-shade");
   // Returning from How to ordinary journal must not leave the journal
   // under a second dim. Likewise a separately opened existing modal.
   const other=["clw","mod","cmod","appmod","etw"].some(id=>visible(document.getElementById(id)));
   play(0,skipClose||other||old.includes("clw")&&visible(document.getElementById("clw")));skipClose=false;return
  }
  if(active===owner)return;
  const reopening=!active;active=owner;skipClose=false;
  root.setAttribute("data-large-modal-shade",owner);
  if(!shade){shade=document.createElement("div");shade.id="kag-large-modal-shade";shade.inert=true;shade.setAttribute("aria-hidden","true");shade.style.opacity="0";if(slow)shade.classList.add("soft-modal-no-blur");document.body.append(shade)}
  shade.style.zIndex=String(Math.min(...open.map(e=>parseInt(getComputedStyle(e).zIndex)))-1);
  if(reopening){play(1);sample()}
 }
 function settle(){
  // Undo/reset already settle other decorative transitions. If a modal
  // is disappearing in that call, remove shade in the same mutation batch.
  skipClose=true;measure++;
  if(!active)remove();else{cancel();if(shade)shade.style.opacity="1"}
  queueMicrotask(()=>{sync();skipClose=false})
 }
 // Observe only actual shell lifecycle signals. No observer on main's
 // changing clinical data, and no global dialog backdrop.
 const observer=new MutationObserver(sync);
 for(const id of ["pzmod","clw","clb"]) {const e=document.getElementById(id);if(e)observer.observe(e,{attributes:true,attributeFilter:["hidden","class"]})}
 const bodyObserver=new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&n.id==="bfch")))sync()});
 bodyObserver.observe(document.body,{childList:true});
 motion.addEventListener?.("change",()=>{measure++;if(active)play(1,true);else remove()});
 sync();return {sync,settle};
})();
