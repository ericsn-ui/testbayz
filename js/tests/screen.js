/* Screen resolution and refresh rate test module */
import { $, listen, onLeave, say } from '../state.js';
import { answer, panel } from '../ui.js';

export function mountScreen(stage) {
  stage.innerHTML = panel(
    'values',
    'Your display',
    `<dl class="stats" id="vals"></dl><div class="row"><button class="btn line" type="button" id="refresh">Refresh values</button><button class="btn line" type="button" id="copy">Copy details</button></div><p class="msg" id="msg" aria-live="polite"></p>`
  );

  let rate = 'Measuring…';
  let raf;
  let rows = [];

  const draw = () => {
    const dpr = devicePixelRatio;
    rows = [
      ['Screen size', `${Math.round(screen.width * dpr)} × ${Math.round(screen.height * dpr)}`],
      ['Scaled size', `${screen.width} × ${screen.height}`],
      ['Pixel ratio', +dpr.toFixed(2)],
      ['Window size', `${innerWidth} × ${innerHeight}`],
      ['Color depth', screen.colorDepth + '-bit'],
      ['Refresh rate', rate],
      ['Orientation', screen.orientation?.type.split('-')[0] || (innerWidth > innerHeight ? 'landscape' : 'portrait')],
      ['Touch points', navigator.maxTouchPoints || 0]
    ];
    $('#vals').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  };

  const measure = () => {
    cancelAnimationFrame(raf);
    rate = 'Measuring…';
    draw();
    answer('wait', 'Measuring your screen', 'This takes about a second.');
    const t = [];
    (function tick(now) {
      if (now) t.push(now);
      if (t.length < 61) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const d = t
        .slice(1)
        .map((v, i) => v - t[i])
        .sort((a, b) => a - b);
      const hz = Math.round(1000 / d[30]);
      rate = `About ${hz} Hz`;
      draw();
      if (hz < 50) {
        answer('warn', `Your screen is refreshing slowly, at about ${hz} Hz`, 'Power saving or a busy computer can cause this. Plug in, close heavy apps, then refresh the values.');
      } else if (hz < 85) {
        answer('ok', `Your screen runs at about ${hz} Hz`, 'That is normal. If yours is sold as 120 Hz or more, raise it in your system display settings.');
      } else {
        answer('ok', `High refresh rate is on, at about ${hz} Hz`, 'Movement and scrolling should look smoother than on a 60 Hz screen.');
      }
    })();
  };

  onLeave(() => cancelAnimationFrame(raf));
  listen(window, 'resize', draw);
  $('#refresh').onclick = measure;
  $('#copy').onclick = () =>
    (navigator.clipboard?.writeText(rows.map(r => r.join(': ')).join('\n')) || Promise.reject()).then(
      () => say($('#msg'), 'Details copied.'),
      () => say($('#msg'), 'Copying is blocked here. Select the values and copy them by hand.', true)
    );
  measure();
}
