function stMove(src,dst,after,placeAnchor=false,automatic=false){const bl=stBlocks().filter(b=>!b.iv),of=x=>bl.find(b=>b.L.includes(x)||b.bf===x),a=of(src),b=of(dst);if(!a||!b||a===b)return false;
// Crossing an ordinary manual predilatation and a matching cutting balloon
// is an explicit ordering choice, even when the ordinary plate was automatic.
const cutPair=(x,y)=>x.pd&&y.L.some(c=>c.matches?.(".ent.bap:not(.kiss):not(.recan)")&&$(".bap-cut",c)?.checked&&x.pd.L.some(z=>manualPre(z.el)&&c.closest(".srow")===z.el.closest(".srow")&&cutCovers(c,z.el)));
if(cutPair(b,a))placeAnchor=true;
bl.splice(bl.indexOf(a),1);bl.splice(bl.indexOf(b)+(after?1:0),0,a);
// Once both ordinary and cutting predilatation are selected for the same
// stent, don't let an individual drag put that cutting step after implantation.
const cutBeforeStent=(cut,st)=>cut.matches?.(".ent.bap:not(.kiss):not(.recan)")&&$(".bap-cut",cut)?.checked&&st.matches?.(".ent:not(.bap)")&&manualPre(st)&&$(".eb",st)?.value.trim()&&!($(".ebf",st)?.checked&&bfOfE(st))&&cut.closest(".srow")===st.closest(".srow")&&cutCovers(cut,st);
if(bl.some((x,i)=>bl.slice(0,i).some(y=>(x===a||y===a)&&x.L.some(c=>y.L.some(e=>cutBeforeStent(c,e))))))return false;
{const cov=(e,k)=>{const sr=e.closest&&e.closest(".srow");if(!sr)return false;const q=c=>{const x=$(c,e);return x&&x.checked};return sr.dataset.k==k||(q(".tr1")&&($(".trs",e)||{}).value==k)||(q(".etx")&&($(".exb",e)||{}).value==k)};
const bad=bl.find((x,i)=>x.f&&bl.findIndex(y=>!y.f&&!y.ev&&y.L.some(e=>cov(e,x.f.k)))>-1&&i>bl.findIndex(y=>!y.f&&!y.ev&&y.L.some(e=>cov(e,x.f.k))));
if(bad){const n=Date.now();if(!window._ffT||n-window._ffT>1500){window._ffT=n;try{const m=document.createElement("div");m.className="oktoast";m.textContent=`${BNm(bad.f.k)}: ${bad.f.kind} этой артерии измеряется до её стента. Контроль после стента — «+» → «контроль МРК / ФРК» в карточке стента`;document.body.append(m);setTimeout(()=>m.remove(),3200)}catch(_){ERR(_)}}return false}}
{const sysB=x=>{if(x.f)return(ag(x.f.k)||{}).sys;if(x.ev)return x.ev.k?(ag(x.ev.k)||{}).sys:null;const e=x.pd?x.pd.L[0].el:x.L[0];const k=e.classList?.contains("kiss")?kissInfo(e).pair.artery:e.closest&&e.closest(".srow")?e.closest(".srow").dataset.k:"";return k.startsWith("g_")?"G"+k.slice(2):(ag(k)||{}).sys};const exp=x=>x.pd&&(x===a||(placeAnchor&&x===b)||x.pd.L.some(e=>$(".epo",e.el).value!==""));const bad=bl.some((x,i)=>{if(!exp(x))return false;const ms=new Set(x.pd.L.map(e=>e.el));const mi=bl.findIndex(y=>!y.pd&&y.L.some(e=>ms.has(e)));if(mi<0||mi<i)return true;const nx=bl.slice(i+1).find(y=>!y.pd&&sysB(y));return!nx||sysB(nx)!==sysB(x)});if(bad)return false}
bl.forEach((x,i)=>{const n=i+1;if(x.pd){if(x===a||(placeAnchor&&x===b)||x.pd.L.some(e=>$(".epo",e.el).value!==""))x.pd.L.forEach(e=>$(".epo",e.el).value=n);return}if(x.bf){$(".bord",x.bf).value=n;x.L.forEach((e,j)=>$(".eord",e).value=n+"."+(j+1))}else if(x.f)x.f.el.value=n;else if(x.ev){if(!x.ev.prim||x.ev.el.value!==""||x===a){
 const before=x.ev.el.value,f=GpTimiPlaceField(x.ev);
 x.ev.el.value=n;
 if(f){if(x===a&&!automatic){
  const anchor=!b.ev&&!b.f&&!b.pd&&b.L[0]?.matches?.(".ent")?b.L[0].dataset.seq:"";
  f.value=anchor?"anchor:"+anchor+":"+(after?"after":"before"):"explicit";
 }else if(!f.value&&before==="")f.value="auto"}
 }}else $(".eord",x.L[0]).value=n});upd()}
