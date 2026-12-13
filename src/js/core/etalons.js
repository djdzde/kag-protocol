
/* эталоны: прогон сценариев с настройками по умолчанию */
window.ETR=(()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),A=s=>[...document.querySelectorAll(s)],ev=(e,t)=>e.dispatchEvent(new Event(t,{bubbles:true}));
const one=(s,i=0)=>{const e=A(s)[i];if(!e)throw new Error("нет элемента: "+s+(i?" №"+(i+1):""));return e};
const R=k=>`.row[data-k="${k}"]`;
const H={
// an: варианты названий артерий на этот сценарий, напр. ["an",{pm:2,ov:1}] (ПНА, ОА)
an:o=>{ANSET(o);if(typeof upd=="function")upd()},
v:(k,i,x)=>{const e=one(R(k)+" .sg .v",i);e.value=x;ev(e,"input")},
q:(k,i,x)=>{const e=one(R(k)+" .sg .v",i);e.focus();e.value=x;e.dispatchEvent(new KeyboardEvent("keydown",{key:" ",bubbles:true,cancelable:true}))},
va:(k,x)=>{const e=one(R(k)+" .va");e.value=x;ev(e,"input")},
c:(s,i=0)=>one(s,i).click(),
r:(k,cl,i=0)=>one(R(k)+" ."+cl,i).click(),
s:(s,x,i=0)=>{const e=one(s,i);e.value=x;ev(e,"input");ev(e,"change")},
rs:(k,cl,x,i=0)=>{const e=one(R(k)+" ."+cl,i);e.value=x;ev(e,"input");ev(e,"change")},
pd:(k,i)=>one(R(k)+" .pd",i).click(),
// Fixtures for legacy cards begin with an already-created bifurcation.
bif:k=>{addBif(k);upd()},
f:(cl,xs)=>A(".ent ."+cl).forEach((e,i)=>{if(xs[i]!=null&&xs[i]!==""){e.value=xs[i];ev(e,"input")}}),
b:(cl,xs)=>A(".bifb ."+cl).forEach((e,i)=>{if(xs[i]!=null&&xs[i]!==""){e.value=xs[i];ev(e,"input");ev(e,"change")}}),
bs:(i,cl,x)=>{const e=one(".bifb ."+cl,i);e.value=x;ev(e,"input");ev(e,"change")},
on:id=>{const e=one("#"+id);if(!e.checked)e.click()},
dx:i=>{one("[data-adddis]").click();const c=A("#dtray .dxc").pop(),e=one(".srow:not(.hid) .ent",i);dxAt(e,c);upd()},
sq:(k,tk,sv,av,oc)=>{const r=one(`.grow[data-k="g_${k}"]`),x=SQADD(r);const sk=x.querySelector(".sqk");sk.value=tk;ev(sk,"change");if(sv!=null&&sv!==""){const i=x.querySelector(".sqv");i.value=sv;ev(i,"input")}if(av!=null&&av!==""){const i=x.querySelector(".sqav");i.value=av;ev(i,"input")}if(oc)x.querySelector(".sqo").click();upd()},
sqs:(i,v)=>{const q=A(".srow:not(.hid) .esq").filter(x=>!x.hidden)[i];if(!q)throw new Error("нет участка секв. шунта");q.value=v;ev(q,"change")},
// fnl: «ветви семейства с новой строки» (переключатель в окне «Персонализация»)
fnl:()=>{LS.fnl=!LS.fnl;if(!LS.fnl)delete LS.fnl;upd()},
// pz: переключатели «Другое», напр. ["pz",{cz:0}] — без вмешательства в заключении КАГ
pz:o=>{LS.pz=Object.assign({},LS.pz||{},o);upd()},
bap:i=>BAPT(one(".srow:not(.hid) .ent:not(.bap)",i),true),
ev:(t_,k,o)=>{const x=EVADD(t_,k);for(const f in (o||{})){const el=x.d.querySelector("."+f);if(el)el.value=o[f]}upd()},
nr:(k,o)=>{const x=EVADD("nr",k);for(const f in (o||{})){const el=x.d.querySelector("."+f);if(el)el.value=o[f]}upd()},
iv:(k,f,v)=>{const d=IVD(k,1);d.querySelector(".iv_"+f).value=v;upd()},
ta:(k,ix,am,mig)=>{const x=EVADD("ta",k,ix);if(am!=null)x.d.querySelector(".eva").value=am;if(mig)x.d.querySelector(".evm").checked=true;upd()},
gp:dr=>{const x=EVADD("gp");if(dr)x.d.querySelector(".gpd").value=dr;upd()},
evmv:(id,dst,after)=>{upd();const a=(window.EVBY||{})[id],b=id=="_"?null:null;const t=String(dst).startsWith("v-")?(window.EVBY||{})[String(dst).slice(2)]:one(".srow:not(.hid) .ent",+dst);stMove(a,t,!!after)},
pdmv:(gi,dst,after)=>{upd();const g=[...document.querySelectorAll("#stline>.mb.pdk")][gi];if(!g)return;const a=entBy(g.dataset.seq),t=one(".srow:not(.hid) .ent",dst);stMove(a,t,!!after)},pdx:gi=>{upd();const g=[...document.querySelectorAll("#stline>.mb.pdk")][gi];if(g)g.querySelector("[data-pdx]").click()},pdrs:()=>{const b=document.querySelector("[data-pdreset]");if(b)b.click()},stmv:(i,dst,after)=>{upd();const a=one(".srow:not(.hid) .ent",i),t=String(dst).startsWith("v-")?(window.EVBY||{})[String(dst).slice(2)]:one(".srow:not(.hid) .ent",+dst);stMove(a,t,!!after)},
brk:i=>BRK(one(".srow:not(.hid) .ent",i),true), gz:(i,m)=>{const e=one(".srow:not(.hid) .ent",i);GZT(e,true);if(m){const g=e.querySelector(".gzm");g.value=m;ev(g,"change")}}, degp:()=>{upd();const x=(window.EVL||[]).filter(z=>z.t=="de").pop();if(!x)return;EVPOP(x.id);const b=document.querySelector("#evpop [data-nrgp]");if(b)b.click();const p=document.getElementById("evpop");if(p)p.remove()}, deta:()=>{upd();const x=(window.EVL||[]).filter(z=>z.t=="de").pop();if(!x)return;EVPOP(x.id);const b=document.querySelector("#evpop [data-deta]");if(b)b.click();const p=document.getElementById("evpop");if(p)p.remove()},
fc:(i,kd,v,on)=>{const e=one(".srow:not(.hid) .ent",i);FCT(e,true);const c=e.querySelector(".fcc");c.querySelector(".fck").value=kd;ev(c.querySelector(".fck"),"change");const x=c.querySelector(".fcv");x.value=v;ev(x,"input");if(on!=null){const b=c.querySelector(".fcon");if(b.checked!==!!on)b.click()}},
dxs:(cl,x)=>{const c=A(".srow .dxc").pop(),e=c.querySelector("."+cl);if(e.type=="checkbox"){if(e.checked!==!!x)e.click()}else{e.value=x;ev(e,"input");ev(e,"change")}}};
const OUT=["o1","o3","o2","o4","o5","o6"];
const grab=()=>{const o={};OUT.forEach(k=>o[k]=one("#"+k).value);const m=one("#miss");o.miss=m.hidden?"":m.textContent;return o};
async function run(list,onp){const bak=JSON.stringify(LS),gh=Date.prototype.getHours,res=[];
const gd=Date.prototype.getDay;window._ETR=1;Date.prototype.getHours=function(){return 12};Date.prototype.getDay=function(){return 3};const CL=document.getElementById("cl"),clT=CL?CL.dataset.t:undefined,clS=CL?[...CL.querySelectorAll("input")].map(i=>i.checked):[];for(const k of Object.keys(LS))delete LS[k];
try{for(let n=0;n<list.length;n++){const sc=list[n];if(onp)onp(n,list.length,sc.name);for(const k of Object.keys(LS))delete LS[k];ANSET({});RESET();if(CL){delete CL.dataset.t;if(typeof defCol=="function")defCol()}await W(30);let err="";
try{for(const st of sc.steps){H[st[0]](...st.slice(1));await W(15)}}catch(e){err=String(e.message||e)}
if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();await W(120);upd();await W(60);res.push({name:sc.name,err,out:grab()})}}
finally{window._ETR=0;Date.prototype.getHours=gh;Date.prototype.getDay=gd;if(CL){CL.querySelectorAll("input").forEach((i,n)=>i.checked=clS[n]);if(clT!==undefined)CL.dataset.t=clT;else delete CL.dataset.t}for(const k of Object.keys(LS))delete LS[k];Object.assign(LS,JSON.parse(bak));ANSET(LS.pz&&LS.pz.an||{});try{if(window.PERSIST)PERSIST()}catch(_){ERR(_)}relist();RESET()}return res}
return{run,H,OUT}})();

