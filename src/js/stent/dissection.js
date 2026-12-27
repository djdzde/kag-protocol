
/* диссекция: карточка, перетаскивание на стент */
window.dxOf=e=>e&&e.dataset&&e.dataset.seq?$(`.srow .dxc[data-ent="${e.dataset.seq}"]`):null;window.dxAt=(e,c)=>{c.dataset.ent=e.dataset.seq;e.after(c)};
(()=>{const NH={A:"небольшое просветление в просвете артерии, контраст не задерживается",B:"двойной просвет (параллельные ходы), контраст не задерживается или минимально",C:"задержка контраста вне просвета (экстралюминальное «депо»)",D:"спиральный дефект наполнения",E:"новый стойкий дефект наполнения",F:"диссекция с полной окклюзией артерии (TIMI 0)"};
const SV={A:'<rect x="4" y="13" width="92" height="14" rx="3" class="ct"/><ellipse cx="50" cy="19" rx="10" ry="2.2" class="wf" opacity=".75"/>',
B:'<rect x="4" y="11" width="92" height="18" rx="3" class="ct"/><path d="M22 23L30 20H78" class="wl" style="stroke-width:2.2"/>',
C:'<rect x="4" y="13" width="92" height="14" rx="3" class="ct"/><path d="M40 13c2-9 18-9 20 0z" class="ct"/>',
D:'<rect x="4" y="13" width="92" height="14" rx="3" class="ct"/><path d="M22 24Q27 15 32 20T42 20T52 20T62 20T72 20T80 17" class="wl" style="stroke-width:2"/>',
E:'<rect x="4" y="13" width="92" height="14" rx="3" class="ct"/><ellipse cx="50" cy="20" rx="9" ry="5" class="wf"/>',
F:'<rect x="4" y="13" width="46" height="14" rx="3" class="ct"/><path d="M50 13l-6 7 6 7" class="wl"/><rect x="58" y="13" width="38" height="14" rx="3" class="gh"/>'};
const card=()=>`<div class="dxc" data-own-source="${OwnText.newSource()}"><div class="dxh"><b class="dxb"><i class="dxdot"></i>Диссекция</b><select class="dxo" tabindex="-1"><option value="n">неокклюзирующая<option value="o">окклюзирующая</select><label class="c"><input type="checkbox" class="dxn" tabindex="-1">NHLBI</label><span class="dxi" title="классификация NHLBI — нажмите">ⓘ</span><select class="dxt" hidden tabindex="-1">${"ABCDEF".split("").map(x=>`<option value="${x}">тип ${x}`).join("")}</select><label class="c"><input type="checkbox" class="dxiv" tabindex="-1">ВСУЗИ</label><label class="c"><input type="checkbox" class="dxoc" tabindex="-1">ОКТ</label><button class="sm dxx" tabindex="-1" title="убрать диссекцию">✕</button></div><div class="dxloc-row"><label>Локализация <select class="dxloc nofl" aria-label="Локализация диссекции"><option value="auto">Не уточнять</option></select></label><span class="dxloc-warning" hidden title="Ранее выбранная локализация больше не соответствует маршруту или порядку стентов. Уточните её заново.">!</span></div><div class="dxm" hidden><div class="dxcol"><span class="dxh3">глубина</span><select class="dxd" tabindex="-1"><option value="i">интимальная<option value="m">медиальная<option value="a">адвентициальная<option value="h">интрамур. гематома</select></div><div class="dxcol"><span class="dxh3">дуга</span><span class="u"><input class="dxa" inputmode="numeric" maxlength="3" title="дуга окружности сосуда, занятая диссекцией, °"><i>°</i></span></div><div class="dxcol"><span class="dxh3">длина</span><span class="u"><input class="dxl" inputmode="decimal" maxlength="4" title="протяженность диссекции, мм"><i>мм</i></span></div><div class="dxcol"><span class="dxh3">пл. просвета</span><span class="u"><input class="dxp" inputmode="decimal" maxlength="4" title="минимальная площадь просвета в зоне диссекции, мм²"><i>мм²</i></span></div><div class="dxcol dxwu"><span class="dxh3">лоскут</span><span class="u"><input class="dxw" inputmode="numeric" maxlength="4" title="ширина (толщина) лоскута диссекции по ОКТ, мкм"><i>мкм</i></span></div><div class="dxcol"><span class="dxh3">оценка</span><b class="dxg"></b></div></div></div>`;
const tray=()=>$("#dtray");
const paint=()=>{const t=tray();if(t){t.hidden=!$$(".dxc",t).length;$$(".dxc",t).forEach(c=>c.title="перетащите на карточку стента в строке выше")}$$(".srow .dxc").forEach(c=>{const e=$(`.srow .ent[data-seq="${c.dataset.ent}"]`);if(!e){c.remove();return}c.removeAttribute("title");if(e.nextElementSibling!==c)e.after(c);c.style.order=(parseInt(e.style.order)||0)+5;c.hidden=e.hidden});$$(".srow .ent,.srow .bent").forEach(e=>{let b=[...e.children].find(x=>x.classList.contains("dxin"));if(!b){b=document.createElement("button");b.className="dxin";b.type="button";b.tabIndex=-1;e.append(b)}if(b.textContent!=="+"){b.textContent="+";b.title="диссекция · стент поломан · контроль МРК/ФРК";b.setAttribute("aria-label",b.title)}b.hidden=false});
$$(".dxc").forEach(c=>{const n=$(".dxn",c).checked,iv=$(".dxiv",c).checked,oc=$(".dxoc",c).checked;$(".dxt",c).hidden=!n;$(".dxm",c).hidden=!(iv||oc);$(".dxwu",c).hidden=!oc;
const a=num($(".dxa",c).value),l=num($(".dxl",c).value),pA=num($(".dxp",c).value),w=num($(".dxw",c).value),dp=$(".dxd",c).value;let sg=null;
if(oc&&(!isNaN(a)||!isNaN(l)||!isNaN(w)))sg=(a>=60&&l>=3)||(dp!="i"&&w>=200);if(iv&&(!isNaN(pA)||!isNaN(a))&&sg!==true)sg=(pA<4)||(a>=60);
const g=$(".dxg",c);g.textContent=sg==null?"":sg?"значимая":"незначимая";g.className="dxg"+(sg?" y":"")})};
// The selection is persisted by stable implant seq and branch, not by a dynamic option index.
window.DXLOCUI=(c,ctx)=>{
 if(!c||!c.isConnected)return;
 const select=$(".dxloc",c);if(!select)return;
 if(ctx.invalid){c.dataset.dxLocation="none";c.dataset.dxInvalid="1"}
 const before=[...select.options].map(o=>[o.value,o.textContent]),after=ctx.options.map(o=>[o.value,o.label]);
 if(JSON.stringify(before)!==JSON.stringify(after))select.replaceChildren(...ctx.options.map(o=>new Option(o.label,o.value)));
 if(select.value!==ctx.chosen)select.value=ctx.chosen;
 const warn=$(".dxloc-warning",c);if(warn)warn.hidden=!c.dataset.dxInvalid;
};
document.addEventListener("change",event=>{
 const select=event.target;if(!select.matches?.(".dxloc"))return;
 const c=select.closest(".dxc");if(!c)return;
 if(select.value==="auto")delete c.dataset.dxLocation;else c.dataset.dxLocation=select.value;
 delete c.dataset.dxInvalid;
 event.stopImmediatePropagation();upd();
},true);
window.DXPAINT=paint;
(()=>{const b=document.getElementById("sexb");if(!b||!window.IntersectionObserver)return;let arm=1;const io=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting||!arm)return;arm=0;b.classList.remove("sxbl");void b.offsetWidth;b.classList.add("sxbl");setTimeout(()=>b.classList.remove("sxbl"),1400)})},{threshold:1,rootMargin:"-110px 0px 0px 0px"});io.observe(b);window.SXARM=()=>{arm=1;io.unobserve(b);io.observe(b)}})();
(()=>{const K="kagOutFs",F=[.9,1,1.1,1.15,1.2,1.3,1.4,1.5,1.6];let X=false,f=1.15;try{f=+localStorage.getItem(K)||1.15}catch(_){ERR(_)}if(!F.includes(f))f=1.15;
const o=()=>document.querySelector(".out"),btns=()=>{const O=o();if(!O)return;O.querySelectorAll(".card>h2").forEach(h=>{if(h.querySelector(".xpb"))return;const b=document.createElement("button");b.className="sm xpb";b.type="button";b.tabIndex=-1;b.title="развернуть тексты на весь экран";b.textContent="⤢";const t=[...h.childNodes].find(n=>n.nodeType==3&&n.textContent.trim());if(t)t.after(b);else h.prepend(b)});if(!O.querySelector(":scope>.xbar")){const x=document.createElement("div");x.className="xbar";x.innerHTML='<button class="sm" id="xpc" type="button" tabindex="-1" title="свернуть (Esc)">⤡ Свернуть</button><span class="mu">Esc</span><span style="flex:1"></span><span class="mu">размер текста</span><span class="grp"><button class="sm" id="xfm" type="button" tabindex="-1" title="мельче">А−</button><button class="sm" id="xfr" type="button" tabindex="-1" title="щелчок — 115%"></button><button class="sm" id="xfp" type="button" tabindex="-1" title="крупнее">А+</button></span>';O.prepend(x)}if(O.classList.contains("xp")!==X)O.classList.toggle("xp",X);if(document.body.classList.contains("xpm")!==X)document.body.classList.toggle("xpm",X);const r=document.getElementById("xfr"),t=Math.round(f*100)+"%";if(r&&r.textContent!==t)r.textContent=t};
const redraw=()=>{try{$$(".out .tm").forEach(m=>{m.innerHTML="";m._v=null});$$(".out textarea.hlon").forEach(t=>t.classList.remove("hlon"));$$(".out .sgl").forEach(x=>x.remove());$$(".out textarea.sgon").forEach(t=>t.classList.remove("sgon"));upd(1)}catch(_){ERR(_)}};
const setF=v=>{f=v;document.documentElement.style.setProperty("--xfs",String(f));try{if(f==1.15)localStorage.removeItem(K);else localStorage.setItem(K,String(f))}catch(_){ERR(_)}btns();if(o()&&o().classList.contains("xp"))redraw()};
const open_=card=>{const O=o();if(!O)return;X=true;O.classList.add("xp");document.body.classList.add("xpm");redraw();if(card)requestAnimationFrame(()=>{const x=O.querySelector(":scope>.xbar");O.scrollTop=Math.max(0,card.offsetTop-(x?x.offsetHeight:0)-6)})},close_=()=>{const O=o();if(!O||!X)return;X=false;O.classList.remove("xp");document.body.classList.remove("xpm");O.scrollTop=0;redraw()};
document.documentElement.style.setProperty("--xfs",String(f));btns();window.XPSYNC=btns;
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest(".xpb,#xpc,#xfm,#xfp,#xfr");if(!t)return;if(t.matches(".xpb"))open_(t.closest(".card"));else if(t.id=="xpc")close_();else{const i=F.indexOf(f);setF(t.id=="xfr"?1.15:F[Math.max(0,Math.min(F.length-1,i+(t.id=="xfp"?1:-1)))])}});
document.addEventListener("keydown",e=>{if(e.key!=="Escape"||!o()||!o().classList.contains("xp"))return;if(["#cmod","#mod","#wpop","#evpop","#etw","#clw","#dxpop"].some(q=>{const x=document.querySelector(q);return x&&!x.hidden&&x.offsetParent!==null}))return;close_()})})();
(()=>{const K="kagZoom",W0=1600;let man=null;try{const v=localStorage.getItem(K);if(v&&v!="auto"&&+v>=.5&&+v<=3)man=+v}catch(_){ERR(_)}let z=1;
const cwF=()=>document.documentElement.clientWidth||innerWidth,auto=()=>Math.max(1,Math.min(3,Math.floor((cwF()-32)/W0*100)/100));
const ap=()=>{const za=auto();z=man==null?za:man;const cw=cwF(),de=document.documentElement;de.style.setProperty("--zm",String(z));de.style.setProperty("--za",String(za));de.style.setProperty("--pi",Math.max(16,Math.floor((cw-W0*z)/2))+"px");window.ZM=z;const m=document.querySelector("main");if(m){m.style.zoom="";[...m.children].forEach(c=>{if(c.style.zoom)c.style.zoom=""})}
const b=document.getElementById("zmr");if(b){b.textContent=(man==null?"авто ":"")+Math.round(z*100)+"%";b.title=man==null?"масштаб подобран по ширине окна; − и + — подстроить":"масштаб; щелчок — снова «авто» (по ширине окна)"}
try{if(man==null)localStorage.removeItem(K);else localStorage.setItem(K,String(man))}catch(_){ERR(_)}const tc=document.querySelector(".topc");if(tc)de.style.setProperty("--hh",Math.round(tc.getBoundingClientRect().height||0)+"px")};
ap();addEventListener("resize",()=>ap());window.ZMSYNC=()=>{const b=document.getElementById("zmr"),t=(man==null?"авто ":"")+Math.round(z*100)+"%";if(b&&b.textContent!==t)b.textContent=t};
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#zmm,#zmp,#zmr");if(!t)return;if(t.id=="zmr")man=null;else man=Math.max(.7,Math.min(3,Math.round((z+(t.id=="zmp"?.1:-.1))*10)/10));ap()})})();
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;const a=t.closest(".sqadd,.sqm"),x=t.closest(".sqr .sqx");if(a){const r=a.closest(".grow"),n=SQADD(r);upd();if(n)$(".sqv",n).focus();return}if(x){const r=x.closest(".grow");x.closest(".sqr").remove();SQSYNC(r,r.dataset.k.slice(2));upd()}});
document.addEventListener("change",e=>{if(e.target.matches&&e.target.matches(".sqk,.sqt,.sqo,.esq"))upd()});
{let ED=null,P0=null;document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("#emenu button[data-m]");if(!b||e.button!==0)return;P0={b,y:e.clientY,id:e.pointerId}});
document.addEventListener("pointermove",e=>{if(!P0||e.pointerId!==P0.id)return;const mn=$("#emenu");if(!mn){P0=null;return}if(!ED){if(Math.abs(e.clientY-P0.y)<5)return;const its=[...mn.querySelectorAll("button[data-m]")];ED=window.SD.start(its,P0.b,P0.y);P0.b.classList.add("emd");try{P0.b.setPointerCapture(P0.id)}catch(_){ERR(_)}}e.preventDefault();window.SD.move(ED,e.clientY)});
document.addEventListener("pointerup",e=>{if(!P0)return;const mn=$("#emenu"),b=P0.b;P0=null;if(!ED)return;const D=ED;ED=null;b.classList.remove("emd");window.SD.end(D);if(mn){mn._drag=1;setTimeout(()=>{if(mn)mn._drag=0},300);LS._em=[...mn.querySelectorAll("button[data-m]")].map(x=>x.dataset.m);if(window.PERSIST)PERSIST()}})}
function convertRecanAttempt(e,segment,recordUndo=true){
 if(!e||e.classList.contains("recan")||!recanSites(e.closest(".srow").dataset.k).includes(segment))return;
 if(recordUndo)snap();
 e.classList.add("recan");
 for(const f of $$(".tr1,.etx,.eo2,.ov,.ebf",e))f.checked=false;
 $(".eh",e).insertAdjacentHTML("beforeend",'<b>Попытка реканализации</b><label class="c swc recan-sub-toggle"><input type="checkbox" class="rc-sub" role="switch"><span class="swt">Субинтимально</span></label><input type="hidden" class="rc-seg">');
 $(".rc-seg",e).value=String(segment);
 $("[data-del]",e).title="Удалить попытку реканализации";
 BAPT(e,true);
}
function addRecanAttempt(sr,segment){
 if(!recanSites(sr.dataset.k).includes(segment))return;
 snap();
 $("#stent").checked=true;
 addSt(sr,String(segment));
 convertRecanAttempt($$(".ent",sr).at(-1),segment,false);
}
function pickRecanAttempt(sr){
 const sites=recanSites(sr.dataset.k);
 if(sites.length===1){addRecanAttempt(sr,sites[0]);return}
 if(!sites.length)return;
 const d=document.createElement("dialog");d.id="recan-targets";d.className="kag-dialog";
 d.setAttribute("aria-labelledby","recan-targets-title");
 d.innerHTML='<h3 id="recan-targets-title">Треть с окклюзией</h3><div class="recan-target-list"></div><div class="recan-actions"><button type="button" class="sm recan-cancel">Отмена</button></div>';
 const list=$(".recan-target-list",d);
 for(const i of sites){
  const button=document.createElement("button");
  button.type="button";button.className="sm";button.textContent=physLoc(sr.dataset.k,i);button.dataset.recanTarget=i;
  button.onclick=()=>{d.close();addRecanAttempt(sr,i)};
  list.append(button);
 }
 $(".recan-cancel",d).onclick=()=>d.close();
 d.addEventListener("click",event=>{if(event.target!==d)return;const r=d.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)d.close()});
 d.addEventListener("close",()=>d.remove(),{once:true});
 document.body.append(d);d.showModal();
}
window.pickRecanAttempt=pickRecanAttempt;
window.BAPT=(e,on)=>{if(!e)return;if(on){const b=$(".ebf",e)?.checked&&bfOfE(e),r=e.dataset.bfPickRole;if(b&&r){delete b.dataset["bfNoAuto"+r];b.dataset["bfReplace"+r]="1"}}e.classList.toggle("bap",on);if(!on&&e.classList.contains("kiss"))KISSUI(e,false);if(on){kissPrepare(e);const c=dxOf(e);if(c)c.remove();const f=$(".fcc",e);if(f)f.remove();const gz_=$(".gzc",e);if(gz_)gz_.remove();const b=$(".ebf",e);if(b)b.checked=false;delete e.dataset.bfx;delete e.dataset.bfPickRole;delete e.dataset.bfSideConfirmed;delete e.dataset.bfPickTransition;delete e.dataset.bfside}const cp=$(".pretitle",e);if(cp)cp.textContent=on?"баллон · давление":"предилатация";upd()};
function rememberBifFailure(e){
 const b=$(".ebf",e)?.checked&&bfOfE(e);if(!b)return;
 const bm=$(".bm",b).value,bs=$(".bs2",b).value,tech=$(".bt",b).value;
 const role=e.dataset.bfPickRole||(["main","side"].filter(r=>bfPickInfo(b,r,e).exact).length===1?["main","side"].find(r=>bfPickInfo(b,r,e).exact):null);
 if(!role)return;
 // Legacy groups can share a physical row (e.g. inverted LAD–D1). Once one
 // member fails, their automatic "most proximal = main" rule must not turn
 // the surviving, previously valid side implant into the missing main route.
 // Freeze only the other exact unambiguous member of this unchanged group.
 if(!b.dataset.bfPick){
  const other=role==="main"?"side":"main";
  const survivors=$$(".srow:not(.hid) .ent:not(.bap)").filter(x=>x!==e&&$(".ebf",x)?.checked&&bfOfE(x)===b&&bfPickInfo(b,other,x).exact&&!bfPickInfo(b,role,x).exact);
  if(survivors.length===1)survivors[0].dataset.bfKeepFailedRoute=JSON.stringify([b.dataset.seq,bm,bs,tech]);
 }
 // A previously selected role is not the wizard's initial no-auto placeholder.
 // Require an exact route for automatic replacement; later explicit deselection wins.
 delete b.dataset["bfNoAuto"+role];b.dataset["bfReplace"+role]="1";
 const pre=$(".bpb",b).value,pressure=$(".bpq",b).value,second=$(".bpre2on",b)?.checked;
 const pre2=second?$(".bpb2",b).value:"",pressure2=$(".bpq2",b)?.value||"";
 // Freeze the actual preparation at the failed attempt. Cell dilation in T/TAP
 // may have its own explicit structured override. Otherwise choose the largest
 // entered preparation BK, keeping its pressure paired; ties use the second.
 const cell=role==="side"&&["T","tt"].includes(tech)&&($(".bprv",b)?.checked||$$(".ent:not(.bap)").some(x=>x!==e&&$(".ebf",x)?.checked&&bfOfE(x)===b&&(x.dataset.bfPickRole==="main"||bfPickInfo(b,"main",x).exact)));
 const saved=cellOverride(b),active=window.pciCellTokens?.ranges.some(x=>x.seq===b.dataset.seq&&x.key===saved.key);
 const d1_=PRESSURES.normDia(pre),d2_=PRESSURES.normDia(pre2);
 const useSecond=second&&d2_&&(!d1_||Number(d2_.replace(",","."))>=Number(d1_.replace(",",".")));
 const repeatSource=cell&&active&&(saved.d||saved.p)?[saved.d||pre,saved.p||pressure]:useSecond?[pre2,pressure2]:[pre,pressure];
 // Creation order is not failure-time order. Every device card already present
 // at this moment is ineligible for automatic replacement, even if its ID
 // is greater than the failed implant's ID or its ribbon order changes.
 const preexisting=$$(".srow .ent[data-seq],.srow .bent[data-seq]").map(x=>x.dataset.seq);
 e.dataset.bfBreak=JSON.stringify({group:b.dataset.seq,role,bm,bs,tech,pre,pressure,pre2,pressure2,repeatSource,location:bfFailureLocation(e),preexisting});
 const post=$(".g-post",e);if(!$(".repeat-zone",post))post.insertAdjacentHTML("beforeend",`<div class="repeat-zone"><label class="cap repeat-toggle" title="Повторная дилатация после поломки стента. Нативное русло или ячейка стента определяются автоматически">Повторная дилатация <input class="repeat-on" type="checkbox" aria-label="Повторная дилатация после поломки стента" title="Повторная дилатация после поломки стента. Нативное русло или ячейка стента определяются автоматически"><span aria-hidden="true"></span></label><div class="repeat-fields"><span class="u"><input class="rdb" inputmode="decimal" title="Диаметр БК повторной дилатации" placeholder="–"><i>мм</i></span><span class="u"><input class="rdp atm" inputmode="decimal" title="Давление повторной дилатации" placeholder="–"><i>атм</i></span></div></div>`);
}
// Initialize once, on deliberate activation; subsequent toggle/edit/Undo is case-local.
document.addEventListener("change",event=>{
 const t=event.target;
 if(!t.matches?.(".repeat-on")||!t.checked)return;
 const zone=t.closest(".repeat-zone"),entry=t.closest(".bent");
 if(!entry||zone.dataset.initialized)return;
 zone.dataset.initialized="1";
 const info=JSON.parse(entry.dataset.bfBreak||"{}");
 const [d,p]=info.repeatSource||[info.pre||"",info.pressure||""];
 $(".rdb",zone).value=PRESSURES.normDia(d||"");
 $(".rdp",zone).value=PRESSURES.normalize(p||"");
},true);
document.addEventListener("change",event=>{
 const t=event.target;if(!t.matches?.(".rdb,.rdp"))return;
 const value=t.matches(".rdb")?PRESSURES.normDia(t.value):PRESSURES.normalize(t.value);
 if(value)t.value=value;
},true);
const brokenMesh=()=>`<div class="broken-mesh" role="img" aria-label="Деформированный стент, не имплантирован" title="Деформированный стент, не имплантирован"><svg viewBox="0 0 116 36" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8L42 8 53 13 63 8 75 4 109 9M5 29L42 29 53 23 64 29 75 32 109 28M5 8L5 29M109 9L109 28"/><path d="M5 8L16 29 27 8 38 29 48 10 53 23 63 8 64 29 75 4 86 30 97 7 109 28M5 29L16 8 27 29 38 8 46 27 53 13 61 24 65 7 75 32 86 5 97 29 109 9"/></g></svg><span>не имплантирован</span></div>`;
window.BRK=(e,on)=>{if(!e)return;if(on)rememberBifFailure(e);e.classList.toggle("ent",!on);e.classList.toggle("bent",on);if(on){if(!$(".broken-mesh",e))$(".er2",e).insertAdjacentHTML("beforeend",brokenMesh());const c=dxOf(e);if(c)c.remove();const f=$(".fcc",e);if(f)f.remove();const gz_=$(".gzc",e);if(gz_)gz_.remove();if(!$(".btag",e))$(".ea",e).insertAdjacentHTML("afterend",'<span class="btag">стент поломан</span>')}else{$(".broken-mesh",e)?.remove();const g=$(".btag",e);if(g)g.remove();const old=e.dataset.bfBreak?JSON.parse(e.dataset.bfBreak):null;if(old&&(old.historical||$$(".ent:not(.bap)").some(x=>x!==e&&x.dataset.bfx===old.group&&x.dataset.bfPickRole===old.role&&$(".ebf",x).checked))){ $(".ebf",e).checked=false;delete e.dataset.bfx;delete e.dataset.bfPickRole;delete e.dataset.bfSideConfirmed;delete e.dataset.bfPickTransition;delete e.dataset.bfside; }delete e.dataset.bfBreak;$(".repeat-zone",e)?.remove()}$$(".g-post input:not(.rdb):not(.rdp):not(.repeat-on),.epp",e).forEach(x=>x.tabIndex=on?-1:0);upd()};
window.FCT=(e,on)=>{if(!e)return;const f=$(".fcc",e);if(!on){if(f)f.remove();upd();return}if(f)return;$(".er2",e).insertAdjacentHTML("afterend",`<div class="fcc"><b>Контроль</b><select class="fck" tabindex="-1"><option value="МРК">МРК<option value="ФРК">ФРК</select><input class="fcv" inputmode="decimal" maxlength="4" placeholder="0,95" title="значение после стентирования"><span class="fcg"></span><label class="c fsw"><input type="checkbox" class="fcon" tabindex="-1"><span></span>в протокол</label><button class="sm fcx" type="button" tabindex="-1" title="убрать контроль">✕</button></div>`);fcPaint();upd();const v=$(".fcv",e);if(v)v.focus()};
const GZ_MODELS=["Guidezilla","GuideLiner","Telescope"];
function gzAdd(e){$(".er2",e).insertAdjacentHTML("afterend",`<div class="gzc"><b>Гайд-экстензор</b><select class="gzm" tabindex="-1" title="модель гайд-экстензора">${GZ_MODELS.map(x=>"<option>"+x).join("")}</select><span class="gzh">стент позиционирован с помощью гайд-экстензора</span><button class="sm gzx" type="button" tabindex="-1" title="убрать гайд-экстензор">✕</button></div>`);}
window.GZT=(e,on)=>{if(!e)return;const f=$(".gzc",e);if(!on){if(f)f.remove();upd();return}if(f)return;gzAdd(e);upd()};

