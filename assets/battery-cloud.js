/* The battery and the clinic's case files (2026-12-21): every visit goes to the forms dashboard, under the child's
   case, as form 'ac-ec' (tab «اللغة»), the same id the old AC/EC screens used, so old and new visits sit together.
   - A child here is linked to one clinic case (child.cloudId). The dashboard's «تقييم جديد» opens the battery with
     ?case=<id> and that child is opened (or made from the case) by itself. A child not linked yet: the cloud button on
     the visit page links it to a case. Children are never made anywhere else.
   - Sending is automatic once linked: a few seconds after the last answer, and when the report opens. The cloud
     button sends every visit again (same ids, so nothing doubles).
   - Sections (Arabic): «النتائج» holds the ages in months (the dashboard draws one line each), «الاختبارات» each
     subtest's % of the items expected for the age with its raw score, «ملاحظات» the weakest part of each subtest.
   - A save that fails waits on this device under «غير مرتبطة» on the forms dashboard (same site, same storage key).
   Needs assets/speech-cloud.js (identical copy of the speech website's), BatteryApp and BatteryReport. */
(() => {
  'use strict';
  const FORM = 'ac-ec', TITLE = 'بطارية اللغة العربية', UNLINKED = 'speech-forms-unlinked', A = () => window.BatteryApp, cloud = () => window.SpeechCloud;
  const DEMO = location.protocol === 'file:' || new URLSearchParams(location.search).has('demo');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const get = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const say = t => { const n = document.getElementById('toast'); if (!n) return; n.textContent = t; n.hidden = false; n.className = 'toast'; clearTimeout(say.t); say.t = setTimeout(() => { n.hidden = true; }, 4000); };

  // ---- One visit as the dashboard's sections ----
  function sections(c, v) {
    const app = A(), D = window.BatteryReport.data(c, v, { ageAt: app.ageAt, months: app.months }); if (D.empty) return [];
    const m = r => `${r.ae?.below ? 'أقل من ' : r.ae?.above ? 'أكثر من ' : ''}${D.fa(r.v)} · بالأشهر: ${r.v}`;
    const res = D.rows.map(r => ({ label: D.label(r.k), value: m(r) + (r.gap ? ` · ${D.gapText(D.ref - r.v)}` : '') + (r.from != null ? ` · منذ تشغيل الجهاز بعمر ${D.fa(r.from)}` : '') }));
    const subs = D.S.subs.filter(s => s.pct != null);
    return [
      { title: 'النتائج', items: res },
      { title: 'الاختبارات', items: subs.map(s => ({ label: D.subs.find(x => x.id === s.id)?.name || s.id, value: `${s.pct}% من البنود المتوقعة للعمر · الدرجة الخام ${s.raw} من ${s.max}` })) },
      { title: 'ملاحظات', items: D.subs.filter(s => s.note).map(s => ({ label: s.name, value: s.note.replace(/\u200e/g, '') })) }
    ].filter(s => s.items.length);
  }
  const docId = v => `${FORM}-${v.id}`;
  const details = (c, v, who) => ({ form: FORM, title: TITLE, date: v.date, examiner: '', child: who, sections: sections(c, v), assessmentId: docId(v) });
  const started = (c, v) => sections(c, v).length > 0;

  // ---- Sending ----
  async function send(list, auto) {
    const c = A()?.child(); if (!c || !cloud() || DEMO) return;
    if (!c.cloudId) { if (!auto) pick(); return; }
    list = (list || c.battery || []).filter(v => started(c, v));
    if (!list.length) { if (!auto) say('لا شيء للإرسال بعد: سجّل إجابات أولاً.'); return; }
    if (auto && !(await cloud().user().catch(() => null))) return;
    if (!auto) say('جارٍ الحفظ في ملف الحالة…');
    try {
      if (!(await cloud().user())) await cloud().signIn();
      for (const v of list) await cloud().saveAssessment(details(c, v, { id: c.cloudId, name: c.name }));
      put(UNLINKED, get(UNLINKED, []).filter(x => !list.some(v => x.id === docId(v))));
      if (!auto) say(`حُفظ في ملف الحالة (${list.length === 1 ? 'زيارة واحدة' : list.length === 2 ? 'زيارتان' : `${list.length} زيارات`}).`);
    } catch (error) {
      const kept = get(UNLINKED, []).filter(x => !list.some(v => x.id === docId(v)));
      for (const v of list) kept.push({ id: docId(v), kept: new Date().toISOString(), details: { ...details(c, v, { name: c.name, birth: c.dob || undefined }), assessmentId: undefined } });
      put(UNLINKED, kept);
      say(`${cloud().explain?.(error) || 'تعذّر الحفظ.'} حُفظ على هذا الجهاز في «غير مرتبطة» بلوحة النماذج.`);
    }
  }
  let timer = 0;
  function changed(id, now) {
    const c = A()?.child(), v = c?.battery?.find(x => x.id === id);
    if (!v || !c.cloudId) return;
    clearTimeout(timer); timer = setTimeout(() => send([v], true), now ? 0 : 4000);
  }

  // ---- The cloud button on the visit page (icon only) ----
  const ICON = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/></svg>';
  const button = c => DEMO || !c ? '' : `<button type="button" class="ib cloud${c.cloudId ? ' on' : ''}" data-cloud aria-label="${c.cloudId ? 'حفظ في ملف الحالة' : 'ربط بحالة'}" title="${c.cloudId ? 'محفوظ في ملف الحالة: اضغط للحفظ الآن' : 'غير مرتبط بحالة: اضغط للربط'}">${ICON}</button>`;

  // ---- Choosing the clinic case ----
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
      if (!(await cloud().user())) { d.querySelector('#cloudPickNote').innerHTML = 'سجّل الدخول بحساب العيادة أولاً. <button type="button" class="btn main" data-cloud-signin>تسجيل الدخول</button>'; return; }
      cases = await cloud().children(); list();
    } catch (error) { d.querySelector('#cloudPickNote').textContent = cloud()?.explain?.(error) || String(error.message || error); }
  }
  function list() {
    const d = document.getElementById('cloudSheet'), text = d.querySelector('#cloudSearch').value, q = cloud().normalizeName(text), digits = text.replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g, '');
    const c = A().child();
    const rows = cases.filter(x => !q || cloud().normalizeName(x.name).includes(q) || (digits && String(x.code || '').includes(digits))).sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));
    d.querySelector('#cloudPickNote').textContent = rows.length ? '' : 'لا توجد حالة بهذا الاسم. تُضاف الحالات من لوحة النماذج أو صفحة التقارير.';
    d.querySelector('#cloudCases').innerHTML = rows.map(x => `<button type="button" class="ccase" data-cloud-case="${esc(x.id)}" aria-pressed="${c?.cloudId === x.id}"><b dir="auto">${esc(x.name)}</b><bdi dir="ltr">${esc(cloud().formatCode?.(x.code) || x.code || '')}</bdi></button>`).join('');
  }
  async function choose(id) {
    const app = A(), store = app.store(), c = app.child(); if (!c) return;
    for (const other of store.children) if (other.cloudId === id && other.id !== c.id) delete other.cloudId;
    const k = cases.find(x => x.id === id); if (k?.birth && !c.dob) c.dob = k.birth;
    c.cloudId = id; app.save(); close(); app.render(); await send();
  }

  // ---- ?case=<id> from the forms dashboard: open (or make) that child ----
  async function fromDashboard() {
    const params = new URLSearchParams(location.search), id = params.get('case');
    if (!id || !cloud()) return;
    const done = () => { params.delete('case'); history.replaceState(history.state, '', location.pathname + (params.toString() ? '?' + params : '') + location.hash); };
    const app = A(), store = app.store(), linked = store.children.find(c => c.cloudId === id);
    if (linked) { done(); app.open(linked.id); return; }
    say('جارٍ فتح الحالة…');
    cloud().onUser(async user => {
      if (!user) { sheet('<p>سجّل الدخول بحساب العيادة لفتح هذه الحالة.</p><button type="button" class="btn main" data-cloud-signin>تسجيل الدخول</button>'); return; }
      close();
      try {
        const k = (await cloud().children()).find(x => x.id === id);
        if (!k) { done(); say('هذه الحالة غير موجودة في التقارير.'); return; }
        const norm = cloud().normalizeName;
        let c = store.children.find(x => !x.cloudId && norm(x.name) === norm(k.name));
        if (!c) { c = { id: app.uid(), name: k.name, dob: k.birth || '', assessments: [] }; store.children.push(c); }
        if (!c.dob && k.birth) c.dob = k.birth;
        c.cloudId = id; done(); app.open(c.id);
        if (!c.dob) say('لا يوجد تاريخ ميلاد في ملف الحالة: أضفه في لوحة النماذج ليُحسب العمر.');
      } catch (error) { say(cloud().explain?.(error) || String(error.message || error)); }
    });
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cloud],[data-cloud-case],[data-cloud-signin]'); if (!b) return;
    if ('cloud' in b.dataset) { const c = A().child(); if (c?.cloudId) send(); else pick(); }
    else if (b.dataset.cloudCase) choose(b.dataset.cloudCase);
    else if ('cloudSignin' in b.dataset) cloud().signIn().then(() => { const id = new URLSearchParams(location.search).get('case'); if (id) fromDashboard(); else pick(); }).catch(() => {});
  });
  window.ACECCloud = { button, send, sections, changed };
  fromDashboard();
})();
