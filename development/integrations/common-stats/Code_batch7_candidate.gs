// HISTORICAL 4.32 REFERENCE ONLY. NOT VERIFIED AS DEPLOYED. DO NOT DEPLOY.
// BATCH 7 DRAFT based on 4.32 historical reference. VERIFY LIVE SOURCE BEFORE MERGE. NOT FOR DEPLOYMENT.
// Счётчик открытий генератора протоколов КАГ.
// Вставьте этот код в Google Таблице: Расширения → Apps Script.
// Каждое открытие генератора добавляет строку на лист «Открытия»,
// на листе «Итоги» считаются открытия и пользователи.
// Статистика: новые версии присылают снимок категорий по «Копировать» и обновляют ту же строку.
// Старые версии без признака snapshot продолжают дописывать категории, как раньше.
// Никаких данных пациента: только названия категорий.
// «Предложить идею» (окно журнала изменений): текст пользователя — строка на листе «Запросы».
// После замены кода: Развернуть → Управление развёртываниями → ✎ → Версия: «Новая версия».

const SHEET = 'Открытия';
const SUMMARY = 'Итоги';
const SESS = 'Сессии';
const CAT_ROW0 = 8; // с этой строки на «Итогах» — категории
const SESSION_KEY_HEADER = 'Ключ сессии (служебный)';

// Генератор присылает POST-запрос с версией и анонимным номером пользователя.
function doPost(e) {
  let d = {};
  try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) {}
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (d.t === 's') session_(d);
    else if (d.t === 'i') idea_(d);
    else if (d.t === 'u') updateFailure_(d);
    else if (!d.t) {
      const sh = sheet_();
      sh.appendRow([new Date(), String(d.v || '').slice(0, 20), String(d.id || '').slice(0, 40)]);
    }
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput('ok');
}

// Папка с генератором на Яндекс.Диске (публичная ссылка).
const YA_KEY = 'https://disk.yandex.ru/d/Hyz8fHXI3cCvpQ';

