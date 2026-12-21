const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),fs=require('fs');
const out=process.env.REPORT||'/tmp/medina-current';fs.mkdirSync(out,{recursive:true});
const codes=['000','001','010','011','100','101','110','111'],picks={tr:['pm','ov'],pm:['dv'],ov:['vtk'],pka:['zbv','zmzhv']};
async function setup(p,k,code){
 await p.evaluate(k=>{window._ETR=1;RESET();const r=row(k);$('.bif',r).checked=true;$('.md',r).checked=true;upd()},k);
 const m=p.locator('.row[data-k='+k+'] .bifd input.m');await m.fill(code);await m.blur();
}
async function set(p,items){await p.evaluate(items=>{for(const [k,v,ost] of items){const r=row(k);if(ost!=null) $('.ost',r).checked=!!ost;$$('.v',r)[0].value=v}upd()},items)}
const read=p=>p.evaluate(()=>({miss:MISS.map(e=>({k:e.closest('.row')?.dataset.k,field:e.className})),warn:WARN.map(x=>x.t),kag:$('#o1').value,conclusion:$('#o3').value}));
const missingKs=s=>new Set(s.miss.filter(x=>x.field.split(' ').includes('v')).map(x=>x.k));
const warnings=s=>s.warn.filter(t=>/Medina.*—/.test(t));
const missingText=s=>s.warn.filter(t=>/степень стеноза не указана/.test(t));
(async()=>{const b=await chromium.launch();try{
 const p=await b.newPage({viewport:{width:1366,height:768}}),err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto(pathToFileURL(process.env.KAG).href);
 const cases=[];
 for(const k of ['tr','pm','ov','pka'])for(const code of codes){
  const [a,d,s]=[...code].map(Number),mainNeed=k==='tr'||k==='pka'?!!a:!!(a||d);await setup(p,k,code);const empty=await read(p);
  assert.equal(missingKs(empty).has(k),mainNeed,k+' '+code+' missing parent '+JSON.stringify(empty.miss));
  const n=k==='tr'?'Ствол ЛКА':k==='pm'?'Передняя межжелудочковая ветвь':k==='ov'?'Огибающая ветвь':'ПКА';
  const line=empty.kag.split('\n').find(x=>x.includes('Medina '+code.split('').join(',')));
  assert(line,k+' '+code+' no row text');assert.match(line,new RegExp('Medina '+code.split('').join(',')));
  assert.equal(/степень стеноза не указана/.test(line),mainNeed,k+' '+code+' text '+line);
  assert.equal(missingText(empty).filter(t=>t.startsWith((k==='tr'?'Ствол ЛКА':k==='pm'?'ПМЖВ':k==='ov'?'ОВ':'ПКА')+':')).length,mainNeed?1:0);
  if(k==='tr'){assert.equal(missingKs(empty).has('pm'),!!d);assert.equal(missingKs(empty).has('ov'),!!s)}
  if(k==='pm'||k==='ov')assert.equal(missingKs(empty).has(picks[k][0]),!!s);
  if(k==='tr'&&code==='011')await p.screenshot({path:out+'/LM-011-empty.png'});
  const values=[];if(mainNeed)values.push([k,'80',null]);
  if(k==='tr'){if(d)values.push(['pm','75',true]);if(s)values.push(['ov','80',true])}
  else if(k==='pka'){if(d)values.push(['zmzhv','75',true]);if(s)values.push(['zbv','80',true])}
  else if(s)values.push([picks[k][0],'80',true]);
  await set(p,values);const full=await read(p);assert.equal(full.miss.length,0,k+' '+code+' after fill '+JSON.stringify(full.miss));assert.deepEqual(warnings(full),[],k+' '+code+' after fill '+JSON.stringify(warnings(full)));
  const line2=full.kag.split('\n').find(x=>x.includes(code.split('').join(','))&&x.includes('Medina'));assert(!/степень стеноза не указана/.test(line2),line2);assert(/Medina/.test(line2),line2);
  if(k==='tr'&&code==='011')await p.screenshot({path:out+'/LM-011-filled.png'});
  cases.push({k,code,empty,full});console.log('PASS',k,code,'parent required',mainNeed);
 }
 await setup(p,'tr','011');await set(p,[['tr','30',null],['pm','75',true],['ov','80',true]]);let r=await read(p);assert.deepEqual(warnings(r),[]);assert.match(r.kag,/Ствол ЛКА:.*30%/);console.log('PASS mild LM 30 with Medina proximal zero');
 await set(p,[['tr','50',null]]);r=await read(p);assert(warnings(r).some(x=>x.includes('≥50%')&&x.includes('Medina 0')));console.log('PASS LM 50 contradicts zero');
 await setup(p,'tr','100');await set(p,[['tr','49',null],['pm','30',true],['ov','40',true]]);r=await read(p);assert.equal(warnings(r).length,1);assert.match(warnings(r)[0],/<50%.*Medina 1/);console.log('PASS mild ostial and 49 main');
 await set(p,[['tr','50',null]]);assert.deepEqual(warnings(await read(p)),[]);console.log('PASS 50 consistent with 1');
 await setup(p,'pm','011');await set(p,[['pm','80',null],['dv','75',true]]);assert.deepEqual(warnings(await read(p)),[]);console.log('PASS distal main lesion not mistaken for proximal zero');
 await setup(p,'tr','112');r=await read(p);assert(r.warn.some(x=>x.includes('Введите')||x.includes('введите три цифры 0 или 1')));console.log('PASS invalid code');
 await setup(p,'pm','001');await p.evaluate(()=>{const b=$('[data-add=dv2]',row('dv'));b.click();upd()});await p.evaluate(()=>{const r=row('pm');$('.sb1',r).checked=false;$('.sb2',r).checked=true;$('.sb3',r).checked=false;$('.sbw',r).dataset.m='1';$('.ost',row('dv')).checked=false;upd()});
 const med=p.locator('.row[data-k=pm] .bifd input.m');await med.fill('000');await med.fill('001');await med.blur();
 assert(await p.locator('.row[data-k=dv2] .ost').isChecked());assert(!(await p.locator('.row[data-k=dv] .ost').isChecked()));await set(p,[['dv2','75',true]]);r=await read(p);assert.deepEqual(warnings(r),[]);console.log('PASS selected DV-2 only');
 assert.deepEqual(err,[]);fs.writeFileSync(out+'/medina-cases.json',JSON.stringify(cases,null,2));await p.close();
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
