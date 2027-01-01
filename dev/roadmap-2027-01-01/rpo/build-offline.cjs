const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{execFileSync}=require("node:child_process");
const [mode,filename]=process.argv.slice(2),root=path.resolve(__dirname,"../../..");
assert(["baseline","draft"].includes(mode)&&filename,"Specify baseline|draft and an isolated output HTML");
const out=path.resolve(filename);
assert(!out.startsWith(root+path.sep),"Use an output directory outside the checkout");
execFileSync(process.execPath,[path.join(root,"build.js"),out],{cwd:root,stdio:"inherit"});
const title=mode==="baseline"?"ТЕСТ 16A · постдилатация · КАГ 4.40":"ТЕСТ РПО-1 · КАГ 4.40";
fs.writeFileSync(out,fs.readFileSync(out,"utf8")
 .replace("<head>",'<head><meta http-equiv="Content-Security-Policy" content="connect-src \'none\'; form-action \'none\'">')
 .replace(/<title>[^<]*<\/title>/,"<title>"+title+"</title>"));
