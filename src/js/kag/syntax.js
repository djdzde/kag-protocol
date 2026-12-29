const SW={R:{1:1,2:1,3:1,4:1,16:.5,5:5,6:3.5,7:2.5,8:1,9:1,10:.5,11:1.5,12:1,"12a":1,"12b":1,13:.5,14:.5,15:0},L:{1:0,2:0,3:0,4:0,16:0,5:6,6:3.5,7:2.5,8:1,9:1,10:.5,11:2.5,12:1,"12a":1,"12b":1,13:1.5,14:1,15:1}};
const SEGM={tr:[5,5,5],pm:[6,7,8],dv:[9,9,9],dv2:[10,10,10],dv3:[10,10,10],ima:[12,12,12],ov:[11,13,13],vtk:["12a","12a","12a"],vtk2:["12b","12b","12b"],vtk3:["12b","12b","12b"],zbvo:[14,14,14],zmo:[15,15,15],pka:[1,2,3],zmzhv:[4,4,4],zbv:[16,16,16],zbv2:[16,16,16],zbv3:[16,16,16]};
const SYH={age:"Тотальная окклюзия существует более 3 месяцев или её давность неизвестна",blunt:"Культя окклюзии тупая, без конусовидного сужения",bridge:"Мостовидные коллатерали: мелкие сосуды в обход окклюзии, соединяющие проксимальный и дистальный отделы той же артерии",sb:"От места окклюзии отходит боковая ветвь диаметром 1,5 мм и более",nv:"Сколько сегментов дистальнее окклюзии не видно: не заполняются ни антеградно, ни по коллатералям. +1 балл за каждый такой сегмент",bif:"Поражение в области бифуркации. +1, если боковая ветвь не вовлечена, +2, если вовлечена (третья цифра Medina – 1)",ang:"Угол между дистальным сегментом основной ветви и боковой ветвью менее 70°",tri:"Трифуркация – место, где основная артерия делится сразу на три ветви диаметром от 1,5 мм (например, ствол ЛКА → ПМЖВ, ОВ и интермедиарная артерия). Отмечается, только если поражение (стеноз 50% и более) непосредственно прилежит к такому делению. Кроме ствола, учитывается ещё в четырёх местах: 1) проксимальная ПМЖВ → средняя треть ПМЖВ, ДВ-1 и добавочная первая ДВ; 2) средняя ПМЖВ → дистальная треть ПМЖВ, ДВ-2 и добавочная вторая ДВ; 3) проксимальная ОВ → дистальная ОВ и две ВТК из одной точки; 4) «крест» ПКА → ЗМЖВ, ЗБВ и первая заднебоковая ветвь. Если ветви отходят не из одной точки – это две отдельные бифуркации. Укажите, сколько из четырёх сегментов поражено: 1 – +3 балла, 2 – +4, 3 – +5, 4 – +6",ost:"Аорто-устьевое поражение: в пределах 3 мм от устья коронарной артерии",tort:"Выраженная извитость проксимальнее поражения: один изгиб 90° и более или три и более изгибов 45–90°",len:"Протяжённость поражения более 20 мм",calc:"Выраженный кальциноз в области поражения",thr:"Признаки внутрипросветного тромба",diff:"Диффузное поражение или мелкие сосуды: более 75% длины сегмента дистальнее поражения имеет диаметр менее 2 мм"};
const SYNS={};let SYNSIG="";const fmtN=x=>String(Math.round(x*10)/10).replace(".",",");
// Use the score's existing decimal notation (comma or point) and reject
// partial, negative, nonfinite and unrepresentable numeric input. The score
// itself is not restricted to integers or an invented clinical ceiling.
function syntaxScoreEntered(value){
 const text=String(value??"").trim();
 if(!/^\d+(?:[.,]\d+)?$/.test(text))return false;
 const score=Number(text.replace(",","."));
 return Number.isFinite(score)&&score>=0&&score<=Number.MAX_SAFE_INTEGER;
}
const bal=x=>{if(isNaN(x))return"баллов";if(x%1)return"балла";return NUMF(x,"балл","балла","баллов")};
const SYNTAX_ANATOMY_NOTICE="Автоматический расчёт недоступен для этой анатомии. Укажите SYNTAX Score вручную.";
function anatomySyntaxUnavailable(){
 if(!KAGAnatomy.hasRecords())return false;
 const {arteries:a,diagnosticOnly}=KAGAnatomy.live();
 if(diagnosticOnly)return true;
 // Native segment weights presume the native LM daughter topology and
 // distinguish the ostial lesions of the two independent roots. A relocated
 // but known separate root does not otherwise change the segment weights.
 return a.pm?.parent!=="tr"||a.ov?.parent!=="tr"||
  [a.tr,a.pka].some(x=>!x?.ostium||x.ostium.type==="common");
}
function synCalc(FX){
 if(anatomySyntaxUnavailable()){
  const unavailable=()=>{
   $("#synauto").disabled=true;
   $("#sysum").textContent="– вручную";
   $(".syn-map",$("#synp")).hidden=true;
   if(SYNSIG!=="anomaly-unavailable"){
    SYNSIG="anomaly-unavailable";
    $("#synl").innerHTML='<div class="l">'+SYNTAX_ANATOMY_NOTICE+'</div>';
   }
   const sy=$("#syn");if(!sy.dataset.t)sy.value="";
  };
  if(FX)FX.push(unavailable);else unavailable();return null;
 }
 const dm=$("#dom").value.toLowerCase()=="л"?"L":"R",OK=on("oks"),LS_=[],SV={};
A.forEach(a=>{if(!vis(a.k)||!SEGM[a.k])return;const o=R(row(a.k)),sm=a.k=="zmzhv"&&dm=="L"?[15,15,15]:SEGM[a.k];
const ssx=o.ss.some(Boolean)?o.ss:[1,0,0],so=[0,1,2].map(i=>o.ocs?ssx[i]:o.occ&&o.oc[i]),les=[0,1,2].map(i=>(o.v[i]!=null&&o.v[i]>=50)||so[i]||(o.stn&&ssx[i]&&o.rs&&num(o.rv)>=50)||(o.th&&o.tv[i]!=null&&o.tv[i]>=50));
[0,1,2].forEach(i=>{const sg=sm[i],v=so[i]?"oc":les[i]?((o.v[i]||num(o.rv)||o.tv[i]||0)>=70?"st7":"st5"):o.stn&&ssx[i]?"sn":"";const pr={oc:3,st7:2,st5:1,sn:0,"":-1};if(v&&(SV[sg]==null||pr[v]>pr[SV[sg]]))SV[sg]=v});
const gs=a.k=="tr"?[[0,1,2]]:lkG(o);let first=1;
gs.forEach(g=>{const ix=g.filter(i=>les[i]);if(!ix.length)return;const segs=[...new Set(ix.map(i=>sm[i]))],w=segs.reduce((x,y)=>x+SW[dm][y],0),oc=ix.some(i=>so[i]),id=a.k+":"+ix.join(""),it=[];
if(oc){it.push({k:"age",l:"окклюзия >3 мес./неизв.",p:1,d:!(OK&&o.ot=="a")},{k:"blunt",l:"тупая культя",p:1},{k:"bridge",l:"мостовидные коллатерали",p:1},{k:"sb",l:"боковая ветвь",p:1},{k:"nv",l:"невидимых сегментов",n:1})}
if(first&&o.bif){const m=(o.m||"").split(",");it.push({k:"bif",l:"бифуркация"+(o.m?" (Medina "+o.m+")":""),p:m[2]=="1"?2:1,d:1},{k:"ang",l:"угол <70°",p:1})}
if(a.k=="tr"||(a.k=="pm"&&(ix.includes(0)||ix.includes(1)))||(a.k=="ov"&&ix.includes(0))||(a.k=="pka"&&ix.includes(2))||(/^(dv|vtk|ima)/.test(a.k)&&o.ost&&ix.includes(0)))it.push({k:"tri",l:"трифуркация: поражено сегментов",t:1});
if((a.k=="tr"||a.k=="pka")&&o.ost&&ix.includes(0))it.push({k:"ost",l:"устьевое",p:1,d:1});
it.push({k:"tort",l:"извитость",p:2,r:o.tor&&!o.tmd&&Math.min(...torIx(o))<=Math.max(...ix)},{k:"len",l:"длина >20 мм",p:1,d:a.k=="tr"?lkG(o).some(q=>q.length>1&&q.filter(i=>les[i]).length>1):g.length>1&&ix.length>1},{k:"calc",l:"кальциноз",p:2,d:on(a.sys=="L"?"calL":"calR")});
if(o.th)it.push({k:"thr",l:"тромб",p:1,d:1});
it.push({k:"diff",l:"диффузное/мелкие",p:1,d:o.dia&&/менее/.test(o.ds)});
LS_.push({id,name:`${a.n} ${ix.map(i=>SG[i]).join("–")}`,segs,w,oc,base:w*(oc?5:2),it});first=0})});
const sig=JSON.stringify(LS_.map(l=>[l.id,l.w,l.oc,l.it.map(x=>[x.k,x.p,!!x.d,!!x.r])]));
const SCS=[];let tot=0;LS_.forEach(l=>{const st=SYNS[l.id]||{};let sc=l.base;l.it.forEach(x=>{const v=st[x.k];if(x.n)sc+=num(v)||0;else if(x.t)sc+=+(v||0);else if(v??x.d)sc+=x.p});tot+=sc;SCS.push([l.id,sc])});
const rk=tot<23?"низкий":tot<33?"промежуточный":"высокий";
const draw=()=>{if(SYNSIG==="anomaly-unavailable"){$("#synauto").disabled=false;$(".syn-map",$("#synp")).hidden=false}if(sig!=SYNSIG){SYNSIG=sig;$("#synl").innerHTML=LS_.length?LS_.map(l=>{const st=SYNS[l.id]||{};return`<div class="sl" data-id="${l.id}" data-segs="${l.segs.join(",")}"><b>${l.name}</b> <span class="l">сегм. ${l.segs.join(", ")}: ${fmtN(l.w)} × ${l.oc?5:2} = ${fmtN(l.base)}</span><span class="slt"></span><br>${l.it.map(x=>{const v=st[x.k];if(x.n)return`<label class="c" title="${SYH[x.k]||""}">${x.l} <input class="nv" data-sid="${l.id}" data-sk="${x.k}" value="${v??""}" inputmode="numeric" style="margin-left:4px"></label>`;if(x.t)return`<label class="c" title="${SYH[x.k]||""}">${x.l} <select data-sid="${l.id}" data-sk="${x.k}" tabindex="-1" style="margin-left:4px">${[0,3,4,5,6].map(n=>`<option value="${n}"${String(v??0)==n?" selected":""}>${n?(n-2)+" (+"+n+")":"нет"}`).join("")}</select></label>`;return`<label class="c${x.r?" syr":""}" title="${x.r?"В карточке артерии отмечена извитость — проверьте, есть ли изгиб 90° и более или три изгиба 45–90° проксимальнее поражения. ":""}${SYH[x.k]||""}"><input type="checkbox" data-sid="${l.id}" data-sk="${x.k}" tabindex="-1"${(v??x.d)?" checked":""}>${x.l} +${x.p}${x.r?'<i class="syq">?</i>':""}</label>`}).join("")}</div>`}).join("")+`<div class="sl"><b>Итого</b><span class="slt" id="syt"></span></div>`:`<div class="l">Поражений ≥50% не отмечено – SYNTAX Score 0.</div>`}
SCS.forEach(([id,sc])=>{const e=$(`.sl[data-id="${id}"] .slt`);if(e)e.textContent="= "+fmtN(sc)});if($("#syt"))$("#syt").textContent=`${fmtN(tot)} (${rk})`;$("#sysum").textContent=`– ${fmtN(tot)} (${rk})`;
$$("#synp .sg_").forEach(p=>{p.setAttribute("class","sg_ "+(SV[p.dataset.s]||""))});
const sy=$("#syn");if(!sy.dataset.t&&document.activeElement!==sy)sy.value=fmtN(tot)};
/* этап 3: отрисовка панели SYNTAX — после сборки текста (FX); возвращается итог для текста */
if(FX)FX.push(draw);else draw();return fmtN(tot)}
const FSIG=(kind,v)=>{const x=num(frv(v));return isNaN(x)?null:kind=="ФРК"?x<=.8:x<=.89};
