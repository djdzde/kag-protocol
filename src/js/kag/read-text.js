/* R(строка артерии) — описание поражения артерии. Во время сборки текста берётся из смыслового слоя SEM
   (снимается один раз на сборку), каждый раз копия — чтобы правки вызывающих не расходились. */
function R(r){const c=SEM&&SEM.byRow&&SEM.byRow.get(r);return c?SCP(c):R0(r)}
function R0(r){const g=c=>$(c,r),ck=c=>!!(g(c)&&g(c).checked),gv=c=>g(c)?g(c).value:"",lng=ck(".lng");return{v:$$(".v",r).map(i=>{const x=num(i.value);return i.value.trim()===""||isNaN(x)?null:x}),lk:$$(".lk",r).map(x=>lng&&x.checked),ost:ck(".ost"),lng,stn:ck(".stn"),ss:$$(".ss",r).map(x=>x.checked),singleStent:ck(".ssingle"),rs:ck(".rs"),rv:gv(".rv"),occ:ck(".occ")&&gv(".ot")!="k",cf:ck(".occ")&&gv(".ot")=="k",oost:ck(".oost"),oterm:ck(".occ")&&ck(".oterm"),oc:(()=>{const a=$$(".oc",r).map(x=>x.checked);if(ck(".occ")&&ck(".oost")&&!a.some(Boolean))a[0]=true;if(ck(".occ")&&ck(".oterm")&&!a.some(Boolean))a[2]=true;return a})(),ot:gv(".ot"),col:gv(".col"),post:gv(".post"),gsrc:gv(".gsrc"),ocs:ck(".ocs")&&on("oks")&&ck(".stn"),sost:ck(".sost"),str:ck(".str")&&(r.dataset.k!=="tr"||g(".strb")&&anatomyTransitionCompatible("tr",anatomyOldTransitionTarget("tr",gv(".strb")))),strb:gv(".strb")||"ПМЖВ",sb:[ck(".sb1"),ck(".sb2"),ck(".sb3")],ocsg:gv(".ocsg")||"e",ocx:ck(".ocx")&&!!$(".ocxw",r)&&!$(".ocxw",r).hidden&&!on("oks"),ocxg:gv(".ocxg")||"e",bif:ck(".bif")&&anatomyDiagnosticForkCompatible(r.dataset.k),bs:gv(".bs"),md:ck(".md"),m:gv(".m").replace(/\D/g,"").split("").join(","),bt:ck(".bt"),dia:r.dataset.k!=="tr"&&ck(".dia"),ds:gv(".dsel"),darea:gv(".darea")||({"0":"all","1":"1","2":"2"}[r.dataset.dmi])||"",unev:ck(".unev"),tor:ck(".tor"),tmd:ck(".tmd"),tsg:$$(".tsg",r).map(x=>x.checked),tzc:ck(".tzc"),ane:ck(".ane"),atp:ck(".atp"),asg:$$(".asg",r).map(x=>x.checked),adm:gv(".adm"),ath:ck(".ath"),apo:ck(".apo"),ect:ck(".ect"),etp:ck(".etp"),esg:$$(".esg",r).map(x=>x.checked),edm:gv(".edm"),ezc:ck(".ezc"),dzc:ck(".dzc"),gdi:ck(".gdi"),gdm:ck(".gdm"),gma:gv(".gma"),gmp:gv(".gmp"),gmm:ck(".gmm"),gstr:ck(".gstr"),fistulas:fistulaRecords(r),wk:ck(".wk"),wds:gv(".wds"),gsat:ck(".gsat"),grt:ck(".grt"),grtb:gv(".grtb"),th:ck(".thr")&&on("oks"),ths:ck(".ths")&&ck(".stn"),tg:gv(".ttg"),tv:$$(".tv",r).map(x=>x.value.trim()===""?null:num(x.value)),timi:ck(".timi"),tm:gv(".tms"),va:num(gv(".va")),phys:physReadings(r),fr:on("frk")&&ck(".fr")?physRaw(r,"fv"):"",mr:on("mrk")&&ck(".mr")?physRaw(r,"mv"):"",brg:ck(".brg")&&gv(".brv").trim()!=="",brs:+gv(".brs")||0,brv:gv(".brv").trim(),sop:g(".sopw")&&!g(".sopw").hidden?(ck(".sop1")&&!g(".sop1").closest("label").hidden?"p":ck(".sop2")&&!g(".sop2").closest("label").hidden?"d":""):"",fst:ck(".fst")&&!(g(".fstw")&&g(".fstw").hidden),mlt:r.dataset.k!="tr"&&ck(".mlt")&&lng&&$$(".lk",r).some(x=>x.checked)}}
const isOc=o=>o.occ&&(o.oost||o.oc.some(Boolean)||o.ocs),lkG=o=>{const gs=[[0]];for(let i=1;i<3;i++)o.lk[i-1]?gs[gs.length-1].push(i):gs.push([i]);return gs};
// Position refers to the actual linked stenotic extent, not only its measured third.
// A stenosis and an old implant may meet within the same third in either direction.
const oldStentPositionCompatible=(g,s,position)=>position==="p"
 ?g.includes(Math.min(...s))&&Math.max(...g)<=Math.min(...s)
 :position==="d"&&g.includes(Math.max(...s))&&Math.min(...g)>=Math.max(...s);
