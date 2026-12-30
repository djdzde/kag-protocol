function IVD(k,mk){let d=$(`#ivd .ivk[data-k="${k}"]`);if(!d&&mk){d=document.createElement("div");d.className="ivk";d.dataset.k=k;d.innerHTML=IVF.map(f=>`<input class="iv_${f}">`).join("");{const m0=$$("#ivd .ivk .iv_mod").map(x=>x.value).find(Boolean);if(m0&&!IVSPLIT().includes(k))$(".iv_mod",d).value=m0}$("#ivd").append(d)}return d}
function IVG(k){const d=IVD(k);const g=f=>d?$(".iv_"+f,d).value.trim():"";const n=f=>{const v=g(f).replace(",",".");if(v==="")return NaN;if((f=="rpd"||f=="rdd")&&/^\d{2}$/.test(v))return +v/10;return parseFloat(v)};return{d,dia:IVDIA(g("dia")),rpd:n("rpd"),rpa:n("rpa"),rdd:n("rdd"),rda:n("rda"),la:n("la"),mla:n("mla"),ca:n("ca"),pl:g("pl"),x:IVX.filter(x=>g("x_"+x[0])=="1").map(x=>x[0]),msa:n("msa")}}
// A manually measured post-imaging diameter, never a nominal implant size.
function IVDIA(raw){
 const s=String(raw||"").trim();
 if(!s)return "";
 const number=raw=>{
  let v=raw.trim();
  if(/^\d{2}$/.test(v))v=v[0]+","+v[1];
  else if(/^\d$/.test(v))v+=",0";
  if(!/^\d{1,2}[,.]\d{1,2}$/.test(v)||!(Number(v.replace(",","."))>0))return "";
  return v.replace(".",",");
 };
 const parts=/^\d{4}$/.test(s)?[s.slice(0,2),s.slice(2)]:s.split(/[-–—]/);
 if(parts.length>2)return "";
 const values=parts.map(number);
 if(values.some(v=>!v)||values.length===2&&Number(values[0].replace(",","."))>Number(values[1].replace(",",".")))return "";
 return values.join("–");
}
function IVdiaMark(input){
 const bad=!!input.value.trim()&&!IVDIA(input.value);
 input.setAttribute("aria-invalid",String(bad));
 input.title=bad?"Укажите диаметр или возрастающий диапазон, например 35 или 3537":"";
}
function IVN(x){return String(Math.round(x*10)/10).replace(".",",")}window.IVN=IVN;
function ivPre_(k){const d=IVD(k);return !!d&&["rpd","rpa","rdd","rda","mla","ca","pl","x_rup","x_ero","x_nod","x_thr"].some(f=>$(".iv_"+f,d).value.trim()!=="")}
function IVCLUSTERS(){
 const raw=$("#ivsplit")?.value||"";
 if(!raw)return [];
 if(!raw.startsWith("["))return [raw.split(",").filter(Boolean)];
 try{return JSON.parse(raw)}catch(_){return []}
}
const IVSPLIT=()=>IVCLUSTERS().flat();
const IVCLUSTER=k=>IVCLUSTERS().find(g=>g.includes(k));
const IVCHIP=k=>IVCLUSTER(k)?k:IVGROUP(k)?.ks.find(key=>!IVCLUSTER(key))||k;
function IVCANJOIN(group,cluster){
 if(!group||!cluster)return false;
 const active=cluster.filter(IVGROUP);
 return active.length>1&&active.every(key=>group.ks.includes(key));
}
const IVGROUP=k=>$('.draft14')?.dualIVGroups?.find(x=>x.ks.includes(k))||(window.IVL||[]).find(x=>x.ph==="pre"&&x.ks.includes(k));
function IVOC(){return on("oct")&&!on("ivus")}
function IVEXP(k){const v=IVG(k);const r=[v.rpa,v.rda].filter(x=>!isNaN(x));if(isNaN(v.msa))return{msa:NaN,ex:NaN,thr:NaN,ok:null,dia:v.dia};const ex=r.length?v.msa/(r.reduce((a,b)=>a+b,0)/r.length)*100:NaN,thr=k=="tr"?12:IVOC()?4.5:5.5,ok=!(v.msa<thr)&&!(ex<80);return{msa:v.msa,ex,thr,ok,dia:v.dia}}
window.IVD=IVD;window.IVG=IVG;window.IVEXP=IVEXP;
const NRD=[["ntg","нитроглицерин","мкг","200"],["pap","папаверин","мг",""],["nip","нитропруссид натрия","мкг",""],["adr","адреналин","мкг",""]],NRK={sf:"slow-flow · TIMI II",n1:"no-reflow · TIMI I",n0:"no-reflow · TIMI 0"};window.NRD=NRD;
const GpTimiGrade=v=>/^[0-3]$/.test(v??"")?Number(v):null;
// Live pending state is independent of whether the generator could render a
// procedure (including a deleted last implant, a failed pass or an early return).
function GpTimiInputs(activeOnly=true){
 const entries=$$("#evts .evt[data-t=gp]").map(d=>["x"+d.dataset.seq,d]);
 if(!activeOnly||on("oks"))for(const d of $$(activeOnly?".srow .acs:not([hidden])":".srow .acs"))if($(".gp",d)?.checked)entries.push(["gp-"+d.closest(".srow").dataset.k,d]);
 return entries.flatMap(([id,d])=>{const grade=GpTimiGrade($(".gptimi",d)?.value);return grade==null?[]:[{id,grade,target:$(".gptarget",d)?.value||"",route:$(".gproute",d)?.value||"",order:$(".evo,.gpo",d)?.value||"",link:d.dataset.nrof||""}]});
}
const GpTimiElement=id=>id.startsWith("gp-")?$(`.srow[data-k="${id.slice(3)}"] .acs`):$(`#evts .evt[data-t=gp][data-seq="${id.slice(1)}"]`);
const GP_TIMI_NOTICE="IIb/IIIa: уточните артерию для финального TIMI и место события на ленте либо снимите значение (—).";
function GpTimiPin(d,plan,k){
 const target=$(".gptarget",d),route=$(".gproute",d);
 if(target)target.value=k||"";
 if(route)route.value=k&&plan?.routes[k]||"";
}

