// The vocabulary test: items, pictures, the start/stop rule and the report's numbers.
const fs = require('fs'), path = require('path'), assert = require('assert'), root = path.resolve(__dirname, '..');
const V = require('../assets/vocab-data.js'), M = require('../assets/battery-model.js');
const all = V.parts.flatMap(p => p.items);
assert.strictEqual(V.parts.length, 10); assert.strictEqual(new Set(all.map(x => x.n)).size, all.length, 'item ids are unique');
for (const p of V.parts) { let last = 0;
  for (const x of p.items) {
    assert.ok(x.age >= p.from && x.age >= last && x.age <= 155, `${x.n}: ages rise`); last = x.age;
    if (p.mode === 'fresh' && !p.ready) continue;
    const pics = [x.pic, ...(x.others || [])].filter(Boolean); assert.strictEqual(new Set(pics).size, pics.length, `${x.n}: four different pictures`);
    for (const k of pics) assert.ok(fs.existsSync(`${root}/images/vocab/${k}.webp`), `${x.n}: picture ${k}`);
  } }
const clips = ['N0', 'N00', 'O0', 'O00', 'F0', ...V.parts.filter(p => !['name', 'odd'].includes(p.id)).flatMap(p => p.items.flatMap(x => p.mode === 'fresh' ? [x.n, x.n + 'u'] : [x.n]))];
for (const c of clips) assert.ok(fs.statSync(`${root}/sounds/vocab/${c}.m4a`).size > 1500, `sound ${c}`);
// The report's numbers, with the real page code and a small stand-in for the browser.
global.window = { VOCAB: V, BatteryModel: M }; global.localStorage = { getItem: () => null, setItem() {} };
require('../assets/vocab-report.js');
const two = p => ['odd', 'score', 'two'].includes(p.mode), run = (p, s, age) => M.runPart(p.items.map(x => ({ n: x.n, age: x.age, mode: two(p) ? 'repeat' : 'say' })), s.a, age, V.stop, V.base);
const state = (c, v, p) => { const s = v.parts[p.id]; return !s ? { started: false } : { started: true, done: p.mode === 'minute' ? true : run(p, s, c.age).done }; };
window.VocabApp = { ctx: () => ({ ageOf: c => c.age, run, state }) };
const play = (age, ok) => { const v = { id: 'v', date: '2026-12-30', plan: 'full', parts: {} };
  for (const p of V.parts) { if (p.mode === 'fresh' || p.from > age) continue; const s = v.parts[p.id] = { a: {}, k: {}, log: [] };
    if (p.mode === 'minute') { p.items.forEach(x => { s.a[x.n] = 9; }); continue; }
    for (let r, guard = 0; !(r = run(p, s, age)).done; guard++) { assert.ok(guard <= p.items.length); s.a[r.next] = ok(p, p.items.find(x => x.n === r.next)) ? (two(p) ? 2 : 1) : 0; } }
  return window.VocabReport.data({ age }, v); };
for (const age of [30, 47, 60, 72, 90, 120, 155]) {
  const good = play(age, () => true), none = play(age, () => false);
  assert.ok(good.parts.every(p => p.pct === 100), `${age}: all right is 100%`); assert.deepStrictEqual(good.goals, []); assert.deepStrictEqual(good.mean, ['good']);
  assert.ok(none.parts.every(p => p.pct === 0 && p.raw === 0), `${age}: nothing right is 0%`); assert.ok(none.mean.includes('allLow')); assert.ok(none.goals.length <= 6);
}
const typical = play(90, (p, x) => p.id === 'school' ? Number(x.n.slice(1)) % 3 === 0 : x.age <= (two(p) || p.mode === 'say' && !x.pic ? 72 : 90));
assert.ok(typical.area.say === 100 && typical.area.school < 60 && typical.mean.includes('schoolLow'));
assert.ok(typical.parts.find(p => p.id === 'point').pct === 100, 'items below the base count as right');
const S = window.VocabReport.sections({ age: 90 }, (() => { const v = { id: 'v', plan: 'full', parts: { name: { a: { N1: 1 }, k: {}, log: ['N1'] } } }; return v; })());
assert.deepStrictEqual(S, [], 'an unfinished part is not sent as a result');
console.log(`PASS vocabulary test: 10 parts, ${all.length} items`);
