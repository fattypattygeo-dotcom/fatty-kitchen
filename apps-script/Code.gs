// FATTY kitchen: the Google side.
// It lives inside the FATTY ჟურნალი Google Sheet (Extensions > Apps Script).
// The kitchen app sends entries here; this script writes them to the sheet
// and saves photos to Drive. Cooks never open the sheet, so they can only add rows.

// 1) Give each person their own 4-digit password before you deploy.
//    This copy stays private in your Google account; the file on GitHub keeps the placeholders.
//    To lock someone out (for example if they leave), change their password and deploy again.
const PINS = {
  luka:    { name: 'ლუკა',    pin: 'CHANGE_ME' },
  nika:    { name: 'ნიკა',    pin: 'CHANGE_ME' },
  lasha:   { name: 'ლაშა',    pin: 'CHANGE_ME' },
  manager: { name: 'ნიკოლოზი', pin: 'CHANGE_ME', role: 'manager' }, // the owner: manager screens in English
};
// Broken-equipment emails go to the Google account that runs this script (yours), so no address is written here.

const TZ = 'Asia/Tbilisi';
const DAY_STARTS_AT = 5; // a new kitchen day starts at 05:00, like the old page

const SHEETS = {
  check: ['ჩეკლისტი', ['თარიღი', 'დრო', 'ვინ', 'სია', 'დავალება', 'შესრულდა', 'ფოტო', 'გასაღები', 'id']],
  temp: ['ტემპერატურა', ['თარიღი', 'დრო', 'ვინ', 'როდის', 'რა', '°C', 'ნორმა', 'სტატუსი', 'რა გააკეთა', 'ფოტო', 'id']],
  stock: ['მარაგი', ['თარიღი', 'დრო', 'ვინ', 'ჯგუფი', 'პროდუქტი', 'რაოდენობა', 'ერთეული', 'მინიმუმი', 'შეუკვეთე', 'id']],
  waste: ['ნარჩენი', ['თარიღი', 'დრო', 'ვინ', 'რა', 'რამდენი', 'რატომ', 'ფოტო', 'id']],
  rota: ['გრაფიკი', ['თარიღი', 'მუშაობს', 'დასვენება', 'შენიშვნა']],
  items: ['პროდუქტები', ['ჯგუფი', 'სახელი', 'ერთეული', 'მინიმუმი', 'წესი']],
  limits: ['ლიმიტები', ['id', 'სახელი', 'რა ინახება', 'მინიმუმი °C', 'მაქსიმუმი °C']],
  week: ['კვირის ნარჩენი', []],
  note: ['შენიშვნები', ['თარიღი', 'დრო', 'ვინ', 'შენიშვნა', 'ფოტო', 'წაიკითხა', 'id']],
  broken: ['გაფუჭება', ['თარიღი', 'დრო', 'ვინ', 'რა', 'აღწერა', 'ფოტო', 'სტატუსი', 'გამოსწორდა', 'id']],
};

