/* «الكلمات الأولى | First words» (2026-12-22): our own early-vocabulary test for 8–30 months, beside the battery.
   The list is our own (Levantine Arabic and English, assets/words-data.js), not the MB-CDI: the CDI words and name are
   copyrighted. Two ways, chosen on the child's page:
   - «قائمة الأهل»: one word group per screen. Level I (8–18 months): tap once = understands, twice = understands and
     says, a third time clears it. Level II (16–30 months): one tap = says; then «does the child combine two words?».
   - «اختبار الطفل»: blocks of 10 words until the level's list ends (decided 2026-12-22, the user's design):
     1. naming first: one big picture, «شو هاد؟», the therapist taps + or − (the child's own forms count);
     2. showing: the 10 pictures one by one with the word, twice, spoken by the recorded voice (2026-12-30; Google AI Studio, the speaker
        button says it again). Naming stays silent;
     3. understanding: 4 pictures of the block, «وين …؟», the child taps; each word comes twice with the pictures moved
        and counts only when both are right (a guess passes 1 time in 16). Understanding here is «after showing»
        (dynamic assessment), which is why naming comes first.
   Level I has 90 words and Level II 100, so the blocks come out even. Children and visits are kept on this device
   with the battery's children (same storage key), as child.words. Every screen fits one iPad screen.
   Saving to the case file and research: assets/words-cloud.js. Report: assets/words-report.js. */
