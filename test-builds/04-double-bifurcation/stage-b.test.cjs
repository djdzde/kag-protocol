// Run with Playwright and Chromium installed: node --test test-builds/04-double-bifurcation/stage-b.test.cjs
// Set KAG_STAGE_B_SCREENSHOTS to a directory to capture the three demo screenshots.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { before, after, test } = require("node:test");
const { chromium } = require("playwright");

const build = path.join(__dirname, "KAG_v4.38_DUAL_STAGE_B_offline.html");
const stageA = path.join(__dirname, "KAG_v4.38_DUAL_STAGE_A_offline.html");
const assets = process.env.KAG_STAGE_B_SCREENSHOTS;
let browser;
before(async () => { browser = await chromium.launch({ executablePath: process.env.KAG_STAGE_A_CHROMIUM }); });
after(async () => { await browser?.close(); });

async function open(t, file = build) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" });
  await context.route(/^https?:/, route => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
  });
  await page.goto(pathToFileURL(file).href);
  return page;
}

const button = (page, preview) => page.locator(`#stage-b-demo [data-preview="${preview}"]`).click();

async function read(page) {
  return page.locator("#stage-b-demo").evaluate(dialog => {
    const svg = dialog.querySelector("svg.stage2-scene[data-technique=dual]");
    const meshes = [...svg.querySelectorAll(".sm-active")].map(el => ({
      sq: el.dataset.devices, num: el.dataset.number, route: el.dataset.route,
      roles: el.dataset.memberships, d: el.querySelector(".sm-hit").getAttribute("d"),
      color: el.querySelector("path[stroke]").getAttribute("stroke"),
    }));
    const contour = svg.querySelector(".sm-through-contour");
    return {
      contour: {
        d: contour.getAttribute("d"),
        width: +contour.getAttribute("stroke-width"),
        coversJunctions: [...svg.querySelectorAll("[data-junction]")].every(el =>
          contour.isPointInStroke(new DOMPoint(+el.dataset.x, +el.dataset.y))),
        onTop: svg.querySelectorAll(".sm-active")[meshes.length - 1].classList.contains("sm-primary"),
      },
      walls: [...svg.querySelectorAll(".sm-culotte-walls")].map(el => ({
        stage: el.dataset.stage, device: el.dataset.device, d: el.getAttribute("d"),
        dash: el.getAttribute("stroke-dasharray"),
      })),
      ostial: [...svg.querySelectorAll("[data-dual-ostium]")].map(el => el.dataset.dualOstium),
      shared: meshes.find(mesh => mesh.sq === dialog.dataset.shared),
      meshes,
      badges: [...svg.querySelectorAll(".sm-number")].map(el => [el.dataset.forDevice, el.dataset.number]),
      junctions: [...svg.querySelectorAll("[data-junction]")].map(el => [
        el.dataset.junction, Number(el.querySelector("circle").getAttribute("cx")),
      ]),
      axes: [...svg.querySelectorAll("[data-artery-axis]")].map(el => el.dataset.arteryAxis),
      labels: Object.fromEntries([...svg.querySelectorAll("[data-artery-label]")].map(label => {
        const text = label.querySelector("text");
        const bounds = text.getBBox();
        return [label.dataset.arteryLabel, {
          text: text.textContent, y: bounds.y, right: bounds.x + bounds.width,
        }];
      })),
      width: svg.viewBox.baseVal.width,
      ghost: svg.querySelectorAll(".sm-ghost").length,
      ghostHit: svg.querySelectorAll(".sm-ghost .sm-hit").length,
      overlap: svg.querySelectorAll(".sm-overlap").length,
      near: svg.querySelectorAll(".sm-context-contour").length,
      chosen: dialog.querySelector("#stage-b-device").dataset.device,
      zoom: Number(getComputedStyle(dialog.querySelector(".stage-b-body")).zoom),
    };
  });
}
function verify(state, route, roles, count, zoom, number = "2") {
  assert.equal(state.meshes.length, count);
  assert.equal(new Set(state.meshes.map(m => m.sq)).size, count);
  assert.equal(new Set(state.badges.map(b => b[1])).size, count);
  assert.deepEqual(state.badges, state.meshes.map(m => [m.sq, m.num]).sort((a, b) => Number(a[1]) - Number(b[1])));
  assert.deepEqual([state.shared.route, state.shared.roles, state.shared.num, state.shared.color], [route, roles, number, "#145a98"]);
  assert.ok(state.meshes.every(m => m.d.match(/M/g).length === 1 && m.d.includes("L")));
  assert.equal(state.contour.d, state.shared.d);
  assert.equal(state.contour.width, 12.5);
  assert.ok(state.contour.coversJunctions && state.contour.onTop);
  assert.ok(state.meshes.filter(m => m !== state.shared).every(m => m.color === "#3876a4"));
  for (const wall of state.walls) {
    assert.equal(wall.d.match(/M/g).length, 2);
    assert.ok(wall.dash);
    assert.notEqual(wall.device, state.shared.sq);
    assert.ok(state.meshes.some(mesh => mesh.sq === wall.device));
  }
  assert.equal(state.junctions.length, 2);
  assert.notEqual(state.junctions[0][1], state.junctions[1][1]);
  assert.equal(state.ghost, 1);
  assert.equal(state.ghostHit, 0);
  assert.ok(state.overlap > 0 && state.near > 0);
  assert.deepEqual(Object.keys(state.labels).sort(), [...state.axes].sort());
  assert.ok(Object.values(state.labels).every(label => label.y >= 0 && label.right <= state.width));
  assert.equal(state.zoom, zoom);
}

