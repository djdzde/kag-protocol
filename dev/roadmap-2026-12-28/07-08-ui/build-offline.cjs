const fs=require("node:fs"),path=require("node:path"),{execFileSync}=require("node:child_process");
const root=path.resolve(__dirname,"../../..");
if(!process.argv[2])throw Error("Specify a separate path for the offline test HTML");
const out=path.resolve(process.argv[2]);
if(out===path.join(root,"KAG.html"))throw Error("Do not overwrite production KAG.html");
execFileSync(process.execPath,[path.join(root,"build.js"),out],{stdio:"inherit"});
const html=fs.readFileSync(out,"utf8")
 .replace("<head>",'<head><meta http-equiv="Content-Security-Policy" content="connect-src \'none\'; form-action \'none\'">')
 .replace(/<title>[^<]*<\/title>/,"<title>ТЕСТ · дополнительный доступ и фон окон · база КАГ 4.39</title>");
fs.writeFileSync(out,html);
