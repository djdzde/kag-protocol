/*
 * Independent composition oracle: consumes only the immutable PRE-repair
 * browser captures. Never regenerate the expected vectors from a candidate.
 */
const fs=require("node:fs"), assert=require("node:assert/strict");
const [out,...raw]=process.argv.slice(2);
assert(out&&raw.length);
const fixtures=raw.flatMap(x=>JSON.parse(fs.readFileSync(x)).captures);
const cap=s=>s[0].toUpperCase()+s.slice(1);
const label={
 ov:"Огибающая ветвь (ОВ)",
 pm:"Передняя межжелудочковая ветвь (ПМЖВ)",
 tr:"Ствол ЛКА",
 pka:"ПРАВАЯ КОРОНАРНАЯ АРТЕРИЯ (ПКА)"
};
const descendants={ov:/^Ветвь тупого края /,pm:/^Диагональная ветвь /};
const routes={
 "ov-right-separate":["ov","before","отходит отдельным устьем от правого синуса Вальсальвы", "в устье ОВ"],
 "ov-right-common":["ov","before","отходит общим устьем с ПКА от правого синуса Вальсальвы","в общее устье ПКА и ОВ"],
 "ov-from-proximal-rca":["ov","after","отходит от проксимального отдела ПКА","в устье ПКА"],
 "lad-right-separate":["pm","before","отходит отдельным устьем от правого синуса Вальсальвы","в устье ПМЖВ"],
 "lad-right-common":["pm","before","отходит общим устьем с ПКА от правого синуса Вальсальвы","в общее устье ПКА и ПМЖВ"],
 "lad-from-rca":["pm","after","отходит от ПКА","в устье ПКА"],
 "ov-ascending-separate":["ov","before","отходит отдельным устьем от восходящей аорты на 12 мм выше синотубулярного соединения","в устье ОВ"],
 "rca-left-separate":["pka","inline","отходит отдельным устьем от левого синуса Вальсальвы","в устье ПКА"],
 "rca-left-common":["pka","inline","отходит общим устьем со стволом ЛКА от левого синуса Вальсальвы","в общее устье ПКА и ствола ЛКА"],
 "lm-right-separate":["tr","inline","отходит отдельным устьем от правого синуса Вальсальвы","в устье ствола ЛКА"],
 "lm-right-common":["tr","inline","отходит общим устьем с ПКА от правого синуса Вальсальвы","в общее устье ПКА и ствола ЛКА"]
};
function one(expectedCase,stage){
 const [a,placement,phrase,entry]=routes[expectedCase.name], baseline=expectedCase[stage];
 const parts=baseline.six.o1.split("\n\n");
 assert.match(parts[0],/Выполнена коронарография[.,]/);
 assert.equal(parts[1],"КОРОНАРОГРАФИЯ.");
 const left=parts.findIndex(x=>x.startsWith("ЛЕВАЯ КОРОНАРНАЯ "));
 const right=parts.findIndex(x=>x.startsWith("ПРАВАЯ КОРОНАРНАЯ "));
 assert.equal(right,left+1);assert.equal(left,4);
 const where=a==="pka"?right:left;
 const lines=parts[where].split("\n");
 const index=lines.findIndex(x=>x.startsWith(label[a]+": "));
 assert(index>=0,expectedCase.name+" "+stage+" "+label[a]);
 const succinct=label[a]+" "+phrase+". "+cap(lines[index].slice(label[a].length+2));
 if(placement==="inline"){
  lines[index]=succinct;
  parts[where]=lines.join("\n");
  parts.splice(3,1);
 }else{
  const detached=[succinct,...lines.filter(x=>descendants[a].test(x))].join("\n");
  assert(detached.includes("\n"));
  parts[where]=lines.filter((x,i)=>i!==index&&!descendants[a].test(x)).join("\n");
  // Move only verified artery and its actual descendants; all other parts stay exact.
  parts.splice(placement==="before"?right:right+1,0,detached);
  parts.splice(3,1);
 }
 if(stage==="pci"){
  assert.equal(baseline.guards.o2.reason,"",expectedCase.name);
  assert(baseline.six.o2.includes("установлен "+entry+","),baseline.six.o2);
 }
 const six={...baseline.six,o1:parts.join("\n\n")};
 const guard=baseline.guards;
 return {six,guards:guard,unchangedFields:["o2","o3","o4","o5","o6"],entry:stage==="pci"?entry:null};
}
const etalons={schema:"A0 v1 candidate-independent expected vectors", product:"726686348f2c5ba9e5d5b2772cf17fa6382ca133",referenceSha:"c95dda96fa199e21a3fa05425af1f9ead0e876d13bd9b50f105865e969fc5f5e",note:"Exact accepted owner reference: primary LCx separate. Mirrors use unchanged vascular names and findings with the same anatomy-first pattern; all unmodified PCI and secondary fields are taken byte-exact from immutable native captures. Treat additional details not expressly approved as proposed review fixtures, not new clinical requirements.",cases:{}};
for(const c of fixtures){
 if(!routes[c.name])continue;
 etalons.cases[c.name]={fixture:c.recs,target:c.target,normal:one(c,"normal"),stenosis:one(c,"stenosis"),pci:one(c,"pci")};
}
const primary=etalons.cases["ov-right-separate"].normal.six.o1;
assert.match(primary,/Огибающая ветвь \(ОВ\) отходит отдельным устьем от правого синуса Вальсальвы\. Стенотического поражения не выявлено\.\nВетвь тупого края \(ВТК\)/);
assert.equal((primary.match(/Огибающая ветвь \(ОВ\)/g)||[]).length,1);
const ord=fixtures.find(x=>x.name==="ordinary");
if(ord)etalons.cases.ordinary=Object.fromEntries(["fresh","normal","stenosis","pci"].map(k=>[k,{six:ord[k].six,guards:ord[k].guards,unchangedFields:Object.keys(ord[k].six)}]));
fs.writeFileSync(out,JSON.stringify(etalons,null,2)+"\n");
console.log("expected whole field vectors",Object.keys(etalons.cases));
