/* Touchscreen test module */
import { $ } from '../state.js';
import { answer, area, cover, mapCanvas, panel } from '../ui.js';

export function mountTouch(stage) {
  const canFill = document.fullscreenEnabled;
  stage.innerHTML =
    panel(
      'full',
      'Full-screen test',
      `<p>Squares cover the whole screen, right to the edges. Drag a finger slowly over all of them.</p><div class="row"><button class="btn dot" type="button" id="open">Start full-screen test</button></div>${canFill ? '' : '<p class="small">This browser keeps its own bars on screen, so the area under them can’t be tested.</p>'}`
    ) +
    panel(
      'stats',
      'Readings',
      `<dl class="stats"><div><dt>Squares touched</dt><dd id="cells">Not run</dd></div><div><dt>Fingers at once</dt><dd id="max">0</dd></div><div><dt>Touch points reported</dt><dd>${navigator.maxTouchPoints || 0}</dd></div></dl>`
    ) +
    panel(
      'map',
      'Your screen',
      `<p id="mapnote">After the test, missed squares show here.</p><canvas class="map" id="map" role="img" aria-label="Map of touched and missed squares" hidden></canvas>`
    );

  answer('wait', 'Run the full-screen test', 'It finds areas that ignore your finger, including the edges.');
  let before = null;

  $('#open').onclick = () => {
    const down = new Set();
    const kinds = new Set();
    let done = new Set();
    let cols, rows, timer;
    let max = 0;

    const { el, close } = cover('Touchscreen test', () => {
      clearTimeout(timer);
      removeEventListener('resize', build);
      finish();
    });
    el.classList.add('touching');
    el.insertAdjacentHTML(
      'beforeend',
      '<canvas></canvas><div class="coverbar"><p><strong id="pct">0% covered.</strong> <span>Drag slowly over every square. This bar hides while you drag.</span></p><div class="row"><button class="btn" type="button" id="done">Done</button></div></div>'
    );

    const c = $('canvas', el);
    const g = c.getContext('2d');
    const bar = $('.coverbar', el);
    const cell = n => {
      const w = c.width / cols;
      const h = c.height / rows;
      g.fillStyle = done.has(n) ? '#0fd3c5' : '#2f2f2f';
      g.fillRect((n % cols) * w + 1, Math.floor(n / cols) * h + 1, w - 2, h - 2);
    };

    function build() {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const d = Math.min(2, devicePixelRatio || 1);
      if (c.width === Math.round(w * d) && c.height === Math.round(h * d)) return;
      c.width = Math.round(w * d);
      c.height = Math.round(h * d);
      cols = Math.max(4, Math.round(w / 44));
      rows = Math.max(4, Math.round(h / 44));
      done = new Set();
      g.fillStyle = '#0e0e0e';
      g.fillRect(0, 0, c.width, c.height);
      for (let n = 0; n < cols * rows; n++) cell(n);
      $('#pct').textContent = '0% covered.';
    }

    const hit = e => {
      const x = Math.floor((e.clientX / el.clientWidth) * cols);
      const y = Math.floor((e.clientY / el.clientHeight) * rows);
      if (x < 0 || y < 0 || x >= cols || y >= rows) return;
      const n = y * cols + x;
      if (!done.has(n)) {
        done.add(n);
        cell(n);
      }
    };

    el.onpointerdown = e => {
      if (e.target.closest('.coverbar')) return;
      e.preventDefault();
      clearTimeout(timer);
      bar.classList.add('away');
      kinds.add(e.pointerType);
      down.add(e.pointerId);
      max = Math.max(max, down.size);
      hit(e);
    };
    /* only real readings count: filling the gaps in would hide a dead strip */
    el.onpointermove = e => {
      if (down.has(e.pointerId)) (e.getCoalescedEvents?.() || []).concat(e).forEach(hit);
    };
    el.onpointerup = el.onpointercancel = e => {
      if (!down.delete(e.pointerId) || down.size) return;
      if (done.size === cols * rows) return close();
      $('#pct').textContent = `${Math.floor((done.size / cols / rows) * 100)}% covered.`;
      timer = setTimeout(() => bar.classList.remove('away'), 900);
    };
    /* a tap while the bar fades in can lose its click, so finish on the finger lift */
    $('#done').ontouchend = e => {
      e.preventDefault();
      close();
    };
    $('#done').onclick = close;
    addEventListener('resize', build);
    build();
    $('#done').focus();

    function finish() {
      const total = cols * rows;
      const missed = [...Array(total).keys()].filter(n => !done.has(n));
      const part = done.size / total;
      $('#cells').textContent = `${done.size} / ${total}`;
      $('#max').textContent = max;
      if (!done.size) return answer('wait', 'Run the full-screen test', 'Nothing was touched that time.');
      const m = mapCanvas($('#map'), cols, rows);
      const w = 480 / cols;
      const h = m.canvas.height / rows;
      for (let n = 0; n < total; n++) {
        m.fillStyle = done.has(n) ? '#0fd3c5' : '#4a4a4a';
        m.fillRect((n % cols) * w + 1, Math.floor(n / cols) * h + 1, w - 2, h - 2);
      }
      $('#mapnote').textContent = missed.length ? 'Gray squares did not register.' : 'Every square registered.';
      if ([...kinds].every(k => k === 'mouse')) {
        return answer('wait', 'That was a mouse', 'It shows how the test works, but not whether the screen feels touch. Open this page on your phone or tablet.');
      }
      const fingers = max > 1 ? `Up to ${max} fingers registered at once.` : 'To check multi-touch, run it again with two or more fingers.';
      if (!missed.length) {
        before = null;
        return answer('ok', 'The whole screen responded', fingers);
      }
      if (part < 0.75) {
        return answer('wait', 'Not finished yet', `You covered ${Math.floor(part * 100)}% of the screen. Run it again and go over every square.`);
      }
      const spots = {};
      const spot = n => area(((n % cols) + 0.5) / cols, (Math.floor(n / cols) + 0.5) / rows);
      const same = before?.key === cols + 'x' + rows ? missed.filter(n => before.missed.includes(n)) : [];
      (same.length ? same : missed).forEach(n => (spots[spot(n)] = (spots[spot(n)] || 0) + 1));
      const main = Object.entries(spots).sort((a, b) => b[1] - a[1])[0][0];
      before = { key: cols + 'x' + rows, missed };
      if (same.length) {
        answer('fail', `The same ${same.length > 1 ? `${same.length} squares` : 'square'} missed twice`, `Mostly ${main}. That part of the screen is probably not sensing touch. Remove any screen protector, then try once more.`);
      } else {
        answer('warn', `${missed.length} ${missed.length > 1 ? 'squares' : 'square'} missed`, `Mostly ${main}. Run it again and go slowly there. If the same squares stay gray, that area may be faulty.`);
      }
    }
  };
}
