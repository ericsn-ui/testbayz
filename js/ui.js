/* Shared UI kit helpers, camera picture judge, full-screen cover & mic quality analysis */
import { $, onLeave, setVerdict } from './state.js';

export const panel = (id, name, html) =>
  `<section class="panel" aria-label="${name}" data-panel="${id}" data-name="${name}"><div class="body">${html}</div></section>`;

export const fill = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min)) * 100 + '%');

/* Drag to reorder: works with mouse, pen and touch */
export function sortable(box, onDone) {
  box.addEventListener('pointerdown', e => {
    const handle = e.target.closest('.handle');
    if (!handle || !e.isPrimary || e.button) return;
    e.preventDefault();
    const item = handle.closest('[data-sort]');
    let last = null;
    item.classList.add('dragging');
    document.body.classList.add('sorting');
    const move = ev => {
      if (ev.clientY < 70) scrollBy(0, -14);
      else if (ev.clientY > innerHeight - 70) scrollBy(0, 14);
      const over = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-sort]');
      if (!over || over === item || over.parentNode !== box) {
        if (over === item) last = null;
        return;
      }
      if (over === last) return;
      last = over;
      item.compareDocumentPosition(over) & Node.DOCUMENT_POSITION_FOLLOWING ? over.after(item) : over.before(item);
    };
    const up = () => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
      item.classList.remove('dragging');
      document.body.classList.remove('sorting');
      onDone();
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  });

  box.addEventListener('click', e => {
    const b = e.target.closest('.mv');
    if (!b) return;
    const item = b.closest('[data-sort]');
    const other = +b.dataset.d < 0 ? item.previousElementSibling : item.nextElementSibling;
    if (other) {
      +b.dataset.d < 0 ? other.before(item) : other.after(item);
      b.focus();
      onDone();
    }
  });
}

export const moveButtons = (name, a, b) =>
  `<button class="mv" data-d="-1" aria-label="Move ${name} earlier">${a}</button><button class="mv" data-d="1" aria-label="Move ${name} later">${b}</button>`;

export function mediaError(kind, e) {
  if (!navigator.mediaDevices) {
    return `This browser blocks the ${kind} here. Open the page in Chrome or Edge, or host it on https.`;
  }
  if (e.name === 'NotAllowedError') {
    return `Access to the ${kind} is blocked. Allow it in the address bar, then start again.`;
  }
  if (e.name === 'NotFoundError') {
    return `No ${kind} was found. Plug one in, then start again.`;
  }
  if (e.name === 'NotReadableError') {
    return `The ${kind} is busy. Close other apps using it, then start again.`;
  }
  return `The ${kind} didn’t start (${e.name}). Reconnect it and try again.`;
}

export async function fillDevices(select, kind, current) {
  const list = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === kind);
  select.replaceChildren(...list.map((d, i) => new Option(d.label || `Device ${i + 1}`, d.deviceId, false, d.deviceId === current)));
  select.hidden = !list.length;
}

/* The plain answer at the top of every test */
export function answer(state, head, more = '') {
  const box = $('#answer');
  if (!box) return;
  setVerdict({ state, head });
  box.hidden = false;
  box.className = 'answer ' + state;
  const h = $('strong', box);
  const p = $('p', box);
  if (h.textContent !== head) h.textContent = head;
  if (p.textContent !== more) p.textContent = more;
}

export const listing = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));

/* x and y run from 0 to 1 */
export const area = (x, y) => {
  const v = ['top', '', 'bottom'][Math.min(2, Math.floor(y * 3))];
  const h = ['left', '', 'right'][Math.min(2, Math.floor(x * 3))];
  return [v, h].filter(Boolean).join(' ') || 'center';
};

/* Is the camera picture usable? Checks the light on a tiny copy of the frame */
const peek = document.createElement('canvas');
peek.width = 32;
peek.height = 18;

export function judgePicture(video) {
  const g = peek.getContext('2d', { willReadFrequently: true });
  g.drawImage(video, 0, 0, 32, 18);
  const d = g.getImageData(0, 0, 32, 18).data;
  let all = 0,
    mid = 0,
    edge = 0,
    m = 0,
    e = 0;
  for (let i = 0; i < 576; i++) {
    const x = i % 32;
    const y = i >> 5;
    const l = d[i * 4] * 0.2126 + d[i * 4 + 1] * 0.7152 + d[i * 4 + 2] * 0.0722;
    all += l / 576;
    if (x > 10 && x < 21 && y > 4) {
      mid += l;
      m++;
    } else if (x < 7 || x > 24) {
      edge += l;
      e++;
    }
  }
  mid /= m;
  edge /= e;
  return all < 12
    ? ['fail', 'Picture is black', 'Open the lens cover or pick another camera.']
    : all < 55
      ? ['warn', 'Picture is dim', 'Turn on a light that faces you.']
      : mid < 75 && edge - mid > 70
        ? ['warn', 'The light is behind you', 'Face the window or lamp instead of sitting in front of it.']
        : ['ok', 'Picture is clear', 'Check your framing.'];
}

