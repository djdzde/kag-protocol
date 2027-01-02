const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const out=path.resolve(process.argv[2]||''),root=path.resolve(__dirname,'../../..');
assert(process.argv[2]&&!out.startsWith(root+path.sep),'Specify separate output HTML outside the repository');
execFileSync(process.execPath,[path.join(root,'build.js'),out],{cwd:root,stdio:'inherit'});
fs.writeFileSync(out,fs.readFileSync(out,'utf8').replace('<head>',`<head><meta http-equiv="Content-Security-Policy" content="connect-src 'none'; form-action 'none'">`).replace(/<title>[^<]*<\/title>/,'<title>ТЕСТ 4.40 · исправления</title>'));
