// Plays the vocabulary test in a real browser (node tests/vocab-browser.cjs [chromium|webkit] [width] [height] [folder for pictures]).
const path = require('path'), http = require('http'), fs = require('fs'), assert = require('assert'), root = path.resolve(__dirname, '..');
const pw = require(path.resolve(root, '../speech-website/node_modules/playwright')), [, , kind = 'chromium', w = '1180', h = '820', out = ''] = process.argv;
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
  const base = `http://localhost:${srv.address().port}`, br = await pw[kind].launch(), errors = [];
  const page = await br.newPage({ viewport: { width: +w, height: +h }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  page.on('pageerror', e => errors.push(String(e))); page.on('response', r => { if (r.status() === 404) errors.push('404 ' + r.url()); });
  await page.route(/gstatic|googleapis/, r => r.abort());
  const shot = n => out && page.screenshot({ path: `${out}/${kind}-${w}-${n}.png` });
  const fits = async n => { const o = await page.evaluate(() => { const bad = [...document.querySelectorAll('#app button,#app .vword,#app .vtip,#app h1,#app .asking')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.top < -1); }).map(e => e.id || e.textContent.trim().slice(0, 25)); return bad.concat([...document.querySelectorAll('.four img,.one img')].filter(i => i.complete && i.getBoundingClientRect().height < 60).map(() => 'small picture')); }); if (o.length) errors.push(`${n}: does not fit: ${o.join(' | ')}`); };
  // Notes every clip the page speaks, by its name.
  await page.addInitScript(() => { window.PLAYED = []; const N = new Map(), F = fetch; window.fetch = async (...a) => { const r = await F(...a), b = r.blob.bind(r); r.blob = async () => { const x = await b(); N.set(x, String(a[0]).split('/').pop().replace('.m4a', '')); return x; }; return r; }; const C = URL.createObjectURL; URL.createObjectURL = x => { const u = C.call(URL, x); N.set(u, N.get(x)); return u; }; HTMLMediaElement.prototype.play = function () { const n = N.get(this.src); if (n) PLAYED.push(n); return Promise.resolve(); }; });
  await page.clock.install({ time: new Date('2026-09-02T10:00:00') });
  // Knows the words up to an age (in months), school words now and then: a child who learns between the visits.
  const knows = (n, top) => page.evaluate(([n, top]) => { const p = VOCAB.parts.find(q => q.items.some(x => x.n === n)), x = p.items.find(y => y.n === n), i = Number(n.slice(1)); return p.id === 'school' ? i % (top > 80 ? 2 : 3) === 0 : x.age <= top - ({ say: x.pic ? 0 : 12, odd: 6, score: 18, two: 12 }[p.mode] || 0) || i % 5 === 0; }, [n, top]);
  const play = async first => {
    await page.evaluate(() => document.fonts.ready); let last = '', guard = 0;
    while (guard++ < 700) {
      if (await page.locator('.wrep').count()) return;
      if (await page.evaluate(() => document.querySelector('#app').inert)) { await page.clock.runFor(1500); continue; }
      const st = await page.evaluate(() => { const g = s => !!document.querySelector(s); return { begin: g('#begin:not([hidden])'), next: g('#nextPart'), tog: g('[data-tog]'), teach: g('#next:not([hidden])'), pick: g('[data-pick]'), v: g('[data-v]'), n: document.querySelector('[data-n]')?.dataset.n, sub: document.querySelector('.bar small')?.textContent || document.querySelector('h1')?.textContent, h: document.querySelector('h1')?.textContent, held: g('.picked') }; });
      const good = st.n ? await knows(st.n, first ? 66 : 90) : guard % 4 > 0;
      if (first && st.n && await page.locator('#eye').count()) assert.strictEqual(await page.textContent('#tip'), '', 'the accepted answer is hidden from a child who reads');
      if (first && st.sub !== last && !st.next) { last = st.sub; await page.waitForTimeout(60); await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {})))); await fits(st.sub); await shot('part-' + st.sub.replace(/\s/g, '_')); }
      if (st.next) { await fits('rest'); await page.evaluate(() => document.querySelector('#nextPart').click()); await page.clock.runFor(3500); }
      else if (st.begin) { await page.click('#begin'); for (let i = 0; i < 9; i++) await page.evaluate(() => document.querySelector('[data-v="1"]').click()); await page.clock.runFor(61000); assert.strictEqual(await page.textContent('#left'), 'انتهى الوقت'); await page.evaluate(() => document.querySelector('#next').click()); }
      else if (st.tog) { if (good) await page.evaluate(() => document.querySelector('[data-tog="1"]').click()); await page.evaluate(() => document.querySelector('[data-tog="2"]').click()); await page.evaluate(() => document.querySelector('#next').click()); }
      else if (st.pick && !(st.held && st.v)) { await page.evaluate(good => { const it = VOCAB.parts.flatMap(p => p.items), pics = [...document.querySelectorAll('[data-pick]')], here = pics.map(b => b.dataset.pick).sort().join(), x = it.find(y => y.others && [y.pic, ...y.others].sort().join() === here); (!x ? pics[1] : pics.find(b => (b.dataset.pick === x.pic) === good)).click(); }, good); await page.clock.runFor(500); }
      else if (st.v) await page.evaluate(good => { const b = document.querySelectorAll('[data-v]'); (b.length === 3 ? b[good ? 2 : 0] : b[good ? 0 : 1]).click(); }, good);
      else if (st.teach) await page.evaluate(() => document.querySelector('#next').click());
      await page.clock.runFor(900); if (await page.locator('.fun-visit,.fun-stage').count()) await page.clock.runFor(4000);
    }
    throw Error('the test did not end');
  };
  await page.goto(base + '/words.html?demo'); await page.click('[data-kid]'); await page.click('#older'); await page.waitForSelector('.vparts');
  await page.goto(base + '/vocab.html?demo'); await fits('home'); await page.click('[data-kid="demoV"]'); await fits('start'); await shot('start');
  await page.click('#goOn'); await page.click('[data-v="0"]'); await page.click('#undo'); assert.ok(await page.isDisabled('#undo'), 'back one step clears the answer');
  assert.deepStrictEqual(await page.evaluate(() => PLAYED), [], 'naming is silent'); await page.click('#hear'); await page.waitForTimeout(200); assert.strictEqual((await page.evaluate(() => PLAYED)).join(), 'N0');
  await play(true); const spoke = await page.evaluate(() => PLAYED); for (const k of ['P', 'F1', 'F1u', 'F0', 'O0', 'O00', 'C', 'D', 'M1', 'M2', 'S', 'A', 'T']) assert.ok(spoke.some(n => /\d/.test(k) ? n === k : n[0] === k), `the voice asks ${k}`); await page.waitForTimeout(150); await shot('report-1');
  // Comes back another day: a second visit, then the report with the visit before.
  await page.reload(); await page.click('[data-kid="demoV"]'); assert.strictEqual(await page.locator('.vpart.done').count(), 10, 'saved after opening again'); await shot('start-done');
  await page.clock.setSystemTime(new Date('2026-12-30T10:00:00')); await page.reload(); await page.click('[data-kid="demoV"]'); assert.strictEqual(await page.locator('.vpart.done').count(), 0);
  await page.click('#goOn'); await play(false);
  const over = await page.evaluate(() => document.querySelector('.wrep').scrollWidth - document.querySelector('.wrep').clientWidth); if (over > 1) errors.push('report wider than the screen');
  assert.strictEqual(await page.locator('.wrep polyline').count(), 4, 'one line for each area'); assert.ok(await page.locator('.wrep .sr tr').count() === 3);
  if (out) { await page.setViewportSize({ width: +w, height: 2300 }); await page.addStyleTag({ content: '@media screen{#app{height:auto!important}.wrep{overflow:visible!important}}' }); await page.screenshot({ path: `${out}/${kind}-${w}-report-2.png`, fullPage: true }); if (kind === 'chromium') await page.pdf({ path: `${out}/report.pdf`, preferCSSPageSize: true, printBackground: true }); await page.click('#rLang'); await page.screenshot({ path: `${out}/${kind}-${w}-report-en.png`, fullPage: true }); }
  fs.writeFileSync((out || require('os').tmpdir()) + '/vocab-demo.json', await page.evaluate(() => JSON.stringify(VocabReport.sections(VocabApp.child(), VocabApp.child().vocab.slice(-1)[0]))));
  await br.close(); srv.close();
  if (errors.length) { console.error('FAIL', kind, w, [...new Set(errors)].join('\n')); process.exit(1); }
  console.log('PASS vocabulary test in', kind, `${w}x${h}`);
})().catch(e => { console.error('FAIL', kind, w, e.message); process.exit(1); });
