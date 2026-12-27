/* Explicit disclosure motion. Presentation only: live hidden/checked state and
   snapshots are committed immediately by the existing handlers. No wrappers,
   timers on clinical values, observers or inline styles in Undo snapshots. */
const Disclosure=(()=>{
 const motion=matchMedia("(prefers-reduced-motion: reduce)"),duration=200,easing="cubic-bezier(.22,.61,.36,1)";
 const active=new Map();let frame=0,pending=null,pressed=null;
 const allowed=()=>!motion.matches&&!KAG_PREVIEW_BUILD&&!document.documentElement.classList.contains("kt-demo")&&!UNDOING&&typeof Element.prototype.animate==="function";
 const visible=e=>e?.isConnected&&e.getClientRects().length&&getComputedStyle(e).display!=="none";
 const rect=e=>visible(e)?e.getBoundingClientRect():null;
 const scale=e=>e.currentCSSZoom||1;
 function cancel(e){const a=active.get(e);if(a){active.delete(e);a.cancel()}}
 function settle(){if(frame)cancelAnimationFrame(frame);frame=0;pending=pressed=null;for(const e of active.keys())cancel(e)}
 function play(el,from,to){
  if(!el?.isConnected)return;
  cancel(el);
  const a=el.animate([from,to],{duration,easing});
  // Long synchronous generator work can leave the frame timeline stale.
  // Start at current monotonic time, not the timestamp of that old frame.
  a.startTime=performance.now();
  active.set(el,a);const done=()=>{if(active.get(el)===a){active.delete(el);a.cancel();if(el.id==="kag-access-editor")placeKagAccessEditor()}};
  a.onfinish=done;a.oncancel=()=>{if(active.get(el)===a)active.delete(el)};
 }
 function hframe(h){return {height:h+"px",boxSizing:"border-box",minHeight:"0px",overflow:"clip"}}
 // Only deliberate disclosures; a normal numeric edit or renderer refresh
 // never enters this list. Existing grid and wizard transitions own their
 // dimensions and are not nested in a second height animation.
 function rawScope(t){
  if(!t?.closest||t.closest("#bfch,[data-del],[data-delbf]"))return null;
  if(t.closest(".bifb .bpre2-add,.bifb .bpre2-remove"))return {el:t.closest(".bpre")?.querySelector(".bpre2-reveal")};
  if(t.closest(".bifb .kiss-add,.bifb .kiss-remove"))return {el:t.closest(".kc")?.querySelector(".kiss-reveal")};
  if(t.closest("[data-add],.gdel,#dom,.lm-separate,.cabg")||
    t.closest(".occ")&&["tr","pka"].includes(t.closest(".row")?.dataset.k)&&!t.closest(".grow"))return {el:$("#arts"),structure:true,anchorAdd:!!t.closest("[data-add]")};
  if(t.closest(".mo,.sti,.phys-add,.phys-remove,[data-fistula-add],[data-fistula-remove],[data-fistula-extra],.fistula-card summary,.sqadd,.sqm,.sqx"))return {el:t.closest(".row")};
  if(t.matches("input[type=checkbox],select")&&t.closest(".row")&&
     t.matches(".occ,.stn,.rs,.dia,.tor,.bif,.md,.wk,.brg,.fr,.mr,.phys-pb,.thr,.ane,.ect,.gdm,.gstr,.gmm,.gfd,.ocs,.ocx,.oc,.oost,.oterm,.ot,.post,.col,.gsrc,.gma,.lm-short,.ss,.sttr,.sttr2,.fst,.grt,.str,.timi,.ths,.lk,.bifd select,.fistula-card select,.fistula-card input[type=checkbox]"))
     return {el:t.closest(".row")};
  if(t.closest(".pre2a,.pre2x,.pb2a,.pb2x")||t.matches("input[type=checkbox],select")&&t.closest(".ent,.bent")&&t.matches(".etx,.tr1,.repeat-on,.exb,.es,.egb,.eo2,.ean,.bapz,.kiss-pair"))
     return {el:t.closest(".ent,.bent")};
  if(t.closest(".foldButton14,.bifb.fold14>.bhd")||t.matches(".kk,.bprv,.bifb .bt,.bifb .bm,.bifb .bs2,.bifb .bfrc input[type=checkbox]"))return {el:t.closest(".bifb")};
  if(t.closest("#qhb"))return {el:$("#qhb").closest(".card")};
  if(t.closest("#synh")&&!t.closest("#synauto"))return {el:$("#synp")};
  if(t.closest("#graft-right-toggle"))return {el:$("#graft-targets form")};
  if(t.closest("#kag-access-editor")&&(t.matches("select[name=site]")||t.closest("[data-kag-access-edit],[data-kag-access-remove],[data-kag-access-new],button[type=submit]")))
     return {el:$("#kag-access-editor")};
  if(t.closest("#evpop")&&(t.matches("select[data-access-context]")||t.closest("[data-nk=adx],[data-nk=adm],[data-nk=ado]")))
     return {el:$("#evpop"),replacement:true};
  return null;
 }
 function scope(t){
  const s=rawScope(t);
  if(!s?.el)return null;
  // Nested reveal while its outer card is still moving: retarget the outer
  // height from the currently painted geometry instead of two competing
  // height limits. Closing an outer card likewise settles child motion.
  for(let parent=s.el.parentElement;parent;parent=parent.parentElement)if(active.has(parent))
   return parent.id==="arts"?{el:parent,structure:true}:{el:parent};
  return s;
 }
 function snapshot(s){
  const r=rect(s?.el);if(!r)return null;
  return {...s,r,items:s.structure?new Map([...s.el.children].map(c=>[c,rect(c)])):null};
 }
 function run(){
  frame=0;const s=pending;pending=null;pressed=null;
  if(!s||!allowed())return;
  const el=s.replacement?$("#evpop"):s.el;
  if(!visible(el))return;
  // Measure actual current animation before cancelling it. The capture
  // rectangle precedes the state mutation; final layout is measured once.
  cancel(s.el);for(const child of active.keys())if(s.el.contains(child))cancel(child);
  const now=rect(el);if(!now)return;
  const h0=s.r.height/scale(el),h1=now.height/scale(el);
  if(s.items){
   // A hide/show of an entire artery/shunt is not a delayed semantic
   // removal. FLIP existing direct rows only; never clone or unhide them.
   // For legacy add-bar actions preserve its established scroll anchoring.
   // Other changes also interpolate the container height so later blocks
   // move in step, without overlap or a bottom-of-form jump.
   if(!s.anchorAdd&&Math.abs(h0-h1)>.7)play(el,hframe(h0),hframe(h1));
   const results=[...el.children].map(child=>[child,s.items.get(child),rect(child)]);
   for(const [child,old,next] of results){
    if(!next)continue;
    if(old){const dy=(old.top-s.r.top)-(next.top-now.top);if(Math.abs(dy)>.6)play(child,{transform:"translateY("+dy/scale(child)+"px)"},{transform:"translateY(0px)"})}
    else if(next.height>0)play(child,{opacity:0,clipPath:"inset(0 0 100% 0)"},{opacity:1,clipPath:"inset(0)"});
   }
   return;
  }
  if(Math.abs(h0-h1)<.7)return;
  // Fixed popup may be repositioned by its existing clamp. Preserve the
  // real final top: never move the interactive anchor out of its viewport.
  const fixed=el.id==="kag-access-editor"||el.id==="evpop";
  const max=fixed?Math.max(h1,(innerHeight-now.top-4)/scale(el)):Infinity;
  play(el,hframe(Math.min(h0,max)),hframe(h1));
 }
 function schedule(s){if(!s)return;pending=s;if(frame)cancelAnimationFrame(frame);frame=requestAnimationFrame(run)}
 function capture(t){if(!allowed())return null;return snapshot(scope(t))}
 function control(t){return t?.closest?.("label")?.querySelector("input[type=checkbox]")||t}
 document.addEventListener("pointerdown",e=>{
  if(!e.isTrusted||e.button!==0)return;
  const t=control(e.target);pressed=capture(t);
  if(!pressed&&active.size&&!e.target.closest("#accpop"))settle();
 },true);
 document.addEventListener("keydown",e=>{
  if(!e.isTrusted)return;
  if([" ","Enter"].includes(e.key))pressed=capture(control(e.target));
  else if(active.size&&e.key.length===1&&!e.target.closest("#accpop"))settle();
 },true);
 document.addEventListener("click",e=>{
  if(!e.isTrusted)return;
  const t=control(e.target),s=scope(t);
  if(!s?.el)return;
  if(pending?.el!==s.el)schedule(pressed?.el===s.el?pressed:capture(t));pressed=null;
 },true);
 document.addEventListener("change",e=>{
  if(!e.isTrusted||!e.target.matches("select,input[type=checkbox]"))return;
  const s=scope(e.target);if(!s||pending?.el===s.el)return;
  schedule(pressed?.el===s.el?pressed:capture(e.target));pressed=null;
 },true);
 // Catalog's synthetic change events originate from a real pointer/keyboard
 // selection; bracket the actual selection, not all synthetic changes.
 function select(t){schedule(capture(t))}
 document.addEventListener("input",e=>{if(e.isTrusted&&!e.target.matches("input[type=checkbox],select")&&active.size)settle()},true);
 document.addEventListener("click",e=>{if(e.target.closest("#undo,#rst,#clear-pci,[data-tab]"))settle()},true);
 motion.addEventListener?.("change",settle);window.addEventListener("resize",settle);
 return {settle,select,
  graft(action){const s=allowed()?snapshot({el:$("#arts"),structure:true}):null;const value=action();schedule(s);return value}};
})();