const oldStentPositionGroups=o=>{
 const before=o.occ?(o.oost?0:o.oc.findIndex(Boolean)):3,stop=before<0?3:before;
 return lkG(o).map(g=>g.filter(i=>i<stop)).filter(g=>g.some(i=>o.v[i]!=null&&o.v[i]>0));
};
const canSetSingleOldStent=ss=>ss[1]&&(ss[0]||ss[2]);
const oldStentPlural=o=>o.ss.filter(Boolean).length>1&&!(o.singleStent&&canSetSingleOldStent(o.ss));
const LES=o=>[0,1,2].filter(i=>o.v[i]!=null||(o.occ&&o.oc[i])||((o.ocs||(o.th&&o.ths))&&o.ss[i])||(o.th&&o.tv[i]!=null));
const row=k=>k?$(`.row[data-k=${k}]`):null,vis=k=>arteryAvailable(k)&&!!row(k)&&!row(k).classList.contains("hid");
// Неполная отметка не равнозначна ни норме, ни локализованной окклюзии.
const occNeedsSite=o=>(o.occ||o.cf)&&!o.oost&&!o.oterm&&!o.ocs&&!o.ocx&&!o.oc.some(Boolean);
const OCC_DRAFT="отмечена окклюзия, локализация не указана";
// Medina uses ≥50% in three bifurcation-relative segments. The main
// vessel's P/C/D fields are not necessarily those three segments.
// The stem and RCA bifurcation end in separately recorded daughter vessels.
const medinaDigits=o=>{const code=String(o.m||"").replace(/\D/g,"");return o.bif&&o.md&&/^[01]{3}$/.test(code)?code:""};
const medinaMainExpected=(o,k)=>{const code=medinaDigits(o);return !code||(k==="tr"||k==="pka"?code[0]==="1":code.slice(0,2).includes("1"))};
// Linear bifurcations require the actual main-vessel percent even when both
// Medina main bits are zero (a mild stenosis remains valid).
const medinaNeedsPercent=(o,k)=>k==="pm"||k==="ov"||medinaMainExpected(o,k);
// The RCA editor records two ostia, not their distal-main/side assignment.
// Keep the documented count shared by warnings and the final conclusion.
function medinaRcaOstia(o){
 const code=medinaDigits(o);if(!code)return null;
 const daughters=(SIDE.pka||[]).flatMap(k=>{const r=row(k);if(!r||r.hidden||r.classList.contains("hid"))return [];const z=R(r);return [{k,r,o:z,value:z.occ&&z.oost?100:z.ost?z.v[0]:null}]});
 return {code,need:Number(code[1])+Number(code[2]),count:daughters.filter(x=>x.value!=null&&x.value>=50).length,daughters};
}
// art() appends the bifurcation wording to the last documented stenosis group.
// Only that group should prompt a soft comparison; separate earlier lesions may be remote.
function medinaLinkedMainSeverity(o){
 const firstOc=o.occ&&o.oost?0:o.occ?o.oc.findIndex(Boolean):-1;
 const before=firstOc<0?3:firstOc;
 const last=lkG(o).map(g=>g.filter(i=>i<before&&o.v[i]!=null)).filter(g=>g.length).at(-1);
 return last?Math.max(...last.map(i=>o.v[i])):null;
}

