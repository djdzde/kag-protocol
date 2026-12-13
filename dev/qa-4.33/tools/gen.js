// Генератор сценариев для ETR.run (детерминированный). node gen.js out.json
const fs = require('fs');
let seed = 20261212;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = a => a[Math.floor(rnd() * a.length)];
const chance = p => rnd() < p;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const ROWS = ['tr', 'pm', 'dv', 'dv2', 'dv3', 'ima', 'ov', 'vtk', 'vtk2', 'vtk3', 'zbvo', 'zmo', 'pka', 'zbv', 'zbv2', 'zbv3', 'zmzhv'];
const HIDDEN = new Set(['dv2', 'dv3', 'ima', 'vtk2', 'vtk3', 'zbvo', 'zmo', 'zbv2', 'zbv3']);
const NAME = { tr: 'ствол ЛКА', pm: 'ПМЖВ', dv: 'ДВ', dv2: 'ДВ-2', dv3: 'ДВ-3', ima: 'ПВ', ov: 'ОВ', vtk: 'ВТК', vtk2: 'ВТК-2', vtk3: 'ВТК-3', zbvo: 'ЗБВ ОВ', zmo: 'ЗМЖВ ОВ', pka: 'ПКА', zbv: 'ЗБВ', zbv2: 'ЗБВ-2', zbv3: 'ЗБВ-3', zmzhv: 'ЗМЖВ' };
const PCT = ['30', '40', '50', '60', '70', '75', '80', '85', '90', '95', '99'];
const SIG = ['70', '75', '80', '85', '90', '95'];
const DIAM = ['25', '30', '35', '40', '45'];
const LEN = ['12', '15', '18', '20', '23', '24', '28', '30', '33', '36', '38', '40', '48'];
const TECH = ['prov', 'T', 'rT', 'tt', 'rtt', 'crush', 'dk', 'cul'];
const BIFH = { tr: ['tr-pm', 'tr-ov'], pm: ['pm-dv', 'pm-dv2', 'pm-dv3'], ov: ['ov-vtk', 'ov-vtk2', 'ov-vtk3', 'ov-zbvo', 'ov-zmo'], pka: ['pka-zmzhv', 'pka-zbv'] };
const side = bm => bm.split('-')[1];
const add = k => HIDDEN.has(k) ? [['c', `[data-add=${k}]`]] : [];

const out = [];
let counter = {};
function S(fam, desc, steps, meta) {
  counter[fam] = (counter[fam] || 0) + 1;
  out.push({ name: `${fam}-${String(counter[fam]).padStart(3, '0')} ${desc}`, fam, steps, meta: meta || {} });
}

// ---- сборка списка стентов в DOM-порядке (поля f заполняются по порядку карточек в DOM)
function stentBlock(stents, opt = {}) {
  const steps = [];
  for (const s of stents) steps.push(['pd', s.k, s.pd]);
  const dom = stents.map((s, i) => ({ ...s, i })).sort((a, b) => ROWS.indexOf(a.k) - ROWS.indexOf(b.k) || a.i - b.i);
  const col = (f) => dom.map(s => s[f] == null ? null : s[f]);
  steps.push(['f', 'ez', col('ez')]);
  for (const f of ['eb', 'eq', 'edb', 'edp', 'epp']) if (dom.some(s => s[f] != null)) steps.push(['f', f, col(f)]);
  return steps;
}
const stSize = () => pick(DIAM) + pick(LEN);
const mkStent = (k, pd, extra = {}) => {
  const s = { k, pd, ez: stSize() };
  if (chance(0.55)) { s.eb = pick(['1,5', '2,0', '2,5']); s.eq = pick(['8', '10', '12', '14']); }
  if (chance(0.35)) { s.edb = pick(['2,5', '3,0', '3,5', '4,0']); s.edp = pick(['14', '16', '18', '20']); }
  if (chance(0.3)) s.epp = pick(['10', '12', '14', '16']);
  return Object.assign(s, extra);
};
const segForPd = pd => [0, 0, 0, 1, 1, 2][pd];

