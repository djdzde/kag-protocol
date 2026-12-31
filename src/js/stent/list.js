function sl(){return slX(sl0())}
function slX(L){const fcR=e=>{const c=$(".fcc",e);if(!c)return null;const v=$(".fcv",c).value.trim();if(!v)return null;return{kd:$(".fck",c).value,v:frv(v),g:fcOpt($(".fck",c).value,v),on:$(".fcon",c).checked}};L.forEach(o=>{o.fail=o.el.classList.contains("bent");o.bap=o.fail||o.el.classList.contains("bap");o.inc=o.fail||(o.bap&&!o.kiss&&!!($(".bapz",o.el)&&$(".bapz",o.el).checked));if(o.bap){o.bf=false;o.xt=false}o.fc=o.bap?null:fcR(o.el);o.brk=[];const x=$(".esq",o.el);o.sqx=x&&!x.hidden&&x.value&&sqPart(o.k.slice(2),x.value)?x.value:""});
SRL().forEach(s=>{if(!arteryAvailable(s.dataset.k)||s.classList.contains("hid"))return;$$(".bent",s).forEach(e=>{const existing=L.find(o=>o.el===e),v=c=>$(c,e)?$(c,e).value:"",ix=$$(".es",e).map((x,n)=>x.checked?n:-1).filter(n=>n>=0),gb=$$(".egb",e).map(x=>x.checked);if(gb[0])ix.push(0,1);if(gb[1])ix.push(1,2);const I=[...new Set(ix)].sort();
const b={k:s.dataset.k,ix:I.length?I:[0],ost:!!($(".eo2",e)&&$(".eo2",e).checked),ean:!!($(".ean",e)&&$(".ean",e).checked),n:v(".en"),z:v(".ez"),b:v(".eb"),q:v(".eq"),sq:+e.dataset.seq,o:parseFloat(v(".eord")),el:e};
if(e.dataset.bfBreak){
 const info=JSON.parse(e.dataset.bfBreak),group=!info.historical&&$$(".bifb").find(g=>g.dataset.seq===info.group&&$(".bm",g).value===info.bm&&$(".bs2",g).value===info.bs&&$(".bt",g).value===info.tech);
 b.bfFailure=info;b.b=info.pre;b.q=info.pressure;b.b2=info.pre2||"";b.q2=info.pressure2||"";
 if($(".repeat-on",e)?.checked){b.repeatD=v(".rdb").trim();b.repeatP=v(".rdp").trim()}
 const members=group?L.filter(o=>!o.bap&&o.bf&&bfOfE(o.el)===group):[];
 const memberRole=o=>{const dest=o.bfSideRoute?.side||(o.tr1?o.tb:o.xt?o.xb:o.k),main=TRM(info.bm)?TRK(info.bm):info.bm;const role=dest===info.bs?"side":dest===main&&(!TRM(info.bm)||o.k===TB(info.bm))?"main":"";return !o.el.dataset.bfPickRole||o.el.dataset.bfPickRole===role?role:""};
 const matching=members.filter(o=>memberRole(o)===info.role);
 if(matching.length===1){matching[0].brk.push(b);if(existing)L.splice(L.indexOf(existing),1);return}
 if(members.length){b.bf=true;(members[0].bfAttempts??=[]).push(b);if(existing)L.splice(L.indexOf(existing),1);return}
 // No real implant in the selected group. Keep the failed attempt as an independent
 // failed-delivery event, never as an implanted stent or fictitious bifurcation member.
 const prior=L.find(o=>o!==existing&&o.fail&&o.bfFailure?.group===info.group&&o.bfFailure.role===info.role&&o.sq<b.sq);
 if(prior){prior.brk.push(b);if(existing)L.splice(L.indexOf(existing),1);return}
 const fail=existing||{...b,bap:true,fail:true,inc:true,brk:[],fc:null,db:"",db2:"",ov:false,bf:false,xt:false,tr1:false};
 Object.assign(fail,b,{bap:true,fail:true,inc:true,bf:false,xt:false,tr1:false});if(!existing)L.push(fail);return;
}
if(existing)return;
const C=L.filter(o=>o.k==b.k&&o.sq>b.sq),t=C.find(o=>o.ix.some(i=>b.ix.includes(i)))||C[0]||L.find(o=>o.k==b.k);if(t)t.brk.push(b)})});return L}
function sl0(){const out=[];SRL().forEach(s=>{if(s.classList.contains("hid"))return;$$(".ent",s).concat($(".ent",s)?[]:$$(".bent",s).slice(0,1)).forEach((e,i)=>{if(unresolvedRcaTransition(e))return;const v=c=>kissSourceValue($(c,e)),k=c=>$(c,e)&&$(c,e).checked,ix=new Set($$(".es",e).map((x,n)=>x.checked?n:-1).filter(n=>n>=0)),gb=$$(".egb",e).map(x=>x.checked);
if(gb[0]){ix.add(0);ix.add(1)}if(gb[1]){ix.add(1);ix.add(2)}const a=[...ix].sort();
const kiss=e.classList.contains("bap")&&e.classList.contains("kiss")?kissInfo(e):null;
if(kiss)kiss.balloons=kiss.paths.map((path,j)=>({path,segment:Number(v(".ks"+(j+1))),diameter:v(".kb"+(j+1)),pressure:v(".kp"+(j+1))}));
out.push({k:kiss?kiss.pair.artery:s.dataset.k,kiss,recan:e.classList.contains("recan")?{segment:Number(v(".rc-seg")),sub:!!k(".rc-sub"),valid:recanSites(s.dataset.k).includes(Number(v(".rc-seg")))}:null,cut:!kiss&&e.classList.contains("bap")&&!!k(".bap-cut"),i,ix:a.length?a:[0],ost:k(".eo2"),gr:gb[0]||gb[1],n:v(".en"),z:v(".ez"),p:v(".epp"),b:(()=>{const bb=k(".ebf")&&bfOfE(e);return bb&&$(".bpb",bb)?kissSourceValue($(".bpb",bb)):v(".eb")})(),q:(()=>{const bb=k(".ebf")&&bfOfE(e);return bb&&$(".bpq",bb)?kissSourceValue($(".bpq",bb)):v(".eq")})(),b2:k(".pre2on")&&!(k(".ebf")&&bfOfE(e))?v(".eb2"):"",q2:v(".eq2"),support:k(".wireSupport"),db:bifPostLegacySize(e,0),dp:v(".edp"),nc:k(".nc"),db2:bifPostLegacySize(e,1),dp2:v(".edp2"),nc2:k(".nc2"),bifPost:bifPostData(e),ov:k(".ov"),tr1:k(".tr1"),xt:k(".etx")&&!!v(".exb")&&!(k(".ebf")&&bfOfE(e)),xb:v(".exb"),xtt:+(v(".ext")||0),ean:k(".ean"),tb:v(".trs")||"pm",tt:+(v(".trt")||0),bf:k(".ebf"),ovc:k(".ov"),el:e,sq:+e.dataset.seq,o:parseFloat(v(".eord")),po:parseFloat(v(".epo"))})})});return out.map(o=>{
 const side=o.bf&&bfSideClin(bfOfE(o.el),o.el);
 if(side){
  o.bfSideRoute=side;
  if(side.tech==="T"){o.k=side.side;o.ix=[0,1,2].filter(i=>i<=side.end);o.ost=true;o.gr=false;o.xt=false;o.ovc=false}
  else {o.xt=true}
  return o;
 }
 if(["pka","pm","ov"].includes(o.k)&&o.bf){const bb=bfOfE(o.el),e=o.el;if(bb&&TRM($(".bm",bb).value)&&TB($(".bm",bb).value)==o.k){const x=$(".etx",e);o.tr1=!!(x&&x.checked&&$(".exb",e).value);o.tb=$(".exb",e).value;o.tt=+($(".ext",e).value||0);o.xt=false}}return o})}
