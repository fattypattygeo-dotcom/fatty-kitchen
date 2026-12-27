// FATTY kitchen app. Georgian only, big buttons, few taps.
// Entries go to the Google Sheet through the Apps Script link in config.js.
// Anything not yet sent waits on this device and is sent when the internet is back.
{
const API = window.FATTY_API || (window.FATTY_DEMO ? 'demo' : '');
const $ = id => document.getElementById(id);
const app = $('app'), toastEl = $('toast'), syncEl = $('sync');

// ---------- fixed content ----------
const O = 'გახსნისას', D = 'მთელი დღე', C = 'დახურვისას';
const WHO = { luka: { n: 'ლუკა', r: 'სალარო და სტუმრები' }, nika: { n: 'ნიკა', r: 'მარაგი და შეკვეთები' }, lasha: { n: 'ლაშა', r: 'სისუფთავე და უსაფრთხოება' }, manager: { n: 'ნიკოლოზი', r: 'მენეჯერი' } };
const NAMES = { 'ლუკა': 'luka', luka: 'luka', 'ნიკა': 'nika', nika: 'nika', 'ლაშა': 'lasha', lasha: 'lasha' };
const LIST_NAME = { luka: 'სალარო', nika: 'მარაგი', lasha: 'სისუფთავე', all: 'ყველა ერთად' };
// '*' = needs a photo, '@o' / '@c' = the temperature screen
const LISTS = {
luka: [[O, ['დავთვალე ნაღდი ფული და ჩავწერე', 'ჩავრთე iCash და ბარათის ტერმინალი', '*შევავსე ხელსახოცები, ჭიქები და სოუსის ჭიქები', '*შევავსე სასმელების მაცივარი']],
 [D, ['სტუმარს ვესალმები და შეკვეთას ვუმეორებ', 'ყველა შეკვეთა iCash-შია, თანამშრომლის კვებაც', 'გაცემამდე ვამოწმებ, რომ შეკვეთა სწორია', 'სტუმარს ვთავაზობ ბეჭდების ბარათს']],
 [C, ['*დავთვალე ნაღდი ფული, შევადარე iCash-ს და ფურცელს ხელი მოვაწერე', 'შევამოწმე ბარათით გადახდების ჯამი', 'სხვაობა ფურცელზე ჩავწერე']]],
nika: [[O, ['შევამოწმე, რომ დღეისთვის ყველაფერი გვაქვს', '*შევამოწმე ვადები. ძველი პროდუქტი წინ დავდე']],
 [D, ['*მიღებული საქონელი შევამოწმე: რაოდენობა, ვადა, ხარისხი', 'საქონელი მაშინვე შევინახე თავის ადგილას', 'მიღებული საქონელი პროგრამაში შევიყვანე']],
 [C, ['ორშაბათს და ხუთშაბათს: მარაგი დავთვალე', 'თუ შეკვეთის დღეა, შევუკვეთე ის, რაც აკლია']]],
lasha: [[O, ['@o', '*ხორცის ბურთულებს აწერია თარიღი და საათი. 72 საათზე ძველი გადავაგდე', '*ნიჟარებთან არის საპონი და ხელსახოცი', '*სამზარეულო და სამუშაო ადგილები სუფთაა']],
 [D, ['*შევამოწმე ფრიტიურის ზეთი და გამოცვლის თარიღი', '*საპირფარეშოში საპონი და ქაღალდი არის']],
 [C, ['@c', '*სამზარეულო და სამუშაო ადგილები სუფთაა']]],
all: [[O, ['სუფთა ფორმა გვაცვია და ხელები დავიბანეთ', '*მოვამზადეთ სამუშაო ადგილი: გრილი, ფრიტიური, ბოსტნეული, სოუსები', 'ჩავრთეთ Wolt და შეკვეთის ხმა ისმის']],
 ['მომზადება', ['*დავთვალეთ ხორცის ბურთულები და საჭირო რაოდენობა დავამზადეთ', '*დავჭერით ხახვი, მოვამზადეთ ყველი, მწნილი და პური', '*ჩავასხით სოუსები პატარა ჭიქებში', '*მოვამზადეთ ფრის პორციები და ნაგეთსები']],
 [D, ['ხელებს ვიბანთ უმი ხორცის შემდეგ', 'მაგიდას სტუმრის წასვლისთანავე ვწმენდთ', 'ჭურჭელს და სამუშაო ადგილს მაშინვე ვრეცხავთ', 'Wolt-ის შეკვეთას მაშინვე ვიღებთ და ვამოწმებთ', 'რაც გათავდა, Wolt-ში გამოვრთეთ', 'თუ ვერ ვასწრებთ, Wolt-ს ვაპაუზებთ']],
 [C, ['გამოვრთეთ Wolt', '*გავწმინდეთ გრილი, ფრიტიური და სამუშაო მაგიდები', '*დავრეცხეთ ჭურჭელი და ნიჟარები', '*პროდუქტი დავახურეთ, თარიღი დავაწერეთ და მაცივარში შევინახეთ', '*გავწმინდეთ ბარი', '*დავგავეთ სამზარეულოს იატაკი', 'გავიტანეთ ნაგავი', 'გამოვრთეთ გრილი, ფრიტიური, გამწოვი და შუქი', 'ჩავკეტეთ კარი']]]};
const ACTS = { fridge: ['კარი დავხურე, 30 წუთში ისევ გავზომავ', 'პროდუქტი სხვა მაცივარში გადავიტანე', 'ნიკოლოზს დავურეკე'], frz: ['კარი დავხურე, 30 წუთში ისევ გავზომავ', 'ნიკოლოზს დავურეკე'], grill: ['დაველოდე გაცხელებას', 'ცეცხლი დავუწიე', 'ნიკოლოზს დავურეკე'] };
const DEF_LIMITS = [
 { id: 'prep', name: 'მოსამზადებელი მაცივარი', holds: 'ხორცის ბურთულები, ყველი, სოუსები', lo: 0, hi: 2 },
 { id: 'store', name: 'სასაწყობე მაცივარი', holds: 'მთლიანი ხორცი, პროდუქტი', lo: 0, hi: 4 },
 { id: 'frz', name: 'საყინულე', holds: 'ფრი, ნაგეთსი', lo: '', hi: -18 },
 { id: 'grill', name: 'გრილი', holds: '', lo: 230, hi: 270 }];
const g3 = (group, names) => names.map(name => ({ group, name, unit: '', min: '', rule: '3' }));
const DEF_ITEMS = [
 ...[['მთლიანი ხორცი', 'კგ', 3], ['ბურგერის პური', 'ცალი', 30], ['ამერიკული ყველი', 'შეკვრა', 3], ['ფრი', 'პაკეტი', 4], ['ქათმის ნაგეთსი', 'ცალი', 60], ['ხახვი', 'კგ', .5], ['კიტრი მწნილისთვის', 'კგ', .5], ['ფრიტიურის ზეთი Bunge', 'ბოთლი', 2]].map(([name, unit, min]) => ({ group: 'საკვები', name, unit, min, rule: '≤' })),
 ...['კეტჩუპი', 'მაიონეზი', 'მდოგვი', 'ტრიუფელის სოუსი', 'ჩილი მაიონეზი'].map(name => ({ group: 'სოუსები', name, unit: 'ბოთლი', min: 2, rule: '≤' })),
 ...['Coca-Cola', 'Fanta', 'Sprite', 'Coca-Cola Zero', 'წყალი', 'მთა', 'Super Bock', 'Black Lion'].map(name => ({ group: 'სასმელები', name, unit: 'ბოთლი', min: 18, rule: '<' })),
 ...g3('შეფუთვა', ['ბურგერის ქაღალდი', 'FATTY ყუთი', 'ფრის ჭიქა', 'სოუსის ჭიქა', 'ხელსახოცი']),
 ...g3('სამზარეულოს მასალები', ['ხელთათმანი', 'Zoma Steril', 'Zoma Domex Ecomix', 'ქაღალდის პირსახოცი', 'ტუალეტის ქაღალდი', 'საპონი'])];
const THREE = [['g', 'ბევრია', '6 ან მეტი'], ['y', 'ცოტაა', '3-დან 5-მდე'], ['r', 'გათავდა', '2 ან ნაკლები']];
const W_ITEMS = ['ხორცის ბურთულა', 'პური', 'ყველის ნაჭერი', 'ფრის პორცია', 'ნაგეთსი', 'სოუსის ჭიქა', 'მთლიანი ბურგერი', 'სასმელი'];
const B_WHAT = ['გრილი', 'ფრიტიური', 'მაცივარი', 'საყინულე', 'სხვა'];
const W_WHY = ['დავარდა', 'დაიწვა', 'ვადა გაუვიდა', 'არასწორი შეკვეთა', 'სტუმარმა დააბრუნა'];
const WD = ['კვირა', 'ორშაბათი', 'სამშაბათი', 'ოთხშაბათი', 'ხუთშაბათი', 'პარასკევი', 'შაბათი'];
const MO = ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი', 'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'];
const ICON = {
 temp: '<svg viewBox="0 0 24 24"><path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/></svg>',
 waste: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
 blend: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 4v8l6 5"/></svg>',
 stock: '<svg viewBox="0 0 24 24"><path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
 rota: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
 all: '<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-4 3-6 6-6s6 2 6 6M12 20c0-4 2-6 4-6 3 0 6 2 6 6"/></svg>',
 note: '<svg viewBox="0 0 24 24"><path d="M5 4h14v16H5z"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>',
 fix: '<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L4 16.7 7.3 20l5.3-5.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>',
 photos: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/></svg>',
 report: '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12l2 2 4-4M9 17h6"/></svg>',
 alert: '<svg viewBox="0 0 24 24"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>',
 dl: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
 cam: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>' };

// ---------- storage on this device ----------
const LS = {
 get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
 set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
let AUTH = LS.get('fatty-auth', null); // { pin, id, name, keep } — kept on this device only if 'remember me' was ticked
let pin = AUTH ? AUTH.pin : '';
let Q = LS.get('fatty-q', []);        // entries not yet in the sheet
let SV = LS.get('fatty-state', null); // last copy of today's state from the sheet
let qFull = false;
const THUMB = {};                     // photos taken on this device today, for showing
let U = { who: '', tm: 'o', temp: { o: {}, c: {} }, tph: {}, stock: {}, w: { i: '', n: 1, why: '', ph: '' }, n: { text: '', ph: '' }, b: { what: '', text: '', ph: '' }, kg: '10000', f: 20 };

// ---------- time (Tbilisi, day starts 05:00) ----------
const parts = ms => { const p = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tbilisi', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)); const g = t => p.find(x => x.type === t).value; return { y: +g('year'), m: +g('month') - 1, d: +g('day'), w: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), hm: g('hour') + ':' + g('minute') }; };
const shift = () => parts(Date.now() - 5 * 36e5);
const today = () => { const t = shift(); return `${t.y}-${String(t.m + 1).padStart(2, '0')}-${String(t.d).padStart(2, '0')}`; };
const dateStr = () => { const t = shift(); return `${WD[t.w]}, ${t.d} ${MO[t.m]}`; };
const nowHM = () => parts(Date.now()).hm;
let day = today();

// ---------- what is true today: the sheet's copy plus entries still waiting ----------
const sv = () => SV && SV.day === day ? SV : { checks: {}, temps: {}, waste: [], rota: SV ? SV.rota : [], items: SV && SV.items, limits: SV && SV.limits, lastStock: SV ? SV.lastStock : {}, notes: SV ? SV.notes : [], broken: SV ? SV.broken : [] };
const waiting = t => Q.filter(x => x.t === t && x.day === day);
function checkOf(k) {
 let c = sv().checks[k] || { done: false };
 waiting('check').forEach(x => { if (x.key === k) c = { done: x.done, who: x.who, time: x.hm }; });
 return c;
}
const tempSaved = tm => { const w = waiting('temp').filter(x => x.when === tm).pop(); return w ? w.hm : sv().temps[tm] || ''; };
const limits = () => (sv().limits && sv().limits.length ? sv().limits : DEF_LIMITS);
const stockItems = () => (sv().items && sv().items.length ? sv().items : DEF_ITEMS);
const offIds = () => { const r = (sv().rota || []).find(x => x.day === day); return r ? String(r.off).split(/[,،\s]+/).map(n => NAMES[n.trim().toLowerCase()] || NAMES[n.trim()]).filter(Boolean) : []; };
const openNotes = () => { const r = new Set(Q.filter(x => x.t === 'read').map(x => x.note)); return (sv().notes || []).filter(n => !r.has(n.id)); };
const openBroken = () => { const f = new Set(Q.filter(x => x.t === 'fix').map(x => x.broken)); return [...Q.filter(x => x.t === 'broken').reverse().map(x => ({ id: x.id, day: x.day, time: x.hm, who: x.who, what: x.what, text: x.text, photo: '' })), ...(sv().broken || [])].filter(b => !f.has(b.id) && !b.fixed); };
const onNames = () => { const r = (sv().rota || []).find(x => x.day === day); return r ? r.on : ''; };

// ---------- sending ----------
let busy = false, lastOk = '', netErr = false;
const DEMO = !!window.FATTY_DEMO;
let post = body => {
 const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 45000);
 return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: ctl.signal })
  .then(r => r.json()).finally(() => clearTimeout(t));
}
// test mode: no Google, everything stays in this page and is gone on reload
const DEMO_PINS = { '1111': 'luka', '2222': 'nika', '3333': 'lasha', '4444': 'manager' };
if (DEMO) {
 const DB = { check: [], temp: [], stock: [], waste: [], note: [], broken: [] }, PH = {};
 const rid = () => Math.random().toString(36).slice(2, 14);
 const pid = d => { if (!d) return ''; const i = rid(); PH[i] = d; return i; };
 const dk = at => { const t = parts(at - 5 * 36e5); return `${t.y}-${String(t.m + 1).padStart(2, '0')}-${String(t.d).padStart(2, '0')}`; };
 const put = (x, me) => {
  const who = WHO[me].n, d = dk(x.at), time = parts(x.at).hm;
  if (x.t === 'check') DB.check.push({ day: d, time, who, list: x.list, text: x.text, done: x.done, photo: pid(x.photo), key: x.key });
  if (x.t === 'temp') x.readings.forEach(r => DB.temp.push({ day: d, time, who, when: x.when, name: r.name, v: r.v, range: r.range, ok: r.ok, act: r.act, photo: pid(r.photo) }));
  if (x.t === 'stock') x.rows.forEach(r => DB.stock.push({ day: d, time, who, ...r }));
  if (x.t === 'waste') DB.waste.push({ day: d, time, who, item: x.item, n: x.n, why: x.why, photo: pid(x.photo) });
  if (x.t === 'note') DB.note.push({ id: x.id, day: d, time, who, text: x.text, photo: pid(x.photo), read: [] });
  if (x.t === 'broken') DB.broken.push({ id: x.id, day: d, time, who, what: x.what, text: x.text, photo: pid(x.photo), fixed: '' });
  if (x.t === 'read') { const n = DB.note.find(n => n.id === x.note); if (n && !n.read.some(r => r.startsWith(who + ' '))) n.read.push(who + ' ' + time); }
  if (x.t === 'fix' && me === 'manager') { const b = DB.broken.find(b => b.id === x.broken); if (b) b.fixed = who + ' ' + d + ' ' + time; }
 };
 // sample records so the manager screens are not empty
 const fake = (label, hue) => { const c = document.createElement('canvas'); c.width = 640; c.height = 480; const g = c.getContext('2d'); g.fillStyle = `hsl(${hue},22%,28%)`; g.fillRect(0, 0, 640, 480); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 30px sans-serif'; g.fillText(label.slice(0, 34), 320, 225); g.font = '22px sans-serif'; g.fillText('სატესტო ფოტო', 320, 275); return c.toDataURL('image/jpeg', .7); };
 const plus = (k, n) => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
 const atOf = (k, hm) => { const [y, m, d] = k.split('-').map(Number), [h, mi] = hm.split(':').map(Number); return Date.UTC(y, m - 1, d, h - 4, mi); };
 let seeded = false;
 const seed = () => {
  seeded = true;
  const y = plus(today(), -1), sd = (who, x, k, hm) => put({ ...x, id: rid(), at: atOf(k, hm) }, who);
  const lists = { luka: 'luka', nika: 'nika', lasha: 'lasha', all: 'luka' };
  Object.keys(lists).forEach(id => items(id).forEach((it, i) => {
   if (it.t[0] === '@' || (id === 'all' && i > 14) || (id === 'nika' && i === 4)) return;
   const hm = `${14 + Math.floor(i / 3)}:${String(5 + (i % 3) * 17).padStart(2, '0')}`;
   sd(lists[id], { t: 'check', list: LIST_NAME[id], key: it.k, text: it.t.replace(/^\*/, ''), done: true, photo: it.t[0] === '*' ? fake(it.t.slice(1), i * 37) : '' }, y, hm);
  }));
  const rd = (vals, bad) => DEF_LIMITS.map((r, i) => ({ name: r.name, v: vals[i], range: rangeTxt(r), ok: i !== bad, act: i === bad ? ACTS.fridge[0] : '', photo: fake(r.name + ' ' + vals[i] + '°C', 200 + i * 20) }));
  sd('lasha', { t: 'temp', when: 'o', readings: rd([1, 3, -19, 245], -1) }, y, '14:02');
  sd('lasha', { t: 'temp', when: 'c', readings: rd([2, 5, -20, 240], 1) }, y, '22:15');
  sd('luka', { t: 'waste', item: 'ხორცის ბურთულა', n: 2, why: 'დავარდა', photo: fake('ხორცის ბურთულა × 2', 10) }, y, '19:40');
  sd('lasha', { t: 'waste', item: 'ფრის პორცია', n: 1, why: 'დაიწვა', photo: fake('ფრის პორცია', 40) }, y, '20:55');
  const c3 = plus(today(), -3);
  sd('nika', { t: 'stock', rows: [{ group: 'საკვები', name: 'ბურგერის პური', v: '40', unit: 'ცალი', min: '30', order: false }, { group: 'სასმელები', name: 'Fanta', v: '10', unit: 'ბოთლი', min: 'ნაკლები 18', order: true }, { group: 'შეფუთვა', name: 'FATTY ყუთი', v: 'ცოტაა', unit: '', min: '', order: true }] }, c3, '21:30');
  sd('lasha', { t: 'note', text: 'გრილის გამწოვის ფილტრი ხვალ უნდა გაირეცხოს', photo: '' }, y, '22:40');
  sd('nika', { t: 'broken', what: 'ფრიტიური', text: 'ნელა ცხელდება', photo: fake('ფრიტიური', 0) }, today(), '14:10');
 };
 const forDay = d => ({ ok: true, day: d, checks: DB.check.filter(x => x.day === d), temps: DB.temp.filter(x => x.day === d), stock: DB.stock.filter(x => x.day === d), waste: DB.waste.filter(x => x.day === d), notes: DB.note.filter(x => x.day === d).reverse(), broken: DB.broken.filter(x => x.day === d).reverse() });
 post = async body => {
  if (!seeded) seed();
  await new Promise(r => setTimeout(r, 300));
  const me = DEMO_PINS[body.pin]; if (!me) return { ok: false, err: 'pin' };
  const mgr = me === 'manager', d = today();
  if (body.a === 'save') { body.items.forEach(x => put(x, me)); return { ok: true, saved: body.items.map(x => x.id) }; }
  if (body.a === 'photo') return PH[body.id] ? { ok: true, id: body.id, data: PH[body.id] } : { ok: false };
  if (body.a === 'day' && mgr) return forDay(body.day);
  if (body.a === 'problems' && mgr) {
   const w = {}; DB.waste.filter(x => x.day >= plus(d, -7)).forEach(x => { const k = x.item + '|' + x.why; w[k] = (w[k] || 0) + (+x.n || 1); });
   const ld = DB.stock.length ? DB.stock[DB.stock.length - 1].day : '';
   return { ok: true, broken: DB.broken.slice().reverse(), redTemps: DB.temp.filter(x => !x.ok).reverse(), waste7: Object.keys(w).map(k => ({ item: k.split('|')[0], why: k.split('|')[1], n: w[k] })).sort((a, b) => b.n - a.n),
    order: { day: ld, items: DB.stock.filter(x => x.day === ld && x.order) }, notes: DB.note.slice().reverse(), links: null };
  }
  if (body.a === 'export') return { ok: false, err: 'demo' };
  const who = WHO[me].n, checks = {}, temps = {}, lastStock = {};
  DB.check.filter(x => x.day === d).forEach(x => checks[x.key] = { done: x.done, who: x.who, time: x.time });
  DB.temp.filter(x => x.day === d).forEach(x => temps[x.when] = x.time);
  DB.stock.forEach(x => lastStock[x.name] = { v: x.v, day: x.day });
  return { ok: true, me: { id: me, name: who, role: mgr ? 'manager' : 'cook' }, day: d, checks, temps, lastStock, items: [], limits: [],
   waste: DB.waste.filter(x => x.day === d).slice().reverse(),
   rota: (window.FATTY_ROTA || []).map(([d2, on, off]) => ({ day: d2, on, off, note: '' })),
   notes: DB.note.filter(n => n.day >= plus(d, -7) && n.who !== who && !n.read.some(r => r.startsWith(who + ' '))).reverse(),
   broken: DB.broken.filter(b => !b.fixed).reverse() };
 };
 Q = []; SV = null;
}
function saveQ() { qFull = !LS.set('fatty-q', Q); }
function enqueue(item) {
 item.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
 item.at = Date.now(); item.day = day; item.hm = nowHM();
 item.who = AUTH ? AUTH.name : '';
 Q.push(item); saveQ(); status(); flush();
}
async function flush() {
 if (busy || !API || !pin || !Q.length) return status();
 busy = true; status();
 const batch = []; let size = 0;
 for (const x of Q) { const s = JSON.stringify(x).length; if (batch.length && size + s > 4e6) break; batch.push(x); size += s; }
 try {
  const res = await post({ a: 'save', pin, items: batch.map(({ day, hm, ...x }) => x) });
  if (res.err === 'pin') { busy = false; return signOut('პაროლი შეიცვალა. შედი ახალი პაროლით'); }
  if (!res.ok) throw new Error(res.err);
  const done = new Set(res.saved || []);
  Q = Q.filter(x => !done.has(x.id)); saveQ();
  netErr = false; lastOk = nowHM(); busy = false;
  if (res.state && res.state.ok) { SV = res.state; LS.set('fatty-state', SV); status(); calmDraw(); } else await refresh();
  if (Q.length) flush();
 } catch (e) { busy = false; netErr = true; status(); setTimeout(flush, 20000); }
}
async function refresh() {
 if (!API || !pin) return;
 try {
  const res = await post({ a: 'state', pin });
  if (res.err === 'pin') return signOut('პაროლი შეიცვალა. შედი ახალი პაროლით');
  if (res.ok) { SV = res; LS.set('fatty-state', SV); netErr = false; lastOk = lastOk || nowHM(); }
 } catch (e) { netErr = true; }
 status(); calmDraw();
}
function status() {
 const en = inM();
 let c = 'ok', t = (en ? 'Everything saved ✓' : 'ყველაფერი შენახულია ✓') + (lastOk ? ' · ' + lastOk : '');
 if (DEMO) { syncEl.className = 'sync err'; syncEl.textContent = en ? 'Test version · nothing is saved' : 'სატესტო ვერსია · არაფერი ინახება'; return; }
 if (!API) { c = 'err'; t = 'აპი ჯერ არ არის დაკავშირებული'; }
 else if (Q.length) { c = 'wait'; t = (en ? (netErr ? 'Waiting for internet' : 'Saving…') : (netErr ? 'ინტერნეტს ელოდება' : 'ინახება…')) + ' (' + Q.length + ')'; }
 else if (netErr) { c = 'wait'; t = en ? 'No internet' : 'ინტერნეტი არ არის'; }
 if (qFull) { c = 'err'; t = en ? 'Phone storage full. Turn on the internet' : 'ტელეფონში ადგილი არ არის. ჩართე ინტერნეტი'; }
 syncEl.className = 'sync ' + c; syncEl.textContent = t;
}
function signOut(msg) {
 pin = ''; AUTH = null; LS.set('fatty-auth', null); U.who = ''; entry = ''; M.days = {}; M.problems = null;
 location.hash = ''; draw(); if (msg) toast(msg, 1);
}
async function signIn(v) {
 const keep = !!($('keep') && $('keep').checked);
 try {
  const r = await post({ a: 'state', pin: v });
  if (!r.ok || !r.me) { entry = ''; draw(); return toast('პაროლი არასწორია', 1); }
  pin = v; AUTH = { pin: v, id: r.me.id, name: r.me.name, role: r.me.role, keep }; U.who = r.me.id;
  LS.set('fatty-auth', keep ? AUTH : null);
  SV = r; LS.set('fatty-state', SV); lastOk = nowHM(); entry = ''; lastTouch = Date.now();
  location.hash = ''; route(); status(); flush();
 } catch (x) { entry = ''; draw(); toast('ინტერნეტი არ არის', 1); }
}

// ---------- photos: shrink to about 1000 px before sending ----------
function shrink(file) {
 return new Promise((res, rej) => {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => { const s = Math.min(1, 1024 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.6)); };
  img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); };
  img.src = url;
 });
}

