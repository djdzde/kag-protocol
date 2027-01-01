function ostialWireParent(entry,artery){
 if(entry.bap||!entry.ost||!artery?.ost&&!artery?.oost)return "";
 const parent=PAR[entry.k];
 if(!parent||!ag(parent)||!vis(parent)||KAGAnatomy.hasRecords()&&KAGAnatomy.live().arteries?.[entry.k]?.parent!==parent)return "";
 const lesion=Number(artery.v[0])>0||artery.occ&&artery.oost||artery.rs&&artery.ss[0];
 return lesion?parent:"";
}
// Optional protection is a route of the ordinary implant, never a procedure target.
function transitionProtection(e,system){
 if(!e||e.bap||e.fail||e.recan||e.ocHits?.length||!e.tr1&&!e.xt||system?.startsWith("G"))return "";
 const source=e.k,target=e.tr1?e.tb:e.xb;
 let protect="";
 if(source==="tr"&&(target==="pm"||target==="ov")&&!separateOstia())protect=target==="pm"?"ov":"pm";
 else if(source==="pm"&&/^dv[23]?$/.test(target))protect="pm";
 else if(source==="ov"&&/^vtk[23]?$/.test(target))protect="ov";
 else if(source==="pka"){
  if(/^zbv[23]?$/.test(target))protect="zmzhv";
  else if(target==="zmzhv"){
   const eligible=["zbv","zbv2","zbv3"].filter(k=>vis(k));
   if(eligible.length===1)protect=eligible[0];
  }
 }
 return protect&&vis(source)&&vis(target)&&vis(protect)&&procedureSystem(target)===system&&procedureSystem(protect)===system?protect:"";
}
function ffrItems(){
 if(!(on("frk")||on("mrk"))||!on("stent"))return [];
 return A.concat(grafts().map(g=>ag("g_"+g.k))).flatMap(a=>{
  const r=row(a.k);
  if(!r||r.classList.contains("hid")||r.hidden)return [];
  const o=R(r),kind=o.fr?"ФРК":o.mr?"МРК":"";
  const readings=o.phys;
  const v=frv(String(o.fr||o.mr));
  const L=readings??(a.k.startsWith("g_")&&o.fr&&o.mr?[{kind:"ФРК",v:frv(o.fr),i:null},{kind:"МРК",v:frv(o.mr),i:null}]:(kind&&v?[{kind,v,i:null}]:[]));
  if(!L.length)return [];
  const kinds=[...new Set(L.map(x=>x.kind))];
  const values=readings||L.length>1?physCompact(L).map(x=>(kinds.length>1?x.kind+" ":"")+(x.pullback?"↔ ":x.i==null?"":SG[x.i]+" ")+x.v).join(" / "):v;
  const sig=readings||L.length>1?L.some(x=>FSIG(x.kind,x.v)===true):FSIG(kind,v);
  return [{k:a.k,kind:kinds.join("/"),v:values,sig,readings:readings??(L.length>1?L:null),el:$(".ford",r)}];
 });
}
/* этап 3: gen() = сборка текста genT() + применение записей в страницу (FX) после неё */
function gen(){const FX=[];let verified=false;ClinicalExport.start();window.GFX=FX;try{window.MDLON=1;prepareModelRows();MEL=modelElementMap;const M=MODEL(),els=MEL;MEL=null;window.MDLON=0;GM=M;GMV=MVIEW(M,els);try{genT(FX,M);verified=true}catch(e){/* запасной путь: если модели чего-то не хватило — собрать текст по странице, как до этапа 3 */ERR(e);FX.length=0;GM=null;GMV=null;window.GENFB=(window.GENFB||0)+1;genT(FX,M)}}finally{if(SEM)SEM.byRow=null;window.SEM=SEM;GM=null;GMV=null;MEL=null;window.MDLON=0;window.GFX=null;window.GFXAPPLY=1;try{FX.forEach(f=>f());ClinicalExport.finish(verified)}finally{window.GFXAPPLY=0}}}
// RPO-6 source selection may require the complete actually emitted
// timeline (e.g. a second eligible TA/BK). Resolve those identities in a
// discard-only render before using any subsequent lesion information.
// The ordinary generator, wizard's hypothetical plans and empty RPO
// retain their single legacy pass.
function genT(FX,M,plannedNumbers,plannedCells,plannedKisses,plannedDissections,plannedKissSources){
 const args=[FX,M,plannedNumbers,plannedCells,plannedKisses,plannedDissections,plannedKissSources];
 const drafts=!plannedNumbers&&PostOcclusion.hasDraft()?PostOcclusion.snapshot().filter(d=>!d.conflict&&rpoHasFindings(d)):[];
 if(!drafts.length)return genT0(...args);
 const capture=()=>({gen:{...GEN},sem:SEM,as:AS,sf:SF,gfx:window.GFX});
 const restore=saved=>{
  if(SEM&&SEM!==saved.sem)SEM.byRow=null;
  SEM=saved.sem;AS=saved.as;SF=saved.sf;window.GFX=saved.gfx;
  for(const k in GEN)delete GEN[k];Object.assign(GEN,saved.gen);
 };
 const saved=capture(),pins=new Map();
 const needsProbe=drafts.some(d=>d.anchor.mode==="failed"&&
  (d.percent.some(rpoStenosisPercent)||d.restenosis.some(rpoStenosisPercent)||
   d.source.kind!=="micro"&&rpoStenosisPercent(d.originPercent)));
 if(needsProbe){
  const scratch=[];
  try{window.GFX=scratch;genT0(scratch,M,null,null,null,null,null,{probe:true,pins})}
  finally{restore(saved)}
 }
 const context={enabled:true,pins,activated:new Set(),invalid:false},at=FX.length;
 genT0(...args,context);
 // A different actual source/procedure set may not silently inherit the
 // probe's observation. Re-render the accepted source-only preview and
 // leave its status incomplete rather than applying a stale treatment.
 if(context.invalid){FX.length=at;restore(saved);genT0(...args,{blocked:true})}
}
function genT0(FX,M,plannedNumbers,plannedCells,plannedKisses,plannedDissections,plannedKissSources,rpoContext){
 const cellPlans=new Map(),cellRanges=[],kissPlans=new Map(),kissSources=plannedKissSources||new Map();
 const kissSourceOf=seq=>{if(!kissSources.has(seq))kissSources.set(seq,{main:[],side:[],pre:[]});return kissSources.get(seq)};
 // Legacy relationship is acceptable only when there is exactly one
 // eligible group. A stale/ambiguous physical link supplies no diameter.
 const kissOwned=(e,b)=>{const el=e.el;if(!el||!$(".ebf",el)?.checked)return false;
  const id=el.dataset.bfx;if(id)return id===b.dataset.seq;
  return bfCands(el.closest(".srow").dataset.k).length===1&&bfOfE(el)===b;
 };


 FX.push(()=>{
  window.pciCellTokens={text:GEN.o2||"",ranges:cellRanges};
  for(const card of $$(".bifb")){
   const state=cellPlans.get(card.dataset.seq),saved=cellOverride(card);
   if(on("stent")&&saved.key&&state?.key!==saved.key)delete card.dataset.cellBalloon;
   const d=$(".bpb",card),p=$(".bpq",card);
   markCellReuse(d,state?.d&&d.value.trim());
   markCellReuse(p,state?.p&&d.value.trim()&&p.value.trim());
   const plan=kissPlans.get(card.dataset.seq);
   paintSavedKiss(card,plan);
   if(on("stent")&&applySavedKissAuto(card,kissSources.get(card.dataset.seq),plan))window.KISS_AUTOFILL_CHANGED=true;
   paintKissLabels(card);

  }
 });
 // The settings follow the coronary basin, not the current catheter/ostium.
 const wireOverride=window.WOVR;
 const wirePrefs=Object.fromEntries(["L","R"].map(b=>[b,{
  choice:false,limit:2,minimum:1,effective:1,
  requested:(typeof wireOverride==="number"?wireOverride:wireOverride?.basin===b?wireOverride.count:0)||Number($(wirePrefSelector(b)).value)||1
 }]));
 let wireBasins=[],anomalyRouteIssue="";
 FX.push(()=>{window.anomalyRouteIssue=anomalyRouteIssue});
 const wireText={L:[],R:[]};
 const wireFor=sys=>wirePrefs[wireBasin(sys)||wireBasins[0]||"L"];
 FX.push(()=>WIREPROJECT(wirePrefs,wireBasins,wireText));
 AS=null;SEM=SEMB();
 const rpoDrafts=new Map((SEM.rpoDraft||[]).map(d=>[d.anchor.artery,d])),rpoPreview=new Map(),rpoSources=new Map();
 const rpoTrace=new Map([...rpoDrafts].filter(([,d])=>!d.conflict&&d.anchor.mode==="failed").map(([k])=>[k,{ta:[],dilation:[]}]));
 const rpoObserved=new Map(),rpoBgPlans=new Map(),rpoEmissions=new Map(),rpoKagNegative=new Map();
 // RPO-7: proof is produced only by a real emitted observation, never from
 // a visible status string or a candidate source. Source identity is also
 // part of the owning text fragment, so a same-looking replacement cannot
 // silently inherit a clinician's custom insertion.
 const rpoRecord=(k,cell,kind,position,ref,plan)=>{
  const d=rpoDrafts.get(k);
  if(!cell||!d||d.conflict||!plan?.contributes||rpoEmissions.has(k))return;
  const anchor=JSON.stringify(d.anchor),identity=JSON.stringify([d.anchor,kind,position||"",ref??null]);
  const knownOld=rpoKnownOld(k),measuredKnown=plan.coverage.restenosis.flatMap((grade,i)=>grade!==null&&knownOld.mask[i]&&plan.coverage.oldImplants[i]?.startsWith("known:")?[{i,grade}]:[]);
  const knownAssessment=measuredKnown.length?{signature:knownOld.signature,sites:measuredKnown}:null;
  const negative=rpoKagNegative.get(k),hits=negative?measuredKnown.filter(({i})=>negative.mask[i]):[];
  // A diagnostic contradiction is evidence only when the initial KAG
  // actually asserts an absence for this known documented implant and
  // this very observed source measures restenosis inside its coverage.
  // Never infer a conflict with a different newly discovered stent.
  const contradiction=hits.length?{sites:hits,fields:[...negative.fields]}:null;
  rpoEmissions.set(k,{k,anchor,kind,position:position||"",ref:ref??null,identity,contradiction,knownAssessment,complete:!plan.partial&&!plan.medinaIssue});
  (cell.rpoSources??=[]).push(identity);
 };
 const rpoBgEmitted=(k,system)=>{
  const plan=rpoBgPlans.get(k);rpoActivate(k,system,plan);
  if(system&&system===procedureSystem(k)&&!system.startsWith("G"))rpoRecord(k,TAR.at(-1),"bg","",null,plan);
 };
 // Identity and activation are scoped to this one render and actual
 // native source; no data are written into the original SEM.les.
 const rpoPin=(d,p)=>p.slot?JSON.stringify([d.source.kind,d.source.position||"",p.picked?.ref??null]):null;
 const rpoActivate=(k,system,plan)=>{
  if(!rpoContext?.enabled||anomalyRouteIssue||!system||system.startsWith("G")||system!==procedureSystem(k)||rpoObserved.has(k))return;
  const view=rpoTreatmentView(plan);if(!view)return;
  rpoObserved.set(k,view);rpoContext.activated.add(k);
 };
 const rpoActivateFailed=(k,system,kind,position,ref=null)=>{
  const d=rpoDrafts.get(k),pin=rpoContext?.pins?.get(k);
  if(!rpoContext?.enabled||!pin||d?.conflict)return;
  if(pin!==JSON.stringify([kind,position||"",ref]))return;
  rpoActivate(k,system,rpoSourceGroups(d,kind));
 };
 FX.push(()=>PostOcclusion.showPreview(rpoPreview,rpoSources));
 const NK=on("st2")&&on("stent")&&!!($("#nkg")||{}).checked,ST2=on("st2")&&on("stent")&&!NK;let ST2T_=null,H0_="";FX.push(()=>{window.ST2T=null;window.bifPre2Count=0;$$(".bfz").forEach(x=>{x.classList.remove("bfz");x.title=""})});const SYT=synCalc(FX),SYV=(()=>{const sy=$("#syn");return!sy.dataset.t&&(M.focus!=="syn"||SYT===null)?SYT??"":sy.value})();let sz=SEM.op.sz;const ac=AC[SEM.op.acc],hepDose=num(SEM.op.hep),hep=Number.isFinite(hepDose)&&hepDose>0?SEM.op.hep:"",EA=SEM.st.map(SCPE).filter(e=>!e.recan||e.recan.valid),E=EA.filter(e=>!e.bap),EB=EA.filter(e=>e.bap);
const postCInputs=bifPostPending(),postCActive=postCInputs.length>0;
const B=SEM.bif.map(x=>Object.assign({},x)),inB=e=>{if(!e.bf)return-1;const b=bfOfE(e.el);return b?B.findIndex(x=>x.el===b):-1},fem=!on("male"),oks=on("oks");
 const overlapApplied=new Map(),overlapCache=new WeakMap();
 const overlapShape=e=>{
  let v=overlapCache.get(e);
  if(!v||v.iv!==e.ivp){
   v={iv:e.ivp,shape:STENT_OVERLAP.implant(e,B[inB(e)]?.el.dataset.seq||"")};
   overlapCache.set(e,v);
  }
  return v.shape;
 };
 const overlapInverse=new Map(),overlapInverseByImplant=new Map(),overlapChecked=new Map();
 let overlapNeighbors={};
 SEM.overlap=STENT_OVERLAP.snapshot(overlapNeighbors,overlapApplied);
 FX.push(()=>syncOverlapControls(overlapNeighbors,overlapChecked));

 // Semantic annotation is written only through FX for the real generation,
 // never by a hypothetical wizard-plan simulation. Text is never altered.
 const ownParts={o1:[],o2:[],o3:[],o4:[],o5:[],o6:[]};
 const implantIdentity=e=>JSON.stringify([e.sq,e.k,e.tr1?e.tb:e.xt?e.xb:"",e.ix,e.tr1?e.tt:e.xt?e.xtt:null,!!e.ost,!!e.bap,!!e.fail,e.bfSideRoute?.side||"",e.bfSideRoute?.tech||"",(e.brk||[]).map(b=>[b.sq,b.k,b.ix]).sort()]);
 const dxIdentity=e=>{const c=e.el&&window.dxOf?.(e.el);return c?JSON.stringify([implantIdentity(e),c.dataset.ownSource||"",c.dataset.dxLocation||"auto"]):""};
 const eventIdentity=x=>[x.id,x.t,x.k,x.ix,x.t==="ca"?x.g("cam"):x.t==="nr"?x.nk:x.t==="ac"?[x.g("adx"),x.g("ada"),x.g("ara")]:null,DEAD[x.id]?.id||"",DEPD[x.id]?.id||"",SEM.ev.filter(y=>y.d.dataset.nrof===x.id).map(y=>y.seq).sort()];
 const unitIdentity=u=>u.ev?"event:"+JSON.stringify(eventIdentity(u.ev)):u.ffr?"phys:"+JSON.stringify(u.ffr.map(x=>[x.k,x.kind]).sort()):"unit:"+JSON.stringify([u.bi>=0?[B[u.bi].el.dataset.seq,B[u.bi].bm,B[u.bi].bs,B[u.bi].tech]:null,(u.L||u.pd||[]).flatMap(e=>[implantIdentity(e),...(e.bfAttempts||[]).map(implantIdentity),dxIdentity(e)]).sort(),(u.X||[]).map(implantIdentity).sort()]);
 const rangeOwn=(id,key,prefix,through,normalize=normalizeProtocolText)=>{
  const a=normalize(prefix),z=normalize(through),v=GEN[id]||"";
  if(z.startsWith(a)&&v.startsWith(z)&&z.length>a.length)ownParts[id].push({key,from:a.length,to:z.length});
 };
 FX.push(()=>{
  const identity=JSON.stringify([Object.keys(INFO).sort().map(k=>[k,INFO[k].epic.thirds,INFO[k].epic.oc,!!INFO[k].rs,!!INFO[k].th,!!INFO[k].sth]),EA.flatMap(e=>[implantIdentity(e),...(e.bfAttempts||[]).map(implantIdentity)]).sort(),B.map(b=>[b.el.dataset.seq,b.bm,b.bs,b.tech]).sort(),SEM.ev.filter(x=>x.ok).map(x=>[x.seq,x.t,x.k,x.ix,x.t==="ac"?[x.g("adx"),x.g("ada"),x.g("ara")]:null]).sort(),EA.map(dxIdentity).filter(Boolean).sort(),kagAccesses().map(x=>x.site)]);
  const rpoOwn=rpoEmissions.size?":rpo:"+JSON.stringify([...rpoEmissions.values()].map(x=>x.identity).sort()):"";
  OwnText.publish(ownParts,Object.fromEntries(Object.keys(ownParts).map(id=>[id,id==="o2"?identity+":"+JSON.stringify([NK,ST2])+rpoOwn:identity])));
 });

const uniq=a=>[...new Set(a)];
{const f=[...E].sort((a,b)=>(isNaN(a.o)?1000+a.sq:a.o)-(isNaN(b.o)?1000+b.sq:b.o))[0];SF=f?ag(f.k).sys:"L"}
const lb=e=>e.bfSideRoute?sh(e.bfSideRoute.side):e.tr1?(e.k=="tr"?"ствола ЛКА-":sh(e.k)+"-")+ag(e.tb).n:e.xt?sh(e.k)+"-"+BNm(e.xb):sh(e.k);const recanK=()=>uniq(EB.filter(e=>e.recan).map(e=>e.k)),recanName=()=>recanK().length?"попытка реканализации "+j(recanK().map(k=>k==="tr"?"ствола ЛКА":BNm(k))):"",bapK=()=>uniq(EB.filter(e=>!e.recan&&(e.fail?!!e.b:(e.inc||!E.length))).map(e=>e.k)),failK=()=>uniq(EB.filter(e=>e.fail&&!e.recan).map(e=>e.k).concat(E.flatMap(e=>(e.bfAttempts||[]).map(b=>b.bfFailure.role==="side"?b.bfFailure.bs:b.k)))),bapN=k=>k=="tr"?"ствола ЛКА":k.startsWith("g_")?gNm(k.slice(2),1,1):BNm(k);
const tlp=(det,ext)=>{ext=ext||"";const fk=failK(),bk_=bapK();let fp=fk.length?"попытка стентирования "+j(fk.map(bapN)):"";const r=!E.length?(bk_.length?"ТЛБАП "+j(bk_.map(bapN))+ext:""):tlp0(det)+ext+(bk_.length?", ТЛБАП "+j(bk_.map(bapN)):"");if(!r&&fp)fp+=ext;return[r,fp,recanName()].filter(Boolean).join(", ")},tlp0=det=>{const gm={},grp=[],bfB=e=>inB(e)>=0&&B[inB(e)].tech!="prov"&&!B[inB(e)].prv,bfL={};E.forEach(e=>{if(bfB(e)&&bfL[lb(e)]==null)bfL[lb(e)]=inB(e)});E.forEach(e=>{const own=bfB(e),bi_=own?inB(e):bfL[lb(e)]!=null?bfL[lb(e)]:inB(e),bf_=own||bfL[lb(e)]!=null,key=lb(e)+(bf_?"|b"+bi_:"");if(!gm[key]){gm[key]={key,nm:lb(e),bf:bf_,bi:bi_,L:[],sc:1e9};grp.push(gm[key])}const g=gm[key];g.L.push(e);g.sc=Math.min(g.sc,hscore(e))});grp.forEach(g=>g.s0=g.sc);grp.forEach(g=>{if(g.bf){const m=Math.min(...grp.filter(x=>x.bf&&x.bi==g.bi).map(x=>x.s0));g.sc=m+(g.s0-m)/1e5}});grp.sort((a,b)=>a.sc-b.sc);
const tx=g=>{if(!det)return g.nm;const runs=[];g.L.forEach(e=>{const r=runs[runs.length-1];const z_=e.z?zo(e.z):"___";if(r&&r.n==e.n)r.z.push(z_);else runs.push({n:e.n,z:[z_]})});const pp_=$$("#evts .evt[data-t=pf]").filter(d=>($(".t_pap",d)||{}).value=="1"&&($(".evk",d)||{}).value==g.L[0].k&&!g.L.some((e_,i_)=>0)).map(d=>"покрытый стент Papyrus"+(($(".v_papz",d)||{}).value?" "+zs($(".v_papz",d).value)+" мм":""));return`${g.nm} (СЛП ${runs.map(r=>r.n+" "+j(r.z)).join(" и ")} мм${pp_.length?", "+pp_.join(", "):""})`};
const prt=g=>{if(det||g.bf)return[tx(g)];const e=g.L[0],nn=k=>k=="tr"?"ствола ЛКА":sh(k);if(!TSPL(e,grp.flatMap(x=>x.L)))return[g.nm];return e.tr1?[nn(e.k),nn(e.tb)]:e.xt&&e.xb?[nn(e.k),BNm(e.xb)]:[g.nm]};const rs=[];grp.forEach(g=>{const its=prt(g).filter(x=>det||g.bf||!rs.some(r=>!r.bf&&r.it.includes(x)));if(!its.length)return;const r=rs[rs.length-1];if(r&&r.bf==g.bf){its.forEach(x=>{r.it.push(x);r.bi.push(g.bi)})}else rs.push({bf:g.bf,it:its,bi:its.map(()=>g.bi)})});
const jb=r=>{if(!r.bf)return j(r.it);if(det){const ub=uniq(r.bi);return ub.length>2?ub.map(b=>j(r.it.filter((x,q)=>r.bi[q]==b))).join("; "):ub.length>1?ub.map(b=>j(r.it.filter((x,q)=>r.bi[q]==b))).join(", а также "):j(r.it)}const out=[],seen=[];r.bi.forEach((b,i)=>{if(seen.includes(b))return;seen.push(b);const nm=r.it.filter((x,q)=>r.bi[q]==b);const nm_=PTY(B[b].bm)?nm.filter(x=>!nm.some(y=>y!==x&&y.startsWith(x+"-"))):nm;out.push(nm_.length==2&&!TRM(B[b].bm)?nm_.join("-"):nm_.length==2&&new Set(r.bi).size>1?nm_.join("/"):j(nm_))});return j(out)};
const P=rs.map((r,i)=>(i?"":r.bf?"с ":"со ")+(r.bf?"бифуркационным стентированием ":"стентированием ")+jb(r));return"ТЛБАП "+(rs.length>1&&rs.slice(0,-1).some(r=>(r.bf&&!det?new Set(r.bi).size:r.it.length)>1)||P.length>1&&P.some(x=>/ и /.test(x))?P.join(", "):j(P))};
const side=ac[1].startsWith("прав")?"правой":"левой",an=accessAnesthesia(ac);
const kagSites=kagAccesses(),lastKagSite=kagSites.at(-1),extraKag=kagSites.length>1;
const stK=e=>{const bi=inB(e);if(bi>=0){const bo=parseFloat($(".bord",B[bi].el).value);if(!isNaN(bo))return bo}return isNaN(e.o)?1000+e.sq:e.o},covK=(e,k)=>e.k==k||(e.tr1&&e.tb==k)||(e.xt&&e.xb==k);
const FF=EA.length?ffrItems():[];FF.forEach(x=>{const m=parseFloat(x.el.value),cv=(E.length?E:EA).filter(e=>covK(e,x.k));x.st=E.some(e=>covK(e,x.k));x.key=!isNaN(m)?m:cv.length?Math.min(...cv.map(stK))-.5:1e6+A.findIndex(a=>a.k==x.k)});
const stMin=EA.length?Math.min(...(E.length?E:EA).map(stK)):0,ffrFirst=FF.some(x=>x.key<stMin);FX.push(()=>{window.FFRL=RLZ(FF)});
{const W=[];if(ffrFirst)uniq(E.filter(e=>!e.k.startsWith("g_")).flatMap(e=>[e.k,e.tr1?e.tb:null,e.xt?e.xb:null]).filter(Boolean)).forEach(k=>{if(k!="tr"&&!FF.some(x=>x.k==k))W.push(k)});const W2=FF.filter(x=>x.st&&x.key>Math.min(...E.filter(e=>covK(e,x.k)).map(stK))).map(x=>x.k);FX.push(()=>{window.FFRW=W;window.FFRW2=W2})}
const anomalyGraph=KAGAnatomy.hasRecords()?KAGAnatomy.live():null,anomalyLines=anomalyGraph?.ok?anomalyGraph.records.map(kagAnomalyDescription):[];
const anomalous=!!anomalyLines.length;
const diagnosticOnly=anomalyGraph?.diagnosticOnly===true;
const FK_=on("frk")&&MVAL("ФРК"),MK_=on("mrk")&&MVAL("МРК"),ex=[];if(FK_&&MK_)ex.push("измерение фракционного резерва кровотока (ФРК) и моментального резерва кровотока (МРК)");else if(FK_)ex.push("измерение фракционного резерва кровотока (ФРК)");else if(MK_)ex.push("измерение моментального резерва кровотока (МРК)");
if(!diagnosticOnly){const cn=[on("ivus")?"внутрисосудистого ультразвукового исследования":"",on("oct")?"оптической когерентной томографии":""].filter(Boolean),ctl=cn.length?"под контролем "+cn.join(" и "):"";if(on("stent")){const ex_=($$("#evts .evt[data-t=ra]").length?" с ротационной атерэктомией":"")+(ctl?" "+ctl:""),sx=EA.length?tlp(0,ex_):"ТЛБАП со стентированием ___"+ex_;if(!PZ("intro")&&!ST2){}else if(((FF.length&&!ffrFirst)||(!FF.length&&B.some(b=>b.bfr)))&&ex.length){const m_=ex.pop();ex.push(sx+(ST2?"":" (см. протокол операции)"),m_)}else ex.push(sx+(ST2?"":" (см. протокол операции)"))}else if(ctl)ex.push("под контролем "+[on("ivus")?"внутрисосудистого ультразвукового исследования (ВСУЗИ)":"",on("oct")?"оптической когерентной томографии (ОКТ)":""].filter(Boolean).join(" и "))}
if(diagnosticOnly&&on("stent"))ex.length=0;
const h0_=(ac[2]=="r"?`На ${side} руке проведен тест Аллена – положительный. `:"")+`Произведена антисептическая обработка операционного поля. Операционное поле изолировано стерильным бельем. Под местной анестезией ${an} выполнена пункция ${ac[1]}, установлен интродьюсер ${sz}F. `+kagAccessText(kagSites)+(hep?`Для профилактики тромбообразования введено ${hep} тыс. ЕД гепарина. `:""),h=(H0_=h0_.trim(),anomalous?h0_+kagCatheterizationText(anomalyGraph)+(ex.length?", далее – "+ex.join(", "):"")+".":h0_+"Выполнена "+(()=>{const aL=A.some(a=>a.sys=="L"&&vis(a.k)),aR=A.some(a=>a.sys=="R"&&vis(a.k)),one=!(aL&&(aR||separateOstia())),GR=grafts();const left=separateOstia()&&aL?"передней межжелудочковой ветви (ПМЖВ), огибающей ветви (ОВ)":"";const base=left?left+(aR?" и правой коронарной артерии":""):aL&&aR?"левой и правой коронарных артерий":aL?"левой коронарной артерии":"правой коронарной артерии";if(!GR.length)return(one?"селективная катетеризация "+base+" с её":"последовательная селективная катетеризация "+base+" с их");const seen={};return"последовательная селективная катетеризация "+j([aL&&aR&&!left?"левой, правой коронарных артерий":base].concat(GR.map(g=>{if(g.t==="МКШ"&&gRightTarget()){const ab=graftAbbr(g.k),f=!seen[ab];seen[ab]=1;return gNm(g.k,true,true,f)}if(g.k==="pm"&&g.t==="МКШ"&&LS.pz?.lvga)return gNm(g.k,true,true,true);const f=!seen[g.t];seen[g.t]=1;return(f?(g.t=="МКШ"?"мамарокоронарного шунта (МКШ)":"аортокоронарного шунта (АКШ)"):g.t)+" к "+ag(g.k).n})))+" с их"})()+" полипроекционной ангиографией"+(ex.length?", далее – "+ex.join(", "):"")+".");
const factualKagHeader=anomalous?h0_+kagCatheterizationText(anomalyGraph)+".":h;
const dom0={"п":"правый","л":"левый","с":"сбалансированный"}[SEM.op.dom.toLowerCase()]||"правый",dom=(dom0=="правый"&&vis("pka")&&isOc(R(row("pka")))?"исходно ":"")+dom0;
const ownConclusion=[];const TZ=[],T={},INFO={},C=[A.some(a=>a.sys=="L"&&vis(a.k))&&A.some(a=>a.sys=="R"&&vis(a.k))?"Тип коронарного кровоснабжения: "+dom+".":""],CI=[],CIK=[],NST=[],FIST=[],occDraft=[],findingDraft=[];
const DLA=[],DLE=[],dlT=(k,o)=>{if(k.startsWith("g_"))return"";const mm=v=>{const t=String(v||"").trim().replace(".",",");return t?" до "+t+" мм":""},loc=ix=>!ix.length?"":ix.length==3?"на всём протяжении":"в "+j(ix.map(i=>(k=="tr"?N2:N1)[i]))+SEGW(k,ix,"п"),r=[];
if(o.ane){const ix=[0,1,2].filter(i=>o.asg&&o.asg[i]),les=[0,1,2].filter(i=>o.v[i]!=null&&o.v[i]>0),rel=ix.length&&ix.every(i=>les.includes(i));r.push(((rel?(o.apo?"проксимальнее стеноза":"дистальнее стеноза"):loc(ix))+` аневризматически расширен${AGR(k,"","а")}${mm(o.adm)} (${o.atp?"мешотчатая":"веретенообразная"} аневризма${o.ath?" с пристеночным тромбом":""})`).trim());DLA.push({k,th:o.ath})}
if(o.ect){const ix=o.etp?[0,1,2].filter(i=>o.esg&&o.esg[i]):[0,1,2];r.push((loc(ix)+` эктазирован${AGR(k,"","а")}${mm(o.edm)}`).trim());DLE.push({k,d:!o.etp,zc:o.ezc})}
return r.join(", ")};
const separate=separateOstia(),treatedLowTimi=new Map();let anomalyObservedNonstenotic=false,shortLmOnly=false;
A.forEach(a=>{if(!vis(a.k)||anomalyGraph?.arteries?.[a.k]?.status==="unresolved")return;const x=art(a,row(a.k)),o=x.o,dl_=dlT(a.k,o);
 // This is the exact native old-stent negative branch of art(), not a
 // text search. Its stated coverage is the explicitly marked old implant
 // thirds. The separately approved distal-neutral correction does not
 // enter this map, nor do occluded, thrombosed or assessed positive stents.
 // Retain this typed actually assembled diagnostic claim even before RPO:
 // a clinician may have made either diagnostic field manual at that time.
 if(o.stn&&o.ss.some(Boolean)&&!x.occInStent&&!(o.th&&o.ths)&&!x.stDist&&!o.rs)
  rpoKagNegative.set(a.k,{mask:o.ss.slice(0,3),signature:rpoKnownOld(a.k).signature,fields:["o1"]});
if(anomalyLines.length&&x.descriptiveOnly)anomalyObservedNonstenotic=true;
if(oks&&on("stent")&&o.timi&&["0","I","II"].includes(o.tm)&&E.some(e=>covK(e,a.k))){
 treatedLowTimi.set(a.k,"кровоток TIMI "+o.tm);
}if(occNeedsSite(o))occDraft.push(BNm(a.k));for(const d of x.drafts)findingDraft.push(BNm(a.k)+": "+d.text);
if(a.k==="pka"){
 const m=medinaRcaOstia(o);
 if(m&&m.count<m.need){
  // When both ostia were selected, their existing artery-specific draft already
  // says which finding is incomplete. Do not duplicate that finding.
  const hasDaughterDraft=m.need===2&&m.daughters.filter(d=>d.o.ost&&!(d.value>=50)&&arteryDrafts(d.o,d.r,d.k).some(draft=>draft.field===".v")).length===m.need-m.count;
  if(!hasDaughterDraft){
   const code="Medina "+m.code.split("").join(",");
   if(!x.drafts.some(d=>d.text.includes(code)))findingDraft.push("Бифуркация ПКА — "+code);
   findingDraft.push(m.need===1?"Не уточнено поражённое устье "+AN("zbv")+" или "+AN("zmzhv"):"Не уточнены значимые поражения устьев "+AN("zbv")+" и "+AN("zmzhv"));
  }
 }
}
if(!x.noStenosis&&!x.items.length&&!dl_)findingDraft.push(BNm(a.k)+": характер поражения не уточнён");T[a.k]=x.items.length?x.items.join(", ")+(dl_?", "+dl_:"")+".":(dl_?dl_+(x.noStenosis?", стенотического поражения не выявлено.":"."):x.noStenosis?"стенотического поражения не выявлено.":"характер поражения не уточнён.");if(x.descriptiveOnly&&x.items.length&&!/стенотического поражения не выявлено/i.test(T[a.k]))T[a.k]+=o.unev?" Гемодинамически значимого стенотического поражения не выявлено.":" Стенотического поражения не выявлено.";if(x.medinaNote)T[a.k]+=" "+x.medinaNote;for(const item of o.fistulas||[]){T[a.k]+=" "+fistulaWording(a.k,item);if(item.conclusion)FIST.push(fistulaConclusion(a.k,item))}if(x.torPrefix)T[a.k]=x.torPrefix+", "+T[a.k];if(x.o.fst){const mk=PAR[a.k]||"tr";T[a.k]=`отходит от ранее стентированного ${mk=="tr"?"ствола ЛКА":"участка "+sh(mk)}, `+T[a.k].charAt(0).toLowerCase()+T[a.k].slice(1)}
// Keep entered findings, but never turn an otherwise empty vessel into a
// normal result merely because the anomaly stage is being previewed.
if(anomalyLines.length&&x.noStenosis&&!x.descriptiveOnly&&!$(".nrm",row(a.k))?.checked&&!x.items.length&&!dl_&&!x.medinaNote&&!(o.fistulas||[]).length&&!o.tor&&!o.fst){
 if(a.k==="tr"&&$(".lm-short:checked")){shortLmOnly=true;T.tr="короткий."}
 else delete T[a.k];
}
const lgF=x.fi.length>1&&lkG(o).some(g=>x.fi.every(i=>g.includes(i)))&&a.k!="tr",rawMx=x.fi.length?(lgF?rngE(x.fi.map(i=>o.v[i])):Math.max(...x.fi.map(i=>o.v[i]))):0;INFO[a.k]={mx:rawMx,mlt:!!(o.mlt&&x.fi.length&&lkG(o).some(g=>g.length>1&&x.fi.every(i=>g.includes(i)))),occ:x.oci.length||x.occInStent,occT:o.ot=="a"&&oks?"острая":"хроническая",occD:o.ot=="a"&&oks&&o.post=="s"?"":null,fr:o.fr,mr:o.mr,phys:o.phys,ois:x.occInStent&&!o.ocx,ocr:x.occInStent&&o.ocx,sth:o.stn&&o.th&&o.ths,th:o.th&&!o.ths,rs:o.stn&&o.rs?(o.rv||"?"):""};const b=[];
INFO[a.k].epic={o,thirds:x.fi,oc:x.oci};
// A local diameter exclusion applies only to its own anatomically selected third in the KAG conclusion.
const omitLocal=o.dia&&!o.dzc&&["1","2"].includes(o.darea),omitWhole=o.dia&&!o.dzc&&!omitLocal,conclusionFi=omitLocal?x.fi.filter(i=>i!==+o.darea):x.fi,cLinked=conclusionFi.length>1&&lkG(o).some(g=>conclusionFi.every(i=>g.includes(i)))&&a.k!=="tr",mx=conclusionFi.length?(cLinked?rngE(conclusionFi.map(i=>o.v[i])):Math.max(...conclusionFi.map(i=>o.v[i]))):0,cmlt=!!(o.mlt&&conclusionFi.length&&lkG(o).some(g=>g.length>1&&conclusionFi.every(i=>g.includes(i))));
if(rawMx&&(omitWhole||conclusionFi.length<x.fi.length))CI.dzh=1;
const hasOc=x.oci.length&&!x.occInStent,ocT=o.ot=="a"&&oks?(o.post=="s"?"":"острая"):"хроническая",dzT=a.k!=="tr"&&o.dia&&o.dzc?` (диаметр ${o.darea==="1"?"в средней трети":o.darea==="2"?"в дистальной трети":"артерии"} ${o.ds})`:"";INFO[a.k].dz=dzT;
const physThirdSet=[0,1,2].filter(i=>!x.oci.includes(i)&&(!omitLocal||i!==+o.darea)&&physAt(o,i).length);
const localStenoses=physThirdSet.length?physStenoses(a.k,o,[...new Set(conclusionFi.concat(physThirdSet))].sort()):[];
const nmPhys=a.k=="tr"?"ствол ЛКА":BNm(a.k);
const localized=localStenoses.length?nmPhys+" – "+localStenoses.join(", "):"";
if(mx&&hasOc){const rng=n=>[0,1,2].filter(i=>i<=n),S=new Set(E.flatMap(e=>e.k==a.k?e.ix:e.tr1&&e.tb==a.k?rng(e.tt):e.xt&&e.xb==a.k?rng(e.xtt):[])),fs=omitWhole?[]:conclusionFi.filter(i=>S.has(i)),fsA=omitWhole?[]:conclusionFi,
 /* 4.18 (п. 30): в заключении — все поражения артерии с окклюзией: «стеноз ПМЖВ в проксимальной трети до 75%, хроническая окклюзия ПМЖВ в средней трети» */
 ocA=()=>localized?localized+dzT+", "+(ocT?ocT+" ":"")+"окклюзия "+sh(a.k)+" "+(o.oost?"от устья":sp(x.oci,a.k)):`стеноз ${sh(a.k)} ${sp(fsA,a.k)} до ${Math.max(...fsA.map(i=>o.v[i]))}%${dzT}, ${ocT?ocT+" ":""}окклюзия ${sh(a.k)} ${o.oost?"от устья":sp(x.oci,a.k)}`;
if(fs.length){const t_=`стеноз ${sp(fs,a.k)} до ${Math.max(...fs.map(i=>o.v[i]))}%${dzT}, ${ocT?ocT+" ":""}окклюзия ${o.oost?"от устья":sp(x.oci,a.k)}`;INFO[a.k].ocP=t_;b.push(ocA())}else{INFO[a.k].ocP=`${ocT?ocT+" ":""}окклюзия${dzT}`;b.push(fsA.length?ocA():`${ocT?ocT+" ":""}окклюзия ${sh(a.k)}${dzT}`)}}
else{if(mx&&(!omitWhole||localized))b.push(localized?localized+dzT+(o.th&&!o.ths?` с признаками тромбоза (TTG ${o.tg})`:""):`${a.k=="tr"?"ствол ЛКА":BNm(a.k)} – ${cmlt?"протяжённый стеноз с множественными участками сужения":"стеноз"} до ${mx}%${dzT}${o.th&&!o.ths?` с признаками тромбоза (TTG ${o.tg})`:""}`);else if(o.th&&!o.ths)b.push(`${a.k=="tr"?"ствол ЛКА":BNm(a.k)} – признаки пристеночного тромбоза (TTG ${o.tg})`);
if(hasOc){
 const downstream=o.v.slice((x.oci[0]??2)+1).some(v=>v!=null);
 const ocSite=downstream?(o.oost?" от устья":" "+sp(x.oci,a.k)):"";
 b.push(`${ocT?ocT+" ":""}окклюзия ${sh(a.k)}${ocSite}${mx&&!omitWhole?"":dzT}`);
}/* 4.26: диаметр при окклюзии без стенозов — в заключение тоже */}
const shs=o.str&&o.stn?sh(a.k)+"-"+o.strb:sh(a.k);
const sti=[0,1,2].filter(i=>o.ss[i]),oldPlural=oldStentPlural(o),cmb=o.stn&&!hasOc&&!x.occInStent&&!(o.th&&o.ths)&&!(o.th&&!o.ths)&&!x.stDist&&mx&&!omitWhole&&sti.length&&conclusionFi.length&&conclusionFi.some(i=>!sti.includes(i));
if(cmb){const nm_=a.k=="tr"?"ствола ЛКА":sh(a.k),fz=conclusionFi.filter(i=>!sti.includes(i)).length?conclusionFi.filter(i=>!sti.includes(i)):conclusionFi;b.length=0;b.push((localized?localized+dzT:`${a.k=="tr"?"ствол ЛКА":BNm(a.k)} – стеноз до ${Math.max(...fz.map(i=>o.v[i]))}%${dzT} (${a.k=="tr"?j(fz.map(i=>["проксимальный","средний","дистальный"][i]))+(PLF(fz.length," сегмент"," сегменты")):j(fz.map(i=>["проксимальная","средняя","дистальная"][i]))+" треть"})`)+`, состояние после стентирования ${shs} (${a.k=="tr"?j(sti.map(i=>["проксимальный","средний","дистальный"][i]))+(PLF(sti.length," сегмент"," сегменты")):j(sti.map(i=>["проксимальная","средняя","дистальная"][i]))+" треть"}), ${o.rs?"рестеноз стента"+(o.rv?" до "+o.rv+"%":""):(oldPlural?"стенты":"стент")+(oks&&$("#oksT").value=="s"?(oldPlural?" проходимы,":" проходим,"):"")+" без признаков рестеноза"+(oks?" и тромбоза":"")}`);const negative=rpoKagNegative.get(a.k);if(negative){negative.fields.push("o3");negative.conclusionClaim=b.at(-1)}}
else if(o.stn){if(!x.occInStent&&!(o.th&&o.ths)&&!x.stDist&&!o.rs){NST.push(shs);rpoKagNegative.get(a.k)?.fields.push("o3");if(oldPlural)NST.pl=1}else b.push(x.occInStent?`состояние после стентирования ${shs}, ${o.ocx?"окклюзирующий рестеноз стента":"тромботическая окклюзия стента"}`:o.th&&o.ths?`состояние после стентирования ${shs}, признаки пристеночного тромбоза стента`:x.stDist?`состояние после стентирования ${shs}`:`состояние после стентирования ${shs}, рестеноз стента${o.rv?" до "+o.rv+"%":""}`)}
const f=physSummary(a.k,o,mx?physThirdSet:[]);if(f){if(b.length)b[b.length-1]+=f;else b.push((a.k=="tr"?"ствол ЛКА":BNm(a.k))+" –"+f)}
if(o.tor&&o.tzc){const nm_=(a.k=="tr"?"ствол ЛКА":BNm(a.k))+" – ";if(b.length&&b[0].startsWith(nm_))b[0]+=`, ${o.tmd?"умеренная":"выраженная"} извитость`;else TZ.push({d:o.tmd?"Умеренная":"Выраженная",k:a.k=="tr"?"ствола ЛКА":sh(a.k)})}
const timi=treatedLowTimi.get(a.k);
if(timi){
 if(b.length)b[b.length-1]+=", "+timi;
 else b.push(BNm(a.k)+" – "+timi);
}
b.forEach(x=>{CI.push(x);CIK.push(a.k);ownConclusion.push({k:a.k,text:x})})});
{const SK=new Set(E.filter(e=>!(window.dxOf&&e.el&&dxOf(e.el))).flatMap(e=>[e.k,e.tr1?e.tb:null,e.xt?e.xb:null]).filter(Boolean));if(SK.size){const ix=CI.map((x,i)=>i),n_=ix.filter(i=>SK.has(CIK[i])).concat(ix.filter(i=>!SK.has(CIK[i]))).map(i=>CI[i]);CI.length=0;CI.push(...n_)}}
{const MO=[];CI.forEach(x=>{const m=x.match(/^(хроническая|острая) окклюзия (\S+)$/),pv=MO[MO.length-1];if(m&&pv&&pv.t==m[1])pv.k.push(m[2]);else MO.push(m?{t:m[1],k:[m[2]]}:{x})});CI.length=0;MO.forEach(m=>CI.push(m.x||m.t+" окклюзия "+j(m.k)))}
{const ac=x=>/острая окклюзия|тромботическая окклюзия стента/.test(x),a1=CI.filter(ac),a2=CI.filter(x=>!ac(x));CI.length=0;CI.push(...a1,...a2)}
let rpoNegativeConclusion=null;
if(NST.length){const pl_=NST.length>1||NST.pl,st_=oks&&$("#oksT").value=="s",names=j(NST),assessment=`${pl_?"стенты":"стент"}${st_?(pl_?" проходимы,":" проходим,"):""} без признаков рестеноза${oks?" и тромбоза":""}`;
 const claim=`состояние после стентирования ${names}, ${assessment}`;
 // Same native clause, including its existing grouped conclusion form.
 rpoNegativeConclusion=[claim,`${names} (${assessment})`];CI.push(claim)}
{const re_=/^состояние после стентирования (.+?), (.+)$/,ix_=CI.map((x,i)=>re_.test(x)?i:-1).filter(i=>i>=0);if(ix_.length>1){const pr_=ix_.map(i=>{const m=CI[i].match(re_);return`${m[1]} (${m[2]})`}),mg_="состояние после стентирования "+(pr_.some(x=>/ и /.test(x))?pr_.join(", "):j(pr_)),rest_=CI.map((x,i)=>i==ix_[0]?mg_:ix_.includes(i)?null:x).filter(x=>x!=null);CI.length=0;CI.push(...rest_)}}
const GR=grafts();let GS="";if(GR.length){
 const mammaryHistory=GR.some(g=>g.t==="МКШ"&&(gRightTarget()||g.k==="pm"&&LS.pz?.lvga));
 const operations=mammaryHistory?j(GR.map((g,i)=>{
  const name=graftOperationName(g.k),previous=GR[i-1];
  const sharedVerb=LS.pz?.lvga&&previous?.t==="МКШ"&&g.t==="МКШ"&&!SQ(previous.k)&&!SQ(g.k);
  return sharedVerb?name.replace(/^шунтирования /,""):name;
 })):GR.map(g=>gNm(g.k,1,1)).join(", ");
 GS="Состояние после "+operations+".";
 const iss=[],okL=[],morph=[];
GR.forEach(g=>{const r=$(`.grow[data-k=g_${g.k}]`),o=R(r),Q=SQ(g.k),nm=gNm(g.k,1,1),oc=[0,1,2].some(i=>o.occ&&o.oc[i])||(o.occ&&o.ocs),vs=[0,1,2].filter(i=>o.v[i]!=null).map(i=>o.v[i]),b=[];
const gk="g_"+g.k,localThirds=oc?[]:[0,1,2].filter(i=>physAt(o,i).length),localStenoses=localThirds.length?physStenoses(gk,o,[...new Set([0,1,2].filter(i=>o.v[i]>0).concat(localThirds))].sort()):[];
if(oc)b.push(`${oks&&o.ot=="a"?"острая":"хроническая"} окклюзия ${nm}`);if(localStenoses.length)b.push((Q?"":cap(gNm(g.k,0,1))+" – ")+localStenoses.join(", "));else if(vs.length&&!oc)b.push(`стеноз ${Q?"проксимального сегмента ":""}${nm} до ${Math.max(...vs)}%`);if(!isNaN(o.va))b.push(Q?`стеноз анастомоза ${nm} с ${BNm(g.k)} до ${o.va}%`:`стеноз ${g.t=="МКШ"?"":"дистального "}анастомоза ${nm} до ${o.va}%`);if(Q&&!oc){let st_=0;Q.L.forEach((x,i)=>{if(st_)return;const sg=`межанастомозного сегмента ${BNm(Q.ns[i])}–${BNm(x.k)} ${nm}`;if(x.oc){b.push(`окклюзия ${sg}`);st_=1;return}if(!isNaN(x.sv))b.push(`стеноз ${sg} до ${x.sv}%`);if(!isNaN(x.av))b.push(`стеноз анастомоза ${nm} с ${BNm(x.k)} до ${x.av}%`)})}
if(o.stn&&!oc)b.push(`состояние после стентирования ${nm}, ${o.th&&o.ths?"стент с признаками пристеночного тромбоза":o.rs?"рестеноз стента"+(o.rv?" до "+o.rv+"%":""):"стент без признаков рестеноза"+(oks?" и тромбоза":"")}`);
if(occNeedsSite(o))occDraft.push(cap(gNm(g.k,0,1)));
const morphology=graftDegeneration(o),unlocalized=occNeedsSite(o),ocAny=oc||unlocalized||!!Q?.L.some(x=>x.oc),string=o.gstr&&!ocAny;
if(morphology||string){
 const name=GR.length===1?"Шунт":cap(gNm(g.k,0,1));
 if(morphology){
  const patent=!ocAny&&!(o.th&&!o.ths)&&!(o.gdm&&+o.gmp>=100)&&!string;
  morph.push(name+(patent?" проходим, ":" ")+morphology+".");
 }
 if(string)morph.push(cap(gNm(g.k,0,1))+" нитевидно сужен на всём протяжении.");
}
const ph=physSummary(gk,o,localStenoses.length?localThirds:[]);if(ph){if(localStenoses.length)b[0]+=ph;else if(b.length)b[b.length-1]+=ph;else b.push(cap(gNm(g.k,0,1))+ph)}
if(b.length){if(Q)iss.push(cap(gNm(g.k,0,1))+" – "+b.map(x=>x.replace(" "+nm,"")).join(", "));else iss.push(...b)}else if(!unlocalized&&!morphology&&!o.gstr)okL.push(gNm(g.k,0,1))});
if(iss.length)GS+=" "+cap(iss.join(", "))+".";if(morph.length)GS+=" "+morph.join(" ");if(okL.length)GS+=" "+(okL.length==GR.length?(GR.length>1?"Шунты проходимы.":"Шунт проходим."):`${cap(j(okL))} ${PLF(okL.length,"проходим","проходимы")}.`)}
const anomalyConclusionPrefix=C[0]?C[0]+"\n":"";
C[0]=anomalyConclusionPrefix+(anomalyLines.length?anomalyLines.map(x=>x.conclusion).join("\n")+"\n":"")+(GS?GS+" ":"")+(CI.length?cap(CI.join(", "))+".":occDraft.length||findingDraft.length||anomalyLines.length&&(diagnosticOnly||!anomalyObservedNonstenotic)?"":(CI.dzh?"Гемодинамически значимого стенотического поражения не выявлено":"Стенотического поражения коронарных артерий не выявлено")+".")+(occDraft.length?(CI.length?" ":"")+occDraft.map(n=>n+": "+OCC_DRAFT+".").join(" "):"")+(findingDraft.length?(CI.length||occDraft.length?" ":"")+findingDraft.map(t=>t+".").join(" "):"")+(()=>{const nm=k=>k=="tr"?"ствола ЛКА":BNm(k),R_=[...FIST];const wo=DLA.filter(x=>!x.th).map(x=>nm(x.k)),wt=DLA.filter(x=>x.th).map(x=>nm(x.k)),pa=[];if(wo.length)pa.push("аневризма "+j(wo));if(wt.length)pa.push("аневризма "+j(wt)+" с пристеночным тромбом");if(pa.length)R_.push(cap(pa.join(", "))+".");
const ez=DLE.filter(x=>x.zc);if(ez.length){const D=DLE.filter(x=>x.d).length,S=DLE.length-D,mk=D>=2?"I":D==1&&S?"II":D==1?"III":"IV";R_.push(`Эктазия ${j(ez.map(x=>nm(x.k)))} (тип ${mk} по Markis).`)}return R_.length?" "+R_.join(" "):""})()+(()=>{const v=[on("calL")&&on("calLv")&&A.some(a=>a.sys=="L"&&vis(a.k))?"ЛКА":"",on("calR")&&on("calRv")&&vis("pka")?"ПКА":""].filter(Boolean);return v.length?` Выраженный кальциноз ${j(v)}.`:""})()+(on("slow")?" "+SLOWT():"")+["Выраженная","Умеренная"].map(d=>{const z=TZ.filter(x=>x.d==d).map(x=>x.k);return z.length?` ${d} извитость ${j(z)}.`:""}).join("")+(()=>{if(!vis("pm"))return"";const o=R(row("pm"));return o.brg?` Миокардиальный мостик ${AN("pm")}, суживающий просвет артерии в фазу систолы до ${o.brv}%.`:""})()+(on("synon")?` SYNTAX Score – ${SYV||"___"} ${bal(num(SYV))}.`:"");
// Publish the result of the actual generator pass, not an inference
// from nonempty fields. In-memory previews do not execute these effects.
const exportProof={
 valid:!anomalyGraph||anomalyGraph.ok&&anomalyLines.length===anomalyGraph.records.length,
 rare:diagnosticOnly,occ:occDraft,findings:findingDraft.length>0,procedure:false,routeIssue:"",
 missingSyntax:on("synon")&&!syntaxScoreEntered(SYV),
 pciReferences:[],manualNegativeClaims:{o1:[],o3:[],o2:[]},gpPending:GpTimiInputs().map(x=>x.id),postApplied:[],postPending:postCInputs.flatMap(([sq,data])=>[data.first,data.second].flatMap((r,i)=>r?.[0]?.trim()?[JSON.stringify([String(sq),i,r])]:[]))
};
FX.push(()=>{
 exportProof.rpo=[...rpoEmissions.values()].map(x=>({...x,status:rpoPreview.get(x.k)||""}));
 // The combined generated PCI field uses GEN.o1, not a retained manual
 // diagnostic field. Attach a negative claim only if this actual generated
 // combined value includes that native negative diagnostic text.
 if(ST2&&GEN.o1&&(GEN.o2===GEN.o1||GEN.o2?.startsWith(GEN.o1+"\n\n")))exportProof.manualNegativeClaims.o2=[...exportProof.manualNegativeClaims.o1];
 ClinicalExport.stage(exportProof,RLZ(occDraft),NK,ST2)
});
if(document.querySelector('.draft14')){
 const diagnostic=C.join('\n'),procedure=EA.length?tlp(0):"";
 FX.push(()=>{window.DUAL_DIAGNOSTIC=diagnostic;window.DUAL_NATIVE_PROCEDURE=procedure})
}
const citedPci=!diagnosticOnly&&on("stent")&&PZ("cz")?`${EA.length?cap(tlp(0)):"ТЛБАП со стентированием ___"} (см. протокол операции).`:"";
const CL_=[];if(!on("stent"))CL_.push((extraKag?ACFIN(ACL(false)):fem_as()?"Интродьюсер удален, гемостаз устройством AngioSeal. Наложена асептическая повязка.":"Интродьюсер удален. Гемостаз. Наложена асептическая давящая повязка.")+" Без осложнений. Пациент"+(fem?"ка переведена":" переведен")+" в отделение.","",hep&&!extraKag?`Суммарная гепаринизация – ${hep} тыс. ЕД гепарина.\n`:"",recs(0));
const RVT={};A.forEach(a=>{const g=T[a.k]!=null&&RVG(a.k);if(!g)return;(RVT[g]=RVT[g]||[]).push({k:a.k,t:T[a.k]});delete T[a.k]});FX.push(()=>{window._RVT=RLZ(RVT)});
const vtkF_=vis("ov")&&R(row("ov")).bt;const ln=(k,k2,n,k3)=>{const ks=[k,k2,k3].filter(x=>x&&T[x]);if(!ks.length)return null;const a=k=="vtk"&&vtkF_?{f:AN("vtk")}:ag(k);if(ks.length==1&&[k,k2,k3].some(x=>x&&gfdOn(x))){const i=[k,k2,k3].indexOf(ks[0])+1;return`${a.f.replace(/^(.*) \((.*)\)$/,`$1-${i} ($2-${i})`)}: ${T[ks[0]]}`}if(ks.length==1&&ks[0]==k)return `${a.f}: ${T[k]}`;if(LS.fnl){let f0=1;return[k,k2,k3].map((x,i)=>{if(!(x&&T[x]))return"";const h=f0?a.f.replace(/^(.*) \((.*)\)$/,`$1-${i+1} ($2-${i+1})`):n+"-"+(i+1);f0=0;return`${h}: ${T[x]}`}).filter(Boolean).join("\n")}return `${a.f}: `+[k,k2,k3].map((x,i)=>x&&T[x]?`${n}-${i+1} – ${T[x]}`:"").filter(Boolean).join(" ")};
const BOTH=A.some(a=>a.sys=="L"&&vis(a.k))&&A.some(a=>a.sys=="R"&&vis(a.k)),ANYL=A.some(a=>a.sys=="L"&&vis(a.k));const L=["КОРОНАРОГРАФИЯ.",""].concat(BOTH?["Тип коронарного кровоснабжения: "+dom+".",""]:[]);
const ownKagLines=[];
for(const x of anomalyLines){ownKagLines.push({index:L.length,key:x.key,kagOrigin:diagnosticOnly?x.kagOrigin:null});L.push(x.kag)}
const showLeftHeading=ANYL&&(!anomalyLines.length||separate||on("calL")||A.some(a=>a.sys==="L"&&T[a.k]));
if(anomalyLines.length&&showLeftHeading)L.push("");
const leftSystem=separate||anomalyLines.length&&(anomalyGraph.arteries.pm.parent!=="tr"||anomalyGraph.arteries.ov.parent!=="tr");
if(showLeftHeading)L.push((leftSystem?"ЛЕВАЯ КОРОНАРНАЯ СИСТЕМА:":"ЛЕВАЯ КОРОНАРНАЯ АРТЕРИЯ (ЛКА):")+(on("calL")?" признаки "+(on("calLv")?"выраженного ":"")+"кальциноза проксимальных и средних сегментов артерии.":""));
const ownLine=(key,text)=>{ownKagLines.push({index:L.length,key:"artery:"+key});L.push(text)};
if(separate)ownLine("separate-ostia","ПМЖВ и ОВ отходят от аорты отдельными устьями.");
else if(T.tr)ownLine("tr","Ствол ЛКА: "+(!shortLmOnly&&$(".lm-short:checked")?"короткий, "+T.tr.charAt(0).toLowerCase()+T.tr.slice(1):T.tr));if(T.pm)ownLine("pm",ag("pm").f+": "+T.pm);
const dl=ln("dv","dv2",AN("dv"),"dv3");if(dl)ownLine(["dv","dv2","dv3"].filter(k=>T[k]).join(","),dl);if(T.ima)ownLine("ima",ag("ima").f+": "+T.ima);if(T.ov)ownLine("ov",ag("ov").f+": "+T.ov);
const vl=ln("vtk","vtk2",AN("vtk"),"vtk3");if(vl)ownLine(["vtk","vtk2","vtk3"].filter(k=>T[k]).join(","),vl);["zbvo","zmo"].forEach(k=>{if(T[k])ownLine(k,ag(k).f+": "+T[k])});if(showLeftHeading)L.push("");if(T.pka)ownLine("pka",ag("pka").f+": "+T.pka);{const zl=ln("zbv","zbv2",AN("zbv"),"zbv3");if(zl)ownLine(["zbv","zbv2","zbv3"].filter(k=>T[k]).join(","),zl)}if(T.zmzhv)ownLine("zmzhv",ag("zmzhv").f+": "+T.zmzhv);{const GR=grafts();if(GR.length){L.push("");GR.forEach(g=>ownLine("g_"+g.k,gtxt(g.k,RVT[g.k])))}}if(on("slow"))L.push("","Замедление пассажа контрастного вещества по коронарным артериям.");
const tpx=$("#oksT").value,RR=["pka","zbv","zbv2","zbv3","zmzhv"],lesK=Object.keys(INFO).filter(k=>INFO[k].mx||INFO[k].occ),sigK=Object.keys(INFO).filter(k=>INFO[k].phys?INFO[k].phys.some(x=>FSIG(x.kind,x.v)):num(frv(INFO[k].fr))<=.8||num(frv(INFO[k].mr))<=.89);
const rRule=(oks&&tpx=="s"&&RR.some(k=>INFO[k]&&INFO[k].occ))||(lesK.length&&lesK.every(k=>RR.includes(k)))||(sigK.length&&sigK.every(k=>RR.includes(k)));
if(!EA.length){const cv=anomalous?"":rRule?catR():catL();FX.push(()=>{if(!$("#cat").dataset.t&&document.activeElement!==$("#cat"))$("#cat").value=cv})}
// Шапка, описание и заключение КАГ идут в одном документе.
const kagText=heading=>heading+"\n\n"+L.join("\n")+(CL_.length?"\n\n"+CL_.join("\n"):"");
const kagMammary=()=>LS.pz?.lvga?mammaryMentions():text=>text;
const writeDiagnosis=(h,includePci)=>{
 const renderKagMammary=kagMammary();
 put("o1",renderKagMammary(kagText(h)));
 if(includePci&&on("stent")&&(PZ("intro")||ST2))exportProof.pciReferences.push("o1");
rangeOwn("o1","kag-access:"+JSON.stringify(kagSites.map(x=>[x.site,x.reason||""])),"",h0_);
if(CL_.length){
 const pre=h+"\n\n"+L.join("\n")+"\n\n";
 rangeOwn("o1","kag-tail:"+JSON.stringify(kagSites.map(x=>x.site)),pre,pre+CL_.join("\n"));
}

// Derive exact normalized ranges from the original assembly, not substring
// guessing. Where a personalization rewrites a prefix, leave it aggregate.
for(const {index,key,kagOrigin} of ownKagLines){
 const prefix=h+"\n\n"+(index?L.slice(0,index).join("\n")+"\n":""),keys=key.slice(7).split(",");
 if(kagOrigin){
  // Optional course text does not change the semantic origin sentence.
  rangeOwn("o1",key,prefix,prefix+kagOrigin);
  if(kagOrigin.length<L[index].length)rangeOwn("o1",key+":course",prefix+kagOrigin+" ",prefix+L[index]);
  continue;
 }
 if(key.startsWith("anomaly:")||keys.length===1){rangeOwn("o1",key,prefix,prefix+L[index]);continue}
 // Numbered branches are assembled in this exact order, even when their
 // description text is identical. Own each individual source segment.
 let cursor=0;
 for(const k of keys){const a=L[index].indexOf(T[k],cursor);if(a<0)break;const z=a+T[k].length;rangeOwn("o1","artery:"+k,prefix+L[index].slice(0,a),prefix+L[index].slice(0,z));cursor=z}
}

if(includePci&&citedPci)exportProof.pciReferences.push("o3");
put("o3",renderKagMammary((includePci&&citedPci?C.concat("",citedPci):C).join("\n")));
// Field provenance is the native typed negative branch plus its actual
// assembly in this field, not a search/interpretation of free manual text.
// The two fields may have distinct claims. Grouped NST retains each
// explicitly assessed member mask without assigning another artery's claim.
const lower=v=>normalizeProtocolText(v).toLocaleLowerCase("ru"),kagActual=lower(GEN.o1),conclusionActual=lower(GEN.o3);
const conclusionNegative=!!rpoNegativeConclusion?.some(v=>conclusionActual.includes(lower(v)));
exportProof.manualNegativeClaims={o1:[],o3:[],o2:[]};
for(const [k,n] of rpoKagNegative){
 const claim={k,signature:n.signature,mask:[...n.mask]};
 if(n.fields.includes("o1")&&T[k]&&ownKagLines.some(({key,index})=>key.startsWith("artery:")&&key.slice(7).split(",").includes(k)&&L[index]&&lower(L[index]).includes(lower(T[k]))&&kagActual.includes(lower(L[index]))))exportProof.manualNegativeClaims.o1.push(claim);
 const emittedConclusion=n.conclusionClaim?conclusionActual.includes(lower(n.conclusionClaim)):conclusionNegative;
 if(n.fields.includes("o3")&&emittedConclusion)exportProof.manualNegativeClaims.o3.push(claim);
}
let anomalyPrefix=anomalyConclusionPrefix;
for(const x of anomalyLines){rangeOwn("o3",x.key,anomalyPrefix,anomalyPrefix+x.conclusion);anomalyPrefix+=x.conclusion+"\n"}
// Individual conclusion item survives only if the original source item was
// not merged or rewritten, and its complete normalized wording occurs once.
for(const e of ownConclusion){
 if(CI.filter(x=>x===e.text).length!==1||ownConclusion.filter(x=>x.text===e.text).length!==1)continue;
 const text=normalizeProtocolText(e.text).toLocaleLowerCase("ru"),whole=GEN.o3.toLocaleLowerCase("ru"),a=whole.indexOf(text);
 if(a>=0&&whole.indexOf(text,a+1)<0&&text.length)ownParts.o3.push({key:"artery:"+e.k,from:a,to:a+text.length});
}
};
if(!anomalous)writeDiagnosis(h,true);
// A rare factual anatomy annotation is not a traceable intervention.
const stopRarePCI=()=>{
 if(on("stent"))anomalyRouteIssue=KAG_RARE_PCI_NOTICE;
 FX.push(()=>{window.EVTXT={};window.SEGS={};window.SEGSC={};window.SEGBF={}});
 put("o2",ST2?GEN.o1:"");put("o4","");put("o5","");put("o6","");
};
if(!EA.length){FX.push(()=>{const implants=$$(".srow .ent,.srow .bent").length;
 // Turning PCI off is not a deletion. Deleted last implant, however,
 // invalidates the previously pinned observation even when PCI auto-turns off.
 if(implants&&!on("stent"))return;
 for(const x of GpTimiInputs(!!implants)){
 const d=GpTimiElement(x.id);
 if(d)GpTimiPin(d,null,"");
 }});if(anomalous)writeDiagnosis(on("stent")?factualKagHeader:h,false);if(diagnosticOnly)stopRarePCI();else{put("o2","");put("o4","");put("o5","");put("o6","")}return}
const putSeparate=(id,text)=>put(id,diagnosticOnly?"":LS.pz?.lvga?mammaryMentions()(text):text);
{const PAPS=$$("#evts .evt[data-t=pf]").filter(d=>($(".t_pap",d)||{}).value=="1"&&row(($(".evk",d)||{}).value)),RA=$$("#evts .evt[data-t=ra]").some(d=>row(($(".evk",d)||{}).value)),n=E.length+PAPS.length,nm=k=>k=="tr"?"ствол ЛКА":k.startsWith("g_")?gNm(k.slice(2),0,1):BNm(k),ks=uniq([...E].sort((a,b)=>hscore(a)-hscore(b)).map(e=>e.k)),md=[];const ctl=[on("ivus")?"ВСУЗИ":"",on("oct")?"ОКТ":""].filter(Boolean),msr=[on("frk")&&MVAL("ФРК")?"ФРК":"",on("mrk")&&MVAL("МРК")?"МРК":""].filter(Boolean);
const nm2=k=>k=="tr"?"ствола ЛКА":k.startsWith("g_")?gNm(k.slice(2),1,1,!!gRightTarget()&&gtype(k.slice(2))==="МКШ"):BNm(k),NN=(()=>{const a=uniq([...E].sort((x,y)=>hscore(x)-hscore(y)).flatMap(e=>{const P=e.tr1?[e.k,e.tb]:e.xt&&e.xb?[e.k,e.xb]:[e.k];if(P.length<2)return[nm2(e.k)];if(TSPL(e,E))return[nm2(e.k),e.tr1?nm2(e.tb):BNm(e.xb)];return[e.tr1?(e.k=="tr"?"ствола ЛКА-":sh(e.k)+"-")+ag(e.tb).n:nm2(e.k)+"-"+BNm(e.xb)]}));return a.concat(PAPS.map(d=>nm2($(".evk",d).value))).filter((x,i,A_)=>A_.indexOf(x)==i)})(),w=NUMF(n,"стент","стента","стентов");
const bk2=bapK(),fk2=failK(),X6=`${RA?" с ротационной атерэктомией":""}${ctl.length?" под контролем "+j(ctl):""}`;putSeparate("o6",!bk2.length&&!n&&!fk2.length&&recanName()?cap(recanName())+".":`${!bk2.length&&!n&&fk2.length?"Попытка стентирования "+j(fk2.map(bapN))+X6:`Транслюминальная баллонная ангиопластика${n?` со стентированием ${j(NN)} (${n} ${w})${X6}${bk2.length?", транслюминальная баллонная ангиопластика "+j(bk2.map(bapN)):""}`:bk2.length?" "+j(bk2.map(bapN))+X6:""}${fk2.length?", попытка стентирования "+j(fk2.map(bapN)):""}`}${msr.length?" с измерением "+j(msr):""}${recanName()?", "+recanName():""}.`)}
// ---- протокол стентирования ----
if(extraKag)sz=lastKagSite.size;
const VIA_=extraKag?`Через ранее установленный интродьюсер в ${accessVessel(lastKagSite.a)} проводниковый`
 :NK?"Проводниковый":`Через ранее установленный интродьюсер в ${accessVessel(ac)}, проводниковый`;
const omitStartGuide=ST2&&!extraKag&&!separate&&!anomalous,chronologic=separate||anomalous;
const entryOf=sys=>anomalous?procedureEntry(sys):sys;
const sameEntry=(a,b)=>a===b||anomalous&&!!entryOf(a)&&entryOf(a)===entryOf(b);
const routeOf=k=>{
 const g=anomalous&&RVG(k);
 return g?"G"+g:procedureSystem(k);
};
const guideSize=(size,model,explicit=anomalous)=>size+"F"+(!explicit||model?" "+model:"");
const defaultGuide=sys=>anomalous?"":defCat(sys);
const initialPlacement=sys=>{
 if(anomalous)return procedurePlacement(sys);
 if(!extraKag||sys!=="L"&&sys!=="R")return procedurePlacement(sys);
 const name=sys==="L"?"ЛКА":"ПКА";
 AS?.add(name);
 return "в устье "+name;
};
const ACS={};Object.keys(SEM.acs).forEach(k=>{ACS[k]=Object.assign({},SEM.acs[k])});
const LK=e=>isNaN(e.o)?1000+e.sq:e.o,tgt=e=>e.bfSideRoute?e.bfSideRoute.side:e.tr1?e.tb:e.xt?e.xb:e.k,tix=e=>e.bfSideRoute?[e.bfSideRoute.end]:e.tr1?[e.tt]:e.ix,mt=Bf=>TRM(Bf.bm)?TRK(Bf.bm):Bf.bm,isSide=(e,Bf)=>tgt(e)==Bf.bs&&tgt(e)!=mt(Bf);
// A recorded grade needs a physical vessel. The shared IV infusion itself is
// not an angiographic observation and must not overwrite a coronary basin.
const gpPlans=new Map(),eventOrder=e=>Number.isFinite(e.m)?e.m:1000+Number(e.seq);
// TIMI follows the physical intervention path used by sysOf, including
// ordinary grafts. Do not change the legacy routeOf for other clauses.
const timiRouteOf=k=>{const g=RVG(k);return g?"G"+g:procedureSystem(k)};
const timiImplantRoute=e=>{const bi=inB(e),k=bi>=0?(TRM(B[bi].bm)?TRK(B[bi].bm):B[bi].bm):e.k;return timiRouteOf(k)};
const timiKey=k=>!!k&&!!row(k)&&vis(k)&&arteryAvailable(k)&&!!timiRouteOf(k);
const timiVesselStep=k=>({keys:timiKey(k)?[k]:[],system:timiRouteOf(k)});
// Identity follows the actual physical path and ostium/conduit, not the
// legacy text basin. A lost pin stays unresolved until the operator chooses.
const gpRouteIdentity=(k,system)=>{
 const a=KAGAnatomy.live().arteries?.[k],g=system?.startsWith("G")?system.slice(1):null;
 const path=[k,a?.path||[],KAGAnatomy.ostiumKey(a?.ostium),g?system:system!==timiRouteOf(k)?system:""];
 return JSON.stringify(g?path.concat(gtype(g),gRightTarget()===g,[SQ(g)?.ns||[g]]):path);
};
const gpPlan=(id,grade,steps,pin,pinnedRoute)=>{
 const sysByKey=new Map(),possible=new Set(steps.flatMap(step=>step.keys));
 for(const step of steps)if(step.system)for(const k of step.keys){
  if(!sysByKey.has(k))sysByKey.set(k,new Set());
  sysByKey.get(k).add(step.system);
 }
 // If two actual paths to the same artery are eligible, an artery label
 // alone cannot establish which route the recorded assessment belongs to.
 const choices=[...sysByKey].filter(([,systems])=>systems.size===1).map(([k])=>k).sort((a,b)=>(RK[a]??999)-(RK[b]??999));
 const systems=Object.fromEntries(choices.map(k=>[k,[...sysByKey.get(k)][0]]));
 const routes=Object.fromEntries(choices.map(k=>[k,gpRouteIdentity(k,systems[k])]));
 const target=grade!=null&&pin&&choices.includes(pin)&&routes[pin]===pinnedRoute?pin:null;
 if(grade!=null&&pin&&!target)FX.push(()=>{const live=GpTimiElement(id);if(live)GpTimiPin(live,null,"")});
 // The infusion's contextual stage is distinct from the optional measured
 // artery. Keep a unique independently resolved stage even with no grade.
 const stageSystems=uniq(steps.map(step=>step.system).filter(Boolean));
 gpPlans.set(id,{grade,target,choices,routes,autoTarget:possible.size===1&&choices.length===1?choices[0]:null,system:target?systems[target]:null,stageSystem:stageSystems.length===1?stageSystems[0]:null});
};
// Implant steps are actual route evidence. A vessel named in a flow event
// is not independent proof of a competing catheter route. Never infer a
// placement solely from numeric ranks generated while inserting a link.
const timiPlaced=(m,intent)=>Number.isFinite(m)&&intent!=="auto";
const implantSteps=EA.filter(e=>!e.fail&&!e.recan).map(e=>({order:LK(e),seq:String(e.sq),keys:uniq([e.k,e.tr1?e.tb:e.xt?e.xb:null,e.bfSideRoute?.side].filter(timiKey)),system:timiImplantRoute(e)}))
 .filter(e=>e.keys.length&&e.system).sort((a,b)=>a.order-b.order);
const accessStages=SEM.ev.filter(e=>e.t==="ac"&&e.ok).map(e=>pciAccessEventKey(e.m,e.seq)).sort((a,b)=>a-b);
const timiScope=(order,placed,intent="")=>{
 if(!placed)return {all:implantSteps,near:implantSteps,after:-Infinity,before:Infinity};
 const after=accessStages.findLast(x=>x<order)??-Infinity,before=accessStages.find(x=>x>order)??Infinity;
 const all=implantSteps.filter(x=>x.order>after&&x.order<before);
 // The actual steps on both sides bound an observation. At a transition
 // between physical entries neither the preceding nor following path is
 // silently preferred; an unambiguous placement has only one relevant path.
 const entries=x=>x?.system?[entryOf(x.system)]:[];
 let at=all.findIndex(x=>x.order>order);if(at<0)at=all.length;
 let lo=at-1,hi=at;
 const left=entries(all[lo]),right=entries(all[hi]);
 while(lo>0&&left.length===1&&entries(all[lo-1]).includes(left[0]))lo--;
 while(hi+1<all.length&&right.length===1&&entries(all[hi+1]).includes(right[0]))hi++;
 // Equal ranks with different entries do not give a deterministic order.
 while(lo>0&&all[lo-1].order===all[lo].order)lo--;
 while(hi+1<all.length&&all[hi+1].order===all[hi].order)hi++;
 let near=all.slice(Math.max(lo,0),hi+1);
 // A genuine user placement against a physical implant identifies its
 // entry even at the boundary between two routes, unless another entry
 // now intervenes or that anchor has been removed. Auto links never set it.
 const ref=/^anchor:(\d+):(after|before)$/.exec(intent),anchor=ref&&all.find(x=>x.seq===ref[1]);
 if(anchor&&(ref[2]==="after"?anchor.order<=order:anchor.order>=order)){
  const a=Math.min(anchor.order,order),b=Math.max(anchor.order,order),entry=entryOf(anchor.system);
  if(!all.some(x=>x.order>a&&x.order<b&&entryOf(x.system)!==entry))near=near.filter(x=>entryOf(x.system)===entry);
 }
 return {all,near,after,before};
};
const distinctPaths=(steps,k)=>uniq(steps.filter(s=>s.keys.includes(k)).map(s=>s.system));
const flowPaths=(k,order,placed,intent="")=>{
 if(!timiKey(k))return [];
 const {all,near}=timiScope(order,placed,intent),direct=distinctPaths(near,k);
 if(direct.length)return direct;
 const known=distinctPaths(implantSteps,k);
 if(known.length){
  // When the source was positioned inside an unrelated stage, do not move
  // its observation to a remote intervention merely because it names it.
  if(near.length)return [];
  return known;
 }
 const system=timiRouteOf(k);
 // An unstented branch or vessel may have a direct documented observation,
 // but it must be compatible with the physical stage when one is known.
 return !placed||!near.length||near.some(s=>entryOf(s.system)===entryOf(system))?[system]:[];
};
const flowCtx=new Map();
const descriptor=(id,k,t,order,placed,intent="",source="")=>({id,k,t,order,placed,intent,source,paths:flowPaths(k,order,placed,intent)});
const flowTypes=["nr","de","ta","pf","ra"];
for(const e of SEM.ev)if(e.ok&&flowTypes.includes(e.t))flowCtx.set("x"+e.seq,descriptor("x"+e.seq,e.k,e.t,eventOrder(e),timiPlaced(e.m,e.g("timiplace")),e.g("timiplace"),e.g("timisource")));
if(oks)for(const [k,a] of Object.entries(ACS))if(a.thr){
 const order=parseFloat(a.tao);flowCtx.set("ta-"+k,descriptor("ta-"+k,k,"ta",Number.isFinite(order)?order:-1,timiPlaced(order,a.taplace),a.taplace));
}
// A linked aspiration inserted by the DE control is evidence about its
// source event only while still adjacent, not when later repositioned.
const interveningSteps=(a,b)=>implantSteps.filter(s=>s.order>a&&s.order<b);
const adjacentFlow=(a,b,system)=>!interveningSteps(a,b).some(s=>s.system!==system);
for(const ctx of flowCtx.values())if(ctx.source){
 const src=flowCtx.get(ctx.source);
 if(src?.t==="de"&&src.k===ctx.k&&src.order<=ctx.order&&src.paths.length===1&&adjacentFlow(src.order,ctx.order,src.paths[0])&&(!ctx.placed||ctx.paths.includes(src.paths[0])))ctx.paths=src.paths.slice();
}
const asSteps=(k,paths)=>paths.map(system=>({keys:[k],system}));
if(oks)for(const [k,a] of Object.entries(ACS))if(a.gp){
 const order=parseFloat(a.gpo),placed=timiPlaced(order,a.gpplace);
 gpPlan("gp-"+k,GpTimiGrade(a.gptimi),asSteps(k,flowPaths(k,Number.isFinite(order)?order:-.5,placed,a.gpplace)),a.gptarget,a.gproute);
}
const gpEvents=SEM.ev.filter(e=>e.t==="gp");
for(const e of gpEvents){
 const grade=GpTimiGrade(e.g("gptimi")),placed=timiPlaced(e.m,e.g("timiplace")),order=eventOrder(e),link=e.d.dataset.nrof;
 if(link){
  const src=flowCtx.get(link);
  let paths=[];
  // Link identifies the observation, not its physical path. Source must
  // resolve independently. Auto-insertion cannot confer stage certainty.
  if(src&&["nr","de"].includes(src.t)&&src.order<=order&&src.paths.length===1){
   const sys=src.paths[0],at=placed?flowPaths(src.k,order,true,e.g("timiplace")):null;
   if(placed?at.length===1&&at[0]===sys||at.includes(sys)&&!interveningSteps(src.order,order).length:adjacentFlow(src.order,order,sys))paths=[sys];
  }
  gpPlan("x"+e.seq,grade,src?asSteps(src.k,paths):[],e.g("gptarget"),e.g("gproute"));
  continue;
 }
 const {near,after,before}=timiScope(order,placed,e.g("timiplace"));
 const eligible=near.slice();
 for(const ctx of flowCtx.values()){
  // Flow sources contribute all their actual candidates, never merely a
  // vessel name with the globally preferred graft/native route.
  const paths=ctx.paths.filter(sys=>!placed||!near.length||near.some(s=>entryOf(s.system)===entryOf(sys)));
  if(ctx.order>after&&ctx.order<before){eligible.push(...asSteps(ctx.k,paths));if(!paths.length&&!placed&&timiKey(ctx.k))eligible.push({keys:[ctx.k],system:null})}
 }
 gpPlan("x"+e.seq,grade,eligible,e.g("gptarget"),e.g("gproute"));
}
// A valid GP path is not a license to reinterpret another flow event in
// that artery/system. If such an observation has competing paths, fail
// closed instead of exporting an internally inconsistent sequence.
const flowSensitive=ctx=>["nr","de","ta"].includes(ctx.t);
for(const p of gpPlans.values())if(p.target){
 for(const ctx of flowCtx.values())if(flowSensitive(ctx)&&ctx.paths.length!==1&&(ctx.k===p.target||ctx.paths.includes(p.system)))p.flowBlocked=true;
}
const gpActive=p=>!!p?.target&&!p.flowBlocked;
// A flow observation belongs to its own independently resolved physical
// stage. A later GP selection (including clearing/removing that GP) cannot
// re-route an earlier observation. Preserve chronological stage controls
// whenever an established observation needs a physical route different
// from the legacy basin, or is explicitly placed among distinct routes.
// Unresolved observations retain legacy rendering and the GP ambiguity guard.
const flowSystem=ctx=>ctx?.paths.length===1?ctx.paths[0]:null;
const mixedFlowRoutes=new Set(implantSteps.map(s=>s.system)).size>1;
const stagedFlowOrder=[...flowCtx.values()].some(ctx=>flowSensitive(ctx)&&flowSystem(ctx)&&
 (flowSystem(ctx)!==routeOf(ctx.k)||ctx.placed&&mixedFlowRoutes));
// Preserve manually documented placement in a mixed procedure even when
// TIMI is left blank; the infusion never establishes another entry by itself.
const placedGpOrder=mixedFlowRoutes&&(gpEvents.some(e=>timiPlaced(e.m,e.g("timiplace")))||oks&&Object.values(ACS).some(a=>a.gp&&timiPlaced(parseFloat(a.gpo),a.gpplace)));
const gpControl=[...gpPlans.values()].some(gpActive),controlOrder=chronologic||stagedFlowOrder||placedGpOrder||gpControl;
const gpFlowRoute=x=>flowSystem(flowCtx.get(x.id))||routeOf(x.k);
const units=[],map={};
// Preserve the same existing ordinary render-unit key for every member
// of an active post artery, including an adjacent legacy card without a
// new panel after unlinking Provisional. Actual route equality and the
// chosen physical edge are still independently required by postBEdge.
const postCArteries=new Set(postCActive?E.filter(e=>e.bifPost).map(e=>e.k):[]);
const postCRoutes=new Set(postCActive?E.filter(e=>e.bifPost).map(e=>bifPostRoute(e.el,bifPostGroup(e.el))).filter(Boolean):[]);
const postCSameRoute=e=>postCRoutes.has(bifPostRoute(e.el,bifPostGroup(e.el)));
const postCOrder=controlOrder||postCActive;
// Primary ACS interventions live on the artery row, not in SEM.ev.
// Resolve the same active sources and explicit orders once for both the
// render-unit boundary and the event renderer. A blank order stays implicit
// in its original clinical stage; an inactive capsule cannot cut a unit.
const primaryACS=oks?Object.entries(ACS).flatMap(([k,a])=>{
 const sr=$(`.srow[data-k=${k}]`);if(!sr)return [];
 return [a.bg&&!a.thr&&{k,a,sr,t:"bg",order:NaN},a.thr&&{k,a,sr,t:"ta",order:parseFloat(a.tao)},a.gp&&{k,a,sr,t:"gp",order:parseFloat(a.gpo)}].filter(Boolean);
}):[];
const timeline=postCOrder?[...EA].sort((a,b)=>LK(a)-LK(b)):E;
const between=postCOrder?[...FF.map(x=>x.key),...SEM.ev.filter(x=>!postCActive||x.ok).map(x=>anomalous&&x.t==="ac"?pciAccessEventKey(x.m,x.seq):x.m),...postCActive?[...E.filter(e=>Number.isFinite(e.po)).map(e=>e.po),...primaryACS.map(e=>e.order)]:[]].filter(Number.isFinite):[];
for(const e of timeline){
 if(e.bap){units.push({bi:-1,L:[e],bap:1});continue}
 const bi=inB(e),key=bi>=0?"bif"+bi:e.k;
 if((controlOrder||postCArteries.has(e.k))&&bi<0){
  const previous=units.at(-1),last=previous?.L.at(-1);
  if(last?.k===e.k&&previous.bi<0&&!previous.bap&&!between.some(order=>order>LK(last)&&order<LK(e)))previous.L.push(e);
  else units.push({bi,L:[e]});
 }else{
  if(!map[key]){map[key]={bi,L:[]};units.push(map[key])}
  map[key].L.push(e);
 }
}
if(!postCOrder)for(const e of EB)units.push({bi:-1,L:[e],bap:1});
FX.push(()=>$$(".eord").forEach(x=>x.placeholder="№"));
units.forEach(u=>{if(u.bi<0)u.L.sort((a,b)=>LK(a)-LK(b))});
units.forEach(u=>{if(u.bi>=0){const bo=parseFloat($(".bord",B[u.bi].el).value),mo=u.L.map(e=>e.o).filter(x=>!isNaN(x));u.key=!isNaN(bo)?bo:mo.length?Math.floor(Math.min(...mo)):1000+(+B[u.bi].el.dataset.seq)}else u.key=Math.min(...u.L.map(LK))});
const sysOf=u=>{const kk=u.bi>=0?(TRM(B[u.bi].bm)?TRK(B[u.bi].bm):B[u.bi].bm):u.L[0].k,g=RVG(kk);return g?"G"+g:procedureSystem(kk)};
units.sort((a,b)=>a.key-b.key);if(!controlOrder){const so=uniq(units.map(sysOf));units.sort((a,b)=>so.indexOf(sysOf(a))-so.indexOf(sysOf(b))||a.key-b.key)}
units.forEach((u,pi)=>{if(u.bi<0)return;const Bf=B[u.bi],n=u.key<1000?u.key:pi+1,sd=u.L.filter(e=>isSide(e,Bf)).sort((a,b)=>LK(a)-LK(b)),mn=u.L.filter(e=>!sd.includes(e)).sort((a,b)=>LK(a)-LK(b)),seq=BF_SIDE_FIRST(Bf.tech)?sd.concat(mn):mn.concat(sd);
seq.forEach((e,i)=>{e.auto=n+"."+(i+1)});u.L.forEach(e=>{e.sk=isNaN(e.o)?parseFloat(e.auto):e.o;const a_=e.auto;FX.push(()=>{$(".eord",RL(e.el)).placeholder=a_})});u.L.sort((a,b)=>a.sk-b.sk)});
// Use the very same inverted route the implantation stage will describe,
// without moving its clinical processing earlier in the intervention.
for(const u of units){
 const b=B[u.bi];if(!b||TRM(b.bm)||PAR[b.bm]!==b.bs||!["tt","rtt","T","rT"].includes(b.tech))continue;
 const M=u.L.find(e=>!isSide(e,b)),S=u.L.find(e=>isSide(e,b)),pos=S?STENT_OVERLAP.position(S):[0];
 const iv={bm:b.bm,bs:b.bs,Pp:Math.min(...pos),Pd:Math.max(...pos),M,S};
 overlapInverse.set(u,iv);u.L.forEach(e=>overlapInverseByImplant.set(e,iv));
}
overlapNeighbors=STENT_OVERLAP.neighborsOf(E.map(e=>STENT_OVERLAP.implant(e,B[inB(e)]?.el.dataset.seq||"",overlapInverseByImplant.get(e))));
for(const e of E){
 const sq=STENT_OVERLAP.id(e),checked=STENT_OVERLAP.choice($(".ov",e.el),overlapNeighbors[sq]||[]);
 overlapChecked.set(sq,checked);
 e.ov=checked;e.ovc=checked&&e.bfSideRoute?.tech!=="T";
}
// The ribbon receives the same effective state and the selected clinical edge.
for(const e of SEM.st){
 e.ov=!!overlapChecked.get(STENT_OVERLAP.id(e));e.ovc=e.ov&&e.bfSideRoute?.tech!=="T";
}
const c1=$("#cat"),c2=$("#cat2"),s0=sysOf(units[0]),s1=units.map(sysOf).find(x=>!sameEntry(x,s0))||(s0=="L"?"R":"L");let s1_=s1;
let c1v=c1.dataset.t?(anomalous?c1.value.trim():c1.value):defaultGuide(s0),c2v=c2.dataset.t?(anomalous?c2.value.trim():c2.value):defaultGuide(s1);FX.push(()=>{const C1=RL(c1),C2=RL(c2);if(!C1.dataset.t)C1.value=c1v;if(!C2.dataset.t)C2.value=c2v});
let cat1=c1v;
AS=new Set();if(ST2)(anomalous?normalizeProtocolText(kagMammary()(kagText(h))):GEN.o1||"").replace(/\(([А-ЯЁ][А-ЯЁ0-9 -]{0,15}|[лп]МКШ)\)/g,(m,x)=>{AS.add(x);const f_={[AN("dv")]:"#dv",[AN("vtk")]:"#vtk",[AN("zbv")]:"#zbv"}[x];if(f_)AS.add(f_);return m});
const bk=()=>ab("БК","Баллонным катетером");
/* 4.18 (п. 32): модель катетера ВСУЗИ/ОКТ из карточки «до» — одна на операцию */
const ivMod=k=>{const d=IVD(k);return d?$(".iv_mod",d).value.trim():""};
const imV=on("ivus")&&on("oct")?"Выполнены":on("oct")?"Выполнена":"Выполнено",imS=()=>j([on("ivus")?ab("ВСУЗИ","внутрисосудистое ультразвуковое исследование"):"",on("oct")?ab("ОКТ","оптическая когерентная томография"):""].filter(Boolean)),IM=on("ivus")||on("oct");
const loc=e=>e.sqx&&sqPart(e.k.slice(2),e.sqx)?(()=>{const P=sqPart(e.k.slice(2),e.sqx);return P.t=="s"?`в межанастомозном сегменте ${P.a}–${P.b} ${sh(e.k)}`:`в области анастомоза ${sh(e.k)} с ${P.b}`})():e.ean?`в области ${gtype(e.k.slice(2))=="МКШ"?"":"дистального "}анастомоза ${sh(e.k)} с переходом на ${sh(e.k.slice(2))}`:e.tr1?`${e.ost?"от устья":e.k=="tr"?"от "+N3[Math.min(...e.ix)]+" сегмента":spS(e.ix,e.k)} ${sh(e.k)} ${e.k=="tr"?"в":"с переходом в"} ${SA[0][e.tt]} треть ${sh(e.tb)}`:`${e.ost&&!e.gr?"от устья в "+spaS([Math.max(...e.ix)],e.k):e.ost?"от устья до "+sp(e.ix,e.k,true).replace(/^на границе /,"границы "):spS(e.ix,e.k,e.gr)} ${sh(e.k)}${e.xt?` с переходом в ${SA[0][e.xtt]} треть ${shB(e.xb)}`:""}`;
const cvr=e=>{const m={},add=(k,ix)=>{m[k]=ix};if(e.ean){add(e.k,[3]);return m}if(e.tr1){add(e.k,e.k=="tr"?[0,1,2]:e.ix);add(e.tb,[0,1,2].filter(i=>i<=e.tt))}else{add(e.k,e.ix);if(e.xt)add(e.xb,[0,1,2].filter(i=>i<=e.xtt))}return m};
const lesOf=k=>LES(R(row(k)));
const ocTargets=e=>{
 const hits=[];
 for(const [k,covered] of Object.entries(cvr(e))){
  if(k.startsWith("g_"))continue;
  const o=R(row(k));if(!o.occ)continue;
  const ix=(o.ocs||o.ocx?o.ss:o.oc).flatMap((on,i)=>on?[i]:[]);
  const coverage=e.ost&&k===e.k?[0,1,2].filter(i=>i<=Math.max(...covered)):covered;
  const common=ix.filter(i=>coverage.includes(i));
  if(common.length)hits.push({k,o,ix:common});
 }
 return hits;
};
for(const entry of E){
 entry.ocHits=ocTargets(entry);
 const label=$(".preSupport",entry.el);
 if(label){const available=entry.ocHits.length>0;FX.push(()=>{const node=RL(label);node.hidden=!available;if(!available)node.querySelector("input").checked=false})}
}
const spg=(ix,k)=>j(ix.map(i=>(k=="tr"?N3:N1)[i]))+SEGW(k,ix,"р"),acu=k=>{const o=R(row(k));return oks&&o.occ&&o.ot=="a"};
const RPD=[],bifPre2Used=new Set(),bifPre2ByGroup=new Map();
FX.push(()=>{window.PDL=RLZ(RPD);window.bifPre2Count=bifPre2Used.size});
const pbOf=e=>e.brk&&e.brk.length&&e.brk[0].b?e.brk[0]:e;
const rpoDilationActive=()=>[...rpoDrafts.values()].some(d=>!d.conflict&&d.anchor.mode==="failed"&&d.source.kind==="dilation");
const rpoPrePackets=new Map();
function emitPre(entries,sys,owner=entries,pushEmpty=true){
 // Baseline targets remain the source/kissing provenance. Preserve
 // structured applications also when an already observed later lesion
 // might affect this real packet.
 const packets=rpoDilationActive()||rpoContext?.enabled&&rpoObserved.size?[]:null,text=preT1(entries,packets);
 if(!text&&!pushEmpty)return false;
 ownPush(ownedDevices("pre",owner),text);
 if(packets?.length&&text){
  const cell=TAR.at(-1);rpoPrePackets.set(cell,packets);
  for(const phase of packets)for(const chunk of phase)for(const item of chunk.items)
   for(const app of item.apps){
    // Snapshot strictly BEFORE each physical application, including an
    // identical second BK grouped with the actual observation source.
    if(rpoContext?.enabled)app.treatment=rpoTreatmentContext(app.entries,sys,app);
    rpoDilationAt(sys,cell,app);
   }
 }
 return !!text;
}
const pdNumber=value=>{
 const str=String(value||"").trim().replace(".",",");
 return /^\d+(?:,\d+)?$/.test(str)?String(Number(str.replace(",","."))).replace(".",","):str;
};
const pdSize=value=>{const size=pdNumber(d1(value));return /^\d+$/.test(size)?size+",0":size};

function preT1(entries,packets=null){
 const all=entries.filter(e=>String(pbOf(e).b||"").trim());
 if(!all.length)return "";
 // Реканализированный участок описывается отдельно, даже при повторном применении того же БК.
 const chronicOf=e=>(e.ocHits||[]).filter(hit=>hit.o.ot==="c");
 const recanalized=all.filter(e=>chronicOf(e).length);
 const affected=new Set(recanalized.flatMap(e=>chronicOf(e).map(hit=>hit.k)));
 const other=all.filter(e=>!recanalized.includes(e)&&Object.keys(cvr(e)).some(k=>affected.has(k)));
 const phases=other.length?[recanalized,all.filter(e=>!recanalized.includes(e))]:[all];
 return phases.map((phase,i)=>describePrePhase(phase,other.length>0&&i===0,other.length>0&&i===1,i===0&&other.length?phases[1]:[],packets)).join(" ");
}

function describePrePhase(all,onlyRecanalized,afterRecanalization,laterPhase=[],packets=null){
 // Лента хранит карточки этапа, а текст объединяет одинаковые БК внутри этапа.
 const primary=new Map(),pre2=new Map();
 for(const e of all){
  if(e!==pbOf(e)&&!pbOf(e).bfFailure)continue;
  const bi=inB(e);
  if(bi<0||bifPre2Used.has(bi))continue;
  if(!bifPre2ByGroup.has(bi)){const f=pbOf(e);bifPre2ByGroup.set(bi,f.bfFailure&&f.b2?[pdSize(f.b2),pdNumber(f.q2)]:bfPre2Values(B[bi].el))}
  const pair=bifPre2ByGroup.get(bi);
  if(pair)pre2.set(bi,pair);
 }
 for(const bi of pre2.keys())bifPre2Used.add(bi);
 const second=(e,groups=pre2)=>{const f=pbOf(e);return (f===e||f.bfFailure)&&groups.get(inB(e))||(String(f.b2||"").trim()?[pdSize(f.b2),pdNumber(f.q2)]:null)};
 const stepsOf=(e,groups=pre2)=>{
  const f=pbOf(e),b=pdSize(f.b),steps=[[b,pdNumber(f.q)]];
  const extra=second(e,groups),bi=inB(e);
  // Two explicitly entered identical group balloons are one two-device action.
  // Keep the group key so participants share it, but neighboring stents/groups cannot absorb it.
  if((f===e||f.bfFailure)&&groups.has(bi)&&extra[0]===b&&extra[1]===steps[0][1])
   return {e,steps:[{d:b,p:extra[1],key:JSON.stringify([b,extra[1],"bif2",bi]),twice:true,slots:[1,2]}]};
  if(extra)steps.push(extra);
  const grouped=new Map();
  steps.forEach(([d,p],i)=>{const key=JSON.stringify([d,p]),old=grouped.get(key);
   if(old)old.slots.push(i+1);else grouped.set(key,{d,p,key,slots:[i+1]});
  });
  return {e,steps:[...grouped.values()]};
 };
 const pending=all.map(e=>{
  const f=pbOf(e),b=pdSize(f.b);
  if(!primary.has(b))primary.set(b,[]);
  primary.get(b).push(e);
  if(e.brk?.length&&e.pB==null)e.pB=f.b;
  return stepsOf(e);
 });
 // Predict the unchanged later phase's actual device keys without consuming
 // group state. A co-treated non-CTO coordinate need not be named twice for
 // an identical later BK application; different sizes/pressures stay distinct.
 const laterPre2=new Map(),laterCoverage=new Map();
 for(const e of laterPhase){
  const f=pbOf(e),bi=inB(e);
  if(e!==f&&!f.bfFailure||bi<0||bifPre2Used.has(bi))continue;
  const pair=bifPre2ByGroup.has(bi)?bifPre2ByGroup.get(bi):f.bfFailure&&f.b2?[pdSize(f.b2),pdNumber(f.q2)]:bfPre2Values(B[bi].el);
  if(pair)laterPre2.set(bi,pair);
 }
 for(const e of laterPhase)for(const step of stepsOf(e,laterPre2).steps){
  if(e.sqx)continue; // named sequential graft coordinates are not ordinary thirds
  if(!laterCoverage.has(step.key))laterCoverage.set(step.key,new Map());
  const by=laterCoverage.get(step.key);
  for(const [k,ix] of Object.entries(cvr(e))){
   if(!by.has(k))by.set(k,new Set());
   ix.forEach(i=>by.get(k).add(i));
  }
 }
 const order=L=>Math.min(...L.map(LK));
 for(const L of [...primary.values()].sort((a,b)=>order(a)-order(b))){
  const ds=uniq(L.flatMap(e=>{const f=pbOf(e),extra=second(e);return [pdSize(f.b),...(extra?[extra[0]]:[])]}));
  RPD.push({L:L.slice().sort((a,b)=>a.sq-b.sq),d:j(ds),multi:ds.length>1,so:nAll*10+5+(++FQ)*.01});
 }
 const sequence=[];
 while(pending.some(x=>x.steps.length)){
  const active=pending.filter(x=>x.steps.length);
  const ordered=active.slice().sort((a,b)=>LK(a.e)-LK(b.e));
  const later=new Set(active.flatMap(x=>x.steps.slice(1).map(step=>step.key)));
  // При встречном порядке двух БК нельзя объединить все их применения в одну запись.
  const step=(ordered.find(x=>!later.has(x.steps[0].key))||ordered[0]).steps[0];
  const batch=active.filter(x=>x.steps[0].key===step.key);
  const targetAbbrev=AS&&new Set(AS);
  const target=preTarget(batch.map(x=>x.e),onlyRecanalized,afterRecanalization,true,laterCoverage.get(step.key));
  const applications=new Map();
  if(packets)for(const x of batch.slice().sort((a,b)=>LK(a.e)-LK(b.e))){
   const e=x.e,bi=inB(e),group=bi>=0?B[bi]:null,f=pbOf(e);
   // One saved group BK is not duplicated by each of its participating cards.
   const owner=group?"b"+group.el.dataset.seq:"s"+f.sq;
   for(const slot of x.steps[0].slots||[1]){
    const key=owner+":"+slot;
    if(!applications.has(key))applications.set(key,{key,owner,slot,group,entries:[],step:x.steps[0]});
    applications.get(key).entries.push(e);
   }
  }
  const calc=(entries,treatment)=>{
   if(!treatment?.size)return preTarget(entries,onlyRecanalized,afterRecanalization,true,laterCoverage.get(step.key));
   // Recompute only the changed narrative using abbreviation state
   // captured at this original stage, not at the end of the protocol.
   const before=AS;if(targetAbbrev)AS=new Set(targetAbbrev);
   try{return preTarget(entries,onlyRecanalized,afterRecanalization,true,laterCoverage.get(step.key),treatment)}
   finally{AS=before}
  };
  if(packets){
   const whole=rpoSiteMap(target.rpoSite??target.site),saved=AS&&new Set(AS);
   // Eligibility follows the actual narrated preparation, not the wider
   // future implant route or the legacy kissing-source coordinates.
   try{for(const app of applications.values()){
    const own=calc(app.entries),site=rpoSiteMap(own.rpoSite??own.site);
    app.sites=[...site].flatMap(([k,ix])=>{
     const both=[...ix].filter(i=>whole.get(k)?.has(i));return both.length?[[k,both]]:[];
    });
   }}finally{if(saved){AS.clear();saved.forEach(v=>AS.add(v))}}
  }
  sequence.push({step,...target,apps:[...applications.values()],entries:batch.map(x=>x.e),calc});
  // Record only actual group participants in this structured predilatation
  // step. Even if the clinical phrase merges neighboring implants, their
  // balloons cannot become the source of another group's side kissing.
  const actualSites=JSON.parse(target.sourceSite??target.site),groups=uniq(batch.map(x=>inB(x.e)).filter(i=>i>=0));
  for(const bi of groups){
   const Bf=B[bi],key=Bf.el.dataset.seq,side=Bf.bs;
   if(!actualSites.some(([k,ix])=>k===side&&ix.length))continue;
   const own=batch.map(x=>x.e).filter(e=>{
    if(inB(e)!==bi||!kissOwned(e,Bf.el))return false;
    const former=pbOf(e);
    if(former===e)return true;
    const f=former.bfFailure;
    return f&&String(f.group)===String(key)&&f.bm===Bf.bm&&f.bs===Bf.bs&&f.tech===Bf.tech&&Object.keys(cvr(former)).includes(side);
   });
   if(!own.length)continue;
   const sites=JSON.parse(preTarget(own,onlyRecanalized,afterRecanalization,false).site);
   if(!sites.some(([k,ix])=>k===side&&ix.length))continue;
   const d=PRESSURES.normDia(step.d);
   if(d)kissSourceOf(key).pre.push({branch:side,d,source:JSON.stringify([d,step.p,!!step.twice,own.map(e=>[e.sq,pbOf(e).sq]).sort(),sites])});
  }

  batch.forEach(x=>x.steps.shift());
 }
 const text=[],chunks=[];
 for(let i=0;i<sequence.length;i++){
  const current=sequence[i],next=sequence[i+1];
  const paired=next&&!current.step.twice&&!next.step.twice&&current.target===next.target&&current.site===next.site;
  const abbrev=!AS||AS.has("БК"),line=prePhrase(current.target,current.step,paired?next.step:null);
  text.push(line);
  if(packets)chunks.push({items:paired?[current,next]:[current],line,abbrev});
  if(paired)i++;
 }
 if(packets)packets.push(chunks);
 return text.join(" ");
}

// Generate a selected split from its structured clinical steps, never by
// matching already-rendered protocol text. The original grouping is kept in
// all chunks untouched by an observation (including an observation after BK2).
function rpoPreText(phases,observations,emitted){
 const sideEffectsFree=fn=>{const before=AS&&new Set(AS);try{return fn()}finally{if(before){AS.clear();before.forEach(v=>AS.add(v))}}};
 const renderChunk=c=>{
  const apps=c.items.flatMap(item=>item.apps.map(app=>({item,app})));
  const cuts=apps.flatMap((x,i)=>observations.has(x.app)?[i]:[]),hasTreatment=apps.some(x=>x.app.treatment?.size);
  if(!cuts.length&&!hasTreatment)return c.line;
  const clauses=index=>{const app=apps[index].app;emitted?.add(app);return observations.get(app).join(" ")};
  // Legacy ordinary cards can collapse equal BK1/BK2 into a single
  // device phrase. Do not retain that collapse in an active source chunk.
  const repeatedOwners=item=>new Set(item.step.twice?[]:item.apps.filter(a=>a.slot===2&&item.apps.some(b=>b.owner===a.owner&&b.slot===1)).map(a=>a.owner));
  if(!hasTreatment&&cuts.length===1&&cuts[0]===apps.length-1&&!c.items.some(item=>repeatedOwners(item).size))return c.line+" "+clauses(cuts[0]);
  const result=[];let start=0,abbrev=c.abbrev;
  for(const end of [...cuts,...(cuts.at(-1)===apps.length-1?[]:[apps.length-1])]){
   const pieces=[];
   for(const x of apps.slice(start,end+1)){
    let part=pieces.at(-1);
    if(!part||part.item!==x.item){part={item:x.item,apps:[]};pieces.push(part)}
    part.apps.push(x.app);
   }
   const seq=pieces.flatMap(({item,apps:use})=>{
    const repeat=repeatedOwners(item),treatment=rpoCombineTreatmentContexts(use);
    if(use.length===item.apps.length&&(!repeat.size||!cuts.length)){
     if(!treatment.size)return [item];
     const target=sideEffectsFree(()=>item.calc(item.entries,treatment));
     return [{...item,...target}];
    }
    // An ordinary duplicate owner gets its own two-device phrase if both
    // applications precede this boundary. Do not describe another owner's
    // identical neighbor as though its balloon had also been used twice.
    const buckets=[];
    for(const a of use){
     const key=repeat.has(a.owner)?a.owner:"shared",last=buckets.at(-1);
     if(last?.key===key)last.apps.push(a);else buckets.push({key,apps:[a]});
    }
    return buckets.map(({apps:part})=>{
     const entries=[...new Set(part.flatMap(a=>a.entries))];
     const target=sideEffectsFree(()=>item.calc(entries,rpoCombineTreatmentContexts(part)));
     const twice=part.length===2&&part[0].owner===part[1].owner&&part[0].slot===1&&part[1].slot===2;
     return {...target,step:{...item.step,twice}};
    });
   });
   for(let j=0;j<seq.length;j++){
    const cur=seq[j],next=seq[j+1],paired=next&&!cur.step.twice&&!next.step.twice&&cur.target===next.target&&cur.site===next.site;
    result.push(prePhrase(cur.target,cur.step,paired?next.step:null,abbrev));abbrev=true;
    if(paired)j++;
   }
   if(observations.has(apps[end].app))result.push(clauses(end));
   start=end+1;
  }
  return result.join(" ");
 };
 return phases.map(phase=>phase.map(renderChunk).join(" ")).join(" ");
}

function prePhrase(target,first,second,forceAbbrev){
 if(first.twice){
  const device=forceAbbrev==null?(AS?.has("БК")||!AS?"Двумя БК":ab("БК","Двумя баллонными катетерами")):forceAbbrev?"Двумя БК":"Двумя баллонными катетерами (БК)";
  return `${device} ${first.d} мм последовательно выполнена предилатация ${target}${first.p?" давлением "+first.p+" атм":""}.`;
 }
 const cuff=({d,p})=>d+" мм"+(p?" (давлением "+p+" атм.)":"");
 const firstDevice=forceAbbrev==null?bk():forceAbbrev?"БК":"Баллонным катетером (БК)";
 const device=second?firstDevice+" "+cuff(first)+" и БК "+cuff(second):firstDevice+" "+first.d+" мм";
 const start=device+(second?" последовательно":"")+" выполнена предилатация ";
 const q=second||!first.p?".":" давлением "+first.p+" атм.";
 return start+target+q;
}

// A group with no implanted member is represented as failed-delivery units,
// not inB(e). Keep its frozen first preparation and count the second BK once.
const standaloneBifPreDone=new Set();
function standaloneBifPre(e){
 const keyOf=x=>JSON.stringify([x.bfFailure.group,x.bfFailure.bm,x.bfFailure.bs,x.bfFailure.tech]);
 const key=keyOf(e);
 if(standaloneBifPreDone.has(key))return "";
 standaloneBifPreDone.add(key);
 const all=EB.filter(x=>x.fail&&x.bfFailure&&keyOf(x)===key).sort((a,b)=>a.sq-b.sq);
 const first=all[0]||e;
 if(!String(first.b||"").trim())return "";
 const sites=[...new Map(all.map(x=>[JSON.stringify([x.k,x.ix,x.ost]),x])).values()];
 const target=sites.map(x=>`${x.ost?"устья и ":""}${spg(x.ix,x.k)} ${sh(x.k)}`);
 const targetText=j(target.length?target:[spg(first.ix,first.k)+" "+sh(first.k)]);
 const d=pdSize(first.b),p=pdNumber(first.q),d2=bfPre2Size(first.b2||""),p2=bfPre2Pressure(first.q2||"");
 if(!d2||!p2)return prePhrase(targetText,{d,p},null);
 bifPre2Used.add("failed:"+key);
 return d===pdSize(d2)&&p===pdNumber(p2)
  ?prePhrase(targetText,{d,p,twice:true},null)
  :prePhrase(targetText,{d,p},{d:pdSize(d2),p:pdNumber(p2)});
}

function preTarget(all,onlyRecanalized,afterRecanalization,describeLinks=true,deferredCoverage,treatment){
const chronic=all.flatMap(e=>(e.ocHits||[]).filter(x=>x.o.ot==="c"));
 const m={};
 for(const e of all){
  for(const [k,ix] of Object.entries(cvr(e))){
   if(onlyRecanalized)continue;
   if(!m[k])m[k]=new Set();
   ix.forEach(i=>m[k].add(i));
  }
 }
 for(const {k,ix} of chronic){
  if(!m[k])m[k]=new Set();
  ix.forEach(i=>m[k].add(i));
 }
 const keys=Object.keys(m),direct=new Map(keys.map(k=>[k,lesOf(k)])),extended=new Map(direct);
 // A numeric stenosis anchors its explicitly linked group. Expand only the
 // narrative target, only within this balloon step's coverage, and never
 // through an occlusion or into a separate restenosis/recanalization phase.
 let expanded=false;
 if(describeLinks&&!chronic.length)for(const k of keys){
  const o=R(row(k)),ls=direct.get(k);
  if(!o.lk.some(Boolean)||BZ(k)||o.cf||o.ocs||o.ocx||(o.stn&&o.rs))continue;
  const stop=o.occ?(o.oost?0:o.oc.indexOf(true)):3;
  if(stop<0||o.occ&&(o.oost||[...m[k]].some(i=>o.oc[i])))continue;
  const extra=lkG(o).flatMap(g=>g.some(i=>i<stop&&o.v[i]>0)?g.filter(i=>i<stop&&m[k].has(i)&&!ls.includes(i)):[]);
  if(extra.length){expanded=true;extended.set(k,ls.concat(extra).sort())}
 }
 const chooseSites=(lesions,strict=false)=>{
  const hasL=k=>lesions.get(k).some(i=>m[k].has(i));
  const st=keys.filter(k=>!(all.some(e=>e.xt&&e.xb==k)&&!all.some(e=>e.k==k)&&!hasL(k))).map(k=>{
   const cv=[...m[k]].sort(),ix=cv.filter(i=>lesions.get(k).includes(i));return {k,ix:ix.length?ix:cv};
  });
  const w=st.filter(({k})=>hasL(k)||(!strict&&k.startsWith("g_")&&!isNaN(R(row(k)).va)));
  if(w.length&&w.length<st.length)st.splice(0,st.length,...w);
  const ti=st.findIndex(x=>x.k=="tr");if(ti>0&&Math.max(0,...R(row("tr")).v.filter(x=>x!=null))>=70)st.unshift(st.splice(ti,1)[0]);
  return st;
 };
 const siteOf=st=>JSON.stringify(st.map(({k,ix})=>[k,ix]).sort((a,b)=>a[0].localeCompare(b[0])));
 const previous=chooseSites(extended),legacy=expanded?chooseSites(direct):previous;
 const narrative=describeLinks&&!chronic.length;
 // The diagnosis is an attribute of a treated coordinate, never of the
 // whole balloon batch. Keep the original site map for source/provenance.
 const namedKind=e=>{
  const P=e.k.startsWith("g_")&&sqPart(e.k.slice(2),e.sqx),match=/^[sa](\d)$/.exec(e.sqx||"");
  if(!P||!match)return null;
  const hit=SQ(e.k.slice(2))?.L[+match[1]];
  return P.t==="s"&&hit?.oc?"oc":(P.t==="s"?hit?.sv>0:hit?.av>0)?"stenosis":"neutral";
 };
 const nativeKindAt=(k,i)=>{
  const o=R(row(k)),ss=o.ss.some(Boolean)?o.ss:[true,false,false];
  const ocSite=o.occ&&i<3&&(o.ocs||o.ocx?o.ss[i]:o.oc[i]);
  if(ocSite)return BZ(k)?"hidden":"oc";
  if(i<3&&o.stn&&o.rs&&ss[i])return BZ(k)?"hidden":"rs";
  if(i===3)return k.startsWith("g_")&&o.va>0?"stenosis":"neutral";
  if(i<0||i>2)return "neutral";
  // A positive source may extend through a linked group, but not through
  // a recorded occlusion or old-stent restenosis into a different lesion.
  // This is narrative-only; the previous extended/legacy maps remain the
  // exact source for the saved kissing provenance.
  const stop=o.occ?(o.oost?0:o.oc.indexOf(true)):3;
  const allowed=h=>h>=0&&h<stop&&!(o.stn&&o.rs&&ss[h]);
  const linked=!BZ(k)&&!o.cf&&!o.ocs&&!o.ocx&&allowed(i)&&lkG(o).some(g=>g.includes(i)&&g.some(h=>{
   if(!(o.v[h]>0)||!allowed(h))return false;
   for(let z=Math.min(h,i);z<=Math.max(h,i);z++)if(!allowed(z))return false;
   return true;
  }));
  if(o.v[i]>0||linked||o.th&&o.tv[i]>0)return BZ(k)?"hidden":"stenosis";
  if(o.th&&o.ths&&o.ss[i])return BZ(k)?"hidden":"thrombus";
  return "neutral";
 };
 const observed=rpoNarrativeSites(all,treatment),observedAt=(k,i)=>{
  const fact=describeLinks?observed.get(k)?.get(i):null;
  return fact?.kind==="ambiguous"?null:fact;
 };
 // An explicit ostial start covers P (the same physical rule used by
 // RPO-4 source identities). Only a confirmed observed coordinate may
 // enlarge the later narrative intersection, never the legacy/sourceSite.
 if(narrative)for(const [k,sites] of observed)if(m[k])for(const i of sites.keys())if(observedAt(k,i))m[k].add(i);
 const kindAt=(k,i)=>{
  const native=nativeKindAt(k,i),fact=observedAt(k,i);
  // A measured post-source lesion may refine the original occluded
  // coordinate. An independently recorded prior restenosis is not
  // silently relabelled by an ordinary new stenosis measurement.
  return fact?fact.kind==="stenosis"&&native==="rs"?native:fact.kind:native;
 };
 const confirmed=new Map();
 if(narrative)for(const k of keys){
  const cv=[...m[k]],ge=all.filter(e=>e.k===k),named=ge.length&&ge.every(e=>namedKind(e)!=null);
  confirmed.set(k,named?(ge.some(e=>namedKind(e)!=="neutral")?cv:[]):cv.filter(i=>kindAt(k,i)!=="neutral"));
 }
 const st=narrative?chooseSites(confirmed,true):previous,site=siteOf(st);
 // Kissing-source eligibility and provenance retain the original sites.
 const sourceSite=siteOf(legacy);
 // Shared BK size/pressure groups applications, not lesion evidence. Classify
 // each explicit implant target independently before assembling its narrative.
 // In particular, sequential graft routes have named sites even when their
 // numeric coverage coordinates are identical.
 if(narrative&&all.length>1){
  const classified=all.map(e=>({e,neutral:!!preTarget([e],false,afterRecanalization,true,undefined,treatment).neutral}));
  if(classified.some(x=>x.neutral)&&classified.some(x=>!x.neutral)){
   const confirmedTarget=preTarget(classified.filter(x=>!x.neutral).map(x=>x.e),false,afterRecanalization,true,undefined,treatment);
   const neutralTarget=preTarget(classified.filter(x=>x.neutral).map(x=>x.e),false,afterRecanalization,true,undefined,treatment);
   return {target:confirmedTarget.target+" и предилатация "+neutralTarget.target,
    site:JSON.stringify([confirmedTarget.site,neutralTarget.site]),sourceSite,
    rpoSite:JSON.stringify([confirmedTarget.rpoSite??confirmedTarget.site,neutralTarget.rpoSite??neutralTarget.site])};
  }
  // Named sequential locations and ordinary graft thirds use different
  // coordinates. Even when all are confirmed (or all neutral), their labels
  // must not be resolved from the other coordinate system.
  const namedOc=all.filter(e=>namedKind(e)==="oc"),namedOther=all.filter(e=>namedKind(e)!=null&&namedKind(e)!=="oc");
  if(namedOc.length&&namedOther.length){
   const parts=[preTarget(namedOther,false,afterRecanalization,true,undefined,treatment),preTarget(all.filter(e=>!namedOther.includes(e)),false,afterRecanalization,true,undefined,treatment)];
   return {target:j(parts.map(x=>x.target)),site:JSON.stringify(parts.map(x=>x.site)),sourceSite,neutral:parts.every(x=>x.neutral),
    rpoSite:JSON.stringify(parts.map(x=>x.rpoSite??x.site))};
  }
  const isNamed=e=>namedKind(e)!=null;
  const mixedGrafts=new Set(all.filter(isNamed).filter(e=>all.some(x=>x.k===e.k&&!isNamed(x))).map(e=>e.k));
  if(mixedGrafts.size){
   const named=all.filter(e=>mixedGrafts.has(e.k)&&isNamed(e)),plain=all.filter(e=>!named.includes(e));
   const parts=[preTarget(plain,false,afterRecanalization,true,undefined,treatment),preTarget(named,false,afterRecanalization,true,undefined,treatment)];
   return {target:j(parts.map(x=>x.target)),site:JSON.stringify(parts.map(x=>x.site)),sourceSite,neutral:parts.every(x=>x.neutral),
    rpoSite:JSON.stringify(parts.map(x=>x.rpoSite??x.site))};
  }
 }
const place=({k,ix})=>ix.includes(3)
 ?(gtype(k.slice(2))==="МКШ"?"в области анастомоза ":"в области дистального анастомоза ")+sh(k)
 :"в "+j(ix.map(i=>N2[i]))+(ix.length===1?" сегменте ":" сегментах ")+sh(k);
 const neutral=({k,ix})=>{
  const ge=all.filter(e=>e.k===k);
  if(k.startsWith("g_")){
   const q=ge.map(e=>sqPart(k.slice(2),e.sqx)).filter(Boolean);
   if(q.length&&q.length===ge.length)return j(uniq(q.map(P=>P.t==="s"?
    "в межанастомозном сегменте "+P.a+"–"+P.b:"в области анастомоза с "+P.b)))+" "+sh(k);
  }
  const thirds=ix.filter(i=>i<3),parts=[];
  if(thirds.length)parts.push("в "+j(thirds.map(i=>(k==="tr"?N2:N1)[i]))+
   (k==="tr"?(thirds.length===1?" сегменте":" сегментах"):(thirds.length===1?" трети":" третях")));
  if(ix.includes(3))parts.push(gtype(k.slice(2))==="МКШ"?"в области анастомоза":"в области дистального анастомоза");
  return j(parts)+" "+sh(k);
 };
 if(narrative&&st.every(({k,ix})=>!ix.some(i=>confirmed.get(k).includes(i))))
  return {target:j(st.map(afterRecanalization?place:neutral))||"в выбранном участке",site,sourceSite,neutral:true};
if(chronic.length){
 // Original preT1 phases still control chronology. If different physical
 // targets happen to share the same BK within a chronic phase, preserve
 // each diagnosis without reclassifying the co-treated non-CTO site.
 if(describeLinks&&!onlyRecanalized&&all.some(e=>!(e.ocHits||[]).some(h=>h.o.ot==="c"))){
  const rec=all.filter(e=>(e.ocHits||[]).some(h=>h.o.ot==="c")),other=all.filter(e=>!rec.includes(e));
  const A=preTarget(rec,false,afterRecanalization,true,undefined,treatment),B=preTarget(other,false,afterRecanalization,true,undefined,treatment);
  return {target:A.target+(B.neutral?" и предилатация ":" и ")+B.target,site:JSON.stringify([A.site,B.site]),sourceSite,
   rpoSite:JSON.stringify([A.rpoSite??A.site,B.rpoSite??B.site])};
 }
 const hit=chronic[0],ix=uniq(chronic.filter(x=>x.k===hit.k).flatMap(x=>x.ix)).sort();
 const isOther=(k,i)=>!chronic.some(h=>h.k===k&&h.ix.includes(i))&&["stenosis","rs","oc","thrombus"].includes(kindAt(k,i));
 // onlyRecanalized intentionally narrows the legacy source/site map to
 // CTO hits. That map must stay intact for kissing provenance, but the
 // clinical sentence must also retain the confirmed, actually covered
 // non-CTO coordinates of this same physical balloon step.
 const narrativeCoverage=new Map(Object.entries(m).map(([k,cv])=>[k,new Set(cv)]));
 if(describeLinks&&onlyRecanalized)for(const e of all)for(const [k,cv] of Object.entries(cvr(e))){
  for(const i of cv)if(isOther(k,i)&&!deferredCoverage?.get(k)?.has(i)){
   if(!narrativeCoverage.has(k))narrativeCoverage.set(k,new Set());
   narrativeCoverage.get(k).add(i);
  }
 }
 const legacySame=st.length===1&&st[0].k===hit.k&&st[0].ix.every(i=>ix.includes(i));
 const sameSite=legacySame&&(!describeLinks||![...narrativeCoverage].some(([k,cv])=>[...cv].some(i=>isOther(k,i))));
 if(sameSite){
  const site=hit.o.oost?"устья "+sh(hit.k):spg(ix,hit.k)+" "+sh(hit.k);
  return {target:"реканализированного участка "+site+(hit.o.ocs||hit.o.ocx?" в ранее установленном стенте":""),site:JSON.stringify([[hit.k,ix]])};
 }
 if(describeLinks){
  const by=new Map();
  for(const h of chronic){if(!by.has(h.k))by.set(h.k,new Set());h.ix.forEach(i=>by.get(h.k).add(i))}
  const others=[...narrativeCoverage].flatMap(([k,cv])=>[...cv].sort().filter(i=>isOther(k,i)).map(i=>({k,i,type:kindAt(k,i)})));
  if(others.length||by.size>1){
   const rec=[...by].map(([k,ix])=>{const o=R(row(k)),where=o.oost?"устья "+sh(k):spg([...ix].sort(),k)+" "+sh(k);return "реканализированного участка "+where+(o.ocs||o.ocx?" в ранее установленном стенте":"")});
   const extra=[];
   for(const type of ["stenosis","rs","oc","thrombus"])for(const k of uniq(others.filter(x=>x.type===type).map(x=>x.k))){
    const loc=spg(others.filter(x=>x.k===k&&x.type===type).map(x=>x.i),k)+" "+sh(k);
    extra.push(({stenosis:"стеноза ",rs:"рестеноза в стенте ",oc:"зоны окклюзии ",thrombus:"участка тромбоза в ранее установленном стенте "})[type]+loc);
   }
   return {target:j(rec.concat(extra)),site,sourceSite:onlyRecanalized&&legacySame?JSON.stringify([[hit.k,ix]]):sourceSite,
   rpoSite:JSON.stringify([...by].map(([k,ix])=>[k,[...ix]]).concat(others.map(({k,i})=>[k,[i]])))};
  }
 }
 return {target:j(st.map(place)),site};
}
 if(afterRecanalization&&!narrative&&st.every(({k,ix})=>!ix.some(i=>extended.get(k).includes(i))))return {target:j(st.map(place)),site,sourceSite};
 if(all.some(e=>pbOf(e).b2)&&all.length>1&&legacy.length===1&&legacy[0].ix.length>1&&st.length===1&&st[0].k===legacy[0].k&&!st[0].k.startsWith("g_")){
  const o=R(row(st[0].k));
  if(!o.occ&&!(o.stn&&o.rs)&&(!narrative||st[0].ix.every(i=>kindAt(st[0].k,i)==="stenosis")))return {target:place(st[0]),site,sourceSite};
 }
 const formatKnown=st=>{
const n=st.reduce((a,x)=>a+x.ix.length,0),ocZ=x=>{if(x.k.startsWith("g_"))return false;const o=R(row(x.k));return narrative?x.ix.some(i=>kindAt(x.k,i)==="oc"):o.occ&&(o.ocs||o.ocx||o.oost||x.ix.some(i=>o.oc[i]))},rsZ=x=>{const o=R(row(x.k));return narrative?x.ix.some(i=>kindAt(x.k,i)==="rs"):o.stn&&o.rs&&!ocZ(x)},pfx=x=>ocZ(x)?"зоны окклюзии ":rsZ(x)?"рестеноза в стенте ":BZ(x.k)?"":"стеноза ";

 return `${n>2&&!st.some(x=>x.ix.some(i=>observedAt(x.k,i)))?"пораженных сегментов "+j(st.map(x=>sh(x.k))):st.some(x=>ocZ(x)||rsZ(x)||BZ(x.k))?j(st.map(x=>pfx(x)+(rsZ(x)?(()=>{const o=R(row(x.k)),si=x.ix.filter(i=>o.ss[i]);return spg(si.length?si:x.ix,x.k)})():spg(x.ix,x.k))+" "+sh(x.k))):(st.reduce((a,x)=>{if(x.k.startsWith("g_"))return a+1;const g=lkG(R(row(x.k)));return a+uniq(x.ix.map(i=>observedAt(x.k,i)?.group??g.findIndex(q=>q.includes(i)))).length},0)-uniq(all.map(e=>e.xt&&e.xb?e.k+">"+e.xb:e.tr1&&e.tb?e.k+">"+e.tb:"").filter(Boolean)).filter(pk=>{const[pa,br]=pk.split(">"),P=st.find(x=>x.k==pa),B=st.find(x=>x.k==br);return P&&B&&!pa.startsWith("g_")&&!br.startsWith("g_")&&P.ix.includes(2)&&B.ix.includes(0)}).length>1?"стенозов ":"стеноза ")+j(st.map(x=>(()=>{const ge=all.filter(e=>e.k==x.k);if(ge.length&&ge.every(e=>e.sqx&&sqPart(e.k.slice(2),e.sqx)))return j(uniq(ge.map(e=>{const P=sqPart(e.k.slice(2),e.sqx);return P.t=="s"?`межанастомозного сегмента ${P.a}–${P.b}`:`анастомоза с ${P.b}`})));const an=x.k.startsWith("g_")&&(narrative?x.ix.includes(3):ge.some(e=>e.ean)),at=an?(gtype(x.k.slice(2))=="МКШ"?"анастомоза":"дистального анастомоза"):"";if(!an)return spg(x.ix,x.k);if(narrative){const thirds=x.ix.filter(i=>i<3);return thirds.length?spg(thirds,x.k)+" и "+at:at}if(ge.every(e=>e.ean))return at;const nix=uniq(ge.filter(e=>!e.ean).flatMap(e=>e.ix)).sort(),ls=lesOf(x.k).filter(i=>nix.includes(i));return spg(ls.length?ls:nix,x.k)+" и "+at})()+" "+sh(x.k)))}`;
 };
 // For mixed diagnoses, render each group from its own typed intersection,
 // not from the untyped union. Even 3+ targets cannot erase a lesion type.
 if(narrative){
  const kinds=new Map();
  const addKind=(type,k,ix)=>{if(!ix.length)return;if(!kinds.has(type))kinds.set(type,[]);kinds.get(type).push({k,ix})};
  for(const x of st){
   const ge=all.filter(e=>e.k===x.k),named=ge.length&&ge.every(e=>namedKind(e)!=null);
   if(named){addKind(ge.every(e=>namedKind(e)==="oc")?"namedOc":"stenosis",x.k,x.ix);continue}
   for(const type of ["stenosis","rs","oc","thrombus","hidden","neutral"])
    addKind(type,x.k,x.ix.filter(i=>kindAt(x.k,i)===type));
  }
  const special=[...kinds.keys()].some(t=>t!=="stenosis"&&t!=="neutral");
  if(special||kinds.size>1){
   const label=({k,ix})=>spg(ix,k)+" "+sh(k);
   const targetOf=(type,ss)=>{
    if(type==="stenosis")return formatKnown(ss);
    if(type==="rs")return j(ss.flatMap(x=>{
     // A shared physical BK can cover two independently confirmed old
     // implants. Keep each actually measured target explicit, rather than
     // promising one old stent across two different owners.
     const hasObserved=x.ix.some(i=>{const f=observedAt(x.k,i);return f?.kind==="rs"&&f.oldImplant});
     if(!hasObserved)return ["рестеноза в стенте "+label(x)];
     const initial=R(row(x.k)),knownPlural=oldStentPlural(initial),owners=new Map(),native=[];
     for(const i of x.ix){
      const f=observedAt(x.k,i),observedId=f?.kind==="rs"&&f.oldImplant;
      // An already assessed native restenosis need not be entered again
      // after the source just to identify its explicitly recorded older
      // implant. Use the same known owner invariant as rpoOldObservations;
      // never merge it into a distinct discovered owner. Unknown native
      // identity stays a separate existing target, not a guessed owner.
      const knownId=initial.stn&&initial.rs&&initial.ss[i]?(knownPlural?"known:"+i:"known:one"):null;
      const id=observedId||knownId;
      if(!id){native.push(i);continue}
      if(!owners.has(id))owners.set(id,[]);owners.get(id).push(i);
     }
     const parts=[...owners.values(),...(native.length?[native]:[])].sort((a,b)=>a[0]-b[0]);
     if(parts.length<2)return ["рестеноза в стенте "+label(x)];
     return parts.map(ix=>"рестеноза в стенте "+label({k:x.k,ix}));
    }));
    if(type==="oc")return j(ss.map(x=>"зоны окклюзии "+label(x)));
    if(type==="thrombus")return j(ss.map(x=>"участка тромбоза в ранее установленном стенте "+label(x)));
    if(type==="namedOc")return j(ss.map(x=>"зоны окклюзии "+j(uniq(all.filter(e=>e.k===x.k&&namedKind(e)==="oc").map(e=>{const P=sqPart(e.k.slice(2),e.sqx);return "межанастомозного сегмента "+P.a+"–"+P.b})))+" "+sh(x.k)));
    return j(ss.map(neutral));
   };
   const pos=ss=>Math.min(...ss.map(x=>st.findIndex(y=>y.k===x.k)*10+Math.min(...x.ix)));
   const isNeutral=t=>["hidden","neutral"].includes(t);
   const parts=[...kinds].sort((a,b)=>Number(isNeutral(a[0]))-Number(isNeutral(b[0]))||pos(a[1])-pos(b[1]));
   const target=j(parts.map(([type,ss],i)=>(i>0&&["hidden","neutral"].includes(type)?"предилатация ":"")+targetOf(type,ss)));
   return {target,site:parts.length>1?JSON.stringify(parts.map(([type,ss])=>[type,siteOf(ss)])):site,sourceSite,neutral:parts.every(([t])=>["hidden","neutral"].includes(t))};
  }
 }
 return {site,sourceSite,target:formatKnown(st)};
}
{const exOf=(u,x)=>u.bi<0&&x.bi>=0&&u.L.every(e=>!e.tr1&&!e.xt&&(e.k==mt(B[x.bi])||(TRM(B[x.bi].bm)&&e.k==TB(B[x.bi].bm))));
units.slice().forEach(u=>{if(u.bi>=0||u.bap)return;const b=units.find(x=>exOf(u,x));if(!b)return;const i=units.indexOf(u),q=units.indexOf(b),btw=units.slice(Math.min(i,q)+1,Math.max(i,q));if(btw.every(x=>exOf(x,b))&&(!postCActive||!between.some(v=>v>Math.min(...u.L.concat(b.L,b.X||[]).map(LK))&&v<Math.max(...u.L.concat(b.L,b.X||[]).map(LK))))){b.X=(b.X||[]).concat(u.L);units.splice(i,1)}})}
const taIx=(k,primary=false)=>{const r_=row(k);if(!r_)return[0];const o=R(r_);
 // On the active failed-BG preview, the procedure's printed location must
 // agree with its real source. Without a finding keep the legacy text.
 const physical=primary&&rpoTrace.has(k)&&rpoHasFindings(rpoDrafts.get(k))&&rpoPrimaryTaIx(o);
 if(physical)return physical;
 let a=[0,1,2].filter(i=>o.occ&&o.oc[i]);if(!a.length&&o.th)a=[0,1,2].filter(i=>o.tv[i]!=null);if(!a.length&&o.ths)a=[0,1,2].filter(i=>o.ss[i]);if(!a.length)a=LES(o);return a.length?a:[0]};
// Use the very same actual physical implant/balloon route keys for the
// primary ACS scheduler and automatic rendering. A protected but untreated
// wire is not a covered artery. Include real attached implants, not a
// globally preferred native/graft alias or a nominal bifurcation branch.
const coveredACSKeys=u=>uniq((u.L||[]).concat(u.X||[]).flatMap(e=>[e.k,e.tr1?e.tb:e.xt?e.xb:null,e.bfSideRoute?.side]).filter(Boolean));
const accessGuides=new Map(),validExchanges=pciAccessPlan(kagSites).exchanges,EVs=[],EVL=[],TAM={},GPM={},BGM={},EVBY={},covU=k=>units.some(u=>coveredACSKeys(u).includes(k));
for(const {k,a,sr,t,order:m} of primaryACS){
 // BG has no independently movable ribbon card. If an actual implanted
 // route covers it, the body renders it there; if TA is selected, its
 // existing lead-in owns BG. An uncovered BG-only row otherwise needs a
 // genuine treatment/wire step, not a fictional TA or implant.
 if(t==="bg"){if(!covU(k)){const paths=flowPaths(k,-1,false);EVs.push({id:"bg-"+k,t,k,ix:taIx(k),prim:1,key:-1,bgSystem:paths.length===1?paths[0]:routeOf(k)})}continue}
 if(t==="ta"){const el=$(".tao",sr),x={id:"ta-"+k,t,k,ix:taIx(k,true),am:a.thr,prim:1,el,g:PG(k)};EVL.push(x);EVBY[x.id]=el;if(!isNaN(m)||!covU(k)){TAM[k]=1;x.key=!isNaN(m)?m:-1;EVs.push(x)}}
 else{const el=$(".gpo",sr),x={id:"gp-"+k,t,k,dr:a.dr,prim:1,el,gpPlan:gpPlans.get("gp-"+k)};EVL.push(x);EVBY[x.id]=el;if(!isNaN(m)||!covU(k)){GPM[k]=1;x.key=!isNaN(m)?m:-.5;EVs.push(x)}}
}
SEM.ev.forEach(z=>{const t_=z.t,el=z.el,d=z.d,m=z.m,x={id:"x"+z.seq,t:t_,k:z.k,ix:z.ix?z.ix.slice():null,am:z.am,mig:z.mig,dr:z.dr,el,key:!isNaN(m)?m:t_=="ac"?pciAccessEventKey(m,z.seq):1000+(+z.seq),d};if(!z.ok)return;{x.g=z.g;if(t_=="ra"&&isNaN(m)){const u=units.find(u_=>u_.L.some(e=>e.k==x.k||(e.tr1&&e.tb==x.k)||(e.xt&&e.xb==x.k)));if(u)x.key=u.key-.5}}if(t_==="gp")x.gpPlan=gpPlans.get(x.id);if(t_=="nr"){x.nk=z.nk;x.nm=z.nm;x.nr=z.nr;x.dr2=z.dr2.slice()}EVL.push(x);EVBY[x.id]=el;if(t_!=="ac"||x.g("adx")!=="r"||validExchanges.has(String(z.seq)))EVs.push(x)});
FX.push(()=>{window.EVL=RLZ(EVL);window.EVBY=RLZ(EVBY)});let TAN=0;const NRF={},observedNR=[];let NRANY=false;const DXB={};const RMN=["0","I","II","III"];
// TAM/GPM indicate primary events scheduled in the explicit event list.
// A single implicit artery-row event can be encountered by several render
// units after a chronology cut. Consume its type+artery identity only at
// the actual automatic emission, without changing scheduling or GP lead-in.
const implicitPrimaryApplied=new Set(),claimImplicitPrimary=(type,k)=>{
 const id=type+"-"+k;if(implicitPrimaryApplied.has(id))return false;
 implicitPrimaryApplied.add(id);return true;
};
const appliedGp=new Set(),observeFlow=(route,k,grade,type)=>observedNR.push({route,k,grade,type});
const observeGP=(id,p,s)=>{if(!gpActive(p)||appliedGp.has(id)||p.system!==s)return;
 appliedGp.add(id);observeFlow(s,p.target,p.grade,"gp")};
const observeAspiration=(s,k,g)=>{const grade=GpTimiGrade(g?.("tat"));if(grade!=null&&observedNR.some(x=>x.route===s&&x.k===k&&x.type==="gp"))observeFlow(s,k,grade,"ta")};
const REPN={},REP=(x,tx)=>{const key=x.t+"|"+(x.t=="ca"?"":x.k),n=REPN[key]=(REPN[key]||0)+1;if(n<2)return tx;if(x.t=="ra")return tx.replace(/^Выполнена ротационная/,"Повторно выполнена ротационная");if(x.t=="nr")return tx.replace(/^На ангиограмме отмечается/,"На ангиограмме повторно отмечается");if(x.t=="de")return tx.replace(/^На ангиограмме отмечаются/,"На ангиограмме повторно отмечаются");if(x.t=="pf")return tx.replace(/^На ангиограмме визуализируется перфорация/,"На ангиограмме визуализируется повторная перфорация");if(x.t=="ca")return tx.replace(/^На мониторе – фибрилляция/,"На мониторе – повторная фибрилляция").replace(/^Отмечается остановка/,"Повторно отмечается остановка");return tx};
const PLR=(n,a,b,c)=>{n=Math.abs(n)%100;const n1=n%10;return n>10&&n<20?c:n1>1&&n1<5?b:n1==1?a:c},EVTXT={};FX.push(()=>{window.EVTXT=EVTXT});
const pfTxt=x=>{const g=x.g,k=x.k,tm=g("pfi")=="t",ix=[+g("pfi")||0],E_={"1":"I","2":"II","3":"III","3cs":"III-CS"}[g("pfe")]||"II",F=v=>String(v).replace(".",","),mm=v=>/^\d{2}$/.test(v)?v[0]+","+v[1]:F(v);let r=`На ангиограмме визуализируется перфорация ${tm?`терминального отдела ${sh(k)} проводником`:`${sh(k)} ${spS(ix,k)}`} (тип ${E_} по Ellis).`;const P=[];if(g("t_inf")=="1"){const b=g("v_infb"),pp=g("v_infp"),tt=g("v_inft");P.push(`выполнена длительная инфляция ${b?bk()+" "+mm(b)+" мм":"баллонного катетера"} в зоне перфорации${pp?` давлением ${F(pp)} атм`:""}${tt?` в течение ${F(tt)} мин`:""}`)}if(g("t_prot")=="1"){const v=g("v_prot");P.push(`введен протамина сульфат${v?" "+F(v)+" мг":""}`)}if(P.length)r+=" "+P.join(", ").replace(/^./,c=>c.toUpperCase())+".";if(g("t_pap")=="1"){const z=g("v_papz"),pp=g("v_papp");r+=` Покрытый стент Papyrus${z?" "+zs(z)+" мм":""} имплантирован ${tm?"в дистальной трети":spS(ix,k)} ${sh(k)}${pp?` давлением ${F(pp)} атм`:""}.`}const M=[];if(g("t_emb")=="1"){const v=g("v_emb");M.push(`микроэмболами${v?" "+F(v)+" мкм":""}`)}if(g("t_coil")=="1"){const v=g("v_coil");M.push(`спиралями${v?" "+mm(v)+" мм":""}`)}if(M.length)r+=` Выполнена эмболизация ${tm?"терминального отдела":"зоны перфорации"} ${sh(k)} ${M.join(" и ")}.`;r+={keep:" На ангиограмме сохраняется экстравазация контрастного вещества.",less:" На ангиограмме отмечается уменьшение экстравазации контрастного вещества.",min:" На ангиограмме сохраняется минимальная экстравазация контрастного вещества."}[g("pfr")]||" На ангиограмме экстравазации контрастного вещества нет.";NRANY=true;x.keep=g("pfr")=="keep";return r};
const activateAccessGuide=(basin,guide,size,explicit)=>{
 accessGuides.set(entryOf(basin),{guide,size,explicit});
 started=1;catSys=basin;prevSys=basin;
 wired.clear();WV.clear();alternateWires.clear();pwK=null;
};
const acTxt=x=>{const g=x.g,explicit=anomalous||recordedActualAccess(x.d);
/* 4.18 (п. 28): замена интродьюсера. «Выполнена замена интродьюсера в правой лучевой артерии на 7F. Проводниковый катетер 7F EBU 4,0 установлен в устье ЛКА.»
   Заменили в основном доступе — дальше гайды пишутся новым размером. */
if(g("adx")=="r"){const ia=g("ara")!==""?+g("ara"):lastKagSite.site,ra=AC[ia]||AC[1],rf=g("arf")||"7",gf=g("adgf")||rf,ro=accessOstium(g("ado")),rc=g("adc")||(explicit?"":defaultGuide(ro));if(ia===lastKagSite.site)sz=gf;const st0=started;/* перед заменой — контрольная ангиография текущей системы (катетер извлекается) */if(st0&&catSys&&!ENDX.has(catSys)){endSys(catSys);ENDX.add(catSys)}activateAccessGuide(ro,rc,gf,explicit);return`${st0?"Далее выполнена":"Выполнена"} замена интродьюсера в ${ra[1].replace(" в области анатомической «табакерки»","")} на ${rf}F. Проводниковый катетер ${guideSize(gf,rc,explicit)} установлен ${procedurePlacement(ro)}.\u2063`}
const a=AC[+g("ada")]||AC[1],f=g("adf")||sz,o=accessOstium(g("ado")),ct=g("adc")||(explicit?"":defaultGuide(o)),bl=g("adm")=="b",an2=accessAnesthesia(a);
if(started&&!sameEntry(catSys,o)&&stSys.has(catSys)&&!ENDX.has(catSys)){
 endSys(catSys);
 ENDX.add(catSys);
}
activateAccessGuide(o,ct,f,explicit);const pun=`под местной анестезией ${an2} выполнена пункция ${a[1]}, установлен интродьюсер ${f}F, проводниковый катетер ${guideSize(f,ct,explicit)} установлен ${procedurePlacement(o)}`;if(g("adm")=="sp"&&lastKagSite.a[2]==="r")return`В связи с выраженным спазмом ${accessVessel(lastKagSite.a)}, для улучшения управления инструментами, выполнена пункция ${a[1]} под местной анестезией ${an2}, установлен интродьюсер ${f}F. Проводниковый катетер ${guideSize(f,ct,explicit)} установлен ${procedurePlacement(o)}.\u2063`;if(!bl)return`Для усиления поддержки инструментов выполнена пункция ${a[1]} под местной анестезией ${an2}, установлен интродьюсер ${f}F. Проводниковый катетер ${guideSize(f,ct,explicit)} установлен ${procedurePlacement(o)}.\u2063`;let r=`Для навигации в постокклюзионном русле, с целью выполнения билатерального контрастирования, ${pun}.`;{const tk=anomalous?anomalyCollateralTarget(o)?.dataset.k:$$("#arts .row").filter(q=>!q.hidden&&!q.classList.contains("hid")&&R(q).occ&&procedureSystem(q.dataset.k)!==o).map(q=>q.dataset.k)[0];if(g("adl")=="1"&&tk)r+=` Дистальное русло ${sh(tk)} заполняется по коллатералям из ${o=="L"?"ЛКА":o=="R"?"ПКА":procedureSystemName(o)}.`}return r};
const caTxt=x=>{
 const g=x.g;
 NRANY=true;
 const resuscitation=g("cam")=="vf"
  ?"На мониторе – фибрилляция желудочков, выполнена электрическая дефибрилляция, начаты реанимационные мероприятия (см. запись анестезиолога)"
  :"Отмечается остановка сердечной деятельности, начаты реанимационные мероприятия (см. запись анестезиолога)";
 const recovered=g("cas")=="1";
 if(g("calucas")!=="1")return resuscitation+(recovered?", синусовый ритм восстановлен.":".");
 return resuscitation+". Далее вмешательство продолжено на фоне работы аппарата для автоматического непрямого массажа сердца LUCAS."+(recovered?" Синусовый ритм восстановлен.":"");
};
const raTxt=x=>{const g=x.g,k=x.k,ix=(g("rai")||"1").split(",").filter(v=>v!=="").map(Number).sort(),n=parseInt(g("ran")),sp=g("ras").replace(/\D/g,""),pr=[];if(n>0)pr.push(`${n} ${PLR(n,"проход","прохода","проходов")}`);if(sp)pr.push(`${(+sp).toLocaleString("ru-RU").replace(/\u00a0/g," ")} об/мин`);return`Выполнена ротационная атерэктомия бором ${String(g("rab")||"1.5").replace(".",",")} мм${pr.length?" ("+pr.join(", ")+")":""} в ${(I_=>j(I_.map(i=>(k=="tr"?N2:N1)[i]))+SEGW(k,I_,"п"))(ix.length?ix:[1])} ${sh(k)}. Проводник RotaWire заменен на проводник 0,014\u0022.`};
const nrTxt=(x,s0)=>{const b=x.nk=="sf"?2:x.nk=="n1"?1:0,k=x.k;let r=x.nk=="sf"?`На ангиограмме отмечается замедление антеградного кровотока в бассейне ${sh(k)} (феномен slow-flow, кровоток TIMI II)${x.nm?" при отсутствии признаков диссекции, тромбоза и остаточного стеноза":""}.`:`На ангиограмме отмечается феномен no-reflow в бассейне ${sh(k)} (антеградный кровоток TIMI ${RMN[b]})${x.nm?" при отсутствии признаков механической обструкции (диссекции, тромбоза, остаточного стеноза)":""}.`;const f=x.nr=="3"?3:x.nr=="2"&&b<2?2:b;if(x.dr2.length)r+=` Интракоронарно ${PLF(x.dr2.length,"введен","введены")} ${j(x.dr2)}${f>b?` с восстановлением кровотока до TIMI ${RMN[f]}`:", без существенной динамики кровотока"}.`;else if(f>b)r+=` Кровоток восстановился до TIMI ${RMN[f]}.`;const sy=s0??gpFlowRoute(x);if(controlOrder)observeFlow(sy,k,f,"nr");if(!anomalous)NRF[sy]=Math.min(NRF[sy]==null?3:NRF[sy],f);NRANY=true;x.fin=f;return r};const deB=x=>{const k=x.k,w=x.g("dei");NRANY=true;return`На ангиограмме отмечаются признаки дистальной эмболизации ${w=="t"?"терминальных отделов "+sh(k):w=="s"?"ветви "+sh(k)+" диаметром менее 2 мм":"в бассейне "+sh(k)}`},deG=x=>{const gd=$(`#evts .evt[data-t=gp][data-nrof="${x.id}"]`);if(!gd)return"";const dr=($(".gpd",gd)||{}).value;return`начата внутривенная инфузия ${dr=="Интегрилина"?"эптифибатида (Интегрилин)":"эптифибатида"} по схеме (см. запись анестезиолога)`},deTxt=x=>{const g=deG(x);return deB(x)+(g?", в связи с чем "+g:"")+"."};const IVL=[];FX.push(()=>{window.IVL=RLZ(IVL)});
function PG(k){return c=>{const e=$(`.srow[data-k="${k}"] .p${c}`);return e?e.value.trim():""}};const taTxt=(x,de)=>{const rep=TAN>0;TAN++;const got=x.am?`, получено ${x.am} количество тромботических масс`:"";const tt=x.g?x.g("tat"):"",te=x.g?x.g("tae"):"",cp=[tt==="0"?"антеградный кровоток не получен (TIMI 0)":tt?`антеградный кровоток TIMI ${RMN[+tt]}`:"",te=="n"?"признаков дистальной эмболизации нет":te=="y"?"отмечаются признаки дистальной эмболизации":""].filter(Boolean),ctl=cp.length?` На ангиограмме ${cp.join(", ")}.`:"";if(de){const gq=deG(de);return REP(de,deB(de))+`, в связи с чем выполнена ${rep?"повторная ":""}мануальная тромбаспирация из ${spg(x.ix,x.k)} ${sh(x.k)}${got}${gq?", "+gq:""}.`+ctl}return (x.mig?`На ангиограмме визуализируется миграция тромботических масс в ${spaS(x.ix,x.k)} ${sh(x.k)}, в связи с чем выполнена ${rep?"повторная ":""}мануальная тромбаспирация${got}.`:`Выполнена ${rep?"повторная ":""}мануальная тромбаспирация из ${spg(x.ix,x.k)} ${sh(x.k)}${got}.`)+ctl},
gpWhy=k0=>{const th_=k=>{const r_=row(k);if(!r_)return null;const o=R(r_);if(o.occ&&o.ot=="a")return 5;if(o.th)return +o.tg||null;return null},ks=uniq([k0,...SRL().filter(x=>!x.classList.contains("hid")).map(x=>x.dataset.k)].filter(Boolean)),k=ks.find(q=>th_(q));if(!k)return"В связи с высоким риском тромботических осложнений начата";const g=th_(k);return`В связи с ангиографическими признаками ${g>=4?"массивного ":""}тромбоза ${k=="tr"?"ствола ЛКА":BNm(k)} (TTG ${g}) начата`},
gpTxt=(x,why)=>why?`${gpWhy(x.k)} внутривенная инфузия ${x.dr=="Интегрилина"?"эптифибатида (Интегрилин)":"эптифибатида"} по схеме (см. запись анестезиолога).`:`Начата внутривенная инфузия ${x.dr=="Интегрилина"?"эптифибатида (Интегрилин)":"эптифибатида"} по схеме (см. запись анестезиолога).`,
bgTxt=(xk,xa,system)=>{const xo=[0,1,2].filter(i=>{const o=R(row(xk));return o.occ&&o.oc[i]}),name=sh(xk),xl=`${name} ${spS(xo.length?xo:[0],xk)}`;
 // A negative observation has no subsequent lesion clause. When more
 // than one vessel is covered/recorded, explicitly name its actual artery.
 // Preserve the established single-vessel negative sentence verbatim.
 const qualify=uniq(Object.keys(ACS).concat(units.flatMap(coveredACSKeys))).length>1;
 if(xa.bg==="-")return `После бужирования ${qualify?name:"артерии"} баллонным катетером антеградный кровоток не получен.`;
 const prefix="После бужирования артерии баллонным катетером получен антеградный кровоток.";
 const thrombus="визуализируются признаки массивного тромбоза артерии (TTG 4).";
 const draft=rpoDrafts.get(xk);
 // RPO-1 records a native artery/ostium, not a graft source. Keep a draft
 // pending if the actual stage uses a different path, even for the same key.
 if(!rpoHasFindings(draft))return prefix+` На ангиограмме ${xl} ${xa.bg==="t"?thrombus:`стенозирован${AGR(xk,"","а")} до ${xa.bp||90}%.`}`;
 const plan=system===procedureSystem(xk)?rpoBgGroups(draft,xa.bg,xa.bp):null;
 // A meaningful draft must never restore the historical 90% or a stale
 // site. A conflicted/unverified draft provides no distal observations.
 // Use the *current* clinical location, not its retained old anchor.
 const site=rpoEffectiveSite(R(row(xk))),ix=site.mask.flatMap((v,i)=>v?[i]:[]);
 const loc=site.terminal?"в терминальном отделе":ix.length?spS(ix,xk):"";
 const observed=plan?rpoObservationText(xk,rpoBgNominative(xk,name),plan,xa.bg==="t"):"";
 if(plan?.contributes&&observed){
  rpoPreview.set(xk,plan.medinaIssue||(plan.partial?"partial":plan.morphology?"morphology":"stenosis"));
  // The actual emitter activates this plan after its source sentence
  // has been emitted, never while the observation itself is prepared.
  rpoBgPlans.set(xk,plan);
 }
 if(xa.bg==="t"){
  // Preserve the first clause and concise distal continuation; TTG4 is
  // never treated as a measured origin stenosis.
  const first=prefix+` На ангиограмме ${name}${loc?" "+loc:""} ${thrombus}`;
  return first+(observed?" "+observed:"");
 }
 if(plan)return prefix+(observed?" "+observed:"");
 const measured=rpoMeasuredOrigin(xa.bp);
 return prefix+(loc&&measured?` На ангиограмме ${rpoBgNominative(xk,name)} ${loc} стенозирован${AGR(xk,"","а")} до ${measured}%.`:"");
};
const DEAD={},DEPD={};{const C0=units.concat(FF.map(x=>({ffr:[x],key:x.key,sys:routeOf(x.k)}))).concat(EVs.map(x=>({ev:x,key:x.key,sys:x.t==="gp"?(gpActive(x.gpPlan)?x.gpPlan.system:null):x.t==="bg"?x.bgSystem:x.k?["nr","de","ta"].includes(x.t)?gpFlowRoute(x):routeOf(x.k):null}))).sort((a,b)=>a.key-b.key);
// An IV infusion with no confirmed angiographic grade cannot establish a
// coronary stage. Use its independent plan only if it matches an actual
// adjoining step; otherwise attach the treatment text to the preceding
// (or first following) physical stage. Never use an ACS/GP artery's legacy
// route, and never let another GP alone serve as physical stage evidence.
const physicalStep=u=>!u.ev?u.ffr?u.sys:sysOf(u):u.ev.t!=="gp"?u.sys:null;
for(let i=0;i<C0.length;i++){
 const u=C0[i];if(u.ev?.t!=="gp"||gpActive(u.ev.gpPlan))continue;
 const left=C0.slice(0,i).reverse().map(physicalStep).find(Boolean),right=C0.slice(i+1).map(physicalStep).find(Boolean),stage=u.ev.gpPlan?.stageSystem;
 u.sys=stage&&(stage===left||stage===right)?stage:left||right||s0;
}
for(let i=0;i<C0.length;i++){const u=C0[i];if(!u.ev||u.ev.t!="de")continue;let j_=i+1;while(j_<C0.length&&C0[j_].ev&&C0[j_].ev.t=="gp"&&C0[j_].ev.d&&C0[j_].ev.d.dataset.nrof==u.ev.id)j_++;const n=C0[j_];if(n&&n.ev&&n.ev.t=="ta"&&!n.ev.prim&&n.ev.k==u.ev.k&&(!controlOrder||n.sys===u.sys)){DEAD[n.ev.id]=u.ev;DEPD[u.ev.id]=n.ev}}{const dA=Object.fromEntries(Object.entries(DEAD).map(([a,b])=>[a,b.id])),dP=Object.fromEntries(Object.entries(DEPD).map(([a,b])=>[a,b.id]));FX.push(()=>{window.DEADJ=dA;window.DEPDJ=dP})}C0.forEach((u,i)=>{if(u.ev&&!u.sys){const p=C0.slice(0,i).reverse().find(z=>z.sys||(!z.ev&&!z.ffr)),n=C0.slice(i+1).find(z=>z.sys||(!z.ev&&!z.ffr));const q=p||n;u.sys=q?(q.ev||q.ffr?q.sys:sysOf(q)):"L"}});EVs.length=0;C0.filter(u=>u.ev).forEach(u=>EVs.push(u))}
const SYc=u=>u.ffr||u.ev||u.pd?u.sys:sysOf(u);let C2=[];const EXPD=(()=>{const G={};E.filter(e=>!isNaN(e.po)&&!e.bap&&pbOf(e).b).forEach(e=>{const u=units.find(z=>z.L.includes(e)),k=e.po+"|"+(u?sysOf(u):routeOf(e.k));(G[k]=G[k]||[]).push(e)});return Object.values(G).map(L=>{const u=units.find(z=>z.L.includes(L[0]));return{pd:L,key:L[0].po,sys:u?sysOf(u):routeOf(L[0].k)}})})();EXPD.forEach(g=>{const u=units.find(z=>z.bi<0&&!z.bap&&z.L.includes(g.pd[0]));if(!u||u.L.length<2)return;const mn=Math.min(...u.L.map(LK));if(g.key>mn&&u.L.some(e=>LK(e)>g.key)){(u.inj=u.inj||[]).push(g);g.inj=1}});{const C=units.concat(FF.map(x=>({ffr:[x],key:x.key,sys:routeOf(x.k)}))).concat(EVs).concat(EXPD.filter(g=>!g.inj)).sort((a,b)=>a.key-b.key),so=uniq(C.map(SYc));if(!controlOrder)C.sort((a,b)=>so.indexOf(SYc(a))-so.indexOf(SYc(b))||a.key-b.key);C.forEach(u=>{const p=C2[C2.length-1];if(u.ffr&&p&&p.ffr&&p.sys==u.sys)p.ffr=p.ffr.concat(u.ffr);else C2.push(u)});
if(C2.length&&(C2[0].ffr||(C2[0].ev&&C2[0].ev.k))){const s0_=C2[0].sys;if(!c1.dataset.t)c1v=defaultGuide(s0_);cat1=c1v;s1_=C2.map(SYc).find(x=>!sameEntry(x,s0_))||(s0_=="L"?"R":"L");if(!c2.dataset.t)c2v=defaultGuide(s1_)}}{const ms=(anomalous?uniq(C2.filter(u=>u.ffr||u.L?.length||u.ev?.k&&["ra","ta","bg"].includes(u.ev.t)).map(u=>entryOf(SYc(u))).filter(Boolean)):uniq(C2.map(SYc))).length>1,lb=$("#c2lb");if(lb){const c2o=on("c2on");FX.push(()=>{RL(lb).hidden=!ms;$("#cat2").hidden=!ms||!c2o})}}
const firstPciStep=C2.find(u=>u.ffr||u.L?.length||u.ev?.k&&["ra","ta","bg"].includes(u.ev.t));
const initialPciBasin=firstPciStep?SYc(firstPciStep):s0;
if(extraKag||chronologic){
 if(!c1.dataset.t)c1v=defaultGuide(initialPciBasin);
 cat1=c1v;
 s1_=(anomalous?C2.filter(u=>u.ffr||u.L?.length||u.ev?.k&&["ra","ta","bg"].includes(u.ev.t)):C2).map(SYc).find(sys=>!sameEntry(sys,initialPciBasin)&&(!anomalous||!!entryOf(sys)))||(initialPciBasin==="L"?"R":"L");
 if(!c2.dataset.t)c2v=defaultGuide(s1_);
}
const guideAt=basin=>{
 const known=accessGuides.get(entryOf(basin));
 if(known)return guideSize(known.size,known.guide,known.explicit);
 const guide=(accessGuides.size||chronologic)&&sameEntry(basin,initialPciBasin)?cat1:on("c2on")&&sameEntry(basin,s1_)?c2v:defaultGuide(basin);
 return guideSize(sz,guide);
};

const t=[],TSR=[],TKR=[],TAR=[];let CURS=null,OWNSCOPE=null,OWNOVERRIDE=null,OWNPHASE=null;
const ownedDevices=(phase,entries)=>phase+":"+JSON.stringify(entries.map(implantIdentity).sort());
const ownPush=(key,text)=>{const prev=OWNOVERRIDE;OWNOVERRIDE=key;try{return t.push(text)}finally{OWNOVERRIDE=prev}};
{const _p=t.push.bind(t);t.push=(...a)=>{a.forEach(x=>{_p(x);TSR.push(CURS);TKR.push(null);TAR.push({key:OWNOVERRIDE||OWNSCOPE&&OWNSCOPE+":"+String(CURS).replace(/^b\d+$/,"bif")+":"+(OWNPHASE||"body"),raw:x})});return t.length}}let prevSys="",catSys="",started=0,stSys=new Set(),pwK=null,nAll=0,wired=new Set(),WV=new Set(),EMB={};let PPD=null,GP0=0;const CTLX=s=>{const p=[DXB[s]?"":"диссекции",EMB[s]=="y"?"":"дистальной эмболизации"].filter(Boolean);return p.length?`, признаков ${p.join(", ")} нет.`:"."};const RW_=k=>started&&WV.has(k),WS=k=>{wired.add(k);WV.add(k)};
// Record the actual stages emitted by the existing renderer. No additional
// ribbon steps, wire, TA, BG, or text-based chronology are manufactured.
// A slot follows its annotation object through list shifts (e.g. early GP).
const rpoProjection=new Map();
// preTarget's structured site keys can contain typed/recursive groups.
 // A chronic phase may additionally report its own actual narrative sites.
function rpoSiteMap(encoded){
 const result=new Map(),visit=x=>{
  if(typeof x==="string"){if(x.startsWith("["))visit(JSON.parse(x));return}
  if(!Array.isArray(x))return;
  if(x.length===2&&typeof x[0]==="string"&&Array.isArray(x[1])&&x[1].every(Number.isInteger)){
   const set=result.get(x[0])||new Set();x[1].forEach(i=>set.add(i));result.set(x[0],set);return;
  }
  x.forEach(visit);
 };visit(encoded);return result;
}
// sl0 preserves a historical [0] fallback in the ordinary text.
// That fallback is not a recorded balloon site (nor is a defaulted
// transition end). Only the explicit applied card coordinates can
// establish a clinical RPO observation boundary.
const rpoExplicitDilationLocation=x=>!!x&&(x.es?.some(Boolean)||x.egb?.some(Boolean))&&
 (!x.transition||!!x.target&&["0","1","2"].includes(String(x.end)));
function rpoPreparationDonorMatches(e,app){
 const now=bfFailureLocation(e.el);
 if(!rpoExplicitDilationLocation(now))return false;
 if(app.bap)return true;
 const f=pbOf(e);
 if(f===e&&!f.bfFailure)return true;
 // Legacy broken-stent preparation can be carried to a replacement on
 // the same row even when their sites do not intersect. That legacy text
 // alone is not evidence that the earlier application reached the new site.
 const failure=f.bfFailure,group=app.group;
 const former=failure?.location??(!failure?bfFailureLocation(f.el):null);
 if(!rpoExplicitDilationLocation(former))return false;
 if(failure){
  if(!group||failure.historical||String(failure.group)!==String(group.el.dataset.seq)||
   failure.bm!==group.bm||failure.bs!==group.bs||failure.tech!==group.tech||
   e.el.dataset.bfPickRole&&e.el.dataset.bfPickRole!==failure.role)return false;
 }else if(group||former.transition||now.transition)return false; // no saved group/transition provenance for an ordinary failed donor
 const signature=x=>JSON.stringify([x.source,x.es,x.egb,!!x.ost,!!x.ean,!!x.transition,
  x.transition?x.target:null,x.transition?x.end:null,x.transition?x.confirmed:null]);
 return signature(former)===signature(now);
}
// A treatment view is attached to actual explicit card coordinates, not
// a copied donor, neighbor, display ordinal or legacy [0] fallback.
// The entry-level map allows recursive preTarget calls to keep exactly
// their own physical coverage and immutable observation-time snapshot.
function rpoTreatmentContext(entries,system,app=null){
 const result=new Map();
 if(!rpoContext?.enabled||!rpoObserved.size||!system||system.startsWith("G"))return result;
 for(const e of entries){
  if(e.k.startsWith("g_")||e.recan||e.fail||e.kiss||app?.group?.el.hasAttribute("data-bf-create-draft"))continue;
  if(!rpoExplicitDilationLocation(bfFailureLocation(e.el))||app&&!rpoPreparationDonorMatches(e,app))continue;
  const by=new Map();
  for(const [k,selected] of Object.entries(cvr(e))){
   const view=rpoObserved.get(k);
   if(!view||k.startsWith("g_")||system!==procedureSystem(k))continue;
   // An explicit actual ostial route to D also physically traverses C,
   // even when only D is selected as its endpoint. This is treatment-only:
   // the accepted source identity and original cvr()/LES stay unchanged.
   const sites=new Map(),ix=e.ost&&k===e.k?[0,1,2].filter(i=>i<=Math.max(...selected)):selected;
   for(const i of ix)if(view[i])sites.set(i,view[i]);
   if(sites.size)by.set(k,sites);
  }
  if(by.size)result.set(e,by);
 }
 return result;
}
function rpoNarrativeSites(entries,context){
 const result=new Map();
 for(const e of entries)for(const [k,sites] of context?.get(e)||[]){
  const by=result.get(k)||new Map();
  for(const [i,v] of sites)by.set(i,v);
  result.set(k,by);
 }
 return result;
}
function rpoCombineTreatmentContexts(apps){
 const result=new Map();
 for(const a of apps)for(const [e,sites] of a.treatment||[])result.set(e,sites);
 return result;
}
function rpoEntryFacts(e,k,system,prep){
 const app=prep?{group:B[inB(e)]||null,bap:!!e.bap}:null;
 return rpoTreatmentContext([e],system,app).get(e)?.get(k);
}
function rpoDilationAt(system,cell,app){
 if(!cell||!system||system.startsWith("G")||!PRESSURES.normDia(app.step.d))return;
 if(app.group?.el.hasAttribute("data-bf-create-draft"))return;
 const entries=app.entries.filter(e=>!e.recan&&!e.kiss&&!e.fail&&(!e.bap||!!app.bap));
 if(!entries.length||!entries.every(e=>rpoPreparationDonorMatches(e,app)))return;
 const physical=entries.map(e=>[String(e.sq),Object.entries(cvr(e)).map(([k,ix])=>[k,e.ost&&k===e.k?uniq([0,...ix]).sort():ix]).sort(),!!e.ost,String(app.bap?e.sq:pbOf(e).sq)]).sort();
 for(const [k,trace] of rpoTrace){
  // A later negative BG cannot establish an earlier dilation boundary.
  // This is per actual artery and per emitted packet; TA/micro source
  // chronology intentionally retains the separately accepted RPO-3 rules.
  if(rpoDrafts.get(k)?.source.kind!=="dilation"||trace.dilationClosed||!trace.wire||!trace.bg||system!==procedureSystem(k))continue;
  const mask=rpoDrafts.get(k).anchor.occluded,covered=uniq(physical.flatMap(([,sites])=>sites.find(([key])=>key===k)?.[1]||[])).sort();
  const actual=app.bap?covered:app.sites?.find(([key])=>key===k)?.[1]||[],ix=covered.filter(i=>actual.includes(i));
  if(!ix.some(i=>mask[i]))continue; // actual native site, not another branch/basin
  const ref=JSON.stringify(["dilation",app.key,k,physical,ix]);
  if(trace.dilation.some(e=>e.ref===ref))continue;
  trace.dilation.push({ref,cell,app,rank:trace.dilation.length+1,site:BNm(k)+" · "+sp(ix,k)});
  rpoActivateFailed(k,system,"dilation","",ref);
 }
}
function rpoDilationLabel(e){
 const app=e.app,group=app.group,implant=app.entries.find(x=>!x.fail&&!x.bap);
 const owner=app.bap?(app.entries[0].cut?"режущий":"обычный")+" БК":
  group?"бифуркация "+bfShort(group.el):implant&&Number.isInteger(implant.on)?
   (pbOf(implant)!==implant?"перед неудачной попыткой · ":"")+"стент № "+(implant.on+1):"стент";
 return (app.bap?"БАП":app.slot+"-й БК")+" · "+owner+" · "+e.site+" · "+app.step.d+" мм"+(app.step.p?" · "+app.step.p+" атм":"")+" · № "+e.rank;
}
function rpoCloseDilation(e){
 if(!rpoDilationActive())return;
 for(const k of Object.keys(cvr(e)))if(rpoTrace.has(k))rpoTrace.get(k).dilationClosed=true;
}
function rpoAt(k,system,phase,event){
 const trace=rpoTrace.get(k);
 if(!trace||trace.closed||!system||system!==procedureSystem(k)||system.startsWith("G"))return;
 const cell=TAR.at(-1);if(!cell)return;
 if(phase==="wire"){if(!trace.wire){trace.wire={cell};rpoActivateFailed(k,system,"micro","wire")}return}
 if(phase==="bg"){if(!trace.bg){trace.bg={cell};rpoActivateFailed(k,system,"micro","bg")}return}
 if(!trace.wire)return;
 const epoch=event.prim?EVBY["ta-"+k]?.dataset.rpoTaUid:null;
 // Choosing a source before entering findings must already bind its real
 // site, not the text's legacy location from the empty preview.
 const physical=event.prim?rpoPrimaryTaIx(R(row(k))):null;
 const source=physical?{...event,ix:physical}:event,ref=rpoTaRef(source,epoch);
 if(!ref||trace.ta.some(a=>a.ref===ref))return;
 const rawGrade=event.g?.("tat")||"",gradeField=event.prim?$(".ptat",EVBY["ta-"+k]?.closest(".srow")):$(".tat",event.d);
 const stale=!!rawGrade&&gradeField?.dataset.rpoStale===rawGrade;
 const grade=stale?"":rawGrade,ctl=!!(rawGrade||["n","y"].includes(event.g?.("tae")));
 trace.ta.push({ref,grade,stale:event.prim&&stale,ctl,cell,rank:trace.ta.length+1,site:BNm(k)+" · "+sp(source.ix,k)});
 rpoActivateFailed(k,system,"ta","",ref);
 rpoActivateFailed(k,system,"micro","ta",ref);
}
function rpoApply(){
 if(anomalyRouteIssue)return;
 const dilationObservations=new Map(),dilationProof=new Map();
 const patch=(cell,next)=>{const i=TAR.indexOf(cell);if(i<0)return false;const current=t[i];t[i]=next;
  if(cell.raw===current)cell.raw=next;
  const projection=rpoProjection.get(cell);if(projection)projection.record[projection.i]=next;
  return true;
 };
 for(const [k,trace] of rpoTrace){
  const d=rpoDrafts.get(k),source=d.source.kind,p=rpoSourcePlan(d,trace);
  // Only view data is handed to the UI; render slots belong to this pass.
  const brief=e=>e?{ref:e.ref,grade:e.grade,rank:e.rank,site:e.site,...(e.app?{label:rpoDilationLabel(e)}:{})}:null;
  rpoSources.set(k,{...p,slot:!!p.slot,choices:p.choices.map(brief),picked:brief(p.picked)});
  const i=p.slot?TAR.indexOf(p.slot.cell):-1;
  const plan=i>=0&&t[i]?rpoSourceGroups(d,source):null,pin=rpoTreatmentView(plan)?rpoPin(d,p):null;
  if(rpoContext?.probe&&pin)rpoContext.pins.set(k,pin);
  if(rpoContext?.enabled){
   const prior=rpoContext.pins.get(k)||null;
   if(prior!==pin||pin&&!rpoContext.activated.has(k))rpoContext.invalid=true;
  }
  if(!p.slot||!plan?.contributes||i<0||!t[i])continue;
  const name=rpoBgNominative(k,""),sameAngiogram=source==="ta"&&p.slot.ctl;
  const observed=rpoObservationText(k,sameAngiogram?cap(name):name,plan,sameAngiogram?"ta":false);
  if(!observed)continue;
  if(source==="dilation"&&rpoPrePackets.has(p.slot.cell)){
   const obs=dilationObservations.get(p.slot.cell)||new Map(),app=p.slot.app;
   obs.set(app,[...(obs.get(app)||[]),observed]);dilationObservations.set(p.slot.cell,obs);
   const claims=dilationProof.get(app)||[];claims.push({k,cell:p.slot.cell,source,position:d.source.position,ref:p.picked?.ref??null,plan});dilationProof.set(app,claims);
  }else if(patch(p.slot.cell,t[i]+" "+(source==="micro"?rpoMicrocatheterText+" ":"")+observed))
   rpoRecord(k,p.slot.cell,source,d.source.position,p.picked?.ref??null,plan);
  rpoPreview.set(k,plan.medinaIssue||(plan.partial?"partial":plan.morphology?"morphology":"stenosis"));
 }
 if(rpoContext?.blocked)for(const k of rpoPreview.keys())rpoPreview.set(k,"partial");
 // Both the observation split and subsequent clinical targets are
 // rendered from the same structured packets. Even when the source was
 // BG/TA/micro or a separate BAP, subsequent packets retain their own
 // observation-time contexts; there is no string replacement of lesions.
 for(const [cell,packets] of rpoPrePackets){
  const obs=dilationObservations.get(cell)||new Map();
  if(obs.size||packets.some(phase=>phase.some(chunk=>chunk.items.some(item=>item.apps.some(app=>app.treatment?.size))))){
   const emitted=new Set();
   if(patch(cell,rpoPreText(packets,obs,emitted)))for(const app of emitted)for(const x of dilationProof.get(app)||[])
    rpoRecord(x.k,x.cell,x.source,x.position,x.ref,x.plan);
  }
 }
}
const done=[],usedRecanRetries=new Set(),postBFailureAt=new Set(),postCRealControl=new Set(),postCClosures=[],postCOutputs=[],postCWireAt=new Map(),PSL=STENT_OVERLAP.position;
const overlapSites=(a,b)=>STENT_OVERLAP.common(overlapShape(a),overlapShape(b),true);
function ovFor(e,strict){
 if(!e.ovc)return null;
 // Chronology chooses a previously implanted partner among physical contacts.
 const candidates=done.filter(p=>overlapSites(e,p).length);
 if(e.ivp){
  const P=e.ivp,isMain=e===P.M;
  return candidates.findLast(p=>p.ivp!==P&&((p.k===P.bs&&(()=>{
   const q=PSL(p),mn=Math.min(...q),mx=Math.max(...q);
   return isMain?mn<=P.Pp&&Math.abs(mx-P.Pp)<=1:mn>P.Pp&&Math.abs(mn-P.Pd)<=1;
  })())||(isMain&&p.k===P.bm)))||null;
 }
 const priorInverse=done.findLast(p=>p.ivp)?.ivp;
 if(priorInverse){
  const P=priorInverse;
  const preferred=e.k===P.bm?P.M:e.k===P.bs?(Math.min(...PSL(e))<=P.Pp?P.M:P.S):null;
  if(preferred&&candidates.includes(preferred))return preferred;
 }
 const target=tgt(e),same=candidates.filter(p=>tgt(p)===target&&overlapSites(e,p).includes(target));
 return (same.length||strict?same:candidates).at(-1)||null;
}
const OI=["первым","вторым","третьим","четвертым","пятым","шестым","седьмым","восьмым","девятым","десятым","одиннадцатым","двенадцатым"],ovTxt=p=>p===done[done.length-1]?"с предыдущим стентом":OI[p.on]?(p.on==1?"со ":"с ")+OI[p.on]+" стентом":"с ранее имплантированным стентом";
// Failure history has no implant identity of its own. Explicit repeat belongs to that attempt.
const brokenFailureText=(b,oc)=>{const first=!AS.has("СЛП");if(first)AS.add("СЛП");const w=b.ean?`в область ${gtype(b.k.slice(2))=="МКШ"?"":"дистального "}анастомоза ${sh(b.k)}`:`в ${oc?"зону окклюзии":"область стеноза"} ${b.ost?"устья и ":""}${spg(b.ix,b.k)} ${sh(b.k)}`;return`${first?"Стент с лекарственным покрытием (СЛП)":"СЛП"} ${b.n} ${b.z?zs(b.z):"___"} мм провести ${w} не удалось. При визуальном осмотре отмечается деформация ячеек стента, в связи с чем его повторное использование невозможно.`};
const repeatFailure=(b,cell)=>{const d=PRESSURES.normDia(b.repeatD||""),p=PRESSURES.normalize(b.repeatP||"");if(!b.bfFailure||!d||!p)return"";
 const info=b.bfFailure,side=info.role==="side"&&b.k!==info.bs,k=side?info.bs:b.k,ix=side?[0]:b.ix,ost=side||b.ost;
 const o=R(row(k)),oc=o&&o.occ&&(o.ocs||o.ocx||o.oost||ix.some(i=>o.oc[i]));
 const native=`${oc?"зоны окклюзии ":"стеноза "}${ost?(ix.length===1&&ix[0]===0?"устья ":"устья и "+spg(ix,k)+" "):spg(ix,k)+" "}${sh(k)}`;
 return `${bk()} ${d} мм выполнена повторная ${cell?"дилатация "+cell:"предилатация "+native} давлением ${p} атм.`;
};
const previouslyImplantedCell=b=>{const f=b.bfFailure,g=f&&!f.historical&&B.find(x=>x.el.dataset.seq===f.group&&x.bm===f.bm&&x.bs===f.bs&&x.tech===f.tech&&x.prv);if(!g||f.role!=="side"||!["T","tt","cul"].includes(f.tech))return"";const inv=TRM(f.bm)&&TB(f.bm)===f.bs;return `ячейки стента ${TRM(f.bm)?sh(TB(f.bm))+"-"+sh(TRK(f.bm)):sh(f.bm)} ${inv?"в направлении дистального отдела "+sh(f.bs):"в устье "+sh(f.bs)}`};
const failedAttempt=(b,cell)=>{const o=R(row(b.k)),oc=o&&o.occ&&(o.ocs||o.ocx||o.oost||b.ix.some(i=>o.oc[i]));return [brokenFailureText(b,oc),repeatFailure(b,cell)].filter(Boolean).join(" ")};
const brkT=e=>{if(!e.brk||!e.brk.length||e.brkD)return"";e.brkD=1;const o=R(row(e.k)),oc=!e.k.startsWith("g_")&&o.occ&&(o.ocs||o.ocx||o.oost||e.ix.some(i=>o.oc[i]));
const r=e.brk.slice().sort((a,b)=>a.sq-b.sq).map(b=>b.bfFailure?failedAttempt(b,e.repeatCell):brokenFailureText(b,oc));
if(!e.brk.some(b=>b.bfFailure)&&e.b&&(e.pB==null||d1(e.b)!=d1(e.pB)))r.push(`${bk()} ${d1(e.b)} мм ${e.pB!=null?"повторно ":""}выполнена предилатация ${oc?"зоны окклюзии ":BZ(e.k)?"":"стеноза "}${spg(e.ix,e.k)} ${sh(e.k)}${e.q?" давлением "+e.q+" атм.":"."}`);if(r.length)postBFailureAt.add(t.length);return r.join(" ")};
const stP=()=>{const first=!AS.has("СЛП");if(first)AS.add("СЛП");const o=E.length>1?ORD[nAll]:"";nAll++;return o?o+(first?" стент с лекарственным покрытием (СЛП)":" СЛП"):(first?"Стент с лекарственным покрытием (СЛП)":"СЛП")};
const dxR=e=>{const c=e&&e.el&&dxOf(e.el);if(!c)return null;const g=q=>$(q,c),n=q=>num(g(q).value);return{o:g(".dxo").value=="o",t:g(".dxn").checked?g(".dxt").value:"",iv:g(".dxiv").checked,oc:g(".dxoc").checked,d:g(".dxd").value,a:n(".dxa"),l:n(".dxl"),p:n(".dxp"),w:n(".dxw")}},dxF=x=>String(x).replace(".",","),lcF=x=>x.charAt(0).toLowerCase()+x.slice(1);
const dxPh=d=>{let r=`признаки ${d.o?"окклюзирующей":"неокклюзирующей"} диссекции${d.t?" (тип "+d.t+" по NHLBI)":""}`;if(d.iv||d.oc){const m=[d.iv?"ВСУЗИ":"",d.oc?"ОКТ":""].filter(Boolean).join(" и "),dp={i:"интимальная диссекция",m:"диссекция с вовлечением медии",a:"адвентициальная диссекция",h:"интрамуральная гематома"}[d.d]||"диссекция",pr=[];if(!isNaN(d.a))pr.push(`дугой ${d.a}°`);if(!isNaN(d.l))pr.push(`протяженностью ${dxF(d.l)} мм`);if(!isNaN(d.p))pr.push(`площадь просвета ${dxF(d.p)} мм²`);if(d.oc&&!isNaN(d.w))pr.push(`ширина лоскута ${d.w} мкм`);
let sg=null;if(d.oc&&(!isNaN(d.a)||!isNaN(d.l)||!isNaN(d.w)))sg=(d.a>=60&&d.l>=3)||(d.d!="i"&&d.w>=200);if(d.iv&&(!isNaN(d.p)||!isNaN(d.a))&&sg!==true)sg=(d.p<4)||(d.a>=60);r+=`; по данным ${m} – ${dp}${pr.length?", "+pr.join(", "):""}${sg==null?"":sg?" (значимая)":" (незначимая)"}`}return r};
const resolvedOverlap=(e,tail)=>{const pv0_=ovFor(e,!!tail&&!e.bfSideRoute),pv0=pv0_&&(()=>{try{const b=bfOfE(e.el);if(!b||b!==bfOfE(pv0_.el)||!$(".ebf",e.el).checked||!$(".ebf",pv0_.el).checked)return false;const bm_=$(".bm",b).value;return["rT","rtt"].includes($(".bt",b).value)&&TRM(bm_)&&TB(bm_)==$(".bs2",b).value}catch(_){ERR(_);return false}})()?null:pv0_,pv=pv0&&(pv0.bap||pv0.on==null)?null:pv0;return pv};
// Local physical endpoints for dissection narration. Do not change cvr(), ovFor(), BIFREC() or stage order.
const dxPos=e=>e.bfSideRoute?.tech==="T"?[0,e.bfSideRoute.end]:e.ost?[0,...PSL(e)]:PSL(e);
const dxBands=e=>{
 const m={},put=(k,points)=>{if(!k||!points?.length||!points.every(Number.isFinite))return;m[k]=[Math.min(...points),Math.max(...points)]};
 if(e.ean||e.sqx)return m; // An anastomosis/sequential graft does not share the thirds coordinate system.
 if(e.ivp){const P=e.ivp;if(e===P.M){put(P.bs,[P.Pp]);put(P.bm,tix(e))}else if(e===P.S)put(P.bs,[P.Pd]);return m}
 put(e.k,dxPos(e));
 if(e.tr1)put(e.tb,[0,e.tt]);else if(e.xt)put(e.xb,[0,e.xtt]);
 return m;
};
const dxEnds=p=>{
 const m=dxBands(p),out=[],add=(k,edge,pos)=>{if(m[k]&&Number.isFinite(pos))out.push({k,edge,pos,range:m[k]})};
 if(p.ivp){const P=p.ivp;if(p===P.M){add(P.bs,"prox",P.Pp);add(P.bm,"dist",m[P.bm]?.[1])}else if(p===P.S)add(P.bs,"dist",P.Pd);return out}
 const bi=inB(p),Bf=bi>=0?B[bi]:null;
 // In culotte the unrecorded shared proximal path is not a proven physical edge.
 const inferredCulotte=Bf?.tech==="cul"&&isSide(p,Bf)&&!p.tr1&&!p.xt&&!p.bfSideRoute;
 if(!inferredCulotte)add(p.k,"prox",m[p.k]?.[0]);
 const end=p.tr1?p.tb:p.xt?p.xb:p.k;add(end,"dist",m[end]?.[1]);return out;
};
const dxOrd=["первого","второго","третьего","четвертого","пятого","шестого","седьмого","восьмого","девятого","десятого","одиннадцатого","двенадцатого"];
const dxNm=k=>k.startsWith("g_")?gtype(k.slice(2))+" → "+BNm(k.slice(2)):k==="tr"?"ствол ЛКА":BNm(k);
const dxEdgeName=edge=>edge==="dist"?"дистального":"проксимального";
const dxContext=(e,sb,tail)=>{
 const overlap=resolvedOverlap(e,tail),bands=dxBands(e),keys=Object.keys(bands),c=dxOf(e.el),stored=c?.dataset.dxLocation||"auto";
 const physical=done.filter(p=>!p.bap&&!p.fail&&!p.recan&&Number.isInteger(p.on)&&p.on>=0&&p.on<nAll);
 const candidates=[];
 for(const p of physical)for(const edge of dxEnds(p)){
  const current=bands[edge.k];if(!current)continue;
  const [lo,hi]=current,[pl,ph]=edge.range;
  const gap=Math.max(lo-edge.pos,edge.pos-hi,0);
  if(gap>1||(edge.edge==="dist"?hi<edge.pos:lo>edge.pos))continue;
  const extendsOne=edge.edge==="dist"?hi>edge.pos&&lo>=pl:lo<edge.pos&&hi<=ph;
  const number=p.on+1,branch=dxNm(edge.k),label=(edge.edge==="dist"?"Дистальный":"Проксимальный")+" край №"+number+" · "+branch;
  candidates.push({p,...edge,gap,extendsOne,number,branch,label,value:"edge:"+p.sq+":"+edge.edge+":"+edge.k});
 }
 const options=candidates.map(({value,label})=>({value,label}));
 // Manual location is a clinician's declaration, not a reconstruction from the implantation segment.
 keys.forEach(k=>options.push({value:"ostium:"+k,label:"Устье · "+dxNm(k)}));
 options.push({value:"segment",label:"Отдельный участок · "+(keys.length?keys.map(dxNm).join(" / "):dxNm(e.k))});
 const plausible=candidates.filter(x=>x.extendsOne&&(x.gap<=.5||e.ovc&&overlap===x.p));
 // If two physical implants can explain the same site, a chronological tie-break is not evidence.
 const distinct=new Set(candidates.map(x=>x.p));
 const auto=keys.length===1&&plausible.length===1&&distinct.size===1&&(!overlap||overlap===plausible[0].p)?plausible[0]:null;
 // An ostial toggle is explicit; a side role alone is not proof of ostial dissection.
 const ostium=e.ost&&keys.length===1?keys[0]:null;
 const autoPlace=auto?{kind:"edge",edge:auto}:ostium?{kind:"ostium",k:ostium,legacy:true}:null;
 const invalid=stored!=="auto"&&stored!=="none"&&!options.some(x=>x.value===stored);
 const chosen=invalid?"none":stored,manual=candidates.find(x=>x.value===chosen);
 const place=chosen==="auto"?autoPlace:manual?{kind:"edge",edge:manual}:chosen.startsWith("ostium:")?{kind:"ostium",k:chosen.slice(7)}:chosen==="segment"?{kind:"segment"}:null;
 // Only an explicit compatible edge choice may supersede an existing ambiguous overlap partner.
 // An absent/rejected overlap remains absent; the ordinary overlap resolver is otherwise unchanged.
 const finalOverlap=manual&&e.ovc&&overlap&&overlapSites(e,manual.p).length?manual.p:overlap;
 const autoLabel=auto?auto.label+" (авто)":ostium?"Устье · "+dxNm(ostium)+" (авто)":chosen==="none"?"Авто: не уточнено":"Не уточнять";
 const ui=[{value:"auto",label:autoLabel},...options];if(autoPlace||chosen==="none")ui.push({value:"none",label:"Не уточнять"});
 return {prev:place?.kind==="edge"?place.edge.p:null,number:place?.kind==="edge"?place.edge.number:null,branch:place?.kind==="edge"?place.edge.k:place?.k||null,edge:place?.kind==="edge"?place.edge.edge:null,mode:place?.kind||"none",place,overlap:finalOverlap,ui,chosen,invalid};
};
const dxLead=(e,sb,tail)=>{
 const d=dxR(e);if(!d)return "";
 const ctx=dxContext(e,sb,tail);e.dxContext=ctx;if(plannedDissections)plannedDissections.set(dxOf(e.el),ctx);
 const c=RL(dxOf(e.el)),ui={options:ctx.ui,chosen:ctx.chosen,invalid:ctx.invalid};
 FX.push(()=>window.DXLOCUI?.(c,ui));
 const p=ctx.place;let where="";
 if(p?.kind==="edge"){const x=p.edge,ord=dxOrd[x.p.on];where=" у "+dxEdgeName(x.edge)+" края "+(ord?ord+" стента":"стента №"+x.number)+" ("+x.branch+")"}
 else if(p?.kind==="ostium")where=p.legacy?(sb?.loc?" "+sb.loc:sb?" в устье "+sb:" "+loc(e)):" в устье "+sh(p.k);
 else if(p?.kind==="segment")where=" "+loc(e);
 return "На ангиограмме"+where+" визуализируются "+dxPh(d)+", в связи с чем ";
};
const stT=(e,tail)=>{const BP=brkT(e);return BP?BP+" "+stT0(e,tail):stT0(e,tail)},stT0=(e,tail)=>{rpoCloseDilation(e);e._ti=t.length;const pv=e.dxContext?e.dxContext.overlap:resolvedOverlap(e,tail),ot=pv?ovTxt(pv):"";e.ovl=!!pv;e.ovp=pv;if(pv)overlapApplied.set(STENT_OVERLAP.id(e),STENT_OVERLAP.id(pv));e.on=nAll;plannedNumbers?.set(String(e.sq),nAll+1);{const n_=nAll;FX.push(()=>{RL(e.el).dataset.on=n_})}done.push(e);const L_=tail||(()=>{const l=loc(e);const nb=l.startsWith("на границе ");if(e.k.startsWith("g_")||e.tr1||e.ost||!(l.startsWith("в ")||nb))return l;const o=R(row(e.k));const previouslyKnown=o.stn&&(o.rs||(o.occ&&(o.ocs||o.ocx))||(o.th&&o.ths))&&e.ix.some(i=>o.ss[i]||(!o.ss.some(Boolean)&&i==0));
const observedOld=!e.xt&&rpoEntryFacts(e,e.k,catSys,false),observedRest=observedOld&&e.ix.some(i=>observedOld.get(i)?.kind==="rs");
// A continuous newly recorded target does not prove a continuous prior
// implant. A singular qualifier requires the entire actual ordinary
// target within one explicitly assessed prior implant, not two adjacent
// separate stents of equal grade. Leave native no-RPO wording intact.
const oldImplant=observedRest&&observedOld.get(e.ix[0])?.oldImplant,inObserved=oldImplant&&e.ix.every(i=>observedOld.get(i)?.kind==="rs"&&observedOld.get(i)?.oldImplant===oldImplant);
// An already established single continuous old implant does not require
// measuring every third twice. It can supply its own explicitly recorded
// extent, but never combine with a distinct newly discovered implant.
const knownWhole=observedRest&&o.stn&&!oldStentPlural(o)&&e.ix.every(i=>o.ss[i]&&
 (observedOld.get(i)?.kind!=="rs"||observedOld.get(i).oldImplant==="known:one"));
return (observedRest?inObserved||knownWhole:previouslyKnown)?"в ранее установленный стент "+(nb?l:l.slice(2)):l})();const gz_=e.el&&e.el.querySelector&&e.el.querySelector(".gzc .gzm");return`${stP()} ${e.n} ${e.z?zs(e.z):"___"} мм ${gz_?"позиционирован с помощью гайд-экстензора "+gz_.value+" и ":""}имплантирован ${L_}${pv?" с образованием зоны перекрытия "+ot+(dxR(e)?" и полным покрытием зоны диссекции":""):dxR(e)?(tail&&/ с /.test(L_)?" и":"")+" с полным покрытием зоны диссекции":""}${atm(e.p)}`};
const kkA=e=>e.tr1?e.tb:e.xt?e.xb:e.k,mArt=()=>{let b0=0;for(let i=t.length-1;i>=0;i--){if(/^(Далее, |Через ранее установленный)/.test(String(t[i]||""))){b0=i;break}}return new Set(done.filter(e=>e._ti!=null&&e._ti>=b0).map(kkA)).size>1},inA=e=>{const k=kkA(e);return mArt()&&!k.startsWith("g_")?" в "+(k=="tr"?"стволе "+tgn("L"):sh(k)):""};
/* постдилатация: стенты объединяются по баллону (NC + диаметр), давление — общий диапазон;
   несколько баллонов — одной фразой; разница диаметров ≥ 0,5 мм — с третями */
const prR=L=>{const n=[];L.forEach(e=>(String(e.dp||"").replace(/,/g,".").match(/\d+(?:\.\d+)?/g)||[]).forEach(x=>n.push(+x)));if(!n.length)return L[L.length-1].dp;const lo=Math.min(...n),hi=Math.max(...n),f=x=>String(x).replace(".",",");return lo==hi?f(lo):f(lo)+"-"+f(hi)};
const thW=L=>{const by=[];L.forEach(e=>{let a=by.find(x=>x.k==e.k);if(!a){a={k:e.k,e,ix:[]};by.push(a)}(e.ix||[]).forEach(i=>{if(!a.ix.includes(i))a.ix.push(i)})});return by.map(a=>a.k.startsWith("g_")||!a.ix.length?loc(a.e):a.k=="tr"?`в ${j(a.ix.map(i=>N2[i]))} ${PLF(a.ix.length,"сегменте","сегментах")} ${sh(a.k)}${a.e.tr1&&a.e.tb?` и ${N1[a.e.tt]||N1[0]} трети ${sh(a.e.tb)}`:""}`:`в ${j(a.ix.map(i=>N1[i]))} трети ${sh(a.k)}`).join(" и ")};
const post2=(L,b0)=>{const e=L[0];if(L.length!=1||e.ovl||!e.db||!e.db2||!b0)return"";const pf=x=>parseFloat(String(d1(x)).replace(",",".")),m=b0.match(/^(.*?)( NC)? ([\d,]+) мм выполнена оптимизация (.*?) давлением (\S+) атм\.$/);if(!m)return"";const a={nc:e.nc,d:e.db,p:prR([{dp:e.dp}])},b={nc:e.nc2,d:e.db2,p:prR([{dp:e.dp2||e.dp}])},Z=[a,b].sort((x,y)=>pf(x.d)-pf(y.d));if(Z[0].nc==Z[1].nc&&Z[0].p==Z[1].p)return`${m[1]}${Z[0].nc?" NC":""} ${d1(Z[0].d)} и ${d1(Z[1].d)} мм выполнена оптимизация ${m[4]} давлением ${Z[0].p} атм.`;return`${m[1]}${Z[0].nc?" NC":""} ${d1(Z[0].d)} мм (давлением ${Z[0].p} атм) и БК${Z[1].nc?" NC":""} ${d1(Z[1].d)} мм (давлением ${Z[1].p} атм) выполнена оптимизация ${m[4]}.`};
const postAll=L=>{const uses=[];for(const e of L)for(const second of [false,true]){const d=second?e.db2:e.db;if(!d)continue;const n=second?e.nc2:e.nc,p=prR([{dp:second?(e.dp2||e.dp):e.dp}]);uses.push({e,d:d1(d),n:!!n,p,region:thW([e])})}if(!uses.length)return"";
 const num=u=>parseFloat(String(u.d).replace(",",".")),ds=uses.map(num),wide=Math.max(...ds)-Math.min(...ds)>=0.499,ma=mArt()&&new Set(uses.map(u=>kkA(u.e))).size>1;
 const groups=[];for(const u of uses){const w=wide?u.region:ma?"в стенте "+sh(kkA(u.e)):"";let g=groups.find(g=>g.n===u.n&&g.p===u.p&&g.w===w);if(!g){g={n:u.n,p:u.p,w,ds:[]};groups.push(g)}if(!g.ds.includes(u.d))g.ds.push(u.d)}groups.forEach(g=>g.ds.sort((a,b)=>parseFloat(a.replace(",","."))-parseFloat(b.replace(",","."))));
 const sameP=groups.every(g=>g.p===groups[0].p),sameN=groups.every(g=>g.n===groups[0].n);
 if(groups.length===1&&!groups[0].w)return`${bk()}${groups[0].n?" NC":""} ${j(groups[0].ds)} мм выполнена оптимизация ${L.length>1||L.some(e=>e.ovl)?"установленных стентов":"установленного стента"} давлением ${groups[0].p} атм.`;
 if(sameP&&sameN&&groups.every(g=>!g.w))return`${bk()}${groups[0].n?" NC":""} ${j(groups.flatMap(g=>g.ds))} мм выполнена оптимизация установленных стентов давлением ${groups[0].p} атм.`;
 const items=groups.map(g=>{const ctx=[g.w,sameP?"":"давлением "+g.p+" атм"].filter(Boolean).join(", ");return`${bk()}${g.n?" NC":""} ${j(g.ds)} мм${ctx?" ("+ctx+")":""}`});return`${j(items)} выполнена оптимизация ${L.length>1||L.some(e=>e.ovl)?"установленных стентов":"установленного стента"}${sameP?" давлением "+groups[0].p+" атм":""}.`;
};
const post=(L,mg)=>{if(L.some(e=>e.db2)&&(L.length>1||L.some(e=>e.ovl)||!L.some(e=>e.db))&&L.every(e=>inB(e)<0))return postAll(L);const W=L.filter(e=>e.db),kq=e=>(e.nc?1:0)+"|"+d1(e.db),G=[];W.forEach(e=>{let g=G.find(x=>x.k==kq(e));if(!g){g={k:kq(e),f:e,L:[]};G.push(g)}g.L.push(e)});if(!G.length)return"";
if(G.length<2){const f=G[0].f;const mgL=()=>{const ks=uniq(W.flatMap(e=>e.tr1?[e.k,e.tb]:e.xt?[e.k,e.xb]:[e.k])).filter(k=>!k.startsWith("g_")).sort((a,b)=>A.findIndex(z=>z.k==a)-A.findIndex(z=>z.k==b));return ks.length>1?" в "+j(ks.map(k=>k=="tr"?"стволе "+tgn("L"):sh(k))):inA(W[W.length-1])};return`${bk()}${f.nc?" NC":""} ${d1(f.db)} мм выполнена оптимизация ${L.length>1||L.some(e=>e.ovl)?"установленных стентов":"установленного стента"}${(()=>{let b0=0;for(let i=t.length-1;i>=0;i--){if(/^(Далее, |Через ранее установленный)/.test(String(t[i]||""))){b0=i;break}}const blk=done.filter(e=>e._ti!=null&&e._ti>=b0);return blk.length&&blk.every(e=>W.includes(e))})()?"":mg||mArt()?mgL():inA(W[W.length-1])} давлением ${prR(W)} атм.`}
const pf=x=>parseFloat(String(x).replace(",",".")),ds=G.map(g=>pf(g.f.db)),thr=Math.max(...ds)-Math.min(...ds)>=0.499,ma=mArt()&&new Set(W.map(kkA)).size>1;
G.forEach(g=>{g.p=prR(g.L);const ks=[...new Set(g.L.map(kkA))].filter(k=>!k.startsWith("g_"));g.w=thr?thW(g.L):ma&&ks.length?(PLF(g.L.length,"в стенте ","в стентах "))+j(ks.map(k=>sh(k))):""});
const oneP=G.every(g=>g.p==G[0].p),oneN=G.every(g=>!!g.f.nc==!!G[0].f.nc);
if(oneP&&oneN&&!G.some(g=>g.w))return`${bk()}${G[0].f.nc?" NC":""} ${j(G.map(g=>d1(g.f.db)))} мм выполнена оптимизация установленных стентов давлением ${G[0].p} атм.`;
return G.map(g=>{const q=[g.w,oneP?"":"давлением "+g.p+" атм"].filter(Boolean).join(", ");return`${bk()}${g.f.nc?" NC":""} ${d1(g.f.db)} мм${q?" ("+q+")":""}`}).reduce((r,x,i,A)=>r+(i?(i==A.length-1?" и ":", "):"")+x,"")+` выполнена оптимизация установленных стентов${oneP?" давлением "+G[0].p+" атм":""}.`};
const postE=post;
// 16B/16C: the saved card is the only source of active post-BK tuples.
 // Keep legacy output untouched outside this case-local post scope.
const hasPostB=L=>L.some(e=>e.bifPost&&(e.bifPost.first?.[0]?.trim()||e.bifPost.second?.[0]?.trim()));
const postBOrder=e=>LK(e);
const postBRoute=e=>{
 const b=bifPostGroup(e.el),bi=inB(e);
 // Culotte's second actual implant crosses the fork even when its card
 // is represented by the ostial side arterial row. Its diameter alone
 // cannot select which physical leg was optimized.
 if(b&&bi>=0&&$(".bt",b).value==="cul"&&isSide(e,B[bi]))return "";
 return bifPostRoute(e.el,b);
};
function postBImplantValid(e){
 if(!done.includes(e)||e.fail||e.bap||e.recan||!wizardStentSize(e.z)||quickPendingMember(e.el))return false;
 const b=bifPostGroup(e.el),k=e.el.closest(".srow").dataset.k;
 if(e.bf&&!b||!arteryAvailable(k)||unresolvedRcaTransition(e.el))return false;
 if(b){
  if(!anatomyForkCompatible(b.dataset.src,$(".bm",b).value,$(".bs2",b).value))return false;
  const role=e.el.dataset.bfPickRole,roles=["main","side"].filter(r=>bfPickInfo(b,r,e.el).exact);
  if(role?!roles.includes(role):roles.length!==1)return false;
  const sideShape=bfSideGeometry(b,e.el,role||roles[0]);
  if(sideShape&&!bfSideClin(b,e.el))return false;
 }
 // Empty same-artery key is safe only for a valid explicit crossover.
 // It is not a license to render a stale, unconfirmed membership.
 if(!bifPostRoute(e.el,b)){
  const main=k==="tr",transition=$(main?".tr1":".etx",e.el)?.checked,target=$(main?".trs":".exb",e.el)?.value;
  if(!transition||!target||!arteryAvailable(target)||!anatomyTransitionCompatible(k,target))return false;
 }
 return true;
}
function postBUses(e){
 if(!postBImplantValid(e))return [];
 const route=postBRoute(e);
 // A valid crossover is intentionally neutral, never assigned to one
 // of its two legs. Different ambiguous implants have distinct keys.
 const key=route||"implant:"+e.sq,artery=route?JSON.parse(route)[0]:null;
 const rows=e.bifPost?[e.bifPost.first,e.bifPost.second]:[[e.db,e.dp,e.nc],[e.db2,e.dp2,e.nc2]];
 return rows.flatMap((r,i)=>{const d=r&&PRESSURES.normDia(String(r[0]??"")),p=r&&PRESSURES.normalize(String(r[1]??""));return d?[{e,key,artery,d,n:!!r[2],p,row:i,proof:e.bifPost&&(!String(r[1]??"").trim()||p)?JSON.stringify([String(e.sq),i,r]):null}]:[]});
}
function postBBoundary(a,b){
 const lo=Math.min(postBOrder(a),postBOrder(b)),hi=Math.max(postBOrder(a),postBOrder(b));
 // The presence of a control on a card is not its clinical position.
 // Card FC is rendered after the whole unit, just like deferred IVUS.
 // Only an explicitly INTERVENING planned operation is a virtual cut;
 // endpoint ties are decided by actually rendered placement below.
 const placedIV=IM?[...ivPlacements.values()].map(v=>E.find(e=>e.sq===v.sq)).filter(Boolean).map(e=>Number.isFinite(e.po)?e.po:postBOrder(e)):[];
 const keys=[...FF.map(x=>x.key),...EVs.map(x=>x.key),...EXPD.map(x=>x.key),...placedIV];
 if(keys.some(k=>Number.isFinite(k)&&k>lo&&k<hi))return true;
 // _ti is the index just BEFORE the implant's rendered line. A later
 // implant's dissection lead or failed attempt prefix at _ti is between
 // the two implants, but the earlier implant's prefix is before both.
 const from=Math.min(a._ti,b._ti),to=Math.max(a._ti,b._ti);
 for(let i=from+1;i<=to;i++)if(postBFailureAt.has(i)||postCRealControl.has(i)||t[i]&&(["iv","f","pd","dx","bap","nr","de","ta","ac","ra","pf","ca","gp"].includes(TSR[i])||/^На контрольной ангиограмме|^Позиционирование и раскрытие/.test(t[i])))return true;
 return EA.some(e=>e!==a&&e!==b&&e.bap&&postBOrder(e)>lo&&postBOrder(e)<hi);
}
// Clinical cuts apply to the entire connected component. A middle
// implant whose explicit order coincides with an event must not bridge
// two other implants strictly separated by that event.
const postBCompatible=(A,B)=>{
 // Two independent saved bifurcation techniques are separate interventions,
 // even if their physical main-artery stents touch. Ordinary external
 // stents can still join the one actual group. Never infer a new shared
 // double-bifurcation membership from contact.
 if(postCActive&&new Set(A.concat(B).map(inB).filter(x=>x>=0)).size>1)return false;
 return A.every(a=>B.every(b=>a===b||!postBBoundary(a,b)));
};
function postBEdge(a,b,internal){
 if(postBBoundary(a,b))return false;
 if(internal&&inB(a)>=0&&inB(a)===inB(b)){
  const sa=overlapShape(a),sb=overlapShape(b);
  return !!sa&&!!sb&&sa.entry===sb.entry;
 }
 // Actual selected overlap, not eligibility, u.X attachment or matching
 // balloon sizes. True ambiguous crossings cannot assert shared site.
 const ra=postBRoute(a),rb=postBRoute(b);
 return !!ra&&ra===rb&&(a.ovl&&a.ovp===b||b.ovl&&b.ovp===a)&&overlapSites(a,b).includes(JSON.parse(ra)[0]);
}
function postBComponents(entries){
 const L=[...new Set(entries)].filter(postBImplantValid).sort((a,b)=>a.on-b.on);
 const groups=[];
 for(const e of L){
  const merged=[e];
  for(const g of groups.slice().reverse())if(g.some(p=>postBEdge(e,p,true))&&postBCompatible(merged,g)){merged.push(...g);groups.splice(groups.indexOf(g),1)}
  groups.push(merged);
 }
 return groups.sort((a,b)=>Math.min(...a.map(e=>e.on))-Math.min(...b.map(e=>e.on)));
}
function postBPressure(values){
 const ps=values.filter(Boolean).flatMap(p=>p.split("-").map(v=>Number(v.replace(",","."))));
 if(!ps.length)return "";const lo=Math.min(...ps),hi=Math.max(...ps),s=x=>String(x).replace(".",",");return lo===hi?s(lo):s(lo)+"-"+s(hi);
}
function postBPlace(g,localize){
 if(!localize)return "";
 if(!g.artery)return "в стенте № "+(g.uses[0].e.on+1);
 const k=g.artery,L=[...new Set(g.uses.map(u=>u.e))];
 if(k.startsWith("g_")||L.some(e=>e.ean||e.sqx))return L.length===1||L.every(e=>e.sqx&&e.sqx===L[0].sqx)||L.every(e=>e.ean)?loc(L[0]):"в стентах "+sh(k);
 const ix=uniq(L.flatMap(e=>e.ix||[]));
 return ix.length===1?spS(ix,k)+" "+sh(k):k==="tr"?"в стволе "+tgn("L"):"в "+sh(k);
}
function postBText(entries,expanded=false,forcePlace=false){
 const uses=entries.slice().sort((a,b)=>a.on-b.on).flatMap(postBUses);if(!uses.length)return "";
 const groups=[];for(const u of uses){let g=groups.find(g=>g.key===u.key&&g.d===u.d&&g.n===u.n);if(!g){g={key:u.key,artery:u.artery,d:u.d,n:u.n,uses:[]};groups.push(g)}g.uses.push(u)}
 groups.forEach(g=>g.p=postBPressure(g.uses.map(u=>u.p)));
 const localize=forcePlace||new Set(uses.map(u=>u.key)).size>1||new Set(uses.map(u=>u.e.sq)).size>1;
 const sameP=groups.every(g=>g.p===groups[0].p),commonP=sameP?groups[0].p:"";
 const label=()=>{if(expanded){expanded=false;return "Баллонным катетером (БК)"}return bk()};
 const parts=groups.map(g=>{const place=postBPlace(g,localize),pressure=!sameP&&g.p?"давлением "+g.p+" атм":"",ctx=[place,pressure].filter(Boolean).join(", ");return label()+(g.n?" NC":"")+" "+g.d+" мм"+(ctx?" ("+ctx+")":"")});
 const n=new Set(uses.map(u=>u.e.sq)).size;
 return j(parts)+" выполнена оптимизация "+(n===1?"установленного стента":"установленных стентов")+(commonP?" давлением "+commonP+" атм":"")+".";
}
// Collect actual physical components using the accepted 16B edges/cuts.
 // Final scheduling uses emitted line identities, not reconstructed strings
 // or card-number guesses; physical implant/technique/event rendering stays intact.
let postBRuns=[];
function emitPostB(entries,u,ui,unitStart){
 PPD=null;
 const components=postBComponents(entries).map(L=>({entries:L,previous:[]})),prior=postBRuns.filter(r=>r.ui===ui-1&&r.sys===sysOf(u));
 // A previously treated implant can be a common physical bridge to two
 // incoming components. Compute connected components, not a greedy
 // first-match merge which would consume the prior slot only once.
 for(const r of prior){
  const linked=[],merged=[...r.entries];
  for(const g of components)if(r.entries.some(a=>g.entries.some(b=>postBEdge(a,b,false)))&&postBCompatible(merged,g.entries)){linked.push(g);merged.push(...g.entries)}
  if(!linked.length)continue;
  for(const g of linked)components.splice(components.indexOf(g),1);
  components.push({entries:[...new Set(merged)],previous:[...new Set([r,...linked.flatMap(g=>g.previous)])]});
 }
 components.sort((a,b)=>Math.min(...a.entries.map(e=>e.on))-Math.min(...b.entries.map(e=>e.on)));
 const current=[];
 for(const {entries:merged,previous:linked} of components){
  const expanded=linked.some(r=>r.i!=null&&t[r.i]?.includes("Баллонным катетером (БК)"));
  for(const r of linked){r.removed=true;if(r.i!=null)t[r.i]="";if(r.record&&r.record[r.ri]===r.text)r.record[r.ri]=""}
  const text=postBText(merged,expanded,entries.length>1||merged.length>1);
  const treated=merged.filter(e=>postBUses(e).length),i=text?t.length:null;
  if(text)ownPush(ownedDevices("post",treated),text);
  const record=wireBasins.length===2&&!wireOverride?wireText[wireBasin(sysOf(u))]:null;
  const r={entries:merged,ui,sys:sysOf(u),i,text,record,ri:record&&i!=null?record.length+i-unitStart:-1};
  current.push(r);postCOutputs.push(r);
 }
 postBRuns=current;
}

// Only generated post and FINAL technique closure lines are movable.
 // All other actual lines retain their order, including intermediate kissing,
 // predilation, implantation, FR/IV studies, events and controls.
 function schedulePostC(){
  if(!postCActive)return;
  const runs=postCOutputs.filter(r=>!r.removed),slots=new Map(),moves=new Set(),applied=new Set();let unresolved=false;
  const after=(at,i,kind,seq)=>{if(!Number.isInteger(at)||at<0||!Number.isInteger(i)||!t[i])return false;
   if(!slots.has(at))slots.set(at,[]);slots.get(at).push({i,kind,seq});moves.add(i);return true};
  const implantAt=e=>e._postAt;
  for(const r of runs){
   r.last=Math.max(...r.entries.map(implantAt));
   if(r.i==null||!after(r.last,r.i,0,r.ui))continue;
   for(const e of r.entries)for(const use of postBUses(e))if(use.proof)applied.add(use.proof);
  }
  for(const c of postCClosures){
   const linked=runs.filter(r=>r.entries.some(e=>c.members.includes(e))),affected=linked.some(r=>r.i!=null)||c.extra.some(e=>runs.some(r=>r.i!=null&&r.entries.includes(e)));
   if(!affected)continue;
   const last=Math.max(c.floor,...c.members.map(implantAt),...linked.map(r=>r.last));
   // A real intermediate measurement is never moved as a terminal K.
   // FRP is one atomic measurement + dependent K sentence.
   if(!Number.isFinite(last)){if(c.lines.length)unresolved=true;continue}
   c.lines.forEach(i=>{if(!after(last,i,1,c.ui))unresolved=true});
  }
  if(!moves.size)return;
  const order=[];for(let i=0;i<t.length;i++){if(!moves.has(i))order.push(i);if(slots.has(i))order.push(...slots.get(i).sort((a,b)=>a.kind-b.kind||a.seq-b.seq||a.i-b.i).map(x=>x.i))}
  // Reordering a generated phrase can change only the first BK expansion.
  // Preserve its single definition, all numerical tokens and ownership offsets.
  const definition=/[Бб]аллонным катетером \(БК\)/,mention=/(?:^|\s|\()БК(?=\s)/;
  const first=t.findIndex(x=>typeof x==="string"&&definition.test(x));
  if(first>=0){
   const earliest=order.find(i=>t[i]&&(definition.test(t[i])||mention.test(t[i])));
   if(earliest!=null&&earliest!==first&&!definition.test(t[earliest])){
    const rename=(i,re,replacement)=>{
     const prior=t[i],m=re.exec(prior);if(!m)return;
     const next=typeof replacement==="function"?replacement(m):replacement;
     const delta=next.length-m[0].length;t[i]=prior.slice(0,m.index)+next+prior.slice(m.index+m[0].length);
     if(TAR[i]?.raw===prior)TAR[i].raw=t[i];
     if(TKR[i])for(const token of TKR[i])if(token.at>=m.index+m[0].length)token.at+=delta;
    };
    rename(first,definition,"БК");
    rename(earliest,/(^|\s|\()БК(?=\s)/,m=>m[1]+(m.index||m[1]?"баллонным катетером (БК)":"Баллонным катетером (БК)"));
   }
  }
  const lines=order.map(i=>[t[i],TSR[i],TKR[i],TAR[i],postCWireAt.get(i)]);
  // Rebuild only the captured per-basin projection in the same clinical order.
  if(postCWireAt.size){wireText.L.length=0;wireText.R.length=0;for(const [line,,, ,basin] of lines)if(basin)wireText[basin].push(line)}
  lines.forEach(([line,src,tokens,owner],i)=>{t[i]=line;TSR[i]=src;TKR[i]=tokens;TAR[i]=owner});
  if(!unresolved){exportProof.postApplied=[...applied];
   exportProof.postPending=exportProof.postPending.filter(key=>!applied.has(key));}
 }
 const ivc=(ks,n)=>{if(!IM)return"";const S_=PLF(n,"стента","стентов"),dt=ks.map(k=>[k,IVEXP(k)]).filter(x=>!isNaN(x[1].msa)||x[1].dia),one=x=>[isNaN(x.msa)?"":`MSA ${IVN(x.msa)} мм²${isNaN(x.ex)?"":", экспансия "+(ks.length>1?"":"стента ")+Math.round(x.ex)+"%"}`,x.dia?"диаметр "+x.dia+" мм":""].filter(Boolean).join(", "),bad=dt.some(x=>x[1].ok===false);ks.forEach(k=>{const q_=nAll*10+5+(++FQ)*.01,o_={k,ph:"post",el:null};IVL.push(o_);FX.push(()=>{const d=IVD(k,1);$(".iv_soq",d).value=q_;o_.el=$(".iv_soq",d)})});const det=dt.length?` (${dt.length==1&&ks.length==1?one(dt[0][1]):dt.map(x=>(x[0]=="tr"?"ствол ЛКА":BNm(x[0]))+": "+one(x[1])).join("; ")})`:"";return`С целью оценки результатов стентирования ${imV.toLowerCase()} ${imS()} ${j(ks.map(k=>sh(k)))}, визуализируется ${bad?"":"достаточное "}раскрытие${det} и полная апозиция ${S_}.`};
const ivPre=k=>{const v=IVG(k);if(!v.d)return"";const F=x=>IVN(x),P=[];const pr=!isNaN(v.rpd)||!isNaN(v.rpa),ds=!isNaN(v.rdd)||!isNaN(v.rda);if(pr)P.push(!isNaN(v.rpd)?`референсный диаметр проксимального сегмента ${F(v.rpd)} мм${!isNaN(v.rpa)?` (площадь просвета ${F(v.rpa)} мм²)`:""}`:`референсная площадь просвета проксимального сегмента ${F(v.rpa)} мм²`);if(ds)P.push(pr&&isNaN(v.rpd)&&isNaN(v.rdd)&&!isNaN(v.rda)?`дистального – ${F(v.rda)} мм²`:pr&&!isNaN(v.rpd)&&!isNaN(v.rdd)?`дистального – ${F(v.rdd)} мм${!isNaN(v.rda)?` (${F(v.rda)} мм²)`:""}`:!isNaN(v.rdd)?`референсный диаметр дистального сегмента ${F(v.rdd)} мм${!isNaN(v.rda)?` (площадь просвета ${F(v.rda)} мм²)`:""}`:`референсная площадь просвета дистального сегмента ${F(v.rda)} мм²`);if(!isNaN(v.mla))P.push(`минимальная площадь просвета ${F(v.mla)} мм²`);if(!isNaN(v.ca))P.push(`дуга кальциноза ${Math.round(v.ca)}°`);const L=IVPL[on("oct")?"oc":"iv"],pl=L.find(x=>x[0]==v.pl);if(pl)P.push(pl[2]);const xs=IVX.filter(x=>v.x.includes(x[0])&&(x[0]!="ero"||on("oct")));if(xs.length)P.push("признаки "+j(xs.map(x=>x[2])));return P.join(", ")};
const nativeLmDefault=()=>R(row("pm")).occ?"ov":"pm";
const lmDefault=()=>{
 const preferred=nativeLmDefault();
 if(!anomalous)return preferred;
 const targets=lmWireTargets();
 return targets.includes(preferred)?preferred:targets[0]||"";
};
const needOf=u=>{if(u.L[0]?.recan)return [];if(u.bi>=0){const Bf=B[u.bi];return[TRM(Bf.bm)?TRK(Bf.bm):Bf.bm,Bf.bs]}if(u.bap&&u.L[0].kiss)return u.L[0].kiss.paths.map(p=>p[1]);return uniq(u.L.map(e=>e.k=="tr"?(e.tr1?e.tb:lmDefault()||"tr"):e.xt?e.xb:e.k)).filter(k=>!u.L.some(e=>e.xt&&e.k==k&&e.xb!=k))},
ivKeys=u=>u.bi>=0?(TRM(B[u.bi].bm)?[TB(B[u.bi].bm),TRK(B[u.bi].bm)]:[B[u.bi].bm]).concat(B[u.bi].bs):u.L.flatMap(e=>e.tr1?[e.k,e.tb]:e.xt?[e.k,e.xb]:[e.k]),
preIVKeys=u=>{const keys=ivKeys(u);if(u.bi<0)return keys;const bf=B[u.bi],side=bf.bs;if(bf.tech!=="prov"||bf.prv||TB(bf.bm)==="tr")return keys;const o=R(row(side));if(!o||o.occ||o.th||o.rs||o.v.some(v=>v!=null&&Number(v)>0))return keys;const independent=units.some(other=>other!==u&&!other.bap&&other.bi!==u.bi&&ivKeys(other).includes(side));return independent?keys:keys.filter(k=>k!==side)},
preDone={},trunkSys={},PDs=new Set(EXPD.flatMap(g=>g.pd)),ancOf=w=>{if(anomalous&&!w.startsWith("g_"))return anomalyGraph.arteries[w]?.path||[w];const o=[w];let x=w;while(PAR[x]){x=PAR[x];o.push(x)}const a=ag(w);if(a&&!w.startsWith("g_")){if(!separate&&a.sys=="L"&&w!="tr")o.push("tr");if(a.sys=="R"&&w!="pka")o.push("pka")}return o},reach=k=>[...wired].some(w=>ancOf(w).includes(k)),aOrd=a=>a.slice().sort((x,y)=>{const f=k=>{const i=A.findIndex(q=>q.k==(k.startsWith("g_")?k.slice(2):k));return(k.startsWith("g_")?100:0)+i};return f(x)-f(y)});
// This staged preview cannot describe a procedure whose access/transition
// topology is still unknown. Existing records stay editable and export stays blocked.
if(anomalous){
 const through=(from,to)=>from===to||anatomyTransitionCompatible(from,to);
 const unresolved=C2.find(u=>(u.L?.length||u.ffr?.length||u.ev?.k&&["ra","ta","bg"].includes(u.ev.t))&&!entryOf(SYc(u)));
 const mismatch=units.some(u=>{
  if(u.bi>=0){
   const b=B[u.bi],from=b.el.dataset.src;
   if(!anatomyForkCompatible(from,b.bm,b.bs))return true;
  }
  return u.L.some(e=>!e.k.startsWith("g_")&&(
   e.tr1&&!through(e.k,e.tb)||e.xt&&e.xb&&!through(e.k,e.xb)||e.kiss?.paths.some(([parent,child])=>!through(parent,child))||
   e.bfSideRoute&&!through(e.k,e.bfSideRoute.side)||e.k==="tr"&&!e.tr1&&!lmDefault()
  ));
 });
 const rotor=SEM.ev.some(x=>x.t==="ra"&&x.k==="tr"&&(!lmDefault()||x.g("rwb")&&!lmWireTargets().includes(x.g("rwb"))));
 const access=SEM.ev.some(x=>x.t==="ac"&&unresolvedAccessOstium(x.d));
 // Do not assume passage across an upstream RCA occlusion when a new
 // dependent coronary branch is treated. This layout does not record the
 // access route through an occlusion separately from the implant.
 const inputs=anomalyOcclusionInputs();
 const risk=k=>{
  // A graft that makes a diagnostic row visible is not PCI through that
  // graft. Only an explicit graft procedure bypasses the native route check.
  if(!k||k.startsWith("g_"))return "";
  const r=anomalyOcclusionRelation(anomalyGraph,k,inputs);
  if(r.blocked.length&&RVG(k)){
   return r.blocked.includes("tr")?"Уточните путь к артерии вмешательства относительно окклюзии ствола ЛКА.":ANATOMY_OCCLUSION_NOTICE;
  }
  const path=anomalyGraph.arteries[k]?.path;
  if(path?.[0]!=="pka"||anomalyGraph.arteries[path[1]]?.origin!=="coronary")return "";
  return r.blocked.includes("pka")||r.uncertain.includes("pka")?ANATOMY_OCCLUSION_NOTICE:"";
 };
 const riskPci=C2.flatMap(u=>[...(u.L?.length?ivKeys(u):[]),...(u.ffr||[]).map(f=>f.k),
  ...(["ra","ta","bg","de","pf","nr"].includes(u.ev?.t)?[u.ev.k]:[])]).map(risk).find(Boolean);
 // Continue building editable ribbon/card metadata, but never expose
 // the unsupported procedural text or the event text tooltips.
 if(diagnosticOnly)anomalyRouteIssue=KAG_RARE_PCI_NOTICE;
 else if(unresolved)anomalyRouteIssue="Уточните устье артерии вмешательства в разделе «Аномалии коронарных артерий».";
 else if(access)anomalyRouteIssue=ANOMALY_ACCESS_NOTICE;
 else if(mismatch||rotor||document.querySelector(".draft14"))
  anomalyRouteIssue=ANATOMY_ROUTE_NOTICE;
 else if(riskPci)anomalyRouteIssue=riskPci;
}
// An unresolved event must not acquire an implicit native LKA when the last
// anomaly is removed. Retain the staged PCI guard until explicit resolution.
if(pendingActualOstium()&&!anomalyRouteIssue)anomalyRouteIssue=ANOMALY_ACCESS_NOTICE;
// Only steps which can actually use a coronary wire expose a basin.
wireBasins=uniq(C2.filter(u=>u.L?.length||u.ffr?.length||u.ev?.k&&["ra","ta","bg"].includes(u.ev.t)).map(u=>wireBasin(SYc(u))).filter(Boolean));
for(const u of units){
 const w=wireFor(sysOf(u));
 const minimum=u.bi>=0&&B[u.bi].tech==="prov"?1:Math.min(3,needOf(u).length);
 w.minimum=Math.max(w.minimum,minimum);
}
units.forEach(u=>{if(u.bi>=0?TB(B[u.bi].bm)=="tr"&&TRM(B[u.bi].bm):u.L.some(e=>e.k=="tr"))trunkSys[sysOf(u)]=1});
const JS={};uniq(units.map(sysOf)).forEach(sy=>{const U=units.filter(x=>sysOf(x)==sy);JS[sy]=!!trunkSys[sy]||(U.some(x=>x.bi>=0)&&uniq(U.flatMap(needOf)).length<=2)});
// Compare guidewire movements in both modes while traversing the existing timeline once.
let alternateWires=new Set();
function wireStep(previous,two,need,reset,changed,capacity=2){
 let kept=previous;
 if((!two&&started&&!changed&&need.some(k=>!kept.has(k)))||(!reset&&new Set([...kept,...need]).size>capacity))
   kept=new Set([...kept].filter(k=>need.includes(k)));
 const missing=need.filter(k=>!kept.has(k));
 return {kept,missing,second:!!(two&&started&&!changed&&kept.size&&missing.length===1&&!WV.has(missing[0]))};
}

// These targets share a guide catheter. Stop at a separately ordered event
// or a crossing with its own staged wire description.
const stagedWire=u=>u.L?.some(e=>e.ocHits?.length||e.fail);
const orderedTargets=(u,ui,stentsOnly=false)=>{
 if(u.bap||stagedWire(u))return [];
 const sys=SYc(u), result=[];
 for(const item of C2.slice(ui)){
  /* 4.18: отдельно поставленная на ленте предилатация серию не прерывает — новый проводник для неё не нужен */
  if(item.pd){if(SYc(item)!==sys)break;continue}
  if(SYc(item)!==sys||item.ev||item.ffr||item.bap||stagedWire(item))break;
  const keys=stentsOnly?item.L.map(kkA):needOf(item);
  keys.forEach(k=>{if(!result.includes(k))result.push(k)});
 }
 return result;
};
C2.forEach((u,i)=>{
 if(u.L&&orderedTargets(u,i,true).length>=3)wireFor(SYc(u)).limit=3;
});
for(const w of Object.values(wirePrefs)){
 if(w.minimum===3)w.limit=3;
 if(w.limit===3)w.choice=true;
 w.effective=Math.max(w.minimum,Math.min(w.limit,w.requested));
}
const PDQ={},flushPD=s_=>{const q=PDQ[s_];if(!q||!q.length)return;PDQ[s_]=[];q.forEach(g=>writePlacedPD(g,s_))};const body=(u,ui)=>{
const unitStart=t.length;
const attempt=u.L[0];
if(attempt.recan){
 const sys=sysOf(u),changed=!sameEntry(sys,catSys);
 if(!started||changed){
  const guide=started?guideAt(sys):guideSize(sz,cat1);
  t.push((started?"Далее, проводниковый":VIA_)+" катетер "+guide+" установлен "+(started?procedurePlacement(sys):initialPlacement(sys))+".");
 }
 if(changed){wired=new Set();alternateWires.clear();WV=new Set()}
 t.push("Попытки провести проводники различной жёсткости и гидрофильности за область окклюзии "+physLoc(attempt.k,attempt.recan.segment)+" "+sh(attempt.k)+" безуспешны.");
 if(attempt.recan.sub)t.push("Визуализируется субинтимальный ход проводника.");
 const order=nAll*10+5+(++FQ)*.01;
 FX.push(()=>{RL(attempt.el).dataset.on=order});
 done.push(attempt);prevSys=sys;catSys=sys;started=1;
 return
}
const sys=sysOf(u),wire=wireFor(sys),wireCount=wire.effective,W2=wireCount>=2,k0=u.L[0].k,Bf=u.bi>=0?B[u.bi]:null,G=c=>kissSourceValue($(c,Bf.el)),bm=Bf?Bf.bm:"",bs=Bf?Bf.bs:"",tech=Bf?Bf.tech:"";
const tb_=TRM(bm)?TB(bm):"",NOM=()=>tb_=="tr"?"ствол "+tgn("L"):sh(tb_),INL=()=>tb_=="tr"?"в стволе "+tgn("L"):"в "+sh(tb_);
const inv=!TRM(bm)&&PAR[bm]==bs,IV=!!overlapInverse.get(u);
const ml=()=>TRM(bm)?sh(tb_)+" – "+sh(TRK(bm)):sh(bm),sd_=()=>sh(bs);
const pz=()=>TRM(bm)?sh(tb_):ml();
const PT=PTY(bm),kn1=()=>IV?sh(bs)+"-"+sh(bm):TRM(bm)?sh(tb_)+"-"+sh(TRK(bm)):sh(bm),kn2=()=>IV||PT||tech!="cul"?sh(bs):TRM(bm)?sh(tb_)+"-"+sh(bs):sh(bm)+"-"+sh(bs);
const reset=!stSys.has(sys),cch=!sameEntry(sys,catSys);
if(cch){wired=new Set();alternateWires.clear();WV=new Set()}
const sharedEntryOtherBasin=anomalous&&started&&!cch&&wireBasin(sys)!==wireBasin(catSys)&&!!wireBasin(catSys);
const required=needOf(u), mk_=required[0];
const ostialEntry=u.bi<0&&!u.bap&&u.L.find(e=>e.k===mk_&&ostialWireParent(e,R(row(e.k))));
const ostialParent=ostialEntry?ostialWireParent(ostialEntry,R(row(ostialEntry.k))):"";
const allN=uniq(units.filter(x=>sysOf(x)==sys).flatMap(needOf));
const isKiss=!!(u.bap&&u.L[0].kiss);
const targets=cch||reset?orderedTargets(u,ui):[];
const ready=wireCount>1&&targets.length>required.length?targets.slice(0,wireCount):[];
const planned=isKiss?required:ready.length?uniq(required.concat(ready)):reset&&JS[sys]&&allN.length<=2?allN:required;
const plannedWithParent=ostialParent?uniq([mk_,ostialParent,...required.slice(1)]).slice(0,wireCount===3?3:2):planned;
// Reserve every existing mandatory vessel (not just the next one) before adding
// an optional route. Never use protection to change the third-wire eligibility.
const protectionCandidates=u.bi<0&&!u.bap&&!stagedWire(u)?uniq(u.L.map(e=>transitionProtection(e,sys)).filter(Boolean)):[];
const protect=protectionCandidates.length===1?protectionCandidates[0]:"";
const withProtection=(base,kept,capacity)=>{
 if(!protect||base.includes(protect)||new Set([...allN,...base,...kept,protect]).size>capacity)return base;
 return [...base,protect];
};
const need=W2?withProtection(plannedWithParent,wired,wireCount):planned;
const comparison=!W2?withProtection(plannedWithParent,alternateWires,2):planned;
const step=wireStep(wired,W2||isKiss,need,reset&&!sharedEntryOtherBasin,cch,wireCount===3?3:2),other=wireStep(alternateWires,!W2,comparison,reset&&!sharedEntryOtherBasin,cch);
if(ostialParent||protect&&!planned.includes(protect)&&new Set([...allN,...planned,protect]).size<=Math.max(2,wireCount))wire.choice=true;
if(!isKiss&&targets.length>required.length&&targets.length>=2)wire.choice=true;
wired=step.kept;alternateWires=other.kept;
const miss=step.missing,W2n=step.second&&!sharedEntryOtherBasin;
if(miss.join("|")!==other.missing.join("|")||W2n!==other.second)wire.choice=true;
comparison.forEach(k=>alternateWires.add(k));
const crossing=u.L.flatMap(e=>(e.ocHits||[]).map(hit=>({e,...hit})));
const wireHit=crossing.find(x=>x.e.support)||crossing.find(x=>x.o.ot==="c");
const wireClause=(h,wire,target)=>{
 const {k,o,ix,e}=h;
 const site=o.ocs||o.ocx?"в ранее установленном стенте "+sh(k):o.oost?"устья "+sh(k):sp(ix,k)+" "+sh(k);
 return wire+(e.support?" при поддержке "+ab("БК","баллонного катетера"):"")+" проведен через окклюзию "+site+" в дистальный отдел "+(target===k?"артерии":sh(target));
};
let OCC1=null;const wt_=()=>{
 const retry=miss.length===1&&done.findLast(old=>old.recan&&!usedRecanRetries.has(old)&&u.L.some(e=>!e.bap&&e.k===miss[0]&&old.k===e.k&&e.ix.includes(old.recan.segment)));
 if(retry){for(const old of done)if(old.recan&&old.k===retry.k&&old.recan.segment===retry.recan.segment)usedRecanRetries.add(old);return "при повторной попытке проводник проведён за область окклюзии в дистальный отдел "+sh(miss[0])}
 if(miss.length==1&&!cch&&RW_(miss[0]))return`проводник 0,014\u0022 повторно проведен в дистальный отдел ${sh(miss[0])}`;const w0=wt0_();return W2n?w0.replace(/^проводник 0,014/,"второй проводник 0,014"):w0};const wt0_=()=>{
 if((isKiss||ready.length)&&miss.length>=2)return miss.map((k,i)=>`${["первый","второй","третий"][i]} проводник 0,014" проведен в дистальный отдел ${sh(k)}`).join(", ");
 if(wireHit&&miss.length===1)return wireClause(wireHit,'проводник 0,014"',miss[0]);
 if(wireHit&&miss.length===2&&u.bi>=0&&(wireHit.k===miss[0]||wireHit.e.tr1&&wireHit.e.tb===miss[0])){
  OCC1={k:wireHit.e.k,acsK:wireHit.k,w1:miss[0],w2:miss[1],ch:!(oks&&wireHit.o.ot==="a")};
  return wireClause(wireHit,reset?'первый проводник 0,014"':'проводник 0,014"',miss[0]);
 }
 if(wireHit&&miss.length===2&&miss.includes(wireHit.k)){
  const describe=(k,i)=>{const w=(i?"второй ":"первый ")+'проводник 0,014"';return k===wireHit.k?wireClause(wireHit,w,k):w+" проведен в дистальный отдел "+sh(k)};
  return miss.map(describe).join(", ");
 }
 if(miss.length>2)return`проводники 0,014\u0022 проведены в дистальные отделы ${j(miss.map(k=>sh(k)))}`;
if(miss.length==2&&u.bi>=0&&!k0.startsWith("g_")&&crossing.some(x=>x.k===k0)){const o=R(row(k0)),ix=[0,1,2].filter(i=>o.occ&&o.oc[i]),ins=o.occ&&(o.ocs||o.ocx);if(ix.length||ins){OCC1={k:k0,acsK:k0,w1:miss[0],w2:miss[1],ch:!(oks&&o.ot=="a")};return`${reset?"первый ":""}проводник 0,014\u0022 проведен через окклюзию ${ins?"в стенте":sp(ix,k0)+" "+sh(k0)} в дистальный отдел ${miss[0]==k0?"артерии":sh(miss[0])}`}}
if(miss.length==2)return`${reset?"первый ":""}проводник 0,014\u0022 проведен в дистальный отдел ${sh(miss[0])}, второй проводник 0,014\u0022 проведен в дистальный отдел ${sh(miss[1])}`;
if(u.bi<0&&miss[0]==mk_){const o=R(row(k0)),ix=[0,1,2].filter(i=>o.occ&&o.oc[i]),G_=mk_.startsWith("g_");if(o.occ&&!G_&&!u.bap&&!crossing.some(x=>x.k===k0))return `проводник 0,014" проведен в дистальный отдел ${sh(mk_)}`;if(!G_&&o.occ&&(o.ocs||o.ocx))return`проводник 0,014\u0022 проведен через окклюзию в стенте в дистальный отдел ${sh(mk_)}`;return`проводник 0,014\u0022 проведен ${ix.length?`через окклюзию ${sp(ix,k0)} ${sh(k0)} `:G_||sys[0]=="G"?"по шунту ":""}в дистальный отдел ${ix.length?(mk_==k0?"артерии":sh(mk_)):G_?(()=>{const Q=SQ(mk_.slice(2));if(!Q)return sh(mk_.slice(2));const ks=Q.ns.slice(0,(Q.L.findIndex(x=>x.oc)+1||Q.ns.length));return sh(ks[ks.length-1])})():sh(mk_)}`}
return`проводник 0,014\u0022 проведен ${sys[0]=="G"&&!miss[0].startsWith("g_")?"по шунту ":""}в дистальный отдел ${sh(miss[0])}`};
if(!started)t.push(omitStartGuide?cap(wt_())+".":`${VIA_} катетер ${guideSize(sz,cat1)} установлен ${initialPlacement(sys)}, ${wt_()}.`);
else if(cch)t.push(`Далее, проводниковый катетер ${guideAt(sys)} установлен ${procedurePlacement(sys)}, ${wt_()}.`);else if(miss.length)t.push(`Далее, ${wt_()}.`);
if(miss.length&&rpoTrace.size){
 // These are the wires in the sentence just emitted, not protective
 // wires which are only planned or the separately described delayed wire.
 const here=OCC1?[OCC1.w1,OCC1.acsK]:miss.concat(crossing.filter(h=>
  miss.includes(h.k)||[h.e.tb,h.e.xb,h.e.bfSideRoute?.side].some(k=>k&&miss.includes(k))).map(h=>h.k));
 for(const k of new Set(here.filter(Boolean)))rpoAt(k,sys,"wire");
}
need.forEach(WS);prevSys=sys;catSys=sys;stSys.add(sys);started=1;
const acsKeys=coveredACSKeys(u).filter(k=>ACS[k]);
const preSys=()=>{if(u.bap){if(reset&&JS[sys])PPS[sys]=1;return}if(!((reset||PPS[sys])&&JS[sys]))return;PPS[sys]=0;const al=E.concat(E.flatMap(e=>e.bfAttempts||[])).filter(e=>routeOf(e.k)==sys&&!PDs.has(e)&&Object.keys(cvr(e)).every(reach)),ref=al.find(e=>inB(e)<0)||al[0];preDone[sys]=1;if(!al.length)return;al.forEach(e=>PDs.add(e));emitPre([ref].concat(al.filter(e=>e!==ref)),sys,al)};
// A render unit can cover several actual ACS arteries, even when the
// first row has an acute occlusion but no selected primary procedure.
const emitPrimaryACS=xk=>{const xa=ACS[xk];
if(oks&&xa.bg&&!BGM[xk]&&claimImplicitPrimary("bg",xk)){
 t.push(bgTxt(xk,xa,sys));BGM[xk]=1;if(xa.bg==="-")rpoAt(xk,sys,"bg");else rpoBgEmitted(xk,sys)
}
if(oks&&xa.thr&&!TAM[xk]&&claimImplicitPrimary("ta",xk)){const c_=CURS;CURS="ta";const aspiration={k:xk,ix:taIx(xk,true),am:xa.thr,g:PG(xk),prim:1};
 t.push(taTxt(aspiration));rpoAt(xk,sys,"ta",aspiration);observeAspiration(sys,xk,PG(xk));if(PG(xk)("tae"))EMB[sys]=PG(xk)("tae");const el=EVBY["ta-"+xk];if(el){const so_=nAll*10+5+(++FQ)*.01;FX.push(()=>{RL(el).dataset.so=so_})}CURS=c_}
if(oks&&xa.gp&&!GPM[xk]&&claimImplicitPrimary("gp",xk)){const c_=CURS;CURS="gp";observeGP("gp-"+xk,gpPlans.get("gp-"+xk),sys);if(nAll==0&&!Object.keys(EVTXT).length&&!GP0&&!(xa.thr&&!TAM[xk])){GP0=1;t.unshift(gpTxt({dr:xa.dr,k:xk},true));TSR.unshift("gp");TKR.unshift(null);TAR.unshift({key:"event:gp-"+xk,raw:t[0]})}else t.push(gpTxt({dr:xa.dr}));const el=EVBY["gp-"+xk];if(el){const so_=nAll*10+5+(++FQ)*.01;FX.push(()=>{RL(el).dataset.so=so_})}CURS=c_}
};
// For genuinely staged wiring, finish the first traversed artery before
// its delayed second-wire sentence; all other covered primary procedures
// follow that wire and still precede their own implant(s).
// In an inverted route the first wire may traverse the actual parent
// lesion on its way into the branch; the second wire ending in that
// parent does not undo that already established physical access.
const firstACS=OCC1?new Set([OCC1.k,OCC1.acsK,OCC1.w1]):null;
acsKeys.filter(k=>!firstACS||firstACS.has(k)).forEach(emitPrimaryACS);

if(OCC1){if(OCC1.ch||!ACS[OCC1.acsK]?.bg){const Lo=u.L.filter(e=>e.k==OCC1.k&&!PDs.has(e));if(Lo.length){if(emitPre(Lo,sys,Lo,false))Lo.forEach(e=>PDs.add(e))}}t.push(`Второй проводник 0,014\u0022 проведен в дистальный отдел ${sh(OCC1.w2)}.`);rpoAt(OCC1.w2,sys,"wire")}
if(firstACS)acsKeys.filter(k=>!firstACS.has(k)).forEach(emitPrimaryACS);
// The end of the actual pre-implant window is arterial, not basin-wide.
if(rpoTrace.size){
 const implanted=entries=>entries.filter(e=>!e.bap&&!e.fail&&!e.recan);
 const physical=coveredACSKeys({L:implanted(u.L),X:implanted(u.X||[])});
 for(const k of physical)if(rpoTrace.has(k))rpoTrace.get(k).closed=true;
}
if(IM&&(!u.bap||!u.L[0].kiss)){
 const candidates=uniq(preIVKeys(u)).filter(k=>reach(k)&&!ivDone.has(k)),following=[],studyUnits=[u],parent=ivBifParent(u);
 // A combined study can include already wired arteries in this uninterrupted run.
 if(candidates.length&&!parent&&!u.bap&&!stagedWire(u)){
  for(const next of C2.slice(ui+1)){
   if(next.ev||next.ffr||next.pd||next.bap||SYc(next)!==sys||stagedWire(next)||ivBifParent(next))break;
   const keys=preIVKeys(next).filter(k=>!ivDone.has(k));
   if(!keys.every(k=>reach(k)))break;
   following.push(...keys);studyUnits.push(next);
  }
 }
 const pending=PDQ[sys]||[];
 const atPendingPD=k=>ivPlacements.has(k)&&pending.some(g=>g.some(e=>e.sq===ivPlacements.get(k).sq));
 const ks=aOrd(uniq(candidates.concat(following))).filter(k=>!atPendingPD(k));
 // RPO must not pull a future independent BK over a separately ordered
 // event or another completed study. Only the current uninterrupted
 // study run can supply new observed-severity preparation evidence.
 const observedPrep=new Set(studyUnits.filter(x=>!x.bap).flatMap(x=>x.L));
 const delayed=ks.filter(k=>ivAfterPD(k,observedPrep)),defaultAfter=!!parent||delayed.length>0;
 const before=ks.filter(k=>ivChoice(k)==="before"||(ivChoice(k)!=="after"&&!defaultAfter));
 const after=ks.filter(k=>!before.includes(k));
 const prepare=entries=>{
  if(!entries.length)return;
  entries.forEach(e=>PDs.add(e));
  const c=CURS;CURS="pd";emitPre(entries,sys);CURS=c;
 };
 const prepEntries=units.filter(unit=>sysOf(unit)===sys&&!unit.bap).flatMap(unit=>unit.L);
 const shared=parent?u.L.filter(e=>e.k===parent&&pbOf(e).b):[];
 const observedOnly=new Set(delayed.filter(k=>!ivAfterPD(k,new Set())&&ivChoice(k)!=="after"));
 const neededObserved=(e,k)=>{
  if(!observedPrep.has(e)||!ivPrep(e,k)||PDs.has(e))return false;
  const facts=rpoEntryFacts(e,k,sys,true);
  return !!facts&&[...facts.values()].some(rpoImagingSevere);
 };
 const observedGroups=new Set(prepEntries.filter(e=>[...observedOnly].some(k=>neededObserved(e,k))).map(inB).filter(i=>i>=0));
 const duePrep=(e,k)=>!observedOnly.has(k)?ivPrep(e,k):
  neededObserved(e,k)||observedPrep.has(e)&&observedGroups.has(inB(e));
 const plannedPrep=shared.length?shared:prepEntries.filter(e=>pbOf(e).b&&delayed.some(k=>duePrep(e,k)));
 const anchors=k=>(plannedPrep.length?plannedPrep:prepEntries.filter(e=>ivPrep(e,k)&&pbOf(e).b))
  .filter(e=>!e.ocHits?.length).map(e=>e.sq);
 if(before.length)writeIV(before,sys,u.bap,defaultAfter,false,anchors);
 flushPD(sys);
 if(parent)prepare(shared.filter(e=>!PDs.has(e)));
 if(after.length){
  const due=ks.filter(k=>delayed.includes(k)||ivChoice(k)==="after");
  prepare(prepEntries.filter(e=>!PDs.has(e)&&pbOf(e).b&&due.some(k=>duePrep(e,k))));
  writeIV(after,sys,u.bap,defaultAfter,true,anchors);
 }
}else flushPD(sys);
if(!IM||(units.filter(x=>sysOf(x)===sys&&!x.bap).every(x=>preIVKeys(x).every(k=>ivDone.has(k)))))preSys();
if(u.bap){const e=u.L[0];e.on=nAll-.5+(++FQ)*.001;{const n_=e.on;FX.push(()=>{RL(e.el).dataset.on=n_})}done.push(e);
if(e.kiss){
 const text=e.kiss.balloons.map(({path,segment,diameter,pressure})=>{
  const loc=path[0]===path[1]?sp([segment],path[0])+" "+sh(path[0]):"в "+kissPathName(path,true);
  return `БК ${d1(diameter)||"___"} мм ${loc} (давлением ${pressure||"___"} атм)`;
 });
 t.push(text.join(" и ")+" выполнена «киссинг»-дилатация.");
 return;
}
const o_=e.k.startsWith("g_")?null:R(row(e.k));if(e.fail&&e.bfFailure){const prep=standaloneBifPre(e);if(prep)t.push(prep);t.push([e,...e.brk||[]].map(b=>failedAttempt(b,previouslyImplantedCell(b))).join(" "));return}if(e.fail){const oc=o_&&o_.occ&&(o_.ocs||o_.ocx||o_.oost||e.ix.some(i=>o_.oc[i])),w=b=>b.ean?`в область ${gtype(b.k.slice(2))=="МКШ"?"":"дистального "}анастомоза ${sh(b.k)}`:`в ${oc?"зону окклюзии":"область стеноза"} ${b.ost?"устья и ":""}${spg(b.ix,b.k)} ${sh(b.k)}`,me={k:e.k,ix:e.ix,ost:e.ost,ean:e.ean,n:e.n,z:e.z};if(e.b)t.push(`${bk()} ${d1(e.b)} мм выполнена предилатация ${oc?"зоны окклюзии ":BZ(e.k)?"":"стеноза "}${e.ost&&!e.k.startsWith("g_")?"устья и ":""}${e.ean?"области анастомоза":spg(e.ix,e.k)} ${sh(e.k)}${e.q?" давлением "+e.q+" атм.":"."}`);[me].concat(e.brk||[]).forEach(b=>{const first=!AS.has("СЛП");if(first)AS.add("СЛП");t.push(`${first?"Стент с лекарственным покрытием (СЛП)":"СЛП"} ${b.n} ${b.z?zs(b.z):"___"} мм провести ${w(b)} не удалось. При визуальном осмотре отмечается деформация ячеек стента, в связи с чем его повторное использование невозможно.`)});return}t.push(`${e.cut?"Режущим "+(bk()==="БК"?"БК":"баллонным катетером (БК)"):bk()} ${d1(e.b)} мм выполнена баллонная ангиопластика ${e.ost&&!e.k.startsWith("g_")?"устья и ":""}${e.ean?"области анастомоза":spg(e.ix,e.k)} ${sh(e.k)}${e.q?" давлением "+e.q+" атм.":"."}`);if(rpoDilationActive())rpoDilationAt(sys,TAR.at(-1),{key:"bap:"+e.sq+":"+(e.cut?"cut":"plain"),owner:"bap:"+e.sq,slot:1,bap:true,entries:[e],step:{d:pdSize(e.b),p:pdNumber(e.q)}});{const d=dxR(e);if(d){t.push(`На ангиограмме ${e.ean?"в области анастомоза":spS(e.ix,e.k)} ${sh(e.k)} визуализируются ${dxPh(d)}${d.o?"":", кровоток TIMI III"}.`);DXB[sys]=1;NRANY=true}}return}
if(!Bf){const L=u.L;
if(!preDone[sys]){const L_=L.filter(e=>!PDs.has(e));L_.forEach(e=>PDs.add(e));emitPre(L_,sys)}else{const rm=L.filter(e=>!PDs.has(e));if(rm.length){rm.forEach(e=>PDs.add(e));emitPre(rm,sys)}}L.forEach(e=>{(u.inj||[]).filter(q=>!q.dn&&q.key<LK(e)).sort((a,b)=>a.key-b.key).forEach(q=>{q.dn=1;CURS="pd";writePlacedPD(q.pd,sys)});CURS="s"+e.sq;const ld=dxLead(e),x=stT(e);if(ld){CURS="dx";ownPush("dissection:"+dxIdentity(e),ld.trimEnd());CURS="s"+e.sq;ownPush("implant:"+implantIdentity(e),lcF(x))}else ownPush("implant:"+implantIdentity(e),x);e._postAt=t.length-1});{if(hasPostB(L)||postCActive&&L.some(e=>e.bifPost||postCSameRoute(e))){emitPostB(L,u,ui,unitStart);return}const hasW=X_=>X_.some(e=>e.db||e.db2);if(PPD&&hasW(PPD.L)&&hasW(L)&&L.some(e=>e.ovl&&e.ovp&&PPD.L.includes(e.ovp))){const M_=PPD.L.concat(L);t[PPD.i]="";ownPush(ownedDevices("post",M_),post(M_,1));PPD={L:M_,i:t.length-1}}else{L.forEach(e=>{if(e.el){FX.push(()=>{const E_=RL(e.el);E_.classList.remove("pb2off");const r_=E_.querySelector(".pb2");if(r_)r_.title=""})}});{const b0=post(L);ownPush(ownedDevices("post",L),L.some(e=>e.db2)&&(L.some(e=>e.ovl)||!L.some(e=>e.db))?postAll(L):post2(L,b0)||b0)}PPD={L,i:t.length-1}}}
return}
const S=u.L.filter(e=>isSide(e,Bf)),M=u.L.filter(e=>!S.includes(e));let c=0;
const kSource=kissSourceOf(Bf.el.dataset.seq),physical=(entries,role)=>entries.filter(e=>!e.fail&&!e.bap&&!e.recan).map(e=>{
 const el=e.el,declared=el?.dataset.bfPickRole,owned=kissOwned(e,Bf.el)&&(!declared||declared===role);
 return {id:String(e.sq),z:owned?e.z:""};
});
kSource.main=physical(M,"main");kSource.side=physical(S,"side");

const unmatched=u.L.flatMap(e=>e.bfAttempts||[]).sort((a,b)=>a.sq-b.sq),failedM=unmatched.filter(b=>b.bfFailure.role==="main"),failedS=unmatched.filter(b=>b.bfFailure.role==="side"),incompleteFailure=unmatched.length>0;

const lab=Bf.prv?null:{tt:"Т-стентирование",rtt:"обр. Т-стентирование",T:"TAP-стентирование",rT:"обр. TAP-стентирование",crush:"crush-стентирование",dk:"DK-crush-стентирование",cul:"culotte-стентирование"}[tech];
const add=(x,e)=>{ownPush("implant:"+implantIdentity(e)+":"+OWNSCOPE,x);e._postAt=t.length-1;c++;if(c==2&&lab){t[t.length-1]=t[t.length-1]+" ("+lab+").";TAR[TAR.length-1].raw=t[t.length-1]}};
let sM=Bf.prv?1:0,sS=0;
const sd=e=>`в ${spaS(tix(e),tgt(e))} ${sd_()}`,pr=e=>`от устья ${sd(e)} с ${tech=="crush"||tech=="dk"?"":"небольшой "}протрузией в просвет ${tech=="T"?(Bf.prv?"ранее ":"")+"стентированного участка ":""}${pz()}`;
const culM=e=>`${spS([Math.min(...(S[0]?S[0].ix:[0]))],bs)} ${sh(bs)} с переходом на ${spaS(tix(e),tgt(e))} ${sh(bm)}`;
const Pos=(()=>{const e=S[0];if(!e)return[0];const a=[];$$(".es",e.el).forEach((x,i)=>{if(x.checked)a.push(i)});$$(".egb",e.el).forEach((x,i)=>{if(x.checked)a.push(i+.5)});return a.length?a:e.ix})(),Pix=S[0]?S[0].ix:[0],Pp=Math.min(...Pos),Pd=Math.max(...Pos),pP=p=>p%1?`на границе ${N1[Math.floor(p)]} и ${N1[Math.ceil(p)]} трети`:`в ${N1[p]} трети`,pA=p=>p%1?`на границе ${N1[Math.floor(p)]} и ${N1[Math.ceil(p)]} трети`:`в ${SA[0][p]} треть`,ORDP=["первом","втором","третьем","четвертом","пятом","шестом","седьмом","восьмом","девятом","десятом","одиннадцатом","двенадцатом"];
const ivM=e=>`${pP(Pp)} ${sh(bs)} с переходом в ${spaS(tix(e),tgt(e))} ${sh(bm)}`,ivS=e=>`${pA(Pd)} ${sh(bs)}`+(tech=="T"?` с небольшой протрузией в стент ${sh(bs)}-${sh(bm)}`:tech=="rT"?` с позиционированием проксимального края стента на уровне карины бифуркации ${sh(bs)}/${sh(bm)}`:`, тотчас после отхождения ${sh(bm)}`);
const SPOS=e=>{const g=[];$$(".es",e.el).forEach((x,i)=>{if(x.checked)g.push(i)});$$(".egb",e.el).forEach((x,i)=>{if(x.checked)g.push(i+.5)});return g.length?g:e.ix},ptS=e=>{const q=Math.min(...SPOS(e)),dn=sh(TRK(bm));return tech=="T"?`${pA(q)} ${sh(bs)} с небольшой протрузией в стент ${kn1()}`:tech=="rT"?`${pA(q)} ${sh(bs)} с небольшой протрузией проксимального края в зону бифуркации`:tech=="cul"?(()=>{const lo=Math.min(...(M[0]?M[0].ix:e.ix),...e.ix),hi=Math.max(...e.ix),r=[0,1,2].filter(i=>i>=lo&&i<=hi);return`${spS(r,bs)} ${sh(bs)}`})():`${pA(q)} ${sh(bs)}, тотчас после отхождения ${dn}`};
const culI=tech=="cul"&&((TRM(bm)&&tb_==bs)||inv),culInv=e=>{const ck=TRM(bm)?tb_:bs,m0=M[0],ci=TRM(bm)?(m0&&!m0.ost?[Math.min(...m0.ix)]:null):[Math.min(...(S[0]?S[0].ix:[0]))],fn=TRM(bm)?sh(tb_)+"-"+sh(TRK(bm)):sh(bs)+"-"+sh(bm),pd=Pd,to=pd%1?`на границу ${N1[Math.floor(pd)]} и ${N1[Math.ceil(pd)]} трети`:`в ${SA[0][pd]} треть`,overlap=ck=="tr"?"в стволе "+tgn("L"):spS(ci||[0],ck)+" "+sh(ck);return`${ci?"из "+spg(ci,ck):"из устья"} ${sh(ck)} через ячейки стента ${fn} ${to} ${sd_()} с образованием зоны перекрытия ${overlap}`};
const tail=e=>e.bfSideRoute?.tech==="cul"?loc(e):Bf.prv?(tech=="cul"?`от ранее стентированного участка ${ml()} с переходом на ${spaS(tix(e),tgt(e))} ${sd_()}`:tech=="tt"?`от устья в ${spaS(tix(e),tgt(e))} ${sd_()}`:pr(e)):IV?ivS(e):culI?culInv(e):PT?ptS(e):tech=="cul"?(TRM(bm)?`${!M[0]||M[0].ost?"от устья":tb_=="tr"?"от "+N3[Math.min(...M[0].ix)]+" сегмента":spS(M[0].ix,tb_)} ${sh(tb_)} ${tb_=="tr"?"в":"с переходом в"} ${spaS(tix(e),tgt(e))} ${sd_()}`:inv?loc(e):`${M.length?loc(M[0]):ml()} с переходом на ${spaS(tix(e),tgt(e))} ${sd_()}`):tech=="tt"||tech=="rtt"?`от устья в ${spaS(tix(e),tgt(e))} ${sd_()}`:tech=="prov"?null:pr(e);
const rc=BF_RECROSS_TEXT;let FRP=null;const lc2=x=>/^[А-ЯЁA-Z]{2}/.test(x)?x:lcF(x);
const kl1=()=>IV?(sM?"в стенте ":"в ")+kn1():sM?"в стенте "+kn1():(TRM(bm)?INL()+"-"+sh(TRK(bm)):"в "+sh(bm)),kl2=()=>IV?(sS?"в стенте ":"в ")+sh(bs):sS?(sM?"в стенте "+kn2():"в стенте "+sd_()):("в "+sd_());
const cellLocation=()=>`ячейки стента ${kn1()} ${IV||(TRM(bm)&&TB(bm)==bs)?"в направлении дистального отдела "+sh(bs):"в устье "+sd_()}`;
const writeMissing=(attempts,cell)=>attempts.forEach(b=>{const text=failedAttempt(b,cell);if(text)postBFailureAt.add(t.length);t.push(text)});
const stagePost=hasPostB(u.L.concat(u.X||[]))||postCActive&&u.L.concat(u.X||[]).some(e=>e.bifPost);let stagePostDone=false;
 const closure={members:u.L,extra:u.X||[],lines:[],floor:-1,ui};
 if(postCActive)postCClosures.push(closure);
 const finalPhase=(fn)=>{const n=t.length;fn();if(postCActive)for(let i=n;i<t.length;i++)if(t[i])closure.lines.push(i)};
const renderStagePost=()=>{if(stagePost&&!stagePostDone){stagePostDone=true;emitPostB(u.L.concat(u.X||[]),u,ui,unitStart)}};
const STEP={
M:()=>{writeMissing(failedM,"");M.forEach(e=>{const ld=dxLead(e,null,IV||tech=="cul"&&inv),x=stT(e,IV?ivM(e):tech=="cul"&&inv?culM(e):undefined);if(ld){const c_=CURS;CURS="dx";ownPush("dissection:"+dxIdentity(e),ld.trimEnd());CURS=c_;add(lcF(x),e)}else add(x,e)});if(M.length||!incompleteFailure)sM=1},
S:()=>{const through=!!sM&&["T","tt","cul"].includes(tech);writeMissing(failedS,through?cellLocation():"");S.forEach(e=>{if(e.brk?.some(b=>b.bfFailure)&&through)e.repeatCell=cellLocation();const ld=dxLead(e,inv||(TRM(bm)&&TB(bm)==bs)?{loc:loc(e)}:sd_(),tech!=="prov"||Bf.prv||IV||PT),x=stT(e,incompleteFailure&&!sM&&!BF_SIDE_FIRST(tech)?undefined:tail(e));if(ld){const c_=CURS;CURS="dx";ownPush("dissection:"+dxIdentity(e),ld.trimEnd());CURS=c_;add(lcF(x),e)}else add(x,e)});if(S.length)sS=1},
rc:()=>{if((S.length||failedS.length)&&(!incompleteFailure||sM||sS))t.push(rc)},
cell:()=>{
 if((!S.length&&!failedS.length)||incompleteFailure&&!sM)return;
 const seq=Bf.el.dataset.seq;
 // Identity belongs to the actual recipient cell and its implant, not to an ordinal or text offset.
 const key=JSON.stringify([bm,bs,tech,!!IV,M.map(e=>e.sq).sort(),S.concat(failedS).map(e=>e.sq).sort()]);
 const saved=cellOverride(Bf.el),over=saved.key===key?saved:{};
 const state={key,d:!over.d,p:!over.p};
 cellPlans.set(seq,state);plannedCells?.set(seq,state);
 const base=G(".bpb");
 if(!String(base).trim())return;
 const d=over.d||d1(base),p=over.p||G(".bpq"),left=bk()+" ";
 const middle=` мм выполнена дилатация ${cellLocation()}`;
 t.push(left+d+middle+(p?" давлением "+p+" атм":"")+".");
 const offset=left.length+d.length+middle.length+" давлением ".length;
 TKR[t.length-1]=[{seq,key,kind:"d",at:left.length,len:d.length},...(p?[{seq,key,kind:"p",at:offset,len:p.length}]:[])];
},
rcK:()=>{if(Bf.kk)t.push(rc)},
comp:()=>{if(Bf.kk&&!TRM(bm))t.push(`На ангиограмме отмечается компрометация устья ${sd_()}.`)},
crush:()=>{if(S.length)t.push(BF_CRUSH_TEXT(bk(),d1(G(".k1")),TRM(bm)?NOM():ml(),sd_()))},
K:inter=>{if(Bf.kk&&(sM||sS)){const fields=inter?KINTER:KFINAL;const [d1_,p1_,d2_,p2_]=fields.map(f=>G("."+f));const x=`${bk()} ${d1(d1_)} мм (${kl1()}, давлением ${p1_} атм) и ${bk()} ${d1(d2_)} мм (${kl2()}, давлением ${p2_} атм) выполнена «киссинг»-дилатация.`;if(FRP){if(postCActive)postCRealControl.add(t.length);t.push(FRP+lc2(x));FRP=null}else t.push(x)}},
FR:()=>{const sig=FSIG(Bf.bfk,Bf.bfr),MSb=Bf.bfk=="ФРК"?ab("ФРК","фракционного резерва кровотока"):ab("МРК","моментального резерва кровотока"),base=`Проводник для измерения давления проведен через ячейку стента в дистальный отдел ${sd_()}, выполнено измерение ${MSb} в устье ${sd_()} – ${Bf.bfr}${sig==null?"":` (гемодинамически ${sig?"значимое":"незначимое"} поражение)`}`;if(sig&&Bf.kk&&(sM||sS))FRP=base+", в связи с чем ";else if(sig===false&&!Bf.kk){if(postCActive)postCRealControl.add(t.length);t.push(base+`, в связи с чем дальнейшее вмешательство на ${sd_()} не выполнялось.`)}else{if(postCActive)postCRealControl.add(t.length);t.push(base+".")}},
pot:()=>{renderStagePost();if(PREPOT){const x_=PREPOT();PREPOT=null;if(x_)t.push(x_)}if(G(".pb"))finalPhase(()=>t.push(`${bk()} NC ${d1(G(".pb"))} мм выполнена ${ab("ПОТ","проксимальная оптимизация")} ${IV&&M[0]&&M[0].on!=null&&E.length>1&&ORDP[M[0].on]?(M[0].on==1?"во ":"в ")+ORDP[M[0].on]+" стенте":"в СЛП "+(TRM(bm)?sh(tb_):ml())} давлением ${G(".pp")} атм.`))}};if(IV){const P=overlapInverse.get(u);M.concat(S).forEach(e=>e.ivp=P);if(S[0]){const g=$(".es",S[0].el);const w=g&&g.closest(".in");if(w){const tt_=`Отметьте сегменты ${sh(bs)} для обоих стентов: самый проксимальный – стент ${sh(bs)} с переходом в ${sh(bm)}, самый дистальный – стент ${sh(bs)} после отхождения ${sh(bm)}`;FX.push(()=>{const W_=RL(w);W_.classList.add("bfz");W_.title=tt_})}}}
const PLAN={prov:["M","comp","rcK","K","pot"],tt:["M","rc","cell","S","K","pot"],rtt:["S","M","rc","K","pot"],T:["M","rc","cell","S","K","pot"],rT:["S","K","M","rcK","K","pot"],crush:["S","crush","M","rcK","K","pot"],dk:["S","crush","rc","K","M","rcK","K","pot"],cul:["M","rc","K","S","rcK","K","pot"]};
const X=u.X||[],m0=Math.min(...u.L.map(LK)),XB=X.filter(e=>LK(e)<m0),XA=X.filter(e=>!XB.includes(e));let PREPOT=!stagePost&&G(".pb")&&X.some(e=>e.db)?()=>postE((Bf.prv?S:M).concat(X)):null;
if(!preDone[sys]){const a=M.concat(failedM,X).filter(e=>!PDs.has(e)),b=tech=="prov"?null:S.concat(failedS).filter(e=>!PDs.has(e));if(a.length)emitPre(a.concat(b||[]),sys);else if(b&&b.length)emitPre(b,sys)}else{const rM=M.concat(failedM,X).filter(e=>!PDs.has(e)),rS=S.concat(failedS).filter(e=>!PDs.has(e));if(rM.length||rS.length){rM.concat(rS).forEach(e=>PDs.add(e));emitPre((rM.length?rM:rS).concat(rM.length&&tech!="prov"&&rS.length?rS:[]),sys,rM.concat(rS))}}
const writeExtra=e=>{
 const lead=dxR(e)?dxLead(e,{loc:loc(e)}):"",implant=stT(e);
 if(!lead){ownPush("implant:"+implantIdentity(e),implant);e._postAt=t.length-1;return}
 const src=CURS;CURS="dx";ownPush("dissection:"+dxIdentity(e),lead.trimEnd());CURS=src;ownPush("implant:"+implantIdentity(e),lcF(implant));e._postAt=t.length-1;
};
XB.forEach(writeExtra);
const actualPlan=Bf.prv?({T:["S","K","pot"],tt:["S","K","pot"],cul:["S","rc","K","pot"]}[tech]||["S","K","pot"]):S.some(e=>dxR(e))&&(tech=="tt"||tech=="T")?["M","rc","K","S","K","pot"]:tech=="prov"&&Bf.bfr?["M","comp","FR","K","pot"]:PLAN[tech];
let mainReady=!!sM,sideReady=!!sS,countK=0;
for(const step of actualPlan){
 if(step==="M"&&(M.length||!incompleteFailure))mainReady=true;else if(step==="S"&&S.length)sideReady=true;
 else if(step==="K"&&(mainReady||sideReady))countK++;
}
const kissPlan={count:countK,crush:actualPlan.includes("crush")&&S.length>0};
kissPlans.set(Bf.el.dataset.seq,kissPlan);plannedKisses?.set(Bf.el.dataset.seq,kissPlan);
const separateK=Bf.kk&&countK===2&&$(".ksep",Bf.el).checked;
let actualK=0,unreplaced=false,ownK=0;
const lastK=actualPlan.lastIndexOf("K");
actualPlan.forEach((x,stepIndex)=>{
 OWNPHASE=x+":"+Number(!!sM)+":"+Number(!!sS)+(x==="K"?":"+ ++ownK:"");
 if(x==="M"&&failedM.length&&!M.length||x==="S"&&failedS.length&&!S.length)unreplaced=true;
 if(unreplaced&&["K","rcK","crush","pot"].includes(x))return;
 if(x==="pot"&&XA.length)return;
 if(x==="K"){if(Bf.kk&&(sM||sS)){const run=()=>STEP.K(separateK&&actualK++===0);if(stepIndex===lastK)finalPhase(run);else run()}return}
 if(Bf.kk&&stepIndex===lastK-1&&(x==="rcK"||x==="rc")){finalPhase(STEP[x]);return}
 const before=t.length;STEP[x]();
 if(postCActive&&(x==="comp"||x==="FR")&&t.length>before)closure.floor=t.length-1;
});OWNPHASE=null;
if(XA.length){XA.forEach(writeExtra);if(G(".pb"))STEP.pot();else if(!stagePost)ownPush(ownedDevices("post",(Bf.prv?S:M).concat(X)),post((Bf.prv?S:M).concat(X)))}else if(XB.length&&!G(".pb")&&!stagePost)ownPush(ownedDevices("post",(Bf.prv?S:M).concat(X)),post((Bf.prv?S:M).concat(X)));
renderStagePost();
};
const ivDone=new Set();
const ivChoice=k=>{const d=IVD(k);return d?$(".iv_pos",d)?.value||"":""};
const ivPlacements=new Map();
if(IM)for(const k of uniq(units.filter(u=>!u.bap).flatMap(preIVKeys))){
 const choice=/^(before|after):(\d+):([01])$/.exec(ivChoice(k));
 if(choice)ivPlacements.set(k,{after:choice[1]==="after",sq:+choice[2],defaultAfter:choice[3]==="1"});
}
function writePlacedPD(entries,sys){
 const ids=entries.map(e=>e.sq);
 const placed=aOrd([...ivPlacements.keys()].filter(k=>!ivDone.has(k)&&reach(k)&&ids.includes(ivPlacements.get(k).sq)
  &&units.some(u=>!u.bap&&sysOf(u)===sys&&preIVKeys(u).includes(k)&&u.L.every(e=>!done.includes(e)))));
 const write=after=>{
  const keys=placed.filter(k=>ivPlacements.get(k).after===after);
  if(keys.length)writeIV(keys,sys,false,ivPlacements.get(keys[0]).defaultAfter,after,()=>ids);
 };
 write(false);
 emitPre(entries,sys,entries,false);
 write(true);
}
const ivPrep=(e,k)=>Object.prototype.hasOwnProperty.call(cvr(e),k);
function ivAfterPD(k,observedPrep=new Set()){
 const r=row(k),o=r&&R(r);
 return units.some(u=>!u.bap&&u.L.some(e=>{
  if(!pbOf(e).b||!ivPrep(e,k))return false;
  if(e.ocHits?.some(hit=>hit.k===k&&hit.o.ot==="c"))return true;
  // Existing initial-data thresholds keep their old behavior. New
  // observations apply only to not-yet-performed actual covered BKs
  // in the actual uninterrupted study run.
  const facts=observedPrep.has(e)&&!PDs.has(e)&&rpoEntryFacts(e,k,sysOf(u),true);
  const local=cvr(e)[k];
  if(facts&&[...facts.values()].some(rpoImagingSevere))return true;
  return !!o&&local.some(i=>{
   const fact=facts&&facts.get(i);
   return fact&&fact.grade!==null?rpoImagingSevere(fact):o.v[i]>=90&&o.v[i]<=95;
  });
 }));
}
function ivBifParent(u){
 if(u.bi<0)return null;
 const main=B[u.bi]?.bm;
 if(!TRM(main))return null;
 const k=TB(main);
 if(k!=="tr"&&k!=="pka")return null;
 const o=R(row(k)),legacy=o.v[2]>=90&&o.v[2]<=95,cto=o.occ&&o.ot==="c"&&o.oc[2];
 return u.L.some(e=>{
  if(e.k!==k||!pbOf(e).b||!cvr(e)[k]?.includes(2))return false;
  if(cto)return true;
  const facts=!PDs.has(e)&&rpoEntryFacts(e,k,sysOf(u),true),fact=facts&&facts.get(2);
  return fact&&fact.grade!==null?rpoImagingSevere(fact):legacy;
 })?k:null;
}
function formatIV(ks){
 const models=ks.map(ivMod),sharedModel=models.every(m=>m===models[0])?models[0]:"";
 const findings=ks.map(ivPre);
 const detail=ks.map((k,i)=>[k,[!sharedModel&&models[i]?"катетер "+models[i]:"",findings[i]].filter(Boolean).join(", ")]).filter(([,v])=>v);
 const cat=sharedModel?` (катетер ${sharedModel})`:"";
 const target=j(ks.map(k=>sh(k)));
 const noMeasurements=findings.every(v=>!v);
 const defaultFinding=noMeasurements
  ?`, определена морфология поражения, референсные диаметры ${ks.every(k=>k.startsWith("g_"))?"шунта":PLF(ks.length,"артерии","артерий")}`
  :"";
 const formattedDetail=detail.length===0?""
  :ks.length===1?": "+detail[0][1]
  :". "+detail.map(([key,result])=>BNm(key)+": "+result).join("; ");
 return `${imV} ${imS()} ${target}${cat}${defaultFinding}${formattedDetail}.`;
}
function writeIV(ks,sys,bap,defaultAfter,after,anchors){
 const c=CURS;CURS="iv";
 const formatted=formatIV(ks);
 ks.forEach(k=>ivDone.add(k));
 const q=nAll*10+5+(++FQ)*.01,k=ks[0];
 const entry={k,ks,sys,ph:"pre",el:null,bap,defaultAfter,after,anchors:ks.map(key=>[key,anchors(key)])};
 ownPush("imaging:"+JSON.stringify([entry.anchors,!!after,!!bap,IVOC()]),formatted);
 IVL.push(entry);
 FX.push(()=>{ks.forEach(key=>IVD(key,1));const d=IVD(k,1);$(".iv_sop",d).value=q;entry.el=$(".iv_sop",d)});
 CURS=c;
}
const dualPostIV=[];
const performedSteps=[],closedThrough=new Map();
const performedPass=s=>performedSteps.slice(closedThrough.get(s)||0).filter(u=>SYc(u)===s);
const controlUnits=s=>controlOrder?performedPass(s).filter(u=>u.L?.length):units.filter(x=>sysOf(x)==s);
// Observations are appended only as the actual event sequence is generated.
// A restored branch supersedes its earlier applicable result; neither an
// implant nor a later return to the ostium is evidence of recovery by itself.
// Keep unrelated physical paths separate, even at the same catheter entry.
const flowPathContains=(ancestor,artery)=>ancestor===artery||!!anomalyGraph?.arteries[artery]?.path.includes(ancestor);
const stageFlow=(s,keys,names,prefix)=>{
 const seen=observedNR.filter(x=>x.route===s);
 const explicit=seen.some(x=>x.type==="gp");
 if(!anomalous&&!explicit)return prefix+" TIMI "+RMN[NRF[s]==null?3:NRF[s]];
 const direct=k=>seen.findLast(x=>x.k===k)?.grade;
 // Explicit results from IIb/IIIa and subsequent aspiration are direct only.
 const fallback=seen.filter(x=>x.type==="nr"&&(!explicit||seen.findLast(y=>y.k===x.k)?.type==="nr"));
 const current=k=>direct(k)??fallback.findLast(x=>flowPathContains(x.k,k))?.grade??3;
 // A direct observation belongs to that physical artery. Neither a later
 // observation in its ancestor nor a lower result in its child replaces it.
 // Only an unobserved target uses the existing conservative path fallback.
 const grade=k=>direct(k)??Math.min(current(k),...uniq(fallback.filter(x=>flowPathContains(k,x.k)).map(x=>x.k)).map(q=>fallback.findLast(x=>x.k===q)?.grade??3));
 const targets=keys.length?keys:anomalyProcedureKey(s)?[s.split(":")[2]]:uniq(seen.map(x=>x.k));
 // For an explicit grade name the observed arteries even if their values
 // agree; a branch-only measurement is not a measurement of the whole basin.
 if(explicit){
  const explicitGroups=new Map();
  targets.forEach(k=>{const g=direct(k);if(g==null)return;if(!explicitGroups.has(g))explicitGroups.set(g,[]);explicitGroups.get(g).push(sh(k))});
  if(explicitGroups.size)return [...explicitGroups].map(([g,labels],i)=>(i?"в бассейне ":"коронарный кровоток в бассейне ")+j(labels)+" TIMI "+RMN[g]).join("; ");
 }
 const grades=targets.map(grade),groups=new Map();
 if(names&&names.length===keys.length&&keys.length){
  names.forEach((name,index)=>{const g=grades[index];if(!groups.has(g))groups.set(g,[]);groups.get(g).push(name)});
  if(groups.size>1)return [...groups].map(([g,labels],i)=>(i?"в бассейне ":"коронарный кровоток в бассейне ")+j(labels)+" TIMI "+RMN[g]).join("; ");
 }
 return prefix+" TIMI "+RMN[Math.min(3,...grades)];
};
const posD={},endSys=s=>{CURS=null;
 const pass=controlOrder?performedPass(s):null,U=controlUnits(s);
 if(controlOrder){if(!pass.length)return;closedThrough.set(s,performedSteps.length)}
 const explicitTargets=gpControl?uniq((pass||[]).map(u=>gpActive(u.ev?.gpPlan)?u.ev.gpPlan.target:null).filter(Boolean)):[];
 // A BG-only unimplanted physical route does not establish a final TIMI
 // grade. A later confirmed GP observation may; do not manufacture a
 // normal final angiogram or stent control merely from BG selection.
 const controlStage=pass||C2.filter(u=>SYc(u)===s);
 if(!U.length&&controlStage.some(u=>u.ev?.t==="bg")&&controlStage.every(u=>u.ev?.t==="bg"||u.ev?.t==="gp"&&!gpActive(u.ev.gpPlan)))return;
 const all=U.flatMap(x=>x.L.concat(x.X||[])).filter(e=>!controlOrder||done.includes(e)),EL=all.filter(e=>!e.recan),ES=EL.filter(e=>!e.bap&&(!anomalous||!e.fail)),failed=all.filter(e=>e.recan);
if(failed.length&&!EL.length){
 const complication=(anomalous?performedSteps.map(u=>u.ev).filter(Boolean):EVs).some(x=>["pf","de","nr"].includes(x.t)&&failed.some(e=>e.k===x.k));
 if(!complication&&!DXB[s]&&EMB[s]!=="y")t.push("На контрольной ангиограмме признаков диссекции и экстравазации не выявлено.");
 return
}
if(!U.length||posD[s]&&!failed.length){
 const targets=anomalous?uniq(pass.flatMap(u=>u.ffr?u.ffr.map(x=>x.k):u.ev?.k?[u.ev.k]:u.L?ivKeys(u):[]).concat(explicitTargets)):gpControl?uniq((pass||[]).flatMap(u=>u.ev?.k?[u.ev.k]:[]).concat(explicitTargets)):[],names=anomalyProcedureKey(s)&&targets.length?targets.map(sh):null;
 const prefix="коронарный кровоток в бассейне "+(names?j(names):procedureSystemName(s));
 t.push(`На контрольной ангиограмме ${stageFlow(s,targets,names,prefix)}${CTLX(s)}`);return}const ks=uniq(EL.flatMap(e=>e.tr1?[e.k,e.tb]:e.xt?[e.k,e.xb]:[e.k])).sort((a,b)=>RK[a]-RK[b]);
if(JS[s]&&ES.length){CURS="iv"}if(JS[s]&&ES.length){const keys=aOrd(uniq(U.filter(x=>!x.bap).flatMap(ivKeys))),described=ivc(keys,ES.length);t.push(described);if(IM&&described)dualPostIV.push({sys:s,keys,text:described});}CURS=null;
const ocx=A.some(a=>routeOf(a.k)===s&&vis(a.k)&&!ks.includes(a.k)&&isOc(R(row(a.k)))),kx=uniq(ks.flatMap(k=>k=="tr"?(EL.some(e=>e.k=="tr"&&e.tr1)?[]:lmWireTargets().filter(b=>!(R(row(b)).occ))):[k])).sort((a,b)=>RK[a]-RK[b]);
const bs=anomalous&&anomalyProcedureKey(s)?(kx.length?kx:ks).map(sh):ocx&&kx.length?kx.map(k=>sh(k)):s=="L"?((ks.includes("tr")||(ks.includes("pm")&&ks.includes("ov")))?[tgn("L")]:ks.map(k=>sh(k))):s=="R"?[tgn("R")]:isLeftOstium(s)?[procedureSystemName(s)]:null;
const explicitHere=gpControl&&observedNR.some(x=>x.route===s&&x.type==="gp");
const controlKeys=uniq((kx.length?kx:ks).concat(explicitTargets,explicitHere?pass.flatMap(u=>u.ev?.t==="nr"?[u.ev.k]:[]):[])),prefix=bs?"коронарный кровоток в бассейне "+j(bs):"кровоток по "+procedureSystemName(s);
 t.push(`На контрольной ангиограмме ${stageFlow(s,controlKeys,anomalyProcedureKey(s)?bs:null,prefix)}${CTLX(s)}${ES.length?` Позиционирование и раскрытие ${PLF(ES.length,"стента","стентов")} адекватное.`:""}`)};
{const mem_=units.filter(u=>u.bi>=0).map(u=>[B[u.bi].el,u.L.map(e=>e.sq).join(",")]);FX.push(()=>{B.forEach(b=>RL(b.el).dataset.mem="");mem_.forEach(([el,m])=>{RL(el).dataset.mem=m})})}
let FQ=0;const PPS={};const fbody=g=>{const L=g.ffr,s0=g.sys,cc=!sameEntry(s0,catSys);let pre;if(!started)pre=omitStartGuide?"":`${VIA_} катетер ${guideSize(sz,cat1)} установлен ${initialPlacement(s0)}, `;else if(cc)pre=`Далее, проводниковый катетер ${guideAt(s0)} установлен ${procedurePlacement(s0)}, `;else pre="Далее, ";
const MS=k=>k=="ФРК"?ab("ФРК","фракционного резерва кровотока"):ab("МРК","моментального резерва кровотока"),sg=x=>x.sig==null?"":` (гемодинамически ${x.sig?"значимое":"незначимое"} поражение)`,zl=x=>{const o=R(row(x.k)),ix=[0,1,2].filter(i=>o.v[i]!=null&&o.v[i]>0);return ix.length?`${PLF(ix.length,"стеноза","стенозов")} ${spg(ix,x.k)} ${sh(x.k)}`:`поражения ${sh(x.k)}`};
/* 4.26: проводник для измерения давления в стволе ЛКА не стоит — он проводится в ветвь (как RotaWire): измеряемые ветви,
   а если меряют только ствол — ветвь, где уже стоит проводник (та же система), иначе ветвь стента из ствола, иначе ПМЖВ (ОВ при окклюзии ПМЖВ); ствол — только в списке значений, со строчной */
const WK_=(()=>{const d=uniq(L.map(x=>x.k).filter(k=>k!="tr"));if(d.length)return d;const w=!cc&&[...wired].reverse().find(k=>k!="tr"&&!k.startsWith("g_")&&ag(k)&&ag(k).sys=="L"&&(!anomalous||lmWireTargets().includes(k)));if(w)return[w];const e=E.find(e=>e.k=="tr"&&e.tr1&&e.tb);return[e?e.tb:lmDefault()||"tr"]})(),NML=k=>k=="tr"?BNm(k).replace(/^С/,"с"):BNm(k);
if(L.some(x=>x.readings)){
 const measurements=L.flatMap(x=>(x.readings??[x]).map(reading=>({...reading,k:x.k})));
 const separate=measurements.filter(x=>!x.pullback),groups=new Map(),ds=j(WK_.map(k=>sh(k)));
 for(const x of measurements)if(x.pullback){
  const key=x.k+"|"+x.kind;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(x);
 }
 const intro=`${pre}проводник для измерения давления ${WK_.length>1?"поочерёдно проведен в дистальные отделы":"проведен в дистальный отдел"} ${ds}`;
 const suffix=separate.length?`, выполнено измерение ${j(uniq(separate.map(x=>x.kind)).map(MS))}: ${separate.map(x=>`${x.kind} ${NML(x.k)}${x.i==null?"":" "+physLoc(x.k,x.i)} — ${x.v}${sg({...x,sig:FSIG(x.kind,x.v)})}`).join("; ")}`:"";
 t.push(cap(intro+suffix+"."));
 for(const group of groups.values())t.push(physPullbackText(group[0].k,group[0].kind,group));
}
else if(L.length==1){const x=L[0];t.push(cap(`${pre}проводник для измерения давления проведен в дистальный отдел ${sh(WK_[0])}, выполнено измерение ${MS(x.kind)} за областью ${zl(x)} – ${x.v}${sg(x)}.`))}
else{const kinds=uniq(L.map(x=>x.kind)),ds=j(WK_.map(k=>sh(k)));t.push(cap(`${pre}проводник для измерения давления ${WK_.length>1?"поочерёдно проведен в дистальные отделы":"проведен в дистальный отдел"} ${ds}, выполнено измерение ${j(kinds.map(MS))} за областью стенозов: ${L.map(x=>`${NML(x.k)} – ${x.v}${sg(x)}`).join(", ")}.`))}
if(cc){wired=new Set();WV=new Set()}else if(pwK)wired.delete(pwK);if(cc)alternateWires.clear();else if(pwK)alternateWires.delete(pwK);pwK=WK_[WK_.length-1];wired.add(pwK);alternateWires.add(pwK);L.forEach(x=>{if(x.el){const so_=nAll*10+5+(++FQ)*.01;FX.push(()=>{RL(x.el).dataset.so=so_})}});catSys=s0;started=1};
/* 4.21: ротор в стволе — RotaWire проводится в ветвь: выбор в карточке (rwb), иначе ветвь ближайшего стента из ствола, иначе ПМЖВ (ОВ при окклюзии ПМЖВ) */const RWA_={};FX.push(()=>{window.RWA=RWA_});const RWB_=(x,g)=>{const v=x.g?x.g("rwb"):"";let a=null;const i=C2.indexOf(g);for(const u of C2.slice(i+1)){if(u.ev||u.pd||u.ffr||SYc(u)!=g.sys)continue;if(ivKeys(u).includes("tr")){a=needOf(u).find(z=>z=="pm"||z=="ov");if(a)break}}a=a||lmDefault()||"tr";RWA_[x.id]=a;return lmWireTargets().includes(v)?v:a};const ebody=g=>{const x=g.ev,k=x.k,s0=g.sys,wire=wireFor(s0),W2=wire.effective>=2;if(x.t==="gp")observeGP(x.id,x.gpPlan,s0);if(x.t=="ta"||x.t=="bg"){const cc=!sameEntry(s0,catSys);let pre="";let wE=(()=>{const r_=row(k);if(r_&&!k.startsWith("g_")){const o=R(r_),ix=[0,1,2].filter(i=>o.occ&&o.oc[i]);if(o.occ&&(o.ocs||o.ocx))return`проводник 0,014\u0022 проведен через окклюзию в стенте в дистальный отдел ${sh(k)}`;if(ix.length)return`проводник 0,014\u0022 проведен через окклюзию ${sp(ix,k)} ${sh(k)} в дистальный отдел артерии`}return`проводник 0,014\u0022 проведен в дистальный отдел ${sh(k)}`})();
const rs_=!stSys.has(s0)||cc,aN_=JS[s0]?uniq(units.filter(z=>sysOf(z)==s0).flatMap(needOf)):[],w2_=rs_&&aN_.length==2&&aN_.includes(k)&&!wired.has(k)?aN_.find(z=>z!=k):null;if(!cc&&started){
 const needsWire=!wired.has(k),otherNeeds=!alternateWires.has(k);
 if(needsWire!==otherNeeds||needsWire&&!WV.has(k)&&!w2_&&(W2?wired.size:alternateWires.size))wire.choice=true;
}
if(w2_){wE=`первый ${wE}, второй проводник 0,014\u0022 проведен в дистальный отдел ${sh(w2_)}`;wired.add(w2_);stSys.add(s0);PPS[s0]=1}
if(!started)pre=omitStartGuide?cap(wE)+".":`${VIA_} катетер ${guideSize(sz,cat1)} установлен ${initialPlacement(s0)}, ${wE}.`;else if(cc)pre=`Далее, проводниковый катетер ${guideAt(s0)} установлен ${procedurePlacement(s0)}, ${wE}.`;else if(!wired.has(k))pre=`Далее, ${RW_(k)?`проводник 0,014\u0022 повторно проведен в дистальный отдел ${sh(k)}`:W2&&wired.size&&!WV.has(k)&&(!anomalous||!wireBasin(catSys)||wireBasin(catSys)===wireBasin(s0))?wE.replace(/^проводник 0,014/,"второй проводник 0,014"):wE}.`;
if(pre){if(cc||!started||(W2&&!w2_))alternateWires.clear();alternateWires.add(k);if(w2_)alternateWires.add(w2_);t.push(pre);rpoAt(k,s0,"wire");if(w2_)rpoAt(w2_,s0,"wire");if(cc||!started){wired=new Set();WV=new Set()}else if(!W2&&!w2_)wired=new Set();WS(k);if(w2_)WS(w2_)}started=1;catSys=s0;if(x.prim&&ACS[k]&&ACS[k].bg&&oks&&!BGM[k]&&claimImplicitPrimary("bg",k)){const tx=bgTxt(k,ACS[k],s0);t.push(tx);BGM[k]=1;if(ACS[k].bg==="-")rpoAt(k,s0,"bg");else rpoBgEmitted(k,s0);if(x.t==="bg")EVTXT[x.id]=tx}if(x.t=="ta"){const de_=DEAD[x.id],tx=taTxt(x,de_);t.push(tx);rpoAt(k,s0,"ta",x);EVTXT[x.id]=tx;if(de_)EVTXT[de_.id]=tx;observeAspiration(s0,k,x.g);if(x.g&&x.g("tae"))EMB[s0]=x.g("tae")}}else if(x.t=="ra"){const rk=k=="tr"?RWB_(x,g):k,cc=!sameEntry(s0,catSys),wn=`проводник ${x.g("raw")=="e"?"RotaWire Extra Support":"RotaWire Floppy"}`;let pre="";if(!started)pre=omitStartGuide?`${cap(wn)} проведен в дистальный отдел ${sh(rk)}.`:`${VIA_} катетер ${guideSize(sz,cat1)} установлен ${initialPlacement(s0)}, ${wn} проведен в дистальный отдел ${sh(rk)}.`;else if(cc)pre=`Далее, проводниковый катетер ${guideAt(s0)} установлен ${procedurePlacement(s0)}, ${wn} проведен в дистальный отдел ${sh(rk)}.`;else if(!wired.has(rk))pre=`Далее, ${wn} проведен в дистальный отдел ${sh(rk)}.`;else pre=`Проводник заменен на ${wn.slice(10)}.`;if(!cc&&started&&wired.has(rk)!==alternateWires.has(rk))wire.choice=true;if(cc||!started)alternateWires.clear();alternateWires.add(rk);t.push(pre);if(cc||!started)wired=new Set();wired.add(rk);started=1;catSys=s0;const tx=REP(x,raTxt(x));t.push(tx);EVTXT[x.id]=pre+" "+tx}else if(x.t=="pf"){const tx=REP(x,pfTxt(x));t.push(tx);EVTXT[x.id]=tx;if(x.g("t_pap")==="1"&&rpoTrace.has(k)){rpoTrace.get(k).closed=true;rpoTrace.get(k).dilationClosed=true}}else if(x.t=="ca"){const tx=REP(x,caTxt(x));t.push(tx);EVTXT[x.id]=tx}else if(x.t=="ac"){
 if(!unresolvedAccessOstium(x.d)){
 const replacesInitial=x.g("adx")==="r"&&(x.g("ara")===""||+x.g("ara")===lastKagSite.site);
 if(extraKag&&!anomalous&&!started&&!replacesInitial){
  t.push(`${VIA_} катетер ${guideSize(sz,cat1)} установлен ${initialPlacement(initialPciBasin)}.`);
  started=1;catSys=initialPciBasin;
 }
 const tx=acTxt(x);t.push(tx);EVTXT[x.id]=tx.replace(/\u2063/g,"")}
}else if(x.t=="nr"){const tx=REP(x,nrTxt(x,s0));t.push(tx);EVTXT[x.id]=tx}else if(x.t=="de"){EMB[s0]="y";if(DEPD[x.id])deB(x);else{const tx=REP(x,deTxt(x));t.push(tx);EVTXT[x.id]=tx}}else if(x.d&&x.d.dataset.nrof&&EVL.some(z=>z.id==x.d.dataset.nrof&&z.t=="de")){const de_=EVL.find(z=>z.id==x.d.dataset.nrof);EVTXT[x.id]=EVTXT[de_.id]||""}else{const tx=gpTxt(x,!started);t.push(tx);EVTXT[x.id]=tx}if(x.el){const so_=nAll*10+5+(++FQ)*.01;FX.push(()=>{RL(x.el).dataset.so=so_})}};
const ENDX=new Set();C2.forEach((u,ci)=>{OWNSCOPE=unitIdentity(u);const s=SYc(u),nx=C2[ci+1],record=wireBasins.length===2&&!wireOverride?wireText[wireBasin(s)]:null,at=t.length,gpWas=GP0;try{if(!u.ev)ENDX.delete(s);if(u.pd){CURS="pd";if(started&&sameEntry(catSys,s)&&u.pd.every(e=>reach(e.tr1?e.tb:e.k))!==u.pd.every(e=>[...alternateWires].some(w=>ancOf(w).includes(e.tr1?e.tb:e.k))))wireFor(s).choice=true;if(started&&sameEntry(catSys,s)&&u.pd.every(e=>reach(e.tr1?e.tb:e.k))){writePlacedPD(u.pd,s)}else(PDQ[s]=PDQ[s]||[]).push(u.pd);return}CURS=u.ffr?"f":u.ev?u.ev.t:u.bap?"bap":u.bi>=0?"b"+u.bi:"s"+u.L[0].sq;if(u.ffr)fbody(u);else if(u.ev)ebody(u);else{if(controlOrder)delete posD[s];body(u,ci);CURS="iv";if(!JS[s]&&!u.bap)t.push(ivc(uniq(ivKeys(u)),u.L.length+(u.X||[]).length));CURS="f";{const FCs=u.L.concat(u.X||[]).filter(e=>e.fc).sort((a,b)=>(a.on||0)-(b.on||0)),KD=[];FCs.forEach(e=>{const g=KD.find(z=>z.kd==e.fc.kd);if(g)g.L.push(e);else KD.push({kd:e.fc.kd,L:[e]})});KD.forEach(G=>{const nm=G.kd=="ФРК"?ab("ФРК","фракционного резерва кровотока"):ab("МРК","моментального резерва кровотока"),kkOf=e=>e.tr1?e.tb:e.xt?e.xb:e.k,pwOf=kk=>FF.some(x=>x.k==kk)||B.some(b=>b.bfr&&b.bs==kk),R_=f=>f.on&&f.g!=null?(f.g?"оптимальный":"субоптимальный")+" результат":"";
if(G.L.length==1){const e=G.L[0],f=e.fc,kk=kkOf(e);t.push(`${pwOf(kk)?"Выполнено":`Проводник для измерения давления проведен в дистальный отдел ${sh(kk)}, выполнено`} контрольное измерение ${nm} после стентирования – ${f.v}${R_(f)?" ("+R_(f)+")":""}.`);return}
const ks=G.L.map(kkOf),np=ks.filter(k=>!pwOf(k)),rs=[...new Set(G.L.map(e=>R_(e.fc)))],one=rs.length==1;t.push(`${np.length?`Проводник для измерения давления ${np.length>1?"поочерёдно проведен в дистальные отделы "+j(np.map(sh)):"проведен в дистальный отдел "+sh(np[0])}, выполнено`:"Выполнено"} контрольное измерение ${nm} после стентирования (${G.L.map(e=>`${sh(kkOf(e))} – ${e.fc.v}${!one&&R_(e.fc)?", "+R_(e.fc):""}`).join(one?", ":"; ")}${one&&rs[0]?"; "+rs[0]:""}).`)})}}
if(controlOrder)performedSteps.push(u);CURS=null;OWNSCOPE=null;if((!nx||SYc(nx)!=s)&&!ENDX.has(s))endSys(s);else if(!u.ffr&&nx?.ffr&&!C2.slice(ci+1).some(x=>!x.ffr&&SYc(x)==s)){const U=controlUnits(s),n_=anomalous?U.flatMap(x=>x.L.concat(x.X||[])).filter(e=>!e.bap&&!e.fail&&!e.recan&&done.includes(e)).length:U.filter(x=>!x.bap).reduce((a,x)=>a+x.L.length+(x.X||[]).length,0);if(JS[s]&&n_)CURS="iv";if(JS[s]&&n_)t.push(ivc(aOrd(uniq(U.filter(x=>!x.bap).flatMap(ivKeys))),n_));CURS=null;if(n_)t.push(`Позиционирование и раскрытие ${PLF(n_,"стента","стентов")} адекватное.`);posD[s]=1}}finally{if(record){
 if(postCActive&&GP0&&!gpWas){for(const [i,basin] of [...postCWireAt].sort((a,b)=>b[0]-a[0])){postCWireAt.delete(i);postCWireAt.set(i+1,basin)}postCWireAt.set(0,wireBasin(s));for(let i=at+1;i<t.length;i++)postCWireAt.set(i,wireBasin(s));record.push(t[0],...t.slice(at+1))}
 else{if(postCActive)for(let i=at;i<t.length;i++)postCWireAt.set(i,wireBasin(s));record.push(...t.slice(at))}
 if(rpoTrace.size){
  const moved=postCActive&&GP0&&!gpWas,start=record.length-(t.length-at);
  if(moved){rpoProjection.set(TAR[0],{record,i:start});for(let i=at+1;i<t.length;i++)rpoProjection.set(TAR[i],{record,i:start+i-at});}
  else for(let i=at;i<t.length;i++)rpoProjection.set(TAR[i],{record,i:start+i-at});
 }
}}});
OWNSCOPE=null;Object.keys(PDQ).forEach(flushPD);
rpoApply();
schedulePostC();
SEM.overlap=STENT_OVERLAP.snapshot(overlapNeighbors,overlapApplied);
// A treated interanastomotic site can be the only lesion in a sequential graft.
const seqHasLesion=(k,min=1)=>k.startsWith("g_")&&!!(SQ(k.slice(2))?.L.some(x=>x.oc||x.sv>=min||x.av>=min));
const E0=EA.filter(e=>!(dxR(e)&&!(()=>{try{const r_=row(e.k);if(!r_)return false;const o_=R(r_);return o_.v.some(v=>v!=null&&v>=70)||!!o_.occ||!!o_.th||seqHasLesion(e.k,70)}catch(_){return false}})())&&!(e.bap&&(()=>{const r_=row(e.k);if(!r_)return false;const o_=R(r_);return !LES(o_).length&&!isOc(o_)&&!(e.k.startsWith("g_")&&!isNaN(o_.va))&&!seqHasLesion(e.k)})())),keys=uniq([...(E0.length?E0:EA)].sort((a,b)=>hscore(a)-hscore(b)).map(e=>e.k));
const dep=SEM.op.dep||"отделение", finalAccesses=ACL();
t.push(`Процедура завершена. ${finalAccesses.length>1?ACFIN(finalAccesses):sutOn()?"Интродьюсер подшит к коже. Наложена асептическая повязка.":fem_as()?"Интродьюсер удален, гемостаз устройством AngioSeal. Наложена асептическая повязка.":"Интродьюсер удален. Гемостаз. Наложена асептическая давящая повязка."} ${NRANY?"":"Без осложнений. "}`+(!oks&&/ОРИТ/i.test(dep)?`Для динамического наблюдения и лечения пациент${fem?"ка":""} переводится в ${dep.trim()}.`:`Пациент${fem?"ка переведена":" переведен"} в ${dep}.`));
AS=null;CURS=null;
const h2=SEM.op.hep2||hep;
{for(let i=0;i<t.length;i++){if(typeof t[i]!="string"||!t[i].endsWith("\u2063"))continue;let j=i+1;while(j<t.length&&!t[j])j++;if(j<t.length&&typeof t[j]=="string"&&/^Далее, (?!проводниковый)/.test(t[j])){t[i]=t[i].replace(/\.\u2063$/,",");t[j]=t[j].slice(7)}else t[i]=t[i].replace(/\u2063$/,"")}/* 4.21: «…заменен на проводник 0,014". Далее, проводник 0,014" проведен в…» → «…заменен на проводник 0,014", который проведен в…» */for(let i=0;i<t.length;i++){if(typeof t[i]!="string"||!t[i].endsWith("RotaWire заменен на проводник 0,014\u0022."))continue;let j=i+1;while(j<t.length&&!t[j])j++;if(j<t.length&&typeof t[j]=="string"&&/^Далее, проводник 0,014\u0022 проведен /.test(t[j])){t[i]=t[i].slice(0,-1)+", который "+t[j].slice(24);t[j]=""}}const commonTail=(h2&&!(ST2&&extraKag&&h2===hep)?`Суммарная гепаринизация – ${h2} тыс. ЕД гепарина.\n\n`:"")+recs(1);
if(document.querySelector('.draft14')){
 const begin=anomalous||ST2?'':`${VIA_} катетер ${sz}F ${cat1} установлен в устье левой коронарной артерии (ЛКА), `;
 const last=t.findIndex(x=>typeof x==="string"&&x.startsWith("На контрольной ангиограмме"));
 const tail=last>=0?t.slice(last).filter(Boolean).join(" ")+"\n\n"+commonTail:"";
 const imagingPre=IM?new Map(IVL.filter(x=>x.ph==="pre").flatMap(g=>g.ks.map(k=>[k,g]))):new Map();
 function formatGroup(keys){
   // genT restores its abbreviation state after this pass. Store group strings now.
   return formatIV(keys);
 }
 const draft=$('.draft14');
 const model=(()=>{try{return JSON.parse(draft.dataset.model)}catch(_){return null}})();
 const imagingGroups=[];
 if(model&&imagingPre.size){
   const route=window.DUAL_ROUTE_KEYS?.(model.route);
   if(route){
    const stages=model.order.filter(k=>k==="dist"||k==="prox"),[first,lastStage]=stages;
    const [,base,side,other]=route,d=model.inv?base:side;
    const late=model.wires==="2"?(lastStage==="dist"?d:other):null;
    const sets=[...new Set(imagingPre.values())];
    for(const g of sets){
     const groups=new Map();
     for(const k of g.ks){
      const choice=ivChoice(k),stage=k===late?lastStage:first,after=choice==="after"||choice!=="before"&&g.after;
      const custom=Boolean(choice&&choice!=="after"&&choice!=="before");
      const key=[stage,after,custom].join("|"),x=groups.get(key)||{keys:[],stage,after,custom};
      x.keys.push(k);groups.set(key,x);
     }
     for(const x of groups.values()){
      const anchors=x.keys.map(k=>[k,g.anchors.find(([key])=>key===k)?.[1]||[]]);
      const sharedAnchors=anchors.length?anchors[0][1].filter(id=>anchors.every(([,ids])=>ids.includes(id))):[];
      const refs=new Set([model.sharedRef,model.distRef,model.proxRef].filter(Boolean).map(String));
      const anchoredPrep=E.filter(e=>refs.has(String(e.sq))&&sharedAnchors.includes(e.sq)&&pbOf(e).b)
       .flatMap(e=>Object.keys(cvr(e)));
      imagingGroups.push({...x,text:formatGroup(x.keys),unsupported:g.sys!=="L",anchoredPrep:[...new Set(anchoredPrep)]});
     }
    }
   }
 }
 FX.push(()=>{window.DUAL_STANDARD={begin,tail,lead:NK?H0_:"",imagingGroups,dualPostIV}});
}
// A diagnostic result may be independently valid even when the procedure
// cannot be narrated. Build its own full field with no unsupported PCI
// synopsis, rather than copying the clinical preview of a broken route.
if(anomalous){
 const supported=!!(!diagnosticOnly&&!anomalyRouteIssue&&started&&t.some(x=>x&&String(x).trim()));
 writeDiagnosis(supported?h:factualKagHeader,supported);
}
// Раскрываем обозначения по итоговому порядку текста ЧКВ.
if(LS.pz?.lvga){
 const renderPciMammary=mammaryMentions();
 if(ST2)renderPciMammary(GEN.o1||"");
 t.forEach((text,i)=>{if(text)t[i]=renderPciMammary(text)});
}
const formatBody=s=>s.replace(/атм\. \(/g,"атм (").replace(/(\S) {2,}мм(?![а-яё])/g,"$1 ___ мм");
let pciBody="";const cellOffsets=[],ownPciOffsets=[];
t.forEach((line,i)=>{
 if(!line)return;
 if(pciBody)pciBody+=" ";
 const step=TKR[i];
 if(step)for(const token of step)cellOffsets.push({...token,from:pciBody.length+token.at,to:pciBody.length+token.at+token.len});
 const start=pciBody.length;pciBody+=line;
 const owner=TAR[i],rpoKey=owner?.rpoSources?.length?":rpo:"+JSON.stringify([...owner.rpoSources].sort()):"";
 if(owner&&(owner.key||rpoKey)&&owner.raw===line)ownPciOffsets.push({key:(owner.key||"observation")+rpoKey,from:start,to:pciBody.length});
});
if(anomalyRouteIssue){
 rpoPreview.clear();
 pciBody="";cellOffsets.length=0;ownPciOffsets.length=0;
 for(const k of Object.keys(EVTXT))delete EVTXT[k];
}
// Only a directly observed grade in the actual sequence qualifies for
// export. A renderer fallback or a plan that was never performed is pending.
exportProof.gpPending=exportProof.gpPending.filter(id=>!appliedGp.has(id)||anomalyRouteIssue);
for(const [id,p] of gpPlans)p.pending=exportProof.gpPending.includes(id);
exportProof.routeIssue=anomalyRouteIssue;
exportProof.procedure=!!(!diagnosticOnly&&!anomalyRouteIssue&&started&&pciBody.trim());
const op_=anomalyRouteIssue?"":formatBody(pciBody)+"\n\n"+commonTail;
let pciPrefix="";
if(anomalyRouteIssue){put("o2",ST2?GEN.o1:"");}
else if(ST2){let title=GEN.o6||"";if(gRightTarget()||LS.pz?.lvga)for(const g of grafts().filter(x=>x.t==="МКШ"))title=title.split(gNm(g.k,1,1,true)).join(gNm(g.k,1,1,false));const hd_=title.replace(/ \(\d+ стент[а-я]*\)/,"").replace(/\.$/,"").replace(/,? с измерением [^,]*$/,"").replace(/ с ротационной атерэктомией/g,"").replace(/ под контролем (ВСУЗИ|ОКТ)( и (ВСУЗИ|ОКТ))?/g,"").toUpperCase().replace(/ И /g," и ");ST2T_=op_;FX.push(()=>{window.ST2T=op_});pciPrefix=(GEN.o1||"")+"\n\n"+hd_+"\n\n";put("o2",pciPrefix+op_)}else if(NK){/* 4.27: 2 этап без описания КАГ — вводная часть и сразу «Проводниковый катетер…» */ST2T_=op_;FX.push(()=>{window.ST2T=op_});pciPrefix=extraKag?"":H0_+"\n\n";put("o2",pciPrefix+op_)}else put("o2",op_);
 if(ST2&&GEN.o2.startsWith(GEN.o1+"\n\n"))for(const item of ownParts.o1)ownParts.o2.push({...item,key:"combined:"+item.key});
 for(const x of ownPciOffsets)rangeOwn("o2",x.key,pciPrefix+formatBody(pciBody.slice(0,x.from)),pciPrefix+formatBody(pciBody.slice(0,x.to)));
 // Hemostasis/recommendations are a distinct source, not a stent/event ordinal.
 rangeOwn("o2","pci-tail:"+JSON.stringify(finalAccesses.map(x=>[x.owner,x.site,!!x.as,!!x.sut])),pciPrefix+formatBody(pciBody)+"\n\n",pciPrefix+op_);
 for(const {from,to,seq,key,kind} of cellOffsets){
  const prefix=normalizeProtocolText(pciPrefix+formatBody(pciBody.slice(0,from)));
  const through=normalizeProtocolText(pciPrefix+formatBody(pciBody.slice(0,to)));
  if(GEN.o2.slice(0,through.length)===through&&through.startsWith(prefix)&&through.length>prefix.length)
   cellRanges.push({seq,key,kind,from:prefix.length,to:through.length});
 }
}{const v=GEN.o2||"",Rg=[],SC={};let cur=(ST2||NK)&&ST2T_?Math.max(0,v.length-ST2T_.length-2):0,ni=0;const WIRE=/^(Через ранее установленный|Проводниковый катетер|Далее, проводник|Далее, проводниковый|Первый проводник|Второй проводник)/;t.forEach((x,i)=>{if(!x)return;const q=String(x).replace(/атм\. \(/g,"атм (").trim(),key=TSR[i];let a=v.indexOf(q,cur);if(a<0){const h=q.slice(0,Math.min(40,q.length));a=v.indexOf(h,cur);if(a<0)return;const e_=v.indexOf(". ",a+h.length);Rg.push([a,e_<0?a+h.length:e_+1,key&&!WIRE.test(q)?key:null]);cur=a+h.length;return}if(key&&!WIRE.test(q))Rg.push([a,a+q.length,key]);cur=a+q.length});{const elOf=k=>k[0]=="s"?$(`.srow .ent[data-seq="${k.slice(1)}"]`):(B[+k.slice(1)]||{}).el,ks=uniq(Rg.map(r=>r[2]).filter(k=>/^s\d/.test(k||""))),used=new Set();ks.forEach(k=>{const el=elOf(k);if(el&&el.dataset.sc!=null&&el.dataset.sc!==""&&!used.has(+el.dataset.sc)){SC[k]=+el.dataset.sc;used.add(SC[k])}});ks.forEach(k=>{if(SC[k]!=null)return;let i=0;while(used.has(i))i++;SC[k]=i;used.add(i);const el=elOf(k);if(el)FX.push(()=>{RL(el).dataset.sc=i})})};const BF_={};B.forEach((b,i)=>{if(b.el)BF_[b.el.dataset.seq]="b"+i});FX.push(()=>{window.SEGS=RLZ({o2:{v,R:Rg,SC}});window.SEGSC=SC;window.SEGBF=BF_})}
const FK2=on("frk")&&MVAL("ФРК"),MK2=on("mrk")&&MVAL("МРК"),meas=FK2&&MK2?"измерением ФРК и МРК":FK2?"измерением ФРК":MK2?"измерением МРК":"",imx=[on("ivus")?"ВСУЗИ":"",on("oct")?"ОКТ":""].filter(Boolean).join(" и "),exs=[meas,imx].filter(Boolean);
putSeparate("o4",cap(tlp(1,($$("#evts .evt[data-t=ra]").length?" с ротационной атерэктомией":"")+(imx?" под контролем "+imx:"")))+(meas?" с "+meas:""));
// эпикриз
const tp=$("#oksT").value,cl=oks?(tp=="n"?"нестабильной стенокардии":tp=="b"?"острого коронарного синдрома без подъема сегмента ST":tp=="i"?"острого инфаркта миокарда без подъема сегмента ST":"острого коронарного синдрома с подъемом сегмента ST"):"стенокардии";
const gInf=k=>{
 const o=R($(`.grow[data-k=${k}]`)),oci=[0,1,2].filter(i=>o.occ&&o.oc[i]),vs=[0,1,2].filter(i=>o.v[i]!=null&&!oci.includes(i)).map(i=>o.v[i]),ois=o.occ&&o.ocs,mxb=vs.length?Math.max(...vs):0;
 if(!isNaN(o.va))vs.push(o.va);
 const Q=SQ(k.slice(2)),sqp=[],seqSites=[];
 // Preserve the actual named lesion and its percentage, not only the graft-wide maximum.
 // As in the graft description, an occlusion stops downstream visualisation.
 if(Q&&!(oci.length||ois||(o.occ&&o.oost))){
  if(o.va>0)seqSites.push("анастомоз с "+BNm(Q.ns[0])+" стенозирован до "+o.va+"%");
  for(const [idx,x] of Q.L.entries()){
   const site=BNm(Q.ns[idx])+"–"+BNm(x.k);
   if(x.oc){const text="окклюзия межанастомозного сегмента "+site;sqp.push(text);seqSites.push(text);break}
   if(!isNaN(x.sv)){vs.push(x.sv);if(x.sv>0)seqSites.push("межанастомозный сегмент "+site+" стенозирован до "+x.sv+"%")}
   if(!isNaN(x.av)){vs.push(x.av);if(x.av>0)seqSites.push("анастомоз с "+BNm(x.k)+" стенозирован до "+x.av+"%")}
  }
 }
 return{o,thirds:[0,1,2].filter(i=>o.v[i]!=null&&!oci.includes(i)),Q,seqSites,sqp,mxb,an:isNaN(o.va)?null:o.va,at:gtype(k.slice(2))=="МКШ"?"анастомоза":"дистального анастомоза",mx:vs.length?Math.max(...vs):0,occ:oci.length||ois||(o.occ&&o.oost),occT:o.ot=="a"&&oks?"острая":"хроническая",fr:o.fr,mr:o.mr,phys:o.phys,ois,sth:o.stn&&o.th&&o.ths,th:o.th&&!o.ths,rs:o.stn&&o.rs?(o.rv||"?"):""};
};
const lesE=aOrd(uniq(keys.flatMap(k=>[k,...(E0.length?E0:E).filter(e=>e.k==k&&e.tr1&&e.tb).map(e=>e.tb),...(E0.length?E0:E).filter(e=>e.k==k&&e.xt&&e.xb).map(e=>e.xb)]).concat([...treatedLowTimi.keys()]).filter(k=>k&&(k.startsWith("g_")||INFO[k]))));
// Фильтр эпикриза работает по поражениям. Замер одной трети не меняет оценку другой.
const epicThreshold=k=>k==="tr"?50:70;
const epicMeasure=({kind,v})=>physValue({kind,v});
const epicSigned=x=>x.pullback?x.kind+" "+x.v+" – "+pbSigText(x):epicMeasure(x);
const epicNote=L=>L.map(epicSigned).join("; ");
const epicTreated=k=>new Set((E0.length?E0:EA).flatMap(e=>e.k===k?e.ix||[]:e.tr1&&e.tb===k?[0,1,2].filter(i=>i<=e.tt):e.xt&&e.xb===k?[0,1,2].filter(i=>i<=e.xtt):[]));
const epicFindings=(k,o,thirds)=>{
 const threshold=epicThreshold(k);
 const readings=o.phys??[{kind:"ФРК",v:frv(o.fr),i:null},{kind:"МРК",v:frv(o.mr),i:null}];
 const valid=readings.filter(({kind,v})=>FSIG(kind,v)!=null);
 const ordinary=valid.filter(x=>!x.pullback),local=ordinary.filter(x=>x.i!=null),general=ordinary.filter(x=>x.i==null);
 const pullback=physCompact(valid).filter(x=>x.pullback);
 if(pullback.length){
  // The compact pullback result describes the vessel. Never use its presence to move ordinary readings to another lesion.
  const entries=thirds.filter(i=>o.v[i]!=null&&o.v[i]>0),treated=epicTreated(k);
  let picked=entries.filter(i=>o.v[i]>=threshold||treated.has(i)||local.some(x=>x.i===i));
  if(!picked.length&&entries.length)picked=[entries.reduce((a,b)=>o.v[a]>=o.v[b]?a:b)];
  const listed=uniq(picked.concat(local.map(x=>x.i))).sort((a,b)=>a-b);
  const bindGeneral=listed.length===1&&picked.length===1&&!local.length;
  const glue="стенозирован"+(k.startsWith("g_")?"":AGR(k,"","а"))+" до ";
  let count=0;
  const parts=listed.map(i=>{
   const at=local.filter(x=>x.i===i).concat(bindGeneral?general:[]);
   const note=at.length?" ("+epicNote(at)+")":"";
   if(!picked.includes(i))return "измерение "+physLoc(k,i)+note;
   return physLoc(k,i)+(count++?" — до ":" "+glue)+o.v[i]+"%"+note;
  });
  const loose=bindGeneral?[]:general;
  // A single anatomical lesion with pullback alone retains the established compact bracket format.
  if(picked.length===1&&listed.length===1&&!ordinary.length)return [parts[0]+" ("+epicNote(pullback)+")"];
  if(loose.length)parts.push(epicNote(loose));
  const summary="При протяжке по "+pbName(k)+": "+epicNote(pullback);
  if(!parts.length)return [summary.charAt(0).toLowerCase()+summary.slice(1)];
  return [parts.join(", ")+". "+summary];
 }
 const candidates=uniq(thirds.concat(local.map(({i})=>i))).sort((a,b)=>a-b);
 const groups=local.length?candidates.map(i=>[i]):lkG(o).map(g=>g.filter(i=>candidates.includes(i))).filter(g=>g.length);
 const single=groups.length<=1;
 const result=groups.flatMap(ix=>{
  const values=ix.map(i=>o.v[i]).filter(pct=>pct!=null&&pct>0);
  const specific=local.filter(x=>ix.includes(x.i));
  const at=specific.length?specific:single?general:[];
  if(!at.length&&!values.some(pct=>pct>=threshold))return [];
  return [{ix,values,at}];
 });
 const lines=result.map(({ix,values,at})=>{
  const loc=result.length>1||at.some(x=>x.i!=null)?" "+(ix.length===1?physLoc(k,ix[0]):sp(ix,k)):"";
  const extent=values.length?" до "+(values.length===1?values[0]:rngE(values))+"%":"";
  const positive=at.some(({kind,v})=>FSIG(kind,v)),negative=at.some(({kind,v})=>!FSIG(kind,v));
  const note=at.length?" ("+epicNote(at)+(positive&&negative?"; результаты расходятся":"")+")":"";
  if(!values.length&&at.length)return (at.some(x=>x.i!=null)?"измерение "+physLoc(k,ix[0])+note:epicNote(at));
  return "стеноз"+loc+extent+note;
 });
 const extra=general.filter(x=>!result.some(g=>g.at.includes(x)));
 if(extra.length)lines.push(epicNote(extra));
 return lines;
};
// A sequential graft has distinct proximal conduit, first anastomosis, each
// interanastomotic segment and subsequent anastomosis. Only ordinary local
// indices have a selected proximal/middle/distal third; a pullback spans the graft.
const epicSequential=(k,i,valid)=>{
 const o=i.o,ordinary=valid.filter(x=>!x.pullback),local=ordinary.filter(x=>x.i!=null),general=ordinary.filter(x=>x.i==null),pullback=valid.filter(x=>x.pullback);
 const entries=i.thirds.filter(t=>o.v[t]>0),sites=uniq(entries.concat(local.map(x=>x.i))).sort((a,b)=>a-b);
 let count=0;
 const parts=sites.map(t=>{
  const at=local.filter(x=>x.i===t),note=at.length?" ("+epicNote(at)+")":"";
  return entries.includes(t)?physLoc(k,t)+(count++?" — до ":" стенозирован до ")+o.v[t]+"%"+note:"измерение "+physLoc(k,t)+note;
 });
 parts.push(...i.seqSites);
 if(general.length)parts.push("измерение по шунту: "+epicNote(general));
 return {parts,pullback};
};
const les=lesE.map(k=>{
 const G=k.startsWith("g_"),i=G?gInf(k):INFO[k],p=[];let seqPullback=[];
 if(G){
  const readings=i.phys??[{kind:"ФРК",v:frv(i.fr)},{kind:"МРК",v:frv(i.mr)}];
  const valid=physCompact(readings.filter(({kind,v})=>FSIG(kind,v)!=null));
  const localized=valid.some(x=>x.pullback||x.i!=null);
  const anTreated=(E0.length?E0:EA).some(e=>e.k===k&&e.ean&&!e.sqx);
  if(i.Q){
   const seq=epicSequential(k,i,valid);p.push(...seq.parts);seqPullback=seq.pullback;
  }else if(localized){
   const parts=epicFindings(k,i.o,i.thirds);
   // A narrowed anastomosis is distinct from a native segment reading.
   if(i.an>0&&(i.an>=epicThreshold(k)||anTreated||!i.mxb||epicTreated(k).size===0))p.push("стеноз "+i.at+" до "+i.an+"%");
   if(!i.thirds.some(t=>i.o.v[t]>0)&&i.an==null&&i.mx>0)p.push("стеноз до "+i.mx+"%");
   p.push(...parts);
  }else{
   if(i.an!=null){
    if(i.mxb>=epicThreshold(k))p.push("стеноз до "+i.mxb+"%");
    if(i.an>0&&(i.an>=epicThreshold(k)||anTreated))p.push("стеноз "+i.at+" до "+i.an+"%");
   }else if(i.mx>=epicThreshold(k))p.push("стеноз до "+i.mx+"%");
   if(valid.length){
    if(!p.length&&i.mx>0)p.push(i.an===i.mx?"стеноз "+i.at+" до "+i.mx+"%":"стеноз до "+i.mx+"%");
    const note=epicNote(valid);if(p.length===1)p[0]+=" ("+note+")";else p.push(note);
   }
  }
 }else{
  const {o,thirds}=i.epic;
  const findings=epicFindings(k,o,thirds);
  if(findings.length)p.push(...findings.slice(0,-1),findings.at(-1)+(i.dz||""));
 }
 if(i.ois)p.push("тромботическая окклюзия стента");
 else if(i.ocr)p.push("окклюзирующий рестеноз стента");
 else if(i.occ){
  const site=i.ocP&&i.epic?.oc.length?(i.epic.o.oost?" от устья":" "+sp(i.epic.oc,k)):"";
  p.push((i.occD===""?"окклюзия":i.occT+" окклюзия")+site+(p.length?"":(i.dz||"")));
 }
 if(i.sqp?.length&&!(G&&i.Q))p.push(...i.sqp);
 if(i.sth)p.push("признаки пристеночного тромбоза стента");
 if(i.th)p.push("пристеночный тромбоз");
 if(num(i.rs)>=epicThreshold(k))p.push("рестеноз стента до "+i.rs+"%");
 if(treatedLowTimi.has(k))p.push(treatedLowTimi.get(k));
 const name=G?(i.Q?cap(gNm(k.slice(2),0,0)):gNm(k.slice(2),0,1)):k=="tr"?"ствол ЛКА":BNm(k);
 if(G&&i.Q){
  const summary=seqPullback.length?epicNote(seqPullback):"";
  if(!p.length)return summary?name+": при протяжке "+summary:"";
  return name+": "+p.join(", ")+(summary?". При протяжке по "+pbName(k)+": "+summary:"");
 }
 if(i.occD===""&&p.includes("окклюзия")){
  p.splice(p.indexOf("окклюзия"),1);
  return "окклюзия "+name+(p.length?", "+p.join(", "):"");
 }
 return p.length?name+(p[0].startsWith("в ")?" ":" – ")+p.join(", "):"";
}).filter(Boolean).join("; ");
const cs=cnSEL();
putSeparate("o5",`Учитывая клиническую картину ${cl}${on("str")&&!oks?" с положительным стресс-тестом":""}, данные инструментальных методов обследования, результат коронарной ангиографии${les?" ("+les.replace(/ \((диаметр [^)]*)\)/g,", $1")+")":""}, коллегиально с ${j(cs)} принято решение об эндоваскулярной реваскуляризации в бассейне ${(()=>{const keys0=uniq(lesE.filter(k=>k.startsWith("g_")||EA.some(e=>e.k==k)||(INFO[k]&&(INFO[k].mx||INFO[k].occ)))),keys=keys0.length?keys0:uniq(EA.map(e=>e.k));if(!keys.length)return"___";const ira=oks&&tp=="s"?keys.filter(k=>INFO[k]&&INFO[k].occ&&INFO[k].occT=="острая"):[],rest=keys.filter(k=>!ira.includes(k));return oks&&tp=="s"?"инфаркт-зависимой "+j((ira.length?ira:keys.slice(0,1)).concat(ira.length?rest:keys.slice(1)).map(k=>sh(k))):j(keys.map(k=>sh(k)))})()}.`)}