const ITEMS = [
  ['საკვები', 'მთლიანი ხორცი', 'კგ', 3, '≤'], ['საკვები', 'ბურგერის პური', 'ცალი', 30, '≤'],
  ['საკვები', 'ამერიკული ყველი', 'შეკვრა', 3, '≤'], ['საკვები', 'ფრი', 'პაკეტი', 4, '≤'],
  ['საკვები', 'ქათმის ნაგეთსი', 'ცალი', 60, '≤'], ['საკვები', 'ხახვი', 'კგ', 0.5, '≤'],
  ['საკვები', 'კიტრი მწნილისთვის', 'კგ', 0.5, '≤'], ['საკვები', 'ფრიტიურის ზეთი Bunge', 'ბოთლი', 2, '≤'],
  ['სოუსები', 'კეტჩუპი', 'ბოთლი', 2, '≤'], ['სოუსები', 'მაიონეზი', 'ბოთლი', 2, '≤'],
  ['სოუსები', 'მდოგვი', 'ბოთლი', 2, '≤'], ['სოუსები', 'ტრიუფელის სოუსი', 'ბოთლი', 2, '≤'],
  ['სოუსები', 'ჩილი მაიონეზი', 'ბოთლი', 2, '≤'],
  ['სასმელები', 'Coca-Cola', 'ბოთლი', 18, '<'], ['სასმელები', 'Fanta', 'ბოთლი', 18, '<'],
  ['სასმელები', 'Sprite', 'ბოთლი', 18, '<'], ['სასმელები', 'Coca-Cola Zero', 'ბოთლი', 18, '<'],
  ['სასმელები', 'წყალი', 'ბოთლი', 18, '<'], ['სასმელები', 'მთა', 'ბოთლი', 18, '<'],
  ['სასმელები', 'Super Bock', 'ბოთლი', 18, '<'], ['სასმელები', 'Black Lion', 'ბოთლი', 18, '<'],
  ['შეფუთვა', 'ბურგერის ქაღალდი', '', '', '3'], ['შეფუთვა', 'FATTY ყუთი', '', '', '3'],
  ['შეფუთვა', 'ფრის ჭიქა', '', '', '3'], ['შეფუთვა', 'სოუსის ჭიქა', '', '', '3'], ['შეფუთვა', 'ხელსახოცი', '', '', '3'],
  ['სამზარეულოს მასალები', 'ხელთათმანი', '', '', '3'], ['სამზარეულოს მასალები', 'Zoma Steril', '', '', '3'],
  ['სამზარეულოს მასალები', 'Zoma Domex Ecomix', '', '', '3'], ['სამზარეულოს მასალები', 'ქაღალდის პირსახოცი', '', '', '3'],
  ['სამზარეულოს მასალები', 'ტუალეტის ქაღალდი', '', '', '3'], ['სამზარეულოს მასალები', 'საპონი', '', '', '3'],
];
const LIMITS = [
  ['prep', 'მოსამზადებელი მაცივარი', 'ხორცის ბურთულები, ყველი, სოუსები', 0, 2],
  ['store', 'სასაწყობე მაცივარი', 'მთლიანი ხორცი, პროდუქტი', 0, 4],
  ['frz', 'საყინულე', 'ფრი, ნაგეთსი', '', -18],
  ['grill', 'გრილი', '', 230, 270],
];

