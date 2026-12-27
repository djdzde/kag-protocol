const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../../..');
const output=path.resolve(process.argv[2]||path.join(root,'test-builds/KAG_v4.38_item24_offline.html'));
execFileSync(process.execPath,[path.join(root,'dev/roadmap-2026-12-23/batch6/build-offline.cjs'),output],{stdio:'inherit'});
fs.writeFileSync(output,fs.readFileSync(output,'utf8').replace('<title>ТЕСТ Batch 6 · ','<title>ТЕСТ Item 24 · '));
