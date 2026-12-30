/* Dead pixel and screen uniformity test module */
import { $ } from '../state.js';
import { answer, area, cover, listing, mapCanvas, panel } from '../ui.js';

export function mountPixel(stage) {
  const C = [
    ['Black', '#000000', '#fff'],
    ['White', '#ffffff', '#000'],
    ['Red', '#ff0000', '#000'],
    ['Green', '#00ff00', '#000'],
    ['Blue', '#0000ff', '#fff'],
    ['Gray', '#808080', '#000']
  ];
  const DOT = 'Look for a dot that doesn’t match.';
  const S = [
    ...C.map(([name, bg]) => ({ name, bg, hint: DOT })),
    { name: 'Gradient', bg: 'linear-gradient(90deg,#000,#fff)', hint: 'It should fade smoothly. Hard steps or colored bands are a fault.', use: 'Finds banding' },
    { name: 'Backlight glow', bg: '#000', hint: 'Dim the room and check the edges for bright patches. A little glow is normal on LCD screens.', use: 'Finds light leaking at the edges' },
    { name: 'Evenness', bg: '#262626', hint: 'Look for cloudy patches, lines or burned-in shapes.', use: 'Finds stains and burn-in' }
  ];

  stage.innerHTML =
    panel('full', 'Full screen', `<p>Go through ${S.length} full screens. If you see a fault, choose Mark a spot and tap it.</p><div class="row"><button class="btn dot" type="button" data-i="0">Start full-screen test</button></div>`) +
    panel('colors', 'Colors', `<div class="swatches">${C.map(([n, c, t], i) => `<button type="button" style="--c:${c};--t:${t}" data-i="${i}">${n}</button>`).join('')}</div>`) +
    panel('more', 'More screen checks', `<ul class="checks-list">${S.slice(6).map((x, i) => `<li><button class="btn line" type="button" data-i="${i + 6}">${x.name}</button><span>${x.use}</span></li>`).join('')}</ul>`) +
    panel('marks', 'Marked spots', `<p id="marknote">Nothing marked yet.</p><canvas class="map" id="map" role="img" aria-label="Map of the spots you marked" hidden></canvas><div class="row"><button class="btn line" type="button" id="unmark" disabled>Clear marks</button></div>`);

  let i = 0;
  let marks = [];
  const seen = new Set();

  function result() {
    const left = C.filter((_, n) => !seen.has(n)).map(c => c[0]);
    const where = marks.map(m => `${area(m.x, m.y)} on ${S[m.i].name}`);
    $('#unmark').disabled = !marks.length;
    $('#map').hidden = !marks.length;
    $('#marknote').textContent = marks.length ? where.map((w, n) => `${n + 1}: ${w}`).join('. ') + '.' : 'Nothing marked yet.';
    if (marks.length) {
      const g = mapCanvas($('#map'), innerWidth, innerHeight);
      marks.forEach((m, n) => {
        const x = m.x * 480;
        const y = m.y * g.canvas.height;
        g.strokeStyle = '#0fd3c5';
        g.lineWidth = 4;
        g.beginPath();
        g.arc(x, y, 14, 0, 7);
        g.stroke();
        g.fillStyle = '#fff';
        g.font = '500 20px Outfit';
        g.textAlign = x > 440 ? 'right' : 'left';
        g.fillText(n + 1, x + (x > 440 ? -20 : 20), Math.max(18, y + 7));
      });
      return answer(
        marks.some(m => m.i < 6) ? 'fail' : 'warn',
        `${marks.length} ${marks.length > 1 ? 'spots' : 'spot'} marked`,
        `Location: ${listing(where)}. Wipe the screen and look again. If it is still there, check your warranty terms.`
      );
    }
    if (!seen.size) answer('wait', 'Go through every color', 'Most faults show on only one or two colors.');
    else if (left.length) answer('wait', 'Not finished yet', `Still to view: ${listing(left)}.`);
    else {
      answer(
        'ok',
        'No faults marked',
        seen.size === S.length
          ? 'You went through every screen.'
          : `You viewed all six colors. Still optional: ${listing(S.filter((_, n) => !seen.has(n)).map(s => s.name))}.`
      );
    }
  }

  function open(from) {
    i = from;
    let marking = false;
    let idle;
    const { el, close } = cover('Dead pixel test', () => {
      clearTimeout(idle);
      result();
    });
    el.insertAdjacentHTML(
      'beforeend',
      `<div class="rings"></div><div class="coverbar"><p aria-live="polite"><strong></strong> <span></span></p><div class="row"><button class="btn line" type="button" data-go="-1">Back</button><button class="btn" type="button" data-go="1">Next</button><button class="btn line" type="button" id="mark">Mark a spot</button><button class="btn line" type="button" id="undo" hidden>Undo mark</button><button class="btn line" type="button" id="done">Done</button></div></div>`
    );
    const bar = $('.coverbar', el);
    const wake = () => {
      bar.classList.remove('away');
      clearTimeout(idle);
      if (!marking) idle = setTimeout(() => bar.classList.add('away'), 3500);
    };
    const paint = () => {
      seen.add(i);
      el.style.background = S[i].bg;
      $('strong', bar).textContent = marking ? 'Tap the spot' : `${S[i].name}, ${i + 1} of ${S.length}.`;
      $('span', bar).textContent = marking ? '' : S[i].hint;
      $('.row', bar).hidden = marking;
      bar.classList.toggle('marking', marking);
      $('[data-go="1"]', bar).textContent = i === S.length - 1 ? 'Finish' : 'Next';
      $('[data-go="-1"]', bar).disabled = !i;
      $('#undo').hidden = !marks.length;
      $('.rings', el).innerHTML = marks.map((m, n) => `<i style="left:${m.x * 100}%;top:${m.y * 100}%">${n + 1}</i>`).join('');
      wake();
    };
    const step = d => {
      if (i + d >= S.length) return close();
      i = Math.max(0, i + d);
      paint();
    };
    bar.onclick = e => {
      e.stopPropagation();
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.go) step(+b.dataset.go);
      else if (b.id === 'done') close();
      else if (b.id === 'undo') {
        marks.pop();
        paint();
        $('#mark').focus();
      } else {
        marking = true;
        paint();
      }
    };
    el.onclick = e => {
      if (!marking) return step(1);
      marking = false;
      marks.push({ x: e.clientX / el.clientWidth, y: e.clientY / el.clientHeight, i });
      paint();
    };
    el.onpointermove = wake;
    el.onkeydown = e => {
      wake();
      if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    paint();
    $('[data-go="1"]', bar).focus();
  }

  stage.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => open(+b.dataset.i)));
  $('#unmark').onclick = () => {
    marks = [];
    result();
  };
  result();
}