// Rota from the FATTY cook rota calendar (Dec 2026 – Mar 2027). Times shown only when not 14:00–22:00.
const ROTA = [
  ["2026-12-21", "ნიკა, ლაშა", "ლუკა"],
  ["2026-12-22", "ლაშა, ნიკა", "ლუკა"],
  ["2026-12-23", "ნიკა, ლუკა", "ლაშა"],
  ["2026-12-24", "ლუკა, ნიკა", "ლაშა"],
  ["2026-12-25", "ლაშა, ნიკა 16:00–24:00, ლუკა 16:00–24:00", ""],
  ["2026-12-26", "ლუკა, ლაშა", "ნიკა"],
  ["2026-12-27", "ლაშა, ლუკა", "ნიკა"],
  ["2026-12-28", "ნიკა, ლაშა", "ლუკა"],
  ["2026-12-29", "ნიკა, ლაშა", "ლუკა"],
  ["2026-12-30", "ლუკა, ნიკა", "ლაშა"],
  ["2026-12-31", "ნიკა, ლუკა", "ლაშა"],
  ["2027-01-01", "ლუკა, ნიკა 16:00–24:00, ნიკოლოზი 16:00–24:00", "ლაშა"],
  ["2027-01-02", "ლაშა, ნიკოლოზი", "ნიკა, ლუკა"],
  ["2027-01-03", "ლაშა, ნიკოლოზი", "ნიკა, ლუკა"],
  ["2027-01-04", "ნიკა, ლუკა", "ლაშა"],
  ["2027-01-05", "ლუკა, ნიკა", "ლაშა"],
  ["2027-01-06", "ლაშა, ლუკა", "ნიკა"],
  ["2027-01-07", "ლუკა, ლაშა", "ნიკა"],
  ["2027-01-08", "ნიკა, ლუკა 16:00–24:00, ლაშა 16:00–24:00", ""],
  ["2027-01-09", "ლაშა, ნიკა", "ლუკა"],
  ["2027-01-10", "ნიკა, ლაშა", "ლუკა"],
  ["2027-01-11", "ლუკა, ნიკა", "ლაშა"],
  ["2027-01-12", "ნიკა, ლუკა", "ლაშა"],
  ["2027-01-13", "ლაშა, ლუკა", "ნიკა"],
  ["2027-01-14", "ლუკა, ლაშა", "ნიკა"],
  ["2027-01-15", "ლაშა, ნიკა 16:00–24:00, ლუკა 16:00–24:00", ""],
  ["2027-01-16", "ნიკა, ლაშა", "ლუკა"],
  ["2027-01-17", "ლაშა, ნიკა", "ლუკა"],
  ["2027-01-18", "ლუკა, ნიკა", "ლაშა"],
  ["2027-01-19", "ნიკა, ლუკა", "ლაშა"],
  ["2027-01-20", "ლუკა, ლაშა", "ნიკა"],
  ["2027-01-21", "ლაშა, ლუკა", "ნიკა"],
  ["2027-01-22", "ნიკა, ლუკა 16:00–24:00, ლაშა 16:00–24:00", ""],
  ["2027-01-23", "ლაშა, ნიკა", "ლუკა"],
  ["2027-01-24", "ნიკა, ლაშა", "ლუკა"],
  ["2027-01-25", "ლუკა, ნიკა", "ლაშა"],
  ["2027-01-26", "ლუკა, ნიკა", "ლაშა"],
  ["2027-01-27", "ლაშა, ლუკა", "ნიკა"],
  ["2027-01-28", "ლუკა, ლაშა", "ნიკა"],
  ["2027-01-29", "ნიკა, ლუკა 16:00–24:00, ლაშა 16:00–24:00", ""],
  ["2027-01-30", "ლაშა, ნიკა", "ლუკა"],
  ["2027-01-31", "ნიკა, ლაშა", "ლუკა"],
  ["2027-02-01", "ლუკა, ნიკა", "ლაშა"],
  ["2027-02-02", "ნიკა, ლუკა", "ლაშა"],
  ["2027-02-03", "ლაშა, ლუკა", "ნიკა"],
  ["2027-02-04", "ლუკა, ლაშა", "ნიკა"],
  ["2027-02-05", "ლაშა, ნიკა 16:00–24:00, ლუკა 16:00–24:00", ""],
  ["2027-02-06", "ნიკა, ნიკოლოზი", "ლუკა, ლაშა"],
  ["2027-02-07", "ნიკა, ნიკოლოზი", "ლუკა, ლაშა"],
  ["2027-02-08", "ლუკა, ლაშა", "ნიკა"],
  ["2027-02-09", "ლაშა, ლუკა", "ნიკა"],
  ["2027-02-10", "ლაშა, ნიკა", "ლუკა"],
  ["2027-02-11", "ნიკა, ლაშა", "ლუკა"],
  ["2027-02-12", "ლუკა, ნიკა 16:00–24:00, ლაშა 16:00–24:00", ""],
  ["2027-02-13", "ლუკა, ნიკა", "ლაშა"],
  ["2027-02-14", "ნიკა, ლუკა", "ლაშა"],
  ["2027-02-15", "ლაშა, ლუკა", "ნიკა"],
  ["2027-02-16", "ლუკა, ლაშა", "ნიკა"],
  ["2027-02-17", "ლაშა, ნიკა", "ლუკა"],
  ["2027-02-18", "ნიკა, ლაშა", "ლუკა"],
  ["2027-02-19", "ლუკა, ნიკა 16:00–24:00, ლაშა 16:00–24:00", ""],
  ["2027-02-20", "ნიკა, ლუკა", "ლაშა"],
  ["2027-02-21", "ლუკა, ნიკა", "ლაშა"],
  ["2027-02-22", "ლაშა, ლუკა", "ნიკა"],
  ["2027-02-23", "ლაშა, ლუკა", "ნიკა"],
  ["2027-02-24", "ნიკა, ლაშა", "ლუკა"],
  ["2027-02-25", "ლაშა, ნიკა", "ლუკა"],
  ["2027-02-26", "ლუკა, ნიკა 16:00–24:00, ლაშა 16:00–24:00", ""],
  ["2027-02-27", "ნიკა, ლუკა", "ლაშა"],
  ["2027-02-28", "ლუკა, ნიკა", "ლაშა"],
  ["2027-03-01", "ლაშა, ლუკა", "ნიკა"],
  ["2027-03-02", "ლუკა, ლაშა", "ნიკა"],
  ["2027-03-03", "ნიკა, ლაშა", "ლუკა"],
  ["2027-03-04", "ლაშა, ნიკა", "ლუკა"],
  ["2027-03-05", "ნიკა, ლუკა 16:00–24:00, ლაშა 16:00–24:00", ""],
  ["2027-03-06", "ლუკა, ნიკოლოზი", "ნიკა, ლაშა"],
  ["2027-03-07", "ლუკა, ნიკოლოზი", "ნიკა, ლაშა"],
  ["2027-03-08", "ლაშა, ნიკა", "ლუკა"],
  ["2027-03-09", "ნიკა, ლაშა", "ლუკა"],
  ["2027-03-10", "ნიკა, ლუკა", "ლაშა"],
  ["2027-03-11", "ლუკა, ნიკა", "ლაშა"],
  ["2027-03-12", "ლაშა, ნიკა 16:00–24:00, ლუკა 16:00–24:00", ""],
  ["2027-03-13", "ლაშა, ლუკა", "ნიკა"],
  ["2027-03-14", "ლუკა, ლაშა", "ნიკა"],
  ["2027-03-15", "ნიკა, ლაშა", "ლუკა"],
  ["2027-03-16", "ლაშა, ნიკა", "ლუკა"],
  ["2027-03-17", "ნიკა, ლუკა", "ლაშა"],
  ["2027-03-18", "ლუკა, ნიკა", "ლაშა"],
  ["2027-03-19", "ლაშა, ნიკა 16:00–24:00, ლუკა 16:00–24:00", ""],
  ["2027-03-20", "ლუკა, ლაშა", "ნიკა"],
  ["2027-03-21", "ლაშა, ლუკა", "ნიკა"],
  ["2027-03-22", "ნიკა, ლაშა", "ლუკა"],
  ["2027-03-23", "ნიკა, ლაშა", "ლუკა"],
  ["2027-03-24", "ლუკა, ნიკა", "ლაშა"],
  ["2027-03-25", "ნიკა, ლუკა", "ლაშა"],
  ["2027-03-26", "ლაშა, ნიკა 16:00–24:00, ლუკა 16:00–24:00", ""],
  ["2027-03-27", "ლუკა, ლაშა", "ნიკა"],
  ["2027-03-28", "ლაშა, ლუკა", "ნიკა"],
  ["2027-03-29", "ნიკა, ლაშა", "ლუკა"],
  ["2027-03-30", "ლაშა, ნიკა", "ლუკა"],
  ["2027-03-31", "ლუკა, ნიკა", "ლაშა"]
];

