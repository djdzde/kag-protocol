const PERSONAL_SHEET_ID="1j4v6CG3eSL9SMr7sQtTTkAoeJCeXESlHdScWDKxtKsk";
function doPost(event){
 const result=ok=>ContentService.createTextOutput(JSON.stringify({ok})).setMimeType(ContentService.MimeType.JSON);
 try{
  const raw=event?.postData?.contents;
  if(typeof raw!=="string"||raw.length>20000)return result(false);
  const x=JSON.parse(raw),token=PropertiesService.getScriptProperties().getProperty("PERSONAL_STATS_TOKEN");
  if(!token||token.length<32||x.token!==token)return result(false);
  const record=personalStatsRecord(x);
  if(!record)return result(false);
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(5000))return result(false);
  try{
   const sheet=SpreadsheetApp.openById(PERSONAL_SHEET_ID).getSheetByName("Случаи"),last=sheet.getLastRow();
   const found=last>1?sheet.getRange(2,1,last-1,1).createTextFinder(record[0]).matchEntireCell(true).findNext():null;
   const row=found?found.getRow():last+1;
   if(found)record[1]=sheet.getRange(row,2).getValue();
   sheet.getRange(row,1,1,record.length).setValues([record]);
   SpreadsheetApp.flush();
  }finally{lock.releaseLock()}
  return result(true);
 }catch(_){return result(false)}
}
function personalStatsRecord(x){
 if(typeof x.s!=="string"||!/^[a-z0-9]{6,80}$/.test(x.s)||typeof x.v!=="string"||!/^\d+(?:\.\d+){1,3}$/.test(x.v))return null;
 if(!Array.isArray(x.c)||!x.c.length||x.c.length>160||x.c.some(y=>typeof y!=="string"||!y||y.length>180||/[\r\n]/.test(y)))return null;
 const categories=[...new Set(x.c)],total=categories.find(y=>/^стентов: \d+$/.test(y));
 const day=Utilities.formatDate(new Date(),"Europe/Moscow","yyyy-MM-dd");
 return [x.s,day,x.v,JSON.stringify(categories),total?Number(total.slice(9)):0];
}
