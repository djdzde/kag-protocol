const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const personal=fs.readFileSync('development/integrations/personal-stats/Code_batch7_candidate.gs','utf8');
const ctx=vm.createContext({Date,JSON,Number,Array,Object,Utilities:{formatDate:(d,z,f)=>f==='yyyy-MM-dd'?'2026-12-27':'12:00:00'}});
vm.runInContext(personal,ctx);
const x={s:'synthetic123',v:'4.38',rev:1,c:['КАГ','стентов: 0'],syntaxScore:12.5,aksh:true};
let r=ctx.personalStatsRecord(x);assert.equal(r[7],12.5);assert.equal(typeof r[7],'number');assert.equal(r[8],1);
r=ctx.personalStatsRecord({...x,syntaxScore:0,aksh:false});assert.equal(r[7],0);assert.equal(r[8],0);
r=ctx.personalStatsRecord({...x,syntaxScore:null,aksh:false});assert.equal(r[7],'');assert.equal(r[8],0);
r=ctx.personalStatsRecord({...x,syntaxScore:'12,5'});assert.equal(r,null);
r=ctx.personalStatsRecord(Object.fromEntries(Object.entries(x).filter(([k])=>!['syntaxScore','aksh'].includes(k))));assert.equal(r[7],'');assert.equal(r[8],'');
const common=fs.readFileSync('development/integrations/common-stats/Code_batch7_candidate.gs','utf8');
new Function(common);assert(common.includes("else if (d.t === 'u') updateFailure_(d)"));assert(common.includes('else if (!d.t) {'));assert(common.includes('updateFailures: 1'));
console.log('PASS receiver drafts: personal numeric/null/legacy and common explicit route/capability');
// Execute both actual receiver drafts against a small in-memory spreadsheet.
function mockSheet(initial=[]){
 const rows=initial.map(r=>r.slice());
 const range=(r,c,n=1,m=1)=>{
  if(typeof r==='string'){const p=r.match(/^([A-Z]+)(\d*)/);c=p[1].charCodeAt(0)-64;r=Number(p[2]||1);n=1;m=1}
  const get=(i,j)=>rows[i-1]?.[j-1]??'';
  const put=(i,j,v)=>{while(rows.length<i)rows.push([]);rows[i-1][j-1]=v};
  return {getValue:()=>get(r,c),getValues:()=>Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>get(r+i,c+j))),setValue:v=>put(r,c,v),setValues:vs=>vs.forEach((a,i)=>a.forEach((v,j)=>put(r+i,c+j,v))),setNumberFormat(){},setFormula(v){put(r,c,v)},setFontWeight(){},createTextFinder(needle){return {matchEntireCell(){return this},matchCase(){return this},findNext(){for(let i=r;i<r+n;i++)if(get(i,c)===needle)return {getRow:()=>i};return null}}}};
 };
 return {rows,getRange:range,getLastRow:()=>rows.length,getLastColumn:()=>Math.max(0,...rows.map(r=>r.length)),getMaxColumns:()=>1000,insertColumnsAfter(){},hideColumns(){},setFrozenRows(){},appendRow:r=>rows.push(r.slice())};
}
const commonSheet=mockSheet([['Дата','Версия','Пользователь']]);
const personalSheet=mockSheet([['Ключ','Дата','Версия','Категории','Стенты','Ревизия','Время','SYNTAX Score','На АКШ']]);
const summary=mockSheet();const store=new Map();
const book={getSheetByName:n=>n==='Сессии'?commonSheet:n==='Случаи'?personalSheet:summary,insertSheet:()=>summary};
const output=x=>({getContent:()=>x,setMimeType(){return this}});
const services={Date,JSON,Number,Array,Object,Utilities:{formatDate:(d,z,f)=>f==='yyyy-MM-dd'?'2026-12-27':'12:00:00'},SpreadsheetApp:{getActiveSpreadsheet:()=>book,openById:()=>book,flush(){}},CacheService:{getScriptCache:()=>({get:k=>store.get(k),put:(k,v)=>store.set(k,v)})},PropertiesService:{getScriptProperties:()=>({getProperty:()=> 'synthetic-only'})},LockService:{getScriptLock:()=>({tryLock:()=>true,waitLock(){},releaseLock(){}})},ContentService:{createTextOutput:output,MimeType:{JSON:'json'}}};
const cctx=vm.createContext(services),pctx=vm.createContext({...services});
vm.runInContext(common,cctx);vm.runInContext('sheet_=()=>null;',cctx);
vm.runInContext(personal,pctx);
const base={s:'synthetic123',v:'4.38',id:'anonymous123',t:'s',snapshot:1,c:['КАГ','стентов: 0']};
const metric=(rev,syntaxScore,aksh)=>({...base,rev,syntaxScore,aksh});
const cp=d=>cctx.doPost({postData:{contents:JSON.stringify(d)}});
const pp=d=>{const x=pctx.doPost({postData:{contents:JSON.stringify({...d,password:'synthetic-only'})}});assert.equal(JSON.parse(x.getContent()).ok,true)};
function assertCommon(rev,score,aksh){const [head,row]=commonSheet.rows;assert.equal(commonSheet.rows.length,2);assert.equal(row[head.indexOf('Ревизия снимка (служебная)')],rev);assert.equal(row[head.indexOf('SYNTAX Score')],score);assert.equal(row[head.indexOf('На АКШ')],aksh)}
function assertPersonal(rev,score,aksh){assert.equal(personalSheet.rows.length,2);assert.equal(personalSheet.rows[1][5],rev);assert.equal(personalSheet.rows[1][7],score);assert.equal(personalSheet.rows[1][8],aksh)}
for(const [post,check] of [[cp,assertCommon],[pp,assertPersonal]]){
 post(metric(1,12.5,true));check(1,12.5,1);
 post(metric(2,13,false));check(2,13,0);
 post({...base,rev:3,c:['КАГ','стентов: 1']});check(3,13,0);
 post(metric(1,12.5,true));check(3,13,0);
 post(metric(4,14,true));check(4,14,1);
 post(metric(5,0,false));check(5,0,0);
 post(metric(6,null,false));check(6,'',0);
}
cp(base);assertCommon(6,'',0);cp(metric(1,12.5,true));assertCommon(6,'',0);
console.log('PASS actual common/personal draft upserts: legacy preserves metrics and rev floor; stale blocked; recovery/zero/null; one row');