(() => {
  'use strict';
  const D = window.WORDS_DATA;
  const DEMO = location.protocol === 'file:' || new URLSearchParams(location.search).has('demo');
  const KEY = DEMO ? 'ac-ec-battery-demo' : 'ac-ec-cases-v1';
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = {
    home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>', back: '<path d="M9 6l6 6-6 6"/>', fwd: '<path d="M15 6l-6 6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', check: '<path d="M5 13l4 4 10-11"/>',
    list: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/>',
    child: '<circle cx="12" cy="7" r="3"/><path d="M6 21v-3a6 6 0 0 1 12 0v3"/>',
    sound: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
    undo: '<path d="M9 14l-4-4 4-4"/><path d="M5 10h9a5 5 0 0 1 0 10h-3"/>'
  };
  const icon = (k, w = 1.8) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => iso(new Date());
  const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  const months = (from, to) => { if (!from || !to) return null; const a = new Date(from), b = new Date(to); let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (b.getDate() < a.getDate()) m--; return m < 0 ? null : m; };
  // Corrected age for babies born before 37 weeks, until 24 months (as the battery does).
  const corrected = (age, weeks) => age == null || !weeks || weeks >= 37 || age >= 24 ? age : Math.max(0, age - Math.round((40 - weeks) / 4.345));
  const monthsAr = m => m === 1 ? 'شهر' : m === 2 ? 'شهران' : m <= 10 ? `${m} أشهر` : `${m} شهراً`;
  const say = text => { const t = $('toast'); if (!t) return; t.textContent = text; t.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => { t.hidden = true; }, 3500); };

  // ---- Store (shared with the battery) ----
  function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && Array.isArray(v.children)) return v; } catch { /* empty */ } return { children: [], activeChild: null }; }
  let store = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { say('تعذّر الحفظ على هذا الجهاز.'); } };
  if (DEMO && !store.children.some(c => c.id === 'demoW')) {
    const d = new Date(); d.setMonth(d.getMonth() - 22);
    store.children.push({ id: 'demoW', name: 'سارة', dob: iso(d), assessments: [] }); save();
  }
  const child = () => store.children.find(c => c.id === store.activeChild) || null;
  const ageOf = (c, date) => corrected(months(c.dob, date || today()), c.weeks);
  const levelFor = age => age != null && age < 17 ? 1 : 2;
  function visit(c, make) {
    c.words ||= [];
    let v = c.words.find(x => x.date === today());
    if (!v && make) {
      const last = c.words.slice().sort((a, b) => a.date.localeCompare(b.date)).pop();
      v = { id: uid(), date: today(), level: levelFor(ageOf(c)), lang: last?.lang || 'ar', parent: { marks: {}, combine: null, seen: [] }, tests: {} };
      c.words.push(v); save();
    }
    return v || c.words.slice().sort((a, b) => a.date.localeCompare(b.date)).pop() || null;
  }
  const listOf = v => D.items.filter(x => x.lv.includes(String(v.level)));
  const cats = v => Object.keys(D.cats).filter(k => listOf(v).some(x => x.cat === k));
  const wordOf = (x, v) => v.lang === 'en' ? x.en : x.ar;
  // The question that fits each word («مين عم ينام؟», «مين عم يقول لأ؟»), in assets/words-ask.js with the word as it is shown.
  const ASK = window.WORDS_ASK, askOf = (x, v) => ASK[x.id][v.lang === 'en' ? 'eq' : 'q'], showOf = (x, v) => ASK[x.id][v.lang === 'en' ? 'ew' : 'w'];
  const nameAsk = (x, v) => { const en = v.lang === 'en', k = x.id[0]; if (x.id === 'r4') return en ? 'What happened to the food?' : 'شو صار بالأكل؟';
    return k === 's' ? (en ? 'What does it say?' : x.id === 's5' ? 'شو بتعمل السيارة؟' : 'شو بيقول؟') : k === 'r' ? (en ? 'What is he saying?' : 'شو عم يقول؟') : k === 'p' ? (en ? 'Who is this?' : 'مين هاد؟')
      : k === 'v' ? (en ? 'What is he doing?' : 'شو عم يعمل؟') : k !== 'd' ? (en ? 'What is this?' : 'شو هاد؟') : /^d(9|1[012])$/.test(x.id) ? (en ? 'Where is it?' : x.id === 'd9' || x.id === 'd10' ? 'وين الدودة؟' : 'وين البنت؟')
      : /^d1[34]$/.test(x.id) ? (en ? 'What is she saying?' : 'شو عم تقول؟') : (en ? 'What is it like?' : { d1: 'كيف هالدبدوب؟', d2: 'كيف هالدبدوب؟', d3: 'كيف الكاسة؟', d4: 'كيف المي؟' }[x.id] || 'كيف الولد؟'); };
  // Pictures that would both answer the question are never shown together (checked 2026-12-30).
  const GIRLS = ['d11', 'd12', 'd13', 'd14'], NOT_WITH = { d1: ['d2'], d2: ['d1'], d6: ['d7', 'd8', ...GIRLS], d7: ['d5', 'd6', ...GIRLS], v10: ['v11'], v11: ['v10'] };
  const clash = (target, other) => (NOT_WITH[target] || []).includes(other);
  const blocksOf = v => { const l = listOf(v), out = []; for (let i = 0; i < l.length; i += 10) out.push(l.slice(i, i + 10)); return out; };
  const testOf = v => ((v.tests ||= {})[v.level] ||= { block: 0, phase: 'name', i: 0, name: {}, comp: {}, done: false });
  const touched = v => { v.updatedAt = new Date().toISOString(); save(); window.WordsCloud?.changed?.(v.id); };

  const pic = x => `images/words/${x.id}.webp`;

  // ---- Seeded shuffle, so a trial keeps its pictures when the page is opened again ----
  const seed = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return () => (h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296; };
  const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Each word of the block twice, never the same word twice in a row.
  function trials(v, b, block) {
    const rnd = seed(`${v.id}|${v.level}|${b}`), ids = block.map(x => x.id);
    for (let tries = 0; tries < 50; tries++) { const o = shuffle([...ids, ...ids], rnd); if (o.every((x, i) => i === 0 || o[i - 1] !== x)) return o; }
    return [...shuffle(ids, rnd), ...shuffle(ids, rnd)];
  }
  function options(v, b, k, target, block) {
    const rnd = seed(`${v.id}|${v.level}|${b}|${k}`), others = shuffle(block.filter(x => x.id !== target && !clash(target, x.id)), rnd).slice(0, 3);
    return shuffle([block.find(x => x.id === target), ...others], rnd);
  }

  // The recorded voice: the word while it is shown, and the question in the understanding step (sounds/words).
  // Clips are loaded whole first (iPhone and iPad do not play a cached file by its address), a block ahead of time,
  // so that they start inside the tap.
  const voice = new Audio(), clips = new Map(); let said = '';
  const clip = (x, v, kind) => `${v.lang === 'en' ? 'en-' : ''}${kind}-${x.id}.m4a`;
  const fetchClip = f => { if (!clips.has(f)) clips.set(f, fetch('sounds/words/' + f).then(r => { if (!r.ok) throw Error(f); return r.blob(); }).then(b => { const u = URL.createObjectURL(b); clips.set(f, u); return u; }).catch(() => { clips.delete(f); return ''; })); return clips.get(f); };
  const hush = () => { voice.pause(); said = ''; };
  function speak(x, v, kind, again) {
    const f = clip(x, v, kind), key = `${f}|${testOf(v).i}`; if (!again && said === key) return; said = key; voice.pause();
    const start = u => { if (!u || said !== key) return; voice.src = u; voice.play().catch(() => { /* the speaker button is there */ }); }, u = fetchClip(f);
    if (typeof u === 'string') start(u); else u.then(start);
  }

  let view = { screen: 'home' };
  const go = patch => { view = { ...view, ...patch }; render(); };
  const render = () => ({ home: renderHome, start: renderStart, parent: renderParent, combine: renderCombine, name: renderTest, show: renderTest, comp: renderTest, rest: renderTest, report: renderReport })[view.screen]();

  // ---- Home: the children on this device ----
  function renderHome() {
    const list = store.children.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));
    $('app').innerHTML = `<header class="bar"><img src="icons/logo.webp" alt=""><div class="grow"><h1>الكلمات الأولى</h1><small>قائمة كلمات بالصور · من 8 إلى 30 شهراً</small></div><a class="btn" href="index.html">بطارية اللغة</a></header>
      <main class="home"><section class="panel"><h2>الأطفال</h2>
      ${list.length ? `<div class="kids">${list.map(c => { const n = (c.words || []).length;
        return `<button type="button" class="kid" data-kid="${esc(c.id)}"><span class="av">${esc(String(c.name).trim()[0] || '')}</span><span><b dir="auto">${esc(c.name)}</b><small>${n ? (n === 1 ? 'زيارة واحدة' : n === 2 ? 'زيارتان' : n + ' زيارات') : 'لا زيارات بعد'}</small></span></button>`; }).join('')}</div>`
        : '<p class="empty">لا يوجد أطفال بعد. افتح الطفل من لوحة العيادة («تقييم جديد»).</p>'}</section></main><div></div>`;
    document.querySelectorAll('[data-kid]').forEach(b => b.onclick = () => { store.activeChild = b.dataset.kid; save(); go({ screen: 'start' }); });
  }

  // ---- The child's page: choose the list or the child test ----
  function parentState(v) {
    const done = (v.parent?.seen || []).filter(k => cats(v).includes(k)).length, n = cats(v).length;
    const marked = listOf(v).filter(x => v.parent?.marks?.[x.id]).length;
    return done ? (done >= n ? `انتهت · ${marked} كلمة محددة` : `${done} من ${n} مجموعات`) : 'لم تبدأ';
  }
  function testState(v) {
    const t = testOf(v), n = blocksOf(v).length;
    if (t.done) return 'انتهى';
    return t.block || t.i || t.phase !== 'name' ? `المجموعة ${t.block + 1} من ${n}` : 'لم يبدأ';
  }
  function renderStart() {
    const c = child(); if (!c) return go({ screen: 'home' });
    const v = visit(c, true), age = ageOf(c, v.date);
    const lvl = n => `<button type="button" data-level="${n}" aria-pressed="${v.level === n}">${n === 1 ? 'المستوى الأول · 8–18 شهراً' : 'المستوى الثاني · 16–30 شهراً'}</button>`;
    const lng = (k, l) => `<button type="button" data-lang="${k}" aria-pressed="${v.lang === k}">${l}</button>`;
    $('app').innerHTML = `<header class="bar"><button type="button" class="ib" id="home" aria-label="الأطفال" title="الأطفال">${icon('home')}</button>
      <div class="grow"><h1 dir="auto">${esc(c.name)}</h1><small>${age == null ? 'لا يوجد تاريخ ميلاد' : `العمر ${monthsAr(age)}`} · زيارة <bdi dir="ltr">${esc(v.date.split('-').reverse().join('/'))}</bdi></small></div>${window.WordsCloud?.button?.(c) || ''}</header>
      <main class="wstart">
        <div class="modes">
          <button type="button" class="mode" id="mParent">${icon('list', 1.6)}<b>قائمة الأهل</b><small>الأهل يحددون ما يفهمه الطفل وما يقوله</small><span class="st">${esc(parentState(v))}</span></button>
          <button type="button" class="mode" id="mTest">${icon('child', 1.6)}<b>اختبار الطفل</b><small>تسمية، ثم عرض الكلمات، ثم الفهم · 10 صور كل مرة</small><span class="st">${esc(testState(v))}</span></button>
        </div>
        <div class="opts"><button type="button" class="btn" id="older">2½–12 سنة: اختبار المفردات</button><div class="seg" role="group" aria-label="المستوى">${lvl(1)}${lvl(2)}</div>
          <div class="seg" role="group" aria-label="لغة القائمة">${lng('ar', 'العربية')}${lng('en', 'English')}</div></div>
        <p class="hint">${v.level === 1 ? 'المستوى الأول: 90 كلمة.' : 'المستوى الثاني: 100 كلمة وسؤال الجمع بين كلمتين.'} القائمة الإنجليزية لطفل يتكلم الإنجليزية، ولها معاييرها الخاصة.</p>
      </main>
      <footer class="foot"><span class="grow2">${window.WordsCloud?.typicalPill?.(c) || ''}</span><button type="button" class="btn main" id="report">التقرير</button></footer>`;
    $('home').onclick = () => go({ screen: 'home' });
    $('mParent').onclick = () => { const seen = v.parent.seen || [], k = cats(v).find(x => !seen.includes(x)) || cats(v)[0]; go({ screen: 'parent', cat: k }); };
    $('mTest').onclick = () => { const t = testOf(v); if (t.done) return go({ screen: 'report' }); go({ screen: t.phase }); };
    $('older').onclick = () => { save(); location.href = 'vocab.html' + (DEMO ? '?demo' : '') + '#child'; };
    $('report').onclick = () => go({ screen: 'report' });
    document.querySelectorAll('[data-level]').forEach(b => b.onclick = () => { v.level = Number(b.dataset.level); touched(v); render(); });
    document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { v.lang = b.dataset.lang; touched(v); render(); });
    window.WordsCloud?.facts?.(c);
  }

  // ---- Parents' list: one group per screen ----
  const TAG = { 1: 'يفهم', 2: 'يفهم ويقول' };
  function renderParent() {
    const c = child(), v = visit(c, true), ks = cats(v), k = ks.includes(view.cat) ? view.cat : ks[0], at = ks.indexOf(k);
    const items = listOf(v).filter(x => x.cat === k), marks = v.parent.marks;
    (v.parent.seen ||= []); if (!v.parent.seen.includes(k)) { v.parent.seen.push(k); save(); }
    const tag = m => !m ? '' : v.level === 2 ? 'يقول' : TAG[m];
    $('app').innerHTML = `<header class="bar"><button type="button" class="ib" id="toStart" aria-label="صفحة الطفل" title="صفحة الطفل">${icon('back')}</button>
      <div class="grow"><h1>${esc(D.cats[k][0])}</h1><small>${v.level === 1 ? 'ضغطة: يفهم · ضغطتان: يفهم ويقول · ثلاث: إلغاء' : 'ضغطة: يقول · ضغطة ثانية: إلغاء'}</small></div>
      <span class="pill">${v.level === 1 ? 'المستوى الأول' : 'المستوى الثاني'}</span></header>
      <main class="stage"><div class="wgrid" id="wgrid" style="--n:${items.length}">${items.map(x => { const m = marks[x.id] || 0;
        return `<button type="button" class="wcard${m === 1 ? ' u' : m === 2 ? ' s' : ''}" data-w="${x.id}" aria-pressed="${!!m}" aria-label="${esc(wordOf(x, v))}${m ? ': ' + tag(m) : ''}"><img src="${pic(x)}" alt="" draggable="false"><b dir="auto">${esc(wordOf(x, v))}</b>${m ? `<span class="tag">${tag(m)}</span>` : ''}</button>`; }).join('')}</div></main>
      <footer class="foot"><button type="button" class="arrow" id="prev" aria-label="المجموعة السابقة" ${at ? '' : 'disabled'}>${icon('back', 2.2)}</button>
        <div class="where"><span>المجموعة ${at + 1} من ${ks.length}</span><div class="track"><i style="width:${Math.round(100 * (at + 1) / ks.length)}%"></i></div></div>
        <button type="button" class="arrow" id="fwd" aria-label="${at < ks.length - 1 ? 'المجموعة التالية' : 'إنهاء'}">${icon(at < ks.length - 1 ? 'fwd' : 'check', 2.2)}</button></footer>`;
    fitGrid();
    $('toStart').onclick = () => go({ screen: 'start' });
    $('prev').onclick = () => at && slide(() => go({ cat: ks[at - 1] }), -1);
    $('fwd').onclick = () => at < ks.length - 1 ? slide(() => go({ cat: ks[at + 1] }), 1) : v.level === 2 ? go({ screen: 'combine' }) : party(() => go({ screen: 'start' }));
    document.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
      const id = b.dataset.w, m = marks[id] || 0, n = v.level === 2 ? (m ? 0 : 2) : (m + 1) % 3;
      if (n) marks[id] = n; else delete marks[id];
      touched(v); render();
    });
  }
  function renderCombine() {
    const c = child(), v = visit(c, true), val = v.parent.combine;
    const opt = (k, l) => `<button type="button" data-comb="${k}" aria-pressed="${val === k}">${l}</button>`;
    $('app').innerHTML = `<header class="bar"><button type="button" class="ib" id="toStart" aria-label="صفحة الطفل" title="صفحة الطفل">${icon('back')}</button><div class="grow"><h1>الجمع بين كلمتين</h1><small>المستوى الثاني</small></div></header>
      <main class="wq"><h2>هل بدأ يجمع كلمتين معاً؟</h2><p class="hint">مثل «بابا راح»، «كمان مي»، «طابة كبيرة».</p>
        <div class="rate" role="group" aria-label="الجمع بين كلمتين">${opt('not', 'لسّا')}${opt('some', 'أحياناً')}${opt('often', 'كثيراً')}</div></main>
      <footer class="foot"><button type="button" class="arrow" id="prev" aria-label="المجموعة السابقة">${icon('back', 2.2)}</button><div class="where"></div><button type="button" class="btn main" id="done" ${val ? '' : 'disabled'}>التقرير</button></footer>`;
    $('toStart').onclick = () => go({ screen: 'start' });
    $('prev').onclick = () => go({ screen: 'parent', cat: cats(v).slice(-1)[0] });
    $('done').onclick = () => party(() => go({ screen: 'report' }));
    document.querySelectorAll('[data-comb]').forEach(b => b.onclick = () => { v.parent.combine = b.dataset.comb; touched(v); render(); });
  }

  // ---- Child test: naming → showing → understanding, 10 words at a time ----
  function renderTest() {
    const c = child(), v = visit(c, true), t = testOf(v), bl = blocksOf(v), block = bl[t.block];
    if (!block) { t.done = true; save(); return go({ screen: 'report' }); }
    if (view.screen !== t.phase) view.screen = t.phase;
    const n = block.length, head = (title, sub) => `<header class="bar"><button type="button" class="ib" id="toStart" aria-label="صفحة الطفل" title="صفحة الطفل">${icon('back')}</button>
      <div class="grow"><h1 dir="auto">${title}</h1><small>${sub}</small></div><span class="pill">المجموعة ${t.block + 1} من ${bl.length}</span></header>`;
    const foot = (label, k, total, undo) => `<footer class="foot"><button type="button" class="arrow" id="undo" aria-label="الرجوع خطوة" title="الرجوع خطوة" ${undo ? '' : 'disabled'}>${icon('undo', 2)}</button>
      <div class="where"><span>${label} ${Math.min(k + 1, total)} من ${total}</span><div class="track"><i style="width:${Math.round(100 * k / total)}%"></i></div></div><span class="arrow ghost" aria-hidden="true"></span></footer>`;
    let html = '';
    // Between blocks (2026-12-22): a friend dances and balloons fly; the next block comes in behind a random party.
    if (t.phase === 'rest') {
      const F = window.SenbFun, friend = F ? F.ART[FRIENDS[(t.block - 1) % FRIENDS.length]] : '';
      $('app').innerHTML = `<header class="bar"><button type="button" class="ib" id="toStart" aria-label="صفحة الطفل" title="صفحة الطفل">${icon('back')}</button><div class="grow"><h1 dir="auto">${esc(c.name)}</h1><small>استراحة قصيرة</small></div><span class="pill">المجموعة ${t.block + 1} من ${bl.length}</span></header>
        <main class="finish">${friend ? `<div class="friend" aria-hidden="true">${friend}</div>` : ''}<h2>أحسنت! انتهت المجموعة ${t.block} من ${bl.length}</h2>
        <div class="btns"><button type="button" class="btn main" id="nextBlock">المجموعة التالية</button><button type="button" class="btn" id="later">نكمل لاحقاً</button></div></main><div></div>`;
      $('toStart').onclick = $('later').onclick = () => go({ screen: 'start' });
      $('nextBlock').onclick = () => { t.phase = 'name'; t.i = 0; touched(v); slide(() => go({ screen: 'name' })); };
      if (!view.cheered) { view.cheered = true; F?.celebrate?.('none', false); }
      return;
    }
    view.cheered = false;
    if (t.phase === 'name') {
      const x = block[t.i];
      html = head(esc(nameAsk(x, v)), `الكلمة: <b dir="auto">${esc(wordOf(x, v))}</b>`) +
        `<main class="stage"><div class="one"><img src="${pic(x)}" alt="" draggable="false"></div>
        <div class="score" role="group" aria-label="التقييم"><button type="button" class="sbtn plus" data-v="1" aria-label="سمّاها">${icon('plus', 2.6)}</button><button type="button" class="sbtn minus" data-v="0" aria-label="لم يسمّها">${icon('minus', 2.6)}</button></div><p class="hint mid">تُقبل كلمة الطفل الخاصة</p></main>` +
        foot('التسمية', t.i, n, t.i > 0 || t.block > 0);
    } else if (t.phase === 'show') {
      const x = block[t.i % n];
      html = head('العرض', `الصورة والكلمة · المرة ${t.i < n ? 'الأولى' : 'الثانية'}`) +
        `<main class="stage"><div class="one show"><img src="${pic(x)}" alt="" draggable="false"><b dir="auto">${esc(showOf(x, v))}</b></div>
        <div class="score say"><button type="button" class="sbtn hearit" id="hear" aria-label="اسمع الكلمة">${icon('sound', 2)}</button><button type="button" class="btn main" id="next">التالي</button></div></main>` +
        foot('العرض', t.i, 2 * n, t.i > 0);
    } else {
      const order = trials(v, t.block, block), k = t.i, target = order[k], x = block.find(y => y.id === target), opts = options(v, t.block, k, target, block);
      html = head('الفهم', 'الطفل يضغط على الصورة') +
        `<main class="stage"><div class="four" id="four">${opts.map(o => `<button type="button" class="wcard" data-pick="${o.id}" aria-label="صورة"><img src="${pic(o)}" alt="" draggable="false"></button>`).join('')}</div>
        <div class="score say"><button type="button" class="sbtn hearit" id="hear" aria-label="اسمع السؤال">${icon('sound', 2)}</button><p class="asking" dir="auto">${esc(askOf(x, v))}</p></div></main>` +
        foot('الفهم', k, order.length, k > 0);
    }
    $('app').innerHTML = html;
    const heard = t.phase === 'show' ? [block[t.i % n], 'w'] : t.phase === 'comp' ? [block.find(y => y.id === trials(v, t.block, block)[t.i]), 'q'] : null;
    block.forEach(y => { fetchClip(clip(y, v, 'w')); fetchClip(clip(y, v, 'q')); });
    if (heard) { speak(heard[0], v, heard[1]); $('hear').onclick = () => speak(heard[0], v, heard[1], true); } else hush();
    $('toStart').onclick = () => { hush(); go({ screen: 'start' }); };
    const next = () => { touched(v); render(); };
    if (t.phase === 'name') {
      document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
        t.name[block[t.i].id] = Number(b.dataset.v); t.i++;
        if (t.i >= n) { t.phase = 'show'; t.i = 0; }
        next();
      });
      $('undo').onclick = () => { if (t.i > 0) { t.i--; delete t.name[block[t.i].id]; } else if (t.block > 0) return; next(); };
    } else if (t.phase === 'show') {
      const x = block[t.i % n];
      $('next').onclick = () => { t.i++; if (t.i >= 2 * n) { t.phase = 'comp'; t.i = 0; } next(); };
      $('undo').onclick = () => { if (t.i > 0) t.i--; next(); };
    } else {
      const order = trials(v, t.block, block), target = order[t.i];
      let lock = false;
      document.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => {
        if (lock) return; lock = true; b.classList.add('picked');
        (t.comp[target] ||= []).push(b.dataset.pick === target ? 1 : 0); t.i++;
        setTimeout(() => {
          if (t.i >= order.length) {
            t.block++; t.i = 0;
            if (t.block >= bl.length) { t.phase = 'name'; t.done = true; touched(v); return party(() => go({ screen: 'report' })); }
            t.phase = 'rest'; touched(v); return go({ screen: 'rest' });
          }
          visitor(); next();
        }, 380);
      });
      $('undo').onclick = () => { if (t.i > 0) { t.i--; t.comp[order[t.i]]?.pop(); } next(); };
    }
  }

  // ---- Report (assets/words-report.js) ----
  function renderReport() {
    const c = child(); if (!c) return go({ screen: 'home' });
    window.SenbFun?.dismiss();
    const v = visit(c, false); if (!v) return go({ screen: 'start' });
    window.WordsReport.render($('app'), c, v, { listOf, blocksOf, ageOf, back: () => go({ screen: 'start' }) });
    window.WordsCloud?.changed?.(v.id, true);
  }

  // Cards as big as the stage allows (parents' list).
  function fitGrid() {
    const g = $('wgrid'); if (!g) return;
    const n = g.children.length, box = g.parentElement, cs = getComputedStyle(box), gap = 12;
    const r = { width: box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), height: box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) };
    let best = { s: 0, cols: 4 };
    for (let cols = 2; cols <= 8; cols++) { const rows = Math.ceil(n / cols), s = Math.min((r.width - gap * (cols - 1)) / cols, (r.height - gap * (rows - 1)) / rows / 1.18); if (s > best.s) best = { s, cols }; }
    g.style.setProperty('--cols', best.cols); g.style.setProperty('--s', `${Math.floor(Math.min(best.s, 230))}px`);
  }
  addEventListener('resize', () => { if (view.screen === 'parent') fitGrid(); });

  // Fun from the battery: a random party between blocks, a friend now and then, a party at the end.
  function slide(then, dir = 1) {
    if (window.FunTransitions && dir > 0 && view.screen !== 'parent') return window.FunTransitions.play(then);
    const app = $('app'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm || !app.animate) return then();
    app.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${dir * 14}%)`, opacity: 0 }], { duration: 180, easing: 'ease-in' }).onfinish = () => {
      then(); app.animate([{ transform: `translateX(${-dir * 14}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.2,.8,.3,1)' });
    };
  }
  const FRIENDS = ['cat', 'dog', 'frog', 'bird', 'butterfly'];
  let since = 0;
  function visitor() { if (++since < 7 || !window.SenbFun) return; since = 0; setTimeout(() => window.SenbFun.surprise(), 450); }
  function party(then) { hush(); const F = window.SenbFun; F?.dismiss(); if (!F) return then(); F.celebrate('none', true).then(then); }

  window.WordsApp = { store: () => store, child, visit, save, render, ageOf, months, uid, listOf, blocksOf, testOf, data: D,
    open: id => { store.activeChild = id; save(); go({ screen: 'start' }); } };
  render();
})();
