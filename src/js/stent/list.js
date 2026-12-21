function sl(){return slX(sl0())}
function slX(L){const fcR=e=>{const c=$(".fcc",e);if(!c)return null;const v=$(".fcv",c).value.trim();if(!v)return null;return{kd:$(".fck",c).value,v:frv(v),g:fcOpt($(".fck",c).value,v),on:$(".fcon",c).checked}};L.forEach(o=>{o.fail=o.el.classList.contains("bent");o.bap=o.fail||o.el.classList.contains("bap");o.inc=o.fail||(o.bap&&!o.kiss&&!!($(".bapz",o.el)&&$(".bapz",o.el).checked));if(o.bap){o.bf=false;o.xt=false}o.fc=o.bap?null:fcR(o.el);o.brk=[];const x=$(".esq",o.el);o.sqx=x&&!x.hidden&&x.value&&sqPart(o.k.slice(2),x.value)?x.value:""});
SRL().forEach(s=>{if(s.classList.contains("hid"))return;$$(".bent",s).forEach(e=>{if(L.some(o=>o.el===e))return;const v=c=>$(c,e)?$(c,e).value:"",ix=$$(".es",e).map((x,n)=>x.checked?n:-1).filter(n=>n>=0),gb=$$(".egb",e).map(x=>x.checked);if(gb[0])ix.push(0,1);if(gb[1])ix.push(1,2);const I=[...new Set(ix)].sort();
const b={k:s.dataset.k,ix:I.length?I:[0],ost:!!($(".eo2",e)&&$(".eo2",e).checked),ean:!!($(".ean",e)&&$(".ean",e).checked),n:v(".en"),z:v(".ez"),b:v(".eb"),q:v(".eq"),sq:+e.dataset.seq,el:e};
const C=L.filter(o=>o.k==b.k&&o.sq>b.sq),t=C.find(o=>o.ix.some(i=>b.ix.includes(i)))||C[0]||L.find(o=>o.k==b.k);if(t)t.brk.push(b)})});return L}
function sl0(){const out=[];SRL().forEach(s=>{if(s.classList.contains("hid"))return;$$(".ent",s).concat($(".ent",s)?[]:$$(".bent",s).slice(0,1)).forEach((e,i)=>{const v=c=>$(c,e)?$(c,e).value:"",k=c=>$(c,e)&&$(c,e).checked,ix=new Set($$(".es",e).map((x,n)=>x.checked?n:-1).filter(n=>n>=0)),gb=$$(".egb",e).map(x=>x.checked);
if(gb[0]){ix.add(0);ix.add(1)}if(gb[1]){ix.add(1);ix.add(2)}const a=[...ix].sort();
const kiss=e.classList.contains("bap")&&e.classList.contains("kiss")?kissInfo(e):null;
if(kiss)kiss.balloons=kiss.paths.map((path,j)=>({path,segment:Number(v(".ks"+(j+1))),diameter:v(".kb"+(j+1)),pressure:v(".kp"+(j+1))}));
out.push({k:kiss?kiss.pair.artery:s.dataset.k,kiss,recan:e.classList.contains("recan")?{segment:Number(v(".rc-seg")),sub:!!k(".rc-sub"),valid:recanSites(s.dataset.k).includes(Number(v(".rc-seg")))}:null,cut:!kiss&&e.classList.contains("bap")&&!!k(".bap-cut"),i,ix:a.length?a:[0],ost:k(".eo2"),gr:gb[0]||gb[1],n:v(".en"),z:v(".ez"),p:v(".epp"),b:(()=>{const bb=k(".ebf")&&bfOfE(e);return bb&&$(".bpb",bb)?$(".bpb",bb).value:v(".eb")})(),q:(()=>{const bb=k(".ebf")&&bfOfE(e);return bb&&$(".bpq",bb)?$(".bpq",bb).value:v(".eq")})(),b2:k(".pre2on")&&!(k(".ebf")&&bfOfE(e))?v(".eb2"):"",q2:v(".eq2"),support:k(".wireSupport"),db:v(".edb"),dp:v(".edp"),nc:k(".nc"),db2:k(".pb2on")?v(".edb2"):"",dp2:v(".edp2"),nc2:k(".nc2"),ov:k(".ov"),tr1:k(".tr1"),xt:k(".etx")&&!!v(".exb")&&!(k(".ebf")&&bfOfE(e)),xb:v(".exb"),xtt:+(v(".ext")||0),ean:k(".ean"),tb:v(".trs")||"pm",tt:+(v(".trt")||0),bf:k(".ebf"),ovc:k(".ov"),el:e,sq:+e.dataset.seq,o:parseFloat(v(".eord")),po:parseFloat(v(".epo"))})})});return out.map(o=>{
 const side=o.bf&&bfSideClin(bfOfE(o.el),o.el);
 if(side){
  o.bfSideRoute=side;
  if(side.tech==="T"){o.k=side.side;o.ix=[0,1,2].filter(i=>i<=side.end);o.ost=true;o.gr=false;o.xt=false;o.ovc=false}
  else {o.xt=true}
  return o;
 }
 if(["pka","pm","ov"].includes(o.k)&&o.bf){const bb=bfOfE(o.el),e=o.el;if(bb&&TRM($(".bm",bb).value)&&TB($(".bm",bb).value)==o.k){const x=$(".etx",e);o.tr1=!!(x&&x.checked&&$(".exb",e).value);o.tb=$(".exb",e).value;o.tt=+($(".ext",e).value||0);o.xt=false}}return o})}
const BF_CRUSH_TEXT=(balloon,diam,main,side)=>`${balloon} ${diam} мм выполнено сминание протрузированных в ${main} ячеек стента ${side}.`;
const BF_RECROSS_TEXT="Выполнен «рекроссинг» проводников.";
