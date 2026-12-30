/* First words and the clinic (2026-12-22), the same way as the battery (assets/battery-cloud.js):
   - Every visit goes to the child's case on the clinic board as form 'first-words' («الكلمات الأولى», group «اللغة»),
     a few seconds after the last answer and when the report opens. A child here is linked to one case (cloudId,
     shared with the battery). The board's «تقييم جديد» opens words.html?case=<id>; the cloud button links a child.
   - Sections: «النتائج» (% lines the board draws over visits), «حسب المجموعة», «الجمع بين كلمتين», «مؤشرات»,
     «الأهداف المقترحة» (they join the child's automatic plan) and «معلومات الاختبار».
   - A save that fails waits on this device under «غير مرتبطة» on the board.
   - Research: a child is in the study when the case history has the parents' agreement and found no reason against
     typical development (as for the battery). Their visits go to research/words/visits/<visit id> with no name, birth
     date or case id. The daily norms check (scripts/norms-check.mjs) counts them per 3-month group.
   Needs assets/speech-cloud.js, WordsApp and WordsReport. */
(() => {
  'use strict';
  // The vocabulary test (assets/vocab-report.js, 2026-12-30) uses this same file with its own names in window.CLOUD_FORM.
  const F = window.CLOUD_FORM || {}, LIST = F.list || 'words', STUDY = F.study || 'words';
  const FORM = F.form || 'first-words', TITLE = F.title || 'الكلمات الأولى', UNLINKED = 'speech-forms-unlinked', PENDING = STUDY + '-research-pending';
  const A = () => window.WordsApp, R = () => window.WordsReport, cloud = () => window.SpeechCloud;
  const DEMO = location.protocol === 'file:' || new URLSearchParams(location.search).has('demo');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const get = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const say = t => { const n = document.getElementById('toast'); if (!n) return; n.textContent = t; n.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => { n.hidden = true; }, 4000); };
  const ctx = () => ({ listOf: A().listOf, blocksOf: A().blocksOf, ageOf: A().ageOf });

  // ---- One visit as the board's sections ----
  function sections(c, v) {
    if (F.sections) return F.sections(c, v, ctx());
    const D = R().data(c, v, ctx()); if (D.empty) return [];
    const part = D.parent && D.left ? [{ label: 'قائمة الأهل', value: `لم تكتمل: بقي ${D.left} من ${D.groupsAll} مجموعات` }] : [];
    const p = (a, b) => `${R().pct(a, b)}% · ${a} من ${b} كلمة`;
    const res = [];
    if (D.parent && v.level === 1) res.push({ label: 'يفهم (قائمة الأهل)', value: p(D.und.length, D.n) });
    if (D.parent) res.push({ label: 'يقول (قائمة الأهل)', value: p(D.says.length, D.n) });
    if (D.test) res.push({ label: 'سمّى في الاختبار', value: p(D.named.length, D.tested.length) });
    if (D.test && D.twice.length) res.push({ label: 'فهم بعد العرض', value: p(D.compOk.length, D.twice.length) });
    const groups = D.groups.map(g => ({ label: g.ar, value: [D.parent ? `${v.level === 1 ? `يفهم ${g.und} · ` : ''}يقول ${g.says} من ${g.n}` : '', D.test && g.tN ? `سمّى ${g.named} من ${g.tN}${g.cN ? ` · فهم ${g.comp} من ${g.cN}` : ''}` : ''].filter(Boolean).join(' · ') })).filter(g => g.value);
    const CMB = { not: 'لم يبدأ بعد', some: 'أحياناً', often: 'كثيراً' };
    return [
      { title: 'النتائج', items: res },
      { title: 'حسب المجموعة', items: groups },
      { title: 'الجمع بين كلمتين', items: D.combine ? [{ label: 'يجمع كلمتين معاً', value: CMB[D.combine] }] : [] },
      { title: 'مؤشرات', items: D.flags.map(f => ({ label: 'للمتابعة', value: f })) },
      { title: 'الأهداف المقترحة', items: D.goals.map((g, i) => ({ label: String(i + 1), value: g })) },
      { title: 'معلومات الاختبار', items: [...part, { label: 'المستوى', value: v.level === 1 ? 'المستوى الأول (8–18 شهراً)' : 'المستوى الثاني (16–30 شهراً)' }, { label: 'لغة القائمة', value: v.lang === 'en' ? 'الإنجليزية' : 'العربية' },
        { label: 'الطريقة', value: [D.parent ? 'قائمة الأهل' : '', D.test ? 'اختبار الطفل (التسمية ثم العرض ثم الفهم)' : ''].filter(Boolean).join(' + ') }] }
    ].filter(s => s.items.length);
  }
  const docId = v => `${FORM}-${v.id}`;
  const details = (c, v, who) => ({ form: FORM, title: TITLE, date: v.date, examiner: '', child: who, sections: sections(c, v), assessmentId: docId(v) });

  async function send(list, auto) {
    const c = A()?.child(); if (!c || !cloud() || DEMO) return;
    if (!c.cloudId) { if (!auto) pick(); return; }
    list = (list || c[LIST] || []).filter(v => sections(c, v).length);
    if (!list.length) { if (!auto) say('لا شيء للإرسال بعد: سجّل إجابات أولاً.'); return; }
    if (auto && !(await cloud().user().catch(() => null))) return;
    if (!auto) say('جارٍ الحفظ في ملف الحالة…');
    try {
      if (!(await cloud().user())) await cloud().signIn();
      for (const v of list) await cloud().saveAssessment(details(c, v, { id: c.cloudId, name: c.name }));
      put(UNLINKED, get(UNLINKED, []).filter(x => !list.some(v => x.id === docId(v))));
      if (!auto) say('حُفظ في ملف الحالة.');
    } catch (error) {
      const kept = get(UNLINKED, []).filter(x => !list.some(v => x.id === docId(v)));
      for (const v of list) kept.push({ id: docId(v), kept: new Date().toISOString(), details: { ...details(c, v, { name: c.name, birth: c.dob || undefined }), assessmentId: undefined } });
      put(UNLINKED, kept);
      say(`${cloud().explain?.(error) || 'تعذّر الحفظ.'} حُفظ على هذا الجهاز في «غير مرتبطة» بلوحة العيادة.`);
    }
  }
  let timer = 0;
  function changed(id, now) {
    const c = A()?.child(), v = c?.[LIST]?.find(x => x.id === id); if (!v) return;
    clearTimeout(timer); timer = setTimeout(() => { if (c.cloudId) send([v], true); if (c.typical) research(c, [v]); }, now ? 0 : 4000);
  }

  // ---- Facts from the case history: weeks of pregnancy and the research decision (as in the battery) ----
  const seen = new Set();
  async function facts(c) {
    const SC = cloud(); if (DEMO || !SC || !c?.cloudId || seen.has(c.id)) return; seen.add(c.id);
    try {
      if (!(await SC.user())) return;
      const list = await SC.assessments(c.cloudId), ch = list.filter(a => a.form === 'case-history').sort((a, b) => String(a.date).localeCompare(String(b.date))).pop();
      const item = (title, label) => ch?.sections?.find(x => x.title === title)?.items?.find(i => i.label === label)?.value;
      const wk = parseInt(String(item('الحمل والولادة', 'أسابيع الحمل') || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), 10);
      const inStudy = item('البحث', 'يوافق الأهل على استخدام نتائج الطفل في البحث بلا اسم') === 'نعم' && item('البحث', 'نمو طبيعي للبحث') === 'نعم';
      let changedAny = false;
      if (!!c.typical !== inStudy) { c.typical = inStudy; changedAny = true; study(c); }
      if (wk >= 22 && wk <= 42 && c.weeks !== wk) { c.weeks = wk; changedAny = true; }
      if (changedAny) { A().save(); A().render(); }
    } catch { /* offline */ }
  }

  // ---- Research: typically developing children only, nothing that names the child ----
  const rid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  function record(c, v) {
    const age = A().months(c.dob, v.date); if (age == null) return null;
    const D = R().data(c, v, ctx()); if (D.empty) return null;
    if (F.record) return { study: STUDY, version: 1, typical: true, child: (c.researchKey ||= rid()), sex: c.gender || '', age, weeks: c.weeks || null, lang: v.lang || 'ar', month: v.date.slice(0, 7), ...F.record(c, v, D), sent: new Date().toISOString() };
    const t = (v.tests || {})[v.level] || {};
    return { study: 'words', version: 1, typical: true, child: (c.researchKey ||= rid()), sex: c.gender || '', age, normAge: A().ageOf(c, v.date), weeks: c.weeks || null,
      level: v.level, lang: v.lang, month: v.date.slice(0, 7), marks: JSON.parse(JSON.stringify(v.parent?.marks || {})), complete: D.complete, combine: D.combine,
      name: JSON.parse(JSON.stringify(t.name || {})), comp: JSON.parse(JSON.stringify(t.comp || {})),
      scores: { n: D.n, und: D.parent && v.level === 1 ? D.und.length : null, says: D.parent ? D.says.length : null, named: D.test ? D.named.length : null, tested: D.tested.length, comp: D.test ? D.compOk.length : null, twice: D.twice.length },
      sent: new Date().toISOString() };
  }
  async function research(c, list) {
    if (DEMO || !cloud() || !c) return;
    const key = v => `${c.id}|${v.id}`, pending = new Set(get(PENDING, []));
    list.forEach(v => pending.add(key(v))); put(PENDING, [...pending]);
    try {
      if (!(await cloud().user())) return;
      const { store, db } = await cloud().load();
      for (const v of list) {
        const ref = store.doc(db, 'research', STUDY, 'visits', v.id), r = c.typical ? record(c, v) : null;
        if (r) await store.setDoc(ref, r); else await store.deleteDoc(ref);
        pending.delete(key(v));
      }
      A().save();
    } catch { /* offline: tried again on the next start */ }
    put(PENDING, [...pending]);
  }
  const study = c => research(c, (c[LIST] || []).filter(v => !R().data(c, v, ctx()).empty));
  async function flush() {
    const left = get(PENDING, []); if (!left.length || DEMO || !cloud()) return;
    for (const c of A().store().children) { const vs = (c[LIST] || []).filter(v => left.includes(`${c.id}|${v.id}`)); if (vs.length) await research(c, vs); }
  }
  const typicalPill = c => DEMO || !c?.typical ? '' : '<span class="pill typ" title="من تاريخ الحالة: موافقة الأهل ونمو طبيعي. تُرسل الزيارات للبحث بلا اسم.">ضمن البحث</span>';

  // ---- The cloud button (icon only) and choosing the case ----
  const ICON = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/></svg>';
  const button = c => DEMO || !c ? '' : `<button type="button" class="ib cloud${c.cloudId ? ' on' : ''}" data-wcloud aria-label="${c.cloudId ? 'حفظ في ملف الحالة' : 'ربط بحالة'}" title="${c.cloudId ? 'محفوظ في ملف الحالة: اضغط للحفظ الآن' : 'غير مرتبط بحالة: اضغط للربط'}">${ICON}</button>`;
  let cases = [];
  function sheet(html) {
    let d = document.getElementById('cloudSheet');
    if (!d) { d = document.createElement('div'); d.id = 'cloudSheet'; d.className = 'csheet'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'cloudSheetTitle'); document.body.append(d);
      d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-cloud-close]')) close(); }); }
    d.innerHTML = `<div class="csheet-box"><div class="csheet-head"><h2 id="cloudSheetTitle">ربط بحالة</h2><button type="button" class="ib" data-cloud-close aria-label="إغلاق"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>${html}</div>`;
    d.hidden = false; return d;
  }
  const close = () => { const d = document.getElementById('cloudSheet'); if (d) d.hidden = true; };
  async function pick() {
    const d = sheet('<input id="cloudSearch" type="search" autocomplete="off" dir="auto" placeholder="الاسم أو الرقم" aria-label="الاسم أو الرقم"><p class="muted" id="cloudPickNote" role="status">جارٍ التحميل…</p><div class="ccases" id="cloudCases"></div>');
    d.querySelector('#cloudSearch').addEventListener('input', list);
    try {
      if (!cloud()) throw Error('لم يتم تحميل الاتصال بالعيادة.');
      if (!(await cloud().user())) { d.querySelector('#cloudPickNote').innerHTML = 'سجّل الدخول بحساب العيادة أولاً. <button type="button" class="btn main" data-wcloud-signin>تسجيل الدخول</button>'; return; }
      cases = await cloud().children(); list();
    } catch (error) { d.querySelector('#cloudPickNote').textContent = cloud()?.explain?.(error) || String(error.message || error); }
  }
  function list() {
    const d = document.getElementById('cloudSheet'), text = d.querySelector('#cloudSearch').value, q = cloud().normalizeName(text), digits = text.replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g, '');
    const c = A().child();
    const rows = cases.filter(x => !q || cloud().normalizeName(x.name).includes(q) || (digits && String(x.code || '').includes(digits))).sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));
    d.querySelector('#cloudPickNote').textContent = rows.length ? '' : 'لا توجد حالة بهذا الاسم. تُضاف الحالات من لوحة العيادة.';
    d.querySelector('#cloudCases').innerHTML = rows.map(x => `<button type="button" class="ccase" data-wcloud-case="${esc(x.id)}" aria-pressed="${c?.cloudId === x.id}"><b dir="auto">${esc(x.name)}</b><bdi dir="ltr">${esc(cloud().formatCode?.(x.code) || x.code || '')}</bdi></button>`).join('');
  }
  async function choose(id) {
    const app = A(), c = app.child(); if (!c) return;
    for (const other of app.store().children) if (other.cloudId === id && other.id !== c.id) delete other.cloudId;
    const k = cases.find(x => x.id === id); if (k?.birth && !c.dob) c.dob = k.birth; if (k?.gender) c.gender = k.gender;
    c.cloudId = id; app.save(); close(); app.render(); await send();
  }

  // ---- ?case=<id> from the board: open (or make) that child ----
  async function fromBoard() {
    const params = new URLSearchParams(location.search), id = params.get('case');
    if (!id || !cloud()) return;
    const done = () => { params.delete('case'); history.replaceState(history.state, '', location.pathname + (params.toString() ? '?' + params : '') + location.hash); };
    const app = A(), store = app.store(), linked = store.children.find(c => c.cloudId === id);
    if (linked) { done(); app.open(linked.id); return; }
    say('جارٍ فتح الحالة…');
    let once = false;
    cloud().onUser(async user => {
      if (once) return;
      if (!user) { sheet('<p>سجّل الدخول بحساب العيادة لفتح هذه الحالة.</p><button type="button" class="btn main" data-wcloud-signin>تسجيل الدخول</button>'); return; }
      once = true; close();
      try {
        const k = (await cloud().children()).find(x => x.id === id);
        if (!k) { done(); say('هذه الحالة غير موجودة في العيادة.'); return; }
        const norm = cloud().normalizeName;
        let c = store.children.find(x => !x.cloudId && norm(x.name) === norm(k.name));
        if (!c) { c = { id: app.uid(), name: k.name, dob: k.birth || '', assessments: [] }; store.children.push(c); }
        if (!c.dob && k.birth) c.dob = k.birth;
        if (k.gender) c.gender = k.gender;
        c.cloudId = id; done(); app.open(c.id);
        if (!c.dob) say('لا يوجد تاريخ ميلاد في ملف الحالة: أضفه في لوحة العيادة ليُحسب العمر.');
      } catch (error) { say(cloud().explain?.(error) || String(error.message || error)); }
    });
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-wcloud],[data-wcloud-case],[data-wcloud-signin]'); if (!b) return;
    if ('wcloud' in b.dataset) { const c = A().child(); if (c?.cloudId) send(); else pick(); }
    else if (b.dataset.wcloudCase) choose(b.dataset.wcloudCase);
    else if ('wcloudSignin' in b.dataset) cloud().signIn().then(() => { if (new URLSearchParams(location.search).get('case')) fromBoard(); else pick(); }).catch(() => {});
  });
  window.WordsCloud = { button, typicalPill, send, sections, changed, record, facts, study };
  fromBoard();
  cloud()?.onUser?.(user => { if (user) flush(); });
})();
