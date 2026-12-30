/* «اختبار المفردات» (2026-12-30): our own vocabulary test for 2:6–12:11, after the first-words list (8–30 months).
   Ten short parts, approved by the user: naming, pointing, new (invented) words, odd one out, opposites, meanings,
   words in a minute, same meaning, school Arabic (scored apart), words with two meanings. Items: assets/vocab-data.js.
   - Start, step back and stop: the battery's approved rule (assets/battery-model.js, runPart): start at the child's age;
     a miss in the first 3 goes back until 3 in a row are right; stop after 5 misses in a row.
   - «القصير» = naming, pointing and new words; «الكامل» = every part from the child's age. A part above the age can
     still be opened by hand. Everything is saved after each answer, so the test can stop and go on another day.
   - A child who reads must not read the accepted answer: from 6:0 (or with no birth date) it is hidden until the
     therapist presses the eye, and hidden again on the next item.
   - The recorded voice asks each question (assets/clip-voice.js, sounds/vocab); the speaker button says it again. In
     naming it speaks only when the button is pressed, and never says the word.
   - The child never sees right or wrong. The new-words part waits for its pictures (VOCAB part 'fresh', ready).
   Children and visits are kept with the battery's children (same storage key), as child.vocab.
   Report: assets/vocab-report.js. Case file and research: assets/words-cloud.js with window.CLOUD_FORM. */
