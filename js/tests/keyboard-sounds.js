/* Web Audio mechanical keyboard sound engine powered by Zeekey sample packs */
import { SITE } from '../state.js';

export const SOUND_PACKS = [
  {
    id: 'classic-mechanical',
    name: 'Classic Mechanical',
    desc: 'Crisp classic mechanical switch profile',
    samples: {
      alpha: ['alpha-01.wav', 'alpha-02.wav', 'alpha-03.wav', 'alpha-04.wav', 'alpha-05.wav', 'alpha-06.wav', 'alpha-07.wav', 'alpha-08.wav'],
      backspace: ['backspace-01.wav'],
      enter: ['enter-01.wav'],
      fallback: ['fallback-01.wav'],
      modifier: ['modifier-01.wav', 'modifier-02.wav', 'modifier-03.wav'],
      number: ['number-01.wav', 'number-02.wav', 'number-03.wav', 'number-04.wav'],
      punctuation: ['punctuation-01.wav', 'punctuation-02.wav', 'punctuation-03.wav', 'punctuation-04.wav'],
      spacebar: ['spacebar-01.wav']
    }
  },
  {
    id: 'cream-thock',
    name: 'Cream Thock',
    desc: 'Deep cushioned thocky bottom-out',
    samples: {
      alpha: ['alpha-01.wav', 'alpha-02.wav', 'alpha-03.wav', 'alpha-04.wav', 'alpha-05.wav'],
      backspace: ['backspace-01.wav'],
      enter: ['enter-01.wav'],
      fallback: ['fallback-01.wav'],
      modifier: ['modifier-01.wav', 'modifier-02.wav', 'modifier-03.wav'],
      number: ['number-01.wav', 'number-02.wav', 'number-03.wav', 'number-04.wav'],
      punctuation: ['punctuation-01.wav', 'punctuation-02.wav', 'punctuation-03.wav', 'punctuation-04.wav'],
      spacebar: ['spacebar-01.wav']
    }
  },
  {
    id: 'soft-linear',
    name: 'Soft Linear',
    desc: 'Smooth muted linear keystrokes',
    samples: {
      alpha: ['alpha-01.wav', 'alpha-02.wav', 'alpha-03.wav', 'alpha-04.wav', 'alpha-05.wav', 'alpha-06.wav', 'alpha-07.wav', 'alpha-08.wav'],
      backspace: ['backspace-01.wav'],
      enter: ['enter-01.wav'],
      fallback: ['fallback-01.wav'],
      modifier: ['modifier-01.wav', 'modifier-02.wav', 'modifier-03.wav'],
      number: ['number-01.wav', 'number-02.wav', 'number-03.wav', 'number-04.wav'],
      punctuation: ['punctuation-01.wav', 'punctuation-02.wav', 'punctuation-03.wav', 'punctuation-04.wav'],
      spacebar: ['spacebar-01.wav']
    }
  },
  {
    id: 'tactile-click',
    name: 'Tactile Click',
    desc: 'Sharp clicky tactile snap',
    samples: {
      alpha: ['alpha-01.wav', 'alpha-02.wav', 'alpha-03.wav', 'alpha-04.wav', 'alpha-05.wav', 'alpha-06.wav', 'alpha-07.wav', 'alpha-08.wav'],
      backspace: ['backspace-01.wav'],
      enter: ['enter-01.wav'],
      fallback: ['fallback-01.wav'],
      modifier: ['modifier-01.wav', 'modifier-02.wav', 'modifier-03.wav'],
      number: ['number-01.wav', 'number-02.wav', 'number-03.wav', 'number-04.wav'],
      punctuation: ['punctuation-01.wav', 'punctuation-02.wav', 'punctuation-03.wav', 'punctuation-04.wav'],
      spacebar: ['spacebar-01.wav']
    }
  },
  {
    id: 'vintage-typewriter',
    name: 'Vintage Typewriter',
    desc: 'Classic mechanical typewriter hammer & carriage return',
    samples: {
      alpha: ['alpha-01.mp3', 'alpha-02.mp3'],
      backspace: ['backspace-01.mp3', 'backspace-02.mp3'],
      enter: ['enter-01.mp3', 'enter-02.mp3'],
      fallback: ['fallback-01.mp3'],
      modifier: ['modifier-01.mp3'],
      number: ['number-01.mp3'],
      punctuation: ['punctuation-01.mp3'],
      spacebar: ['spacebar-01.mp3']
    }
  }
];

