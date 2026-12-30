// Daily check (GitHub Actions, .github/workflows/norms-check.yml, 2026-12-21; first words added 2026-12-22): counts the typically developing
// children in the 19 norm groups and sends one email when every group has 30 children (first estimates), and one
// when every group has 100 (proper norms). Each email goes once: the state is kept in research/battery.
// Secrets: FIREBASE_SA (service account key), MAIL_USER and MAIL_PASS (a Gmail address and its app password),
// MAIL_TO (who gets it). The log shows counts only, never children's data.
//   node scripts/norms-check.mjs            check, and email when a target is reached
//   node scripts/norms-check.mjs --dry      print the counts and the email, send nothing
import tls from 'node:tls';
import { visits, meta, setMeta, counts, GROUPS, groupLabel, TARGETS, WORD_GROUPS, VOCAB_GROUPS, vocabGroupLabel, vocabCounts, wordGroupLabel, wordCounts } from './research-cloud.mjs';

const dry = process.argv.includes('--dry');

// ---- A small SMTP client (Gmail, TLS on port 465) ----
function sendMail({ user, pass, to, subject, text }) {
  return new Promise((resolve, reject) => {
    const s = tls.connect(465, 'smtp.gmail.com', { servername: 'smtp.gmail.com' }); s.setEncoding('utf8');
    const b64 = x => Buffer.from(x, 'utf8').toString('base64');
    const body = [`From: ${user}`, `To: ${to}`, `Subject: =?UTF-8?B?${b64(subject)}?=`, 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', b64(text).replace(/.{76}/g, '$&\r\n'), '.'].join('\r\n');
    const steps = [null, 'EHLO battery-norms', 'AUTH LOGIN', b64(user), b64(pass), `MAIL FROM:<${user}>`, `RCPT TO:<${to}>`, 'DATA', body, 'QUIT'];
    let i = 0, buf = '';
    s.on('data', d => {
      buf += d; const lines = buf.split('\r\n'); if (!/^\d{3} /m.test(lines.filter(Boolean).pop() || '')) return;
      const last = lines.filter(Boolean).pop(); buf = '';
      if (/^[45]/.test(last)) { s.end(); return reject(Error(`Mail refused at step ${i}: ${last.slice(0, 3)}`)); }
      i++; if (i < steps.length) s.write(steps[i] + '\r\n'); else { s.end(); resolve(); }
    });
    s.on('error', reject);
  });
}

// Three studies: the battery (19 groups), first words (8 groups of 3 months, Arabic list), the vocabulary test (11 one-year groups, 2026-12-30).
const STUDIES = [
  { id: 'battery', name: 'بطارية اللغة', full: 'بطارية اللغة العربية', groups: GROUPS.length, label: groupLabel, count: counts, workbook: 'node scripts/battery-workbook.mjs' },
  { id: 'words', name: 'الكلمات الأولى', full: 'الكلمات الأولى', groups: WORD_GROUPS.length, label: wordGroupLabel, count: wordCounts, workbook: '' },
  { id: 'vocab', name: 'اختبار المفردات', full: 'اختبار المفردات', groups: VOCAB_GROUPS.length, label: vocabGroupLabel, count: vocabCounts, workbook: '' }
];
const { MAIL_USER: user, MAIL_PASS: pass, MAIL_TO: to } = process.env;
let failed = false;
for (const S of STUDIES) {
  const n = S.count(await visits(S.id)), state = await meta(S.id);
  const table = n.map((x, g) => `${S.label(g).padEnd(13)} ${String(x).padStart(4)}`).join('\n');
  const total = n.reduce((a, b) => a + b, 0), lowest = Math.min(...n);
  console.log(`${S.id}: typical children per group (total ${total}, lowest ${lowest}):\n${table}`);
  const reached = lowest >= TARGETS.full && !state.fullSent ? 'full' : lowest >= TARGETS.pilot && !state.pilotSent ? 'pilot' : null;
  if (!reached) { console.log(`${S.id}: no new target reached.`); continue; }
  const subject = `${S.name}: وصلنا إلى ${reached === 'full' ? '100 طفل' : '30 طفلاً'} في كل فئة عمرية`;
  const text = `مرحباً،

وصلت بيانات ${S.full} إلى ${reached === 'full' ? '100 طفل' : '30 طفلاً'} بنمو طبيعي في كل فئة من الفئات العمرية الـ${S.groups}. ${reached === 'full'
    ? 'هذا عدد كافٍ لبناء المعايير الكاملة (المئينات) بدلاً من القيم التقديرية.'
    : 'هذا يكفي لأول تقدير للمعايير ولمراجعة البنود. المعايير الكاملة تحتاج إلى 100 طفل في كل فئة.'}

عدد الأطفال في كل فئة (الطفل يُحسب مرة واحدة في كل فئة):
${table}
المجموع: ${total}

الخطوة التالية: افتح Claude في مجلد ac-ec واطلب بناء ${reached === 'full' ? 'المعايير' : 'التقدير الأول للمعايير'} لـ${S.name}.${S.workbook ? ` ورقة العمل على الماك:\n${S.workbook}` : ''}

هذه رسالة تلقائية من الفحص اليومي.`;
  if (dry) { console.log(`\n--- would send (${S.id}, ${reached}) ---\n${subject}\n\n${text}`); continue; }
  if (!user || !pass || !to) { console.error('Target reached, but MAIL_USER, MAIL_PASS or MAIL_TO is missing.'); failed = true; continue; }
  await sendMail({ user, pass, to, subject, text });
  await setMeta({ [reached === 'full' ? 'fullSent' : 'pilotSent']: new Date().toISOString(), ...(reached === 'full' && !state.pilotSent ? { pilotSent: new Date().toISOString() } : {}) }, S.id);
  console.log(`${S.id}: sent the ${reached} email.`);
}
if (failed) process.exit(1);
