/* RPO-2: a measured origin is one observation even when its location
   covers two segments. Nothing is written back to LES or SEM.les. */
const rpoStenosisPercent=raw=>{
 const s=String(raw??"").trim();
 return /^\d{1,2}$/.test(s)&&Number(s)>0 ? Number(s) : null;
};
function rpoBgGroups(d,bg,rawOrigin){
 if(d?.anchor.mode!=="success"||!["+","t"].includes(bg))return null;
 return rpoStenosisGroups(d,bg==="+"?rawOrigin:"",d.originPercent!=="");
}
function rpoSourceGroups(d,kind){
 if(d?.anchor.mode!=="failed"||!["ta","micro","dilation"].includes(kind))return null;
 const origin=kind!=="micro";
 return rpoStenosisGroups(d,origin?d.originPercent:"",!origin&&d.originPercent!=="",origin);
}
function rpoStenosisGroups(d,rawOrigin,unhandledOrigin,newOrigin=false){
 if(!rpoHasFindings(d)||d.conflict)return null;
 const mask=d.anchor.occluded,end=mask.lastIndexOf(true);
 if(end<0||end>1)return null;
 const originValue=rpoMeasuredOrigin(rawOrigin),origin=originValue?num(originValue):null;
 const distal=d.percent.map((v,i)=>i>end?rpoStenosisPercent(v):null);
 // A boundary link can extend a measured origin, not a thrombosis-only
 // location. A recorded zero is not a stenosis and cannot bridge a group.
 const lk=d.links.map((v,i)=>!!v&&i>=end&&(i>end||origin!==null)&&
  ![i,i+1].some(j=>j>end&&d.percent[j]!==""&&distal[j]===null));
 const usedLinks=new Set(),groups=[];
 for(const ix of lkG({lk})){
  const originHere=origin!==null&&ix.includes(end);
  const local=ix.filter(i=>distal[i]!==null);
  const values=(originHere?[origin]:[]).concat(local.map(i=>distal[i]));
  if(!values.length)continue;
  ix.slice(0,-1).forEach(i=>usedLinks.add(i));
  const thirds=originHere?[...new Set(mask.flatMap((v,i)=>v?[i]:[]).concat(ix))].sort():ix;
  groups.push({thirds,values});
 }
 // An active, valid observation can have no renderable stenosis at all.
 // Keep its empty/partial plan distinct from no RPO; the latter alone may
 // use historical BG text, including its legacy default percentage.
 const partial=!!String(rawOrigin??"").trim()&&!originValue||
  d.links.some((v,i)=>v&&!usedLinks.has(i))||
  d.percent.some((v,i)=>v!==""&&distal[i]===null)||
  unhandledOrigin||!!d.diam||!!d.tort||d.old.some(Boolean)||
  Object.values(d.findings).some(v=>v.some(Boolean));
 // Distinguish the existing measured BG origin from added RPO details.
 // An origin-only safe render still leaves all entered RPO findings pending.
 const contributes=distal.some(v=>v!==null)||usedLinks.size>0||newOrigin&&origin!==null;
 return {groups,partial,contributes};
}
function rpoBgStenosisText(k,name,groups,continuation=false){
 if(!groups.length)return "";
 const verb="стенозирован"+AGR(k,"","а");
 let seen=false;
 return (continuation?"":"На ангиограмме "+name+" ")+groups.map(({thirds,values})=>{
  const long=thirds.length>1,where=sp(thirds,k);
  const site=continuation&&!seen?(continuation==="ta"?name+" "+where:cap(where)+" "+name):where;
  const q=RNGF(values.length>1?rngE(values):values[0])+"%";
  const detail=long?" на протяжении "+verb+(values.length>1?
   " с участками стеноза до ":" с участком стеноза до ")+q:
   (seen?" – до ":" "+verb+" до ")+q;
  seen=true;
  return site+detail;
 }).join(", ")+".";
}
// sh() supplies the same physical artery identity and abbreviation state
// as legacy BG, but expanded labels there are genitive (e.g. «ствола»).
function rpoBgNominative(k,legacyName){
 const short=k==="tr"?"ствол ЛКА":BNm(k);
 if(!legacyName.endsWith(")"))return short;
 const first=k==="tr"?"ствол левой коронарной артерии":k==="pka"?
  "правая коронарная артерия":AFN(k,"и",AN(k)!==short?1:0);
 return first+" ("+(k==="tr"?"ЛКА":short)+")";
}

const rpoMicrocatheterText="За зону окклюзии проведён микрокатетер, выполнено контрастирование дистального русла.";
