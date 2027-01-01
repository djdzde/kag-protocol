let TAB="in";const TY={in:0,out:0};
function setTab(m){if(m==TAB)return;TY[TAB]=window.scrollY||0;TAB=m;document.body.classList.toggle("mOut",m=="out");$$("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.tab==m));fit();try{window.scrollTo(0,TY[m])}catch(_){ERR(_)}}
const HIST=[];let UNDOING=0,MISS=[],CASE_REV=0;
const flds=()=>$$("main input:not(.nofl),main select:not(.nofl),main textarea:not(.nofl)");
function snap(){if(UNDOING||$(".bifb[data-bf-create-draft]"))return;const manualAnomaly=$$(".out textarea[data-anomaly-manual][data-d]").map(e=>[e.id,e.dataset.anomalyManualBaseline??null]),manualRpoRefs=$$(".out textarea[data-rpo-manual-dependent][data-d],.out textarea[data-rpo-manual-observation][data-d],.out textarea[data-rpo-manual-negative][data-d]").map(e=>[e.id,e.dataset.rpoManualDependent||"",e.dataset.rpoManualObservation||"",e.dataset.rpoManualNegative||""]),own=OwnText.snapshot(),anatomy=KAGAnatomy.snapshot(),catheterized=KAGAnatomy.catheterized(),vals=flds().map(e=>e.type=="checkbox"?e.checked:kissSourceValue(e)),sig=JSON.stringify(own)+JSON.stringify(vals)+JSON.stringify($$(".ent:not(.bap)").map(e=>[e.dataset.seq,$(".ov",e)?.dataset.overlapNeighbors??null,...[".eb",".eq"].map(q=>!!($(q,e)?.dataset.u||$(q,e)?.hasAttribute("data-pressure-manual")))]))+JSON.stringify($$(".bifb").map(b=>{const e=$(".kk",b);return [!!e.dataset.m,!!e.dataset.autoPhys,b.dataset.cellBalloon||"",b.dataset.kissAuto||""]}))+JSON.stringify($$(".srow .dxc").map(c=>[c.dataset.ent,c.dataset.dxLocation||"",!!c.dataset.dxInvalid]))+($(".draft14")?.dataset.model||"")+"|"+$$("main .hid").length+"|"+$$("main .ent,main .bifb").length+(anatomy.length?"|anatomy:"+JSON.stringify([anatomy,catheterized]):"")+(manualAnomaly.length?"|anomaly-manual:"+JSON.stringify(manualAnomaly):"")+(manualRpoRefs.length?"|rpo-manual-refs:"+JSON.stringify(manualRpoRefs):"")+bifPostHistory()+PostOcclusion.historySignature(),top=HIST[HIST.length-1];
if(!(top&&top.sig===sig)){{const html=window.OwnTextUI?.snapshotHTML()??$("main").innerHTML,h0=HIST.find(x=>x.html===html);CASE_REV++;HIST.push({sig,vals,html:h0?h0.html:html,seq:SEQ,syns:JSON.stringify(SYNS),ssig:SYNSIG,own,...(anatomy.length?{anatomy,catheterized}:{})})}if(HIST.length>40)HIST.shift()}$("#undo").disabled=HIST.length<2}
function undo(){window.BFCHX?.();Disclosure.settle();window.BFQUICKCLOSE?.();bfCancelScroll();if(HIST.length<2)return;KAG_ACCESS_EDITOR.hidePopover();KAG_ANOMALY_UI.hide();$("#evpop.ivpop")?.remove();CASE_REV++;HIST.pop();const h=HIST[HIST.length-1],y=window.scrollY||0,oy=$(".out").scrollTop;UNDOING=1;
try{$("main").innerHTML=h.html;flds().forEach((e,i)=>{if(e.type=="checkbox")e.checked=!!h.vals[i];else e.value=h.vals[i]});
SEQ=h.seq;OwnText.restore(h.own);KAGAnatomy.restore(h.anatomy,h.catheterized);for(const k in SYNS)delete SYNS[k];Object.assign(SYNS,JSON.parse(h.syns));SYNSIG=h.ssig;relist();upd(1)}finally{UNDOING=0}if(window.CNTPAINT)CNTPAINT();
$("#undo").disabled=HIST.length<2;try{window.scrollTo(0,y);$(".out").scrollTop=oy}catch(_){ERR(_)}}
window.MVAL=kd=>{const f=kd=="ФРК";return $$("#arts .row").some(r=>!r.classList.contains("hid")&&!r.hidden&&$(f?".fr":".mr",r)&&$(f?".fr":".mr",r).checked&&(physReadings(r)?.some(x=>x.kind===kd)??($(f?".fv":".mv",r).value.trim()!=="")))||(on("stent")&&$$(".srow:not(.hid) .bifb .bfv").some(i=>i.value.trim()!==""&&(on("frk")?"ФРК":"МРК")==kd&&!(i.closest(".bfrc")||{}).hidden))||(on("stent")&&$$(".srow:not(.hid) .ent .fcc").some(c=>$(".fck",c).value==kd&&$(".fcv",c).value.trim()!==""))};
function reqMark(){$$(".req").forEach(e=>e.classList.remove("req"));const bad=[],m=(e,c)=>{if(e&&c&&!bad.includes(e)){e.classList.add("req");bad.push(e)}},em=e=>!!e&&e.value.trim()==="";
if(on("stent"))$$(".ent.recan .rc-sub").forEach(f=>{const e=f.closest(".ent");m(f,!recanSites(e.closest(".srow").dataset.k).includes(Number($(".rc-seg",e).value)))});
if(on("stent"))$$(".srow:not(.hid) .ent.bap.kiss .kiss-grid input").forEach(e=>m(e,em(e)));
$$(".row").forEach(r=>{if(r.classList.contains("hid")||r.hidden)return;const c=q=>$(q,r),k=q=>!!(c(q)&&c(q).checked);
m(c(".rv"),k(".stn")&&k(".rs")&&em(c(".rv")));
if(!r.classList.contains("grow"))for(const d of arteryDrafts(R(r),r,r.dataset.k)){if(d.field!==".fv"&&d.field!==".mv")m(c(d.field),true)}
const readings=physReadings(r);
for(const [kind,toggle,check,cls] of PHYS){
 if(!on(toggle)||!k("."+check))continue;
 const input=c("."+cls),group=input?.closest(".phys-values"),pb=group&&$(".phys-pb",group)?.checked;
 m(pb?$(".phys-pb-set[data-pbi=\"2\"] .phys-pbv",group):input,(!pb&&em(input)||pb)&&!readings?.some(x=>x.kind===kind));
 $$(`.${check}d .phys-slot input[data-physeg=""]`,r).forEach(field=>m(field,!em(field)));
}
const od=c(".occd");if(od&&od.classList.contains("need"))bad.push($(".oc",od))});
[["frk","ФРК"],["mrk","МРК"]].forEach(([id,kd])=>{const x=$("#"+id);if(x&&on(id)&&!MVAL(kd))m(x.closest("label")||x,true)});
if(on("stent")){$$(".srow:not(.hid) .ent:not(.bap):not(.inbif) .pre2on:checked").forEach(c=>{const g=c.closest(".g-pre");for(const key of [".eb",".eb2",".eq",".eq2"]){const input=$(key,g);m(input,em(input))}});
if(on("stent"))for(const flag of $$(".srow:not(.hid) .bpre2on:checked")){
 const g=flag.closest(".bpre"),diam=$(".bpb2",g),pressure=$(".bpq2",g);
 m(diam,!bfPre2Size(diam.value));m(pressure,!bfPre2Pressure(pressure.value));
 const first=$(".bpb",g),p=$(".bpq",g);m(first,em(first));m(p,em(p));
}
$$(".srow:not(.hid) .ent:not(.bap)").forEach(e=>m($(".ez",e),$(".ez",e).value.replace(/\D/g,"").length<3||quickDraftMember(e)));
$$(".srow:not(.hid) .bifb").forEach(b=>savedKissIssues(b).targets.forEach(e=>m(e,true)));
$$(".srow:not(.hid) .bifb").forEach(b=>{const bmv=$(".bm",b).value,mtv=TRM(bmv)?TRK(bmv):bmv,bsv=$(".bs2",b).value,tech=$(".bt",b).value,mem=$$(".srow:not(.hid) .ent").filter(e=>$(".ebf",e).checked&&bfOfE(e)===b);
const tg=e=>{const special=bfSideGeometry(b,e,e.dataset.bfPickRole);if(special)return bfSideClin(b,e)?special.side:"";const k=e.closest(".srow").dataset.k;return TRM(bmv)&&k==TB(bmv)?(k=="tr"?$(".trs",e).value:$(".etx",e).checked?$(".exb",e).value:k):k=="tr"?"tr":k},pv_=!!($(".bprv",b)&&$(".bprv",b).checked&&!$(".bpv",b).hidden),nm0=mem.filter(e=>tg(e)==mtv).length,nm=nm0+(pv_?1:0),ns=mem.filter(e=>tg(e)==bsv).length,oth=mem.length-nm0-ns,ml=mem.length+(pv_?1:0);{const wm=$(".wm",b),ws=$(".ws",b);if(!b.dataset.bfPick){if(wm)bfLegacyRoleControls(b,"main",wm,nm===0);if(ws)bfLegacyRoleControls(b,"side",ws,tech!=="prov"&&ns===0)}}
const bad2=tech=="prov"?(ns>0||oth>0||nm>1):(ml>2||oth>0||nm>1||ns>1),one=tech!="prov"&&ml==1&&!bad2;
if(bad2){m(b,true);mem.forEach(e=>m(e,true));b.title="Стенты бифуркации не соответствуют выбранной технике: нужен один стент в основной и один в боковой ветви"}else if(one||!mem.length){m(b,true);b.title=mem.length?"Для этой техники нужен второй стент бифуркации"+($(".bpv",b).hidden?"":" (или отметьте «ранее уст. стент», если основная ветвь стентирована ранее)"):"В бифуркацию не включён ни один стент"}else b.title="";if(quickProvisionalRouteInvalid(b)){m(b,true);b.title=QUICK_ROUTE_NOTICE}});
m($("#cat2"),on("c2on")&&em($("#cat2")))}
m($("#dom"),vis("zmo")&&$("#dom").value=="п");
$$("#dtray .dxc").forEach(x=>{x.classList.add("req");bad.push(x)});MISS=bad;const b=$("#miss");b.hidden=!bad.length;b.textContent="не заполнено: "+bad.length;warnMark()}

const copiedTexts=new Map();
const copyRequests=new Map();
const copyWarnings={
 o3:"Протокол коронарографии изменён. Заключение КАГ скопировано со старыми данными. Проверьте тексты",
 o5:"Протокол операции изменён. Эпикриз скопирован со старыми данными. Проверьте тексты"
};
// Only a confirmed complete field export updates the stale-copy baseline.
// This is shared by the Copy button and the native full-field copy event.
function confirmOutputCopy(id,field,text,generated){
 if(!Object.hasOwn(copyWarnings,id))return;
 const last=copiedTexts.get(id);
 const unreconciled=last&&field.dataset.d&&text===last.text&&text!==generated&&generated!==last.generated;
 if(!unreconciled)copiedTexts.set(id,{text,generated,stale:last?.stale});
 warnMark();
}
function blinkWarnings(button){
 button.classList.remove("wblink");
 void button.offsetWidth;
 button.classList.add("wblink");
}

function warningThirds(stent){
 const thirds=stent.ix;
 if(stent.tr1&&stent.k==="tr")return [0,1,2];
 if($(".eo2",stent.el)?.checked&&thirds.length)return [0,1,2].filter(i=>i<=Math.max(...thirds));
 return thirds;
}

function treatsOldStentEdge(stent,artery){
 if(!artery.sop||stent.bf||stent.tr1||stent.xt)return false;
 const old=artery.ss.flatMap((selected,i)=>selected?[i]:[]);
 if(!old.length)return false;
 const distal=artery.sop==="d",edge=distal?old.at(-1):old[0];
 const thirds=warningThirds(stent),outward=i=>distal?i>edge:i<edge;
 return artery.v[edge]>0&&thirds.includes(edge)&&thirds.some(outward)&&thirds.every(i=>i===edge||outward(i));
}

/* мягкие предупреждения: не мешают, только подсказывают */
var WARN=[];function warnMark(){const w=[],add=(e,t)=>w.push({e,t:RNGF(t)}),nmOf=r=>{const a=ag(r.dataset.k);return a?BNm(r.dataset.k):r.dataset.k},tok=(tx,n)=>new RegExp("(^|[^А-ЯЁа-яё0-9-])"+n.replace(/[-]/g,"\\-")+"(?![А-ЯЁа-яё0-9-])").test(tx),
o1=($("#o1").value.split("КОРОНАРОГРАФИЯ.")[1]||""),o2=on("stent")?(window.ST2T!=null&&!$("#o2").dataset.d?ST2T:$("#o2").value):"",o5=$("#o5").value,o5r=(o5.match(/ангиографии \((.*?)\), коллегиально/)||[])[1]||"";
if(on("stent")){const issues=ClinicalExport.rpoIssues(),retained=ClinicalExport.retainedObservationIssue("o2");
 for(const issue of issues.length?issues:retained?[retained]:[])w.push({rpo:issue,t:issue.message});}
for(const e of unresolvedRcaCards())add($(".etx",e),RCA_TRANSITION_NOTICE);
if(KAGAnatomy.hasRecords()){
 const r=row("tr"),old=$(".str",r);
 if($(".stn",r).checked&&old.checked&&!anatomyTransitionCompatible("tr",anatomyOldTransitionTarget("tr",$(".strb",r).value)))add($(".strb",r),ANATOMY_ROUTE_NOTICE);
 for(const k of ["tr","pka"]){const f=$(".bif",row(k));if(f.checked&&!anatomyDiagnosticForkCompatible(k))add(f,ANATOMY_FORK_NOTICE)}
 for(const e of $$(".srow[data-k=tr] .ent")){const f=$(".tr1",e);if(f?.checked&&!anatomyTransitionCompatible("tr",$(".trs",e).value))add(f,ANATOMY_ROUTE_NOTICE)}
 for(const b of $$(".bifb"))if(!anatomyForkCompatible(b.dataset.src,$(".bm",b).value,$(".bs2",b).value))add($(".bf-edit",b),ANATOMY_FORK_NOTICE);
 if(window.anomalyRouteIssue===ANATOMY_OCCLUSION_NOTICE)add($(".occ",row("pka")),ANATOMY_OCCLUSION_NOTICE);
}
$$("#arts .row:not(.grow)").forEach(r=>{if(r.classList.contains("hid")||r.hidden)return;const o=R(r);if(!isOc(o)||o.col!="g"||!o.gsrc)return;const g=$(`.grow[data-k=g_${o.gsrc}]`);if(!g||g.hidden){add($(".gsrc",r),BNm(r.dataset.k)+": уточните источник коллатералей, указанный шунт отсутствует");return}if(r.dataset.k!=="tr"&&graftPerfusionRelation(o.gsrc,r.dataset.k)==="unknown")add($(".gsrc",r),BNm(r.dataset.k)+": уточните бассейн источника коллатералей");const q=R(g);if(q.occ&&(q.oc.some(Boolean)||q.oost||q.ocs))add($(".gsrc",r),`${BNm(r.dataset.k)}: постокклюзионные отделы контрастируются из ${gtype(o.gsrc)} к ${BNm(o.gsrc)}, а этот шунт окклюзирован — проверьте источник коллатералей`)});
if(on("stent"))(window.EVL||[]).filter(x=>x.t=="pf"&&x.keep).forEach(x=>{const el=$(`#stline .mb.ev[data-seq="v-${x.id}"]`);if(el)add(el,`Перфорация ${BNm(x.k)}: на ангиограмме сохраняется экстравазация контраста`)});
if(on("stent"))(window.EVL||[]).filter(x=>x.t=="nr"&&x.fin!=null&&x.fin<3).forEach(x=>{const el=$(`#stline .mb.ev[data-seq="v-${x.id}"]`);if(el){const revised=(window.EVL||[]).some(e=>e.gpPlan?.target===x.k),flow=["0","I","II"][x.fin],name=x.nk=="sf"?"Slow-flow":"No-reflow";
add(el,revised?`${name} ${BNm(x.k)}: кровоток после этого этапа TIMI ${flow}`:`${name} ${BNm(x.k)}: итоговый кровоток TIMI ${flow} — так и будет в протоколе («На контрольной ангиограмме … TIMI ${flow}»)`)}});
if(on("stent"))(window.EVL||[]).filter(x=>x.gpPlan?.grade!=null&&(!x.gpPlan.target||x.gpPlan.pending)).forEach(x=>{const el=$(`#stline .mb.ev[data-seq="v-${x.id}"]`);if(el)add(el,GP_TIMI_NOTICE)});
if(on("stent")){const C=[];if($$(".srow:not(.hid) .dxc").length)C.push("диссекция");if($("#evts .evt[data-t=pf]"))C.push("перфорация");if($("#evts .evt[data-t=nr]"))C.push("no-reflow / slow-flow");if($("#evts .evt[data-t=ca]"))C.push("остановка кровообращения");const dp=$("#dep");if(C.length&&dp&&!/ОРИТ/i.test(dp.value||""))add(dp,`Осложнения (${C.join(", ")}), а перевод — в «${(dp.value||"отделение").trim()}»: проверьте, не в ОРИТ ли`)}
if(on("stent")){
 const valid=pciAccessPlan().exchanges;
 for(const x of window.EVL||[]){
  if(unresolvedAccessOstium(x.d))add($(`#stline .mb.ev[data-seq="v-${x.id}"]`),accessOstiumNotice(x.d));
  if(x.t==="ac"&&x.g("adx")==="r"&&!valid.has(x.d.dataset.seq)){
   add($(`#stline .mb.ev[data-seq="v-${x.id}"]`),"Замена интродьюсера: выберите доступ, установленный до замены, или удалите событие");
  }
 }
}
(window.EVL||[]).filter(x=>x.t=="ac"&&x.g&&x.g("adx")!=="r"&&x.g("adm")=="b").forEach(x=>{if($$("#arts .row").some(r=>!r.hidden&&!r.classList.contains("hid")&&R(r).occ))return;const el=$(`#stline .mb.ev[data-seq="v-${x.id}"]`);if(el)add(el,"Доп. доступ: выбрано билатеральное контрастирование, но окклюзия не отмечена — проверьте цель («поддержка»?) или отметьте окклюзию")});
if(on("stent")&&(on("ivus")||on("oct")))(window.IVL||[]).filter(x=>x.ph=="post").forEach(x=>{const r=IVEXP(x.k),el=$(`#stline .ivch[data-ivk="${x.k}"][data-ivph="post"]`);if(r.ok!==false||!el)return;const m=IVOC()?"ОКТ":"ВСУЗИ";add(el,`${m} ${BNm(x.k)} после стентирования: ${!isNaN(r.ex)&&r.ex<80?"экспансия стента "+Math.round(r.ex)+"% (< 80%)":""}${!isNaN(r.ex)&&r.ex<80&&r.msa<r.thr?", ":""}${r.msa<r.thr?"MSA "+IVN(r.msa)+" мм² (< "+String(r.thr).replace(".",",")+" мм²)":""} — в тексте «раскрытие» без «достаточное», но фраза «Позиционирование и раскрытие стента адекватное» остаётся — проверьте постдилатацию и заключение`)});
if(on("stent"))$$(".srow:not(.hid) .bifb").forEach(b=>{const t=$(".bt",b).value;if(!t||t=="prov")return;const sk=$(".bs2",b).value,sr=sk&&row(sk);if(!sr)return;const q=R(sr);if(!(q.v.some(x=>x!=null&&x>0)||q.occ||(q.th&&q.tv.some(x=>x!=null))))add($(".bt",b),`Бифуркация: ${BTL[t]||t} — два стента, а в боковой ветви ${BNm(sk)} стеноз не отмечен — заполните строку ${BNm(sk)} или выберите провизорную технику`)});
$$("#arts .row:not(.grow)").forEach(r=>{if(r.classList.contains("hid")||r.hidden)return;const w=$(".sopw",r);if(w&&!w.hidden&&!$(".sop1",r).checked&&!$(".sop2",r).checked){const no_=$(".sop1",r).closest("label").hidden&&$(".sop2",r).closest("label").hidden;add(no_?$(".rs",r):$(".sop1",r),no_?`${BNm(r.dataset.k)}: стеноз внутри ранее установленного стента (не у его начала и не за концом) — если это сужение в стенте, отметьте «рестеноз»; иначе проверьте трети стента и стеноза`:`${BNm(r.dataset.k)}: стеноз и ранее установленный стент в одной трети — укажите в строке «Стент»: стеноз перед стентом или за ним (если сужение в самом стенте — отметьте «рестеноз»)`)}});
$$("#arts .row:not(.grow)").forEach(r=>{if(r.classList.contains("hid")||r.hidden)return;const k=r.dataset.k,bf=$(".bif",r),md=$(".md",r),mi=$(".bifd input.m",r);if(!(bf&&bf.checked&&md&&md.checked&&mi))return;const o=R(r),dg=medinaDigits(o),n=BNm(k);if(!dg){add(mi,`${n}: Medina — введите три цифры 0 или 1 (например 110)`);return}
 // Distinguish an empty field from an explicitly entered mild stenosis.
 const severity=(vals,oc)=>oc?100:vals.some(v=>v!=null&&v>0)?Math.max(...vals.filter(v=>v!=null)) : null;
 const main=severity(o.v,isOc(o)),ost=x=>{const q=row(x);if(!q||q.hidden||q.classList.contains("hid"))return undefined;const z=R(q);return severity(z.ost?[z.v[0]]:[],z.occ&&z.oost)};
 const prefix=`${n}: Medina ${dg.split("").join(",")} — `;
 const check=(v,bit,label,zero=true)=>{if(v===undefined)return;if(bit==="1"){if(v==null)add(mi,prefix+label+": стеноз не указан");else if(v<50)add(mi,prefix+label+": указан стеноз <50%, а в Medina 1")}else if(zero&&v!=null&&v>=50)add(mi,prefix+label+": указан стеноз ≥50%, а в Medina 0")};
 if(k==="tr"){
  check(main,dg[0],"ствол ЛКА");check(ost("pm"),dg[1],"устье "+AN("pm"));check(ost("ov"),dg[2],"устье "+AN("ov"));
 }else if(k==="pka"){
  check(main,dg[0],"ПКА");
  // The form does not identify which daughter is the distal main vessel.
  // Count documented significant ostial lesions, without inventing their roles.
  const {need,count}=medinaRcaOstia(o);
  if(need&&count<need)add(mi,prefix+"уточните стенозы устьев "+AN("zbv")+"/"+AN("zmzhv"));
  else if(!need&&count)add(mi,prefix+"в устье ветви указан стеноз ≥50%, а в Medina 0");
  else if(need===1&&count>need)add(mi,prefix+"стенозы ≥50% указаны в обоих устьях, а в Medina — только в одном");
 }else{
  // P and D here are relative to the bifurcation, not arterial thirds.
  // Do not infer which third is missing or contradict a separate stenosis.
  const needsMain=dg[0]==="1"||dg[1]==="1";
  if(needsMain)check(main,"1","основная ветвь",false);
  else if((k==="pm"||k==="ov")&&medinaLinkedMainSeverity(o)>=50)add(mi,n+": Проверьте соответствие Medina "+dg.split("").join(",")+" и стеноза основной артерии ≥50% в области бифуркации");
  const keys=(k==="pm"||k==="ov")?SBK[k].filter((x,i)=>o.sb[i]||(!o.sb.some(Boolean)&&!i)):(SIDE[k]||[]);
  const values=keys.map(ost).filter(v=>v!==undefined);
  if(values.length){const v=values.some(x=>x!=null)?Math.max(...values.filter(x=>x!=null)):null;check(v,dg[2],"устье "+j(keys.map(x=>AN(x))))}
 }
});
$$("#arts .row:not(.grow)").forEach(r=>{if(r.classList.contains("hid")||r.hidden)return;const k=r.dataset.k,cb=$(".cabg",r),col=$(".col",r),gs=$(".gsrc",r);if(cb&&cb.checked&&$(".occ",r).checked&&col&&col.value=="g"&&gs&&gs.value&&gs.value!==k&&["same","unknown"].includes(graftPerfusionRelation(gs.value,k))){const g=row(gs.value);add(cb,`${BNm(k)}: добавлен ${gRightTarget()?graftAbbr(k):gtype(k)} к ${BNm(k)}, а отмечено, что ${BNm(k)} контрастируется из ${gRightTarget()?graftAbbr(gs.value):gtype(gs.value)} к ${g?BNm(gs.value):gs.value} — уберите лишний шунт или выберите «из шунта к ${BNm(k)}»`)}});
if(on("stent")){$$(".srow:not(.hid) .bent").forEach(e=>{const n=$("b",e.closest(".srow")).textContent;if(!$(".ez",e).value.trim())add($(".ez",e),`${n}: поломанный стент — укажите размер`);if($(".repeat-on",e)?.checked){if(!PRESSURES.normDia($(".rdb",e).value))add($(".rdb",e),`${n}: повторная дилатация — укажите диаметр БК`);if(!PRESSURES.normalize($(".rdp",e).value))add($(".rdp",e),`${n}: повторная дилатация — укажите давление`);}if(!$$(".srow:not(.hid) .ent",e.closest(".srow")).length)add($(".ez",e),`${n}: стент поломан, а другой стент в эту артерию не добавлен — нажмите «+» под нужной третью`)});
$$(".srow:not(.hid) .ent .fcc").forEach(c=>{if(!$(".fcv",c).value.trim())add($(".fcv",c),`${$("b",c.closest(".srow")).textContent}: контроль ${$(".fck",c).value} после стентирования — впишите значение`)})}
$$(".row.hid").forEach(r=>{const vs=$$(".v",r).map(i=>num(i.value)).filter(x=>!isNaN(x)),ck=q=>!!$(q,r)&&$(q,r).checked,hs_=on("stent")&&!!$(`.srow[data-k=${r.dataset.k}] .ent`);if(vs.some(x=>x>0)||ck(".occ")||ck(".stn")||(hs_&&!r.classList.contains("ozn"))){const a_=ag(r.dataset.k),trO=a_&&a_.sys=="L"&&$(".occ",row("tr")).checked,pr=KAGAnatomy.hasRecords()?row(anomalyOcclusionRelation(KAGAnatomy.live(),r.dataset.k).blocked[0]):["zbv","zbv2","zbv3","zmzhv"].includes(r.dataset.k)&&$(".occ",row("pka")).checked?row("pka"):trO?row("tr"):null;add(pr?$(".occ",pr):null,`${nmOf(r)}: строка скрыта${pr?pr===row("tr")?" (окклюзия ствола ЛКА)":" (окклюзия ПКА)":""}, но в ней ${hs_?"стоит стент":"остались данные"} — ${hs_?"поражение этой артерии в тексте КАГ не описано":"в текст они не попадают"}`)}});
$$(".row").forEach(r=>{if(r.classList.contains("hid")||r.hidden)return;const c=q=>$(q,r),k=q=>!!(c(q)&&c(q).checked),sh=q=>!!c(q)&&!c(q).hidden,n=nmOf(r),G=r.classList.contains("grow"),vs=$$(".v",r).map(i=>num(i.value)),mx=Math.max(0,...vs.filter(x=>!isNaN(x))),ss=$$(".ss",r).map(x=>x.checked),oc=$$(".oc",r).map(x=>x.checked);
if(G&&k(".gstr")&&(k(".occ")||SQ(r.dataset.k.slice(2))?.L.some(x=>x.oc)))add(c(".gstr"),n+": нитевидное сужение и окклюзия шунта отмечены одновременно, уточните состояние");
if(G&&k(".gdm")){const p=c(".gmp"),v=p.value.trim();if(v&&(!/^\d{1,3}$/.test(v)||+v<1||+v>=100))add(p,n+": укажите сужение шунта от 1 до 99%; при полной окклюзии используйте отдельную отметку");
}
for(const [kind,toggle,check,cls] of PHYS){
 if(!on(toggle)||!k("."+check))continue;
 const primary=c("."+cls),group=primary?.closest(".phys-values"),pb=group&&$(".phys-pb",group);
 const fields=pb?.checked?$$('.phys-pbv',group):primary?.dataset.physeg!=null?$$('.phys-slot input',group):[primary];
 for(const field of fields){if(field&&physNumber(field.value)>1)add(field,`${n}: ${kind} ${frv(field.value)} > 1,00 — проверьте измерение`)}
 if(!pb||pb.closest("label").hidden)continue;
 const readings=(R(r).phys||[]).filter(x=>x.kind===kind);
 if(pb.checked){if(physPullbackInversion(readings))add(pb,n+". "+kind+": проверьте последовательность значений при протяжке");continue}
 if(physPullbackPrompt(readings)&&pb.dataset.rejected!==physPullbackSignature(readings)){
  add(pb,n+": некорректная последовательность значений "+kind+". Включить опцию протяжки?");
  w.at(-1).btn=[["Да","pby",r.dataset.k,cls],["Нет","pbn",r.dataset.k,cls]];
 }
}
if(!G)for(const d of arteryDrafts(R(r),r,r.dataset.k)){if(d.field!==".fv"&&d.field!==".mv")add(c(d.field),n+": "+d.text)}
if(!G)for(const item of fistulaRecords(r)){if(item.feeder&&item.extra&&!item.feederSource)add($("[data-fistula-add]",r),n+": уточните, какая питающая артерия расширена");if(item.drainage==="other"&&!String(item.other||"").trim())add($("[data-fistula-add]",r),n+": укажите место дренирования фистулы")}
if(k(".occ")&&k(".stn")&&((sh(".ocxw")&&!k(".ocx")&&!on("oks"))||(sh(".ocsw")&&!k(".ocs")&&on("oks"))))add(c(on("oks")?".ocs":".ocx"),`${n}: окклюзия и ранее установленный стент в одной трети, но не отмечено «в стенте» — в тексте получится и стент${k(".rs")?" с рестенозом":" без рестеноза"}, и окклюзия`);
if(k(".stn")&&!k(".rs")&&!c(".sopw")&&vs.some((x,i)=>!isNaN(x)&&ss[i]))add(c(".rs"),`${n}: в одной трети стеноз и ранее установленный стент «без признаков рестеноза». Если сужение в стенте, отметьте «рестеноз»`);
if(k(".stn")&&k(".rs")&&k(".ths")&&on("oks"))add(c(".rs"),`${n}: отмечены и рестеноз, и тромбоз стента — в тексте будет только тромбоз`);
if(k(".occ")&&c(".ot")&&c(".ot").value=="a"&&!on("oks"))add(c(".ot"),`${n}: выбрана острая окклюзия, но ОКС выключен — в тексте окклюзия описана как хроническая. Включите ОКС или выберите «хроническая»`);
if(!G&&k(".occ")&&on("oks")&&c(".ot")&&c(".ot").value=="a"&&c(".post")&&c(".post").value=="s")add(c(".post"),`${n}: ОКС, острая окклюзия, но постокклюзионные отделы контрастируются удовлетворительно — в протоколе КАГ окклюзия описана без слова «острая», см. текст протокола`);
if(k(".occ")&&on("oks")&&c(".ot")&&c(".ot").value=="c"&&k(".thr"))add(c(".ot"),`${n}: ОКС и признаки тромбоза, а окклюзия отмечена как хроническая — проверьте тип окклюзии`);
{const i0=vs.findIndex(x=>x===0);if(i0>=0)add($$(".v",r)[i0],`${n}: стеноз 0%${G?"":" в "+"ПСД"[i0]} — опечатка?${i0>0&&vs[i0-1]===10?" Похоже, вводили 100% (поле принимает 2 цифры). Для окклюзии отметьте «окклюзия»":""}`)}{const i1=vs.findIndex((x,i)=>!isNaN(x)&&x>=100&&!(k(".occ")&&oc[i]));if(i1>=0)add($$(".v",r)[i1],`${n}: стеноз ${vs[i1]}%${G?"":" в "+"ПСД"[i1]} — это окклюзия? Отметьте «окклюзия» (сейчас в тексте «стенозирован… до ${vs[i1]}%»)`)}
if(k(".nrm")&&(mx>0||k(".occ")||k(".stn")))add(c(".nrm"),`${n}: отмечено «норма», но есть данные о поражении`);
if(!G&&r.dataset.k!="tr"&&!$("#o1").dataset.d&&(mx>0||k(".occ")||k(".stn"))&&o1&&!tok(o1,n)&&!(new RegExp("^("+[AN("dv"),AN("vtk"),AN("zbv")].join("|")+")-1$").test(n)&&o1.includes("("+n.split("-")[0]+")-1:")))add($(".v",r),`${n}: введённые данные не попадают в протокол КАГ (ветвь не описывается — например, из-за окклюзии проксимальнее)`);
if(!G&&r.dataset.k!="tr"&&!$("#o5").dataset.d&&!$("#o2").dataset.d&&!(window.FFRL||[]).some(x=>x.k==r.dataset.k&&!x.st)&&mx>0&&o2&&o5r&&tok(o2,n)&&!tok(o5r,n)&&!(()=>{const L=sl().filter(e=>e.k==r.dataset.k);return L.length&&window.dxOf&&L.every(e=>dxOf(e.el))})())add($(".v",r),`${n}: стеноз до ${mx}% упоминается в протоколе стентирования, но не указан в эпикризе`)});
if(on("stent"))try{const L3=a=>a.map(i=>"ПСД"[i]).join(", "),CS=[];sl().forEach(e=>{if(e.k.startsWith("g_")||dxOf(e.el))return;const r=row(e.k);if(!r||r.classList.contains("hid"))return;const les=LES(R(r)),ix=warningThirds(e);if(les.length&&ix.length)CS.push({e,les,ix,ok:ix.some(i=>les.includes(i))})});{let ch=1;while(ch){ch=0;CS.forEach(c=>{if(c.ok||!c.e.ov)return;if(CS.some(d=>d!==c&&d.ok&&d.e.k==c.e.k&&d.ix.some(i=>c.ix.some(j=>Math.abs(i-j)<=1)))){c.ok=1;ch=1}})}}CS.forEach(c=>{if(!c.ok)add($(".es",c.e.el)||null,`${BNm(c.e.k)}: новый стент (${L3(c.ix)}) не перекрывает поражение (${L3(c.les)}) — проверьте трети в карточке стента: предилатация в тексте описывается по месту стента`)})}catch(_){ERR(_)}
if(!LS._sc&&!$("#cl").dataset.t&&/коллегиально/.test(o5)){const dy=isDay();w.push({e:$("#cl"),t:`Консилиум в эпикризе подставляется по времени суток (${cnDESC()}; настраивается кнопкой ✎ у заголовка) и по ОКС. Сейчас ${dy?"дневная смена":"дежурная смена"}: ${$$(".cl1").filter(x=>x.checked).map(x=>x.parentNode.textContent.trim()).join(", ")||"—"}. Отметки можно изменить вручную. Эта подсказка показывается один раз`,once:"_sc"})}
{const dp=($("#dep").value||"").trim();if(on("stent")&&on("oks")&&dp&&dp!==depO()&&!/ОРИТ|реаним|БИТ|интенсив/i.test(dp))add($("#dep"),`ОКС, а пациент переводится в «${dp}» — обычно после ОКС перевод в ${depO()}. Проверьте отделение`)}
{const dp=($("#dep").value||"").trim(),ph=(o2.match(/Для динамического наблюдения и лечения[^.]*/)||[])[0];if(ph&&!on("oks"))add($("#dep"),`Плановый пациент переводится в ${dp} — в протокол стентирования добавлена фраза «${ph}»`)}
{const gn=gpN(),accesses=kagExtraAccesses().length?ACL():kagAccesses().slice(0,1);if(gn){const G=gn[0].toUpperCase()+gn.slice(1);if(accesses.some(z=>z.a[2]==="f"&&!z.as)&&$("#sut").value!="n")w.push({e:$("#sut"),t:`Интродьюсер подшит — ${G}!`,sut:1});if(accesses.some(z=>z.a[2]==="b")){const v=$("#sut").value;if(!v)w.push({e:$("#sut"),t:`Плечевой доступ и ${G}: интродьюсер подшит или удалён? Сейчас в тексте — удалён`,sut:1});else if(v=="y")w.push({e:$("#sut"),t:`Интродьюсер подшит — ${G}!`,sut:1})}}}
if(on("stent"))try{const E_=sl(),KID_={tr:["pm","ov"],pm:XB.pm,ov:XB.ov,pka:XB.pka};Object.keys(KID_).forEach(M=>{const msr=$(`.srow[data-k=${M}]`);if(!msr||msr.classList.contains("hid")||$(`.bifb[data-src=${M}]`,msr)||!E_.some(e=>e.k==M))return;const no=(msr.dataset.nobf||"").split(",");KID_[M].forEach(C=>{if(no.includes(C)||!anatomyTransitionCompatible(M,C)||KAGAnatomy.hasRecords()&&!anatomyCreateFork(M))return;const ce=E_.find(e=>e.k==C&&e.ost&&!bfOfE(e.el));if(!ce)return;w.push({e:$(".es",ce.el)||ce.el,t:`Стент в ${BNm(M)} и стент от устья ${BNm(C)} — это бифуркационное стентирование?`,btn:[["да","bfy",M,C],["нет","bfn",M,C]]})})})}catch(_){ERR(_)}
if(on("stent"))try{const E_=sl();["dv","dv2","dv3","vtk","vtk2","vtk3","zbvo","zmo"].forEach(C=>{const r=row(C),f=r&&$(".fst",r),sr=$(`.srow[data-k=${C}]`);if(!f||!f.checked||(f.closest(".fstw")||{}).hidden||!sr||sr.dataset.nobfp)return;const ce=E_.find(e=>e.k==C&&e.ost&&!bfOfE(e.el));if(!ce)return;const M=PAR[C];w.push({e:$(".es",ce.el)||ce.el,t:`${BNm(C)} отходит от стента ${BNm(M)}, стент от устья — оформить как бифуркацию с ранее установленным стентом (TAP)?`,btn:[["добавить","bpy",M,C],["не нужно","bpn",M,C]]})})}catch(_){ERR(_)}
if(on("stent"))$$(".srow.hid").forEach(sr=>{const k=sr.dataset.k;if(!k.startsWith("g_")||!$(".ent",sr))return;const r=row(k);if(!r||r.classList.contains("hid"))return;add($(".v",r),`${ag(k).n}: стент в шунт, но в шунте не отмечено поражение (стеноз, окклюзия, тромбоз) — стент скрыт и в протокол не попадает`)});
if(on("stent"))try{const cv={},L3=a=>a.map(i=>"ПСД"[i]).join(", ");sl().forEach(e=>{if(e.k.startsWith("g_")||dxOf(e.el))return;const ix=warningThirds(e);(cv[e.k]=cv[e.k]||{s:new Set(),el:e.el});ix.forEach(i=>cv[e.k].s.add(i));if(e.tr1&&e.tb)(cv[e.tb]=cv[e.tb]||{s:new Set(),el:e.el}).s.add(0);if(e.xt&&e.xb)(cv[e.xb]=cv[e.xb]||{s:new Set(),el:e.el}).s.add(0)});
Object.keys(cv).forEach(k=>{const r=row(k);if(!r||(r.classList.contains("hid")&&!ohid(k)))return;const o=R(r),les=LES(o),C=cv[k].s;if(!les.some(i=>C.has(i)))return;const un=[0,1,2].filter(i=>!C.has(i)&&((o.v[i]!=null&&o.v[i]>=70)||(o.occ&&o.oc[i])));if(un.length)add($(".es",cv[k].el)||null,`${BNm(k)}: стент в ${L3([...C].filter(i=>i<3).sort())}, а значимое поражение в ${un.map(i=>"ПСД"[i]+(o.occ&&o.oc[i]?" (окклюзия)":` (${o.v[i]}%)`)).join(", ")} не покрыто — проверьте трети в карточке стента или добавьте стент`)})}catch(_){ERR(_)}
{const NM={o1:"Протокол КАГ",o3:"Заключение КАГ",o6:"Название операции",o2:"Протокол стентирования",o4:"Исход операции",o5:"Эпикриз"};Object.keys(NM).forEach(id=>{const t=$("#"+id);if(t&&t.dataset.d&&GEN[id]!=null&&t.value.trim()!==String(GEN[id]).trim())add(t,`Поле «${NM[id]}» исправлено вручную и больше не обновляется — изменения в бланке туда не попадают. Нажмите «↻ собрать заново» под полем`)})}
(window.FFRW2||[]).forEach(k=>{const r=row(k);if(r)add($(".v",r),`${BNm(k)}: ${on("frk")?"ФРК":"МРК"} стоит после стента этой артерии — передвиньте таблетку перед стентом; контроль после стента — «+» → «контроль МРК / ФРК» в карточке стента`)});
(window.FFRW||[]).forEach(k=>{const r=row(k);if(r)add($(".v",r),`${BNm(k)}: стентирована, но ${on("frk")?"ФРК":"МРК"} в ней не указан, хотя измерение выполнялось до стентирования — впишите значение в строке артерии`)});
if(on("stent")&&(on("frk")||on("mrk")))$$(".bifb").forEach(b=>{if($(".bt",b).value!="prov"||$(".bfrc",b)?.hidden)return;const i=$(".bfv",b),v=i?i.value.trim():"",kd=on("frk")?"ФРК":"МРК",g=v?FSIG(kd,v):null;if(g==null)return;const kk=$(".kk",b).checked,sb=BNm($(".bs2",b).value);if(physNumber(v)>1)add(i,`Бифуркация: ${kd} ${sb} ${frv(v)} > 1,00 — проверьте измерение`);if(g&&!kk)add(i,`Бифуркация: ${kd} ${sb} ${v} – гемодинамически значимый, но «киссинг» не отмечен`);if(!g&&kk)add(i,`Бифуркация: ${kd} ${sb} ${v} – гемодинамически незначимый, но отмечен «киссинг»`)});
$$(".srow .dxc").forEach(c=>{const o=$(".dxo",c);if($(".dxn",c).checked&&((o.value=="o")!==["E","F"].includes($(".dxt",c).value)))add(o,`Диссекция: «${o.selectedOptions[0].text}», а тип по NHLBI — ${$(".dxt",c).value}. Проверьте`)});
try{const NN=k=>{const a=ag(k);return a?a.n:k},nums=x=>(String(x||"").match(/\d+(?:[.,]\d+)?/g)||[]).map(v=>+v.replace(",",".")),bd=x=>{const t=d1(x);const m=t&&t.match(/^\d+(?:,\d+)?$/);return m?+t.replace(",","."):NaN},zp=z=>{const m=zs(z).match(/^(\d+(?:,\d+)?) × (\d+)$/);return m?{d:+m[1].replace(",","."),L:+m[2]}:null};
const st=on("stent")?sl().filter(e=>!e.bap):[],cov=k=>st.some(e=>e.k==k||(e.tr1&&e.tb==k)||(e.xt&&e.xb==k));
st.forEach(e=>{if(e.k.startsWith("g_")){const r=row(e.k);if(r&&!r.classList.contains("hid")){const o=R(r);if(!(o.v.some(x=>x!=null&&x>0)||!isNaN(o.va)||o.occ||o.th||e.sqx))add($(".ez",e.el),`${NN(e.k)}: стент в шунт, но в шунте не отмечено поражение (стеноз, окклюзия, тромбоз)`)}return}const r=row(e.k);if(!r||(r.classList.contains("hid")&&!ohid(e.k)))return;const o=R(r),n=NN(e.k),dx=window.dxOf&&dxOf(e.el),ez=$(".ez",e.el),les=LES(o);
if(!les.length&&!(o.stn&&o.rs)&&!dx&&!ohid(e.k)&&!((e.tr1&&LES(R(row(e.tb))).length)||(e.xt&&e.xb&&LES(R(row(e.xb))).length)))add(ez,`${n}: стент, но в ${n} не отмечено поражение (стеноз, окклюзия) и нет диссекции`);
if(dx&&!les.length&&!(o.stn&&o.rs)&&!ohid(e.k)&&!bfOfE(e.el)&&!st.some(x=>x!==e&&x.k==e.k&&!(window.dxOf&&dxOf(x.el))))add($(".dxo",dx),`${n}: стент по поводу диссекции, но в ${n} не отмечено исходное поражение (стеноз, окклюзия) — диссекция без вмешательства в этой артерии маловероятна, а в тексте окажется «предилатация стеноза». Отметьте поражение в ${n}`);
if(dx&&e.bf){const bb=bfOfE(e.el),dest=e.tr1?e.tb:e.xt?e.xb:e.k,side=bb&&$(".bs2",bb).value,role=e.el.dataset.bfPickRole||(dest===side?"side":"main");
if(bb&&role==="main")add($(".dxo",dx),`${n}: диссекция привязана к стенту основной ветви бифуркации — в тексте она будет описана перед имплантацией этого стента`)}
if(o.stn&&e.ix.some(i=>o.ss[i])&&!o.rs&&!(o.occ&&(o.ocs||o.ocx))&&!(o.th&&o.ths)&&!treatsOldStentEdge(e,o))add(ez,`${n}: новый стент в ранее установленный стент без рестеноза, окклюзии или тромбоза`);
{const bg=$(".brg",r);if(bg&&bg.checked&&e.ix.includes(+$(".brs",r).value))add(ez,`${n}: стент в зоне миокардиального мостика`)}
{const dc=$(".dia",r);if(dc&&dc.checked&&$(".dsel",r).value=="менее 2 мм")add(ez,`${n}: стент в артерию диаметром менее 2 мм`)}
const z=zp(e.z);if(z&&(z.d<2||z.d>5||z.L<8||z.L>48))add(ez,`${n}: размер стента ${zs(e.z)} мм — проверьте`);
if(nums(e.p).some(x=>x<6||x>24))add($(".epp",e.el),`${n}: давление имплантации ${e.p} атм — проверьте`);
if(nums(e.dp).some(x=>x>30))add($(".edp",e.el),`${n}: давление постдилатации ${e.dp} атм — проверьте`);
{const bb=e.bf&&bfOfE(e.el),pd_=bd(e.b);if(z&&!(bb&&$(".bpb",bb))&&!isNaN(pd_)&&pd_>z.d)add($(".eb",e.el),`${n}: баллон предилатации ${d1(e.b)} мм больше диаметра стента ${d1(String(z.d))} мм — проверьте`)}
{const d=bd(e.b2);if(z&&Number.isFinite(d)&&d>z.d)add($(".eb2",e.el),`${n}: второй баллон предилатации ${d1(e.b2)} мм больше диаметра стента ${d1(String(z.d))} мм — проверьте`)}
{const d=bd(e.db);if(z&&!isNaN(d)&&d<z.d)add($(".edb",e.el),`${n}: баллон постдилатации ${d1(e.db)} мм меньше диаметра стента ${d1(String(z.d))} мм`)}});
$$(".srow:not(.hid) .bifb").forEach(b=>{const pb=bd($(".pb",b)&&$(".pb",b).value);if(isNaN(pb))return;const sd=$(".bs2",b).value,mem=st.filter(e=>e.bf&&bfOfE(e.el)===b&&e.k!==sd),ds=mem.map(e=>zp(e.z)).filter(Boolean).map(z=>z.d);if(ds.length&&pb<Math.max(...ds))add($(".pb",b),`Бифуркация: баллон ПОТ ${d1($(".pb",b).value)} мм меньше диаметра стента основной ветви ${d1(String(Math.max(...ds)))} мм`)});
$$(".row:not(.grow)").forEach(r=>{if(r.classList.contains("hid")||r.hidden)return;const k=r.dataset.k,n=NN(k),f=$(".fr",r),fv=$(".fv",r),m=$(".mr",r),mv=$(".mv",r);
if(on("stent")&&cov(k)&&!(window.FFRW2||[]).includes(k)){
 const raw=physReadings(r);
 for(const [kind,toggle,check,cls] of PHYS){if(!on(toggle)||!$("."+check,r)?.checked)continue;
  const primary=$("."+cls,r),group=primary?.closest(".phys-values");
  const entered=(raw??[{kind,v:frv(primary?.value||""),i:null}]).filter(x=>x.kind===kind&&pbValid(x.v)).sort((a,b)=>physNumber(a.v)-physNumber(b.v));
  const least=entered[0];if(least&&FSIG(kind,least.v)===false){const field=least.pullback?$( `.phys-pb-set[data-pbi="${least.i}"] .phys-pbv`,group):least.i!=null?$( `.phys-slot input[data-physeg="${least.i}"]`,group):primary;add(field||primary,`${n}: ${least.pullback?"при протяжке ":""}${kind} ${least.v} (незначимый), но артерия стентирована`)}
 }
}
const oc=$(".occ",r),ot=$(".ot",r),acu=oc&&oc.checked&&ot&&ot.value=="a";
if(acu&&on("oks")&&$("#oksT").value=="s"&&on("stent")&&!cov(k))add(oc,`${n}: острая окклюзия (инфаркт-зависимая артерия) не стентирована`);
{const tm=$(".timi",r);if(tm&&tm.checked&&!on("oks"))add(tm,`${n}: указан TIMI — не ОКС ли это?`)}
if(acu&&on("oks")&&$("#oksT").value=="n")add($("#oksT"),`Выбрана «нестабильная стенокардия», но в ${n} отмечена острая окклюзия`)});
$$('.grow:not(.hid)').forEach(r=>{const k=r.dataset.k;if(r.hidden||!on("stent")||!cov(k)||(window.FFRW2||[]).includes(k))return;const raw=physReadings(r);for(const [kind,toggle,check,cls] of PHYS){if(!on(toggle)||!$("."+check,r)?.checked)continue;const primary=$("."+cls,r),group=primary?.closest(".phys-values"),entered=(raw??[{kind,v:frv(primary?.value||""),i:null}]).filter(x=>x.kind===kind&&pbValid(x.v)).sort((a,b)=>physNumber(a.v)-physNumber(b.v)),least=entered[0];if(least&&FSIG(kind,least.v)===false){const field=least.pullback?$( `.phys-pb-set[data-pbi="${least.i}"] .phys-pbv`,group):least.i!=null?$( `.phys-slot input[data-physeg="${least.i}"]`,group):primary;add(field||primary,`${NN(k)}: ${least.pullback?"при протяжке ":""}${kind} ${least.v} (незначимый), но шунт стентирован`)}}});
if(on("stent"))$$(".srow:not(.hid) .ent .fcc").forEach(c=>{const f=$(".fcv",c),kind=$(".fck",c).value;if(physNumber(f.value)>1)add(f,`${NN(c.closest('.srow').dataset.k)}: контроль ${kind} ${frv(f.value)} > 1,00 — проверьте измерение`)});
{const r=row("pka");if(vis("pka")&&$(".stn",r).checked&&$(".str",r)&&$(".str",r).checked&&!$$(".ss",r)[2].checked)add($(".strb",r),`ПКА: ранее установленный стент с переходом в ${$(".strb",r).value} должен захватывать дистальную треть ПКА — отметьте Д`)}
if(on("stent")){const h1=num($("#hep").value),h2=num($("#hep2").value);if(!isNaN(h1)&&!isNaN(h2)&&h2<h1)add($("#hep2"),`Суммарная гепаринизация (${$("#hep2").value} тыс. ЕД) меньше дозы, введённой при КАГ (${$("#hep").value} тыс. ЕД)`)}}catch(_){ERR(_)}
$$(".srow:not(.hid) .dxc[data-dx-invalid]").forEach(c=>add($(".dxloc",c),"Диссекция: выбранная локализация больше не соответствует маршруту или порядку стентов — уточните её заново"));
for(const id of ["o1","o2","o3","o4","o5","o6"])if(OwnText.blocked(id))w.push({e:$("#"+id),ownField:id,t:"Свой текст («"+($("#"+id).closest(".card")?.querySelector("h2")?.firstChild?.textContent?.trim()||id)+"»): есть вставки без однозначной привязки. Копирование этого поля недоступно."});
let newStale=false;
for(const [id,copy] of copiedTexts){
 if(id==="o5"&&!GEN.o5){
  copy.stale=false;
  continue;
 }
 const field=$("#"+id);
 const stale=OwnText.copyValue(id)!==copy.text||!!field.dataset.d&&GEN[id]!==copy.generated&&field.value!==GEN[id];
 if(stale){
  if(!copy.stale)newStale=true;
  w.push({e:field,t:copyWarnings[id],copied:true});
 }
 copy.stale=stale;
}
WARN=w;const b=$("#warn");if(b){b.hidden=!w.length;b.textContent="проверьте: "+w.length;if(newStale)blinkWarnings(b)}const p=$("#wpop");if(p&&!p.hidden)wList();window.OwnTextUI?.queue()}
function wList(){if(window.WSEENS)WARN.forEach(x=>WSEENS.add(x.t));const p=$("#wpop");WARN.forEach(x=>{if(x.once&&!LS[x.once]){LS[x.once]=1;try{if(window.PERSIST)PERSIST()}catch(_){ERR(_)}}});p.innerHTML=`<div class="wph">Возможные неточности (текст не меняется)</div>`+WARN.map((x,i)=>x.rpo?`<button type="button" class="wpi rpo-warn-item" data-wi="${i}">${x.t.replace(/&/g,"&amp;").replace(/</g,"&lt;")}</button>`:`<div class="wpi" data-wi="${i}">${x.t.replace(/&/g,"&amp;").replace(/</g,"&lt;")}${x.btn?`<span class="wpbs">${x.btn.map(q=>`<button type="button" class="wpb" data-wa="${q[1]}" data-bm="${q[2]}" data-bc="${q[3]}">${q[0]}</button>`).join("")}</span>`:""}${x.sut?`<span class="wpbs"><button type="button" class="wpb${$("#sut").value=="y"?" on":""}" data-sut="y">подшит</button><button type="button" class="wpb${$("#sut").value=="n"?" on":""}" data-sut="n">удалён</button></span>`:""}</div>`).join("");const r=$("#warn").getBoundingClientRect();p.style.top=(r.bottom+6)+"px";p.style.left=Math.max(8,Math.min(r.left,innerWidth-p.offsetWidth-8))+"px"}
document.addEventListener("click",e=>{const t=e.target,p=$("#wpop");if(!p)return;if(t.id=="warn"){if(p.hidden){p.hidden=false;wList()}else p.hidden=true;return}
{const wa=t.closest&&t.closest("#wpop [data-wa]");if(wa){const M=wa.dataset.bm,C=wa.dataset.bc,msr=$(`.srow[data-k=${M}]`);if(wa.dataset.wa==="pby"||wa.dataset.wa==="pbn"){
 const r=row(M),pb=$("."+C,r)?.closest(".phys-values")?.querySelector(".phys-pb");
 if(pb){
  if(wa.dataset.wa==="pby"){delete pb.dataset.rejected;pb.checked=true}
  else{const kind=C==="fv"?"ФРК":"МРК";pb.dataset.rejected=physPullbackSignature((R(r).phys||[]).filter(x=>x.kind===kind))}
  upd();wList();
 }
 return
}if(wa.dataset.wa=="bpn"){const s_=$(`.srow[data-k=${C}]`);if(s_)s_.dataset.nobfp=1;upd();wList();return}if(wa.dataset.wa=="bpy"){p.hidden=true;bfBlink(bifPrev(C));return}if(wa.dataset.wa=="bfn"){if(msr)msr.dataset.nobf=((msr.dataset.nobf||"")+","+C).replace(/^,/,"");upd();wList();return}p.hidden=true;addBif(M);const b=$(`.bifb[data-src=${M}]`,msr);if(b){const bs=$(".bs2",b);if([...bs.options].some(o=>o.value==C))bs.value=C;const bt=$(".bt",b);if(bt.value=="prov"){const o=[...bt.options].find(o=>o.value!="prov");if(o)bt.value=o.value}bifFill(b)}upd();const b2=$(`.bifb[data-src=${M}]`,msr);if(b2){if(TAB=="out")setTab("in");try{b2.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){ERR(_)}b2.classList.remove("bfblink");void b2.offsetWidth;b2.classList.add("bfblink");setTimeout(()=>b2.classList.remove("bfblink"),2600)}return}}{const sb=t.closest&&t.closest("#wpop [data-sut]");if(sb){setV($("#sut"),sb.dataset.sut);upd();wList();return}}const it=t.closest&&t.closest("#wpop .wpi");if(it){const x=WARN[+it.dataset.wi];p.hidden=true;if(x?.rpo){PostOcclusion.reveal(x.rpo);return}if(x&&(x.ownField||x.copied)&&window.OwnTextUI?.reveal(x.ownField||x.e?.id))return;if(x&&x.e){if(TAB=="out")setTab("in");const rr=x.e.closest(".row");if(rr&&x.e.offsetParent===null){const mo=$(".mo",rr);if(mo)mo.click()}try{(x.e.offsetParent?x.e:rr).scrollIntoView({block:"center"})}catch(_){ERR(_)}if(x.e.focus)x.e.focus();const hl=x.e.offsetParent?x.e.closest("label")||x.e:rr;hl.classList.add("wfl");setTimeout(()=>hl.classList.remove("wfl"),1600)}return}
if(!p.hidden&&!p.contains(t))p.hidden=true});

document.addEventListener("click",e=>{const t=e.target;if(t.closest&&t.closest("[data-apsp]")){$("#stadd").classList.toggle("apo");return}});document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;const b=t.closest("[data-stpop]"),pp=$("#stadd .stpp"),ib=t.closest("#stline [data-ins]");if(t.closest("[data-pdcut]"))return;if(ib){pp?.classList.remove("pd-cut-picker");pp?.querySelector(".pd-cut-options")?.remove();const mb=ib.closest(".mb");window.INSAFT=mb?entBy(mb.dataset.seq):null;if(pp){pp.hidden=false;requestAnimationFrame(()=>{try{pp.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(_){ERR(_)}})}return}if(b){pp?.classList.remove("pd-cut-picker");pp?.querySelector(".pd-cut-options")?.remove();window.INSAFT=null;if(pp){pp.hidden=!pp.hidden;if(!pp.hidden)requestAnimationFrame(()=>{try{pp.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(_){ERR(_)}})}return}if(pp&&!pp.hidden){if(t.closest(".stpp button"))setTimeout(()=>{const q=$("#stadd .stpp");if(q)q.hidden=true},0);else if(!t.closest(".stpp"))pp.hidden=true}});
document.addEventListener("change",e=>{const t=e.target;if(t.matches&&t.matches(".ot")&&t.value=="a"&&!on("oks")){$("#oks").dataset.auto=1;setC($("#oks"),true);setV($("#oksT"),"s");depDef();defCol();upd();try{const m=document.createElement("div");m.className="oktoast";m.textContent="Острая окклюзия — включён ОКС с подъёмом ST";document.body.append(m);setTimeout(()=>m.remove(),2200)}catch(_){ERR(_)}}});
document.addEventListener("change",e=>{const t=e.target;if(t.matches&&t.matches(".thr")&&t.checked&&!on("oks")){$("#oks").dataset.auto=1;setC($("#oks"),true);setV($("#oksT"),"b");depDef();defCol();upd();try{const m=document.createElement("div");m.className="oktoast";m.textContent="Включён ОКС без подъёма ST";document.body.append(m);setTimeout(()=>m.remove(),2200)}catch(_){ERR(_)}}});
let QK=0,AFOC=null;const CHG=()=>new Event("change",{bubbles:true}),setC=(el,v)=>{if(el&&el.checked!==v){el.checked=v;el.dispatchEvent(CHG())}},setV=(el,v)=>{if(el&&el.value!=v){el.value=v;el.dispatchEvent(CHG())}};
document.addEventListener("change",e=>{const t=e.target;if(!(t.matches&&t.matches(".ttg")&&t.value=="5"))return;const r=t.closest(".row");if(!r)return;const c=q=>$(q,r),ck=q=>!!(c(q)&&c(q).checked);
const tv=$$(".tv",r).map(x=>x.value.trim()!==""),vv=$$(".v",r).map(x=>x.value.trim()!==""&&num(x.value)>0);let i=tv.findIndex(Boolean);if(i<0)i=vv.findIndex(Boolean);if(i<0&&ck(".stn"))i=$$(".ss",r).findIndex(x=>x.checked);if(i<0||i>2)i=0;
const inS=ck(".stn")&&(ck(".ths")||!!($$(".ss",r)[i]&&$$(".ss",r)[i].checked));if(!on("oks")||$("#oksT").value!="s"){if(!on("oks"))$("#oks").dataset.auto=1;setC($("#oks"),true);setV($("#oksT"),"s");depDef();defCol()}
setC(c(".occ"),true);if(inS&&c(".ocs"))setC(c(".ocs"),true);else{const oc=$$(".oc",r)[i];if(oc)setC(oc,true)}
setV(c(".ot"),"a");if(c(".post"))c(".post").value="n";
t.value="3";setC(c(".thr"),false);upd();
try{const m=document.createElement("div");m.className="oktoast";m.textContent=`TTG 5 — отмечена острая окклюзия${inS?" в стенте":" ("+"ПСД"[i]+")"}, ОКС с подъёмом ST`;document.body.append(m);setTimeout(()=>m.remove(),2600)}catch(_){ERR(_)}});
const QMAP={x:"х",c:"с",o:"о",p:"р",d:"д",m:"м"},KMAP={q:"й",w:"ц",e:"у",r:"к",t:"е",y:"н",u:"г",i:"ш",o:"щ",p:"з","[":"х","{":"х","]":"ъ",a:"ф",s:"ы",d:"в",f:"а",g:"п",h:"р",j:"о",k:"л",l:"д",";":"ж","'":"э",z:"я",x:"ч",c:"с",v:"м",b:"и",n:"т",m:"ь",",":"б",".":"ю"},qnorm=v=>{v=v.trim().toLowerCase();const a=v.replace(/[xcopdm]/g,m=>QMAP[m]);if(isQ(a))return a;const b=v.replace(/[a-z\[\]{};',.]/g,m=>KMAP[m]||m);return isQ(b)?b:a},QCODES=["х","ш","шди","с","ср","со","о"],isQ=v=>QCODES.includes(v)||v=="ст"||/^т\d{0,2}$/.test(v)||/^дм?\d{1,2}$/.test(v)||/^м\d{0,2}$/.test(v)||/^ср\d{1,2}$/.test(v)||/^мн(\d{2})?$/.test(v);

/* 4.28: «Копировать», а в «проверьте» есть замечание, которое ещё не видели (список не открывали, пока оно там было) — кнопка мигает три раза; за одно и то же — один раз; разовые подсказки не в счёт */
(()=>{let bl=new Set();window.WSEENS=new Set();const r0=window.RESET;if(r0)window.RESET=(...a)=>{const x=r0(...a);bl=new Set();WSEENS=new Set();$("#warn")?.classList.remove("wblink");return x};
document.addEventListener("animationend",e=>{if(e.animationName==="wblink"&&e.target.id==="warn")e.target.classList.remove("wblink")});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".btn[data-c]");if(!b)return;const w=$("#warn");if(!w||w.hidden)return;const nu=(WARN||[]).filter(x=>!x.once&&!x.copied&&!WSEENS.has(x.t)&&!bl.has(x.t));if(!nu.length)return;nu.forEach(x=>bl.add(x.t));blinkWarnings(w)},true)})();
