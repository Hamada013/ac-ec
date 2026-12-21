/* The battery report (step 5 of docs/BATTERY-PLAN.md, 2026-12-21): layout A from the approved preview.
   - Where the child stands: horizontal age bars from 0 (age, language age, understanding, expression, hearing age).
   - Understanding and expression tiles with the change since the last visit; the strongest and weakest subtest.
   - One bar per subtest (this visit and the last) with a short note on the weakest part.
   - Progress over visits: understanding and expression, dashed 80% line.
   Plain standard Arabic (test items stay Levantine); the globe button shows it in English; the printer saves an
   A4 landscape PDF in the chosen language. Before our norms exist, % is the share of the items expected for the
   child's age and the language age comes from the item ages (BatteryModel.summary). */
(() => {
  'use strict';
  const BM = window.BatteryModel;
  const NS = 'http://www.w3.org/2000/svg';
  const LKEY = 'acec-report-lang';
  // Report names in standard Arabic and English (the test screens keep the item wording).
  const N = {
    early: ['التواصل المبكر', 'Early communication', { U: ['الفهم', 'Understanding'], E: ['التعبير', 'Expression'] }],
    vocab: ['المفردات', 'Vocabulary', { A: ['فهم الكلمات', 'Understanding words'], B: ['تسمية الصور', 'Naming pictures'], C: ['فهم الأفعال', 'Understanding verbs'], B2: ['تسمية الأفعال', 'Naming verbs'], D: ['فهم الصفات', 'Understanding describing words'], D2: ['الأضداد', 'Opposites'], E: ['أسماء الفئات', 'Category names'] }],
    morph: ['الصرف', 'Morphology', { A: ['المفرد والمثنى والجمع', 'Singular, dual and plural'], B: ['المذكر والمؤنث', 'Masculine and feminine'], C: ['«ال» والملكية', 'The article and possession'], D: ['الأفعال', 'Verb forms'], E: ['المقارنة', 'Comparison'], F: ['الجذر والوزن', 'Root and pattern'] }],
    sent: ['التراكيب', 'Sentence structure', { A: ['كلمات المكان', 'Place words'], B: ['النفي', 'Negation'], C: ['الأسئلة', 'Questions'], D: ['ضمائر المفعول', 'Object pronouns'], E: ['ربط الجمل', 'Linking sentences'], F: ['الجمل الأطول', 'Longer sentences'] }],
    rep: ['إعادة الجمل', 'Sentence repetition', { 1: ['المستوى الأول', 'Level 1'], 2: ['المستوى الثاني', 'Level 2'], 3: ['المستوى الثالث', 'Level 3'] }],
    story: ['السرد', 'Narrative', {}],
    sound: ['الوعي الصوتي', 'Sound awareness', { A: ['دمج المقاطع', 'Blending syllables'], B: ['عدّ المقاطع', 'Counting syllables'], C: ['الصوت الأول', 'First sound'], D: ['القافية', 'Rhyme'], E: ['حذف مقطع', 'Deleting a syllable'], F: ['آخر صوت وأول صوت', 'Last and first sound'], G: ['دمج الأصوات', 'Blending sounds'], H: ['حذف صوت', 'Deleting a sound'], I: ['تقطيع الكلمة إلى أصوات', 'Splitting a word into sounds'] }],
    use: ['الاستخدام الاجتماعي للغة', 'Social language use', { A: ['قائمة الملاحظة', 'Observation checklist'], B: ['ماذا يقول في الموقف', 'What to say in a situation'], C: ['التلميح والمزاح والتعابير', 'Hints, jokes and idioms'] }]
  };
  const W = {
    ar: { title: 'تقرير بطارية اللغة', back: 'صفحة الزيارة', child: 'الطفل', age: 'العمر', visit: 'الزيارة', date: 'التاريخ', ageTitle: 'موقع الطفل بالنسبة لعمره', barsTitle: 'كل اختبار: هذه الزيارة والزيارة السابقة', barsOne: 'كل اختبار في هذه الزيارة', lineTitle: 'التقدم عبر الزيارات', now: 'هذه الزيارة', prev: 'السابقة', f: 'الفهم', t: 'التعبير', best: 'الأقوى', worst: 'يحتاج إلى عمل', years: 'العمر بالسنوات', ym: 'العمر (سنة:شهر)', same: 'مطابق للعمر', lang: 'English', print: 'طباعة أو حفظ PDF', chron: 'العمر الزمني', corr: 'العمر المصحح', langAge: 'العمر اللغوي', hear: 'العمر السمعي', below: 'أقل من', above: 'أكثر من', since: 'منذ تشغيل الجهاز بعمر', oneVisit: 'يظهر الخط بعد الزيارة الثانية', empty: 'لا توجد إجابات في هذه الزيارة بعد.', weakest: 'الأضعف', allGood: 'كل الأجزاء \u200e80%\u200e أو أكثر', allSubs: 'كل الاختبارات \u200e80%\u200e أو أكثر', subtest: 'الاختبار', value: 'القيمة', note: 'ملاحظة',
      story: (p, m, q, qm) => `أجزاء القصة ${p} من ${m}، الأسئلة ${q} من ${qm}`,
      foot: 'النسبة: من البنود المتوقعة لعمر الطفل. العمر اللغوي: العمر الذي يصل فيه أغلب الأطفال إلى الدرجة نفسها في الفهم والتعبير. العمر السمعي: المدة منذ تشغيل الزرعة أو السماعة. القيم تقديرية إلى أن تكتمل المعايير.',
      footCorr: ' العمر المصحح: للمولود قبل الأسبوع 37، حتى عمر سنتين.' },
    en: { title: 'Language Battery Report', back: 'Visit page', child: 'Child', age: 'Age', visit: 'Visit', date: 'Date', ageTitle: 'Where the child stands for age', barsTitle: 'Each subtest: this visit and the last', barsOne: 'Each subtest at this visit', lineTitle: 'Progress over visits', now: 'This visit', prev: 'Last visit', f: 'Understanding', t: 'Expression', best: 'Strongest', worst: 'Needs work', years: 'Age (years)', ym: 'Age (years;months)', same: 'Matches age', lang: 'العربية', print: 'Print or save as PDF', chron: 'Chronological age', corr: 'Corrected age', langAge: 'Language age', hear: 'Hearing age', below: 'below', above: 'above', since: 'since the device was switched on at', oneVisit: 'The line appears after the second visit', empty: 'No answers at this visit yet.', weakest: 'Weakest', allGood: 'All parts 80% or more', allSubs: 'Every subtest 80% or more', subtest: 'Subtest', value: 'Value', note: 'Note',
      story: (p, m, q, qm) => `Story parts ${p} of ${m}, questions ${q} of ${qm}`,
      foot: '%: of the items expected for the child\u2019s age. Language age: the age at which most children reach the same score in understanding and expression. Hearing age: time since the implant or hearing aid was switched on. Estimates until our norms are complete.',
      footCorr: ' Corrected age: for babies born before 37 weeks, until age 2.' }
  };
  let L = localStorage.getItem(LKEY) === 'en' ? 'en' : 'ar';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ICON = {
    back: '<path d="M9 6l6 6-6 6"/>', backEn: '<path d="M15 6l-6 6 6 6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z"/>',
    print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>'
  };
  const icon = k => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  const nm = id => N[id] ? N[id][L === 'en' ? 1 : 0] : id;
  const pn = (id, p) => { const x = N[id]?.[2]?.[p]; return x ? x[L === 'en' ? 1 : 0] : p; };
  const fa = m => `${Math.floor(m / 12)}${L === 'en' ? ';' : ':'}${m % 12}`;
  const mw = d => L === 'en' ? `${d} month${d === 1 ? '' : 's'}` : d === 1 ? 'شهر واحد' : d === 2 ? 'شهرين' : d <= 10 ? `${d} أشهر` : `${d} شهراً`;
  const gapText = d => Math.abs(d) <= 1 ? W[L].same : d > 0 ? (L === 'en' ? `${mw(d)} below` : `أقل بـ ${mw(d)}`) : (L === 'en' ? `${mw(-d)} above` : `أعلى بـ ${mw(-d)}`);
  const pc = v => L === 'ar' ? `\u200e${v}%\u200e` : `${v}%`; // keeps «67%» in Arabic text
  const tri = up => `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${up ? 'M6 2l5 8H1z' : 'M6 10L1 2h10z'}" fill="currentColor"/></svg>`;
  const delta = (a, b) => a == null || b == null ? '' : `<span class="delta">${tri(a >= b)}${a >= b ? '+' : ''}${a - b}</span>`;

  // ---- The numbers for one visit ----
  function build(c, cur, ctx) {
    const sumOf = v => BM.summary(v.answers || {}, id => ctx.ageAt(c, v, id));
    const all = (c.battery || []).filter(v => v.date <= cur.date).sort((a, b) => a.date.localeCompare(b.date))
      .map(v => ({ v, s: sumOf(v) })).filter(x => x.s.subs.length || x.v === cur);
    let k = all.findIndex(x => x.v === cur); if (k < 0) { all.push({ v: cur, s: sumOf(cur) }); k = all.length - 1; }
    const S = all[k].s, P = k > 0 ? all[k - 1].s : null;
    const age = ctx.months(c.dob, cur.date), corr = BM.correctedAge(age, c.weeks), useCorr = corr != null && corr !== age, ref = useCorr ? corr : age;
    const rows = [{ k: 'chron', v: age, c: 'var(--age)' }];
    if (useCorr) rows.push({ k: 'corr', v: corr, c: '#8a95a5' });
    const ae = (key, x, col) => { if (x?.ae) rows.push({ k: key, v: x.ae.m, ae: x.ae, c: col, gap: 1 }); };
    ae('langAge', S.all, 'var(--g)'); ae('f', S.f, 'var(--a)'); ae('t', S.t, 'var(--b)');
    if (c.switchOn && c.switchOn <= cur.date) { const h = ctx.months(c.switchOn, cur.date), from = ctx.months(c.dob, c.switchOn); if (h != null) rows.push({ k: 'hear', v: h, from, c: 'var(--v)' }); }
    const note = s => {
      if (s.id === 'story') { const st = s.stories || []; const q = st.reduce((a, x) => a + x.questions, 0), qm = st.reduce((a, x) => a + x.questionsMax, 0); return W[L].story(s.raw, s.max, q, qm); }
      if (s.parts.length < 2) return '';
      const low = s.parts.reduce((m, p) => p.pct < m.pct ? p : m);
      return low.pct >= 80 ? W[L].allGood : `${W[L].weakest}: ${pn(s.id, low.id)} ${pc(low.pct)}`;
    };
    const subs = S.subs.filter(s => s.pct != null).map(s => ({ id: s.id, name: nm(s.id), now: s.pct, prev: P?.subs.find(x => x.id === s.id)?.pct ?? null, note: note(s) }));
    const line = all.filter(x => x.s.subs.length).map(x => ({ d: fa(ctx.months(c.dob, x.v.date)), date: x.v.date, f: x.s.f?.pct ?? null, t: x.s.t?.pct ?? null }));
    return { age, ref, useCorr, rows, subs, S, P, line, no: k + 1, empty: !S.subs.length };
  }

  // ---- Drawing (the preview's code) ----
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const tx = (p, x, y, s, a) => { const e = el('text', Object.assign({ x, y }, a || {}), p); e.textContent = s; return e; };
  const tip = (e, s) => { const t = document.createElementNS(NS, 'title'); t.textContent = s; e.appendChild(t); };
  // One line, or two when it does not fit the column.
  function wrap(svg, x, y, max, str, a) {
    const t = tx(svg, x, y + 5, str, a); if (t.getComputedTextLength() <= max) return; t.remove();
    const w = str.split(' '); let k = w.length - 1;
    while (k > 1) { const probe = tx(svg, x, y, w.slice(0, k).join(' '), a), ok = probe.getComputedTextLength() <= max; probe.remove(); if (ok) break; k--; }
    if (k > 2 && w.length - k === 1) k--; // no single word alone on the second line
    tx(svg, x, y - 2, w.slice(0, k).join(' '), a); tx(svg, x, y + 13, w.slice(k).join(' '), a);
  }
  function size(svg) { const r = svg.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); svg.innerHTML = ''; return [r.width, r.height]; }
  // x from the reading-start edge: right in Arabic, left in English.
  const side = w => { const rtl = L === 'ar'; return { x: d => rtl ? w - d : d, rect: (d0, d1) => rtl ? [w - d1, d1 - d0] : [d0, d1 - d0], num: rtl ? 'end' : 'start' }; };

  function ages(svg, D) {
    const [w, h] = size(svg), Z = side(w), lab = Math.min(130, w * .24), txt = Math.min(230, w * .36), T = 22, B = 20, rows = D.rows, n = rows.length;
    const maxM = Math.max(D.age, ...rows.map(r => r.v), 1), step = maxM <= 36 ? 6 : 12, top = Math.ceil(maxM / step) * step;
    const p0 = lab + 10, pw = w - p0 - txt - 8, X = m => p0 + (m / top) * pw, lh = (h - T - B) / n, Y = i => T + lh * (i + .5), bh = Math.min(16, lh * .55);
    for (let m = 0; m <= top; m += step) {
      el('line', { x1: Z.x(X(m)), x2: Z.x(X(m)), y1: T, y2: h - B, stroke: '#eef1f5' }, svg);
      tx(svg, Z.x(X(m)), h - 4, step === 12 ? String(m / 12) : fa(m), { 'font-size': 11, fill: '#7a8594', 'text-anchor': 'middle', direction: 'ltr' });
    }
    tx(svg, Z.x(p0), T - 8, step === 12 ? W[L].years : W[L].ym, { 'font-size': 11, fill: '#7a8594', 'text-anchor': 'start' });
    rows.forEach((r, i) => {
      const y = Y(i), name = W[L][r.k];
      tx(svg, Z.x(0), y + 5, name, { 'font-size': 13.5, 'font-weight': 600, fill: '#1f2933', 'text-anchor': 'start' });
      if (r.gap && r.v < D.ref) { const [gx, gw] = Z.rect(X(r.v), X(D.ref)); el('rect', { x: gx, y: y - bh / 2 + bh * .3, width: gw, height: bh * .4, rx: 2, fill: '#dfe4ea' }, svg); }
      const [x0, ww] = Z.rect(p0, X(r.v)); tip(el('rect', { x: x0, y: y - bh / 2, width: Math.max(ww, 2), height: bh, rx: 4, fill: r.c }, svg), `${name}: ${fa(r.v)}`);
      let t = r.ae?.below ? `${W[L].below} ${fa(r.v)}` : r.ae?.above ? `${W[L].above} ${fa(r.v)}` : fa(r.v);
      if (r.gap && !r.ae?.above) t += ' · ' + gapText(D.ref - r.v);
      if (r.from != null) t += ` · ${W[L].since} ${fa(r.from)}`;
      wrap(svg, Z.x(w - txt), y, txt, t, { 'font-size': 12.5, fill: '#1f2933', 'text-anchor': 'start' });
    });
    const cx = Z.x(X(D.ref)); el('line', { x1: cx, x2: cx, y1: T - 2, y2: h - B, stroke: '#1f2933', 'stroke-width': 1.5 }, svg);
  }

  function bars(svg, D) {
    const [w, h] = size(svg), Z = side(w), S = D.subs, wide = w >= 560;
    const lab = Math.min(180, w * (wide ? .27 : .38)), note = wide ? Math.min(220, w * .31) : 0, p0 = lab + 8, pw = w - p0 - note - 48;
    const row = Math.min(64, (h - 16) / Math.max(S.length, 1)), bh = Math.min(16, row * .3), X = v => p0 + (v / 100) * pw;
    [0, 50, 100].forEach(v => { el('line', { x1: Z.x(X(v)), x2: Z.x(X(v)), y1: 0, y2: h - 14, stroke: '#eef1f5' }, svg); tx(svg, Z.x(X(v)), h - 2, v + '%', { 'font-size': 11, fill: '#7a8594', 'text-anchor': 'middle', direction: 'ltr' }); });
    el('line', { x1: Z.x(X(80)), x2: Z.x(X(80)), y1: 0, y2: h - 14, stroke: '#1f2933', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    S.forEach((s, i) => {
      const y = i * row + row / 2;
      wrap(svg, Z.x(0), y, lab, s.name, { 'font-size': 13.5, 'font-weight': 600, fill: '#1f2933', 'text-anchor': 'start' });
      let [x, ww] = Z.rect(p0, X(s.now)); tip(el('rect', { x, y: y - bh - 1, width: Math.max(ww, 2), height: bh, rx: 4, fill: 'var(--g)' }, svg), `${s.name}: ${s.now}%`);
      if (s.prev != null) { [x, ww] = Z.rect(p0, X(s.prev)); tip(el('rect', { x, y: y + 2, width: Math.max(ww, 2), height: bh * .6, rx: 3, fill: 'var(--prev)' }, svg), `${W[L].prev}: ${s.prev}%`); }
      tx(svg, Z.x(X(s.now) + 6), y - 3, s.now + '%', { 'font-size': 13, 'font-weight': 700, fill: '#1f2933', 'text-anchor': Z.num, direction: 'ltr', class: 'halo' });
      if (note && s.note) wrap(svg, Z.x(w - note), y, note, s.note, { 'font-size': 12.5, fill: '#5b6675', 'text-anchor': 'start' });
    });
  }

  // Time runs left to right in both languages, like the forms dashboard.
  function line(svg, D) {
    const [w, h] = size(svg), V = D.line, n = V.length, Lp = 40, R = 54, T = 22, B = 24;
    const X = i => n < 2 ? (Lp + w - R) / 2 : Lp + i * (w - R - Lp) / (n - 1), Y = v => T + (1 - v / 100) * (h - T - B);
    [0, 50, 100].forEach(v => { el('line', { x1: Lp, x2: w - R, y1: Y(v), y2: Y(v), stroke: '#eef1f5' }, svg); tx(svg, Lp - 6, Y(v) + 4, v + '%', { 'font-size': 11, fill: '#7a8594', 'text-anchor': 'end', direction: 'ltr' }); });
    el('line', { x1: Lp, x2: w - R, y1: Y(80), y2: Y(80), stroke: '#1f2933', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    V.forEach((v, i) => tx(svg, X(i), h - 4, v.d, { 'font-size': 12, fill: '#5b6675', 'text-anchor': 'middle', direction: 'ltr' }));
    const ends = {};
    ['f', 't'].forEach(k => { for (let i = n - 1; i >= 0; i--) if (V[i][k] != null) { ends[k] = Y(V[i][k]); break; } });
    if (ends.f != null && ends.t != null && Math.abs(ends.f - ends.t) < 16) { const m = (ends.f + ends.t) / 2, up = ends.f <= ends.t ? 'f' : 't'; ends[up] = m - 9; ends[up === 'f' ? 't' : 'f'] = m + 9; }
    [['f', 'var(--a)'], ['t', 'var(--b)']].forEach(([k, c], j) => {
      const pts = V.map((v, i) => v[k] == null ? null : [X(i) + (n < 2 ? (j ? 7 : -7) : 0), Y(v[k]), i]).filter(Boolean); if (!pts.length) return;
      if (pts.length > 1) el('polyline', { points: pts.map(p => p[0] + ',' + p[1]).join(' '), fill: 'none', stroke: c, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, svg);
      pts.forEach(p => tip(el('circle', { cx: p[0], cy: p[1], r: 5, fill: c, stroke: '#fff', 'stroke-width': 2 }, svg), `${W[L][k]} ${V[p[2]].d} (${V[p[2]].date}): ${V[p[2]][k]}%`));
      const e = pts[pts.length - 1]; tx(svg, e[0] + 12, ends[k] + 4, V[e[2]][k] + '%', { 'font-size': 13, 'font-weight': 700, fill: '#1f2933', 'text-anchor': 'start', direction: 'ltr', class: 'halo' });
    });
    if (n < 2) tx(svg, (Lp + w - R) / 2, Y(25), W[L].oneVisit, { 'font-size': 12.5, fill: '#5b6675', 'text-anchor': 'middle' });
  }

  // ---- The screen ----
  let last = null;
  function render(root, c, cur, ctx) {
    last = { root, c, cur, ctx };
    const w = W[L], D = build(c, cur, ctx), rtl = L === 'ar';
    document.documentElement.lang = L; document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    const who = `<span>${w.child}: <b dir="auto">${esc(c.name)}</b></span><span>${w.age}: <b dir="ltr">${fa(D.age)}</b></span><span>${w.visit}: <b>${D.no}</b></span><span>${w.date}: <b dir="ltr">${esc(cur.date)}</b></span>`;
    const head = `<header class="bar rhead"><button type="button" class="ib no-print" id="rBack" aria-label="${w.back}" title="${w.back}">${icon(rtl ? 'back' : 'backEn')}</button>
      <img src="icons/logo.webp" alt=""><div class="grow"><h1>${w.title}</h1><small class="who">${who}</small></div>
      <button type="button" class="ib no-print" id="rLang" aria-label="${w.lang}" title="${w.lang}">${icon('globe')}</button>
      <button type="button" class="ib no-print" id="rPrint" aria-label="${w.print}" title="${w.print}">${icon('print')}</button></header>`;
    if (D.empty) {
      root.innerHTML = `${head}<main class="rp"><p class="rempty">${w.empty}</p></main><div></div>`;
    } else {
      const S = D.S, P = D.P, by = (a, b) => b.now - a.now, sorted = D.subs.slice().sort(by);
      const tile = k => `<div class="rc rt"><div><div class="lab">${w[k]}</div><div class="num" dir="ltr">${S[k]?.pct ?? '—'}${S[k] ? '%' : ''}</div></div>${delta(S[k]?.pct, P?.[k]?.pct)}</div>`;
      const one = (k, s) => `<div>${k ? `<span class="lab">${w[k]}: </span>` : ''}<b>${esc(s.name)}</b> <span dir="ltr">${s.now}%</span></div>`, low = sorted.at(-1);
      const extremes = !sorted.length ? '' : sorted.length === 1 ? one('', sorted[0])
        : one('best', sorted[0]) + (low.now < 80 ? one('worst', low) : `<div class="lab">${w.allSubs}</div>`);
      root.innerHTML = `${head}<main class="rp">
        <div class="rtop"><section class="rc"><h2>${w.ageTitle}</h2><div class="plot"><svg id="rAges" role="img" aria-label="${w.ageTitle}"></svg></div></section>
          <div class="rtiles">${tile('f')}${tile('t')}<div class="rc rt wide">${extremes}</div></div></div>
        <div class="rbody"><section class="rc"><h2>${P ? w.barsTitle : w.barsOne}</h2>
            <div class="legend"><span><i class="sw" style="background:var(--g)"></i>${w.now}</span>${P ? `<span><i class="sw" style="background:var(--prev)"></i>${w.prev}</span>` : ''}<span><i class="dash"></i>80%</span></div>
            <div class="plot"><svg id="rBars" role="img" aria-label="${P ? w.barsTitle : w.barsOne}"></svg></div></section>
          <section class="rc"><h2>${w.lineTitle}</h2>
            <div class="legend"><span><i class="sw dot" style="background:var(--a)"></i>${w.f}</span><span><i class="sw dot" style="background:var(--b)"></i>${w.t}</span><span><i class="dash"></i>80%</span></div>
            <div class="plot"><svg id="rLine" role="img" aria-label="${w.lineTitle}"></svg></div></section></div>
        <table class="sr"><caption>${w.title}</caption>
          <tr><th>${w.ageTitle}</th><th>${w.value}</th></tr>${D.rows.map(r => `<tr><th>${w[r.k]}</th><td>${r.ae?.below ? w.below + ' ' : r.ae?.above ? w.above + ' ' : ''}${fa(r.v)}</td></tr>`).join('')}
          <tr><th>${w.subtest}</th><th>${w.now}</th><th>${w.prev}</th><th>${w.note}</th></tr>${D.subs.map(s => `<tr><th>${esc(s.name)}</th><td>${s.now}%</td><td>${s.prev ?? '—'}${s.prev != null ? '%' : ''}</td><td>${esc(s.note)}</td></tr>`).join('')}
          <tr><th>${w.lineTitle}</th><th>${w.f}</th><th>${w.t}</th></tr>${D.line.map(v => `<tr><th>${v.d} (${v.date})</th><td>${v.f ?? '—'}</td><td>${v.t ?? '—'}</td></tr>`).join('')}</table>
      </main><footer class="rnote">${w.foot}${D.useCorr ? w.footCorr : ''}</footer>`;
      ages(root.querySelector('#rAges'), D); bars(root.querySelector('#rBars'), D); line(root.querySelector('#rLine'), D);
    }
    root.querySelector('#rBack').onclick = () => { last = null; document.documentElement.lang = 'ar'; document.documentElement.dir = 'rtl'; ctx.back(); };
    root.querySelector('#rLang').onclick = () => { L = L === 'ar' ? 'en' : 'ar'; localStorage.setItem(LKEY, L); render(root, c, cur, ctx); root.querySelector('#rLang').focus(); };
    root.querySelector('#rPrint').onclick = () => window.print();
  }
  const redraw = () => { if (last && last.root.isConnected && last.root.querySelector('.rp')) render(last.root, last.c, last.cur, last.ctx); };
  // The PDF: an A4 landscape page in the chosen language; the charts are drawn again at the page size.
  const forPrint = on => { document.documentElement.classList.toggle('printing', on); redraw(); };
  addEventListener('beforeprint', () => forPrint(true));
  addEventListener('afterprint', () => forPrint(false));
  addEventListener('resize', () => { if (!document.documentElement.classList.contains('printing')) redraw(); });
  // The same numbers in Arabic, for the clinic's case file (assets/battery-cloud.js).
  const data = (c, cur, ctx) => { const keep = L; L = 'ar'; try { return { ...build(c, cur, ctx), fa, gapText, label: k => W.ar[k] }; } finally { L = keep; } };
  window.BatteryReport = { render, forPrint, data, lang: v => { if (v) { L = v; redraw(); } return L; } };
})();
