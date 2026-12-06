const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
await p.goto('file:///mnt/user-data/outputs/kag2.html');await p.waitForTimeout(400);
console.log(await p.evaluate(async()=>{const H=ETR.H;await H.on('stent');await H.v('pm',0,'85');await H.pd('pm',1);upd();
const N=20;let t=performance.now();let M,els;for(let i=0;i<N;i++){MEL=new WeakMap();M=MODEL();els=MEL;MEL=null}const a=(performance.now()-t)/N;
t=performance.now();let V;for(let i=0;i<N;i++)V=MVIEW(M,els);const v=(performance.now()-t)/N;
t=performance.now();for(let i=0;i<N;i++){GM=M;GMV=V;try{genT([],M)}finally{GM=null;GMV=null}}const g=(performance.now()-t)/N;
t=performance.now();for(let i=0;i<N;i++)JSON.stringify(M);const j=(performance.now()-t)/N;
return {model:a.toFixed(1),view:v.toFixed(1),genT:g.toFixed(1),json:j.toFixed(1)}}));await b.close()})()
