function stAuto(){if(typeof UNDOING!="undefined"&&UNDOING)return;const st=$("#stent");if(!st)return;if(!st.checked){window._hadSt=0;return}if($$(".srow .ent,.srow .bent").length){window._hadSt=1;return}if(on("ivus")||on("oct")){window._hadSt=0;return}if(window._hadSt){window._hadSt=0;setC(st,false);try{const m=document.createElement("div");m.className="oktoast";m.textContent="Стентов не осталось — стентирование выключено";document.body.append(m);setTimeout(()=>m.remove(),2400)}catch(_){ERR(_)}}}
function oksAuto(){if(typeof UNDOING!="undefined"&&UNDOING)return;const ok=$("#oks");if(!ok||!ok.dataset.auto)return;if(!ok.checked){delete ok.dataset.auto;return}const tr=$$("#arts .row").some(r=>!r.hidden&&!r.classList.contains("hid")&&(($(".occ",r)&&$(".occ",r).checked&&$(".ot",r)&&$(".ot",r).value=="a")||($(".thr",r)&&$(".thr",r).checked)||($(".ths",r)&&$(".ths",r).checked&&$(".stn",r)&&$(".stn",r).checked)));if(tr)return;delete ok.dataset.auto;setC(ok,false);try{depDef();defCol()}catch(_){ERR(_)}try{const m=document.createElement("div");m.className="oktoast";m.textContent="Острой окклюзии и тромбоза не осталось — ОКС выключен";document.body.append(m);setTimeout(()=>m.remove(),2400)}catch(_){ERR(_)}}
document.addEventListener("change",e=>{if(e.isTrusted&&e.target&&e.target.id=="oks")delete e.target.dataset.auto},true);
function c2Auto(){if(typeof UNDOING!="undefined"&&UNDOING)return;const c=$("#c2on");if(!c)return;const sy=new Set(on("stent")?$$(".srow:not(.hid) .ent,.srow:not(.hid) .bent").map(e=>{const k=e.closest(".srow").dataset.k,g=KAGAnatomy.hasRecords()&&RVG(k);return procedureEntry(g?"G"+g:procedureSystem(k))}).filter(Boolean):[]),two=sy.size>1;if(!two)delete c.dataset.off;if(two&&!c.checked&&!c.dataset.off){setC(c,true);c.dataset.auto=1}else if(!two&&c.checked&&c.dataset.auto){setC(c,false);delete c.dataset.auto}}
document.addEventListener("change",e=>{if(e.isTrusted&&e.target&&e.target.id=="c2on"){delete e.target.dataset.auto;if(!e.target.checked)e.target.dataset.off=1;else delete e.target.dataset.off}},true);
const SEGPAL=["rgba(76,175,80,.17)","rgba(0,175,215,.16)","rgba(214,170,40,.22)","rgba(200,80,160,.13)","rgba(110,130,150,.2)","rgba(140,190,40,.2)","rgba(128,91,195,.17)","rgba(224,114,48,.18)"],SEGEV={pf:"rgba(170,40,40,.15)",ca:"rgba(70,20,20,.14)",ra:"rgba(94,107,122,.17)",nr:"rgba(95,100,112,.17)",ac:"rgba(46,125,107,.15)",dx:"rgba(225,45,45,.13)",bap:"rgba(240,150,40,.2)",ta:"rgba(190,60,90,.15)",gp:"rgba(30,150,140,.16)",iv:"rgba(80,90,220,.13)",f:"rgba(130,90,210,.13)"};
function SEGCOL(k){const S=window.SEGSC||{};if(!k)return"";if(/^b\d+$/.test(k))return "rgba(31,94,147,.16)";if(SEGEV[k])return SEGEV[k];if(S[k]!=null)return SEGPAL[S[k]%SEGPAL.length];return""}
function SEGST(t,seq,color){const z=t==="b"?"var(--acc)":color;return z?` style="--sc:${z};box-shadow:inset 5px 0 0 var(--sc)"`:""}
function SEGPAINT(){const t=$("#o2");if(!t)return;const S=window.SEGS&&window.SEGS.o2,w=t.parentNode&&t.parentNode.classList.contains("tw")?t.parentNode:null,old=w&&$(".sgl",w);const ok=S&&!t.dataset.d&&t.value===S.v&&S.R.length&&t.offsetParent;if(!ok){if(old)old.remove();t.classList.remove("sgon");return}let W=w;if(!W){W=document.createElement("div");W.className="tw";t.before(W);W.append(t)}let L=old;if(!L){L=document.createElement("div");L.className="sgl";L.setAttribute("aria-hidden","true");W.insertBefore(L,t)}const cs=getComputedStyle(t);["font","letterSpacing","lineHeight","paddingTop","paddingRight","paddingBottom","paddingLeft","textAlign","wordSpacing","tabSize","borderRadius"].forEach(k=>L.style[k]=cs[k]);L.style.width=t.clientWidth+"px";L.style.height=t.clientHeight+"px";const e_=x=>x.replace(/&/g,"&amp;").replace(/</g,"&lt;");let h="",c=0;S.R.slice().sort((a,b)=>a[0]-b[0]).forEach(r=>{if(r[0]<c)return;const col=SEGCOL(r[2]);h+=e_(S.v.slice(c,r[0]));h+=col?`<span style="background:${col}">${e_(S.v.slice(r[0],r[1]))}</span>`:e_(S.v.slice(r[0],r[1]));c=r[1]});h+=e_(S.v.slice(c))+"\n";if(L._h!==h){L.innerHTML=h;L._h=h}t.classList.add("sgon")}
window.SEGPAINT=SEGPAINT;addEventListener("resize",()=>{try{SEGPAINT()}catch(_){ERR(_)}});
// A numeric edit uses the actual textarea, but remains a draft until Enter or blur.
let cellEdit=null;
function finishCellEdit(cancel=false){
 const draft=cellEdit;if(!draft)return;
 cellEdit=null;
 const {field,token,base,left,right}=draft,text=field.value;
 if(!field.isConnected||field.dataset.d||text!==draft.text)return;
 // If the constructor was rebuilt while this edit was open, never apply a stale draft.
 if(base!==GEN.o2){if(text!==GEN.o2)field.value=GEN.o2;SEGPAINT();return}
 field.value=base;
 const raw=text.slice(left.length,right.length?-right.length:undefined);
 const normalized=(token.kind==="d"?bfPre2Size:bfPre2Pressure)(raw);
 const previous=base.slice(token.from,token.to);
 if(cancel||!normalized||raw===previous){SEGPAINT();return}
 const current=window.pciCellTokens?.ranges.some(x=>x.seq===token.seq&&x.key===token.key&&x.kind===token.kind);
 const card=current&&$(".bifb[data-seq="+JSON.stringify(token.seq)+"]");
 if(!card){SEGPAINT();return}
 const saved=cellOverride(card);
 card.dataset.cellBalloon=JSON.stringify({...saved,key:token.key,[token.kind]:normalized});
 upd();
}
document.addEventListener("click",event=>{
 const field=event.target;
 if(field.id!=="o2"||field.dataset.d)return;
 let caret=field.selectionStart;
 if(cellEdit){
  const {token,left,right}=cellEdit,activeEnd=field.value.length-right.length;
  if(field.selectionStart===field.selectionEnd&&caret>=left.length&&caret<=activeEnd){
   field.setSelectionRange(left.length,activeEnd);return;
  }
  const old=window.pciCellTokens?.ranges.find(x=>caret>activeEnd&&x.from<=caret+token.to-activeEnd&&x.to>=caret+token.to-activeEnd||caret<left.length&&x.from<=caret&&x.to>=caret);
  finishCellEdit();
  if(!old||field.selectionStart!==field.selectionEnd)return;
  caret=window.pciCellTokens?.ranges.find(x=>x.seq===old.seq&&x.kind===old.kind)?.from??-1;
 }
 const current=window.pciCellTokens;
 if(field.selectionStart!==field.selectionEnd||field.value!==current?.text)return;
 const token=current.ranges.find(x=>x.from<=caret&&caret<=x.to);
 if(!token)return;
 const base=field.value;
 cellEdit={field,token,base,left:base.slice(0,token.from),right:base.slice(token.to),text:base};
 field.setSelectionRange(token.from,token.to);
},true);
document.addEventListener("beforeinput",event=>{
 const draft=cellEdit;if(!draft||draft.field!==event.target)return;
 const field=draft.field,end=field.value.length-draft.right.length,collapsed=field.selectionStart===field.selectionEnd;
 const inside=field.selectionStart>=draft.left.length&&field.selectionEnd<=end;
 const edges=collapsed&&(field.selectionStart===draft.left.length&&event.inputType==="deleteContentBackward"||field.selectionEnd===end&&event.inputType==="deleteContentForward");
 if(edges){event.preventDefault();return}
 if(!inside){
  const a=field.selectionStart,b=field.selectionEnd;
  finishCellEdit(true);
  field.setSelectionRange(a,b);
 }
},true);
document.addEventListener("input",event=>{
 const draft=cellEdit;if(!draft||draft.field!==event.target)return;
 const text=draft.field.value;
 if(text.length>=draft.left.length+draft.right.length&&text.startsWith(draft.left)&&text.endsWith(draft.right)){
  draft.text=text;event.stopImmediatePropagation();
 }else cellEdit=null; // Genuine changes outside the numeric range follow the usual manual path.
},true);
document.addEventListener("keydown",event=>{
 if(cellEdit?.field!==event.target||!["Enter","Escape"].includes(event.key))return;
 event.preventDefault();event.stopPropagation();
 finishCellEdit(event.key==="Escape");
},true);
// Textareas emit change before focusout; finish before generic change rebuilds the protocol.
document.addEventListener("change",event=>{
 if(cellEdit?.field!==event.target)return;
 event.stopImmediatePropagation();
 finishCellEdit();
},true);
document.addEventListener("focusout",event=>{if(cellEdit?.field===event.target)finishCellEdit()},true);
function finishRpoCellCopy(event){
 if(cellEdit?.field!==event.target)return;
 const {field,token,right}=cellEdit,a=field.selectionStart,b=field.selectionEnd;
 const end=field.value.length-right.length;
 finishCellEdit();
 const fresh=window.pciCellTokens?.ranges.find(x=>x.seq===token.seq&&x.kind===token.kind);
 if(fresh){
  const pos=i=>i<=token.from?i:i>=end?i+fresh.to-end:Math.min(fresh.to,fresh.from+i-token.from);
  field.setSelectionRange(pos(a),pos(b));
 }
}
document.addEventListener("copy",finishRpoCellCopy,true);
document.addEventListener("input",e=>{if(e.target&&e.target.id=="o2"){const w=e.target.parentNode,l=w&&w.querySelector&&w.querySelector(".sgl");if(l)l.remove();e.target.classList.remove("sgon")}},true);
document.addEventListener("change",event=>{
 const field=event.target;
 if(!field.matches(".bifb input.bpb2,.bifb input.bpq2"))return;
 const value=(field.matches(".bpb2")?bfPre2Size:bfPre2Pressure)(field.value);
 if(value)field.value=value;
},true);
function recanSites(k){
 const r=k&&!k.startsWith("g_")&&row(k);
 if(!r||!$(".occ",r).checked||$(".ot",r).value==="k")return [];
 return $$(".oc",r).flatMap((f,i)=>f.checked?[i]:[]);
}
function recanStentSite(e){
 if($(".ebf",e)?.checked||e.classList.contains("inbif"))return null;
 const sites=$$(".es",e).flatMap((f,i)=>f.checked?[i]:[]);
 return sites.length===1&&recanSites(e.closest(".srow").dataset.k).includes(sites[0])?sites[0]:null;
}

