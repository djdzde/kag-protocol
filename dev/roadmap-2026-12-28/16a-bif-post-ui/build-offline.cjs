const fs=require("node:fs"),path=require("node:path"),{execFileSync}=require("node:child_process");
const out=process.argv[2];if(!out)throw Error("Specify an isolated output HTML");
execFileSync(process.execPath,[path.join(__dirname,"../11a-overlap-eligibility/build-offline.cjs"),out],{stdio:"inherit"});
const file=path.resolve(out);
fs.writeFileSync(file,fs.readFileSync(file,"utf8").replace(/<title>[^<]*<\/title>/,"<title>ТЕСТ 16A · постдилатация · КАГ 4.40</title>"));