const PUNCT = new Set([
  'Backquote',
  'Minus',
  'Equal',
  'BracketLeft',
  'BracketRight',
  'Backslash',
  'Semicolon',
  'Quote',
  'Comma',
  'Period',
  'Slash',
  'NumpadDivide',
  'NumpadMultiply',
  'NumpadSubtract',
  'NumpadAdd',
  'NumpadDecimal'
]);

export function categoryForCode(code = '') {
  if (code === 'Space') return 'spacebar';
  if (code === 'Enter' || code === 'NumpadEnter') return 'enter';
  if (code === 'Backspace' || code === 'Delete') return 'backspace';
  if (/^(Shift|Control|Alt|Meta|CapsLock|Tab|Escape|ContextMenu)/.test(code)) return 'modifier';
  if (/^(Digit|Numpad\d)/.test(code)) return 'number';
  if (code.startsWith('Key')) return 'alpha';
  if (PUNCT.has(code)) return 'punctuation';
  return 'fallback';
}

export function createSoundEngine() {
  let ac = null;
  let master = null;
  let volume = 0.7;
  let closed = false;
  const cache = new Map(); /* packId -> Promise<Record<category, AudioBuffer[]>> */
  const lastPick = new Map();
  const timers = new Set();

  function ensureContext() {
    if (closed) return null;
    if (!ac) {
      ac = new AudioContext();
      master = ac.createGain();
      master.gain.value = volume;
      master.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  }

  function loadPack(packId) {
    if (cache.has(packId)) return cache.get(packId);
    const pack = SOUND_PACKS.find(p => p.id === packId) || SOUND_PACKS[0];
    const ctx = ensureContext();
    if (!ctx) return Promise.resolve({});

    const promise = (async () => {
      const out = {};
      const jobs = [];
      for (const [cat, files] of Object.entries(pack.samples)) {
        out[cat] = [];
        for (const file of files) {
          jobs.push(
            fetch(`${SITE ? SITE.root : './'}sounds/${pack.id}/${file}`)
              .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('HTTP ' + r.status))))
              .then(ab => ctx.decodeAudioData(ab))
              .then(buf => out[cat].push(buf))
              .catch(() => {})
          );
        }
      }
      await Promise.all(jobs);
      return out;
    })();

    cache.set(packId, promise);
    return promise;
  }

  function pickBuffer(packId, cat, map) {
    const list = map[cat]?.length ? map[cat] : map.fallback || [];
    if (!list.length) return null;
    if (list.length === 1) return list[0];
    const key = `${packId}:${cat}`;
    const prev = lastPick.get(key) ?? -1;
    let idx = Math.floor(Math.random() * list.length);
    if (idx === prev) idx = (idx + 1) % list.length;
    lastPick.set(key, idx);
    return list[idx];
  }

  function playBuffer(buf) {
    if (closed || !buf) return;
    const ctx = ensureContext();
    if (!ctx || !master) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    /* Subtle natural mechanical pitch variation (±1.5%) */
    src.playbackRate.value = 0.985 + Math.random() * 0.03;
    src.connect(master);
    src.start(0);
  }

  async function play(packId, code) {
    if (closed) return;
    ensureContext();
    const map = await loadPack(packId);
    if (closed) return;
    const buf = pickBuffer(packId, categoryForCode(code), map);
    playBuffer(buf);
  }

  async function preview(packId) {
    if (closed) return;
    ensureContext();
    const map = await loadPack(packId);
    if (closed) return;
    const seq = [
      ['KeyA', 0],
      ['KeyS', 110],
      ['KeyD', 220],
      ['Space', 350],
      ['Enter', 520]
    ];
    seq.forEach(([code, delay]) => {
      const t = setTimeout(() => {
        timers.delete(t);
        if (closed) return;
        playBuffer(pickBuffer(packId, categoryForCode(code), map));
      }, delay);
      timers.add(t);
    });
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    if (master && ac) master.gain.setTargetAtTime(volume, ac.currentTime, 0.015);
  }

  function close() {
    closed = true;
    timers.forEach(t => clearTimeout(t));
    timers.clear();
    if (ac && ac.state !== 'closed') ac.close().catch(() => {});
    ac = master = null;
  }

  return { loadPack, play, preview, setVolume, close };
}