// ---------- small pieces ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = (m, bad) => { toastEl.textContent = m; toastEl.className = bad ? 'bad' : ''; toastEl.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.hidden = true, 2800); };
const back = (h, t) => `<a class="back" href="#${h}">← ${t || 'უკან'}</a>`;
const cookBack = () => back('', 'მთავარი');
const cam = (k, label) => `<label class="cam${THUMB[k] ? ' has' : ''}">${THUMB[k] ? `<img src="${THUMB[k]}" alt="">` : ICON.cam + (label || 'ფოტო')}<input type="file" accept="image/*" capture="environment" data-k="${k}" aria-label="ფოტო"></label>`;

// ---------- checklists ----------
const items = id => LISTS[id].flatMap(([h, a], i) => a.map((t, j) => ({ k: id + i + '-' + j, t })));
const isDone = it => it.t[0] === '@' ? !!tempSaved(it.t[1]) : checkOf(it.k).done;
const prog = id => { const a = items(id); return [a.filter(isDone).length, a.length]; };
function list(id) {
 return LISTS[id].map(([h, a], i) => `<h2>${h}</h2>` + a.map((t, j) => {
  const k = id + i + '-' + j;
  if (t[0] === '@') { const at = tempSaved(t[1]); return `<a class="t tmp${at ? ' done' : ''}" href="#temp" data-tm="${t[1]}"><span class="box${at ? ' on' : ''}">${at ? '✓' : ''}</span><span class="x">ტემპერატურა ${t[1] === 'o' ? 'გახსნისას' : 'დახურვისას'}${at ? `<span class="who2">${at}</span>` : ''}</span><span>→</span></a>`; }
  const c = checkOf(k), by = c.done && c.who ? `<span class="who2">${esc(c.who)} ${esc(c.time || '')}</span>` : '';
  if (t[0] === '*') return `<div class="t${c.done ? ' done' : ''}"><span class="box${c.done ? ' on' : ''}">${c.done ? '✓' : ''}</span><span class="x">${t.slice(1)}${by}</span>${c.done && !THUMB[k] ? '<span class="cam has">✓ ფოტო</span>' : cam(k)}</div>`;
  return `<label class="t${c.done ? ' done' : ''}"><input type="checkbox" data-k="${k}" data-l="${id}"${c.done ? ' checked' : ''}><span class="x">${t}${by}</span></label>`;
 }).join('')).join('') + (prog(id)[0] === prog(id)[1] ? '<div class="done-msg">ყველაფერი შესრულდა ✓</div>' : '');
}
const textOf = k => { const [id, rest] = [k.replace(/\d.*$/, ''), k.replace(/^[a-z]+/, '')]; const [i, j] = rest.split('-').map(Number); return LISTS[id][i][1][j].replace(/^\*/, ''); };
const bar = id => { const [c, n] = prog(id); return `<div class="bar"><i style="width:${c / n * 100}%"></i></div><div class="count">${c} / ${n}</div>`; };

