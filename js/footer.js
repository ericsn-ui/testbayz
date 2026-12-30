/* The closing screen: one reveal, keyboard letter lamps, and the dotted wordmark & animated meter */
import { $ } from './state.js';

export function initFooter() {
  const outro = $('body > footer');
  if (!outro) return;
  const $$ = (s, el) => [...el.querySelectorAll(s)];

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    outro.classList.add('armed');
    const seen = new IntersectionObserver(
      list =>
        list.forEach(x => {
          if (x.isIntersecting) {
            x.target.classList.add('play');
            seen.unobserve(x.target);
          }
        }),
      { threshold: 0.35 }
    );
    $$('.cine', outro).forEach(el => seen.observe(el));
  }

  const typed = new Set();
  let redraw = () => {};
  const lamp = (e, on) => {
    if (e.target.closest?.('input, textarea, select') || e.key.length !== 1) return;
    const k = e.key.toLowerCase();
    $$('[data-k]', outro).forEach(el => el.dataset.k === k && el.classList.toggle('lit', on));
    on ? typed.add(k) : typed.delete(k);
    redraw();
  };
  addEventListener('keydown', e => lamp(e, true));
  addEventListener('keyup', e => lamp(e, false));
  addEventListener('blur', () => {
    $$('.lit', outro).forEach(el => el.classList.remove('lit'));
    typed.clear();
    redraw();
  });

  /* The wordmark and meter as a field of dots; the SVG stays as the fallback */
  const box = $('.horizon', outro);
  const cv = document.createElement('canvas');
  const g = cv.getContext?.('2d');
  if (!box || !g) return;

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LEVELS = [18, 30, 24, 46, 38, 62, 50, 34, 56, 78, 66, 48, 84, 100, 72, 58, 90, 68, 44, 60, 76, 52, 36, 54, 42, 28, 40, 22, 32, 16];
  const NAME = [...$$('[data-k]', box)].map(el => el.dataset.k);
  const HEAD = 28;
  const METER = 7;
  let W = 0;
  let H = 0;
  let step = 8;
  let dots = [];
  let sparks = [];
  let seen = false;
  let born = 0;
  let frame = 0;
  let twinkleAt = 0;
  let sparkAt = 0;
  let sweepAt = -1e4;
  const at = { x: -1e4, y: -1e4, on: false };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const ORANGE = [15, 211, 197];
  const FOG = [214, 222, 222];
  const WHITE = [255, 255, 255];

  function build() {
    W = box.clientWidth;
    if (!W) return;
    const capH = Math.min(W * 0.17, Math.max(70, innerHeight * 0.165));
    step = Math.max(3.4, capH / 17);
    H = Math.ceil(HEAD + METER * step + step * 2 + capH + step);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr;
    cv.height = H * dpr;
    cv.style.height = H + 'px';
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    /* draw the name on a hidden canvas, thickened, then keep a dot wherever there is ink */
    const off = document.createElement('canvas');
    const o = off.getContext('2d', { willReadFrequently: true });
    off.width = W;
    off.height = Math.ceil(capH);
    const size = 200;
    const font = `${size}px Michroma, sans-serif`;
    const weight = size * 0.075;
    o.font = font;
    const m = NAME.map(c => o.measureText(c.toUpperCase()));
    const ink = m.map(x => x.actualBoundingBoxLeft + x.actualBoundingBoxRight + weight);
    const tall = Math.max(...m.map(x => x.actualBoundingBoxAscent)) + weight;
    const gap = size * 0.09;
    const sx = W / (ink.reduce((a, b) => a + b, 0) + gap * (NAME.length - 1));
    const sy = capH / tall;
    const spans = [];
    let x = 0;
    o.fillStyle = o.strokeStyle = '#fff';
    o.lineWidth = weight;
    o.lineJoin = 'miter';
    NAME.forEach((c, i) => {
      o.setTransform(sx, 0, 0, sy, x * sx, capH - (weight / 2) * sy);
      o.font = font;
      const px = m[i].actualBoundingBoxLeft + weight / 2;
      o.strokeText(c.toUpperCase(), px, 0);
      o.fillText(c.toUpperCase(), px, 0);
      spans.push([x * sx, (x + ink[i]) * sx, c]);
      x += ink[i] + gap;
    });

    const data = o.getImageData(0, 0, off.width, off.height).data;
    const cols = Math.floor(W / step);
    const pad = (W - cols * step) / 2 + step / 2;
    const top = HEAD + METER * step + step * 2;
    dots = [];
    const add = (hx, hy, extra) => dots.push({ hx, hy, x: hx, y: hy, c: mix(ORANGE, FOG, hx / W), seed: Math.random(), ...extra });
    for (let cx = 0; cx < cols; cx++) {
      const hx = pad + cx * step;
      for (let cy = 0; cy * step < capH; cy++) {
        const hy = cy * step + step / 2;
        const px = Math.min(off.width - 1, Math.round(hx));
        const py = Math.min(off.height - 1, Math.round(hy));
        if (data[(py * off.width + px) * 4 + 3] > 110) {
          add(hx, top + hy, { k: spans.find(s => hx >= s[0] && hx <= s[1])?.[2] });
        }
      }
      if (cx % 4 === 3) continue; /* gap between meter bars */
      const level = LEVELS[Math.floor(cx / 4) % LEVELS.length] / 100;
      for (let r = 0; r < METER; r++) add(hx, HEAD + (METER - r - 0.5) * step, { meter: true, row: r, level });
    }
    if (born) born = performance.now() - 4000; /* a resize does not replay the entrance */
    redraw();
  }

  function star(x, y, r, alpha, turn, color) {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.globalAlpha = alpha;
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, -r);
    g.quadraticCurveTo(0, 0, r, 0);
    g.quadraticCurveTo(0, 0, 0, r);
    g.quadraticCurveTo(0, 0, -r, 0);
    g.quadraticCurveTo(0, 0, 0, -r);
    g.fill();
    g.restore();
  }

  function paint(now) {
    g.clearRect(0, 0, W, H);
    const R = Math.max(70, Math.min(170, W * 0.11));
    const age = born ? now - born : still ? 1e5 : 0;
    const sweep = ((now - sweepAt) / 1100) * (W + 400) - 200;
    for (const d of dots) {
      let near = 0;
      let tx = d.hx;
      let ty = d.hy;
      if (at.on) {
        const dx = d.hx - at.x;
        const dy = d.hy - at.y;
        const dist = Math.hypot(dx, dy);
        if (dist < R) {
          near = (1 - dist / R) ** 1.4;
          if (!still) {
            const push = near * step * 1.7;
            tx += (dx / (dist || 1)) * push;
            ty += (dy / (dist || 1)) * push;
          }
        }
      }
      /* entrance: rows rise into place from left to right */
      const t = still ? 1 : Math.min(1, Math.max(0, (age - (d.hx / W) * 900 - d.seed * 350) / 800));
      const ease = 1 - (1 - t) ** 4;
      if (!t) continue;
      d.x += (tx - d.x) * (still ? 1 : 0.18);
      d.y += (ty - d.y) * (still ? 1 : 0.18);
      const lit = d.k && typed.has(d.k);
      const shine = still ? 0 : Math.max(0, 1 - Math.abs(d.hx + d.hy * 0.6 - sweep) / 90);
      const glow = Math.max(near, shine * 0.9, lit ? 1 : 0);
      let alpha = ease;
      let r = step * 0.43;
      if (d.meter) {
        const beat = still ? 0 : Math.sin(now / 420 + d.hx / 70) * 0.09;
        const nx = at.on ? Math.max(0, 1 - Math.abs(d.hx - at.x) / R) : 0;
        const filled = d.row < Math.max(1, (d.level + beat + nx * 0.6) * METER);
        r = step * 0.34;
        alpha *= filled ? 0.95 : 0.12;
      }
      const c = glow ? mix(d.c, WHITE, Math.min(1, glow)) : d.c;
      g.globalAlpha = alpha;
      g.fillStyle = `rgb(${c})`;
      g.beginPath();
      g.arc(d.x, d.y + (1 - ease) * (50 + d.seed * 60), r * (1 + near * 0.45 + (lit ? 0.2 : 0)), 0, 6.2832);
      g.fill();
    }
    g.globalAlpha = 1;
    sparks = sparks.filter(s => now - s.born < s.life);
    for (const s of sparks) {
      const t = (now - s.born) / s.life;
      const pop = Math.sin(Math.PI * t);
      star(s.x + s.vx * t, s.y + s.vy * t, s.size * pop, Math.min(1, pop * 1.4), s.turn + t * 1.6, s.color);
    }
  }

  function spark(x, y, size, spread) {
    if (sparks.length > 60) return;
    sparks.push({
      x: x + (Math.random() - 0.5) * spread,
      y: y + (Math.random() - 0.5) * spread,
      size: size * (0.55 + Math.random() * 0.75),
      born: performance.now(),
      life: 600 + Math.random() * 500,
      vx: (Math.random() - 0.5) * 30,
      vy: -12 - Math.random() * 30,
      turn: Math.random(),
      color: Math.random() < 0.4 ? '#0fd3c5' : '#fff'
    });
  }

  function loop(now) {
    frame = 0;
    if (!seen) return;
    if (now > twinkleAt && dots.length) {
      const d = dots[Math.floor(Math.random() * dots.length)];
      if (!d.meter) spark(d.hx, d.hy, step * 1.4, 0);
      twinkleAt = now + 260;
    }
    paint(now);
    frame = requestAnimationFrame(loop);
  }
  redraw = () => {
    if (still) paint(performance.now());
  };

  const point = e => {
    const r = cv.getBoundingClientRect();
    at.x = e.clientX - r.left;
    at.y = e.clientY - r.top;
    at.on = true;
    const now = performance.now();
    if (!still && now > sparkAt) {
      spark(at.x, at.y, step * 1.9, step * 7);
      sparkAt = now + 55;
    }
    redraw();
  };
  cv.addEventListener('pointerenter', e => {
    sweepAt = performance.now();
    point(e);
  });
  cv.addEventListener('pointermove', point);
  cv.addEventListener('pointerdown', e => {
    point(e);
    if (!still) for (let i = 0; i < 16; i++) spark(at.x, at.y, step * 2.4, step * 14);
  });
  for (const type of ['pointerleave', 'pointercancel']) {
    cv.addEventListener(type, () => {
      at.on = false;
      redraw();
    });
  }

  (document.fonts?.load('200px Michroma') || Promise.resolve())
    .catch(() => {})
    .then(() => {
      box.append(cv);
      box.classList.add('dotted');
      build();
      let width = W;
      new ResizeObserver(() => {
        if (box.clientWidth !== width) {
          width = box.clientWidth;
          build();
        }
      }).observe(box);
      if (!('IntersectionObserver' in window)) {
        born = 1;
        seen = true;
        frame = requestAnimationFrame(loop);
        return;
      }
      new IntersectionObserver(
        ([x]) => {
          seen = x.isIntersecting && !still;
          if (x.isIntersecting && x.intersectionRatio >= 0.3 && !born) {
            born = performance.now();
            sweepAt = born + 900;
          }
          if (seen && !frame) frame = requestAnimationFrame(loop);
          redraw();
        },
        { threshold: [0, 0.3] }
      ).observe(box);
    });
}