async function meshClick(page, sq, fraction) {
  const point = await page.locator(`#stage-b-diagram .sm-active[data-devices="${sq}"] .sm-hit`).evaluate((el, fraction) => {
    const p = el.getPointAtLength(el.getTotalLength() * fraction).matrixTransform(el.getScreenCTM());
    return { x: p.x, y: p.y, hit: document.elementFromPoint(p.x, p.y)?.closest("[data-dual-pick]")?.dataset.dualPick };
  }, fraction);
  assert.equal(point.hit, sq);
  await page.mouse.click(point.x, point.y);
  assert.equal((await read(page)).chosen, sq);
}
async function screenshot(page, name) {
  if (!assets) return;
  fs.mkdirSync(assets, { recursive: true });
  await page.locator("#stage-b-demo").screenshot({ path: path.join(assets, name), animations: "disabled" });
}

test("all four surfaces use the same mesh, badge and click target across the two LM layouts", async t => {
  const page = await open(t);
  const native = () => page.evaluate(() => ({
    history: HIST.map(entry => entry.sig), seq: SEQ, implants: $$(".srow .ent").length,
    text: Array.from({ length: 6 }, (_, index) => $("#o" + (index + 1)).value),
  }));
  const initial = await native();
  for (const [kind, route, child, reachZoom] of [
    ["lad", "tr pm", "dv", "1"], ["lcx", "tr ov", "vtk", "1.2"],
  ]) {
    await page.selectOption("#stage-b-case", kind);
    await page.selectOption("#stage-b-zoom", reachZoom);
    let common;
    for (const preview of ["chooser", "wizard", "saved", "editor"]) {
      await button(page, preview);
      const state = await read(page);
      verify(state, route, "distal:main proximal:main", 2, Number(reachZoom));
      assert.ok(state.axes.includes(child));
      assert.deepEqual(state.walls.map(wall => wall.stage), ["proximal"]);
      if (common) assert.deepEqual(state.meshes, common);
      common = state.meshes;
      if (preview === "wizard") {
        await page.selectOption("#stage-b-step", "proximal");
        assert.equal(await page.locator("#stage-b-stages [data-current]").getAttribute("data-stage"), "proximal");
      }
      const other = state.meshes.find(m => m.sq !== state.shared.sq);
      // The common shaft belongs to the through implant, the branch to the secondary.
      await meshClick(page, other.sq, 0.85);
      await meshClick(page, state.shared.sq, 0.1);
      await page.locator(`#stage-b-diagram .sm-number[data-for-device="${other.sq}"]`).press("Enter");
      assert.equal((await read(page)).chosen, other.sq);
    }
    if (kind === "lad") {
      await page.locator(`#stage-b-diagram .sm-number[data-for-device="${(await read(page)).shared.sq}"]`).click();
      await screenshot(page, "stage-b-100.png");
    }
  }
  assert.deepEqual(await native(), initial);
});

test("inversion preserves shared identity, while the editor updates and saves its physical reach", async t => {
  const page = await open(t);
  await page.selectOption("#stage-b-case", "lcx");
  await page.selectOption("#stage-b-zoom", "1.2");
  await button(page, "editor");
  const baseline = await read(page);
  await page.check("#stage-b-invert");
  const inverted = await read(page);
  verify(inverted, "tr ov", "distal:side proximal:main", 3, 1.2, "3");
  assert.equal(inverted.shared.sq, baseline.shared.sq);
  const distal = inverted.meshes.find(m => m.route === "ov vtk" && m.roles === "distal:main");
  assert.equal(distal?.color, "#3876a4");
  assert.deepEqual(inverted.walls.map(wall => wall.stage).sort(), ["distal", "proximal"]);
  await meshClick(page, distal.sq, 0.85);
  await meshClick(page, inverted.shared.sq, 0.1);
  await page.selectOption("#stage-b-end", "1");
  const adjusted = await read(page);
  assert.equal(adjusted.shared.sq, inverted.shared.sq);
  assert.equal(adjusted.shared.num, inverted.shared.num);
  assert.notEqual(adjusted.shared.d, inverted.shared.d);
  await button(page, "saved");
  assert.deepEqual((await read(page)).meshes, baseline.meshes);
  await button(page, "wizard");
  await page.locator("#stage-b-save").click();
  assert.deepEqual((await read(page)).meshes, adjusted.meshes);
  await screenshot(page, "stage-b-120.png");
});