// ---------- screens ----------
let entry = '';
function signInScreen() {
 const dots = [0, 1, 2, 3].map(i => `<i class="${i < entry.length ? 'on' : ''}"></i>`).join('');
 const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
 return `<div class="code"><span class="logo"><img src="fatty-logo.png" alt="FATTY"></span><div class="card"><h1>შესვლა</h1>
 <p class="sub">შეიყვანე შენი პაროლი</p><div class="dots" aria-label="პაროლი">${dots}</div>
 <div class="pad">${keys.map(k => k === '' ? '<span></span>' : `<button type="button" data-key="${k}" aria-label="${k === '⌫' ? 'წაშლა' : k}">${k}</button>`).join('')}</div>
 <label class="keep"><input id="keep" type="checkbox"> დამიმახსოვრე ამ ტელეფონზე</label>
 ${DEMO ? '<p class="sub">სატესტო პაროლები: ლუკა 1111 · ნიკა 2222 · ლაშა 3333 · მენეჯერი 4444</p>' : ''}</div></div>`;
}
const isMgr = () => !!AUTH && AUTH.role === 'manager';
const working = () => LS.get('fatty-mwork', '') === day;
const inM = () => isMgr() && (location.hash.startsWith('#m') || (!location.hash.slice(1) && !working()));
const home = () => isMgr() && !working() ? mHome() : cook(AUTH.id);
const kaDay = k => k === day ? 'დღეს' : k === plusDay(day, -1) ? 'გუშინ' : (() => { const [, m, d] = k.split('-').map(Number); return d + ' ' + MO[m - 1]; })();
const plusDay = (k, n) => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const phBtn = (id, label) => id ? `<button type="button" class="mini" data-ph="${esc(id)}">${ICON.photos}${label}</button>` : '';
function alerts(en) {
 return openBroken().map(b => `<div class="alert"><b>${en ? 'Broken: ' + esc(WHAT_EN[b.what] || b.what) : 'გაფუჭებულია: ' + esc(b.what)}</b>${b.text ? `<p>${esc(b.text)}</p>` : ''}<small>${esc(b.who)} · ${en ? enDay(b.day) : kaDay(b.day)} ${esc(b.time)}</small><div class="row2">${phBtn(b.photo, en ? 'Photo' : 'ფოტო')}${en ? `<button type="button" class="mini ok" data-fix="${esc(b.id)}">Mark fixed ✓</button>` : ''}</div></div>`).join('');
}
function noteCards() {
 return openNotes().map(n => `<div class="notice"><b>შენიშვნა</b> <small>${esc(n.who)} · ${kaDay(n.day)} ${esc(n.time)}</small><p>${esc(n.text)}</p><div class="row2">${phBtn(n.photo, 'ფოტო')}<button type="button" class="mini ok" data-read="${esc(n.id)}">წავიკითხე ✓</button></div></div>`).join('');
}
function cook(id) {
 const v = WHO[id], t = shift(), off = offIds(), stockDay = t.w === 1 || t.w === 4;
 const tiles = [['temp', 'ტემპერატურა', id === 'lasha' || off.includes('lasha')], ['waste', 'ნარჩენი'], ['stock', 'მარაგი', stockDay && (id === 'nika' || off.includes('nika'))], ['blend', 'ხორცი და ქონი'], ['all', 'ყველა ერთად'], ['rota', 'გრაფიკი']];
 const own = !!LISTS[id], on = onNames();
 let h = `<div class="head"><span class="logo sm"><img src="fatty-logo.png" alt="FATTY"></span><span class="row2">${isMgr() ? '<a class="out" href="#m">Manager</a>' : ''}<button type="button" class="out" data-out="1">გასვლა</button></span></div>${alerts()}${noteCards()}<div class="card"><h1>გამარჯობა, ${v.n}</h1><p class="sub">${v.r} · ${dateStr()}${on ? '<br>დღეს მუშაობენ: ' + esc(on) : ''}</p>${own ? bar(id) : ''}</div>
 <div class="tiles">${tiles.map(([k, l, hot]) => `<a href="#${k}"${hot ? ' class="hot"' : ''}>${ICON[k]}${l}</a>`).join('')}</div>
 <div class="duo"><a href="#note">${ICON.note}შენიშვნის დაწერა</a><a href="#broken">${ICON.fix}რაღაც გაფუჭდა</a></div>`;
 if (off.includes(id)) h += `<div class="card"><b>დღეს დასვენება გაქვს.</b><p class="sub" style="margin:4px 0 0">შენი სია ღიაა დანარჩენებისთვის.</p></div>`;
 h += own ? `<div class="card">${list(id)}</div>` : `<div class="card"><h1>ყველა ერთად</h1>${bar('all')}${list('all')}</div>`;
 off.filter(o => o !== id).forEach(o => { h += `<details class="card open"><summary>${WHO[o].n} დღეს არ არის · მისი სია ღიაა (${prog(o)[0]} / ${prog(o)[1]})</summary><div class="card">${list(o)}</div></details>`; });
 return h;
}
const all = () => cookBack() + `<div class="card"><h1>ყველა ერთად</h1><p class="sub">მთელი გუნდი · ${dateStr()}</p>${bar('all')}${list('all')}</div>`;

