const assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});try{
 const open=async f=>{const p=await b.newPage();await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(path.resolve(f)).href);await p.evaluate(()=>{window._ETR=1;RESET();upd()});return p};
 const old=await open(process.env.KAG_OLD||'KAG.html'),next=await open(process.env.KAG||'test-builds/KAG_v4.38_access_detail_test.html');
 for(let i=0;i<10;i++){
 const read=async p=>p.evaluate(i=>{const a=$('#acc');if(![...a.options].some(o=>o.value===String(i)))a.add(new Option(AC[i][0],i));a.value=String(i);upd();return {text:Array.from({length:6},(_,j)=>$('#o'+(j+1)).value),tags:STATC(),statF:STATF()}},i);
 const a=await read(old),n=await read(next);assert.deepEqual(a.text,n.text);assert.deepEqual(a.statF,n.statF);const extra=n.tags.filter(t=>!a.tags.includes(t));assert.deepEqual(extra,i<4?[i%2===0?'доступ: лучевой (табакерка)':'доступ: лучевой (обычный)']:[]);assert.deepEqual(n.tags.filter(t=>!extra.includes(t)),a.tags);
 console.log('PASS access '+i);
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
