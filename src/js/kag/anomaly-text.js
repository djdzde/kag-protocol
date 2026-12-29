// Descriptive statements preserve the clinician’s explicit anatomy selection. Origin text never infers an ostium, a course, or a measurement.
const KAG_ANOMALY_NAMES={tr:"Ствол ЛКА",pm:"ПМЖВ",ov:"ОВ",pka:"ПКА"};
const kagAnomalyName=k=>k==="single"?"Единая коронарная артерия":AN(k)||KAG_ANOMALY_NAMES[k];
const KAG_ANOMALY_COURSES={
 "retroaortic":["Ретроаортальный","ретроаортальным"],
 "interarterial":["Межартериальный","межартериальным"],
 "prepulmonic":["Препульмональный","препульмональным"],
 "transseptal":["Транссептальный","транссептальным"]
};
const KAG_ANOMALY_PREVIEW_NOTICE="Предпросмотр аномалий: копирование недоступно, пока не проверена связанная логика КАГ и ЧКВ.";
const KAG_RARE_PCI_NOTICE="Для этой редкой аномалии поддерживается описание КАГ. Автоматическое описание ЧКВ недоступно.";
const kagOstiumName=k=>k==="tr"?"ствола ЛКА":kagAnomalyName(k);
const kagOstiumMembers=o=>o.arteries.slice().sort((a,b)=>a==="pka"?-1:b==="pka"?1:0);
const kagOstiumNames=o=>kagOstiumMembers(o).map(kagOstiumName).join(" и ");
const kagOstiumLabel=o=>o.type==="common"?"Общее устье "+kagOstiumNames(o):kagAnomalyName(o.arteries[0]);
const kagOstiumPlacement=o=>(o.type==="common"?"в общее устье ":"в устье ")+kagOstiumNames(o);
function kagCatheterizationText(graph){
 const selected=new Set(KAGAnatomy.catheterized());
 const entries=KAGAnatomy.ostia(graph).filter(o=>selected.has(o.key));
 if(!entries.length)return "Выполнена коронарография";
 const labels=entries.map(o=>(o.type==="common"?"общего устья ":"устья ")+kagOstiumNames(o));
 const list=labels.length<2?labels[0]:labels.slice(0,-1).join(", ")+" и "+labels.at(-1);
 return "Выполнена селективная катетеризация "+list+" с контрастированием "+(entries.length===1&&entries[0].arteries.length===1?"соответствующей артерии":"соответствующих артерий");
}
function kagAnomalyDescription(r){
 const name=kagAnomalyName(r.artery),gen=r.artery==="single"?"единой коронарной артерии":r.artery==="tr"?"ствола ЛКА":name;
 const origin=r.origin==="right-sinus"?"от правого синуса Вальсальвы":r.origin==="left-sinus"?"от левого синуса Вальсальвы":
  r.origin==="ascending-aorta"?"от восходящей аорты":r.origin==="pulmonary-trunk"?"от лёгочного ствола":
  r.origin==="rare-coronary"?"от "+kagAnomalyName(r.parent):r.artery==="ov"?"от проксимального отдела ПКА":"от ПКА";
 const height=r.origin==="ascending-aorta"&&r.heightMm!==null?" на "+String(r.heightMm).replace(".",",")+" мм выше синотубулярного соединения":"";
 const separate=r.ostium==="separate"?" отдельным устьем":"";
 const course=KAG_ANOMALY_COURSES[r.course];
 let kag, conclusion;
 if(r.artery==="single"){
  const named=(r.branches||[]).map(k=>k==="tr"?"ствол ЛКА":kagAnomalyName(k));
  const list=named.length<2?(named[0]||""):named.slice(0,-1).join(", ")+" и "+named.at(-1);
  kag=name+" отходит "+origin+(list?", формируя "+list:"");
  conclusion=name+" с отхождением "+origin+(list?", формирующая "+list:"");
 }else if(r.origin==="high-takeoff"){
  kag="Отмечается высокое отхождение "+gen;
  conclusion="Высокое отхождение "+gen;
 }else if(r.ostium==="common"){
  const withName=KAG_ANOMALY_NAMES[r.commonWith],withInstrumental=r.commonWith==="tr"?"со стволом ЛКА":"с "+withName;
  kag=name+" и "+(r.commonWith==="tr"?"ствол ЛКА":withName)+" отходят общим устьем "+origin;
  conclusion="Аномальное отхождение "+gen+" общим устьем "+withInstrumental+" "+origin;
 }else{
  kag=name+" отходит"+separate+" "+origin+height;
  conclusion="Аномальное отхождение "+gen+" "+origin+separate+height;
 }
 return {
  key:"anomaly:"+r.artery,
  kagOrigin:kag+".",
  kag:kag+"."+(course?" Предположительно, ход "+gen+" "+course[0].toLowerCase()+".":""),
  conclusion:conclusion+(course?", предположительно с "+course[1]+" ходом":"")+"."
 };
}
