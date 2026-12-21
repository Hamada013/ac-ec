/* AC/EC and the clinic's case files (decided 2026-12-21): AC/EC is the language assessment of the speech website,
   so every visit goes to the forms dashboard, under the child's case, as form 'ac-ec' (tab «اللغة»).
   - A child here is linked to one clinic case (child.cloudId). The therapist links it on the report page, or the
     dashboard's «تقييم جديد» opens AC/EC with ?case=<id> and the right child is opened (or made) by itself.
   - Sending is automatic once linked: a few seconds after the last answer, and when the report opens. «حفظ في
     التقارير» sends every visit again (same ids, so nothing doubles).
   - Sections: «النتائج» holds the child's age and each test's language age in months (the dashboard draws one line
     each), then raw scores, what the child can do, next steps («الأهداف المقترحة») and the clinician's note.
   - A save that fails waits on this device under «غير مرتبطة» on the forms dashboard (same site, same storage key).
   Needs assets/speech-cloud.js (identical copy of the speech website's) and window.ACECApp from app.js. */
(() => {
  'use strict';
  const FORM = 'ac-ec', UNLINKED = 'speech-forms-unlinked', M = window.ACEC, A = () => window.ACECApp;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const get = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const cloud = () => window.SpeechCloud;
  const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = { cloud: '<path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>' };
  let note = '';

  // ---- One visit as the dashboard's sections (Arabic: the dashboard is Arabic) ----
  const months = m => `${M.arabicAge(m)} · بالأشهر: ${m}`;
  function sections(child, a) {
    const age = M.ageMonths(child.dob, a.date), r = { ac: M.analyze('ac', a.answers.ac), ec: M.analyze('ec', a.answers.ec) }, run = ['ac', 'ec'].filter(t => r[t].started);
    const out = [];
    out.push({ title: 'النتائج', items: [
      age !== null && { label: 'عمر الطفل', value: months(age) },
      ...run.map(t => r[t].langAge && { label: `${M.TESTS[t].name} ${M.TESTS[t].short}`, value: `${months(r[t].langAge.mid)} · ${M.compareText(M.compare(age, r[t]))}${r[t].complete ? '' : ' · أولية: لم يكتمل'}` })].filter(Boolean) });
    out.push({ title: 'الدرجات', items: run.map(t => ({ label: `${M.TESTS[t].short} الدرجة الخام`, value: `${r[t].raw} من ${r[t].max}${r[t].bandLabel ? ` · الفئة ${r[t].bandLabel}` : ''}` })) });
    for (const t of run) {
      const s = M.skillsFor(t, a.answers[t]);
      out.push({ title: `${M.TESTS[t].name}: ما يستطيع فعله`, items: s.can.map((x, i) => ({ label: String(i + 1), value: x })) });
    }
    out.push({ title: 'الأهداف المقترحة', items: run.flatMap(t => M.skillsFor(t, a.answers[t], 3).next.map((x, i) => ({ label: `${M.TESTS[t].short} ${i + 1}`, value: x }))) });
    out.push({ title: 'ملاحظات', items: a.clinicianNote ? [{ label: 'ملاحظات الأخصائي', value: a.clinicianNote }] : [] });
    return out.filter(s => s.items.length);
  }
  const started = a => M.analyze('ac', a.answers.ac).started || M.analyze('ec', a.answers.ec).started;
  const docId = a => `${FORM}-${a.id}`;
  const details = (child, a, who) => ({ form: FORM, title: 'الفهم والتعبير AC/EC', date: a.date, examiner: '', child: who, sections: sections(child, a), assessmentId: docId(a) });

  // ---- Sending ----
  // auto: a quiet send in the background (only when already signed in); otherwise the therapist pressed the button.
  async function send(list, auto) {
    const child = A()?.activeChild(); if (!child?.cloudId || !cloud()) return;
    list = (list || child.assessments).filter(started);
    if (!list.length) { if (!auto) say('لا شيء للإرسال بعد: سجّل إجابات أولاً.'); return; }
    if (auto && !(await cloud().user().catch(() => null))) return say('سجّل الدخول بحساب العيادة ليُحفظ التقييم في ملف الحالة.');
    say('جارٍ الحفظ في التقارير…');
    try {
      if (!(await cloud().user())) await cloud().signIn();
      for (const a of list) await cloud().saveAssessment(details(child, a, { id: child.cloudId, name: child.name }));
      put(UNLINKED, get(UNLINKED, []).filter(x => !list.some(a => x.id === docId(a))));
      say(`حُفظ في ملف الحالة (${list.length === 1 ? 'زيارة واحدة' : `${list.length} زيارات`}).`);
    } catch (error) {
      const kept = get(UNLINKED, []).filter(x => !list.some(a => x.id === docId(a)));
      for (const a of list) kept.push({ id: docId(a), kept: new Date().toISOString(), details: { ...details(child, a, { name: child.name, birth: child.dob || undefined }), assessmentId: undefined } });
      put(UNLINKED, kept);
      say(`${cloud().explain?.(error) || 'تعذّر الحفظ.'} حُفظ على هذا الجهاز في «غير مرتبطة» بلوحة النماذج.`);
    }
  }
  let timer = 0;
  function changed(id, now) {
    const child = A()?.activeChild(), a = child && A().findAssessment(child, id);
    if (!a || !child.cloudId) return;
    clearTimeout(timer); timer = setTimeout(() => send([a], true), now ? 0 : 4000);
  }
  function say(text) { note = text; const n = document.getElementById('cloudNote'); if (n) n.textContent = text; }

  // ---- The panel on the report page (not printed) ----
  function panel(child) {
    if (!child) return '';
    const linked = child.cloudId;
    return `<section class="card cloud-link no-print" id="cloudPanel" aria-labelledby="cloudTitle"><div class="cloud-link-head">
      <span class="cloud-link-icon">${icon(I.cloud)}</span>
      <div><h2 id="cloudTitle">ملف الحالة</h2><p>${linked ? 'تُحفظ الزيارات في ملف الحالة على لوحة النماذج تلقائياً.' : 'غير مرتبط بحالة في التقارير بعد.'}</p></div>
      <div class="cloud-link-actions">${linked
        ? `<button type="button" class="solid" data-cloud-send>${icon(I.cloud)} حفظ في التقارير</button><button type="button" class="ghost" data-cloud-pick>${icon(I.link)} تغيير الحالة</button>`
        : `<button type="button" class="solid" data-cloud-pick>${icon(I.link)} ربط بحالة</button>`}</div></div>
      <p id="cloudNote" class="cloud-link-note" role="status" aria-live="polite">${esc(note)}</p></section>`;
  }
  const redraw = () => { const p = document.getElementById('cloudPanel'); if (p) p.outerHTML = panel(A().activeChild()); };

  // ---- Choosing the clinic case ----
  let cases = [];
  function dialog() {
    let d = document.getElementById('cloudDialog');
    if (d) return d;
    d = document.createElement('dialog'); d.id = 'cloudDialog'; d.className = 'cloud-dialog'; d.setAttribute('aria-labelledby', 'cloudDialogTitle');
    document.body.append(d);
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    return d;
  }
  async function pick() {
    const d = dialog();
    d.innerHTML = `<div class="card-head"><h2 id="cloudDialogTitle">ربط بحالة</h2><button type="button" class="icon-btn" data-cloud-close aria-label="إغلاق">${icon(I.x)}</button></div>
      <label class="field" for="cloudSearch">الاسم أو الرقم<input id="cloudSearch" type="search" autocomplete="off" dir="auto"></label>
      <p class="muted" id="cloudPickNote" role="status">جارٍ التحميل…</p><div class="cloud-cases" id="cloudCases"></div>`;
    d.showModal();
    d.querySelector('#cloudSearch').addEventListener('input', list);
    try {
      if (!cloud()) throw Error('لم يتم تحميل الاتصال بالعيادة.');
      if (!(await cloud().user())) {
        d.querySelector('#cloudPickNote').innerHTML = 'سجّل الدخول بحساب العيادة أولاً. <button type="button" class="ghost" data-cloud-signin>تسجيل الدخول</button>';
        return;
      }
      cases = await cloud().children(); list();
    } catch (error) { d.querySelector('#cloudPickNote').textContent = cloud()?.explain?.(error) || String(error.message || error); }
  }
  function list() {
    const d = dialog(), text = d.querySelector('#cloudSearch').value, q = cloud().normalizeName(text), digits = M.digits(text).replace(/\D/g, '');
    const child = A().activeChild();
    const rows = cases.filter(c => !q || cloud().normalizeName(c.name).includes(q) || (digits && String(c.code || '').includes(digits))).sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));
    d.querySelector('#cloudPickNote').textContent = rows.length ? '' : 'لا توجد حالة بهذا الاسم. تُضاف الحالات من لوحة النماذج أو صفحة التقارير.';
    d.querySelector('#cloudCases').innerHTML = rows.map(c => `<button type="button" class="cloud-case" data-cloud-case="${esc(c.id)}" aria-pressed="${child?.cloudId === c.id}"><b dir="auto">${esc(c.name)}</b><bdi dir="ltr">${esc(cloud().formatCode?.(c.code) || c.code || '')}</bdi></button>`).join('');
  }
  async function choose(id) {
    const app = A(), store = app.store(), child = app.activeChild();
    if (!child) return;
    for (const other of store.children) if (other.cloudId === id && other.id !== child.id) delete other.cloudId;
    child.cloudId = id; app.save(); dialog().close(); redraw();
    await send(); document.querySelector('[data-cloud-send]')?.focus();
  }

  // ---- ?case=<id> from the forms dashboard: open (or make) that child ----
  async function fromDashboard() {
    const params = new URLSearchParams(location.search), id = params.get('case');
    if (!id || !cloud()) return;
    const done = () => { params.delete('case'); history.replaceState(history.state, '', location.pathname + (params.toString() ? '?' + params : '') + location.hash); };
    const app = A(), store = app.store(), linked = store.children.find(c => c.cloudId === id);
    if (linked) { done(); store.activeChild = linked.id; app.save(); app.render(); return; }
    const banner = document.createElement('div'); banner.className = 'cloud-banner'; banner.setAttribute('role', 'status');
    document.getElementById('app')?.before(banner);
    const show = html => { banner.innerHTML = html; };
    show('جارٍ فتح الحالة…');
    cloud().onUser(async user => {
      if (!user) { show('سجّل الدخول بحساب العيادة لفتح هذه الحالة. <button type="button" class="solid" data-cloud-signin>تسجيل الدخول</button>'); return; }
      try {
        const c = (await cloud().children()).find(x => x.id === id);
        if (!c) { done(); show('هذه الحالة غير موجودة في التقارير.'); return; }
        const norm = cloud().normalizeName;
        let child = store.children.find(x => !x.cloudId && norm(x.name) === norm(c.name));
        if (!child) { child = { id: app.uid(), code: app.childCode(), name: c.name, dob: c.birth || '', research: { sex: c.gender || '' }, assessments: [] }; store.children.push(child); }
        if (!child.dob && c.birth) child.dob = c.birth;
        child.cloudId = id; store.activeChild = child.id; app.save(); done(); banner.remove(); app.render();
        // The language age needs the birth date: ask for it when the case has none.
        if (!child.dob) app.editChild(child.id);
      } catch (error) { show(esc(cloud().explain?.(error) || String(error.message || error))); }
    });
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cloud-send],[data-cloud-pick],[data-cloud-case],[data-cloud-close],[data-cloud-signin]');
    if (!b) return;
    if ('cloudSend' in b.dataset) send();
    else if ('cloudPick' in b.dataset) pick();
    else if (b.dataset.cloudCase) choose(b.dataset.cloudCase);
    else if ('cloudClose' in b.dataset) dialog().close();
    else if ('cloudSignin' in b.dataset) cloud().signIn().then(() => document.getElementById('cloudDialog')?.open && pick()).catch(() => {});
  });
  window.ACECCloud = { panel, send, sections, changed };
  fromDashboard();
})();
