const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{chromium}=require("playwright"),q=require("./matrix.cjs");
const {ordinary,quick}=require("../04-provisional/qa.cjs");
const file=path.resolve(process.env.KAG),dir=process.env.QA_OUT||"/tmp/kag05-anim";fs.mkdirSync(dir,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||await require("@sparticuz/chromium").executablePath(),args:["--no-sandbox","--disable-dev-shm-usage"]});try{
 const p=await q.open(b,file);await p.emulateMedia({reducedMotion:"no-preference"});
 await p.evaluate(()=>{window._ETR=0;localStorage.setItem("kag.quickKissing.v1",JSON.stringify({base:true,votes:[]}));const a=Element.prototype.animate;window.qaPulse=[];Element.prototype.animate=function(frames,options){const anim=a.call(this,frames,options);if(Array.isArray(frames)&&frames.some(f=>f.boxShadow!=null))qaPulse.push({target:this,anim,options});return anim}});
 const e=await ordinary(p,"pm",["pm","dv"],null,"3028"),c=await quick(p,e);assert.equal(await c.evaluate(x=>x.classList.contains("fold14")),false);
 const info=await p.evaluate(()=>qaPulse.map(({target,options})=>({target:target.className,iterations:options.iterations,duration:options.duration})));assert.equal(info.length,1);assert.match(info[0].target,/\bkc\b/);assert.equal(info[0].iterations,2);assert.equal(info[0].duration,480);
 for(const [name,time] of [["base",0],["pulse1",240],["between",480],["pulse2",720]]){
  await p.evaluate(time=>{const x=qaPulse[0];x.anim.pause();x.anim.currentTime=time},time);
  const shadows=await c.evaluate(x=>[getComputedStyle(x).boxShadow,getComputedStyle($(".kc",x)).boxShadow]);
  await c.screenshot({path:path.join(dir,name+".png"),animations:"allow"});
  console.log("PASS actual animation frame",name,JSON.stringify(shadows));
 }
 await p.evaluate(()=>qaPulse[0].anim.cancel());await p.close();assert.deepEqual(q.errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
