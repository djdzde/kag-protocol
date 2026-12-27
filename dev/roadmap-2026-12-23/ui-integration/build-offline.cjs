const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../../..');
const output=path.resolve(process.argv[2]||path.join(root,'test-builds/KAG_v4.38_UI_integrated_offline.html'));
execFileSync(process.execPath,[path.join(root,'build.js'),output],{stdio:'inherit'});
const html=fs.readFileSync(output,'utf8');
if(!/<head>/i.test(html))throw Error('Missing HTML head');
fs.writeFileSync(output,html.replace(/<head>/i,`<head>
<meta http-equiv="Content-Security-Policy" content="connect-src 'none'; form-action 'none'; object-src 'none'; img-src 'self' data: blob:; media-src 'self' data: blob:">
`).replace(/<title>/i,'<title>ТЕСТ UI integrated · '));