const neg = r => r.hi !== '' && Number(r.hi) < 0;
const rangeTxt = r => neg(r) ? `${r.hi}°C ან უფრო ცივი` : `${r.lo}-დან ${r.hi}°C-მდე`;
const actsOf = r => r.id === 'grill' ? ACTS.grill : neg(r) ? ACTS.frz : ACTS.fridge;
function tVal(r) { const e = U.temp[U.tm][r.id] || {}; const x = parseFloat(String(e.v ?? '').replace(',', '.')); return isFinite(x) ? (neg(r) ? -Math.abs(x) : x) : null; }
function tOk(r) { const v = tVal(r); if (v === null) return null; return (r.lo === '' || v >= Number(r.lo)) && (r.hi === '' || v <= Number(r.hi)); }
function tStat(r) {
 const ok = tOk(r), e = U.temp[U.tm][r.id] || {};
 if (ok === null) return ''; if (ok) return '<span class="chip ok">ნორმაშია ✓</span>';
 return `<span class="chip bad">ნორმაში არ არის · რა გააკეთე?</span><div class="acts">${actsOf(r).map((a, i) => `<button type="button" data-act="${esc(r.id)}" data-i="${i}"${e.a === i ? ' class="on"' : ''}>${a}</button>`).join('')}</div>`;
}
function temp() {
 const at = tempSaved(U.tm);
 return cookBack() + `<div class="card"><h1>ტემპერატურა</h1><p class="sub">${dateStr()}${at ? ' · შენახულია ' + at : ''}</p>
 <div class="seg"><button type="button" data-seg="o"${U.tm === 'o' ? ' class="on"' : ''}>გახსნისას</button><button type="button" data-seg="c"${U.tm === 'c' ? ' class="on"' : ''}>დახურვისას</button></div>
 ${limits().map(r => { const e = U.temp[U.tm][r.id] || {}; return `<div class="trow"><h3>${esc(r.name)}</h3><p>${r.holds ? esc(r.holds) + ' · ' : ''}${esc(rangeTxt(r))}</p>
 <div class="tin"><span class="num">${neg(r) ? '<span>−</span>' : ''}<input id="t-${esc(r.id)}" type="text" inputmode="decimal" autocomplete="off" value="${esc(e.v ?? '')}" data-t="${esc(r.id)}" aria-label="${esc(r.name)}"><em>°C</em></span>
 ${cam('t' + U.tm + r.id)}<div class="st" id="st-${esc(r.id)}">${tStat(r)}</div></div></div>`; }).join('')}
 <button class="btn" type="button" data-save="temp">შენახვა</button></div>`;
}
const low = (it, v) => it.rule === '3' ? v === 'y' || v === 'r' : v !== undefined && v !== '' && (it.rule === '<' ? +v < +it.min : +v <= +it.min);
const toOrder = () => stockItems().filter(it => low(it, U.stock[it.name])).length;
function stock() {
 const groups = [...new Set(stockItems().map(x => x.group))], last = sv().lastStock || {};
 return cookBack() + `<div class="card"><h1>მარაგი</h1><p class="sub">ორშაბათი და ხუთშაბათი · ${dateStr()}</p>
 <div class="sum">შესაკვეთი: <b id="ord">${toOrder()}</b></div>
 ${groups.map(g => `<h2>${esc(g)}</h2>` + stockItems().filter(x => x.group === g).map(it => {
  const v = U.stock[it.name], ls = last[it.name] ? `<span class="last">ბოლოს: ${esc(it.rule === '3' ? (THREE.find(x => x[0] === last[it.name].v) || [, last[it.name].v])[1] : last[it.name].v)} · ${esc(last[it.name].day)}</span>` : '';
  if (it.rule === '3') return `<div class="srow col"><div class="nm">${esc(it.name)}${ls}</div><div class="three">${THREE.map(([c, l, x]) => `<button type="button" class="${c}${v === c ? ' on' : ''}" data-three="${esc(it.name)}" data-c="${c}">${l}<small>${x}</small></button>`).join('')}</div></div>`;
  return `<div class="srow${low(it, v) ? ' low' : ''}"><div class="nm">${esc(it.name)}<small>მინიმუმი ${esc(it.min)} ${esc(it.unit)}</small>${ls}<span class="flag">შეუკვეთე</span></div>
  <div class="step"><button type="button" data-st="${esc(it.name)}" data-d="-1" aria-label="ნაკლები">−</button><input type="text" inputmode="decimal" data-q="${esc(it.name)}" value="${esc(v ?? '')}" aria-label="${esc(it.name)}"><button type="button" data-st="${esc(it.name)}" data-d="1" aria-label="მეტი">+</button></div></div>`;
 }).join('')).join('')}
 <button class="btn" type="button" data-save="stock">შენახვა</button></div>`;
}
function waste() {
 const w = U.w, list2 = [...waiting('waste').slice().reverse().map(x => ({ who: x.who, item: x.item, n: x.n, why: x.why, time: x.hm })), ...sv().waste];
 return cookBack() + `<div class="card"><h1>ნარჩენი</h1><p class="sub">${dateStr()}</p>
 <h2>რა გადააგდე?</h2><div class="pick">${W_ITEMS.map(n => `<button type="button" data-wi="${n}"${w.i === n ? ' class="on"' : ''}>${n}</button>`).join('')}</div>
 <h2>რამდენი?</h2><div class="big"><div class="step"><button type="button" data-wn="-1" aria-label="ნაკლები">−</button><input id="wn" type="text" inputmode="numeric" value="${w.n}" aria-label="რამდენი"><button type="button" data-wn="1" aria-label="მეტი">+</button></div></div>
 <h2>რატომ?</h2><div class="pick">${W_WHY.map(n => `<button type="button" data-ww="${n}"${w.why === n ? ' class="on"' : ''}>${n}</button>`).join('')}</div>
 <h2>ფოტო</h2>${cam('waste', 'გადაიღე ფოტო')}
 <button class="btn" type="button" data-save="waste" style="margin-top:16px">შენახვა</button></div>
 ${list2.length ? `<div class="card"><h2 style="margin-top:0">დღეს გადაყრილი</h2><ul class="log">${list2.map(x => `<li>${esc(x.n)} × ${esc(x.item)} · ${esc(x.why)} <small>${esc(x.time)} · ${esc(x.who)}</small></li>`).join('')}</ul></div>` : ''}`;
}
const blendOut = () => { const B = parseFloat(String(U.kg).replace(',', '.').replace(/[^0-9.]/g, '')) || 0, s = U.f / 100, g = x => Math.round(x) + ' გ'; return `<div class="ratio">${100 - U.f}/${U.f}</div><div class="two"><div class="bx"><span>ხორცი</span><b>${g(B * (1 - s))}</b></div><div class="bx fat"><span>ქონი</span><b>${g(B * s)}</b></div></div>`; };
function blend() {
 let ch = ''; for (let f = 20; f >= 10; f--) ch += `<button type="button" data-f="${f}"${U.f === f ? ' class="on"' : ''}>${100 - f}/${f}</button>`;
 return cookBack() + `<div class="card"><label class="l" for="kg">საერთო წონა (გრამი)</label><input id="kg" type="text" inputmode="decimal" autocomplete="off" value="${esc(U.kg)}"></div>
 <div class="card"><label class="l">აირჩიე პროპორცია</label><div class="chips">${ch}</div></div><div class="res" id="out">${blendOut()}</div>`;
}
function rota(en) {
 const wdOf = k => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
 const t0 = wdOf(day), mon = new Date(t0.getTime() - ((t0.getUTCDay() + 6) % 7) * 864e5), end = new Date(mon.getTime() + 14 * 864e5);
 const rows = (sv().rota || []).filter(x => { const d = wdOf(x.day); return d >= mon && d < end; });
 return (en ? mBack() : cookBack()) + `<div class="card"><h1>${en ? 'Rota' : 'გრაფიკი'}</h1><p class="sub">${en ? 'This week and next' : 'ეს და მომავალი კვირა'}</p>${rows.length ? `<div class="rota">${rows.map(x => { const d = wdOf(x.day); return `<div class="rd${x.day === day ? ' now' : ''}"><div><b>${en ? EN_WD[d.getUTCDay()] : WD[d.getUTCDay()]}</b><small>${d.getUTCDate()} ${en ? EN_MO[d.getUTCMonth()] : MO[d.getUTCMonth()]}</small></div><div class="ppl">${esc(x.on)}<em>${x.off ? (en ? 'Off: ' : 'დასვენება: ') + esc(x.off) : ''}${x.note ? ' · ' + esc(x.note) : ''}</em></div></div>`; }).join('')}</div>` : `<p class="empty">${en ? 'No rota for this week yet.' : 'ამ კვირის გრაფიკი ჯერ არ არის ჩაწერილი.'}</p>`}</div>`;
}

