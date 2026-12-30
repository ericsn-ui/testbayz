/* Test page shell: guided progress, customizable/arrangeable panels, verdict, note, tips, history & pager */
import { CONTENT } from '../content.js';
import { record, shown } from '../evidence.js';
import { paintPast } from '../history.js';
import {
  $,
  getRun,
  go,
  meta,
  ordered,
  prefs,
  results,
  saveMeta,
  savePrefs,
  saveRun,
  setArranging,
  setVerdict,
  url
} from '../state.js';
import { VIEWS } from '../tests/index.js';
import { TOOLS } from '../tools.js';
import { fill, moveButtons, sortable } from '../ui.js';

/* Drag, reorder and resize the sections of a test page */
function arrangeable(id, stage) {
  const original = [...stage.children];
  const saved = prefs.panels[id] || {};
  const remember = () => {
    prefs.panels[id] = {
      order: [...stage.children].map(p => p.dataset.panel),
      half: [...stage.querySelectorAll('.panel.half')].map(p => p.dataset.panel)
    };
    savePrefs();
    stage.querySelectorAll('video').forEach(v => v.srcObject && v.play().catch(() => {}));
  };
  original.forEach(p => {
    const name = p.dataset.name;
    p.dataset.sort = '';
    p.insertAdjacentHTML(
      'afterbegin',
      `<div class="grip"><button class="handle" aria-label="Drag ${name}">⠿</button><strong>${name}</strong>${moveButtons(name, '↑', '↓')}<select aria-label="Width of ${name}"><option value="full">Full width</option><option value="half">Half width</option></select></div>`
    );
    const half = saved.half?.includes(p.dataset.panel);
    p.classList.toggle('half', !!half);
    $('.grip select', p).value = half ? 'half' : 'full';
  });
  ordered(original, saved.order, p => p.dataset.panel).forEach(p => stage.append(p));
  sortable(stage, remember);
  stage.addEventListener('change', e => {
    if (!e.target.closest('.grip')) return;
    e.target.closest('.panel').classList.toggle('half', e.target.value === 'half');
    remember();
  });
  $('#arrange').onclick = e => {
    const on = stage.classList.toggle('arranging');
    setArranging(on);
    $('#arrangebar').hidden = !on;
    e.currentTarget.textContent = on ? 'Done' : 'Customize layout';
    e.currentTarget.blur();
  };
  $('#resetPanels').onclick = () => {
    delete prefs.panels[id];
    savePrefs();
    original.forEach(p => {
      p.classList.remove('half');
      $('.grip select', p).value = 'full';
      stage.append(p);
    });
    stage.querySelectorAll('video').forEach(v => v.srcObject && v.play().catch(() => {}));
  };
}

export function testPage(app, t, onRoute) {
  const run = getRun();
  const step = run?.active ? run.ids.indexOf(t.id) : -1;
  const guided = step >= 0;
  const list = guided ? run.ids.map(id => TOOLS.find(x => x.id === id)) : shown();
  const i = list.indexOf(t);
  const prev = i > 0 && list[i - 1];
  const next = i >= 0 && list[i + 1];
  const after = next ? next.id : 'report';

  app.innerHTML = `
  ${guided ? `<div class="progress"><strong>Step ${i + 1} of ${list.length}</strong><ol aria-label="Guided check progress">${list.map((x, n) => `<li class="${results[x.id] || ''}${n === i ? ' here' : ''}"${n === i ? ' aria-current="step"' : ''}><a href="${url(x.id)}">${x.short}</a></li>`).join('')}</ol><button class="btn line" id="exit">${run.kind ? 'Exit buying check' : 'Exit guided check'}</button></div>` : ''}
  <div class="testhead"><div><h1>${CONTENT.tools[t.id].h1}</h1><p>${t.how}</p></div><button class="btn line" id="arrange">Customize layout</button></div>
  <div class="editbar" id="arrangebar" hidden><span>Drag a section by its handle or use the arrows. Set two sections to half width to place them side by side.</span><button class="btn line" id="resetPanels">Reset layout</button></div>
  <div class="answer wait" id="answer" role="status" hidden><strong></strong><p></p></div>
  <p class="since" id="since" hidden></p>
  <div class="stage dark" id="stage"></div>
  <div class="verdict"><strong>Did it work?</strong><button class="btn" data-v="pass">It works</button><button class="btn line" data-v="fail">Something’s wrong</button>${guided ? '<button class="btn line" id="skip">Skip</button>' : ''}</div>
  <label class="note" id="notebox" hidden>Note for your report (optional)<input type="text" id="note" maxlength="200"></label>
  <div class="tip" id="tip" hidden><strong>Try this</strong><ul>${t.tips.map(x => `<li>${x}</li>`).join('')}</ul></div>
  <details class="past" id="past" hidden><summary></summary><ul></ul><button class="btn line">Clear this history</button></details>
  <div class="pager">${prev ? `<a class="btn line" href="${url(prev.id)}">Previous: ${prev.name}</a>` : '<span></span>'}<a class="btn dot" href="${url(after)}">${next ? 'Next: ' + next.name : 'See my report'}</a></div>`;

  const paint = () => {
    app.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', results[t.id] === b.dataset.v));
    $('#tip').hidden = results[t.id] !== 'fail';
    $('#notebox').hidden = !results[t.id];
    $('#note').value = meta[t.id]?.note || '';
    const dot = guided && app.querySelector('.progress li.here');
    if (dot) dot.className = `here ${results[t.id] || ''}`;
  };

  app.querySelectorAll('[data-v]').forEach(
    b =>
      (b.onclick = () => {
        record(t.id, b.dataset.v);
        paint();
        b.blur();
        if (guided && b.dataset.v === 'pass') go(after);
      })
  );

  $('#note').oninput = e => {
    meta[t.id] = { ...meta[t.id], note: e.target.value };
    saveMeta();
  };

  if (guided) {
    $('#skip').onclick = () => {
      go(after);
    };
    $('#exit').onclick = () => {
      run.active = false;
      saveRun();
      onRoute();
    };
  }

  paint();
  paintPast(t.id);
  const stage = $('#stage');
  setVerdict(null);
  VIEWS[t.id](stage);
  arrangeable(t.id, stage);
  stage.querySelectorAll('input[type=range]').forEach(fill);
}
