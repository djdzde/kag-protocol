const fs=require("node:fs"),path=require("node:path"),{execFileSync}=require("node:child_process");
const out=process.argv[2];if(!out)throw Error("Specify an isolated output HTML");
execFileSync(process.execPath,[path.join(__dirname,"../03-anomalies/build-offline.cjs"),out],{stdio:"inherit"});
const filename=path.resolve(out),s=fs.readFileSync(filename,"utf8");
fs.writeFileSync(filename,s.replace(/<title>[^<]*<\/title>/,"<title>ТЕСТ · порядок описания стенозов и извитости · КАГ 4.40</title>"));
