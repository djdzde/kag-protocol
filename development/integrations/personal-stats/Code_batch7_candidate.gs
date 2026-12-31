const PERSONAL_SHEET_ID="1j4v6CG3eSL9SMr7sQtTTkAoeJCeXESlHdScWDKxtKsk";
// Batch 7 proposal only. Merge into verified current deployment before use.
function doGet(event){
 if(event?.parameter?.a==='cap')return ContentService.createTextOutput(JSON.stringify({snapshot:1,caseMetrics:1,accessLateralityOverflow:1}))
  .setMimeType(ContentService.MimeType.JSON);
 return ContentService.createTextOutput('KAG personal receiver');
}
function doPost(event){
 const result=ok=>ContentService.createTextOutput(JSON.stringify({ok})).setMimeType(ContentService.MimeType.JSON);
 try{
  const raw=event?.postData?.contents;
  if(typeof raw!=="string"||raw.length>20000)return result(false);
  const x=JSON.parse(raw),password=PropertiesService.getScriptProperties().getProperty("PERSONAL_STATS_PASSWORD");
  if(!password||typeof x.password!=="string"||x.password!==password)return result(false);
  const record=personalStatsRecord(x);
  if(!record)return result(false);
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(5000))return result(false);
  try{
   const sheet=SpreadsheetApp.openById(PERSONAL_SHEET_ID).getSheetByName("Случаи"),last=sheet.getLastRow();
   if(!sheet.getRange('H1').getValue()&&!sheet.getRange('I1').getValue())
    sheet.getRange('H1:I1').setValues([['SYNTAX Score','На АКШ']]);
   const found=last>1?sheet.getRange(2,1,last-1,1).createTextFinder(record[0]).matchEntireCell(true).findNext():null;
   const row=found?found.getRow():last+1;
   if(found){
    const previous=sheet.getRange(row,1,1,9).getValues()[0];
    if(Number(previous[5]||0)>=record[5])return result(true);
    record[1]=previous[1];
    record[6]=previous[6]; // preserve original first-copy time; legacy rows stay blank
    if(!Object.prototype.hasOwnProperty.call(x,"syntaxScore")){record[7]=previous[7];record[8]=previous[8]}
   }
   sheet.getRange(row,1,1,record.length).setValues([record]);
   sheet.getRange('H:H').setNumberFormat('0.0');
   const book=SpreadsheetApp.openById(PERSONAL_SHEET_ID);
   const summary=book.getSheetByName('Метрики Batch 7')||book.insertSheet('Метрики Batch 7');
   summary.getRange('A1:B2').setValues([['SYNTAX Score · измерено',''],['На АКШ','']]);
   summary.getRange('B1').setFormula("=COUNT('Случаи'!H2:H)");
   summary.getRange('B2').setFormula("=SUM('Случаи'!I2:I)");
   SpreadsheetApp.flush();
  }finally{lock.releaseLock()}
  return result(true);
 }catch(_){return result(false)}
}
// Item 15: exact finite allowlist; historical unsided labels are never converted.
function accessSideTag_(value){
 return /^доступ: (лучевой \(табакерка\)|лучевой \(обычный\)|локтевой|плечевой|бедренный), (правый|левый)$/.test(value);
}
function personalStatsRecord(x){
 if(typeof x.s!=="string"||!/^[a-z0-9]{6,80}$/.test(x.s)||typeof x.v!=="string"||!/^\d+(?:\.\d+){1,3}$/.test(x.v))return null;
 if(!Number.isSafeInteger(x.rev)||x.rev<1)return null;
 if(!Array.isArray(x.c)||!x.c.length||x.c.length>170||x.c.filter(y=>typeof y!=="string"||!accessSideTag_(y)).length>160||x.c.some(y=>typeof y!=="string"||!y||y.length>180||/[\r\n]/.test(y)))return null;
 const categories=[...new Set(x.c)],total=categories.find(y=>/^стентов: \d+$/.test(y));
 const now=new Date(),day=Utilities.formatDate(now,"Europe/Moscow","yyyy-MM-dd");
 const [h,m,s]=Utilities.formatDate(now,"Europe/Moscow","HH:mm:ss").split(":").map(Number);
 const time=(h*3600+m*60+s)/86400;
 const metricPresent=Object.prototype.hasOwnProperty.call(x,'syntaxScore')||Object.prototype.hasOwnProperty.call(x,'aksh');
 if(metricPresent&&(!Object.prototype.hasOwnProperty.call(x,'syntaxScore')||!Object.prototype.hasOwnProperty.call(x,'aksh')||
  !(x.syntaxScore===null||(typeof x.syntaxScore==='number'&&Number.isFinite(x.syntaxScore)&&x.syntaxScore>=0))||
  typeof x.aksh!=='boolean'))return null;
 const score=metricPresent&&x.syntaxScore!==null?x.syntaxScore:'';
 const aksh=metricPresent?(x.aksh?1:0):'';
 return [x.s,day,x.v,JSON.stringify(categories),total?Number(total.slice(9)):0,x.rev,time,score,aksh];
}

function testPersonalStats(){
 runPersonalStatsTest(contents=>JSON.parse(doPost({postData:{contents}}).getContent()).ok);
}
function testPersonalStatsViaWeb(){
 const url=ScriptApp.getService().getUrl();
 if(!url)throw Error("Сначала разверните веб-приложение");
 runPersonalStatsTest(contents=>{
  const response=UrlFetchApp.fetch(url,{method:"post",contentType:"text/plain",payload:contents,muteHttpExceptions:true});
  if(response.getResponseCode()!==200)throw Error("Веб-приёмник: HTTP "+response.getResponseCode());
  return JSON.parse(response.getContentText()).ok===true;
 });
}
function runPersonalStatsTest(send){
 const password=PropertiesService.getScriptProperties().getProperty("PERSONAL_STATS_PASSWORD");
 if(!password)throw Error("Задайте PERSONAL_STATS_PASSWORD");
 const key="synthetic"+Utilities.getUuid().replace(/-/g,""),sheet=SpreadsheetApp.openById(PERSONAL_SHEET_ID).getSheetByName("Случаи");
 const call=(rev,c,givenPassword=password)=>send(JSON.stringify({s:key,v:"4.36",rev,c,password:givenPassword}));
 const matches=()=>{const last=sheet.getLastRow();return last>1?sheet.getRange(2,1,last-1,1).createTextFinder(key).matchEntireCell(true).findAll():[]};
 try{
  if(call(1,["КАГ"],"invalid")||matches().length)throw Error("Ключ не проверен");
  if(!call(1,["КАГ","стентов: 0"])||!call(2,["КАГ","стентирование","стентов: 2"])||!call(1,["КАГ","стентов: 0"]))throw Error("Запись не подтверждена");
  const rows=matches();
  if(rows.length!==1)throw Error("Повторная копия не обновила строку");
  const row=sheet.getRange(rows[0].getRow(),1,1,6).getValues()[0];
  if(row[4]!==2||row[5]!==2)throw Error("Устаревший снимок перезаписал результат");
  console.log("Проверка пройдена: авторизация, создание, обновление и защита от устаревшего снимка.");
 }finally{for(const cell of matches().reverse())sheet.deleteRow(cell.getRow())}
}
