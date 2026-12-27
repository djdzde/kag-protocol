const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),{open,group,shown,realCopy,errors}=require("../batch4a/qa.cjs"),{openEdit,apply,cancel,oldState,f}=require("../wizard-rebuild/matrix.cjs");
const file=path.resolve(__dirname,"../../../test-builds/KAG_v4.38_kissing_caption_offline.html"),out=path.join(__dirname,"evidence"),next=p=>p.locator("#bfch .wform button[type=submit]");
const vals={bpb:"2,0",bpq:"10",bpb2:"2,5",bpq2:"14",k1:"3,0",k1p:"16",k2:"2,5",k2p:"18",ki1:"2,75",ki1p:"11",ki2:"2,25",ki2p:"13",pb:"3,5",pp:"20"};
const remap={...vals,k1:vals.k2,k1p:vals.k2p,k2:vals.k1,k2p:vals.k1p,ki1:vals.ki2,ki1p:vals.ki2p,ki2:vals.ki1,ki2p:vals.ki1p};
const fields=Object.keys(vals),read=p=>p.evaluate(fields=>Object.fromEntries(fields.map(n=>[n,$("#bfch [name="+n+"]").value])),fields);
async function setup(p,x){
 const c=await group(p,{...x,tech:"cul",second:["25","14"],kiss:async p=>{await p.locator("#bfch .kiss-add").click();for(const n of ["ki1","ki1p","ki2","ki2p"])await f(p,n).fill(vals[n]);for(const n of ["bpb","bpq","bpb2","bpq2","k1","k1p","k2","k2p","pb","pp"])await f(p,n).fill(vals[n])}});await shown(p,c);return c
}
async function stents(p){for(let i=0;i<2;i++){assert.equal(await f(p,"size").inputValue(),"");await f(p,"size").fill(i?"2519":"3028");await next(p).click()}}
async function inspect(p,c,tech,inv,expected,{split=true,manual=false,applyIt=false}={}){
 const before=await oldState(p);await openEdit(p,c,tech,inv);await stents(p);const actual=await read(p);
 for(const [k,v] of Object.entries(expected))assert.equal(actual[k],v,k+" "+tech+" "+inv);
 assert.equal(await f(p,"ksep").isChecked(),split);
 if(manual){await f(p,"pp").fill("21");await p.locator("#bfch .steps11 button").nth(1).click();await next(p).click();assert.equal(await f(p,"pp").inputValue(),"21")}
 assert.deepEqual(await oldState(p),before);await p.locator("#bfch .card").screenshot({path:out+"/"+tech+"-"+inv+"-"+split+".png"});
 if(applyIt){await apply(p);const text=await realCopy(p);assert.equal(text,(await oldState(p)).output[1]);fs.writeFileSync(out+"/actual-copy.txt",text);await p.locator("#undo").click();assert.deepEqual(await oldState(p),before)}else{await cancel(p);assert.deepEqual(await oldState(p),before)}
 console.log("PASS",tech,inv,"split",split,JSON.stringify(actual));
}
(async()=>{let b=await chromium.launch({executablePath:"/tmp/chromium",args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 const p=await open(b,file);try{await p.emulateMedia({reducedMotion:"reduce"});const c=await setup(p,{k:"tr",side:"ov",inv:false});
 await inspect(p,c,"cul",false,vals);
 await inspect(p,c,"cul",true,remap,{manual:true,applyIt:true});
 await inspect(p,c,"dk",true,remap);
 const noInter=Object.fromEntries(fields.filter(x=>x.startsWith("ki")).map(x=>[x,""]));
 await inspect(p,c,"T",true,{...remap,...noInter},{split:false,applyIt:true});
 await c.locator(".kk").evaluate(e=>e.click());const before=await oldState(p);await openEdit(p,c,"cul",true);await stents(p);assert.equal(await f(p,"kk").isChecked(),false);assert.equal(await f(p,"ksep").isChecked(),false);assert.equal(await f(p,"pb").inputValue(),"3,5");await apply(p);assert.equal(await c.locator(".kk").isChecked(),false);assert.ok(!(await realCopy(p)).includes("«киссинг»-дилатация"));await p.locator("#undo").click();assert.deepEqual(await oldState(p),before);console.log("PASS manual K OFF; no phantom K");
 }finally{await p.close()}
 const q=await open(b,file);try{await q.emulateMedia({reducedMotion:"reduce"});await q.evaluate(()=>{row("dv2").classList.remove("hid");$$(".v",row("dv2"))[0].value="75";upd()});const c=await setup(q,{k:"pm",side:"dv",inv:false});const before=await oldState(q);await shown(q,c);await c.locator(".bf-edit").click();await q.locator("#bfch [data-bfch-s=dv2]").click();await q.locator('#bfch [data-bfch-i="0"]').click();await q.locator("#bfch [data-bfch-t=cul]").click();await stents(q);const a=await read(q);assert.equal(a.bpb,"");assert.equal(a.bpb2,"");assert.equal(a.pb,vals.pb);assert.equal(a.pp,vals.pp);assert.equal(a.k1,vals.k1);assert.equal(a.k1p,vals.k1p);assert.equal(a.k2,"");assert.equal(a.ki2,"");assert.equal(await f(q,"bpre2on").isChecked(),false);await cancel(q);assert.deepEqual(await oldState(q),before);console.log("PASS changed branch clears junction pre and unmatched K, retains matching artery/POT");
 }finally{await q.close()}
 assert.deepEqual(errors,[]);
 }finally{await b.close()}})().catch(e=>{console.error(e,errors);process.exit(1)});
