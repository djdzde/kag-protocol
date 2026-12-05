// Сборка генератора из исходников src/ в один файл.
//   node build.js            → KAG.html рядом с build.js
//   node build.js <выход>    → в указанный файл
//   --txt                    → ещё и «KAG - журнал изменений.txt» рядом с выходом
// Порядок частей задан в src/manifest.json и совпадает с порядком в KAG.html.
const fs=require('fs'),path=require('path');
const a=process.argv.slice(2),txt=a.includes('--txt'),O=path.resolve(a.find(x=>x!='--txt')||path.join(__dirname,'KAG.html')),S=path.join(__dirname,'src');
const m=JSON.parse(fs.readFileSync(path.join(S,'manifest.json'),'utf8'));
fs.writeFileSync(O,m.parts.map(p=>typeof p=='string'?fs.readFileSync(path.join(S,p),'utf8'):p.t).join(''));
if(txt)fs.copyFileSync(path.join(S,'changelog.txt'),path.join(path.dirname(O),'KAG - журнал изменений.txt'));
console.log('собрано:',O,fs.statSync(O).size,'байт');