// GET-запросы:
//   ?a=ver  — номер последней версии генератора в папке на Яндекс.Диске (для компьютеров,
//             где Яндекс.Диск заблокирован, а Google доступен);
//   ?a=file — сам файл последней версии (генератор сохраняет его в «Загрузки»);
//   ?a=file&dl=1 — то же, но браузер сразу скачивает файл (запасная ссылка в генераторе);
//   ?a=bat  — «Открыть КАГ.bat» из той же папки (ссылка в «Как это работает»); &dl=1 — сразу скачать;
//   без параметров — проверка, что скрипт работает (открытие ничего не засчитывает).
function doGet(e) {
  const a = e && e.parameter && e.parameter.a;
  // Диагностика версии приёмника без записи в таблицу.
  if (a === 'cap') {
    return ContentService.createTextOutput(JSON.stringify({snapshot: 1, caseMetrics: 1, updateFailures: 1}))
      .setMimeType(ContentService.MimeType.JSON);
  }
  if (a === 'ver') {
    return ContentService.createTextOutput(JSON.stringify(latest_(false)))
      .setMimeType(ContentService.MimeType.JSON);
  }
  if (a === 'file') {
    // Для скачивания папка всегда читается заново (без кэша) — иначе после замены файла
    // на Диске скрипт мог искать уже удалённую версию.
    try {
      const L = latest_(true);
      if (!L.name) return ContentService.createTextOutput('ERR: ' + (L.err || 'в папке нет файла генератора'));
      const u = 'https://cloud-api.yandex.net/v1/disk/public/resources/download?public_key=' +
        encodeURIComponent(YA_KEY) + '&path=' + encodeURIComponent('/' + L.name);
      let html = '', e2 = '';
      for (let t = 0; t < 3 && !html; t++) {
        if (t) Utilities.sleep(1500 * t);
        try {
          const href = JSON.parse(UrlFetchApp.fetch(u).getContentText()).href;
          const r = UrlFetchApp.fetch(href, { muteHttpExceptions: true });
          if (r.getResponseCode() === 200) html = r.getContentText('UTF-8'); else e2 = 'Яндекс.Диск ответил ' + r.getResponseCode();
        } catch (err) { e2 = String(err); }
      }
      if (!html) return ContentService.createTextOutput('ERR: ' + e2);
      // ?a=file&dl=1 — прямое скачивание вкладкой браузера (если fetch из генератора не проходит).
      if (e.parameter.dl) return ContentService.createTextOutput(html)
        .downloadAsFile(String(L.name).replace(/%20/g, ' ').replace(/[_ ]*v\s*(\d+)[._,](\d+).*$/i, ' v$1.$2.html'));
      return ContentService.createTextOutput(html).setMimeType(ContentService.MimeType.TEXT);
    } catch (err) {
      return ContentService.createTextOutput('ERR: ' + err);
    }
  }
  if (a === 'bat') {
    // Файл .bat из папки с генератором (первый найденный *.bat).
    let txt = '', name = 'Открыть КАГ.bat', e2 = '';
    for (let t = 0; t < 3 && !txt; t++) {
      if (t) Utilities.sleep(1500 * t);
      try {
        const lr = UrlFetchApp.fetch('https://cloud-api.yandex.net/v1/disk/public/resources?limit=200&fields=_embedded.items.name&public_key=' +
          encodeURIComponent(YA_KEY), { muteHttpExceptions: true });
        const its = ((JSON.parse(lr.getContentText())._embedded || {}).items || []);
        const it = its.find(function (x) { return /\.bat$/i.test(x.name || ''); });
        if (!it) { e2 = 'в папке нет файла .bat'; break; }
        name = it.name;
        const href = JSON.parse(UrlFetchApp.fetch('https://cloud-api.yandex.net/v1/disk/public/resources/download?public_key=' +
          encodeURIComponent(YA_KEY) + '&path=' + encodeURIComponent('/' + it.name)).getContentText()).href;
        const r = UrlFetchApp.fetch(href, { muteHttpExceptions: true });
        if (r.getResponseCode() === 200) txt = r.getContentText('UTF-8'); else e2 = 'Яндекс.Диск ответил ' + r.getResponseCode();
      } catch (err) { e2 = String(err); }
    }
    if (!txt) return ContentService.createTextOutput('ERR: ' + e2);
    if (e.parameter.dl) return ContentService.createTextOutput(txt).downloadAsFile(name);
    return ContentService.createTextOutput(txt).setMimeType(ContentService.MimeType.TEXT);
  }
  sheet_();
  return ContentService.createTextOutput('Счётчик КАГ работает');
}

// Последняя версия в папке: { v: '2.125', name: 'KAG v2_125.html' }. Имена с точкой или
// подчёркиванием («KAG v2.125.html», «KAG v2_125.html»), а также «KAG%20v2.147.html»,
// «KAG_v2.147.html», «KAG v2.147 (1).html» и т. п. Для проверки версии — кэш 5 минут,
// для скачивания (fresh = true) — без кэша.
function latest_(fresh) {
  const cache = CacheService.getScriptCache(), props = PropertiesService.getScriptProperties();
  const c = fresh ? null : cache.get('ver');
  if (c) return JSON.parse(c);
  let out = { v: '', name: '', err: '' };
  // Яндекс иногда отвечает серверам Google ошибкой (429/5xx) — до 3 попыток с паузой.
  for (let t = 0; t < 3 && !out.v; t++) {
    if (t) Utilities.sleep(1500 * t);
    try {
      const r = UrlFetchApp.fetch('https://cloud-api.yandex.net/v1/disk/public/resources?limit=200&fields=_embedded.items.name&public_key=' +
        encodeURIComponent(YA_KEY), { muteHttpExceptions: true });
      const code = r.getResponseCode();
      if (code !== 200) { out.err = 'Яндекс.Диск ответил ' + code; continue; }
      const items = (JSON.parse(r.getContentText())._embedded || {}).items || [];
      let best = null;
      items.forEach(function (it) {
        const nm = String(it.name || '');
        const m = /^KAG/i.test(nm) && /\.html?$/i.test(nm) ? /v\s*(\d+)[._,](\d+)/i.exec(nm.replace(/%20/g, ' ')) : null;
        if (!m) return;
        const x = [+m[1], +m[2]];
        if (!best || x[0] > best.x[0] || (x[0] === best.x[0] && x[1] > best.x[1])) best = { x: x, name: it.name };
      });
      if (best) out = { v: best.x.join('.'), name: best.name, err: '' };
      else out.err = 'в папке нет файла генератора';
    } catch (err) { out.err = String(err); }
  }
  if (out.v) {
    cache.put('ver', JSON.stringify(out), 300);
    props.setProperty('last', JSON.stringify(out)); // последняя удачная версия — запас на случай сбоя
  } else {
    const last = props.getProperty('last');
    if (last) { const L = JSON.parse(last); L.err = out.err; return L; }
  }
  return out;
}

