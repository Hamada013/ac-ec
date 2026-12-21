// Norm groups and counting for the battery research (scripts/research-cloud.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { GROUPS, groupOf, groupLabel, counts, firstPerGroup } from '../scripts/research-cloud.mjs';
import { build } from '../scripts/battery-workbook.mjs';

test('19 norm groups: every 6 months to 5:11, then every year to 12:11', () => {
  assert.equal(GROUPS.length, 19);
  assert.equal(groupOf(0), 0); assert.equal(groupOf(5), 0); assert.equal(groupOf(6), 1); assert.equal(groupOf(71), 11);
  assert.equal(groupOf(72), 12); assert.equal(groupOf(83), 12); assert.equal(groupOf(84), 13); assert.equal(groupOf(155), 18); assert.equal(groupOf(156), null);
  assert.equal(groupLabel(12), '6:0–6:11');
});
test('a child counts once per group, typical children only, corrected age first', () => {
  const v = (child, age, month, typical = true, normAge) => ({ child, age, normAge, month, typical });
  const list = [v('a', 40, '2026-01'), v('a', 41, '2026-02'), v('a', 50, '2026-10'), v('b', 40, '2026-01', false), v('c', 20, '2026-01', true, 17)];
  const n = counts(list);
  assert.equal(n[groupOf(40)], 1); assert.equal(n[groupOf(50)], 1); assert.equal(n[groupOf(17)], 1); assert.equal(n.reduce((x, y) => x + y, 0), 3);
  assert.equal(firstPerGroup(list).find(x => x.child === 'a' && x.group === groupOf(40)).month, '2026-01');
});
test('the workbook builds from records', () => {
  const rec = { id: 'v1', child: 'k1', sex: 'female', age: 64, normAge: 64, month: '2026-12', typical: true, answers: { vocab: { A1: 1, A2: 0 } }, scores: [{ id: 'vocab', pct: 50, raw: 1, max: 2 }], f: { pct: 50 }, t: null, all: { m: 50 } };
  const buf = build([rec]); assert.ok(buf.length > 1000); assert.equal(buf.slice(0, 2).toString(), 'PK');
});
