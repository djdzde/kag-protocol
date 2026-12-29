
(()=>{const tip=document.createElement("div");tip.id="tip";tip.hidden=true;document.body.append(tip);
const MED=`<div class="mdw"><svg viewBox="0 0 150 74" role="img" aria-label="Схема Medina"><g fill="none" stroke-linecap="round" stroke-width="7"><path d="M8 30H70" stroke="var(--acc)"/><path d="M70 30H142" stroke="var(--mid)"/><path d="M70 30L122 64" stroke="var(--ok)"/></g><g font-size="15" font-weight="700" font-family="inherit" text-anchor="middle"><text x="38" y="20" fill="var(--acc)">П</text><text x="108" y="20" fill="var(--mid)">Д</text><text x="82" y="64" fill="var(--ok)">Б</text></g></svg><div><b>Medina: П, Д, Б</b><br>П – проксимальный, Д – дистальный отдел основной ветви, Б – боковая ветвь.<br>1 – стеноз ≥50%, 0 – стеноз <50% или отсутствует: 110 → 1,1,0</div></div>`;
const QC=[["85","стеноз",0],["х","окклюзия",1],["д70","Ø≈2",0],["дм7","Ø<2",0],["ш","шунт",0],["шди","шунт+ДИ",0],["с","стент",1],["ср55","рестеноз",1],["мн","переключить множ. участки",0],["мн90","90% и множ. участки",0],["со","окл. в стенте",1],["о","о. окл.+стент",1],["м75","мостик",2]];
const QHC=(g,pm)=>`<span class="qq" title="код + пробел или Enter; две цифры – переход к следующей трети; Delete в пустом поле снимает код">${QC.filter(r=>r[2]==2?pm&&!g:(!g||r[2])).map(r=>`<span><b class="qc">${r[0]}</b> ${r[1]}</span>`).join("")}</span>`;
const T=[["quick",".sg .v",t=>QHC(!!t.closest(".grow"),(t.closest(".row")||{dataset:{}}).dataset.k=="pm")],["medina",".bifd input.m",()=>MED],
["stent","input.ez",()=>"<b>Размер стента</b><div class=\"qt\"><b class=\"qc\">3015</b><span>3,0 × 15 мм</span><b class=\"qc\">27518</b><span>2,75 × 18 мм</span><b class=\"qc\">4038</b><span>4,0 × 38 мм</span><b class=\"qc\">324</b><span>3,0 × 24 мм</span></div><div class=\"mu\">Красная рамка – размер не введён.</div>"],
["ivPostDiameter","#evpop.ivpop input[data-f=dia]",()=>'<b>Диаметр стента, мм</b><div class="qt"><b class="qc">35</b><span>3,5</span><b class="qc">3537</b><span>3,5–3,7</span></div>'],
["balloon","input.eb,input.eb2,input.edb,input.k1,input.k2,input.ki1,input.ki2,input.pb,input.bpb,input.bpb2",()=>"<b>Диаметр баллона, мм</b><div class=\"qt\"><b class=\"qc\">25</b><span>2,5</span><b class=\"qc\">3</b><span>3,0</span><b class=\"qc\">275</b><span>2,75</span></div>"],
["ffr","input.fv,input.mv,input.phys-extra,input.phys-pbv",()=>"<b>ФРК / МРК</b><div class=\"qt\"><b class=\"qc\">079</b><span>0,79</span><b class=\"qc\">88</b><span>0,88</span><b class=\"qc\">100</b><span>1,00</span></div>"],
["physDelta",".phys-pb-delta,input.phys-pbd",()=>"<b>Локальный перепад (Δ)</b><div class=\"qt\"><b class=\"qc\">03</b><span>0,03</span><b class=\"qc\">05</b><span>0,05</span><b class=\"qc\">08</b><span>0,08</span></div>"],
["rs","input.rv",()=>"<b>Рестеноз, %</b><div class=\"mu\">Красная рамка – значение не введено.</div>"],["w2","#wrw .wrg,#wrw .wrg *,#wrw>.l",()=>"<b>Разные артерии: один или два проводника</b><div class=\"qt\" style=\"grid-template-columns:auto 1fr\"><b class=\"qc\">1</b><span>работа одним проводником — его переводят из артерии в артерию; при возврате — «проводник 0,014\" повторно проведен…»</span><b class=\"qc\">2</b><span>работа двумя проводниками — второй проводят и оставляют: «Далее, второй проводник 0,014\" проведен…»</span></div>"],["bifs","select.bt",t=>window.BIFS?window.BIFS(t):""],
["graftBed",".grow label:has(>.gdi),.grow input.gdi",()=>"<b>ДИ русла</b><div>Диффузно изменённое артериальное русло за анастомозом. Относится к артериям, контрастируемым по шунту, а не к самому шунту.</div>"],
["graftDegeneration",".grow label:has(>.gdm),.grow input.gdm",()=>"<b>Дегенерация шунта</b><div>Дегенеративные изменения самого шунта. Укажите протяжённость и, при наличии, степень сужения.</div>"]];
const off=()=>new Set(Array.isArray(LS._tips)?LS._tips:[]);
const find=t=>{if(!t||!t.matches)return null;for(const e of T)if(t.matches(e[1]))return off().has(e[0])?null:e;return null};
const aneurysmGuide=`<b>Формы аневризм коронарных артерий</b><div class="anforms"><div>Мешотчатая<svg viewBox="0 0 150 72" role="img" aria-label="Локальное боковое выпячивание"><path d="M4 44H60C68 42 52 8 76 8S84 42 92 44H146V56H4Z"/></svg></div><div>Веретенообразная<svg viewBox="0 0 150 72" role="img" aria-label="Плавное продольное расширение"><path d="M4 30H24C43 30 54 13 75 13S106 30 126 30H146V42H126C106 42 94 59 75 59S44 42 24 42H4Z"/></svg></div></div>`;
const markisGuide=`<b>Классификация эктазии по Markis</b>
<div>I — диффузная эктазия двух или трёх основных коронарных артерий.</div>
<div>II — диффузная эктазия одной артерии и локальная эктазия другой.</div>
<div>III — диффузная эктазия одной артерии.</div>
<div>IV — локальная эктазия.</div>`;
let cur=null,tm=0,ht=0;
function place(){if(!cur)return;const Q=cur.matches(".sg .v");tip.classList.toggle("qk",Q);const rw=Q&&cur.closest(".row");if(Q)tip.style.maxWidth=Math.min(innerWidth-12,rw.getBoundingClientRect().width)+"px";else tip.style.maxWidth="";const r=Q?(rw.querySelector(".h>b")||cur).getBoundingClientRect():cur.getBoundingClientRect(),rr=Q?rw.getBoundingClientRect():r,w=tip.offsetWidth,hh=tip.offsetHeight,hb=Q?(($(".topc")||{getBoundingClientRect:()=>({bottom:0})}).getBoundingClientRect().bottom):0;const top0=Math.max(6,(($(".topc")||{getBoundingClientRect:()=>({bottom:0})}).getBoundingClientRect().bottom)+4);let x=Math.max(6,Math.min(innerWidth-w-6,Q?r.left:r.left+r.width/2-w/2)),y=Q?rr.top-hh+2:r.top-hh-8;if(y<6){if(Q)y=rr.bottom-2;else{y=Math.max(top0,Math.min(innerHeight-hh-6,r.top+r.height/2-hh/2));x=r.right+10+w<=innerWidth-6?r.right+10:Math.max(6,r.left-w-10)}}if(y+hh>innerHeight-6)y=Math.max(6,innerHeight-hh-6);if(cur.matches("#evpop.ivpop input[data-f=dia]")){
 const card=cur.closest(".ivpop").getBoundingClientRect(),gap=6;
 // Prefer side-by-side placement; otherwise above/below the whole card.
 const choices=[[card.right+gap,r.top],[card.left-w-gap,r.top],[card.left,card.top-hh-gap],[card.left,card.bottom+gap]];
 for(const [a,b] of choices){
  const px=Math.max(6,Math.min(innerWidth-w-6,a)),py=Math.max(6,Math.min(innerHeight-hh-6,b));
  if(px+w<=card.left||px>=card.right||py+hh<=card.top||py>=card.bottom){x=px;y=py;break}
 }
}tip.style.left=x+"px";tip.style.top=y+"px"}
function clearGuide(){
 if(!cur?.matches(".aneinfo"))return;
 cur.setAttribute("aria-expanded","false");
 if(cur.matches(".markisinfo"))cur.removeAttribute("aria-describedby");
}
function show(t,e){clearGuide();cur=t;tip.classList.toggle("iv-dia-tip",e[0]==="ivPostDiameter");tip.classList.toggle("md",e[0]=="medina");tip.classList.toggle("bs",e[0]=="bifs");tip.innerHTML=e[2](t)+(t.getAttribute("aria-description")&&t.matches("input.bpb,input.k1,input.k2")?`<div class="mu">${t.getAttribute("aria-description")}</div>`:"")+(e[0]=="quick"?`<button class="tx" data-tipoff="quick" tabindex="-1" title="больше не показывать">✕</button>`:`<button class="tx" data-tipoff="${e[0]}" tabindex="-1">✕ больше не показывать</button>`);tip.hidden=false;place()}
const hide=()=>{clearTimeout(tm);clearTimeout(ht);clearGuide();cur=null;tip.hidden=true;tip.classList.remove("iv-dia-tip")};
document.addEventListener("click",e=>{const b=e.target.closest(".aneinfo");if(!b)return;const was=cur===b&&!tip.hidden;hide();if(was)return;cur=b;b.setAttribute("aria-expanded","true");tip.classList.remove("qk","md","bs");const markis=b.classList.contains("markisinfo");tip.innerHTML=markis?markisGuide:aneurysmGuide;if(markis)b.setAttribute("aria-describedby",tip.id);tip.hidden=false;place()});
let TCH=false;document.addEventListener("pointerdown",e=>{TCH=e.pointerType=="touch"||e.pointerType=="pen";if(!tip.hidden&&!tip.contains(e.target)&&e.target!==cur)hide()},true);
const later=()=>{clearTimeout(ht);ht=setTimeout(hide,tip.classList.contains("iv-dia-tip")?650:300)};
document.addEventListener("mouseover",e=>{if(tip.contains(e.target)){clearTimeout(ht);return}const f=find(e.target);if(!f)return;clearTimeout(tm);clearTimeout(ht);const t=e.target;if(cur===t&&!tip.hidden)return;tm=setTimeout(()=>show(t,f),f[0]=="quick"?800:350)});
document.addEventListener("mouseout",e=>{if(tip.contains(e.relatedTarget))return;if(tip.contains(e.target)||find(e.target)){clearTimeout(tm);later()}});
document.addEventListener("focusin",e=>{const f=find(e.target);if(f&&f[0]!="quick"&&TCH){clearTimeout(tm);const t=e.target;tm=setTimeout(()=>{if(document.activeElement===t)show(t,f)},350)}else if(!tip.contains(e.target))hide()});
document.addEventListener("focusout",e=>{if(TCH&&!tip.contains(e.relatedTarget))later()});
tip.addEventListener("pointerdown",e=>e.preventDefault());
tip.addEventListener("click",e=>{if(tip.classList.contains("iv-dia-tip"))e.stopPropagation();const b=e.target.closest("[data-tipoff]");if(!b){hide();return}const o=off();o.add(b.dataset.tipoff);hide();saveTips([...o]);window.TIPRESTOREPULSE()});
document.addEventListener("input",e=>{if(cur&&e.target===cur&&cur.matches(".sg .v"))hide()},true);
document.addEventListener("change",e=>{const t=e.target;if(!t.matches||!t.matches("select.bt,select.bm,select.bs2"))return;const s_=t.closest(".bifb")&&$(".bt",t.closest(".bifb")),f=s_&&find(s_);if(f&&(cur===s_||t===s_))setTimeout(()=>show(s_,f),0)});
addEventListener("scroll",()=>{if(cur&&!tip.hidden){const r=cur.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)hide();else place()}},{passive:true,capture:true});document.addEventListener("keydown",e=>{if(e.key=="Escape"){const trigger=cur?.matches(".markisinfo")?cur:null;hide();trigger?.focus()}});
const restorePulseKey="kagRestoreTipsPulsed1";
let restorePulsed=false;
try{restorePulsed=localStorage.getItem(restorePulseKey)==="1"}catch(_){}
window.TIPSYNC=()=>{$("#tipsb").hidden=!(off().size||window.KTHIDDEN?.())};
window.TIPRESTOREPULSE=()=>{
 const button=$("#tipsb");
 if(restorePulsed||button.hidden)return;
 try{if(localStorage.getItem(restorePulseKey)==="1"){restorePulsed=true;return}}catch(_){}
 restorePulsed=true;
 try{localStorage.setItem(restorePulseKey,"1")}catch(_){}
 button.classList.add("kt-restore-pulse");
};
document.addEventListener("animationend",e=>{if(e.target.id==="tipsb"&&e.animationName==="kt-pulse")e.target.classList.remove("kt-restore-pulse")});
document.addEventListener("click",e=>{if(e.target.id==="tipsb"){e.target.classList.remove("kt-restore-pulse");saveTips([])}});
function saveTips(a){LS._tips=a;try{localStorage.setItem("kagL",JSON.stringify(LS))}catch(_){ERR(_)}if(DBL)DBL.set({L:JSON.stringify(LS)}).catch(()=>{});TIPSYNC()}
TIPSYNC()})()