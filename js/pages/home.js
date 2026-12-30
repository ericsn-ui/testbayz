/* Home page: hero, readiness console, quick key echo, buying-used strip and customizable tool grid */
import { myTools, shown } from '../evidence.js';
import { reportTools } from './guided-report.js';
import {
  $,
  getRun,
  isEditingHome,
  label,
  leave,
  listen,
  past,
  prefs,
  results,
  savePrefs,
  setEditingHome,
  svg,
  url,
  wipe
} from '../state.js';
import { moveButtons, sortable } from '../ui.js';

export function home(app) {
  const editingHome = isEditingHome();
  const run = getRun();
  const list = shown();
  const all = myTools();
  const hidden = (prefs.home.hidden ||= []);
  const n = list.filter(t => results[t.id]).length;
  const bad = list.filter(t => results[t.id] === 'fail').length;
  const cols = prefs.home.cols || 'auto';

  const card = t => {
    const top = `<span class="top">${svg(t.icon)}<span class="status ${results[t.id] || ''}">${label(results[t.id])}</span></span><h3>${t.name}</h3>`;
    if (!editingHome) return `<a class="tool" href="${url(t.id)}">${top}<p>${t.card}</p></a>`;
    const on = !hidden.includes(t.id);
    return `<div class="tool editing${on ? '' : ' off'}" data-sort data-id="${t.id}">${top}<div class="row"><button class="handle" aria-label="Drag ${t.name}">⠿</button>${moveButtons(t.name, '←', '→')}<label class="switch"><input type="checkbox" role="switch" data-show ${on ? 'checked' : ''}>Show</label></div></div>`;
  };

  app.innerHTML = `
  <section class="hero">
   <div><h1>Check your gear before the call</h1>
    <p>Test your keyboard, mouse, mic, speakers, camera, screen and internet speed in one place. It runs in your browser, so there is nothing to install.</p>
    <div class="row">${run?.active ? `<a class="btn dot" href="${url(run.ids.find(id => !results[id]) || run.ids[0])}">Resume guided check</a>` : `<a class="btn dot" href="${url('call')}">Check for a call</a><a class="btn line" href="${url('run')}">Guided check</a>`}${reportTools().some(t => results[t.id]) ? `<a class="btn line" href="${url('report')}">View report</a>` : ''}</div></div>
   <div class="console">
    <div class="ready"><strong>${bad ? `${bad} need${bad > 1 ? '' : 's'} attention` : list.length && n === list.length ? 'You’re ready' : 'Your setup'}</strong>
     <div class="count">${n}<small> / ${list.length} checked</small></div>
     <div class="pips">${list.map(t => `<a href="${url(t.id)}" class="${results[t.id] || ''}" aria-label="${t.short}, ${t.name} test: ${label(results[t.id])}">${t.short}</a>`).join('')}</div></div>
    <div class="echo"><span>Quick key check</span><div class="key" id="echo" aria-live="polite">Press any key</div><span id="code">It shows up here</span></div>
   </div>
  </section>
  <div class="strip"><p><strong>Buying something second-hand?</strong> Check a used phone, laptop, monitor or controller before you pay.</p><a class="btn dot" href="${url('used')}">Start buying check</a></div>
  <section class="section" id="tools">
   <div class="sectionhead"><h2>Choose a test</h2><button class="btn line" id="edit">${editingHome ? 'Done' : 'Customize layout'}</button></div>
   ${
     editingHome
       ? `<div class="editbar"><span>Drag cards by the handle or use the arrows. Switch off tests you don’t need.</span>
     <label class="row">Columns <select id="cols">${[
       ['auto', 'Auto'],
       ['2', '2'],
       ['3', '3'],
       ['4', '4'],
       ['list', 'List']
     ]
       .map(([v, l]) => `<option value="${v}"${v === cols ? ' selected' : ''}>${l}</option>`)
       .join('')}</select></label>
     <button class="btn line" id="resetHome">Reset layout</button></div>`
       : ''
   }
   <div class="tools cols-${cols}" id="grid">${(editingHome ? all : list).map(card).join('') || '<p>All tests are hidden. Choose Customize layout to show them.</p>'}</div>
   ${(n || Object.keys(past).length) && !editingHome ? '<div class="row" style="margin-top:var(--s4)"><button class="btn line" id="clear">Clear my results and history</button></div>' : ''}</section>`;

  const redraw = () => {
    const y = scrollY;
    leave();
    home(app);
    scrollTo(0, y);
  };

  listen(window, 'keydown', e => {
    if (e.key === 'Tab' || e.target.closest?.('button,a,input,select')) return;
    $('#echo').textContent = e.key === ' ' ? 'Space' : e.key;
    $('#code').textContent = e.code;
  });

  $('#edit').onclick = () => {
    setEditingHome(!isEditingHome());
    redraw();
    $('#edit').focus({ preventScroll: true });
  };

  const clear = $('#clear');
  if (clear) {
    clear.onclick = () => {
      wipe();
      redraw();
    };
  }

  if (!editingHome) return;

  const grid = $('#grid');
  sortable(grid, () => {
    prefs.home.order = [...grid.children].map(c => c.dataset.id);
    savePrefs();
  });
  grid.onchange = e => {
    const c = e.target.closest('[data-id]');
    const on = e.target.checked;
    prefs.home.hidden = hidden.filter(x => x !== c.dataset.id).concat(on ? [] : c.dataset.id);
    savePrefs();
    redraw();
    $(`[data-id="${c.dataset.id}"] [data-show]`).focus({ preventScroll: true });
  };
  $('#cols').onchange = e => {
    prefs.home.cols = e.target.value;
    savePrefs();
    grid.className = 'tools cols-' + e.target.value;
  };
  $('#resetHome').onclick = () => {
    prefs.home = {};
    savePrefs();
    redraw();
  };
}
