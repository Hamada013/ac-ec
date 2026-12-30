/* The vocabulary test's report (2026-12-30), on the first-words report's look (assets/words.css).
   - A bar per finished part with the visit before under it, a dashed 80% line and, where the child picks one of four
     pictures, a mark at 25% (guessing). A line per area over visits. Then what it means, goals, missed words, sources.
   - The % is points out of the items expected up to the child's age on the day of the visit (at least 5 items). The item
     ages are provisional until our own children are tested, so the report gives no language age and no standard score.
     Raw points stand beside every %. An unfinished part is named and not scored.
   - School Arabic is its own area and never lowers the spoken ones. Vocabulary alone does not diagnose, and it says so.
   Globe button: English. Printer: A4 portrait PDF. Also sends the visit to the case file (window.CLOUD_FORM). */
(() => {
  'use strict';
  const LKEY = 'words-report-lang', X = window.VOCAB;
  let L = localStorage.getItem(LKEY) === 'en' ? 'en' : 'ar';
  // One colour per area (checked for colour blindness); grey is the visit before.
  const AREA = { say: '#2f8a5c', und: '#2f73a8', link: '#d1495b', school: '#7a3fb0' }, PREV = '#b9c4ce';
  const AREA_OF = { name: 'say', point: 'und', odd: 'link', opposite: 'link', define: 'link', same: 'link', twice: 'link', school: 'school' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = {
    ar: { title: 'تقرير اختبار المفردات', back: 'صفحة الطفل', age: 'العمر', y: 'سنة', m: 'شهر', date: 'التاريخ', lang: 'English', print: 'طباعة أو حفظ PDF', say: 'يسمّي', und: 'يفهم', link: 'يربط ويشرح', school: 'كلمات المدرسة', of: 'من', pts: 'نقطة', exp: 'المتوقع',
      parts: 'نتيجة كل جزء', prev: 'الزيارة السابقة', chance: 'حدّ التخمين 25%', line: 'عبر الزيارات', one: 'يظهر الخط بعد الزيارة الثانية', count: 'كلمات بدقيقة', fresh: 'كلمات جديدة', freshU: 'فهم الاسم الجديد', freshS: 'قال الاسم الجديد', mean: 'ماذا يعني؟', goals: 'الأهداف المقترحة', noGoals: 'لا أهداف مقترحة في الأجزاء المنتهية.', miss: 'كلمات لم يعرفها', left: 'أجزاء لم تكتمل، ولم تُحسب', none: 'لا يوجد جزء مكتمل بعد. أكمل جزءاً واحداً لتظهر النتيجة.', word: 'كلمة', by: 'اختصاصي الكلام واللغة أحمد\u00a0غانم',
      foot: 'النسبة هي النقاط من الكلمات المتوقعة لعمر الطفل يوم الزيارة، وقد تنزل إذا كبر ولم يتعلم كلمات كافية. الأعمار مؤقتة حتى تكتمل معاييرنا من أطفال العيادة ذوي النمو الطبيعي، لذلك لا يوجد عمر لغوي ولا درجة معيارية. نتيجة المفردات وحدها لا تُشخّص اضطراب اللغة.', src: 'اختبار من إعدادنا: الكلمات والصور والأسئلة والتقييم. المصادر: ' },
    en: { title: 'Vocabulary Test Report', back: 'Child page', age: 'Age', y: 'years', m: 'months', date: 'Date', lang: 'العربية', print: 'Print or save as PDF', say: 'Names', und: 'Understands', link: 'Links and explains', school: 'School Arabic', of: 'of', pts: 'points', exp: 'expected',
      parts: 'Result of each part', prev: 'Visit before', chance: 'Guessing level 25%', line: 'Over visits', one: 'The line appears after the second visit', count: 'Words in a minute', fresh: 'New words', freshU: 'Understood the new name', freshS: 'Said the new name', mean: 'What does it mean?', goals: 'Suggested goals', noGoals: 'No suggested goals in the finished parts.', miss: 'Words not known', left: 'Parts not finished, not scored', none: 'No finished part yet. Finish one part to see the result.', word: 'words', by: 'SLP. Ahmad\u00a0Ghanem',
      foot: 'The % is points out of the words expected for the child\u2019s age on the day of the visit; it can fall if the child grows older without learning enough words. The ages are provisional until our norms from typically developing children are complete, so there is no language age and no standard score. A vocabulary result alone does not diagnose a language disorder.', src: 'Our own test: words, pictures, questions and scoring. Sources: ' }
  };
  const SOURCES = 'Kanj (2018); Abd-Elmoneim et al. (2023); Tarabi-Juma\u2019a, Armon-Lotem & Saiegh-Haddad (2026); McGregor et al. (2013); Orellana et al. (2019); Gray et al. (1999).';
  // What the numbers say, and the goals: [Arabic, English].
  const MEAN = {
    sayLow: ['يفهم كلمات أكثر مما يسمّي: قد يصعب عليه إيجاد الكلمة أو قولها.', 'Understands more words than they name: finding or saying the word may be hard.'],
    linkLow: ['يعرف الكلمات، ويصعب عليه أن يربطها بغيرها أو يشرح معناها.', 'Knows the words, but linking them or explaining them is harder.'],
    schoolLow: ['يعرف الكلمة المحكية أكثر من كلمة المدرسة.', 'Knows the spoken word better than the school word.'],
    allLow: ['الكلمات التي يفهمها والتي يسمّيها أقل من نصف المتوقع لعمره: يحتاج إلى تقييم لغوي كامل.', 'Fewer than half of the words expected for their age, both understood and named: a full language assessment is needed.'],
    good: ['نتائجه 80% أو أكثر في كل الأجزاء المنتهية.', 'At 80% or more in every finished part.'],
    even: ['نتائج الأجزاء متقاربة، بلا فرق كبير بينها.', 'The parts are close to each other, with no large gap.'],
    few: ['تحتاج المقارنة إلى جزأين منتهيين على الأقل.', 'A comparison needs at least two finished parts.']
  };
  const GOAL = {
    name: ['يسمّي بنفسه', 'Names by themselves'], point: ['يشير إلى الصورة عندما يسمع', 'Points to the picture on hearing'], odd: ['يختار الصورة الغريبة ويقول السبب، مثل مجموعة', 'Picks the odd one out and says why, for the group'],
    opposite: ['يقول عكس الكلمة', 'Says the opposite of'], define: ['يشرح الكلمة بذكر مجموعتها ووصف لها', 'Explains the word by its group and a detail'], same: ['يقول كلمة أخرى بالمعنى نفسه', 'Says another word with the same meaning as'],
    school: ['يربط كلمة المدرسة بالكلمة المحكية', 'Links the school word to the spoken word'], twice: ['يذكر معنيين للكلمة', 'Gives two meanings of']
  };
  const t = () => T[L], li = () => L === 'en' ? 1 : 0, dmy = d => String(d || '').split('-').reverse().join('/'), pct = (a, b) => b ? Math.min(100, Math.round(100 * a / b)) : 0, pc = n => `\u200e${n}%\u200e`;
  const wordOf = (p, x) => p.id === 'name' ? x.ok.split(' / ')[0] : p.id === 'point' ? x.q.replace(/^(وين|مين عم|مين) /, '').replace('؟', '') : p.id === 'odd' ? x.why.split(' / ')[0] : p.id === 'school' ? `${x.w} = ${x.say}` : x.w;

  // ---- The numbers of one visit ----
  function data(c, v) {
    const ctx = window.VocabApp.ctx(), age = ctx.ageOf(c, v.date), parts = [], left = []; let count = [], fresh = null;
    for (const p of X.parts) {
      const s = v.parts?.[p.id], st = ctx.state(c, v, p); if (!st.started) continue;
      const name = { ar: p.ar, en: p.en };
      if (!st.done) { left.push({ id: p.id, name }); continue; }
      if (p.mode === 'minute') { count = p.items.map(x => ({ w: x.w, n: s.a[x.n] })); continue; }
      if (p.mode === 'fresh') { fresh = { n: p.items.length, u: p.items.filter(x => s.a[x.n + 'u'] === 1).length, s: p.items.filter(x => s.a[x.n] === 1).length }; continue; }
      const r = ctx.run(p, s, age), each = r.max / p.items.length, expected = Math.max(5, age == null ? p.items.length : p.items.filter(x => x.age <= age).length) * each;
      parts.push({ id: p.id, name, area: AREA_OF[p.id], raw: r.raw, max: expected, pct: pct(r.raw, expected), chance: p.mode === 'pick', missed: p.items.filter(x => s.a[x.n] === 0).map(x => wordOf(p, x)) });
    }
    const area = {}; for (const k in AREA) { const g = parts.filter(p => p.area === k); if (g.length) area[k] = Math.round(g.reduce((a, p) => a + p.pct, 0) / g.length); }
    const spoken = [area.say, area.und].filter(n => n != null), know = spoken.length ? Math.max(...spoken) : null, mean = [];
    if (area.say != null && area.und != null && area.say < 50 && area.und < 50) mean.push('allLow');
    if (area.say != null && area.und != null && area.und - area.say >= 20) mean.push('sayLow');
    if (know != null && area.link != null && know - area.link >= 20) mean.push('linkLow');
    if (area.say != null && area.school != null && area.say - area.school >= 20) mean.push('schoolLow');
    if (!mean.length && parts.length) mean.push(parts.length < 2 ? 'few' : parts.every(p => p.pct >= 80) ? 'good' : 'even');
    const goals = parts.filter(p => p.pct < 80 && p.missed.length).sort((a, b) => a.pct - b.pct).slice(0, 6).map(p => [0, 1].map(k => k ? `${GOAL[p.id][1]}: \u2067${p.missed.slice(0, 3).join('، ')}\u2069.` : `${GOAL[p.id][0]}: ${p.missed.slice(0, 3).join('، ')}.`));
    return { age, parts, left, count, fresh, area, mean, goals, empty: !parts.length && !count.length && !fresh };
  }

  // ---- Charts (plain SVG, print sharply; Arabic runs right to left) ----
  // Narrower on a phone, so the writing stays readable.
  const wide = () => innerWidth < 600 ? 390 : 640;
  function bars(rows) {
    const W = wide(), rowH = 38, top = 20, lab = W < 600 ? 122 : 150, H = top + rows.length * rowH + 4, R = L === 'ar', sc = (W - lab - 60) / 100, at = p => R ? W - lab - p * sc : lab + p * sc;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(rows.map(r => `${r.name} ${r.pct}%`).join(', '))}">`;
    for (const p of [0, 50, 80, 100]) s += `<line x1="${at(p)}" x2="${at(p)}" y1="${top}" y2="${H - 2}" stroke="${p === 80 ? '#9aa7b4' : '#e6edf2'}" ${p === 80 ? 'stroke-dasharray="5 4"' : ''}/>${p ? `<text x="${at(p)}" y="13" font-size="11.5" fill="#5d6b78" text-anchor="middle" direction="ltr">${p}%</text>` : ''}`;
    const bar = (p, y, h, col) => { const n = Math.max(3, p * sc); return `<rect x="${R ? at(0) - n : at(0)}" y="${y}" width="${n}" height="${h}" rx="${h / 2.8}" fill="${col}"/>`; };
    rows.forEach((g, i) => { const y = top + 6 + i * rowH;
      s += `<text x="${R ? W - 4 : 4}" y="${y + 14}" font-size="15" fill="#22313d" text-anchor="start" direction="${R ? 'rtl' : 'ltr'}">${esc(g.name)}</text>` + bar(g.pct, y, 15, AREA[g.area]) + (g.prev == null ? '' : bar(g.prev, y + 18, 6, PREV));
      if (g.chance) s += `<line x1="${at(25)}" x2="${at(25)}" y1="${y - 3}" y2="${y + 18}" stroke="#22313d" stroke-width="2"/>`;
      s += `<text x="${at(Math.max(g.pct, g.chance ? 27 : 1)) + (R ? -7 : 7)}" y="${y + 12.5}" font-size="13" fill="#22313d" text-anchor="${R ? 'end' : 'start'}" direction="ltr">${g.pct}%</text>`; });
    return s + '</svg>';
  }
  function lines(points, keys) {
    const W = wide(), H = 230, side = 46, far = 34, top = 14, b = 32, R = L === 'ar', l = R ? far : side, r = R ? side : far, span = W - l - r - 60, at = i => { const d = i * span / (points.length - 1); return R ? W - r - 30 - d : l + 30 + d; }, y = p => H - b - p * (H - top - b) / 100;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t().line)}">`;
    for (const p of [0, 50, 80, 100]) s += `<line x1="${l}" x2="${W - r}" y1="${y(p)}" y2="${y(p)}" stroke="${p === 80 ? '#9aa7b4' : '#e6edf2'}" ${p === 80 ? 'stroke-dasharray="6 5"' : ''}/><text x="${R ? W - r + 8 : l - 8}" y="${y(p) + 4}" font-size="12" fill="#5d6b78" text-anchor="${R ? 'start' : 'end'}" direction="ltr">${p}%</text>`;
    const every = Math.ceil(points.length / 7);
    points.forEach((p, i) => { if ((points.length - 1 - i) % every === 0) s += `<text x="${at(i)}" y="${H - 10}" font-size="12" fill="#5d6b78" text-anchor="middle" direction="ltr">${dmy(p.date)}</text>`; });
    for (const k of keys) { const pts = points.map((p, i) => p[k] == null ? null : [at(i), y(p[k])]).filter(Boolean);
      s += `<polyline fill="none" stroke="${AREA[k]}" stroke-width="2.5" points="${pts.map(p => p.join(',')).join(' ')}"/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${AREA[k]}" stroke="#fff" stroke-width="2"/>`).join(''); }
    return s + '</svg>';
  }

  const ICON = { back: '<path d="M9 6l6 6-6 6"/>', backEn: '<path d="M15 6l-6 6 6 6"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z"/>', print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>' };
  const icon = k => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  function render(root, c, v, ctx) {
    const x = t(), D = data(c, v), dir = L === 'ar' ? 'rtl' : 'ltr';
    const all = (c.vocab || []).filter(z => z.date <= v.date).sort((a, b) => a.date.localeCompare(b.date)).map(z => ({ date: z.date, id: z.id, d: data(c, z) })).filter(o => !o.d.empty), old = all.filter(o => o.id !== v.id).reverse();
    const before = f => old.map(o => f(o.d)).find(n => n != null);
    const legend = items => `<p class="chart-legend">${items.map(([col, lab]) => `<span style="--c:${col}">${esc(lab)}</span>`).join('')}</p>`;
    const rows = D.parts.map(p => ({ name: p.name[L], area: p.area, pct: p.pct, chance: p.chance, prev: before(d => d.parts.find(q => q.id === p.id)?.pct) })), areas = Object.keys(AREA).filter(k => D.area[k] != null);
    const pts = all.map(o => ({ date: o.date, ...o.d.area })), keys = Object.keys(AREA).filter(k => pts.some(p => p[k] != null)), last = k => pts.map(p => p[k]).filter(n => n != null).pop();
    const tile = (lab, a, small, col) => `<div class="rc rt" style="--c:${col || 'var(--line)'}"><span>${esc(lab)}</span><b class="num">${a}</b><small>${small}</small></div>`;
    const areaTile = k => { const g = D.parts.filter(p => p.area === k); return tile(x[k], pc(D.area[k]), g.length === 1 ? `${g[0].raw} ${x.pts} · ${x.exp} ${g[0].max}` : g.map(p => p.name[L]).join(L === 'ar' ? '، ' : ', '), AREA[k]); };
    const counts = D.count.map((w, i) => { const p = before(d => d.count[i]?.n); return tile(`${x.count}: ${L === 'ar' ? w.w : ['animals', 'foods'][i]}`, w.n, p == null ? x.word : `${x.prev}: ${p}`); }).join('');
    const fresh = D.fresh ? tile(x.freshU, D.fresh.u, `${x.of} ${D.fresh.n}`) + tile(x.freshS, D.fresh.s, `${x.of} ${D.fresh.n}`) : '';
    const age = D.age == null ? '—' : `<bdi>${Math.floor(D.age / 12)}</bdi> ${x.y}${D.age % 12 ? ` ${L === 'ar' ? 'و' : ''}${D.age % 12} ${x.m}` : ''}`;
    const missed = D.parts.filter(p => p.missed.length);
    root.innerHTML = `<header class="bar rhead" dir="${dir}"><button type="button" class="ib no-print" id="rBack" aria-label="${x.back}" title="${x.back}">${icon(L === 'en' ? 'backEn' : 'back')}</button>
      <div class="grow"><h1>${x.title}</h1><small class="who"><span><bdi>${esc(c.name)}</bdi> · ${x.age} ${age} · ${x.date} <bdi dir="ltr">${dmy(v.date)}</bdi></span></small></div>
      <button type="button" class="ib no-print" id="rLang" aria-label="${x.lang}" title="${x.lang}">${icon('globe')}</button><button type="button" class="ib no-print" id="rPrint" aria-label="${x.print}" title="${x.print}">${icon('print')}</button></header>
      <main class="rbody wrep" dir="${dir}">${D.left.length ? `<p class="wpart wide">${x.left}: ${D.left.map(p => esc(p.name[L])).join(L === 'ar' ? '، ' : ', ')}</p>` : ''}${D.empty ? `<p class="rempty wide">${x.none}</p>` : `
        <section class="rtiles">${areas.map(areaTile).join('')}${counts}${fresh}</section>
        ${rows.length ? `<section class="rc wide"><h2>${x.parts}</h2>${bars(rows)}${legend([...areas.map(k => [AREA[k], x[k]]), ...(rows.some(r => r.prev != null) ? [[PREV, x.prev]] : []), ...(rows.some(r => r.chance) ? [['#22313d', x.chance]] : [])])}</section>
        <section class="rc wide"><h2>${x.line}</h2>${pts.length > 1 ? lines(pts, keys) + legend(keys.map(k => [AREA[k], `${x[k]} ${pc(last(k))}`])) + `<table class="sr"><tr><th>${x.date}</th>${keys.map(k => `<th>${x[k]}</th>`).join('')}</tr>${pts.map(p => `<tr><td>${dmy(p.date)}</td>${keys.map(k => `<td>${p[k] ?? ''}</td>`).join('')}</tr>`).join('')}</table>` : `<p class="rempty">${x.one}</p>`}</section>
        <section class="rc wide"><h2>${x.mean}</h2><ul class="vmean">${D.mean.map(k => `<li>${esc(MEAN[k][li()])}</li>`).join('')}</ul></section>
        <section class="rc wide"><h2>${x.goals}</h2>${D.goals.length ? `<ul class="wgoals">${D.goals.map(g => `<li>${esc(g[li()])}</li>`).join('')}</ul>` : `<p class="rempty">${x.noGoals}</p>`}</section>
        ${missed.length ? `<section class="rc wide"><h2>${x.miss}</h2><div class="vmiss">${missed.map(p => `<p><b>${esc(p.name[L])}:</b> <bdi>${esc(p.missed.join('، '))}</bdi></p>`).join('')}</div></section>` : ''}` : ''}`}
        <p class="rnote wide"><b>${x.by}</b><br>${x.foot}<br>${x.src}<bdi dir="ltr">${SOURCES}</bdi></p></main><div></div>`;
    root.querySelector('#rBack').onclick = ctx.back;
    root.querySelector('#rLang').onclick = () => { L = L === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(LKEY, L); } catch { /* private */ } render(root, c, v, ctx); };
    root.querySelector('#rPrint').onclick = () => print();
  }

  // ---- The case file and research (assets/words-cloud.js) ----
  function sections(c, v) {
    const D = data(c, v); if (D.empty) return [];
    return [
      { title: 'النتائج', items: D.parts.map(p => ({ label: p.name.ar, value: `${p.pct}% · ${p.raw} نقطة، المتوقع ${p.max}` })) },
      { title: 'كلمات بدقيقة', items: D.count.map(w => ({ label: w.w, value: `${w.n} كلمة` })) },
      { title: 'كلمات جديدة', items: D.fresh ? [{ label: 'فهم الاسم الجديد', value: `${D.fresh.u} من ${D.fresh.n}` }, { label: 'قال الاسم الجديد', value: `${D.fresh.s} من ${D.fresh.n}` }] : [] },
      { title: 'ماذا يعني؟', items: D.mean.map((k, i) => ({ label: String(i + 1), value: MEAN[k][0] })) },
      { title: 'الأهداف المقترحة', items: D.goals.map((g, i) => ({ label: String(i + 1), value: g[0] })) },
      { title: 'كلمات لم يعرفها', items: D.parts.filter(p => p.missed.length).map(p => ({ label: p.name.ar, value: p.missed.join('، ') })) },
      { title: 'معلومات الاختبار', items: [{ label: 'الطول', value: v.plan === 'short' ? 'القصير' : 'الكامل' }, ...(D.left.length ? [{ label: 'أجزاء لم تكتمل', value: D.left.map(p => p.name.ar).join('، ') }] : []), { label: 'المعايير', value: 'مؤقتة: لا يوجد عمر لغوي ولا درجة معيارية' }] }
    ].filter(s => s.items.length);
  }
  const record = (c, v, D) => ({ normAge: D.age, plan: v.plan, parts: JSON.parse(JSON.stringify(v.parts || {})), scores: Object.fromEntries(D.parts.map(p => [p.id, p.raw])), count: D.count.map(w => w.n), fresh: D.fresh });
  window.CLOUD_FORM = { form: 'vocabulary', title: 'اختبار المفردات', list: 'vocab', study: 'vocab', sections, record };
  window.WordsReport = window.VocabReport = { render, data, pct, sections };
})();