// ---------- run once: setup ----------
function setup() {
  const pins = Object.keys(PINS).map(k => PINS[k].pin);
  if (pins.some(p => !/^\d{4}$/.test(p))) throw new Error('ყველას მიეცი 4-ციფრიანი პაროლი ფაილის თავში (give everyone a 4-digit password at the top).');
  if (new Set(pins).size !== pins.length) throw new Error('პაროლები განსხვავებული უნდა იყოს (passwords must all be different).');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone(TZ);
  const props = PropertiesService.getScriptProperties();
  props.setProperty('SHEET_ID', ss.getId());
  Object.keys(SHEETS).forEach(k => {
    const [name, head] = SHEETS[k];
    let sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (head.length && sh.getLastRow() === 0) {
      sh.appendRow(head);
      sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#FCEFB8');
      sh.setFrozenRows(1);
      const idCol = head.indexOf('id');
      if (idCol >= 0) sh.hideColumns(idCol + 1);
      if (head[0] === 'თარიღი') { sh.getRange('A:A').setNumberFormat('yyyy-mm-dd'); sh.getRange('B:B').setNumberFormat('@'); }
    }
  });
  const it = sh_('items'); if (it.getLastRow() === 1) it.getRange(2, 1, ITEMS.length, 5).setValues(ITEMS);
  const li = sh_('limits'); if (li.getLastRow() === 1) li.getRange(2, 1, LIMITS.length, 5).setValues(LIMITS);
  const ro = sh_('rota'); if (ro.getLastRow() === 1) ro.getRange(2, 1, ROTA.length, 3).setValues(ROTA.map(r => [Utilities.parseDate(r[0], TZ, 'yyyy-MM-dd'), r[1], r[2]]));
  const wk = sh_('week');
  wk.getRange('A1').setValue('ბოლო 7 დღის ნარჩენი');
  wk.getRange('A3').setFormula("=IFERROR(QUERY('ნარჩენი'!A2:F,\"select D, F, sum(E) where A >= date '\"&TEXT(TODAY()-7,\"yyyy-mm-dd\")&\"' group by D, F label D 'რა', F 'რატომ', sum(E) 'რამდენი'\",0),\"ჯერ არაფერია\")");
  const blank = ss.getSheetByName('Sheet1') || ss.getSheetByName('Лист1') || ss.getSheetByName('ფურცელი1');
  if (blank && ss.getSheets().length > 1 && blank.getLastRow() === 0) ss.deleteSheet(blank);
  // Drive folders, beside the sheet
  const parent = DriveApp.getFileById(ss.getId()).getParents().hasNext() ? DriveApp.getFileById(ss.getId()).getParents().next() : DriveApp.getRootFolder();
  props.setProperty('PHOTOS', sub_(parent, 'ფოტოები').getId());
  props.setProperty('ARCHIVE', sub_(parent, 'არქივი').getId());
  // monthly PDF archive on the 1st, early morning
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'archiveLastMonth').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('archiveLastMonth').timeBased().onMonthDay(1).atHour(6).create();
  return 'მზადაა';
}