function EVADD(t_,k,ix){const d=document.createElement("div");d.className="evt";d.dataset.t=t_;d.dataset.seq=++SEQ;
if(t_=="ta"){const ks=SRL().filter(x=>!x.classList.contains("hid")).map(x=>x.dataset.k),EL=(window.EVL||[]).filter(x=>x.prim||(x.d&&x.d.isConnected)),last=EL.filter(x=>x.t=="ta").pop(),k0=k||(last&&last.k)||ks.find(q=>{const r_=row(q);return r_&&R(r_).occ})||ks[0]||"pm";
d.innerHTML=`<input class="evo"><input class="evk"><input class="evi"><input class="eva" value="умеренное"><input type="checkbox" class="evm"><input class="tat"><input class="tae">`;$(".evk",d).value=k0;let i0=ix!=null?ix:0;if(ix==null){const r_=row(k0);if(r_){const o=R(r_),a=[0,1,2].filter(i=>o.occ&&o.oc[i]);i0=a.length?Math.min(2,a[a.length-1]+1):0}}$(".evi",d).value=i0}
else if(t_=="pf"||t_=="ra"){const le=$$(".srow:not(.hid) .ent:not(.bap)").pop(),k0=k||(le?le.closest(".srow").dataset.k:"pm"),F=t_=="pf"?["pfi","pfe","pfr","t_inf","v_infb","v_infp","v_inft","t_prot","v_prot","t_pap","v_papz","v_papp","t_emb","v_emb","t_coil","v_coil"]:["rai","rab","ran","ras","raw","rwb"];d.innerHTML=`<input class="evo"><input class="evk">`+F.map(f=>`<input class="${f}">`).join("");$(".evk",d).value=k0;const st=(c,v)=>{$("."+c,d).value=v};if(t_=="pf"){st("pfi","2");st("pfe","2");st("pfr","ok")}else{let ix="1";if(le&&le.closest(".srow").dataset.k==k0){const a=$$(".es",le).map((x,i)=>x.checked?i:-1).filter(i=>i>=0);if(a.length)ix=a.join(",")}st("rai",ix);st("rab","1.5");st("raw","f")}}
else if(t_=="ca"){d.innerHTML=`<input class="evo"><input class="cam" value="as"><input class="cas" value="1"><input class="calucas">`}
else if(t_=="ac"){
 const initial=kagAccesses().at(-1), vessel=accessVessel(initial.a);
 const other=vessel.replace(/^(правой|левой)/,vessel.startsWith("прав")?"левой":"правой");
 const preferred=AC.findIndex(a=>a[1]===other), used=ACL().map(a=>a.site);
 const choices=[preferred<0?3:preferred,...ACO()];
 const ia=kagExtraAccesses().length?choices.find(site=>!used.includes(site))??choices[0]:choices[0];
 const oc=$$("#arts .row").filter(r=>!r.hidden&&!r.classList.contains("hid")&&R(r).occ).map(r=>ag(r.dataset.k).sys).filter(x=>x==="L"||x==="R");
 const last=$$(".srow:not(.hid) .ent:not(.bap)").at(-1), sys=last?procedureSystem(last.closest(".srow").dataset.k):"L";
 const anomalous=KAGAnatomy.hasRecords();if(anomalous)d.dataset.actualOstium="1";
 const goal=oc.length?"b":"s", basin=anomalous?UNRESOLVED_ACTUAL_OSTIUM:goal==="b"?(oc[0]==="L"?"R":"L"):sys;
 d.innerHTML=`<input class="evo"><input class="ada" value="${ia}"><input class="adf" value="${esc_(initial.size||"6")}"><input class="adm" value="${goal}"><input class="adc"><input class="ado" value="${basin}"><input class="adom"><input class="adl" value="${KAGAnatomy.hasRecords()?"":"1"}"><input class="ads" value="${!kagExtraAccesses().length&&on("as")?"1":""}"><input class="adx" value=""><input class="ara" value="${initial.site}"><input class="arf" value="7"><input class="adgf" value="">`;
}
else if(t_=="nr"){const le=$$(".srow:not(.hid) .ent:not(.bap)").pop(),k0=k||(le?le.closest(".srow").dataset.k:"pm");d.innerHTML=`<input class="evo"><input class="evk"><input class="nrk" value="sf"><input class="nrm" value="1"><input class="nrr" value="3">`+NRD.map(x=>`<input class="d_${x[0]}"><input class="v_${x[0]}" value="${x[3]}">`).join("");$(".evk",d).value=k0}
else if(t_=="de"){const le=$$(".srow:not(.hid) .ent:not(.bap)").pop(),k0=k||(le?le.closest(".srow").dataset.k:"pm");d.innerHTML=`<input class="evo"><input class="evk"><input class="dei" value="b">`;$(".evk",d).value=k0}
else d.innerHTML=`<input class="evo"><input class="gptimi"><input class="gptarget"><input class="gproute"><select class="gpd"><option value="Интегрилина">Интегрилин<option value="Эптифибатида">Эптифибатид</select>`;
if(t_=="pf")PRESSURES.apply(d);$("#evts").append(d);return{id:"x"+d.dataset.seq,d}}
window.EVADD=EVADD;
function EVPOP(id){let p=$("#evpop");if(p)p.remove();const x=(window.EVL||[]).find(z=>z.id==id);if(!x)return;const pill=$(`#stline .mb.ev[data-seq="v-${id}"]`);p=document.createElement("div");p.id="evpop";
const sr=x.prim?$(`.srow[data-k=${x.k}]`):null,seg=(cls,opts,cur)=>`<span class="seg">${opts.map(([v,l])=>`<button class="sm${String(v)==String(cur)?" on":""}" data-${cls}="${v}" tabindex="-1">${l}</button>`).join("")}</span>`,AM=[["большое","большое"],["умеренное","умеренное"],["небольшое","небольшое"],["","не получено"]];
let h="";if(["pf","ca","ra","nr","ac","ta","gp","de"].includes(x.t)){const d=x.d,g=c=>{const value=$("."+c,d)?.value||"";return c==="ado"?accessOstium(value):value},ks=SRL().filter(z=>!z.classList.contains("hid")).map(z=>z.dataset.k),SG=(f,opts,cls)=>`<div class="e2sg${cls?" "+cls:""}" style="grid-template-columns:repeat(${opts.length},auto)">${opts.map(o=>`<button class="${g(f)==o[0]?"on":""}" data-nk="${f}" data-nv="${o[0]}" tabindex="-1">${o[1]}</button>`).join("")}</div>`,MS=(f,opts)=>{const cur=(g(f)||"").split(",");return`<div class="e2sg" style="grid-template-columns:repeat(${opts.length},auto)">${opts.map(o=>`<button class="${cur.includes(o[0])?"on":""}" data-nm="${f}" data-nv="${o[0]}" tabindex="-1">${o[1]}</button>`).join("")}</div>`},IN=(f,u,w,ck)=>`<label class="e2f" style="width:${w||64}px"><input data-nf="${f}"${ck?` data-ck="${ck}"`:""} value="${g(f)}" inputmode="decimal"><i>${u}</i></label>`,CK=(f,nm,cells)=>`<label class="e2ck"><input type="checkbox" data-nf="${f}"${g(f)=="1"?" checked":""}><span>${nm}</span></label>${cells.join("")}${"<span></span>".repeat(3-cells.length)}`,ART=`<select class="evks">${ks.map(q=>`<option value="${q}"${q==x.k?" selected":""}>${BNm(q)}`).join("")}</select>`,TT={pf:["#9c2b2b","Перфорация"],ca:["#3a1515","Остановка кровообращения"],ra:["#5e6b7a","Ротационная атерэктомия"],nr:["#6f7680","No-reflow / slow-flow"],de:["#9c2b2b","Дистальная эмболизация"],ac:["#2e7d6b",g("adx")=="r"?"Замена интродьюсера":"Дополнительный доступ"],ta:["#5d6873",x.prim?"Тромбаспирация":(window.EVL||[]).filter(z=>z.t=="ta").indexOf(x)>0?"Повторная тромбаспирация":"Тромбаспирация"],gp:["#5d6873","Блокатор IIb/IIIa"]}[x.t],SEC=(l,c)=>`<div class="e2s"><div class="e2l">${l}</div>${c}</div>`;let b="";
if(x.t=="pf")b=SEC("Локализация",`<div class="e2r">${ART}${SG("pfi",[["0","П"],["1","С"],["2","Д"],["t","терм. отделы"]])}</div>`)+SEC(`Ellis <button class="eli" tabindex="-1" title="классификация Ellis — нажмите">ⓘ</button>`,SG("pfe",[["1","I"],["2","II"],["3","III"],["3cs","III-CS"]],"full"))+SEC("Лечение",`<div class="e2tb">${CK("t_inf","Инфляция БК",[IN("v_infb","мм",0,"t_inf"),IN("v_infp","атм",0,"t_inf"),IN("v_inft","мин",0,"t_inf")])}${CK("t_prot","Протамин",[IN("v_prot","мг",0,"t_prot")])}${CK("t_pap","Papyrus",[IN("v_papz","мм",0,"t_pap"),IN("v_papp","атм",0,"t_pap")])}${CK("t_emb","Микроэмболы",[IN("v_emb","мкм",0,"t_emb")])}${CK("t_coil","Спирали",[IN("v_coil","мм",0,"t_coil")])}</div>`)+SEC("Экстравазация на контроле",SG("pfr",[["ok","нет"],["less","уменьшилась"],["min","минимальная"],["keep","сохраняется"]],"full"));
else if(x.t=="ca")b=SEC("Механизм",SG("cam",[["as","остановка сердца"],["vf","ФЖ"]],"full"))+SEC("Массаж сердца",`<label class="e2sw"><input type="checkbox" role="switch" data-nf="calucas"${g("calucas")=="1"?" checked":""}><span aria-hidden="true"></span>LUCAS</label>`)+SEC("Исход",`<label class="e2sw"><input type="checkbox" data-nf="cas"${g("cas")=="1"?" checked":""}><span></span>синусовый ритм восстановлен</label>`);
else if(x.t=="ac"){
 const a=AC[+g("ada")]||AC[1],anomalous=KAGAnatomy.hasRecords(),actual=anomalous||recordedActualAccess(d),basin=actual?g("ado"):g("ado")||"L";
 const graftBasins=grafts().map(q=>["G"+q.k,BNm("g_"+q.k)]);
 const collateral=actual?anomalyCollateralTarget(basin):$$("#arts .row").find(r=>!r.hidden&&!r.classList.contains("hid")&&R(r).occ&&ag(r.dataset.k).sys!==basin);
 const installed=pciAccessPlan().before.get(d.dataset.seq)||[];
 const options=(cur,sites=ACO())=>accessOptions({current:cur,allowed:sites});
 const mode=`<div class="e2s">${SG("adx",[["","дополнительный доступ"],["r","замена интродьюсера"]],"full acx")}</div>`;
 const left=separateOstia()?Object.entries(LEFT_OSTIA).map(([key,k])=>[key,AN(k)]):[["L","ЛКА"]];
 const entries=anomalous?KAGAnatomy.ostia().map(o=>[o.key,kagOstiumLabel(o)]).concat(graftBasins):null;
 const entryPills=entries&&`<div class="kag-pci-ostia">${entries.map(([value,label])=>`<button type="button" class="sm${basin===value?" on":""}" data-nk="ado" data-nv="${esc_(value)}" aria-pressed="${basin===value}">${esc_(label)}</button>`).join("")}</div>`;
 const target=SEC(actual||separateOstia()?"Устье":"Бассейн",(entryPills||SG("ado",left.concat([["R","ПКА"]],graftBasins)))
  +(unresolvedAccessOstium(d)?`<div class="hint">${accessOstiumNotice(d)}</div>`:""));
 const defaultGuide=actual?"":defCat(basin);
 const guide=(f="")=>SEC("Проводниковый катетер",`<div class="e2r">
  <label class="e2f" style="width:150px"><input data-nf="adc" list="catl" autocomplete="off" aria-label="Проводниковый катетер" value="${esc_(g("adc")||defaultGuide)}" placeholder="${esc_(actual?"Модель":defaultGuide)}"></label>
  <button type="button" class="sm" data-ed="cat" title="Изменить список проводниковых катетеров" aria-label="Изменить список проводниковых катетеров">✎</button>${f}</div>`);
 if(g("adx")==="r"){
  const rf=g("arf")||"7", current=g("ara")||kagAccesses().at(-1).site;
  const valid=installed.includes(+current);
  const placeholder=valid?"":'<option value="" selected disabled>Выберите установленный доступ</option>';
  b=mode+SEC("Доступ",`<div class="e2r"><select class="evks acsel" data-access-context="pci-exchange" data-nf="ara" style="width:200px">${placeholder}${options(current,[...new Set(installed)])}</select><span class="l" style="margin:0 6px;color:var(--mut)">новый интродьюсер</span>${IN("arf","F",64)}</div>`)
   +target+guide(`<label class="e2f" style="width:64px;margin-left:6px"><input data-nf="adgf" value="${g("adgf")}" placeholder="${rf}" inputmode="decimal" title="размер проводникового катетера; пусто — как у интродьюсера"><i>F</i></label>`);
 }else{
  b=mode+SEC("Доступ",`<div class="e2r"><select class="evks acsel" data-access-context="pci-extra" data-nf="ada" style="width:200px">${options(g("ada"))}</select>${IN("adf","F",64)}${a[2]==="f"?`<label class="e2sw" style="margin-left:6px"><input type="checkbox" data-nf="ads"${g("ads")==="1"?" checked":""}><span></span>AngioSeal</label>`:""}</div>`)
   +SEC("Цель",SG("adm",[["s","поддержка"],["b","билатеральное контрастирование"]].concat(kagAccesses().at(-1).a[2]==="r"?[["sp","спазм"]]:[]),"full"))
   +target+guide();
  if(g("adm")==="b"&&collateral){
   const source=anomalous?procedureSystemName(basin):basin==="L"?"ЛКА":basin==="R"?"ПКА":isLeftOstium(basin)?AN(LEFT_OSTIA[basin]):BNm("g_"+basin.slice(1));
   b+=SEC("Коллатерали",`<label class="e2sw"><input type="checkbox" data-nf="adl"${g("adl")==="1"?" checked":""}><span></span>дистальное русло ${BNm(collateral.dataset.k)} по коллатералям из ${source}</label>`);
  }
 }
}
else if(x.t=="ta"){if(!x.prim)["tat","tae"].forEach(c=>{if(!$("."+c,d)){const i=document.createElement("input");i.className=c;d.append(i)}});const SGd=(at,opts,cur)=>`<div class="e2sg full" style="grid-template-columns:repeat(${opts.length},auto)">${opts.map(o=>`<button class="${String(o[0])==String(cur)?"on":""}" data-${at}="${o[0]}" tabindex="-1">${o[1]}</button>`).join("")}</div>`;if(x.prim)b=SEC("Получено",SGd("eam",AM.slice(0,2),$(".thr2",sr).value))+`<div class="e2s"><div class="e2l" style="text-transform:none;letter-spacing:0;font-weight:400">Из строки артерии ${BNm(x.k)}: ${(x.ix||[]).map(i=>["проксимальная","средняя","дистальная"][i]).join(", ")} ${x.k=="tr"?"сегмент":"треть"} — по карточке окклюзии / тромбоза.</div></div>`+SEC("Кровоток после аспирации",SGd("ptat",[["","—"],["0","TIMI 0"],["1","I"],["2","II"],["3","III"]],$(".ptat",sr).value))+SEC("Дистальная эмболизация",SGd("ptae",[["","—"],["n","нет"],["y","есть"]],$(".ptae",sr).value));else b=SEC("Артерия",`<div class="e2r">${ART}<div class="e2sg" style="grid-template-columns:repeat(3,auto);margin-left:6px">${[[0,"П"],[1,"С"],[2,"Д"]].map(o=>`<button class="${String(o[0])==$(".evi",x.d).value?"on":""}" data-eix="${o[0]}" tabindex="-1">${o[1]}</button>`).join("")}</div></div>`)+SEC("Получено",SGd("eam",AM,$(".eva",x.d).value))+SEC("Миграция",`<label class="e2sw" title="Миграция тромба = дистальная эмболизация: включение ставит перед этой ТА на ленту карточку «дистальная эмболизация» (та же артерия); если такая карточка стоит прямо перед ТА — тумблер включён сам"><input type="checkbox" class="evms"${(window.DEADJ||{})[x.id]?" checked":""}><span></span>миграция тромба (дистальная эмболизация)</label>`)+SEC("Кровоток после аспирации",SG("tat",[["","—"],["0","TIMI 0"],["1","I"],["2","II"],["3","III"]],"full"))+SEC("Дистальная эмболизация",SG("tae",[["","—"],["n","нет"],["y","есть"]],"full"))}
else if(x.t=="gp"){const gd=x.prim?sr:x.d,gv=$(".gpd",gd).value,grade=($(".gptimi",gd)||{}).value||"",plan=x.gpPlan;
const choose=GpTimiGrade(grade)!=null&&plan?.choices.length&&(plan.choices.length>1||!plan.target);
const target=!choose?"":plan.choices.length===1?SEC("Артерия",`<button type="button" class="sm" data-gptarget="${plan.choices[0]}">Выбрать ${esc_(BNm(plan.choices[0]))}</button>`):SEC("Артерия",`<select class="gp-timi-target" aria-label="Артерия для финального TIMI"><option value="">Не указана</option>${plan.choices.map(k=>`<option value="${k}"${k===plan.target?" selected":""}>${esc_(BNm(k))}</option>`).join("")}</select>`);
const unresolved=GpTimiGrade(grade)!=null&&(!plan?.target||plan.pending)?`<div class="hint" role="alert">Финальный TIMI не учтён. ${esc_(GP_TIMI_NOTICE)} Копирование протокола ЧКВ недоступно.</div>`:"";
b=SEC("Препарат",`<div class="e2sg full" style="grid-template-columns:repeat(2,auto)">${[["Интегрилина","Интегрилин"],["Эптифибатида","Эптифибатид"]].map(o=>`<button class="${o[0]==gv?"on":""}" data-egd="${o[0]}" tabindex="-1">${o[1]}</button>`).join("")}</div>`)+SEC("Финальный TIMI",`<div class="e2sg full" style="grid-template-columns:repeat(5,auto)" role="group" aria-label="Финальный TIMI">${[["","—"],["0","TIMI 0"],["1","TIMI I"],["2","TIMI II"],["3","TIMI III"]].map(([v,label])=>`<button type="button" class="${v===grade?"on":""}" data-gptimi="${v}" aria-pressed="${v===grade}"${v===""?' aria-label="Не задан"':""}>${label}</button>`).join("")}</div>`)+target+unresolved+`<div class="e2s"><div class="e2l" style="text-transform:none;letter-spacing:0;font-weight:400">Перетащите капсулу на ленте, чтобы указать момент начала инфузии.</div></div>`}
else if(x.t=="de"){const og_=$$("#evts .evt[data-t=gp]").some(z=>z.dataset.nrof!==x.id)||$$(".srow:not(.hid) .acs:not([hidden]) .gp").some(z=>z.checked),lk_=!!$(`#evts .evt[data-t=gp][data-nrof="${x.id}"]`);b=SEC("Артерия",`<div class="e2r">${ART}</div>`)+SEC("Где",SG("dei",[["b","в бассейне"],["t","терм. отделы"],["s","ветвь < 2 мм"]],"full"))+SEC("Дополнительно",`<div class="e2sg" style="grid-template-columns:auto"><button class="${lk_?"on":""}" data-nrgp="1" tabindex="-1"${og_&&!lk_?' disabled title="инфузия IIb/IIIa уже начата раньше"':' title="начать инфузию блокатора IIb/IIIa сразу после этого события — в протоколе: «…, в связи с чем начата внутривенная инфузия…»"'}>IIb/IIIa — начать инфузию</button></div><div class="e2sg" style="grid-template-columns:auto;margin-left:6px"><button class="${(window.DEPDJ||{})[x.id]?"on":""}" data-deta="1" tabindex="-1" title="поставить тромбаспирацию из этой артерии сразу после события — в протоколе: «…, в связи с чем выполнена мануальная тромбаспирация…»">Тромбаспирация</button></div>`)}
else if(x.t=="nr")b=SEC("Феномен",SG("nrk",[["sf","slow-flow · TIMI II"],["n1","no-reflow · TIMI I"],["n0","no-reflow · TIMI 0"]],"full"))+SEC("Артерия",`<div class="e2r">${ART}<label class="e2sw" style="margin-left:6px"><input type="checkbox" data-nf="nrm"${g("nrm")=="1"?" checked":""}><span></span>механические причины исключены</label></div>`)+SEC("Интракоронарно",`<div class="e2tb" style="grid-template-columns:1fr 84px 1px 1px">${NRD.map(z=>CK("d_"+z[0],z[1].replace(/^./,c=>c.toUpperCase()),[IN("v_"+z[0],z[2],84,"d_"+z[0])]).replace(/(<span><\/span>){2}$/,"<span></span><span></span>")).join("")}</div>`)+SEC("Результат",SG("nrr",[["3","TIMI III"],["2","TIMI II"],["0","без эффекта"]],"full"))+SEC("Дополнительно",`<div class="e2sg" style="grid-template-columns:auto"><button class="${$(`#evts .evt[data-t=gp][data-nrof="${x.id}"]`)?"on":""}" data-nrgp="1" tabindex="-1" title="начать инфузию блокатора IIb/IIIa сразу после этого события">IIb/IIIa — начать инфузию</button></div>`);
else b=SEC("Локализация",`<div class="e2r">${ART}${MS("rai",[["0","П"],["1","С"],["2","Д"]])}</div>`)+SEC("Бор, мм",SG("rab",["1.25","1.5","1.75","2.0","2.15","2.25","2.38","2.5"].map(v=>[v,v.replace(".",",")]),"full"))+SEC("Параметры",`<div class="e2r"><span class="e2k">проходов</span>${IN("ran","",52)}<span class="e2k">скорость</span>${IN("ras","об/мин",130)}</div>`)+SEC("Проводник",SG("raw",[["f","RotaWire Floppy"],["e","Extra Support"]],"full"))+(x.k=="tr"?SEC("RotaWire в",(()=>{const cv=g("rwb")||(window.RWA||{})[x.id]||"pm";return`<div class="e2sg" style="grid-template-columns:repeat(2,auto)">${[["pm","ПМЖВ"],["ov","ОВ"]].filter(o=>lmWireTargets().includes(o[0])).map(o=>`<button class="${cv==o[0]?"on":""}" data-nk="rwb" data-nv="${o[0]}" tabindex="-1" title="куда провести RotaWire при ротации в стволе (по умолчанию — ветвь стента из ствола)">${o[1]}</button>`).join("")}</div>`})()):"");
const op=LS.evtx==1;h=`<div class="e2h"><span class="e2d" style="background:${TT[0]}"></span><b>${TT[1]}</b><button class="sm" data-evx="1" title="закрыть">×</button></div><div class="e2b">${b}</div>${op?`<div class="e2pv"><u>В протоколе</u><span class="pvw">${(window.EVTXT||{})[x.id]||""}</span></div>`:""}<div class="e2ft"><button class="e2tg" data-evtx="1" tabindex="-1">${op?"▾ скрыть текст":"▸ текст в протоколе"}</button><span style="display:flex;gap:6px">${x.prim&&x.el&&x.el.value!==""?'<button class="sm" data-evback="1">↩ вернуть к стенту</button>':""}<button class="sm" data-evdel="1">✕ убрать</button></span></div>`}
else if(x.t=="nr"){const d=x.d,g=c=>($("."+c,d)||{}).value||"",ks=SRL().filter(z=>!z.classList.contains("hid")).map(z=>z.dataset.k);h=`<div class="evh"><span>Феномен no-reflow / slow-flow</span><button class="sm" data-evx="1" title="закрыть">×</button></div><div class="nrg"><span class="l">феномен</span>${seg("nrk",Object.entries(NRK),g("nrk"))}<span class="l">артерия</span><select class="evks">${ks.map(q=>`<option value="${q}"${q==x.k?" selected":""}>${BNm(q)}`).join("")}</select><span class="l"></span><label class="c"><input type="checkbox" class="nrc" data-nf="nrm"${g("nrm")=="1"?" checked":""}> механические причины исключены</label><span class="l">интракоронарно</span><span class="nrd">${NRD.map(z=>`<label class="c"><input type="checkbox" class="nrc" data-nf="d_${z[0]}"${g("d_"+z[0])=="1"?" checked":""}> ${z[1]}</label><input class="nrv" data-nf="v_${z[0]}" value="${g("v_"+z[0])}" inputmode="decimal" placeholder="доза"><span class="u">${z[2]}</span>`).join("")}</span><span class="l">результат</span>${seg("nrr",[["3","TIMI III"],["2","TIMI II"],["0","без эффекта"]],g("nrr"))}</div><div class="evf"><span></span><button class="sm" data-evdel="1">✕ убрать</button></div>`}
else if(x.t=="ta"){const ks=SRL().filter(z=>!z.classList.contains("hid")).map(z=>z.dataset.k);if(x.prim){h=`<div class="evh"><span>Тромбаспирация · ${BNm(x.k)}</span><button class="sm" data-evx="1" title="закрыть">×</button></div><div class="evr"><span class="l">получено</span>${seg("eam",AM.slice(0,2),$(".thr2",sr).value)}</div><div class="hint">Из строки артерии: ${(x.ix||[]).map(i=>["проксимальная","средняя","дистальная"][i]).join(", ")} ${x.k=="tr"?"сегмент":"треть"} — по карточке окклюзии / тромбоза. Перетащите капсулу, чтобы изменить момент.</div><div class="evf">${x.el.value!==""?'<button class="sm" data-evback="1">↩ вернуть к стенту</button>':"<span></span>"}<button class="sm" data-evdel="1">✕ убрать</button></div>`}
else{const d=x.d;h=`<div class="evh"><span>${(window.EVL||[]).filter(z=>z.t=="ta").indexOf(x)>0?"Повторная тромбаспирация":"Тромбаспирация"}</span><button class="sm" data-evx="1" title="закрыть">×</button></div><div class="evr"><span class="l">артерия</span><select class="evks">${ks.map(q=>`<option value="${q}"${q==x.k?" selected":""}>${BNm(q)}`).join("")}</select></div><div class="evr"><span class="l">${x.k=="tr"?"сегмент":"треть"}</span>${seg("eix",[[0,"П"],[1,"С"],[2,"Д"]],$(".evi",d).value)}</div><div class="evr"><span class="l">получено</span>${seg("eam",AM,$(".eva",d).value)}</div><div class="evr"><label class="c"><input type="checkbox" class="evms"${$(".evm",d).checked?" checked":""}> миграция тромба</label></div><div class="hint">${$(".evm",d).checked?"В протоколе: «На ангиограмме визуализируется миграция тромботических масс в …, в связи с чем выполнена повторная мануальная тромбаспирация…»":"Отметьте, если тромб мигрировал в другой отдел артерии."}</div><div class="evf"><span></span><button class="sm" data-evdel="1">✕ убрать</button></div>`}}
else{const g=x.prim?$(".gpd",sr):$(".gpd",x.d);h=`<div class="evh"><span>Блокатор IIb/IIIa</span><button class="sm" data-evx="1" title="закрыть">×</button></div><div class="evr"><span class="l">препарат</span>${seg("egd",[["Интегрилина","Интегрилин"],["Эптифибатида","Эптифибатид"]],g.value)}</div><div class="hint">Перетащите капсулу на таймлайне, чтобы указать момент начала инфузии.</div><div class="evf">${x.prim&&x.el.value!==""?'<button class="sm" data-evback="1">↩ вернуть к стенту</button>':"<span></span>"}<button class="sm" data-evdel="1">✕ убрать</button></div>`}
p.innerHTML=h;p.dataset.id=id;if(["pf","ca","ra","nr","ac","ta","gp","de"].includes(x.t))p.className="ev2";document.body.append(p);const r=(pill||$("#stline")).getBoundingClientRect();p.style.top=Math.min(r.bottom+6,innerHeight-p.offsetHeight-8)+"px";p.style.left=Math.max(8,Math.min(r.left,innerWidth-p.offsetWidth-8))+"px"}
window.EVPOP=EVPOP;
const esc_=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
function IVPOP(k,ph){let p=$("#evpop");if(p)p.remove();const d=IVD(k,1),pill=$(`#stline .ivch[data-ivk="${ph==="pre"?IVCHIP(k):k}"][data-ivph="${ph}"]`);p=document.createElement("div");p.id="evpop";p.className="ivpop";p.dataset.iv=k+"|"+ph;const m=IVOC()?"ОКТ":"ВСУЗИ",v=f=>$(".iv_"+f,d).value,PHD={rpd:"диаметр",rdd:"диаметр",rpa:"площадь",rda:"площадь",la:"площадь",mla:"площадь",ca:"дуга",msa:"площадь"},inp=(f,u)=>`<input class="ivi" data-f="${f}" value="${v(f)}" inputmode="decimal" placeholder="${PHD[f]||""}"><span class="u">${u}</span>`;let h;
if(ph=="pre"){const L=IVPL[on("oct")?"oc":"iv"];h=`<div class="evh"><span>${m} ${BNm(k)} · до</span><button class="sm" data-evx="1" title="закрыть">×</button></div><div class="ivr"><span class="l">катетер</span><span class="r"><select class="ivmod" data-f="mod"><option value="">–</option>${lst(IVOC()?"ocm":"ivm").map(x=>`<option${v("mod")==x?" selected":""}>${esc_(x)}</option>`).join("")}${v("mod")&&!lst(IVOC()?"ocm":"ivm").includes(v("mod"))?`<option selected>${esc_(v("mod"))}</option>`:""}</select><button class="sm" data-ed="${IVOC()?"ocm":"ivm"}" tabindex="-1" title="изменить список катетеров">✎</button></span><span class="l">референс прокс.</span><span class="r">${inp("rpd","мм")}${inp("rpa","мм²")}</span><span class="l">референс дист.</span><span class="r">${inp("rdd","мм")}${inp("rda","мм²")}</span><span class="l">MLA</span><span class="r">${inp("mla","мм²")}</span><span class="l">дуга кальция</span><span class="r">${inp("ca","°")}</span><span class="l">характер бляшки</span><span class="r"><select class="ivpl" data-f="pl"${v("pl")=="att"?` title="${IVATT}"`:""}><option value="">–</option>${L.map(x=>`<option value="${x[0]}"${x[0]=="att"?` title="${IVATT}"`:""}${v("pl")==x[0]?" selected":""}>${x[1]}</option>`).join("")}</select></span><span class="l">дополнительно</span><span class="r">${IVX.filter(x=>x[0]!="ero"||on("oct")).map(x=>`<label class="c"><input type="checkbox" class="ivx" data-f="x_${x[0]}"${v("x_"+x[0])=="1"?" checked":""}>${x[1]}</label>`).join("")}</span></div><div class="ivh ivatt"${v("pl")=="att"?"":" hidden"}>«С затуханием сигнала» — ${IVATT}.</div><div class="ivh">Пустые поля в текст не попадают.</div>`}
else{h=`<div class="evh"><span>${m} ${BNm(k)} · после</span><button class="sm" data-evx="1" title="закрыть">×</button></div><div class="ivr"><span class="l">MSA</span><span class="r">${inp("msa","мм² — минимальная площадь стента")}</span><label class="l" for="iv-post-dia">Диаметр</label><span class="r"><input id="iv-post-dia" class="ivi" data-f="dia" value="${esc_(v("dia"))}" inputmode="decimal" placeholder="3,5–3,7"><span class="u">мм</span></span></div><div class="ivres" hidden></div><div class="ivh">Экспансия = MSA / среднее референсных площадей просвета из «до». Без площадей референса не считается и не пишется.<br>Пороги: экспансия ≥ 80%; MSA ${k=="tr"?"ствола ЛКА > 12":IVOC()?"ОКТ > 4,5":"ВСУЗИ > 5,5"} мм².</div>`}
p.innerHTML=h;
const group=ph==="pre"&&IVGROUP(k);
if(group){
 const head=$(".evh",p),cluster=IVCLUSTER(k);
 const visible=cluster?[k]:group.ks.filter(key=>!IVCLUSTER(key));
 head.firstElementChild.textContent=m+" "+visible.map(BNm).join(" + ")+(group.dual&&group.after?" · после предилатации, до стента":group.bap?" · до БАП":" · до стента");
 if(cluster||visible.length>1){
  const controls=document.createElement("span");controls.className="ivactions";
  const btn=document.createElement("button");btn.className="sm";
  if(cluster){
   btn.dataset.ivjoin="1";btn.textContent="Соединить";
   btn.disabled=!IVCANJOIN(group,cluster);
   const hint=btn.disabled?"Соединить можно плашки, стоящие в одном месте ленты":"Объединить плашки без изменения текста";
   btn.title=hint;controls.title=hint;
  }else{
   btn.dataset.ivsplit="1";btn.textContent="Разделить";btn.title="Разделить плашку без изменения текста";
  }
  const close=$("[data-evx]",head);close.replaceWith(controls);controls.append(btn,close);
 }
 if(visible.length>1){
  const tabs=document.createElement("div");tabs.className="ivactions ivarteries";
  for(const key of visible){const btn=document.createElement("button");btn.className="sm"+(key===k?" ivselected":"");btn.dataset.ivartery=key;btn.textContent=BNm(key);tabs.append(btn)}
  head.after(tabs);
 }
 if(group.dual&&group.canAfter){
  const placement=document.createElement("div");placement.className="ivactions dualIVPlace";
  placement.setAttribute("role","group");placement.setAttribute("aria-label","Положение исследования относительно предилатации");
  for(const [value,title] of [["before","До предилатации"],["after","После предилатации"]]){
   const btn=document.createElement("button");btn.type="button";btn.className="sm";
   btn.dataset.dualIvPlace=value;btn.textContent=title;
   btn.setAttribute("aria-pressed",String((value==="after")===group.after));
   btn.onclick=e=>{
    e.stopPropagation();
    const current=IVGROUP(k);if(!current?.dual||!current.canAfter)return;
    for(const key of current.ks)$(".iv_pos",IVD(key,1)).value=value;
    upd();IVPOP(k,"pre");
   };
   placement.append(btn);
  }
  ($(".ivarteries",p)||head).after(placement);
 }
}
document.body.append(p);IVRES();const r=(pill||$("#stline")).getBoundingClientRect(),H_=p.offsetHeight;p.style.top=(r.bottom+6+H_<=innerHeight-8?r.bottom+6:r.top-H_-6>=8?r.top-H_-6:Math.max(8,innerHeight-H_-8))+"px";p.style.left=Math.max(8,Math.min(r.left,innerWidth-p.offsetWidth-8))+"px";const dia=$("[data-f=dia]",p);if(dia)IVdiaMark(dia);const f=$("input.ivi",p);if(f)try{f.focus();f.select()}catch(_){ERR(_)}}
function IVRES(){const p=$("#evpop");if(!p||!p.dataset.iv)return;const [k,ph]=p.dataset.iv.split("|"),b=$(".ivres",p);if(!b)return;const r=IVEXP(k);if(isNaN(r.msa)){b.hidden=true;return}b.hidden=false;b.className="ivres"+(r.ok===false?" bad":"");b.textContent=(isNaN(r.ex)?"":`экспансия ${Math.round(r.ex)}%${r.ex<80?" < 80%":""} · `)+`MSA ${IVN(r.msa)} мм² ${r.msa<r.thr?"< "+String(r.thr).replace(".",","):"≥ "+String(r.thr).replace(".",",")} мм²`+(r.ok===false?"":" ✓");const rect=p.getBoundingClientRect();if(rect.bottom>innerHeight-8)p.style.top=Math.max(8,innerHeight-rect.height-8)+"px"}
window.IVPOP=IVPOP;
document.addEventListener("input",e=>{const t=e.target,p=$("#evpop");if(!p||!p.dataset.iv||!p.contains(t)||!t.dataset.f)return;const k=p.dataset.iv.split("|")[0],d=IVD(k,1);$(".iv_"+t.dataset.f,d).value=t.type=="checkbox"?(t.checked?"1":""):t.value;if(t.dataset.f=="dia"){IVdiaMark(t);const v=IVDIA(t.value);if(v)$(".iv_dia",d).value=v;}if(t.dataset.f=="mod"){const group=IVGROUP(k);if(group&&!IVCLUSTER(k)&&group.ks.length>1)group.ks.filter(key=>!IVCLUSTER(key)).forEach(key=>{$(".iv_mod",IVD(key,1)).value=t.value})}if(t.dataset.f=="pl"){t.title=t.value=="att"?IVATT:"";const a=$(".ivatt",p);if(a)a.hidden=t.value!="att"}upd();IVRES()});
document.addEventListener("change",e=>{const t=e.target,p=$("#evpop");if(!p||!p.dataset.iv||!p.contains(t)||!t.dataset.f)return;if(t.dataset.f=="dia"){const v=IVDIA(t.value);if(v)t.value=v;IVdiaMark(t);return}if(t.type=="checkbox"||t.tagName=="SELECT")t.dispatchEvent(new Event("input",{bubbles:true}))});
{const ch=(fn)=>{const p=$("#evpop");if(!p)return;const id=p.dataset.id,x=(window.EVL||[]).find(z=>z.id==id);if(!x){p.remove();return}const r=fn(x,x.prim?$(`.srow[data-k=${x.k}]`):null);upd();if(r==="close")p.remove();else EVPOP(id)};
document.addEventListener("click",e=>{const p=$("#evpop");if(!p)return;const t=e.target;if(!p.contains(t)){if(!(t.closest&&t.closest("#stline .mb.ev,#stline .ivch,[data-addev],#dxpop")))p.remove();return}const b=t.closest("button");if(!b)return;const D=b.dataset;
if(D.evx){p.remove();return}
if(D.ivartery){IVPOP(D.ivartery,"pre");return}
if(D.ivsplit){
 const k=p.dataset.iv.split("|")[0],group=IVGROUP(k);if(!group||group.ks.length<2)return;
 $("#ivsplit").value=JSON.stringify(IVCLUSTERS().filter(g=>!g.some(key=>group.ks.includes(key))).concat([group.ks]));
 upd();IVPOP(k,"pre");return;
}
if(D.ivjoin){
 const k=p.dataset.iv.split("|")[0],group=IVGROUP(k),cluster=IVCLUSTER(k);
 if(!IVCANJOIN(group,cluster))return;
 $("#ivsplit").value=JSON.stringify(IVCLUSTERS().filter(g=>!g.includes(k)));
 upd();IVPOP(k,"pre");return;
}
if(D.eam!=null)ch((x,sr)=>{if(x.prim){$(".thr2",sr).value=D.eam}else $(".eva",x.d).value=D.eam});if(D.ptat!=null)ch((x,sr)=>{if(sr)$(".ptat",sr).value=D.ptat});if(D.ptae!=null)ch((x,sr)=>{if(sr)$(".ptae",sr).value=D.ptae});
if(D.eix!=null)ch(x=>{$(".evi",x.d).value=D.eix});
if(D.nrk!=null)ch(x=>{$(".nrk",x.d).value=D.nrk});
if(D.nk==="adx"&&D.nv==="r")ch(x=>{
 const sites=pciAccessPlan().before.get(x.d.dataset.seq)||[], field=$(".ara",x.d);
 if(!field.value||!sites.includes(+field.value))field.value=String(sites.at(-1)??"");
 $(".adx",x.d).value="r";
});
else if(D.nk!=null)ch(x=>{let h_=$("."+D.nk,x.d);if(!h_){h_=document.createElement("input");h_.className=D.nk;x.d.append(h_)}h_.value=D.nv;
if(D.nk==="ado"){
 let manual=$(".adom",x.d);
 if(!manual){manual=document.createElement("input");manual.className="adom";x.d.append(manual)}
 manual.value="1";
}
if(D.nk==="adm"&&!KAGAnatomy.hasRecords()&&!recordedActualAccess(x.d)&&!$(".adom",x.d)?.value){const oc=$$("#arts .row").filter(r=>!r.hidden&&!r.classList.contains("hid")&&R(r).occ).map(r=>ag(r.dataset.k).sys).filter(z=>z=="L"||z=="R"),le=$$(".srow:not(.hid) .ent:not(.bap)").pop(),ls=le?procedureSystem(le.closest(".srow").dataset.k):"L";$(".ado",x.d).value=D.nv=="b"?(oc.length?(oc[0]=="L"?"R":"L"):(ls.startsWith("L")?"R":"L")):ls}});
if(D.nm!=null)ch(x=>{const h_=$("."+D.nm,x.d);let a=(h_.value||"").split(",").filter(Boolean);a=a.includes(D.nv)?a.filter(v=>v!=D.nv):a.concat(D.nv);if(!a.length)a=[D.nv];h_.value=a.sort().join(",")});
if(D.evtx!=null)ch(()=>{LS.evtx=LS.evtx==1?0:1;try{if(window.PERSIST)PERSIST()}catch(_){ERR(_)}});
if(D.nrr!=null)ch(x=>{$(".nrr",x.d).value=D.nrr});
if(D.deta){const p_=$("#evpop"),id_=p_&&p_.dataset.id,x=(window.EVL||[]).find(z=>z.id==id_);if(!x)return;const ta=(window.DEPDJ||{})[id_];if(ta){const dd=$(`#evts .evt[data-seq="${ta.slice(1)}"]`);if(dd)dd.remove();upd()}else{const y=EVADD("ta",x.k,2);upd();const g_=$(`#evts .evt[data-t=gp][data-nrof="${id_}"]`),an=g_?(window.EVBY||{})["x"+g_.dataset.seq]:(window.EVBY||{})[id_],a_=(window.EVBY||{})[y.id];if(a_&&an)stMove(a_,an,true);upd()}setTimeout(()=>EVPOP(id_),0);return}if(D.nrgp){const p_=$("#evpop"),id_=p_&&p_.dataset.id;const g_=$(`#evts .evt[data-t=gp][data-nrof="${id_}"]`);if(g_){g_.remove();upd();EVPOP(id_)}else{const y=EVADD("gp");y.d.dataset.nrof=id_;upd();const a_=(window.EVBY||{})[y.id],b_=(window.EVBY||{})[id_];if(a_&&b_)stMove(a_,b_,true);setTimeout(()=>EVPOP(id_),0)}return}
if(D.gptimi!=null)ch((x,sr)=>{const d=x.prim?$(".acs",sr):x.d,f=$(".gptimi",d),wasBlank=GpTimiGrade(f.value)==null;
 if(D.gptimi==="")GpTimiPin(d,null,"");
 else if(wasBlank)GpTimiPin(d,x.gpPlan,x.gpPlan?.choices.length===1?x.gpPlan.choices[0]:"");
 f.value=D.gptimi;
});
if(D.gptarget)ch((x,sr)=>{if(x.gpPlan?.choices.includes(D.gptarget))GpTimiPin(x.prim?$(".acs",sr):x.d,x.gpPlan,D.gptarget)});
if(D.egd)ch((x,sr)=>{(x.prim?$(".gpd",sr):$(".gpd",x.d)).value=D.egd});
if(D.evback)ch(x=>{x.el.value="";return "close"});
if(D.evdel)ch((x,sr)=>{if(x.prim){if(x.t=="ta"){$(".thr2",sr).value="";x.el.value=""}else{const c=$(".gp",sr);if(c.checked)c.click();x.el.value=""}}else x.d.remove();return "close"})});
document.addEventListener("input",e=>{const t=e.target,p=$("#evpop");if(!p||!p.contains(t)||!t.dataset.nf)return;const id=p.dataset.id,x=(window.EVL||[]).find(z=>z.id==id);if(!x||!x.d)return;const h=$("."+t.dataset.nf,x.d);if(h){h.value=t.type=="checkbox"?(t.checked?"1":""):t.value;PRESSURES.edit(h,e)}if(t.dataset.ck&&t.value.trim()){const c=$(`input[type=checkbox][data-nf="${t.dataset.ck}"]`,p),h2=$("."+t.dataset.ck,x.d);if(c&&!c.checked)c.checked=true;if(h2)h2.value="1"}if(t.classList.contains("nrv")&&t.value.trim()){const c=$(`[data-nf="d_${t.dataset.nf.slice(2)}"]`,p);if(c&&!c.checked){c.checked=true;const h2=$(".d_"+t.dataset.nf.slice(2),x.d);if(h2)h2.value="1"}}upd();const pv=$(".pvw",p);if(pv)pv.textContent=(window.EVTXT||{})[id]||""});
document.addEventListener("change",e=>{const t=e.target,p=$("#evpop");if(!p||!p.contains(t))return;if(t.matches(".gp-timi-target"))ch((x,sr)=>{if(x.gpPlan?.choices.includes(t.value)||t.value==="")GpTimiPin(x.prim?$(".acs",sr):x.d,x.gpPlan,t.value)});else if(t.matches(".acsel"))ch(()=>{});else if(t.matches(".evks"))ch(x=>{$(".evk",x.d).value=t.value});if(t.matches(".evms")){const id_=p.dataset.id,x=(window.EVL||[]).find(z=>z.id==id_);if(!x)return;$(".evm",x.d).checked=false;const dj=(window.DEADJ||{})[id_];if(t.checked&&!dj){const y=EVADD("de",x.k);upd();const a_=(window.EVBY||{})[y.id],b_=(window.EVBY||{})[id_];if(a_&&b_)stMove(a_,b_,false)}else if(!t.checked&&dj){const dd=$(`#evts .evt[data-seq="${dj.slice(1)}"]`);if(dd)dd.remove();$$(`#evts .evt[data-t=gp][data-nrof="${dj}"]`).forEach(g=>g.remove())}upd();setTimeout(()=>EVPOP(id_),0)}});
document.addEventListener("keydown",e=>{if(e.key=="Escape"){const p=$("#evpop");if(p)p.remove()}})}
document.addEventListener("change",e=>{if(e.target.matches(".acs .gp")&&!e.target.checked){const d=e.target.closest(".acs"),f=$(".gptimi",d);if(f)f.value="";GpTimiPin(d,null,"")}},true);

document.addEventListener("click",e=>{const t=e.target;if(t.matches("#evpop.ivpop [data-f=dia]")&&t.selectionStart===t.selectionEnd)t.select()});
