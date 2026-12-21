const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");

const BASE_REF = "4e1d6b7b6e60f761d569fc8458b3018f250a82e2";
const BASE_PATH = "test-builds/KAG_v4.36_ROADMAP_dissection_location_offline.html";
const BASE_SHA256 = "1f616bee4528aa68695b9f145066f6e9330236b97726f3253aedc96fff787051";
const BUILD_PATH = "test-builds/KAG_v4.36_geometry_stage1_occlusion_branch_offline.html";
const root = path.resolve(__dirname, "../../..");
const cssStart = "/* Иллюстрация стента не участвует в раскладке карточки. */";
const cssEnd = ".ent:is(.bap,.recan,.inbif,[data-dual-role])>.stent-mini";
const geometryStart = "/* Условная мини-схема стента.";
const geometryEnd = "function bfEndField(e)";
const hiddenBranch = 'syncUiProp(o,"hidden",!vis(o.value));syncUiProp(o,"textContent",BNm(o.value))';
const selectableBranch = 'syncUiProp(o,"hidden",!vis(o.value)&&!(en.closest(".srow").dataset.k==="pka"&&$("#dom").value!=="л"&&OZ(o.value)));syncUiProp(o,"textContent",BNm(o.value))';

function readBase(filename) {
  const bytes = filename ? fs.readFileSync(filename) : execFileSync("git",
    ["show", BASE_REF + ":" + BASE_PATH], { cwd: root, maxBuffer: 8 * 1024 * 1024 });
  if (createHash("sha256").update(bytes).digest("hex") !== BASE_SHA256)
    throw new Error("Baseline SHA-256 does not match the audited snapshot");
  return bytes.toString("utf8");
}

function replaceSection(html, from, until, replacement) {
  const start = html.indexOf(from);
  const end = html.indexOf(until, start);
  if (start < 0 || end <= start || html.indexOf(from, start + from.length) !== -1)
    throw new Error("Unexpected section boundaries: " + from);
  const eol = html.includes("\r\n") ? "\r\n" : "\n";
  return html.slice(0, start) + replacement.replace(/\r?\n/g, eol) + eol + html.slice(end);
}

function build(source) {
  const css = fs.readFileSync(path.join(__dirname, "card.css"), "utf8").trimEnd();
  const geometry = fs.readFileSync(path.join(__dirname, "geometry.js"), "utf8").trimEnd();
  const withCss = replaceSection(source, cssStart, cssEnd, css);
  const withGeometry = replaceSection(withCss, geometryStart, geometryEnd, geometry + "\n");
  if (withGeometry.split(hiddenBranch).length !== 2)
    throw new Error("The stent transition selector must occur exactly once");
  return withGeometry.replace(hiddenBranch, selectableBranch);
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const check = args[0] === "--check";
  if (check) args.shift();
  const [baseFile, output = path.join(root, BUILD_PATH)] = args;
  const content = Buffer.from(build(readBase(baseFile)));
  if (check) {
    if (!content.equals(fs.readFileSync(output))) throw new Error("Test HTML is out of sync");
    console.log("The test HTML matches the sources byte for byte");
  } else {
    fs.writeFileSync(output, content, { flag: "wx" });
  }
}

module.exports = { build, readBase, root, BUILD_PATH };