// ---------- web app ----------
function doGet() {
  return ContentService.createTextOutput('FATTY OK');
}
function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, err: 'bad' }); }
  const me = whoByPin_(req.pin);
  if (!me) { Utilities.sleep(1500); return out_({ ok: false, err: 'pin' }); }
  if (req.a === 'state') { const st = state_(me); st.me = me; return out_(st); }
  if (req.a === 'photo') return out_(photoData_(req.id, me));
  if (me.role === 'manager') {
    if (req.a === 'day') return out_(day_(String(req.day || '')));
    if (req.a === 'problems') return out_(problems_());
    if (req.a === 'export') return out_(export_(String(req.month || ''), req.format === 'pdf' ? 'pdf' : 'xlsx'));
  }
  if (req.a === 'save') {
    const lock = LockService.getScriptLock();
    lock.waitLock(25000);
    try { return out_(save_(req.items || [], me)); } finally { lock.releaseLock(); }
  }
  return out_({ ok: false, err: 'action' });
}

// ---------- saving ----------
function save_(items, me) {
  const saved = [];
  items.forEach(it => {
    if (!it || !it.id || !it.t) return;
    if (it.t === 'read') { markRead_(it.note, me, it.at); saved.push(it.id); return; }
    if (it.t === 'fix') { if (me.role === 'manager') markFixed_(it.broken, me, it.at); saved.push(it.id); return; }
    if (!SHEETS[it.t]) return;
    if (seen_(it.t, it.id)) { saved.push(it.id); return; }
    const at = new Date(Number(it.at) || Date.now());
    const day = dayDate_(at), time = Utilities.formatDate(at, TZ, 'HH:mm'), who = me.name; // the name comes from the password, never from the phone
    if (it.t === 'check') {
      append_('check', [[day, time, who, str_(it.list), str_(it.text), it.done ? 'კი' : 'არა', photo_(it.photo, who + ' ' + it.key), str_(it.key), it.id]]);
    } else if (it.t === 'temp') {
      const rows = (it.readings || []).map((r, i) => [day, time, who, it.when === 'c' ? 'დახურვისას' : 'გახსნისას', str_(r.name), Number(r.v), str_(r.range), r.ok ? 'OK' : 'წითელი', str_(r.act), photo_(r.photo, who + ' ' + r.name), it.id + '-' + i]);
      const first = append_('temp', rows);
      rows.forEach((r, i) => { if (r[7] !== 'OK') sh_('temp').getRange(first + i, 1, 1, r.length).setBackground('#f4c7c3'); });
    } else if (it.t === 'stock') {
      const rows = (it.rows || []).map((r, i) => [day, time, who, str_(r.group), str_(r.name), str_(r.v), str_(r.unit), str_(r.min), r.order ? 'შეუკვეთე' : '', it.id + '-' + i]);
      const first = append_('stock', rows);
      rows.forEach((r, i) => { if (r[8]) sh_('stock').getRange(first + i, 1, 1, r.length).setBackground('#f4c7c3'); });
    } else if (it.t === 'waste') {
      append_('waste', [[day, time, who, str_(it.item), Number(it.n) || 1, str_(it.why), photo_(it.photo, who + ' ' + it.item), it.id]]);
    } else if (it.t === 'note') {
      append_('note', [[day, time, who, str_(it.text), photo_(it.photo, who + ' შენიშვნა'), '', it.id]]);
    } else if (it.t === 'broken') {
      const first = append_('broken', [[day, time, who, str_(it.what), str_(it.text), photo_(it.photo, who + ' ' + it.what), 'გაფუჭებულია', '', it.id]]);
      sh_('broken').getRange(first, 1, 1, SHEETS.broken[1].length).setBackground('#f4c7c3');
      mailBroken_(it, who, time);
    }
    saved.push(it.id);
  });
  return { ok: true, saved: saved };
}
function append_(k, rows) {
  if (!rows.length) return 0;
  const sh = sh_(k), first = sh.getLastRow() + 1;
  sh.getRange(first, 1, rows.length, rows[0].length).setValues(rows);
  return first;
}
function seen_(k, id) {
  const sh = sh_(k), col = SHEETS[k][1].indexOf('id') + 1, last = sh.getLastRow();
  if (last < 2) return false;
  const n = Math.min(400, last - 1);
  const ids = sh.getRange(last - n + 1, col, n, 1).getValues();
  return ids.some(r => String(r[0]) === String(id) || String(r[0]).indexOf(id + '-') === 0);
}
function photo_(dataUrl, name) {
  if (!dataUrl) return '';
  const m = String(dataUrl).match(/^data:(image\/[a-z]+);base64,(.+)$/);
  if (!m) return '';
  const props = PropertiesService.getScriptProperties();
  const root = DriveApp.getFolderById(props.getProperty('PHOTOS'));
  const folder = sub_(root, Utilities.formatDate(new Date(), TZ, 'yyyy-MM'));
  const stamp = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH-mm');
  const file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], stamp + ' ' + name + '.jpg'));
  return file.getUrl();
}

