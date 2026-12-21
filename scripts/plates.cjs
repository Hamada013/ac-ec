// Finds the separate pictures on each old picture page (images/ac, images/ec) and writes their boxes to
// scripts/plate-boxes.json, so scripts/pictures.json can use them as cards ("plate:ac/43#a2").
// Two cuts per page: "a" joins nearby parts (one box per picture group), "b" keeps pictures that touch apart
// (story panels stacked in pairs); "c" is "a" that also keeps very small pictures. A picture split in "b" is joined back with + ("plate:ac/61#b1+b5").
// With --sheets <folder> it also draws each page with its numbered boxes, to check them by eye.
// Needs sharp: SHARP=/path/to/node_modules/sharp node scripts/plates.cjs [--sheets <folder>]
const fs = require('fs'), path = require('path');
const sharp = require(process.env.SHARP || 'sharp');
const root = path.resolve(__dirname, '..'), STEP = 4, CUTS = { a: [5, 0.002], b: [1, 0.002], c: [5, 0.0002] };
async function boxes(file, [GAP, MIN]) {
  const img = sharp(file).flatten({ background: '#ffffff' }), meta = await img.metadata();
  const w = Math.ceil(meta.width / STEP), h = Math.ceil(meta.height / STEP);
  const { data } = await img.resize(w, h, { kernel: 'nearest' }).raw().toBuffer({ resolveWithObject: true });
  const ink = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2]; ink[i] = Math.min(r, g, b) < 238 ? 1 : 0; }
  // Grow the ink a little so the parts of one picture join, then take each joined area.
  const grown = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ink[y * w + x])
    for (let dy = -GAP; dy <= GAP; dy++) for (let dx = -GAP; dx <= GAP; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h) grown[Y * w + X] = 1; }
  const seen = new Uint8Array(w * h), found = [];
  for (let s = 0; s < w * h; s++) {
    if (!grown[s] || seen[s]) continue;
    let x0 = w, y0 = h, x1 = 0, y1 = 0, n = 0; const stack = [s]; seen[s] = 1;
    while (stack.length) {
      const p = stack.pop(), x = p % w, y = (p - x) / w;
      if (ink[p]) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      for (const q of [p - 1, p + 1, p - w, p + w]) if (q >= 0 && q < w * h && !seen[q] && grown[q] && Math.abs((q % w) - x) <= 1) { seen[q] = 1; stack.push(q); }
    }
    if (n > MIN * w * h) found.push([x0 * STEP, y0 * STEP, Math.min(meta.width, (x1 + 1) * STEP), Math.min(meta.height, (y1 + 1) * STEP)]);
  }
  // Reading order: rows from the top, each row right to left (Arabic).
  found.sort((a, b) => a[1] - b[1]);
  const rows = [];
  for (const b of found) { const row = rows.find(r => b[1] < r.bottom - 0.3 * (b[3] - b[1])); if (row) { row.items.push(b); row.bottom = Math.max(row.bottom, b[3]); } else rows.push({ bottom: b[3], items: [b] }); }
  return { width: meta.width, height: meta.height, boxes: rows.flatMap(r => r.items.sort((a, b) => b[2] - a[2])) };
}
(async () => {
  const out = {}, sheets = process.argv.includes('--sheets') ? process.argv[process.argv.indexOf('--sheets') + 1] : '';
  for (const test of ['ac', 'ec']) for (const f of fs.readdirSync(path.join(root, 'images', test)).filter(f => f.endsWith('.webp')).sort((a, b) => parseInt(a) - parseInt(b))) {
    const key = `${test}/${parseInt(f)}`, file = path.join(root, 'images', test, f);
    out[key] = {};
    for (const [cut, gap] of Object.entries(CUTS)) {
    const r = await boxes(file, gap);
    out[key][cut] = r.boxes;
    if (sheets) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${r.width}" height="${r.height}">${r.boxes.map(([x0, y0, x1, y1], i) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="none" stroke="#e11" stroke-width="6"/><rect x="${x0}" y="${y0}" width="110" height="70" fill="#e11"/><text x="${x0 + 55}" y="${y0 + 54}" font-size="56" font-family="Arial" font-weight="bold" fill="#fff" text-anchor="middle">${cut}${i + 1}</text>`).join('')}<text x="20" y="70" font-size="64" font-family="Arial" font-weight="bold" fill="#11e">${key}</text></svg>`;
      fs.mkdirSync(path.join(sheets, cut), { recursive: true });
      const drawn = await sharp(file).flatten({ background: '#ffffff' }).composite([{ input: Buffer.from(svg) }]).png().toBuffer();
      await sharp(drawn).resize({ height: 900 }).png().toFile(path.join(sheets, cut, key.replace('/', '-') + '.png'));
    }
    }
  }
  fs.writeFileSync(path.join(__dirname, 'plate-boxes.json'), JSON.stringify(out) + '\n');
  console.log('Pages:', Object.keys(out).length);
})().catch(e => { console.error(e); process.exit(1); });