/* Stage 1: a hidden diagnostic row and an ineligible RCA destination are distinct. */
const RCA_TRANSITION_NOTICE="ПКА: уточните переход стента. Выбранная ветвь недоступна при текущей анатомии.";
function rcaDestinationEligible(k){
 return XB.pka.includes(k)&&anatomyTransitionCompatible("pka",k)&&$("#dom").value!=="л"&&!!row(k)&&(vis(k)||OZ(k));
}
// The ordinary transition selector and quick Provisional share its selected
// valid branch (or the first eligible option when no valid selection exists).
function transitionDefault(e,branch,preserveInvalid=false){
 const source=e.closest(".srow").dataset.k,toggle=$(source==="tr"?".tr1":".etx",e);
 const available=opt=>source==="pka"?rcaDestinationEligible(opt.value):arteryAvailable(opt.value)&&anatomyTransitionCompatible(source,opt.value)&&vis(opt.value);
 const options=[...branch.options].filter(available);
 return options.some(o=>o.value===branch.value)?branch.value:preserveInvalid&&toggle?.checked?"":options[0]?.value||"";
}
function unresolvedRcaTransition(e){
 return e?.closest(".srow")?.dataset.k==="pka"&&e.matches(".ent:not(.bap):not(.recan)")&&
  $(".etx",e)?.checked&&!rcaDestinationEligible($(".exb",e)?.value);
}
function unresolvedRcaCards(){
 return on("stent")?$$(".srow[data-k=pka]:not(.hid) .ent").filter(unresolvedRcaTransition):[];
}
function rcaExportPending(){
 return unresolvedRcaCards().length>0;
}
function rcaCopyBlocked(id,pending=rcaExportPending()){
 if(!pending)return false;
 return id==="o1"?on("st2"):/^o[2-6]$/.test(id);
}
function syncRcaTransition(e,toggle,branch,third){
 const eligible=[...branch.options].filter(o=>rcaDestinationEligible(o.value));
 if(!toggle.checked){const dest=transitionDefault(e,branch);if(dest&&branch.value!==dest)branch.value=dest}
 const pending=unresolvedRcaTransition(e);
 for(const o of branch.options)syncUiProp(o,"hidden",!eligible.includes(o));
 syncUiProp(toggle,"disabled",!eligible.length);
 syncUiProp(toggle,"title",eligible.length?"":"Нет доступной ветви для перехода из ПКА");
 syncUiProp(branch,"disabled",!eligible.length);
 syncUiProp(third,"disabled",pending);
 let notice=$(".rca-route-notice",e);
 if(pending&&!notice){
  notice=document.createElement("div");
  notice.className="rca-route-notice";
  notice.setAttribute("role","status");
  notice.innerHTML='<span></span> <button class="sm" type="button" data-rca-route-clear>Снять переход</button>';
  e.append(notice);
 }
 if(notice){
  notice.hidden=!pending;
  const previous=branch.selectedOptions[0]?.textContent;
  $("span",notice).textContent=RCA_TRANSITION_NOTICE+(previous?" Выбрано: "+previous+".":"");
 }
}
document.addEventListener("click",event=>{
 const clear=event.target.closest?.("[data-rca-route-clear]");
 if(!clear)return;
 const e=clear.closest(".ent");
 if(!unresolvedRcaTransition(e))return;
 $(".etx",e).checked=false;
 upd();
});
const BF_CRUSH_TEXT=(balloon,diam,main,side)=>`${balloon} ${diam} мм выполнено сминание протрузированных в ${main} ячеек стента ${side}.`;
const BF_RECROSS_TEXT="Выполнен «рекроссинг» проводников.";
