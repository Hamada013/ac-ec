// Daily check (GitHub Actions, .github/workflows/norms-check.yml, 2026-12-21): counts the typically developing
// children in the 19 norm groups and sends one email when every group has 30 children (first estimates), and one
// when every group has 100 (proper norms). Each email goes once: the state is kept in research/battery.
// Secrets: FIREBASE_SA (service account key), MAIL_USER and MAIL_PASS (a Gmail address and its app password),
// MAIL_TO (who gets it). The log shows counts only, never children's data.
//   node scripts/norms-check.mjs            check, and email when a target is reached
//   node scripts/norms-check.mjs --dry      print the counts and the email, send nothing
import tls from 'node:tls';
import { visits, meta, setMeta, counts, GROUPS, groupLabel, TARGETS } from './research-cloud.mjs';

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

const n = counts(await visits()), state = await meta();
const table = GROUPS.map((_, g) => `${groupLabel(g).padEnd(11)} ${String(n[g]).padStart(4)}`).join('\n');
const total = n.reduce((a, b) => a + b, 0), lowest = Math.min(...n);
console.log(`Typical children per group (total ${total}, lowest ${lowest}):\n${table}`);

const reached = lowest >= TARGETS.full && !state.fullSent ? 'full' : lowest >= TARGETS.pilot && !state.pilotSent ? 'pilot' : null;
if (!reached) { console.log('No new target reached.'); process.exit(0); }

const T = TARGETS[reached];
const subject = reached === 'full' ? 'بطارية اللغة: وصلنا إلى 100 طفل في كل فئة عمرية' : 'بطارية اللغة: وصلنا إلى 30 طفلاً في كل فئة عمرية';
const text = `مرحباً،

${reached === 'full'
    ? 'وصلت بيانات بطارية اللغة العربية إلى 100 طفل بنمو طبيعي في كل فئة من الفئات العمرية الـ19. هذا عدد كافٍ لبناء المعايير الكاملة (الدرجات المعيارية والمئينات) بدلاً من القيم التقديرية.'
    : 'وصلت بيانات بطارية اللغة العربية إلى 30 طفلاً بنمو طبيعي في كل فئة من الفئات العمرية الـ19. هذا يكفي لأول تقدير للمعايير ولمراجعة البنود. المعايير الكاملة تحتاج إلى 100 طفل في كل فئة.'}

عدد الأطفال في كل فئة (الطفل يُحسب مرة واحدة في كل فئة):
${table}
المجموع: ${total}

الخطوة التالية: افتح Claude في مجلد ac-ec واطلب بناء ${reached === 'full' ? 'المعايير' : 'التقدير الأول للمعايير'}. ورقة العمل على الماك:
node scripts/battery-workbook.mjs

هذه رسالة تلقائية من الفحص اليومي لبطارية اللغة.`;

if (dry) { console.log(`\n--- would send (${reached}, ${T}) ---\n${subject}\n\n${text}`); process.exit(0); }
const { MAIL_USER: user, MAIL_PASS: pass, MAIL_TO: to } = process.env;
if (!user || !pass || !to) { console.error('Target reached, but MAIL_USER, MAIL_PASS or MAIL_TO is missing.'); process.exit(1); }
await sendMail({ user, pass, to, subject, text });
await setMeta({ [reached === 'full' ? 'fullSent' : 'pilotSent']: new Date().toISOString(), ...(reached === 'full' && !state.pilotSent ? { pilotSent: new Date().toISOString() } : {}) });
console.log(`Sent the ${reached} email.`);
