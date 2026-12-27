const fs=require("node:fs"),path=require("node:path"),{execFileSync}=require("node:child_process");
const root=path.resolve(__dirname,"../../..");
const out=path.resolve(process.argv[2]||path.join(root,"test-builds/KAG_v4.38_integrated_r3_offline.html"));
execFileSync(process.execPath,[path.join(root,"build.js"),out],{stdio:"inherit"});
const html=fs.readFileSync(out,"utf8").replace("<head>","<head><meta http-equiv=\"Content-Security-Policy\" content=\"connect-src 'none'; form-action 'none'\">").replace(/<title>[^<]*<\/title>/,"<title>ТЕСТ · финальная проверка · КАГ 4.38</title>");
fs.writeFileSync(out,html);
