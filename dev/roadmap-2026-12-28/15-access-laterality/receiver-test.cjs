// Reuse the unchanged actual-receiver VM harness and extend its assertions.
// No Apps Script or spreadsheet connection is made.
const fs=require("node:fs"),Module=require("node:module"),path=require("node:path");
const original=path.resolve(__dirname,"../02-templates/receiver-test.cjs");
const extension=`
const sideTags=["лучевой (табакерка)","лучевой (обычный)","локтевой","плечевой","бедренный"].flatMap(t=>["правый","левый"].map(s=>"доступ: "+t+", "+s));
const oldTags=["КАГ","стентов: 0","доступ: лучевой","доступ: лучевой (табакерка)","Свой текст","Создан шаблон",...Array.from({length:54},(_,i)=>"QA старый факт "+i)];
const all={...base,s:"sidedcase123",rev:1,c:[...oldTags,...sideTags],syntaxScore:null,aksh:false};
cp(all);pp(all);
const getRow=(sheet,key,field)=>sheet.rows.find(row=>row[field]===key);
const catValues=(head,row)=>head.filter((c,i)=>row[i]===1);
let row=getRow(commonSheet,all.id+":"+all.s,commonSheet.rows[0].indexOf("Ключ сессии (служебный)"));
assert(row,"new case keyed by anonymous ID and session");
for(const c of [...oldTags,...sideTags])assert.equal(row[commonSheet.rows[0].indexOf(c)],1,c);
for(const c of sideTags)assert(summary.rows.find(r=>r[0]===c)[1].startsWith("=SUM('Сессии'!"));
assert.deepEqual(JSON.parse(personalSheet.rows.at(-1)[3]),[...oldTags,...sideTags]);
// Snapshot correction, no stale side or duplicate, no old invented side.
const revised={...all,rev:2,c:[...oldTags,sideTags[2],sideTags[2]]};
cp(revised);pp(revised);cp(all);pp(all);
row=commonSheet.rows.at(-1);
assert.equal(row[commonSheet.rows[0].indexOf(sideTags[2])],1);
for(const c of sideTags.filter(c=>c!==sideTags[2]))assert.equal(row[commonSheet.rows[0].indexOf(c)],"");
assert.deepEqual(JSON.parse(personalSheet.rows.at(-1)[3]),[...oldTags,sideTags[2]]);
assert.equal(commonSheet.rows.length,4);assert.equal(personalSheet.rows.length,4);
const unsided={...base,s:"oldunsided15",rev:1,c:["КАГ","стентов: 0","доступ: лучевой"]};
cp(unsided);pp(unsided);
for(const c of sideTags)assert.equal(commonSheet.rows.at(-1)[commonSheet.rows[0].indexOf(c)],"");
assert.deepEqual(JSON.parse(personalSheet.rows.at(-1)[3]),unsided.c);
// Legacy receivers accept additive string labels without new capability;
// common old hard cap is unchanged, and old categories retain priority.
const compatible={...all,s:"legacyaccess15",c:["КАГ","стентов: 0","доступ: лучевой",...sideTags]};
oldCtx.session_(compatible);assert(sideTags.every(c=>oldSheet.rows.at(-1)[oldSheet.rows[0].indexOf(c)]===1));
assert.deepEqual(JSON.parse(oldPCtx.personalStatsRecord(compatible)[3]),compatible.c);
oldCtx.session_({...all,s:"legacycap15"});for(const c of oldTags)assert.equal(oldSheet.rows.at(-1)[oldSheet.rows[0].indexOf(c)],1,c);
const cap160=Array.from({length:160},(_,i)=>"QA старый факт "+i);
assert(pctx.personalStatsRecord({...all,c:[...cap160,...sideTags]}));
assert.equal(pctx.personalStatsRecord({...all,c:[...cap160,"лишний старый факт",...sideTags]}),null);
assert.equal(pctx.personalStatsRecord({...all,c:[...cap160,"доступ: лучевой (обычный), неизвестный"]}),null);
console.log("PASS item15 receiver draft: 60 legacy+10 side tags, totals, corrections/stale replay, historical unknown/no migration, both legacy clients, 160+10 personal cap");
`;
const m=new Module(original,module);m.filename=original;m.paths=Module._nodeModulePaths(path.dirname(original));m._compile(fs.readFileSync(original,"utf8")+"\n"+extension,original);
// Execute exact client category assembly from split source, independent of fetch.
const vm=require("node:vm"),assert=require("node:assert/strict");
const code=fs.readFileSync("src/js/core/counter.js","utf8");
const match=code.match(/const caseCategories=\(c,templateCreated,ownText,cap,personal\)=>\{[\s\S]*?\n\};/);
assert(match);
const side=["лучевой (табакерка)","лучевой (обычный)","локтевой","плечевой","бедренный"].flatMap(t=>["правый","левый"].map(s=>"доступ: "+t+", "+s));
const ctx=vm.createContext({STAT_ACCESS_SIDE_TAGS:new Set(side)});vm.runInContext(match[0]+"\nthis.assemble=caseCategories;",ctx);
const prior=Array.from({length:158},(_,i)=>"QA old "+i),old=["Создан шаблон",...prior,"Свой текст"];
const normal=cap=>Array.from(ctx.assemble([...prior,...side],true,true,cap,true));
assert.deepEqual(normal({caseMetrics:1}),old);
assert.deepEqual(normal({caseMetrics:1,accessLateralityOverflow:1}),[...old,...side]);
assert.deepEqual(normal({}),["Создан шаблон",...prior,side[0]]);
assert.deepEqual(Array.from(ctx.assemble([...prior,...side],true,true,{caseMetrics:1},false)),[...old,...side]);
console.log("PASS exact client overflow assembly: old personal cap preserved incl template/own-text, explicit capability expands, common append-only");