function note() {
 return cookBack() + `<div class="card"><h1>შენიშვნა შემდეგი ცვლისთვის</h1><p class="sub">ყველა დაინახავს, როცა შევა</p>
 <textarea id="ntext" class="ta" placeholder="მაგ.: გრილი ცუდად ანთებს">${esc(U.n.text)}</textarea>
 <h2>ფოტო (არ არის აუცილებელი)</h2>${cam('note', 'ფოტო')}
 <button class="btn" type="button" data-save="note" style="margin-top:16px">შენახვა</button></div>`;
}
function broken() {
 return cookBack() + `<div class="card"><h1>რაღაც გაფუჭდა</h1><p class="sub">ნიკოლოზი მაშინვე მიიღებს წერილს</p>
 <h2>რა გაფუჭდა?</h2><div class="pick">${B_WHAT.map(n => `<button type="button" data-bw="${n}"${U.b.what === n ? ' class="on"' : ''}>${n}</button>`).join('')}</div>
 <h2>ფოტო</h2>${cam('broken', 'გადაიღე ფოტო')}
 <h2>რა მოხდა? (მოკლედ)</h2><textarea id="btext" class="ta" placeholder="მაგ.: არ ცხელდება">${esc(U.b.text)}</textarea>
 <button class="btn" type="button" data-save="broken" style="margin-top:16px">გაგზავნა</button></div>`;
}

