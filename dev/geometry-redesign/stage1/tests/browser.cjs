const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { readBase, root, BUILD_PATH } = require("../build.cjs");

const [baselineFile, candidateFile = path.join(root, BUILD_PATH)] = process.argv.slice(2);
const fixture = fs.readFileSync(path.join(__dirname, "fixture.js"), "utf8");
const controls = fs.readFileSync(path.join(__dirname, "qa-ui.js"), "utf8");
function withFixture(html) {
  const csp = '<meta http-equiv="Content-Security-Policy" content="connect-src \'none\'; form-action \'none\'; img-src data: blob:; frame-src \'self\' data: blob:">';
  return html.replace(/<head(?:\s[^>]*)?>/i, m => m + csp) + "\n<script>" + fixture + "</script>";
}
const pages = new Map([
  ["/base-fixture.html", withFixture(readBase(baselineFile))],
  ["/new-fixture.html", withFixture(fs.readFileSync(candidateFile, "utf8"))],
  ["/QA.html", `<!doctype html><meta charset="utf-8"><title>КАГ · визуальная проверка этапа 1</title>
<style>body{font:14px system-ui;margin:0;color:#132f49}nav{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#e6eff5;position:sticky;top:0;z-index:5}iframe{display:block;width:1366px;height:768px;border:0}iframe[hidden]{display:none}body.running #baseline{position:absolute;top:40px;left:0;opacity:.05;pointer-events:none}pre{white-space:pre-wrap;margin:8px 10px}a[hidden]{display:none}</style>
<nav><button id="run">Полная проверка</button><select id="scenario"></select><select id="zoom"><option>100</option><option>120</option><option>130</option><option>150</option></select><button id="prev">◀</button><button id="next">▶</button><label><input id="old" type="checkbox"> исходная</label><span id="status">Загрузка</span><a id="download" hidden>JSON</a></nav>
<iframe id="candidate" src="new-fixture.html"></iframe><iframe id="baseline" src="base-fixture.html" hidden></iframe><pre id="result"></pre><pre id="raw" hidden></pre>
<script>${controls}</script>`],
]);
http.createServer((req, res) => {
  const page = pages.get(req.url.split("?")[0]);
  if (req.method !== "GET" || !page) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }).end(page);
}).listen(8766, "127.0.0.1", () => console.log("http://127.0.0.1:8766/QA.html"));