test("LAD–D1–D2 keeps two distinct junctions on one artery at 150%", async t => {
  const page = await open(t);
  await page.selectOption("#stage-b-case", "diag");
  await page.selectOption("#stage-b-zoom", "1.5");
  await button(page, "wizard");
  const state = await read(page);
  verify(state, "pm", "proximal:main distal:main", 2, 1.5);
  assert.ok(state.axes.includes("dv") && state.axes.includes("dv2"));
  assert.deepEqual([state.labels.dv.text, state.labels.dv2.text], ["ДВ1", "ДВ2"]);
  assert.ok(Math.abs(state.labels.dv.y - state.labels.dv2.y) >= 20);
  assert.ok(state.meshes.some(m => m.route === "pm dv2"));
  const sharedEnd = page.locator(`#stage-b-diagram .sm-number[data-for-device="${state.shared.sq}"]`);
  await sharedEnd.click();
  assert.equal((await read(page)).chosen, state.shared.sq);
  await screenshot(page, "stage-b-150.png");
});

test("all eight techniques keep one through implant and TAP + TAP marks both ostia", async t => {
  const page = await open(t);
  await button(page, "wizard");
  const proximal = page.locator("#stage-b-proximal-tech");
  assert.deepEqual(await proximal.locator("option").evaluateAll(els => els.map(el => el.value)),
    ["prov", "T", "rT", "tt", "rtt", "crush", "dk", "cul"]);
  const baseline = await read(page);
  for (const tech of ["prov", "T", "rT", "tt", "rtt", "crush", "dk", "cul"]) {
    await proximal.selectOption(tech);
    const state = await read(page);
    const sideFirst = ["rT", "rtt", "crush", "dk"].includes(tech);
    verify(state, "tr pm", "distal:main proximal:main", tech === "prov" ? 1 : 2, 1, sideFirst ? "3" : "2");
    assert.equal(state.shared.sq, baseline.shared.sq);
    assert.deepEqual(state.walls.map(wall => wall.stage), tech === "cul" ? ["proximal"] : []);
    assert.deepEqual(state.ostial, ["T", "rT", "crush", "dk"].includes(tech) ? ["proximal"] : []);
  }
  await proximal.selectOption("T");
  await page.selectOption("#stage-b-distal-tech", "T");
  const tap = await read(page);
  verify(tap, "tr pm", "distal:main proximal:main", 3, 1);
  assert.deepEqual(tap.ostial.sort(), ["distal", "proximal"]);
  assert.deepEqual(tap.walls, []);
  for (const implant of tap.meshes) await meshClick(page, implant.sq, 0.85);
  await page.locator("#stage-b-save").click();
  assert.deepEqual((await read(page)).meshes, tap.meshes);
  await screenshot(page, "stage-b-double-tap.png");
});

test("ordinary single-bifurcation wizard, saved card and protocol match Stage A", async t => {
  async function ordinary(page, hasDemo) {
    if (hasDemo) await page.locator("#stage-b-close").click();
    const sq = await page.evaluate(() => {
      $("#stent").checked = true;
      const rowEl = $('.srow[data-k="pm"]');
      const put = (location, size, order) => {
        addSt(rowEl, location);
        const card = $$(".ent", rowEl).at(-1);
        $(".ez", card).value = size;$(".eord", card).value = order;
        return card.dataset.seq;
      };
      put("2", "3x18", "1");
      const sq = put("0", "3,5x24", "2");
      addBif("pm", true);
      upd();
      BFCH($(".bifb"));
      return sq;
    });
    await page.locator('#bfch [data-bfch-t="prov"]').click();
    await page.locator(`#bfch .wiz-stent-line[data-seq="${sq}"]`).click();
    const numbers = await page.locator(".wmap .sm-number").evaluateAll(els => els.map(el => el.dataset.number));
    await page.locator("#bfch .create11").click();
    const result = await page.evaluate(() => ({
      text: Array.from({ length: 6 }, (_, index) => $("#o" + (index + 1)).value),
      meshes: $$(".mini11 .sm-hit").map(el => el.getAttribute("d")),
      numbers: $$(".mini11 .sm-number").map(el => el.dataset.number),
      records: BIFREC().map(bif => [bif.tech, bif.st.map(({el,role}) => [el.dataset.seq, role])]),
      stats: STATF(),
    }));
    return { numbers, result };
  }
  const baseline = await ordinary(await open(t, stageA), false);
  const next = await ordinary(await open(t), true);
  assert.deepEqual(next.numbers, ["2"]);
  assert.deepEqual(next.result.numbers, ["2"]);
  assert.deepEqual(next, baseline);
});