// ===== F1 одиночные стенозы (только КАГ)
for (const k of ROWS) for (const i of [0, 1, 2]) {
  S('F1', `${NAME[k]} сегмент ${i}`, [...add(k), ['v', k, i, pick(PCT)]]);
}
// множественные стенозы без вмешательства
for (let n = 0; n < 90; n++) {
  const steps = []; const used = shuffle(ROWS).slice(0, ri(2, 7));
  for (const k of used) { steps.push(...add(k)); const m = chance(0.3) ? 2 : 1; for (const i of shuffle([0, 1, 2]).slice(0, m)) steps.push(['v', k, i, pick(PCT)]); }
  if (chance(0.35)) steps.push(['s', '#dom', pick(['п', 'л', 'с'])]);
  if (chance(0.25)) steps.push(['s', '#acc', String(ri(0, 9))]);
  if (chance(0.2)) steps.push(['c', '#male']);
  if (chance(0.15)) steps.push(['c', '#calL']);
  if (chance(0.15)) steps.push(['on', 'synon']);
  S('F1m', `множественные стенозы ${used.map(k => NAME[k]).join(',')}`, steps);
}
// описательные признаки стеноза
for (const cl of ['unev', 'dia', 'tor', 'ost', 'mlt', 'lng', 'brg', 'ane', 'ect', 'lk', 'bif', 'nrm']) for (const k of ['pm', 'ov', 'pka', 'tr']) {
  S('F1d', `${NAME[k]} признак ${cl}`, [['v', k, ri(0, 2), pick(SIG)], ['r', k, cl]]);
}

// ===== F2 окклюзии
const OCC = [['х', 'хроническая'], ['о', 'острая'], ['ср', 'рестеноз'], ['с', 'стент'], ['со', 'стент+окклюзия'], ['ш', 'шунт']];
for (const k of ROWS) for (const [code, nm] of OCC) {
  const steps = [...add(k)]; if (code === 'о' && chance(0.7)) steps.push(['on', 'oks']);
  steps.push(['q', k, ri(0, 2), code]);
  if (chance(0.3)) steps.push(['v', pick(['pm', 'ov', 'pka']), ri(0, 2), pick(SIG)]);
  S('F2', `${NAME[k]} ${nm}`, steps);
}
for (const k of ['pm', 'ov', 'pka', 'tr', 'dv', 'vtk', 'zbv', 'zmzhv']) for (const col of ['i', 'm', 'b', 'g']) {
  S('F2c', `${NAME[k]} окклюзия, коллатерали ${col}`, [...add(k), ['q', k, ri(0, 2), 'х'], ['rs', k, 'col', col], ...(col === 'g' ? [['s', `#arts .row[data-k=${k}] .gsrc`, pick(['pm', 'ov', 'pka'].filter(x => x !== k))]] : [])]);
}
// окклюзия с проксимальным/дистальным стенозом, с несколькими окклюзиями
for (let n = 0; n < 40; n++) {
  const ks = shuffle(['tr', 'pm', 'dv', 'ov', 'vtk', 'pka', 'zbv', 'zmzhv']).slice(0, ri(1, 3)); const steps = [];
  for (const k of ks) { steps.push(['q', k, ri(0, 2), pick(['х', 'х', 'о'])]); if (chance(0.5)) steps.push(['v', k, ri(0, 2), pick(SIG)]); }
  if (chance(0.3)) steps.push(['on', 'oks']);
  S('F2m', `окклюзии ${ks.map(k => NAME[k]).join(',')}`, steps);
}