function upd(ns){if(window.DXPAINT)DXPAINT();oksAuto();stAuto();c2Auto();if(!window._DM){const L=$$("#evts .evt[data-t=ta]").filter(d=>$(".evm",d)&&$(".evm",d).checked);if(L.length){window._DM=1;try{const P=L.map(d=>{$(".evm",d).checked=false;return[EVADD("de",$(".evk",d).value),"x"+d.dataset.seq]});_upd(ns);P.forEach(([y,id])=>{const a=(window.EVBY||{})[y.id],b=(window.EVBY||{})[id];if(a&&b)stMove(a,b,false,false,true)})}catch(_){ERR(_)}finally{window._DM=0}}}_upd(ns)}function _upd(ns){syncBeforeText();PostOcclusion.sync();autoBif();syncBifMeasurements();syncKissRoutes();$$("[data-addrecan]").forEach(b=>b.hidden=!recanSites(b.closest(".srow").dataset.k).length);syncPhys();syncCutPredilatation();syncBifPost();window.KISS_AUTOFILL_CHANGED=false;gen();if(window.KISS_AUTOFILL_CHANGED){window.KISS_AUTOFILL_CHANGED=false;gen()}syncAfterText();syncBalloonScope();window.restore15?.();$(".draft14")?.refresh?.();manualTextReview.update();try{WIRESCHED()}catch(_){ERR(_)}reqMark();syncClinicalCopy();fit();try{SEGPAINT()}catch(_){ERR(_)}try{const details=$$("#arts .det"),empty=details.map(d=>![...d.children].some(c=>!c.hidden&&!c.matches('input[type="hidden"]')&&getComputedStyle(c).display!="none"));details.forEach((d,i)=>d.classList.toggle("e0",empty[i]))}catch(_){ERR(_)}if(!ns&&!QK)snap()}
const depDef=()=>{const d=$("#dep");if(!d.dataset.t)d.value=on("oks")?depO():depP()};
["focusin","input"].forEach(ev=>document.addEventListener(ev,e=>{if(e.target.id=="hep2")e.target.dataset.ok=1}));
document.addEventListener("click",e=>{const t=e.target;if(t.matches("#hep,#hep2,#sz,#syn,#cat,#cat2,#dep,.dxa,.dxl,.dxp,.dxw,.v,.va,.m,.fv,.mv,.phys-extra,.phys-pbv,.phys-pbd,.rv,.tv,.brv,.bp,.nv,.eord,.eq,.epp,.edp,.bord,.bpq,.k1p,.k2p,.ki1p,.ki2p,.pp,.bpq2")&&t.matches("input")&&!t.readOnly){let c=true;try{c=t.selectionStart===t.selectionEnd}catch(_){ERR(_)}if(c)t.select()}});
document.addEventListener("click",e=>{const t=e.target;if(!t.matches||!t.matches("textarea[id^=o]")||t.selectionStart!==t.selectionEnd)return;const c=t.selectionStart;for(const m of t.value.matchAll(/(?:давящую|асептическую) повязку через (\d*) ч/g)){const s0=m.index+m[0].length-2-m[1].length,s1=s0+m[1].length;if(c>=s0-1&&c<=s1+1){t.setSelectionRange(s0,s1);break}}});
document.addEventListener("change",e=>{const t=e.target;if(t.matches&&t.matches(".edp,.bpst-edp,.bpst-edp2")){const m=t.value.trim().match(/^(\d{1,2})(\d{2})$/);if(m&&+m[1]<+m[2]){t.value=m[1]+"-"+m[2];t.dispatchEvent(new Event("input",{bubbles:true}))}}},true);
let cur="",MDR=null;
let stentCatalogTrigger=null;
function stentCatalogHistory(rename){
 // Catalog settings are persistent, case Undo is not a catalog undo. Keep
 // historical physical implants on the matching renamed (or retained removed)
 // model instead of assigning the first option when snapshots are restored.
 for(const h of HIST){const template=document.createElement("template");template.innerHTML=h.html;const inputs=[...template.content.querySelectorAll("input:not(.nofl),select:not(.nofl),textarea:not(.nofl)")];
  const old=JSON.stringify(h.vals);let touched=false;
  inputs.forEach((f,i)=>{if(!f.matches('select[data-ls="stent"]'))return;const v=rename.get(h.vals[i])||h.vals[i];if(!v||v==="__ed")return;h.vals[i]=v;f.innerHTML=stentOptions(v);touched=true});
  if(touched){h.html=template.innerHTML;if(h.sig.startsWith(old))h.sig=JSON.stringify(h.vals)+h.sig.slice(old.length)}
 }
}
function saveStentCatalog(){
 const wizard=stentCatalogTrigger?.closest("#bfch")?.stentCatalog;
 const rows=$$("#mls .mi").map(r=>({old:r.dataset.original||"",name:$("input",r).value.trim()})),names=rows.map(r=>r.name).filter(Boolean),before=wizard?.list?.()||lst("stent");
 const warn=message=>{$("#merror").textContent=message;$("#merror").hidden=false;return false};
 if(!names.length)return warn("Оставьте хотя бы одну модель стента.");
 if(new Set(names).size!==names.length)return warn("Названия моделей должны быть различными.");
 const used=new Set([...$$("select[data-ls=stent]").filter(s=>!wizard?.stage||s.closest("#bfch")).map(s=>s.value),...(wizard?.used()||[])]);
 const retained=new Map(rows.filter(r=>r.old&&r.name).map(r=>[r.old,r.name]));
 for(const old of before)if(used.has(old)&&!retained.has(old))return warn("Модель «"+old+"» используется в карточке или мастере. Сначала выберите другую модель.");
 const rename=new Map([...retained].filter(([a,b])=>a!==b));
 if(wizard?.stage){wizard.stage(names,rename);return "draft"}
 LS.stent=names;wizard?.rename(rename);stentCatalogHistory(rename);relist(rename);return true;
}
function closeListEditor(){const trigger=stentCatalogTrigger;stentCatalogTrigger=null;$("#mod").hidden=true;$("#mod").classList.remove("stent-editor");if(trigger?.isConnected)trigger.focus({preventScroll:true})}
document.addEventListener("keydown",e=>{const m=$("#mod");if(m.hidden||cur!=="stent")return;if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();$("#mno").click();return}if(e.key!=="Tab")return;const controls=$$("input,button:not([tabindex='-1'])",m).filter(x=>!x.disabled&&x.getClientRects().length),first=controls[0],last=controls.at(-1);if(e.shiftKey&&e.target===first||!e.shiftKey&&e.target===last){e.preventDefault();(e.shiftKey?last:first)?.focus()}});