// Incomplete dependent findings must not fall through to an automatic normal description.
function arteryDrafts(o,r,k){
 const d=[],missing=!o.v.some(x=>x!=null&&x>0),occ=o.occ||o.cf;
 const add=(text,field)=>d.push({text,field});
 if(o.bif&&missing&&!occ&&medinaNeedsPercent(o,k)){const code=medinaDigits(o),med=code?" (Medina "+code.split("").join(",")+")":"";add("отмечено бифуркационное поражение"+med+", степень стеноза не указана",".v")}
 else if(o.ost&&missing&&!occ&&!o.stn&&!o.th)add("отмечена локализация от устья, степень стеноза не указана",".v");
 if(k==="pm"&&$(".brg",r)?.checked&&!o.brg)add("отмечен миокардиальный мостик, степень сужения в систолу не указана",".brv");
 if(o.v.every(v=>v==null)&&$$(".v",r).some(f=>f.value.trim())&&!d.some(x=>x.field===".v"))add("степень стеноза не уточнена",".v");
 for(const [kind,toggle,check,cls] of PHYS){if(!on(toggle)||!$("."+check,r)?.checked)continue;const readings=o.phys??[{kind:"ФРК",v:o.fr},{kind:"МРК",v:o.mr}];if(!readings.some(x=>x.kind===kind&&pbValid(x.v)))add("отмечено измерение "+kind+", значение не указано","."+cls)}
 return d;
}
function graftPerfusionRelation(source,recipient){
 const targets=SQ(source)?.ns||[source];
 if(targets.includes(recipient))return "direct";
 const basin=k=>MOM[k]||(["pm","ov","pka"].includes(k)?k:null);
 const to=basin(recipient),from=targets.map(basin);
 if(!to)return "unknown";
 if(from.includes(to))return "same";
 return from.every(Boolean)?"collateral":"unknown";
}
function art(a,r){const o=R(r),k=a.k,V=AGR(k,"","а"),OK=on("oks"),it=[],pre=[];
const oci=[0,1,2].filter(i=>o.occ&&o.oc[i]);
const beforeOc=o.occ&&o.oost?0:oci[0]??3;
const fi=[0,1,2].filter(i=>i<beforeOc&&o.v[i]!=null);
if(o.phys&&beforeOc<3)o.phys=o.phys.filter(({i})=>i==null||i<beforeOc);
o.phys=physCompact(o.phys);
if(o.bt)pre.push("представлена крупной "+AFN("vtk","т")+" ("+AN("vtk")+")");
if(k=="pka"&&on("calR"))pre.push("признаки "+(on("calRv")?"выраженного ":"")+"кальциноза проксимальных и средних сегментов артерии");
const acO=OK&&o.ot=="a",opp=a.sys=="L"?"ПКА":"ЛКА",cl=o.col=="i"?"внутрисистемным коллатералям":o.col=="m"?`межсистемным коллатералям из системы ${opp}`:`внутри- и межсистемным коллатералям из системы ${opp}`;
const graftCollateral=o.col=="g"&&o.gsrc&&graftPerfusionRelation(o.gsrc,k)=="collateral";
const acT=`(острая окклюзия, кровоток TIMI ${o.post=="w"?"I":"0"})`,aS=acO&&o.post=="s",aW=acO&&o.post=="w",psN=graftCollateral?(o.post=="w"?"слабо, фрагментарно заполняются":"заполняются")+" по коллатералям из "+gNm(o.gsrc,true,true):o.col=="g"&&o.gsrc?`${o.post=="w"?"слабо, фрагментарно":"удовлетворительно"} контрастируются из ${(()=>{if(k!="tr")return gNm(o.gsrc,true,false);const gl=grafts().filter(g=>ag(g.k).sys=="L"&&!R($(`.grow[data-k=g_${g.k}]`)).occ);if(!gl.some(g=>g.k==o.gsrc))return gNm(o.gsrc,true,false);return j(gl.map(g=>gNm(g.k,true,false)))})()}`:(o.post=="w"?"слабо, фрагментарно контрастируются по "+cl:"удовлетворительно контрастируются по "+cl),ps=acO?(o.post=="w"?"контрастируются слабо, фрагментарно":"не контрастируются")+" (острая окклюзия)":psN,acR=aS?`, постокклюзионные отделы ${psN}`:aW?` ${acT}, постокклюзионные отделы ${psN}`:` ${acT}`;
const gs=lkG(o);
const md3=medinaDigits(o)[2],SN_={pm:AN("dv"),ov:AN("vtk"),pka:AN("zmzhv")};let sd0=0;const stI=[];
gs.forEach(g=>{const vs=g.filter(i=>fi.includes(i)).map(i=>o.v[i]);if(!vs.length)return;const ix=g.filter(i=>i<beforeOc),lg=ix.length>1&&k!="tr",sdT=!sd0&&o.bif&&k!="tr"&&md3=="0"?((k=="pm"||k=="ov")&&SBM(k)?`, в области отхождения ${j(SBN(k,o))},`:`, в области отхождения крупной ${SN_[k]},`):"";sd0=1;
const x={key:Math.min(...g.filter(i=>fi.includes(i))),ix,os:1,grp:"s",loc:sp(ix,k),rest:`${sdT} ${lg?"на протяжении ":""}стенозирован${V} ${lg?(o.mlt?"с множественными участками стеноза ":vs.length>1?"с участками стеноза ":"с участком стеноза "):""}до ${lg&&vs.length>1?rngE(vs):Math.max(...vs)}%`,sh:sdT||lg?null:` – до ${Math.max(...vs)}%`};it.push(x);stI.push(x)});
if(stI.length&&o.bif){const code=medinaDigits(o),stemBranches=code&&k==="tr"?[["pm",code[1]],["ov",code[2]]].filter(x=>x[1]==="1").map(x=>AN(x[0])):null;let t=k=="tr"?(stemBranches?stemBranches.length===2?" с вовлечением устьев "+j(stemBranches):stemBranches.length?" с вовлечением устья "+stemBranches[0]:"":o.bs=="ПМЖВ и ОВ"?" с вовлечением устьев "+AN("pm")+" и "+AN("ov"):" с вовлечением устья "+AN(o.bs=="ОВ"?"ov":"pm")):md3=="0"?"":(k=="pm"||k=="ov")&&SBM(k)?(n=>n.length>1?" с вовлечением устьев "+j(n):" с вовлечением устья "+n[0])(SBN(k,o)):k=="pm"?" с вовлечением устья крупной "+AN("dv"):k=="ov"?" с вовлечением устья "+AN("vtk"):" с вовлечением бифуркации ПКА ("+AN("zmzhv")+" и "+AN("zbv")+")";if(code)t+=` (${code.split("").join(",")} по классификации Medina)`;stI[stI.length-1].rest+=t;if(stI[stI.length-1].sh)stI[stI.length-1].sh+=t}
if(o.th&&!o.ths){const mp={};o.tv.forEach((v,i)=>{if(v!=null)(mp[v]=mp[v]||[]).push(i)});const ks=Object.keys(mp);
const mg=(ix,v)=>{const x=it.find(y=>y.grp=="s"&&ix.every(i=>y.ix.includes(i)));if(!x)return false;const mxs=Math.max(...x.ix.filter(i=>o.v[i]!=null).map(i=>o.v[i])),t_=` с признаками пристеночного тромбоза (TTG ${o.tg})`+(v!=null&&+v!==mxs?`, суживающего просвет артерии до ${v}%`:"");x.rest+=t_;if(x.sh)x.sh+=t_;return true};
if(ks.length)ks.forEach(v=>{if(!mg(mp[v],v))it.push({key:mp[v][0],ix:mp[v],grp:"t",loc:sp(mp[v],k),rest:` визуализируется пристеночный тромбоз (TTG ${o.tg}), суживающий просвет артерии до ${v}%`})});
else{const ix=fi.length?fi:[0];if(!mg(ix,null))it.push({key:ix[0],ix,grp:"t",loc:sp(ix,k),rest:` визуализируется пристеночный тромбоз (TTG ${o.tg})`})}}
const physPlaced=[];
for(const x of stI){
 const thirds=x.ix.filter(i=>physAt(o,i).length);
 if(!thirds.length)continue;
 physPlaced.push(...thirds);
 const note=x.ix.length===1?physNote(physAt(o,thirds[0]),true):" ("+thirds.map(i=>physLoc(k,i)+" — "+physKagWording(physAt(o,i).map(r=>physValue(r)).join("; "))).join("; ")+")";
 x.rest+=note;
 if(x.sh)x.sh+=note;
}
const occInStent=o.occ&&(o.ocs||o.ocx);let stDist=false;
if(o.stn){const si=[0,1,2].filter(i=>o.ss[i]),s=si.length?si:[0],pl=oldStentPlural(o),base=pl?"визуализируются установленные ранее стенты":"визуализируется установленный ранее стент";
stDist=!!(o.occ&&!occInStent&&!acO&&oci.length&&Math.min(...s)>Math.max(...oci));
const trx=k=="tr"&&(o.str||o.sost)?(o.sost?" от устья":"")+(o.str?" с переходом в "+o.strb:"")+",":"";
const wh=g=>g=="e"?"от проксимального края":"в "+N2[+g]+" сегменте",rest=occInStent?(o.ocx?`${pl?"визуализируются установленные ранее стенты, окклюзированные":"визуализируется установленный ранее стент, окклюзированный"} ${wh(o.ocxg)}, постокклюзионные отделы ${ps}`:`${pl?"визуализируются установленные ранее стенты с признаками тромбоза, окклюзированные":"визуализируется установленный ранее стент с признаками тромбоза, окклюзированный"} ${wh(o.ocsg)}${acO?acR:", постокклюзионные отделы "+ps}`.replace(" ,",",")):o.th&&o.ths?`${base} с признаками пристеночного тромбоза`:stDist?base+trx.replace(/,$/,""):`${base}${trx} ${o.rs?(o.rv.trim()?"с рестенозом до "+o.rv+"%":"с рестенозом, степень не указана"):"без признаков рестеноза"+(OK?" и тромбоза":"")}`;
const stx={key:s[0],ix:s,os:1,loc:k=="tr"&&(o.sost||!si.length)?"":sp(s,k)+(k!="tr"&&o.str?" с переходом на "+o.strb+",":""),rest:" "+rest};it.push(stx);
const sx=o.sop&&!occInStent&&!(o.th&&o.ths)&&it.find(y=>y.grp=="s"&&y.ix.some(i=>o.v[i]>0)&&oldStentPositionCompatible(y.ix,s,o.sop));if(sx){it.splice(it.indexOf(sx),1);it.splice(it.indexOf(stx),1);const ix=[...new Set(sx.ix.concat(s))].sort();
const exS=stx.loc&&s.some(i=>!sx.ix.includes(i)),exV=sx.loc&&sx.ix.some(i=>!s.includes(i));it.push(o.sop=="p"?{key:Math.min(sx.key,stx.key),ix,os:1,grp:"c",loc:sx.loc,rest:sx.rest+", далее"+(exS?", "+stx.loc.replace(/,$/,""):"")+stx.rest}:{key:Math.min(sx.key,stx.key),ix,os:1,grp:"c",loc:stx.loc||sp(s,k),rest:stx.rest+(exV?", дистальнее, "+sx.loc+(k=="tr"?"":" артерия"):", дистальнее "+(k=="tr"?"":"артерия"))+sx.rest})}}
if(o.cf){const ix=[0,1,2].filter(i=>o.oc[i]),m=ix.length?Math.min(...ix):0;it.push({key:o.oost?-1:m,ix:ix.length?ix:[m],grp:"cf",loc:o.oost?"от устья":k=="tr"?"от "+N3[m]+" сегмента":"от "+N1[m]+" трети",rest:` не контрастируется, визуализируется конкурентный кровоток${o.gsrc?" из "+gNm(o.gsrc,true,false):""}`})}
if(oci.length&&!occInStent)it.push({key:o.oost?-1:oci[0],ix:oci,loc:o.oterm?"в терминальном отделе":o.oost?"от устья":sp(oci,k),rest:o.oterm?` окклюзирован${V}`+(acO&&!aS?" "+acT:""):acO?` окклюзирован${V}${acR}`:` окклюзирован${V}, постокклюзионные отделы ${ps}`});
if(k=="pm"&&o.brg)it.push({key:o.brs+.2,ix:[o.brs],loc:sp([o.brs],k),rest:` визуализируется миокардиальный мостик, суживающий просвет артерии в фазу систолы до ${o.brv}%`});
it.sort((x,y)=>x.key-y.key);
if(o.ost){const f=it.find(x=>x.os&&x.ix.includes(0))||it.find(x=>x.os);if(f)f.loc="от устья "+f.loc}
const darea=o.darea||(a.w||k=="tr"?"all":"2"),di=+darea;
if(k!=="tr"&&o.dia&&darea!=="all"){const d=it.find(x=>x.grp==="s"&&x.ix.includes(di));
 const measure="диаметр артерии "+o.ds;
 if(d){const text=" ("+measure+(d.ix.length>1?" "+sp([di],k):"")+")";d.rest+=text;if(d.sh)d.sh+=text}
 else {it.push({key:di+.5,ix:[di],loc:sp([di],k)+" "+measure,rest:""});it.sort((x,y)=>x.key-y.key)}
}
// Keep tortuosity descriptive: use the same anatomical order as documented
// findings, without changing their selected segments or diagnosis metadata.
const ti=o.tor?torIx(o):[],tor=(o.tmd?"":"выраженно ")+"извит"+AGR(k,"","а"),torGroups=[];
ti.forEach(i=>{const g=torGroups.at(-1);if(g&&g.at(-1)+1===i)g.push(i);else torGroups.push([i])});
const torLoc=g=>k!=="tr"&&g.length>1?"в "+j(g.map(i=>N1[i]))+" третях":sp(g,k);
const localTor=ti.length>0&&ti.length<3;
let torPrefix=ti.length===3?"на всём протяжении "+tor:localTor?torGroups.map(g=>torLoc(g)+" "+tor).join(", "):"";
if(localTor&&it.length){
 // A linked lesion may start before its first numeric field. An ostial
 // descriptor precedes local thirds; equal starts retain clinical findings first.
 const start=x=>x.loc.startsWith("от устья")?-1:(x.grp==="s"||x.grp==="c")?x.ix[0]:x.key;
 torGroups.forEach(g=>it.push({key:g[0],ix:g,loc:torLoc(g),rest:" "+tor,grp:"tor"}));
 it.sort((x,y)=>start(x)-start(y)||(x.grp==="tor")-(y.grp==="tor"));
 torPrefix="";
}
const items=[...pre];let pv=null,clinicalLast=pre.length-1;
it.forEach(x=>{
 const t=(x.loc+x.rest).replace(/\s+/g," ").trim();
 if(x.grp==="tor"){items.push(t);pv=null;return}
 // Do not abbreviate a stenosis across an intervening descriptive finding.
 if(x.grp==="cf"&&pv&&clinicalLast>=pre.length)items[clinicalLast]+=", "+t;
 else if(pv&&x.grp&&pv.grp===x.grp){
  if(x.grp==="s"&&x.sh&&!/диаметром/.test(x.loc))items[clinicalLast]+=", "+(x.loc+x.sh).replace(/\s+/g," ").trim();
  else items[clinicalLast]+="; "+t;
 }else{items.push(t);clinicalLast=items.length-1}
 pv=x;
});
if(k!=="tr"&&o.dia&&darea==="all"){if(a.w){const f=items.findIndex(x=>/стенозирован|окклюзирован|визуализ/.test(x));if(f>=0)items[f]=`диаметром ${o.ds}, `+items[f];else {items.unshift(`диаметром ${o.ds}`);clinicalLast++}}else {items.unshift("диаметр артерии "+o.ds);clinicalLast++}}
{let f=physSummary(k,o,physPlaced);f=physKagWording(f.replace(/\) \(/g,"; "));if(f){const i=clinicalLast;if(i>=0){const L=items[i],m=L.match(/ \((\d(?:,\d)*) по классификации Medina\)$/);items[i]=m?L.slice(0,m.index)+" (Medina "+m[1]+"; "+f.trim().slice(1):L+f}else items.push(f.trim())}}
if(occNeedsSite(o))items.push(OCC_DRAFT);
const drafts=arteryDrafts(o,r,k),medCode=medinaDigits(o);
// A zero parent segment and no local stenosis: the bifurcation code
// describes anatomy separately from the parent vessel's actual findings.
const medinaNote=(k==="tr"||k==="pka")&&medCode&&!medinaMainExpected(o,k)&&!stI.length&&!o.occ&&!o.cf
 ?"Бифуркация — Medina "+medCode.split("").join(",")+".":"";
items.push(...drafts.map(x=>x.text));
// A descriptive feature is not itself a stenosis. Do not infer normality from incomplete or pathological findings.
const noStenosis=!drafts.length&&!o.occ&&!o.cf&&!o.th&&!o.ath&&!o.brg&&!o.rs&&(!o.bif||medinaNote)&&!o.ost
 &&!(o.timi&&o.tm!=="III")&&!(on("frk")&&$(".fr",r)?.checked)&&!(on("mrk")&&$(".mr",r)?.checked)
 &&o.v.every(v=>v==null)&&$$(".v",r).every(field=>!field.value.trim());
if(o.unev){if(items.length||!noStenosis)items.unshift("неровность контуров");else items.push("неровность контуров, гемодинамически значимого стенотического поражения не выявлено")}
if(o.wk)items.unshift(`слабо развита, диаметром ${o.wds}`);
if(o.timi&&!(acO&&(oci.length||occInStent)))items.push(`кровоток TIMI ${o.tm}`);
const descriptiveOnly=noStenosis&&(o.dia||o.wk||o.bt||k==="pka"&&on("calR")||o.timi||o.stn||o.tor||o.ane||o.ect||o.unev);
return{o,items,fi,oci,occInStent,stDist,descriptiveOnly,noStenosis,drafts,medinaNote,torPrefix}}

