/* The battery screens (step 4 of docs/BATTERY-PLAN.md, started 2026-12-21).
   Home → the child's visit page (ages, subtests for the child's age) → one item per screen.
   - Tap items: the child taps a picture on the iPad; the item scores itself (1 if it is the target picture). The frame
     stays neutral, so the child never sees right or wrong.
   - Say items: the therapist taps + (right) or − (wrong).
   - Which item comes next is decided by assets/battery-model.js (start point, going back, stop rule).
   Children and visits are kept on this device with the old AC/EC children (same storage key), as child.battery.
   - Repeat items (sentence repetition): + whole sentence right (2), a block for the structure right (1), − (0).
   - Rate items (early communication, language-use checklist): 0 / 1 / 2, with where it was seen (session or parents).
   - Sound awareness: a practice item opens each part; only practice items show right or wrong.
   - Narrative: one big picture at a time; «علّم» opens only that picture's story parts.
   Every screen fits one iPad screen with no scrolling. */
(() => {
  'use strict';
  const BM = window.BatteryModel, SUB = BM.SUB;
  const DEMO = location.protocol === 'file:' || new URLSearchParams(location.search).has('demo');
  const KEY = DEMO ? 'ac-ec-battery-demo' : 'ac-ec-cases-v1';
  const READY = new Set(['early', 'vocab', 'morph', 'sent', 'rep', 'story', 'sound', 'use']);
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = {
    home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>',
    back: '<path d="M9 6l6 6-6 6"/>', fwd: '<path d="M15 6l-6 6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    play: '<path d="M8 5l11 7-11 7z"/>', check: '<path d="M5 13l4 4 10-11"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    report: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', lego: '<path d="M3 10h18v9H3z"/><path d="M6 10V7h4v3M14 10V7h4v3"/>',
    chev: '<path d="M6 9l6 6 6-6"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>',
    early: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0M9 10h.01M15 10h.01"/>',
    vocab: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
    morph: '<rect x="3" y="8" width="11" height="8" rx="2"/><path d="M17 8h2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/>',
    sent: '<path d="M4 7h16M4 12h12M4 17h8"/>',
    rep: '<path d="M4 12a8 8 0 0 1 13.7-5.7L20 8"/><path d="M20 4v4h-4"/><path d="M20 12a8 8 0 0 1-13.7 5.7L4 16"/><path d="M4 20v-4h4"/>',
    story: '<path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4z"/><path d="M20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/>',
    sound: '<path d="M7 18c2 2 6 1 6-3 0-2 3-3 3-6a5 5 0 0 0-10 0"/><path d="M10 9a2 2 0 0 1 4 0"/>',
    use: '<path d="M4 5h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-3 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M18 9h2a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-3-3h-3"/>'
  };
  const icon = (k, w = 1.8) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => iso(new Date());
  const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  const months = (from, to) => { if (!from || !to) return null; const a = new Date(from), b = new Date(to); let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (b.getDate() < a.getDate()) m--; return m < 0 ? null : m; };
  const ym = m => m == null ? '—' : `<bdi dir="ltr">${Math.floor(m / 12)}:${m % 12}</bdi>`;
  // Ages in words on the visit page: «5 سنوات و4 أشهر».
  const yearsAr = y => y === 1 ? 'سنة' : y === 2 ? 'سنتان' : y <= 10 ? `${y} سنوات` : `${y} سنة`;
  const monthsAr = m => m === 1 ? 'شهر' : m === 2 ? 'شهران' : m <= 10 ? `${m} أشهر` : `${m} شهراً`;
  const words = m => { if (m == null) return '—'; const y = Math.floor(m / 12), r = m % 12; if (!y) return r ? monthsAr(r) : 'أقل من شهر'; return r ? `${yearsAr(y)} و${monthsAr(r)}` : yearsAr(y); };
  // Weeks of pregnancy come from the case history, the switch-on date from the hearing checklist (both in the clinic
  // cloud, under the child's case). Nothing is typed on the visit page (decided 2026-12-21).
  const seen = new Set();
  async function loadFacts(c) {
    const SC = window.SpeechCloud; if (DEMO || !SC || !c?.cloudId || seen.has(c.id)) return; seen.add(c.id);
    try {
      if (!(await SC.user())) return;
      const list = await SC.assessments(c.cloudId), last = form => list.filter(a => a.form === form).sort((a, b) => String(a.date).localeCompare(String(b.date))).pop();
      const item = (a, title, label) => a?.sections?.find(x => x.title === title)?.items?.find(i => i.label === label)?.value;
      const w = parseInt(String(item(last('case-history'), 'الحمل والولادة', 'أسابيع الحمل') || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), 10);
      const on = item(last('auditory-checklist'), 'معلومات الجلسة', 'تاريخ تشغيل الجهاز');
      // Research (2026-12-21): the case history decides by itself. The child is in the norms study only when the parents
      // agreed and the case history found no reason against typical development («نمو طبيعي للبحث»: «نعم»).
      const ch = last('case-history'), consent = item(ch, 'البحث', 'يوافق الأهل على استخدام نتائج الطفل في البحث بلا اسم'), typ = item(ch, 'البحث', 'نمو طبيعي للبحث');
      const inStudy = consent === 'نعم' && typ === 'نعم';
      let changed = false;
      if (!!c.typical !== inStudy) { c.typical = inStudy; changed = true; window.ACECCloud?.study?.(c); }
      if (w >= 22 && w <= 42 && c.weeks !== w) { c.weeks = w; changed = true; }
      if (/^\d{4}-\d{2}-\d{2}$/.test(on || '') && c.switchOn !== on) { c.switchOn = on; changed = true; }
      if (changed) { save(); if (view.screen === 'visit') render(); }
    } catch { /* offline: the ages known on this device still show */ }
  }

  // ---- Store (shared with the old AC/EC screens) ----
  function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && Array.isArray(v.children)) return v; } catch { /* empty */ } return { children: [], activeChild: null }; }
  let store = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { say('تعذّر الحفظ على هذا الجهاز.'); } };
  if (DEMO && !store.children.length) {
    const d = new Date(); d.setMonth(d.getMonth() - 64);
    const on = new Date(); on.setMonth(on.getMonth() - 37);
    store.children.push({ id: 'demo1', name: 'لينا', dob: iso(d), assessments: [], switchOn: iso(on) });
    const e = new Date(); e.setMonth(e.getMonth() - 18);
    store.children.push({ id: 'demo2', name: 'كريم', dob: iso(e), assessments: [], weeks: 34 });
    save();
  }
  const child = () => store.children.find(c => c.id === store.activeChild) || null;
  function visit(c, make) {
    c.battery ||= [];
    let v = c.battery.find(x => x.date === today());
    if (!v && make) { v = { id: uid(), date: today(), answers: {}, picks: {}, order: {} }; c.battery.push(v); save(); }
    return v || c.battery.slice().sort((a, b) => a.date.localeCompare(b.date)).pop() || null;
  }
  const ageAt = (c, v, id) => { const a = months(c.dob, v?.date || today()); return id === 'early' ? BM.correctedAge(a, c.weeks) : a; };
  const say = text => { const t = $('toast'); if (!t) return; t.textContent = text; t.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => { t.hidden = true; }, 3500); };

  const ABOUT = { early: 'الفهم والتعبير عند الصغار', vocab: 'فهم الكلمات وتسميتها', morph: 'الجمع، المؤنث، الأفعال', sent: 'المكان، النفي، الأسئلة', rep: 'يعيد الجملة بعدك', story: 'قصتان بالصور', sound: 'المقاطع والأصوات', use: 'التواصل مع الناس' };
  let view = { screen: 'home' };
  const render = () => { window.BatteryVoice?.stop(); ({ home: renderHome, visit: renderVisit, run: renderRun, report: renderReport })[view.screen](); };
  // ---- Report (assets/battery-report.js): the visit open on the visit page ----
  function renderReport() {
    const c = child(); if (!c) { view = { screen: 'home' }; return render(); }
    const v = visit(c, false) || { id: 'none', date: today(), answers: {} };
    window.BatteryReport.render($('app'), c, v, { ageAt, months, back: () => { view = { screen: 'visit' }; render(); } });
    if (v.id !== 'none') window.ACECCloud?.changed?.(v.id, true); // the case file gets this visit as the report shows it
  }

  // ---- Home ----
  function renderHome() {
    const list = store.children.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));
    $('app').innerHTML = `<header class="bar"><img src="icons/logo.webp" alt=""><div class="grow"><h1>بطارية اللغة العربية</h1><small>الفهم والتعبير · من الولادة حتى 12:11</small></div><a class="btn" href="words.html">الكلمات الأولى</a></header>
      <main class="home"><section class="panel"><h2>الأطفال</h2>
      ${list.length ? `<div class="kids">${list.map(c => { const n = (c.battery || []).length;
        return `<button type="button" class="kid" data-kid="${esc(c.id)}"><span class="av">${esc(String(c.name).trim()[0] || '')}</span><span><b dir="auto">${esc(c.name)}</b><small>${n ? (n === 1 ? 'زيارة واحدة' : n === 2 ? 'زيارتان' : n + ' زيارات') : 'لا زيارات بعد'}</small></span></button>`; }).join('')}</div>`
        : '<p class="empty">لا يوجد أطفال بعد. افتح الطفل من لوحة النماذج («تقييم جديد»).</p>'}</section></main><div></div>`;
    document.querySelectorAll('[data-kid]').forEach(b => b.onclick = () => { store.activeChild = b.dataset.kid; save(); view = { screen: 'visit' }; render(); });
  }

  // ---- Visit page ----
  function status(c, v, id) {
    const sub = SUB[id], ans = v?.answers?.[id] || {}, n = Object.keys(ans).length;
    if (!READY.has(id)) return { text: 'قريباً', soon: true, pct: 0 };
    if (id === 'story') {
      const qs = sub.stories.flatMap(x => x.questions), got = qs.filter(q => ans.q?.[q.n] != null).length, marks = Object.keys(ans.parts || {}).length;
      const r = BM.subtest(id, ans), pct = r.max ? Math.round(100 * r.raw / r.max) : 0;
      if (!marks && !got) return { text: 'لم يبدأ', go: 'ابدأ', pct: 0 };
      return got === qs.length ? { text: `انتهى · ${r.raw} من ${r.max} جزءاً`, go: 'مراجعة', done: true, pct } : { text: `${marks} من أجزاء القصة · ${got} من ${qs.length} أسئلة`, go: 'تابع', pct };
    }
    const r = BM.subtest(id, ans, ageAt(c, v, id)), pct = r.max ? Math.round(100 * r.raw / r.max) : 0;
    if (!n) return { text: 'لم يبدأ', go: 'ابدأ', pct: 0 };
    if (r.done) return { text: `انتهى · ${r.raw} من ${r.max}`, go: 'مراجعة', done: true, pct };
    return { text: `أُجيب عن ${n} ${n <= 10 ? 'بنود' : 'بنداً'}`, go: 'تابع', pct };
  }
  function renderVisit() {
    const c = child(); if (!c) { view = { screen: 'home' }; return render(); }
    const v = visit(c, false), date = v?.date || today(), age = months(c.dob, date);
    const ids = BM.forAge(age);
    $('app').innerHTML = `<header class="bar"><button type="button" class="ib" id="home" aria-label="الرئيسية" title="الرئيسية">${icon('home')}</button>
      <div class="grow"><h1 dir="auto">${esc(c.name)}</h1><small>زيارة <bdi dir="ltr">${esc(date)}</bdi></small></div>${window.ACECCloud?.button?.(c) || ''}</header>
      <main class="visit"><div class="list">${ids.map(id => { const sb = SUB[id], st = status(c, v, id), kind = st.done ? 'review' : st.go === 'تابع' ? 'cont' : 'start';
          const label = `${st.done ? 'مراجعة' : st.go} ${sb.title}`;
          return `<div class="row${st.done ? ' d' : ''}"><span class="ic">${icon(st.done ? 'check' : id)}</span><span class="nm"><b id="t-${id}">${sb.no}. ${esc(sb.title)}</b><small>${esc(ABOUT[id] || '')}</small></span>
            <span class="pr"><span class="st${st.done ? ' ok' : st.go === 'تابع' ? ' on' : ''}">${esc(st.text)}</span><span class="track" aria-hidden="true"><i style="width:${st.pct}%"></i></span></span>
            <button type="button" class="go ${kind}" data-sub="${id}" aria-label="${esc(label)}" title="${esc(label)}">${icon(st.done ? 'eye' : 'play', 2)}</button></div>`; }).join('')}</div></main>
      <footer class="foot"><span class="grow2"><span class="pill">${ids.length} اختبارات لهذا العمر</span>${window.ACECCloud?.typicalButton?.(c) || ''}</span><button type="button" class="btn main" id="report">التقرير</button></footer>`;
    $('home').onclick = () => { view = { screen: 'home' }; render(); };
    loadFacts(c);
    document.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => open(b.dataset.sub));
    $('report').onclick = () => { view = { screen: 'report' }; render(); };
  }
  function open(id) {
    const c = child(), v = visit(c, true), ans = v.answers[id] || {}, r = BM.subtest(id, ans, ageAt(c, v, id));
    // A finished subtest opens on its first answered item, to look over it.
    view = id === 'story' ? { screen: 'run', sub: id, story: 0, tab: SUB.story.stories[0].model ? 'model' : 'child', pic: 1, open: false, extra: false }
      : { screen: 'run', sub: id, n: r.next ?? (v.order?.[id] || [])[0] ?? null };
    render();
  }

  // ---- One item ----
  const NAME = { zait: 'زيت', heart: 'قلب', book: 'كتاب', umbrella: 'شمسية', balloon: 'بالون', tooth: 'سن', pillow: 'مخدة', watch: 'ساعة', tree: 'شجرة', chair: 'كرسي', cow: 'بقرة', mouse: 'فارة', duck: 'بطة', car: 'سيارة', tv: 'تلفزيون', butterfly: 'فراشة', bear: 'دب', sun: 'شمس', house: 'بيت', banana: 'موزة', fish: 'سمكة', elephant: 'فيل', dog: 'كلب', door: 'باب', apple: 'تفاحة', giraffe: 'زرافة', tomato: 'بندورة', horse: 'حصان', rooster: 'ديك', eye: 'عين', moon: 'قمر' };
  const nameOf = k => NAME[k.img.split('/').pop().replace('.webp', '')] || '';
  const RATE = [[0, 'ما بيعمل'], [1, 'أحياناً'], [2, 'دايماً']];
  const SIDE = { U: 'فهم', E: 'تعبير' };
  // The items shown together in the footer: the part, or the age band for the checklists.
  function group(sub, it) {
    if (it.band) { const b = sub.bands.find(x => x.id === it.band); return { list: sub.items.filter(i => i.band === it.band && i.part === it.part || (sub.id === 'early' && i.band === it.band)), word: 'في هذا العمر', label: b ? b.label : '' }; }
    if (sub.rule === 'sound') return { list: sub.items.filter(i => i.part === it.part), word: 'في هذا الجزء' };
    return { list: BM.partItems(sub, it.part), word: 'في هذا الجزء' };
  }
  const order = (n, len) => { let h = 0; for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const a = [...Array(len).keys()]; for (let i = len - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cardHtml = (k, i, tap, picked) => {
    const cls = ['card', `c${Math.min(k.count || 1, 4)}`, k.size || '', picked ? 'picked' : ''].filter(Boolean).join(' ');
    const inner = Array.from({ length: k.count || 1 }, () => `<img src="${esc(k.img)}" alt="" draggable="false">`).join('');  // card labels are review notes («كبير», «المشهد»…): never on the child's screen
    return tap ? `<button type="button" class="${cls}" data-card="${i}" aria-label="الصورة ${i + 1}" aria-pressed="${picked}">${inner}</button>` : `<div class="${cls}" aria-hidden="true">${inner}</div>`;
  };
  const VO = window.BatteryVoice || { text: (s, i) => i.prompt, button: () => '', wire() {}, stop() {} };
  const wordOf = k => 'word-' + k.img.split('/').pop().replace('.webp', '').replace('zait', 'oil');
  // The recorded instruction goes before the first question of a part.
  const introOf = (id, it, ans, sub) => {
    if (sub.items.some(x => x.part === it.part && x.mode === it.mode && x.n !== it.n && ans[x.n] != null)) return null;
    if (id === 'sound') return it.part === 'I' ? null : 'how-' + it.part;
    if (id === 'use') return null;
    return it.mode === 'tap' ? 'how-tap' : it.mode === 'repeat' ? 'how-repeat' : /…؟/.test(it.prompt) ? 'how-finish' : (it.cards || []).length ? 'how-say' : null;
  };
  function renderRun() {
    if (view.sub === 'story') return renderStory();
    const c = child(), v = visit(c, true), id = view.sub, sub = SUB[id], age = ageAt(c, v, id);
    const ans = (v.answers[id] ||= {}), done = (v.order[id] ||= []), r = BM.subtest(id, ans, age);
    if (view.n == null && r.next) view.n = r.next;
    const it = view.n ? BM.item(id, view.n) : null;
    const back = `<button type="button" class="ib" id="toVisit" aria-label="صفحة الزيارة" title="صفحة الزيارة">${icon('back')}</button>`;
    if (!it) { // finished
      $('app').innerHTML = `<header class="bar">${back}<div class="grow"><h1>${esc(sub.title)}</h1><small dir="auto">${esc(c.name)}</small></div></header>
        ${finishHtml(c, v, id, `${r.raw} / ${r.max}`)}<div></div>`;
      wireFinish(c, v, id);
      return;
    }
    const part = sub.parts.find(p => p.id === it.part) || { id: it.part, title: '' }, g = group(sub, it), list = g.list, at = list.findIndex(x => x.n === it.n);
    const mode = it.mode, tap = mode === 'tap', cards = it.cards || [], idx = tap ? order(it.n, cards.length) : cards.map((_, i) => i);
    const pick = v.picks?.[id]?.[it.n], val = ans[it.n], practice = !!it.practice;
    const pos = done.indexOf(it.n), prevN = pos > 0 ? done[pos - 1] : pos < 0 ? done[done.length - 1] : null;
    const fwdN = pos >= 0 && pos < done.length - 1 ? done[pos + 1] : (val != null && r.next && r.next !== it.n ? r.next : null);
    const band = g.label ? ` · العمر <span dir="ltr" class="iso">${esc(g.label)}</span>` : '';
    const small = id === 'early' ? `${SIDE[it.part]}${band}` : `${esc(part.label || part.id)}. ${esc(part.title)}${band}`;
    const howLine = mode === 'rate' ? (it.how ? `كيف بتشوفو: ${esc(it.how)}` : '') : sub.rule === 'sound' ? esc(part.how || '') : mode === 'repeat' ? `الهدف: ${esc(it.structure || '')}` : '';
    const names = sub.rule === 'sound' && tap ? `<div class="names">الصور من اليمين: ${idx.map(i => esc(nameOf(cards[i]))).join('، ')}</div>` : '';
    const tag = practice ? '<span class="tag">تدريب: صحّحلو إذا غلط، ما بينحسب</span>' : '';
    const reveal = it.answer ? `<span class="ans" id="ans" hidden>${esc(it.answer)}</span><button type="button" class="reveal" id="reveal" aria-controls="ans">الجواب</button>` : '';
    const frame = i => !tap || pick !== i ? '' : practice ? (cards[i].target ? ' right' : ' wrong') : ' picked';
    let body = '', score = '<div></div>';
    if (mode === 'rate') {
      const src = v.src?.[id]?.[it.n];
      body = `<div class="ratebox"><div class="big">${esc(it.prompt)}</div><div class="src" role="group" aria-label="مصدر المعلومة"><button type="button" data-src="seen" aria-pressed="${src === 'seen'}">شفتو بالجلسة</button><button type="button" data-src="told" aria-pressed="${src === 'told'}">قالو الأهل</button></div></div>`;
      score = `<div class="rate" role="group" aria-label="التقييم">${RATE.map(([x, l]) => `<button type="button" data-v="${x}" aria-pressed="${val === x}">${l}</button>`).join('')}</div>`;
    } else {
      body = cards.length ? `<div class="cards" id="cards">${idx.map(i => cardHtml(cards[i], i, tap, tap && pick === i).replace('class="card', `class="card${frame(i).replace(' picked', '')}`)).join('')}</div>`
        : `<div class="cards"><div class="question">${esc(it.question || '')}</div></div>`;
      if (mode === 'say') score = `<div class="score" role="group" aria-label="التقييم"><button type="button" class="sbtn plus" data-v="1" aria-label="صح" aria-pressed="${val === 1}">${icon('plus', 2.6)}</button><button type="button" class="sbtn minus" data-v="0" aria-label="خطأ" aria-pressed="${val === 0}">${icon('minus', 2.6)}</button></div>`;
      if (mode === 'repeat') score = `<div class="score" role="group" aria-label="التقييم"><button type="button" class="sbtn plus" data-v="2" aria-label="الجملة كاملة صح" title="الجملة كاملة صح" aria-pressed="${val === 2}">${icon('plus', 2.6)}</button><button type="button" class="sbtn block" data-v="1" aria-label="البنية صح" title="البنية صح" aria-pressed="${val === 1}">${icon('lego', 2)}</button><button type="button" class="sbtn minus" data-v="0" aria-label="خطأ" title="خطأ" aria-pressed="${val === 0}">${icon('minus', 2.6)}</button></div>`;
    }
    $('app').innerHTML = `<header class="bar">${back}<div class="grow"><h1>${esc(sub.title)}</h1><small>${small}</small></div><span class="pill">الإجابات: ${done.length}</span></header>
      <main class="stage">
        ${mode === 'rate' && !howLine ? '<div></div>' : `<div class="tell"><div class="grow">${howLine ? `<div class="how">${howLine}</div>` : ''}${mode === 'rate' ? '' : `<div class="say">${esc(VO.text(id, it, c))}${tag}</div>`}${names}</div>${mode === 'rate' ? '' : VO.button(id, it.n)}${reveal}</div>`}
        ${body}
        ${score}
      </main>
      <footer class="foot"><button type="button" class="arrow" id="prev" aria-label="البند السابق" ${prevN ? '' : 'disabled'}>${icon('back', 2.2)}</button>
        <div class="where"><span>بند ${at + 1} من ${list.length} ${g.word}</span><div class="track"><i style="width:${Math.round(100 * (at + 1) / list.length)}%"></i></div></div>
        <button type="button" class="arrow" id="fwd" aria-label="البند التالي" ${fwdN ? '' : 'disabled'}>${icon('fwd', 2.2)}</button></footer>`;
    fit();
    $('toVisit').onclick = () => { view = { screen: 'visit' }; render(); };
    VO.wire(id, c, id === 'sound' && tap ? idx.map(i => ({ file: wordOf(cards[i]), card: i })) : [], introOf(id, it, ans, sub));
    if ($('reveal')) $('reveal').onclick = () => { const a = $('ans'); a.hidden = false; clearTimeout(renderRun.t); renderRun.t = setTimeout(() => { if ($('ans')) $('ans').hidden = true; }, 3000); };
    $('prev').onclick = () => { if (prevN) { view.n = prevN; render(); } };
    $('fwd').onclick = () => { if (fwdN) { view.n = fwdN; render(); } };
    let lock = false;
    const answer = (value, picked) => {
      if (lock) return; lock = true;
      ans[it.n] = value; if (picked != null) { (v.picks[id] ||= {})[it.n] = picked; }
      if (!done.includes(it.n)) done.push(it.n);
      v.updatedAt = new Date().toISOString(); save(); window.ACECCloud?.changed?.(v.id);
      setTimeout(() => { view.n = BM.subtest(id, ans, age).next; if (view.n == null) party(render); else { if (!practice) visitor(); render(); } }, practice ? 1100 : 380);
    };
    document.querySelectorAll('[data-card]').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.card); document.querySelectorAll('[data-card]').forEach(x => { x.classList.toggle(practice ? (cards[i].target ? 'right' : 'wrong') : 'picked', x === b); x.setAttribute('aria-pressed', x === b); });
      answer(cards[i].target ? 1 : 0, i);
    });
    document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); answer(Number(b.dataset.v)); });
    document.querySelectorAll('[data-src]').forEach(b => b.onclick = () => { const m = ((v.src ||= {})[id] ||= {}); m[it.n] = m[it.n] === b.dataset.src ? null : b.dataset.src; save(); document.querySelectorAll('[data-src]').forEach(x => x.setAttribute('aria-pressed', m[it.n] === x.dataset.src)); });
  }
  // ---- End of a subtest: a friend dances; the next subtest is one tap away (2026-12-21) ----
  const FRIENDS = ['cat', 'dog', 'frog', 'bird'];
  const nextOf = (c, v, id) => BM.forAge(months(c.dob, v.date)).find(x => READY.has(x) && x !== id && !status(c, v, x).done);
  function finishHtml(c, v, id, score) {
    const nextId = nextOf(c, v, id), F = window.SenbFun, friend = F ? F.ART[FRIENDS[(SUB[id].no - 1) % FRIENDS.length]] : '';
    return `<main class="finish">${friend ? `<div class="friend" aria-hidden="true">${friend}</div>` : ''}<h2>أحسنت! انتهى اختبار ${esc(SUB[id].title)}</h2>
      <p class="score">الدرجة الخام <b><bdi dir="ltr">${score}</bdi></b></p>
      <div class="btns">${nextId ? `<button type="button" class="btn main" id="nextSub">الاختبار التالي: ${esc(SUB[nextId].title)}</button>` : `<button type="button" class="btn main" id="toReport">التقرير</button>`}<button type="button" class="btn" id="visitBtn">صفحة الزيارة</button></div></main>`;
  }
  function wireFinish(c, v, id) {
    const nextId = nextOf(c, v, id);
    $('toVisit').onclick = $('visitBtn').onclick = () => { view = { screen: 'visit' }; render(); };
    if ($('nextSub')) $('nextSub').onclick = () => slide(() => open(nextId));
    if ($('toReport')) $('toReport').onclick = () => { view = { screen: 'report' }; render(); };
  }
  // The next subtest comes in behind a random party; without it, it slides in from the reading side.
  function slide(go) {
    if (window.FunTransitions) return window.FunTransitions.play(go); // a random party (assets/fun-transitions.js)
    const app = $('app'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm || !app.animate) return go();
    app.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(18%)', opacity: 0 }], { duration: 220, easing: 'ease-in' }).onfinish = () => {
      go(); app.animate([{ transform: 'translateX(-18%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.3,1)' });
    };
  }
  // A friend visits between items now and then: the same for every answer, so the child never learns right from wrong.
  let since = 0;
  function visitor() { if (++since < 7 || !window.SenbFun) return; since = 0; setTimeout(() => window.SenbFun.surprise(), 450); }
  function party(then) { const F = window.SenbFun; F?.dismiss(); if (!F) return then(); F.celebrate('none', true).then(then); }

  // ---- Narrative: one picture at a time, «علّم» holds only that picture's story parts ----
  function renderStory() {
    const c = child(), v = visit(c, true), sub = SUB.story, a = (v.answers.story ||= {});
    a.parts ||= {}; a.links ||= {}; a.feel ||= {}; a.errors ||= {}; a.q ||= {};
    const st = sub.stories[view.story], sid = st.id, p = view.pic, key = x => `${sid}:${x.pic}:${x.name}`;
    const tabs = (st.model ? [['model', 'أنا بحكي'], ['child', 'الطفل بيعيد']] : [['child', 'الطفل بيحكي']]).concat([['q', 'الأسئلة'], ['sum', 'النتيجة']]);
    const marked = i => st.parts.some(x => x.pic === i && a.parts[key(x)]);
    let body = '';
    if (view.tab === 'model' || view.tab === 'child') {
      const here = st.parts.filter(x => x.pic === p), links = a.links[sid] || [], feel = a.feel[sid] || [];
      let side;
      if (view.tab === 'model') side = `<div class="model"><small>إنت بتقول:</small>${esc(st.model[p - 1])}${VO.button('story', sid + p)}</div>`;
      else if (view.extra) side = `<div class="sheet"><div class="sheet-head"><b>كلمات الربط والمشاعر</b><button type="button" class="ib" id="extraClose" aria-label="إغلاق">${icon('close')}</button></div>
        <div class="lbl">كلمات الربط</div><div class="chips">${sub.links.map(w => `<button type="button" class="chip" data-link="${esc(w)}" aria-pressed="${links.includes(w)}">${esc(w)}</button>`).join('')}</div>
        <div class="lbl">المشاعر والتفكير</div><div class="chips">${sub.feel.map(w => `<button type="button" class="chip" data-feel="${esc(w)}" aria-pressed="${feel.includes(w)}">${esc(w)}</button>`).join('')}</div></div>`;
      else {
        let grp = null, chips = '';
        for (const x of here) { if (x.group !== grp) { chips += `${grp ? '</div>' : ''}<div class="lbl">${esc(x.group)}</div><div class="chips">`; grp = x.group; } chips += `<button type="button" class="chip part" data-part="${esc(key(x))}" aria-pressed="${!!a.parts[key(x)]}">${esc(x.name)}<small>${esc(x.ok)}</small></button>`; }
        side = `<div class="asks"><button type="button" class="chip" data-speak="${st.model ? 'how-retell' : 'how-tell'}">احكيلي القصة</button><button type="button" class="chip" data-speak="how-more">وشو صار كمان؟</button></div><button type="button" class="mark" id="mark" aria-expanded="${view.open}">علّم اللي قالو عن الصورة ${p}</button>
          <div class="markpanel" ${view.open ? '' : 'hidden'}>${chips}${grp ? '</div>' : ''}
          <div class="extra-row"><button type="button" class="chip" id="extra">كلمات الربط والمشاعر (${links.length + feel.length})</button>
          <span class="errs"><button type="button" class="sbtn small plus" id="err" aria-label="خطأ قواعد واحد زيادة">${icon('plus', 2.6)}</button>أخطاء القواعد: <b>${a.errors[sid] || 0}</b></span></div></div>`;
      }
      body = `<main class="story"><div class="pic"><img src="${esc(st.pictures[p - 1])}" alt="الصورة ${p}"></div><div class="side">${side}</div></main>
        <footer class="foot"><button type="button" class="arrow" id="prev" aria-label="الصورة السابقة" ${p === 1 ? 'disabled' : ''}>${icon('back', 2.2)}</button>
        <div class="dots">${st.pictures.map((_, i) => `<button type="button" class="dot${view.tab === 'child' && marked(i + 1) ? ' done' : ''}" data-pic="${i + 1}" aria-current="${i + 1 === p}" aria-label="الصورة ${i + 1}">${i + 1}</button>`).join('')}</div>
        <button type="button" class="arrow" id="fwd" aria-label="الصورة التالية" ${p === st.pictures.length ? 'disabled' : ''}>${icon('fwd', 2.2)}</button></footer>`;
    } else if (view.tab === 'q') {
      body = `<main class="story qs"><p class="hint">بعد ما يخلّص القصة: + صح، − غلط.</p>${st.questions.map(q => `<div class="q">${VO.button('story', q.n)}<div class="t">${esc(q.prompt)}<small>${esc(q.answer)}</small></div>
        <button type="button" class="sbtn small plus" data-q="${q.n}" data-qv="1" aria-label="صح" aria-pressed="${a.q[q.n] === 1}">${icon('plus', 2.6)}</button><button type="button" class="sbtn small minus" data-q="${q.n}" data-qv="0" aria-label="خطأ" aria-pressed="${a.q[q.n] === 0}">${icon('minus', 2.6)}</button></div>`).join('')}</main><div></div>`;
    } else {
      const r = BM.storyScore(sub, st, a), lvl = { complete: 'كاملة', incomplete: 'ناقصة', sequence: 'تسلسل فقط' };
      body = `<main class="story sum"><div class="tiles">
        <div><span>أجزاء القصة</span><b dir="ltr">${r.parts} / ${r.partsMax}</b></div>
        ${r.episodes.map(e => `<div><span>${esc(e.group)}</span><b>${lvl[e.level]}</b></div>`).join('')}
        <div><span>كلمات الربط</span><b>${r.links}</b></div><div><span>المشاعر والتفكير</span><b>${r.feel}</b></div><div><span>أخطاء القواعد</span><b>${r.errors}</b></div>
        <div><span>الأسئلة</span><b dir="ltr">${r.questions} / ${r.questionsMax}</b></div></div>
        <div class="btns">${view.story < sub.stories.length - 1 ? `<button type="button" class="btn main" id="nextStory">القصة التالية</button>` : nextOf(c, v, 'story') ? `<button type="button" class="btn main" id="nextSub">الاختبار التالي: ${esc(SUB[nextOf(c, v, 'story')].title)}</button>` : `<button type="button" class="btn main" id="toReport">التقرير</button>`}<button type="button" class="btn" id="visitBtn">صفحة الزيارة</button></div></main><div></div>`;
    }
    $('app').innerHTML = `<header class="bar"><button type="button" class="ib" id="toVisit" aria-label="صفحة الزيارة" title="صفحة الزيارة">${icon('back')}</button>
      <div class="grow"><h1>${esc(sub.title)}: «${esc(st.title)}»</h1><small>القصة ${view.story + 1} من ${sub.stories.length}</small></div>
      <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${view.tab === k}">${l}</button>`).join('')}</div></header>${body}`;
    VO.wire('story', c);
    const go = patch => { Object.assign(view, patch); render(); };
    const keep = () => { v.updatedAt = new Date().toISOString(); save(); window.ACECCloud?.changed?.(v.id); };
    $('toVisit').onclick = () => go({ screen: 'visit' });
    document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => go({ tab: b.dataset.tab, open: false, extra: false }));
    document.querySelectorAll('[data-pic]').forEach(b => b.onclick = () => go({ pic: Number(b.dataset.pic), open: false, extra: false }));
    if ($('prev')) $('prev').onclick = () => go({ pic: Math.max(1, p - 1), open: false, extra: false });
    if ($('fwd')) $('fwd').onclick = () => go({ pic: Math.min(st.pictures.length, p + 1), open: false, extra: false });
    if ($('mark')) $('mark').onclick = () => go({ open: !view.open });
    if ($('extra')) $('extra').onclick = () => go({ extra: true });
    if ($('extraClose')) $('extraClose').onclick = () => go({ extra: false, open: true });
    if ($('err')) $('err').onclick = () => { a.errors[sid] = (a.errors[sid] || 0) + 1; keep(); render(); };
    document.querySelectorAll('[data-part]').forEach(b => b.onclick = () => { const k = b.dataset.part; if (a.parts[k]) delete a.parts[k]; else a.parts[k] = 1; keep(); render(); });
    const toggle = (box, w) => { const l = (a[box][sid] ||= []), i = l.indexOf(w); if (i >= 0) l.splice(i, 1); else l.push(w); keep(); render(); };
    document.querySelectorAll('[data-link]').forEach(b => b.onclick = () => toggle('links', b.dataset.link));
    document.querySelectorAll('[data-feel]').forEach(b => b.onclick = () => toggle('feel', b.dataset.feel));
    document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { a.q[b.dataset.q] = Number(b.dataset.qv); keep(); render(); });
    if ($('nextStory')) $('nextStory').onclick = () => { const n = sub.stories[view.story + 1]; go({ story: view.story + 1, tab: n.model ? 'model' : 'child', pic: 1, open: false, extra: false }); };
    if ($('visitBtn')) $('visitBtn').onclick = () => go({ screen: 'visit' });
    if ($('nextSub')) $('nextSub').onclick = () => slide(() => open(nextOf(c, v, 'story')));
    if ($('toReport')) $('toReport').onclick = () => go({ screen: 'report' });
  }

  // Cards as big as the stage allows, all in one row.
  function fit() {
    const box = $('cards'); if (!box) return;
    const kids = [...box.children], n = kids.length, gap = 14, wt = k => k.classList.contains('scene') ? 1.6 : k.classList.contains('help') ? 0.7 : 1;
    const sum = kids.reduce((a, k) => a + wt(k), 0) || 1, r = box.getBoundingClientRect();
    let s = Math.min((r.width - gap * (n - 1)) / sum, r.height, 340), cols = 0;
    // Narrow screens: two rows of plain pictures when that makes them bigger.
    if (n > 2 && kids.every(k => wt(k) === 1)) { const c = Math.ceil(n / 2), s2 = Math.min((r.width - gap * (c - 1)) / c, (r.height - gap) / 2, 340); if (s2 > s) { s = s2; cols = c; } }
    box.classList.toggle('two', cols > 0); box.style.setProperty('--cols', cols || n);
    box.style.setProperty('--s', `${Math.floor(Math.max(60, s))}px`); box.style.setProperty('--gap', `${gap}px`);
  }
  addEventListener('resize', () => { if (view.screen === 'run') fit(); });

  window.BatteryApp = { store: () => store, child, visit, save, render, ageAt, months, uid, open: id => { store.activeChild = id; save(); view = { screen: 'visit' }; render(); }, show: (sub, n) => { view = { screen: 'run', sub, n }; render(); }, report: () => { view = { screen: 'report' }; render(); } };
  render();
})();
