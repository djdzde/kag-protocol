// From the repository root with Playwright and Chromium installed:
// node --test test-builds/04-double-bifurcation/stage-a.test.cjs
// Optional environment: KAG_STAGE_A_BASE and KAG_STAGE_A_CHROMIUM.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { before, after, test } = require("node:test");
const { chromium } = require("playwright");

const build = path.join(__dirname, "KAG_v4.38_DUAL_STAGE_A_offline.html");
const stable = process.env.KAG_STAGE_A_BASE || path.join(__dirname, "../../KAG.html");
let browser;

before(async () => {
  browser = await chromium.launch({ executablePath: process.env.KAG_STAGE_A_CHROMIUM });
});
after(async () => { await browser?.close(); });

async function open(t, html = build) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  t.after(() => context.close());
  await context.route(/^https?:/, route => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  t.after(() => assert.deepEqual(errors, []));
  await page.goto(pathToFileURL(path.resolve(html)).href);
  await page.evaluate(() => {
    window.fixtureImplant = (artery, location, size) => {
      const row = document.querySelector(`.srow[data-k="${artery}"]`);
      document.querySelector("#stent").checked = true;
      addSt(row, location);
      const card = [...row.querySelectorAll(".ent")].at(-1);
      card.querySelector(".ez").value = size;
      return card;
    };
    window.fixtureRead = () => ({
      text: Array.from({ length: 6 }, (_, index) => document.querySelector("#o" + (index + 1)).value),
      stats: [STATC(STCOUNT().length), STATF()],
      implants: STCOUNT().map(implant => implant.sq),
      routes: sl().filter(implant => !implant.bap).map(
        ({ sq, k, tr1, tb, tt, xt, xb, xtt }) => ({ sq, k, tr1, tb, tt, xt, xb, xtt })
      ),
      bifurcations: BIFREC().map(({ seq, tech, st }) => [seq, tech, st.map(({ el, role }) => [el.dataset.seq, role])]),
      checks: BIFCHK(),
    });
    if (typeof BIF_STAGE_A !== "undefined") window.fixtureDual = () => {
      const shared = fixtureImplant("tr", "o", "3,5x24");
      shared.querySelector(".tr1").checked = true;
      shared.querySelector(".trs").value = "pm";
      const other = fixtureImplant("tr", "o", "3x18");
      other.querySelector(".tr1").checked = true;
      other.querySelector(".trs").value = "ov";
      upd();
      const sharedSq = +shared.dataset.seq, otherSq = +other.dataset.seq;
      return {
        shared, other, sharedSq, otherSq,
        stages: [
          { id: "distal", src: "pm", bm: "pm", bs: "dv", tech: "prov", members: [{ sq: sharedSq, role: "main" }] },
          { id: "proximal", src: "tr", bm: "tr-pm", bs: "ov", tech: "cul", members: [
            { sq: sharedSq, role: "main" }, { sq: otherSq, role: "side" },
          ] },
        ],
      };
    };
  });
  return page;
}

test("two ordered memberships resolve to one native physical implant", async t => {
  const page = await open(t);
  const state = await page.evaluate(() => {
    const { shared, sharedSq, otherSq, stages } = fixtureDual();
    const before = fixtureRead();
    const applied = BIF_STAGE_A.apply(sharedSq, stages);
    const group = BIFREC({ includeDrafts: true });
    const depth = HIST.length;
    const duplicate = BIF_STAGE_A.apply(sharedSq, stages);
    const duplicateJunction = BIF_STAGE_A.apply(sharedSq, [
      stages[0], { ...stages[0], id: "duplicate" },
    ]);
    const missingImplant = BIF_STAGE_A.apply(sharedSq, [stages[0], {
      ...stages[1], members: [{ sq: sharedSq, role: "main" }, { sq: 99999, role: "side" }],
    }]);
    upd(1);
    return {
      sharedSq, otherSq, applied, duplicate, duplicateJunction, missingImplant, before, after: fixtureRead(),
      depthUnchanged: depth === HIST.length,
      sameCard: group.length === 2 && group.every(stage => stage.st.some(
        member => member.sq === sharedSq && member.el === shared
      )),
      stages: group.map(({ id, order, tech }) => [id, order, tech]),
      visibleDual: !!document.querySelector(".draft14, .bifb, #bfch"),
    };
  });
  assert.equal(state.applied, true);
  assert.equal(state.duplicate, false);
  assert.equal(state.duplicateJunction, false);
  assert.equal(state.missingImplant, false);
  assert.equal(state.depthUnchanged, true);
  assert.equal(state.sameCard, true);
  assert.equal(state.visibleDual, false);
  assert.deepEqual(state.stages, [["distal", 0, "prov"], ["proximal", 1, "cul"]]);
  assert.deepEqual(state.before.implants.sort(), [state.sharedSq, state.otherSq].sort());
  assert.equal(state.before.routes.find(route => route.sq === state.sharedSq).tb, "pm");
  state.after.implants.sort();
  assert.deepEqual(state.after, state.before);
});