// Запустите эту функцию один раз вручную (▶ Выполнить), чтобы разрешить скрипту
// обращаться к Яндекс.Диску, и проверьте результат в журнале выполнения.
function testLatest() {
  Logger.log(JSON.stringify(latest_(true)));
}

// Сессия: дата, версия, пользователь и «1» в столбце каждой присланной категории.
// Новая категория — новый столбец на «Сессиях» и новая строка с итогом на «Итогах».
// Item 15: exact finite allowlist; historical unsided labels are never converted.
function accessSideTag_(value){
 return /^доступ: (лучевой \(табакерка\)|лучевой \(обычный\)|локтевой|плечевой|бедренный), (правый|левый)$/.test(value);
}
function session_(d) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  sheet_();
  let sh = ss.getSheetByName(SESS);
  if (!sh) {
    sh = ss.insertSheet(SESS);
    sh.appendRow(['Дата и время', 'Версия', 'Пользователь (анонимный номер)']);
    sh.setFrozenRows(1);
    sh.getRange('A:A').setNumberFormat('dd.MM.yyyy HH:mm');
  }
  const sanitized = [...new Set((Array.isArray(d.c) ? d.c : [])
    .filter(x => typeof x === 'string').map(x => x.trim().slice(0, 60))
    .filter(x => x && x !== SESSION_KEY_HEADER && !['SYNTAX Score','На АКШ','Ревизия снимка (служебная)'].includes(x) && !/^[=+@-]/.test(x)))];
  const cats = [...sanitized.filter(x => !accessSideTag_(x)).slice(0, 60), ...sanitized.filter(accessSideTag_)];
  // Новые клиенты присылают текущую версию случая, а не список дополнений.
  const snapshot = d.snapshot === 1;
  const sessionId = typeof d.s === 'string' && /^[a-z0-9]{6,40}$/i.test(d.s) ? d.s : '';
  const userId = typeof d.id === 'string' && /^[a-z0-9_-]{1,40}$/i.test(d.id) ? d.id : '';
  if (snapshot && (!sessionId || !userId || !cats.length)) return;
  let head = sh.getRange(1, 1, 1, Math.max(3, sh.getLastColumn())).getValues()[0];
  const metricPresent = Object.prototype.hasOwnProperty.call(d, 'syntaxScore') || Object.prototype.hasOwnProperty.call(d, 'aksh');
  if (metricPresent && (!snapshot || !Object.prototype.hasOwnProperty.call(d, 'syntaxScore') ||
    typeof d.aksh !== 'boolean' || !(d.syntaxScore === null ||
      (typeof d.syntaxScore === 'number' && Number.isFinite(d.syntaxScore) && d.syntaxScore >= 0)))) return;
  const versioned = Object.prototype.hasOwnProperty.call(d, 'rev');
  if ((metricPresent || versioned) && (!snapshot || !Number.isSafeInteger(d.rev) || d.rev < 1)) return;
  const row = [new Date(), String(d.v || '').slice(0, 20), snapshot ? userId : String(d.id || '').slice(0, 40)];
  const addCol = name => {
    const col = head.length + 1, max = sh.getMaxColumns();
    if (col > max) sh.insertColumnsAfter(max, col - max);
    sh.getRange(1, col).setValue(name);
    head.push(name);
    return col;
  };
  const scoreCol = head.indexOf('SYNTAX Score') + 1 || (metricPresent ? addCol('SYNTAX Score') : 0);
  const akshCol = head.indexOf('На АКШ') + 1 || (metricPresent ? addCol('На АКШ') : 0);
  const revCol = head.indexOf('Ревизия снимка (служебная)') + 1 || (versioned ? addCol('Ревизия снимка (служебная)') : 0);
  if (revCol) sh.hideColumns(revCol);
  if (metricPresent) {
    sh.getRange(colL_(scoreCol)+':'+colL_(scoreCol)).setNumberFormat('0.0');
    const summary = ss.getSheetByName('Метрики Batch 7') || ss.insertSheet('Метрики Batch 7');
    summary.getRange('A1:B2').setValues([['SYNTAX Score · измерено', ''], ['На АКШ', '']]);
    summary.getRange('B1').setFormula("=COUNT('"+SESS+"'!"+colL_(scoreCol)+"2:"+colL_(scoreCol)+")");
    summary.getRange('B2').setFormula("=SUM('"+SESS+"'!"+colL_(akshCol)+"2:"+colL_(akshCol)+")");
  }
  let keyCol = head.indexOf(SESSION_KEY_HEADER) + 1;
  if (snapshot && !keyCol) {
    keyCol = addCol(SESSION_KEY_HEADER);
    sh.hideColumns(keyCol);
  }
  const idx = cats.map(function (c) {
    let i = head.indexOf(c);
    if (i < 0) {
      i = addCol(c) - 1;
      catTotal_(ss, c, i + 1);
    }
    row[i] = 1;
    return i;
  });
  const cache = CacheService.getScriptCache();
  if (snapshot) {
    const permanent = userId + ':' + sessionId;
    const cacheKey = 'snapshot:' + permanent;
    const lastRow = sh.getLastRow();
    let prev = Number(cache.get(cacheKey));
    if (!(prev > 1 && prev <= lastRow && sh.getRange(prev, keyCol).getValue() === permanent)) {
      // Кэш может исчезнуть через несколько часов или при сортировке листа.
      const cell = lastRow > 1 && sh.getRange(2, keyCol, lastRow - 1, 1)
        .createTextFinder(permanent).matchEntireCell(true).matchCase(true).findNext();
      prev = cell ? cell.getRow() : 0;
    }
    if (prev && versioned && Number(sh.getRange(prev, revCol).getValue() || 0) >= d.rev) return;
    const previous = prev ? sh.getRange(prev, 4, 1, head.length - 3).getValues()[0] : [];
    const cells = Array.from({length: head.length - 3}, (_, i) => {
      const col = i + 4;
      if (col === keyCol) return permanent;
      if (col === scoreCol) return metricPresent ? (d.syntaxScore === null ? '' : d.syntaxScore) : (previous[i] ?? '');
      if (col === akshCol) return metricPresent ? (d.aksh ? 1 : 0) : (previous[i] ?? '');
      if (col === revCol) return versioned ? d.rev : (previous[i] ?? '');
      return row[i + 3] === 1 ? 1 : '';
    });
    if (prev) {
      // Одной записью заменяем все категории. Дата, версия и пользователь не меняются.
      sh.getRange(prev, 4, 1, cells.length).setValues([cells]);
    } else {
      sh.appendRow(row.slice(0, 3).concat(cells));
      prev = sh.getLastRow();
    }
    cache.put(cacheKey, String(prev), 21600);
    return;
  }
  // Досылка старого клиента: по-прежнему дописываем метки в ту же строку.
  const key = d.s ? 'S' + String(d.s).replace(/[^\w]/g, '').slice(0, 40) : '';
  const prev = key ? Number(cache.get(key)) : 0;
  if (prev > 1 && prev <= sh.getLastRow() && String(sh.getRange(prev, 3).getValue()) === row[2]) {
    idx.forEach(function (i) { sh.getRange(prev, i + 1).setValue(1); });
    cache.put(key, String(prev), 21600);
    return;
  }
  for (let i = 0; i < head.length; i++) if (row[i] === undefined) row[i] = '';
  sh.appendRow(row);
  if (key) cache.put(key, String(sh.getLastRow()), 21600);
}