/* A full-screen layer shared by the touch and dead pixel tests */
export function cover(name, onClose) {
  const el = document.createElement('div');
  const back = document.activeElement;
  const others = [...document.body.children];
  el.className = 'cover';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', name);
  document.body.append(el);
  others.forEach(o => (o.inert = true));
  let open = true;
  const key = e => {
    if (e.key === 'Escape') close();
  };
  const full = () => {
    if (!document.fullscreenElement) close();
  };
  function close() {
    if (!open) return;
    open = false;
    removeEventListener('keydown', key);
    document.removeEventListener('fullscreenchange', full);
    el.remove();
    others.forEach(o => (o.inert = false));
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    back?.focus?.({ preventScroll: true });
    onClose();
  }
  addEventListener('keydown', key);
  document.addEventListener('fullscreenchange', full);
  onLeave(close);
  el.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
  return { el, close };
}

/* Small picture of the screen for the results */
export function mapCanvas(c, w, h) {
  c.width = 480;
  c.height = Math.round((480 * h) / w);
  c.hidden = false;
  const g = c.getContext('2d');
  g.fillStyle = '#111';
  g.fillRect(0, 0, c.width, c.height);
  return g;
}

/* Mic quality: listen to the room, then to you. Levels are dB relative to the loudest the input can record. */
export const RAW_AUDIO = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };

export function judgeMic(quiet, speak, clipped) {
  const at = (list, q) => [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) * q)] ?? -100;
  const noise = at(quiet, 0.5);
  const voice = at(speak, 0.85);
  const flags = [];
  const flag = (id, bad, title, fix) => flags.push({ id, bad, title, fix });
  if (voice < -60) flag('silent', true, 'Almost no sound reached the mic', 'Check the mute switch and that the right mic is selected.');
  else if (voice - noise < 6) {
    flag('buried', true, 'Your voice didn’t stand out from the room', 'Speak during the second step, move the mic closer, or find a quieter spot.');
  } else {
    if (voice < -36) flag('low', false, 'Your voice is quiet', 'Move closer to the mic or raise the input volume in your system settings.');
    if (noise > -45 || (voice - noise < 15 && noise > -60)) {
      flag('noise', false, 'There is a lot of background noise', 'Turn off fans or music, close the door, or use a headset.');
    }
  }
  if (clipped > 0.001) flag('clip', false, 'Your voice is distorting', 'Lower the input volume or move the mic a little further away.');
  return {
    flags,
    noise: Math.round(noise),
    voice: Math.round(voice),
    state: flags.some(f => f.bad) ? 'fail' : flags.length ? 'warn' : 'ok'
  };
}

/* Opens its own unprocessed stream, so the browser's clean-up does not hide problems */
export async function micQuality(deviceId, { tell, level, alive }) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { ...RAW_AUDIO, ...(deviceId && { deviceId: { exact: deviceId } }) } });
  const ac = new AudioContext();
  const stop = () => {
    stream.getTracks().forEach(t => t.stop());
    if (ac.state !== 'closed') ac.close();
  };
  onLeave(stop);
  try {
    await ac.resume();
    const an = ac.createAnalyser();
    an.fftSize = 2048;
    ac.createMediaStreamSource(stream).connect(an);
    const data = new Float32Array(an.fftSize);
    const quiet = [];
    const speak = [];
    let clips = 0;
    let samples = 0;
    const listenFor = (seconds, into, words) =>
      new Promise((done, fail) => {
        const end = performance.now() + seconds * 1000;
        const timer = setInterval(() => {
          if (!alive()) {
            clearInterval(timer);
            return fail(new Error('left'));
          }
          an.getFloatTimeDomainData(data);
          let sum = 0;
          for (const v of data) {
            sum += v * v;
            if (into === speak && Math.abs(v) >= 0.98) clips++;
          }
          const db = 20 * Math.log10(Math.sqrt(sum / data.length) + 1e-7);
          if (into === speak) samples += data.length;
          const left = (end - performance.now()) / 1000;
          if (left < seconds - 0.4) into.push(db); /* skip the first moment */
          level(Math.max(0, Math.min(100, ((db + 60) / 60) * 100)));
          tell(`${words} ${Math.max(1, Math.ceil(left))}`);
          if (left <= 0) {
            clearInterval(timer);
            done();
          }
        }, 50);
      });
    await listenFor(3, quiet, 'Step 1 of 2: stay quiet.');
    await listenFor(5, speak, 'Step 2 of 2: now talk, as you would on a call.');
    return judgeMic(quiet, speak, clips / (samples || 1));
  } finally {
    stop();
    level(0);
  }
}

export const micVerdict = r =>
  r.state === 'ok' ? 'Sounds good: clear voice, low noise, no distortion.' : r.flags.map(f => f.title).join('. ') + '.';

export const flagList = r =>
  r.state === 'ok'
    ? `<p class="good">${micVerdict(r)}</p>`
    : `<ul class="flags">${r.flags.map(f => `<li class="${f.bad ? 'fail' : 'warn'}"><strong>${f.title}</strong>${f.fix}</li>`).join('')}</ul>`;

export const MIC_NOTE =
  'A guide, not a lab measurement. It listens without your browser’s noise clean-up, so a call app may make you sound better.';
