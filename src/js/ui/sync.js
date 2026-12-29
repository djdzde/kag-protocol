// Не трогаем узлы, когда представление уже совпадает с рассчитанным.
function syncUiProp(el,key,value){if(el[key]!==value)el[key]=value}
function syncOverlapControls(){try{const EN=$$(".srow:not(.hid) .ent"),tg=e=>{const k=e.closest(".srow").dataset.k,x=$(".tr1",e),y=$(".etx",e),t=[k];if(x&&x.checked&&$(".trs",e))t.push($(".trs",e).value);if(y&&y.checked&&$(".exb",e)&&!unresolvedRcaTransition(e))t.push($(".exb",e).value);return t};const TG=EN.map(tg);EN.forEach((e,i)=>{const d=$(".dc:has(.ov)",e);if(!d)return;const mine=TG[i],has=EN.some((f,j)=>j!==i&&TG[j].some(k=>mine.includes(k)));d.classList.toggle("ovh",!has)})}catch(_){ERR(_)}}
function syncOccCopy(names,pci,combined){
 const msg=names.length?names.join(", ")+": укажите локализацию окклюзии или снимите отметку.":"";
 const pending=rcaExportPending();
 const anomalyPreview=KAGAnatomy.hasRecords();
 const rareProcedure=anomalyPreview&&KAGAnatomy.descriptiveOnly()&&on("stent");
 KAG_ANOMALY_UI.sync();
 const missingOstium=on("stent")&&$$("#evts .evt[data-t=ac]").some(unresolvedAccessOstium);
 for(const id of ["o1","o2","o3","o4","o5","o6"]){
  const b=$(`[data-c=${id}]`),note=$(`#occ-copy-${id}`);
  const routeBlocked=rcaCopyBlocked(id,pending);
  const ostiumBlocked=missingOstium&&id==="o2";
  const quickRouteBlocked=quickProvisionalRouteBlocked(id),sizeBlocked=quickProvisionalSizeBlocked(id),kissBlocked=quickKissCopyBlocked(id);
  const blocked=anomalyPreview||routeBlocked||ostiumBlocked||quickRouteBlocked||sizeBlocked||kissBlocked||!!msg&&!pci&&(id==="o1"||id==="o3"||id==="o2"&&combined);
  syncUiProp(b,"disabled",blocked);
  syncUiProp(note,"hidden",!blocked);
  syncUiProp(note,"textContent",anomalyPreview?(rareProcedure&&["o2","o4","o5","o6"].includes(id)?KAG_RARE_PCI_NOTICE+" ":id==="o2"&&window.anomalyRouteIssue?window.anomalyRouteIssue+" ":"")+KAG_ANOMALY_PREVIEW_NOTICE:routeBlocked?RCA_TRANSITION_NOTICE:ostiumBlocked?accessOstiumNotice():quickRouteBlocked?QUICK_ROUTE_NOTICE:sizeBlocked?QUICK_SIZE_NOTICE:kissBlocked?QUICK_KISS_NOTICE:blocked?msg:"");
  if(blocked){
   if(b.getAttribute("aria-describedby")!==note.id)b.setAttribute("aria-describedby",note.id);
   if(b.classList.contains("cpd")){b.classList.remove("cpd");b.textContent=b.dataset.o||"Копировать"}
  }else if(b.hasAttribute("aria-describedby"))b.removeAttribute("aria-describedby");
 }
}
function syncBeforeText(){syncLeftMain();const restored=syncAnomalyOcclusions();syncAnomalyStemTransitions();$("#acc").dataset.accessSite=$("#acc").value;const right=$("#gRightTarget");if(right?.value&&!gRightTarget())right.value="";["L","R"].forEach(k=>{const a=document.getElementById("cal"+k),v=document.getElementById("cal"+k+"v");if(a&&v&&!a.checked&&v.checked)v.checked=false});{const a=document.getElementById("acc"),o=a&&a.selectedOptions[0];if(o&&a.title!==o.title)a.title=o.title}if(window.XPSYNC)XPSYNC();A.forEach(a=>{const r=row(a.k);if(!r)return;const g=RVG(a.k);if(g&&(!r.dataset.rv||restored?.has(a.k))){if(r.classList.contains("hid")&&!a.h){r.classList.remove("hid");r.dataset.rv=g}}else if(!g&&r.dataset.rv){const hd_=$$(".v",r).some(x=>x.value.trim()!=="")||[".occ",".stn",".unev",".nrm"].some(q=>$(q,r)&&$(q,r).checked)||!!$(`.srow[data-k=${a.k}] .ent`)||restored!==null&&anomalyDiagnosticEntered(r);if(!hd_&&!restored?.has(a.k))r.classList.add("hid");delete r.dataset.rv}});{const st_=on("stent"),pb=$("#pblk"),o5=$("#o5"),sx=$("#sexb");if(pb&&o5){const tw=o5.closest(".tw")||o5;if(tw.nextElementSibling!==pb)tw.after(pb);pb.hidden=!(st_&&!on("oks"))}if(sx){const rf=$('[data-rf="o2"]');if(st_&&rf){if(rf.previousElementSibling!==sx)rf.before(sx);sx.classList.add("inb")}else{const h=$("#o3").closest(".card").querySelector("h2");if(h&&sx.parentNode!==h)h.append(sx);sx.classList.remove("inb")}sx.classList.remove("inp");const m=on("male"),t=m?"пол: мужской — нажмите, чтобы выбрать женский":"пол: женский — нажмите, чтобы выбрать мужской";if(sx.title!==t)sx.title=t}}[["dv","dv2","dv3"],["vtk","vtk2","vtk3"],["zbv","zbv2","zbv3"]].forEach(F=>{const vs=F.filter(x=>row(x)&&vis(x)),r0=vs[0]&&row(vs[0]);F.forEach(x=>{const r=row(x);if(!r)return;let b=[...r.children].find(c=>c.classList.contains("fnl"));const want=vs.length>1&&r===r0;if(b)b.remove()})});["dv","vtk","zbv"].forEach(k=>{const n=BNm(k);[$(`#arts .row[data-k=${k}]:not(.grow)>.h>b`),$(`.srow[data-k=${k}]>.h>b`)].forEach(b=>{if(b&&b.textContent!==n)b.textContent=n})});{
 const numberedSources=new Set(A.filter(({k})=>/[23]$/.test(k)&&(vis(k)||$(".cabg",row(k))?.checked)).map(({k})=>k));
 $$(".row:not(.grow) .gsrc").forEach(q=>{
  for(const option of q.options){
   const numbered=/[23]$/.test(option.value);
   syncUiProp(option,"hidden",numbered&&!numberedSources.has(option.value));
   const label=gRightTarget()&&$(".cabg",row(option.value))?.checked&&gtype(option.value)==="МКШ"?graftAbbr(option.value)+" к "+BNm(option.value):numbered?BNm(option.value):ag(option.value).n;
   if(option.textContent!==label)option.textContent=label;
  }
 });
}{const tr=row("tr");if(tr){const oc=$(".occ",tr).checked&&$(".col",tr).value=="g",gs=$(".gsrc",tr).value;A.filter(x=>x.sys=="L"&&x.k!="tr").forEach(x=>{const g=$(`.grow[data-k=g_${x.k}]`);if(!g)return;const w_=oc&&x.k==gs?tr:row(x.k);if(w_&&w_.nextElementSibling!==g)w_.after(g)})}}placeBif();$$("[data-addbfp]").forEach(x=>{const k=x.dataset.addbfp,r_=row(k),f_=r_&&$(".fst",r_);x.hidden=!(f_&&f_.checked&&!(f_.closest(".fstw")||{}).hidden&&!$$(".bifb").some(q=>$(".bs2",q).value==k))});$$(".bifb").forEach(b_=>{{const pv=$(".bpv",b_);if(pv){const sd=$(".bs2",b_).value,r_=sd&&row(sd),f_=r_&&$(".fst",r_),ok=!!(f_&&f_.checked&&!(f_.closest(".fstw")||{}).hidden&&!r_.hidden&&!r_.classList.contains("hid"));pv.hidden=!ok;if(!ok&&$(".bprv",pv).checked)$(".bprv",pv).checked=false;const bt_=$(".bt",b_),on_=ok&&$(".bprv",pv).checked;/* 4.25: при «ранее уст. стенте» недоступные техники — серые с подсказкой (раньше прятались, но autoBif снова их показывал и выбор молча становился TAP) */[...bt_.options].forEach(o=>{const bad=on_&&!["T","tt","cul"].includes(o.value);if(bad){if(!o.disabled){o.disabled=true;o.dataset.ph=1;o.title="недоступно при ранее установленном стенте в основной ветви"}}else if(o.dataset.ph){o.disabled=false;o.title="";delete o.dataset.ph}});if(on_&&!["T","tt","cul"].includes(bt_.value))bt_.value="T"}}});const b=document.body.classList;["oks","stent","frk","mrk"].forEach(k=>b.toggle(k,on(k)));
$$("[data-branch-add]").forEach(b=>{
 const k=b.dataset.add,f=k.slice(0,-1),also=k.endsWith("3")&&!vis(f+"2");
 syncUiProp(b,"hidden",vis(k));
 syncUiProp(b,"title","Добавить "+(also?AN(f+"2")+" и ":"")+AN(k));
});
$$("#adda [data-add]").forEach(b=>{const h=row(b.dataset.add).classList.contains("hid");b.classList.toggle("onb",!h);b.title=h?"показать артерию":"спрятать артерию"});
$("#cat2").hidden=!on("c2on");$("#strw").hidden=on("oks");
$("#syn").hidden=!on("synon");$("#synp").hidden=!on("synon");
$$(".ent").forEach(en=>{const x=$(".etx",en);if(!x)return;const sb=$(".exb",en),st=$(".ext",en),ib=$(".ebf",en).checked&&!!bfOfE(en),pb=(()=>{const kk=en.closest(".srow").dataset.k,bb=ib&&bfOfE(en);if(!bb)return false;const v=$(".bm",bb).value;return TRM(v)&&TB(v)==kk&&x.checked})();x.closest("label").hidden=false;x.closest("label").classList.toggle("bfoff",ib);sb.hidden=false;sb.classList.toggle("vh",!x.checked);sb.classList.toggle("bfoff",ib);st.hidden=false;st.classList.toggle("vh",!x.checked&&!pb);st.classList.toggle("bfoff",ib&&!pb);if(en.closest(".srow").dataset.k==="pka"){syncRcaTransition(en,x,sb,st);for(const o of sb.options)syncUiProp(o,"textContent",BNm(o.value))}else{[...sb.options].forEach(o=>{syncUiProp(o,"hidden",!vis(o.value));syncUiProp(o,"textContent",BNm(o.value))});const dest=transitionDefault(en,sb,ib&&quickProvisionalGroup(bfOfE(en)));if(dest&&sb.value!==dest)sb.value=dest}});$$(".ent").forEach(en=>{
 const c=$(".ebf",en),l=c?.closest("label");if(!l)return;
 const cs=bfCands(en.closest(".srow").dataset.k),b=c.checked?bfOfE(en):null;
 const state=!b?window.BFQUICKSTATE?.(en):null,active=!!b&&$(".bt",b).value==="prov";
 l.hidden=b?!active:!state?.show||en.matches(".bap,.recan,[data-dual-role]");
 c.disabled=!b&&!!state?.reason;
 l.title=b?active?"Provisional · выключить бифуркацию":bifName(b):state?.reason||"Создать провизорную бифуркацию с этим стентом";
 l.lastChild.textContent=" Provisional";
 const sl=$(".ebs",en);if(sl){
  // Canonical membership uses physical IDs and its saved-card selectors only.
  const sh=!!b&&!b.dataset.bfPick&&cs.length>1&&active;
  sl.hidden=!sh;sl.classList.toggle("bfoff",!c.checked);
  if(sh){const h=cs.map(x=>`<option value="${x.dataset.seq}">${bfShort(x)}</option>`).join("");
   if(sl.dataset.h!==h){sl.innerHTML=h;sl.dataset.h=h}sl.value=b.dataset.seq;
  }
 }
});
$$(".srow").forEach(s=>{const r=row(s.dataset.k),a=$(".acs",s),q=c=>r.querySelector(c),OK=on("oks"),oA=OK&&q(".occ").checked&&q(".ot").value=="a",tS=OK&&q(".thr").checked;a.hidden=!(oA||tS);syncUiProp(a.dataset,"mode",oA?"occ":"th");$(".bgw",a).hidden=!oA;
const g=$(".bug",s).value;$(".bpw",s).hidden=g!="+";$(".gpw",s).hidden=!(oA||tS);$(".gpd",s).hidden=$(".gpw",s).hidden||!$(".gp",s).checked});$("#asw").hidden=AC[$("#acc").value][2]!="f";{const g_=!!gpA(),accesses=kagExtraAccesses().length?ACL():kagAccesses().slice(0,1);
$("#sutw").hidden=!(g_&&accesses.some(canSutureAccess));
if(g_&&accesses.some(z=>z.a[2]==="f"&&!z.as)&&!$("#sut").value)$("#sut").value="y"}
$$(".row").forEach(r=>{const c=s=>$(s,r),k=s=>!!(c(s)&&c(s).checked),hd=(s,v)=>{const e=c(s);if(e)syncUiProp(e,"hidden",v)},G=r.classList.contains("grow"),OK=on("oks"),aO=OK&&c(".ot").value=="a";
hd(".stnd",!k(".stn"));
const single=c(".ssingle");
if(single){
 const eligible=!!(k(".stn")&&canSetSingleOldStent($$(".ss",r).map(x=>x.checked)));
 syncUiProp(single.parentElement,"hidden",!eligible);
 if(!eligible)single.checked=false;
}
{const w=c(".sopw");if(w){const sv=$$(".v",r),si=$$(".ss",r).map((x,i)=>x.checked?i:-1).filter(i=>i>=0),S=si.length?si:[0];w.hidden=!(k(".stn")&&!(k(".occ")&&(k(".ocs")||k(".ocx")))&&S.some(i=>sv[i]&&num(sv[i].value)>0));if(!w.hidden){const V=[0,1,2].filter(i=>sv[i]&&num(sv[i].value)>0),lk_=$$(".lk",r).map(x=>k(".lng")&&x.checked),Gs=[];V.forEach(i=>{const g=Gs[Gs.length-1];if(g&&g[g.length-1]==i-1&&lk_[i-1])g.push(i);else Gs.push([i])});const s0=Math.min(...S),s1=Math.max(...S),pOK=Gs.some(g=>g.includes(s0)&&Math.max(...g)<=s1),dOK=Gs.some(g=>g.includes(s1)&&Math.min(...g)>=s0),p1=c(".sop1"),p2=c(".sop2");p1.closest("label").hidden=!pOK;p2.closest("label").hidden=!dOK;if(!pOK&&p1.checked)p1.checked=false;if(!dOK&&p2.checked)p2.checked=false;if(pOK!==dOK){if(pOK&&!p1.checked)p1.checked=true;if(dOK&&!p2.checked)p2.checked=true}}}}hd(".rv",!k(".rs"));hd(".occd",!k(".occ"));{const od=c(".occd");if(od){const inS=OK&&k(".stn")&&k(".ocs");od.classList.toggle("need",k(".occ")&&!inS&&!k(".oost")&&!k(".oterm")&&!$$(".oc",r).some(x=>x.checked));$$(".oc,.oost,.oterm",od).forEach(x=>x.closest("label").hidden=inS)}}hd(".ot",false);hd(".ocsw",!(OK&&k(".stn")));hd(".ocsg",!(OK&&k(".stn")&&k(".ocs")));{const ss_=$$(".ss",r).map(x=>x.checked),ssx=ss_.some(Boolean)?ss_:[1,0,0],oc_=$$(".oc",r).map(x=>x.checked);if(k(".oost")&&!oc_.some(Boolean))oc_[0]=true;if(k(".occ")&&k(".oterm")&&!oc_.some(Boolean))oc_[2]=true;const xs=!OK&&!r.classList.contains("grow")&&k(".occ")&&k(".stn")&&[0,1,2].some(i=>oc_[i]&&ssx[i]);hd(".ocxw",!xs);hd(".ocxg",!(xs&&k(".ocx")))}
hd(".post",G);{const aN=(aO&&c(".post").value=="n")||(!G&&k(".occ")&&k(".oterm")),cfk=!G&&k(".occ")&&c(".ot")&&c(".ot").value=="k";hd(".col",G||aN||cfk);hd(".gsrc",G||aN||(c(".col").value!="g"&&!cfk));if(cfk||(!G&&k(".occ")&&k(".oterm")))hd(".post",true);{const cl=c(".col"),cp=cl&&cl.previousElementSibling;if(cp&&cp.classList.contains("cap")){const tx=cfk?"из шунта к":"коллатерали";if(cp.textContent!==tx)cp.textContent=tx}}}hd(".thd",!(OK&&k(".thr")));hd(".thsw",!k(".stn"));hd(".ttgw",k(".ths")&&k(".stn"));{const ds=k(".ths")&&k(".stn");$$(".tv",r).forEach(x=>{syncUiProp(x,"disabled",ds);syncUiProp(x,"title",ds?"при тромбозе в стенте не используется":"")});const l_=c(".tvl");if(l_)l_.classList.toggle("off",ds)}hd(".tms",!k(".timi"));{const og=c(".okg");if(og)og.classList.toggle("tshow",OK&&!G&&Math.max(0,...$$(".v",r).map(x=>num(x.value)).filter(x=>!isNaN(x)))>=95)}hd(".gtp",!k(".cabg")||gRightTarget()===r.dataset.k);
hd(".bifd",!k(".bif"));{const w=c(".sbw");if(w){const kk=r.dataset.k,m=SBM(kk);w.hidden=!m;if(!m)delete w.dataset.m;else if(!w.dataset.m){const i=sbAuto(kk);$(".sb1",w).checked=i==0;$(".sb2",w).checked=i==1;$(".sb3",w).checked=i==2}$$(".sb3",w).forEach(x=>x.closest("label").hidden=!vis(SBK[kk][2]));$$(".sb2",w).forEach(x=>x.closest("label").hidden=!vis(SBK[kk][1]))}}{const w=c(".gfdw");if(w){const kk=r.dataset.k,m=gfdA(kk);w.hidden=!m;if(m){const lb=w.querySelector("label"),t="из "+graftAbbr(m);if(lb.lastChild.textContent!==t)lb.lastChild.textContent=t;w.title="ветвь отходит дистальнее окклюзии "+ag(m).n+" и контрастируется из шунта — её описание переходит в описание шунта"}r.classList.toggle("gfed",!!m&&k(".gfd"))}}hd(".mlc",!(k(".lng")&&$$(".lk",r).some(x=>x.checked)));hd(".strb",!k(".str"));hd(".brs",!k(".brg"));hd(".brv",!k(".brg"));{const w=c(".fstw");if(w){const mk=PAR[r.dataset.k]||"tr",mr=row(mk);w.hidden=!(mr&&!mr.classList.contains("hid")&&$(".stn",mr).checked)}}{const gb=c(".grtb");if(gb){gb.hidden=!k(".grt");const kk=r.dataset.k.slice(2);[...gb.options].forEach(o=>{const [b0,ti]=o.value.split("#");syncUiProp(o,"hidden",!vis(b0)||(b0!=kk&&gfdOn(b0)));syncUiProp(o,"textContent",ti!=null?G3[+ti]+" треть "+ag(b0).n:o.value==kk?ag(kk).n:BNm(o.value))});if(gb.selectedOptions[0]&&gb.selectedOptions[0].hidden){const f=[...gb.options].find(o=>!o.hidden);if(f)gb.value=f.value}}}hd(".m",!k(".md"));hd(".frd",!(on("frk")&&k(".fr")));hd(".mrd",!(on("mrk")&&k(".mr")));hd(".diad",!k(".dia"));if(k(".dia"))for(const button of $$("[data-dia-field]",r)){const selected=String(c("."+button.dataset.diaField)?.value===button.dataset.diaValue);if(button.getAttribute("aria-pressed")!==selected)button.setAttribute("aria-pressed",selected)}hd(".gmod",!k(".gdm"));hd(".gstd",!k(".gstr"));if(!G)fistulaRender(r);hd(".tord",!k(".tor"));hd(".aned",!k(".ane"));hd(".ectd",!k(".ect"));{const aw=c(".apw");if(aw){const ai=$$(".asg",r).map((x,i)=>x.checked?i:-1).filter(i=>i>=0),vs=$$(".v",r).map(x=>num(x.value)>0);aw.classList.toggle("off",!(ai.length&&ai.every(i=>vs[i])))}const ew=c(".esgw");if(ew)ew.classList.toggle("off",!k(".etp"))}hd(".wkd",!k(".wk"));{const gw=c(".gsw");if(gw)gw.hidden=!($$(".v",r).some(x=>x.value.trim()!=="")||c(".va").value.trim()!==""||k(".gdm")||k(".gstr"))}

{const oc_=$$(".oc",r).map(x=>k(".occ")&&x.checked);if(k(".occ")&&k(".oterm")&&!oc_.some(Boolean))oc_[2]=true;const ss_=$$(".ss",r).map(x=>k(".stn")&&x.checked);
$$(".v,.va",r).forEach((i,ix)=>{const n=num(i.value),V=i.classList.contains("v"),o_=V&&oc_[ix];syncUiProp(i.dataset,"sev",o_?"oc":isNaN(n)||n<50?"":n>=100?"oc":n>=70?"hi":"mid");if(!isNaN(n)&&n%5)syncUiProp(i.dataset,"odd","1");else if(i.dataset.odd!==undefined)delete i.dataset.odd;if(V){syncUiProp(i,"placeholder",o_?"✕":SG[ix]);i.classList.toggle("hst",!!ss_[ix])}});
const nums=$$(".v,.va,.tv,.sqv,.sqav",r).map(i=>num(i.value)).filter(x=>!isNaN(x)),occS=k(".occ")&&(k(".oost")||k(".oterm")||oc_.some(Boolean)||k(".ocs")),any=nums.length||$$(".sqo",r).some(x=>x.checked)||[".occ",".stn",".thr",".unev",".dia",".wk",".bt",".bif",".brg"].some(q=>k(q)),nr=c(".nrm");
if(any&&nr.checked)nr.checked=false;syncUiProp(r.dataset,"st",occS?"oc":nums.some(x=>x>=70)?"hi":any?"lo":nr.checked?"ok":"");syncUiProp(c(".emp0"),"hidden",Boolean(any));syncUiProp($(".emp0 .l",r),"hidden",nr.checked);{const mo=c(".mo"),expanded=String(r.classList.contains("open"));if(mo.getAttribute("aria-expanded")!==expanded)mo.setAttribute("aria-expanded",expanded)}}
if(G){const gk=r.dataset.k.slice(2),ar=row(gk);r.hidden=!$(".cabg",ar).checked;syncUiProp($(".gl",r),"textContent",graftUiName(gk).replace(/^шунт/,"Шунт"));SQSYNC(r,gk);if(gRightTarget()===gk){const sqadd=c(".sqadd");if(sqadd)sqadd.hidden=true}const sr=$(`.srow[data-k=${r.dataset.k}]`);if(sr){const o=R(r),pb=!r.hidden&&(o.v.some(x=>x!=null)||!isNaN(o.va)||o.occ||o.rs||o.th||$$(".sqv,.sqav",r).some(x=>x.value.trim()!=="")||$$(".sqo",r).some(x=>x.checked));sr.classList.toggle("hid",!pb);syncUiProp($("b",sr),"textContent",$(".gl",r).textContent)}}
else{const sr=$(`.srow[data-k=${r.dataset.k}]`),oz=r.classList.contains("hid")&&OZ(r.dataset.k);if(r.classList.contains("ozn")!==oz){r.classList.toggle("ozn",oz);$$(".sg input",r).forEach(i=>{if(oz){if(!i.disabled){i.disabled=true;i.dataset.ozd=1}}else if(i.dataset.ozd){i.disabled=false;delete i.dataset.ozd}})}if(sr)sr.classList.toggle("hid",!arteryAvailable(r.dataset.k)||r.classList.contains("hid")&&!oz&&!(ohid(r.dataset.k)&&($(".ent",sr)||(on("stent")&&(KAGAnatomy.hasRecords()?r.dataset.anomalyOccluded==="1":(row("tr").dataset.hk||"pm,dv,ov,vtk").split(",").includes(r.dataset.k))))));if(c(".cabg")){const l=c(".cabg").parentNode,k=r.dataset.k;syncUiProp(l.lastChild,"textContent",gRightTarget()===k||gRightTarget()&&gtype(k)==="МКШ"&&c(".cabg").checked?graftAbbr(k):k==="pm"?c(".gtp").value:"АКШ")}}});
}

