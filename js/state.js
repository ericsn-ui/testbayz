/* Core state, routing helpers, persistence and lifecycle management */
import { CONTENT } from './content.js';

export const $ = (s, el = document) => el.querySelector(s);

/* The same code serves the single file (#/ addresses) and the hosted site (real pages) */
export const SITE = window.TESTBAY || null;
export const url = (id = '') => (SITE ? SITE.root + (id ? CONTENT.slugs[id] + '/' : '') : '#/' + id);
export const go = id => (SITE ? location.assign(url(id)) : (location.hash = '#/' + id));
export const svg = d => `<svg viewBox="0 0 32 32" aria-hidden="true">${d}</svg>`;
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const text = s => $(s)?.textContent.trim() || '';
export const picked = () => ($('#dev') && !$('#dev').hidden ? $('#dev').selectedOptions[0]?.text : '');

/* Saved data (kept in this browser only) */
export const load = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) || d;
  } catch {
    return d;
  }
};
export const store = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

export const results = load('testbay', {});
export const save = () => store('testbay', results);

export const prefs = load('testbay-layout', {});
prefs.home ||= {};
prefs.panels ||= {};
export const savePrefs = () => store('testbay-layout', prefs);

export const meta = load('testbay-meta', {});
export const saveMeta = () => store('testbay-meta', meta);

export const past = load('testbay-history', {});
export const savePast = () => store('testbay-history', past);

let _run = load('testbay-run', null);
export const getRun = () => _run;
export const setRun = val => {
  _run = val;
  store('testbay-run', _run);
};
export const saveRun = () => store('testbay-run', _run);

let _includeDevice = true;
export const getIncludeDevice = () => _includeDevice;
export const setIncludeDevice = val => {
  _includeDevice = !!val;
};

let _editingHome = false;
export const isEditingHome = () => _editingHome;
export const setEditingHome = val => {
  _editingHome = !!val;
};

export const label = r => (r === 'pass' ? 'Works' : r === 'fail' ? 'Has a problem' : 'Not checked');
export const rowLabel = (id, status) => (id.startsWith('u-') && status ? (status === 'pass' ? 'OK' : 'Problem') : label(status));
export const mark = s => (s === 'pass' ? '✓ ' : s === 'fail' ? '! ' : '');

/* Saved order first, then anything new */
export const ordered = (items, order = [], id = x => x.id) =>
  [...items].sort((a, b) => (order.indexOf(id(a)) + 1 || 1e3) - (order.indexOf(id(b)) + 1 || 1e3));

/* Cleanup: every test registers how to stop itself */
let cleanups = [];
let visit = 0;
let arranging = false;
let verdict = null;

export const SITTING = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const here = () => SITTING + visit;

export const getVisit = () => visit;
export const isArranging = () => arranging;
export const setArranging = val => {
  arranging = !!val;
};
export const getVerdict = () => verdict;
export const setVerdict = val => {
  verdict = val;
};

export const onLeave = fn => cleanups.push(fn);
export const listen = (target, type, fn, opts) => {
  target.addEventListener(type, fn, opts);
  onLeave(() => target.removeEventListener(type, fn, opts));
};

export function leave() {
  visit++;
  cleanups.forEach(fn => fn());
  cleanups = [];
  arranging = false;
}

export const say = (el, msg, err) => {
  el.textContent = msg;
  el.classList.toggle('err', !!err);
};

/* A finished buying check stops steering the report after a few hours */
export function settle() {
  if (_run?.kind && !_run.active && Date.now() - _run.at > 108e5) {
    _run = null;
    saveRun();
  }
}

export function wipe() {
  Object.keys(results).forEach(k => delete results[k]);
  Object.keys(meta).forEach(k => delete meta[k]);
  Object.keys(past).forEach(k => delete past[k]);
  _run = null;
  save();
  saveMeta();
  saveRun();
  savePast();
  store('testbay-draft', {});
}
