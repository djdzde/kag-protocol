const GEN={},BH={};const normalizeProtocolText=v=>RNGF(String(v)).replace(/(\s)по секвенциального /g,"$1по секвенциальному ");const put=(id,v)=>{v=normalizeProtocolText(v).replace(/\s+$/,"");if(v&&!/[.!?]$/.test(v))v+=".";GEN[id]=v;const w=()=>{const t=$("#"+id);if(!t.dataset.d&&t.value!==v){const old=t.value;t.value=v;if(window.HLON&&!UNDOING&&old)hlMark(t,old,v)}};if(window.GFX)GFX.push(w);else w()};
const fem_as=()=>AC[$("#acc").value][2]=="f"&&on("as");
const gpA=()=>(on("stent")&&on("oks")?$$(".srow .acs").find(a=>!a.hidden&&$(".gp",a).checked):null)||(on("stent")?$("#evts .evt[data-t=gp]"):null),gpN=()=>{const g=gpA();return g?($(".gpd",g).value=="Интегрилина"?"Интегрилин":"эптифибатид"):""};
const canSutureAccess=({a,as})=>a[2]==="b"||a[2]==="f"&&!as;
const sutOn=()=>!!gpA()&&accessIsSutured({a:AC[$("#acc").value],as:fem_as()});
const accessIsSutured=({a,as})=>a[2]==="f"&&!as&&$("#sut").value!=="n"||a[2]==="b"&&$("#sut").value==="y";
const pciAccessEventKey=(order,seq)=>isNaN(order)?-2+(+seq)*.001:order;
function pciAccessPlan(kag=kagAccesses(), stent=on("stent")){
 const list=kag.map(access=>({...access,owner:"kag-"+access.site})), initial=list.at(-1), before=new Map(), exchanges=new Map();
 if(stent){
  const events=$$("#evts .evt[data-t=ac]"), key=event=>pciAccessEventKey(parseFloat($(".evo",event).value),event.dataset.seq);
  events.sort((a,b)=>key(a)-key(b));
  for(const event of events){
   const value=field=>$("."+field,event)?.value||"", id=event.dataset.seq;
   before.set(id,list.map(access=>access.site));
   if(value("adx")==="r"){
    const site=value("ara"), access=list.findLast(z=>z.site===(site===""?initial.site:+site));
    if(access){exchanges.set(id,access.owner);access.size=value("arf")||"7"}
    continue;
   }
   const site=+value("ada"), a=AC[site];
   if(a)list.push({site,a,size:value("adf")||initial.size,as:a[2]==="f"&&value("ads")==="1",owner:"pci-"+id});
  }
 }
 return {list,before,exchanges};
}
function ACL(stent=on("stent")){
 const gp=stent&&gpA();
 return pciAccessPlan(kagAccesses(),stent).list.map(access=>({...access,sut:!!gp&&accessIsSutured(access)}));
}

function ACFIN(list){
 const hasAdditionalKag=kagExtraAccesses().length>0;
 const grouped=(!hasAdditionalKag||list.every(z=>z.a[2]===list[0].a[2]))&&list.every(z=>!z.sut&&!z.as);
 if(grouped)return "Интродьюсеры удалены. Гемостаз. Наложены асептические давящие повязки.";
 return cap(list.map(z=>{
  const site=hasAdditionalKag?z.a[1]:accessVessel(z.a);
  if(z.sut)return `интродьюсер в ${site} подшит к коже, наложена асептическая повязка`;
  if(z.as)return `интродьюсер из ${site} удален, гемостаз устройством AngioSeal, наложена асептическая повязка`;
  return `интродьюсер из ${site} удален, гемостаз, наложена асептическая давящая повязка`;
 }).join("; "))+".";
}
// Идентификаторы строк сохраняются отдельно от формулировок и условий их вывода.
const REC_ACCESS = {r:"Лучевой", f:"Бедренный", a:"Бедренный · AngioSeal", b:"Плечевой"};
const REC_EVENTS = {
  pf:{label:"Перфорация", position:"Пишется всегда вверху", text:"ЭхоКГ cito и в динамике (контроль сепарации листков перикарда)"},
  gp:{label:"Эптифибатид", position:"Пишется всегда вверху", text:"продолжить инфузию эптифибатида"},
  aksh:{label:"АКШ", position:"Пишется всегда внизу", text:"консультация кардиохирурга для решения вопроса о проведении операции аортокоронарного шунтирования"}
};
const REC_GP_HINT = "При отмеченной инфузии эптифибатида стандартные строки о снятии или ослаблении повязок пропускаются. Контроль повязок выводится, если эта строка включена в сценарии.";
const recAccess = z => z.a[2]==="f"&&z.as ? "a" : z.a[2];
const recKey = (stent,accesses) => (stent?"s":"k")+":"+accesses.map(recAccess).join("+");

