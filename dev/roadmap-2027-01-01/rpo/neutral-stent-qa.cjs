const a=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const {browser,fixture,lesion,sr,bg,implant,outputs,native,issues}=require('./fixture.cjs');
const accepted=process.argv[2],candidate=process.argv[3],out=process.argv[4];
const prior=process.argv[5]?JSON.parse(fs.readFileSync(process.argv[5])).evidence:null;
const cases=[
 ['acute-PM-proximal-old-middle-none',{k:'pm',oc:[0],old:[1],post:'n'},true],
 ['acute-PM-proximal-old-middle-weak',{k:'pm',oc:[0],old:[1],post:'w'},true],
 ['acute-PM-proximal-old-middle-good',{k:'pm',oc:[0],old:[1],post:'s'},true],
 ['acute-OV-middle-old-distal',{k:'ov',oc:[1],old:[2],post:'n'},true],
 ['acute-RCA-proximal-old-middle-distal',{k:'pka',oc:[0],old:[1,2],post:'n'},true],
 ['acute-PM-proximal-old-middle-RS65',{k:'pm',oc:[0],old:[1],rs:65},false],
 ['acute-PM-proximal-old-middle-RS-blank',{k:'pm',oc:[0],old:[1],rs:''},false],
 ['chronic-PM-proximal-old-middle',{k:'pm',oc:[0],old:[1],type:'c'},false],
 ['acute-PM-middle-old-proximal',{k:'pm',oc:[1],old:[0]},false],
 ['acute-PM-middle-old-middle',{k:'pm',oc:[1],old:[1]},false],
 ['acute-PM-in-stent',{k:'pm',oc:[1],old:[1],ins:true},false],
 ['acute-PKA-old-stent-thrombus',{k:'pka',oc:[0],old:[1],th:true},false],
 ['acute-PM-no-old',{k:'pm',oc:[0]},false],
];
const negative=/без признаков рестеноза и тромбоза/;
async function record(b,file,x){const p=await fixture(b,file);try{
 await lesion(p,x);
 const k=x.k,r=p.locator('.row[data-k="'+k+'"]');
 if(x.post)await r.locator('.post').selectOption(x.post);
 if(x.ins)await r.evaluate(r=>{$('.ocs',r).checked=true;upd()});
 if(x.th)await r.evaluate(r=>{$('.thr',r).checked=true;$('.ths',r).checked=true;upd()});
 if(x.type!=='c'&&!x.ins)await bg(p,k,'+',90);
 await implant(p,k);
 const o=await outputs(p),row=await r.evaluate(r=>R0(r));
 return {o,row};
 }finally{await p.context().close()}}
(async()=>{const b=await browser(),evidence=[];try{for(const [name,x,want] of cases){const cached=prior?.find(v=>v.name===name);const old=cached?{o:cached.old}:await record(b,accepted,x),now=await record(b,candidate,x);
 if(want){a.match(old.o[0],negative,name+' precondition');a.doesNotMatch(now.o[0],negative,name+' neutral');a.match(now.o[0],/визуализиру(?:ется установленный ранее стент|ются установленные ранее стенты)/);a.equal(now.o[1],old.o[1],name+' PCI changed');a.match(now.o[2],/состояние после стентирования/i);a.doesNotMatch(now.o[2],negative);a.equal(now.o[0],old.o[0].replace(' без признаков рестеноза и тромбоза',''),name+' exact KAG neutral delta');a.equal(now.o[2],old.o[2].replace(/, стент(?:ы)? без признаков рестеноза и тромбоза/,''),name+' exact conclusion neutral delta');for(const i of [1,3,4,5])a.equal(now.o[i],old.o[i],name+' exact output '+(i+1));}else a.deepEqual(now.o,old.o,name+' all six fields');
 evidence.push({name,want,old:old.o,new:now.o,changed:old.o.map((t,i)=>now.o[i]!==t?i+1:null).filter(Boolean),row:now.row});console.log('PASS',name,evidence.at(-1).changed.join(','));
 }}finally{await b.close()}a.deepEqual(issues,{js:[],http:[]});const sha=crypto.createHash('sha256').update(fs.readFileSync(candidate)).digest('hex');fs.writeFileSync(out,JSON.stringify({sha,bytes:fs.statSync(candidate).size,passed:evidence.length,issues,evidence},null,2));console.log('TOTAL',evidence.length,'QA',sha)})().catch(err=>{console.error(err);process.exitCode=1});
