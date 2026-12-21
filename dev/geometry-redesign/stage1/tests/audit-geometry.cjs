const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const load = name => fs.readFileSync(path.join(__dirname, "..", name), "utf8");
const geometry = load("geometry.js").replace(" return (cards,broken)=>{",
  " return { selectedStations, buildScene, layoutScene, renderSceneSVG, resolveOverlapGraph };\n return (cards,broken)=>{");
const api = new Function(geometry + "\nreturn STENT_MINI;")();

test("RCA destination eligibility is shared with reconciliation and restores the original value", () => {
  let dominance = "п";
  const e = { closest: () => ({ dataset: { k: "pka" } }), matches: () => true,
    ".etx": { checked:true }, ".exb":{value:"zmzhv"} };
  const doc = { addEventListener() {} };
  const fn = new Function("$","$$","document","XB","row","vis","OZ","on",
    load("rca-transition.js") + "\nreturn {rcaDestinationEligible,unresolvedRcaTransition,unresolvedRcaCards};");
  const a = fn((q,c) => q === "#dom" ? {value:dominance} : c[q], () => [e], doc,
    {pka:["zbv","zmzhv"]}, k => k ? {} : null, () => false, () => true, () => true);
  assert.equal(a.rcaDestinationEligible("zmzhv"),true);
  dominance = "л";
  assert.equal(a.rcaDestinationEligible("zmzhv"),false);
  assert.deepEqual(a.unresolvedRcaCards(),[e]);
  dominance = "п";
  assert.equal(a.unresolvedRcaTransition(e),false);
  assert.equal(e[".exb"].value,"zmzhv");
});

test("a boundary and remaining thirds all contribute to the displayed span", () => {
  assert.deepEqual(api.selectedStations([2],[0],[0,1,2]),{from:1.28,to:5.8,single:null});
  const boundary=api.selectedStations([],[0],[0,1]);
  assert.ok(Math.abs(boundary.from-1.28)<1e-10&&Math.abs(boundary.to-2.72)<1e-10);
  assert.equal(boundary.single,null);
  assert.deepEqual(api.selectedStations([0],[],[0]),{from:.19999999999999996,to:1.8,single:1});
  const mixed=api.selectedStations([0],[1],[0,1,2]);
  assert.ok(Math.abs(mixed.from-.2)<1e-10&&Math.abs(mixed.to-4.72)<1e-10);
});

function axis(k, name, children = [], at = null) {
  return { k,name,at,children,limit:6 };
}
function implant(id,k,route,extra) {
  return {id,k,route,member:[],coverage:{[k]:[0]},section:"",location:1,...extra};
}
function verifyAnchored(a,b,anatomy) {
  const edges=api.resolveOverlapGraph([a,b]).overlaps;
  assert.equal(edges.length,1);
  const scene=api.buildScene([a,b],edges,anatomy);
  const route=()=>scene.implants.map(i=>i.route.map(r=>[r.artery,r.from,r.to]));
  const before=route();
  const result=api.layoutScene(scene);
  assert.deepEqual(route(),before);
  assert.equal(scene.implants.length,2);
  assert.equal(result.zones.length,1);
  assert.equal(result.zones[0].anchored,true);
  for(const active of [a,b]){
    const svg=api.renderSceneSVG(scene,result,active,"audit");
    assert.match(svg,/sm-context-contour/);
    assert.match(svg,/sm-overlap/);
    assert.doesNotMatch(svg,/×2/);
  }
}
test("LAD ostial overlap has fixed axial extents and two visible paint layers", () => {
  const root=axis("pm","ПМЖВ");
  verifyAnchored(implant(1,"pm",[{artery:"pm",from:0,to:1.8,ostial:true}],{ostial:true}),
    implant(2,"pm",[{artery:"pm",from:.2,to:1.8,ostial:false}],{overlap:true}),{roots:[root],nodes:[root]});
});
test("LCx → OM against OM ostial remains two stents with a shared marker", () => {
  const child=axis("vtk","ВТК",[],3.6),root=axis("ov","ОВ",[child]);
  verifyAnchored(implant(1,"ov",[{artery:"ov",from:2.2,to:6,ostial:false},{artery:"vtk",from:0,to:1.7,ostial:true}],
    {target:"vtk",coverage:{ov:[1],vtk:[0]}}),
    implant(2,"vtk",[{artery:"vtk",from:0,to:1.8,ostial:true}],{overlap:true,ostial:true}),{roots:[root],nodes:[root,child]});
});