// ===== F3 одиночное стентирование: позиция × артерия
for (const k of ROWS) for (let pd = 0; pd < 6; pd++) {
  const steps = [...add(k), ['on', 'stent'], ['v', k, segForPd(pd), pick(SIG)], ...stentBlock([mkStent(k, pd)])];
  S('F3', `стент ${NAME[k]} позиция ${pd}`, steps);
}
// стентирование на окклюзии / рестенозе / тромбе
for (const k of ['pm', 'ov', 'pka', 'tr', 'dv', 'vtk', 'zbv', 'zmzhv']) for (const [code, nm] of [['х', 'ХТО'], ['о', 'острая окклюзия'], ['ср', 'рестеноз'], ['с', 'стент'], ['со', 'стент+окклюзия']]) {
  const steps = [...add(k), ['on', 'stent']]; if (code === 'о') steps.push(['on', 'oks'], ['s', '#oksT', pick(['s', 'b', 'i', 'n'])]);
  steps.push(['q', k, ri(0, 2), code]); if (code === 'ср') steps.push(['rs', k, 'rv', pick(SIG)]);
  steps.push(...stentBlock([mkStent(k, pick([1, 3, 5]))]));
  S('F3o', `${NAME[k]} ${nm} + стент`, steps);
}

// ===== F4 множественное стентирование
for (let n = 0; n < 150; n++) {
  const arts = shuffle(['pm', 'dv', 'ov', 'vtk', 'pka', 'zbv', 'zmzhv', 'tr', 'ima']).slice(0, ri(1, 4)); const steps = [...arts.flatMap(add), ['on', 'stent']]; const st = [];
  for (const k of arts) { steps.push(['v', k, ri(0, 2), pick(SIG)]); const m = ri(1, 3); const pds = shuffle([0, 1, 2, 3, 4, 5]).slice(0, m); for (const pd of pds) st.push(mkStent(k, pd)); }
  const order = chance(0.5) ? shuffle(st) : st;
  steps.push(...stentBlock(order));
  if (chance(0.3)) steps.push(['on', pick(['ivus', 'oct'])]);
  if (chance(0.2)) steps.push(['s', '#acc', String(ri(0, 9))]);
  S('F4', `${order.length} стента: ${arts.map(k => NAME[k]).join(',')}`, steps);
}
// длинные перекрывающиеся стенты в одной артерии
for (const k of ['pm', 'ov', 'pka', 'tr']) for (const m of [2, 3, 4, 5]) {
  const st = []; for (let i = 0; i < m; i++) st.push(mkStent(k, [1, 3, 5, 2, 4][i]));
  S('F4o', `${NAME[k]}: ${m} стентов подряд`, [['on', 'stent'], ['v', k, 0, pick(SIG)], ['v', k, 1, pick(SIG)], ...stentBlock(st)]);
}

