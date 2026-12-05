function flash(i){i.classList.remove("okf");void i.offsetWidth;i.classList.add("okf");setTimeout(()=>i.classList.remove("okf"),750)}
function quick(t,code){const r=t.closest(".row"),G=r.classList.contains("grow"),i=$$(".v",r).indexOf(t),c=q=>$(q,r);let foc=null;QK=1;
try{t.value="";const oksS=()=>{if(!on("oks"))$("#oks").dataset.auto=1;setC($("#oks"),true);setV($("#oksT"),"s")},occ=()=>{setC(c(".occ"),true);setC($$(".oc",r)[i],true)},stn=()=>{setC(c(".stn"),true);setC($$(".ss",r)[i],true)};
const dm=code.match(/^д(м?)(\d{1,2})$/),mb=code.match(/^м(\d{0,2})$/),tm_=code.match(/^т(\d{0,2})$/),oksOn=()=>{if(!on("oks")){$("#oks").dataset.auto=1;setC($("#oks"),true);try{depDef();defCol()}catch(_){ERR(_)}}};
if(tm_&&!G&&c(".thr")){oksOn();setC(c(".thr"),true);const tv_=$$(".tv",r)[i];if(tv_){if(tm_[1])tv_.value=tm_[1].length==1?tm_[1]+"0":tm_[1];else foc=()=>$$(".tv",r)[i]}}else if(code=="ст"&&c(".ths")&&!G){oksOn();stn();setC(c(".thr"),true);setC(c(".ths"),true)}else

if(mb){if(r.dataset.k=="pm"&&!G){setC(c(".brg"),true);setV(c(".brs"),String(i));if(mb[1])setV(c(".brv"),mb[1]);else foc=()=>c(".brv")}}else
if(dm){const n=dm[2].length==1?dm[2]+"0":dm[2];t.value=n;const dc_=c(".dia");if(dc_){setC(dc_,true);setV(c(".dsel"),dm[1]?"менее 2 мм":"около 2 мм");r.dataset.dmi=i;}}
else if(code=="х")occ();
else if(code=="с")stn();
else if(/^мн(\d{2})?$/.test(code)&&!G){const nv=code.slice(2);if(nv)t.value=nv;const vs=$$(".v",r),has=k=>k>=0&&k<3&&vs[k]&&vs[k].value.trim()!=="",lks=$$(".lk",r);if(!nv&&lks.some(x=>x.checked)){const m_=c(".mlt");if(m_)setC(m_,!m_.checked)}else if(t.value.trim()!==""){const jn=has(i-1)?i-1:i<2?i+1:i-1;const lk=lks[Math.min(i,jn)];if(lk)setC(lk,true);upd();const m_=c(".mlt");if(m_)setC(m_,true)}}
else if(code=="ср"){stn();setC(c(".rs"),true);foc=()=>c(".rv")}
else if(/^ср\d{1,2}$/.test(code)){const n_=code.slice(2);stn();setC(c(".rs"),true);setV(c(".rv"),n_.length==1?n_+"0":n_)}
else if(!G&&r.dataset.k=="tr"&&(code=="ш"||code=="шди")){occ();setV(c(".ot"),"c");setV(c(".gsrc"),"pm");setV(c(".col"),"g");{const cb_=$(".cabg",row("pm"));if(cb_&&!cb_.checked){setC(cb_,true);cb_.dataset.auto=1}}if(code=="шди")setC($(".grow[data-k=g_pm] .gdi"),true)}
else if(!G&&(code=="ш"||code=="шди")){occ();const cb_=c(".cabg");if(cb_){const was=cb_.checked;setC(cb_,true);if(!was)cb_.dataset.auto=1;if(code=="шди")setC($(`.grow[data-k=g_${r.dataset.k}] .gdi`),true)}}
else if(code=="со"){oksS();stn();setC(c(".occ"),true);setV(c(".ot"),"a");setV(c(".ocsg"),"e");setC(c(".ocs"),true);if(AFOC){foc=AFOC;AFOC=null}}
else if(code=="о"){oksS();occ();setV(c(".ot"),"a");setC($("#stent"),true);const sr=$(`.srow[data-k=${r.dataset.k}]`);addSt(sr,String(i));foc=()=>$(".ez",$$(".ent",sr).pop())}
}finally{QK=0}upd();flash(t);return foc}

