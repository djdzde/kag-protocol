const PERSONAL_SHEET_ID="1j4v6CG3eSL9SMr7sQtTTkAoeJCeXESlHdScWDKxtKsk";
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
   const found=last>1?sheet.getRange(2,1,last-1,1).createTextFinder(record[0]).matchEntireCell(true).findNext():null;
   const row=found?found.getRow():last+1;
   if(found){
    const previous=sheet.getRange(row,1,1,7).getValues()[0];
    if(Number(previous[5]||0)>=record[5])return result(true);
    record[1]=previous[1];
    record[6]=previous[6]; // preserve original first-copy time; legacy rows stay blank
   }
   sheet.getRange(row,1,1,record.length).setValues([record]);
   SpreadsheetApp.flush();
  }finally{lock.releaseLock()}
  return result(true);
 }catch(_){return result(false)}
}
function personalStatsRecord(x){
 if(typeof x.s!=="string"||!/^[a-z0-9]{6,80}$/.test(x.s)||typeof x.v!=="string"||!/^\d+(?:\.\d+){1,3}$/.test(x.v))return null;
 if(!Number.isSafeInteger(x.rev)||x.rev<1)return null;
 if(!Array.isArray(x.c)||!x.c.length||x.c.length>160||x.c.some(y=>typeof y!=="string"||!y||y.length>180||/[\r\n]/.test(y)))return null;
 const categories=[...new Set(x.c)],total=categories.find(y=>/^стентов: \d+$/.test(y));
 const now=new Date(),day=Utilities.formatDate(now,"Europe/Moscow","yyyy-MM-dd");
 const [h,m,s]=Utilities.formatDate(now,"Europe/Moscow","HH:mm:ss").split(":").map(Number);
 const time=(h*3600+m*60+s)/86400;
 return [x.s,day,x.v,JSON.stringify(categories),total?Number(total.slice(9)):0,x.rev,time];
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