// ---------- reading today's state for the app ----------
function state_(me) {
  const today = dayKey_(new Date());
  const checks = {}, temps = {}, waste = [];
  rowsOfDay_('check', today).forEach(r => { checks[r[7]] = { done: r[5] === 'კი', who: r[2], time: r[1] }; });
  rowsOfDay_('temp', today).forEach(r => { temps[r[3] === 'დახურვისას' ? 'c' : 'o'] = r[1]; });
  rowsOfDay_('waste', today).forEach(r => waste.unshift({ who: r[2], item: r[3], n: r[4], why: r[5], time: r[1] }));
  const lastStock = {};
  values_('stock').forEach(r => { lastStock[r[4]] = { v: r[5], day: key_(r[0]) }; });
  return {
    ok: true, day: today, checks: checks, temps: temps, waste: waste, lastStock: lastStock,
    rota: rota_(today),
    notes: notes_(7).filter(n => n.who !== me.name && !n.read.some(r => r.indexOf(me.name + ' ') === 0)),
    broken: brokenList_().filter(b => !b.fixed),
    items: values_('items').filter(r => r[1]).map(r => ({ group: r[0], name: r[1], unit: r[2], min: r[3], rule: String(r[4]) })),
    limits: values_('limits').filter(r => r[0]).map(r => ({ id: r[0], name: r[1], holds: r[2], lo: r[3], hi: r[4] })),
  };
}
function rota_(today) {
  const t = Utilities.parseDate(today, TZ, 'yyyy-MM-dd');
  const wd = Number(Utilities.formatDate(t, TZ, 'u')); // 1 = Monday
  const mon = new Date(t.getTime() - (wd - 1) * 864e5), end = new Date(mon.getTime() + 14 * 864e5);
  return values_('rota').filter(r => r[0] instanceof Date && r[0] >= mon && r[0] < end)
    .map(r => ({ day: key_(r[0]), on: str_(r[1]), off: str_(r[2]), note: str_(r[3]) }));
}
function rowsOfDay_(k, day) {
  const sh = sh_(k), last = sh.getLastRow();
  if (last < 2) return [];
  const n = Math.min(600, last - 1), w = SHEETS[k][1].length;
  const vals = sh.getRange(last - n + 1, 1, n, w).getValues();
  return vals.filter(r => key_(r[0]) === day).map(r => r.map((v, i) => !(v instanceof Date) ? v : i === 0 ? key_(v) : Utilities.formatDate(v, TZ, 'HH:mm')));
}
function values_(k) {
  const sh = sh_(k), last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, Math.max(1, sh.getLastColumn())).getValues();
}

// ---------- monthly archive: temperatures and checklists of last month as a PDF ----------
function archiveLastMonth() {
  const now = new Date(), y = Number(Utilities.formatDate(now, TZ, 'yyyy')), m = Number(Utilities.formatDate(now, TZ, 'MM'));
  const py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1, tag = py + '-' + ('0' + pm).slice(-2);
  const archive = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('ARCHIVE'));
  archive.createFile(monthFile_(tag, 'pdf').setName('FATTY ჟურნალი ' + tag + '.pdf'));
}
// One month of records as an Excel file (everything) or a PDF (the HACCP records).
const HACCP = ['temp', 'check', 'waste', 'broken'];
const ALL = ['temp', 'check', 'stock', 'waste', 'note', 'broken'];
function monthFile_(tag, fmt) {
  const tmp = SpreadsheetApp.create('FATTY ' + tag);
  (fmt === 'pdf' ? HACCP : ALL).forEach((k, i) => {
    const head = SHEETS[k][1].filter(h => h !== 'id'), ph = head.indexOf('ფოტო');
    const rows = values_(k).filter(r => r[0] instanceof Date && Utilities.formatDate(r[0], TZ, 'yyyy-MM') === tag)
      .map(r => r.slice(0, head.length).map((v, j) => j === 0 ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : v instanceof Date ? Utilities.formatDate(v, TZ, 'HH:mm') : j === ph && fmt === 'pdf' && v ? '✓' : v));
    const sh = i === 0 ? tmp.getSheets()[0].setName(SHEETS[k][0]) : tmp.insertSheet(SHEETS[k][0]);
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    if (rows.length) sh.getRange(2, 1, rows.length, head.length).setNumberFormat('@').setValues(rows.map(r => r.map(String)));
    sh.autoResizeColumns(1, head.length);
  });
  SpreadsheetApp.flush();
  const url = 'https://docs.google.com/spreadsheets/d/' + tmp.getId() + '/export?format=' + fmt + (fmt === 'pdf' ? '&size=A4&portrait=false&fitw=true&gridlines=true' : '');
  const blob = UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } }).getBlob();
  DriveApp.getFileById(tmp.getId()).setTrashed(true);
  return blob;
}