/* подсветка изменившегося текста в полях копирования (10 с) */
var HLA={},HLB={};function hlMark(t,a,b){try{{const now=Date.now(),hb=HLB[t.id];if(hb&&now-hb.t<1500)a=hb.a;HLB[t.id]={a,t:now}}const A=a.split(/(\s+)/),B=b.split(/(\s+)/);let p=0;while(p<A.length&&p<B.length&&A[p]===B[p])p++;let q=0;while(q<A.length-p&&q<B.length-p&&A[A.length-1-q]===B[B.length-1-q])q++;
const a1=A.slice(p,A.length-q),b1=B.slice(p,B.length-q),n=a1.length,m=b1.length,mk=new Array(m).fill(1);
if(n&&m&&n*m<=300000){const L=[];for(let i=0;i<=n;i++)L.push(new Uint16Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=a1[i]===b1[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);let i=0,j=0;while(i<n&&j<m){if(a1[i]===b1[j]){mk[j]=0;i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}}
const ch=B.map((x,k)=>k>=p&&k<B.length-q&&mk[k-p]&&/\S/.test(x));for(let k=1;k<B.length-1;k++)if(!/\S/.test(B[k])&&ch[k-1]&&ch[k+1]&&!/\n/.test(B[k]))ch[k]=true;
const ex=t.parentNode&&t.parentNode.classList.contains("tw")&&$(".tm",t.parentNode);if(!ch.some(Boolean)){if(ex){ex.innerHTML="";ex._v=null;clearTimeout(HLA[t.id]);delete HLA[t.id]}t.classList.remove("hlon");return}let w=t.parentNode;if(!w.classList.contains("tw")){w=document.createElement("div");w.className="tw";t.before(w);w.append(t)}let mr=$(".tm",w);if(!mr){mr=document.createElement("div");mr.className="tm";mr.dataset.for=t.id;mr.setAttribute("aria-hidden","true");w.append(mr)}
const e_=x=>x.replace(/&/g,"&amp;").replace(/</g,"&lt;");let h="",on_=false;B.forEach((x,k)=>{if(ch[k]&&!on_){h+="<b>";on_=true}else if(!ch[k]&&on_){h+="</b>";on_=false}h+=e_(x)});if(on_)h+="</b>";
const cs=getComputedStyle(t);["font","letterSpacing","lineHeight","paddingTop","paddingRight","paddingBottom","paddingLeft","textAlign","wordSpacing","tabSize"].forEach(k=>mr.style[k]=cs[k]);mr.style.width=t.clientWidth+"px";mr.style.height=t.clientHeight+"px";
mr.classList.remove("fade");mr.innerHTML=h+"\n";mr._v=b;t.classList.add("hlon");clearTimeout(HLA[t.id]);HLA[t.id]=setTimeout(()=>{mr.classList.add("fade");HLA[t.id]=setTimeout(()=>{mr.innerHTML="";mr._v=null;mr.classList.remove("fade");t.classList.remove("hlon");delete HLA[t.id]},1000)},29000)}catch(_){ERR(_)}}
["input","focusin","mousedown"].forEach(ev=>document.addEventListener(ev,e=>{const t=e.target;if(t.matches&&t.matches("textarea[id^=o]")&&t.classList.contains("hlon")||(ev=="input"&&t.matches&&t.matches("textarea[id^=o]"))){const m=t.parentNode&&t.parentNode.classList.contains("tw")&&$(".tm",t.parentNode);if(m){m.innerHTML="";m._v=null;clearTimeout(HLA[t.id]);delete HLA[t.id]}t.classList.remove("hlon")}},true));