test("native Undo restores stage edits, order, deletions and physical references", async t => {
  const page = await open(t);
  const result = await page.evaluate(() => {
    const { sharedSq, otherSq, stages } = fixtureDual();
    const read = () => BIFREC({ includeDrafts: true }).map(
      ({ id, order, tech, st }) => [id, order, tech, st.map(({ sq, role }) => [sq, role])]
    );
    const undoNative = () => document.querySelector("#undo").click();
    const removeCard = sq => document.querySelector(`.ent[data-seq="${sq}"] [data-del]`).click();
    BIF_STAGE_A.apply(sharedSq, stages);
    const initial = read();
    BIF_STAGE_A.apply(sharedSq, [{
      ...stages[1], bm: "tr-ov", bs: "pm", tech: "T",
      members: [{ sq: sharedSq, role: "side" }, { sq: otherSq, role: "main" }],
    }, stages[0]]);
    const edited = read();
    undoNative();
    const afterEdit = read();
    const card = document.querySelector(`.ent[data-seq="${sharedSq}"]`);
    card.querySelector(".ez").value = "3,5x28";
    upd();
    const sharedSizes = BIF_STAGE_A.records().map(stage =>
      stage.st.find(member => member.sq === sharedSq).el.querySelector(".ez").value
    );
    undoNative();
    const restoredSize = document.querySelector(`.ent[data-seq="${sharedSq}"] .ez`).value;
    BIF_STAGE_A.removeStage(sharedSq, "distal");
    const afterStageDelete = read();
    const implantsAfterStageDelete = STCOUNT().length;
    undoNative();
    const restoredStage = read();
    removeCard(otherSq);
    const afterOtherDelete = read();
    const countAfterOtherDelete = STCOUNT().length;
    undoNative();
    const restoredOther = read();
    removeCard(sharedSq);
    const afterSharedDelete = read();
    const countAfterSharedDelete = STCOUNT().length;
    undoNative();
    const restoredShared = read();
    const restoredElement = document.querySelector(`.ent[data-seq="${sharedSq}"]`);
    const sameRestoredCard = BIF_STAGE_A.records().every(stage => stage.st.some(
      member => member.sq === sharedSq && member.el === restoredElement
    ));
    BIF_STAGE_A.remove(sharedSq);
    const afterGroupDelete = read();
    const countAfterGroupDelete = STCOUNT().length;
    undoNative();
    const restoredGroup = read();
    undoNative();
    return {
      sharedSq, otherSq, initial, edited, afterEdit, sharedSizes, restoredSize, afterStageDelete, implantsAfterStageDelete,
      restoredStage, afterOtherDelete, countAfterOtherDelete, restoredOther, afterSharedDelete,
      countAfterSharedDelete, restoredShared, sameRestoredCard, afterGroupDelete,
      countAfterGroupDelete, restoredGroup, afterApplyUndo: read(),
    };
  });
  const { sharedSq, otherSq, initial } = result;
  assert.equal(initial.length, 2);
  assert.deepEqual(result.edited, [
    ["proximal", 0, "T", [[sharedSq, "side"], [otherSq, "main"]]],
    ["distal", 1, "prov", [[sharedSq, "main"]]],
  ]);
  assert.deepEqual(result.afterStageDelete, [["proximal", 0, "cul", initial[1][3]]]);
  assert.deepEqual(result.sharedSizes, ["3,5x28", "3,5x28"]);
  assert.equal(result.restoredSize, "3,5x24");
  assert.equal(result.implantsAfterStageDelete, 2);
  assert.deepEqual(result.afterOtherDelete, [initial[0], ["proximal", 1, "cul", [[sharedSq, "main"]]]]);
  assert.equal(result.countAfterOtherDelete, 1);
  assert.deepEqual(result.afterSharedDelete, []);
  assert.equal(result.countAfterSharedDelete, 1);
  assert.deepEqual(result.afterGroupDelete, []);
  assert.equal(result.countAfterGroupDelete, 2);
  assert.equal(result.sameRestoredCard, true);
  for (const restored of [result.afterEdit, result.restoredStage, result.restoredOther, result.restoredShared, result.restoredGroup]) {
    assert.deepEqual(restored, initial);
  }
  assert.deepEqual(result.afterApplyUndo, []);
});

test("ordinary single bifurcation matches stable v4.38 through native edit and Undo", async t => {
  async function control(page) {
    return page.evaluate(() => {
      fixtureImplant("pm", "2", "3x18");
      const main = fixtureImplant("pm", "0", "3,5x24");
      addBif("pm", true);
      const bif = document.querySelector(".bifb");
      main.querySelector(".ebf").checked = true;
      main.dataset.bfx = bif.dataset.seq;
      main.dataset.bfPickRole = "main";
      upd();
      const before = fixtureRead();
      main.querySelector(".ez").value = "3,5x28";
      upd();
      const edited = fixtureRead();
      document.querySelector("#undo").click();
      return { before, edited, restored: fixtureRead() };
    });
  }
  const baseline = await control(await open(t, stable));
  const result = await control(await open(t));
  assert.equal(result.before.bifurcations.length, 1);
  assert.equal(result.before.bifurcations[0][2].length, 1);
  assert.equal(result.before.implants.length, 2);
  assert.ok(result.before.text.some((text, index) => text !== result.edited.text[index]));
  assert.deepEqual(result.restored, result.before);
  assert.deepEqual(result, baseline);
});
