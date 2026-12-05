// код, исполняемый в странице генератора: снимок интерфейса, шаги сценариев, проверка «Отменить»
window.ST0=(()=>{
const A=s=>[...document.querySelectorAll(s)],W=ms=>new Promise(r=>setTimeout(r,ms)),ev=(e,t)=>e.dispatchEvent(new Event(t,{bubbles:true}));
const vis=e=>{if(!e.isConnected)return false;if(!(e.offsetParent||e.getClientRects().length))return false;const cs=getComputedStyle(e);return cs.visibility!="hidden"&&cs.display!="none"};
const cl=e=>(typeof e.className=="string"?e.className:"").split(/\s+/).filter(c=>c&&!["req","hl","hl2","wfl","bl","blink","focus","okf","bfblink"].includes(c)).join(".");
const fv=e=>e.type=="checkbox"||e.type=="radio"?(e.checked?"☑":"☐"):(e.classList&&e.classList.contains("ez")?e.value.replace(/\D/g,""):e.value);
const fields=root=>A.call?[...root.querySelectorAll("input,select,textarea")].filter(vis).map(e=>(e.id?"#"+e.id:cl(e)||e.tagName.toLowerCase())+(e.disabled?"[x]":"")+"="+fv(e)):[];
function ui(){const o={};
 o.top=fields(document.querySelector(".topc")||document.body).filter(x=>!x.startsWith("#cntpw"));
 o.kag=[...document.querySelectorAll("main>*:not(.topc)")].filter(x=>!x.matches(".out")).flatMap(x=>[...x.querySelectorAll("#arts>.row, #arts>.grow, #arts .row")]).filter((r,i,a)=>a.indexOf(r)==i).map(r=>({k:r.dataset.k,v:vis(r),c:cl(r),f:vis(r)?fields(r):[]}));
 o.misc=[...document.querySelectorAll("main input[id],main select[id]")].filter(e=>!e.closest(".topc")&&!e.closest("#arts")&&!e.closest(".out")&&vis(e)).map(e=>"#"+e.id+"="+fv(e));
 o.st=A(".srow").filter(vis).map(sr=>({k:sr.dataset.k,c:cl(sr),items:[...sr.querySelectorAll(".ent,.bent,.bifb")].filter(vis).map(e=>({c:cl(e),f:fields(e),b:[...e.querySelectorAll("button,label")].filter(vis).map(b=>cl(b)+":"+(b.textContent||"").replace(/\s+/g," ").trim().slice(0,30)+(b.disabled?"[x]":"")).filter(x=>!/^:$/.test(x))}))}));
 o.rib=A("#stline>.mb").map(m=>cl(m)+"|"+(m.textContent||"").replace(/\s+/g," ").trim());
 o.ev=A("#evts .evt").map(d=>d.dataset.t+":"+[...d.querySelectorAll("input,select")].map(i=>cl(i)+"="+fv(i)).join(",")+(d.dataset.nrof?":nrof":""));
 o.miss=(()=>{const m=document.getElementById("miss");return m&&!m.hidden?m.textContent.replace(/\s+/g," ").trim():""})();
 o.chips=A(".srow .dxc,#dtray .dxc").filter(vis).length;
 o.btn=A("#undo").map(b=>"undo:"+(b.disabled?"off":"on"));
 return o}
const OUT=["o1","o3","o2","o4","o5","o6"];
const txt=()=>{const o={};OUT.forEach(k=>o[k]=document.getElementById(k).value);return o};
const state=()=>({t:txt(),u:ui()});
async function setup(){window._ETR=1;Date.prototype.getHours=function(){return 12};Date.prototype.getDay=function(){return 3};for(const k of Object.keys(LS))delete LS[k];const CL=document.getElementById("cl");if(CL){delete CL.dataset.t}}
async function reset(){if(window.LS){delete LS.pz;delete LS.fnl}if(window.ANSET)ANSET({});RESET();const CL=document.getElementById("cl");if(CL){delete CL.dataset.t;if(typeof defCol=="function")defCol()}await W(30)}
async function settle(){if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();await W(120);upd();await W(60)}
const CK={};let diffs=[];
const cmp=(a,b,p="")=>{if(JSON.stringify(a)===JSON.stringify(b))return[];if(typeof a!="object"||typeof b!="object"||!a||!b)return[p+": «"+String(JSON.stringify(a)).slice(0,160)+"» → «"+String(JSON.stringify(b)).slice(0,160)+"»"];if(Array.isArray(a)&&Array.isArray(b)&&a.length!=b.length&&typeof a[0]!="object"){const sa=new Set(a.map(String)),sb=new Set(b.map(String));return[p+": убрано "+JSON.stringify(a.filter(x=>!sb.has(String(x)))).slice(0,200)+" добавлено "+JSON.stringify(b.filter(x=>!sa.has(String(x)))).slice(0,200)]}const ks=[...new Set(Object.keys(a).concat(Object.keys(b)))];return ks.flatMap(k=>cmp(a[k],b[k],p+"/"+k))};
async function step(st){const [op,...a]=st;
 if(op=="js"){await (new Function("return (async()=>{"+a[0]+"})()"))();await W(40);return}
 if(op=="ck"){await settle();CK[a[0]]=state();return}
 if(op=="eq"){await settle();const s=state(),np=x=>JSON.parse(JSON.stringify(x).replace(/"(evo|eord|epo|bord|ford)=[^",]*/g,'"$1=').replace(/([,:])(evo|eord|epo|bord)=[^",:]*/g,"$1$2=")),A_=np(CK[a[0]]),B_=np(s);delete A_.u.btn;delete B_.u.btn;const r=a[1]=="t"?cmp(CK[a[0]].t,s.t,"текст"):cmp(A_,B_,"");if(r.length)diffs.push("≠ «"+a[0]+"»: "+r.slice(0,6).join(" | "));return}
 if(op=="undo"){undo();await W(60);return}
 if(op=="wait"){await W(a[0]||100);return}
 ETR.H[op](...a);await W(15)}
async function one(sc,doUndo){diffs=[];for(const k in CK)delete CK[k];for(const k of Object.keys(LS))delete LS[k];await reset();let err="";try{for(const st of sc.steps)await step(st)}catch(e){err=String(e.message||e)}await settle();const S=state();let und=[];
 if(doUndo&&!err){const h=document.getElementById("hep");h.value=String((+h.value||5)+3);ev(h,"input");await W(30);upd();await W(30);undo();await W(80);await settle();const S2=state();und=cmp(S,S2,"")}
 return{name:sc.name,err,S,und,eq:diffs.slice()}}
return{setup,one,ui,state}})();
