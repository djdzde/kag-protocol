const a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {browser,fixture,lesion,bg,ta,implant,recan,bap,outputs,native,issues}=require("./fixture.cjs");
const file=process.env.KAG;
const pathGolden=path.join(__dirname,"baseline-golden.json");
const expected="410e7cba80b4d6af3649c42f785ccdbda1ec481dcfa61b2ca7e1d98c271b0005";
const sha=crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
if(process.env.FREEZE==="1"){a.equal(sha,expected);a.equal(fs.statSync(file).size,2427980)}
const cases=[
 ["01-success-empty",{bg:"+"},"Empty RPO keeps the established sentence exactly."],
 ["02-P90-link-P-C",{bg:"+"},"Future RPO extends P–C, the same observed 90% only once."],
 ["03-C75-linked-to-P90",{bg:"+"},"Future RPO joins P/C reporting P90 and C75 without inventing equivalent percentages."],
 ["04-P-C90-D60",{bg:"+",oc:[0,1]},"Future RPO retains multi-third occlusion and independent observed D60."],
 ["05-independent-thirds",{bg:"+"},"Future RPO keeps independent P/C/D where the connectors are off."],
 ["06-success-TTG4",{bg:"t"},"Future RPO does not replace the TTG 4 statement or supply a hidden 90%."],
 ["07-failed-single-TA-II",{bg:"-",tas:[2]},"Future unique compatible TA with explicit TIMI II may anchor RPO."],
 ["08-failed-two-TAs-II-and-III",{bg:"-",tas:[2,3]},"Future user may choose actual TA by stable ID; describe RPO after chosen observation."],
 ["09-failed-TA-0",{bg:"-",tas:[0],implant:false},"Future TIMI 0 TA cannot anchor RPO, and no positive observation is inferred."],
 ["10-first-of-two-balloon-catheter",{bg:"-",pairs:[["2,0","12"],["2,5","18"]]},"Future separate anchors for genuine first and second predilation; first selected."],
 ["11-second-of-two-balloon-catheter",{bg:"-",pairs:[["2,0","12"],["2,5","18"]]},"Future second selected, never silently replaced by the first."],
 ["12-independent-BAP",{bg:"-",bap:true},"Future independent BAP can anchor RPO via the dilation selector."],
 ["13-micro-after-wire",{bg:"-"},"Future standalone observation follows wire and precedes BG without a new ribbon event."],
 ["14-micro-after-failed-BG-or-TA",{bg:"-",tas:[2]},"Future actual micro anchor follows failed BG or selected TA; no duplicate source."],
 ["15-known-previous-stent",{bg:"+",old:[1]},"Future known vs newly seen dedup. Baseline acute incorrectly implies negative morphologic findings."],
 ["16-morphology",{bg:"+",k:"pka"},"Future documented morphologic findings only; no calculated data or separate fistula."],
 ["17-failed-empty-no-observation",{bg:"-",implant:false},"Future empty RPO creates no clinical statement or implied flow."],
 ["18-failed-TA-I",{bg:"-",tas:[1],implant:false},"Future TIMI I must not autoselect TA."],
 ["19-failed-single-TA-III",{bg:"-",tas:[3]},"Future explicit TIMI III used as an observation, independent of BG."],
 ["20-legacy-chronic-known-stent",{type:"c",old:[1]},"Baseline CTO comparison: downstream known old stent can be described neutrally."],
 ["21-acute-explicit-restenosis",{bg:"+",old:[1],rs:65},"Future neutral wording must preserve explicit findings."],
 ["22-no-BG",{bg:""},"No legacy intervention must be inferred from absent BG."],
 ["23-RCA-crossover",{bg:"+",k:"pka",to:"zmzhv"},"Future real physical-route identity never borrowed across parent/child."],
 ["24-LCx",{bg:"-",k:"ov",tas:[2]},"Independent left territory."],
 ["25-failed-RCA-TA-without-stent",{bg:"-",k:"pka",tas:[2],implant:false},"Legacy event-only pathway, preserve TA/BG order."],
];
async function prepare(p,o){
 const k=o.k??"pm";
 if(o.implant!==false)await implant(p,k,{to:o.to,index:o.oc?.at(-1)===1?2:1,pairs:o.pairs});
 if(o.bap)await bap(p,k);
 await lesion(p,{...o,k});
 if(o.implant===false)await recan(p,k);
 if(o.bg!=null)await bg(p,k,o.bg,o.bg==="+"?90:null);
 for(const [i,t] of (o.tas||[]).entries())await ta(p,k,t,i+1);
 return outputs(p);
}
async function run(){
 const b=await browser(),match=process.env.MATCH?new RegExp(process.env.MATCH):null;
 const actual=match&&fs.existsSync(pathGolden)?JSON.parse(fs.readFileSync(pathGolden,"utf8")):{};
 try{
  for(const [name,o,proposal] of cases){
   if(match&&!match.test(name))continue;
   const p=await fixture(b,file);
   try{
    const out=await prepare(p,o);
    actual[name]={setup:o,futureOnly:proposal,outputs:out};
    if(o.bg==="+")a.match(out[1],/получен антеградный кровоток\. На ангиограмме/);
    if(o.bg==="t")a.match(out[1],/массивного тромбоза артерии \(TTG 4\)/);
    if(o.bg==="-"&&o.implant!==false)a.match(out[1],/антеградный кровоток не получен\./);
    if(o.pairs)a.match(out[1],/2,5 мм.{0,80}18 атм/);
    if(o.bap)a.match(out[1],/2,5 мм выполнена баллонная ангиопластика/);
    if(o.bg==="")a.doesNotMatch(out[1],/После бужирования/);
    if(name==="01-success-empty"){a.match(out[1],/На ангиограмме ПМЖВ в проксимальной трети стенозирована до 90%\./);a.equal(await native(p,"o2"),out[1]);}
    if(name==="15-known-previous-stent"){a.match(out[0],/в средней трети визуализируется установленный ранее стент\./);a.doesNotMatch(out[0],/установленный ранее стент без признаков рестеноза и тромбоза/)}
    if(name==="20-legacy-chronic-known-stent")a.doesNotMatch(out[0],/установленный ранее стент без признаков рестеноза и тромбоза/);
    if(name==="21-acute-explicit-restenosis")a.match(out[0],/рестенозом до 65%/);
    console.log("PASS",name);
   }finally{await p.context().close()}
  }
 }finally{await b.close()}
 a.deepEqual(issues,{js:[],http:[]});
 // The original golden file is intentionally immutable. RPO-5 authorizes
 // only these two explicitly enumerated neutral KAG and conclusion wording corrections.
 a.equal(process.env.FREEZE,undefined,"Do not mutate frozen parent oracle");
 a.equal(crypto.createHash("sha256").update(fs.readFileSync(pathGolden)).digest("hex"),"4c3405626031931501f133ead8fb7954e3d6accde56766217ca9d67816dda332");
 const frozen=JSON.parse(fs.readFileSync(pathGolden,"utf8"));
 const target="15-known-previous-stent",field=0, conclusion=2;
 const from="в средней трети визуализируется установленный ранее стент без признаков рестеноза и тромбоза.";
 const to="в средней трети визуализируется установленный ранее стент.";
 const original=frozen[target].outputs[field];
 a.equal(original.split(from).length,2,"Exactly one known old-stent phrase in the exact designated field");
 const expected=JSON.parse(JSON.stringify(frozen));
 expected[target].outputs[field]=original.replace(from,to);
 const originalConclusion=frozen[target].outputs[conclusion];
 const fromConclusion="Окклюзия ПМЖВ, состояние после стентирования ПМЖВ, стент без признаков рестеноза и тромбоза.";
 const toConclusion="Окклюзия ПМЖВ, состояние после стентирования ПМЖВ.";
 a.equal(originalConclusion.split(fromConclusion).length,2,"Exactly one known old-stent assessment in designated conclusion");
 expected[target].outputs[conclusion]=originalConclusion.replace(fromConclusion,toConclusion);
 a.deepEqual(actual,expected);
 const deltas=[];
 for(const n of Object.keys(frozen))for(let i=0;i<6;i++)if(actual[n].outputs[i]!==frozen[n].outputs[i])deltas.push({name:n,field:i,before:frozen[n].outputs[i],after:actual[n].outputs[i]});
 a.deepEqual(deltas,[{name:target,field,before:original,after:expected[target].outputs[field]},{name:target,field:conclusion,before:originalConclusion,after:expected[target].outputs[conclusion]}]);
 const report={sha256:sha,bytes:fs.statSync(file).size,unchangedFields:148,approvedExactDeltaFields:2,totalFields:150,deltas,issues};
 if(process.env.QA_OUT)fs.writeFileSync(path.join(process.env.QA_OUT,"baseline-delta-result.json"),JSON.stringify(report,null,2)+"\n");
 console.log("TOTAL",cases.length,"six-field captures; 148 unchanged + 2 exact approved neutral KAG and conclusion deltas = 150 field values, 0 JS, 0 HTTP");
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
module.exports={cases,prepare};
