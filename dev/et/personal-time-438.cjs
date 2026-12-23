const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
let rows=[['legacy01',46378,'4.38','["КАГ"]',0,1,'']],now=Date.parse('2026-12-22T21:15:12Z');
class MockDate extends Date{constructor(...a){super(...(a.length?a:[now]))}}
const sheet={getLastRow:()=>rows.length+1,getRange:(row,col,nr,nc)=>({
 createTextFinder:key=>({matchEntireCell:()=>({findNext:()=>{const i=rows.findIndex(r=>r[0]===key);return i<0?null:{getRow:()=>i+2}}})}),
 getValues:()=>[Array.from({length:nc},(_,j)=>rows[row-2]?.[col-1+j]??'')],
 setValues:data=>{rows[row-2]=data[0].slice()}
})};
const ctx={Date:MockDate,JSON,Number,Set,Utilities:{formatDate(d,t,f){assert.equal(t,'Europe/Moscow');const s=new Date(+d+3*3600000).toISOString();return f==='yyyy-MM-dd'?s.slice(0,10):s.slice(11,19)}},ContentService:{MimeType:{JSON:'json'},createTextOutput:t=>({setMimeType(){return this},getContent:()=>t})},PropertiesService:{getScriptProperties:()=>({getProperty:()=> 'synthetic-only'})},LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet}),flush(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../../development/integrations/personal-stats/Code.gs'),'utf8'),ctx);
const post=(s,rev,c=['КАГ'],password='synthetic-only')=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify({s,v:'4.38',rev,c,password})}}).getContent()).ok;
assert(post('newcase01',1,['КАГ','доступ: лучевой','доступ: лучевой (табакерка)']));assert.equal(rows[1][1],'2026-12-23');assert.equal(rows[1][6],(15*60+12)/86400);const initial=rows[1][6];
now+=3600000;assert(post('newcase01',2,['КАГ','доступ: лучевой (обычный)']));assert.equal(rows[1][6],initial);assert.equal(rows[1][5],2);assert(post('newcase01',1));assert.equal(rows[1][5],2);
assert(post('legacy01',2));assert.equal(rows[0][1],46378);assert.equal(rows[0][6],'');assert(!post('unauth01',1,['КАГ'],'wrong'));assert.equal(rows.length,2);
console.log('PASS Moscow day boundary, first-copy time, legacy blank, snapshot revision and credential checks');