// ===== F5 бифуркации
for (const host of Object.keys(BIFH)) for (const bm of BIFH[host]) for (const t of TECH) {
  const sd = side(bm); const both = t !== 'prov' || chance(0.4);
  const steps = [...add(host), ...add(sd), ['on', 'stent'], ['v', host, 0, pick(SIG)], ['v', sd, 0, pick(SIG)]];
  const st = [mkStent(host, host === 'tr' ? 3 : 1)]; if (both) st.push(mkStent(sd, 1));
  steps.push(...stentBlock(st), ['bif', host]);
  if (bm !== BIFH[host][0]) steps.push(['bs', 0, 'bm', bm]);
  steps.push(['bs', 0, 'bt', t]);
  if (chance(0.7)) steps.push(['b', 'k1', [pick(['2,5', '3,0', '3,5', '4,0'])]], ['b', 'k2', [pick(['2,0', '2,5', '3,0'])]], ['b', 'pb', [pick(['3,5', '4,0', '4,5'])]]);
  if (chance(0.5)) steps.push(['c', '.bifb .kk']);
  if (chance(0.3)) steps.push(['b', 'bfv', [pick(['0,92', '0,85', '0,78'])]]);
  S('F5', `${host}→${bm} техника ${t}${both ? '' : ' (1 стент)'}`, steps);
}
// провизорная без стента в боковой ветви, с ПОТ и киссингом
for (const host of ['pm', 'ov', 'tr', 'pka']) for (let n = 0; n < 4; n++) {
  const bm = pick(BIFH[host]); const sd = side(bm);
  const steps = [...add(host), ...add(sd), ['on', 'stent'], ['v', host, 0, pick(SIG)], ['v', sd, 0, pick(PCT)], ...stentBlock([mkStent(host, host === 'tr' ? 3 : 1)]), ['bif', host], ['bs', 0, 'bm', bm], ['bs', 0, 'bt', 'prov']];
  if (n > 0) steps.push(['b', 'pb', ['4,0']], ['b', 'pp', ['14']]);
  if (n > 1) steps.push(['c', '.bifb .kk'], ['b', 'k1', ['3,0']], ['b', 'k2', ['2,5']]);
  if (n > 2) steps.push(['b', 'bfv', ['0,75']]);
  S('F5p', `провизорная ${host}→${bm} вариант ${n}`, steps);
}
// две и три бифуркации
for (let n = 0; n < 30; n++) {
  const hosts = shuffle(['tr', 'pm', 'ov', 'pka']).slice(0, ri(2, 3)); const steps = [...hosts.flatMap(add), ['on', 'stent']]; const st = []; const plan = [];
  for (const h of hosts) { const bm = pick(BIFH[h]); const sd = side(bm); steps.push(...add(sd), ['v', h, 0, pick(SIG)], ['v', sd, 0, pick(SIG)]); st.push(mkStent(h, h === 'tr' ? 3 : 1)); if (chance(0.8)) st.push(mkStent(sd, 1)); plan.push([h, bm]); }
  steps.push(...stentBlock(st));
  plan.forEach(([h, bm], i) => { steps.push(['bif', h]); });
  plan.forEach(([h, bm], i) => { if (bm !== BIFH[h][0]) steps.push(['s', `.bifb[data-src=${h}] .bm`, bm]); steps.push(['s', `.bifb[data-src=${h}] .bt`, pick(TECH)]); });
  S('F5m', `несколько бифуркаций ${plan.map(p => p[1]).join(',')}`, steps);
}
// ствол с переходом, бифуркация с ранее установленным стентом
for (const t of ['T', 'tt', 'cul', 'crush', 'dk', 'prov']) {
  S('F5t', `ствол ЛКА→ПМЖВ/ОВ техника ${t} с переходом`, [['on', 'stent'], ['v', 'tr', 2, '80'], ['v', 'pm', 0, '85'], ['v', 'ov', 0, '80'], ...stentBlock([mkStent('tr', 3), mkStent('pm', 1), mkStent('ov', 1)]), ['bif', 'tr'], ['bs', 0, 'bt', t]]);
}
for (const host of ['pm', 'ov', 'pka']) {
  const bm = BIFH[host][0]; const sd = side(bm);
  S('F5r', `бифуркация ${host}→${bm} с ранее установленным стентом`, [['q', host, 0, 'с'], ['on', 'stent'], ['v', host, 1, '80'], ['v', sd, 0, '80'], ...stentBlock([mkStent(sd, 1)]), ['bif', host], ['bs', 0, 'bt', 'tt']]);
}