document.addEventListener("input",e=>{const t=e.target;if(!(t.matches&&t.matches(".bfv")))return;const b=t.closest(".bifb");applyBifPhysKiss(b,t.value,on("frk")?"ФРК":"МРК");upd()});
// Record the user's explicit toggle before the ordinary change/update/Undo listeners.
document.addEventListener("change",e=>{const t=e.target;if(t.matches&&t.matches(".kk")&&e.isTrusted){t.dataset.m="1";delete t.dataset.autoPhys}},true);
const entBy=q=>String(q).startsWith("p-")?$(`.srow .ent[data-seq="${String(q).slice(2)}"] .epo`):String(q).startsWith("v-")?(window.EVBY||{})[String(q).slice(2)]:String(q).startsWith("f-")?$(`#arts .row[data-k=${String(q).slice(2)}] .ford`):$(`.srow .ent[data-seq="${q}"]`);
function goEnt(e){if(!e)return;if(e.classList&&e.classList.contains("ford"))e=e.closest(".row");if(TAB=="out")setTab("in");try{e.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){ERR(_)}e.classList.remove("hl2");void e.offsetWidth;e.classList.add("hl2");setTimeout(()=>e.classList.remove("hl2"),1500);const f=$(".ez",e)||$(".bord",e);if(f)try{f.focus({preventScroll:true})}catch(_){ERR(_)}}
function stStep(e,d){const bl=stBlocks().filter(b=>!b.iv),a=bl.find(b=>b.L.includes(e)),i=bl.indexOf(a),sig=()=>stBlocks().map(b=>b.id).join(),s0=sig();if(!a||!bl[i+d])return;let j=i+d;QK=1;try{while(bl[j]){stMove(e,bl[j].L[0],d>0);if(sig()!=s0)break;j+=d}}finally{QK=0}upd()}
const on_=id=>$("#"+id).checked;
function SQSYNC(r,gk){const d=$(".sqd",r);if(!d)return;const rows=$$(".sqr",d);d.hidden=!rows.length;const ad=$(".sqadd",r);if(ad)ad.hidden=rows.length>0;let h=$(".sqh",d);
if(rows.length&&!h){d.insertAdjacentHTML("afterbegin",`<div class="sqh"><b>Секвенциальный шунт</b><select class="sqt" tabindex="-1" title="кондуит"><option value="АКШ">вена (АКШ)<option value="МКШ">артерия (МКШ)</select><span class="sqhn"></span></div>`);h=$(".sqh",d);$(".sqt",h).value=gk=="pm"?(($(".gtp",row("pm"))||{}).value||"МКШ"):"АКШ"}
if(!rows.length){if(h)h.remove()}else $(".sqhn",h).textContent="П / С / Д выше — проксимальный сегмент, «анаст.» — анастомоз с "+BNm(gk);
rows.forEach((x,i)=>{const sk=$(".sqk",x),cur=sk.value,opts=A.filter(a=>a.k!="tr"&&a.k!=gk&&!rows.some((y,n)=>n!=i&&$(".sqk",y).value==a.k)),hh=opts.map(a=>`<option value="${a.k}">${BNm(a.k)}`).join("");if(sk.dataset.h!==hh){sk.innerHTML=hh;sk.dataset.h=hh;if(opts.some(a=>a.k==cur))sk.value=cur}
$(".sqm",x).hidden=!(i==rows.length-1&&rows.length<2);$(".sqfr",x).textContent=BNm(i?$(".sqk",rows[i-1]).value:gk)+" →"});
const sr=$(`.srow[data-k=g_${gk}]`);if(sr)$$(".esq",sr).forEach(q=>{const cur=q.value,hh=rows.length?`<option value="">по третям`+rows.map((x,i)=>{const a=BNm(i?$(".sqk",rows[i-1]).value:gk),b=BNm($(".sqk",x).value);return`<option value="s${i}">сегмент ${a}–${b}<option value="a${i}">анаст. с ${b}`}).join(""):"";if(q.dataset.h!==hh){q.innerHTML=hh;q.dataset.h=hh;if([...q.options].some(o=>o.value==cur))q.value=cur}q.hidden=!rows.length;const g=q.closest(".in");if(g)$$(".seg3,.dc:has(.ean)",g).forEach(z=>z.classList.toggle("sqoff",!!(rows.length&&q.value)))})}
// Case-level access facts: the catalog distinguishes actual puncture sites, not
// sheaths or ordered display positions. ACL includes both stages and resolves
// replacements without adding a puncture. No side is inferred from old tags.
const STAT_ACCESS_SIDE_TYPES=["лучевой (табакерка)","лучевой (обычный)","локтевой","плечевой","бедренный"];
const STAT_ACCESS_SIDE_TAGS=new Set(STAT_ACCESS_SIDE_TYPES.flatMap(type=>["правый","левый"].map(side=>"доступ: "+type+", "+side)));
function statAccessSideTag(access){
 const a=access?.a,site=access?.site;
 if(!Number.isInteger(site)||!a||AC[site]!==a)return "";
 const [,side,vessel]=/^(правая|левая) (.+)$/.exec(a[0])||[];
 if(!side)return "";
 let type="";
 if(a[2]==="r"&&vessel==="лучевая артерия")type="лучевой (обычный)";
 else if(a[2]==="r"&&vessel==="лучевая артерия в области анатомической «табакерки»")type="лучевой (табакерка)";
 else if(a[2]==="r"&&vessel==="локтевая артерия")type="локтевой";
 else if(a[2]==="b"&&vessel==="плечевая артерия")type="плечевой";
 else if(a[2]==="f"&&vessel==="общая бедренная артерия")type="бедренный";
 return type?"доступ: "+type+", "+(side==="правая"?"правый":"левый"):"";
}
window.STATC=(count=0)=>{const c=["КАГ"],P=x=>{if(!c.includes(x))c.push(x)},accesses=ACL();
if(on("oks")){P("ОКС");P("ОКС: "+({i:"ОИМ без подъёма ST",s:"ОКС с подъёмом ST",b:"ОКС без подъёма ST",n:"нестабильная стенокардия"})[$("#oksT").value])}else P("плановый");const combined=on("st2")&&on("stent");if(combined)P("2 этап");P("Режим: "+(combined?(on("nkg")?"Только ЧКВ":"Один протокол"):"Два протокола"));
for(const {a:ac} of accesses){
 P("доступ: "+({r:/локтев/.test(ac[0])?"локтевой":"лучевой",b:"плечевой",f:"бедренный"})[ac[2]]);
 if(ac[2]==="r"&&/лучевая/.test(ac[0]))P("доступ: лучевой ("+(/табакерки/.test(ac[0])?"табакерка":"обычный")+")");
}
for(const access of accesses){const tag=statAccessSideTag(access);if(tag)P(tag)}
if(accesses.length>1)P("доступов: "+accesses.length);
for(const record of kagAccesses().slice(1))P("доп. доступ КАГ: "+KAG_ACCESS_REASONS[record.reason].toLowerCase());
const GR=grafts();if(GR.length){
 P("шунты");P("шунтов: "+GR.length);
 const targetName=k=>{const f=FAMK[k];return k==="pka"?"ПКА":f?ANV[f[0]][0][0]+(f[1]?"-"+f[1]:"")+(f[2]?" "+ANV[f[2]][0][0]:""):""};
 let anastomoses=0;
 GR.forEach(g=>{const seq=SQ(g.k),targets=seq?.ns||[g.k];anastomoses+=targets.length;
  P("шунт "+g.t);if(seq)P("шунт секвенциальный");
  const side=g.t==="МКШ"&&(gRightTarget()||g.k==="pm")?(gRightTarget()===g.k?"пМКШ":"лМКШ"):"";
  if(side)P("шунт "+side);
  for(const key of targets){const target=targetName(key);if(!target)continue;P("шунт "+g.t+": "+target);if(side)P("шунт "+side+": "+target)}
 });P("анастомозов: "+anastomoses);
}
if(separateOstia())P("ПМЖВ и ОВ: отдельные устья");
if($(".lm-short:checked"))P("короткий ствол ЛКА");
$$("#arts .row").forEach(r=>{
 if(r.hidden||!arteryAvailable(r.dataset.k)||r.classList.contains("hid"))return;
 const o=R(r),k=r.dataset.k,graft=k.startsWith("g_");
 if(isOc(o)){const acute=on("oks")&&o.ot=="a";P(acute?"окклюзия острая":"окклюзия хроническая");if(!acute)P("окклюзия хроническая: "+({pm:"ПМЖВ",pka:"ПКА",ov:"ОВ"}[k]||"другие"));if(!graft&&o.col==="g"&&o.gsrc&&GR.some(g=>g.k===o.gsrc)&&o.post!=="n"&&graftPerfusionRelation(o.gsrc,k)==="collateral")P("коллатерали из шунта")}
 if(o.stn)P(o.rs?"рестеноз в стенте":"ранее установленный стент");if(o.th)P("тромбоз (ОКС)");if(o.ane)P("аневризма");if(o.ect)P("эктазия");
 if(o.fistulas?.length)P("коронарная фистула");
 if(o.dia&&o.ds&&["0","1","2"].includes(o.darea))P("диаметр по третям");if(o.mlt&&o.v.some(v=>v>0))P("множественные стенозы");
 if(graft){if(o.gdi)P("диффузно изменённое русло шунта");if(o.gdm)P("дегенерация шунта");if(o.gstr&&!isOc(o))P("эффект струны")}
 const readings=(o.phys??[{kind:"ФРК",v:o.fr},{kind:"МРК",v:o.mr}]).filter(x=>pbValid(x.v));
 if(readings.length){
  P(graft?"ФРК/МРК в шунте":"ФРК/МРК в артерии");
  for(const kind of ["МРК","ФРК"]){
   const points=readings.filter(x=>x.kind===kind);if(!points.length)continue;
   const x=points.find(x=>x.pullback);
   if(x){P("протяжка "+kind);if(graft)P("протяжка "+kind+" в шунте");
    const rows=x.pattern||[],focal=rows.some(z=>!z.diffuse&&pbDeltaValid(z.d)&&physNumber(z.d)>=pbFocalThreshold(kind)),diffuse=rows.some(z=>z.diffuse&&pbDeltaValid(z.d)&&physNumber(z.d)>0);
    if(focal||diffuse)P("протяжка: "+(focal&&diffuse?"смешанный":focal?"фокальный":"диффузный")+" паттерн");
   }else if(points.length>1)P("несколько измерений "+kind);
  }
 }
});
if(on("ivus"))P("ВСУЗИ");if(on("oct"))P("ОКТ");
if(count>0)P("стентирование");
if(on("stent")&&window.bifPre2Count)P("бифуркаций с двумя БК предилатации: "+window.bifPre2Count);
if(on("stent")){const E_=STCOUNT();if(E_.some(e=>e.k.startsWith("g_")))P("стент в шунт");if(E_.some(e=>e.k=="tr"))P("стент в ствол ЛКА");
statBifs(E_).forEach(b=>{P("бифуркация");const t=$(".bt",b).value;P("бифуркация: "+(BTL[t]||t));if($(".kk",b)&&$(".kk",b).checked&&(!quickProvisionalGroup(b)||!quickKissMissing(b).length))P("киссинг");if($(".pb",b)&&$(".pb",b).value.trim())P("ПОТ");const fv=$(".bfv",b);if(fv&&fv.value.trim()&&!$(".bfrc",b).hidden)P("ФРК/МРК боковой ветви")});
if($$(".srow:not(.hid) .dxc").length)P("диссекция");if($$(".srow:not(.hid) .bent").length)P("стент поломан");if($$(".srow:not(.hid) .gzc").some(x=>!quickPendingMember(x.closest(".ent"))))P("гайд-экстензор");const ballots=$$(".srow:not(.hid) .ent.bap:not(.recan)").filter(e=>!e.hidden&&!e.closest(".hid"));
if(ballots.length)P("баллонная ангиопластика");if(ballots.some(e=>!e.classList.contains("kiss")&&$(".bap-cut",e)?.checked))P("режущий БК");
const attempts=$$(".srow:not(.hid) .ent.recan").filter(e=>!e.hidden&&!e.closest(".hid"));
if(attempts.length)P("попытка реканализации");if(attempts.some(e=>$(".rc-sub",e)?.checked))P("попытка реканализации: субинтимальный ход");if($$(".srow:not(.hid) .fcc .fcv").some(x=>x.value.trim()&&!quickPendingMember(x.closest(".ent"))))P("контроль ФРК/МРК после стента");
$$(".srow:not(.hid) .acs").forEach(a=>{if(a.hidden)return;const bg=$(".bug",a),th=$(".thr2",a);if(bg&&bg.value)P("бужирование");if(th&&th.value)P("тромбаспирация");if($(".gp",a).checked)P("IIb/IIIa")});
if((window.FFRL||[]).length)P("ФРК/МРК при стентировании");
const exchanges=pciAccessPlan().exchanges;
$$("#evts .evt").forEach(d=>{const t=d.dataset.t,g=c=>(($("."+c,d)||{}).value||"");if(t=="ta")P("тромбаспирация");else if(t=="gp")P("IIb/IIIa");else if(t=="de")P("дистальная эмболизация");else if(t=="nr"){P("no-reflow / slow-flow");P("no-reflow / slow-flow: "+({sf:"slow-flow",n1:"no-reflow TIMI I",n0:"no-reflow TIMI 0"}[g("nrk")]||"no-reflow"))}else if(t=="pf"){P("перфорация");P("перфорация: тип "+({"1":"I","2":"II","3":"III","3cs":"III-CS"}[g("pfe")]||"II")+" по Ellis");if(g("pfi")=="t")P("перфорация проводником");if(g("t_pap")=="1")P("перфорация: стент Papyrus");if(g("t_emb")=="1"||g("t_coil")=="1")P("перфорация: эмболизация")}else if(t=="ca"){P("остановка кровообращения");if(g("cam")=="vf")P("фибрилляция желудочков");if(g("calucas")=="1")P("LUCAS")}else if(t=="ra")P("ротационная атерэктомия");else if(t=="ac"&&g("adx")=="r"){if(exchanges.has(d.dataset.seq))P("замена интродьюсера")}else if(t=="ac")P("доп. доступ: "+(g("adm")=="b"?"билатеральное контрастирование":g("adm")=="sp"?"спазм":"поддержка"))})}return c};
/* Только структурированные категории: текст заключения, размеры и другие поля не передаются. */
// Accept the constructor's compact (3018) and explicit (3,0 × 18) size
// syntax only; an empty/partial or nonpositive value is not an implant.
const statStentSize=z=>{const v=String(z||"").trim();if(!/^\d{3,5}$/.test(v)&&!/^\d+(?:[.,]\d+)?\s*[xхXХ*×]\s*\d+$/.test(v))return false;
 const m=zs(v).match(/^(\d+(?:,\d+)?) × (\d+)$/);if(!m)return false;
 const d=Number(m[1].replace(",",".")),l=Number(m[2]);return Number.isFinite(d)&&d>0&&Number.isFinite(l)&&l>0};
