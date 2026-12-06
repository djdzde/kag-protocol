// Этап 0: полная проверка. node run.js check|base  [фильтр]   (KIND=act — только сценарии действий)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const MODE=process.argv[2]||'check',FLT=process.argv[3]||'';
const HTML=process.env.KAG||'/mnt/user-data/outputs/kag2.html';
const ET=JSON.parse(fs.readFileSync(path.join(__dirname,'../et/good.json'))).scenarios;
const ACT=require('./actions.js');
const UIF=path.join(__dirname,'ui_good.json'),ACF=path.join(__dirname,'act_good.json');
const uiG=fs.existsSync(UIF)?JSON.parse(fs.readFileSync(UIF)):{},acG=fs.existsSync(ACF)?JSON.parse(fs.readFileSync(ACF)):{};
const cmp=(a,b,p="")=>{if(JSON.stringify(a)===JSON.stringify(b))return[];if(typeof a!="object"||typeof b!="object"||!a||!b)return[p+": «"+String(JSON.stringify(a)).slice(0,200)+"» → «"+String(JSON.stringify(b)).slice(0,200)+"»"];if(Array.isArray(a)&&Array.isArray(b)&&a.length!=b.length&&typeof a[0]!="object"){const sa=new Set(a.map(String)),sb=new Set(b.map(String));return[p+": убрано "+JSON.stringify(a.filter(x=>!sb.has(String(x)))).slice(0,240)+" добавлено "+JSON.stringify(b.filter(x=>!sa.has(String(x)))).slice(0,240)]}return[...new Set(Object.keys(a).concat(Object.keys(b)))].flatMap(k=>cmp(a[k],b[k],p+"/"+k))};
(async()=>{const t0=Date.now();const b=await chromium.launch();const perr=[];const NP=+process.env.NP||4;const mkP=async()=>{const p=await b.newPage({viewport:{width:1600,height:1000}});p.on('pageerror',e=>perr.push(e.message));await p.goto('file://'+HTML);await p.waitForTimeout(800);await p.addScriptTag({path:path.join(__dirname,'page.js')});await p.evaluate(()=>ST0.setup());return p};const PS=[];for(let i=0;i<NP;i++)PS.push(await mkP());
const rep={txt:[],ui:[],und:[],eq:[],act:[],err:[]};const newUI={},newAct={};
const list=ET.map(s=>({kind:'et',sc:{name:s.name,steps:s.steps},out:s.out})).concat(ACT.map(s=>({kind:'act',sc:s}))).filter(x=>!FLT||x.sc.name.includes(FLT)).filter(x=>!process.env.KIND||x.kind==process.env.KIND);
let n=0;const RES=new Array(list.length);let qi=0;await Promise.all(PS.map(async p=>{while(qi<list.length){const i=qi++;RES[i]=await p.evaluate(async([sc,u])=>await ST0.one(sc,u),[list[i].sc,true]);n++;if(n%50==0)process.stderr.write(n+'/'+list.length+'\n')}}));
list.forEach((it,i)=>{const r=RES[i];
 if(r.err)rep.err.push(r.name+': '+r.err);
 if(r.und.length)rep.und.push(r.name+' — после «Отменить»: '+r.und.slice(0,4).join(' | '));
 if(r.eq.length)rep.eq.push(r.name+' — '+r.eq.join(' | '));
 if(it.kind=='et'){const ks=['o1','o3','o2','o4','o5','o6'].filter(k=>it.out[k]!==r.S.t[k]);if(ks.length)rep.txt.push(r.name+': '+ks.join(','));newUI[r.name]=r.S.u;if(uiG[r.name]){const d=cmp(uiG[r.name],r.S.u,'');if(d.length)rep.ui.push(r.name+': '+d.slice(0,4).join(' | '))}else if(MODE=='check')rep.ui.push(r.name+': нет эталона интерфейса')}
 else{newAct[r.name]=r.S;if(acG[r.name]){const d=cmp(acG[r.name],r.S,'');if(d.length)rep.act.push(r.name+': '+d.slice(0,4).join(' | '))}else if(MODE=='check')rep.act.push(r.name+': нет эталона')}
 });
if(MODE=='base'&&!FLT){fs.writeFileSync(UIF,JSON.stringify(newUI));fs.writeFileSync(ACF,JSON.stringify(newAct))}
const L=(t,a)=>{console.log(`— ${t}: ${a.length}`);a.slice(0,40).forEach(x=>console.log('   · '+x))};
console.log(`Проверено сценариев: ${list.length} (эталонов текста ${list.filter(x=>x.kind=='et').length}, сценариев действий ${list.filter(x=>x.kind=='act').length}), ${Math.round((Date.now()-t0)/1000)} с`);
L('тексты не совпали с эталоном',rep.txt);L('интерфейс не совпал с эталоном',rep.ui);L('«Отменить» вернуло не то состояние',rep.und);L('действие и обратное действие не вернули исходное',rep.eq);L('сценарии действий не совпали с эталоном',rep.act);L('ошибки выполнения шагов',rep.err);L('ошибки страницы',[...new Set(perr)]);
if(MODE=='base'&&!FLT)console.log('эталоны интерфейса и действий записаны');
await b.close()})();