// ===== F6 ОКС
const OKS = ['s', 'b', 'i', 'n'];
for (const t of OKS) for (const k of ['pm', 'ov', 'pka', 'tr', 'dv', 'vtk', 'zmzhv']) for (const kind of ['occ', 'thr', 'tasp', 'gp']) {
  const steps = [...add(k), ['on', 'oks'], ['s', '#oksT', t]];
  const stent = chance(0.8); if (stent) steps.push(['on', 'stent']);
  if (kind === 'occ') steps.push(['q', k, ri(0, 2), 'о']); else { steps.push(['v', k, ri(0, 2), pick(['90', '95', '99'])]); steps.push(['r', k, 'thr']); }
  if (kind === 'tasp') steps.push(['ta', k, ri(0, 2), pick(['небольшое', 'умеренное', 'большое']), chance(0.3)]);
  if (kind === 'gp') steps.push(['gp', pick(['Эптифибатида', undefined])].filter(x => x !== undefined));
  if (stent) steps.push(...stentBlock([mkStent(k, pick([1, 3, 5]))]));
  S('F6', `ОКС ${t}: ${NAME[k]} ${kind}${stent ? ' + стент' : ''}`, steps);
}
// ОКС многососудистое
for (let n = 0; n < 40; n++) {
  const t = pick(OKS); const arts = shuffle(['pm', 'ov', 'pka', 'tr', 'dv', 'vtk']).slice(0, ri(2, 4)); const culprit = arts[0];
  const steps = [['on', 'oks'], ['s', '#oksT', t], ['on', 'stent'], ['q', culprit, ri(0, 2), 'о']]; const st = [mkStent(culprit, pick([1, 3, 5]))];
  for (const k of arts.slice(1)) { steps.push(['v', k, ri(0, 2), pick(SIG)]); if (chance(0.5)) st.push(mkStent(k, pick([1, 3, 5]))); }
  if (chance(0.4)) steps.push(['ta', culprit, ri(0, 2), pick(['небольшое', 'умеренное', 'большое']), chance(0.3)]);
  if (chance(0.3)) steps.push(['gp']);
  steps.push(...stentBlock(st));
  S('F6m', `ОКС ${t} многососудистое, виновная ${NAME[culprit]}`, steps);
}
// 2 этап
for (let n = 0; n < 12; n++) {
  const k = pick(['pm', 'ov', 'pka']);
  S('F6s', `2 этап ${NAME[k]}`, [['on', 'stent'], ['on', pick(['st2', 'nkg'])], ['v', k, ri(0, 2), pick(SIG)], ...stentBlock([mkStent(k, 1)])]);
}

// ===== F7 шунты
for (const k of ['pm', 'dv', 'ov', 'vtk', 'pka', 'zmzhv', 'zbv', 'ima']) for (const stent of [false, true]) {
  const steps = [...add(k), ['q', k, 0, 'ш'], ['v', `g_${k}`, ri(0, 2), pick(SIG)]]; if (chance(0.5)) steps.push(['va', `g_${k}`, pick(['50', '75', '90'])]);
  if (chance(0.3)) steps.push(['rs', k, 'gtp', pick(['МКШ', 'АКШ'])]);
  if (stent) steps.unshift(['on', 'stent']); if (stent) steps.push(...stentBlock([mkStent(`g_${k}`, 3)]));
  S('F7', `шунт к ${NAME[k]}${stent ? ' + стент шунта' : ''}`, steps);
}
for (let n = 0; n < 20; n++) {
  const ks = shuffle(['pm', 'ov', 'pka', 'dv', 'vtk']).slice(0, ri(2, 3)); const steps = [];
  for (const k of ks) { steps.push(['q', k, 0, 'ш']); if (chance(0.6)) steps.push(['v', `g_${k}`, ri(0, 2), pick(SIG)]); }
  if (chance(0.4)) steps.push(['on', 'stent'], ['v', pick(['pm', 'ov', 'pka'].filter(x => !ks.includes(x)).concat(['tr'])), 0, '85']);
  S('F7m', `несколько шунтов ${ks.map(k => NAME[k]).join(',')}`, steps);
}
for (const [a, b] of [['dv', 'vtk'], ['pm', 'dv'], ['ov', 'vtk'], ['pka', 'zmzhv']]) {
  S('F7q', `секвенциальный шунт ${NAME[a]}-${NAME[b]}`, [['q', a, 0, 'ш'], ['v', `g_${a}`, 1, '80'], ['sq', a, b, '70', '']]);
}