// ---------- notes and broken equipment ----------
function notes_(days) {
  const from = dayKey_(new Date(Date.now() - days * 864e5));
  return values_('note').filter(r => r[6] && key_(r[0]) >= from).map(r => ({ id: String(r[6]), day: key_(r[0]), time: tm_(r[1]), who: str_(r[2]), text: str_(r[3]), photo: fid_(r[4]), read: str_(r[5]) ? str_(r[5]).split(', ') : [] })).reverse();
}
function brokenList_() {
  return values_('broken').filter(r => r[8]).map(r => ({ id: String(r[8]), day: key_(r[0]), time: tm_(r[1]), who: str_(r[2]), what: str_(r[3]), text: str_(r[4]), photo: fid_(r[5]), fixed: str_(r[7]) })).reverse();
}
function rowById_(k, id) {
  const sh = sh_(k), col = SHEETS[k][1].indexOf('id') + 1, last = sh.getLastRow();
  if (last < 2 || !id) return 0;
  const ids = sh.getRange(2, col, last - 1, 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}
function markRead_(id, me, at) {
  const row = rowById_('note', id); if (!row) return;
  const c = sh_('note').getRange(row, 6), cur = str_(c.getValue());
  if (cur.split(', ').some(r => r.indexOf(me.name + ' ') === 0)) return;
  c.setValue((cur ? cur + ', ' : '') + me.name + ' ' + Utilities.formatDate(new Date(Number(at) || Date.now()), TZ, 'HH:mm'));
}
function markFixed_(id, me, at) {
  const row = rowById_('broken', id); if (!row) return;
  const sh = sh_('broken');
  sh.getRange(row, 7, 1, 2).setValues([['გამოსწორდა', me.name + ' ' + Utilities.formatDate(new Date(Number(at) || Date.now()), TZ, 'yyyy-MM-dd HH:mm')]]);
  sh.getRange(row, 1, 1, SHEETS.broken[1].length).setBackground(null);
}
const WHAT_EN = { 'გრილი': 'Grill', 'ფრიტიური': 'Fryer', 'მაცივარი': 'Fridge', 'საყინულე': 'Freezer', 'სხვა': 'Something' };
function mailBroken_(it, who, time) {
  try {
    const what = WHAT_EN[it.what] || it.what, m = String(it.photo || '').match(/^data:(image\/[a-z]+);base64,(.+)$/);
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: 'FATTY: ' + what + ' reported broken',
      body: who + ' reported at ' + time + ': ' + what + (it.text ? '\n\n"' + it.text + '"' : '') + '\n\nMark it fixed in the app under Problems.',
      attachments: m ? [Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], 'photo.jpg')] : [],
    });
  } catch (x) { console.error(x); }
}