/* окно проверки по эталонам */
(()=>{const $i=id=>document.getElementById(id),esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;"),NM={o1:"Протокол КАГ",o3:"Заключение КАГ",o2:"Протокол стентирования",o4:"Исход",o5:"Эпикриз",o6:"Название операции"};
let DATA=null,LAST=null;const w=$i("etw"),c=$i("etc"),close=()=>{w.hidden=true};
const sent=t=>String(t).split(/(?<=[.;:])\s+|\n+/).map(x=>x.trim()).filter(Boolean);
const diff=(a,b)=>{const A=sent(a),B=sent(b);let i=0;while(i<A.length&&i<B.length&&A[i]===B[i])i++;let j=0;while(j<A.length-i&&j<B.length-i&&A[A.length-1-j]===B[B.length-1-j])j++;return{was:A.slice(i,A.length-j),now:B.slice(i,B.length-j)}};
const show=h=>{c.innerHTML=h;w.hidden=false;c.scrollTop=0};
const start=()=>show(`<p>Файл эталонов: <b>${esc(DATA.ver?"версия "+DATA.ver:"")}</b>, сценариев: <b>${DATA.scenarios.length}</b>.</p><p class="etm">Генератор по очереди заполнит бланк каждым сценарием с настройками по умолчанию (ваши списки и порядок не меняются) и сравнит тексты. Текущий бланк будет очищен.</p><p><button class="btn" id="etgo">Начать проверку</button> <button class="sm" id="etno">Отмена</button></p>`);
const report=res=>{LAST=res;let ok=0;const bad=[];res.forEach((r,i)=>{const sc=DATA.scenarios[i],ks=ETR.OUT.filter(k=>(sc.out||{})[k]!==r.out[k]);if(!ks.length&&!r.err)ok++;else bad.push({r,sc,ks})});
let h=`<p class="ets ${bad.length?"bad":"ok"}">${bad.length?`Совпало ${ok} из ${res.length}, с отличиями — ${bad.length}`:`Все тексты совпали: ${ok} из ${res.length}`}</p>`;
for(const {r,sc,ks} of bad){h+=`<details class="etd"><summary>${esc(r.name)}</summary>`;if(r.err)h+=`<div class="ete">Сценарий не выполнен: ${esc(r.err)}</div>`;
for(const k of ks){const d=diff((sc.out||{})[k]||"",r.out[k]);h+=`<div class="etk">${NM[k]}</div><div class="etw0"><i>было:</i> ${d.was.map(esc).join(" ")||"—"}</div><div class="etn"><i>стало:</i> ${d.now.map(esc).join(" ")||"—"}</div>`}h+="</details>"}
if(res.hid>0){const L=[...new Set((window.ERRS||[]).slice(-Math.min(res.hid,30)))];h+=`<details class="etd"><summary class="ets bad">Скрытых ошибок во время прогона: ${res.hid} (тексты от них могли не пострадать, но это сбой в коде)</summary>${L.map(x=>`<div class="ete">${esc(x)}</div>`).join("")}</details>`}else h+=`<p class="ets ok" style="font-size:13px">Скрытых ошибок нет</p>`;h+=`<p style="margin-top:14px"><button class="sm" id="etsave" title="скачать файл эталонов с текущими текстами — делайте это, только если все отличия ожидаемые">сохранить текущие тексты как новые эталоны</button> <button class="sm" id="etno">Закрыть</button></p>`;show(h)};
const go=async()=>{show(`<p id="etp">Подготовка…</p>`);const e0=window.ERRN||0;try{const res=await ETR.run(DATA.scenarios,(n,t,nm)=>{const e=$i("etp");if(e)e.textContent=`Проверка ${n+1} из ${t}: ${nm}`});res.hid=(window.ERRN||0)-e0;report(res)}catch(e){show(`<p class="ets bad">Ошибка: ${esc(e.message||e)}</p><p><button class="sm" id="etno">Закрыть</button></p>`)}};
const save=()=>{const v=(($i("ver")||{}).textContent||"").replace(/[^\d.]/g,""),o={ver:v,date:new Date().toISOString().slice(0,10),scenarios:DATA.scenarios.map((sc,i)=>({name:sc.name,steps:sc.steps,out:LAST[i].out}))};
const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:"application/json"}));a.download=`KAG - эталоны v${v}.json`;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)};
document.addEventListener("click",e=>{const t=e.target;if(!t||!t.id)return;if(t.id=="etrun"){$i("etfile").value="";$i("etfile").click()}else if(t.id=="etgo")go();else if(t.id=="etno"||t.id=="etx")close();else if(t.id=="etsave")save();else if(t===w)close()});
document.addEventListener("change",e=>{if(e.target.id!="etfile")return;const f=$i("etfile").files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||!Array.isArray(d.scenarios))throw 0;DATA=d;start()}catch(_){show(`<p class="ets bad">Это не файл эталонов.</p><p><button class="sm" id="etno">Закрыть</button></p>`)}};r.readAsText(f)})})();
