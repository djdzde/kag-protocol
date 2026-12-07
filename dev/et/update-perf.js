// Offline input-to-update benchmark: node dev/et/update-perf.js <before.html> <after.html>
const assert=require("node:assert/strict");
const {resolve}=require("node:path");
const {pathToFileURL}=require("node:url");
const {chromium}=require("playwright");
const median=a=>{const s=[...a].sort((x,y)=>x-y),i=s.length>>1;return (s[i]+s[(s.length-1)>>1])/2};
async function main(){
  const paths=process.argv.slice(2);
  assert.equal(paths.length,2,"Нужны два HTML: до и после.");
  const browser=await chromium.launch();
  try{
    const samples=[[],[]],errors=[],results=[];
    for(const side of [0,1,1,0,1,0]){
      const page=await browser.newPage({viewport:{width:1366,height:900}});
      page.on("pageerror",e=>errors.push(e.message));
      await page.route(/^https?:/,route=>route.abort());
      await page.goto(pathToFileURL(resolve(paths[side])).href);
      const r=await page.evaluate(()=>{
        const get=s=>document.querySelector(s), form=get('#arts .row[data-k=pm]'), input=form.querySelector('input.v');
        const st=get('#stent');st.checked=true;st.dispatchEvent(new Event('change',{bubbles:true}));
        const sr=get('.srow[data-k=pm]');
        addSt(sr,'0');sr.querySelector('.ent .ez').value='3,0×18';upd();
        const values=[];
        for(let i=0;i<28;i++){
          input.value=String(50+i%10);const t=performance.now();
          input.dispatchEvent(new Event('input',{bubbles:true}));
          if(i>=8)values.push(performance.now()-t);
        }
        const protocol=get('#o2').value;
        if(!st.checked||!protocol.includes('3,0')||!get('#o1').value.includes('57%'))throw Error('Не заполнен тестовый протокол ЧКВ.');
        return {values,text:Array.from(document.querySelectorAll('.out textarea'),e=>e.value)};
      });
      if(!results[side])results[side]=r.text;
      samples[side].push(...r.values);
      await page.close();
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(results[0],results[1],"Тексты на контрольном ЧКВ отличаются.");
    const [before,after]=samples.map(median);
    console.log(JSON.stringify({n:samples[0].length,before:+before.toFixed(1),after:+after.toFixed(1),reduction:+(100*(before-after)/before).toFixed(1)}));
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
