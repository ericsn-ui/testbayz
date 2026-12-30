/* Gamepad test module: auto-detecting line-art SVG controller, OS support, buttons, sticks, drift check & rumble */
import { $, esc, onLeave, say } from '../state.js';
import { answer, listing, panel } from '../ui.js';
import { PAD_META, detectOS, detectPadKind, renderControllerSvg } from './gamepad-svg.js';

export function mountGamepad(stage) {
  const os = detectOS();
  let mode = 'auto'; /* 'auto' | 'xbox' | 'ps' | 'nintendo' | 'generic' */
  let activeKind = os.name === 'macOS' || os.name === 'iOS / iPadOS' ? 'ps' : 'xbox';
  const tested = new Set();

  stage.innerHTML =
    panel(
      'status',
      'Controller',
      `<div class="gp-top">
        <div>
          <p class="msg" id="msg" aria-live="polite"></p>
          <p class="small" id="os-info"><strong>${esc(os.name)}:</strong> ${esc(os.note)}</p>
        </div>
        <div class="row">
          <button class="btn dot" type="button" id="drift" disabled>Check for stick drift</button>
          <button class="btn line" type="button" id="rumble" disabled>Test rumble</button>
          <button class="btn line" type="button" id="clear-pad">Reset marks</button>
        </div>
      </div>
      <p class="msg" id="dmsg" role="status"></p>`
    ) +
    panel(
      'diagram',
      'Controller layout',
      `<div class="gp-bar">
        <div class="seg" role="group" aria-label="Controller layout design">
          <button type="button" data-pad-mode="auto" aria-pressed="true">Auto</button>
          <button type="button" data-pad-mode="xbox" aria-pressed="false">Xbox</button>
          <button type="button" data-pad-mode="ps" aria-pressed="false">PlayStation</button>
          <button type="button" data-pad-mode="nintendo" aria-pressed="false">Nintendo</button>
          <button type="button" data-pad-mode="generic" aria-pressed="false">Generic</button>
        </div>
        <span class="gp-detected" id="gp-detected">Previewing ${esc(PAD_META[activeKind].title)}</span>
      </div>
      <div class="gp-canvas" id="gp-canvas"></div>
      <div class="gp-legend" aria-hidden="true">
        <span><i class="swatch-idle"></i>Not pressed</span>
        <span><i class="swatch-done"></i>Tested</span>
        <span><i class="swatch-down"></i>Pressed now</span>
      </div>`
    ) +
    panel('buttons', 'Buttons', `<div class="chips" id="btns"></div>`) +
    panel('sticks', 'Sticks', `<div class="sticks"><div class="stick"><i></i></div><div class="stick"><i></i></div></div><p id="axes"></p>`);

  const msg = $('#msg');
  const dots = stage.querySelectorAll('.stick i');
  const box = $('#btns');
  const canvas = $('#gp-canvas');
  let raf;
  let key = '';
  let pad;
  let watch = null;

  /* The browser's standard order, with the names printed on each brand */
  const REST = ['Up', 'Down', 'Left', 'Right'];
  const NAMES = id =>
    /054c|dualsense|dualshock|playstation|ps4|ps5/i.test(id)
      ? ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', ...REST, 'PS', 'Touchpad']
      : /057e|nintendo|joy-con|switch|pro controller/i.test(id)
        ? ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', 'Minus', 'Plus', 'Left stick', 'Right stick', ...REST, 'Home', 'Capture']
        : ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'Left stick', 'Right stick', ...REST, 'Guide'];

  const idle = () => answer('wait', 'Connect a controller', 'Then press any button to wake it. The layout switches automatically to match your controller.');
  idle();

  function drawDiagram(kind, isConnected) {
    activeKind = kind;
    canvas.innerHTML = renderControllerSvg(kind);
    canvas.classList.toggle('connected', isConnected);
    /* Restore tested state on the newly drawn SVG */
    tested.forEach(i => {
      canvas.querySelectorAll(`[data-btn="${i}"]`).forEach(el => el.classList.add('done'));
    });
    const meta = PAD_META[kind] || PAD_META.generic;
    $('#gp-detected').textContent = isConnected
      ? `${mode === 'auto' ? 'Auto-detected' : 'Layout'}: ${meta.title}`
      : `Preview (${mode === 'auto' ? 'Auto' : 'Manual'}): ${meta.title}`;
    stage.querySelectorAll('[data-pad-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.padMode === mode));
  }

  drawDiagram(activeKind, false);

  stage.querySelectorAll('[data-pad-mode]').forEach(
    b =>
      (b.onclick = () => {
        mode = b.dataset.padMode;
        const nextKind = mode === 'auto' ? (pad ? detectPadKind(pad.id) : activeKind) : mode;
        drawDiagram(nextKind, Boolean(pad));
      })
  );

  $('#clear-pad').onclick = () => {
    tested.clear();
    canvas.querySelectorAll('.done').forEach(el => el.classList.remove('done'));
    box.querySelectorAll('.done').forEach(el => el.classList.remove('done'));
  };

  function judge(sticks) {
    const mid = list => [...list].sort((a, b) => a - b)[list.length >> 1];
    const span = list => Math.max(...list) - Math.min(...list);
    const rest = sticks.map(s => ({ name: s.name, off: Math.hypot(mid(s.x), mid(s.y)), moved: Math.max(span(s.x), span(s.y)) }));
    const pct = r => Math.round(r.off * 100) + '%';
    const moved = rest.filter(r => r.moved > 0.3);
    const bad = rest.filter(r => r.off > 0.2);
    const slight = rest.filter(r => r.off > 0.08);
    const tell = l => listing(l.map(r => `${r.name.toLowerCase()} stick rests ${pct(r)} off center`));
    const cap = s => s[0].toUpperCase() + s.slice(1);
    if (moved.length) {
      answer('warn', `The ${listing(moved.map(r => r.name.toLowerCase()))} stick moved during the check`, 'Put the controller down and check again. If you weren’t touching it, the stick is faulty.');
    } else if (bad.length) {
      answer('fail', 'Stick drift found', `${cap(tell(bad))}. Clean around the stick or recalibrate it, then check again.`);
    } else if (slight.length) {
      answer('warn', 'Slight drift', `${cap(tell(slight))}. Many games ignore this much, but it can get worse.`);
    } else {
      answer('ok', 'No stick drift', `${rest.length > 1 ? 'Both sticks rest' : 'The stick rests'} close to center.`);
    }
  }

  say(msg, navigator.getGamepads ? 'No controller yet. Connect one and press any button.' : 'This browser can’t read controllers. Try Chrome or Edge.');
  onLeave(() => cancelAnimationFrame(raf));

  (function loop() {
    raf = requestAnimationFrame(loop);
    try {
      pad = [...(navigator.getGamepads?.() || [])].find(Boolean);
    } catch {
      pad = null;
    }
    if (!pad) {
      if (key) {
        key = '';
        box.innerHTML = '';
        tested.clear();
        $('#rumble').disabled = $('#drift').disabled = true;
        watch = null;
        say($('#dmsg'), '');
        drawDiagram(activeKind, false);
        idle();
        say(msg, 'Controller disconnected.');
      }
      return;
    }
    if (key !== pad.index + pad.id) {
      key = pad.index + pad.id;
      tested.clear();
      const detected = detectPadKind(pad.id);
      drawDiagram(mode === 'auto' ? detected : mode, true);
      const names = pad.mapping === 'standard' ? NAMES(pad.id) : [];
      box.innerHTML = pad.buttons.map((_, i) => `<span>${names[i] || `Button ${i + 1}`}</span>`).join('');
      $('#drift').disabled = pad.axes.length < 2;
      answer('wait', 'Check for stick drift', 'It takes 3 seconds. Then press every button and watch it light up on the controller diagram.');
      say(msg, 'Connected: ' + pad.id);
      $('#rumble').disabled = !pad.vibrationActuator;
    }

    pad.buttons.forEach((b, i) => {
      const pressed = b.pressed || b.value > 0.15;
      const c = box.children[i];
      if (c) {
        c.classList.toggle('down', pressed);
        if (pressed) c.classList.add('done');
      }
      if (pressed) tested.add(i);
      canvas.querySelectorAll(`[data-btn="${i}"]`).forEach(el => {
        el.classList.toggle('down', pressed);
        if (pressed) el.classList.add('done');
      });
      /* Analog trigger fill for LT/RT / L2/R2 / ZL/ZR (buttons 6 & 7) */
      if (i === 6 || i === 7) {
        const fillRect = canvas.querySelector(`[data-trig="${i}"]`);
        if (fillRect) {
          const maxH = Number(fillRect.dataset.maxh) || 22;
          const baseY = Number(fillRect.dataset.basey) || 42;
          const val = Math.max(0, Math.min(1, b.value ?? (b.pressed ? 1 : 0)));
          const h = maxH * val;
          fillRect.setAttribute('height', h.toFixed(1));
          fillRect.setAttribute('y', (baseY - h).toFixed(1));
        }
      }
    });

    /* Update live SVG thumbsticks & precision dials */
    for (let i = 0; i < 2; i++) {
      const ax = pad.axes[i * 2] || 0;
      const ay = pad.axes[i * 2 + 1] || 0;
      if (dots[i]) dots[i].style.transform = `translate(${ax * 48}px,${ay * 48}px)`;
      const cap = canvas.querySelector(`[data-stick="${i}"]`);
      if (cap) cap.style.transform = `translate(${(ax * 13).toFixed(1)}px, ${(ay * 13).toFixed(1)}px)`;
    }

    $('#axes').textContent = 'Stick values: ' + pad.axes.slice(0, 4).map(a => a.toFixed(2)).join(', ');

    if (watch) {
      watch.sticks.forEach((s, i) => {
        s.x.push(pad.axes[i * 2]);
        s.y.push(pad.axes[i * 2 + 1]);
      });
      const left = Math.ceil((watch.end - performance.now()) / 1000);
      if (left > 0) say($('#dmsg'), `Let go of the sticks. ${left}`);
      else {
        judge(watch.sticks);
        watch = null;
        $('#drift').disabled = false;
        say($('#dmsg'), 'Done.');
      }
    }
  })();

  /* Other controllers put triggers on the later axes, so only the first stick is safe to judge */
  $('#drift').onclick = () => {
    $('#drift').disabled = true;
    answer('wait', 'Checking for drift', 'Put the controller down and let go of the sticks.');
    watch = {
      end: performance.now() + 3000,
      sticks: (pad.mapping === 'standard' && pad.axes.length > 3 ? ['Left', 'Right'] : ['Left']).map(name => ({ name, x: [], y: [] }))
    };
  };
  $('#rumble').onclick = () =>
    pad?.vibrationActuator
      ?.playEffect('dual-rumble', { duration: 500, strongMagnitude: 1, weakMagnitude: 0.5 })
      .catch(() => say(msg, 'This controller didn’t accept the rumble command.', true));
}