function graftDegeneration(o){
 if(!o.gdm)return "";
 const area=/^(?:0|1|2|01|12)$/.test(o.gma)?o.gma:"all";
 const indexes=area==="all"?[]:[...area].map(Number);
 const location=indexes.length?"в "+j(indexes.map(i=>N1[i]))+" "+(indexes.length===1?"трети":"третях"):"на всём протяжении";
 const value=String(o.gmp||"").trim(),percent=/^\d{1,3}$/.test(value)&&+value>0&&+value<100?+value:null;
 return "дегенеративно изменён "+location+(o.gmm?" с множественными участками сужения просвета":percent!=null?" с сужением просвета":"")+(percent!=null?" до "+percent+"%":"");
}
function graftMorphText(name,o,occlusion,patent,parts,phys){
 const degeneration=graftDegeneration(o);
 const string=o.gstr&&!occlusion;
 if(!degeneration&&!string)return null;
 const findings=[...(patent&&!string?["проходим"]:[]),...(degeneration?[degeneration]:[])];
 const sentences=[];
 if(findings.length)sentences.push(name+" "+findings.join(", "));
 if(string)sentences.push(name+" нитевидно сужен на всём протяжении");
 if(parts.length)sentences.push(cap(parts.join(", ")));
 return sentences.join(". ")+phys+".";
}
function gtxtS(k,o,t,it,occ,q,OK,fi){const ns=q.ns,nm=x=>BNm(x),p=[];let gst=fi.length>0||!isNaN(o.va)||o.gstr||o.gdm;
if(o.unev)p.push("неровность контуров");it.forEach(x=>p.push(/^от устья/.test(x.t)?x.t:"проксимальный сегмент "+x.t));
if(!occ&&!isNaN(o.va))p.push(`анастомоз с ${nm(k)} стенозирован до ${o.va}%`);
let stop=occ?0:ns.length;if(!occ)q.L.forEach((x,i)=>{if(stop<=i)return;const sg=`межанастомозный сегмент ${nm(ns[i])}–${nm(x.k)}`;if(x.oc){p.push(sg+" окклюзирован");stop=i+1;return}if(!isNaN(x.sv)){p.push(`${sg} стенозирован до ${x.sv}%`);gst=true}if(!isNaN(x.av)){p.push(`анастомоз с ${nm(x.k)} стенозирован до ${x.av}%`);gst=true}});
if(occNeedsSite(o))p.push(OCC_DRAFT);
const patent=!p.length&&!(o.th&&!o.ths)&&!(o.gdm&&+o.gmp>=100);
if(patent&&!o.gdm&&!o.gstr)p.push("шунт проходим на всем протяжении");
const gok=!gst||o.gsat,fed=ns.slice(0,stop).map(nm).concat(stop?A.filter(a=>!ns.includes(a.k)&&a.k!="tr"&&vis(a.k)).filter(a=>{const z=R(row(a.k));return isOc(z)&&z.col=="g"&&z.gsrc==k&&graftPerfusionRelation(k,a.k)!="collateral"&&!(OK&&z.ot=="a")}).map(a=>BNm(a.k)):[]),rest=ns.slice(stop).map(nm);
if(!occNeedsSite(o)&&fed.length&&(gok||o.gdi))p.push(`по шунту ${gok?"удовлетворительно ":""}контрастиру${PLF(fed.length,"е","ю")}тся ${o.gdi?(PLF(fed.length,"диффузно измененная ","диффузно измененные ")):""}${j(fed)}`);
if(rest.length&&stop>0)p.push(`${j(rest)} по шунту не контрастиру${PLF(rest.length,"е","ю")}тся`);
const name=t==="МКШ"&&LS.pz?.lvga&&(gRightTarget()||k==="pm")
 ?cap(gNm(k,false,false))
 :"Секвенциальный "+(gRightTarget()&&t==="МКШ"?graftAbbr(k):t)+" к "+j(ns.map(nm));
const morph=graftMorphText(name,o,occ||occNeedsSite(o)||q.L.some(x=>x.oc),patent,p,physKagWording(physSummary(k,o)));if(morph)return morph+(o.timi?` Кровоток TIMI ${o.tm}.`:"");
return`${name}: ${p.join(", ")}${physKagWording(physSummary(k,o))}.`+(o.timi?` Кровоток TIMI ${o.tm}.`:"")}
function gtxt(k,RV){const r=$(`.grow[data-k=g_${k}]`),o=R(r),t=gtype(k),n=ag(k).n,OK=on("oks"),it=[];
const oci=[0,1,2].filter(i=>o.occ&&o.oc[i]),fi=[0,1,2].filter(i=>o.v[i]!=null&&!oci.includes(i));
const gs=lkG(o);
gs.forEach(g=>{const ii=g.filter(i=>fi.includes(i));if(!ii.length)return;const ix=g.filter(i=>!oci.includes(i)),lg=g.length>1;it.push({key:ii[0],ix,os:1,t:`${sp(ix,k)} ${lg?"на протяжении стенозирован "+(o.mlt?"с множественными участками стеноза":ii.length>1?"с участками стеноза":"с участком стеноза"):"стенозирован"} до ${lg&&ii.length>1?rngE(ii.map(i=>o.v[i])):Math.max(...ii.map(i=>o.v[i]))}%`})});
if(o.th&&!o.ths){const ix=o.tv.map((v,i)=>v!=null?i:-1).filter(i=>i>=0),mx=ix.length?Math.max(...ix.map(i=>o.tv[i])):null,jx=ix.length?ix:(fi.length?fi:[0]);it.push({key:jx[0],ix:jx,t:`${sp(jx,k)} визуализируется пристеночный тромбоз (TTG ${o.tg})${mx?`, суживающий просвет шунта до ${mx}%`:""}`})}
const occInStent=o.occ&&o.ocs;
if(o.stn){const si=[0,1,2].filter(i=>o.ss[i]),s=si.length?si:[0],pl=oldStentPlural(o),base=pl?"визуализируются установленные ранее стенты":"визуализируется установленный ранее стент";
it.push({key:s[0],ix:s,os:1,t:`${sp(s,k)} ${occInStent?`${pl?"визуализируются установленные ранее стенты с признаками тромбоза, окклюзированные":"визуализируется установленный ранее стент с признаками тромбоза, окклюзированный"} ${o.ocsg=="e"?"от проксимального края":"в "+N2[+o.ocsg]+" сегменте"}${OK&&o.ot=="a"?" (острая окклюзия, кровоток TIMI 0)":""}`:o.th&&o.ths?`${base} с признаками пристеночного тромбоза`:`${base} ${o.rs?(o.rv.trim()?"с рестенозом до "+o.rv+"%":"с рестенозом, степень не указана"):"без признаков рестеноза"+(OK?" и тромбоза":"")}`}`})}
if(oci.length&&!occInStent)it.push({key:o.oost?-1:oci[0],ix:oci,t:`${o.oost?"от устья":sp(oci,k)} окклюзирован${OK&&o.ot=="a"?" (острая окклюзия, кровоток TIMI 0)":""}`});
it.sort((x,y)=>x.key-y.key);if(o.ost){const f=it.find(x=>x.os&&x.ix.includes(0))||it.find(x=>x.os);if(f)f.t="от устья "+f.t}
const occ=oci.length||occInStent,p=[];const SQq=SQ(k);if(SQq)return gtxtS(k,o,t,it,occ,SQq,OK,fi);
if(o.unev)p.push("неровность контуров");it.forEach(x=>p.push(x.t));
if(!isNaN(o.va))p.push(fi.length?`в области ${t=="МКШ"?"":"дистального "}анастомоза – до ${o.va}%`:`в области ${t=="МКШ"?"":"дистального "}анастомоза стенозирован до ${o.va}%`);
if(occNeedsSite(o))p.push(OCC_DRAFT);
const patent=!occNeedsSite(o)&&!fi.length&&!occ&&isNaN(o.va)&&!(o.th&&!o.ths)&&!(o.gdm&&+o.gmp>=100);
if(patent&&!o.gdm&&!o.gstr)p.push("шунт проходим на всем протяжении");
const RVL0=(RV||[]),RVL=RVL0.some(x=>!/^стенотического поражения не выявлено/.test(x.t)||gfdOn(x.k))?RVL0:[],rvD=x=>/^стенотического поражения не выявлено/.test(x.t)?"":" ("+x.t.replace(/\.$/,"")+")",rvS=RVL.find(x=>x.k==k),rvB=RVL.filter(x=>x.k!=k),n0=rvB.length&&R(row(k)).occ?"дистальные отделы "+n:n+(rvS?rvD(rvS):"");const gst=fi.length||!isNaN(o.va)||o.gstr||o.gdm,gok=!gst||o.gsat,fed=[n0].concat(rvB.map(x=>BNm(x.k)+rvD(x))).concat(A.filter(a=>a.k!=k&&a.k!="tr"&&vis(a.k)).filter(a=>{const q=R(row(a.k));return isOc(q)&&q.col=="g"&&q.gsrc==k&&graftPerfusionRelation(k,a.k)!="collateral"&&!(OK&&q.ot=="a")}).map(a=>BNm(a.k)));if(!occNeedsSite(o)&&!occ&&(gok||o.gdi||o.grt||RVL.length))p.push(o.grt&&o.grtb==k?`по шунту ${gok?"удовлетворительно ":""}контрастируются ${o.gdi?"диффузно измененные ":""}дистальные отделы ${j(fed)}${fed.length>1?",":" и"} ретроградно – проксимальные отделы ${n}`:`по шунту ${gok?"удовлетворительно ":""}контрастиру${PLF(fed.length,"е","ю")}тся ${o.gdi?"диффузно измененная ":""}${j(fed)}${o.grt&&o.grtb?" и ретроградно "+(o.grtb.includes("#")?G3[+o.grtb.split("#")[1]]+" треть "+n:o.grtb==k?n:BNm(o.grtb)):""}`);
const morph=graftMorphText(cap(gNm(k,false,false)),o,occ||occNeedsSite(o),patent,p,physKagWording(physSummary(k,o)));if(morph)return morph+(o.timi?` Кровоток TIMI ${o.tm}.`:"");
return`${cap(gNm(k,false,false))}: ${p.join(", ")}${physKagWording(physSummary(k,o))}.`+(o.timi?` Кровоток TIMI ${o.tm}.`:"")}
