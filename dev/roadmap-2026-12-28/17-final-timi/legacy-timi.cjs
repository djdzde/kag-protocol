/* Run the 03.3 text oracle on the current accepted 03.6 export rules.
   Only old clipboard expectation is adapted; all TIMI assertions are intact. */
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module");
const f=path.resolve(__dirname,"../03-anomalies/anomaly-routes-p1-timi-mixed.cjs");
process.env.ONLY||="actual entered independent flow|later direct event|persistent observed|unobserved parent|exhaustive grade";
const disabled="assert(await copy(p).isDisabled());",enabled="assert.equal(await copy(p).isDisabled(),false);";
const source=fs.readFileSync(f,"utf8").replaceAll(disabled,enabled)
 .replace("assert(v.disabled);","assert.equal(v.disabled,false);")
 .replace(enabled+"fs.writeFileSync(path.join(out,'persistent-child.txt')",disabled+"assert.deepEqual(await p.evaluate(()=>MISS.map(e=>e.id)),[\"cat2\"]);fs.writeFileSync(path.join(out,'persistent-child.txt')");
const run=new Module(f,module);run.filename=f;run.paths=Module._nodeModulePaths(path.dirname(f));run._compile(source,f);