// Обновляем ленту один раз, когда уже известны номера стентов и порядок событий.
function syncAfterText(){
$("#kag-access-toggle").toggleAttribute("data-active",kagExtraAccesses().length>0);
if(window.ZMSYNC)ZMSYNC();
try{const nb={};let n=0;stBlocks().forEach(x=>{if(x.f||x.ev||x.pd||x.iv)return;x.L.forEach(e=>{n++;const el_=e&&e.el||e;if(x.bf)(nb[x.bf.dataset.seq]=nb[x.bf.dataset.seq]||[]).push([n,el_&&el_.dataset?el_.dataset.seq:""])})});$$(".bifb").forEach(b=>{window.bifMini?.(b,nb[b.dataset.seq]||[])});$$(".srow .ent").forEach(e=>{const c=$(".ebf",e),b=c&&c.checked?bfOfE(e):null,far=!!b&&b.closest(".srow")!==e.closest(".srow");let u=$(".bfup",e);if(far&&!u&&c){u=document.createElement("button");u.type="button";u.className="sm bfup";u.tabIndex=-1;c.closest("label").after(u)}if(u){const keep_=!far&&c&&!c.checked&&u.dataset.bs&&$$(".bifb").some(q=>q.dataset.seq==u.dataset.bs);u.hidden=!far&&!keep_;u.classList.toggle("bfoff",!!keep_);if(far){u.dataset.bs=b.dataset.seq;const t_="↑ "+bfShort(b);if(u.textContent!==t_)u.textContent=t_;u.title="перейти к карточке бифуркации"}}})}catch(_){ERR(_)}
{const T={i:"ОИМбпST",s:"ОКСспST",b:"ОКСбпST",n:"нестабильная стенокардия"},pr=["КАГ"];if(on("stent"))pr.push("стентирование");if(on("frk"))pr.push("ФРК");if(on("mrk"))pr.push("МРК");if(on("ivus"))pr.push("ВСУЗИ");if(on("oct"))pr.push("ОКТ");
syncUiProp($("#mode"),"textContent",(on("st2")?(($("#nkg")||{}).checked&&on("stent")?"Только ЧКВ · ":"Один протокол · "):"")+(on("oks")?T[$("#oksT").value]:on("str")?"плановая, стресс-тест +":"плановая")+" · "+(on("st2")&&($("#nkg")||{}).checked&&on("stent")?pr.filter(x=>x!="КАГ"):pr).join(" + "));window.KMODEPAINT?.();const css=document.documentElement.style,h=Math.round($(".topc").getBoundingClientRect().height||0)+"px";if(css.getPropertyValue("--hh")!==h)css.setProperty("--hh",h)}
stRows();syncAnomalyForkControls();
// Implant numbering is finalized by stRows; synchronize text and the compact
// selected label only, without mutating membership or the generated text model.
if(!on('stent')||!$('.draft14'))window.clearDualRibbon?.();
for(const sel of $$("select[data-bf-pick]")){
 for(const opt of sel.options){
  if(!/^\d+$/.test(opt.value))continue;
  const num=$('.ent[data-seq="'+opt.value+'"] .enum')?.textContent.trim();
  if(!num)continue;
  const full="№ "+num+" · "+opt.textContent.replace(/^№ \d+ · /,"");
  if(opt.textContent!==full)opt.textContent=full;
  opt.label=opt.selected?"№ "+num:full;
 }
}
capFix();{const s2_=on("st2")&&on("stent");syncUiProp($("#tabs [data-tab=out]"),"textContent","Тексты · "+(on("stent")?(s2_?4:5):2));for(const id of ["#o1","#o3"])syncUiProp($(id).closest(".card"),"hidden",s2_);const h_=$("#o2").closest(".card").querySelector("h2");if(h_&&h_.firstChild){const tx_=s2_&&!($("#nkg")||{}).checked?"Протокол КАГ и операции":"Протокол стентирования";if(h_.firstChild.textContent!==tx_)h_.firstChild.textContent=tx_}}
}
function fit(){const o=$(".out"),st=o?o.scrollTop:0,wy=window.scrollY||0;// Фазы записи и чтения разделены: не пересчитываем раскладку для каждого поля.
const fields=$$("textarea:not(#idt)").filter(t=>!t.hasAttribute("data-fistula-field"));
fields.forEach(t=>syncUiProp(t.style,"height","auto"));
const heights=fields.map(t=>Math.max(t.id=="o2"?260:160,t.scrollHeight+4)+"px");
fields.forEach((t,i)=>syncUiProp(t.style,"height",heights[i]));$$(".tm").forEach(m=>{const t0=$("#"+m.dataset.for);if(!HLA[m.dataset.for]||!t0||t0.value!==m._v){if(m.firstChild)m.replaceChildren();m._v=null;if(t0)t0.classList.remove("hlon");if(HLA[m.dataset.for]){clearTimeout(HLA[m.dataset.for]);delete HLA[m.dataset.for]}}else{const t=t0;if(t){m.style.width=t.clientWidth+"px";m.style.height=t.clientHeight+"px"}}});if(o&&o.scrollTop!==st)o.scrollTop=st;if((window.scrollY||0)!==wy)try{window.scrollTo(0,wy)}catch(_){ERR(_)}}
// App-окно и шрифты могут определить итоговую ширину уже после первого upd().
(()=>{let frame=0;const queue=()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;fit()})};
addEventListener("resize",queue);
if(document.readyState==="complete")queue();else addEventListener("load",queue,{once:true});
if(document.fonts)document.fonts.ready.then(queue);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)queue()});
})();
const BFO={tr:{m:["tr-pm","tr-ov"],s:["pm","ov"]},pm:{m:["pm","pm-dv","pm-dv2","pm-dv3"],s:["pm","dv","dv2","dv3"]},ov:{m:["ov","ov-vtk","ov-vtk2","ov-vtk3","ov-zbvo","ov-zmo"],s:["ov","vtk","vtk2","vtk3","zbvo","zmo"]},pka:{m:["pka-zmzhv","pka-zbv"],s:["zbv","zmzhv"]}},bfOpt=l=>l.map(k=>`<option value="${k}">${TRM(k)?TNM(k):ag(k).n}`).join("");
const PAR={dv:"pm",dv2:"pm",dv3:"pm",vtk:"ov",vtk2:"ov",vtk3:"ov",zbvo:"ov",zmo:"ov",zbv:"pka",zbv2:"pka",zbv3:"pka",zmzhv:"pka"};
const sideFor=(src,v)=>src=="tr"?(TRK(v)=="pm"?"ov":"pm"):src=="pm"?(v=="pm"?SBK.pm[sbAuto("pm")]:"pm"):src=="ov"?(v=="ov"?SBK.ov[sbAuto("ov")]:"ov"):(TRK(v)=="zbv"?"zmzhv":"zbv");
