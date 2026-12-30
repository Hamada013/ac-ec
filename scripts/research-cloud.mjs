// Research data of the language battery (2026-12-21), read from the clinic database with a Firebase service account.
// The app sends one record per visit of a typically developing child to research/battery/visits/<visit id>, with no
// name, birth date or case id (assets/battery-cloud.js). This file is shared by the workbook on the Mac
// (scripts/battery-workbook.mjs) and the daily check on GitHub (scripts/norms-check.mjs). No packages needed.
//
// The service account key (Firebase console → Project settings → Service accounts → Generate new private key) is
// read from the FIREBASE_SA environment variable (GitHub secret) or from ../.firebase/service-account.json beside
// the repositories on the Mac. Never put it in a repository.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const PROJECT = 'speech-clinic';
const API = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

// ---- Norm groups: every 6 months to 5:11, then every year to 12:11 (19 groups) ----
export const GROUPS = [...Array.from({ length: 12 }, (_, g) => [g * 6, g * 6 + 5]), ...Array.from({ length: 7 }, (_, k) => [72 + k * 12, 83 + k * 12])];
const ym = m => `${Math.floor(m / 12)}:${m % 12}`;
export const groupLabel = g => `${ym(GROUPS[g][0])}–${ym(GROUPS[g][1])}`;
export const groupOf = m => m == null || m < 0 || m > 155 ? null : m < 72 ? Math.floor(m / 6) : 12 + Math.floor((m - 72) / 12);
export const TARGETS = { pilot: 30, full: 100 };

// ---- Sign-in with the service account ----
export function serviceAccount() {
  const raw = process.env.FIREBASE_SA || (() => { const f = process.env.FIREBASE_SA_FILE || path.resolve(here, '../../.firebase/service-account.json'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; })();
  if (!raw) throw Error('No service account: set FIREBASE_SA, or save the key as .firebase/service-account.json beside the repositories.');
  return JSON.parse(raw);
}
let token = null;
async function auth() {
  if (token && token.until > Date.now()) return token.value;
  const sa = serviceAccount(), now = Math.floor(Date.now() / 1000), b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const body = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
  const jwt = `${body}.${crypto.sign('RSA-SHA256', Buffer.from(body), sa.private_key).toString('base64url')}`;
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) });
  if (!r.ok) throw Error(`Sign-in failed (${r.status})`);
  const j = await r.json(); token = { value: j.access_token, until: Date.now() + 50 * 60 * 1000 }; return token.value;
}

// ---- Firestore values ↔ plain values ----
export function plain(v) {
  if (!v) return null;
  if ('nullValue' in v) return null; if ('booleanValue' in v) return v.booleanValue; if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue); if ('doubleValue' in v) return v.doubleValue; if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(plain);
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, plain(x)]));
  return null;
}
const value = x => x === null || x === undefined ? { nullValue: null } : typeof x === 'boolean' ? { booleanValue: x } : typeof x === 'number' ? (Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x })
  : Array.isArray(x) ? { arrayValue: { values: x.map(value) } } : typeof x === 'object' ? { mapValue: { fields: Object.fromEntries(Object.entries(x).map(([k, v]) => [k, value(v)])) } } : { stringValue: String(x) };

// ---- Reading and writing ----
export async function visits(study = 'battery') {
  const out = []; let page = '';
  do {
    const r = await fetch(`${API}/research/${study}/visits?pageSize=300${page ? `&pageToken=${page}` : ''}`, { headers: { authorization: `Bearer ${await auth()}` } });
    if (!r.ok) throw Error(`Reading the research visits failed (${r.status})`);
    const j = await r.json(); for (const d of j.documents || []) out.push({ id: d.name.split('/').pop(), ...plain({ mapValue: d }) });
    page = j.nextPageToken || '';
  } while (page);
  return out;
}
export async function meta(study = 'battery') {
  const r = await fetch(`${API}/research/${study}`, { headers: { authorization: `Bearer ${await auth()}` } });
  if (r.status === 404) return {}; if (!r.ok) throw Error(`Reading the research state failed (${r.status})`);
  return plain({ mapValue: await r.json() }) || {};
}
export async function setMeta(fields, study = 'battery') {
  const mask = Object.keys(fields).map(k => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join('&');
  const r = await fetch(`${API}/research/${study}?${mask}`, { method: 'PATCH', headers: { authorization: `Bearer ${await auth()}`, 'content-type': 'application/json' }, body: JSON.stringify({ fields: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, value(v)])) }) });
  if (!r.ok) throw Error(`Saving the research state failed (${r.status})`);
}

// ---- Counting: typical children, one per child per group (the first visit in that group) ----
export function firstPerGroup(list) {
  const seen = new Set(), out = [];
  for (const v of list.slice().sort((a, b) => String(a.date || a.month).localeCompare(String(b.date || b.month)))) {
    const g = groupOf(v.normAge ?? v.age); if (g === null || !v.typical) continue;
    const k = `${v.child}|${g}`; if (seen.has(k)) continue; seen.add(k); out.push({ ...v, group: g });
  }
  return out;
}
export const counts = list => { const n = GROUPS.map(() => 0); for (const v of firstPerGroup(list)) n[v.group]++; return n; };

// ---- First words (2026-12-22): research/words/visits, Arabic list only, 3-month groups from 8 to 30 months ----
export const WORD_GROUPS = [[8, 10], [11, 13], [14, 16], [17, 19], [20, 22], [23, 25], [26, 28], [29, 30]];
export const wordGroupLabel = g => `${WORD_GROUPS[g][0]}–${WORD_GROUPS[g][1]} شهراً`;
export const wordGroupOf = m => m == null || m < 8 || m > 30 ? null : Math.min(7, Math.floor((m - 8) / 3));
// ---- The vocabulary test (2026-12-30): research/vocab/visits, one-year groups from 2:6 to 12:11; a visit counts when naming is finished ----
export const VOCAB_GROUPS = [[30, 35], ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(y => [y * 12, y * 12 + 11])];
export const vocabGroupLabel = g => g ? `${g + 2} ${g > 8 ? "سنة" : "سنوات"}` : '2½ سنة';
export function vocabCounts(list) {
  const seen = new Set(), n = VOCAB_GROUPS.map(() => 0);
  for (const v of list.slice().sort((a, b) => String(a.month).localeCompare(String(b.month)))) {
    const m = v.normAge ?? v.age, g = VOCAB_GROUPS.findIndex(([a, b]) => m >= a && m <= b); if (m == null || g < 0 || !v.typical || v.scores?.name == null) continue;
    const k = `${v.child}|${g}`; if (seen.has(k)) continue; seen.add(k); n[g]++;
  }
  return n;
}
export function wordCounts(list) {
  const seen = new Set(), n = WORD_GROUPS.map(() => 0);
  for (const v of list.slice().sort((a, b) => String(a.month).localeCompare(String(b.month)))) {
    const g = wordGroupOf(v.normAge ?? v.age); if (g === null || !v.typical || v.lang !== 'ar') continue;
    if (v.complete === false && !v.scores?.tested) continue; // a parents' list that was not finished
    const k = `${v.child}|${g}`; if (seen.has(k)) continue; seen.add(k); n[g]++;
  }
  return n;
}