// ===== F8 события, внутрисосудистая визуализация, ФРК/МРК, доп. манипуляции
const EVS = [
  () => ['ev', 'ra', pick(['pm', 'ov', 'pka', 'tr']), { rai: '1', rab: pick(['1.25', '1.5', '1.75']), ran: pick(['2', '3']), ras: pick(['140000', '180000']) }],
  () => ['ev', 'ca', null, { cam: pick(['vf', 'asy', 'pea', 'vt']) }],
  () => ['ev', 'ac', null, {}],
  () => ['ev', 'gp', null, {}],
  () => ['ev', 'de', pick(['pm', 'ov', 'pka']), { dei: pick(['t', 'e']) }],
  () => ['nr', pick(['pm', 'ov', 'pka']), { nrk: pick(['sf', 'n1', 'n0']), d_ntg: '1', d_pap: '1', v_pap: '20' }],
  () => ['ev', 'pf', pick(['pm', 'ov', 'pka']), { pfi: '2', pfe: '3', t_inf: '1', v_infb: '25', v_infp: '6', v_inft: '10', t_prot: '1', v_prot: '50' }],
];
for (let n = 0; n < 120; n++) {
  const k = pick(['pm', 'ov', 'pka', 'tr', 'dv']); const steps = [['on', 'stent'], ['v', k, ri(0, 2), pick(SIG)]]; const st = [mkStent(k, pick([1, 3, 5]))];
  const evs = shuffle(EVS).slice(0, ri(1, 3)).map(f => f()); steps.push(...stentBlock(st), ...evs);
  S('F8e', `события ${evs.map(e => e[0] === 'ev' ? e[1] : e[0]).join('+')} на ${NAME[k]}`, steps);
}
for (const mod of ['ivus', 'oct']) for (const k of ['pm', 'ov', 'pka', 'tr']) for (const stent of [false, true]) {
  const steps = [['on', mod]]; if (stent) steps.push(['on', 'stent']); steps.push(['v', k, ri(0, 2), pick(SIG)]);
  steps.push(['iv', k, 'rpd', pick(['3,2', '3,6', '4,0'])], ['iv', k, 'msa', pick(['3,8', '5,2', '6,0'])]); if (chance(0.5)) steps.push(['iv', k, 'rpa', pick(['10', '14', '16'])]);
  if (stent) steps.push(...stentBlock([mkStent(k, 1)]));
  S('F8i', `${mod} ${NAME[k]}${stent ? ' + стент' : ''}`, steps);
}
for (const mod of ['frk', 'mrk']) for (const k of ['pm', 'ov', 'pka', 'dv', 'vtk', 'tr', 'ima']) for (const v of ['0,68', '0,82', '0,91']) {
  const steps = [...add(k), ['on', mod], ['v', k, ri(0, 2), pick(['50', '60', '70'])], ['r', k, mod === 'frk' ? 'fr' : 'mr'], ['rs', k, mod === 'frk' ? 'fv' : 'mv', v]];
  S('F8f', `${mod.toUpperCase()} ${NAME[k]} ${v}`, steps);
}
for (let n = 0; n < 24; n++) {
  const k = pick(['pm', 'ov', 'pka']); const steps = [['on', 'stent'], ['v', k, ri(0, 2), pick(SIG)], ...stentBlock([mkStent(k, 1), mkStent(k, 3)])];
  const extra = pick([[['bap', 0]], [['brk', 0]], [['gz', 0, 'GuideLiner']], [['dx', 0], ['dxs', 'dxn', 1], ['dxs', 'dxt', 'B']], [['fc', 0, 'МРК', '96']], [['fc', 0, 'ФРК', '86']], [['bap', 1]], [['dx', 1]]]);
  steps.push(...extra); S('F8x', `доп. манипуляции ${extra.map(e => e[0]).join('+')} на ${NAME[k]}`, steps);
}
for (const k of ['tr', 'pm', 'ov', 'pka']) for (const [a, d, kk] of [['adm', '8', 'аневризма'], ['edm', '5', 'эктазия']]) {
  S('F8a', `${kk} ${NAME[k]}`, [['v', k, 0, '60'], ['r', k, a === 'adm' ? 'ane' : 'ect'], ['s', `#arts .row[data-k=${k}] .${a}`, d]]);
}

