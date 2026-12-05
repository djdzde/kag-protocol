// Таблица форм для вычитки: все названия артерий во всех вариантах и падежах.
// node forms.js <grammar.js> <выход.html>
const fs=require('fs');const G=process.argv[2],O=process.argv[3];
eval(fs.readFileSync(G,'utf8').replace(/window\./g,'globalThis.').replace(/^const |^let /gm,'var '));
const FN={pm:"Передняя межжелудочковая",dv:"Диагональные",ima:"Интермедиарная",ov:"Огибающая",vtk:"Тупого края",zm:"Задняя межжелудочковая",zb:"Заднебоковые"};
const KS={pm:["pm"],dv:["dv","dv2","dv3"],ima:["ima"],ov:["ov","zbvo","zmo"],vtk:["vtk","vtk2","vtk3"],zm:["zmzhv","zmo"],zb:["zbv","zbv2","zbv3","zbvo"]};
const C=[["и","кто? что?"],["р","кого? чего?"],["д","кому? чему?"],["в","кого? что?"],["т","кем? чем?"],["п","о ком? о чём?"]];
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
let h=`<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Таблица форм названий артерий</title><style>
body{font:14px/1.45 system-ui,Segoe UI,Arial;margin:24px;color:#1d2430;max-width:1400px}h1{font-size:20px}h2{font-size:16px;margin:28px 0 6px}
table{border-collapse:collapse;width:100%;margin:6px 0 14px}td,th{border:1px solid #d5dbe3;padding:4px 7px;vertical-align:top;text-align:left}th{background:#f1f4f8;font-weight:600}
td.k{white-space:nowrap;font-weight:600}.d{color:#6b7684;font-size:12px}.ex{color:#34557a}p.note{color:#56606c;max-width:900px}</style></head><body>
<h1>Таблица форм названий артерий</h1><p class="note">Все формы, которые генератор может написать для каждого варианта названия. Строки «в тексте» — как это выглядит в протоколе. Вариант по умолчанию отмечен ★. Если форма неверна — сообщите номер строки.</p>`;
let n=0;
for(const f in ANV){h+=`<h2>${FN[f]}</h2>`;ANV[f].forEach((v,vi)=>{ANS[f]=vi;h+=`<table><tr><th style="width:110px">${vi==0?"★ ":""}${esc(v[0])}</th>${C.map(c=>`<th>${c[0]}. <span class="d">${c[1]}</span></th>`).join("")}<th>в тексте</th></tr>`;
 for(const k of KS[f]){if(f=="zm"&&k=="zmo"&&0)continue;n++;
  const ex=[`${ATL(k)}: в проксимальной трети стенозирована до 70%.`,`проводник проведен в дистальный отдел ${AFN(k,"р")} (${AN(k)})`].concat(f=="vtk"&&k=="vtk"?[`(ОВ) представлена крупной ${AFN(k,"т")} (${AN(k)})`]:[]);
  h+=`<tr><td class="k">${n}. ${esc(AN(k))}</td>${C.map(c=>`<td>${esc(AFN(k,c[0]))}</td>`).join("")}<td class="ex">${ex.map(esc).join("<br>")}</td></tr>`;
  if(/^(dv|vtk|zbv)$/.test(k)){n++;h+=`<tr><td class="k">${n}. ${esc(AN(k,1))}</td>${C.map(c=>`<td>${esc(AFN(k,c[0],1))}</td>`).join("")}<td class="ex">${esc(ATL(k).replace(/ \((.*)\)$/,"-1 ($1-1)"))}: …</td></tr>`}}
 h+=`</table>`;ANS[f]=0})}
h+=`<h2>Число и согласование</h2><table><tr><th>правило</th><th>примеры</th></tr>
<tr><td>число</td><td>${[1,2,3,4,5,11,12,21,22,25,101].map(x=>x+" "+NUMF(x,"стент","стента","стентов")).join(", ")}<br>${[1,2,5,11,21,22].map(x=>x+" "+NUMF(x,"балл","балла","баллов")).join(", ")}</td></tr>
<tr><td>род</td><td>Ствол ЛКА: стенозирован${AGR("tr","","а")}; ${ATL("pm")}: стенозирован${AGR("pm","","а")}</td></tr>
<tr><td>сегменты</td><td>ствол: в среднем${SEGW("tr",[1],"п")}, в среднем и дистальном${SEGW("tr",[1,2],"п")}, стеноза среднего${SEGW("tr",[1],"р")}, среднего и дистального${SEGW("tr",[1,2],"р")}<br>остальные: в средней${SEGW("pm",[1],"п")}, стеноза средней${SEGW("pm",[1],"р")}</td></tr></table></body></html>`;
fs.writeFileSync(O,h);console.log("строк",n);