document.addEventListener("click",e=>{const x=e.target.closest&&e.target.closest(".gzx");if(x){x.closest(".gzc").remove();upd()}});document.addEventListener("change",e=>{if(e.target.matches&&e.target.matches(".gzm"))upd()});
window.fcOpt=(k,v)=>{const n=num(frv(v));return isNaN(n)?null:k=="ФРК"?n>=0.9:n>=0.95};
const fcPaint=()=>$$(".fcc").forEach(c=>{const g=fcOpt($(".fck",c).value,$(".fcv",c).value),l=$(".fcg",c),cb=$(".fcon",c);l.textContent=g==null?"":g?"оптимальный результат":"субоптимальный результат";l.className="fcg"+(g==null?"":g?" y":" n");cb.parentNode.hidden=g==null;if(g!=null&&!cb.dataset.m)cb.checked=g});window.FCPAINT=fcPaint;
document.addEventListener("input",e=>{if(e.target.matches&&e.target.matches(".fcv")){fcPaint();upd()}});
document.addEventListener("change",e=>{const t=e.target;if(!t.matches)return;if(t.matches(".fcon"))t.dataset.m=1;if(t.matches(".fck"))fcPaint();if(t.matches(".fcon,.fck"))upd()});
document.addEventListener("click",e=>{const x=e.target.closest&&e.target.closest(".fcx");if(x){x.closest(".fcc").remove();upd()}});
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;
if(t.closest("#emenu")){const b=t.closest("#emenu button[data-m]"),mn=$("#emenu"),e=mn._e;if(mn._drag){mn._drag=0;return}if(!b)return;mn.remove();if(!b||b.disabled||!e)return;const m=b.dataset.m;
if(m=="dx"){if(!dxOf(e)){const d=document.createElement("div");d.innerHTML=card();dxAt(e,d.firstElementChild);paint();upd()}}else if(m=="br")BRK(e,!e.classList.contains("bent"));else if(m=="ba")BAPT(e,!e.classList.contains("bap"));else if(m=="fc")FCT(e,!$(".fcc",e));else if(m=="gz")GZT(e,!$(".gzc",e));else if(m==="rc"){const i=recanStentSite(e);if(i!=null)convertRecanAttempt(e,i)}return}
{const m0=$("#emenu");if(m0&&!t.closest(".dxin"))m0.remove()}
if(t.closest(".dxin")){const e=t.closest(".ent,.bent"),o=$("#emenu");if(o){const same=o._e===e;o.remove();if(same)return}if(!e)return;const B_=e.classList.contains("bent"),BP_=e.classList.contains("bap"),bt=t.closest(".dxin"),r=bt.getBoundingClientRect(),mn=document.createElement("div");mn.id="emenu";mn._e=e;
const H_={rc:`<button data-m="rc"${BP_||B_||recanStentSite(e)==null?" disabled":""}><span class="emg">⋮⋮</span>Попытка реканализации<small>Карточка становится безуспешной попыткой: стент не имплантирован. Вернуть стент можно через «Отменить».</small></button>`,dx:`<button data-m="dx"${dxOf(e)||B_||BP_?" disabled":""}><span class="emg">⋮⋮</span>+ диссекция<small>Диссекция, по поводу которой установлен этот стент: откроется карточка для уточнения типа и расположения.<br>Пример в тексте: «с полным покрытием зоны диссекции».</small></button>`,br:`<button data-m="br"${BP_?" disabled":B_?' class="on"':""}><span class="emg">⋮⋮</span>${B_?"✓ стент поломан":"стент поломан"}<small>${B_?"нажмите, чтобы вернуть обычный стент":"провести не удалось, ячейки деформированы — в счёт стентов не идёт"}</small></button>`,ba:`<button data-m="ba"${B_?" disabled":e.classList.contains("bap")?' class="on"':""}><span class="emg">⋮⋮</span>${e.classList.contains("bap")?"✓ ":""}баллонная ангиопластика<small>${e.classList.contains("bap")?"нажмите, чтобы вернуть стент":"карточка становится БАП: баллон и давление"}</small></button>`,fc:`<button data-m="fc"${B_||BP_?" disabled":$(".fcc",e)?' class="on"':""}><span class="emg">⋮⋮</span>${$(".fcc",e)?"✓ ":""}контроль МРК / ФРК<small>измерение после этого стента</small></button>`,gz:`<button data-m="gz"${B_||BP_?" disabled":$(".gzc",e)?' class="on"':""}><span class="emg">⋮⋮</span>${$(".gzc",e)?"✓ ":""}гайд-экстензор<small>Добавит в описание позиционирования этого стента выбранную модель.<br>Пример: «позиционирован с помощью гайд-экстензора Guidezilla».</small></button>`},OR_=(Array.isArray(LS._em)?LS._em.filter(k=>H_[k]):[]).concat(Object.keys(H_)).filter((k,i,a)=>a.indexOf(k)==i);mn.innerHTML='<div class="emh">перетащите, чтобы изменить порядок</div>'+OR_.map(k=>H_[k]).join("");
document.body.append(mn);const W_=280;mn.style.left=Math.max(8,Math.min(window.scrollX+r.right-W_,window.scrollX+document.documentElement.clientWidth-W_-8))+"px";mn.style.top=(window.scrollY+r.bottom+4)+"px";return}
if(t.closest("[data-adddis]")){tray().insertAdjacentHTML("beforeend",card());paint();upd();return}
if(t.closest(".dxx")){t.closest(".dxc").remove();upd();return}
if(t.closest(".ttgi")){const pp=$("#dxpop"),a=t.closest(".ttgi");if(!pp.hidden&&pp._a===a){pp.hidden=true;return}tpop(a);pp._a=a;return}
if(t.closest(".eli")){const a=t.closest(".eli"),pp=$("#dxpop");if(!pp.hidden&&pp._a===a){pp.hidden=true;return}ELP(a);pp._a=a;return}
if(t.closest(".dxi")){const c=t.closest(".dxc"),pp=$("#dxpop");if(!pp.hidden&&pp._a===t){pp.hidden=true;return}pop(t,c);pp._a=t;return}
$("#dxpop").hidden=true});
document.addEventListener("change",e=>{const t=e.target;if(!t.closest||!t.closest(".dxc"))return;const c=t.closest(".dxc");
if(t.matches(".dxn,.dxt")&&$(".dxn",c).checked){$(".dxo",c).value=["E","F"].includes($(".dxt",c).value)?"o":"n";delete $(".dxo",c).dataset.m}
if(t.matches(".dxo"))$(".dxo",c).dataset.m=1;
if(t.matches(".dxiv")&&t.checked&&!$("#ivus").checked)$("#ivus").click();if(t.matches(".dxoc")&&t.checked&&!$("#oct").checked)$("#oct").click();paint();upd()});
document.addEventListener("input",e=>{if(e.target.closest&&e.target.closest(".dxm"))paint()});
const TG={1:'<rect class="ct" x="0" y="12" width="100" height="16"/><ellipse cx="50" cy="20" rx="12" ry="6" fill="#fff" opacity=".35"/>',
2:'<rect class="ct" x="0" y="12" width="100" height="16"/><ellipse class="wf" cx="50" cy="15.5" rx="4.5" ry="3.5"/>',
3:'<rect class="ct" x="0" y="12" width="100" height="16"/><ellipse class="wf" cx="50" cy="16.5" rx="13" ry="4.5"/>',
4:'<rect class="ct" x="0" y="12" width="100" height="16"/><ellipse class="wf" cx="50" cy="17" rx="30" ry="5"/>',
5:'<rect class="ct" x="0" y="12" width="60" height="16"/><path class="wf" d="M60 12 L44 12 Q38 15 40 20 Q38 25 44 28 L60 28Z"/><path d="M60 12 L44 12 Q38 15 40 20 Q38 25 44 28 L60 28" fill="none" stroke="#6b7684" stroke-width="1"/><rect class="gh" x="60" y="12" width="40" height="16"/>'};
const TN={1:"возможный тромб: снижение плотности контрастирования, размытость или неровность контура",2:"определённый тромб, наибольший размер ≤ ½ диаметра сосуда",3:"определённый тромб, > ½, но < 2 диаметров сосуда",4:"определённый тромб, ≥ 2 диаметров сосуда",5:"полная окклюзия, обусловленная тромбом"};
const tpop=anc=>{const p=$("#dxpop"),w=anc.closest(".ttgw"),s_=w&&$(".ttg",w),sel=s_?s_.value:"";p.innerHTML=`<div class="dxph">TIMI thrombus grade (TTG) — щёлкните, чтобы закрыть. Серое — контраст в просвете, белое — тромб (дефект наполнения).</div><div class="dxg6">`+[1,2,3,4,5].map(x=>`<div class="dxs${x==sel?" on":""}"><svg viewBox="0 0 100 40">${TG[x]}</svg><b>${x}</b><span>${TN[x]}</span></div>`).join("")+`</div>`;p.hidden=false;const r=anc.getBoundingClientRect();p.style.top=Math.min(r.bottom+6,innerHeight-p.offsetHeight-8)+"px";p.style.left=Math.max(8,Math.min(r.left-20,innerWidth-p.offsetWidth-8))+"px"};
const ELS={"1":'<rect x="4" y="13" width="92" height="14" rx="3" class="ct"></rect><path d="M44 13 Q50 4 56 13 Z" class="ct"></path>',"2":'<rect x="4" y="13" width="92" height="14" rx="3" class="ct"></rect><ellipse cx="50" cy="10" rx="17" ry="6" fill="currentColor" opacity=".28"></ellipse><circle cx="42" cy="7" r="1.6" fill="currentColor" opacity=".55"></circle><circle cx="55" cy="6" r="1.4" fill="currentColor" opacity=".55"></circle><circle cx="60" cy="9" r="1.2" fill="currentColor" opacity=".55"></circle>',"3":'<rect x="4" y="13" width="92" height="14" rx="3" class="ct"></rect><path d="M48 13 L40 1 M50 13 L50 0 M52 13 L60 1" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"></path>',"3cs":'<rect x="4" y="22" width="92" height="12" rx="3" class="ct"></rect><rect x="22" y="2" width="56" height="12" rx="5" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 2"></rect><path d="M50 22 L50 13 M47 22 L43 14 M53 22 L57 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path>'},ELN={"1":"экстралюминальный кратер — контраст выходит за контур артерии, но не растекается","2":"«пятно» контраста в перикарде или миокарде без струйного истечения","3":"струйная экстравазация контраста через отверстие ≥ 1 мм","3cs":"перфорация в полость (левый или правый желудочек, коронарный синус и др.) — «cavity spilling»"},ELK={"1":"I","2":"II","3":"III","3cs":"III-CS"};
window.ELP=anc=>{const p=$("#dxpop"),ep=$("#evpop"),id=ep&&ep.dataset.id,x=(window.EVL||[]).find(z=>z.id==id),sel=x&&x.d?($(".pfe",x.d)||{}).value:"";p.innerHTML=`<div class="dxph">Классификация перфораций Ellis (1994) — щёлкните, чтобы закрыть. Тип III и III-CS — наиболее опасные (риск тампонады).</div><div class="dxg6" style="grid-template-columns:repeat(2,1fr)">`+["1","2","3","3cs"].map(k=>`<div class="dxs${k==sel?" on":""}" style="color:#6b7480"><svg viewBox="0 0 100 40">${ELS[k]}</svg><b>${ELK[k]}</b><span style="color:var(--fg)">${ELN[k]}</span></div>`).join("")+`</div>`;p.hidden=false;p.style.zIndex=70;const r=anc.getBoundingClientRect();p.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-p.offsetHeight-8))+"px";p.style.left=Math.max(8,Math.min(r.left-20,innerWidth-p.offsetWidth-8))+"px"};
const pop=(anc,c)=>{const p=$("#dxpop"),sel=$(".dxn",c).checked?$(".dxt",c).value:"";p.innerHTML=`<div class="dxph">Классификация диссекций NHLBI (Huber, 1991) — щёлкните, чтобы закрыть. Типы A–B обычно доброкачественные, C–F — клинически значимые; E и F считаются окклюзирующими.</div><div class="dxg6">`+"ABCDEF".split("").map(x=>`<div class="dxs${x==sel?" on":""}"><svg viewBox="0 0 100 40">${SV[x]}</svg><b>${x}</b><span>${NH[x]}</span></div>`).join("")+`</div>`;p.hidden=false;const r=anc.getBoundingClientRect();p.style.top=Math.min(r.bottom+6,innerHeight-p.offsetHeight-8)+"px";p.style.left=Math.max(8,Math.min(r.left-20,innerWidth-p.offsetWidth-8))+"px"};
/* перетаскивание карточки из лотка на стент */
let G=null;document.addEventListener("pointerdown",e=>{const c=e.target.closest&&e.target.closest("#dtray .dxc");if(!c||e.button!==0||e.target.closest("select,input,button,label"))return;e.preventDefault();
const gh=document.createElement("div");gh.className="dxghost";gh.textContent="диссекция";document.body.append(gh);G={c,gh};mv(e)});
const tgt=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);if(!el)return null;const mc=el.closest("#stline .mc");if(mc)return entBy(mc.dataset.seq);return el.closest(".srow .ent")};
const mv=e=>{if(!G)return;G.gh.style.left=e.clientX+10+"px";G.gh.style.top=e.clientY+10+"px";$$(".dxhov").forEach(x=>x.classList.remove("dxhov"));G.gh.hidden=true;const t=tgt(e);G.gh.hidden=false;if(t){const mc=$(`#stline .mc[data-seq="${t.dataset.seq}"]`);(mc||t).classList.add("dxhov")}};
document.addEventListener("pointermove",mv);
document.addEventListener("pointerup",e=>{if(!G)return;G.gh.hidden=true;const t=tgt(e);G.gh.remove();$$(".dxhov").forEach(x=>x.classList.remove("dxhov"));if(t&&!dxOf(t)){dxAt(t,G.c);paint();upd()}G=null});
setTimeout(paint,0)})();