function mlAdd(v){const d=document.createElement("div");d.className="mi";d.innerHTML='<span class="mh" title="перетащить">⠿</span><input>'+(cur=="dep"?'<button class="dd g" tabindex="-1" title="по умолчанию при плановом вмешательстве"></button><button class="dd r" tabindex="-1" title="по умолчанию при ОКС; реаниматолог этого отделения — в эпикризе"></button>':'')+'<button class="sm mx" tabindex="-1" title="убрать из списка">✕</button>';$("input",d).value=v;if(cur==="stent"){$(".mx",d).tabIndex=0;$(".mx",d).setAttribute("aria-label","Удалить модель из списка")}$("#mls").append(d);return d}
document.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest(".mi .mh");if(!h)return;e.preventDefault();const it=h.closest(".mi");MDR=SD.start($$("#mls .mi"),it,e.clientY);it.classList.add("drg");$("#mls").classList.add("drgg");try{h.setPointerCapture(e.pointerId)}catch(_){ERR(_)}});
document.addEventListener("pointermove",e=>{if(MDR)SD.move(MDR,e.clientY)});
["pointerup","pointercancel"].forEach(ev=>document.addEventListener(ev,()=>{if(MDR){const d=MDR;MDR=null;d.it.classList.remove("drg");$("#mls").classList.remove("drgg");SD.end(d)}}));
document.addEventListener("change",e=>{const t=e.target;if(t.matches&&t.matches("select.ebs")){t.closest(".ent").dataset.bfx=t.value}},true);
document.addEventListener("input",e=>{const t=e.target;if(t.matches&&t.matches(".sg .v")&&/^\d{4}$/.test(t.value.trim())){const x=t.value.trim(),a=+x.slice(0,2),b=+x.slice(2);t.value=a==b?String(a):Math.min(a,b)+"-"+Math.max(a,b);try{t.setSelectionRange(t.value.length,t.value.length)}catch(_){ERR(_)}}else if(t.matches&&t.matches(".sg .va,.sqd input")&&/^\d{3,}$/.test(t.value.trim())){t.value=t.value.trim().slice(0,2);try{t.setSelectionRange(2,2)}catch(_){ERR(_)}}if(t.matches&&t.matches("input.ez")){const c=t.value.replace(/[^0-9.,xXхХ×*\s]/g,"");if(c!==t.value){const p=Math.max(0,(t.selectionStart||0)-(t.value.length-c.length));t.value=c;try{t.setSelectionRange(p,p)}catch(_){ERR(_)}}}},true);
document.addEventListener("focusin",e=>{const t=e.target;if(t.tagName!="INPUT"||!/^(text|search|tel|number|email|url)$/.test(t.type)||t.readOnly)return;t._fs=1;t._fk=0;setTimeout(()=>{if(document.activeElement===t&&!t._fk)try{t.select()}catch(_){ERR(_)}},0)},true);/* 4.24: если уже начали печатать (страница была занята пересборкой), позднее выделение не стирает набранное */document.addEventListener("keydown",e=>{const t=e.target;if(t&&t._fs!==undefined&&e.key&&e.key.length==1)t._fk=1},true);
document.addEventListener("mouseup",e=>{const t=e.target;if(t&&t._fs){t._fs=0;if(document.activeElement===t){e.preventDefault();try{t.select()}catch(_){ERR(_)}}}},true);
window.ARTSEL="select.gsrc,select.sqk,select.exb,select.strb,select.bm,select.bs2,select.grtb,select.trs";
