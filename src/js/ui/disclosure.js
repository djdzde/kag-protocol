/* Explicit disclosure motion. Presentation only: live hidden/checked state and
   snapshots are committed immediately by the existing handlers. No wrappers,
   timers on clinical values, observers or inline styles in Undo snapshots. */
const Disclosure=(()=>{
 const motion=matchMedia("(prefers-reduced-motion: reduce)"),duration=200,easing="cubic-bezier(.22,.61,.36,1)";
 const active=new Map(),quickFlashes=new Map(),kissGhosts=new Map();let frame=0,pending=null,pressed=null;
 const allowed=()=>!motion.matches&&!KAG_PREVIEW_BUILD&&!document.documentElement.classList.contains("kt-demo")&&!UNDOING&&typeof Element.prototype.animate==="function";
 const visible=e=>e?.isConnected&&e.getClientRects().length&&getComputedStyle(e).display!=="none";
 const rect=e=>visible(e)?e.getBoundingClientRect():null;
 const scale=e=>e.currentCSSZoom||1;
 function cancel(e){const a=active.get(e);if(a){active.delete(e);a.cancel()}if(kissGhosts.delete(e))e.remove()}
 function settle(){window.LargeModalShade?.settle();if(frame)cancelAnimationFrame(frame);frame=0;pending=pressed=null;for(const e of active.keys())cancel(e);for(const e of kissGhosts.keys())cancel(e);for(const a of quickFlashes.values())a.cancel();quickFlashes.clear()}
 function play(el,from,to,ms=duration,hold=false,frames=null){
  if(!el?.isConnected)return;
  cancel(el);
  const a=el.animate(frames||[from,to],{duration:ms,easing:frames?"linear":easing,fill:frames?"both":"none"});
  // Long synchronous generator work can leave the frame timeline stale.
  // Start at current monotonic time, not the timestamp of that old frame.
  a.startTime=performance.now();
  active.set(el,a);const done=()=>{if(active.get(el)===a){active.delete(el);a.cancel();if(kissGhosts.delete(el))el.remove();if(el.id==="kag-access-editor")placeKagAccessEditor()}};
  a.onfinish=done;a.oncancel=()=>{if(active.get(el)===a)active.delete(el)};
  if(hold){a.pause();a.currentTime=0}
  return a;
 }
 function hframe(h){return {height:h+"px",boxSizing:"border-box",minHeight:"0px",overflow:"clip"}}
 // Only deliberate disclosures; a normal numeric edit or renderer refresh
 // never enters this list. Existing grid and wizard transitions own their
 // dimensions and are not nested in a second height animation.
 // Saved header background and title toggle in both states. The arrow
 // remains keyboard-accessible; all interactive children stay independent.
 function foldTarget(t){
  const head=t?.closest?.(".bifb>.bhd");if(!head)return null;
  if(t.closest(".foldButton14"))return head.parentElement;
  if(t.closest("button,input,select,textarea,label,a,svg,.mini11,[role=button],[role=link],[tabindex],[contenteditable]"))return null;
  return head.parentElement;
 }
 function rawScope(t){
  if(!t?.closest||t.closest("#bfch,[data-del],[data-delbf]"))return null;
  if(t.closest(".rpo-toggle"))return {el:t.closest(".srow")};
  if(t.closest(".bifb .bpre2-add,.bifb .bpre2-remove"))return {el:t.closest(".bpre")?.querySelector(".bpre2-reveal")};
  if(t.closest(".bifb .kiss-add,.bifb .kiss-remove"))return {el:t.closest(".kc")?.querySelector(".kiss-reveal"),kissInter:true};
  if(t.closest("[data-add],.gdel,#dom,.lm-separate,.cabg")||
    t.closest(".occ")&&["tr","pka"].includes(t.closest(".row")?.dataset.k)&&!t.closest(".grow"))return {el:$("#arts"),structure:true,anchorAdd:!!t.closest("[data-add]")};
  if(t.closest(".mo,.sti,.phys-add,.phys-remove,[data-fistula-add],[data-fistula-remove],[data-fistula-extra],.fistula-card summary,.sqadd,.sqm,.sqx"))return {el:t.closest(".row")};
  if(t.matches("input[type=checkbox],select")&&t.closest(".row")&&
     t.matches(".occ,.stn,.rs,.dia,.tor,.bif,.md,.wk,.brg,.fr,.mr,.phys-pb,.thr,.ane,.ect,.gdm,.gstr,.gmm,.gfd,.ocs,.ocx,.oc,.oost,.oterm,.ot,.post,.col,.gsrc,.gma,.lm-short,.ss,.sttr,.sttr2,.fst,.grt,.str,.timi,.ths,.lk,.bifd select,.fistula-card select,.fistula-card input[type=checkbox]"))
     return {el:t.closest(".row")};
  if(t.closest(".pre2a,.pre2x,.pb2a,.pb2x")||t.matches("input[type=checkbox],select")&&t.closest(".ent,.bent")&&t.matches(".etx,.tr1,.repeat-on,.exb,.es,.egb,.eo2,.ean,.bapz,.kiss-pair"))
     return {el:t.closest(".ent,.bent")};
  if(t.matches(".kk")&&t.closest(".bifb:not(.fold14)"))return {el:t.closest(".bifb"),kiss:true};
  if(foldTarget(t)||t.matches(".kk,.bprv,.bifb .bt,.bifb .bm,.bifb .bs2,.bifb .bfrc input[type=checkbox]"))return {el:t.closest(".bifb")};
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
 // The disappearing rows are already removed/cleared by the model handlers.
 // Capture only their painted presentation, in a closed inert shadow tree;
 // no live inputs, IDs or model selectors remain reachable by the generator.
 const kissMs=300,mask="linear-gradient(to bottom,#000 80%,transparent)";
 function kissRows(k,inter){return inter?[k.querySelector(".kiss-reveal>div")]:[k.querySelector(".kiss-reveal>div"),...k.querySelectorAll(":scope>.kiss-row"),k.querySelector(".kno")]}
 function painted(e){const r=rect(e);return r&&r.height>0&&getComputedStyle(e).visibility==="visible"}
 function visualCopy(e,origin,z){
  const r=e.getBoundingClientRect(),cs=getComputedStyle(e),c=document.createElement(e.tagName==="INPUT"?"input":"div");
  for(const name of ["display","color","background-color","border-top","border-right","border-bottom","border-left","border-radius","box-shadow","font-family","font-size","font-weight","font-style","line-height","letter-spacing","text-align","text-transform","text-decoration","white-space","overflow-wrap","word-break","padding-top","padding-right","padding-bottom","padding-left","opacity","appearance","vertical-align","outline","caret-color"])c.style.setProperty(name,cs.getPropertyValue(name));
  Object.assign(c.style,{position:"absolute",boxSizing:"border-box",margin:"0",left:(r.left-origin.left)/z+"px",top:(r.top-origin.top)/z+"px",width:r.width/z+"px",height:r.height/z+"px",minWidth:"0",minHeight:"0",maxWidth:"none",maxHeight:"none",overflow:"hidden",visibility:"visible",pointerEvents:"none"});
  if(e.tagName==="INPUT"){c.value=e.value;c.type="text";c.tabIndex=-1;c.readOnly=true}
  else {for(const n of e.childNodes)if(n.nodeType===3)c.append(document.createTextNode(n.textContent));for(const child of e.children)if(painted(child))c.append(visualCopy(child,r,z))}
  return c;
 }
 function kissSnapshot(s){
  const k=s.kiss?s.el.querySelector(".kc"):s.el.closest(".kc"),r=rect(k);if(!r)return null;
  const z=scale(k),rows=kissRows(k,s.kissInter),items=[];
  for(const e of rows)if(painted(e)){
   const q=rect(e);if(!q)continue;
   items.push({e,r:q,visual:visualCopy(e,q,z),opacity:+getComputedStyle(e).opacity});
  }
  return {k,r,z,items,inter:s.kissInter};
 }
 function kissMotion(s,effects){
  const f=s.fade;if(!f)return;
  const {k,r,z,items,inter}=f;if(!k.isConnected)return;
  // Reuse the currently painted opacity on a rapid reversal, rather
  // than returning the caption/rows to an opaque or invisible start.
  const ghosts=new Map();
  for(const [g,info] of kissGhosts)if(info.owner===k){
   ghosts.set(info.row,info.opacity*(+getComputedStyle(g).opacity));cancel(g);
  }
  const old=new Map(items.map(q=>[q.e,q]));
  const rows=kissRows(k,inter);
  for(const e of rows){
   const q=old.get(e),next=painted(e),caption=e.matches(".kno");
   if(q&&!next){
    const g=document.createElement("div");g.inert=true;g.setAttribute("aria-hidden","true");g.dataset.kissMotionGhost="";
    Object.assign(g.style,{position:"fixed",zoom:String(z),pointerEvents:"none",overflow:"hidden",zIndex:"2",width:q.r.width/z+"px",height:q.r.height/z+"px",maskImage:mask,maskRepeat:"no-repeat",maskSize:"100% 125%"});
    g.attachShadow({mode:"closed"}).append(q.visual);document.body.append(g);
    // Keep visual overlay outside main so HISTORY can never serialize it.
    // Re-anchor on every painted frame, including scroll and header motion.
    const follow=()=>{if(!kissGhosts.has(g))return;if(!k.isConnected){cancel(g);return}const current=k.getBoundingClientRect();g.style.left=(current.left+q.r.left-r.left)/z+"px";g.style.top=(current.top+q.r.top-r.top)/z+"px";requestAnimationFrame(follow)};
    const from={opacity:1,maskSize:"100% 125%",clipPath:"inset(0)"},to={opacity:0,maskSize:"100% 35%",clipPath:"inset(0 0 100% 0)"};
    // The short neutral caption must fade as intact text, never be
    // clipped into a thin strip. Fade the old text away before its
    // successor reaches legible opacity; keep row geometry unchanged.
    let frames=null;
    if(!inter){
     if(caption){g.style.maskImage="none";frames=[{opacity:1,offset:0},{opacity:0,offset:.60},{opacity:0,offset:1}]}
     else frames=[{...from,offset:0},{opacity:0,maskSize:"100% 71%",clipPath:"inset(0 0 60% 0)",offset:.60},{...to,offset:1}];
    }
    effects.push([g,play(g,from,to,kissMs,true,frames)]);kissGhosts.set(g,{owner:k,row:e,opacity:q.opacity});follow();
   }else if(!q&&next){
    const final=+getComputedStyle(e).opacity;
    const from={opacity:0,maskImage:mask,maskSize:"100% 35%",maskRepeat:"no-repeat"},to={opacity:final,maskImage:mask,maskSize:"100% 125%",maskRepeat:"no-repeat"};
    let frames=null;
    if(!inter){
     const initial=Math.min(final,ghosts.get(e)||0),delay=initial>0?0:.28;
     if(caption)frames=[{opacity:initial,offset:0},{opacity:initial,offset:delay},{opacity:final,offset:1}];
     else frames=[{...from,opacity:initial,offset:0},{...from,opacity:initial,offset:delay},{...to,offset:1}];
    }
    if(frames&&frames[1].offset===0)frames.splice(1,1);
    effects.push([e,play(e,from,to,kissMs,true,frames)]);
   }else if(q&&next&&Math.abs(q.opacity-(+getComputedStyle(e).opacity))>.01){
    effects.push([e,play(e,{opacity:q.opacity},{opacity:+getComputedStyle(e).opacity},kissMs,true)]);
   }
  }
 }
 function snapshot(s){
  const r=rect(s?.el);if(!r)return null;
  return {...s,r,fade:s.kiss||s.kissInter?kissSnapshot(s):null,items:s.structure?new Map([...s.el.children].map(c=>[c,rect(c)])):null,parts:s.kiss?[".bhd",".bb4"].map(q=>{const el=s.el.querySelector(q);return {el,r:rect(el)}}):null};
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
  if(s.parts){
   // Main K is different from intermediate fields: the warning in the
   // header may disappear and move POT by an entire row. Interpolate both
   // flow sections on the same clock, not the outer shell alone.
   const parts=s.parts.map(({el,r})=>({el,r,end:rect(el)}));
   const effects=[];kissMotion(s,effects);
   for(const {el,r,end} of parts)if(r&&end&&Math.abs(r.height-end.height)>.7)
    effects.push([el,play(el,hframe(r.height/scale(el)),hframe(end.height/scale(el)),kissMs,true)]);
   startTogether(effects);
   return;
  }
  if(s.kissInter){const effects=[];kissMotion(s,effects);if(Math.abs(h0-h1)>.7)effects.push([el,play(el,hframe(h0),hframe(h1),kissMs,true)]);startTogether(effects);return}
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
 function startTogether(effects){
  // Hold the initial geometry through this render, then begin both
  // effects together on the next painted frame (long upd may be busy).
  requestAnimationFrame(()=>{const t=performance.now();for(const [el,a] of effects)if(active.get(el)===a){a.play();a.startTime=t}});
 }
 function create(entry){
  if(!allowed()||!visible(entry)||!entry.matches(".ent:not(.bap)"))return;
  const r=rect(entry),h=r.height/scale(entry),margin=getComputedStyle(entry).marginTop;
  if(h<1)return;
  startTogether([[entry,play(entry,{...hframe(0),marginTop:"0px",opacity:.35},{...hframe(h),marginTop:margin,opacity:1},230,true)]]);
 }
 function flashQuick(entry,learnedKiss=false){
  if(!allowed()||!visible(entry))return;
  quickFlashes.get(entry)?.cancel();
  const base=getComputedStyle(entry).boxShadow;
  const a=entry.animate([{boxShadow:base},{boxShadow:learnedKiss?"0 0 0 2px color-mix(in srgb,var(--warn) 60%,transparent),0 0 9px 2px color-mix(in srgb,var(--warn) 25%,transparent)":"0 0 0 3px var(--warn),0 0 10px 2px color-mix(in srgb,var(--warn) 38%,transparent)"},{boxShadow:base}],{duration:480,easing:"ease-in-out",iterations:learnedKiss?2:1});
  a.pause();a.currentTime=0;quickFlashes.set(entry,a);
  requestAnimationFrame(()=>{if(quickFlashes.get(entry)===a){a.play();a.startTime=performance.now()}});
  a.onfinish=()=>{if(quickFlashes.get(entry)===a){quickFlashes.delete(entry);a.cancel()}};
  a.oncancel=()=>{if(quickFlashes.get(entry)===a)quickFlashes.delete(entry)};
 }
 function schedule(s){if(!s)return;pending=s;if(frame)cancelAnimationFrame(frame);frame=requestAnimationFrame(run)}
 function capture(t){if(!allowed())return null;return snapshot(scope(t))}
 function control(t){return t?.closest?.("label")?.querySelector("input[type=checkbox]")||t}
 document.addEventListener("pointerdown",e=>{
  if(!e.isTrusted||e.button!==0)return;
  const t=control(e.target);pressed=capture(t);
  if(!pressed&&active.size&&!e.target.closest("#accpop,.pd,[data-addst],[data-adds],.bwa,[data-bfadd]"))settle();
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
 return {settle,select,create,flashQuick,foldTarget,
  graft(action){const s=allowed()?snapshot({el:$("#arts"),structure:true}):null;const value=action();schedule(s);return value}};
})();