// ---------- manager (English) ----------
const WHAT_EN = { 'გრილი': 'Grill', 'ფრიტიური': 'Fryer', 'მაცივარი': 'Fridge', 'საყინულე': 'Freezer', 'სხვა': 'Other' };
const EN_WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LIST_EN = { luka: 'Luka · till and guests', nika: 'Nika · stock and orders', lasha: 'Lasha · cleaning and safety', all: 'Everyone together' };
const utc = k => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const enDate = k => { const d = utc(k); return `${EN_WD[d.getUTCDay()]} ${d.getUTCDate()} ${EN_MO[d.getUTCMonth()]}`; };
const enDay = k => k === day ? 'today' : k === plusDay(day, -1) ? 'yesterday' : enDate(k);
const M = { date: '', days: {}, problems: null, busy: {}, err: {}, photos: {} };
const mBack = () => back('m', 'Manager');
const rEn = r => String(r || '').replace(/(-?[\d.]+)-დან (-?[\d.]+)°C-მდე/, '$1 to $2°C').replace(/(-?[\d.]+)°C ან უფრო ცივი/, '$1°C or colder');
const mEn = m => String(m || '').replace('ნაკლები ', 'under ');
async function loadM(kind, arg) {
 const k = kind + (arg || ''); if (M.busy[k]) return; M.busy[k] = 1; delete M.err[k];
 try {
  const r = await post(kind === 'day' ? { a: 'day', pin, day: arg } : { a: 'problems', pin });
  if (r.err === 'pin') { M.busy[k] = 0; return signOut(); }
  if (!r.ok) throw new Error(r.err);
  if (kind === 'day') M.days[arg] = r; else M.problems = r;
 } catch (e) { M.err[k] = 1; }
 M.busy[k] = 0; if (inM()) calmDraw();
}
const need = (kind, arg) => { const k = kind + (arg || ''); if (M.err[k]) return `<div class="card"><p class="empty">Could not load. Check the internet.</p><button type="button" class="btn sec" data-retry="${kind}" data-arg="${esc(arg || '')}">Try again</button></div>`; loadM(kind, arg); return '<div class="card"><p class="empty">Loading…</p></div>'; };
function getPhoto(id) {
 if (!M.photos[id]) M.photos[id] = post({ a: 'photo', pin, id }).then(r => { if (!r.ok) throw new Error('photo'); return r.data; }).catch(e => { delete M.photos[id]; throw e; });
 return M.photos[id];
}
function showPhoto(id, caption) {
 const ov = $('ov'), img = $('ovi'); img.removeAttribute('src'); $('ovt').textContent = (inM() ? 'Loading…' : 'იტვირთება…'); ov.hidden = false;
 getPhoto(id).then(src => { img.src = src; $('ovt').textContent = caption || ''; }).catch(() => { $('ovt').textContent = inM() ? 'Could not load the photo' : 'ფოტო ვერ ჩაიტვირთა'; });
}
function mHome() {
 const on = onNames(), P = M.problems, red = P ? P.redTemps.filter(t => t.day === day).length : 0;
 const pr = ['luka', 'nika', 'lasha', 'all'].map(id => { const [c, n] = prog(id); return `<div class="mr ${c === n ? 'ok' : 'no'}"><i>${c === n ? '✓' : ''}</i><span>${LIST_EN[id]}</span><b>${c} / ${n}</b></div>`; }).join('');
 const tt = ['o', 'c'].map(w => `<div class="mr ${tempSaved(w) ? 'ok' : 'no'}"><i>${tempSaved(w) ? '✓' : ''}</i><span>Temperatures at ${w === 'o' ? 'opening' : 'closing'}</span><b>${tempSaved(w) || '—'}</b></div>`).join('');
 const tiles = [['m-day', 'report', 'Day report'], ['m-photos', 'photos', 'Photos'], ['m-problems', 'alert', 'Problems', openBroken().length || red], ['m-notes', 'note', 'Notes'], ['m-dl', 'dl', 'Download'], ['m-rota', 'rota', 'Rota']];
 return `<div class="head"><span class="logo sm"><img src="fatty-logo.png" alt="FATTY"></span><button type="button" class="out" data-out="1">Sign out</button></div>
 <div class="card"><h1>Hello, Nikoloz</h1><p class="sub">Manager · ${enDate(day)}${on ? '<br>Working today: ' + esc(on) : ''}</p></div>
 ${alerts(true)}
 <div class="tiles">${tiles.map(([k, ic, l, hot]) => `<a href="#${k}"${hot ? ' class="hot"' : ''}>${ICON[ic]}${l}</a>`).join('')}</div>
 <div class="card"><h2 class="mh">Today so far</h2>${pr}${tt}</div>
 <div class="card"><h2 class="mh">Working a shift?</h2><p class="sub">Opens the kitchen lists in Georgian. What you tick is saved as ნიკოლოზი.</p>
 ${working() ? '<a class="btn" href="#">Open kitchen lists →</a><button type="button" class="link" data-work="0">I’m not working today</button>' : '<button type="button" class="btn" data-work="1">I’m working today</button>'}</div>`;
}
const dateCard = (title, d) => `<div class="card"><h1>${title}</h1><label class="l" for="mdate" style="margin-top:10px">${enDate(d)}</label><input id="mdate" type="date" value="${d}" max="${day}"></div>`;
function mDay() {
 const d = M.date || day, D = M.days[d];
 let h = mBack() + dateCard('Day report', d);
 if (!D) return h + need('day', d);
 const last = {}; D.checks.forEach(c => last[c.key] = c);
 ['luka', 'nika', 'lasha', 'all'].forEach(id => {
  const its = items(id), ok = it => it.t[0] === '@' ? D.temps.some(t => t.when === it.t[1]) : !!(last[it.k] && last[it.k].done);
  h += `<div class="card"><h2 class="mh">${LIST_EN[id]}<span>${its.filter(ok).length} / ${its.length}</span></h2>` + its.map(it => {
   if (it.t[0] === '@') { const t = D.temps.find(x => x.when === it.t[1]); return `<div class="mr ${t ? 'ok' : 'no'}"><i>${t ? '✓' : '✗'}</i><span>Temperatures at ${it.t[1] === 'o' ? 'opening' : 'closing'}<small>${t ? esc(t.who) + ' · ' + esc(t.time) : 'Not done'}</small></span></div>`; }
   const c = last[it.k], done = c && c.done;
   return `<div class="mr ${done ? 'ok' : 'no'}"><i>${done ? '✓' : '✗'}</i><span>${esc(it.t.replace(/^\*/, ''))}<small>${done ? esc(c.who) + ' · ' + esc(c.time) : 'Not done'}</small></span>${done ? phBtn(c.photo, 'Photo') : ''}</div>`;
  }).join('') + '</div>';
 });
 h += '<div class="card"><h2 class="mh">Temperatures</h2>' + ['o', 'c'].map(w => {
  const rows = D.temps.filter(t => t.when === w);
  return `<h2>${w === 'o' ? 'Opening' : 'Closing'}${rows[0] ? ' · ' + esc(rows[0].who) + ' ' + esc(rows[0].time) : ''}</h2>` + (rows.length ? rows.map(t => `<div class="mr ${t.ok ? 'ok' : 'no'}"><i>${t.ok ? '✓' : '!'}</i><span>${esc(t.name)} <b>${esc(t.v)}°C</b><small>${t.ok ? 'OK' : 'Out of range (' + esc(rEn(t.range)) + ') · ' + esc(t.act)}</small></span>${phBtn(t.photo, 'Photo')}</div>`).join('') : '<p class="empty bad">Not recorded</p>');
 }).join('') + '</div>';
 h += `<div class="card"><h2 class="mh">Waste<span>${D.waste.reduce((a, w) => a + (+w.n || 1), 0)}</span></h2>${D.waste.length ? D.waste.map(w => `<div class="mr"><i>${esc(w.n)}×</i><span>${esc(w.item)} · ${esc(w.why)}<small>${esc(w.who)} · ${esc(w.time)}</small></span>${phBtn(w.photo, 'Photo')}</div>`).join('') : '<p class="empty">No waste</p>'}</div>`;
 if (D.stock.length) h += `<div class="card"><h2 class="mh">Stock count · ${esc(D.stock[0].who)} ${esc(D.stock[0].time)}</h2>${D.stock.map(s2 => `<div class="mr ${s2.order ? 'no' : ''}"><i>${s2.order ? '!' : ''}</i><span>${esc(s2.name)}<small>${esc(s2.v)} ${esc(s2.unit)}${s2.order ? ' · order' : ''}</small></span></div>`).join('')}</div>`;
 if (D.notes.length) h += `<div class="card"><h2 class="mh">Notes</h2>${D.notes.map(noteRow).join('')}</div>`;
 if (D.broken.length) h += `<div class="card"><h2 class="mh">Broken equipment</h2>${D.broken.map(brokenRow).join('')}</div>`;
 return h;
}
const noteRow = n => `<div class="mr"><i></i><span>${esc(n.text)}<small>${esc(n.who)} · ${enDay(n.day)} ${esc(n.time)} · ${n.read.length ? 'Read by ' + esc(n.read.join(', ')) : 'Not read yet'}</small></span>${phBtn(n.photo, 'Photo')}</div>`;
const brokenRow = b => `<div class="mr ${b.fixed ? 'ok' : 'no'}"><i>${b.fixed ? '✓' : '!'}</i><span>${esc(WHAT_EN[b.what] || b.what)}${b.text ? ': ' + esc(b.text) : ''}<small>${esc(b.who)} · ${enDay(b.day)} ${esc(b.time)} · ${b.fixed ? 'Fixed (' + esc(b.fixed) + ')' : 'Not fixed'}</small></span>${phBtn(b.photo, 'Photo')}${b.fixed ? '' : `<button type="button" class="mini ok" data-fix="${esc(b.id)}">Fixed</button>`}</div>`;
function mPhotos() {
 const d = M.date || day, D = M.days[d];
 let h = mBack() + dateCard('Photos', d);
 if (!D) return h + need('day', d);
 const last = {}; D.checks.forEach(c => last[c.key] = c);
 const ph = [...Object.values(last).filter(c => c.done && c.photo).map(c => [c.photo, c.text, c.who, c.time]),
  ...D.temps.filter(t => t.photo).map(t => [t.photo, `${t.name} ${t.v}°C`, t.who, t.time]),
  ...D.waste.filter(w => w.photo).map(w => [w.photo, `Waste: ${w.n}× ${w.item}`, w.who, w.time]),
  ...D.notes.filter(n => n.photo).map(n => [n.photo, 'Note: ' + n.text, n.who, n.time]),
  ...D.broken.filter(b => b.photo).map(b => [b.photo, 'Broken: ' + (WHAT_EN[b.what] || b.what), b.who, b.time])].sort((a, b) => String(a[3]).localeCompare(String(b[3])));
 if (!ph.length) return h + '<div class="card"><p class="empty">No photos on this day.</p></div>';
 setTimeout(() => app.querySelectorAll('.gallery img[data-id]').forEach(img => getPhoto(img.dataset.id).then(src => { img.src = src; }).catch(() => { img.alt = 'Could not load'; })), 0);
 return h + `<div class="card"><h2 class="mh">${ph.length} photos</h2><div class="gallery">${ph.map(([id, t, w, tm]) => `<button type="button" data-ph="${esc(id)}" data-cap="${esc(t + ' · ' + w + ' ' + tm)}"><img data-id="${esc(id)}" alt=""><small>${esc(t)}<br>${esc(w)} · ${esc(tm)}</small></button>`).join('')}</div></div>`;
}
function mProblems() {
 const P = M.problems;
 if (!P) return mBack() + need('problems');
 const fixing = new Set(Q.filter(x => x.t === 'fix').map(x => x.broken)), br = P.broken.map(b => fixing.has(b.id) ? { ...b, fixed: b.fixed || 'just now' } : b);
 return mBack() + `<div class="card"><h1>Problems</h1><p class="sub">Last 30 days</p></div>
 <div class="card"><h2 class="mh">Broken equipment</h2>${br.length ? br.map(brokenRow).join('') : '<p class="empty">Nothing reported</p>'}</div>
 <div class="card"><h2 class="mh">Temperatures out of range<span>${P.redTemps.length}</span></h2>${P.redTemps.length ? P.redTemps.map(t => `<div class="mr no"><i>!</i><span>${esc(t.name)} <b>${esc(t.v)}°C</b><small>${enDay(t.day)} ${t.when === 'o' ? 'opening' : 'closing'} · ${esc(t.who)} ${esc(t.time)} · ${esc(t.act)}</small></span>${phBtn(t.photo, 'Photo')}</div>`).join('') : '<p class="empty">None ✓</p>'}</div>
 <div class="card"><h2 class="mh">To order${P.order.day ? ' · count of ' + enDay(P.order.day) : ''}</h2>${P.order.items.length ? P.order.items.map(o => `<div class="mr no"><i>!</i><span>${esc(o.name)}<small>${esc(o.v)} ${esc(o.unit)}${o.min ? ' · minimum ' + esc(mEn(o.min)) : ''}</small></span></div>`).join('') : '<p class="empty">Nothing to order</p>'}</div>
 <div class="card"><h2 class="mh">Waste · last 7 days</h2>${P.waste7.length ? P.waste7.map(w => `<div class="mr"><i>${esc(w.n)}×</i><span>${esc(w.item)}<small>${esc(w.why)}</small></span></div>`).join('') : '<p class="empty">No waste</p>'}</div>`;
}
function mNotes() {
 const P = M.problems;
 return mBack() + `<div class="card"><h1>Notes</h1><p class="sub">Write a note to the team. They see it when they sign in.</p>
 <textarea id="ntext" class="ta" placeholder="Write in Georgian for the cooks">${esc(U.n.text)}</textarea>${cam('note', 'Photo (optional)')}
 <button class="btn" type="button" data-save="note" style="margin-top:12px">Send to the team</button></div>` +
 (P ? `<div class="card"><h2 class="mh">Last 30 days</h2>${P.notes.length ? P.notes.map(noteRow).join('') : '<p class="empty">No notes yet</p>'}</div>` : need('problems'));
}
function mDl() {
 const P = M.problems, L = P && P.links, mo = day.slice(0, 7);
 return mBack() + `<div class="card"><h1>Download</h1><p class="sub">Pick a month, then the file.</p>
 <input id="mmonth" type="month" value="${mo}" max="${mo}">
 <button class="btn" type="button" data-dl="xlsx">Excel · all records</button>
 <button class="btn sec" type="button" data-dl="pdf">HACCP PDF · temperatures, checklists, waste, repairs</button>
 <p class="sub" style="margin-top:12px">The files keep the Georgian column names from the sheet.</p></div>
 <div class="card"><h2 class="mh">Open in Google</h2>${L ? `<a class="alink" href="${esc(L.sheet)}" target="_blank" rel="noopener">The full sheet (FATTY ჟურნალი)<span>↗</span></a><a class="alink" href="${esc(L.photos)}" target="_blank" rel="noopener">All photos<span>↗</span></a><a class="alink" href="${esc(L.archive)}" target="_blank" rel="noopener">Monthly PDF archive<span>↗</span></a>` : DEMO ? '<p class="empty">These links work after the Google setup.</p>' : P ? '' : need('problems')}</div>`;
}
async function download(fmt) {
 const m = ($('mmonth') || {}).value; if (!m) return toast('Pick a month', 1);
 if (DEMO) return toast('Downloads work after the Google setup', 1);
 toast('Making the file… up to 30 seconds');
 try {
  const r = await post({ a: 'export', pin, month: m, format: fmt }); if (!r.ok) throw new Error(r.err);
  const bin = atob(r.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([u8], { type: r.mime })), a = document.createElement('a');
  a.href = url; a.download = r.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  toast('Downloaded ✓');
 } catch (e) { toast('Could not make the file. Try again', 1); }
}

