const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");

const filename = process.argv[2];
if (!filename) throw new Error("Usage: node tests/verify.cjs KAG_stage1_QA.json");
const { matrix, mutations } = JSON.parse(readFileSync(filename, "utf8"));
const byId = new Map(matrix.map(scenario => [scenario.id, scenario]));

test("the full matrix passed at 100%, 120%, 130% and 150%", () => {
  assert.equal(byId.size, 44);
  for (const { id, error, differences, tests } of matrix) {
    assert.equal(error, undefined, id);
    assert.deepEqual(differences, [], id);
    assert.deepEqual(tests.map(t => t.zoom), [1, 1.2, 1.3, 1.5], id);
    for (const t of tests) {
      assert.deepEqual(t.routeErrors, [], id + " route at " + t.zoom);
      assert.deepEqual(t.defects, [], id + " layout at " + t.zoom);
      assert.ok(t.b.every(card => card.view[0] === 1366 && card.view[1] === 768), id);
    }
  }
});

test("adjacent cards use identical axes and keep geometry with blank sizes", () => {
  for (const id of ["RCA", "LM"]) {
    const blank = byId.get(id + "-empty");
    const filled = byId.get(id);
    for (const [i, t] of filled.tests.entries()) {
      const signature = cards => cards.map(({ route, vessels, overlap }) => ({ route, vessels, overlap }));
      assert.ok(t.b.every(card => JSON.stringify(card.vessels) === JSON.stringify(t.b[0].vessels)), id);
      assert.deepEqual(signature(t.b), signature(blank.tests[i].b), id);
    }
  }
});

test("only complete overlapped stents contribute to same-third multipliers", () => {
  const expected = new Map([
    ["2x", ["×2", "×2"]],
    ["3x", ["×3", "×3", "×3"]],
    ["3partial", ["×2", "×2", ""]],
    ["3partial-mid", ["×2", "", "×2"]],
    ["2partial", ["", ""]],
    ["2no", ["", ""]],
  ]);
  for (const [id, labels] of expected) for (const t of byId.get(id).tests)
    assert.deepEqual(t.b.map(card => card.labels.find(label => label.startsWith("×")) || ""), labels, id);
});

test("editing, statistics, ribbon and undo match the original build", () => {
  assert.equal(mutations.length, 6);
  for (const m of mutations) {
    assert.equal(m.error, undefined, m.action);
    for (const k of ["before", "after", "undo", "baseRestored", "candidateRestored"])
      assert.deepEqual(m[k], [], m.action + " " + k);
    assert.equal(m.geometryChanged, m.action !== "pressure", m.action);
    assert.equal(m.geometryRestored, true, m.action);
  }
});
