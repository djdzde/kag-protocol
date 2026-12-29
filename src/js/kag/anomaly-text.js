// 03.2 descriptive preview only. Origin text never infers an ostium, a course, or a measurement.
const KAG_ANOMALY_NAMES={tr:"Ствол ЛКА",pm:"ПМЖВ",ov:"ОВ",pka:"ПКА"};
const kagAnomalyName=k=>AN(k)||KAG_ANOMALY_NAMES[k];
const KAG_ANOMALY_COURSES={
 "retroaortic":["Ретроаортальный","ретроаортальным"],
 "interarterial":["Межартериальный","межартериальным"],
 "prepulmonic":["Препульмональный","препульмональным"],
 "transseptal":["Транссептальный","транссептальным"]
};
const KAG_ANOMALY_PREVIEW_NOTICE="Предпросмотр аномалий: копирование недоступно, пока не проверена связанная логика КАГ и ЧКВ.";
function kagAnomalyDescription(r){
 const name=kagAnomalyName(r.artery),gen=r.artery==="tr"?"ствола ЛКА":name;
 const origin=r.origin==="right-sinus"?"от правого синуса Вальсальвы":r.origin==="left-sinus"?"от левого синуса Вальсальвы":
  r.origin==="ascending-aorta"?"от восходящей аорты":r.artery==="ov"?"от проксимального отдела ПКА":"от ПКА";
 const height=r.origin==="ascending-aorta"&&r.heightMm!==null?" на "+String(r.heightMm).replace(".",",")+" мм выше синотубулярного соединения":"";
 const separate=r.ostium==="separate"?" отдельным устьем":"";
 const course=KAG_ANOMALY_COURSES[r.course];
 let kag, conclusion;
 if(r.origin==="high-takeoff"){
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
  kag:kag+"."+(course?" Предположительно, ход "+gen+" "+course[0].toLowerCase()+".":""),
  conclusion:conclusion+(course?", предположительно с "+course[1]+" ходом":"")+"."
 };
}
