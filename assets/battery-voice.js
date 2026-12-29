// The recorded voice of the battery: one speaker button on every item, pressed by the therapist. Scoring does not change.
// Clips come from assets/battery-voice-data.js; a number in the list is a pause in ms, «cards» names the cards in the order shown.
(() => {
  'use strict';
  const D = window.BATTERY_VOICE || { play: {}, girl: {}, f: [] }, MINE = new Set(D.f), DIR = 'sounds/battery/';
  const SFX = { sound: 's', use: 'u', story: 't' }, key = (sub, n) => n + (SFX[sub] || '');
  const player = new Audio(), urls = new Map(); let run = 0, on = null, timer = 0, wake = null;
  const girl = c => c?.gender === 'female';
  const list = (sub, n, c, cards = []) => (D.play[key(sub, n)] || []).flatMap(x => x === 'cards' ? cards.flatMap((k, i) => [...(i ? [450] : []), { file: k.file, card: k.card }]) : [typeof x === 'number' ? x : { file: girl(c) && MINE.has(x) ? x + '-f' : x }]);
  const url = f => { if (!urls.has(f)) urls.set(f, fetch(`${DIR}${encodeURIComponent(f)}.m4a`).then(r => { if (!r.ok) throw new Error(f); return r.blob(); }).then(b => URL.createObjectURL(b)).catch(e => { urls.delete(f); throw e; })); return urls.get(f); };
  function stop() { run++; clearTimeout(timer); player.pause(); wake?.(); wake = null; on?.classList.remove('on'); on = null; document.querySelectorAll('.card.named').forEach(x => x.classList.remove('named')); }
  async function play(q, button) {
    const again = on === button; stop(); if (again && button) return;
    const me = ++run; on = button || null; on?.classList.add('on');
    // iOS lets a page speak only from a tap: the element is started here, inside it.
    player.muted = false;
    try {
      const src = q.map(x => typeof x === 'number' ? null : url(x.file)); src.forEach(p => p?.catch(() => {}));
      for (let i = 0; i < q.length; i++) {
        if (typeof q[i] === 'number') { await new Promise(r => { wake = r; timer = setTimeout(r, q[i]); }); if (me !== run) return; continue; }
        const u = await src[i]; if (me !== run) return;
        const card = q[i].card != null ? document.querySelector(`[data-card="${q[i].card}"]`) : null; card?.classList.add('named');
        await new Promise((ok, no) => { wake = ok; player.onended = ok; player.onerror = () => no(new Error('play')); player.src = u; player.play().catch(no); });
        card?.classList.remove('named'); if (me !== run) return;
      }
    } catch { if (me === run) { stop(); return; } }
    if (me === run) stop();
  }
  const ICON = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6"/><path d="M18 6.500a8 8 0 0 1 0 11"/></svg>';
  const button = (sub, n) => D.play[key(sub, n)] ? `<button type="button" class="speak" data-speak="${n}" aria-label="تشغيل الصوت" title="تشغيل الصوت">${ICON}</button>` : '';
  // cards: [{ file, card }] in the order shown; intro: the instruction, said before the first item of a part
  const wire = (sub, c, cards, intro) => document.querySelectorAll('[data-speak]').forEach(b => { const q = [...(intro ? [{ file: girl(c) && MINE.has(intro) ? intro + '-f' : intro }, 800] : []), ...list(sub, b.dataset.speak, c, cards)]; q.forEach(x => x.file && url(x.file).catch(() => {})); b.onclick = () => play(q, b); });
  const text = (sub, it, c) => girl(c) && D.girl[key(sub, it.n)] || it.prompt;
  window.BatteryVoice = { button, wire, stop, text, list };
})();