// ---------- manager: one day, problems, photos, downloads ----------
function day_(d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return { ok: false, err: 'day' };
  const of = k => values_(k).filter(r => key_(r[0]) === d);
  return {
    ok: true, day: d,
    checks: of('check').map(r => ({ time: tm_(r[1]), who: str_(r[2]), list: str_(r[3]), text: str_(r[4]), done: r[5] === 'კი', photo: fid_(r[6]), key: str_(r[7]) })),
    temps: of('temp').map(tempRow_),
    stock: of('stock').map(r => ({ time: tm_(r[1]), who: str_(r[2]), group: str_(r[3]), name: str_(r[4]), v: str_(r[5]), unit: str_(r[6]), min: str_(r[7]), order: !!r[8] })),
    waste: of('waste').map(r => ({ time: tm_(r[1]), who: str_(r[2]), item: str_(r[3]), n: r[4], why: str_(r[5]), photo: fid_(r[6]) })),
    notes: notes_(400).filter(n => n.day === d),
    broken: brokenList_().filter(b => b.day === d),
  };
}
function tempRow_(r) { return { day: key_(r[0]), time: tm_(r[1]), who: str_(r[2]), when: r[3] === 'დახურვისას' ? 'c' : 'o', name: str_(r[4]), v: r[5], range: str_(r[6]), ok: r[7] === 'OK', act: str_(r[8]), photo: fid_(r[9]) }; }
function problems_() {
  const from30 = dayKey_(new Date(Date.now() - 30 * 864e5)), from7 = dayKey_(new Date(Date.now() - 7 * 864e5));
  const waste = {};
  values_('waste').filter(r => key_(r[0]) >= from7).forEach(r => { const k = r[3] + '|' + r[5]; waste[k] = (waste[k] || 0) + (Number(r[4]) || 1); });
  const st = values_('stock'), lastDay = st.length ? key_(st[st.length - 1][0]) : '';
  return {
    ok: true,
    broken: brokenList_().filter(b => !b.fixed || b.day >= from30),
    redTemps: values_('temp').filter(r => key_(r[0]) >= from30 && r[7] !== 'OK').map(tempRow_).reverse(),
    waste7: Object.keys(waste).map(k => ({ item: k.split('|')[0], why: k.split('|')[1], n: waste[k] })).sort((a, b) => b.n - a.n),
    order: { day: lastDay, items: st.filter(r => key_(r[0]) === lastDay && r[8]).map(r => ({ name: str_(r[4]), v: str_(r[5]), unit: str_(r[6]), min: str_(r[7]) })) },
    notes: notes_(30),
    links: links_(),
  };
}
function links_() {
  const p = PropertiesService.getScriptProperties();
  return { sheet: 'https://docs.google.com/spreadsheets/d/' + p.getProperty('SHEET_ID'), photos: 'https://drive.google.com/drive/folders/' + p.getProperty('PHOTOS'), archive: 'https://drive.google.com/drive/folders/' + p.getProperty('ARCHIVE') };
}
function export_(month, fmt) {
  if (!/^\d{4}-\d{2}$/.test(month)) return { ok: false, err: 'month' };
  const blob = monthFile_(month, fmt);
  return { ok: true, name: 'FATTY ' + (fmt === 'pdf' ? 'HACCP ' : '') + month + '.' + fmt, mime: blob.getContentType(), b64: Utilities.base64Encode(blob.getBytes()) };
}
function photoData_(id, me) {
  id = String(id || '');
  if (!/^[\w-]{10,}$/.test(id)) return { ok: false, err: 'photo' };
  if (me.role !== 'manager') { // cooks may only open photos attached to notes and broken reports
    const shared = notes_(7).map(n => n.photo).concat(brokenList_().filter(b => !b.fixed).map(b => b.photo));
    if (shared.indexOf(id) < 0) return { ok: false, err: 'photo' };
  }
  const f = DriveApp.getFileById(id), photos = PropertiesService.getScriptProperties().getProperty('PHOTOS');
  const inPhotos = f.getParents().hasNext() && f.getParents().next().getParents().hasNext() && f.getParents().next().getParents().next().getId() === photos;
  if (!inPhotos) return { ok: false, err: 'photo' };
  const b = f.getBlob();
  return { ok: true, id: id, data: 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes()) };
}

// ---------- helpers ----------
function whoByPin_(pin) {
  const p = String(pin || '');
  if (!/^\d{4}$/.test(p)) return null;
  const id = Object.keys(PINS).find(k => PINS[k].pin === p);
  return id ? { id: id, name: PINS[id].name, role: PINS[id].role || 'cook' } : null;
}
function sh_(k) {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  const ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEETS[k][0]);
}
function sub_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}
function dayKey_(d) { return Utilities.formatDate(new Date(d.getTime() - DAY_STARTS_AT * 36e5), TZ, 'yyyy-MM-dd'); }
function dayDate_(d) { return Utilities.parseDate(dayKey_(d), TZ, 'yyyy-MM-dd'); }
function key_(v) { return v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v); }
function tm_(v) { return v instanceof Date ? Utilities.formatDate(v, TZ, 'HH:mm') : str_(v); }
function fid_(url) { const m = String(url || '').match(/\/d\/([\w-]{10,})|[?&]id=([\w-]{10,})/); return m ? (m[1] || m[2]) : ''; }
function str_(v) { return v === undefined || v === null ? '' : String(v).slice(0, 500); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
