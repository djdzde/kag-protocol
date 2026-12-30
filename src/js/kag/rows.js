const branchAddButton=(k,also="")=>`<button class="sm" type="button" data-add="${k}" data-branch-add tabindex="-1" title="Добавить ${also?AN(also)+' и ':""}${AN(k)}">+${AN(k)}</button>`;
function rowHTML(a,g){return`<div class="h"><b class="${g?"gl":""}">${g?"АКШ":a.n}</b><button class="sti" type="button" tabindex="-1" title="поставить стент — показать кружки"></button><span class="sgw${g?" g8":""}"><span class="sg">${cb("ost","устье","ostc")}${V3("П")}${LK}${V3("С")}${LK}${V3("Д")}${g?'<span class="l" style="margin:0 4px" title="анастомоз">анаст.</span><input class="va" inputmode="numeric" placeholder="%" maxlength="3" style="width:46px;text-align:center">':""}</span><span class="sp">${PD(g)}</span></span>
${cb("occ","окклюзия")}${cb("stn","стент")}${NK}${!g&&["dv","dv2","dv3","vtk","vtk2","vtk3","zbvo","zmo"].includes(a.k)?`<span class="fstw" hidden title="ветвь отходит от ранее установленного стента материнской артерии">${cb("fst","отходит от стента")}</span>`:""}<button class="sm mo" type="button" aria-label="Детали" aria-expanded="false" title="детали: диаметр, бифуркация, шунт и другое"></button><label class="mlc" hidden title="множественные участки стеноза"><input type="checkbox" class="mlt" tabindex="-1">мн</label>${!g&&["dv","dv2","dv3","vtk","vtk2","vtk3","zbvo","zmo"].includes(a.k)?`<span class="gfdw" hidden>${cb("gfd","из шунта")}</span>`:""}<span class="more">${!g&&a.d?cb("dia","диаметр"):""}${!g?cb("tor","извитость"):""}${!g&&a.b?cb("bif","бифуркация"):""}${!g&&a.k=="ov"?cb("bt","крупная ВТК"):""}${!g&&a.k=="pka"?cb("wk","слабо развита"):""}${!g&&a.k=="pm"?`<span class="brw">${cb("brg","мостик")}<select class="brs" hidden tabindex="-1" title="треть"><option value="0">П<option value="1" selected>С<option value="2">Д</select><input class="brv" placeholder="%" inputmode="numeric" maxlength="3" hidden style="width:46px" title="сужение в систолу, %"></span>`:""}<span class="gf">${cb("fr","ФРК")}</span><span class="gm">${cb("mr","МРК")}</span>${!g&&a.k!="tr"?cb("cabg",a.k=="pm"?"МКШ":"АКШ")+(a.k=="pm"?'<select class="gtp" hidden tabindex="-1"><option>МКШ<option>АКШ</select>':""):""}${!g?cb("ane","аневризма")+cb("ect","эктазия")+'<button type="button" class="c fistula-trigger" data-fistula-add>фистула</button>':""}${g?`<span class="gsw" hidden>${cb("gsat","удовлетворительно")}</span>`+cb("gdi","ДИ русла")+cb("gdm","Дегенерация шунта")+cb("gstr","Нитевидный шунт")+cb("grt","ретроградно")+'<button class="sm sqadd" tabindex="-1" title="секвенциальный шунт: продолжить к следующей артерии (до 3 мишеней)">→ далее к</button>'+`<select class="grtb" hidden tabindex="-1">${(XF[a.k]||[a.k]).map(k=>k==a.k?`<option value="${k}">${ag(k).n}`+[0,1,2].map(i=>`<option value="${k}#${i}">${G3[i]} треть ${ag(k).n}`).join(""):`<option value="${k}">${ag(k).n}`).join("")}</select>`:""}<span class="okg"><span class="okl">ОКС:</span><span class="go">${cb("thr","тромбоз")}</span>${TM}</span>
${!g&&["dv","vtk","zbv"].includes(a.k)?branchAddButton(a.k+"2")+branchAddButton(a.k+"3",a.k+"2"):!g&&["dv2","vtk2","zbv2"].includes(a.k)?branchAddButton(a.k.slice(0,-1)+"3"):""}</span><label hidden><input type="checkbox" class="lng" tabindex="-1"></label><span class="emp0"><span class="l">не указано</span><label class="c nrmw" title="артерия осмотрена, поражений нет"><input type="checkbox" class="nrm" tabindex="-1">норма</label></span>${g?'<button class="sm gdel rx" tabindex="-1" title="убрать шунт">✕</button>':""}${!g&&a.o?`<button class="sm rx" data-add="${a.k}" tabindex="-1" title="убрать артерию">✕</button>`:""}</div>${g?'<div class="sqd" hidden></div>':""}
<div class="det">${a.k==="tr"&&!g?`<span class="lm-anatomy dr" hidden><b class="dk">Анатомия</b><span class="dv"><label class="c"><input type="checkbox" class="lm-short">короткий</label><label class="c"><input type="checkbox" class="lm-separate">отд. устьями</label></span></span>`:""}${g?"":'<input type="hidden" class="fistula-state" hidden><div class="fistula-panel" hidden></div>'}${g?`<span class="gmod dr" hidden><b class="dk">Дегенеративные изменения</b><span class="dv"><select class="gma" aria-label="Протяжённость дегенеративных изменений"><option value="all">На всём протяжении</option><option value="0">П</option><option value="1">С</option><option value="2">Д</option><option value="01">П + С</option><option value="12">С + Д</option></select><span class="cap">Сужение просвета до</span><input class="gmp" inputmode="numeric" maxlength="3" placeholder="%" aria-label="Сужение просвета, %">${cb("gmm","Множественные","swc graft-multiple-toggle").replace('type="checkbox"','type="checkbox" role="switch"')}</span></span><span class="gstd dr" hidden><b class="dk">Нитевидный шунт</b></span>`:""}<span class="stnd dr" hidden><b class="dk">Стент</b><span class="dv"><span class="sg3">${a.k=="tr"&&!g?cb("sost","от устья"):""}${SG.map(s=>cb("ss",s)).join("")}</span><label class="e2sw old-stent-single" hidden title="В выбранных сегментах установлен один стент, а не несколько."><input type="checkbox" class="ssingle" role="switch"><span aria-hidden="true"></span>Один стент</label>${a.k=="tr"&&!g?cb("str","переход")+'<select class="strb" tabindex="-1"><option value="ПМЖВ">ПМЖВ<option value="ОВ">ОВ</select>':""}${!g&&({pm:1,ov:1,pka:1})[a.k]?cb("str","переход")+`<select class="strb" tabindex="-1">${({pm:["ДВ","ДВ-2","ДВ-3"],ov:["ВТК","ВТК-2","ВТК-3","ЗБВ ОВ","ЗМЖВ ОВ"],pka:["ЗМЖВ","ЗБВ"]})[a.k].map(x=>`<option value="${x}">${x}`).join("")}</select>`:""}${cb("rs","рестеноз")}<input class="rv" placeholder="%" hidden>${g?"":`<span class="sopw" hidden><span class="cap">в одной трети со стенозом</span><span class="tdeg sopseg" role="group" aria-label="Положение ранее установленного стента"><label><input type="checkbox" class="sop1" tabindex="-1"><span>за стенозом</span></label><label><input type="checkbox" class="sop2" tabindex="-1"><span>перед стенозом</span></label></span></span>`}</span></span>
<span class="occd dr" hidden><b class="dk">Окклюзия</b><span class="dv"><span class="sg3">${cb("oost","от устья")}${SG.map(s=>cb("oc",s)).join("")}${g?"":cb("oterm","терм. отделы")}</span><span class="ocsw" hidden>${cb("ocs","в стенте")}<select class="ocsg" hidden tabindex="-1" title="где окклюзирован стент"><option value="e">от пр. края<option value="0">П<option value="1">С<option value="2">Д</select></span><span class="ocxw" hidden>${cb("ocx","в стенте")}<select class="ocxg" hidden tabindex="-1" title="где окклюзирован стент"><option value="e">от пр. края<option value="0">П<option value="1">С<option value="2">Д</select></span><span class="lab"><select class="ot"><option value="c">хроническая<option value="a">острая${g?"":'<option value="k">конкурентный кровоток'}</select></span>
<span class="lab"><span class="cap">дистальное русло</span><select class="post"><option value="s">удовлетворительно<option value="w">слабо, фрагментарно<option value="n">не контрастируется</select></span><span class="lab"><span class="cap">коллатерали</span><select class="col"><option value="i">внутрисистемные<option value="m">межсистемные<option value="b" selected>внутри- и межсистемные<option value="g">из шунта</select><select class="gsrc" hidden tabindex="-1" title="из шунта к какой артерии">${OPTG}</select></span></span></span>
<span class="thd dr" hidden><b class="dk">Тромбоз</b><span class="dv"><span class="thsw" hidden>${cb("ths","в стенте")}</span><span class="cap tvl">% сужения</span><input class="tv" placeholder="П"><input class="tv" placeholder="С"><input class="tv" placeholder="Д"><span class="ttgw">TTG <span class="ttgi" title="шкала TIMI thrombus grade — нажмите">ⓘ</span> <select class="ttg"><option>1<option>2<option selected>3<option>4<option>5</select></span></span></span>
${g?"":`<span class="bifd dr" hidden><b class="dk">Бифуркация</b><span class="dv">${a.k=="tr"?'<select class="bs"><option value="ПМЖВ и ОВ">ПМЖВ и ОВ<option value="ПМЖВ">ПМЖВ<option value="ОВ">ОВ</select>':""}${a.k=="pm"||a.k=="ov"?`<span class="sbw" hidden>${cb("sb1",AN(a.k=="pm"?"dv":"vtk",1))}${cb("sb2",AN(a.k=="pm"?"dv":"vtk",2))}${cb("sb3",AN(a.k=="pm"?"dv":"vtk",3))}</span>`:""}${cb("md","Medina")}<input class="m" maxlength="3" placeholder="110" hidden></span></span>
<span class="diad dr" hidden><b class="dk">Диаметр</b><span class="dv"><span class="cap">${g?(a.w?"артерии":"дистального отдела"):"артерии"}</span>${g||a.k=="tr"?"":`<select class="darea" hidden aria-label="Локализация измерения диаметра"><option value="all"${a.w?" selected":""}>Целиком</option><option value="1" aria-label="Средняя треть">С</option><option value="2" aria-label="Дистальная треть"${a.w?"":" selected"}>Д</option></select><span class="diameter-capsule" role="group" aria-label="Локализация измерения диаметра"><button type="button" data-dia-field="darea" data-dia-value="all" aria-pressed="${!!a.w}">Целиком</button><button type="button" data-dia-field="darea" data-dia-value="1" aria-label="Средняя треть" aria-pressed="false">С</button><button type="button" data-dia-field="darea" data-dia-value="2" aria-label="Дистальная треть" aria-pressed="${!a.w}">Д</button></span>`}<select class="dsel" hidden><option>менее 2 мм<option>около 2 мм</select><span class="diameter-capsule" role="group" aria-label="Диаметр артерии"><button type="button" data-dia-field="dsel" data-dia-value="менее 2 мм" aria-pressed="true">менее 2 мм</button><button type="button" data-dia-field="dsel" data-dia-value="около 2 мм" aria-pressed="false">около 2 мм</button></span>${cb("dzc","в заключение","swc").replace('type="checkbox"','type="checkbox" checked')}</span></span><span class="tord dr" hidden><b class="dk">Извитость</b><span class="dv"><label class="tdeg" title="степень извитости"><input type="checkbox" class="tmd" tabindex="-1"><span>умеренная</span><span>выраженная</span></label>${["П","С","Д"].map(x=>cb("tsg",x,"tsc").replace('type="checkbox"','type="checkbox" checked')).join("")}${cb("tzc","в заключение","swc")}</span></span>`}
${!g&&a.k=="pka"?'<span class="wkd dr" hidden><b class="dk">Развитие</b><span class="dv"><span class="cap">слабо развита, диаметр</span><select class="wds"><option>менее 2 мм<option>около 2 мм</select></span></span>':""}<span class="frd dr" hidden><b class="dk">ФРК</b>${physFields("fv")}</span><span class="mrd dr" hidden><b class="dk">МРК</b>${physFields("mv")}</span>${g?"":`<span class="aned dr" hidden><b class="dk">Аневризма <button type="button" class="aneinfo" aria-label="Формы аневризм коронарных артерий" aria-expanded="false">ⓘ</button></b><span class="dv"><label class="tdeg" title="форма аневризмы"><input type="checkbox" class="atp" checked tabindex="-1"><span>мешотчатая</span><span>веретенообразная</span></label><span class="asgw">${["П","С","Д"].map(x=>cb("asg",x,"tsc")).join("")}</span><span class="cap">до, мм</span><input class="m adm" inputmode="decimal" tabindex="-1" title="наибольший диаметр аневризмы, мм"><span class="adv2">${cb("ath","тромб")}<span class="apw" title="аневризма и стеноз в одной трети: где аневризма относительно стеноза"><span class="cap">в одной трети со стенозом</span><label class="tdeg"><input type="checkbox" class="apo" tabindex="-1"><span>перед стенозом</span><span>за стенозом</span></label></span></span></span></span><span class="ectd dr" hidden><b class="dk">Эктазия</b><span class="dv"><label class="tdeg" title="протяжённость эктазии"><input type="checkbox" class="etp" checked tabindex="-1"><span>сегментарная</span><span>диффузная</span></label><span class="esgw">${["П","С","Д"].map(x=>cb("esg",x,"tsc")).join("")}</span><span class="cap">до, мм</span><input class="m edm" inputmode="decimal" tabindex="-1" title="наибольший диаметр эктазированного участка, мм">${cb("ezc","в заключение","swc").replace('type="checkbox"','type="checkbox" checked')}<button type="button" class="aneinfo markisinfo" aria-label="Классификация эктазии по Markis" aria-expanded="false">ⓘ</button></span></span>`}<input type="hidden" class="ford" hidden></div>`}
const gfdA=k=>{const m={dv:"pm",dv2:"pm",dv3:"pm",vtk:"ov",vtk2:"ov",vtk3:"ov",zbvo:"ov",zmo:"ov"}[k],mr=m&&row(m),tr=row("tr");if(!mr||mr.classList.contains("hid")||!$(".occ",mr).checked)return null;if(KAGAnatomy.hasRecords()?anomalyOccluded(m):tr&&$(".occ",tr).checked)return null;const c=$(".cabg",mr);return c&&c.checked?m:null},gfdOn=k=>{const r=row(k),c=r&&$(".gfd",r);return!!(c&&c.checked&&!r.classList.contains("hid")&&gfdA(k))};
const BZ=k=>{const r=row(k);return!!r&&r.classList.contains("hid")&&ohid(k)&&!gfdOn(k)};const OZ=k=>{if(!on("stent")||!ohid(k)||gfdOn(k))return false;if(KAGAnatomy.hasRecords())return row(k).dataset.anomalyOccluded==="1";const a=ag(k);if(!a)return false;const L_=a.sys=="L"?(row("tr").dataset.hk||"pm,dv,ov,vtk"):(row("pka").dataset.hk||"zbv,zmzhv");return L_.split(",").includes(k)};const ohid=k=>{const a=ag(k);if(!a||k=="tr"||k.startsWith("g_"))return false;const oc=x=>{const r=row(x);return!!r&&!!$(".occ",r)&&$(".occ",r).checked};return(KAGAnatomy.hasRecords()?anomalyOccluded(k):(a.sys=="L"&&oc("tr"))||(["zbv","zbv2","zbv3","zmzhv"].includes(k)&&oc("pka")))||gfdOn(k)};
/* ветви за окклюзией, заполняемые по шунту к ней самой или к материнской артерии */
const MOM={zbv:"pka",zbv2:"pka",zbv3:"pka",zmzhv:"pka",dv:"pm",dv2:"pm",dv3:"pm",vtk:"ov",vtk2:"ov",vtk3:"ov",zbvo:"ov",zmo:"ov"},hasG=k=>{const r=row(k),c=r&&$(".cabg",r);return!!c&&c.checked},RVG=k=>ohid(k)?(hasG(k)?k:MOM[k]&&anatomyTransitionCompatible(MOM[k],k)&&hasG(MOM[k])?MOM[k]:null):null;
const SQ=k=>{const r=$(`.grow[data-k=g_${k}]`);if(!r)return null;const L=$$(".sqr",r).map(x=>({k:$(".sqk",x).value,sv:num($(".sqv",x).value),av:num($(".sqav",x).value),oc:$(".sqo",x).checked,el:x})).filter(x=>x.k);return L.length?{L,t:$(".sqt",r).value,ns:[k].concat(L.map(x=>x.k))}:null},
sqN=(k,dash)=>{const q=SQ(k);return q?(dash?q.ns.map(x=>BNm(x)).join("–"):j(q.ns.map(x=>BNm(x)))):ag(k).n},
sqPart=(k,x)=>{const q=SQ(k),m=/^([sa])(\d)$/.exec(x||"");if(!q||!m)return null;const i=+m[2],a=q.ns[i],b=q.ns[i+1];if(!b)return null;return{t:m[1],a:BNm(a),b:BNm(b)}},
gNm=(k,gen,dash,full=false)=>{
 const t=gtype(k),right=!!gRightTarget(),Q=SQ(k),target=Q?sqN(k,dash):ag(k).n;
 const lvga=t==="МКШ"&&LS.pz?.lvga&&(right||k==="pm");
 if(lvga){
  const seq=Q?(gen?"секвенциального ":"секвенциальный "):"";
  const name=(gen?"шунта":"шунт")+" из ";
  return seq+name+(full?fullMammaryName(graftAbbr(k)):graftAbbr(k))+" к "+target;
 }
 if(t==="МКШ"&&right){
  const r=gRightTarget()===k,abbr=graftAbbr(k),seq=Q?(gen?"секвенциального ":"секвенциальный "):"";
  if(!full)return seq+abbr+" к "+target;
  const name=(r?(gen?"правого":"правый"):(gen?"левого":"левый"))+" "+(gen?"маммарокоронарного шунта":"маммарокоронарный шунт");
  return seq+name+" ("+abbr+") к "+target;
 }
 return Q?(gen?"секвенциального ":"секвенциальный ")+t+" к "+target:t+" к "+ag(k).n
},
gtype=k=>{if(k&&gRightTarget()===k)return "МКШ";const r=$(`.grow[data-k=g_${k}]`),q=r&&$(".sqt",r);if(q&&$(".sqr",r))return q.value;return k=="pm"?($(".gtp",row("pm"))||{}).value||"МКШ":"АКШ"},
grafts=()=>A.filter(a=>a.k!="tr"&&$(".cabg",row(a.k))&&$(".cabg",row(a.k)).checked).map(a=>({k:a.k,t:gtype(a.k)})).sort((x,y)=>(x.t=="МКШ"?0:1)-(y.t=="МКШ"?0:1));
// One registered right mammary target is case data, carried by a hidden main input
// so normal model capture, undo and global RESET preserve/clear it together.
function gRightTarget(){const k=$("#gRightTarget")?.value||"";return k&&k!=="tr"&&A.some(a=>a.k===k)&&$(".cabg",row(k))?.checked?k:""}
function graftAbbr(k){const t=gtype(k);if(t!=="МКШ")return t;if(gRightTarget()){const r=gRightTarget()===k;return LS.pz?.lvga?(r?"ПВГА":"ЛВГА"):(r?"пМКШ":"лМКШ")}return LS.pz?.lvga&&k==="pm"?"ЛВГА":"МКШ"}
function fullMammaryName(abbr){
 return (abbr==="ПВГА"?"правой":"левой")+" внутренней грудной артерии ("+abbr+")";
}
function mammaryMentions(){
 const seen=new Set();
 return text=>text.replace(/(шунт(?:а|у|ом|е)? из )(?:(?:левой|правой) внутренней грудной артерии \(([ЛП]ВГА)\)|([ЛП]ВГА))(?![а-яё])/giu,
  (_,lead,full,short)=>{
   const abbr=(full||short).toUpperCase();
   if(seen.has(abbr))return lead+abbr;
   seen.add(abbr);
   return lead+fullMammaryName(abbr);
  });
}
function graftUiName(k){if(gtype(k)==="МКШ"&&gRightTarget())return (SQ(k)?"Секв. ":"")+graftAbbr(k)+" к "+sqN(k,true);return gtype(k)==="МКШ"&&k==="pm"&&LS.pz?.lvga?gNm(k,false,true,true):SQ(k)?"Секв. "+gtype(k)+" к "+sqN(k,1):gtype(k)+" к "+ag(k).n}
function graftOperationName(k){
 const t=gtype(k),right=gRightTarget(),q=SQ(k),target=q?sqN(k,false):ag(k).n;
 if(t==="МКШ"&&(right||k==="pm"&&LS.pz?.lvga)){
  const r=right===k,abbr=graftAbbr(k);
  if(LS.pz?.lvga)return (q?"секвенциального ":"")+"шунтирования "+target+" "+abbr;
  return (q?"секвенциального ":"")+"шунтирования "+target+" "+(r?"правой":"левой")+" внутренней грудной артерией ("+abbr+")";
 }
 return gNm(k,true,true);
}
FO.forEach(a=>{const d=document.createElement("div");d.className="row"+(a.h?" hid":"");d.dataset.k=a.k;
d.innerHTML=rowHTML(a,0);
$("#arts").append(d);{const q=$(".gsrc",d);q.value=a.k=="tr"?"pm":a.k}if(a.k=="tr"){$(".sost",d).checked=true;$(".str",d).checked=true}
if(a.k!="tr"){const gr=document.createElement("div");gr.className="row grow";gr.dataset.k="g_"+a.k;gr.hidden=true;gr.innerHTML=rowHTML(a,1);$("#arts").append(gr)}
const s=document.createElement("div");s.className="srow"+(a.h?" hid":"");s.dataset.k=a.k;
s.innerHTML=`<div class="h"><b>${a.n}</b><button class="sm" data-addst="1" tabindex="-1">+ стент</button><button type="button" class="sm" data-addrecan hidden>Попытка реканализации</button>${["tr","pm","ov","pka"].includes(a.k)?`<button class="sm" data-addbf="${a.k}" tabindex="-1">+ бифуркация</button>`:""}${["dv","dv2","dv3","vtk","vtk2","vtk3","zbvo","zmo"].includes(a.k)?`<button class="sm" data-addbfp="${a.k}" tabindex="-1" hidden title="бифуркация с ранее установленным стентом в материнской артерии (TAP)">+ бифуркация</button>`:""}<span class="acs" hidden><span class="bgw"><span class="l">острая окклюзия: бужирование</span><select class="bug"><option value="">–<option value="+">кровоток получен<option value="t">кровоток получен, тромбы<option value="-">кровоток не получен</select><span class="bpw" hidden><span class="l">стеноз до, %</span><input class="bp" value="90" style="width:44px"></span></span><span class="l acl2">тромбаспирация</span><select class="thr2"><option value="">–<option>большое<option>умеренное</select><label class="c gpw" hidden><input type="checkbox" class="gp" tabindex="-1">IIb/IIIa</label><select class="gpd" hidden><option value="Интегрилина">Интегрилин<option value="Эптифибатида">Эптифибатид</select><input class="tao" hidden><input class="gpo" hidden><input class="gpplace" hidden><input class="taplace" hidden><input class="gptimi" hidden><input class="gptarget" hidden><input class="gproute" hidden><input class="ptat" hidden><input class="ptae" hidden></span></div><div class="stl"></div><div class="bfs"></div>`;$("#srows").append(s);if(a.k!="tr"){const q=s.cloneNode(true);q.dataset.k="g_"+a.k;q.classList.add("hid","gsr");const bb=$("[data-addbf]",q);if(bb)bb.remove();const bp_=$("[data-addbfp]",q);if(bp_)bp_.remove();$("#srows").append(q)}});
A.forEach(a=>$("#srows").append($(`.srow[data-k=${a.k}]`)));
{const sh_=(t,el)=>{const d=document.createElement("div");d.className="sysh";d.textContent=t;el.parentNode.insertBefore(d,el)};sh_("Левая коронарная артерия",$(".row[data-k=tr]"));sh_("Правая коронарная артерия",$(".row[data-k=pka]"));sh_("Левая коронарная артерия",$(".srow[data-k=tr]"));sh_("Правая коронарная артерия",$(".srow[data-k=pka]"));}{const gh=document.createElement("div");gh.className="sysh";gh.id="gsh";gh.textContent="Шунты";$("#srows").append(gh)}A.forEach(a=>{const g=$(`.srow[data-k=g_${a.k}]`);if(g)$("#srows").append(g)});$("#srows").insertAdjacentHTML("beforeend",'<div id="stline"></div><button id="kt-ribbon" class="sm kt-help" type="button" data-kt-tour="ribbon" aria-label="Как работает лента событий">? Как работает лента</button><div id="dtray"></div><div id="evts" hidden></div><div id="ivd" hidden><input id="ivsplit" type="hidden"></div><div id="stadd" class="addline" hidden></div>');
const SRL=()=>A.map(a=>$(`.srow[data-k=${a.k}]`)).concat(A.map(a=>$(`.srow[data-k=g_${a.k}]`)).filter(Boolean));
SRL().forEach(sr=>{const k=sr.dataset.k,r=k.startsWith("g_")?$(`.grow[data-k=${k}]`):$(`.row[data-k=${k}]:not(.grow)`);r.after(sr)});
A.filter(a=>a.o).forEach(a=>$("#adda").insertAdjacentHTML("beforeend",`<button class="sm" data-add="${a.k}" tabindex="-1">${a.n}</button>`));
let SEQ=0;
const dc=(c,t,x="")=>`<label class="dc"><input type="checkbox" class="${c}" ${x} tabindex="-1">${t}</label>`;

