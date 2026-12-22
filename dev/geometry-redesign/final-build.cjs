// Build exact offline test candidate from canonical src/, without changing production KAG.html.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process'),{createHash}=require('node:crypto');
const root=path.resolve(__dirname,'../..'),dest=path.join(root,'test-builds/KAG_v4.36_final_aligned_offline.html');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kag-final-'));
try{
 const raw=path.join(tmp,'raw.html');execFileSync(process.execPath,[path.join(root,'build.js'),raw]);
 const source=fs.readFileSync(raw,'utf8'),marker='<meta charset="utf-8">',preview='const KAG_PREVIEW_BUILD=false;';
 for(const token of [marker,preview])if(source.split(token).length!==2)throw new Error('Offline build hook missing or ambiguous: '+token);
 const result=Buffer.from(source.replace(marker,marker+"<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; frame-src 'self' blob: data:; connect-src 'none'; base-uri 'none'; form-action 'none'\">").replace(preview,'const KAG_PREVIEW_BUILD=true;'));
 console.log('SHA-256',createHash('sha256').update(result).digest('hex'));
 if(process.argv[2]==='--check'){if(!result.equals(fs.readFileSync(dest)))throw Error('Final HTML does not match canonical source');console.log('Final HTML matches canonical source byte for byte');}
 else fs.writeFileSync(process.argv[2]||dest,result,{flag:'wx'});
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
