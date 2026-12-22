/* The first-words report (2026-12-22): short and visual, on one screen.
   - Tiles: words understood and said (parents' list), named and understood after showing (child test).
   - Where the child's age sits on the 8–30 month range; the typical range appears when our norms are complete.
   - One bar pair per word group, a line over visits (dashed 80%), suggested goals, and the sources.
   - Referral marker (ASHA Late Language Emergence; Rescorla 1989): at 24 months or more, fewer than 50 of the 100
     words said or no two-word combinations. The published marker counts all the child's words, so the report asks to
     check the total vocabulary rather than diagnosing from our list.
   Plain standard Arabic; the globe button shows it in English; the printer saves an A4 landscape PDF. */
(() => {
  'use strict';
  const LKEY = 'words-report-lang';
  let L = localStorage.getItem(LKEY) === 'en' ? 'en' : 'ar';
  const C = { u: '#3f7ea6', s: '#3c9478', age: '#8796a3' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = {
    ar: { mo: 'شهراً', title: 'تقرير الكلمات الأولى', back: 'صفحة الطفل', age: 'العمر', date: 'التاريخ', level: 'المستوى', l1: 'المستوى الأول', l2: 'المستوى الثاني', list: 'القائمة', ar: 'العربية', en: 'الإنجليزية',
      und: 'يفهم', says: 'يقول', named: 'سمّى في الاختبار', comp: 'فهم بعد العرض', of: 'من', words: 'كلمة', combine: 'يجمع كلمتين', cmb: { not: 'لم يبدأ بعد', some: 'أحياناً', often: 'كثيراً' },
      where: 'عمر الطفل على مدى القائمة (8–30 شهراً)', months: 'العمر بالأشهر', norms: 'يظهر مجال الأطفال الطبيعيين هنا عند اكتمال معاييرنا.', out: 'عمر الطفل خارج مدى القائمة: النتائج للمتابعة فقط.',
      groups: 'حسب مجموعة الكلمات', line: 'عبر الزيارات', oneVisit: 'يظهر الخط بعد الزيارة الثانية', goals: 'الأهداف المقترحة', noGoals: 'لا أهداف مقترحة بعد.',
      flag: 'مؤشر للمتابعة', none: 'لا توجد إجابات في هذه الزيارة بعد.', lang: 'English', print: 'طباعة أو حفظ PDF', parent: 'قائمة الأهل', test: 'اختبار الطفل',
      fewer: n => `قال ${n} كلمة من القائمة. المؤشر المنشور أقل من 50 كلمة في المجموع عند 24 شهراً: راجع مجموع كلماته.`, noComb: 'لا يجمع كلمتين بعد، وعمره 24 شهراً أو أكثر.',
      goalSay: w => `يقول كلمة «${w}» بنفسه في اللعب والروتين اليومي.`, goalUnd: w => `يفهم كلمة «${w}»: يشير إلى صورتها من بين 4 صور.`, goalComb: 'يجمع كلمتين معاً (مثل «كمان مي») في اللعب.',
      foot: 'قائمة من إعدادنا (ليست MacArthur-Bates CDI). الفهم في اختبار الطفل يُقاس بعد عرض الكلمات (تقييم ديناميكي)، وتُحسب الكلمة إذا أصاب الطفل مرتين. المعايير تُجمع من أطفال العيادة ذوي النمو الطبيعي.',
      src: 'المصادر: Fenson et al. (1994); Tardif et al. (2008); Braginsky et al. (2019); Frank et al. (2021); Abdelwahab et al. (2021, 2025); ASHA Practice Portal: Late Language Emergence; Rescorla (1989).' },
    en: { mo: 'months', title: 'First Words Report', back: 'Child page', age: 'Age', date: 'Date', level: 'Level', l1: 'Level I', l2: 'Level II', list: 'List', ar: 'Arabic', en: 'English',
      und: 'Understands', says: 'Says', named: 'Named in the test', comp: 'Understood after showing', of: 'of', words: 'words', combine: 'Combines two words', cmb: { not: 'Not yet', some: 'Sometimes', often: 'Often' },
      where: 'The child\u2019s age on the list\u2019s range (8–30 months)', months: 'Age in months', norms: 'The typical range appears here when our norms are complete.', out: 'The child\u2019s age is outside the list\u2019s range: results are for follow-up only.',
      groups: 'By word group', line: 'Over visits', oneVisit: 'The line appears after the second visit', goals: 'Suggested goals', noGoals: 'No suggested goals yet.',
      flag: 'To follow up', none: 'No answers at this visit yet.', lang: 'العربية', print: 'Print or save as PDF', parent: 'Parents\u2019 list', test: 'Child test',
      fewer: n => `Says ${n} words of the list. The published marker is fewer than 50 words in total at 24 months: check the total vocabulary.`, noComb: 'Does not combine two words yet, at 24 months or more.',
      goalSay: w => `Says “${w}” by themselves in play and daily routines.`, goalUnd: w => `Understands “${w}”: points to its picture among 4.`, goalComb: 'Combines two words (such as “more water”) in play.',
      foot: 'Our own word list (not the MacArthur-Bates CDI). Understanding in the child test is measured after the words are shown (dynamic assessment) and counts when the child is right twice. Norms are being collected from typically developing children.',
      src: 'Sources: Fenson et al. (1994); Tardif et al. (2008); Braginsky et al. (2019); Frank et al. (2021); Abdelwahab et al. (2021, 2025); ASHA Practice Portal: Late Language Emergence; Rescorla (1989).' }
  };
  const w = () => T[L];
  const pc = n => L === 'ar' ? `\u200e${n}%\u200e` : `${n}%`;
  const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
  const dmy = d => String(d || '').split('-').reverse().join('/');
  const ICON = { back: '<path d="M9 6l6 6-6 6"/>', backEn: '<path d="M15 6l-6 6 6 6"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z"/>', print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>' };
  const icon = k => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

  // ---- The numbers of one visit (used by the report and by assets/words-cloud.js) ----
  function data(c, v, ctx) {
    const D = window.WORDS_DATA, list = ctx.listOf(v), marks = v.parent?.marks || {}, t = (v.tests || {})[v.level] || null;
    const word = x => v.lang === 'en' ? x.en : x.ar, catName = k => D.cats[k][L === 'en' ? 1 : 0], catAr = k => D.cats[k][0];
    const und = list.filter(x => marks[x.id] >= (v.level === 1 ? 1 : 3)), says = list.filter(x => marks[x.id] === 2);
    const parent = Object.keys(marks).some(id => list.some(x => x.id === id)) || !!v.parent?.combine;
    const tested = t ? list.filter(x => t.name?.[x.id] != null) : [], named = tested.filter(x => t.name[x.id] === 1);
    const twice = t ? list.filter(x => (t.comp?.[x.id] || []).length >= 2) : [], compOk = twice.filter(x => t.comp[x.id][0] === 1 && t.comp[x.id][1] === 1);
    const test = tested.length > 0;
    const groups = Object.keys(D.cats).map(k => { const g = list.filter(x => x.cat === k); if (!g.length) return null;
      return { k, name: catName(k), ar: catAr(k), n: g.length, und: g.filter(x => und.includes(x)).length, says: g.filter(x => says.includes(x)).length,
        tN: g.filter(x => tested.includes(x)).length, named: g.filter(x => named.includes(x)).length, cN: g.filter(x => twice.includes(x)).length, comp: g.filter(x => compOk.includes(x)).length }; }).filter(Boolean);
    const age = ctx.ageOf(c, v.date);
    const flags = [];
    if (v.level === 2 && age != null && age >= 24) {
      if (parent && says.length < 50) flags.push(w().fewer(says.length));
      if (v.parent?.combine === 'not') flags.push(w().noComb);
    }
    // Goals: words understood but not said first (closest to saying), then words not yet understood; at most 6.
    const goals = [];
    const near = parent ? list.filter(x => v.level === 1 ? marks[x.id] === 1 : false) : test ? list.filter(x => compOk.includes(x) && t.name[x.id] === 0) : [];
    near.slice(0, 4).forEach(x => goals.push(w().goalSay(word(x))));
    const notYet = parent && v.level === 1 ? list.filter(x => !marks[x.id]) : test ? list.filter(x => twice.includes(x) && !compOk.includes(x)) : parent ? list.filter(x => !marks[x.id]) : [];
    notYet.slice(0, 6 - goals.length).forEach(x => goals.push(v.level === 2 && parent ? w().goalSay(word(x)) : w().goalUnd(word(x))));
    if (v.level === 2 && v.parent?.combine && v.parent.combine !== 'often') goals.push(w().goalComb);
    return { list, n: list.length, und, says, parent, test, tested, named, twice, compOk, groups, age, flags, goals: goals.slice(0, 6), combine: v.parent?.combine || null, empty: !parent && !test };
  }

  // ---- Charts (plain SVG, print sharply) ----
  function ageBar(age) {
    const W = 640, H = 86, l = 20, r = 20, x = m => W - r - (Math.min(30, Math.max(8, m)) - 8) * (W - l - r) / 22;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${w().age}: ${age}`)}"><rect x="${l}" y="28" width="${W - l - r}" height="24" rx="8" fill="#eef2f6"/>`;
    for (const m of [8, 12, 16, 20, 24, 30]) s += `<line x1="${x(m)}" x2="${x(m)}" y1="28" y2="56" stroke="#d5dde5"/><text x="${x(m)}" y="74" font-size="13" fill="#5d6b78" text-anchor="middle">${m}</text>`;
    if (age != null) s += `<rect x="${x(age) - 4}" y="22" width="8" height="36" rx="4" fill="${C.age}"/><text x="${x(age)}" y="15" font-size="14" font-weight="700" fill="#22313d" text-anchor="middle">${age}</text>`;
    return s + '</svg>';
  }
  function groupBars(D, series) {
    const rows = D.groups, W = 640, bh = 10, rowH = 10 + series.length * 12, top = 6, lab = 190, H = top + rows.length * rowH + 6, x0 = W - lab, sc = (x0 - 70) / 100;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(w().groups)}">`;
    for (const p of [0, 50, 80, 100]) s += `<line x1="${x0 - p * sc}" x2="${x0 - p * sc}" y1="${top}" y2="${H - 6}" stroke="${p === 80 ? '#b9c4ce' : '#e6edf2'}" ${p === 80 ? 'stroke-dasharray="4 4"' : ''}/>`;
    rows.forEach((g, i) => { const y = top + i * rowH, vals = series.map(([f]) => f(g));
      s += `<text x="${W - 4}" y="${y + rowH / 2 + 4}" font-size="13.5" fill="#22313d" text-anchor="${L === 'ar' ? 'start' : 'end'}" direction="${L === 'ar' ? 'rtl' : 'ltr'}">${esc(g.name)}</text>`;
      series.forEach(([, col], k) => { const wd = Math.max(3, vals[k] * sc); s += `<rect x="${x0 - wd}" y="${y + 4 + k * 12}" width="${wd}" height="${bh}" rx="4" fill="${col}"/>`; });
      s += `<text x="${x0 - Math.max(...vals) * sc - 6}" y="${y + rowH / 2 + 4}" font-size="12" fill="#5d6b78" text-anchor="end" direction="ltr">${vals.map(v => v + '%').join(' · ')}</text>`; });
    return s + '</svg>';
  }
  function lineChart(points, keys) {
    const W = 640, H = 220, l = 40, r = 44, t = 12, b = 32, x = i => W - r - (points.length === 1 ? 0 : i * (W - l - r) / (points.length - 1)), y = p => H - b - p * (H - t - b) / 100;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(w().line)}">`;
    for (const p of [0, 50, 100]) s += `<line x1="${l}" x2="${W - r}" y1="${y(p)}" y2="${y(p)}" stroke="#e6edf2"/><text x="${l - 6}" y="${y(p) + 4}" font-size="12" fill="#5d6b78" text-anchor="end">${p}%</text>`;
    s += `<line x1="${l}" x2="${W - r}" y1="${y(80)}" y2="${y(80)}" stroke="#9aa7b4" stroke-dasharray="6 5"/><text x="${l - 6}" y="${y(80) + 4}" font-size="12" fill="#5d6b78" text-anchor="end">80%</text>`;
    points.forEach((p, i) => { s += `<text x="${x(i)}" y="${H - 10}" font-size="12" fill="#5d6b78" text-anchor="middle">${esc(dmy(p.date))}</text>`; });
    for (const [k, col] of keys) { const pts = points.map((p, i) => p[k] == null ? null : [x(i), y(p[k])]).filter(Boolean); if (!pts.length) continue;
      s += `<polyline fill="none" stroke="${col}" stroke-width="3" points="${pts.map(p => p.join(',')).join(' ')}"/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${col}"/>`).join(''); }
    return s + '</svg>';
  }

  function render(root, c, v, ctx) {
    const D = data(c, v, ctx), x = w(), mode = D.parent ? 'parent' : 'test';
    const visits = (c.words || []).filter(z => z.level === v.level && z.lang === v.lang && z.date <= v.date).sort((a, b) => a.date.localeCompare(b.date))
      .map(z => ({ z, d: data(c, z, ctx) })).filter(o => !o.d.empty);
    const pts = visits.map(o => ({ date: o.z.date, u: o.d.parent ? pct(o.d.und.length, o.d.n) : null, s: o.d.parent ? pct(o.d.says.length, o.d.n) : null,
      nm: o.d.test ? pct(o.d.named.length, o.d.tested.length) : null, cp: o.d.test && o.d.twice.length ? pct(o.d.compOk.length, o.d.twice.length) : null }));
    const tile = (label, a, b, col) => `<div class="rc rt" style="--c:${col}"><span>${esc(label)}</span><b class="num">${a}</b><small>${x.of} ${b} ${x.words} · ${pc(pct(a, b))}</small></div>`;
    const tiles = [
      D.parent && v.level === 1 ? tile(x.und, D.und.length, D.n, C.u) : '',
      D.parent ? tile(x.says, D.says.length, D.n, C.s) : '',
      D.parent && v.level === 2 && D.combine ? `<div class="rc rt"><span>${esc(x.combine)}</span><b class="num small">${esc(x.cmb[D.combine])}</b></div>` : '',
      D.test ? tile(x.named, D.named.length, D.tested.length, C.s) : '',
      D.test && D.twice.length ? tile(x.comp, D.compOk.length, D.twice.length, C.u) : ''
    ].join('');
    const S = D.parent ? (v.level === 1 ? [[g => pct(g.und, g.n), C.u, x.und], [g => pct(g.says, g.n), C.s, x.says]] : [[g => pct(g.says, g.n), C.s, x.says]])
      : [[g => pct(g.named, g.tN), C.s, x.named], [g => pct(g.comp, g.cN), C.u, x.comp]];
    const bars = D.empty ? '' : groupBars(D, S) + `<p class="chart-legend">${S.map(([, col, lab]) => `<span style="--c:${col}">${esc(lab)}</span>`).join('')}</p>`;
    const keys = [D.parent && v.level === 1 ? ['u', C.u] : null, D.parent ? ['s', C.s] : null, D.test ? ['nm', C.s] : null, D.test ? ['cp', C.u] : null].filter(Boolean);
    const line = pts.length > 1 ? lineChart(pts, keys) + `<table class="sr"><tr><th>${x.date}</th>${keys.map(k => `<th>${k[0]}</th>`).join('')}</tr>${pts.map(p => `<tr><td>${dmy(p.date)}</td>${keys.map(k => `<td>${p[k[0]] ?? ''}</td>`).join('')}</tr>`).join('')}</table>` : `<p class="rempty">${x.oneVisit}</p>`;
    const outRange = D.age != null && (D.age < 8 || D.age > 30);
    root.innerHTML = `<header class="bar rhead"><button type="button" class="ib no-print" id="rBack" aria-label="${x.back}" title="${x.back}">${icon(L === 'en' ? 'backEn' : 'back')}</button>
      <div class="grow"><h1>${x.title}</h1><small class="who"><bdi>${esc(c.name)}</bdi> · ${x.age} ${D.age == null ? '—' : `${D.age} ${x.mo}`} · ${x.date} <bdi dir="ltr">${dmy(v.date)}</bdi> · ${v.level === 1 ? x.l1 : x.l2} · ${x.list}: ${v.lang === 'en' ? x.en : x.ar}</small></div>
      <button type="button" class="ib no-print" id="rLang" aria-label="${x.lang}" title="${x.lang}">${icon('globe')}</button><button type="button" class="ib no-print" id="rPrint" aria-label="${x.print}" title="${x.print}">${icon('print')}</button></header>
      <main class="rbody wrep" dir="${L === 'ar' ? 'rtl' : 'ltr'}">${D.empty ? `<p class="rempty">${x.none}</p>` : `
        <section class="rtiles">${tiles}</section>
        <section class="rc wide"><h2>${x.where}</h2>${ageBar(D.age)}<p class="chart-axis">${x.months}</p><p class="rnote">${outRange ? x.out : x.norms}</p>${D.flags.length ? `<div class="wflag"><b>${x.flag}</b>${D.flags.map(f => `<p>${esc(f)}</p>`).join('')}</div>` : ''}</section>
        <section class="rc wide"><h2>${x.groups} · ${mode === 'parent' ? x.parent : x.test}</h2>${bars}</section>
        <section class="rc wide"><h2>${x.line}</h2>${line}</section>
        <section class="rc wide"><h2>${x.goals}</h2>${D.goals.length ? `<ul class="wgoals">${D.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>` : `<p class="rempty">${x.noGoals}</p>`}</section>
        <p class="rnote wide">${x.foot}<br>${x.src}</p>`}</main><div></div>`;
    root.querySelector('#rBack').onclick = ctx.back;
    root.querySelector('#rLang').onclick = () => { L = L === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(LKEY, L); } catch { /* private */ } render(root, c, v, ctx); };
    root.querySelector('#rPrint').onclick = () => print();
  }
  // data() always uses the Arabic wording when the case file asks (assets/words-cloud.js).
  const dataAr = (c, v, ctx) => { const keep = L; L = 'ar'; try { return data(c, v, ctx); } finally { L = keep; } };
  window.WordsReport = { render, data: dataAr, pct };
})();
