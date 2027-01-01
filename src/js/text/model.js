/* Модель операции (этап 3).
   MODEL() один раз читает страницу и возвращает чистые данные (JSON) — «тонкий» слой: снимок полей
   карточек как есть, без толкования. Сборка текста (genT) читает только модель: пока она идёт,
   $ / $$ / on() отвечают из модели (GMV — «вид» модели с тем же набором запросов, что у страницы),
   и на настоящую страницу текст не смотрит (проверка dev/m3/rd.js).
   Узел модели: t — тег, c — классы, i — id, d — data-атрибуты, h — hidden, v — значение поля,
   x — флажок (1/0), y — тип поля, n — вложенные узлы. Узлы без классов, id и data-атрибутов
   (обёртки) не хранятся — их дети поднимаются к ближайшему сохранённому предку. */
/* GM, GMV объявлены в core/data.js (рядом с $) */
const MKEEP=new Set(["INPUT","SELECT","TEXTAREA","LABEL","B","BUTTON"]),MSKIP=new Set(["SCRIPT","STYLE","TEMPLATE","OPTION","svg","SVG","IFRAME","CANVAS"]);
let MEL=null;
// Переиспользуем снимки только внутри синхронного ввода процента стеноза.
// Программное изменение value/checked не порождает MutationRecord:
// перед повторным чтением сверяем каждое поле сохранённой строки.
const modelRowCache = new WeakMap();
const modelElementMap = new WeakMap();
let modelEditRow = null, modelRowFields = null, modelObserver = null;
function invalidateModelRows(records) {
 const changedRows = new Set();
 for (const record of records) {
  if (record.type === "attributes") {
   const name = record.attributeName;
   if (!["class","id","hidden","type"].includes(name) && !name.startsWith("data-")) continue;
   if (record.oldValue === record.target.getAttribute(name)) continue;
  }
  const row = record.target.closest(".row[data-k]");
  if (row) changedRows.add(row);
  if (record.type === "childList" && !row) {
   for (const node of record.addedNodes) if (node.nodeType === 1 && modelRowCache.has(node)) changedRows.add(node);
  }
 }
 for (const row of changedRows) modelRowCache.delete(row);
}
function prepareModelRows() {
 if (!modelObserver) {
  const arts = document.getElementById("arts");
  if (!arts) return;
  modelObserver = new MutationObserver(invalidateModelRows);
  modelObserver.observe(arts,{attributes:true,attributeOldValue:true,subtree:true,childList:true});
 }
 invalidateModelRows(modelObserver.takeRecords());
}
function serializeModelRow(row) {
 const previous = modelEditRow && row !== modelEditRow && modelRowCache.get(row);
 if (previous && previous.fields.every(([el,node]) => el.value === node.v &&
     (node.x === undefined || Number(el.checked) === node.x))) return previous.tree;
 const fields = [];
 modelRowFields = fields;
 try {
  const tree = serializeModelElement(row);
  modelRowCache.set(row,{tree,fields});
  return tree;
 } finally { modelRowFields = null }
}
function MSER(e){
 if (MEL && e.tagName === "DIV" && e.parentElement && e.parentElement.id === "arts" && e.classList.contains("row")) return serializeModelRow(e);
 return serializeModelElement(e)
}
function serializeModelElement(e){const tg=e.tagName;if(MSKIP.has(tg))return[];const kids=[];for(const c of e.children)for(const x of MSER(c))kids.push(x);
 const fld=tg=="INPUT"||tg=="SELECT"||tg=="TEXTAREA",at=e.attributes;
 if(!at.length&&!fld&&!MKEEP.has(tg))return kids;
 let cls="",id="",d=null,h=0;for(let i=0;i<at.length;i++){const a=at[i],nm=a.name;if(nm=="class")cls=a.value;else if(nm=="id")id=a.value;else if(nm=="hidden")h=1;else if(nm.startsWith("data-")){(d=d||{})[nm.slice(5).replace(/-([a-z])/g,(m,x)=>x.toUpperCase())]=a.value}}
 if(!cls&&!id&&!d&&!fld&&!h&&!MKEEP.has(tg))return kids;
 const n={t:tg.toLowerCase()};if(cls)n.c=cls;if(id)n.i=id;if(d)n.d=d;if(h)n.h=1;
 if(fld){n.v=kissSourceValue(e);if(tg=="INPUT"){n.y=e.type;if(n.y=="checkbox"||n.y=="radio")n.x=e.checked?1:0}}
 if(kids.length)n.n=kids;if(MEL)MEL.set(n,e);if(fld&&modelRowFields)modelRowFields.push([e,n]);return[n]}
