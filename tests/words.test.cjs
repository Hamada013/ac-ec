// First words list (assets/words-data.js): level sizes in tens, unique ids, every picture and recording present.
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.resolve(__dirname, '..');
global.window = {};
require(path.join(root, 'assets/words-data.js'));
const { items, cats } = window.WORDS_DATA;
const l1 = items.filter(x => x.lv.includes('1')), l2 = items.filter(x => x.lv.includes('2'));
assert.strictEqual(l1.length, 90, 'Level I has 90 words');
assert.strictEqual(l2.length, 100, 'Level II has 100 words');
assert.strictEqual(new Set(items.map(x => x.id)).size, items.length, 'ids are unique');
for (const x of items) {
  assert.ok(cats[x.cat], `${x.id}: known group`);
  assert.ok(x.ar && x.en, `${x.id}: Arabic and English words`);
  assert.ok(fs.existsSync(path.join(root, `images/words/${x.id}.webp`)), `${x.id}: picture`);
  if (x.audio) assert.ok(fs.existsSync(path.join(root, `sounds/words/${x.id}.m4a`)), `${x.id}: recording`);
}
// Each block of 10 has at least 4 words, so the 4-picture sets never run short.
for (const list of [l1, l2]) for (let i = 0; i < list.length; i += 10) assert.ok(list.slice(i, i + 10).length >= 4);
console.log(`PASS first words: ${items.length} words (Level I ${l1.length}, Level II ${l2.length}), ${items.filter(x => x.audio).length} recordings`);
