/* Mouse test module */
import { $, listen, onLeave, say } from '../state.js';
import { answer, listing, panel } from '../ui.js';

export function mountMouse(stage) {
  const B = ['Left', 'Middle', 'Right', 'Back', 'Forward'];
  const COLORS = ['#0fd3c5', '#f5c26b', '#f7f6f4', '#7cebe3', '#7cebe3'];
  stage.innerHTML =
    panel(
      'area',
      'Click and scroll area',
      `<div class="pad" id="pad"><div class="pad-fx" aria-hidden="true"></div><span class="pad-label">Click with every button and scroll here</span></div><div class="chips">${B.map(b => `<span>${b}</span>`).join('')}</div>`
    ) +
    panel(
      'stats',
      'Readings',
      `<dl class="stats"><div><dt>Clicks</dt><dd id="clicks">0</dd></div><div><dt>Scroll up</dt><dd id="up">0</dd></div><div><dt>Scroll down</dt><dd id="dn">0</dd></div><div><dt>Fastest repeat</dt><dd id="gap">None yet</dd></div></dl>
      <div class="row"><button class="btn line" type="button" id="reset">Reset</button></div><p class="msg" id="msg" aria-live="polite"></p>`
    );

  const pad = $('#pad');
  const fx = $('.pad-fx', pad);
  const chips = stage.querySelectorAll('.chips span');
  const released = {};
  let n, up, dn, best, fast, beatTimer;
  const used = new Set();

  onLeave(() => clearTimeout(beatTimer));

  function pulsePad(x, y, color) {
    pad.style.setProperty('--x', x + 'px');
    pad.style.setProperty('--y', y + 'px');
    pad.style.setProperty('--beat-color', color);
    pad.classList.remove('beating');
    void pad.offsetWidth;
    pad.classList.add('beating');
    clearTimeout(beatTimer);
    beatTimer = setTimeout(() => pad.classList.remove('beating'), 340);
  }

  function spawnBeat(e, labelText, color, isWarn) {
    const rect = pad.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    pulsePad(x, y, color);

    while (fx.childElementCount > 12) fx.firstElementChild.remove();
    const burst = document.createElement('span');
    burst.className = isWarn ? 'beat warn' : 'beat';
    burst.style.setProperty('--x', x + 'px');
    burst.style.setProperty('--y', y + 'px');
    burst.style.setProperty('--beat-color', color);
    burst.innerHTML = `<i class="beat-core"></i><i class="beat-ring"></i><i class="beat-echo"></i><span class="beat-tag">${labelText}</span>`;
    fx.append(burst);
    const cleanup = setTimeout(() => burst.remove(), 1050);
    burst.addEventListener('animationend', ev => {
      if (ev.target.classList.contains('beat-echo')) {
        clearTimeout(cleanup);
        burst.remove();
      }
    });
  }

  function spawnScrollWave(e, dir) {
    const rect = pad.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    pulsePad(x, y, '#0fd3c5');

    while (fx.childElementCount > 12) fx.firstElementChild.remove();
    const wave = document.createElement('span');
    wave.className = `scroll-wave ${dir}`;
    wave.style.setProperty('--y', y + 'px');
    fx.append(wave);
    const cleanup = setTimeout(() => wave.remove(), 520);
    wave.addEventListener('animationend', () => {
      clearTimeout(cleanup);
      wave.remove();
    });
  }

  const judge = () => {
    const worn = Object.keys(fast).filter(b => fast[b] > 1);
    const left = ['Left', 'Right', 'Scroll up', 'Scroll down'].filter(x => !used.has(x));
    const extra = ['Middle', 'Back', 'Forward'].filter(x => !used.has(x));
    if (worn.length) {
      answer('fail', `${listing(worn.map(b => B[b]))} button is double-clicking`, 'One press registered as two, more than once. The switch is probably worn, so repair or replace the mouse.');
    } else if (Object.keys(fast).length) {
      answer('warn', 'One press may have counted twice', `Click the ${B[Object.keys(fast)[0]].toLowerCase()} button slowly ten more times. If it happens again, the switch is worn.`);
    } else if (left.length === 4) {
      answer('wait', 'Click and scroll in the box', 'Try left, right and the wheel in both directions.');
    } else if (left.length) {
      answer('wait', 'Keep going', `Still to try: ${listing(left)}.`);
    } else {
      answer(
        'ok',
        'Your mouse is working',
        extra.length
          ? `No unwanted double-clicks. Not pressed: ${listing(extra)}. Ignore any your mouse doesn’t have.`
          : 'Every button and the wheel respond, with no unwanted double-clicks.'
      );
    }
  };

  const reset = () => {
    n = up = dn = 0;
    best = Infinity;
    fast = {};
    used.clear();
    Object.keys(released).forEach(k => delete released[k]);
    fx.replaceChildren();
    pad.classList.remove('beating');
    judge();
    $('#clicks').textContent = $('#up').textContent = $('#dn').textContent = 0;
    $('#gap').textContent = 'None yet';
    chips.forEach(c => c.classList.remove('done', 'down'));
    say($('#msg'), '');
  };
  reset();
  $('#reset').onclick = reset;

  pad.addEventListener('mousedown', e => {
    e.preventDefault();
    $('#clicks').textContent = ++n;
    chips[e.button]?.classList.add('done', 'down');
    const gap = e.timeStamp - released[e.button];
    const isBounce = gap < 50;
    if (gap < best) {
      best = gap;
      $('#gap').textContent = Math.round(gap) + ' ms';
    }
    const name = B[e.button] || `Button ${e.button + 1}`;
    used.add(B[e.button]);
    if (isBounce) {
      fast[e.button] = (fast[e.button] || 0) + 1;
      say($('#msg'), `${name} clicked twice within 50 ms.`, true);
    }
    spawnBeat(e, isBounce ? `${name} ×2` : name, isBounce ? '#ff5a52' : COLORS[e.button] || '#0fd3c5', isBounce);
    judge();
  });

  listen(window, 'mouseup', e => {
    if (chips[e.button]?.classList.contains('down')) {
      e.preventDefault();
      released[e.button] = e.timeStamp;
      chips[e.button].classList.remove('down');
    }
  });

  pad.addEventListener('contextmenu', e => e.preventDefault());
  pad.addEventListener('auxclick', e => e.preventDefault());
  pad.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      if (e.deltaY < 0) $('#up').textContent = ++up;
      else if (e.deltaY > 0) $('#dn').textContent = ++dn;
      if (e.deltaY) {
        spawnScrollWave(e, e.deltaY < 0 ? 'up' : 'dn');
        used.add(e.deltaY < 0 ? 'Scroll up' : 'Scroll down');
        judge();
      }
    },
    { passive: false }
  );
}