const STCOUNT=()=>on("stent")?sl().filter(e=>!e.bap&&!e.recan&&e.el&&!e.el.hidden&&!e.el.closest(".hid")&&statStentSize(e.z)&&!quickPendingMember(e.el)):[];
// Both common and personal snapshots must count the same completed quick
// group and physical implant even when an independent KAG copy is allowed.
const statBifs=implants=>$$(".srow:not(.hid) .bifb").filter(b=>!quickProvisionalGroup(b)||
 (!quickProvisionalIncomplete(b)&&!quickProvisionalRouteInvalid(b)&&
  implants.some(e=>e.el.dataset.bfx===b.dataset.seq&&$(".ebf",e.el)?.checked&&bfOfE(e.el)===b)));
const STPAP=()=>on("stent")?$$("#evts .evt[data-t=pf]").filter(d=>($(".t_pap",d)||{}).value=="1"&&row(($(".evk",d)||{}).value)):[];
window.STATF=()=>{const c=[],P=x=>{if(x&&!c.includes(x))c.push(x)},SN=k=>k.startsWith("g_")?"шунт":k=="tr"?"ствол ЛКА":ANV[k]?ANV[k][0][0]:((ag(k)||{}).n||k),E_=STCOUNT(),pps=STPAP();
const segments=["П","С","Д"],add=(k,places)=>{if(!k||!ag(k))return;const name=SN(k);P("стент: "+name);if(places.length)P("стент сегмент: "+name+" · "+[...new Set(places)].join("/"))};
P("стентов: "+(E_.length+pps.length));
E_.forEach(e=>{
 const v=[];
 if(e.ean)v.push("анастомоз");
 else if(e.sqx)v.push("секвенциальный сегмент");
 else {
  if(e.ost)v.push("устье");
  const ix=e.bfSideRoute?.tech==="T"?e.ix.slice():$$(".es",e.el).flatMap((x,i)=>x.checked?[i]:[]);
  if(e.gr)for(const i of e.ix)ix.push(i);
  if(!e.ost||ix.length)v.push(...[...new Set(ix)].sort().map(i=>segments[i]).filter(Boolean));
 }
 add(e.k,v);
 if(e.tr1&&e.tb)add(e.tb,[segments[e.tt]].filter(Boolean));
 if(e.xt&&e.xb)add(e.xb,[segments[e.xtt]].filter(Boolean));
});
pps.forEach(d=>{const k=$(".evk",d).value,loc=($(".pfi",d)||{}).value;add(k,loc==="t"?["терм. отделы"]:[segments[loc]].filter(Boolean))});
if(!on("stent"))return c;
const ix=k=>{const i=A.findIndex(a=>a.k==k);return i<0?99:i};statBifs(E_).forEach(b=>{const m=($(".bm",b)||{}).value||"",sd=($(".bs2",b)||{}).value||"";if(!m||!sd)return;const ps=m.split("-");if(ps.length>1){const br=[ps[ps.length-1],sd].sort((x,y)=>ix(x)-ix(y));P("бифуркация "+SN(ps[0])+" ("+br.map(SN).join("/")+")")}else P("бифуркация "+SN(m)+"/"+SN(sd))});return c};
window.SQADD=(r,after)=>{const d=$(".sqd",r),gk=r.dataset.k.slice(2);if(gRightTarget()===gk||!d||$$(".sqr",d).length>=2)return null;d.insertAdjacentHTML("beforeend",'<div class="sqr"><span class="l sqfr"></span><select class="sqk" tabindex="-1" title="следующая мишень шунта"></select><span class="sg sqs"><span class="l" title="межанастомозный сегмент">сегмент</span><input class="sqv" inputmode="numeric" maxlength="3" placeholder="%" title="стеноз межанастомозного сегмента, %"><span class="l">анаст.</span><input class="sqav" inputmode="numeric" maxlength="3" placeholder="%" title="стеноз анастомоза с этой артерией, %"></span><label class="c"><input type="checkbox" class="sqo" tabindex="-1">окклюзия сегмента</label><button class="sm sqm" type="button" tabindex="-1" title="ещё одна мишень (до 3)">+ мишень</button><button class="sm sqx" type="button" tabindex="-1" title="убрать мишень">✕</button></div>');
const x=$$(".sqr",d).pop();SQSYNC(r,gk);const sk=$(".sqk",x),used=$$(".sqk",d).filter(y=>y!==sk).map(y=>y.value).concat(gk),pv=$$(".sqr",d).length>1?$(".sqk",$$(".sqr",d)[0]).value:gk,ia=A.findIndex(a=>a.k==pv),sy=ag(pv).sys,nx=[...sk.options].map(o=>o.value).find(k=>!used.includes(k)&&A.findIndex(a=>a.k==k)>ia&&ag(k).sys==sy);if(nx)sk.value=nx;SQSYNC(r,gk);return x};