// Isolated update failures. Never route t=u to openings or sessions.
function updateFailure_(d) {
  if (!['check_failed','download_failed'].includes(d.kind) ||
      typeof d.eventId !== 'string' || !/^[a-zA-Z0-9_-]{6,80}$/.test(d.eventId) ||
      typeof d.v !== 'string' || !/^\d+\.\d+$/.test(d.v) ||
      (d.requestedVersion && (typeof d.requestedVersion !== 'string' || !/^\d+\.\d+$/.test(d.requestedVersion)))) return;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Обновления');
  if (!sh) { sh = ss.insertSheet('Обновления'); sh.appendRow(['Дата и время','Событие','Версия','Запрошенная версия','ID события']); sh.setFrozenRows(1); }
  const last = sh.getLastRow();
  const found = last > 1 && sh.getRange(2,5,last-1,1).createTextFinder(d.eventId).matchEntireCell(true).findNext();
  if (found) return;
  sh.appendRow([new Date(),d.kind,d.v,d.requestedVersion||'',d.eventId]);
  // Keep the draft aggregates on the new tab until the deployed Итоги layout
  // and formulas are verified; never overwrite unknown production cells.
  sh.getRange('G1:H2').setValues([['Не удалось проверить обновления',''],['Не удалось скачать обновления','']]);
  sh.getRange('H1').setFormula('=COUNTIF(B2:B,"check_failed")');
  sh.getRange('H2').setFormula('=COUNTIF(B2:B,"download_failed")');
}

