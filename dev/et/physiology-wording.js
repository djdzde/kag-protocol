const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{const b=await chromium.launch();
const url=pathToFileURL(process.env.KAG||path.resolve(__dirname,'../../KAG.html')).href;
const get=async(k,entries,method,vals,linked=false)=>{
 const p=await b.newPage({viewport:{width:1450,height:950}}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 try{await p.route(/^https?:/,route=>route.abort());await p.goto(url);const query='.row[data-k='+k+']',mode=method==='МРК'?['mrk','mr','mv','mrd']:['frk','fr','fv','frd'];
 await p.evaluate(async ({k,entries,mode,linked})=>{const H=ETR.H;await H.on(mode[0]);for(const [i,n] of entries)await H.v(k,i,n);if(linked){const e=row(k).querySelector('.lk');e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}));upd()}await H.r(k,mode[1]);upd()}, {k,entries,mode,linked});
 const fields=p.locator(query+' .'+mode[3]);for(let i=0;i<vals.length;i++){if(i)await fields.locator('.phys-add').click();await fields.locator('.phys-slot input').nth(i).fill(vals[i])}
 const snap=await p.evaluate(({query,mode})=>({texts:Object.fromEntries([...document.querySelectorAll('textarea[id^=o]')].map(e=>[e.id,e.value])),slots:[...document.querySelectorAll(query+' .'+mode[3]+' .phys-slot input')].map(e=>[e.dataset.physeg??null,frv(e.value)])}),{query,mode});assert.deepEqual(errors,[]);return snap
 }finally{await p.close()}
};
try{
let count=0;
for(const k of ['tr','pm','ov'])for(const method of ['МРК','ФРК'])for(const n of (k==='tr'?[1]:[1,2,3])){
 const entries=[[0,'65'],[1,'75'],[2,'70']].slice(0,n), vals=method==='МРК'?['0,89','0,90','0,78']:['0,80','0,81','0,70'];const c=await get(k,entries,method,vals.slice(0,n));
 for(let i=0;i<n;i++){const sig=i===1?'незначим':'значим';assert.ok(c.texts.o1.includes(method+' '+vals[i]+' – гемодинамически '+sig+'ое поражение'),JSON.stringify(c));assert.ok(c.texts.o3.includes(method+' '+vals[i]+' – гемодинамически '+sig+'ое поражение'),JSON.stringify(c))}
 if(n>1)for(const [i,v] of c.slots){const n_=entries[Number(i)][1]; assert.ok(c.texts.o1.includes('до '+n_+'% ('+method+' '+v),JSON.stringify(c));assert.ok(c.texts.o3.includes('до '+n_+'% ('+method+' '+v),JSON.stringify(c))}
 console.log('OK',k,method,n,c.slots);++count
}
console.log('PASS',count)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
