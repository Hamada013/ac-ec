/* The first-words report (2026-12-22): short and visual, on one screen.
   - Tiles: words understood and said (parents' list), named and understood after showing (child test).
   - Where the child's age sits on the 8–30 month range; the typical range appears when our norms are complete.
   - One bar pair per word group, a line over visits (dashed 80%), suggested goals, and the sources.
   - Referral marker (ASHA Late Language Emergence; Rescorla 1989): at 24 months or more, fewer than 50 of the 100
     words said or no two-word combinations. The published marker counts all the child's words, so the report asks to
     check the total vocabulary rather than diagnosing from our list.
   Plain standard Arabic; the globe button shows it in English; the printer saves an A4 portrait PDF. */
(() => {
  'use strict';
  const LKEY = 'words-report-lang';
  let L = localStorage.getItem(LKEY) === 'en' ? 'en' : 'ar';
  const C = { u: '#2f73a8', s: '#2f8a5c', nm: '#7a3fb0', cp: '#d1495b', prev: '#b9c4ce', age: '#8796a3' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = {
    ar: { mo: 'شهراً', title: 'تقرير الكلمات الأولى', back: 'صفحة الطفل', age: 'العمر', date: 'التاريخ', level: 'المستوى', l1: 'المستوى الأول', l2: 'المستوى الثاني', list: 'القائمة', ar: 'العربية', en: 'الإنجليزية',
      und: 'يفهم', says: 'يقول', named: 'سمّى في الاختبار', comp: 'فهم بعد العرض', of: 'من', words: 'كلمة', combine: 'يجمع كلمتين', cmb: { not: 'لم يبدأ بعد', some: 'أحياناً', often: 'كثيراً' },
      where: 'عمر الطفل على مدى القائمة (8–30 شهراً)', months: 'العمر بالأشهر', norms: 'يظهر مجال الأطفال الطبيعيين هنا عند اكتمال معاييرنا.', out: 'عمر الطفل خارج مدى القائمة: النتائج للمتابعة فقط.',
      groups: 'حسب مجموعة الكلمات', line: 'عبر الزيارات', oneVisit: 'يظهر الخط بعد الزيارة الثانية', goals: 'الأهداف المقترحة', noGoals: 'لا أهداف مقترحة بعد.', prev: 'الزيارة السابقة', part: (l, n) => `قائمة الأهل لم تكتمل: بقي ${l} من ${n} مجموعات. النتيجة للمجموعات المجابة فقط.`, by: 'اختصاصي الكلام واللغة أحمد\u00a0غانم',
      flag: 'مؤشر للمتابعة', none: 'لا توجد إجابات في هذه الزيارة بعد.', lang: 'English', print: 'طباعة أو حفظ PDF', parent: 'قائمة الأهل', test: 'اختبار الطفل',
      fewer: n => `قال ${n} كلمة من القائمة. المؤشر المنشور أقل من 50 كلمة في المجموع عند 24 شهراً: راجع مجموع كلماته.`, noComb: 'لا يجمع كلمتين بعد، وعمره 24 شهراً أو أكثر.',
      goalSay: w => `يقول كلمة «${w}» بنفسه في اللعب والروتين اليومي.`, goalUnd: w => `يفهم كلمة «${w}»: يشير إلى صورتها من بين 4 صور.`, goalComb: 'يجمع كلمتين معاً (مثل «كمان مي») في اللعب.',
      foot: 'قائمة من إعدادنا (ليست MacArthur-Bates CDI). الفهم في اختبار الطفل يُقاس بعد عرض الكلمات (تقييم ديناميكي)، وتُحسب الكلمة إذا أصاب الطفل مرتين. المعايير تُجمع من أطفال العيادة ذوي النمو الطبيعي.',
      src: 'المصادر: Fenson et al. (1994); Tardif et al. (2008); Braginsky et al. (2019); Frank et al. (2021); Abdelwahab et al. (2021, 2025); ASHA Practice Portal: Late Language Emergence; Rescorla (1989).' },
    en: { mo: 'months', title: 'First Words Report', back: 'Child page', age: 'Age', date: 'Date', level: 'Level', l1: 'Level I', l2: 'Level II', list: 'List', ar: 'Arabic', en: 'English',
      und: 'Understands', says: 'Says', named: 'Named in the test', comp: 'Understood after showing', of: 'of', words: 'words', combine: 'Combines two words', cmb: { not: 'Not yet', some: 'Sometimes', often: 'Often' },
      where: 'The child\u2019s age on the list\u2019s range (8–30 months)', months: 'Age in months', norms: 'The typical range appears here when our norms are complete.', out: 'The child\u2019s age is outside the list\u2019s range: results are for follow-up only.',
      groups: 'By word group', line: 'Over visits', oneVisit: 'The line appears after the second visit', goals: 'Suggested goals', noGoals: 'No suggested goals yet.', prev: 'Visit before', part: (l, n) => `The parents\u2019 list is not finished: ${l} of ${n} groups left. The result covers the answered groups only.`, by: 'SLP. Ahmad\u00a0Ghanem',
      flag: 'To follow up', none: 'No answers at this visit yet.', lang: 'العربية', print: 'Print or save as PDF', parent: 'Parents\u2019 list', test: 'Child test',
      fewer: n => `Says ${n} words of the list. The published marker is fewer than 50 words in total at 24 months: check the total vocabulary.`, noComb: 'Does not combine two words yet, at 24 months or more.',
      goalSay: w => `Says “${w}” by themselves in play and daily routines.`, goalUnd: w => `Understands “${w}”: points to its picture among 4.`, goalComb: 'Combines two words (such as “more water”) in play.',
      foot: 'Our own word list (not the MacArthur-Bates CDI). Understanding in the child test is measured after the words are shown (dynamic assessment) and counts when the child is right twice. Norms are being collected from typically developing children.',
      src: 'Sources: Fenson et al. (1994); Tardif et al. (2008); Braginsky et al. (2019); Frank et al. (2021); Abdelwahab et al. (2021, 2025); ASHA Practice Portal: Late Language Emergence; Rescorla (1989).' }
  };
  const w = () => T[L], rtl = () => L === 'ar';
  const pc = n => L === 'ar' ? `\u200e${n}%\u200e` : `${n}%`;
  const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
  const dmy = d => String(d || '').split('-').reverse().join('/');
  const ICON = { back: '<path d="M9 6l6 6-6 6"/>', backEn: '<path d="M15 6l-6 6 6 6"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z"/>', print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>' };
  const icon = k => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

  // ---- The numbers of one visit (used by the report and by assets/words-cloud.js) ----
  function data(c, v, ctx) {
    const D = window.WORDS_DATA, all = ctx.listOf(v), marks = v.parent?.marks || {}, t = (v.tests || {})[v.level] || null;
    // The parents' list may stop half way: only the groups they opened count, and nothing is flagged before all are seen (2026-12-30).
    const seen = v.parent?.seen, groupsAll = Object.keys(D.cats).filter(k => all.some(x => x.cat === k)), open = k => !seen || seen.includes(k) || all.some(x => x.cat === k && marks[x.id]);
    const list = all, asked = all.filter(x => open(x.cat)), left = groupsAll.filter(k => !open(k)).length, complete = left === 0;
    const word = x => v.lang === 'en' ? x.en : x.ar, catName = k => D.cats[k][L === 'en' ? 1 : 0], catAr = k => D.cats[k][0];
    const und = list.filter(x => marks[x.id] >= (v.level === 1 ? 1 : 3)), says = list.filter(x => marks[x.id] === 2);
    const parent = Object.keys(marks).some(id => list.some(x => x.id === id)) || !!v.parent?.combine;
    const tested = t ? list.filter(x => t.name?.[x.id] != null) : [], named = tested.filter(x => t.name[x.id] === 1);
    const twice = t ? list.filter(x => (t.comp?.[x.id] || []).length >= 2) : [], compOk = twice.filter(x => t.comp[x.id][0] === 1 && t.comp[x.id][1] === 1);
    const test = tested.length > 0;
    const groups = Object.keys(D.cats).map(k => { const g = list.filter(x => x.cat === k); if (!g.length) return null;
      return { k, open: open(k), name: catName(k), ar: catAr(k), n: g.length, und: g.filter(x => und.includes(x)).length, says: g.filter(x => says.includes(x)).length,
        tN: g.filter(x => tested.includes(x)).length, named: g.filter(x => named.includes(x)).length, cN: g.filter(x => twice.includes(x)).length, comp: g.filter(x => compOk.includes(x)).length }; }).filter(Boolean);
    const age = ctx.ageOf(c, v.date);
    const flags = [];
    if (v.level === 2 && age != null && age >= 24) {
      if (parent && complete && says.length < 50) flags.push(w().fewer(says.length));
      if (v.parent?.combine === 'not') flags.push(w().noComb);
    }
    // Goals: words understood but not said first (closest to saying), then words not yet understood; at most 6.
    const goals = [];
    const near = parent ? list.filter(x => v.level === 1 ? marks[x.id] === 1 : false) : test ? list.filter(x => compOk.includes(x) && t.name[x.id] === 0) : [];
    near.slice(0, 4).forEach(x => goals.push(w().goalSay(word(x))));
    const notYet = parent && v.level === 1 ? asked.filter(x => !marks[x.id]) : test ? list.filter(x => twice.includes(x) && !compOk.includes(x)) : parent ? asked.filter(x => !marks[x.id]) : [];
    notYet.slice(0, 6 - goals.length).forEach(x => goals.push(v.level === 2 && parent ? w().goalSay(word(x)) : w().goalUnd(word(x))));
    if (v.level === 2 && v.parent?.combine && v.parent.combine !== 'often') goals.push(w().goalComb);
    return { list, n: asked.length, left, groupsAll: groupsAll.length, complete, und, says, parent, test, tested, named, twice, compOk, groups, age, flags, goals: goals.slice(0, 6), combine: v.parent?.combine || null, empty: !parent && !test };
  }

  // ---- Charts (plain SVG, print sharply) ----
  // Arabic charts run right to left, English charts left to right.
  function ageBar(age) {
    const W = 640, H = 86, l = 20, r = 20, at = m => (Math.min(30, Math.max(8, m)) - 8) * (W - l - r) / 22, x = m => rtl() ? W - r - at(m) : l + at(m);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${w().age}: ${age}`)}"><rect x="${l}" y="28" width="${W - l - r}" height="24" rx="8" fill="#eef2f6"/>`;
    for (const m of [8, 12, 16, 20, 24, 30]) s += `<line x1="${x(m)}" x2="${x(m)}" y1="28" y2="56" stroke="#d5dde5"/><text x="${x(m)}" y="74" font-size="13" fill="#5d6b78" text-anchor="middle">${m}</text>`;
    if (age != null) s += `<rect x="${x(age) - 4}" y="22" width="8" height="36" rx="4" fill="${C.age}"/><text x="${x(age)}" y="15" font-size="14" font-weight="700" fill="#22313d" text-anchor="middle">${age}</text>`;
    return s + '</svg>';
  }
  // rows: [{name, v: [now per series], p: [previous visit per series]}]. The previous visit is the thin grey bar under each bar.
  function groupBars(rows, cols) {
    const W = 640, one = 22, rowH = 8 + cols.length * one, top = 20, lab = 190, H = top + rows.length * rowH + 4, R = rtl(), sc = (W - lab - 60) / 100, X = p => R ? W - lab - p * sc : lab + p * sc;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(w().groups)}">`;
    for (const p of [0, 50, 80, 100]) s += `<line x1="${X(p)}" x2="${X(p)}" y1="${top}" y2="${H - 2}" stroke="${p === 80 ? '#9aa7b4' : '#e6edf2'}" ${p === 80 ? 'stroke-dasharray="5 4"' : ''}/>${p ? `<text x="${X(p)}" y="13" font-size="11.5" fill="#5d6b78" text-anchor="middle" direction="ltr">${p}%</text>` : ''}`;
    const bar = (p, y, h, col) => { const n = Math.max(3, p * sc); return `<rect x="${R ? X(0) - n : X(0)}" y="${y}" width="${n}" height="${h}" rx="${h / 2.6}" fill="${col}"/>`; };
    rows.forEach((g, i) => { const y = top + 4 + i * rowH;
      s += `<text x="${R ? W - 4 : 4}" y="${y + (rowH - 8) / 2 + 4}" font-size="13.5" fill="#22313d" text-anchor="start" direction="${R ? 'rtl' : 'ltr'}">${esc(g.name)}</text>`;
      cols.forEach((col, k) => { const v = g.v[k], p = g.p?.[k], yy = y + k * one;
        s += bar(v, yy, 11, col) + (p == null ? '' : bar(p, yy + 13, 5, C.prev));
        s += `<text x="${X(Math.max(v, 1)) + (R ? -7 : 7)}" y="${yy + 10}" font-size="12" fill="#22313d" text-anchor="${R ? 'end' : 'start'}" direction="ltr">${v}%</text>`; }); });
    return s + '</svg>';
  }
  function lineChart(points, keys) {
    const W = 640, H = 230, side = 46, far = 34, t = 14, b = 32, R = rtl(), l = R ? far : side, r = R ? side : far, span = W - l - r - 24, x = i => { const d = points.length === 1 ? span / 2 : i * span / (points.length - 1); return R ? W - r - 12 - d : l + 12 + d; }, y = p => H - b - p * (H - t - b) / 100;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(w().line)}">`;
    for (const p of [0, 50, 80, 100]) s += `<line x1="${l}" x2="${W - r}" y1="${y(p)}" y2="${y(p)}" stroke="${p === 80 ? '#9aa7b4' : '#e6edf2'}" ${p === 80 ? 'stroke-dasharray="6 5"' : ''}/><text x="${R ? W - r + 8 : l - 8}" y="${y(p) + 4}" font-size="12" fill="#5d6b78" text-anchor="${R ? 'start' : 'end'}" direction="ltr">${p}%</text>`;
    points.forEach((p, i) => { s += `<text x="${x(i)}" y="${H - 10}" font-size="12" fill="#5d6b78" text-anchor="middle">${esc(dmy(p.date))}</text>`; });
    for (const [k, col] of keys) { const pts = points.map((p, i) => p[k] == null ? null : [x(i), y(p[k])]).filter(Boolean); if (!pts.length) continue;
      s += `<polyline fill="none" stroke="${col}" stroke-width="2.5" points="${pts.map(p => p.join(',')).join(' ')}"/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${col}" stroke="#fff" stroke-width="2"/>`).join(''); }
    return s + '</svg>';
  }

  function render(root, c, v, ctx) {
    const D = data(c, v, ctx), x = w();
    const visits = (c.words || []).filter(z => z.level === v.level && z.lang === v.lang && z.date <= v.date).sort((a, b) => a.date.localeCompare(b.date))
      .map(z => ({ z, d: data(c, z, ctx) })).filter(o => !o.d.empty);
    const pts = visits.map(o => ({ date: o.z.date, u: o.d.parent && o.d.complete ? pct(o.d.und.length, o.d.n) : null, s: o.d.parent && o.d.complete ? pct(o.d.says.length, o.d.n) : null,
      nm: o.d.test ? pct(o.d.named.length, o.d.tested.length) : null, cp: o.d.test && o.d.twice.length ? pct(o.d.compOk.length, o.d.twice.length) : null }));
    const tile = (label, a, b, col) => `<div class="rc rt" style="--c:${col}"><span>${esc(label)}</span><b class="num">${a}</b><small>${x.of} ${b} ${x.words} · ${pc(pct(a, b))}</small></div>`;
    const tiles = [
      D.parent && v.level === 1 ? tile(x.und, D.und.length, D.n, C.u) : '',
      D.parent ? tile(x.says, D.says.length, D.n, C.s) : '',
      D.parent && v.level === 2 && D.combine ? `<div class="rc rt"><span>${esc(x.combine)}</span><b class="num small">${esc(x.cmb[D.combine])}</b></div>` : '',
      D.test ? tile(x.named, D.named.length, D.tested.length, C.nm) : '',
      D.test && D.twice.length ? tile(x.comp, D.compOk.length, D.twice.length, C.cp) : ''
    ].join('');
    // The last visit before this one that has the same part, for the grey bars.
    const before = f => visits.slice(0, -1).reverse().find(o => f(o.d))?.d, legend = items => `<p class="chart-legend">${items.map(([col, lab]) => `<span style="--c:${col}">${esc(lab)}</span>`).join('')}</p>`;
    const chart = (rows, S, old, title) => { if (!rows.length) return '';
      const list = rows.map(g => { const o = old?.groups.find(y => y.k === g.k); return { name: g.name, v: S.map(([f]) => f(g)), p: o ? S.map(([f, , , has]) => has(o) ? f(o) : null) : null }; });
      return `<section class="rc wide"><h2>${x.groups} · ${title}</h2>${groupBars(list, S.map(e => e[1]))}${legend([...S.map(e => [e[1], e[2]]), ...(list.some(g => g.p?.some(n => n != null)) ? [[C.prev, x.prev]] : [])])}</section>`; };
    const SP = [...(v.level === 1 ? [[g => pct(g.und, g.n), C.u, x.und, () => true]] : []), [g => pct(g.says, g.n), C.s, x.says, () => true]];
    const ST = [[g => pct(g.named, g.tN), C.nm, x.named, g => g.tN], ...(D.twice.length ? [[g => pct(g.comp, g.cN), C.cp, x.comp, g => g.cN]] : [])];
    const bars = (D.parent ? chart(D.groups.filter(g => g.open), SP, before(d => d.parent && d.complete), x.parent) : '') + (D.test ? chart(D.groups.filter(g => g.tN), ST, before(d => d.test), x.test) : '');
    const keys = [D.parent && v.level === 1 ? ['u', C.u, x.und] : null, D.parent ? ['s', C.s, x.says] : null, D.test ? ['nm', C.nm, x.named] : null, D.test ? ['cp', C.cp, x.comp] : null].filter(k => k && pts.some(p => p[k[0]] != null));
    const last = k => pts.map(p => p[k]).filter(n => n != null).pop();
    const line = pts.length > 1 ? lineChart(pts, keys) + legend(keys.map(([k, col, lab]) => [col, `${lab} ${pc(last(k))}`])) + `<table class="sr"><tr><th>${x.date}</th>${keys.map(k => `<th>${esc(k[2])}</th>`).join('')}</tr>${pts.map(p => `<tr><td>${dmy(p.date)}</td>${keys.map(k => `<td>${p[k[0]] ?? ''}</td>`).join('')}</tr>`).join('')}</table>` : `<p class="rempty">${x.oneVisit}</p>`;
    const outRange = D.age != null && (D.age < 8 || D.age > 30);
    root.innerHTML = `<header class="bar rhead" dir="${L === 'ar' ? 'rtl' : 'ltr'}"><button type="button" class="ib no-print" id="rBack" aria-label="${x.back}" title="${x.back}">${icon(L === 'en' ? 'backEn' : 'back')}</button>
      <div class="grow"><h1>${x.title}</h1><small class="who"><bdi>${esc(c.name)}</bdi> · ${x.age} ${D.age == null ? '—' : `${D.age} ${x.mo}`} · ${x.date} <bdi dir="ltr">${dmy(v.date)}</bdi> · ${v.level === 1 ? x.l1 : x.l2} · ${x.list}: ${v.lang === 'en' ? x.en : x.ar}</small></div>
      <button type="button" class="ib no-print" id="rLang" aria-label="${x.lang}" title="${x.lang}">${icon('globe')}</button><button type="button" class="ib no-print" id="rPrint" aria-label="${x.print}" title="${x.print}">${icon('print')}</button></header>
      <main class="rbody wrep" dir="${L === 'ar' ? 'rtl' : 'ltr'}">${D.empty ? `<p class="rempty">${x.none}</p>` : `
        <section class="rtiles">${tiles}</section>${D.parent && D.left ? `<p class="wpart wide">${x.part(D.left, D.groupsAll)}</p>` : ''}
        <section class="rc wide"><h2>${x.where}</h2>${ageBar(D.age)}<p class="chart-axis">${x.months}</p><p class="rnote">${outRange ? x.out : x.norms}</p>${D.flags.length ? `<div class="wflag"><b>${x.flag}</b>${D.flags.map(f => `<p>${esc(f)}</p>`).join('')}</div>` : ''}</section>
        ${bars}
        <section class="rc wide"><h2>${x.line}</h2>${line}</section>
        <section class="rc wide"><h2>${x.goals}</h2>${D.goals.length ? `<ul class="wgoals">${D.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>` : `<p class="rempty">${x.noGoals}</p>`}</section>
        <p class="rnote wide"><b>${x.by}</b><br>${x.foot}<br>${x.src}</p>`}</main><div></div>`;
    root.querySelector('#rBack').onclick = ctx.back;
    root.querySelector('#rLang').onclick = () => { L = L === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(LKEY, L); } catch { /* private */ } render(root, c, v, ctx); };
    root.querySelector('#rPrint').onclick = () => print();
  }
  // data() always uses the Arabic wording when the case file asks (assets/words-cloud.js).
  const dataAr = (c, v, ctx) => { const keep = L; L = 'ar'; try { return data(c, v, ctx); } finally { L = keep; } };
  window.WordsReport = { render, data: dataAr, pct };
})();