(() => {
  'use strict';
  const V = window.VOCAB, M = window.BatteryModel;
  const DEMO = location.protocol === 'file:' || new URLSearchParams(location.search).has('demo');
  const KEY = DEMO ? 'ac-ec-battery-demo' : 'ac-ec-cases-v1';
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = {
    home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>', back: '<path d="M9 6l6 6-6 6"/>', check: '<path d="M5 13l4 4 10-11"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    sound: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
    undo: '<path d="M9 14l-4-4 4-4"/><path d="M5 10h9a5 5 0 0 1 0 10h-3"/>', redo: '<path d="M20 11a8 8 0 1 0-2.3 6"/><path d="M20 4v7h-7"/>'
  };
  const icon = (k, w = 1.8) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => iso(new Date());
  const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  const months = (from, to) => { if (!from || !to) return null; const a = new Date(from), b = new Date(to); let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (b.getDate() < a.getDate()) m--; return m < 0 || Number.isNaN(m) ? null : m; };
  const say = text => { const t = $('toast'); if (!t) return; t.textContent = text; t.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => { t.hidden = true; }, 3500); };
  const ageText = m => m == null ? 'لا يوجد تاريخ ميلاد' : `العمر ${Math.floor(m / 12)} سنة${m % 12 ? ` و${m % 12} شهر` : ''}`;
  const fromText = m => m % 12 ? `من ${Math.floor(m / 12)}½` : `من ${m / 12}`;

  // ---- Store (shared with the battery and the first words) ----
  function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && Array.isArray(v.children)) return v; } catch { /* empty */ } return { children: [], activeChild: null }; }
  const store = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { say('تعذّر الحفظ على هذا الجهاز.'); } };
  if (DEMO && !store.children.some(c => c.id === 'demoV')) {
    const d = new Date(); d.setMonth(d.getMonth() - 90);
    store.children.push({ id: 'demoV', name: 'سامي', dob: iso(d), assessments: [] }); save();
  }
  const child = () => store.children.find(c => c.id === store.activeChild) || null;
  const ageOf = (c, date) => months(c.dob, date || today());
  function visit(c, make) {
    c.vocab ||= [];
    let v = c.vocab.find(x => x.date === today());
    if (!v && make) { v = { id: uid(), date: today(), lang: 'ar', plan: c.vocab.slice(-1)[0]?.plan || 'full', parts: {} }; c.vocab.push(v); save(); }
    return v || c.vocab.slice().sort((a, b) => a.date.localeCompare(b.date)).pop() || null;
  }
  const touched = v => { v.updatedAt = new Date().toISOString(); save(); window.WordsCloud?.changed?.(v.id); };

  // ---- One part: its saved answers and what comes next ----
  // Saved per part: a = points per item, k = the picture tapped, log = items in the order given (for «back one step»).
  const part = id => V.parts.find(p => p.id === id), usable = p => p.mode !== 'fresh' || p.ready;
  const saved = (v, id) => ((v.parts ||= {})[id] ||= { a: {}, k: {}, log: [] });
  const two = p => ['odd', 'score', 'two'].includes(p.mode);
  // The model's 'repeat' items take 0–2 points and count as right above 0; the others take 1 or 0.
  const modelItems = p => p.model ||= p.items.map(x => ({ n: x.n, age: x.age, mode: two(p) ? 'repeat' : 'say' }));
  const run = (p, s, age) => M.runPart(modelItems(p), s?.a || {}, age, V.stop, V.base);
  // New words: every name is taught twice, then «وين …؟», then «شو اسمو؟».
  const FRESH = p => [...p.items.map(x => ['teach', x]), ...p.items.map(x => ['teach', x]), ...[2, 0, 3, 1].map(i => ['find', p.items[i]]), ...[1, 3, 0, 2].map(i => ['say', p.items[i]])];
  function state(c, v, p) {
    const s = v.parts?.[p.id], age = ageOf(c, v.date);
    if (!s || !(s.log.length || s.at)) return { started: false, done: false };
    if (p.mode === 'minute') return { started: true, done: p.items.every(x => s.a[x.n] != null) };
    if (p.mode === 'fresh') return { started: true, done: (s.at || 0) >= FRESH(p).length };
    return { started: true, done: run(p, s, age).done, n: s.log.length };
  }
  const SHORT = ['name', 'point', 'fresh'];
  const planned = (c, v) => { const age = ageOf(c, v.date); return V.parts.filter(p => usable(p) && (v.plan === 'short' ? SHORT.includes(p.id) : true) && (age == null || p.from <= age || p === V.parts[0])); };
  const nextPart = (c, v) => planned(c, v).find(p => !state(c, v, p).done) || null;

  // ---- Seeded shuffle: an item keeps its pictures in the same places when the page is opened again ----
  const seed = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; }; };
  const shuffle = (a, key) => { const rnd = seed(key); rnd(); a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const src = p => `images/vocab/${p}.webp`, img = p => `<img src="${src(p)}" alt="" draggable="false">`;

  // The voice of one item: ask() draws the speaker button, hear() speaks (at once unless `quiet`) and wires the button.
  const CV = window.ClipVoice, ASK = `<button type="button" class="sbtn hearit" id="hear" aria-label="اسمع السؤال">${icon('sound', 2)}</button>`;
  const hear = (f, key, quiet, next = []) => { CV.load('vocab/' + f); next.forEach(n => CV.load('vocab/' + n)); if (quiet) CV.hush(); else CV.speak('vocab/' + f, key); $('hear').onclick = () => CV.speak('vocab/' + f, key, true); };

  let view = { screen: 'home' }, clock = 0;
  const go = patch => { view = { ...view, ...patch }; render(); };
  const render = () => { clearInterval(clock); if (view.screen !== 'part') CV.hush(); ({ home: renderHome, start: renderStart, part: renderPart, rest: renderRest, report: renderReport })[view.screen](); };

  // ---- Home: the children on this device ----
  function renderHome() {
    const list = store.children.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));
    $('app').innerHTML = `<header class="bar"><img src="icons/logo.webp" alt=""><div class="grow"><h1>اختبار المفردات</h1><small>من سنتين ونصف إلى 12 سنة</small></div><a class="btn" href="words.html${DEMO ? '?demo' : ''}">8–30 شهراً</a></header>
      <main class="home"><section class="panel"><h2>الأطفال</h2>
      ${list.length ? `<div class="kids">${list.map(c => { const n = (c.vocab || []).length;
        return `<button type="button" class="kid" data-kid="${esc(c.id)}"><span class="av">${esc(String(c.name).trim()[0] || '')}</span><span><b dir="auto">${esc(c.name)}</b><small>${n ? (n === 1 ? 'زيارة واحدة' : n === 2 ? 'زيارتان' : n + ' زيارات') : 'لا زيارات بعد'}</small></span></button>`; }).join('')}</div>`
        : '<p class="empty">لا يوجد أطفال بعد. افتح الطفل من لوحة العيادة («تقييم جديد»).</p>'}</section></main><div></div>`;
    document.querySelectorAll('[data-kid]').forEach(b => b.onclick = () => { store.activeChild = b.dataset.kid; save(); go({ screen: 'start' }); });
  }

  // ---- The child's page: the ten parts ----
  function renderStart() {
    const c = child(); if (!c) return go({ screen: 'home' });
    const v = visit(c, true), age = ageOf(c, v.date), plan = planned(c, v), next = nextPart(c, v), any = V.parts.some(p => state(c, v, p).started);
    const tile = p => { const s = state(c, v, p), above = age != null && p.from > age, off = !usable(p);
      return `<button type="button" class="vpart${s.done ? ' done' : s.started ? ' going' : ''}${plan.includes(p) ? '' : ' out'}" data-part="${p.id}" ${off ? 'disabled' : ''}><b>${esc(p.ar)}</b><small>${off ? 'قريباً' : s.done ? 'انتهى' : s.started ? 'لم يكتمل' : above ? fromText(p.from) + ' سنوات' : p.mode === 'minute' ? 'دقيقتان' : 'لم يبدأ'}</small>${s.done ? `<span class="ok">${icon('check', 2.6)}</span>` : ''}</button>`; };
    const seg = (k, l) => `<button type="button" data-plan="${k}" aria-pressed="${v.plan === k}">${l}</button>`;
    $('app').innerHTML = `<header class="bar"><button type="button" class="ib" id="home" aria-label="الأطفال" title="الأطفال">${icon('home')}</button>
      <div class="grow"><h1 dir="auto">${esc(c.name)}</h1><small>${ageText(age)} · زيارة <bdi dir="ltr">${esc(v.date.split('-').reverse().join('/'))}</bdi></small></div>${window.WordsCloud?.button?.(c) || ''}</header>
      <main class="vstart"><div class="vtop"><div class="seg" role="group" aria-label="طول الاختبار">${seg('short', 'القصير')}${seg('full', 'الكامل')}</div>
        <button type="button" class="btn main" id="goOn" ${next ? '' : 'disabled'}>${next ? (any ? 'تابع' : 'ابدأ') + ': ' + esc(next.ar) : 'انتهى الاختبار'}</button></div>
        <div class="vparts">${V.parts.map(tile).join('')}</div>
        ${age == null ? '<p class="hint">أضف تاريخ الميلاد في لوحة العيادة ليبدأ كل جزء من عمر الطفل.</p>' : age < 30 ? '<p class="hint">الطفل أصغر من سنتين ونصف: اختبار «الكلمات الأولى» يناسبه أكثر.</p>' : age > 155 ? '<p class="hint">الطفل أكبر من 12 سنة: النتائج للمتابعة فقط.</p>' : ''}
      </main>
      <footer class="foot"><span class="grow2">${window.WordsCloud?.typicalPill?.(c) || ''}<a class="btn" href="words.html${DEMO ? '?demo' : ''}">8–30 شهراً</a></span><button type="button" class="btn main" id="report" ${c.vocab.some(x => V.parts.some(p => state(c, x, p).started)) ? '' : 'disabled'}>التقرير</button></footer>`;
    $('home').onclick = () => go({ screen: 'home' });
    $('goOn').onclick = () => next && go({ screen: 'part', part: next.id, alone: false });
    $('report').onclick = () => go({ screen: 'report' });
    document.querySelectorAll('[data-plan]').forEach(b => b.onclick = () => { v.plan = b.dataset.plan; save(); render(); });
    document.querySelectorAll('[data-part]').forEach(b => b.onclick = () => go({ screen: 'part', part: b.dataset.part, alone: true }));
    window.WordsCloud?.facts?.(c);
  }

  // ---- One part ----
  const PM = (yes, no) => `<button type="button" class="sbtn plus" data-v="1" aria-label="${yes}">${icon('plus', 2.6)}</button><button type="button" class="sbtn minus" data-v="0" aria-label="${no}">${icon('minus', 2.6)}</button>`;
  const four = (pics, key, picked) => `<div class="four">${shuffle(pics, key).map((p, i) => `<button type="button" class="wcard${p === picked ? ' picked' : ''}" data-pick="${p}" aria-label="صورة ${i + 1}">${img(p)}</button>`).join('')}</div>`;
  const PEOPLE = ['captain', 'vet'];
  function renderPart() {
    const c = child(), v = visit(c, true), p = part(view.part), s = saved(v, p.id), age = ageOf(c, v.date);
    if (state(c, v, p).done) return renderDone(c, v, p, s);
    if (p.mode === 'minute') return renderMinute(c, v, p, s);
    if (p.mode === 'fresh') return renderFresh(c, v, p, s);
    const r = run(p, s, age), x = p.items.find(y => y.n === r.next); view.cheered = false;
    const pics = x.others ? [x.pic, ...x.others] : null, key = `${v.id}|${x.n}`, held = view.hold?.n === x.n ? view.hold : null, reads = age == null || age >= 72;
    let stage, score, tip = '', title = esc(p.ar);
    if (p.mode === 'say' && x.pic) { title = PEOPLE.includes(x.pic) ? 'مين هاد؟' : 'شو هاد؟'; stage = `<div class="one">${img(x.pic)}</div>`; score = PM('سمّاها', 'لم يسمّها'); tip = `يُقبل: <b>${esc(x.ok)}</b>`; }
    else if (p.mode === 'say') { stage = `<div class="vword"><small>${esc(p.ask)}</small>${esc(x.w)}</div>`; score = PM('صح', 'خطأ'); tip = `يُقبل: <b>${esc(x.ok)}</b>`; }
    else if (p.mode === 'pick') { stage = four(pics, key); score = `<p class="asking">${esc(x.q)}</p>`; tip = p.id === 'school' ? `المحكي: <b>${esc(x.say)}</b>` : ''; }
    else if (p.mode === 'odd') { stage = four(pics, key, held?.pick); tip = `السبب المقبول: <b>${esc(x.why)}</b>`;
      score = held ? `<p class="asking">ليش؟</p>${PM('قال السبب', 'لم يقل السبب')}` : '<p class="asking">مين مو متلهم؟</p>'; }
    else if (p.mode === 'score') { stage = `<div class="vword"><small>${esc(p.ask)}</small>${esc(x.w)}</div>`; score = [0, 1, 2].map(n => `<button type="button" class="sbtn num" data-v="${n}">${n}</button>`).join(''); tip = `<b>2</b>: ${esc(x.two)}<br><b>1</b>: ${esc(x.one)}`; }
    else { const on = held?.on || []; stage = `<div class="vword"><small>${esc(p.ask)}</small>${esc(x.w)}</div>`; tip = `<b>1</b>: ${esc(x.a)}<br><b>2</b>: ${esc(x.b)}`;
      score = [1, 2].map(n => `<button type="button" class="btn vtog" data-tog="${n}" aria-pressed="${on.includes(n)}">المعنى ${n}</button>`).join('') + '<button type="button" class="btn main" id="next">التالي</button>'; }
    frame(c, v, p, title, `<div class="vstage" data-n="${x.n}">${stage}<div class="score">${ASK}${score}</div><p class="vtip" id="tip">${tip && reads && view.tip !== x.n ? '' : tip}</p></div>`, s.log.length > 0 || !!held?.pick, `البند ${s.log.length + 1}`, tip && reads);
    if ($('eye')) $('eye').onclick = () => { view.tip = view.tip === x.n ? null : x.n; $('tip').innerHTML = view.tip ? tip : ''; $('eye').setAttribute('aria-pressed', !!view.tip); };
    const f = p.id === 'name' ? (PEOPLE.includes(x.pic) ? 'N00' : 'N0') : p.mode === 'odd' ? (held?.pick ? 'O00' : 'O0') : x.n, after = p.items[p.items.indexOf(x) + 1];
    hear(f, x.n, p.id === 'name', p.mode === 'odd' ? ['O00'] : p.id === 'name' || !after ? [] : [after.n]);
    const give = (n, pick) => { s.a[x.n] = n; if (pick) s.k[x.n] = pick; s.log.push(x.n); view.hold = null; touched(v);
      if (state(c, v, p).done) return finish(c, v, p); visitor(); render(); };
    let lock = false;
    document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { if (lock) return; lock = true; const n = Number(b.dataset.v); give(p.mode === 'odd' ? (held.pick === x.pic ? 1 + n : 0) : n, held?.pick); });
    document.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => {
      if (p.mode === 'odd') { view.hold = { n: x.n, pick: b.dataset.pick }; return render(); }
      if (lock) return; lock = true; b.classList.add('picked'); setTimeout(() => give(b.dataset.pick === x.pic ? 1 : 0, b.dataset.pick), 380);
    });
    document.querySelectorAll('[data-tog]').forEach(b => b.onclick = () => { const n = Number(b.dataset.tog), on = held?.on || []; view.hold = { n: x.n, on: on.includes(n) ? on.filter(y => y !== n) : [...on, n] }; render(); });
    if ($('next')) $('next').onclick = () => { if (!lock) { lock = true; give((held?.on || []).length); } };
    $('undo').onclick = () => { if (held?.pick) { view.hold = null; return render(); } const n = s.log.pop(); if (!n) return; delete s.a[n]; delete s.k[n]; view.hold = null; touched(v); render(); };
  }
  function frame(c, v, p, title, main, undo, where, eye) {
    const list = planned(c, v), at = list.indexOf(p);
    $('app').innerHTML = `<header class="bar"><button type="button" class="ib" id="toStart" aria-label="صفحة الطفل" title="صفحة الطفل">${icon('back')}</button>
      <div class="grow"><h1 dir="auto">${title}</h1>${title === esc(p.ar) ? '' : `<small>${esc(p.ar)}</small>`}</div>${at >= 0 ? `<span class="pill">الجزء ${at + 1} من ${list.length}</span>` : ''}</header>
      <main class="stage vmain">${main}</main>
      <footer class="foot"><button type="button" class="arrow" id="undo" aria-label="الرجوع خطوة" title="الرجوع خطوة" ${undo ? '' : 'disabled'}>${icon('undo', 2)}</button><div class="where"><span>${where}</span></div>${eye ? `<button type="button" class="arrow" id="eye" aria-pressed="false" aria-label="الإجابة المقبولة، للمعالج" title="الإجابة المقبولة، للمعالج">${icon('eye', 1.8)}</button>` : '<span class="arrow ghost" aria-hidden="true"></span>'}</footer>`;
    $('toStart').onclick = () => { view.hold = null; go({ screen: 'start' }); };
  }

  // Words in a minute: + for each right word; repeated words are not counted.
  function renderMinute(c, v, p, s) {
    const x = p.items.find(y => s.a[y.n] == null), i = p.items.indexOf(x); let n = 0, left = 60, on = false;
    frame(c, v, p, esc(p.ar), `<div class="vstage"><div class="vword"><small>قول كل ال${esc(x.w)} يلي بتعرفها</small><span id="cnt">0</span><small id="left" role="timer">60</small></div>
      <div class="score">${ASK}<button type="button" class="btn main" id="begin">ابدأ الدقيقة</button><span id="count" hidden>${PM('كلمة صحيحة', 'إنقاص كلمة')}</span><button type="button" class="btn" id="next" hidden>التالي</button></div><p class="vtip">اضغط + لكل كلمة صحيحة. الكلمة المكررة لا تُحسب.</p></div>`, i > 0, `${i + 1} من ${p.items.length}`);
    hear(x.n, x.n);
    const show = () => { $('cnt').textContent = n; $('left').textContent = left; };
    const over = () => { clearInterval(clock); on = false; $('left').textContent = 'انتهى الوقت'; $('next').hidden = false; };
    $('begin').onclick = () => { CV.hush(); $('hear').hidden = true; on = true; $('begin').hidden = true; $('count').hidden = false; const end = Date.now() + 60000; clock = setInterval(() => { left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (left) show(); else over(); }, 250); };
    document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { n = Math.max(0, n + (b.dataset.v === '1' ? 1 : -1)); $('cnt').textContent = n; });
    $('next').onclick = () => { s.a[x.n] = n; s.log.push(x.n); touched(v); if (state(c, v, p).done) finish(c, v, p); else render(); };
    $('undo').onclick = () => { const k = s.log.pop(); if (k) { delete s.a[k]; touched(v); render(); } };
  }

  // New words: taught first, then asked. a[n] is «said it», a[n + 'u'] is «understood it».
  function renderFresh(c, v, p, s) {
    const steps = FRESH(p), k = s.at || 0, [step, x] = steps[k], pics = p.items.map(y => y.pic);
    frame(c, v, p, step === 'teach' ? esc(x.w) : step === 'find' ? `وين ${esc(x.w)}؟` : 'شو اسمو؟',
      step === 'teach' ? `<div class="vstage"><div class="one">${img(x.pic)}</div><div class="score">${ASK}<button type="button" class="btn main" id="next">التالي</button></div><p class="vtip">الطفل يعيد الاسم: <b>${esc(x.w)}</b></p></div>`
        : step === 'find' ? `<div class="vstage">${four(pics, `${v.id}|${x.n}`)}<div class="score">${ASK}<p class="asking">وين ${esc(x.w)}؟</p></div><p class="vtip"></p></div>`
          : `<div class="vstage"><div class="one">${img(x.pic)}</div><div class="score">${ASK}${PM('قال الاسم', 'لم يقله')}</div><p class="vtip">الاسم: <b>${esc(x.w)}</b>. يُقبل اختلاف صوت واحد.</p></div>`, k > 0, `${k + 1} من ${steps.length}`);
    const file = ([q, y]) => q === 'teach' ? y.n : q === 'find' ? y.n + 'u' : 'F0';
    hear(file(steps[k]), k, false, steps[k + 1] ? [file(steps[k + 1])] : []);
    const on = () => { s.at = k + 1; touched(v); if (state(c, v, p).done) finish(c, v, p); else render(); };
    let lock = false;
    if ($('next')) $('next').onclick = on;
    document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { if (lock) return; lock = true; s.a[x.n] = Number(b.dataset.v); on(); });
    document.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { if (lock) return; lock = true; b.classList.add('picked'); s.a[x.n + 'u'] = b.dataset.pick === x.pic ? 1 : 0; s.k[x.n] = b.dataset.pick; setTimeout(on, 380); });
    $('undo').onclick = () => { s.at = k - 1; const [q, y] = steps[k - 1]; if (q === 'say') delete s.a[y.n]; if (q === 'find') delete s.a[y.n + 'u']; touched(v); render(); };
  }

  // A finished part opened again: see it is done, go back one step, or start it again.
  function renderDone(c, v, p, s) {
    $('app').innerHTML = `<header class="bar"><button type="button" class="ib" id="toStart" aria-label="صفحة الطفل" title="صفحة الطفل">${icon('back')}</button><div class="grow"><h1>${esc(p.ar)}</h1><small>انتهى</small></div></header>
      <main class="finish"><h2>انتهى هذا الجزء</h2><div class="btns"><button type="button" class="btn" id="undoLast">الرجوع خطوة</button><button type="button" class="btn" id="again">إعادة الجزء</button><button type="button" class="btn main" id="report">التقرير</button></div></main><div></div>`;
    $('toStart').onclick = () => go({ screen: 'start' }); $('report').onclick = () => go({ screen: 'report' });
    $('undoLast').onclick = () => { if (p.mode === 'fresh') { s.at--; const y = FRESH(p)[s.at][1]; delete s.a[y.n]; } else { const n = s.log.pop(); delete s.a[n]; delete s.k[n]; } touched(v); render(); };
    let sure = false;
    $('again').onclick = e => { if (!sure) { sure = true; e.currentTarget.textContent = 'تأكيد: مسح إجابات الجزء'; return; } delete v.parts[p.id]; touched(v); render(); };
  }
  function finish(c, v, p) {
    if (view.alone) return party(() => go({ screen: 'start' }));
    if (!nextPart(c, v)) return party(() => go({ screen: 'report' }));
    go({ screen: 'rest', part: p.id });
  }
  const FRIENDS = ['cat', 'dog', 'frog', 'bird', 'butterfly'];
  function renderRest() {
    const c = child(), v = visit(c, true), next = nextPart(c, v); if (!next) return go({ screen: 'report' });
    const F = window.SenbFun, done = planned(c, v).filter(p => state(c, v, p).done).length, friend = F ? F.ART[FRIENDS[done % FRIENDS.length]] : '';
    $('app').innerHTML = `<header class="bar"><button type="button" class="ib" id="toStart" aria-label="صفحة الطفل" title="صفحة الطفل">${icon('back')}</button><div class="grow"><h1 dir="auto">${esc(c.name)}</h1><small>استراحة قصيرة</small></div><span class="pill">${done} من ${planned(c, v).length}</span></header>
      <main class="finish">${friend ? `<div class="friend" aria-hidden="true">${friend}</div>` : ''}<h2>أحسنت!</h2><div class="btns"><button type="button" class="btn main" id="nextPart">${esc(next.ar)}</button><button type="button" class="btn" id="later">نكمل لاحقاً</button></div></main><div></div>`;
    $('toStart').onclick = $('later').onclick = () => { F?.dismiss?.(); go({ screen: 'start' }); };
    $('nextPart').onclick = () => { const then = () => go({ screen: 'part', part: next.id }); F?.dismiss?.(); window.FunTransitions ? window.FunTransitions.play(then) : then(); };
    if (!view.cheered) { view.cheered = true; F?.celebrate?.('none', false); }
  }

  // ---- Report ----
  const ctx = () => ({ ageOf, run, state, part, back: () => go({ screen: 'start' }) });
  function renderReport() {
    const c = child(); if (!c) return go({ screen: 'home' });
    window.SenbFun?.dismiss?.();
    const used = (c.vocab || []).filter(x => V.parts.some(p => state(c, x, p).started)).sort((a, b) => a.date.localeCompare(b.date)), v = used.pop(); if (!v) return go({ screen: 'start' });
    window.WordsReport.render($('app'), c, v, ctx());
    window.WordsCloud?.changed?.(v.id, true);
  }

  // Fun from the battery: a friend passes now and then, a party at the end of a part.
  let since = 0;
  function visitor() { if (++since < 8 || !window.SenbFun) return; since = 0; setTimeout(() => window.SenbFun.surprise(), 450); }
  function party(then) { CV.hush(); const F = window.SenbFun; F?.dismiss?.(); if (!F) return then(); $('app').inert = true; F.celebrate('none', true).then(() => { $('app').inert = false; then(); }); }

  window.WordsApp = window.VocabApp = { store: () => store, child, visit, save, render, ageOf, months, uid, data: V, ctx,
    open: id => { store.activeChild = id; save(); go({ screen: 'start' }); } };
  if (location.hash === '#child' && child()) { history.replaceState(null, '', location.pathname + location.search); view.screen = 'start'; }
  render();
})();
