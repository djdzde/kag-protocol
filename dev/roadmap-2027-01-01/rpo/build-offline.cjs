const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{execFileSync}=require("node:child_process");
const [mode,filename]=process.argv.slice(2),root=path.resolve(__dirname,"../../..");
assert(["baseline","draft","rpo2","rpo3","rpo4","rpo5","rpo6","rpo7"].includes(mode)&&filename,"Specify baseline|draft|rpo2|rpo3|rpo4|rpo5|rpo6|rpo7 and an isolated output HTML");
const out=path.resolve(filename);
assert(!out.startsWith(root+path.sep),"Use an output directory outside the checkout");
execFileSync(process.execPath,[path.join(root,"build.js"),out],{cwd:root,stdio:"inherit"});
const title=mode==="baseline"?"ТЕСТ 16A · постдилатация · КАГ 4.40":mode==="draft"?"ТЕСТ РПО-1 · КАГ 4.40":mode==="rpo2"?"ТЕСТ РПО-2 · КАГ 4.40":mode==="rpo3"?"ТЕСТ РПО-3 · КАГ 4.40":mode==="rpo4"?"ТЕСТ РПО-4 · КАГ 4.40":mode==="rpo5"?"ТЕСТ РПО-5 · КАГ 4.40":mode==="rpo6"?"ТЕСТ РПО-6 · КАГ 4.40":"ТЕСТ РПО-7 · КАГ 4.40";
fs.writeFileSync(out,fs.readFileSync(out,"utf8")
 .replace("<head>",'<head><meta http-equiv="Content-Security-Policy" content="connect-src \'none\'; form-action \'none\'">')
 .replace(/<title>[^<]*<\/title>/,"<title>"+title+"</title>"));