// ===== F9 случайные комплексные сценарии (микс)
const FEATURES = {
  oks: s => { s.push(['on', 'oks'], ['s', '#oksT', pick(OKS)]); },
  dom: s => s.push(['s', '#dom', pick(['п', 'л', 'с'])]),
  acc: s => s.push(['s', '#acc', String(ri(0, 9))]),
  male: s => s.push(['c', '#male']),
  cal: s => s.push(['c', '#calL']),
  syn: s => s.push(['on', 'synon']),
  akш: s => s.push(['on', 'aksh']),
  ivus: s => s.push(['on', pick(['ivus', 'oct'])]),
  an: s => s.push(['an', { pm: ri(1, 2), ov: ri(1, 2) }]),
  fnl: s => s.push(['fnl']),
  pz: s => s.push(['pz', pick([{ cz: 0 }, { intro: 0 }, { cz: 0, intro: 0 }])]),
};
for (let n = 0; n < 420; n++) {
  const steps = []; const feats = shuffle(Object.keys(FEATURES)).slice(0, ri(0, 4));
  feats.forEach(f => FEATURES[f](steps));
  const stenting = chance(0.8); if (stenting) steps.push(['on', 'stent']);
  const arts = shuffle(['tr', 'pm', 'dv', 'ima', 'ov', 'vtk', 'pka', 'zbv', 'zmzhv', 'dv2', 'vtk2', 'zbv2']).slice(0, ri(1, 6));
  const st = []; const bifs = [];
  for (const k of arts) {
    steps.push(...add(k));
    const kind = pick(['sten', 'sten', 'sten', 'occ', 'occ2', 'rest', 'shunt', 'instent']);
    if (kind === 'sten') { for (const i of shuffle([0, 1, 2]).slice(0, ri(1, 2))) steps.push(['v', k, i, pick(PCT)]); if (stenting && chance(0.7)) for (let m = ri(1, 2); m > 0; m--) st.push(mkStent(k, pick([0, 1, 2, 3, 4, 5]))); }
    if (kind === 'occ') { steps.push(['q', k, ri(0, 2), pick(['х', 'о'])]); if (stenting && chance(0.8)) st.push(mkStent(k, pick([1, 3, 5]))); }
    if (kind === 'occ2') { steps.push(['q', k, ri(0, 2), 'х'], ['rs', k, 'col', pick(['i', 'm', 'b'])]); }
    if (kind === 'rest') { steps.push(['q', k, ri(0, 2), 'ср'], ['rs', k, 'rv', pick(SIG)]); if (stenting && chance(0.7)) st.push(mkStent(k, pick([1, 3]))); }
    if (kind === 'shunt') { steps.push(['q', k, 0, 'ш'], ['v', `g_${k}`, ri(0, 2), pick(SIG)]); }
    if (kind === 'instent') { steps.push(['q', k, ri(0, 2), pick(['с', 'со'])]); }
    if (chance(0.15)) steps.push(['r', k, pick(['unev', 'dia', 'tor', 'ost', 'lk', 'mlt', 'lng'])]);
  }
  if (stenting && st.length) {
    // бифуркации: если среди артерий есть хост и боковая ветвь
    for (const h of Object.keys(BIFH)) if (arts.includes(h) && chance(0.4)) { const cand = BIFH[h].filter(bm => arts.includes(side(bm))); if (cand.length) bifs.push([h, pick(cand)]); }
  }
  if (stenting) steps.push(...stentBlock(chance(0.4) ? shuffle(st) : st));
  bifs.forEach(([h, bm], i) => steps.push(['bif', h]));
  bifs.forEach(([h, bm], i) => { if (bm !== BIFH[h][0]) steps.push(['s', `.bifb[data-src=${h}] .bm`, bm]); steps.push(['s', `.bifb[data-src=${h}] .bt`, pick(TECH)]); });
  if (chance(0.35)) shuffle(EVS).slice(0, ri(1, 2)).forEach(f => steps.push(f()));
  if (chance(0.15)) steps.push(['ta', arts[0], ri(0, 2), pick(['небольшое', 'умеренное', 'большое']), chance(0.3)]);
  S('F9', `микс ${arts.map(k => NAME[k]).join(',')}${bifs.length ? ' бифурк.' : ''}`, steps, { feats });
}

fs.writeFileSync(process.argv[2] || 'scenarios.json', JSON.stringify(out));
const byFam = {}; out.forEach(s => byFam[s.fam] = (byFam[s.fam] || 0) + 1);
console.log('всего', out.length, JSON.stringify(byFam));