// Per-browser pressure defaults. Capture only explicit manual edits and compare
// the last two completed protocols per procedural step. Stored separately from LS.
const PRESSURES=(()=>{
 const key="kag.pressures.v1";
 const types={eq:"pre",eq2:"pre2",epp:"implant",edp:"post",edp2:"post2",
   bpq:"bifPre",k1p:"kissMain",k2p:"kissSide",pp:"pot",v_infp:"perforationBalloon",v_papp:"coveredStent",
   eb:"preDiameter"};
 // 4.24: размер БК предилатации стента (eb) запоминается так же; подставляется ещё в предилатацию карточки бифуркации (bpb)
 // и в диаметры киссинг-БАП (kb1, kb2) — сами эти поля не запоминаются.
 const DIA=new Set(["preDiameter"]),USE={bpb:"preDiameter",kb1:"preDiameter",kb2:"preDiameter"};
 /* 4.25: сокращения — как в тексте (d1 в stent/add-format.js): «2» → 2,0, «25» → 2,5, «225» → 2,25 (раньше «25» не запоминалось) */
 const normDia=v=>{let q=String(v).trim().replace(/\./g,",");if(/^\d$/.test(q))q+=",0";else if(/^\d{2}$/.test(q))q=q[0]+","+q[1];else if(/^\d{3}$/.test(q))q=q[0]+","+q.slice(1);const m=q.match(/^(\d{1,2})(?:,(\d{1,2}))?$/);if(!m)return "";const n=+(m[1]+"."+(m[2]||"0"));if(!(n>=0.5&&n<=10))return "";return m[2]?m[1]+","+(m[2].length==2&&m[2][1]=="0"?m[2][0]:m[2]):m[1]+",0"};
 const fields=Object.keys(types).map(c=>"input."+c).join(",");
 const kind=field=>types[[...field.classList].find(c=>Object.hasOwn(types,c))];
 const nv=(type,v)=>DIA.has(type)?normDia(v):normalize(v);
 const read=()=>{try{const data=JSON.parse(localStorage.getItem(key)||"{}");return data&&typeof data==="object"&&!Array.isArray(data)?data:{}}catch(_){return {}}};
 const normalize=value=>{
   const m=value.trim().replace(/,/g,".").match(/^(\d+(?:\.\d+)?)(?:\s*[-–—−]\s*(\d+(?:\.\d+)?))?$/);
   if(!m)return "";
   const parts=m.slice(1).filter(Boolean).map(Number);
   if(parts.some(n=>!Number.isFinite(n)||n<=0)||parts[1]<parts[0])return "";
   return parts.join("-").replace(/\./g,",");
 };
 let initial=read();
 const get=type=>{if(window._ETR)return "";const pair=initial[type];return Array.isArray(pair)&&pair.length===2&&pair[0]&&pair[0]===pair[1]&&nv(type,String(pair[0]))===pair[0]?pair[0]:""};
 function apply(card){
   if(window._ETR)return;
   const ok=type=>{const pair=initial[type];return Array.isArray(pair)&&pair.length===2&&pair[0]&&pair[0]===pair[1]&&nv(type,String(pair[0]))===pair[0]?pair[0]:""};
   for(const field of card.querySelectorAll(fields)){if(field.classList.contains("eb")&&field.closest(".ent.bap"))continue;const v=ok(kind(field));if(v)field.value=v}
   for(const [c,type] of Object.entries(USE))for(const field of card.querySelectorAll("input."+c)){const v=ok(type);if(v)field.value=v}
 }
 function edit(field,event){
   if(event.isTrusted&&field&&field.matches(fields)&&!kissSourceEditing(field))field.setAttribute("data-pressure-manual",nv(kind(field),field.value));
 }
 function finish(){
   if(window._ETR)return;
   const samples=new Map();
   for(const field of document.querySelectorAll("main [data-pressure-manual]")){
     const type=kind(field), value=nv(type,kissSourceValue(field));
     if(type==="preDiameter"&&field.closest(".ent.bap"))continue;
     if(!type||!value||value!==field.getAttribute("data-pressure-manual"))continue;
     const ent=field.closest(".ent");
     if(ent&&((type==="pre2"&&!ent.querySelector(".pre2on:checked"))||
       (type==="post2"&&!ent.querySelector(".pb2on:checked"))))continue;
     samples.set(type,samples.has(type)&&samples.get(type)!==value?"":value);
   }
   const history=read();
   for(const [type,value] of samples){
     const prior=Array.isArray(history[type])?history[type].slice(-1):[];
     history[type]=prior.concat(value);
   }
   if(samples.size)try{localStorage.setItem(key,JSON.stringify(history))}catch(_){}
   initial=history;
 }
 // pagehide also fires on bfcache entry; a resumed document is the same protocol.
 addEventListener("pagehide",e=>{if(!e.persisted)finish()});
 document.addEventListener("input",e=>edit(e.target,e),true);
 return {apply,edit,finish,get,normDia,normalize};
})();