// ---------- routing ----------
const SCREENS = { temp, stock, waste, blend, rota: () => rota(), all, note, broken };
const MSCREENS = { m: mHome, 'm-day': mDay, 'm-photos': mPhotos, 'm-problems': mProblems, 'm-notes': mNotes, 'm-dl': mDl, 'm-rota': () => rota(true) };
function draw() {
 if (!API) { app.innerHTML = '<div class="code"><div class="card"><h1>აპი ჯერ არ არის დაკავშირებული</h1></div></div>'; return; }
 if (!pin) { app.innerHTML = signInScreen(); return; }
 U.who = AUTH.id;
 const h = location.hash.slice(1);
 app.innerHTML = isMgr() && MSCREENS[h] ? MSCREENS[h]() : SCREENS[h] ? SCREENS[h]() : home();
 status();
}
function calmDraw() { const a = document.activeElement; if (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !['checkbox', 'file', 'date', 'month'].includes(a.type)))) return; draw(); }
function route() {
 const h = location.hash.slice(1);
 if (isMgr()) { if (h === 'm-day' || h === 'm-photos') loadM('day', M.date || day); if (h === 'm' || h === 'm-problems' || h === 'm-notes' || h === 'm-dl' || (!h && !working())) loadM('problems'); }
 draw(); scrollTo(0, 0);
}
addEventListener('hashchange', route);

