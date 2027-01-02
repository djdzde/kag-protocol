const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{pathToFileURL}=require("node:url");
const {chromium}=require("playwright");
const {errors,add,setEvent}=require("../01-wires/qa.cjs");
const candidate=process.env.KAG,base=process.env.BASE,out=process.env.QA_OUT;
if(!candidate||!base||!out)throw Error("KAG BASE QA_OUT required");
fs.mkdirSync(out,{recursive:true});
const ov={artery:"ov",origin:"right-sinus",ostium:"separate"},rca={artery:"pka",origin:"left-sinus",ostium:"separate"};
const menu=p=>p.locator("#kag-anomaly-editor"),picker=p=>p.locator("#kag-anomaly-toggle"),pane=p=>p.locator("#evpop");
const result=p=>p.locator("#o2").inputValue(),copy=p=>p.locator("[data-c=o2]");
const snapshot=p=>p.evaluate(()=>({six:[1,2,3,4,5,6].map(i=>$("#o"+i).value),reason:[1,2,3,4,5,6].map(i=>ClinicalExport.reason("o"+i)),hidden:{GENFB:window.GENFB||0,ERRN:window.ERRN||0,ERRS:[...(window.ERRS||[])]}}));
const network=[],failures=[];
async function fixture(browser,fn,file=candidate){
 console.log("STEP context");const context=await browser.newContext({viewport:{width:1632,height:1100},reducedMotion:"reduce"}),p=await context.newPage();console.log("STEP page");p.setDefaultTimeout(45000);
 p.on("pageerror",e=>errors.push(String(e)));p.on("dialog",d=>d.accept());p.on("request",r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 try{
  await p.route(/^https?:/,r=>r.abort());console.log("STEP goto");await p.goto(pathToFileURL(path.resolve(file)).href,{timeout:45000});
  console.log("STEP goto done");const cdp=await context.newCDPSession(p);await cdp.send("Browser.grantPermissions",{permissions:["clipboardReadWrite","clipboardSanitizedWrite"]});
  console.log("STEP permissions done");await p.evaluate(()=>{window._ETR=1;window.HLON=0;Date.prototype.getHours=()=>12;Date.prototype.getDay=()=>3;RESET();delete $("#cl").dataset.t;defCol();$("#stent").checked=true;upd()});
  console.log("STEP reset done");return await fn(p);
 }finally{await context.close()}
}
async function record(p,r){await picker(p).click();for(const k of ["artery","origin","ostium"])if(r[k]!=null)await menu(p).locator("[name="+k+"]").selectOption(r[k]);await menu(p).locator("button[type=submit]").click();await menu(p).waitFor({state:"hidden"})}
const close=p=>pane(p).locator("[data-evx]").click();
async function order(p,orders){await p.evaluate(m=>{for(const [k,n] of Object.entries(m))$(".srow[data-k="+k+"] .ent .eord").value=String(n);upd()},orders)}
async function event(p,t,k,n){await setEvent(p,t,k);await p.evaluate(n=>{$$("#evts .evt .evo").at(-1).value=String(n);upd()},n)}
const controls=text=>[...text.matchAll(/На контрольной ангиограмме[^.]+\.(?: Позиционирование и раскрытие стент[а-я]* адекватное\.)?/g)].map(m=>({text:m[0],at:m.index}));
const placements=text=>[...text.matchAll(/(?:проводниковый|Проводниковый) катетер [^.]*?установлен в (?:общее )?устье [^.,]+/g)].map(m=>({text:m[0],at:m.index}));
async function setupPasses(p,recordData,ks){
 console.log("STEP record",recordData);await record(p,recordData);console.log("STEP record done");
 for(const k of ks){console.log("STEP add",k);await add(p,k);console.log("STEP add done",k)}
 console.log("STEP order");await order(p,Object.fromEntries(ks.map((k,i)=>[k,(i+1)*10])));console.log("STEP order done");
}
let passes=0;
async function test(b,name,fn,file=candidate){
 if(process.env.ONLY&&!new RegExp(process.env.ONLY,"i").test(name))return;
 try{await fixture(b,async p=>{await fn(p);const state=await snapshot(p);assert.deepEqual(state.hidden,{GENFB:0,ERRN:0,ERRS:[]});fs.writeFileSync(path.join(out,name.replace(/[^A-Z0-9]+/gi,"-")+"-six.json"),JSON.stringify(state,null,2));},file);console.log("PASS",++passes,name)}catch(e){failures.push(name);console.error("FAIL",name,e)}
}

async function flow(p,k,n,outcome,phenomenon="sf"){
 console.log("STEP event",k,n);await event(p,"nr",k,n);console.log("STEP event done",k,n);
 const id=await p.locator('#evts .evt[data-t=nr]').last().getAttribute('data-seq');
 await p.locator('#stline .mb.ev[data-seq="v-x'+id+'"]').click();
 await pane(p).locator('[data-nk=nrk][data-nv="'+phenomenon+'"]').click();
 await pane(p).locator('[data-nk=nrr][data-nv="'+outcome+'"]').click();
 await close(p);console.log("STEP flow done",k,n);
}

const pairs=[
 {name:"RCA-ZBV",data:rca,ks:["pka","zbv"],labels:["ПКА","ЗБВ"]},
 {name:"LCx-VTK",data:ov,ks:["ov","vtk"],labels:["ОВ","ВТК"]},
 {name:"LAD-DV",data:{artery:"pm",origin:"right-sinus",ostium:"separate"},ks:["pm","dv"],labels:["ПМЖВ","ДВ"]}
];
// Four final TIMI grades generated from the real offered phenotype/result
// controls. Explicit partial restoration uses n0/n1 + 2, checked as extra.
const grades=[{text:"0",phen:"n0",outcome:"0"},{text:"I",phen:"n1",outcome:"0"},{text:"II",phen:"sf",outcome:"0"},{text:"III",phen:"sf",outcome:"3"}],
 altGrades=[{text:"II",phen:"n0",outcome:"2"},{text:"II",phen:"n1",outcome:"2"},{text:"III",phen:"n0",outcome:"3"},{text:"III",phen:"n1",outcome:"3"}];
function control(t,labels,values){
 const cs=controls(t);assert.equal(cs.length,1,t);const c=cs[0].text;
 for(const label of labels)assert.match(c,new RegExp(label),t);
 assert.match(c,/Позиционирование и раскрытие стентов адекватное\./,t);
 assert.doesNotMatch(t,/Без осложнений/,t);
 if(values[0]===values[1]){assert.equal([...c.matchAll(/TIMI /g)].length,1,t);assert.match(c,new RegExp('TIMI '+values[0]+'[,\\.]'),t)}
 else {assert.equal([...c.matchAll(/TIMI /g)].length,2,t);labels.forEach((label,i)=>assert.match(c,new RegExp(label+' TIMI '+values[i]+'[;,\\.]'),t))}
 return c;
}
async function actualTwo(p,pair,whichFirst){
 await setupPasses(p,pair.data,pair.ks);
 const key=pair.ks,indices=whichFirst?[1,0]:[0,1];
 for(let i=0;i<2;i++){const j=indices[i],g=j===0?grades[3]:grades[1];await flow(p,key[j],(3+i)*10,g.outcome,g.phen)}
 const t=await result(p);assert.equal(await copy(p).isDisabled(),!!await p.evaluate(()=>ClinicalExport.reason("o2")));assert.match(t,/Кровоток восстановился до TIMI III/);assert.match(t,/феномен no-reflow[^.]*TIMI I\)/);return t;
}
async function matrix(p,pair){
 await setupPasses(p,pair.data,pair.ks);await flow(p,pair.ks[0],30,"3");await flow(p,pair.ks[1],40,"0","n1");
 const rows=[];
 for(const implantsReversed of [false,true])for(const eventsReversed of [false,true]){
  const cases=grades.flatMap(a=>grades.map(b=>[a,b]));
  // Also cover all ways the UI explicitly restores to II or III; combine
  // each with a separate low and a separate high counterpart, both roles.
  for(const a of altGrades)for(const b of [grades[0],grades[1],grades[3]])cases.push([a,b],[b,a]);
  // Independent browser state for the real event fields. Each case runs
  // gen() (the actual MODEL -> genT -> page effects used by upd()), and
  // the first case per chunk is additionally compared to full upd(1).
  for(let offset=0;offset<cases.length;offset+=8){
   const chunk=cases.slice(offset,offset+8),observed=await p.evaluate(({ks,chunk,implantsReversed,eventsReversed})=>{
    const e=ks.map(k=>$$("#evts .evt[data-t=nr]").find(d=>$(".evk",d).value===k));
    const st=ks.map(k=>$(".srow[data-k="+k+"] .ent .eord"));
    st[0].value=String(implantsReversed?20:10);st[1].value=String(implantsReversed?10:20);
    e[0].querySelector(".evo").value=String(eventsReversed?40:30);e[1].querySelector(".evo").value=String(eventsReversed?30:40);
    window.HLON=0;
    return chunk.map((values,index)=>{
     values.forEach((g,i)=>{$(".nrk",e[i]).value=g.phen;$(".nrr",e[i]).value=g.outcome});gen();const generated=$("#o2").value;
     if(index===0)upd(1);
     return {six:[1,2,3,4,5,6].map(i=>$("#o"+i).value),reasons:[1,2,3,4,5,6].map(i=>ClinicalExport.reason("o"+i)),hidden:{GENFB:window.GENFB||0,ERRN:window.ERRN||0,ERRS:[...(window.ERRS||[])]},text:$("#o2").value,fullUpdateIdentical:generated===$("#o2").value,disabled:$("[data-c=o2]").disabled,errors:[...window.ERRS],events:e.map(d=>[$(".evk",d).value,$(".nrk",d).value,$(".nrr",d).value])};
    });
   },{ks:pair.ks,chunk,implantsReversed,eventsReversed});
   for(let i=0;i<chunk.length;i++){const [a,b]=chunk[i],v=observed[i],expected=[a.text,b.text];const c=control(v.text,pair.labels,expected);assert(v.fullUpdateIdentical);if((offset+i)%8===0)assert.equal(v.disabled,!!v.reasons[1]);assert.deepEqual(v.errors,[]);assert.deepEqual(v.events,[[pair.ks[0],a.phen,a.outcome],[pair.ks[1],b.phen,b.outcome]]);assert.deepEqual(v.hidden,{GENFB:0,ERRN:0,ERRS:[]});rows.push({implantsReversed,eventsReversed,a,b,control:c,six:v.six,reasons:v.reasons,events:v.events,hidden:v.hidden})}
  }
  console.log("  Matrix",pair.name,"implant reverse",implantsReversed,"event reverse",eventsReversed,rows.length,"cases");
 }
 assert.equal(rows.length,160);fs.writeFileSync(path.join(out,pair.name+'-matrix.json'),JSON.stringify(rows,null,2)+'\n');
 console.log('  Verified',pair.name,rows.length,'rendered controls (including 64 core grade pair/order cases)');
}
async function main(){
 console.log("STEP launch");const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/tmp/chromium",args:["--no-sandbox","--disable-gpu","--disable-dev-shm-usage","--disable-background-networking"]});
 console.log("STEP launch done");try{
  for(const whichFirst of [true,false])await test(b,"parent reproduces RCA mixed error: "+(whichFirst?"child first":"parent first"),async p=>{
   const t=await actualTwo(p,pairs[0],whichFirst);const wrong=whichFirst?"III":"I";control(t,pairs[0].labels,[wrong,wrong]);fs.writeFileSync(path.join(out,'parent-'+(whichFirst?'child-first':'parent-first')+'.txt'),t+'\n');
  },base);
  for(const pair of pairs){
   for(const whichFirst of [true,false])await test(b,"actual entered independent flow: "+pair.name+" "+(whichFirst?"child first":"parent first"),async p=>{
    const t=await actualTwo(p,pair,whichFirst);control(t,pair.labels,["III","I"]);fs.writeFileSync(path.join(out,pair.name+'-actual-'+(whichFirst?'child-first':'parent-first')+'.txt'),t+'\n');
    await p.evaluate(()=>setTab('out'));const field=p.locator("#o2");await field.scrollIntoViewIfNeeded();await field.evaluate(e=>{e.scrollTop=e.scrollHeight});await field.screenshot({path:path.join(out,pair.name+'-actual-'+(whichFirst?'child-first':'parent-first')+'.png')});
   });
   await test(b,"exhaustive grade and order matrix: "+pair.name,p=>matrix(p,pair));
   await test(b,"later direct event updates only that physical target: "+pair.name,async p=>{
    await setupPasses(p,pair.data,pair.ks);await flow(p,pair.ks[1],30,"0","n0");await flow(p,pair.ks[0],40,"0","n1");await flow(p,pair.ks[1],50,"3","n0");
    control(await result(p),pair.labels,["I","III"]);await flow(p,pair.ks[0],60,"3","n1");control(await result(p),pair.labels,["III","III"]);await flow(p,pair.ks[1],70,"0","n0");const t=await result(p);control(t,pair.labels,["III","0"]);assert.match(t,/На ангиограмме повторно отмечается феномен no-reflow/);fs.writeFileSync(path.join(out,pair.name+'-repeated.txt'),t+'\n');
   });
  }
  await test(b,"persistent observed child on a later pass despite separate parent recovery",async p=>{
   await record(p,rca);for(const k of ["zbv","pm","pka","pm","zbv"])await add(p,k);
   await p.evaluate(()=>{for(const [k,ns] of Object.entries({zbv:[10,50],pm:[20,40],pka:[30]}))$$(".srow[data-k="+k+"] .ent .eord").forEach((e,i)=>e.value=String(ns[i]));upd()});
   await flow(p,"zbv",15,"0","n1");await flow(p,"pka",35,"3");const text=await result(p),cs=controls(text);assert.equal(cs.length,5,text);
   const expect=[["ЗБВ","I"],["ПМЖВ","III"],["ПКА","III"],["ПМЖВ","III"],["ЗБВ","I"]];expect.forEach(([label,grade],i)=>{assert.match(cs[i].text,new RegExp(label+' TIMI '+grade+'[,\\.]'),text);assert.match(cs[i].text,/раскрытие стента адекватное/)});assert.equal(await copy(p).isDisabled(),!!await p.evaluate(()=>ClinicalExport.reason("o2")));fs.writeFileSync(path.join(out,'persistent-child.txt'),text+'\n');
  });
  await test(b,"unobserved parent and child keep conservative existing path fallback",async p=>{
   await setupPasses(p,rca,["pka","zbv"]);await flow(p,"pka",30,"0","n1");control(await result(p),["ПКА","ЗБВ"],["I","I"]);
   // Change the single actual event's selected artery to the child; the
   // parent has no direct observation after the change.
   const id=await p.locator('#evts .evt[data-t=nr]').last().getAttribute('data-seq');await p.locator('#stline .mb.ev[data-seq="v-x'+id+'"]').click();await pane(p).locator('.evks').selectOption('zbv');await close(p);const text=await result(p);control(text,["ПКА","ЗБВ"],["I","I"]);assert.match(text,/феномен no-reflow в бассейне ЗБВ/);assert.equal(await copy(p).isDisabled(),!!await p.evaluate(()=>ClinicalExport.reason("o2")));
  });
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);assert.deepEqual(failures,[]);console.log('Total',passes,'verified scenario groups; 0 JS errors, 0 HTTP');
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