function MODEL(){const D=document,M={};const now=new Date();M.t={h:now.getHours(),d:now.getDay()};
 M.focus=D.activeElement&&D.activeElement.id||"";
 M.body=MSER(D.body);
 M.ls=JSON.parse(JSON.stringify(typeof LS=="object"?LS:{}));
 M.an=typeof ANS=="object"?JSON.parse(JSON.stringify(ANS)):null;
 M.syns=typeof SYNS=="object"?JSON.parse(JSON.stringify(SYNS)):null;
 return M}
window.MODEL=MODEL;
/* Вид модели: узлы отвечают на те же вопросы, что элементы страницы (только чтение).
   Неизвестное свойство — ошибка, запись — ошибка: так сразу видно, если сборка текста хочет чего-то,
   чего в модели нет. _el — настоящий элемент (есть только у живой модели, для записей после сборки). */
const MVSEL={};
function MVSP(sel){if(MVSEL[sel])return MVSEL[sel];const groups=[];
 const cmp=str=>{const c={tag:null,id:null,cls:[],at:[],not:[]};let i=0;const rd=re=>{const m=str.slice(i).match(re);if(!m)throw Error("модель: селектор «"+sel+"»");i+=m[0].length;return m};
  while(i<str.length){const ch=str[i];
   if(ch=="#")c.id=rd(/^#([\w-]+)/)[1];
   else if(ch==".")c.cls.push(rd(/^\.([\w-]+)/)[1]);
   else if(ch=="["){const m=rd(/^\[([\w-]+)(?:=(?:"([^"]*)"|([^\]]*)))?\]/);c.at.push([m[1],m[2]!=null?m[2]:m[3]])}
   else if(ch==":"){if(str.startsWith(":not(",i)){let dep=0,j=i+5;for(;j<str.length;j++){if(str[j]=="(")dep++;else if(str[j]==")"){if(!dep)break;dep--}}c.not.push(cmp(str.slice(i+5,j)));i=j+1}else if(str.startsWith(":checked",i)){c.chk=1;i+=8}else throw Error("модель: селектор «"+sel+"»")}
   else c.tag=rd(/^([\w-]+|\*)/)[1].toLowerCase().replace("*","")||null}
  return c};
 sel.split(",").forEach(g=>groups.push(g.trim().split(/\s+/).map(cmp)));
 return MVSEL[sel]=groups}
function MVCM(v,c){const n=v._n;if(c.tag&&n.t!=c.tag)return false;if(c.id&&n.i!=c.id)return false;
 if(c.cls.length){const cs=v._cs;for(const x of c.cls)if(!cs.includes(x))return false}
 for(const [a,val] of c.at){let have;if(a=="class")have=n.c;else if(a=="id")have=n.i;else if(a=="hidden")have=n.h?"":undefined;else if(a=="type")have=n.y;else if(a.startsWith("data-")){const k=a.slice(5).replace(/-([a-z])/g,(m,x)=>x.toUpperCase());have=n.d?n.d[k]:undefined}else throw Error("модель: атрибут «"+a+"»");
  if(have===undefined)return false;if(val!=null&&String(have)!==val)return false}
 if(c.chk&&!n.x)return false;
 for(const x of c.not)if(MVCM(v,x))return false;return true}
function MVMG(v,g){if(!MVCM(v,g[g.length-1]))return false;let i=g.length-2,p=v._p;while(i>=0&&p){if(p._n.t!="#doc"&&MVCM(p,g[i]))i--;p=p._p}return i<0}
function MVM(v,sel){return MVSP(sel).some(g=>MVMG(v,g))}
/* узлы вида: цели (v) — для внутренней работы, v._px — то, что получает сборка текста */
const MVT=new WeakMap();
function MVIEW(M,els){let o=0;const ID={},CL={},TG={},X={ID,CL,TG,all:null};
 const mk=(n,p)=>{const v={_n:n,_p:p,_k:[],_cs:n.c?n.c.trim().split(/\s+/):[],_els:els,_mv:1,_o:o++,_x:X,_px:null};
  if(n.i&&!(n.i in ID))ID[n.i]=v;v._cs.forEach(c=>(CL[c]=CL[c]||[]).push(v));(TG[n.t]=TG[n.t]||[]).push(v);
  if(n.n)for(const c of n.n)v._k.push(mk(c,v));v._e=o-1;return v};
 return PX(mk({t:"#doc",n:M.body},null))}
function PX(v){if(!v._px){v._px=new Proxy(v,MVH);MVT.set(v._px,v)}return v._px}
/* кандидаты по последнему звену селектора (из указателей), в порядке документа, только внутри r */
function MVQ(r,sel,one){const X=r._x,G=MVSP(sel),res=[];
 for(const g of G){const c=g[g.length-1];let cand;if(c.id){const x=X.ID[c.id];cand=x?[x]:[]}else if(c.cls.length)cand=X.CL[c.cls[0]]||[];else if(c.tag)cand=X.TG[c.tag]||[];else{if(!X.all){X.all=[];let t=r;while(t._p)t=t._p;const w=v=>{for(const k of v._k){X.all.push(k);w(k)}};w(t)}cand=X.all}
  for(const v of cand){if(v._o>r._o&&v._o<=r._e&&MVMG(v,g)){if(one&&G.length==1)return PX(v);res.push(v)}}}
 if(G.length>1){res.sort((a,b)=>a._o-b._o);const u=res.filter((v,i)=>!i||v!==res[i-1]).map(PX);return one?u[0]||null:u}
 return one?(res[0]?PX(res[0]):null):res.map(PX)}
const MVRO={set(){throw Error("модель: запись в вид модели")},deleteProperty(){throw Error("модель: запись в вид модели")}};
const MVH={get(v,k){if(typeof k=="symbol")return v[k];
 switch(k){
  case"tagName":return v._n.t.toUpperCase();case"id":return v._n.i||"";case"className":return v._n.c||"";
  case"classList":return v._cl||(v._cl=Object.freeze({contains:c=>v._cs.includes(c),length:v._cs.length,[Symbol.iterator]:()=>v._cs[Symbol.iterator]()}));
  case"dataset":return v._ds||(v._ds=new Proxy(Object.assign({},v._n.d||{}),MVRO));
  case"value":if(!("v" in v._n))throw Error("модель: у «"+(v._n.c||v._n.t)+"» нет значения");return v._n.v;
  case"checked":return!!v._n.x;case"type":return v._n.y||"";case"hidden":return!!v._n.h;
  case"parentElement":return v._p&&v._p._n.t!="#doc"?PX(v._p):null;
  case"querySelectorAll":return sel=>MVQ(v,sel,false);
  case"querySelector":return sel=>MVQ(v,sel,true);
  case"closest":return sel=>{let x=v;while(x&&x._n.t!="#doc"){if(MVM(x,sel))return PX(x);x=x._p}return null};
  case"matches":return sel=>MVM(v,sel);
  case"contains":return o=>{let x=MVT.get(o);while(x){if(x===v)return true;x=x._p}return false};
  case"getAttribute":return a=>{if(a=="class")return v._n.c??null;if(a=="id")return v._n.i??null;if(a.startsWith("data-"))return(v._n.d||{})[a.slice(5).replace(/-([a-z])/g,(m,x)=>x.toUpperCase())]??null;throw Error("модель: атрибут «"+a+"»")};
  case"hasAttribute":return a=>PX(v).getAttribute(a)!=null;
  case"nodeType":return 1;
  case"_n":case"_mv":return v[k];case"_el":return v._els?v._els.get(v._n)||null:null;
  case"then":case"toJSON":return undefined;
 }
 throw Error("модель: у узла «"+(v._n.c||v._n.i||v._n.t)+"» нет свойства «"+String(k)+"»")},
 set(){throw Error("модель: запись в вид модели")}};
/* настоящий элемент для записи после сборки текста (FX) */
const RL=x=>x&&x._mv?x._el:x;
/* заменить виды модели на настоящие элементы внутри данных, которые уходят наружу (window.*) */
function RLZ(o,seen=new Set()){if(!o||typeof o!="object"||seen.has(o))return o;if(o._mv)return o._el;seen.add(o);
 if(Array.isArray(o)){for(let i=0;i<o.length;i++){const x=o[i];if(x&&x._mv)o[i]=x._el;else RLZ(x,seen)}}
 else if(Object.getPrototypeOf(o)===Object.prototype){for(const k of Object.keys(o)){const x=o[k];if(x&&x._mv)o[k]=x._el;else RLZ(x,seen)}}
 return o}
/* Смысловой слой (этап 3, вариант В): сущности операции, построенные из модели один раз на сборку текста.
   SEM.les[k] — поражение артерии k (трети, %, окклюзия, рестеноз, тромб, аневризма/эктазия, ФРК/МРК и т. д.,
   поля как у R()). byRow — для R() во время сборки; после сборки обнуляется. window.SEM — последний слой. */
/* SEM объявлен в core/data.js */
/* копия стента/баллона для сборки текста (она дописывает в него свои пометки) */
const SCPE=e=>{const c=SCP(e);if(e.brk)c.brk=e.brk.map(b=>{const x=SCP(b);return x});if(e.fc)c.fc=Object.assign({},e.fc);return c};
const SCP=o=>{const c={};for(const k in o){const x=o[k];c[k]=Array.isArray(x)?x.slice():x}return c};
function SEMB(){const S={les:{},byRow:new WeakMap()};
 $$("#arts .row").forEach(r=>{const k=r.dataset.k,o=R0(r);if(!(k in S.les))S.les[k]=o;S.byRow.set(r,o)});
 /* устройства: стенты и баллоны по порядку карточек (как sl()), бифуркации */
 S.st=on("stent")?sl().filter(e=>!quickPendingMember(e.el)):[];
 S.bif=$$(".bifb").filter(b=>(!separateOstia()||!lmBifurcation(b))&&!quickProvisionalIncomplete(b)&&!quickProvisionalRouteInvalid(b)).map(b=>{const bm=$(".bm",b).value,bs=$(".bs2",b).value;return{el:b,bm,bs,tech:$(".bt",b).value,prv:!!($(".bprv",b)&&$(".bprv",b).checked&&!$(".bpv",b).hidden),kk:$(".kk",b).checked&&!quickKissPending(b),bfr:(on("frk")||on("mrk"))&&$(".bt",b).value=="prov"&&!$(".bfrc",b)?.hidden&&$(".bfv",b)?frv($(".bfv",b).value):"",bfk:on("frk")?"ФРК":"МРК"}});
 /* события ленты (по порядку карточек): тип, артерия, номер в ленте, поля; ok — артерия на месте */
 S.ev=$$("#evts .evt").map(d=>{const t_=d.dataset.t,el=$(".evo",d),z={d,el,t:t_,seq:d.dataset.seq,m:parseFloat(el.value),k:["ta","nr","pf","ra","de"].includes(t_)?$(".evk",d).value:null,ix:t_=="ta"?[+$(".evi",d).value]:null,am:t_=="ta"?$(".eva",d).value:"",mig:t_=="ta"&&$(".evm",d).checked,dr:t_=="gp"?$(".gpd",d).value:""};
  z.ok=!(["ta","nr","pf","ra","de"].includes(t_)&&(!z.k||!arteryAvailable(z.k)||!row(z.k)));z.g=c=>(($("."+c,d)||{}).value||"").trim();
  if(t_=="nr"){const g=c=>($("."+c,d)||{}).value||"";z.nk=g("nrk")||"sf";z.nm=g("nrm")=="1";z.nr=g("nrr")||"3";z.dr2=NRD.filter(q=>g("d_"+q[0])=="1").map(q=>{const v=g("v_"+q[0]).trim();return q[1]+(v?" "+v+" "+q[2]:"")})}
  return z});
 /* ОКС: тромбаспирация / блокаторы IIb/IIIa в карточках стентов */
 S.acs={};$$(".srow").forEach(r=>{const a=$(".acs",r);if(a&&!a.hidden)S.acs[r.dataset.k]={mode:a.dataset.mode,bg:a.dataset.mode=="th"?"":$(".bug",a).value,thr:$(".thr2",a).value,bp:$(".bp",a).value,gp:$(".gp",a).checked,dr:$(".gpd",a).value,tao:$(".tao",a).value,gpo:$(".gpo",a).value,gpplace:($(".gpplace",a)||{}).value||"",taplace:($(".taplace",a)||{}).value||"",gptimi:($(".gptimi",a)||{}).value||"",gptarget:($(".gptarget",a)||{}).value||"",gproute:($(".gproute",a)||{}).value||""}});
 if(PostOcclusion.hasDraft())S.rpoDraft=PostOcclusion.snapshot();
 /* опции операции */
 S.op={acc:$("#acc").value,sz:$("#sz").value,hep:$("#hep").value,hep2:$("#hep2").value,dep:$("#dep").value,dom:$("#dom").value};
 return S}