// ---------- events ----------
app.addEventListener('click', async e => {
 const b = e.target.closest('button,a[data-tm]'); if (!b) return;
 const d = b.dataset;
 if (d.tm) U.tm = d.tm;
 if (d.key) {
  if (d.key === '⌫') entry = entry.slice(0, -1); else if (entry.length < 4) entry += d.key;
  const dots = app.querySelectorAll('.dots i'); dots.forEach((x, i) => x.classList.toggle('on', i < entry.length));
  if (entry.length === 4) { app.querySelector('.dots').classList.add('busy'); app.querySelector('.code .sub').textContent = 'მოწმდება…'; app.querySelectorAll('.pad button').forEach(x => { x.disabled = true; }); signIn(entry); }
 }
 if (d.out) signOut();
 if (d.ph) showPhoto(d.ph, d.cap);
 if (d.read) { enqueue({ t: 'read', note: d.read }); draw(); }
 if (d.fix) { enqueue({ t: 'fix', broken: d.fix }); if (M.problems) M.problems.broken.forEach(x => { if (x.id === d.fix) x.fixed = 'just now'; }); Object.values(M.days).forEach(D => D.broken && D.broken.forEach(x => { if (x.id === d.fix) x.fixed = 'just now'; })); if (SV && SV.broken) SV.broken = SV.broken.filter(x => x.id !== d.fix); draw(); toast(inM() ? 'Marked fixed ✓' : 'შენახულია ✓'); }
 if (d.work) { LS.set('fatty-mwork', d.work === '1' ? day : ''); location.hash = d.work === '1' ? '' : 'm'; if (d.work === '0') draw(); }
 if (d.retry) loadM(d.retry, d.arg || undefined).then(draw);
 if (d.dl) download(d.dl);
 if (d.bw) { U.b.what = d.bw; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); }
 if (d.seg) { U.tm = d.seg; draw(); }
 if (d.act) { const e2 = U.temp[U.tm][d.act] || (U.temp[U.tm][d.act] = {}); e2.a = +d.i; $('st-' + d.act).innerHTML = tStat(limits().find(r => r.id === d.act)); }
 if (d.st) { const it = stockItems().find(x => x.name === d.st), step = it.unit === 'კგ' ? 0.5 : 1, cur = parseFloat(String(U.stock[d.st] ?? '').replace(',', '.')) || 0; U.stock[d.st] = String(Math.max(0, +(cur + step * d.d).toFixed(1))); const row = b.closest('.srow'); row.querySelector('input').value = U.stock[d.st]; row.classList.toggle('low', low(it, U.stock[d.st])); $('ord').textContent = toOrder(); }
 if (d.three) { U.stock[d.three] = d.c; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); $('ord').textContent = toOrder(); }
 if (d.wi) { U.w.i = d.wi; draw(); }
 if (d.ww) { U.w.why = d.ww; draw(); }
 if (d.wn) { U.w.n = Math.max(1, (+U.w.n || 1) + +d.wn); $('wn').value = U.w.n; }
 if (d.f) { U.f = +d.f; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); $('out').innerHTML = blendOut(); }
 if (d.save) save(d.save);
});
function save(what) {
 if (what === 'temp') {
  const L = limits();
  const miss = L.some(r => tOk(r) === null || !U.tph['t' + U.tm + r.id] || (tOk(r) === false && (U.temp[U.tm][r.id] || {}).a === undefined));
  if (miss) return toast('ჯერ ყველაფერი შეავსე: რიცხვი, ფოტო და თუ წითელია, რა გააკეთე', 1);
  enqueue({ t: 'temp', when: U.tm, readings: L.map(r => { const e = U.temp[U.tm][r.id]; return { name: r.name, v: tVal(r), range: rangeTxt(r), ok: tOk(r), act: tOk(r) ? '' : actsOf(r)[e.a], photo: U.tph['t' + U.tm + r.id] }; }) });
  L.forEach(r => { delete U.tph['t' + U.tm + r.id]; delete THUMB['t' + U.tm + r.id]; });
  U.temp[U.tm] = {}; draw(); return toast('შენახულია ✓');
 }
 if (what === 'stock') {
  const rows = stockItems().filter(it => U.stock[it.name] !== undefined && U.stock[it.name] !== '').map(it => ({ group: it.group, name: it.name, v: it.rule === '3' ? U.stock[it.name] : String(U.stock[it.name]).replace(',', '.'), unit: it.unit, min: it.rule === '3' ? '' : (it.rule === '<' ? 'ნაკლები ' : '') + it.min, order: low(it, U.stock[it.name]) }));
  if (!rows.length) return toast('ჯერ დათვალე', 1);
  const n = rows.filter(r => r.order).length;
  enqueue({ t: 'stock', rows: rows.map(r => r.group === 'შეფუთვა' || r.group === 'სამზარეულოს მასალები' ? { ...r, v: (THREE.find(x => x[0] === r.v) || [, r.v])[1] } : r) });
  U.stock = {}; draw(); return toast('შენახულია ✓ შესაკვეთი: ' + n);
 }
 if (what === 'note') {
  const en = inM(), t = U.n.text.trim();
  if (!t) return toast(en ? 'Write the note first' : 'ჯერ დაწერე შენიშვნა', 1);
  enqueue({ t: 'note', text: t, photo: U.n.ph });
  if (M.problems) M.problems.notes.unshift({ id: 'new', day, time: nowHM(), who: AUTH.name, text: t, photo: '', read: [] });
  U.n = { text: '', ph: '' }; delete THUMB.note; if (en) draw(); else location.hash = ''; return toast(en ? 'Sent to the team ✓' : 'შენახულია ✓');
 }
 if (what === 'broken') {
  if (!U.b.what || !U.b.ph) return toast('აირჩიე რა გაფუჭდა და გადაიღე ფოტო', 1);
  enqueue({ t: 'broken', what: U.b.what, text: U.b.text.trim(), photo: U.b.ph });
  U.b = { what: '', text: '', ph: '' }; delete THUMB.broken; location.hash = ''; return toast('გაიგზავნა ✓ ნიკოლოზი მიიღებს წერილს');
 }
 if (what === 'waste') {
  if (!U.w.i || !U.w.why || !U.w.ph) return toast('აირჩიე რა, რატომ და გადაიღე ფოტო', 1);
  enqueue({ t: 'waste', item: U.w.i, n: U.w.n, why: U.w.why, photo: U.w.ph });
  U.w = { i: '', n: 1, why: '', ph: '' }; delete THUMB.waste; draw(); return toast('შენახულია ✓');
 }
}
app.addEventListener('change', async e => {
 const el = e.target, k = el.dataset.k;
 if (el.id === 'mdate' && el.value) { M.date = el.value; loadM('day', el.value); draw(); return; }
 if (el.type === 'checkbox' && k) { enqueue({ t: 'check', list: LIST_NAME[el.dataset.l], key: k, text: textOf(k), done: el.checked }); draw(); }
 if (el.type === 'file' && k && el.files[0]) {
  let ph; try { ph = await shrink(el.files[0]); } catch (x) { return toast('ფოტო ვერ წავიკითხე. სცადე ისევ', 1); }
  THUMB[k] = ph;
  if (k === 'waste') U.w.ph = ph;
  else if (k === 'note') U.n.ph = ph;
  else if (k === 'broken') U.b.ph = ph;
  else if (/^t[oc]/.test(k)) U.tph[k] = ph;
  else { const id = k.replace(/\d.*$/, ''); enqueue({ t: 'check', list: LIST_NAME[id], key: k, text: textOf(k), done: true, photo: ph }); }
  draw();
 }
});
app.addEventListener('input', e => {
 const el = e.target, d = el.dataset;
 if (d.t) { const e2 = U.temp[U.tm][d.t] || (U.temp[U.tm][d.t] = {}); e2.v = el.value; delete e2.a; $('st-' + d.t).innerHTML = tStat(limits().find(r => r.id === d.t)); }
 if (d.q) { U.stock[d.q] = el.value; const it = stockItems().find(x => x.name === d.q); el.closest('.srow').classList.toggle('low', low(it, el.value)); $('ord').textContent = toOrder(); }
 if (el.id === 'wn') U.w.n = Math.max(1, parseInt(el.value, 10) || 1);
 if (el.id === 'ntext') U.n.text = el.value;
 if (el.id === 'btext') U.b.text = el.value;
 if (el.id === 'kg') { U.kg = el.value; $('out').innerHTML = blendOut(); }
});
// sign out by itself after 10 minutes without a tap, unless 'remember me' was ticked
let lastTouch = Date.now();
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { lastTouch = Date.now(); }, true);
setInterval(() => { if (pin && AUTH && !AUTH.keep && Date.now() - lastTouch > 10 * 60000) signOut(); }, 30000);

// ---------- photo viewer ----------
document.body.insertAdjacentHTML('beforeend', '<div id="ov" hidden><button type="button" id="ovx" aria-label="close">×</button><img id="ovi" alt=""><p id="ovt"></p></div>');
$('ov').addEventListener('click', () => { $('ov').hidden = true; });

// ---------- start ----------
function tick() {
 const d = today();
 if (d !== day) { day = d; M.days = {}; M.problems = null; U.temp = { o: {}, c: {} }; U.tph = {}; U.stock = {}; U.w = { i: '', n: 1, why: '', ph: '' }; Object.keys(THUMB).forEach(k => delete THUMB[k]); calmDraw(); }
}
setInterval(() => { tick(); if (!document.hidden) { flush(); refresh(); } }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); flush(); refresh(); } });
addEventListener('online', () => { flush(); refresh(); });
route(); status(); flush(); refresh();
}
