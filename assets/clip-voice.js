/* The recorded voice of the first words and the vocabulary test (2026-12-30, Google AI Studio voice).
   Clips are loaded whole first (iPhone and iPad do not play a cached file by its address) and ahead of time, so that
   they start inside the tap. `key` names the moment: the same moment drawn again does not speak again. */
(() => {
  'use strict';
  const voice = new Audio(), clips = new Map(); let said = '';
  const load = f => { if (!clips.has(f)) clips.set(f, fetch(`sounds/${f}.m4a`).then(r => { if (!r.ok) throw Error(f); return r.blob(); }).then(b => { const u = URL.createObjectURL(b); clips.set(f, u); return u; }).catch(() => { clips.delete(f); return ''; })); return clips.get(f); };
  const hush = () => { voice.pause(); said = ''; };
  function speak(f, key, again) {
    key = `${f}|${key}`; if (!again && said === key) return; said = key; voice.pause();
    const start = u => { if (!u || said !== key) return; voice.src = u; voice.play().catch(() => { /* the speaker button is there */ }); }, u = load(f);
    if (typeof u === 'string') start(u); else u.then(start);
  }
  window.ClipVoice = { load, speak, hush };
})();