// Идея от пользователя: дата, версия, анонимный номер, текст.
function idea_(d) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Запросы');
  if (!sh) {
    sh = ss.insertSheet('Запросы');
    sh.appendRow(['Дата и время', 'Версия', 'Пользователь (анонимный номер)', 'Текст']);
    sh.setFrozenRows(1);
    sh.getRange('A:A').setNumberFormat('dd.MM.yyyy HH:mm');
    sh.setColumnWidth(4, 600);
    sh.getRange('D:D').setWrap(true);
  }
  const x = String(d.x || '').slice(0, 2000).replace(/^[=+\-@]/, "'$&");
  if (x.trim()) sh.appendRow([new Date(), String(d.v || '').slice(0, 20), String(d.id || '').slice(0, 40), x]);
}

function colL_(n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }

function catTotal_(ss, c, col) {
  const s = ss.getSheetByName(SUMMARY);
  if (!s) return;
  if (!s.getRange(CAT_ROW0 - 1, 1).getValue()) {
    s.getRange(CAT_ROW0 - 1, 1, 1, 2).setValues([['Сессий (нажато «Копировать»)', '']]);
    s.getRange(CAT_ROW0 - 1, 2).setFormula("=COUNTA('" + SESS + "'!A2:A)");
    s.getRange(CAT_ROW0 - 1, 1, 1, 2).setFontWeight('bold');
  }
  const last = Math.max(s.getLastRow(), CAT_ROW0 - 1);
  const L = colL_(col);
  s.getRange(last + 1, 1).setValue(c);
  s.getRange(last + 1, 2).setFormula("=SUM('" + SESS + "'!" + L + "2:" + L + ")");
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(['Дата и время', 'Версия', 'Пользователь (анонимный номер)']);
    sh.setFrozenRows(1);
    sh.getRange('A:A').setNumberFormat('dd.MM.yyyy HH:mm');
  }
  if (!ss.getSheetByName(SUMMARY)) {
    const s = ss.insertSheet(SUMMARY, 0);
    // В русской и многих других локалях аргументы формул разделяются «;», в английской — «,».
    const L = ss.getSpreadsheetLocale() || '';
    const sep = /^(en|ja|zh|ko|th|he|iw)/.test(L) ? ',' : ';';
    s.getRange('A1:B5').setValues([
      ['Всего открытий', ''],
      ['Пользователей', ''],
      ['Открытий за 30 дней', ''],
      ['Пользователей за 30 дней', ''],
      ['Последнее открытие', '']
    ]);
    s.getRange('B1').setFormula("=COUNTA('" + SHEET + "'!A2:A)");
    s.getRange('B2').setFormula("=COUNTUNIQUE('" + SHEET + "'!C2:C)");
    s.getRange('B3').setFormula("=COUNTIF('" + SHEET + "'!A2:A,\">=\"&(TODAY()-30))".replace(/,/g, sep));
    s.getRange('B4').setFormula("=IFERROR(COUNTUNIQUE(FILTER('" + SHEET + "'!C2:C,'" + SHEET + "'!A2:A>=TODAY()-30)),0)".replace(/,/g, sep));
    s.getRange('B5').setFormula("=MAX('" + SHEET + "'!A2:A)");
    s.getRange('B5').setNumberFormat('dd.MM.yyyy HH:mm');
    s.setColumnWidth(1, 220);
  }
  return sh;
}