const flag="Создан шаблон",newCase={...base,s:"templatecase1",rev:1,c:[flag,"КАГ","стентов: 0"],syntaxScore:null,aksh:false};
cp(newCase);cp({...newCase,rev:2});cp(newCase);pp(newCase);pp({...newCase,rev:2});pp(newCase);
const col=commonSheet.rows[0].indexOf(flag);assert(col>=3);assert.equal(commonSheet.rows.length,3);assert.equal(commonSheet.rows[2][col],1);
const result=summary.rows.find(r=>r[0]===flag);assert(result&&result[1].startsWith("=SUM('Сессии'!"));assert.equal(JSON.parse(personalSheet.rows[2][3]).filter(c=>c===flag).length,1);assert.equal(personalSheet.rows.length,3);
console.log("PASS actual historical common receiver category creates Сессии column and Итоги SUM, one session per key; personal receiver preserves one category per case, stale replay ignored");
const oldCommon=fs.readFileSync('development/integrations/common-stats/Code_4.32_historical_reference.gs','utf8'),oldPersonal=fs.readFileSync('development/integrations/personal-stats/Code.gs','utf8');
const oldSheet=mockSheet([['Дата','Версия','Пользователь']]),oldTotal=mockSheet(),oldBook={getSheetByName:n=>n==='Сессии'?oldSheet:oldTotal,insertSheet:()=>oldTotal};
const oldCtx=vm.createContext({...services,SpreadsheetApp:{getActiveSpreadsheet:()=>oldBook}});vm.runInContext(oldCommon,oldCtx);vm.runInContext('sheet_=()=>null;',oldCtx);
oldCtx.session_({...newCase,s:'legacytemplate1'});oldCtx.session_({...newCase,s:'legacytemplate1',rev:2});assert.equal(oldSheet.rows.length,2);assert.equal(oldSheet.rows[1][oldSheet.rows[0].indexOf(flag)],1);assert(oldTotal.rows.find(r=>r[0]===flag)[1].startsWith("=SUM('Сессии'!"));
const oldPCtx=vm.createContext({Date,JSON,Number,Array,Object,Utilities:services.Utilities});vm.runInContext(oldPersonal,oldPCtx);assert(JSON.parse(oldPCtx.personalStatsRecord(newCase)[3]).includes(flag));
console.log('PASS historical legacy category format also supports template flag without caseMetrics capability');
