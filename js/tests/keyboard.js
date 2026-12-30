/* Keyboard test module */
import { $, getVisit, isArranging, listen, onLeave, say } from '../state.js';
import { answer, fill, listing, panel } from '../ui.js';
import { SOUND_PACKS, createSoundEngine } from './keyboard-sounds.js';

export function mountKeyboard(stage) {
  const PRIMARY = [
    ['standard', 'Standard (auto)'],
    ['mini', 'Mini / Bluetooth'],
    ['mech', 'Mechanical']
  ];
  const MORE = [
    ['gaming', 'Gaming'],
    ['ergo', 'Ergonomic'],
    ['fold', 'Foldable']
  ];
  const NOTE = {
    standard: 'Full size with navigation keys and number pad.',
    mini: 'Compact. Fn can’t be detected by any browser, so it isn’t counted.',
    mech: 'Tenkeyless (no number pad), the most common mechanical size.',
    gaming: 'Full size. Gaming keys are outlined; hold several to check they all register.',
    ergo: 'Split halves with number pad.',
    fold: 'Compact split halves. Keys reached through Fn aren’t shown.'
  };

  let pref = {};
  try {
    pref = JSON.parse(localStorage.getItem('testbay-kb')) || {};
  } catch {}

  const isMac = /mac|iphone|ipad/i.test(navigator.userAgentData?.platform || navigator.platform);
  let layout = [...PRIMARY, ...MORE].some(x => x[0] === pref.layout) ? pref.layout : 'standard';
  let mac = typeof pref.mac === 'boolean' ? pref.mac : isMac;
  let soundOn = typeof pref.soundOn === 'boolean' ? pref.soundOn : false;
  let soundPack = SOUND_PACKS.some(p => p.id === pref.soundPack) ? pref.soundPack : SOUND_PACKS[0].id;
  let soundVol = typeof pref.soundVol === 'number' ? Math.max(0, Math.min(100, pref.soundVol)) : 75;
  const sounds = createSoundEngine();
  sounds.setVolume(soundVol / 100);
  onLeave(() => sounds.close());
  let letters = null;
  let capture = true;
  let lastEsc = 0;
  let best = 0;
  const done = new Set();
  const held = new Set();
  const downAt = {};
  const upAt = {};
  const twice = {};

  /* a key is [label, codes, width]; no code means it is only drawn */
  const K = (l, c = 'Key' + l, w = 1) => [l, c, w];
  const G = (w = 1) => ['', '', w];
  const run = s => [...s].map(c => K(c));
  const nums = s => [...s].map(n => K(n, 'Digit' + n));
  const F = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => K('F' + (a + i), 'F' + (a + i)));
  const P = {
    tick: ['`', 'Backquote'],
    minus: ['-', 'Minus'],
    eq: ['=', 'Equal'],
    lb: ['[', 'BracketLeft'],
    rb: [']', 'BracketRight'],
    bs: ['\\', 'Backslash'],
    semi: [';', 'Semicolon'],
    quote: ["'", 'Quote'],
    comma: [',', 'Comma'],
    dot: ['.', 'Period'],
    slash: ['/', 'Slash'],
    up: ['↑', 'ArrowUp'],
    down: ['↓', 'ArrowDown'],
    left: ['←', 'ArrowLeft'],
    right: ['→', 'ArrowRight']
  };
  const p = (n, w = 1) => [...P[n], w];
  const names = () => ({
    ctrlL: K(mac ? 'Control' : 'Ctrl', 'ControlLeft'),
    ctrlR: K(mac ? 'Control' : 'Ctrl', 'ControlRight'),
    metaL: K(mac ? '⌘ Cmd' : 'Win', 'MetaLeft'),
    metaR: K(mac ? '⌘ Cmd' : 'Win', 'MetaRight'),
    altL: K(mac ? '⌥ Opt' : 'Alt', 'AltLeft'),
    altR: K(mac ? '⌥ Opt' : 'Alt', 'AltRight'),
    back: mac ? 'Delete' : 'Backspace',
    enter: mac ? 'Return' : 'Enter'
  });
  const W = (key, w) => [key[0], key[1], w];

  function blocks() {
    const n = names();
    const shiftL = w => K('Shift', 'ShiftLeft', w);
    const shiftR = w => K('Shift', 'ShiftRight', w);
    const qwe = [...run('QWERTYUIOP'), p('lb'), p('rb')];
    const asd = [...run('ASDFGHJKL'), p('semi'), p('quote')];
    const zxc = [...run('ZXCVBNM'), p('comma'), p('dot'), p('slash')];
    const main = [
      [K('Esc', 'Escape'), G(0.5), ...F(1, 4), G(0.5), ...F(5, 8), G(0.5), ...F(9, 12)],
      [p('tick'), ...nums('1234567890'), p('minus'), p('eq'), K(n.back, 'Backspace', 2)],
      [K('Tab', 'Tab', 1.5), ...qwe, p('bs', 1.5)],
      [K('Caps', 'CapsLock', 1.75), ...asd, K(n.enter, 'Enter', 2.25)],
      [shiftL(2.25), ...zxc, shiftR(2.75)],
      mac
        ? [W(n.ctrlL, 1.5), W(n.altL, 1.25), W(n.metaL, 1.5), K('Space', 'Space', 7), W(n.metaR, 1.5), W(n.altR, 1.25), W(n.ctrlR, 1.5)]
        : [W(n.ctrlL, 1.5), W(n.metaL, 1.25), W(n.altL, 1.25), K('Space', 'Space', 6.5), W(n.altR, 1.25), W(n.metaR, 1.25), K('Menu', 'ContextMenu'), W(n.ctrlR, 1.5)]
    ];
    const nav = [
      mac ? [K('F13', 'F13 PrintScreen'), K('F14', 'F14 ScrollLock'), K('F15', 'F15 Pause')] : [K('PrtSc', 'PrintScreen'), K('ScrLk', 'ScrollLock'), K('Pause', 'Pause')],
      [mac ? K('Help', 'Insert Help') : K('Ins', 'Insert'), K('Home', 'Home'), K('PgUp', 'PageUp')],
      [K(mac ? 'Fwd Del' : 'Del', 'Delete'), K('End', 'End'), K('PgDn', 'PageDown')],
      [G(3)],
      [G(), p('up'), G()],
      [p('left'), p('down'), p('right')]
    ];
    const N = d => K(String(d), 'Numpad' + d);
    const num = [
      [G(4)],
      [K(mac ? 'Clear' : 'Num', 'NumLock'), K('/', 'NumpadDivide'), K('*', 'NumpadMultiply'), K('-', 'NumpadSubtract')],
      [N(7), N(8), N(9), K('+', 'NumpadAdd')],
      [N(4), N(5), N(6), G()],
      [N(1), N(2), N(3), K('Ent', 'NumpadEnter')],
      [K('0', 'Numpad0', 2), K('.', 'NumpadDecimal'), G()]
    ];

    if (layout === 'standard' || layout === 'gaming') return [['main', main], ['nav', nav], ['num', num]];
    if (layout === 'mech') return [['main', main], ['nav', nav]];
    const fn = ['Fn', '', 1];
    if (layout === 'mini') {
      return [
        [
          'main',
          [
            [K('Esc', 'Escape', 1.5), ...F(1, 12), K(mac ? 'Fwd Del' : 'Del', 'Delete', 1.5)],
            main[1],
            main[2],
            main[3],
            [shiftL(2), ...zxc, shiftR(1), p('up'), K('PgDn', 'PageDown')],
            [
              fn,
              W(n.ctrlL, 1.25),
              W(mac ? n.altL : n.metaL, 1.25),
              W(mac ? n.metaL : n.altL, 1.25),
              K('Space', 'Space', 5.25),
              W(mac ? n.metaR : n.altR, 1),
              W(mac ? n.altR : n.ctrlR, 1),
              p('left'),
              p('down'),
              p('right')
            ]
          ]
        ]
      ];
    }
    const space = K('Space', 'Space', 3);
    const mods = [W(n.ctrlL, 1.5), W(mac ? n.altL : n.metaL, 1.25), W(mac ? n.metaL : n.altL, 1.25)];
    if (layout === 'ergo') {
      return [
        [
          'half l',
          [
            [K('Esc', 'Escape'), ...F(1, 5)],
            [p('tick'), ...nums('12345')],
            [K('Tab', 'Tab', 1.5), ...run('QWERT')],
            [K('Caps', 'CapsLock', 1.75), ...run('ASDFG')],
            [shiftL(2.25), ...run('ZXCVB')],
            [...mods, space]
          ]
        ],
        [
          'half r',
          [
            [...F(6, 12), K('Del', 'Delete')],
            [...nums('67890'), p('minus'), p('eq'), K(n.back, 'Backspace', 2)],
            [...run('YUIOP'), p('lb'), p('rb'), p('bs', 1.5)],
            [...run('HJKL'), p('semi'), p('quote'), K(n.enter, 'Enter', 2.25)],
            [...run('NM'), p('comma'), p('dot'), p('slash'), p('up'), shiftR(1.75)],
            [space, n.altR, p('left'), p('down'), p('right'), n.ctrlR]
          ]
        ],
        ['num', num]
      ];
    }
    return [
      [
        'half l',
        [
          [K('Esc', 'Escape'), ...nums('12345')],
          [K('Tab', 'Tab', 1.5), ...run('QWERT')],
          [K('Caps', 'CapsLock', 1.75), ...run('ASDFG')],
          [shiftL(2.25), ...run('ZXCVB')],
          [W(n.ctrlL, 1.25), fn, W(mac ? n.altL : n.metaL, 1.25), W(mac ? n.metaL : n.altL, 1.25), K('Space', 'Space', 2.5)]
        ]
      ],
      [
        'half r',
        [
          [...nums('67890'), p('minus'), p('eq'), K(n.back, 'Backspace', 1.75)],
          [...run('YUIOP'), p('lb'), p('rb')],
          [...run('HJKL'), p('semi'), p('quote'), K(n.enter, 'Enter', 1.75)],
          [...run('NM'), p('comma'), p('dot'), p('slash'), p('up'), shiftR(1.5)],
          [K('Space', 'Space', 2.5), n.altR, p('left'), p('down'), p('right')]
        ]
      ]
    ];
  }

  stage.innerHTML =
    panel(
      'layout',
      'Keyboard layout',
      `<div class="row"><div class="seg" role="group" aria-label="Main layouts">${PRIMARY.map(([id, n]) => `<button type="button" data-layout="${id}">${n}</button>`).join('')}</div>
      <select id="more" aria-label="More layouts"><option value="">More layouts</option>${MORE.map(([id, n]) => `<option value="${id}">${n}</option>`).join('')}</select>
      <div class="seg" role="group" aria-label="Key labels"><button type="button" data-os="win">Windows</button><button type="button" data-os="mac">Mac</button></div></div>
      <div class="kb-sound-bar">
        <label class="switch"><input type="checkbox" role="switch" id="kb-sound-on"${soundOn ? ' checked' : ''}>Key sounds</label>
        <select id="kb-sound-pack" aria-label="Keyboard sound pack">${SOUND_PACKS.map(p => `<option value="${p.id}"${p.id === soundPack ? ' selected' : ''}>${p.name}</option>`).join('')}</select>
        <button class="btn line" type="button" id="kb-sound-preview">Preview sound</button>
        <label class="kb-vol" for="kb-sound-vol"><span>Vol</span><input id="kb-sound-vol" type="range" min="0" max="100" value="${soundVol}"><output id="kb-vol-out">${soundVol}%</output></label>
      </div>
      <p class="msg" id="kbnote"></p>`
    ) +
    panel(
      'board',
      'Keys',
      `<div class="row"><strong id="count"></strong><span id="last"></span><span id="roll"></span></div>
      <div class="kbwrap"><div id="board"></div></div>
      <div class="row"><button class="btn line" type="button" id="reset">Reset keys</button><button class="btn" type="button" id="resume" hidden>Resume key capture</button></div>
      <p class="msg" id="msg">Press Esc twice to stop capturing and use Tab to move around the page.</p>`
    );

  const keysFor = code => stage.querySelectorAll(`#board [data-code~="${CSS.escape(code)}"]`);
  const name = c => keysFor(c)[0]?.textContent || c.replace(/^(Key|Digit)/, '');

  function paint() {
    const all = new Set();
    const hit = new Set();
    stage.querySelectorAll('#board [data-code]').forEach(k => {
      const codes = k.dataset.code.split(' ');
      const tested = codes.some(c => done.has(c));
      k.classList.toggle('done', tested);
      k.classList.toggle('down', codes.some(c => held.has(c)));
      all.add(k.dataset.code);
      if (tested) hit.add(k.dataset.code);
    });
    $('#count').textContent = `${hit.size} of ${all.size} keys tested`;
    best = Math.max(best, held.size);
    const left = [...all].filter(c => !hit.has(c));
    const worn = Object.keys(twice).filter(c => twice[c] > 1);
    const long = [...held].filter(c => performance.now() - downAt[c] > 10000);
    if (long.length) {
      answer('warn', `${listing(long.map(name))} ${long.length > 1 ? 'have' : 'has'} been down for 10 seconds`, 'If you aren’t pressing it, the key is stuck. Lift it gently and clean around it.');
    } else if (worn.length) {
      answer('fail', `${listing(worn.map(name))} typed twice from one press`, 'It happened more than once, which points to a worn or dirty switch. Clean the key and test it again.');
    } else if (all.size && !left.length) {
      answer('ok', 'Every key responded', 'No stuck keys and no double typing.');
    } else if (left.length <= 8) {
      answer('wait', `${left.length} ${left.length > 1 ? 'keys' : 'key'} left`, `Not seen yet: ${listing(left.map(c => name(c.split(' ')[0])))}. Some system keys never reach the browser.`);
    } else {
      answer('wait', 'Press every key once', 'The answer appears here when you have been through them all.');
    }
    $('#roll').textContent = layout === 'gaming' ? `Held together: ${held.size}, most so far: ${best}` : '';
  }

  function render() {
    const game = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ControlLeft', 'Space'];
    $('#board').className = `kb kb-${layout}`;
    $('#board').innerHTML = blocks()
      .map(
        ([cls, rows]) =>
          `<div class="block ${cls}">${rows
            .map(
              r =>
                `<div class="kr">${r
                  .map(([l, c, w]) => {
                    const kind = c ? (layout === 'gaming' && game.includes(c) ? ' game' : '') : l ? ' na' : ' gap';
                    return `<div class="k${kind}"${c ? ` data-code="${c}"` : ''} style="--w:${w}">${(letters?.get(c)?.toUpperCase() ?? l).replace('<', '&lt;')}</div>`;
                  })
                  .join('')}</div>`
            )
            .join('')}</div>`
      )
      .join('');
    stage.querySelectorAll('[data-layout]').forEach(b => b.setAttribute('aria-pressed', b.dataset.layout === layout));
    stage.querySelectorAll('[data-os]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.os === 'mac') === mac));
    $('#more').value = MORE.some(x => x[0] === layout) ? layout : '';
    $('#kbnote').textContent = NOTE[layout];
    paint();
  }

  const remember = () => {
    try {
      localStorage.setItem('testbay-kb', JSON.stringify({ layout, mac, soundOn, soundPack, soundVol }));
    } catch {}
  };
  const syncSoundUI = () => {
    $('#kb-sound-pack').disabled = !soundOn;
    $('#kb-sound-vol').disabled = !soundOn;
    $('#kb-vol-out').textContent = soundVol + '%';
    fill($('#kb-sound-vol'));
  };
  syncSoundUI();
  if (soundOn) sounds.loadPack(soundPack);

  $('#kb-sound-on').onchange = e => {
    soundOn = e.target.checked;
    remember();
    syncSoundUI();
    if (soundOn) {
      sounds.loadPack(soundPack).then(() => sounds.play(soundPack, 'KeyA'));
    }
    e.target.blur();
  };
  $('#kb-sound-pack').onchange = e => {
    soundPack = e.target.value;
    remember();
    sounds.loadPack(soundPack).then(() => {
      if (soundOn) sounds.play(soundPack, 'KeyA');
    });
    e.target.blur();
  };
  $('#kb-sound-vol').oninput = e => {
    soundVol = +e.target.value;
    sounds.setVolume(soundVol / 100);
    $('#kb-vol-out').textContent = soundVol + '%';
    remember();
  };
  $('#kb-sound-vol').onchange = e => e.target.blur();
  $('#kb-sound-preview').onclick = e => {
    sounds.preview(soundPack);
    e.currentTarget.blur();
  };
  stage.querySelectorAll('[data-layout]').forEach(
    b =>
      (b.onclick = () => {
        layout = b.dataset.layout;
        remember();
        render();
        b.blur();
      })
  );
  stage.querySelectorAll('[data-os]').forEach(
    b =>
      (b.onclick = () => {
        mac = b.dataset.os === 'mac';
        remember();
        render();
        b.blur();
      })
  );
  $('#more').onchange = e => {
    if (e.target.value) {
      layout = e.target.value;
      remember();
      render();
    }
    e.target.blur();
  };
  render();

  /* Chrome and Edge can report the real letter layout (AZERTY, QWERTZ and so on) */
  const mine = getVisit();
  navigator.keyboard
    ?.getLayoutMap?.()
    .then(m => {
      if (mine === getVisit() && m.size) {
        letters = m;
        render();
      }
    })
    .catch(() => {});

  /* System shortcuts can swallow a key release, so trust the modifier flags on every later event */
  const MODS = [
    ['Shift', 'shiftKey'],
    ['Control', 'ctrlKey'],
    ['Alt', 'altKey'],
    ['Meta', 'metaKey']
  ];
  function sync(e) {
    let changed = false;
    for (const [modName, flag] of MODS) {
      if (e[flag] || (modName === 'Alt' && e.getModifierState?.('AltGraph'))) continue;
      for (const side of ['Left', 'Right']) {
        if (held.delete(modName + side)) changed = true;
      }
    }
    if (changed) paint();
  }
  listen(window, 'pointermove', sync);
  listen(window, 'pointerdown', sync);

  const typing = e => e.target.closest?.('input[type=text]');
  listen(window, 'keydown', e => {
    if (typing(e)) return;
    sync(e);
    if (!capture || isArranging()) return;
    if (!e.ctrlKey && !e.metaKey) e.preventDefault();
    if (e.code) {
      if (!e.repeat && !held.has(e.code)) {
        downAt[e.code] = performance.now();
        if (soundOn) sounds.play(soundPack, e.code);
        /* AltGr sends its own extra Ctrl presses, so modifiers are left out */
        if (e.timeStamp - upAt[e.code] < 40 && !/^(Control|Alt|Shift|Meta|Caps)/.test(e.code)) {
          twice[e.code] = (twice[e.code] || 0) + 1;
        }
      }
      held.add(e.code);
      done.add(e.code);
      /* Mac sends Caps Lock as a toggle, with no release */
      if (e.code === 'CapsLock' && isMac) {
        setTimeout(() => {
          held.delete('CapsLock');
          if (mine === getVisit()) paint();
        }, 200);
      }
    }
    const isShown = e.code && keysFor(e.code).length;
    $('#last').textContent = `Last key: ${e.key === ' ' ? 'Space' : e.key}${isShown ? '' : ' (not on this layout, try Standard)'}`;
    paint();
    if (e.code === 'Escape' && !e.repeat) {
      if (e.timeStamp - lastEsc < 600) {
        capture = false;
        held.clear();
        paint();
        $('#resume').hidden = false;
        say($('#msg'), 'Key capture is off.');
      }
      lastEsc = e.timeStamp;
    }
  });

  listen(window, 'keyup', e => {
    if (!capture || isArranging() || !e.code || typing(e)) return;
    e.preventDefault();
    done.add(e.code);
    held.delete(e.code);
    upAt[e.code] = e.timeStamp;
    /* Mac also drops releases of keys pressed while Command is down */
    if (e.code.startsWith('Meta')) {
      [...held].filter(c => !/^(Shift|Control|Alt|Meta)/.test(c)).forEach(c => held.delete(c));
    }
    sync(e);
    paint();
  });

  const watch = setInterval(() => held.size && paint(), 1000);
  onLeave(() => clearInterval(watch));
  listen(window, 'blur', () => {
    held.clear();
    paint();
  });

  $('#reset').onclick = e => {
    done.clear();
    held.clear();
    best = 0;
    [upAt, twice].forEach(o => Object.keys(o).forEach(k => delete o[k]));
    $('#last').textContent = '';
    paint();
    e.currentTarget.blur();
  };
  $('#resume').onclick = e => {
    capture = true;
    e.currentTarget.hidden = true;
    e.currentTarget.blur();
    say($('#msg'), 'Capturing again. Press Esc twice to stop.');
  };
}