function recSettings(value) {
  const settings={};
  if(!value||typeof value!=="object") return settings;
  for(const [key,rows] of Object.entries(value)){
    if(!/^(?:pf|gp|aksh|k:[rfab]|s:[rfab](?:\+[rfab])*)$/.test(key)||!Array.isArray(rows)) continue;
    const ids=new Set();
    const valid=[];
    for(const row of rows){
      if(!row||typeof row.id!=="string"||ids.has(row.id)) continue;
      if(/^u\d+$/.test(row.id)&&typeof row.text==="string"){
        const text=row.text.trim().replace(/[\r\n]+/g," ").trim();
        if(!text) continue;
        valid.push({id:row.id,on:row.on!==false,text,access:Number.isInteger(row.access)&&row.access>=0?row.access:-1});
      }else if(/^(?:standard|dapt|control|rest|arm|band\d+)$/.test(row.id)){
        valid.push({id:row.id,on:row.on!==false});
      }else continue;
      ids.add(row.id);
    }
    if(valid.length) settings[key]=valid;
  }
  return settings;
}

function recRows(defaults, saved) {
  const pending=new Map(defaults.map(row=>[row.id,row]));
  const rows=[];
  for(const config of saved||[]){
    const row=pending.get(config.id);
    if(row){
      rows.push({...row,on:config.on!==false});
      pending.delete(config.id);
    }else if(typeof config.text==="string"){
      rows.push({...config, custom:true});
    }
  }
  return rows.concat([...pending.values()].map(row=>({...row,on:true})));
}

function recEventRows(id, settings, gp) {
  const text=REC_EVENTS[id].text+(id==="gp"&&gp==="Интегрилина"?" (Интегрилин)":"");
  return recRows([{id:"standard",text}],settings[id]);
}

function recScenarioRows(stent, accesses, hours, gp) {
  const multi=accesses.length>1, rows=[];
  if(stent) rows.push({id:"dapt",text:"двойная антитромбоцитарная терапия"});
  rows.push({id:"control",text:multi?"контроль повязок в области сосудистых доступов":"контроль повязки в области сосудистого доступа"});
  const fem=accesses.filter(z=>z.a[2]==="f"), arm=accesses.filter(z=>z.a[2]==="b");
  if(fem.length) rows.push({id:"rest",label:"Бедренный доступ",text:fem.some(z=>z.sut)?"строгий постельный режим":fem.every(z=>z.as)?"постельный режим 4–6 ч":"строгий постельный режим 24 ч"});
  if(arm.length){
    const sides=[...new Set(arm.map(z=>z.a[1].startsWith("прав")?"правой":"левой"))];
    rows.push({id:"arm",label:"Плечевой доступ",text:`ограничение подвижности ${sides.length>1?"обеих верхних конечностей":sides[0]+" верхней конечности"}${arm.some(z=>z.sut)?"":" – 12 ч"}`});
  }
  accesses.forEach((z,index)=>{
    const type=recAccess(z);
    const d=type==="f"||type==="a"?"24":type==="b"?"12":stent?"3":"2";
    const k=(stent?"s|":"k|")+(type==="a"?"fa":type);
    const n=z.a[1].replace(" в области анатомической «табакерки»","");
    const action=type==="a"?"снять асептическую повязку":type==="f"||type==="b"?"снять давящую повязку":"ослабить давящую повязку";
    const h=hours(k)??d;
    rows.push({id:"band"+index,access:index,label:multi?REC_ACCESS[type]+" · "+(index===0?"основной":"дополнительный "+index):"",text:`${action} через ${h} ч`,action,h,d,k,n,suppressed:!!gp||(multi&&!!z.sut)});
  });
  return rows;
}

function recScenarioOutput(rows, accesses) {
  const enabled=rows.filter(row=>row.on&&!row.suppressed&&(!row.custom||row.access<0||accesses[row.access]));
  const bands=enabled.filter(row=>row.k);
  const bandStart=enabled.findIndex(row=>row.k);
  const same=bands.every(row=>row.text===bands[0].text);
  const adjacent=bands.length>1&&enabled.slice(bandStart,bandStart+bands.length).every(row=>row.k);
  const output=[];
  enabled.forEach(row=>{
    if(!row.k){output.push(row);return}
    if(same&&adjacent){
      if(row===bands[0]) output.push({text:row.text.replace("давящую повязку","давящие повязки").replace("асептическую повязку","асептические повязки"),band:bands});
      return;
    }
    const name=accesses.length>1&&(bands.length>1||rows.some(other=>other.k&&!other.on));
    output.push({text:name?row.text.replace(/ через /,` в области ${row.n} через `):row.text,band:[row]});
  });
  return output;
}

function recText(rows){
  return rows.length?"РЕКОМЕНДОВАНО: "+rows.map(row=>"– "+row.text).join(";\n")+".":"";
}

function recs(stent) {
  const all=ACL(stent);
  const accesses=all.length>1?all:[{a:AC[$("#acc").value],as:on("as"),sut:sutOn()}];
  const g=stent?gpA():null, settings=LS.pz?.recs||{};
  const scenario=recRows(recScenarioRows(stent,accesses,k=>BH[k]!==undefined?BH[k]:LS._bh?.[k],g),settings[recKey(stent,accesses)]);
  const rows=recScenarioOutput(scenario,accesses);
  const event=(id,condition,gp)=>condition?recEventRows(id,settings,gp).filter(row=>row.on):[];
  const output=[
    ...event("pf",stent&&$("#evts .evt[data-t=pf]")),
    ...event("gp",g,g?$(".gpd",g).value:""),
    ...rows,
    ...event("aksh",on("aksh"))
  ];
  // Позиции соответствуют итоговому блоку, включая пользовательские строки и события.
  window.RECK=window.RECK||{};
  RECK[stent?1:0]=output.map(row=>row.band||null);
  return recText(output);
}
