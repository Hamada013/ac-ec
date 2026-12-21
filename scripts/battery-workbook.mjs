// The language battery's research workbook (2026-12-21), built on the Mac from the records the app sends
// (typically developing children only, no names). Statistics are computed here; the file is rebuilt every time.
//   node scripts/battery-workbook.mjs                 reads the clinic database (service account, see research-cloud.mjs)
//   node scripts/battery-workbook.mjs --from file.json  builds from a saved list of records (for tests)
// Writes research/battery-research.xlsx (the research folder stays out of git) and research/battery-records.json.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { STYLE as S, writeXlsx } from './xlsx.mjs';
import { visits, firstPerGroup, counts, GROUPS, groupLabel, groupOf, TARGETS } from './research-cloud.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), require = createRequire(import.meta.url);
global.window = global.window || globalThis;
const BM = require('../assets/battery-model.js'), SUBS = BM.BATTERY.subtests;
const mean = a => a.reduce((x, y) => x + y, 0) / a.length, sd = a => { if (a.length < 2) return ''; const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
const r2 = v => v === '' ? '' : Math.round(v * 100) / 100;
const pctile = (a, p) => { if (!a.length) return ''; const s = a.slice().sort((x, y) => x - y), k = (s.length - 1) * p, lo = Math.floor(k); return r2(s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (k - lo)); };

export function build(records) {
  const H = list => list.map(v => ({ v, s: S.header })), first = firstPerGroup(records), n = counts(records);
  // Progress toward the norms
  const prog = [[{ v: 'Language battery: children collected per norm group', s: S.title }],
    [{ v: `Typically developing children only; each child counts once per group (first visit). First estimates at ${TARGETS.pilot}, proper norms at ${TARGETS.full}. Built ${new Date().toISOString().slice(0, 10)}.`, s: S.note }], [],
    H(['Age group', 'Children', `To ${TARGETS.pilot}`, `To ${TARGETS.full}`, 'Status'])];
  GROUPS.forEach((_, g) => prog.push([{ v: groupLabel(g), s: S.bold }, { v: n[g], s: S.int }, { v: Math.max(0, TARGETS.pilot - n[g]), s: S.int }, { v: Math.max(0, TARGETS.full - n[g]), s: S.int },
    n[g] >= TARGETS.full ? { v: 'Norms ready', s: S.good } : n[g] >= TARGETS.pilot ? 'First estimates' : 'Collecting']));
  prog.push([{ v: 'Total', s: S.bold }, { v: n.reduce((a, b) => a + b, 0), s: S.int }]);
  // Every visit, one row
  const vis = [H(['Visit', 'Child key', 'Month', 'Sex', 'Age (months)', 'Norm age', 'Group', 'Weeks', 'Hearing age', 'Understanding %', 'Expression %', 'Language age', ...SUBS.flatMap(s => [`${s.id} %`, `${s.id} raw`, `${s.id} max`])])];
  for (const r of records.slice().sort((a, b) => String(a.month || a.date).localeCompare(String(b.month || b.date)))) {
    const sc = id => r.scores?.find(x => x.id === id) || {};
    vis.push([r.id, r.child, r.month, r.sex, r.age, r.normAge, groupOf(r.normAge ?? r.age) == null ? '' : groupLabel(groupOf(r.normAge ?? r.age)), r.weeks ?? '', r.hearing ?? '', r.f?.pct ?? '', r.t?.pct ?? '', r.all?.m ?? '',
      ...SUBS.flatMap(s => [sc(s.id).pct ?? '', sc(s.id).raw ?? '', sc(s.id).max ?? ''])]);
  }
  // Norms by group and subtest: raw score statistics (first visit per child per group)
  const norms = [[{ v: 'Raw scores by norm group (typical children, first visit per group)', s: S.title }], [{ v: 'n, mean, SD and percentiles of the raw score. Use a group once n reaches 30 for first estimates, 100 for norms.', s: S.note }], [],
    H(['Subtest', 'Age group', 'n', 'Mean', 'SD', 'P10', 'P25', 'P50', 'P75', 'P90', 'Mean % of expected items'])];
  for (const s of SUBS) for (let g = 0; g < GROUPS.length; g++) {
    const rows = first.filter(r => r.group === g).map(r => r.scores?.find(x => x.id === s.id)).filter(Boolean), raw = rows.map(x => x.raw), pc = rows.map(x => x.pct).filter(x => x != null);
    if (!raw.length) continue;
    norms.push([{ v: s.title + ` (${s.id})`, s: S.bold }, groupLabel(g), { v: raw.length, s: S.int }, { v: r2(mean(raw)), s: S.dec1 }, { v: r2(sd(raw)), s: S.dec1 }, pctile(raw, .1), pctile(raw, .25), pctile(raw, .5), pctile(raw, .75), pctile(raw, .9), pc.length ? r2(mean(pc)) : '']);
  }
  // Every answered item (long format), for item analysis
  const items = [H(['Visit', 'Child key', 'Group', 'Subtest', 'Item', 'Score'])];
  for (const r of first) for (const [id, a] of Object.entries(r.answers || {})) { if (id === 'story') continue; for (const [k, v] of Object.entries(a || {})) if (typeof v === 'number') items.push([r.id, r.child, groupLabel(r.group), id, k, v]); }
  return writeXlsx([
    { name: 'Progress', rows: prog, cols: [14, 10, 10, 10, 16], freeze: { y: 4 }, charts: [{ type: 'bar', title: 'Children per norm group', cats: `Progress!$A$5:$A$${4 + GROUPS.length}`, series: [{ name: 'Children', ref: `Progress!$B$5:$B$${4 + GROUPS.length}`, color: '3C9478' }], from: [6, 3], to: [16, 24] }] },
    { name: 'Visits', rows: vis, cols: [14, 14, 9, 7, 8, 8, 11, 7, 8, 10, 10, 10, ...SUBS.flatMap(() => [8, 8, 8])], freeze: { y: 1 } },
    { name: 'Norms', rows: norms, cols: [30, 11, 6, 8, 8, 7, 7, 7, 7, 7, 12], freeze: { y: 4 } },
    { name: 'Items', rows: items, cols: [14, 14, 11, 9, 9, 7], freeze: { y: 1 } }
  ]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const from = process.argv.indexOf('--from'), records = from > 0 ? JSON.parse(fs.readFileSync(process.argv[from + 1], 'utf8')) : await visits();
  const dir = path.join(root, 'research'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'battery-records.json'), JSON.stringify(records));
  fs.writeFileSync(path.join(dir, 'battery-research.xlsx'), build(records));
  const n = counts(records);
  console.log(`Built research/battery-research.xlsx from ${records.length} visits. Children per group: ${n.join(' ')} (lowest ${Math.min(...n)}).`);
}
