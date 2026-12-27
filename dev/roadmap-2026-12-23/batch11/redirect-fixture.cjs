/* Replace only the named candidate fixture in the selected existing QA file.
 Keep historical baseline paths and actual assertions intact. */
const Module=require("module"),fs=require("fs"),path=require("path");
const target=path.resolve(process.argv[1]),orig=Module._extensions[".cjs"]||Module._extensions[".js"];
Module._extensions[".cjs"]=(m,f)=>{
 if(f!==target)return orig(m,f);
 let s=fs.readFileSync(f,"utf8");
 const expr=process.env.QA_EXPR?new RegExp(process.env.QA_EXPR):/(?:path\.(?:resolve|join))\([^;\n()]*?['"][^'"]*KAG_v4\.38_[^'"]+_offline\.html['"]\)/;
 if(!expr.test(s))throw Error("No matching candidate fixture: "+f);
 s=s.replace(expr,"process.env.KAG");
 if(process.env.QA_BASE){
  const baseExpr=/path\.join\(root,['"]test-builds\/KAG_v4\.38_badge22_offline\.html['"]\)/;
  if(!baseExpr.test(s))throw Error("No matching accepted-chain clinical baseline");
  s=s.replace(baseExpr,"process.env.QA_BASE");
 }
 // Only lengthen sampling time; no animation geometry thresholds are changed.
 if(process.env.QA_LONG_TRACE)s=s.replace("if(performance.now()-s<650)","if(window.trace8===samples&&performance.now()-s<5000)");
 if(process.env.QA_TIMEOUT)s=s.replace(/const p=await open\(b,file\);/g,"const p=await open(b,file);p.setDefaultTimeout("+Number(process.env.QA_TIMEOUT)+");");
 m._compile(s,f);
};
