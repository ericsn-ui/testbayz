/* History: the last ten results of each test, kept on this device */
import { $, esc, getRun, here, label, mark, meta, past, results, savePast, settle } from './state.js';

export const shortDate = at =>
  new Date(at).toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    ...(new Date(at).getFullYear() !== new Date().getFullYear() && { year: 'numeric' })
  });

export function logPast(id, entry, fresh) {
  settle();
  if (getRun()?.kind) return; /* someone else's device is not part of your history */
  const list = (past[id] ||= []);
  const last = list.at(-1);
  const next = { at: Date.now(), k: here(), ...entry };
  if (!fresh && last?.k === next.k) list[list.length - 1] = { ...last, ...next };
  else list.push(next);
  past[id] = list.slice(-10);
  savePast();
}

export const compare = (word, now, was) => {
  const d = Math.round(((now - was) / was) * 100);
  return Math.abs(d) < 15 ? `${word} is about the same` : `${word} is ${Math.abs(d)}% ${d > 0 ? 'faster' : 'slower'}`;
};

export function paintPast(id) {
  const box = $('#past');
  const line = $('#since');
  if (!box) return;
  const run = getRun();
  const list = past[id] || [];
  const now = list.at(-1)?.k === here() ? list.at(-1) : null;
  const was = now ? list.at(-2) : list.at(-1);
  line.hidden = !was || !!run?.kind;
  if (was) {
    const day = was.at > Date.now() - 6e5 ? 'your last run' : shortDate(was.at);
    line.textContent =
      now?.nums && was.nums
        ? `Compared with ${day}: ${compare('download', now.nums[0], was.nums[0])} and ${compare('upload', now.nums[1], was.nums[1])}.`
        : now?.status && was.status && now.status !== was.status
          ? now.status === 'fail'
            ? `This worked on ${shortDate(was.at)}, so the problem is new.`
            : `Fixed: this had a problem on ${shortDate(was.at)}.`
          : `Last time, ${shortDate(was.at)}: ${[was.status && label(was.status), was.fact].filter(Boolean).join('. ')}`;
  }
  box.hidden = !list.length || !!run?.kind;
  $('summary', box).textContent = `Past results (${list.length})`;
  $('ul', box).innerHTML = [...list]
    .reverse()
    .map(
      x =>
        `<li><time datetime="${new Date(x.at).toISOString()}">${esc(new Date(x.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }))}</time><span class="status ${x.status === 'pass' || x.status === 'fail' ? x.status : ''}">${x.status ? mark(x.status) + label(x.status) : 'Measured'}</span><span>${esc(x.fact)}</span></li>`
    )
    .join('');
  $('button', box).onclick = () => {
    delete past[id];
    savePast();
    paintPast(id);
    $('#app').focus({ preventScroll: true });
  };
}

/* On the report: say so when a result changed */
export function changed(id) {
  const was = (past[id] || []).filter(x => x.at < (meta[id]?.at || 0) - 1000 && x.status).at(-1);
  return getRun()?.kind || !was || !results[id] || was.status === results[id]
    ? ''
    : results[id] === 'fail'
      ? `This worked on ${shortDate(was.at)}.`
      : `Fixed since ${shortDate(was.at)}.`;
}
